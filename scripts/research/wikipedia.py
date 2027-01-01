#!/usr/bin/env python3
"""Wikipedia first. Lists the games whose US or UK price has no source and whose Wikipedia article has not been read for prices yet.

  wikipedia.py next [20]                 the next games, most important first, with the article to open
  wikipedia.py done <id> [<id> ...]      mark as read, found or not
  wikipedia.py left                      how many remain

Dan asked for this on 1 January 2027, after the site showed a guessed $69.99 for Street Fighter II (SNES) while Wikipedia had $74.99.
"""
import json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); J = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
LOG = os.path.join(ROOT, 'research/wikipedia-read.json'); OK = ('verified', 'documented', 'not-released')
def todo():
    read = set(json.load(open(LOG, encoding='utf-8'))) if os.path.exists(LOG) else set(); top = {x: i for i, x in enumerate(J('research/priority-games.json')['ids'])}; out = []
    for g in J('data/catalogue.json')['games']:
        miss = [r['region'] for r in g['releases'] if r['region'] in ('US', 'UK') and r['status'] not in OK]
        if not miss or g['id'] in read: continue
        url = next((r['dateEvidence'] for r in g['releases'] if 'en.wikipedia.org' in str(r.get('dateEvidence'))), None)
        m = re.match(r'([\d.]+)\s*M', str(g.get('sales') or ''))
        out.append(((top.get(g['id'], 999), -(float(m[1]) if m else 0), -(g.get('rating') or 0)), g['id'], g['title'], g['platform'], g['year'], miss, url or 'search for the article'))
    # Games on a series page that have no page of their own: nothing else ever checks these.
    for f in J('data/franchises.json'):
        for x in f['games']:
            k = f"series:{f['slug']}:{x['title']}"
            if not x.get('ref') and x.get('usdStatus') == 'estimated' and k not in read: out.append(((500 if x['year'] < 2006 else 2000, -x['year'], 0), k, x['title'], x.get('platformNote') or 'series page only', x['year'], ['US'], 'search for the article'))
    return sorted(out, key=lambda x: x[0])
if __name__ == '__main__':
    a = sys.argv[1:] or ['left']
    if a[0] == 'done':
        read = set(json.load(open(LOG, encoding='utf-8'))) if os.path.exists(LOG) else set(); known = {x[1] for x in todo()} | read; bad = [x for x in a[1:] if x not in known]
        if bad: sys.exit('Not on the list: ' + ', '.join(bad))
        json.dump(sorted(read | set(a[1:])), open(LOG, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    T = todo()
    if a[0] == 'next':
        for _, i, t, p, y, m, u in T[:int(a[1]) if len(a) > 1 else 20]: print(i, '|', t, '|', p, y, '|', '+'.join(m), '|', u)
    print(f'{len(T)} games still to read on Wikipedia')
