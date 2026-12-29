#!/usr/bin/env python3
"""Add the Sega Shop's in-stock range to the store from its public catalogue feed (shop.sega.com/products.json, saved as JSON).
Usage: python3 scripts/store-sega.py <products.json>
Names, photos and links are the shop's own. The budget band comes from the shop's listed price; no price figure is stored."""
import json, os, re, sys
ROOT = os.path.join(os.path.dirname(__file__), '..')
P = json.load(open(sys.argv[1])); store = json.load(open(os.path.join(ROOT, 'data/store.json'))); items = store['items']
have = {(i.get('url') or '').rstrip('/') for i in items}; ids = {i['id'] for i in items}
GAME = {'sonic': ('Sonic', 'Sonic the Hedgehog'), 'crossworlds': ('Sonic', 'Sonic Racing: CrossWorlds'), 'shinobi': ('Shinobi', 'Shinobi'), 'shinobi x dirty magic': ('Shinobi', 'Shinobi'), 'jetsetradio': ('Jet Set Radio', 'Jet Set Radio'),
        'crazytaxi': ('Crazy Taxi', 'Crazy Taxi'), 'likeadragon': ('Yakuza', 'Like a Dragon'), 'angrybirds': ('Angry Birds', 'Angry Birds'), 'sega': (None, 'Sega')}
KIND = [(r'mug|tumbler|glass\b|bottle|cup\b|stein', 'Drinkware', 'mug', 'drinkware'), (r'plush', 'Plush', 'pet', 'plush'), (r'keychain|key chain|\bpin\b|pins\b|charm|lanyard|patch|sticker', 'Keychains and pins', 'keys', 'pin or keychain'),
        (r'necklace|pendant|\bring$|bracelet|chain\b|earring|watch', 'Jewellery', 'watch', 'jewellery'), (r'backpack|bag\b|tote|wallet|hat\b|cap\b|beanie|sock|sneaker|shoe|slipper|slide|scarf|glove|tee\b|t-shirt|shirt|hoodie|sweatshirt|sweater|jacket|jersey|shorts|pants|jogger|pajama|pyjama|robe|crewneck|crew\b|varsity|tank|dress|legging|cardigan|pullover|bomber|windbreaker|onesie|swim', 'Clothing and bags', 'hand', 'clothing'), (r'poster|print\b|art\b|canvas|lithograph', 'Wall art', 'frame', 'art print'), (r'vinyl (?!figure)|soundtrack|\blp\b', 'Music', 'frame', 'record'),
        (r'book|journal|notebook|manga|comic', 'Books', 'book', 'book'), (r'desk ?mat|desk ?pad|mouse ?pad|mousepad|playmat', 'Desk and storage', 'keys', 'desk mat'),
        (r'lunch|blanket|throw|pillow|rug|towel|ornament|candle|doormat', 'Homeware', 'lamp', 'homeware'), (r'lamp|light\b|neon', 'Lights', 'lamp', 'light'), (r'figure|statue|tiki|funko|pop!|ingot|coin|replica|medallion|diorama|model', 'Statues and figures', 'statue', 'collectable'),
        (r'game\b|puzzle|cards?\b|dice|chess|monopoly', 'Toys and games', 'cards', 'game')]
BY = {x[1]: x for x in KIND}
BYTYPE = {'Clothing': BY['Clothing and bags'], 'Apparel': BY['Clothing and bags'], 'Drinkware': BY['Drinkware'], 'Plush': BY['Plush'], 'Collectibles': BY['Statues and figures'], 'Home & Office': BY['Homeware'], 'Art & Media': BY['Wall art'], 'Games': BY['Toys and games'], 'Accessories': BY['Clothing and bags']}
NOUN = {'tee': 'T-shirt', 'crew': 'sweatshirt', 'crewneck': 'sweatshirt', 'varsity': 'varsity jacket', 'bag': 'bag', 'print': 'art print', 'art': 'art print', 'pop!': 'Funko Pop', 'funko': 'Funko Pop', 'throw': 'throw blanket', 'glass': 'glass', 'cap': 'cap', 'hat': 'hat', 'pin': 'pin', 'pins': 'pin set', 'chain': 'chain', 'ring': 'ring', 'game': 'game', 'card': 'card set', 'cards': 'card set', 'lp': 'vinyl record', 'vinyl': 'vinyl record', 'slide': 'slides', 'sock': 'socks', 'sneaker': 'sneakers', 'shoe': 'shoes', 'light': 'light'}
added = 0
name_of = lambda t: re.sub(r'^Sonic the Hedgehog: ', 'Sonic: ', t).lower()
names = {i['name'].lower() for i in items}
for p in P:
    if not p.get('images') or not any(v.get('available') for v in p['variants']): continue
    url = 'https://shop.sega.com/products/' + p['handle']
    if url in have: continue
    title = re.sub(r'\s+', ' ', p['title']).strip(); low = title.lower()
    if 'gift card' in low: continue
    k = next((x for x in KIND if re.search(x[0], low)), None); mm = re.search(k[0], low) if k else None
    k = k or BYTYPE.get(p['product_type'])
    if not k: continue
    noun = NOUN.get(mm.group(0).strip(), mm.group(0).strip()) if mm else k[3]
    games = [t.split(':', 1)[1].strip() for t in p['tags'] if t.startswith('game :')]
    g = next((GAME[x] for x in games if x in GAME and x != 'sega'), GAME['sega'] if 'sega' in games or not games else None)
    if not g: g = (None, 'Sega')
    price = min(float(v['price']) for v in p['variants'] if v.get('available'))
    band = 'a' if price < 25 else 'b' if price <= 60 else 'c' if price <= 150 else 'd'
    typ = k[1]; section = 'figs' if typ == 'Statues and figures' else 'books' if typ == 'Books' else 'desk' if typ in ('Homeware', 'Wall art', 'Lights', 'Desk and storage', 'Music') else 'small' if band == 'a' and typ in ('Drinkware', 'Plush', 'Keychains and pins', 'Toys and games') else 'fans'
    gid = 'sega-' + re.sub(r'[^a-z0-9]+', '-', p['handle'].lower()).strip('-')[:70]
    if gid in ids or name_of(title) in names: continue
    made = ' Printed to order.' if p['vendor'] == 'Printful' else ''
    pre = ' Listed as a pre-order.' if any(t.strip() == 'status : pre-order' for t in p['tags']) else ''
    name = re.sub(r'^Sonic the Hedgehog: ', 'Sonic: ', title)
    src = p['images'][0]['src']; m = re.search(r'/files/([^/?]+)(\?v=\d+)?$', src)
    img = 'https://shop.sega.com/cdn/shop/files/%s%s&width=600' % (m.group(1), m.group(2) or '?v=1') if m else src
    maker = p['vendor'] if p['vendor'] not in ('Printful', 'SEGA', 'SEGA Shop', 'Best Link', 'King Graphics', 'Salesone') else 'Sega Shop'
    items.append({'id': gid, 'name': name, 'maker': maker, 'why': 'Official %s %s, sold by the Sega Shop itself.%s%s' % (g[1], noun, made, pre), 'band': band, 'section': section, 'fan': 'sega', 'glyph': k[2],
                  'search': title, 'url': url, 'type': typ, 'franchise': g[0], 'console': None, 'shop': 'amazon', 'source': 'https://shop.sega.com/products.json', 'img': img, 'imgSource': 'Sega Shop'})
    ids.add(gid); have.add(url); names.add(name.lower()); added += 1
json.dump(store, open(os.path.join(ROOT, 'data/store.json'), 'w'), ensure_ascii=False, indent=1)
print('added', added, 'total', len(items))
