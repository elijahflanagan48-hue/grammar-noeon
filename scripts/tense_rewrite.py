#!/usr/bin/env python3
"""Tenses level rewrite pipeline (Grammar NOEON).

Replaces only the Tenses tasks whose vocabulary / size is above their level, in place (same id, file and tense targets).
Commands:
  plan                      find problem tasks, create batches TL01.. and prompts
  prompts [TLnn ...]        (re)write prompt files content/tense-levels/prompts/TLnn.txt
  validate TLnn             check content/tense-levels/raw/TLnn.jsonl, write reports/TLnn.md
  finalize TLnn [--drop id,..]   accept validated rewrites into final/TLnn.jsonl
  apply                     write all final/*.jsonl into data/exercises (in place) and bump the tenses version
  status                    progress
"""
import argparse, collections, copy, datetime, glob, json, os, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import passive_level_audit as P

_orig_tokens = P.tokens
P.tokens = lambda t: _orig_tokens(re.sub(r'[Ѐ-ӿ]+', ' ', t))

BANK = ROOT / 'content/tense-levels-v2'
import level_audit_v2 as V2
PLAN = BANK / 'plan.json'
LEVELS = ['basic', 'medium', 'advanced']

HEAD = {
    'present_simple': 'Present Simple показывает привычку, факт, состояние или регулярно повторяющееся действие.',
    'present_continuous': 'Present Continuous показывает процесс в момент речи или временную ситуацию вокруг настоящего.',
    'present_perfect': 'Present Perfect связывает прошлое действие с настоящим: важны текущий результат, опыт или период до настоящего.',
    'present_perfect_continuous': 'Present Perfect Continuous подчёркивает деятельность и её длительность от прошлого до настоящего.',
    'past_simple': 'Past Simple помещает завершённое событие в законченный период прошлого.',
    'past_continuous': 'Past Continuous показывает процесс, который шёл в указанный прошлый момент или служил фоном для другого события. Форма: was/were + V-ing.',
    'past_perfect': 'Past Perfect показывает действие, которое произошло раньше другого прошедшего события или момента. Форма: had + V3.',
    'past_perfect_continuous': 'Past Perfect Continuous показывает длительный процесс, который продолжался до момента в прошлом. Форма: had been + V-ing.',
    'future_simple': 'Future Simple выражает прогноз, обещание, решение или нейтральный факт о будущем.',
    'future_continuous': 'Future Continuous показывает действие, которое будет в процессе в названный момент будущего. Форма: will be + V-ing.',
    'future_perfect': 'Future Perfect показывает действие, которое будет завершено к названному моменту в будущем. Форма: will have + V3.',
    'future_perfect_continuous': 'Future Perfect Continuous показывает процесс, который к названной границе в будущем будет длиться уже определённое время. Форма: will have been + V-ing.',
}

# ------------------------------------------------------------------ tense classifier
IRR = set("""was were had did went saw took made came got gave found thought told became left felt brought began kept held wrote stood heard let meant set met ran paid sat spoke lay led read grew lost fell sent built understood drew broke spent cut rose drove bought wore chose sang swam ate drank flew forgot hid hit hurt knew lent lit rang rode shook shut slept sold shot stole struck swept taught threw woke won woke caught fought sought dug dealt fed fled forgave froze hung overtook quit rid sank slid spun split spread sprang stuck stung swore tore withdrew wound ground bore bent bit bled blew bet bound burnt dreamt knelt leant learnt spelt smelt spilt spoilt""".split())
ADV = set('already just still never always often ever really usually not also only almost probably soon recently finally actually even'.split())


def norm_answer(a):
    a = a.lower().replace('’', "'")
    a = re.sub(r"n't\b", ' not', a)
    for pat, rep in (("'ll", ' will'), ("'ve", ' have'), ("'re", ' are'), ("'m", ' am')):
        a = a.replace(pat, rep)
    a = re.sub(r"(\w+)'s been\b", r'\1 has been', a)
    a = re.sub(r"(\w+)'d been\b", r'\1 had been', a)
    a = re.sub(r"(\w+)'s (\w+ing)\b", r'\1 is \2', a)
    return [w for w in re.findall(r"[a-z]+", a) if w not in ADV]


AMBIG = {'put', 'read', 'cut', 'hit', 'set', 'let', 'shut', 'hurt', 'spread', 'cost', 'quit', 'burst', 'bet', 'beat'}


def classify(answer):
    w = norm_answer(answer)
    if not w:
        return None
    ing = any(x.endswith('ing') and len(x) > 4 for x in w)
    has = lambda *xs: all(x in w for x in xs)
    if 'will' in w or 'shall' in w or ('going' in w and 'to' in w and any(x in w for x in ('am', 'is', 'are'))):
        if has('have', 'been') and ing: return 'future_perfect_continuous'
        if 'have' in w and len(w) > 2 and w != ['will', 'have']: return 'future_perfect'
        if 'be' in w and ing: return 'future_continuous'
        return 'future_simple'
    if 'had' in w and len(w) > 1:
        if 'been' in w and ing: return 'past_perfect_continuous'
        return 'past_perfect'
    if ('has' in w or 'have' in w) and len(w) > 1:
        if 'been' in w and ing: return 'present_perfect_continuous'
        return 'present_perfect'
    if ('was' in w or 'were' in w) and ing: return 'past_continuous'
    if any(x in w for x in ('am', 'is', 'are')) and ing: return 'present_continuous'
    if 'did' in w: return 'past_simple'
    if w[0] in ('was', 'were'): return 'past_simple'
    if w[0] in ('am', 'is', 'are', 'do', 'does'): return 'present_simple'
    if w == ['had']: return 'past_simple'
    if w in (['have'], ['has']): return 'present_simple'
    if w[0] in AMBIG: return None
    if w[0] in IRR or w[0].endswith('ed') or w[0].endswith('pt') or w[0] in ('broke', 'overslept', 'woke'): return 'past_simple'
    return 'present_simple'


# ------------------------------------------------------------------ bank access
def tense_items():
    out = {}
    for f in sorted(glob.glob(str(ROOT / 'data/exercises/part-*.json'))):
        for it in json.load(open(f)):
            if (it.get('topic') or 'tenses') == 'tenses' and not it.get('retired'):
                out[it['id']] = (f, it)
    return out


def level_idx(l): return LEVELS.index(l)


def audit_item(it, level=None):
    """-> (required level index, hard words) using vocabulary and size; cloze texts ignore the size above 'advanced'."""
    v, hard = P.vocab_level(it)
    s, _ = P.size_level(it)
    if it['type'] == 'context_cloze':
        s = min(s, 2)
    return max(v, s), hard, v, s


def find_problems(items):
    """Every task above its level by the strict v2 audit (vocabulary + grammar + size)."""
    ids = list(items)
    rows = V2.audit([items[i][1] for i in ids])
    out = []
    for r in rows:
        if r['over'] > 0:
            out.append({'id': r['id'], 'level': r['level'], 'type': items[r['id']][1]['type'], 'required': LEVELS.index(r['required']) if r['required'] in LEVELS else 3,
                        'hard': [h[0] for h in r['hard']][:6] + ['GRAMMAR: ' + x for x in r['gflags']][:3] + (['TOO LONG'] if r['size'] > V2.LV.get(r['level'], 0) else [])})
    return out


# ------------------------------------------------------------------ OLD views
BR = re.compile(r'\(([^()]*)\)')


def old_text(it):
    if it['type'] == 'open_brackets':
        return BR.sub(lambda m: '(' + m.group(1) + ')', it['prompt'])
    if it['type'] == 'context_cloze':
        return it['prompt']
    return it['prompt']


def tense_of(it):
    if it.get('blanks'):
        return [b['tense_or_construction'] for b in it['blanks']]
    t = (it.get('practice_tenses') or it.get('tags') or ['?'])[0]
    return [t]


def mc_style(it):
    return 'bare' if '___' in it['prompt'] else 'sentence'


# ------------------------------------------------------------------ avoid lists
NOT_NAMES = set('Friday Monday Saturday Sunday Tuesday Wednesday Thursday January February March April May June July August September October November December Will Yes The How Why What Mum Dad Christmas London English Spanish French Japan Europe Spain Tokyo Paris Rome Earth Don Grandma Grandpa Mr Mrs Ms Dr'.split())


def avoid_lists(items):
    openings = collections.Counter(); names = collections.Counter(); verbs = collections.Counter()
    for iid, (f, it) in items.items():
        txt = it.get('answer_text') or it.get('summary') or it['prompt']
        w = re.findall(r"[A-Za-z']+", txt)
        if len(w) >= 2: openings[' '.join(w[:2]).lower()] += 1
        for m in re.finditer(r'(?<![.!?"—]\s)(?<!^)\b([A-Z][a-z]{2,})\b', txt):
            names[m.group(1)] += 1
        for b in it.get('blanks', []):
            bv = (b.get('base_verb') or '').replace('not ', '')
            if bv: verbs[bv.split()[0]] += 1
    return ([o for o, n in openings.most_common(120) if n >= 4][:90],
            [n for n, c in names.most_common(120) if c >= 8 and n not in NOT_NAMES][:45],
            [v for v, n in verbs.most_common(40)])


LEVEL_RULES = {
    'basic': 'BASIC (A1-A2): ONLY the 1500 most common English words (A1-A2); no job, science, technology, finance or travel jargon; at most ONE slightly harder (B1) word. Sentences max 11 words each, whole text max 24 words, max 2 gaps. Grammar: simple sentences; at most ONE subordinate clause (when/because/if/that) per sentence; NO relative clauses, NO passive with perfect/continuous, NO reported speech, NO participle clauses, NO embedded questions, NO conditionals other than a simple if-clause.',
    'medium': 'MEDIUM (B1): everyday B1 words, at most ONE B2 word and no rare words; sentences max 17 words each, whole text max 40 words, max 3 gaps. Grammar: at most 2 clauses plus one subordinate clause per sentence; a simple relative clause or passive is fine; NO inversion, NO third conditional, NO participle clauses, no 4-clause sentences.',
    'advanced': 'ADVANCED (B2): B1-B2 words, at most one rare word, no jargon; sentences max 25 words each, whole text max 60 words (cloze: max 80), max 4 gaps (cloze: keep the number of gaps of the OLD task). Grammar: up to 4 clauses; relative clauses, passive, reported speech and second conditional are fine; avoid inversion and third conditional.',
}

COMMON_RULES = """RULES
1. Keep the same grammar target: the same number of gaps and the same tense in each gap, in the same order (tenses are listed per task). The topic may change: the OLD task is only a model of the structure. Do not copy the OLD sentence.
2. The text itself must make exactly one tense natural: use clear context (yesterday, for two hours, by Friday, at this time tomorrow, when the phone rang, since 2019...). Never name a tense and never hint at it. No answer should be equally good in another tense; if a second tense is truly natural, add it to accepted.
3. Answers are written in full (did not, has not, I am), British spelling. Bracket style as in OLD: (to verb), (not to verb) for a negative answer, (already / to verb) when OLD had an adverb. Put the answer words that are NOT in the bracket (subject excluded) inside the answer, e.g. "(already / to learn)" -> "have already learned".
4. Replace the listed hard words with common ones; use everyday situations (home, school, work, travel, shops, friends, hobbies, health). No brands, no real people, no politics, no violence.
5. Variety: every task has a different opening and a different situation; do not start two tasks with the same two words; each main verb at most twice in the batch; use different short common first names (2-4 per batch at most).
6. Proofread each task before output: no word written twice in a row, no missing or double spaces, brackets balanced, sentences start with a capital and end with . ? or !, spelling correct, the answer fits the sentence grammatically, the sentence sounds natural.
Output exactly one JSON object per line, in the given order, then one last line starting with '# check:' and the counts. No code fences, no other text."""


def level_text(level):
    return LEVEL_RULES[level]


def setup_prompt(avoid):
    openings, names, verbs = avoid
    return '\n'.join([
        'NOEON TENSES REWRITE: SETUP. I will send batches of old English grammar tasks (tense practice for Russian-speaking learners). For each batch rewrite every old task as a NEW task with the same grammar target but simpler, more common words and a fresh situation. Keep the id. Reply "ready" now; apply these rules to every following batch.',
        '',
        'FORMATS (one JSON object per line):',
        'kind=ob: {"id":"<id>","prompt":"... (to verb) ...","blanks":[{"answer":"...","accepted":["..."]}]}',
        'kind=cl: {"id":"<id>","title":"short English title","prompt":"... {{1:verb}} ... {{2:not verb}} ...","blanks":[{"answer":"...","accepted":["..."]}]}  (gap marker {{n:verb}}: base verb, "not verb" for a negative answer; keep the old number of gaps; one coherent short text)',
        'kind=mc: {"id":"<id>","prompt":"...","options":["..",".."],"correct":<0-based index>}  exactly one option is correct; each wrong option uses a different wrong tense or a wrong form and is clearly wrong in context; vary the position of the correct option. style=sentence: options are 4 complete sentences that differ only in the verb form, prompt is the Russian instruction copied from OLD. style=bare: prompt is one or two sentences with exactly one ___ and options are 4 short verb groups.',
        '',
        COMMON_RULES,
        '',
        'AVOID overused openings: ' + '; '.join(openings[:60]) + '.',
        'AVOID overused names: ' + ', '.join(names[:40]) + '.',
        'AVOID overused verbs (use other verbs where the tense target allows): ' + ', '.join(verbs[:30]) + '.',
    ]) + '\n'


def make_prompt(batch, items, avoid):
    kind, level = batch['kind'], batch['level']
    lines = [f"BATCH {batch['id']}: {len(batch['items'])} tasks, kind={kind}, level={level}. Output exactly {len(batch['items'])} JSON lines in this order, then '# check:'.",
             level_text(level), '',
             'TASKS (id | tenses in gap order | what is too hard in OLD: words to replace, GRAMMAR to simplify, TOO LONG to shorten | OLD):']
    for n, iid in enumerate(batch['items'], 1):
        it = items[iid][1]
        ts = ', '.join(tense_of(it))
        hw = ', '.join(batch['hard'].get(iid, [])[:8]) or '-'
        if kind in ('ob', 'cl'):
            ans = ' ; '.join(f"{i}) {b['answer']}" for i, b in enumerate(it['blanks'], 1))
            old = f"{it['prompt']}  => {ans}"
        else:
            if mc_style(it) == 'bare':
                old = f"style=bare | {it['prompt']} | answer: {it['options'][it['correct_option_index']]}"
            else:
                old = f"style=sentence | instruction: {it['prompt']} | correct: {it['options'][it['correct_option_index']]}"
        lines.append(f"{iid} | {ts} | {hw} | {old}")
    return '\n'.join(lines) + '\n'


# ------------------------------------------------------------------ commands
def cmd_plan(a):
    items = tense_items()
    rows = find_problems(items)
    BANK.mkdir(parents=True, exist_ok=True)
    for d in ('raw', 'final', 'reports', 'prompts'): (BANK / d).mkdir(exist_ok=True)
    groups = collections.defaultdict(list)
    hard = {}
    for r in rows:
        kind = {'open_brackets': 'ob', 'context_cloze': 'cl', 'multiple_choice': 'mc'}[r['type']]
        groups[(kind, r['level'])].append(r['id'])
        hard[r['id']] = r['hard']
    size = {'ob': 22, 'cl': 6, 'mc': 12}
    batches = []
    for (kind, level), ids in sorted(groups.items(), key=lambda x: (['ob', 'mc', 'cl'].index(x[0][0]), LEVELS.index(x[0][1]))):
        ids.sort(key=lambda i: (tense_of(items[i][1])[0], i))
        # interleave tenses: round-robin over tense buckets
        buckets = collections.defaultdict(list)
        for i in ids: buckets[tense_of(items[i][1])[0]].append(i)
        order = []
        while any(buckets.values()):
            for t in sorted(buckets):
                if buckets[t]: order.append(buckets[t].pop(0))
        n = max(1, -(-len(order) // size[kind]))
        per = -(-len(order) // n)
        for k in range(n):
            chunk = order[k * per:(k + 1) * per]
            if chunk:
                batches.append({'id': f'TL{len(batches) + 1:02d}', 'kind': kind, 'level': level, 'items': chunk,
                                'hard': {i: hard[i] for i in chunk}})
    plan = {'created': datetime.date.today().isoformat(), 'problems': len(rows), 'batches': batches}
    PLAN.write_text(json.dumps(plan, ensure_ascii=False, indent=1) + '\n')
    cmd_prompts(argparse.Namespace(ids=[]))
    print('problems', len(rows), 'batches', len(batches))
    for b in batches: print(b['id'], b['kind'], b['level'], len(b['items']))


def accepted_ids():
    ok = set()
    for f in (BANK / 'final').glob('*.jsonl'):
        for line in f.read_text().splitlines():
            if line.strip().startswith('{'):
                ok.add(json.loads(line)['id'])
    return ok


def cmd_retry(a):
    """Collect every planned item that has no accepted replacement yet into new batches RTnn (same kind/level)."""
    plan = load_plan(); items = tense_items(); avoid = avoid_lists(items); ok = accepted_ids()
    plan['batches'] = [b for b in plan['batches'] if not b['id'].startswith('RT')]
    pend = collections.defaultdict(list); hard = {}
    for b in plan['batches']:
        for i in b['items']:
            if i not in ok:
                pend[(b['kind'], b['level'])].append(i); hard[i] = b['hard'].get(i, [])
    n = 0
    for (kind, level), ids in sorted(pend.items(), key=lambda x: (x[0][0], LEVELS.index(x[0][1]))):
        for k in range(0, len(ids), a.size):
            chunk = ids[k:k + a.size]; n += 1
            plan['batches'].append({'id': f'RT{n:02d}', 'kind': kind, 'level': level, 'items': chunk,
                                    'hard': {i: hard[i] for i in chunk}})
    PLAN.write_text(json.dumps(plan, ensure_ascii=False, indent=1) + '\n')
    cmd_prompts(argparse.Namespace(ids=[]))
    for b in plan['batches']:
        if b['id'].startswith('RT'): print(b['id'], b['kind'], b['level'], len(b['items']))


def load_plan():
    return json.loads(PLAN.read_text())


def cmd_prompts(a):
    plan = load_plan(); items = tense_items(); avoid = avoid_lists(items)
    for b in plan['batches']:
        if a.ids and b['id'] not in a.ids: continue
        (BANK / 'prompts' / f"{b['id']}.txt").write_text(make_prompt(b, items, avoid))
    (BANK / 'prompts' / 'SETUP.txt').write_text(setup_prompt(avoid))
    print('prompts written')


# ------------------------------------------------------------------ validation
DUP = re.compile(r"\b([A-Za-z']+)\s+\1\b", re.I)


def typo_problems(text):
    p = []
    if DUP.search(text): p.append('repeated word: ' + DUP.search(text).group(0))
    if '  ' in text: p.append('double space')
    if re.search(r'\s[,.;:!?]', text): p.append('space before punctuation')
    if re.search(r'[,.;:!?][A-Za-z]', text): p.append('missing space after punctuation')
    if re.search(r'([,.;:!?])\1', text.replace('...', '')): p.append('doubled punctuation')
    if text.count('(') != text.count(')'): p.append('unbalanced brackets')
    if text.count('"') % 2: p.append('unbalanced quotes')
    if not re.search(r'[.!?"’”)]$', text.strip()): p.append('no final punctuation')
    for s in re.split(r'(?<=[.!?])\s+', text.strip()):
        if s and s[0].isalpha() and s[0].islower(): p.append('sentence starts lowercase: ' + s[:25]); break
    return p


def parse_ob_bracket(inner):
    """-> (base_verb, supplied) or (None, None). Forms: to V | not to V | adv / to V | subject words / to V."""
    inner = inner.strip()
    m = re.fullmatch(r"(not )?to ([a-z]+(?: [a-z]+){0,2})", inner)
    if m: return ('not ' if m.group(1) else '') + m.group(2), None
    m = re.fullmatch(r"((?:[A-Za-z' ]{1,25}? / )+)(not )?to ([a-z]+(?: [a-z]+){0,2})", inner)
    if m: return ('not ' if m.group(2) else '') + m.group(3), m.group(1)[:-3]
    return None, None


def fill(prompt, answers, kind):
    it = iter(answers)
    if kind == 'ob': return BR.sub(lambda m: next(it, ''), prompt)
    return re.sub(r'\{\{\d+:[^}]*\}\}', lambda m: next(it, ''), prompt)


_REFMAP = {}
def tense_ref_map():
    if not _REFMAP:
        for f, it in tense_items().values():
            tg = it.get('tags') or []
            if len(tg) == 1 and it.get('rule_refs') and len(it['rule_refs']) == 1:
                _REFMAP.setdefault(tg[0], it['rule_refs'][0])
    return _REFMAP


def build_new(old, raw):
    """Return (new item, problems) from the old item and a raw model object."""
    probs = []
    it = copy.deepcopy(old)
    kind = old['type']
    if kind in ('open_brackets', 'context_cloze'):
        blanks_raw = raw.get('blanks') or []
        oblanks = old['blanks']
        if 1 <= len(blanks_raw) < len(oblanks) and len(oblanks) > 2:
            # the old item had too many gaps for its target level: the model may have reduced the gap count
            pool = list(range(len(oblanks))); chosen = []
            for rb in blanks_raw:
                g = classify((rb.get('answer') or '').strip())
                j = next((k for k in pool if oblanks[k]['tense_or_construction'] == g), pool[0])
                pool.remove(j); chosen.append(j)
            oblanks = [oblanks[k] for k in chosen]
        if len(blanks_raw) != len(oblanks): probs.append(f"blank count {len(blanks_raw)} != {len(old['blanks'])}")
        prompt = (raw.get('prompt') or '').strip()
        if kind == 'open_brackets':
            marks = BR.findall(prompt)
        else:
            marks = re.findall(r'\{\{(\d+):([^}]*)\}\}', prompt)
            if [int(n) for n, _ in marks] != list(range(1, len(marks) + 1)): probs.append('gap numbers not 1..n')
        if len(marks) != len(oblanks): probs.append(f"gap markers {len(marks)} != {len(oblanks)}")
        if probs: return None, probs
        newblanks = []
        for i, (ob, rb) in enumerate(zip(oblanks, blanks_raw)):
            ans = (rb.get('answer') or '').strip()
            acc = [x.strip() for x in ([ans] + list(rb.get('accepted') or [])) if x and x.strip()]
            acc = list(dict.fromkeys(acc))
            if not ans: probs.append(f'gap {i + 1}: empty answer'); continue
            if kind == 'open_brackets':
                bv, adv = parse_ob_bracket(marks[i])
                if bv is None: probs.append(f'gap {i + 1}: bad bracket "({marks[i]})"'); continue
                base = bv
            else:
                base = marks[i][1].strip()
                if not re.fullmatch(r'(not )?[a-z]+(?: [a-z]+){0,2}', base): probs.append(f'gap {i + 1}: bad verb "{base}"'); continue
            tense = ob['tense_or_construction']
            got = classify(ans)
            if got and got != tense and tense in HEAD and ob['tense_or_construction'] != 'future_time_clause':
                probs.append(f"warn: gap {i + 1}: answer '{ans}' looks like {got}, expected {tense}")
            b = copy.deepcopy(ob)
            b['answer'] = ans; b['accepted_answers'] = acc; b['base_verb'] = base
            head = ob['explanation_ru'].split(' Основной ответ:')[0]
            if kind == 'open_brackets' or 'Подсказка' in head or '«' in head or tense not in HEAD:
                head = HEAD.get(tense, head)
            tail = f" Основной ответ: {ans}." + (f" Также принимается: {', '.join(a for a in acc if a != ans)}." if len(acc) > 1 else '')
            b['explanation_ru'] = head + tail
            newblanks.append(b)
        if [x for x in probs if not x.startswith('warn:')]: return None, probs
        it['prompt'] = prompt
        it['blanks'] = newblanks
        if len(newblanks) != len(old['blanks']):
            it['tags'] = sorted({b['tense_or_construction'] for b in newblanks})
            rm = tense_ref_map()
            it['rule_refs'] = [rm[t] for t in it['tags'] if t in rm] or old['rule_refs']
        answers = [b['answer'] for b in newblanks]
        it['answer_text'] = fill(prompt, answers, 'ob' if kind == 'open_brackets' else 'cl')
        if kind == 'context_cloze':
            it['answer'] = answers
            title = (raw.get('title') or '').strip().rstrip('.')
            if title:
                it['title'] = title + ('. Раскройте скобки в тексте.' if (old.get('title') or '').endswith('Раскройте скобки в тексте.') else '')
            it['explanation_ru'] = ' '.join(f"{i}) {b['explanation_ru']}" for i, b in enumerate(newblanks, 1))
        else:
            it['explanation_ru'] = ' '.join(f"{i}) {b['explanation_ru']}" for i, b in enumerate(newblanks, 1))
        text = it['answer_text']
        probs += typo_problems(re.sub(r'\{\{\d+:[^}]*\}\}', 'X', prompt)) + typo_problems(text)
        for b in newblanks:
            if DUP.search(b['answer']): probs.append('repeated word in answer: ' + b['answer'])
        return it, probs
    # multiple choice
    opts = [str(x).strip() for x in raw.get('options') or []]
    ci = raw.get('correct')
    if not isinstance(ci, int) or not (0 <= ci < len(opts)): return None, ['bad correct index']
    if len(opts) < len(old['options']) or len(opts) > 4: probs.append(f"{len(opts)} options, expected {len(old['options'])}")
    if len({o.lower() for o in opts}) != len(opts): probs.append('duplicate options')
    style = mc_style(old)
    if style == 'bare':
        prompt = (raw.get('prompt') or old['prompt']).strip()
    else:
        rp = (raw.get('prompt') or '').strip()
        prompt = rp if re.search('[А-Яа-я]', rp) and len(rp) > 20 else old['prompt']
        if prompt != old['prompt'] and 'передающее смысл:' in old['prompt'] and 'передающее смысл:' not in prompt:
            probs.append('translation instruction lost its wording')
    if style == 'bare' and prompt.count('___') != 1: probs.append('prompt needs exactly one ___')
    correct = opts[ci]
    tense = tense_of(old)[0]
    full = prompt.replace('___', correct) if style == 'bare' else correct
    it['options'] = opts; it['correct_option_index'] = ci; it['prompt'] = prompt
    it['answer'] = full if style == 'bare' else correct
    if 'summary' in old: it['summary'] = full if style == 'bare' else correct
    head = HEAD.get(tense, '')
    oe = old.get('explanation_ru', '')
    if oe.startswith('Правильный вариант:'):
        tail = oe[oe.find('Проверяется выбор'):] if 'Проверяется выбор' in oe else ''
        if style == 'bare':
            it['explanation_ru'] = f"Правильный вариант: {correct}. {head}".strip()
        else:
            it['explanation_ru'] = f"Правильный вариант: {correct}. {head} {tail}".strip()
    else:
        it['explanation_ru'] = (head + ' Остальные варианты неверны по форме или не подходят к контексту.').strip()
    if style == 'sentence':
        for o in opts: probs += [f'option "{o[:30]}": {x}' for x in typo_problems(o)]
    else:
        probs += typo_problems(full)
    # the correct option's tense
    got = classify(correct) if style == 'bare' else None
    if got and tense in HEAD and got != tense and tense != 'present_simple': probs.append(f"warn: correct option looks like {got}, expected {tense}")
    return it, probs


def level_problems(it, level):
    r = V2.audit_one(it)
    if r['over'] > 0:
        return ['level: still above %s - ' % level + '; '.join(V2.why(r))]
    return []


def read_raw(bid):
    p = BANK / 'raw' / f'{bid}.jsonl'
    out = []
    for line in p.read_text().splitlines():
        line = line.strip()
        if line.startswith('{'):
            try:
                out.append(json.loads(line))
            except json.JSONDecodeError:
                out.append(json.loads(repair_quotes(line)))
    return out


def repair_quotes(line):
    """Gemini's rendered text can lose backslashes before inner double quotes in string fields."""
    def fix(m):
        return m.group(1) + m.group(2).replace('\\"', '"').replace('"', '\\"') + m.group(3)
    for key, end in (('prompt', r'","blanks"'), ('title', r'","'), ('summary', r'","')):
        line = re.sub(r'("%s":")(.*?)(%s)' % (key, end), fix, line, count=1)
    return line


def all_other_texts(items, skip_ids):
    return {re.sub(r'\W+', ' ', (it.get('answer_text') or it.get('summary') or it['prompt']).lower()).strip(): iid
            for iid, (f, it) in items.items() if iid not in skip_ids}


def validate_batch(bid, final=False):
    plan = load_plan(); b = next(x for x in plan['batches'] if x['id'] == bid)
    items = tense_items()
    raws = read_raw(bid)
    by = {r.get('id'): r for r in raws}
    results = {}
    others = all_other_texts(items, set(b['items']))
    openings = collections.Counter(); verbs = collections.Counter()
    lines = [f"# {bid} ({b['kind']}, {b['level']}): {len(raws)} returned, {len(b['items'])} expected", '']
    errors = 0
    if [r.get('id') for r in raws] != b['items']:
        lines.append('- ❌ ids/order differ from the plan: ' + str([i for i in b['items'] if i not in by])[:200] + ' missing; extra ' + str([i for i in by if i not in b['items']])[:200])
    for iid in b['items']:
        old = items[iid][1]
        raw = by.get(iid)
        if raw is None: errors += 1; lines.append(f'- **{iid}** ❌ missing'); continue
        new, probs = build_new(old, raw)
        if new is not None:
            probs += level_problems(new, old['level'])
            key = re.sub(r'\W+', ' ', (new.get('answer_text') or new.get('summary') or new['prompt']).lower()).strip()
            if key in others: probs.append('duplicate of ' + others[key])
            if (new.get('answer_text') is not None and new.get('answer_text') == old.get('answer_text')) or (new.get('answer') == old.get('answer') and new.get('prompt') == old.get('prompt')): probs.append('identical to OLD')
            txt = new.get('answer_text') or new.get('answer') or ''
            w = re.findall(r"[A-Za-z']+", txt)
            if len(w) >= 2: openings[' '.join(w[:2]).lower()] += 1
        results[iid] = (new, probs)
        if [p for p in probs if not p.startswith('warn:')]: errors += 1
        show = (new.get('answer_text') or new.get('answer') or new['prompt']) if new else json.dumps(raw, ensure_ascii=False)[:200]
        lines.append(f"- **{iid}** {'❌' if [p for p in probs if not p.startswith('warn:')] else ('⚠️' if probs else '✅')} {show[:230]}")
        for p in probs: lines.append(f'  - {p}')
    rep = [k for k, n in openings.items() if n > 2]
    if rep: lines.append(f'\n- ⚠️ openings repeated >2 times in batch: {rep}')
    lines.insert(1, f'errors: {errors}')
    (BANK / 'reports' / f'{bid}.md').write_text('\n'.join(lines) + '\n')
    return results, errors


def cmd_validate(a):
    for bid in a.ids:
        _, e = validate_batch(bid)
        print(f'{bid}: errors {e} -> content/tense-levels/reports/{bid}.md')


def cmd_finalize(a):
    results, _ = validate_batch(a.id)
    drop = set(x for x in (a.drop or '').split(',') if x)
    out = []
    for iid, (new, probs) in results.items():
        if iid in drop or new is None or [p for p in probs if not p.startswith('warn:')]: continue
        out.append({'id': iid, 'item': new})
    (BANK / 'final' / f'{a.id}.jsonl').write_text(''.join(json.dumps(o, ensure_ascii=False) + '\n' for o in out))
    print(f'{a.id}: {len(out)}/{len(results)} accepted')


def cmd_status(a):
    plan = load_plan(); done = 0; total = 0
    for b in plan['batches']:
        f = BANK / 'final' / f"{b['id']}.jsonl"
        n = len(f.read_text().splitlines()) if f.exists() else None
        total += len(b['items']); done += n or 0
        print(b['id'], b['kind'], b['level'], len(b['items']), '->', n if n is not None else '-')
    print('accepted', done, 'of', total)


def cmd_apply(a):
    plan = load_plan()
    final = {}
    for f in sorted((BANK / 'final').glob('*.jsonl')):
        for line in f.read_text().splitlines():
            if line.strip():
                o = json.loads(line); final[o['id']] = o['item']
    manifest_path = ROOT / 'data/exercises/index.json'
    manifest = json.loads(manifest_path.read_text())
    old_v = manifest['content_versions']['tenses']
    day = datetime.date.today().isoformat()
    m = re.fullmatch(r'tenses-(\d{4}-\d{2}-\d{2})\.(\d+)', old_v)
    n = int(m.group(2)) + 1 if m and m.group(1) == day else 1
    version = f'tenses-{day}.{n}'
    changed = 0
    for d in manifest['parts']:
        p = ROOT / d['file']; data = json.loads(p.read_text()); touched = False
        for i, it in enumerate(data):
            if it['id'] in final:
                new = final[it['id']]; new['content_version'] = version
                data[i] = new; touched = True; changed += 1
        if touched:
            p.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
            d['levels3'] = dict(collections.Counter(x['level'] for x in data))
    manifest['content_versions']['tenses'] = version
    manifest['content_version'] = manifest.get('content_version')
    all_items = [i for d in manifest['parts'] for i in json.loads((ROOT / d['file']).read_text())]
    manifest['levels3'] = dict(collections.Counter(x['level'] for x in all_items))
    manifest['answer_slots'] = sum(len(i.get('blanks', [])) or 1 for i in all_items)
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    rel_path = ROOT / 'docs/current-release.json'
    rel = json.loads(rel_path.read_text()); rel['content_versions'] = manifest['content_versions']; rel['answer_slots'] = manifest['answer_slots']
    rel_path.write_text(json.dumps(rel, ensure_ascii=False, indent=2) + '\n')
    print('applied', changed, 'items; tenses version', version)


def main():
    ap = argparse.ArgumentParser(description=__doc__); sub = ap.add_subparsers(dest='cmd', required=True)
    sub.add_parser('plan'); sub.add_parser('status'); sub.add_parser('apply')
    p = sub.add_parser('retry'); p.add_argument('--size', type=int, default=16)
    p = sub.add_parser('prompts'); p.add_argument('ids', nargs='*')
    p = sub.add_parser('validate'); p.add_argument('ids', nargs='+')
    p = sub.add_parser('finalize'); p.add_argument('id'); p.add_argument('--drop')
    a = ap.parse_args()
    {'retry': cmd_retry, 'plan': cmd_plan, 'prompts': cmd_prompts, 'validate': cmd_validate, 'finalize': cmd_finalize, 'status': cmd_status, 'apply': cmd_apply}[a.cmd](a)


if __name__ == '__main__':
    main()
