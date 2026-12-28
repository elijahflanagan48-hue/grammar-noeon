# -*- coding: utf-8 -*-
"""Themed (custom) tests: hand-written forms with their own story and look, visible to teachers only.

Source: content/assessments/themed/<name>.txt -> <name>.json + <name>.lock.json. To add a test, add one more .txt:
  @id themed-<slug>   @title …   @theme <scene pack in themed-tests.js>   @level …   @topics …   @summary …   @intro …
  CHAPTER scene|Название|Подпись            (a chapter holds the questions that follow it; five unless the count is saved in the JSON)
  OB|level|tag|anchor|prompt with one (bracket)|key~accepted|explanation_ru
  MC|level|tag|anchor|prompt|correct~distractor~distractor~distractor|explanation_ru
With @lang en the page is in English and each line ends with |explanation_en: the learner sees it; --qa prints JSONL with the Russian one.
Tags: tenses (past_simple …), passive (pv_past_simple, pv_D3 modals, pv_D5 reporting, pv_D4 non-finite, pv_D7 causative), comparison (cp_…),
reported (rp_…), conditionals (cd_…), infinitive (ig_…), modals (mv_S01…mv_S30), say/tell/speak/talk (sp_…): the same tags and anchors as in the bank. Prompts never repeat the bank or other tests.
Sentences and art must be original: no quotes, stills, logos or emblems of the source book, film or series.
"""
from collections import Counter
from pathlib import Path
import hashlib, json, re, sys
R = Path(__file__).resolve().parents[1]
SRC = R / 'content/assessments/themed'
sys.path.insert(0, str(R / 'scripts'))
from build_topic_tests import norm, variants
TENSE_FILE = {'going': '04-future.md', 'present': '02-present.md', 'past': '03-past.md', 'future': '04-future.md'}
FORM = {'pv_D3': 'pv_modal', 'pv_D5': 'pv_reporting_inf', 'pv_D4': 'pv_nonfinite', 'pv_D7': 'pv_causative'}
RULES = {'cp': ('comparison', 'content/theory/06-comparison.md', None),
         'rp': ('reported', 'content/theory/08-reported.md', 'content/theory/08-reported-rule.html'),
         'cd': ('conditionals', 'content/conditionals/12-conditionals-rule.html', 'content/theory/12-conditionals-rule.html'),
         'mv': ('modals', 'content/modals/08-modals.html', 'content/theory/08-modals.html'),
         'sp': ('speaking', 'content/theory/10-speaking-verbs-rule.html', 'content/theory/10-speaking-verbs-rule.html'),
         'ig': ('infinitive', 'content/infinitive/11-infinitive-gerund-rule.html', 'content/theory/11-infinitive-gerund-rule.html')}
TASK = {'ru': ('Раскройте скобки.', 'Выберите один правильный ответ.'), 'en': ('Open the brackets.', 'Choose the correct answer.')}
META = ('id', 'title', 'theme', 'level', 'topics', 'summary', 'intro')


def refs(tag, anchor):
    if tag.startswith('pv_'):
        assert f'id="{anchor}"' in (R / 'content/theory/07-passive.md').read_text(), anchor
        return 'passive', [f'content/passive/07-passive.md#{anchor}']
    if tag[:3] in ('cp_', 'rp_', 'cd_', 'ig_', 'sp_', 'mv_'):
        topic, rule, page = RULES[tag[:2]]
        assert not page or f'id="{anchor}"' in (R / page).read_text(), (tag, anchor)
        return topic, [f'{rule}#{anchor}']
    return 'tenses', [f'content/tenses/{TENSE_FILE[tag.split("_")[0]]}#{anchor}']


def seen_texts():
    seen = set()
    for f in (R / 'data/exercises').glob('part-*.json'):
        for i in json.loads(f.read_text()):
            seen |= {norm(i.get('prompt') or ''), norm(i.get('answer_text') or '')}
    for f in (R / 'content/assessments').glob('*.json'):
        if f.name.endswith('.lock.json'):
            continue
        for t in json.loads(f.read_text()):
            for i in t['items']:
                seen |= {norm(i['prompt']), norm(i.get('answer_text') or '')}
    return seen - {''}


def build(path, seen):
    meta, chapters, items, mc, sizes = {}, [], [], 0, Counter()
    for raw in path.read_text().splitlines():
        line = raw.strip()
        if not line or line.startswith('#'):
            continue
        if line.startswith('@'):
            key, _, value = line[1:].partition(' ')
            meta[key] = value.strip()
            continue
        if line.startswith('CHAPTER '):
            scene, title, caption = line[8:].split('|')
            chapters.append(dict(scene=scene, title=title, caption=caption))
            continue
        typ, level, tag, anchor, prompt, keys, why, *shown = line.split('|')
        n = len(items) + 1
        ident = f'assess-{meta["id"]}-q{n:02d}'
        assert typ in ('OB', 'MC') and level in ('basic', 'medium', 'advanced'), ident
        assert chapters, ident
        sizes[len(chapters) - 1] += 1
        assert re.search('[а-яё]', why, re.I), ident
        assert bool(shown) == (meta.get('lang') == 'en') and not re.search('[а-яё]', ''.join(shown), re.I), (ident, 'explanation language')
        if shown and '--qa' not in sys.argv:
            why = shown[0]
        topic, ref = refs(tag, anchor)
        keys = [k.strip() for k in keys.split('~')]
        item = dict(id=ident, type='open_brackets' if typ == 'OB' else 'multiple_choice', level=level, topic=topic,
                    content_version=meta['id'] + '.1', assessment_id=meta['id'], response_contract='bounded-v1',
                    prompt=prompt, practice_tenses=[tag], tags=[tag], rule_refs=ref,
                    title=TASK[meta.get('lang', 'ru')][typ == 'MC'])
        if topic == 'passive':
            item['answer_profile'] = 'english-standard-v2'
        if typ == 'OB':
            m = list(re.finditer(r'\(([^()]+)\)', prompt))
            assert len(m) == 1, (ident, 'one bracket')
            assert m[0][1] not in keys, (ident, 'the answer can be copied from the bracket')
            item['blanks'] = [dict(id=ident + '-b1', base_verb=m[0][1], answer=keys[0], accepted_answers=variants(keys),
                                   tense_or_construction=FORM.get(tag, tag), rule_refs=ref, explanation_ru=why)]
            item['answer_text'] = prompt[:m[0].start()] + keys[0] + prompt[m[0].end():]
        else:
            assert '(' not in prompt and (prompt.count('___') == 1 or prompt.startswith('Which sentence')) and len(set(keys)) == 4, ident
            pos = (1 + mc * 3) % 4
            mc += 1
            options = keys[1:]
            options.insert(pos, keys[0])
            item.update(options=options, correct_option_index=pos, answer=keys[0])
        item['explanation_ru'] = why
        for s in {norm(prompt), norm(item.get('answer_text', ''))} - {''}:
            assert s not in seen, (ident, 'repeats the bank or another test')
            seen.add(s)
        items.append(item)
    assert set(META) == set(meta) - {'lang'} and re.fullmatch(r'themed-[a-z0-9-]+', meta['id']), meta
    assert chapters and min(sizes[k] for k in range(len(chapters))) > 1, (path.name, sizes)
    for k, c in enumerate(chapters):
        if sizes[k] != 5:
            c['count'] = sizes[k]
    test = {**meta, 'version': meta['id'] + '.1', 'chapters': chapters, 'items': items}
    payload = json.dumps(test, ensure_ascii=False, indent=2) + '\n'
    seal = dict(version=test['version'], sha256=hashlib.sha256(payload.encode()).hexdigest())
    lock = path.with_suffix('.lock.json')
    if lock.exists() and '--reseal' not in sys.argv and '--qa' not in sys.argv:
        assert json.loads(lock.read_text()) == seal, f'{path.stem}: sealed test changed; review and run with --reseal'
    if '--qa' in sys.argv:
        return test
    path.with_suffix('.json').write_text(payload)
    lock.write_text(json.dumps(seal, indent=2) + '\n')
    return test


if __name__ == '__main__':
    seen = seen_texts()
    for source in sorted(SRC.glob('*.txt')):
        t = build(source, seen)
        if '--qa' in sys.argv:
            print(*(json.dumps(i, ensure_ascii=False) for i in t['items']), sep='\n')
            continue
        print(t['id'], len(t['items']), 'вопросов,', dict(Counter(i['topic'] for i in t['items'])))
