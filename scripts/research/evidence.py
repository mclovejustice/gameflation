#!/usr/bin/env python3
"""The price evidence archive: every price we have seen, for games we list and games we don't (yet).

  build             make research/evidence.sqlite from the text files below (the database itself is not committed)
  match             re-check all unmatched candidates against the current catalogue; run after adding games
  leads [UK|US|JP]  unsourced catalogue prices that the archive already has evidence for
  search <words>    look a game up
  stats             size of the archive, coverage, and yield per run
  log <key=value>   append one productivity line to research/runs.jsonl (see research/README.md)
  check <id> <region> <right|wrong|unclear> [note=...]   record a re-check of a published price (measures accuracy)

Sources: research/evidence/*.jsonl (candidates) and data/sources/price-research/*.json (reviewed entries).
Candidates are leads. Only data/sources/price-research entries reach the catalogue, through apply-price-research.js.
"""
import collections, glob, json, os, sqlite3, subprocess, sys, datetime
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); ROOT = os.path.join(HERE, '..', '..')
from layout_harvest import matcher, months
DB = os.path.join(ROOT, 'research/evidence.sqlite'); RUNS = os.path.join(ROOT, 'research/runs.jsonl')
COLS = 'title_printed title_normal platform region publisher product_code amount currency price_type publication issue pub_date page scan_page url text crop method confidence status game_id researched family notes'.split()
rd = lambda p: [json.loads(l) for l in open(p, encoding='utf-8') if l.strip()]
cat = lambda: json.load(open(os.path.join(ROOT, 'data/catalogue.json')))['games']

def build():
    from layout_harvest import norm
    if os.path.exists(DB): os.remove(DB)
    d = sqlite3.connect(DB); d.execute(f"create table evidence (id integer primary key, {', '.join(COLS)})")
    ids = {(g['title'], g['platform']): g['id'] for g in cat()}
    def put(**k): d.execute(f"insert into evidence ({','.join(COLS)}) values ({','.join('?' * len(COLS))})", [k.get(c) for c in COLS])
    for f in sorted(glob.glob(os.path.join(ROOT, 'research/evidence/*.jsonl'))):
        for e in rd(f):
            url = e['src'] if e['src'].startswith('http') else f"https://archive.org/details/{e['src']}"
            put(title_printed=e['printed'], title_normal=norm(e['printed']) or e['printed'], platform=e['platforms'], region=e['region'], publisher=e.get('publisher'), product_code=e.get('productCode'), amount=e['amount'], currency=e['currency'],
                price_type=e['priceType'], publication=e['publication'], issue=e.get('issue'), pub_date=e.get('date') or e.get('released'), page=e.get('page'), scan_page=e.get('scanPage'), url=url, text=e.get('text'), crop=e.get('crop'), method=e['how'],
                confidence=e['conf'], status=e['state'], game_id=e.get('match'), researched=e.get('researched'), family=e.get('family') or e['src'], notes=e.get('notes'))
    for f in sorted(glob.glob(os.path.join(ROOT, 'data/sources/price-research/*.json'))):
        for e in json.load(open(f, encoding='utf-8')):
            amt = e.get('amount') or e.get('heldAmount')
            if amt: put(title_printed=e['title'], title_normal=norm(e['title']), platform=e['platform'], region=e['region'], amount=amt, currency=e['currency'], price_type=e.get('sourceType'), publication=e.get('source'), url=e.get('url'), text=e.get('note'), method='reviewed entry',
                confidence='high' if e.get('amount') else 'held', status='approved' if e.get('amount') else 'held', game_id=ids.get((e['title'], e['platform'])), family=e.get('url'), notes=e.get('heldReason'), researched=os.path.basename(f)[:-5])
    d.execute('create index a on evidence(title_normal)'); d.execute('create index b on evidence(game_id)'); d.commit(); return d

def match():
    n = 0; p = os.path.join(ROOT, 'research/evidence/magazines.jsonl')
    if not os.path.exists(p): return print('no magazine evidence yet')
    R = rd(p); F = {}
    for e in R:
        if e.get('match'): continue
        f = F.setdefault(e['platforms'], matcher(e['platforms'].split(','))); g, s = f(e['printed'])
        if g: e['match'], e['score'] = g['id'], s; n += 1; print('NOW MATCHES', g['id'], '|', e['printed'], e['amount'], e['publication'], e['issue'])
    open(p, 'w', encoding='utf-8').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in R); print(n, 'new matches from', len(R), 'candidates')

def leads(region=None):
    d = build(); n = 0
    for g in cat():
        for r in g['releases']:
            if r['status'] not in ('estimated', 'unknown') or (region and r['region'] != region): continue
            rows = d.execute("select amount, publication, issue, pub_date, scan_page, price_type, confidence, url, status, notes from evidence where game_id=? and region=? and status in ('candidate','held') and price_type<>'shop advert'", (g['id'], r['region'])).fetchall(); D = str(r.get('date') or '')
            rows = [x for x in rows if r['region'] == 'JP' or not x[3] or len(D) < 7 or -3 <= months(x[3]) - months(D) <= 12]
            if rows:
                n += 1; print(f"{g['id']} {r['region']} launch {D} ours {r.get('amount')} {r['status']}")
                for x in rows[:6]: print('    ', *[y for y in x if y not in (None, '')])
    print(n, 'unsourced prices have evidence waiting')

def stats():
    d = build(); q = lambda s: d.execute(s).fetchall()
    print('evidence rows', q('select count(*) from evidence')[0][0], dict(q('select status, count(*) from evidence group by status')), '| games not in the catalogue', q("select count(distinct title_normal) from evidence where game_id is null and price_type<>'shop advert'")[0][0])
    t = collections.Counter(); s = collections.Counter()
    for g in cat():
        for r in g['releases']:
            if r['status'] != 'not-released': t[r['region']] += 1; s[r['region']] += r['status'] in ('verified', 'documented', 'shop-price')
    for k in t: print(f'{k}: {s[k]}/{t[k]} sourced ({s[k] * 100 // t[k]}%)')
    print(f'Total: {sum(s.values())}/{sum(t.values())} ({sum(s.values()) * 100 / sum(t.values()):.1f}%)')
    if os.path.exists(RUNS):
        F = collections.defaultdict(lambda: [0, 0, 0, 0.0])
        for r in rd(RUNS): f = F[r['publication']]; f[0] += 1; f[1] += r.get('accepted', 0); f[2] += r.get('candidates', 0); f[3] += r.get('minutes', 0)
        print('publication | sources read | accepted | kept | accepted per hour')
        for k, f in sorted(F.items(), key=lambda x: -x[1][1] / max(1, x[1][0])): print(f'{k} | {f[0]} | {f[1]} | {f[2]} | {f[1] * 60 / f[3]:.0f}' if f[3] else f'{k} | {f[0]} | {f[1]} | {f[2]} | not timed')

def log(args):
    r = {'when': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ')}
    for a in args: k, v = a.split('=', 1); r[k] = float(v) if v.replace('.', '', 1).isdigit() and k not in ('issue', 'id') else v
    if 'publication' not in r: sys.exit('log needs publication=')
    open(RUNS, 'a', encoding='utf-8').write(json.dumps(r, ensure_ascii=False) + '\n')

def check(a):
    if len(a) < 3 or a[2] not in ('right', 'wrong', 'unclear') or not any(g['id'] == a[0] for g in cat()): sys.exit('check needs: <catalogue id> <US|UK|JP> <right|wrong|unclear> [note=...]')
    open(os.path.join(ROOT, 'research/checks.jsonl'), 'a', encoding='utf-8').write(json.dumps({'when': datetime.date.today().isoformat(), 'game': a[0], 'region': a[1], 'result': a[2], 'note': ' '.join(a[3:]).replace('note=', '', 1)}, ensure_ascii=False) + '\n')

if __name__ == '__main__':
    c, a = (sys.argv[1:2] or ['stats'])[0], sys.argv[2:]
    if c == 'build': build()
    elif c == 'match': match()
    elif c == 'leads': leads(*a[:1])
    elif c == 'stats': stats()
    elif c == 'log': log(a)
    elif c == 'check': check(a)
    elif c == 'search':
        from layout_harvest import norm
        w = norm(' '.join(a)); raw = ' '.join(a)
        for x in build().execute("select title_printed, platform, region, amount, currency, price_type, publication, issue, pub_date, scan_page, status, url from evidence where title_normal like ? or title_printed like ? limit 60", (f'%{w}%', f'%{raw}%')): print(*[y for y in x if y not in (None, '')], sep=' | ')
    else: sys.exit(__doc__)
