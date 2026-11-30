#!/usr/bin/env python3
"""Level audit v2 (Grammar NOEON): vocabulary (CEFR + frequency, lemma-based) + grammar (spaCy parse) + size.

required = max(vocab, grammar, size); an item is "above level" when required > labelled level.
The TENSE itself does not set the level (owner rule: the sentence decides), but the real sentence
structure does: subordination, passive, relative clauses, participles, conditionals, inversion...

Usage:
  python3 -B scripts/level_audit_v2.py --topic tenses [--json out.json] [--list N] [--component vocab|grammar|size]
Needs: pip install wordfreq cefrpy spacy en_core_web_sm
"""
import argparse, collections, glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import passive_level_audit as P
from wordfreq import zipf_frequency
import spacy

NLP = spacy.load('en_core_web_sm', disable=['ner'])
NAMES = P.NAMES
LV = P.LV
CYR = re.compile(r'[Ѐ-ӿ]+')


# ---------------------------------------------------------------- vocabulary
CEFR_BAND = {'A1': 0, 'A2': 0, 'B1': 1, 'B2': 2, 'C1': 3, 'C2': 3}


def zipf_band(z):
    if z >= 4.3: return 0
    if z >= 3.7: return 1
    if z >= 3.3: return 2
    return 3


def word_band(lemma, surface=None):
    """0 = A1-A2 (basic), 1 = B1, 2 = B2, 3 = C1+/rare. CEFR list first, frequency as fallback and as a safety net."""
    best = None
    for w in {lemma.lower(), (surface or lemma).lower()}:
        c = P.cefr(w)
        if c in CEFR_BAND:
            b = CEFR_BAND[c]
            best = b if best is None else min(best, b)
    z = max(P.zipf(lemma), P.zipf(surface or lemma))
    if best is None:
        return zipf_band(z), None
    if z >= 4.7:  # very frequent: lists lag behind real usage
        best = min(best, 0)
    return best, z


def vocab_level(doc, item):
    seen, bands, hard = set(), collections.Counter(), []
    for t in doc:
        if t.is_punct or t.is_space or t.like_num or t.pos_ in ('PROPN', 'SYM', 'X', 'NUM', 'PRON', 'DET', 'AUX', 'ADP', 'CCONJ', 'SCONJ', 'PART', 'INTJ'):
            continue
        if t.is_stop or len(t.text) <= 2:
            continue
        w = t.text
        if w[0].isupper() and t.i > 0 and not doc[t.i - 1].text in ('.', '!', '?', '"', '“', '—'):
            continue
        if w.lower() in P.GIVEN_NAMES:
            continue
        lem = t.lemma_.lower()
        if lem in seen: continue
        seen.add(lem)
        b, z = word_band(lem, w)
        bands[b] += 1
        if b >= 1:
            hard.append((lem, b))
    vb = 0
    for b in item.get('blanks', []):
        bv = b.get('base_verb') or b.get('cue') or ''
        for p in [p.strip() for p in bv.split('/') if p.strip()]:
            if p.lower().startswith('to '):
                v = p[3:].strip().split()[0]
                x, _ = word_band(v)
                vb = max(vb, x)
                if x >= 1: hard.append(('(to %s)' % v, x))
    b1, b2, b3 = bands[1], bands[2], bands[3]
    if b3 == 0 and b2 == 0 and b1 <= 1 and vb == 0: lvl = 0
    elif b3 == 0 and b2 <= 1 and vb <= 1: lvl = 1
    elif b3 <= 1 and b2 <= 3 and vb <= 2: lvl = 2
    else: lvl = 3
    return lvl, hard


# ---------------------------------------------------------------- grammar
FIN_DEPS = {'ROOT', 'conj', 'advcl', 'ccomp', 'relcl', 'csubj', 'parataxis', 'acl'}
NEG_FRONT = {'never', 'rarely', 'seldom', 'hardly', 'scarcely', 'barely', 'nowhere', 'little', 'only', 'not'}


def is_finite_clause_head(t):
    if t.pos_ not in ('VERB', 'AUX'): return False
    if t.dep_ not in FIN_DEPS and t.dep_ != 'xcomp': return False
    has_subj = any(c.dep_ in ('nsubj', 'nsubjpass', 'csubj') for c in t.children)
    fin = t.tag_ in ('VBD', 'VBP', 'VBZ', 'MD') or any(c.dep_ == 'aux' and c.tag_ in ('MD', 'VBD', 'VBP', 'VBZ') for c in t.children)
    return has_subj and fin or (t.dep_ == 'ROOT' and t.tag_ in ('VB', 'VBP') and not has_subj)  # imperative


def depth(t):
    d = 0
    for _ in range(50):
        if t.head.i == t.i or t.dep_ == 'ROOT':
            break
        if t.dep_ in ('advcl', 'ccomp', 'relcl', 'acl', 'csubj'): d += 1
        t = t.head
    return d


def sentence_grammar(sent):
    """Returns (level, [flags]) for one sentence. Calibrated so that simple one-subordinate sentences stay basic."""
    flags, lvl = [], 0
    toks = list(sent)
    low = [t.lower_ for t in toks]
    joined = ' '.join(low)
    text = sent.text
    finite = [t for t in toks if is_finite_clause_head(t)]
    nclause = len(finite)
    # finite subordinate clauses only (non-finite infinitives / participles are not counted here)
    subs = [t for t in finite if t.dep_ in ('advcl', 'ccomp', 'relcl', 'csubj')]
    maxd = max((depth(t) for t in toks), default=0)

    def up(l, why):
        nonlocal lvl
        if why not in flags: flags.append(why)
        lvl = max(lvl, l)

    # passive: only heavy forms (perfect / continuous / modal chain, or an explicit agent)
    pas = [t for t in toks if t.dep_ in ('auxpass', 'nsubjpass')]
    if pas:
        head = [t for t in toks if t.dep_ == 'nsubjpass']
        verb = head[0].head if head else pas[0].head
        auxes = [c for c in verb.children if c.dep_ in ('aux', 'auxpass')]
        agent = any(c.dep_ == 'agent' for c in verb.children)
        if len(auxes) >= 3 or agent or any(c.lower_ in ('been', 'being') for c in auxes) and len(auxes) >= 2:
            up(1, 'complex passive')
        if len(auxes) >= 4: up(2, 'very complex passive')
    # relative clauses: heavy ones only
    rel = [t for t in toks if t.dep_ == 'relcl']
    if len(rel) >= 2: up(1, '2 relative clauses')
    for t in rel:
        pron = [c for c in t.children if c.tag_ in ('WP$', 'WDT', 'WP', 'WRB')]
        prep_before = any(c.dep_ == 'prep' and any(g.tag_ in ('WDT', 'WP') for g in c.children) for c in t.children)
        if prep_before or any(c.lower_ in ('whose', 'whom') for c in pron): up(1, 'whose/whom/prep+which relative')
    # participial clauses (sentence-initial or after a comma)
    for t in toks:
        if t.dep_ == 'advcl' and t.tag_ in ('VBG', 'VBN') and not any(c.dep_ in ('nsubj', 'nsubjpass', 'aux', 'auxpass') for c in t.children):
            first_child = min([t.i] + [c.i for c in t.subtree]) if t.subtree else t.i
            prev = doc_prev(sent, first_child)
            if first_child == sent.start or (prev is not None and prev.text == ','):
                up(1, 'participle clause')
    if re.match(r'^having\s+\w+', text.strip(), re.I) or re.search(r',\s*having\s+\w+', text): up(2, 'perfect participle')
    # reported speech with backshift
    for t in ([] if '"' in text or '\u201c' in text else toks):
        if t.dep_ == 'ccomp' and t.head.lemma_ in ('say', 'tell', 'ask', 'explain', 'report', 'announce', 'claim', 'admit', 'deny', 'warn', 'wonder') and t.head.tag_ == 'VBD':
            up(1, 'reported speech (backshift)')
    # conditionals
    has_if = any(t.lower_ in ('if', 'unless', 'supposing', 'provided') and t.dep_ == 'mark' for t in toks)
    if has_if:
        if re.search(r'\bhad\b.*\b(would|could|might) have\b', joined): up(2, 'third conditional')
        elif re.search(r'\b(would|could|might)\b', joined): up(1, 'second conditional')
    if re.search(r'\bwish(ed)?\b|\bif only\b|\bas if\b|\bas though\b|\bwould rather\b', joined): up(2, 'wish / unreal')
    # inversion / cleft
    first = low[0] if low else ''
    if first in NEG_FRONT and len(toks) > 2 and toks[1].pos_ in ('AUX', 'VERB'): up(2, 'inversion')
    if re.match(r'^(no sooner|not only|hardly|scarcely|never|rarely|seldom|only (when|after|if|by))\b', joined) and len(toks) > 4 and toks[1].pos_ in ('AUX', 'VERB', 'ADV'): up(2, 'inversion')
    if re.search(r'\bit (is|was) [^,.]{1,40}\b(that|who|which)\b', joined) and any(t.dep_ in ('ccomp', 'relcl') for t in toks): up(2, 'cleft')
    # clause load
    if nclause >= 5: up(2, '%d clauses' % nclause)
    elif nclause >= 3: up(1, '%d clauses' % nclause)
    if maxd >= 3: up(2, 'deep subordination')
    elif maxd == 2 and len(subs) >= 2: up(1, 'nested clauses')
    if len(subs) >= 3: up(2, '3+ subordinate clauses')
    elif len(subs) == 2 and nclause >= 3: up(1, '2 subordinate clauses')
    if any(t.dep_ == 'csubj' for t in toks): up(1, 'clausal subject')
    # modal perfect (counterfactual / deduction) and embedded wh-questions
    if re.search(r"\b(would|could|should|might|must|may) have\b", joined): up(1, 'modal perfect')
    if any(t.dep_ == 'ccomp' and any(c.tag_ in ('WRB', 'WP', 'WDT') for c in t.children) for t in toks) and nclause >= 2: up(1, 'embedded question')
    return lvl, flags


def doc_prev(sent, i):
    return sent.doc[i - 1] if i - 1 >= 0 else None


def grammar_level(doc):
    lvl, flags = 0, []
    nsent = 0
    for s in doc.sents:
        if len(s) < 2: continue
        nsent += 1
        l, f = sentence_grammar(s)
        lvl = max(lvl, l)
        for x in f:
            if x not in flags: flags.append(x)
    return lvl, flags


# ---------------------------------------------------------------- size
def size_level(item, text):
    s, _ = P.size_level(item)
    if item.get('type') == 'context_cloze':
        s = min(s, 2)  # mini-texts are judged by sentence size, not by the number of gaps
    return s


def item_clean_text(item):
    return CYR.sub(' ', P.item_text(item))


def load(root, topic):
    out = []
    for f in sorted(glob.glob(os.path.join(root, 'data/exercises/part-*.json'))):
        d = json.load(open(f))
        arr = d if isinstance(d, list) else d.get('items') or []
        for i in arr:
            if i.get('retired') or i.get('archived'): continue
            if (i.get('topic') or 'tenses') != topic: continue
            out.append(i)
    return out


def audit(items):
    texts = [item_clean_text(i) for i in items]
    rows = []
    for it, doc in zip(items, NLP.pipe(texts, batch_size=64)):
        v, hard = vocab_level(doc, it)
        g, gf = grammar_level(doc)
        s = size_level(it, doc.text)
        req = max(v, g, s)
        lab = LV.get(it.get('level'), 0)
        rows.append({'id': it['id'], 'type': it.get('type'), 'level': it.get('level'), 'vocab': v, 'grammar': g, 'size': s,
                     'required': NAMES[req], 'over': req - lab, 'hard': hard, 'gflags': gf, 'text': doc.text[:260]})
    return rows


def audit_one(item):
    return audit([item])[0]


def why(row):
    """Human-readable reasons an item is above its level (used in rewrite prompts and reports)."""
    lab = LV.get(row['level'], 0); out = []
    if row['vocab'] > lab: out.append('words: ' + ', '.join(h[0] for h in row['hard'][:6]))
    if row['grammar'] > lab: out.append('grammar: ' + ', '.join(row['gflags'][:3]))
    if row['size'] > lab: out.append('too long')
    return out


def report(rows, label=''):
    C = collections.Counter
    sev = [r for r in rows if r['over'] >= 2 or (r['level'] == 'advanced' and r['over'] > 0)]
    print('items', len(rows), '| above level', sum(1 for r in rows if r['over'] > 0), '| severe', len(sev))
    for lv in ('basic', 'medium', 'advanced'):
        n = sum(1 for r in rows if r['level'] == lv); b = sum(1 for r in rows if r['level'] == lv and r['over'] > 0)
        print(f'  {lv}: {b}/{n} above level ({round(100*b/max(n,1))}%)')
    bad = [r for r in rows if r['over'] > 0]
    print('reasons (above level): vocab %d | grammar %d | size %d' % tuple(sum(1 for r in bad if r[k] > LV.get(r['level'], 0)) for k in ('vocab', 'grammar', 'size')))
    gf = C(f for r in bad if r['grammar'] > LV.get(r['level'], 0) for f in r['gflags'])
    print('top grammar flags:', gf.most_common(8))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default='.'); ap.add_argument('--topic', default='tenses')
    ap.add_argument('--json'); ap.add_argument('--list', type=int, default=0); ap.add_argument('--component')
    a = ap.parse_args()
    rows = audit(load(a.root, a.topic))
    report(rows)
    if a.json: json.dump(rows, open(a.json, 'w'), ensure_ascii=False, indent=1)
    bad = [r for r in rows if r['over'] > 0 and (not a.component or r[a.component] > LV.get(r['level'], 0))]
    for r in bad[:a.list]:
        print(r['id'], r['level'], '->', r['required'], 'v%d g%d s%d' % (r['vocab'], r['grammar'], r['size']), [h[0] for h in r['hard']][:4], r['gflags'][:3], '|', r['text'][:120])


if __name__ == '__main__':
    main()
