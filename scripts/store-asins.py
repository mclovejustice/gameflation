"""Find verified Amazon product IDs for store gifts from saved product-search results (connector output).
Strict: the Amazon listing title must contain every distinctive word of the gift's name plus its maker.
usage: python3 scripts/store-asins.py result1.txt [...]"""
import json, re, sys
STOP = set('the of and with a an in for to on by edition series set game games action inch from'.split())
QUAL = set('ms mini case bundle replacement skin sticker stickers parts lot mystery bitty keychain custom empty box only manual poster compatible fits protector cover sleeve wired renewed refurbished used'.split())
GEN = {'Nintendo licence', 'Nintendo', 'Pokémon', 'Sega', 'Zelda replica', 'Various', 'Official licence'}
tok = lambda t: [w for w in re.findall(r"[a-z0-9]+", t.lower().replace("é", "e").replace("™", "").replace("®", "")) if w not in STOP]
res = []
for f in sys.argv[1:]:
    try:
        o = json.load(open(f))
        if o.get('id') == 'products.search': res += [x for x in json.loads(o['content'])['results'] if 'amazon' in (x.get('merchant') or '').lower()]
    except Exception: pass
d = json.load(open('data/store.json')); n = 0
for it in d['items']:
    if it['shop'] != 'amazon' or it.get('asin'): continue
    want = set(tok(it['name'])) | (set() if it['maker'] in GEN else set(tok(it['maker'].split()[0])))
    if len(want) < 3: continue
    best = None
    for x in res:
        m = re.search(r'/dp/([A-Z0-9]{10})', x.get('url') or '')
        if not m: continue
        t = set(tok(x.get('title') or ''))
        if not want <= t or (QUAL & t) - want: continue
        key = (x.get('review_count') or 0, -len(t))
        if best is None or key > best[0]: best = (key, m.group(1), x['title'])
    if best: it['asin'] = best[1]; it['asinTitle'] = best[2][:120]; n += 1; print('  ', it['name'][:40], '<=', best[1], best[2][:60])
json.dump(d, open('data/store.json', 'w'), ensure_ascii=False, indent=1)
print('matched', n, '| gifts with a product ID:', sum(1 for i in d['items'] if i.get('asin')), 'of', sum(1 for i in d['items'] if i['shop'] == 'amazon'))
