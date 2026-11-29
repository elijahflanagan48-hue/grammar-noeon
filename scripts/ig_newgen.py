#!/usr/bin/env python3
"""Infinitive · -ing: новые форматы (error_fix, transformation, translation_ru_en) через Gemini.

  plan | prompts | validate Nxx | finalize Nxx [--drop a,b] | status
"""
import argparse, json, random, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import ig_bank as IG  # noqa
import ig_rewrite as R  # noqa

BANK = ROOT / 'content/infinitive-new'
PART_D = ROOT / 'docs/infinitive-gerund/source/part-D.jsonl'
TARGETS = [t for t in IG.TARGETS if t != 'ig_mixed']
SCENES = ['kitchen', 'train', 'school', 'garden', 'hospital', 'airport', 'office', 'football', 'museum', 'birthday', 'weather', 'shopping', 'phone',
          'hotel', 'farm', 'library', 'beach', 'cinema', 'neighbour', 'holiday', 'bike', 'restaurant', 'teacher', 'homework', 'music', 'market',
          'bus', 'concert', 'computer', 'park', 'doctor', 'weekend', 'interview', 'wedding', 'camping', 'gym', 'baby', 'river', 'snow', 'exam']
GLOSS = {
    'ig-verb-to': 'verb + to do', 'ig-want': 'want/need/hope/plan/would like + to do', 'ig-decide': 'decide/agree/refuse/promise/offer + to do',
    'ig-manage': 'manage/afford/fail/pretend + to do', 'ig-seem': 'seem/appear/happen/tend + to do', 'ig-wh': 'wh-word/whether + to do (know how to, where to)',
    'ig-verb-ing': 'verb + doing', 'ig-enjoy': 'enjoy/mind/fancy/dislike + doing', 'ig-avoid': 'avoid/risk/miss/postpone/delay + doing',
    'ig-finish': 'finish/keep/practise/give up + doing', 'ig-admit': 'admit/deny/suggest/recommend/consider + doing', 'ig-go': 'go + doing / spend time doing / busy doing',
    'ig-worth': "worth doing / it is no use doing / can't help doing", 'ig-prep': 'preposition + doing (after, before, without, by, instead of)',
    'ig-prep-verb': 'verb + preposition + doing (insist on, apologise for)', 'ig-prep-adj': 'adjective + preposition + doing (good at, tired of, afraid of)',
    'ig-prep-obj': 'verb + sb + preposition + doing (thank sb for, stop sb from)', 'ig-prep-free': 'free-standing preposition phrases + doing',
    'ig-to-prep': 'to as a preposition + doing (look forward to, be used to, object to)', 'ig-bare': 'bare infinitive without to',
    'ig-modal': 'modal verb + bare infinitive', 'ig-make-let': 'make/let sb + bare infinitive', 'ig-help': 'help (sb) + do / to do',
    'ig-senses': 'see/hear/watch/feel sb + do or doing', 'ig-rather': "would rather / had better + bare infinitive",
    'ig-object': 'verb + sb + to do / doing', 'ig-obj-to': 'ask/tell/want/allow/advise sb + to do', 'ig-obj-ing': 'catch/find/imagine sb + doing',
    'ig-suggest': 'suggest/recommend + doing (not suggest sb to do)', 'ig-forbid': 'forbid/allow/permit sb to do vs permit/forbid + doing',
    'ig-poss': 'possessive/object before -ing (mind my/me doing)', 'ig-believe': 'believe/consider/know sb to be',
    'ig-adj': 'adjective + to do / of/for sb to do', 'ig-adj-to': 'glad/happy/easy/hard/ready + to do', 'ig-too': 'too ... to do / ... enough to do',
    'ig-first': 'the first/last/only/next + to do', 'ig-noun-to': 'noun + to do (a chance to, time to, a way to)', 'ig-purpose': '(in order) to do for purpose',
    'ig-subject': 'doing / to do as the subject (It is nice to ..., Swimming is ...)',
    'ig-meaning': 'verbs with a change of meaning', 'ig-remember': 'remember + to do vs doing', 'ig-forget': 'forget + to do vs doing',
    'ig-stop': 'stop to do vs stop doing', 'ig-try': 'try to do vs try doing', 'ig-regret': 'regret + to do vs doing', 'ig-go-on': 'go on to do vs go on doing',
    'ig-mean': 'mean to do vs mean doing', 'ig-need': 'need to do vs need doing', 'ig-afraid': 'afraid to do vs afraid of doing',
    'ig-sorry': 'sorry to do vs sorry for doing', 'ig-interested': 'interested in doing vs interested to do', 'ig-like': 'like/love/hate/prefer + to do vs doing',
    'ig-same': 'verbs with no change of meaning (begin, start, continue)', 'ig-love': 'would like/would love/would prefer + to do', 'ig-used': 'used to do vs be used to doing',
    'ig-forms': 'special forms of infinitive/gerund', 'ig-perf-inf': 'to have done (perfect infinitive)', 'ig-cont-inf': 'to be doing (continuous infinitive)',
    'ig-pass': 'to be done / being done (passive forms)', 'ig-perf-ger': 'having done (perfect gerund)', 'ig-needs': 'needs doing = needs to be done',
    'ig-unreal': 'was/were to have done, hoped to have done (unreal past)', 'ig-neg': 'negative forms: not to do, not doing'}
LIMITS = {'basic': 'A1-A2 words only, every sentence at most 11 words, at most 1 subordinate word',
          'medium': 'common B1 words, every sentence at most 17 words',
          'advanced': 'B1-B2 words, every sentence at most 25 words, at most one rare word'}
SETUP = {
 'error_fix': """FORMAT error_fix. One English sentence that tests the given rule. If has_error is true the sentence contains exactly ONE error in the infinitive / -ing / bare-infinitive form (wrong form after the trigger word) and `answer` is the same sentence corrected (change only the faulty form, nothing else). If has_error is false the sentence is already correct and `answer` equals `prompt` exactly. The corrected sentence must be the ONLY correct version: do not use triggers where both to-do and doing are acceptable (like, love, hate, prefer, start, begin, continue, intend, bother). Real learner mistakes only (enjoy to swim, suggested me to go, made me to wait, looking forward to meet, too tired for to walk). No spelling mistakes, no other grammar mistakes, no hints, no Russian in the sentence.
Output line: {"id":"..","ref":"<anchor>","prompt":"..","has_error":true|false,"answer":"..","why_ru":"..."}
why_ru: a short Russian explanation (up to 150 characters) of the rule, e.g. "enjoy + doing: после enjoy идёт -ing, а не to do." For has_error=false say why the sentence is correct.""",
 'transformation': """FORMAT transformation. `prompt` = original sentence + ' → ' + the beginning of the new sentence + ' …' (arrow with spaces, then the beginning, then a space and the ellipsis character …). Example: She was so tired that she could not walk any further. → She was too tired …
The learner rewrites the WHOLE sentence starting with that beginning, and the rewrite must use the infinitive / gerund pattern named in the rule so that the beginning forces ONE structure. Meaning must stay the same. `answer` = the full new sentence; `accept` = 1-4 full variants (contractions, 'she' instead of a name, a safe synonym), EVERY variant must start exactly with the given beginning. No Russian. No hints.
Output line: {"id":"..","ref":"<anchor>","prompt":"..","answer":"..","accept":["..",".."],"why_ru":"..."}
why_ru: short Russian explanation (up to 150 characters) of the pattern used.""",
 'translation_ru_en': """FORMAT translation_ru_en. `prompt` = a Russian sentence (natural, 6-14 words) that can only be translated with an infinitive / gerund / bare infinitive pattern of the given rule. `answer` = the best English translation; `accept` = 2-5 acceptable English translations (the answer included; contractions, natural synonyms, 'she'/'her' alternatives); all of them must use a correct pattern. No Russian in answers.
Output line: {"id":"..","ref":"<anchor>","prompt":"<Russian>","answer":"..","accept":["..",".."],"why_ru":"..."}
why_ru: short Russian explanation (up to 150 characters) of the pattern."""}


def cmd_plan(a):
    tasks = []
    nid = {'error_fix': 1001, 'transformation': 1101, 'translation_ru_en': 1201}
    spec = [('error_fix', 96), ('transformation', 64), ('translation_ru_en', 30)]
    lv_cycle = ['basic', 'medium', 'medium', 'advanced', 'basic', 'medium', 'advanced', 'basic', 'medium', 'advanced']
    for tp, n in spec:
        for k in range(n):
            target = 'ig_mixed' if tp == 'translation_ru_en' else TARGETS[k % len(TARGETS)]
            allowed = sorted(IG.ANCHORS - {'ig-map', 'ig-after', 'ig-finder', 'ig-traps'}) if target == 'ig_mixed' else sorted(IG.TARGETS[target][1])
            t = dict(id='ig-%04d' % nid[tp], type=tp, target=target, level=lv_cycle[(k * 3 + (1 if tp == 'transformation' else 0)) % 10],
                     scene=SCENES[(k * 7 + len(tp)) % len(SCENES)], allowed=allowed)
            if tp == 'error_fix':
                t['has_error'] = (k // len(TARGETS)) % 4 != 3
            tasks.append(t); nid[tp] += 1
    BANK.mkdir(parents=True, exist_ok=True)
    (BANK / 'plan.json').write_text(json.dumps(tasks, ensure_ascii=False, indent=1))
    print(len(tasks), 'tasks')


def batches():
    tasks = json.loads((BANK / 'plan.json').read_text())
    out, size = [], {'error_fix': 32, 'transformation': 32, 'translation_ru_en': 30}
    for tp in ('error_fix', 'transformation', 'translation_ru_en'):
        ts = [t for t in tasks if t['type'] == tp]
        for k in range(0, len(ts), size[tp]):
            out.append(ts[k:k + size[tp]])
    return out


def bid(i):
    return 'N%02d' % (i + 1)


def cmd_prompts(a):
    (BANK / 'prompts').mkdir(exist_ok=True)
    for i, b in enumerate(batches()):
        tp = b[0]['type']
        lines = ['BATCH %s: %d new tasks, kind=%s. Output exactly %d JSON lines in this order (one per task id), then "# check:". Ignore earlier output formats: use only the line format below.' % (bid(i), len(b), tp, len(b)),
                 SETUP[tp],
                 'LEVELS: basic = %s; medium = %s; advanced = %s. Keep to the level given for each task. Everyday situations; use the SCENE word as the setting of the sentence (not necessarily as a key word). Each task lists the allowed RULE anchors: choose ONE of them (field ref) so that the sentence really tests it. Use a different trigger verb / structure in each task: no verb may be the key more than twice in this batch; no two sentences may open with the same two words; do not reuse names more than once; vary subjects (I, she, they, the teacher, Tom and Anna...). British spelling. Final punctuation required. No repeated words.' % (LIMITS['basic'], LIMITS['medium'], LIMITS['advanced']),
                 'RULE anchors: ' + '; '.join('%s = %s' % (k, v) for k, v in GLOSS.items()),
                 'TASKS (id | level | scene | allowed refs%s):' % (' | has_error' if tp == 'error_fix' else '')]
        for t in b:
            lines.append('%s | %s | %s | %s%s' % (t['id'], t['level'].upper(), t['scene'], 'any anchor above' if t['target'] == 'ig_mixed' else ','.join(t['allowed']), (' | has_error=' + str(t['has_error']).lower()) if tp == 'error_fix' else ''))
        (BANK / 'prompts' / (bid(i) + '.txt')).write_text('\n'.join(lines) + '\n')
        print(bid(i), tp, len(b))


def read_raw(path):
    out = []
    for l in Path(path).read_text().splitlines():
        l = l.strip()
        if l.startswith('{'):
            try:
                out.append(json.loads(l))
            except Exception:
                out.append({'_bad': l[:90]})
    return out


def build_row(t, g):
    r = {'id': t['id'], 'target': t['target'], 'type': t['type'], 'level': t['level'], 'ref': g.get('ref'), 'prompt': (g.get('prompt') or '').strip(),
         'why_ru': (g.get('why_ru') or '').strip(), '_src': 'new:' + t['id']}
    r['answer'] = (g.get('answer') or '').strip()
    if t['type'] == 'error_fix':
        r['has_error'] = g.get('has_error')
        r['accept'] = [r['answer']]
    else:
        acc = [x.strip() for x in (g.get('accept') or []) if isinstance(x, str)]
        if r['answer'] and r['answer'] not in acc:
            acc.insert(0, r['answer'])
        r['accept'] = acc
    return r


def tok(s):
    return re.findall(r"[A-Za-z']+", s.lower())


def base_rows():
    return [r for r in R.rows_all() if int(r['id'][3:]) <= 1000]


def done_rows():
    return [json.loads(l) for l in PART_D.read_text().splitlines() if l.strip().startswith('{')] if PART_D.exists() else []


def cmd_validate(a):
    bs = {bid(i): b for i, b in enumerate(batches())}
    b = bs[a.id]; tp = b[0]['type']
    raw = read_raw(BANK / 'raw' / (a.id + '.jsonl'))
    base, done = base_rows(), done_rows()
    rep = ['# %s (%s): %d returned, %d expected' % (a.id, tp, len(raw), len(b)), '']
    rows, bad = [], {}
    for k, t in enumerate(b):
        g = raw[k] if k < len(raw) else {'_bad': 'missing'}
        if '_bad' in g or g.get('id') != t['id']:
            bad[t['id']] = ['bad or missing line / id order']; rows.append(None); continue
        r = build_row(t, g); rows.append(r); probs = []
        if r['ref'] not in t['allowed']:
            probs.append('ref %s not allowed here' % r['ref'])
        if tp == 'error_fix' and r['has_error'] != t['has_error']:
            probs.append('has_error should be %s' % str(t['has_error']).lower())
        texts = [r['prompt'].split(IG.ARROW)[0]] + ([r['answer']] if tp != 'translation_ru_en' else [])
        if tp == 'translation_ru_en':
            texts = [x for x in r['accept']]
        for txt in texts:
            probs += R.typo_problems(txt)
        if tp == 'error_fix' and r['has_error']:
            dif = set(tok(r['prompt'])) ^ set(tok(r['answer']))
            if len(dif) > 6:
                probs.append('answer changes too much: ' + ' '.join(sorted(dif)))
        if tp != 'translation_ru_en':
            req, v, s, hard = R.level_of(r)
            if req > R.LV[t['level']]:
                probs.append('level: needs %s (vocab %d, size %d); hard: %s' % (R.P.NAMES[req], v, s, ', '.join(h[0] for h in hard[:4])))
        if probs:
            bad[r['id']] = probs
    for x in base + done:
        x.setdefault('_src', 'old:' + x['id'])
    errs, _ = IG.check(base + done + [r for r in rows if r])
    for e in errs:
        m = re.search(r'new:(ig-\d+)', e)
        if m and ('new:' + m.group(1)) in e:
            bad.setdefault(m.group(1), []).append(e.split(': ', 1)[-1])
    seen = {}
    for r in rows:
        if r and tp != 'translation_ru_en':
            seen.setdefault(' '.join(tok(r['prompt'])[:2]), []).append(r['id'])
    for key, ids in seen.items():
        for i in ids[2:]:
            bad.setdefault(i, []).append('opening «%s» used %d times in batch' % (key, len(ids)))
    rep.insert(1, 'errors: %d' % len(bad))
    for t, r in zip(b, rows):
        if r is None:
            rep.append('- **%s** ❌ %s' % (t['id'], bad[t['id']])); continue
        rep.append('- **%s** %s [%s/%s] %s' % (r['id'], '❌' if r['id'] in bad else '✅', r['level'], r['ref'], r['prompt']))
        rep.append('  - ANS: %s%s' % (r['answer'], '' if tp != 'error_fix' else ('  (error)' if r['has_error'] else '  (correct)')))
        if tp != 'error_fix':
            rep.append('  - ACC: %s' % ' | '.join(r['accept']))
        rep.append('  - WHY: %s' % r['why_ru'])
        for p in bad.get(r['id'], []):
            rep.append('  - ⚠ ' + p)
    (BANK / 'reports').mkdir(exist_ok=True)
    (BANK / 'reports' / (a.id + '.md')).write_text('\n'.join(rep) + '\n')
    print('%s: errors %d -> reports/%s.md' % (a.id, len(bad), a.id))


def cmd_finalize(a):
    bs = {bid(i): b for i, b in enumerate(batches())}
    raw = read_raw(BANK / 'raw' / (a.id + '.jsonl'))
    drop = set((a.drop or '').split(',')) - {''}
    have = {r['id'] for r in done_rows()}
    out = []
    for t, g in zip(bs[a.id], raw):
        if t['id'] in drop or t['id'] in have or '_bad' in g or g.get('id') != t['id']:
            continue
        r = build_row(t, g); r.pop('_src')
        out.append(r)
    with PART_D.open('a', encoding='utf-8') as f:
        for r in out:
            f.write(json.dumps(r, ensure_ascii=False) + '\n')
    print('%s: %d/%d accepted' % (a.id, len(out), len(bs[a.id])))


def cmd_status(a):
    done = {r['id'] for r in done_rows()}
    for i, b in enumerate(batches()):
        print(bid(i), b[0]['type'], len(b), '->', sum(1 for t in b if t['id'] in done))


def main():
    ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest='cmd', required=True)
    sp.add_parser('plan'); sp.add_parser('prompts'); sp.add_parser('status')
    p = sp.add_parser('validate'); p.add_argument('id')
    p = sp.add_parser('finalize'); p.add_argument('id'); p.add_argument('--drop')
    a = ap.parse_args()
    {'plan': cmd_plan, 'prompts': cmd_prompts, 'validate': cmd_validate, 'finalize': cmd_finalize, 'status': cmd_status}[a.cmd](a)


if __name__ == '__main__':
    main()
