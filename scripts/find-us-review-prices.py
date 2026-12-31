#!/usr/bin/env python3
"""List US launch prices we still need that a GamePro or VG&CE issue appears to print.

Usage: python3 scripts/find-us-review-prices.py <text or saved fetch .json/.txt> <YYYY-MM of issue>

GamePro review boxes read "Title by Publisher ... $59.99 ... Available now". This finds a needed
title, then "by", then the first dollar price within 260 characters. Every platform is
checked at once, so CONFIRM THE PLATFORM from the review's section heading or the wording
around it. A price followed by "[misread $]" had its dollar sign scanned as 5 or S: usable when the
rest of the box is clean. Launch must be 0 to 12 months before the issue (reviews can run up to 3 months early).
"""
import json, os, re, sys, html
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'research'))
from dictionary import names as extra_names   # UK, US and scan spellings: research/title-aliases.json
path, issue = sys.argv[1:3]
raw = open(path, encoding='utf-8').read()
try: raw = json.loads(raw)['results'][0]['full_content']
except (ValueError, KeyError, IndexError, TypeError): pass
text = re.sub(r'\s+', ' ', html.unescape(raw))
# Some GamePro scans read the dollar sign as 5 or S ("539.99" is $39.99, "=554.99" is $54.99).
# Repair those, but only near "Available", "Published by" or "by", and mark them [misread $].
def fix(m):
    near = text[max(0, m.start()-120):m.end()+120]
    return '$' + m.group(1) + ' [misread $]' if re.search(r'Avail|Publish|\bby\b', near) else m.group(0)
text = re.sub(r'(?<![\d$.,])[=5S]{1,2}\s?([1-7]\d[.,]\s?9[59])\b', fix, text)
def months(d): return int(d[:4]) * 12 + int(d[5:7])
def words(s): return r'[\s:\-–\'’.,!]*'.join(re.escape(w) for w in re.findall(r"[A-Za-z0-9&]+", s))
games = json.load(open('data/catalogue.json'))['games']
titles = {g['title'].lower() for g in games}
seen = 0
for g in games:
    r = next((r for r in g['releases'] if r['region'] == 'US'), None)
    if not r or r['status'] not in ('estimated', 'unknown'): continue
    d = str(r.get('date') or '')
    if len(d) >= 7: age = months(issue) - months(d); ok = -3 <= age <= 12
    else: age = '?'; ok = d[:4] in (issue[:4], str(int(issue[:4]) - 1))
    if not ok: continue
    names = list(dict.fromkeys([g['title']] + [a for a in g.get('aliases', []) + extra_names(g['id']) if len(a) > 4]))
    short = g['title'].split(':')[0].strip()
    if short != g['title'] and len(short) > 4 and short.lower() not in titles: names.append(short)
    names = [x for x in names if len(re.findall(r'[A-Za-z0-9&]', x)) > 3]
    if not names: continue
    done = set()
    for name in names:
        for m in re.finditer(r'(?<![A-Za-z0-9])' + words(name) + r'(?![A-Za-z0-9])[^$]{0,60}?\(?\s?\bby\s([^$]{0,260}?)([$]\s?\d\d[.,]\s?\d\d)', text, re.I):
            if any(abs(m.start() - x) < 40 for x in done): continue
            done.add(m.start()); seen += 1
            print(f"BOX | {g['title']} [{g['platform']}] | launch {d} | {age} months | ours {r['amount']} {r['status']} | printed {m.group(2)} | ...{text[max(0, m.start()-60):m.end()+90]}\n")
    if not done:
        m = re.search(r'(?<![A-Za-z0-9])' + words(names[0]) + r'(?![A-Za-z0-9])', text, re.I)
        if m and len(names[0]) > 6: print(f"mentioned, no box found: {g['title']} [{g['platform']}] ours {r['amount']}")
print(seen, 'boxes for games we need')
# Later issues (about 1994 on) print the price in a box after the review text, away from the title.
print('\nPRICE BOXES WITH A NEEDED GAME NAMED IN THE REVIEW BEFORE THEM (read each one):')
need = []
for g in games:
    r = next((r for r in g['releases'] if r['region'] == 'US'), None)
    if not r or r['status'] not in ('estimated', 'unknown'): continue
    d = str(r.get('date') or '')
    ok = -3 <= months(issue) - months(d) <= 12 if len(d) >= 7 else d[:4] in (issue[:4], str(int(issue[:4]) - 1))
    n = [g['title']] + ([g['title'].split(':')[0]] if ':' in g['title'] else []) + extra_names(g['id'])
    n = [x for x in n if len(re.findall(r'[A-Za-z0-9]', x)) > 4]
    if ok and n: need.append((g, r, re.compile(r'(?<![A-Za-z0-9])(?:' + '|'.join(words(x) for x in n) + r')(?![A-Za-z0-9])', re.I)))
boxes = [m for m in re.finditer(r'[$]\s?\d\d[.,]\s?\d\d', text) if re.search(r'Avail', text[max(0, m.start()-90):m.end()+110])]
last = 0
for m in boxes:
    start = max(last, m.start() - 3000); body = text[start:m.start()]; last = m.end()
    for g, r, rx in need:
        k = len(rx.findall(body))
        if k: print(f"NEAR x{k} | {g['title']} [{g['platform']}] | launch {r.get('date')} | ours {r['amount']} | printed {m.group(0)} | ...{text[max(0, m.start()-110):m.end()+70]}")
print(len(boxes), 'price boxes in the issue')
# VideoGames & Computer Entertainment: "Title Publisher For the Nintendo Entertainment System ($39.95)".
# GamePro December shopping guides: "Title (Publisher) $59.99". Both are checked here.
print('\nTITLE THEN PRICE (VG&CE review headings and GamePro shopping guides):')
for g, r, rx in need:
    for m in rx.finditer(text):
        after = text[m.end():m.end()+130]
        q = re.match(r'[^$]{0,70}(?:For the|for the)[^$]{0,45}\(\s?([$]\s?\d\d[.,]\d\d)', after) or re.match(r'[^$(]{0,25}\([A-Z][^$)]{2,50}\)?\s?([$]\s?\d\d[.,]\d\d)', after)
        if q: print(f"HEAD | {g['title']} [{g['platform']}] | launch {r.get('date')} | ours {r['amount']} | printed {q.group(1)} | ...{text[max(0, m.start()-30):m.end()+110]}")
if '--all' in sys.argv:
    print('\nEvery box in the issue (match by eye for respelled titles):')
    for m in re.finditer(r'(.{0,60})\(?\b[Bb]y\s([^$]{0,200}?)([$]\s?\d\d[.,]\s?\d\d)', text):
        print('-', m.group(1)[-60:], '| by', m.group(2)[:30], '|', m.group(3))
