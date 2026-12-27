#!/usr/bin/env python3
"""Собирает банк «Причастия» из scripts/participles_bank/*.txt (авторские задания).
  python3 scripts/build_participles_bank.py --out FILE   только записать JSONL (для NOEON QA)
  python3 scripts/build_participles_bank.py              записать data/exercises/part-*.json и обновить манифест

Строка: <уровень b|m|a><вид>|поля|пояснение
B|предложение со (словом) в скобках|ответ[/ещё ответ]   M|предложение|верный|3 неверных   W|реплика|плитки через ~
X|ошибка|исправление[/ещё]   T|исходное|начало|ответ[/ещё]   C|текст {{1:слово}}|ответы через ;|пояснения через ;
«# pt_…» задаёт подтему, «@pt-…» — пункт правила."""
import json
import random
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = Path(__file__).resolve().parent / 'participles_bank'
SECTION, VERSION = 'participles', 'participles-2026-12-27.1'
REF = 'content/participles/14-participles-rule.html#'
CUE = re.compile(r'\{\{\d+:([^}]+)\}\}|\(([^()]+)\)')
FIX = 'Если в предложении есть ошибка, перепишите его правильно. Если ошибки нет, перепишите без изменений.'
LV = dict(b='basic', m='medium', a='advanced')


def rows():
    t = ref = None
    for f in sorted(SRC.glob('p*.txt')):
        for no, line in enumerate(f.read_text().splitlines(), 1):
            line = line.strip()
            if not line:
                continue
            if line[0] == '#':
                t = line[1:].strip()
            elif line[0] == '@':
                ref = line[1:].strip()
            else:
                head, *p = line.split('|')
                n = dict(B=3, M=6, W=3, X=3, T=4, C=3)[head[1]]
                assert len(p) == n, (f.name, no, line)
                yield dict(lv=LV[head[0]], k=head[1], t=t, ref=ref, p=p)


def cue_text(c):
    parts = [x.strip() for x in c.split('/')]
    return ' / '.join(parts[:-1] + ['to ' + parts[-1]])


def cased(answers, prompt, at):
    start = not prompt[:at].strip() or prompt[:at].rstrip()[-1] in '.!?—"'
    return [a[0].upper() + a[1:] if start else a for a in answers]


def convert(src):
    rng = random.Random(27122026)
    out, bag = [], []
    for n, r in enumerate(src, 1):
        iid, ref, p, k, why = f'pt-{n:04d}', [REF + r['ref']], r['p'], r['k'], r['p'][-1]
        it = dict(id=iid, type='', topic=SECTION, level=r['lv'], content_version=VERSION, response_contract='bounded-v1',
                  answer_profile='english-standard-v2', prompt=p[0], instruction_ru='', rule_refs=ref, explanation_ru=why,
                  practice_tenses=[r['t']], tags=[r['t'], r['ref'].replace('-', '_') + '_p'])

        def blank(i, answers, w, cue=None):
            b = dict(id=f'{iid}-b{i}', answer=answers[0], accepted_answers=list(dict.fromkeys(answers)), rule_refs=ref,
                     explanation_ru=w, tense_or_construction=r['t'])
            if cue:
                parts = [x.strip() for x in cue.split('/')]
                b['base_verb'] = parts[-1]
                if parts[:-1]:
                    b['supplied_words'] = parts[:-1]
            return b
        if k in 'BC':
            ms = list(CUE.finditer(p[0]))
            ans = [a.split('/') for a in (p[1].split(';') if k == 'C' else [p[1]])]
            whys = p[2].split(';') if k == 'C' else [why]
            assert len(ms) == len(ans) == len(whys), p
            ans = [cased(a, p[0], m.start()) for a, m in zip(ans, ms)]
            it['type'] = 'open_brackets' if k == 'B' else 'context_cloze'
            it['instruction_ru'] = 'Раскройте скобки.' if k == 'B' else 'Заполните пропуски: поставьте слова из скобок в нужной форме.'
            it['blanks'] = [blank(i + 1, a, w, m[1] or m[2]) for i, (a, w, m) in enumerate(zip(ans, whys, ms))]
            it['explanation_ru'] = ' '.join(whys)
            it['prompt'] = CUE.sub(lambda m: '{{%s:%s}}' % (m[0][2:m[0].index(':')], cue_text(m[1])) if m[1] else f'({cue_text(m[2])})', p[0])
            vals = iter(a[0] for a in ans)
            it['answer_text'] = CUE.sub(lambda _: next(vals), p[0])
        elif k == 'M':
            it['type'], it['instruction_ru'] = 'multiple_choice', 'Выберите правильный вариант.'
            right, wrong = p[1], p[2:5]
            assert len({right, *wrong}) == 4, p
            if not bag:
                bag.extend(rng.sample(range(4), 4))
            pos = bag.pop()
            rng.shuffle(wrong)
            it.update(options=wrong[:pos] + [right] + wrong[pos:], correct_option_index=pos, accepted_option_indices=[pos], answer=right)
        elif k == 'W':
            it['type'], it['instruction_ru'] = 'word_order', 'Соберите реплику в ответ: нажимайте слова по порядку.'
            tiles = [x.strip() for x in p[1].split('~')]
            full, blocks = ' '.join(tiles), tiles[:]
            while blocks == tiles or blocks[0] == tiles[0]:
                rng.shuffle(blocks)
            it.update(blocks=blocks, blanks=[blank(1, [full], why)], answer_text=full)
        elif k == 'X':
            it['type'], it['instruction_ru'] = 'error_fix', FIX
            a = p[1].split('/')
            it.update(answer=a[0], accepted_answers=a, answer_text=a[0], has_error=True)
        elif k == 'T':
            it['type'], it['instruction_ru'] = 'transformation', 'Перепишите целое предложение с заданным началом.'
            a = p[2].split('/')
            assert all(x.startswith(p[1]) for x in a), p
            it.update(prompt=f'{p[0]} → {p[1]} …', blanks=[blank(1, a, why)], answer_text=a[0])
        if k in 'XT':  # целые предложения: общий профиль проверки не придирается к запятым и раскрывает сокращения
            del it['answer_profile']
        out.append(it)
    return out


def freq(items, key, fallback=None):
    return dict(sorted(Counter(i.get(key, fallback) for i in items).items()))


def build(items):
    dest = ROOT / 'data/exercises'
    mpath = dest / 'index.json'
    m = json.loads(mpath.read_text())
    mine = [p['file'] for p in m['parts'] if p.get('section') == SECTION]
    keep = [p for p in m['parts'] if p.get('section') != SECTION]
    nxt = max(int(Path(p['file']).stem.split('-')[1]) for p in keep) + 1
    parts = []
    for off in range(0, len(items), 100):
        i, chunk = off // 100, items[off:off + 100]
        file = mine[i] if i < len(mine) else f'data/exercises/part-{nxt + i}.json'
        (ROOT / file).write_text(json.dumps(chunk, ensure_ascii=False, indent=2) + '\n')
        parts.append(dict(file=file, count=len(chunk), section=SECTION, types=freq(chunk, 'type'), levels3=freq(chunk, 'level'), levels={'unrated': len(chunk)}))
    bank = [i for p in keep for i in json.loads((ROOT / p['file']).read_text())] + items
    m['sections'][SECTION] = len(items)
    m['content_versions'][SECTION] = VERSION
    m['construction_counts'].setdefault(SECTION, {})
    m.update(total_items=len(bank), answer_slots=sum(len(i.get('blanks', [])) or 1 for i in bank), parts=keep + parts,
             types=freq(bank, 'type'), levels=freq(bank, 'cefr_estimate', 'unrated'), levels3=freq(bank, 'level'))
    m['section_types'][SECTION] = freq(items, 'type')
    mpath.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n')
    print(f'{SECTION}: {len(items)} items; total {len(bank)}')


if __name__ == '__main__':
    data = convert(rows())
    if '--out' in sys.argv:
        Path(sys.argv[sys.argv.index('--out') + 1]).write_text('\n'.join(json.dumps(i, ensure_ascii=False) for i in data) + '\n')
        for key in ('type', 'level'):
            print(len(data), freq(data, key))
        print(Counter(i['practice_tenses'][0] for i in data))
    else:
        build(data)
