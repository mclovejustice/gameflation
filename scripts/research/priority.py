#!/usr/bin/env python3
"""The 100 most important games, with their own completion target (every released region sourced).

Usage: python3 scripts/research/priority.py [--write]     no option: list the unfinished ones

Scored only on what we actually hold: published sales, the homepage favourites, a place in a franchise page,
long write-ups, how many gifts the store sells for that franchise, and the editor's rating. No traffic or search
figures are used, because none are on file. If Search Console data is ever added as research/search-clicks.json
({"game id": clicks}), it is counted; it is never guessed.
"""
import collections, json, math, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); J = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
OUT = os.path.join(ROOT, 'research/priority-games.json')
def score():
    G = J('data/catalogue.json')['games']; home = set(J('data/featured.json')['ids']); ed = set(J('data/editorial.json')['games']); fr = {}; gifts = collections.Counter(i.get('franchise') for i in J('data/store.json')['items'])
    for f in J('data/franchises.json'):
        for x in f['games']:
            if x.get('ref'): fr[x['ref']] = f['name']
    c = J('research/search-clicks.json') if os.path.exists(os.path.join(ROOT, 'research/search-clicks.json')) else {}
    S = []
    for g in G:
        m = re.match(r'([\d.]+)\s*M', str(g.get('sales') or '')); m = float(m[1]) if m else 0; f = fr.get(g['id'])
        why = {'sales': round(min(40, 11 * math.log2(1 + m)), 1), 'homepage': 25 * (g['id'] in home), 'franchise': 12 * bool(f), 'gifts': min(10, gifts.get(f, 0) // 5) if f else 0, 'write-up': 10 * (g['id'] in ed), 'rating': {5: 8, 4: 3}.get(g.get('rating'), 0), 'search': min(40, 5 * math.log2(1 + c.get(g['id'], 0)))}
        S.append((sum(why.values()), g, {k: v for k, v in why.items() if v}))
    S.sort(key=lambda x: (-x[0], x[1]['id'])); return S[:100]
def main():
    top = score(); ok = ('verified', 'documented', 'shop-price'); done = t = 0; open_ = []
    for s, g, _ in top:
        R = [r for r in g['releases'] if r['status'] != 'not-released']; miss = [r['region'] for r in R if r['status'] not in ok]; t += len(R); done += len(R) - len(miss)
        if miss: open_.append((g['id'], miss))
    if '--write' in sys.argv: json.dump({'_about': 'Written by scripts/research/priority.py. Order = importance.', 'ids': [g['id'] for _, g, _ in top], 'why': {g['id']: w for _, g, w in top}}, open(OUT, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print(f'Top 100: {done} of {t} prices sourced ({done * 100 / t:.0f}%); {100 - len(open_)} games complete in every region')
    for i, m in open_: print('  ', i, ' '.join(m))
if __name__ == '__main__': main()
