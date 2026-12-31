#!/usr/bin/env python3
"""One dictionary of names and product codes for every catalogue game, used by all the finder scripts.

Usage: python3 scripts/research/dictionary.py          rebuild research/dictionary.json
       python3 scripts/research/dictionary.py <name or product code>

Built from the catalogue (titles, aliases), research/title-aliases.json (UK, US and scan spellings: edit that one),
research/japan-names.txt and research/evidence/japan.jsonl (Japanese titles as printed, product codes).
A name match only ever makes a candidate. Sequels, platforms and editions must be confirmed by reading.
"""
import collections, json, os, re, sys, unicodedata
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); P = lambda p: os.path.join(ROOT, p)
CODE = re.compile(r'\b(?:S[CLI][PE][SMH]|SLUS|SLES|SHVC|SNS|DMG|CGB|AGB|NUS|DOL|HVC|HFC|NES|T-\d{5}|G-\d{4})[-–]?[A-Z0-9]{0,5}[-–]?\d{0,6}', re.I)
def build():
    D = {}; J = lambda p: json.load(open(P(p), encoding='utf-8')); ex = J('research/title-aliases.json'); G = J('data/catalogue.json')['games']; ids = {(g['platform'], g['title']): g['id'] for g in G}
    for g in G: D[g['id']] = {'platform': g['platform'], 'names': list(dict.fromkeys([g['title'], *g.get('aliases', []), *ex.get(g['id'], [])])), 'japanese': [], 'codes': []}
    for l in open(P('research/japan-names.txt'), encoding='utf-8'):
        if l.strip() and l[0] != '#':
            p, t, j = l.rstrip('\n').split('|')
            if (p, t) in ids: D[ids[(p, t)]]['japanese'].append(j)
    for l in open(P('research/evidence/japan.jsonl'), encoding='utf-8'):
        e = json.loads(l); d = D.get(e['match'])
        if d: d['japanese'].append(e['printed']); d['codes'] += [c for c in [unicodedata.normalize('NFKC', e.get('productCode') or '').strip()] if re.search(r'[A-Z]+-', c)]
    for d in D.values(): d['japanese'] = list(dict.fromkeys(d['japanese'])); d['codes'] = list(dict.fromkeys(d['codes']))
    with open(P('research/dictionary.json'), 'w', encoding='utf-8') as f: f.write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps({a: b for a, b in v.items() if b}, ensure_ascii=False)}' for k, v in sorted(D.items())) + '\n}\n')
    return D
def names(game_id):
    """Extra printed names for a game (used by the finders)."""
    global _D
    try: _D
    except NameError: _D = json.load(open(P('research/dictionary.json'), encoding='utf-8')) if os.path.exists(P('research/dictionary.json')) else {}
    return _D.get(game_id, {}).get('names', [])[1:]
if __name__ == '__main__':
    D = build(); q = ' '.join(sys.argv[1:]).lower()
    if q: [print(k, json.dumps(v, ensure_ascii=False)) for k, v in D.items() if any(q in str(x).lower() for x in v['names'] + v['japanese'] + v['codes'])]
    else:
        c = collections.Counter(x for d in D.values() for x in d['codes']); print(len(D), 'games;', sum(bool(d['japanese']) for d in D.values()), 'with Japanese names;', sum(bool(d['codes']) for d in D.values()), 'with product codes; codes shared by two games:', [k for k, v in c.items() if v > 1][:10])
