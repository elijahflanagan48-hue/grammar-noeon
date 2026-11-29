#!/usr/bin/env python3
"""Infinitive · -ing: переписывание заданий, выше своего уровня, через Gemini (по образцу tense_rewrite.py).

  plan                 найти задания выше уровня и разбить на пачки (IGnn)
  prompts              записать SETUP и пачки в content/infinitive-levels/prompts
  validate IGnn        проверить raw/IGnn.jsonl -> reports/IGnn.md
  finalize IGnn [--drop id,id]   принять -> final/IGnn.jsonl
  retry [--size N]     собрать новые пачки RTnn из непринятых
  apply                записать принятые строки в docs/infinitive-gerund/source/part-*.jsonl
  status
Что меняется: только контекст (prompt) и, если нужно, глагол в скобке и ответ; пункт правила (ref) и пояснение (why_ru) сохраняются,
поэтому «решающее слово» из пояснения обязано остаться в новом задании.
"""
import argparse, collections, difflib, glob, json, os, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import ig_bank as IG  # noqa
import passive_level_audit as P  # noqa
_t = P.tokens
P.tokens = lambda s: _t(re.sub(r'[Ѐ-ӿ]+', ' ', s))
BANK = ROOT / 'content/infinitive-levels'
SRC = sorted((ROOT / 'docs/infinitive-gerund/source').glob('part-*.jsonl'))
LV = {'basic': 0, 'medium': 1, 'advanced': 2}
LIM = {'basic': (13, 26, 1), 'medium': (19, 40, 2), 'advanced': (27, 60, 9)}  # самое длинное предложение, слов всего, подчинённых
SUB = P.SUBORD
WORD = P.WORD
DUP = re.compile(r"\b([A-Za-z']+)\s+\1\b", re.I)


def rows_all():
    out = []
    for f in SRC:
        for n, line in enumerate(f.read_text(encoding='utf-8').splitlines()):
            if line.strip() and not line.startswith('```'):
                out.append(json.loads(line))
    return out


def level_of(row):
    it = IG.site_item(row)
    v, hard = P.vocab_level(it)
    text = P.item_text(it)
    if row['type'] == 'context_cloze':  # у текста размер считается по предложению, не по всему тексту
        sents = [s for s in re.split(r'(?<=[.!?])\s+', text.strip()) if s]
        longest = max(len(WORD.findall(s)) for s in sents)
        sub_max = max(len(SUB.findall(s)) for s in sents)
        s = 0 if longest <= 13 and sub_max <= 2 else 1 if longest <= 19 and sub_max <= 3 else 2 if longest <= 27 else 3
    else:
        s, _ = P.size_level(it)
    return max(v, s), v, s, hard


def load_plan():
    return json.loads((BANK / 'plan.json').read_text())


def save_plan(p):
    (BANK / 'plan.json').write_text(json.dumps(p, ensure_ascii=False, indent=1))


def accepted_ids():
    ids = set()
    for f in (BANK / 'final').glob('*.jsonl'):
        for l in f.read_text().splitlines():
            if l.strip():
                ids.add(json.loads(l)['id'])
    return ids


def kind(t):
    return {'open_brackets': 'ob', 'multiple_choice': 'mc', 'context_cloze': 'cl'}[t]


def cmd_plan(a):
    for d in ('raw', 'final', 'reports', 'prompts'):
        (BANK / d).mkdir(parents=True, exist_ok=True)
    rows = rows_all()
    bad = collections.defaultdict(list)
    for r in rows:
        if r['type'] == 'translation_ru_en':
            continue
        req, v, s, hard = level_of(r)
        if req > LV[r['level']]:
            bad[(r['type'], r['level'])].append(r['id'])
    size = {'open_brackets': 22, 'multiple_choice': 16, 'context_cloze': 6}
    batches = []
    for (t, lv), ids in sorted(bad.items()):
        for k in range(0, len(ids), size[t]):
            batches.append({'id': 'IG%02d' % (len(batches) + 1), 'type': t, 'level': lv, 'ids': ids[k:k + size[t]]})
    save_plan({'batches': batches})
    print(len(batches), 'batches,', sum(len(b['ids']) for b in batches), 'items')
    cmd_prompts(argparse.Namespace(ids=None))


SETUP = """NOEON INFINITIVE REWRITE: SETUP. I will send batches of old English grammar tasks (to do / doing / do after verbs, adjectives, prepositions) for Russian-speaking learners. For each OLD task write a NEW task for the SAME grammar point: keep the id, keep the word or structure that decides the form (it is given as KEY), but use a fresh situation with simpler, more common words. Reply "ready" now; apply these rules to every following batch.

FORMATS (one JSON object per line):
kind=ob: {"id":"<id>","prompt":"One sentence (or two) with exactly one (verb) in brackets: base form, one word.","answer":"to do | doing | do | to have done | being done ...","accept":["same as answer", "other form only if equally correct"]}
kind=mc: {"id":"<id>","prompt":"...","options":["..","..","..",".."],"answer_index":<0-3>}  either prompt with one ___ and 4 short forms (to see / seeing / see / to seeing) or prompt exactly "Which sentence is correct?" and 4 complete sentences that differ only in the verb form or the preposition. Exactly one option is correct, the 3 wrong ones are clearly wrong in this sentence. Vary the position of the correct option.
kind=cl: {"id":"<id>","prompt":"A short connected text with gaps {{1}} {{2}} ... in order","blanks":[{"verb":"base form","answer":"form","accept":["form"]}]}  keep the same number of gaps and the same kinds of forms in the same order; 45-80 words.

RULES
1. The KEY word or structure must stay in the new task (for example want, avoid, look forward to, the first, too ... to, stop, remember). The answer FORM must be the same kind as in OLD (to do / doing / bare / perfect / passive). You may change the bracket verb only if the OLD verb is in the hard-words list.
2. Exactly one form must be right from the context. For remember / forget / stop / try / regret / go on / mean use a clear marker (last summer, before you leave, but it was too heavy, why not try). If two forms are really equal, put both in accept. No hints, no names of forms, no Russian in English text.
3. Replace the listed hard words with everyday words. Use common situations (home, school, work, shops, travel, friends, sport, health, phones). No brands, real people, politics, violence.
4. LEVEL LIMITS (a strict checker measures them): basic = only A1-A2 words, every sentence at most 11 words, at most 1 subordinate word (because, when, if, that, while...), no rare words; medium = common B1 words, every sentence at most 17 words; advanced = B1-B2 words, every sentence at most 25 words, at most one rare word.
5. Variety: every task has a different opening and situation; use short names (Tom, Ann, Sam, Mia, Ben, Leo, Kate, Dan, Eva, Max) at most 3 times in a batch; each bracket verb at most twice in the batch.
6. Proofread each task: no word written twice in a row, no missing or double spaces, sentences start with a capital letter and end with . ? or !, correct spelling (British), natural English, the answer fits grammatically.
Output exactly one JSON object per line in the given order, then one last line starting with '# check:' and the counts. No code fences, no other text.
"""


def make_prompt(b, rows):
    by = {r['id']: r for r in rows}
    out = ['BATCH %s: %d tasks, kind=%s, level=%s. Output exactly %d JSON lines in this order, then \'# check:\'.' % (b['id'], len(b['ids']), kind(b['type']), b['level'].upper(), len(b['ids']))]
    out.append({'basic': 'LEVEL BASIC: A1-A2 words only, every sentence at most 11 words, at most 1 subordinate word.',
                'medium': 'LEVEL MEDIUM: common B1 words, every sentence at most 17 words.',
                'advanced': 'LEVEL ADVANCED: B1-B2 words, every sentence at most 25 words, at most one rare word.'}[b['level']])
    out.append('TASKS (id | KEY | hard words to replace | OLD => answer):')
    for i in b['ids']:
        r = by[i]
        oldt = r['prompt'] + ' ' + (' '.join(r.get('options') or []) or ' '.join(x['answer'] for x in r.get('blanks') or []) or r.get('answer', ''))
        kt = key_in(r.get('why_ru', ''), oldt) if r['type'] != 'context_cloze' else key_in(' '.join(x['why_ru'] for x in r['blanks']), oldt)
        key = ' '.join(dict.fromkeys(kt)) or '-'
        hard = ', '.join(sorted({h[0].strip('()') for h in level_of(r)[3] if not any(h[0].strip('()').lower().startswith(t[:4]) for t in kt)})) or '-'
        if r['type'] == 'open_brackets':
            out.append('%s | KEY: %s | %s | %s => %s' % (i, key, hard, r['prompt'], ' / '.join(r['accept'])))
        elif r['type'] == 'multiple_choice':
            out.append('%s | KEY: %s | %s | %s || options: %s || correct: %d' % (i, key, hard, r['prompt'], ' ; '.join(r['options']), r['answer_index']))
        else:
            out.append('%s | KEY: %s | %s | %s || gaps: %s' % (i, ' ; '.join(' '.join(w for w in re.findall(r"[A-Za-z']+", x['why_ru']) if len(w)>2 and w.lower() not in ('doing','the','and')) for x in r['blanks']), hard, r['prompt'],
                                                      ' ; '.join('%d) %s -> %s' % (k, x['verb'], x['answer']) for k, x in enumerate(r['blanks'], 1))))
    return '\n'.join(out)


def cmd_prompts(a):
    rows = rows_all(); plan = load_plan()
    for b in plan['batches']:
        if getattr(a, 'ids', None) and b['id'] not in a.ids:
            continue
        (BANK / 'prompts' / (b['id'] + '.txt')).write_text(make_prompt(b, rows))
    (BANK / 'prompts' / 'SETUP.txt').write_text(SETUP)
    print('prompts written')


# ------------------------------------------------------------------ validation
def typo_problems(text):
    p = []
    if DUP.search(text): p.append('repeated word: ' + DUP.search(text).group(0))
    if '  ' in text: p.append('double space')
    if re.search(r'\s[,.;:!?]', text): p.append('space before punctuation')
    if re.search(r'[,.;:!?][A-Za-z]', text): p.append('missing space after punctuation')
    if text.count('(') != text.count(')'): p.append('unbalanced brackets')
    if text.count('"') % 2: p.append('unbalanced quotes')
    if not re.search(r'[.!?"’”\')]$', text.strip()): p.append('no final punctuation')
    for s in re.split(r'(?<=[.!?])\s+', text.strip()):
        if s and s[0].isalpha() and s[0].islower(): p.append('sentence starts lowercase: ' + s[:25]); break
    return p


def read_raw(path):
    out = []
    for l in path.read_text().splitlines():
        l = l.strip()
        if not l.startswith('{'): continue
        try: out.append(json.loads(l))
        except Exception:
            try: out.append(json.loads(re.sub(r'(?<=[\w.,?!])"(?=[\w ])', r'\\"', l)))
            except Exception: out.append({'_bad': l[:80]})
    return out


def key_tokens(why):
    return [w.lower() for w in re.findall(r"[A-Za-z']+", why or '') if len(w) > 2 and w.lower() not in ('doing', 'the', 'and', 'ing', "it's")]


ALIAS = {'give': 'gave', 'forget': 'forgot', 'begin': 'began', 'think': 'thought', 'teach': 'taught', 'keep': 'kept', 'leave': 'left', 'say': 'said',
         'tell': 'told', 'spend': 'spent', 'forbid': 'forbade', 'would': "'d", 'mean': 'meant', 'go': 'went', 'run': 'ran', 'see': 'saw', 'make': 'made'}


EQUAL = {'like', 'love', 'hate', 'prefer', 'begin', 'start', 'continue', 'intend', 'bother', 'dislike'}


def window(text):
    i = text.find('(')
    return ' '.join(re.findall(r"[A-Za-z']+", text[:i])[-4:]).lower() if i > 0 else None


def key_in(why, oldtext):
    w = window(oldtext)
    low = w if w is not None else oldtext.lower()
    vst = [v[:4].lower() for v in IG.BRACKET.findall(oldtext)]
    return [t for t in key_tokens(why) if t not in ('practise', 'rely', 'straightforward', 'encourage', 'hesitate', 'detest', 'fancy') and (t[:4] in low or ALIAS.get(t, '@@') in low) and t[:4] not in vst]


def has_key(text, why, oldtext=None):
    low = text.lower()
    kt = key_in(why, oldtext) if oldtext is not None else key_tokens(why)
    nw = window(text)
    low = (nw + ' ' + low) if nw else low
    return all(t[:4] in low or ALIAS.get(t, '@@') in low for t in kt)


def build_new(old, new):
    if '_bad' in new: return None, ['bad json']
    m = dict(old); m['_src'] = 'raw'; probs = []
    t = old['type']
    if t == 'open_brackets':
        for k in ('prompt', 'answer', 'accept'):
            if k not in new: return None, ['missing ' + k]
        m['prompt'] = new['prompt'].strip(); m['answer'] = new['answer'].strip()
        m['accept'] = [x.strip() for x in new['accept']]
        if m['answer'] not in m['accept']: m['accept'].insert(0, m['answer'])
        if not has_key(m['prompt'] + ' ' + m['answer'], old['why_ru'], old['prompt'] + ' ' + old['answer']): probs.append('key word lost: ' + ' '.join(key_tokens(old['why_ru'])))
        ov = IG.BRACKET.findall(old['prompt']); nv = IG.BRACKET.findall(m['prompt'])
        if ov and nv and IG.classify(old['answer'], ov[0]) != IG.classify(m['answer'], nv[0]): probs.append('answer form changed: %s -> %s' % (IG.classify(old['answer'], ov[0]), IG.classify(m['answer'], nv[0])))
        texts = [m['prompt']]
        nwin = (window(m['prompt']) or '').split(); owin = (window(old['prompt']) or '').split()
        if (set(nwin) & EQUAL) - set(owin) and len({(IG.classify(a, nv[0]) or '?').split('-')[0] for a in m['accept']} & {'to', 'ing'}) < 2:
            probs.append('trigger allows both to-do and -ing: put both in accept or change the verb')
    elif t == 'multiple_choice':
        for k in ('prompt', 'options', 'answer_index'):
            if k not in new: return None, ['missing ' + k]
        m['prompt'] = new['prompt'].strip(); m['options'] = [x.strip() for x in new['options']]; m['answer_index'] = new['answer_index']
        if (old['prompt'] == IG.SENTENCE_MC) != (m['prompt'] == IG.SENTENCE_MC): probs.append('mc style changed')
        right = m['options'][m['answer_index']] if isinstance(m['answer_index'], int) and 0 <= m['answer_index'] < len(m['options']) else ''
        if not has_key(m['prompt'] + ' ' + right, old['why_ru'], old['prompt'] + ' ' + ' '.join(old['options'])): probs.append('key word lost: ' + ' '.join(key_tokens(old['why_ru'])))
        texts = [m['prompt']] + m['options']
    else:
        if 'prompt' not in new or 'blanks' not in new or len(new['blanks']) != len(old['blanks']): return None, ['blank count']
        m['prompt'] = new['prompt'].strip()
        m['blanks'] = []
        for ob, nb in zip(old['blanks'], new['blanks']):
            b = dict(ob); b['verb'] = (nb.get('verb') or '').strip(); b['answer'] = (nb.get('answer') or '').strip()
            b['accept'] = [x.strip() for x in nb.get('accept') or [b['answer']]]
            if b['answer'] not in b['accept']: b['accept'].insert(0, b['answer'])
            if IG.classify(ob['answer'], ob['verb']) and IG.classify(ob['answer'], ob['verb']).split('-')[0] != (IG.classify(b['answer'], b['verb']) or '?').split('-')[0]:
                probs.append('gap form changed: %s -> %s' % (ob['answer'], b['answer']))
            m['blanks'].append(b)
        full = re.sub(r'\{\{\d+\}\}', ' '.join(x['answer'] for x in m['blanks'][:1]), m['prompt'])
        for ob in old['blanks']:
            if not has_key(m['prompt'] + ' ' + ' '.join(x['answer'] for x in m['blanks']), ob['why_ru'], old['prompt'] + ' ' + ' '.join(x['answer'] for x in old['blanks'])): probs.append('key word lost: ' + ' '.join(key_tokens(ob['why_ru']))); break
        texts = [m['prompt']]
    for tx in texts:
        pr = typo_problems(re.sub(r'\{\{\d+\}\}|___', 'X', tx))
        if t == 'multiple_choice' and tx is not m['prompt']:
            pr = [x for x in pr if not x.startswith(('no final punctuation', 'sentence starts lowercase'))]
        probs += pr
    errs, warns = IG.check([m])
    probs += [e.split(': ', 1)[-1] for e in errs]
    req, v, s, hard = level_of(m)
    kt = key_tokens(' '.join([old.get('why_ru', '')] + [b.get('why_ru', '') for b in old.get('blanks', [])]))
    nonkey = [h for h in hard if not any(h[0].strip('()').lower().startswith(t[:4]) for t in kt) and h[0].strip('()').lower()[:4] not in [x[:4].lower() for x in IG.BRACKET.findall(old['prompt'])] and h[0].strip('()').lower() not in ('forbade', 'dreamt', 'postpone')]
    if req > LV[old['level']] and (nonkey or s > LV[old['level']]):
        probs.append('level: needs %s (vocab %d, size %d); hard: %s' % (P.NAMES[req], v, s, ', '.join(h[0] for h in hard[:4])))
    if t == 'open_brackets' and m['prompt'] == old['prompt'] or t == 'multiple_choice' and m['prompt'] == old['prompt'] and m['options'] == old['options']:
        probs.append('identical to OLD')
    m.pop('_src', None)
    return m, probs


def validate_batch(bid):
    plan = load_plan(); b = next(x for x in plan['batches'] if x['id'] == bid)
    rows = {r['id']: r for r in rows_all()}
    raw = {r.get('id'): r for r in read_raw(BANK / 'raw' / (bid + '.jsonl'))}
    res = []; bad = 0
    verbs = collections.Counter(); starts = collections.Counter()
    for i in b['ids']:
        old = rows[i]
        if i not in raw:
            res.append((i, None, ['missing from Gemini output'])); bad += 1; continue
        m, pr = build_new(old, raw[i])
        if m:
            if old['type'] == 'open_brackets':
                for v in IG.BRACKET.findall(m['prompt']): verbs[v] += 1
            starts[' '.join(m['prompt'].lower().split()[:2])] += 1
        hardprobs = [x for x in pr]
        if hardprobs: bad += 1
        res.append((i, m, pr))
    for i, m, pr in res:
        if m and old_type(rows, i) == 'open_brackets':
            for v in IG.BRACKET.findall(m['prompt']):
                if verbs[v] > 2: pr.append('verb %s used %d times in batch' % (v, verbs[v]))
        if m and starts[' '.join(m['prompt'].lower().split()[:2])] > 2: pr.append('opening repeated in batch')
    lines = ['# %s (%s, %s): %d returned, %d expected' % (bid, b['type'], b['level'], len(raw), len(b['ids'])), 'errors: %d' % sum(1 for r in res if r[2]), '']
    for i, m, pr in res:
        old = rows[i]
        if m is None: lines.append('- **%s** ❌ %s' % (i, '; '.join(pr))); continue
        txt = P.item_text(IG.site_item(m))
        lines.append('- **%s** %s %s' % (i, '❌' if pr else '✅', txt))
        lines.append('  - OLD: %s' % P.item_text(IG.site_item(old)))
        for x in pr: lines.append('  - ' + x)
    (BANK / 'reports' / (bid + '.md')).write_text('\n'.join(lines) + '\n')
    return res, sum(1 for r in res if r[2])


def old_type(rows, i):
    return rows[i]['type']


def cmd_validate(a):
    for bid in a.ids:
        _, e = validate_batch(bid)
        print('%s: errors %d -> reports/%s.md' % (bid, e, bid))


def cmd_finalize(a):
    res, _ = validate_batch(a.id)
    drop = set((a.drop or '').split(','))
    ok = [m for i, m, pr in res if m and not pr and i not in drop]
    (BANK / 'final' / (a.id + '.jsonl')).write_text(''.join(json.dumps(m, ensure_ascii=False) + '\n' for m in ok))
    print('%s: %d/%d accepted' % (a.id, len(ok), len(res)))


def cmd_retry(a):
    plan = load_plan(); acc = accepted_ids()
    keep = plan['batches']
    rows = {r['id']: r for r in rows_all()}
    pend = collections.defaultdict(list)
    for b in keep:
        for i in b['ids']:
            if i not in acc and i not in [x for y in pend.values() for x in y]: pend[(b['type'], b['level'])].append(i)
    new = []
    size = {'open_brackets': a.size, 'multiple_choice': max(8, a.size * 2 // 3), 'context_cloze': 8}
    for (t, lv), ids in sorted(pend.items()):
        for k in range(0, len(ids), size[t]):
            new.append({'id': '%s%02d' % (a.tag, len(new) + 1), 'type': t, 'level': lv, 'ids': ids[k:k + size[t]]})
    plan['batches'] = new
    for b in plan['batches']:
        if b['id'].startswith('RT'): pass
    save_plan(plan)
    for b in new:
        (BANK / 'prompts' / (b['id'] + '.txt')).write_text(make_prompt(b, rows.values() and list(rows.values())))
        print(b['id'], b['type'], b['level'], len(b['ids']))


def cmd_apply(a):
    new = {}
    for f in sorted((BANK / 'final').glob('*.jsonl')):
        for l in f.read_text().splitlines():
            if l.strip():
                r = json.loads(l); new[r['id']] = r
    n = 0
    for f in SRC:
        out = []
        for line in f.read_text(encoding='utf-8').splitlines():
            if line.strip() and not line.startswith('```'):
                r = json.loads(line)
                if r['id'] in new:
                    nr = new[r['id']]
                    r = {k: nr[k] for k in r if k in nr}
                    r = {**{k: v for k, v in json.loads(line).items()}, **r}
                    n += 1
                line = json.dumps(r, ensure_ascii=False)
            out.append(line)
        f.write_text('\n'.join(out) + '\n', encoding='utf-8')
    print('applied', n, 'rows')


def cmd_status(a):
    plan = load_plan(); acc = accepted_ids()
    tot = sum(len(b['ids']) for b in plan['batches'])
    for b in plan['batches']:
        print(b['id'], b['type'], b['level'], len(b['ids']), '->', sum(1 for i in b['ids'] if i in acc) or '-')
    print('accepted', len(acc), 'of', tot)


def main():
    ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest='cmd', required=True)
    sp.add_parser('plan'); p = sp.add_parser('prompts'); p.add_argument('ids', nargs='*')
    p = sp.add_parser('validate'); p.add_argument('ids', nargs='+')
    p = sp.add_parser('finalize'); p.add_argument('id'); p.add_argument('--drop')
    p = sp.add_parser('retry'); p.add_argument('--size', type=int, default=36); p.add_argument('--tag', default='B')
    sp.add_parser('apply'); sp.add_parser('status')
    a = ap.parse_args()
    {'plan': cmd_plan, 'prompts': cmd_prompts, 'validate': cmd_validate, 'finalize': cmd_finalize, 'retry': cmd_retry, 'apply': cmd_apply, 'status': cmd_status}[a.cmd](a)


if __name__ == '__main__':
    main()
