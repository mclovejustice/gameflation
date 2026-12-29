"""Bring stories written from the transcript library (stories_*.jsonl) into data/history.json.
usage: python3 scripts/import-stories.py stories_all.jsonl"""
import json, sys, html, re
CH = {'kim-justice': 'Kim Justice', 'jeremy-parish': 'Jeremy Parish', 'sega-lord-x': 'Sega Lord X', 'strafefox': 'strafefox', 'did-you-know-gaming': 'DidYouKnowGaming', 'classic-gaming-quarterly': 'Classic Gaming Quarterly', 'my-life-in-gaming': 'My Life in Gaming', 'jenovi': 'Jenovi', 'nostalgia-nerd': 'Nostalgia Nerd', 'pat-the-nes-punk': 'Pat the NES Punk', 'gametrailers-retrospectives': 'GameTrailers', 'ign-retrospectives': 'IGN'}
h = json.load(open('data/history.json')); ids = {g['id'] for g in json.load(open('data/catalogue.json'))['games']}; n = sk = 0
for l in open(sys.argv[1], encoding='utf-8'):
    if not l.strip(): continue
    o = json.loads(l); g = o['game']
    if g not in ids or g in h['games'] and h['games'][g]['source'] != [o['video']]: sk += 1; continue
    text = [re.sub(r'\s+', ' ', t).strip() for t in o['text']]
    if any('—' in t or '$' in t or '£' in t or ' free with ' in t or 'for free' in t for t in text): sk += 1; print('held:', g); continue
    h['sources'][o['video']] = {'title': html.unescape(o['video_title']).strip(), 'channel': CH.get(o['channel'], o['channel'])}
    h['games'][g] = {'source': [o['video']], 'text': text}; n += 1
json.dump(h, open('data/history.json', 'w'), ensure_ascii=False, indent=1)
print('imported', n, 'skipped', sk, '| games with a story:', len(h['games']))
