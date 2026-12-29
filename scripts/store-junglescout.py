#!/usr/bin/env python3
"""Add real Amazon listings from Jungle Scout keyword exports (data/sources/junglescout/*.csv) to the store.
Only official LEGO sets, Funko Pops of video game characters, MEGA and 4D Build Pokémon kits and Hanayama Zelda puzzles are taken.
Stores the product ID and a budget band worked out from the listed price; no price, sales or rating figure is stored."""
import csv, glob, json, os, re
ROOT = os.path.join(os.path.dirname(__file__), '..')
st = json.load(open(os.path.join(ROOT, 'data/store.json'))); items = st['items']
rows = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'data/sources/junglescout/*.csv'))):
    for r in csv.DictReader(open(f, encoding='utf-8-sig', errors='replace')):
        a = (r.get('ASIN') or '').strip()
        if re.fullmatch(r'[A-Z0-9]{10}', a): rows.setdefault(a, r)
num = lambda s: float(re.sub(r'[^0-9.]', '', s or '') or 0)
fix = lambda t: re.sub(r'\s+', ' ', t.replace('Pokmon', 'Pokémon').replace('Pokemon', 'Pokémon').replace('Pok Ball', 'Poké Ball').replace('Poke Ball', 'Poké Ball').replace('Sonics ', 'Sonic\u2019s ').replace('Silvers ', 'Silver\u2019s ').replace('Bowsers ', 'Bowser\u2019s ').replace('Amys ', 'Amy\u2019s ').replace('Eggmans ', 'Eggman\u2019s ').replace('Toads ', 'Toad\u2019s ').replace('Whomps ', 'Whomp\u2019s ').replace("'", '\u2019')).strip()
band = lambda p: 'a' if p < 25 else 'b' if p <= 60 else 'c' if p <= 150 else 'd'
by_asin = {i['asin']: i for i in items if i.get('asin')}; ids = {i['id'] for i in items}
def setnum(i): 
    m = re.search(r'\b(\d{5})\b', ' '.join([i['id'], i.get('search') or '', i.get('asinTitle') or '']))
    return m.group(1) if m else None
by_set = {setnum(i): i for i in items if i['type'] == 'LEGO' and setnum(i)}
FR = [('Pokémon', 'Pokémon', 'Game Boy'), ('Sonic', 'Sonic', None), ('Zelda', 'Zelda', None), ('Mario', 'Super Mario', None), ('Donkey Kong', 'Donkey Kong', None)]
added = linked = 0
# ---- LEGO
lego = {}
for a, r in rows.items():
    t = fix(r['Product Name'])
    if r['Brand'].strip().upper() != 'LEGO' or not re.search(r'Pokémon|Sonic|Zelda|Mario|Deku Tree|Retro Gaming', t): continue
    if re.search(r'Dimensions|BrickHeadz|Brickheadz', t) and False: continue
    m = re.search(r'\b(\d{5})\b', t)
    if not m: continue
    n = m.group(1); p = num(r['Price'])
    if not p: continue
    key = (r['Fulfillment'] == 'AMZ', num(r['Monthly Units Sold']), num(r['Reviews']))
    if n not in lego or key > lego[n][0]: lego[n] = (key, a, t, p)
for n, (_, a, t, p) in sorted(lego.items()):
    name = re.sub(r'^\(?LEGO\)?\s*|^Lego\s*', '', t); name = re.sub(r'\b%s\b' % n, '', name)
    name = re.split(r' - | \u2013 |, | Building (Toy|Set|Kit)| Expansion Set| Toy | Collectible| Interactive Toy|\(| \| |; ', name)[0]; name = re.sub(r'\s+', ' ', name).strip(' :-')
    name = re.sub(r'^(Super Mario) \1', r'\1', name)
    if a in by_asin: continue
    if n in by_set:
        e = by_set[n]
        if not e.get('asin'): e['asin'] = a; e['asinTitle'] = t[:120]; linked += 1
        continue
    fr = next((f for k, f, c in FR if k in t), None); gid = 'lego-' + n
    if gid in ids or len(name) < 4: continue
    b = band(p)
    items.append({'id': gid, 'name': 'LEGO ' + name, 'maker': 'LEGO', 'why': 'Official LEGO set %s%s.' % (n, ', from the %s range' % fr if fr else ''), 'band': b, 'section': 'small' if b == 'a' else 'fans', 'fan': 'sega' if fr == 'Sonic' else 'nintendo' if fr else 'any', 'glyph': 'brick',
                  'search': 'LEGO %s %s' % (name, n), 'url': None, 'type': 'LEGO', 'franchise': fr, 'console': None, 'shop': 'amazon', 'source': 'Jungle Scout export, 29 Dec 2026', 'asin': a, 'asinTitle': t[:120],
                  'img': 'https://images.brickset.com/sets/images/%s-1.jpg' % n, 'imgSource': 'LEGO product image via Brickset'})
    ids.add(gid); by_set[n] = items[-1]; added += 1
# ---- Funko Pops of game characters
GAMES = [('Pokémon', 'Pokémon'), ('Halo', 'Halo'), ('Tomb Raider', 'Tomb Raider'), ('Pac-Man', 'Pac-Man'), ('Bioshock', 'BioShock'), ('Silent Hill', 'Silent Hill'), ('Resident Evil', 'Resident Evil'), ('Elden Ring', 'Elden Ring'), ('Metal Gear', 'Metal Gear'),
         ('Megaman', 'Mega Man'), ('God of War', 'God of War'), ('Street Fighter', 'Street Fighter'), ('Mortal Kombat', 'Mortal Kombat'), ('Sonic the Hedgehog', 'Sonic'), ('Doom', 'Doom'), ('Astro Bot', 'Astro Bot'), ('Borderlands', 'Borderlands'), ('World of Warcraft', 'World of Warcraft'), ('Baldur\u2019s Gate', 'Baldur\u2019s Gate')]
funko_old = [i for i in items if 'funko' in (i['name'] + i['maker']).lower()]
seen = set()
for a, r in sorted(rows.items(), key=lambda kv: -num(kv[1]['Monthly Units Sold'])):
    t = fix(r['Product Name'])
    if r['Brand'].strip() not in ('Funko', 'POP') or not re.search(r'Funko', t) or re.search(r'Bundled|Bundle|Protector|Signed|Countdown|Exclusive 8', t): continue
    g = next(((k, f) for k, f in GAMES if k.lower() in t.lower()), None)
    if not g or re.search(r'POP Funko (TV|Television|Movies|Plus|Star Wars|Pets)', t) and 'Street Fighter' not in t: continue
    p = num(r['Price'])
    if not p or a in by_asin: continue
    char = re.split(r' - ', t, 1)[1] if ' - ' in t else t
    char = re.split(r' - Collect| - Vinyl| Vinyl Figure| - 1 in 6| - Amazon|, | Action Figure| Pop Games', char)[0].strip(' -')
    char = re.sub(r'^Pokémon - ', '', char)
    kind = 'Bitty Pop' if 'Bitty' in t else 'Funko Pop!'
    if 'Moments' in t: continue
    key = (g[1], char.lower())
    if key in seen or len(char) < 3 or len(char) > 60: continue
    seen.add(key)
    old = next((i for i in funko_old if not i.get('asin') and g[1] in ([i['franchise']] if isinstance(i['franchise'], str) else i['franchise'] or []) and re.sub(r'[^a-z]', '', char.lower()) in re.sub(r'[^a-z]', '', i['name'].lower())), None)
    if old: old['asin'] = a; old['asinTitle'] = t[:120]; linked += 1; continue
    if any(re.sub(r'[^a-z]', '', char.lower()) in re.sub(r'[^a-z]', '', i['name'].lower()) and g[1] in str(i['franchise']) for i in funko_old): continue
    gid = 'funko-' + re.sub(r'[^a-z0-9]+', '-', (g[1] + ' ' + char).lower().replace('é', 'e')).strip('-')[:60]
    if gid in ids: continue
    b = band(p); name = ('Funko Bitty Pop! ' if kind == 'Bitty Pop' else 'Funko Pop! ') + char + ('' if g[1] == 'Pokémon' or g[0].lower() in char.lower() else ' (%s)' % g[0])
    items.append({'id': gid, 'name': name, 'maker': 'Funko', 'why': '%s from %s as a %s.' % (char, g[0], 'set of tiny Bitty Pop figures' if kind == 'Bitty Pop' else 'Funko Pop vinyl figure'), 'band': b, 'section': 'figs', 'fan': 'nintendo' if g[1] == 'Pokémon' else 'sega' if g[1] == 'Sonic' else 'any', 'glyph': 'statue',
                  'search': 'Funko Pop %s %s' % (g[0], char), 'url': None, 'type': 'Statues and figures', 'franchise': g[1] if g[1] in ('Pokémon', 'Halo', 'Tomb Raider', 'Pac-Man', 'Resident Evil', 'Metal Gear', 'Mega Man', 'Street Fighter', 'Mortal Kombat', 'Sonic', 'Doom') else None, 'console': 'Game Boy' if g[1] == 'Pokémon' else None,
                  'shop': 'amazon', 'source': 'Jungle Scout export, 29 Dec 2026', 'asin': a, 'asinTitle': t[:120]})
    ids.add(gid); funko_old.append(items[-1]); added += 1
# ---- product IDs for gifts already in the store
for gid, a in [('huzzle-hylian-shield', 'B0H1F7KG1N'), ('huzzle-hyrule-crest', 'B0CMFGJS1N'), ('huzzle-triforce', 'B0CMFTW23K'), ('huzzle-master-sword', 'B0CMFFTTN7'), ('zelda-hyrule-jigsaw', 'B094YTCDFK')]:
    e = next((i for i in items if i['id'] == gid), None)
    if e and not e.get('asin') and a in rows: e['asin'] = a; e['asinTitle'] = fix(rows[a]['Product Name'])[:120]; linked += 1
json.dump(st, open(os.path.join(ROOT, 'data/store.json'), 'w'), ensure_ascii=False, indent=1)
print('added', added, 'linked', linked, 'total', len(items), '| exact Amazon pages:', sum(1 for i in items if i.get('asin')), '| no photo:', sum(1 for i in items if not i.get('img')))
