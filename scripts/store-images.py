"""Attach product photos to store items from saved product-search result files.
Strict by design: every distinctive word of the gift's name must be in the listing title, and
marketplace or Amazon-hosted images are never used. A wrong photo is worse than no photo.
usage: python3 scripts/store-images.py result1.txt [result2.txt ...]"""
import json, re, sys, urllib.parse
BAD = ('amazon', 'ebay', 'aliexpress', 'temu', 'mercari', 'etsy', 'offerup', 'poshmark', 'overstock', 'walmart marketplace')
STOP = set('the of and with a an in for to on by edition series set game games action inch from'.split())
QUAL = set('ms mini case bundle replacement skin sticker stickers parts lot mystery bitty keychain custom empty box only manual poster'.split())
tok = lambda t: [w for w in re.findall(r"[a-z0-9]+", t.lower().replace("é", "e")) if w not in STOP]
res = []
for f in sys.argv[1:]:
    try:
        o = json.load(open(f))
        if o.get('id') == 'products.search': res += json.loads(o['content'])['results']
    except Exception: pass
d = json.load(open('data/store.json')); n = 0
for it in d['items']:
    if it.get('img') or it['shop'] != 'amazon': continue
    want = set(tok(it['name'])); best = None
    if len(want) < 2: continue
    for x in res:
        u = x.get('image_url') or ''; h = urllib.parse.urlsplit(u).netloc; m = (x.get('merchant') or '').lower()
        if not u.startswith('https://') or any(b in h or b in m for b in BAD): continue
        t = set(tok(' '.join([x.get('title') or '', x.get('brand') or '', x.get('merchant') or ''])))
        if not want <= t: continue
        if (QUAL & set(tok(x.get('title') or ''))) - want: continue
        key = (0 if 'bing.com' in h else 1, -len(t))
        if best is None or key > best[0]: best = (key, u, x.get('title'), x.get('merchant'))
    if best: it['img'] = best[1]; it['imgSource'] = f"{best[3]}: {(best[2] or '')[:80]}"; n += 1
json.dump(d, open('data/store.json', 'w'), ensure_ascii=False, indent=1)
print('photos attached this run:', n, '| total with photo:', sum(1 for i in d['items'] if i.get('img')), 'of', sum(1 for i in d['items'] if i['shop'] == 'amazon'), 'Amazon gifts')
