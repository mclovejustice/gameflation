"""Attach product photos from saved image-search results. Strict: every distinctive word of the gift's name (or its maker) must be in the image's page title.
usage: python3 scripts/store-images-web.py result.txt [...]"""
import json, re, sys, urllib.parse, glob
BAD = ('amazon', 'ebay', 'ubuy', 'etsy', 'pinterest', 'pinimg', 'aliexpress', 'temu', 'mercari', 'poshmark', 'facebook', 'fbcdn', 'instagram', 'reddit', 'redd.it', 'youtube', 'ytimg', 'tiktok', 'toyho.com', 'microcenter.com', 'entertainmentearth.com', 'booksrun.com', 'carousell', 'wallapop', 'vinted')
STOP = set('the of and with a an in for to on by edition series set game games action inch from handmade book controller console'.split())
QUAL = set('review interview report unboxing ms mini case bundle replacement skin sticker stickers parts lot mystery keychain custom manual poster vs versus instruction'.split())
tok = lambda t: [w for w in re.findall(r"[a-z0-9]+", t.lower().replace("é", "e").replace("™", "").replace("®", "")) if w not in STOP]
res = []
for f in sys.argv[1:]:
    try:
        o = json.load(open(f))
        if 'search_id' in o and o.get('results') and 'image_url' in o['results'][0]: res += o['results']
    except Exception: pass
d = json.load(open('data/store.json')); n = 0
for it in d['items']:
    if it.get('img'): continue
    want = set(tok(it['name'])); best = None
    if len(want) < 2: continue
    for x in res:
        u = x.get('image_url') or ''; h = urllib.parse.urlsplit(u).netloc + ' ' + urllib.parse.urlsplit(x.get('source_page_url') or '').netloc
        if not u.startswith('https://') or any(b in h for b in BAD) or (x.get('width') or 999) < 300: continue
        title = x.get('title') or ''; t = set(tok(title + ' ' + h))
        if not want <= t or (QUAL & set(tok(title))) - want: continue
        key = (min(x.get('width') or 0, 1200), -len(t))
        if best is None or key > best[0]: best = (key, u, title, urllib.parse.urlsplit(x.get('source_page_url') or u).netloc)
    if best: it['img'] = best[1]; it['imgSource'] = f"{best[3]}: {best[2][:80]}"; n += 1; print('  ', it['name'][:42], '<=', best[3], '|', best[2][:50])
json.dump(d, open('data/store.json', 'w'), ensure_ascii=False, indent=1)
print('attached', n, '| total with photo:', sum(1 for i in d['items'] if i.get('img')), 'of', len(d['items']))
