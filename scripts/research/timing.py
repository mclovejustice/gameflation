#!/usr/bin/env python3
"""How close to launch was each price printed? Research record only: it changes nothing in the catalogue or on the site.

Usage: python3 scripts/research/timing.py     writes research/price-timing.json and prints the totals

A price printed six months after release proves what was printed then, not what the game cost on day one. Magazines
are dated by cover month, which usually runs ahead of the day they went on sale, so timing is kept in months and
"within 30 days" is never claimed from a cover date.
"""
import collections, json, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split()
SEASON = {'spring': 4, 'summer': 7, 'autumn': 10, 'fall': 10, 'winter': 12, 'christmas': 12}
def when(r):
    for s in (r.get('source') or '', (r.get('evidence') or '').rsplit('/', 2)[-2] if (r.get('evidence') or '').count('/') > 3 else '', r.get('evidence') or ''):
        m = re.search(r'\b(\d{1,2})(?:st|nd|rd|th)?[ -](jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[ ,-]+((?:19|20)\d\d)', s, re.I)
        if m: return int(m[3]) * 12 + MON.index(m[2].lower()) + 1, True
        m = re.search(r'(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[ ,_-]+((?:19|20)\d\d)', s, re.I)
        if m: return int(m[2]) * 12 + MON.index(m[1].lower()) + 1, False
        m = re.search(r'(?<!\d)((?:19[89]|200)\d)[-/](\d\d)(?!\d)', s)
        if m and 1 <= int(m[2]) <= 12: return int(m[1]) * 12 + int(m[2]), False
        m = re.search(r'(spring|summer|autumn|fall|winter|christmas)[ ,]+((?:19|20)\d\d)', s, re.I)
        if m: return int(m[2]) * 12 + SEASON[m[1].lower()], False
    return None, False
def label(r):
    k = (r.get('sourceType') or '').lower()
    if re.search(r'official|publisher price|press|archived official', k): return 'publisher price', None
    if 'database' in k or 'published japanese price list' in k: return 'later list, no print date', None
    if re.search(r'repost|re-post|republish|stamped|site migration|page dat|copyright \d|segaretro', ' '.join(str(r.get(x) or '') for x in ('source', 'note', 'evidence')), re.I):
        return 'print date or launch month unknown', None  # an old review on a page dated years later, or a second-hand citation: the date found isn't the print date
    w, _ = when(r); d = str(r.get('date') or '')
    if not w or len(d) < 7: return 'print date or launch month unknown', None
    a = w - (int(d[:4]) * 12 + int(d[5:7]))
    return ('printed before launch' if a < -1 else 'launch period (within about a month)' if a <= 1 else 'early (2 to 3 months)' if a <= 3 else 'first half-year (4 to 6 months)' if a <= 6 else 'first year (7 to 12 months)' if a <= 12 else 'more than a year later'), a
def main():
    out = {}; C = collections.defaultdict(collections.Counter)
    for g in json.load(open(os.path.join(ROOT, 'data/catalogue.json')))['games']:
        for r in g['releases']:
            if r['status'] in ('verified', 'documented', 'shop-price'):
                l, a = label(r); out[f"{g['id']} {r['region']}"] = {'timing': l, **({'months': a} if a is not None else {})}; C[r['region']][l] += 1; C['all'][l] += 1
    with open(os.path.join(ROOT, 'research/price-timing.json'), 'w') as f: f.write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in sorted(out.items())) + '\n}\n')
    for k in ('all', 'US', 'UK', 'JP'): print(k, sum(C[k].values()), dict(C[k].most_common()))
if __name__ == '__main__': main()
