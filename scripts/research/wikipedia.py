#!/usr/bin/env python3
"""Wikipedia first, then a cross-check of EVERY price. Unsourced prices come first, then the sourced ones, most important games first.

  wikipedia.py next [20]                 the next games, most important first, with the article to open
  wikipedia.py done <id> [<id> ...]      mark as read, found or not
  wikipedia.py clash <id> <US|UK|JP> <other amount> url=<address> note="..."   another source disagrees with the price we show
  wikipedia.py settle <id> <region> <kept|changed> note="..."                the clash has been looked into
  wikipedia.py clashes                   the ones still open
  wikipedia.py left                      how many remain

Dan asked for this on 1 January 2027, after the site showed a guessed $69.99 for Street Fighter II (SNES) while Wikipedia had $74.99.
"""
import json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); J = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
CL = os.path.join(ROOT, 'research/price-clashes.json'); LOG = os.path.join(ROOT, 'research/wikipedia-read.json'); OK = ('verified', 'documented', 'not-released')
# Most famous series first (Dan, 1 January 2027: "the most famous franchises... will be the most scrutinized ones"). The order is ours: change it if he says so.
FAME = ['super-mario', 'pokemon', 'the-legend-of-zelda', 'sonic-the-hedgehog', 'street-fighter', 'mortal-kombat', 'final-fantasy', 'resident-evil', 'grand-theft-auto', 'halo', 'donkey-kong', 'metal-gear', 'metroid', 'mega-man', 'castlevania', 'crash-bandicoot', 'tomb-raider', 'tekken', 'doom', 'gran-turismo', 'kirby', 'tony-hawks', 'streets-of-rage', 'call-of-duty', 'fifa-ea-sports-fc', 'god-of-war', 'fallout']
def series():
    out = {}
    for f in J('data/franchises.json'):
        n = FAME.index(f['slug']) if f['slug'] in FAME else len(FAME)
        for x in f['games']:
            if x.get('ref'): out[x['ref']] = min(n, out.get(x['ref'], 99))
    return out
# Games of a famous series that its series page does not list (Mario Kart, Tetris and so on) count by their title.
WORDS = [('mario', 0), ('pokemon', 1), ('pokémon', 1), ('zelda', 2), ('sonic', 3), ('street fighter', 4), ('mortal kombat', 5), ('final fantasy', 6), ('resident evil', 7), ('grand theft auto', 8), ('halo', 9), ('donkey kong', 10), ('tetris', 3), ('goldeneye', 4), ('smash bros', 0), ('chrono trigger', 6), ('wario', 0), ('yoshi', 0)]
def todo():
    fam = series(); fame = lambda g: min([fam.get(g['id'], 50)] + [n for w, n in WORDS if w in g['title'].lower()])
    read = set(json.load(open(LOG, encoding='utf-8'))) if os.path.exists(LOG) else set(); top = {x: i for i, x in enumerate(J('research/priority-games.json')['ids'])}; out = []
    for g in J('data/catalogue.json')['games']:
        miss = [r['region'] for r in g['releases'] if r['region'] in ('US', 'UK') and r['status'] not in OK]
        have = [f"{r['region']} {r['amount']} {r['status']}" for r in g['releases'] if r.get('amount')]
        if g['id'] in read: continue
        url = next((r['dateEvidence'] for r in g['releases'] if 'en.wikipedia.org' in str(r.get('dateEvidence'))), None)
        m = re.match(r'([\d.]+)\s*M', str(g.get('sales') or ''))
        out.append(((fame(g), 0 if miss else 1, top.get(g['id'], 999), -(float(m[1]) if m else 0), -(g.get('rating') or 0)), g['id'], g['title'], g['platform'], g['year'], ['needs ' + '+'.join(miss) if miss else 'cross-check', '; we show ' + ', '.join(have) if have else ''], url or 'search for the article'))
    # Games on a series page that have no page of their own: nothing else ever checks these.
    for f in J('data/franchises.json'):
        n = FAME.index(f['slug']) if f['slug'] in FAME else 51
        for x in f['games']:
            k = f"series:{f['slug']}:{x['title']}"
            if not x.get('ref') and x.get('usdStatus') == 'estimated' and k not in read: out.append(((n, 0 if x['year'] < 2006 else 1, 500, -x['year'], 0), k, x['title'], x.get('platformNote') or 'series page only', x['year'], ['needs US', f"; we show US {x['usd']} estimated"], 'search for the article'))
    return sorted(out, key=lambda x: x[0])
if __name__ == '__main__':
    a = sys.argv[1:] or ['left']
    if a[0] == 'done':
        read = set(json.load(open(LOG, encoding='utf-8'))) if os.path.exists(LOG) else set(); known = {x[1] for x in todo()} | read; bad = [x for x in a[1:] if x not in known]
        if bad: sys.exit('Not on the list: ' + ', '.join(bad))
        json.dump(sorted(read | set(a[1:])), open(LOG, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    C = json.load(open(CL, encoding='utf-8')) if os.path.exists(CL) else []; kv = dict(x.split('=', 1) for x in a[1:] if '=' in x)
    if a[0] == 'clash':
        g = next((g for g in J('data/catalogue.json')['games'] if g['id'] == a[1]), None); r = next((r for r in (g or {}).get('releases', []) if r['region'] == a[2]), None)
        if not r or not kv.get('url'): sys.exit('Needs a game id, a region we list and url=')
        C.append({'id': a[1], 'region': a[2], 'shown': r.get('amount'), 'status': r['status'], 'other': float(a[3]), 'url': kv['url'], 'note': kv.get('note', ''), 'result': None})
    if a[0] == 'settle':
        hit = [c for c in C if c['id'] == a[1] and c['region'] == a[2] and not c['result']]
        if not hit or a[3] not in ('kept', 'changed'): sys.exit('No open clash for that, or the result is not kept/changed')
        for c in hit: c['result'] = a[3]; c['why'] = kv.get('note', '')
    if a[0] in ('clash', 'settle'): json.dump(C, open(CL, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if a[0] == 'clashes': [print(c['id'], c['region'], 'we show', c['shown'], '| other', c['other'], '|', c['url'], '|', c['note']) for c in C if not c['result']]
    print(f"Clashes: {sum(not c['result'] for c in C)} open, {sum(c['result'] == 'changed' for c in C)} prices corrected, {sum(c['result'] == 'kept' for c in C)} kept")
    T = todo()
    if a[0] == 'next':
        for _, i, t, p, y, m, u in T[:int(a[1]) if len(a) > 1 else 20]: print(i, '|', t, '|', p, y, '|', ''.join(m), '|', u)
    print(f'{len(T)} games still to cross-check')
