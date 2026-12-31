#!/usr/bin/env python3
"""Newspaper game-review columns: collects article links from saved searches and reads the price boxes in saved articles.

Usage: python3 scripts/research/newspaper.py links <saved web_search files...>     article links not read yet
       python3 scripts/research/newspaper.py read <saved web_fetch files...> [--write]   every price box; NEEDED = a gap in the catalogue

Columns known to print prices (docs/PRICE-SOURCES-MORE.md): Los Angeles Times "Essentials" and "The Skinny" boxes (Aaron Curtiss, 1998-2001),
Associated Press reviews by William Schiffmann (price in the headline, 1993-1996), Knight Ridder reviews by Roy Bassave ("Estimated selling price", 1996-1997).
Two prices with two platforms ("Nintendo 64/PC ... $59.95/$39.95") are paired in the printed order; one price with two platforms, or counts that differ, is marked CHECK.
A row is a candidate, never proof: open the article and check title, platform and date. Two papers printing the same agency review are ONE source.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import layout_harvest as L
ROOT = L.ROOT; EV = os.path.join(ROOT, 'research/evidence/magazines.jsonl')
SITES = r'latimes\.com/archives/|spokesman\.com/stories/|deseret\.com/|apnews\.com/|chicagotribune\.com/|baltimoresun\.com/|sun-sentinel\.com/|orlandosentinel\.com/|nytimes\.com/|washingtonpost\.com/|sfgate\.com/|seattletimes|tampabay\.com/|greensboro\.com/|roanoke\.com/|mcall\.com/|dailypress\.com/|courant\.com/|buffalonews\.com/|csmonitor\.com/|ew\.com/|nydailynews\.com/'
PLAT = [('ps2', r'playstation 2|ps2'), ('ps1', r'playstation(?! ?2)|\bpsx\b'), ('n64', r'nintendo 64|\bn64\b'), ('snes', r'super nintendo|super nes|\bsnes\b'), ('gba', r'game ?boy advance|\bgba\b'), ('gb', r'game ?boy(?! ?advance)'), ('gc', r'game ?cube'), ('dc', r'dreamcast'), ('saturn', r'saturn'), ('xbox', r'xbox'), ('genesis', r'genesis|mega drive'), ('gg', r'game gear'), ('sms', r'master system'), ('nes', r'(?<!super )\bnes\b|nintendo entertainment system'), ('other', r'\bpc\b|windows|macintosh|\bmac\b|32x|sega cd|3do|jaguar|virtual boy|cd-i|lynx')]
def cat_platforms():
    return {g['platform'] for g in json.load(open(os.path.join(ROOT, 'data/catalogue.json'), encoding='utf-8'))['games']}
def platforms(s):
    hits = sorted((m.start(), k) for k, p in PLAT for m in re.finditer(p, s, re.I)); out = []
    for _, k in hits:
        if k not in out: out.append(k)
    return out
money = lambda s: [float(x) for x in re.findall(r'\$\s?(\d{1,3}(?:\.\d\d)?)', s)]
clean = lambda s: re.sub(r'\s+', ' ', re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', s).replace('\\', '').replace('*', '')).strip(' "“”‘’\'•')
KEY = re.compile(r'^(title|the game|game|platforms?|formats?|price|cost|estimated selling price|suggested retail price|publisher|esrb.*|genre|category|bottom line|the good|the bad|players|manufacturer|rating|rsac.*|recommended ages|release date|system)\s*:\s*(.*)$', re.I)
def boxes(text, title):
    R, cur, name, section = [], None, None, []
    for raw in text.split('\n'):
        l = clean(raw)
        if not l or l == '—': continue
        m = KEY.match(l)
        if not m:
            if len(l) < 75 and not re.search(r'[.!?]$', l):
                p = platforms(l)
                if p and len(l) < 30 and not re.search(r'\$', l): section = p
                name, cur = l.rstrip(':'), None
            continue
        k, v = m[1].lower(), m[2]
        if k in ('title', 'the game', 'game'): name, cur = clean(v), None
        if cur is None: cur = {'printed': name or '', 'platform': '', 'price': '', 'section': section}; R.append(cur)
        if k.startswith(('platform', 'format', 'system')): cur['platform'] = v
        if k in ('price', 'cost', 'estimated selling price', 'suggested retail price'): cur['price'] = v; cur['how'] = k
    out = []
    for r in R:
        A = money(r['price']); P = platforms(r['platform']) or r['section']
        if not A or not P: continue
        pairs = list(zip(P, A)) if len(P) == len(A) else [(p, A[0]) for p in P]
        for p, a in pairs: out.append({'printed': r['printed'], 'platform': p, 'amount': a, 'how': 'box: ' + r.get('how', 'price'), 'conf': 'high' if len(P) == len(A) else 'CHECK', 'text': f"{r['platform'] or 'section heading'} | {r['price']}"})
    head = re.sub(r'\s*-\s*Los Angeles Times$', '', title)
    for m in re.finditer(r'([^;:.$()]{3,70}?)\s*[:;,(]+\s*((?:for|from)\b[^$]*?)\$\s?(\d+(?:\.\d\d)?)', head, re.I):
        for p in platforms(m[2]): out.append({'printed': clean(m[1]), 'platform': p, 'amount': float(m[3]), 'how': 'headline', 'conf': 'high' if len(platforms(m[2])) == 1 else 'CHECK', 'text': m[0].strip()})
    return out
def saved(files):
    for f in files: yield from json.load(open(f, encoding='utf-8')).get('results', [])
def main():
    a = sys.argv[1:]; write = '--write' in a; a = [x for x in a if x != '--write']
    if len(a) < 2: return print(__doc__)
    old = [json.loads(l) for l in open(EV, encoding='utf-8')]; done = {e['src'] for e in old} | set(open(os.path.join(ROOT, 'research/newspapers-read.txt')).read().split() if os.path.exists(os.path.join(ROOT, 'research/newspapers-read.txt')) else [])
    if a[0] == 'links':
        U = {}
        for r in saved(a[1:]):
            if re.search(SITES, r['url']): U.setdefault(r['url'].replace('//latimes', '//www.latimes'), r.get('title', ''))
        for u, t in sorted(U.items()):
            if u not in done: print(u, '|', t[:80])
        return
    have = cat_platforms()
    G = {g['id']: g for g in json.load(open(os.path.join(ROOT, 'data/catalogue.json'), encoding='utf-8'))['games']}; F, new, read = {}, [], []
    for r in saved(a[1:]):
        t = r.get('full_content') or '\n'.join(r.get('excerpts') or []); t = t.split('### More to Read')[0]; date = (r.get('publish_date') or '')[:10]; rows = boxes(t, r.get('title') or ''); read.append(r['url'])
        print(f"== {date} {len(rows)} prices | {r.get('title', '')[:70]} | {r['url']}")
        for x in rows:
            p = x['platform']; g, s = None, 0
            if p in have:
                if p not in F: F[p] = L.matcher([p])
                g, s = F[p](re.sub(r'^.*(?:reviews?|views)\s*:\s*', '', x['printed'], flags=re.I))
            rel = next((z for z in g['releases'] if z['region'] == 'US'), None) if g else None; st = rel['status'] if rel else ''
            print('  ', 'NEEDED' if st in ('estimated', 'unknown', 'shop-price') else 'have  ' if g else 'other ', x['conf'], p, x['printed'], x['amount'], '|', (f"{g['title']} ({s}) released {rel and rel['date']}, now {rel and rel['amount']} {st}" if g else ''), '|', x['text'][:90])
            new.append({'src': r['url'], 'publication': re.sub(r'^https?://(www\.)?|/.*', '', r['url']), 'issue': '', 'date': date, 'region': 'US', 'platforms': p, 'currency': 'USD', 'printed': x['printed'], 'amount': x['amount'], 'priceType': 'newspaper review price', 'scanPage': None, 'cls': 'HIGH', 'how': x['how'], 'conf': x['conf'], 'match': g['id'] if g else None, 'score': s, 'text': x['text'][:160], 'state': 'candidate'})
    if write:
        S = {(e['src'], e['printed'], e['platforms']) for e in old}; new = [e for e in new if (e['src'], e['printed'], e['platforms']) not in S]
        with open(EV, 'a', encoding='utf-8') as f: [f.write(json.dumps(e, ensure_ascii=False) + '\n') for e in new]
        with open(os.path.join(ROOT, 'research/newspapers-read.txt'), 'a') as f: [f.write(u + '\n') for u in read if u not in done]
        print('kept', len(new), 'rows')
if __name__ == '__main__': main()
