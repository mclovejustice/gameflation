#!/usr/bin/env python3
"""Harvest EVERY printed game price in a magazine scan, using word positions.

Usage: python3 scripts/research/layout_harvest.py <saved _djvu.xml fetch> --id <archive id> --publication "PlayStation Plus"
         --issue 55 --date 2000-04 --region UK --platforms ps1 [--write] [--pages]

archive.org keeps "<name>_djvu.xml" beside "<name>_djvu.txt": same words, plus page breaks, the position of
each word and a scan confidence. One request returns the whole issue. Positions pair a price with the title
printed beside or above it, which plain text loses ("price drifted", "price detached").

Output: one candidate per price (kept whether or not Gameflation lists the game), page classes, and a
NEEDED list: candidates that match a game we still need. Candidates are leads, never proof: read the page
before a price goes in the catalogue. --write appends to research/evidence/magazines.jsonl.
"""
import argparse, collections, difflib, html, json, os, re, sys, unicodedata
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')

def pack(pages, path):
    """Small copy of an issue's words and positions (a few hundred KB) for the private cache in Dan's Drive."""
    import gzip
    with gzip.open(path, 'wt', encoding='utf-8') as f: json.dump([[p['n'], p['w'], p['h'], [[s[k] for k in ('x0', 'x1', 'y0', 'y1', 'h', 'c', 't')] for s in p['S']]] for p in pages], f, ensure_ascii=False, separators=(',', ':'))

def load(path):
    """Reads a saved _djvu.xml fetch, a packed cache copy (.json.gz), or a saved Drive download of one."""
    import base64, gzip
    b = open(path, 'rb').read()
    if b[:2] != b'\x1f\x8b':
        m = re.search(rb'H4sI[A-Za-z0-9+/=]{200,}', b)
        if m: b = base64.b64decode(m[0])
    if b[:2] == b'\x1f\x8b': return [{'n': n, 'w': w, 'h': h, 'S': [dict(zip(('x0', 'x1', 'y0', 'y1', 'h', 'c', 't'), s)) for s in S]} for n, w, h, S in json.loads(gzip.decompress(b))]
    t = b.decode('utf-8')
    try: t = json.loads(t)['results'][0]['full_content']
    except (ValueError, KeyError, IndexError, TypeError): pass
    pages = []
    for i, o in enumerate(t.split('<OBJECT ')[1:]):
        head = o[:o.find('>')]
        w, h = re.search(r'\bwidth="(\d+)"', head), re.search(r'\bheight="(\d+)"', head)
        lines = []
        for L in re.split(r'<LINE\b[^>]*>', o)[1:]:
            ws = []
            for m in re.finditer(r'<WORD\b([^>]*)>(.*?)</WORD>', L, re.S):
                c = re.search(r'coords="(\d+),(\d+),(\d+),(\d+)', m[1])
                s = html.unescape(re.sub(r'<[^>]+>', '', m[2])).strip()
                if not c or not s: continue
                x0, a, x1, b = map(int, c.groups()); k = re.search(r'x-confidence="(\d+)"', m[1])
                ws.append({'x0': x0, 'x1': x1, 'y0': min(a, b), 'y1': max(a, b), 'c': int(k[1]) if k else 0, 't': s})
            # one printed line can hold several columns: split it at wide gaps
            seg = []
            for x in sorted(ws, key=lambda q: q['x0']):
                if seg and x['x0'] - seg[-1]['x1'] > 2.2 * max(18, x['y1'] - x['y0']): lines.append(seg); seg = []
                seg.append(x)
            if seg: lines.append(seg)
        S = [{'x0': s[0]['x0'], 'x1': s[-1]['x1'], 'y0': min(q['y0'] for q in s), 'y1': max(q['y1'] for q in s),
              'h': sorted(q['y1'] - q['y0'] for q in s)[len(s) // 2], 'c': min(q['c'] for q in s), 't': ' '.join(q['t'] for q in s)} for s in lines]
        W = max([int(w[1]) if w else 0] + [s['x1'] for s in S] + [1]); H = max([int(h[1]) if h else 0] + [s['y1'] for s in S] + [1])
        pages.append({'n': i, 'w': W, 'h': H, 'S': S})
    return pages

VERSION = "layout-1"   # raise this (layout-2, ...) when extraction improves: issues that scanned badly are then offered again

PRICE = {'UK': re.compile(r'(?<![\d.,])(?:([£E€])\s?|(2))(\d\d)(?:\s?[.,]\s?|\s)(\d\d)(?!\d)'), 'US': re.compile(r'(?<![\d.,])(?:(\$)\s?|([5S=]))(\d\d)(?:\s?[.,]\s?|\s)(\d\d)(?!\d)')}
LABEL = re.compile(r'PRICE|C[O0]STS|B[O0]{2}STS|MORE THAN|DAMAGE|RRP', re.I)
ADVERT = re.compile(r'postage|p\s?&\s?p\b|cheque|postal order|order (?:line|form|hot)|mail order|visa|access|delivery|in stock|we (?:buy|stock)|freephone|0\d{3,4} ?\d{5,6}|add \$|shipping|money order', re.I)
NOISE = re.compile(r'^(?:\W*|.{0,2}|(?:playstation|nintendo|super nes|game boy|mega ?drive|genesis|new entry|page \d+|players?.*|release.*|out (?:now|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec).*))$', re.I)

def norm(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower().replace('&', ' and ')
    s = re.sub(r'\b(the|a|an|and|of)\b', ' ', s)
    for r, d in (('viii', '8'), ('vii', '7'), ('vi', '6'), ('iv', '4'), ('ix', '9'), ('iii', '3'), ('ii', '2')): s = re.sub(rf'\b{r}\b', d, s)
    return re.sub(r'[^a-z0-9]', '', s)

def wordy(t):
    """Could this be a title? Needs real letters, and is not a sentence, a score or a pack detail."""
    a = re.sub(r'[^A-Za-z]', '', t)
    return len(a) >= 3 and len(a) > len(t.replace(' ', '')) * .5 and len(t.split()) <= 9 and not re.search(r'\.$|\d\d[.,]\d\d|Company|Players|Memory card|Multitap', t) and not NOISE.match(t) and not LABEL.search(t)

def classify(p, region):
    """CRITICAL price list/guide, HIGH reviews with price boxes, SECONDARY adverts, LOW no prices."""
    text = '\n'.join(s['t'] for s in p['S']); n = len(PRICE[region].findall(text))
    ads = len(ADVERT.findall(text)); boxes = len(re.findall(r'(?:PRICE|C[O0]STS|MORE THAN|DAMAGE)\W{0,4}(?:NO MORE THAN\W*)?[£$E2]?\s?\d\d[.,]\d\d', text, re.I))
    pub = len(re.findall(r'[A-Za-z]/\s?[£E$]\s?\d\d', text))
    k = 'LOW' if not n else 'SECONDARY' if ads >= 2 or (n > 40 and boxes + pub < n / 4) else 'CRITICAL' if boxes + pub >= 6 or n >= 8 else 'HIGH'
    return k, n, ads, boxes + pub

def titled(p, s, inline_left):
    """Find the title for price segment s. Returns (title, how)."""
    left = re.sub(r'[\s.,·•■|:_\-–]+$', '', inline_left)
    # GamePro "ProFile" box (template: research/templates/gamepro-profile.json): "Title by Publisher", a row of
    # score faces, then the price at the foot of the box, up to a sixth of a page lower.
    near = [q for q in p['S'] if q['x0'] < s['x0'] + .22 * p['w'] and q['x1'] > s['x0'] - .02 * p['w'] and 0 < s['y0'] - q['y0'] < .17 * p['h']]
    if not left and any(re.search(r'Graphics|FunFactor', q['t']) for q in near):
        by = max((q for q in near if re.search(r'(?:^|\s)by\s+[A-Z]', q['t'])), key=lambda q: q['y0'], default=None)
        if by:
            t = re.split(r'(?:^|\s)by\s+[A-Z]', by['t'])[0].strip()
            up = max((q for q in near if 0 < by['y0'] - q['y0'] < 2.4 * by['h'] and wordy(q['t']) and q['x1'] > by['x0'] and q['x0'] < by['x1'] and not q['t'].rstrip().endswith('.')), key=lambda q: q['y0'], default=None)
            return ((up['t'] + ' ' if up else '') + t).strip(), 'review box, "by" line'
    pub = re.match(r'^(.{2,30}?)\s*/\s*$', inline_left)
    col = 0.05 * p['w']
    def above(minh, reach):
        c = [q for q in p['S'] if q is not s and 0 < s['y0'] - q['y0'] < reach and q['h'] >= minh and wordy(q['t'])
             and q['x0'] < s['x1'] and q['x1'] > s['x0'] - col and abs(q['x0'] - s['x0']) < 5 * col]
        return min(c, key=lambda q: (s['y0'] - q['y0']) + 0.4 * abs(q['x0'] - s['x0']), default=None)
    if LABEL.search(inline_left) or re.search(r'\bby\b', inline_left):
        q = above(s['h'] * 0.7, 0.035 * p['h'])
        if q: return q['t'], 'box, title above'
        big = [q for q in p['S'] if wordy(q['t'])]
        q = max(big, key=lambda q: q['h'], default=None)
        return (q['t'] if q else ''), 'box, biggest text on page'
    if pub or '/' in inline_left[-3:]:
        q = above(0, 0.03 * p['h']); return (q['t'] if q else ''), 'publisher/price, title above'
    if len(re.sub(r'[^A-Za-z]', '', left)) > 2: return left, 'same line'
    row = [q for q in p['S'] if q is not s and wordy(q['t']) and q['x1'] <= s['x0'] + 10 and abs((q['y0'] + q['y1']) - (s['y0'] + s['y1'])) < 1.1 * max(q['h'], s['h']) and s['x0'] - q['x1'] < 0.3 * p['w']]
    q = max(row, key=lambda q: q['x1'], default=None)
    if q and len(re.sub(r'[^A-Za-z]', '', q['t'])) > 2: return re.sub(r'[\s.,·•■|:_\-–]+$', '', q['t']), 'same row'
    q = above(0, 0.03 * p['h']); return (q['t'] if q else ''), 'title above'

def harvest(pages, region):
    out = []
    for p in pages:
        k, n, ads, boxes = classify(p, region); p['cls'] = k; p['prices'] = n
        for s in p['S']:
            last = 0
            for m in PRICE[region].finditer(s['t']):
                t, how = titled(p, s, s['t'][last:m.start()]); last = m.end()
                pence = m[4]
                if not float(f'{m[3]}.{pence}'): continue  # £00.00 is a scan artefact, not a price
                clean = bool(m[1] and m[1] != 'E') and pence in ('99', '95', '00', '50', '49')
                out.append({'printed': re.sub(r'\s+', ' ', t).strip()[:90], 'amount': float(f'{m[3]}.{pence}'), 'raw': m[0].strip(), 'scanPage': p['n'], 'cls': k, 'how': how,
                            'conf': 'high' if clean and k in ('CRITICAL', 'HIGH') and 'biggest' not in how else 'medium' if clean else 'low', 'ctx': s['t'][:160]})
    return out

def ocr(s):
    """Fold letters and digits that scans swap (0/O, 1/I/L, 5/S, 6/G, 8/B), so respelled titles still match."""
    return s.translate(str.maketrans('01l5683', 'oiisgbe'))

def matcher(platforms):
    extra = json.load(open(os.path.join(ROOT, 'research/title-aliases.json')))
    games = [g for g in json.load(open(os.path.join(ROOT, 'data/catalogue.json')))['games'] if g['platform'] in platforms]
    N = [(norm(x), g) for g in games for x in [g['title']] + [a for a in g.get('aliases', []) if len(a) > 4] + extra.get(g['id'], [])]
    full = {n for n, _ in N}
    N += [(norm(g['title'].split(':')[0]), g) for g in games if ':' in g['title'] and len(norm(g['title'].split(':')[0])) > 5 and norm(g['title'].split(':')[0]) not in full]
    def find(printed):
        q = norm(printed)
        if len(q) < 3 or not N: return None, 0
        o = ocr(q); score = lambda x: max(difflib.SequenceMatcher(None, q, x[0]).ratio(), difflib.SequenceMatcher(None, o, ocr(x[0])).ratio() - .02)
        best = max(N, key=score); r = score(best)
        tail = lambda z: (re.findall(r'\d+$', z) or [''])[0]
        if tail(q) != tail(best[0]) and not (r > .97): r -= .15   # a sequel number must agree
        return (best[1], round(r, 2)) if r >= .84 else (None, round(r, 2))
    return find

def months(d): return int(d[:4]) * 12 + int(d[5:7])

def main():
    a = argparse.ArgumentParser(); a.add_argument('file'); a.add_argument('--id', required=True); a.add_argument('--publication', required=True); a.add_argument('--issue', default='')
    a.add_argument('--date', required=True); a.add_argument('--region', default='UK', choices=['UK', 'US']); a.add_argument('--platforms', required=True); a.add_argument('--write', action='store_true'); a.add_argument('--pages', action='store_true'); a.add_argument('--pack', help='also write a small copy for the private cache, e.g. <id>.json.gz'); a.add_argument('--text', help='also write plain text here, for the older finder scripts')
    a = a.parse_args(); pages = load(a.file); rows = harvest(pages, a.region); find = matcher(a.platforms.split(','))
    if a.pack: pack(pages, a.pack)
    if a.text: open(a.text, 'w', encoding='utf-8').write('\n\n'.join('\n'.join(x['t'] for x in p['S']) for p in pages))
    if a.pages:
        for p in pages: print(p['n'], p['cls'], p['prices'])
    need = []; seen = set(); keep = []
    for r in rows:
        g, score = find(r['printed']); r['match'] = g['id'] if g else None; r['score'] = score
        k = (norm(r['printed']), r['amount'], r['scanPage'])
        if k in seen or not norm(r['printed']): continue
        seen.add(k); keep.append(r)
        if g:
            rel = next((x for x in g['releases'] if x['region'] == a.region), None); d = str((rel or {}).get('date') or '')
            age = months(a.date) - months(d) if len(d) >= 7 else None
            ok = -3 <= age <= 12 if age is not None else d[:4] in (a.date[:4], str(int(a.date[:4]) - 1))
            r['status'] = (rel or {}).get('status'); r['ours'] = (rel or {}).get('amount'); r['age'] = age
            if ok and r['status'] in ('estimated', 'unknown') and r['cls'] != 'SECONDARY': need.append(r)
    c = collections.Counter(p['cls'] for p in pages)
    print(f"{a.id}: {len(pages)} pages {dict(c)}; {len(keep)} price candidates kept, {sum(r['match'] is not None for r in keep)} matched to the catalogue, {len(need)} for prices we need")
    for r in sorted(need, key=lambda r: (r['match'], r['scanPage'])):
        print(f"NEEDED | {r['match']} | printed '{r['printed']}' {r['raw']} -> {r['amount']} | ours {r['ours']} {r['status']} | {r['age']} months | picture n{r['scanPage']} {r['cls']} | {r['how']} | {r['conf']} | {r['ctx'][:90]}")
    if a.write:
        path = os.path.join(ROOT, 'research/evidence/magazines.jsonl'); old = [json.loads(l) for l in open(path, encoding='utf-8')] if os.path.exists(path) else []
        old = [o for o in old if o['src'] != a.id]
        for r in keep:
            old.append({'src': a.id, 'publication': a.publication, 'issue': a.issue, 'date': a.date, 'region': a.region, 'platforms': a.platforms, 'currency': 'GBP' if a.region == 'UK' else 'USD',
                        'printed': r['printed'], 'amount': r['amount'], 'priceType': 'shop advert' if r['cls'] == 'SECONDARY' else 'magazine list price', 'scanPage': r['scanPage'], 'cls': r['cls'],
                        'how': r['how'], 'conf': r['conf'], 'match': r['match'], 'score': r['score'], 'text': r['ctx'], 'state': 'candidate'})
        os.makedirs(os.path.dirname(path), exist_ok=True)
        open(path, 'w', encoding='utf-8').writelines(json.dumps(o, ensure_ascii=False) + '\n' for o in old)
if __name__ == '__main__': main()
