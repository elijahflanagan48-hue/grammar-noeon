#!/usr/bin/env python3
"""Level audit for the Tenses bank: flags items whose vocabulary / sentence size is above the level written in the bank.
Tense itself does NOT decide the level (owner rule), so only vocabulary and size are checked.
Usage: python3 -B scripts/tense_level_audit.py [--json out.json] [--list N]"""
import argparse, glob, json, os, sys, collections
sys.path.insert(0, os.path.dirname(__file__))
import re, passive_level_audit as P
_orig_tokens = P.tokens
P.tokens = lambda t: _orig_tokens(re.sub(r'[\u0400-\u04FF]+', ' ', t))

def load(root, topic='tenses'):
    out = []
    for f in sorted(glob.glob(os.path.join(root, 'data/exercises/part-*.json'))):
        d = json.load(open(f))
        arr = d if isinstance(d, list) else d.get('items') or []
        for i in arr:
            if i.get('retired') or i.get('archived'): continue
            if (i.get('topic') or 'tenses') != topic: continue
            out.append(i)
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--root', default='.'); ap.add_argument('--json'); ap.add_argument('--list', type=int, default=0); ap.add_argument('--topic', default='tenses')
    a = ap.parse_args()
    rows = []
    for it in load(a.root, a.topic):
        v, hard = P.vocab_level(it); s, _ = P.size_level(it)
        req = max(v, s)
        lab = P.LV.get(it.get('level'), 0)
        rows.append({'id': it['id'], 'level': it.get('level'), 'vocab': v, 'size': s, 'required': P.NAMES[req],
                     'over': req - lab, 'hard': hard, 'text': P.item_text(it)[:200],
                     'src': it['id'].split('-')[0]})
    C = collections.Counter
    sev = [r for r in rows if r['over'] >= 2 or (r['level'] == 'advanced' and r['over'] > 0)]
    print('items', len(rows), '| severe', len(sev), '(%d%%)' % round(100*len(sev)/max(len(rows),1)), '| any', sum(1 for r in rows if r['over']>0))
    print('by level:', dict(C(r['level'] for r in rows)))
    print('too hard for level:', C((r['level'], r['required']) for r in rows if r['over'] > 0))
    for lv in ('basic', 'medium', 'advanced'):
        n = sum(1 for r in rows if r['level'] == lv); b = sum(1 for r in rows if r['level'] == lv and r['over'] > 0)
        print(f'  {lv}: {b}/{n} above level ({round(100*b/max(n,1))}%)')
    print('by source:', {k: (sum(1 for r in rows if r['src']==k and r['over']>0), sum(1 for r in rows if r['src']==k)) for k in sorted({r['src'] for r in rows})})
    print('reasons (above level): vocab', sum(1 for r in rows if r['over']>0 and r['vocab']>P.LV.get(r['level'],0)), 'size', sum(1 for r in rows if r['over']>0 and r['size']>P.LV.get(r['level'],0)))
    if a.json: json.dump(rows, open(a.json, 'w'), ensure_ascii=False, indent=1)
    bad = [r for r in rows if r['over'] > 0]
    for r in bad[:a.list]: print(r['id'], r['level'], '->', r['required'], r['hard'][:4], '|', r['text'][:110])
main()
