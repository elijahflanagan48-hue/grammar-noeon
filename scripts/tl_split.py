#!/usr/bin/env python3
"""Split one Gemini answer file (several batches) into raw/TLnn.jsonl by task id, validate+finalize each.
usage: tl_split.py <downloaded.txt> TL02 TL03 ..."""
import json, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]; BANK = ROOT / 'content/tense-levels-v2'
plan = json.loads((BANK / 'plan.json').read_text())
want = sys.argv[2:]
lines = {}
for l in Path(sys.argv[1]).read_text().splitlines():
    l = l.strip()
    if l.startswith('{'):
        try: lines[json.loads(l)['id']] = l
        except Exception:
            import re; m = re.search(r'"id":"([^"]+)"', l)
            if m: lines[m.group(1)] = l
for b in plan['batches']:
    if b['id'] in want:
        (BANK / 'raw' / f"{b['id']}.jsonl").write_text('\n'.join(lines[i] for i in b['items'] if i in lines) + '\n')
        print(b['id'], sum(i in lines for i in b['items']), '/', len(b['items']))
for bid in want:
    subprocess.run([sys.executable, '-B', str(ROOT / 'scripts/tense_rewrite.py'), 'finalize', bid])
    rep = (BANK / 'reports' / f'{bid}.md').read_text().splitlines()
    for i, l in enumerate(rep):
        if '❌' in l or '⚠️' in l: print(l[:170]); print('   ', rep[i + 1].strip()[:170] if i + 1 < len(rep) else '')
