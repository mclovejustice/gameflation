#!/usr/bin/env python3
"""Add every released amiibo figure to the store from the open AmiiboAPI database (MIT), with its official product render.
Usage: python3 scripts/store-amiibo.py <path to a clone of github.com/N3evin/AmiiboAPI>
Nothing is invented: names, lines and release dates come from the database. No price is recorded, only the budget band used for amiibo already in the store."""
import json, os, re, sys, datetime, unicodedata
from PIL import Image
SRC = sys.argv[1]; ROOT = os.path.join(os.path.dirname(__file__), '..')
d = json.load(open(os.path.join(SRC, 'database/amiibo.json')))
T, G, S = d['types'], d['game_series'], d['amiibo_series']
FR = {'Super Mario': 'Super Mario', "Yoshi's Woolly World": 'Super Mario', 'The Legend of Zelda': 'Zelda', 'Pokemon': 'Pokémon', 'Metroid': 'Metroid', 'Kirby': 'Kirby', 'Street Fighter': 'Street Fighter',
      'Final Fantasy': 'Final Fantasy', 'Megaman': 'Mega Man', 'Castlevania': 'Castlevania', 'Sonic': 'Sonic', 'Donkey Kong': 'Donkey Kong', 'Metal Gear Solid': 'Metal Gear', 'Pac-man': 'Pac-Man'}
GAME = {'Megaman': 'Mega Man', 'Pac-man': 'Pac-Man', 'Pokemon': 'Pokémon', 'Punch Out': 'Punch-Out!!', 'Banjo Kazooie': 'Banjo-Kazooie', 'Earthbound': 'EarthBound', 'Chibi Robo': 'Chibi-Robo!'}
LINE = {'Legend Of Zelda': 'The Legend of Zelda', 'Pokemon': 'Pokémon', 'Others': ''}
# Already in the store by hand: database key -> existing gift id (the existing entry keeps its text and gains the render if it has no photo).
HAVE = {'0x0100000004180902': 'amiibo-link-totk', '0x01000000034b0902': 'amiibo-link-oot', '0x01030000024f0902': 'amiibo-wolf-link', '0x0100010003500902': 'amiibo-toon-link',
        '0x0100000003990902': 'amiibo-links-awakening', '0x01000000034f0902': 'amiibo-8-bit-link', '0x05c00000043b1302': 'amiibo-samus-prime4'}
def slug(t): return re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', t).encode('ascii', 'ignore').decode().lower()).strip('-')
store = json.load(open(os.path.join(ROOT, 'data/store.json'))); items = store['items']; ids = {i['id'] for i in items}
today = datetime.date.today().isoformat(); out = os.path.join(ROOT, 'art/store/amiibo'); os.makedirs(out, exist_ok=True)
old = {i['name'].lower(): i for i in items if 'amiibo' in i['name'].lower()}
added = 0
for k, v in sorted(d['amiibos'].items(), key=lambda kv: (min([x for x in kv[1]['release'].values() if x] or ['9']), kv[1]['name'])):
    h, t = k[2:10], k[10:18]; typ = T.get('0x' + h[6:8])
    if typ not in ('Figure', 'Yarn'): continue
    rel = [x for x in v['release'].values() if x]
    if not rel or min(rel) > today: continue
    game = G.get('0x' + h[0:3], ''); line = S.get('0x' + t[4:6], ''); line = LINE.get(line, line); game = GAME.get(game, game)
    name = v['name'].strip(); png = os.path.join(SRC, 'images', 'icon_%s-%s.png' % (h, t))
    if not os.path.exists(png): continue
    if k in HAVE:
        e = next(i for i in items if i['id'] == HAVE[k])
        if not e.get('img'):
            im = Image.open(png).convert('RGBA'); bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg.convert('RGB'); im.thumbnail((360, 360))
            sq = Image.new('RGB', (360, 360), (255, 255, 255)); sq.paste(im, ((360 - im.width) // 2, (360 - im.height) // 2)); sq.save(os.path.join(out, e['id'] + '.webp'), 'WEBP', quality=80)
            e['img'] = '/art/store/amiibo/%s.webp' % e['id']; e['imgSource'] = 'AmiiboAPI (official product render)'
        continue
    gid = 'amiibo-' + slug(name + ' ' + line) + ('-yarn' if typ == 'Yarn' else '')
    n = 2
    base = gid
    while gid in ids: gid = '%s-%d' % (base, n); n += 1
    label = '%s amiibo%s' % (name, ' (%s)' % line if line and slug(line) not in slug(name) else '')
    if typ == 'Yarn': label = '%s yarn amiibo' % name
    if label.lower() in old or any(i['name'].lower() == label.lower() for i in items): continue
    im = Image.open(png).convert('RGBA'); bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg.convert('RGB'); im.thumbnail((360, 360))
    sq = Image.new('RGB', (360, 360), (255, 255, 255)); sq.paste(im, ((360 - im.width) // 2, (360 - im.height) // 2)); sq.save(os.path.join(out, gid + '.webp'), 'WEBP', quality=80)
    if typ == 'Yarn': why = "%s, knitted from yarn for the Yoshi's Woolly World line." % name
    elif line == 'Super Smash Bros.' and game: why = '%s from the Super Smash Bros. amiibo line, representing %s.' % (name, game)
    else: why = '%s from the %s amiibo line.' % (name, line or game)
    if typ != 'Yarn': why += ' A small painted figure that also unlocks extras in supported Nintendo games.'
    fr = FR.get(game)
    items.append({'id': gid, 'name': label, 'maker': 'Nintendo', 'why': why, 'band': 'b', 'section': 'figs', 'fan': 'nintendo', 'glyph': 'statue',
                  'search': ' '.join(x for x in [name, line if line != 'Super Smash Bros.' else 'Super Smash Bros', 'amiibo'] if x), 'url': None, 'type': 'Statues and figures', 'franchise': fr, 'console': None, 'shop': 'amazon',
                  'source': 'https://github.com/N3evin/AmiiboAPI', 'img': '/art/store/amiibo/%s.webp' % gid, 'imgSource': 'AmiiboAPI (official product render)', 'released': min(rel)})
    ids.add(gid); added += 1
json.dump(store, open(os.path.join(ROOT, 'data/store.json'), 'w'), ensure_ascii=False, indent=1)
print('added', added, 'total', len(items))
