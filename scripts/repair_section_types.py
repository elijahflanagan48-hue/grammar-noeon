#!/usr/bin/env python3
"""Recompute data/exercises/index.json -> section_types (and check sections) for ALL topics.

Why: several bank builders (build_infinitive_bank, build_speaking_bank, build_modal_verbs, ...) rebuilt
section_types with a section() that did not know 'conditionals', so Conditionals lost its formats
(section_types.conditionals == {}) and its items were counted under 'tenses'.

Usage (repo root):  python3 scripts/repair_section_types.py [--check]
--check: only verify, exit 1 if the manifest is inconsistent.
"""
import json, sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOPICS = ('comparison', 'passive', 'modals', 'reported', 'nouns', 'speaking', 'infinitive', 'conditionals', 'inversion', 'participles')


def section(item):
    """Single source of truth for item -> topic. Add new topics to TOPICS."""
    if item.get('topic') in TOPICS:
        return item['topic']
    return 'comparison' if str(item.get('id', '')).startswith('cmp-') else 'tenses'


def main():
    check = '--check' in sys.argv
    mpath = ROOT / 'data/exercises/index.json'
    manifest = json.loads(mpath.read_text())
    items = [i for p in manifest['parts'] for i in json.loads((ROOT / p['file']).read_text())]
    live = [i for i in items if not i.get('retired')]
    types = {n: dict(sorted(Counter(i['type'] for i in live if section(i) == n).items())) for n in manifest['sections']}
    problems = []
    for n, t in types.items():
        if not t:
            problems.append(f'{n}: no items / no formats')
        if manifest.get('section_types', {}).get(n) != t:
            problems.append(f'{n}: section_types differs from the data')
    unknown = {section(i) for i in live} - set(manifest['sections'])
    if unknown:
        problems.append(f'items of unknown sections: {sorted(unknown)}')
    if check:
        print('\n'.join(problems) or 'section_types consistent')
        sys.exit(1 if problems else 0)
    manifest['section_types'] = types
    mpath.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print('section_types rewritten:' if problems else 'already consistent:')
    for n, t in types.items():
        print(f'  {n}: {sum(t.values())} items, formats {sorted(t)}')
    print('\n'.join('  was: ' + p for p in problems))


if __name__ == '__main__':
    main()
