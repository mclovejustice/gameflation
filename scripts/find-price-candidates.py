#!/usr/bin/env python3
"""List launch prices we still need that a scanned magazine appears to print.

Usage: python3 scripts/find-price-candidates.py <text or saved fetch .json/.txt> <platform> <YYYY-MM of issue> [region=UK] [--boxes]

Finds "Title <price>" for games on that platform whose price is estimated or unknown
and whose launch was 0 to 12 months before the issue. Prints candidates only: every one must still be
read in context before it is used. PlayStation Plus directory entries (price, then
"Company") are marked DIRECTORY; anything else is marked CHECK (often a shop advert).
Scans often misread the pound sign as 2 or E, so 244.99 is shown as 44.99 with MISREAD.
"""
import json, os, re, sys, html
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'research'))
from dictionary import names as extra_names   # UK, US and scan spellings: research/title-aliases.json
path, platform, issue = sys.argv[1:4]
region = next((a for a in sys.argv[4:] if not a.startswith('--')), 'UK')
raw = open(path, encoding='utf-8').read()
try: raw = json.loads(raw)['results'][0]['full_content']
except (ValueError, KeyError, IndexError, TypeError): pass
text = re.sub(r'\s+', ' ', html.unescape(raw))
def months(d): return int(d[:4]) * 12 + int(d[5:7])
games = json.load(open('data/catalogue.json'))['games']
titles = {g['title'].lower() for g in games}
PRICE = r'(?:([£$E])\s?|(2))?(\d\d[.,]\d\d)\b' if region == 'UK' else r'(\$)\s?()(\d\d[.,]\d\d)\b'
n = 0
for g in games:
    if g['platform'] != platform: continue
    r = next((r for r in g['releases'] if r['region'] == region), None)
    if not r or r['status'] not in ('estimated', 'unknown'): continue
    d = str(r.get('date') or '')
    if len(d) >= 7: age = months(issue) - months(d); ok = -2 <= age <= 12
    else: age = '?'; ok = d[:4] in (issue[:4], str(int(issue[:4]) - 1))
    if not ok: continue
    names = list(dict.fromkeys([g['title']] + [a for a in g.get('aliases', []) + extra_names(g['id']) if len(a) > 4]))
    short = g['title'].split(':')[0].strip()
    if short != g['title'] and len(short) > 4 and short.lower() not in titles: names.append(short)
    found = False
    for name in names:
        pat = r'(?<![A-Za-z0-9])' + r'[\s:\-–\'’.,]*'.join(re.escape(w) for w in re.findall(r"[A-Za-z0-9&]+", name)) + r'\s*[:.\-]?\s*' + PRICE
        for m in re.finditer(pat, text, re.I):
            kind = 'DIRECTORY' if re.match(r'.{0,12}Compan', text[m.end():]) else 'CHECK'
            mis = ' MISREAD' if m.group(2) or m.group(1) == 'E' or not re.search(r'[.,]9[59]$', m.group(3)) else ''
            print(f"{kind}{mis} | {g['title']} | launch {d} | {age} months | ours {r['amount']} {r['status']} | printed {m.group(3)} | ...{text[max(0, m.start()-50):m.end()+70]}")
            n += 1; found = True
    if not found:
        for name in names:
            base = r'(?<![A-Za-z0-9])' + r'[\s:\-–\'’.,]*'.join(re.escape(w) for w in re.findall(r"[A-Za-z0-9&]+", name))
            m = re.search(base + r'.{0,6}Compan', text, re.I)
            if m:
                print(f"PRICE DETACHED | {g['title']} | launch {d} | {age} months | ...{text[max(0, m.start()-120):m.end()+160]}")
                break
print(n, 'candidates')

# PlayStation Plus review boxes: the price box comes BEFORE the captions and the game's title.
# "OUT JULY BY CODEMASTERS COSTS 44.99 ... COLIN McRAE RALLY" or "PAY NO MORE THAN: 39.99 ... MEDAL OF HONOUR".
if region == 'UK':
    print('\nREVIEW BOXES (the needed game is named just after the box; read each one):')
    for b in re.finditer(r'(?:C[O0]STS|B[O0]{2}STS|MORE THAN:?|PRICE:)\s*£?\s?(\d\d[.,]\s?\d\d)', text):
        nxt = re.search(r'(?:C[O0]STS|B[O0]{2}STS|MORE THAN:?)\s*£?\s?\d\d[.,]', text[b.end():])
        body = text[b.end():b.end() + min(450, nxt.start() if nxt else 450)]
        for g in games:
            if g['platform'] != platform: continue
            r = next((r for r in g['releases'] if r['region'] == region), None)
            if not r or (r['status'] not in ('estimated', 'unknown') and '--all' not in sys.argv): continue
            d = str(r.get('date') or '')
            if len(d) >= 7 and not -3 <= months(issue) - months(d) <= 12: continue
            if len(d) < 7 and d[:4] not in (issue[:4], str(int(issue[:4]) - 1)): continue
            for name in [g['title'], g['title'].split(':')[0]] + extra_names(g['id']):
                w = re.findall(r'[A-Za-z0-9&]+', name)
                if len(''.join(w)) > 3 and re.search(r'(?<![A-Za-z0-9])' + r"[^A-Za-z0-9]*".join(map(re.escape, w)) + r'(?![A-Za-z0-9])', body, re.I):
                    print(f"REVIEW | {g['title']} | launch {d} | ours {r['amount']} {r['status']} | printed {b.group(1)} | ...{text[max(0, b.start()-60):b.end()+230]}"); break

# CVG Go! ends a review with "GAME GEAR- £24.99"; Official PlayStation 2 Magazine prints
# "Publisher SCEE Developer X Price: £39.99 Players". The title is in display type and often scans
# badly, so --boxes prints every such box with the text around it to be matched by reading.
if region == 'UK' and '--boxes' in sys.argv:
    print('\nALL PRICE BOXES (name the game from the text around each one):')
    for b in re.finditer(r'(?:Price:?|(?:GAME ?GEAR|GAME ?BOY|MEGA ?DRIVE|MASTER ?SYSTEM|SNES|NES|SUPER ?NES)\s?[-–—:])\s?£\s?\d\d[.,]\d\d', text, re.I):
        print('BOX |', text[max(0, b.start()-260):b.end()+160], '\n')
