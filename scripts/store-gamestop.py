"""Add GameStop collectibles to the store from a parsed listing file (pid -> {url, cat, title, img, price, fr}).
usage: python3 scripts/store-gamestop.py parsed.json   Every item links to its GameStop page and uses GameStop's own product photo."""
import json, re, sys
BRANDS = ['Funko', 'Great Eastern Entertainment', 'Great Eastern', 'PureArts', 'Pure Arts', 'Ubisoft', 'Dark Horse', 'Blizzard', 'Good Smile Company', 'Club Mocchi-Mocchi-', 'Club Mocchi Mocchi', 'Little Buddy', 'San-Ei', 'Sanei', 'TOMY', 'Tomy', 'Weta Workshop', 'First 4 Figures', 'Squishmallows', 'Kidrobot', 'Beast Kingdom', 'Funko Plush:', 'McFarlane Toys', 'Jada Toys', 'Jakks Pacific', 'Tamashii Nations', 'HIYA Toys', 'Hiya Toys', 'Kotobukiya', 'Blokees', 'Spin Master', 'Just Toys', 'Mattel', 'Tubbz', 'CultureFly', 'Banpresto', 'Bandai Hobby', 'Bandai', 'Hasbro', 'Jazwares', 'Youtooz', 'Numskull', 'FiGGYZ', 'Sega', 'Nendoroid', 'Console Heroes']
OWNER = {'Fallout': 'Bethesda', 'The Legend of Zelda': 'Nintendo', 'Final Fantasy': 'Square Enix', 'Metal Gear': 'Konami', 'Resident Evil': 'Capcom', 'Silent Hill': 'Konami', 'Sonic the Hedgehog': 'Sega', 'Metroid': 'Nintendo', "Assassin's Creed": 'Ubisoft', 'Diablo': 'Blizzard', 'Warcraft': 'Blizzard', 'Borderlands': 'Gearbox', 'The Witcher': 'CD Projekt Red', 'Cyberpunk 2077': 'CD Projekt Red', 'Elden Ring': 'Bandai Namco', 'Call of Duty': 'Activision', 'Super Mario': 'Nintendo', 'Donkey Kong': 'Nintendo', 'Kirby': 'Nintendo', 'Pokemon': 'Pokémon', 'Animal Crossing': 'Nintendo'}
FR = {'The Legend of Zelda': 'Zelda', 'Sonic the Hedgehog': 'Sonic', 'Pokemon': 'Pokémon', "Five Nights At Freddy's": "Five Nights at Freddy's"}
FAN = {'Super Mario': 'nintendo', 'The Legend of Zelda': 'nintendo', 'Kirby': 'nintendo', 'Metroid': 'nintendo', 'Sonic the Hedgehog': 'sega', 'God of War': 'playstation', 'The Last of Us': 'playstation', 'Final Fantasy': 'playstation', 'Street Fighter': 'arcade', 'Mortal Kombat': 'arcade', 'Fallout': 'pc', 'Minecraft': 'pc', 'Doom': 'pc', 'BioShock': 'pc', "Baldur's Gate": 'pc', 'Astro Bot': 'playstation', 'Pokemon': 'nintendo', 'Donkey Kong': 'nintendo', 'Animal Crossing': 'nintendo', 'Diablo': 'pc', 'Warcraft': 'pc', 'The Witcher': 'pc', 'Cyberpunk 2077': 'pc', "Five Nights At Freddy's": 'pc'}
KIND = {'funko': ('Statues and figures', 'figs', 'statue', 'Funko figure'), 'figures': ('Statues and figures', 'figs', 'statue', 'figure'), 'statues': ('Statues and figures', 'figs', 'statue', 'statue'), 'replicas': ('Replicas', 'collect', 'shield', 'replica'), 'stuffed-animals-plush': ('Plush', 'play', 'pet', 'plush'), 'playsets': ('Toys and games', 'play', 'brick', 'figure set'), 'blind-bags': ('Toys and games', 'small', 'brick', 'blind bag'), 'model-kits': ('Toys and games', 'play', 'brick', 'model kit'), 'collectors-boxes': ('Toys and games', 'fans', 'brick', "collector's box"), 'fidget-toys': ('Toys and games', 'small', 'brick', 'squishy toy')}
tok = lambda t: set(re.findall(r'[a-z0-9]+', t.lower())) - set('the of and with a in for action figure scale series edition'.split())
src = json.load(open(sys.argv[1])); st = json.load(open('data/store.json')); items = st['items']
ids = {i['id'] for i in items}; have = [tok(i['name'] + ' ' + i['maker']) for i in items]; urls = {i.get('url') for i in items}; imgs = {(i.get('img') or '').split('?')[0] for i in items}
added = 0
for pid, p in src.items():
    kind = KIND.get(p['cat'].split('/')[1])
    if not kind or p['price'] is None: continue
    title = p['title']; excl = 'GameStop Excl' in title
    img = 'https://media.gamestop.com/i/gamestop/' + p['img']
    if p['url'] in urls or img in imgs: continue
    maker = next((b for b in BRANDS if title.lower().startswith(b.lower())), None)
    name = title[len(maker):].strip() if maker else title
    name = re.sub(r'\s*GameStop Exclus\w*', '', name); name = re.sub(r'\s*\(Styles May Vary\)?', '', name).strip(' -')
    if maker in ('HIYA Toys',): maker = 'Hiya Toys'
    if maker == 'Nendoroid': maker = 'Good Smile Company'; name = 'Nendoroid ' + name
    if maker == 'Tubbz': maker = 'Numskull'; name = 'Tubbz ' + name
    if not maker: maker = 'Officially licensed ' + OWNER.get(p['fr'], p['fr'])
    t = tok(name + ' ' + maker)
    if any(len(t ^ h) <= 1 for h in have): continue  # same product already listed
    price = p['price']; band = 'a' if price < 25 else 'b' if price < 60 else 'c' if price < 150 else 'd'
    fr = FR.get(p['fr'], p['fr'])
    why = f"A {fr} {kind[3]} sold at GameStop" + (', and only there: it is a GameStop exclusive.' if excl else '.')
    if 'Styles May Vary' in title: why += ' Which one you get is a surprise.'
    id_ = 'gs-' + re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')[:56]
    if id_ in ids: continue
    it = {'id': id_, 'name': name, 'maker': maker, 'why': why, 'band': band, 'section': kind[1], 'fan': FAN.get(p['fr'], 'any'), 'glyph': kind[2], 'search': title, 'url': p['url'], 'type': kind[0], 'franchise': fr, 'console': None, 'shop': 'amazon', 'source': 'https://www.gamestop.com', 'img': img + '?w=600', 'imgSource': 'GameStop product page'}
    items.append(it); ids.add(id_); have.append(t); added += 1
json.dump(st, open('data/store.json', 'w'), ensure_ascii=False, indent=1)
print('added', added, '| store now', len(items))
