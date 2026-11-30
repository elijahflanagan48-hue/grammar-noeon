#!/usr/bin/env python3
"""Print compact task lines of several batches (answers stripped). usage: tl_prompt.py TL19 TL20"""
import sys, re
from pathlib import Path
P = Path(__file__).resolve().parents[1] / 'content/tense-levels-v2/prompts'
for b in sys.argv[1:]:
    lines = (P / f'{b}.txt').read_text().splitlines()
    print(f'\nBATCH {b}: {lines[0].split(":",1)[1].split(".")[0].strip()}.')
    for l in lines[4:]:
        if l.strip(): print(re.sub(r'  =>.*$', '', l))
