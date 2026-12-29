"""Attach product photos from makers' own Shopify catalogues (products.json fetched through a connector and saved to file).
usage: python3 scripts/store-images-shops.py result.txt [...]   Strict: every distinctive word of the gift's name must be in the product title."""
import json, re, sys, urllib.parse
STOP = set('statue first 4 figures the of and with a an in for to on by edition series set game games action inch from'.split())
QUAL = set('wired protector controller cable adapter grip shell ms mini case bundle replacement skin sticker stickers parts lot mystery bitty keychain custom empty box only manual poster exclusive collectors definitive'.split())
tok = lambda t: [w for w in re.findall(r"[a-z0-9]+", t.lower().replace("é", "e").replace("™", "").replace("®", "")) if w not in STOP]
cat = []
for f in sys.argv[1:]:
    d = json.load(open(f))
    for r in d.get('results', []):
        raw = r['raw_content'].replace('\\\\[', '[').replace('\\\\"', '\\"'); host = urllib.parse.urlsplit(r['url']).netloc
        for cand in (raw, raw.replace('\\_', '_')):
            try: prods = json.loads(cand)['products']; break
            except Exception: prods = None
        if prods is None:
            prods = []
            for m in re.finditer(r'"title":"((?:[^"\\]|\\.)*)","handle"(.*?)(?="title":"(?:[^"\\]|\\.)*","handle"|$)', raw, re.S):
                im = re.search(r'"images":\[\{.*?"src":"([^"]+)"', m.group(2), re.S)
                if im: prods.append({'title': re.sub(r'\\(.)', r'\1', m.group(1)).replace('u2122', '').replace('u00ae', ''), 'images': [{'src': im.group(1).replace('\\', '')}]})
        for p in prods:
            im = (p.get('images') or [{}])[0].get('src')
            if im: cat.append((p['title'], im.split('?')[0].replace('/_', '_'), host))  # the connector escapes underscores
        print(host, len(prods), file=sys.stderr)
d = json.load(open('data/store.json')); n = 0
for it in d['items']:
    if it['shop'] != 'amazon': continue
    if it.get('img') and not any(b in it['img'] for b in ('toyho.com', 'microcenter.com', 'entertainmentearth.com', 'booksrun.com')): continue
    want = set(tok(it['name'])); best = None
    if len(want) < 2: continue
    for title, im, host in cat:
        t = set(tok(title + ' ' + host.split('.')[-2]))
        if not want <= t or (QUAL & set(tok(title))) - want: continue
        if best is None or len(t) < best[0]: best = (len(t), im, title, host)
    if best: it['img'] = best[1]; it['imgSource'] = f"{best[3]}: {best[2][:80]}"; n += 1; print('  ', it['name'][:44], '<=', best[2][:60])
json.dump(d, open('data/store.json', 'w'), ensure_ascii=False, indent=1)
print('attached', n, '| total with photo:', sum(1 for i in d['items'] if i.get('img')), 'of', len(d['items']))
