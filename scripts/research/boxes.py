#!/usr/bin/env python3
"""Read magazines that print a review box as "Game: X / Publisher: Y / Price: £Z" (Super Play), and short
reviews headed "Publisher/£49.99/8 Mbit".

Usage: python3 scripts/research/boxes.py <plain text written by layout_harvest.py --text>

Prints one line per box: line number | release heading | title | price | any release line.
An "US Release" or "Approx." price is an import price, never a UK list price. Leads only: read the page.
"""
import re, sys

L = [x.strip() for x in open(sys.argv[1], encoding='utf-8').read().split('\n')]
for i, line in enumerate(L):
    m = re.match(r'Game\s?[:;]\s*(.*)', line)
    if m:
        title, price, when = [m[1]], '?', ''
        for j in range(i + 1, min(i + 14, len(L))):
            if re.match(r'Game\s?[:;]', L[j]): break
            if title and re.match(r'(Publisher|Developer|Price)', L[j]): title.append(None)
            elif None not in title and len(title) < 4: title.append(L[j])
            p = re.match(r'Price\s?[:;]\s*(.*)', L[j])
            if p: price = p[1] or next((x for x in L[j + 1:j + 3] if x), '?')
            r = re.match(r'Release\s?[:;]\s*(.*)', L[j])
            if r: when = r[1]
        head = next((x for x in reversed(L[max(0, i - 4):i]) if 'Release' in x), '')
        name = ' '.join(x for x in title[:title.index(None) if None in title else 2] if x)
        print(f'{i + 1} | {head} | {name} | {price} | {when}')
    s = re.search(r'([A-Za-z][\w .&-]{1,30})/\s?[£E]\s?(\d\d\.\d\d)\s?/\s?\d+\s?M', line)
    if s: print(f'{i + 1} | short review | {s[1]} | £{s[2]} | (title is in the text beside it)')
