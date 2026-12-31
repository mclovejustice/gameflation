#!/usr/bin/env python3
"""Which magazine to read next, and what happened to every one tried. State: research/issues.json.

  next <UK|US> [n]        the best n issues to read now, with the reason (every 4th pick explores a little-read series)
  retry [n]               issues that scanned badly under an older extractor and deserve one more look
  set <id> <status> [tool=layout-1] [accepted=2] [requests=2] [minutes=4] [date=1993-06] [note=...] [cache=<Drive file id>]
  add <id> [date=YYYY-MM] put a newly found issue in the queue
  show <id> | summary     look one up | counts by status and series
  import                  rebuild missing records from the log and the reading lists (safe to repeat)

STATUSES  queued, fully-extracted, partially-extracted, no-relevant-content, poor-ocr, requires-visual,
          requires-template, incomplete-scan, conflicting-evidence, temporarily-inaccessible, awaiting-better-method
A bad scan is not "no prices": poor-ocr, partially-extracted, requires-template and awaiting-better-method are
offered again once, as soon as the extractor's VERSION is newer than the one that read them. Finished issues never are.
"""
import collections, datetime, json, math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); ROOT = os.path.join(HERE, '..', '..')
from layout_harvest import VERSION, months
F = os.path.join(ROOT, 'research/issues.json'); R = lambda p: open(os.path.join(ROOT, p), encoding='utf-8').read()
STATUS = 'queued fully-extracted partially-extracted no-relevant-content poor-ocr requires-visual requires-template incomplete-scan conflicting-evidence temporarily-inaccessible awaiting-better-method'.split()
AGAIN = {'poor-ocr', 'partially-extracted', 'requires-template', 'awaiting-better-method'}
SERIES = json.loads(R('research/series.json'))['series']
MON = {m: i + 1 for i, m in enumerate('jan feb mar apr may jun jul aug sep oct nov dec'.split())}
def series(i): return next((s for s in SERIES if re.search(s['match'], i)), None)
def when(i):
    m = re.search(r'(19[89]\d|200\d)[-_](\d\d)(?!\d)', i)
    if m and 1 <= int(m[2]) <= 12: return f'{m[1]}-{m[2]}'
    m = re.search(r'(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[-_](19[89]\d|200\d)', i, re.I)
    return f'{m[2]}-{MON[m[1].lower()]:02d}' if m else (lambda v: f'19{v[1]}-{v[2]}' if v else None)(re.search(r'vgce_(\d\d)-(\d\d)', i))
def load(): return json.loads(R('research/issues.json')) if os.path.exists(F) else {}
def save(d):
    with open(F, 'w', encoding='utf-8') as f: f.write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(d[k], ensure_ascii=False)}' for k in sorted(d)) + '\n}\n')

def verdict(text, applied):
    t = text.lower()
    if 'no text' in t: return 'incomplete-scan'
    if 'needs page pictures' in t or 'titles still need pictures' in t: return 'requires-visual'
    if 'sampled only' in t: return 'partially-extracted'
    if re.search(r'drifted|garbled|only (?:two|three|four|five|six|eight|nine|ten) dollar|scans? badly|unclear|not in the scanned text|poor scan|misread|scan as|unreadable|detached', t): return 'partially-extracted' if applied else 'poor-ocr'
    if applied: return 'fully-extracted'
    if re.search(r'no (?:usable )?prices|adverts only|do not need|other games|nothing else needed|none for games|not needed', t): return 'no-relevant-content'
    return 'fully-extracted'

def imp():
    d = load(); n = 0
    ids = re.findall(r'`([A-Za-z0-9_.-]{6,})`', R('docs/PRICE-RESEARCH-METHOD.md') + R('docs/PRICE-SOURCES-MORE.md'))
    for a, b, pat in [(31, 61, 'playstation-plus-{}'), (1, 18, 'nintendo-game-zone-{:02d}')]: ids += [pat.format(i) for i in range(a, b + 1) if not (i == 10 and 'zone' in pat) and not (i == 40 and 'plus' in pat)]
    for i in ids:
        if series(i) and i not in d and not i.startswith('GamePro_Issue_100_...') and re.search(r'\d', i): d[i] = {'status': 'queued', 'date': when(i)}; n += 1
    logged = collections.OrderedDict()
    for l in R('docs/PRICE-RESEARCH-LOG.md').split('\n'):
        p = [x.strip() for x in l.split('|')]
        if re.match(r'20\d\d-\d\d-\d\d \d\d:\d\d$', p[0]) and len(p) >= 5 and series(p[1]) and p[3].isdigit(): logged.setdefault(p[1], []).append(p)
    for i, L in logged.items():
        if i in d and d[i]['status'] != 'queued': continue
        app = sum(int(p[3]) for p in L); text = ' '.join(p[2] for p in L)
        d[i] = {'status': verdict(text, app), 'date': (d.get(i) or {}).get('date') or when(i), 'tool': VERSION if 'word positions' in text else 'text-1', 'last': L[-1][0][:10], 'tries': len(L), 'accepted': app, 'note': L[-1][2][:160]}; n += 1
    save(d); print(n, 'records added or filled;', len(d), 'issues known')

def gaps():
    G = collections.defaultdict(list)
    for g in json.loads(R('data/catalogue.json'))['games']:
        for r in g['releases']:
            if r['status'] in ('estimated', 'unknown'): G[(r['region'], g['platform'])].append((g['id'], str(r.get('date') or '')))
    return G
def reach(i, d, G):
    """How many prices we still need could this issue print? Games on its platforms launched up to a year before it."""
    s = series(i); n = []
    for p in s['platforms'].split(','):
        for gid, dt in G[(s['region'], p)]:
            if not d.get('date'): n.append(gid); continue
            if (-3 <= months(d['date']) - months(dt) <= 12) if len(dt) >= 7 else dt[:4] in (d['date'][:4], str(int(d['date'][:4]) - 1)): n.append(gid)
    return n
def rates(D):
    r = collections.defaultdict(lambda: [0, 0])
    for i, d in D.items():
        if d['status'] not in ('queued', 'temporarily-inaccessible', 'requires-visual', 'incomplete-scan'): r[series(i)['name']][0] += 1; r[series(i)['name']][1] += d.get('accepted', 0)
    return r
def nxt(region, n):
    D = load(); G = gaps(); Y = rates(D); vip = set(json.loads(R('research/priority-games.json'))['ids']) if os.path.exists(os.path.join(ROOT, 'research/priority-games.json')) else set(); C = []
    for i, d in D.items():
        s = series(i)
        if s['region'] != region: continue
        again = d['status'] in AGAIN and d.get('tool') != VERSION and d.get('again') != VERSION
        if not (d['status'] == 'queued' or again or (d['status'] == 'temporarily-inaccessible' and d.get('tries', 0) < 3)): continue
        k, a = Y[s['name']]; rate = (a + 1) / (k + 1.5); poor = k >= 3 and a / k < .2
        g = reach(i, d, G); known = bool(d.get('date')); v = len(vip & set(g))
        if known and not g: continue
        score = rate * math.log2(1 + (len(g) if known else min(len(g), 12))) * (1 + .15 * min(v, 6)) * (.25 if poor else 1) * (.9 if s.get('needs') else 1)
        C.append((score, k, i, f"{s['name']} | {d.get('date') or 'date unknown'} | {len(g)} gaps it could fill{'' if known else ' (undated)'}, {v} of them top-100 games | series has paid {a} from {k}" + (' | SECOND LOOK: ' + d['status'] if again else '') + (' | needs page pictures' if s.get('needs') else ''), s))
    C.sort(key=lambda c: -c[0]); out = []; used = collections.Counter()
    while C and len(out) < n:
        explore = len(out) % 4 == 3; pool = [c for c in C if c[1] < 2 and not used[c[4]['name']]] if explore else [c for c in C if used[c[4]['name']] < 2]
        c = (pool or C)[0]; C.remove(c); used[c[4]['name']] += 1; out.append(c); print(('EXPLORE ' if explore and pool else 'READ    ') + c[2] + ' | ' + c[3] + f" | --platforms {c[4]['platforms']}")
    print(len(out), 'of', len(out) + len(C), 'waiting for', region)

def main():
    c, a = (sys.argv[1:2] or ['summary'])[0], sys.argv[2:]; D = load() if c != 'import' else {}
    if c == 'import': imp()
    elif c == 'next': nxt(a[0], int(a[1]) if len(a) > 1 else 4)
    elif c == 'retry':
        X = [(series(i)['name'], i, d['status'], d.get('accepted', 0)) for i, d in D.items() if d['status'] in AGAIN and d.get('tool') != VERSION and d.get('again') != VERSION]; Y = rates(D)
        X.sort(key=lambda x: -Y[x[0]][1] / max(1, Y[x[0]][0]))
        for x in X[:int(a[0]) if a else 20]: print(*x, sep=' | ')
        print(len(X), 'waiting for a second look')
    elif c in ('set', 'add'):
        i = a[0]
        if not series(i): sys.exit(f'{i}: no matching family in research/series.json; add one first')
        d = D.setdefault(i, {'status': 'queued', 'date': when(i)}); kv = dict(x.split('=', 1) for x in a[1:] if '=' in x)
        if c == 'set':
            if a[1] not in STATUS: sys.exit('status must be one of: ' + ', '.join(STATUS))
            if d['status'] in AGAIN and d.get('tool') != VERSION: d['again'] = VERSION
            d.update(status=a[1], last=datetime.date.today().isoformat(), tries=d.get('tries', 0) + 1); d['accepted'] = d.get('accepted', 0) + int(kv.pop('accepted', 0)); d['tool'] = kv.pop('tool', VERSION)
        for k, v in kv.items(): d[k] = float(v) if k in ('minutes', 'requests') else v
        save(D); print(i, json.dumps(d, ensure_ascii=False))
    elif c == 'show': print(json.dumps(D.get(a[0]), indent=1, ensure_ascii=False))
    elif c == 'summary':
        print(dict(collections.Counter(d['status'] for d in D.values()))); Y = rates(D); W = collections.Counter(series(i)['name'] for i, d in D.items() if d['status'] == 'queued')
        for k, (n, p) in sorted(Y.items(), key=lambda x: -x[1][1] / max(1, x[1][0])): print(f'{k}: {p} prices from {n} issues ({p / max(1, n):.1f} each), {W[k]} waiting')
        print('not yet tried:', {k: v for k, v in W.items() if k not in Y})
    else: sys.exit(__doc__)
if __name__ == '__main__': main()
