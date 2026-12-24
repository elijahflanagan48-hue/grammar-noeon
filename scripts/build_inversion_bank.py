#!/usr/bin/env python3
"""Собирает банк «Инверсия» из scripts/inversion_bank_source.py.
  python3 scripts/build_inversion_bank.py --out FILE   только записать JSONL (для NOEON QA)
  python3 scripts/build_inversion_bank.py              записать data/exercises/part-*.json и обновить манифест"""
import json
import random
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from inversion_bank_source import ROWS, SHORT  # noqa: E402
import repair_section_types as RST  # noqa: E402

SECTION = 'inversion'
VERSION = 'inversion-2026-12-24.1'
REF = 'content/inversion/13-inversion-rule.html#'
CUE = re.compile(r'\{\{\d+:([^}]+)\}\}|\(([^()]+)\)')
FIX = 'Если в предложении есть ошибка, перепишите его правильно. Если ошибки нет, перепишите без изменений.'


def cue_parts(cue, short):
    parts = [p.strip() for p in cue.split('/')]
    if short:
        return cue.strip(), []
    return re.sub(r'^to\s+', '', parts[-1]), parts[:-1]


def convert(rows):
    rng = random.Random(16122026)
    out, positions = [], {}
    for n, r in enumerate(rows, 1):
        iid, ref = f'inv-{n:04d}', [REF + r['ref']]
        it = dict(id=iid, type='', topic=SECTION, level=r['lv'], content_version=VERSION, response_contract='bounded-v1',
                  answer_profile='english-standard-v2', prompt=r['prompt'], instruction_ru='', rule_refs=ref,
                  explanation_ru=r['why'], practice_tenses=[r['t']], tags=[r['t'], r['ref'].replace('-', '_') + '_p'])

        def blank(i, answers, why=None, base=None, words=None):
            b = dict(id=f'{iid}-b{i}', answer=answers[0], accepted_answers=list(dict.fromkeys(answers)), rule_refs=ref,
                     explanation_ru=why or r['why'], tense_or_construction=r['t'])
            if base:
                b['base_verb'] = base
            if words:
                b['supplied_words'] = words
            return b
        k = r['k']
        if k in 'BC':
            cues = [a or b for a, b in CUE.findall(r['prompt'])]
            assert len(cues) == len(r['ans']), r['prompt']
            it['type'] = 'open_brackets' if k == 'B' else 'context_cloze'
            it['instruction_ru'] = (SHORT if r['short'] else 'Раскройте скобки.') if k == 'B' else \
                ('Заполните пропуски: добавьте вспомогательный глагол к слову из скобок.' if r['short'] else 'Заполните пропуски: поставьте слова из скобок в нужном порядке и форме.')
            it['blanks'] = [blank(i + 1, a, (r.get('whys') or [None] * 9)[i], *cue_parts(c, r['short'])) for i, (a, c) in enumerate(zip(r['ans'], cues))]
            vals = iter(a[0] for a in r['ans'])
            it['answer_text'] = CUE.sub(lambda _: next(vals), r['prompt'])
        elif k == 'M':
            it['type'], it['instruction_ru'] = 'multiple_choice', 'Выберите правильный вариант.'
            right, wrong = r['opts'][0], r['opts'][1:]
            c = positions.setdefault('n', [0, 1, 2, 3] * 0)
            if not c:
                c.extend(rng.sample(range(4), 4))
            pos = c.pop()
            rng.shuffle(wrong)
            opts = wrong[:pos] + [right] + wrong[pos:]
            it.update(options=opts, correct_option_index=pos, accepted_option_indices=[pos], answer=right)
        elif k == 'W':
            it['type'], it['instruction_ru'] = 'word_order', 'Соберите реплику в ответ: нажимайте слова по порядку.'
            full = ' '.join(r['tiles'])
            blocks = r['tiles'][:]
            while blocks == r['tiles'] or blocks[0] == r['tiles'][0]:
                rng.shuffle(blocks)
            it.update(blocks=blocks, blanks=[blank(1, [full, *r['acc']])], answer_text=full)
        elif k == 'X':
            it['type'], it['instruction_ru'] = 'error_fix', FIX
            a = list(dict.fromkeys(r['ans'][0]))
            it.update(answer=a[0], accepted_answers=a, answer_text=a[0], has_error=True)
        elif k == 'T':
            it['type'], it['instruction_ru'] = 'transformation', 'Перепишите целое предложение с заданным началом.'
            it.update(blanks=[blank(1, r['ans'][0])], answer_text=r['ans'][0][0])
        if k in 'XT':  # целые предложения: общий профиль проверки не придирается к запятым и раскрывает сокращения
            del it['answer_profile']
        out.append(it)
    return out


def freq(items, key, fallback=None):
    return dict(sorted(Counter(i.get(key, fallback) for i in items).items()))


def build():
    items = convert(ROWS)
    dest = ROOT / 'data/exercises'
    mpath = dest / 'index.json'
    m = json.loads(mpath.read_text())
    mine = [p['file'] for p in m['parts'] if p.get('section') == SECTION]
    keep = [p for p in m['parts'] if p.get('section') != SECTION]
    nxt = max(int(Path(p['file']).stem.split('-')[1]) for p in keep) + 1
    parts = []
    for off in range(0, len(items), 100):
        chunk, file = items[off:off + 100], mine[off // 100] if off // 100 < len(mine) else f'data/exercises/part-{nxt + off // 100}.json'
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
    if '--out' in sys.argv:
        Path(sys.argv[sys.argv.index('--out') + 1]).write_text('\n'.join(json.dumps(i, ensure_ascii=False) for i in convert(ROWS)) + '\n')
        print(len(ROWS), Counter(r['k'] for r in ROWS), Counter(r['lv'] for r in ROWS), Counter(r['t'] for r in ROWS))
    else:
        build()
