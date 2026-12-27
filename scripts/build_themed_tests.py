# -*- coding: utf-8 -*-
"""Themed (custom) tests: hand-written forms with their own story and look, visible to teachers only.

Source: content/assessments/themed/<name>.txt -> <name>.json + <name>.lock.json. To add a test, add one more .txt:
  @id themed-<slug>   @title …   @theme <scene pack in themed-tests.js>   @level …   @topics …   @summary …   @intro …
  CHAPTER scene|Название|Подпись            (five chapters of five questions)
  OB|level|tag|anchor|prompt with one (bracket)|key~accepted|explanation_ru
  MC|level|tag|anchor|prompt|correct~distractor~distractor~distractor|explanation_ru
Tags: tenses (past_simple …) and passive (pv_past_simple, pv_D3 modals, pv_D5 reporting). Prompts never repeat the bank or other tests.
Sentences and art must be original: no quotes, stills, logos or emblems of the source book, film or series.
"""
from pathlib import Path
import hashlib, json, re, sys
R = Path(__file__).resolve().parents[1]
SRC = R / 'content/assessments/themed'
sys.path.insert(0, str(R / 'scripts'))
from build_topic_tests import norm, variants
TENSE_FILE = {'present': '02-present.md', 'past': '03-past.md', 'future': '04-future.md'}
FORM = {'pv_D3': 'pv_modal', 'pv_D5': 'pv_reporting_inf'}
META = ('id', 'title', 'theme', 'level', 'topics', 'summary', 'intro')


def refs(tag, anchor):
    if tag.startswith('pv_'):
        assert f'id="{anchor}"' in (R / 'content/theory/07-passive.md').read_text(), anchor
        return 'passive', [f'content/passive/07-passive.md#{anchor}']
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
    meta, chapters, items, mc = {}, [], [], 0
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
        typ, level, tag, anchor, prompt, keys, why = line.split('|')
        n = len(items) + 1
        ident = f'assess-{meta["id"]}-q{n:02d}'
        assert typ in ('OB', 'MC') and level in ('basic', 'medium', 'advanced'), ident
        assert chapters and (n - 1) // 5 == len(chapters) - 1, (ident, 'five questions per chapter')
        assert re.search('[а-яё]', why, re.I), ident
        topic, ref = refs(tag, anchor)
        keys = [k.strip() for k in keys.split('~')]
        item = dict(id=ident, type='open_brackets' if typ == 'OB' else 'multiple_choice', level=level, topic=topic,
                    content_version=meta['id'] + '.1', assessment_id=meta['id'], response_contract='bounded-v1',
                    prompt=prompt, practice_tenses=[tag], tags=[tag], rule_refs=ref,
                    title='Раскройте скобки.' if typ == 'OB' else 'Выберите один правильный ответ.')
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
            assert '(' not in prompt and prompt.count('___') == 1 and len(set(keys)) == 4, ident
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
    assert set(META) == set(meta) and re.fullmatch(r'themed-[a-z0-9-]+', meta['id']), meta
    assert len(chapters) == 5 and len(items) == 25, (path.name, len(chapters), len(items))
    test = {**meta, 'version': meta['id'] + '.1', 'chapters': chapters, 'items': items}
    payload = json.dumps(test, ensure_ascii=False, indent=2) + '\n'
    seal = dict(version=test['version'], sha256=hashlib.sha256(payload.encode()).hexdigest())
    lock = path.with_suffix('.lock.json')
    if lock.exists() and '--reseal' not in sys.argv:
        assert json.loads(lock.read_text()) == seal, f'{path.stem}: sealed test changed; review and run with --reseal'
    path.with_suffix('.json').write_text(payload)
    lock.write_text(json.dumps(seal, indent=2) + '\n')
    return test


if __name__ == '__main__':
    seen = seen_texts()
    for source in sorted(SRC.glob('*.txt')):
        t = build(source, seen)
        print(t['id'], len(t['items']), 'вопросов,', sum(i['topic'] == 'passive' for i in t['items']), 'на пассив')
