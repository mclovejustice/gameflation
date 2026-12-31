#!/usr/bin/env python3
"""Numbers for the weekly price research report.

Usage: python3 scripts/research/dashboard.py [--write]
Writes research/weekly/<date>.json (a snapshot, so next week can say what changed) and research/weekly/latest.md.
Everything is counted from the repository. Cost is counted in fetch requests, because AI credits are not visible here.
"""
import collections, datetime, glob, json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); ROOT = os.path.join(HERE, '..', '..')
import issues as I, priority as P
OK = ('verified', 'documented', 'shop-price'); NAMES = {'US': 'United States', 'UK': 'United Kingdom', 'JP': 'Japan'}
def main():
    cat = json.loads(I.R('data/catalogue.json'))['games']; pl = {p['key']: p['name'] for p in json.loads(I.R('data/platforms.json'))}
    reg = collections.defaultdict(lambda: [0, 0]); plat = collections.defaultdict(lambda: [0, 0]); state = {}
    for g in cat:
        for r in g['releases']:
            if r['status'] == 'not-released': continue
            for c in (reg[r['region']], plat[pl.get(g['platform'], g['platform'])]): c[1] += 1; c[0] += r['status'] in OK
            state[f"{g['id']} {r['region']}"] = 'sourced' if r['status'] in OK else r['status']
    s = sum(v[0] for v in reg.values()); t = sum(v[1] for v in reg.values()); today = datetime.date.today().isoformat()
    old = [f for f in sorted(glob.glob(os.path.join(ROOT, 'research/weekly/20*.json'))) if os.path.basename(f)[:10] < today]; prev = json.load(open(old[-1])) if old else None
    since = prev['date'] if prev else None; up = [k for k, v in state.items() if prev and v == 'sourced' and prev['state'].get(k) in ('estimated', 'unknown')]
    runs = [json.loads(l) for l in I.R('research/runs.jsonl').split('\n') if l]; wk = [r for r in runs if not since or r['when'][:10] >= since]
    D = I.load(); Y = I.rates(D); rank = sorted(((a / k, n, a, k) for n, (k, a) in Y.items() if k), reverse=True)
    meth = collections.defaultdict(lambda: [0, 0, 0, 0.0, 0.0])
    for r in runs: m = meth[r.get('method', 'not recorded')]; m[0] += 1; m[1] += r.get('accepted', 0); m[2] += r.get('pages', 0); m[3] += r.get('minutes', 0); m[4] += r.get('requests', 0)
    ck = os.path.join(ROOT, 'research/checks.jsonl'); ck = collections.Counter(json.loads(l)['result'] for l in open(ck, encoding='utf-8')) if os.path.exists(ck) else {}
    top = P.score(); vt = vd = 0; vopen = []
    for _, g, _ in top:
        R = [r for r in g['releases'] if r['status'] != 'not-released']; miss = [r['region'] for r in R if r['status'] not in OK]; vt += len(R); vd += len(R) - len(miss)
        if miss: vopen.append({'game': g['title'], 'platform': pl.get(g['platform'], g['platform']), 'missing': miss})
    kept = sum(1 for f in glob.glob(os.path.join(ROOT, 'research/evidence/*.jsonl')) for _ in open(f, encoding='utf-8'))
    out = {'date': today, 'since': since, 'sourced': s, 'total': t, 'percent': round(s * 100 / t, 1), 'to70': max(0, -(-t * 70 // 100) - s), 'to80': max(0, -(-t * 80 // 100) - s),
           'regions': {NAMES[k]: v for k, v in reg.items()}, 'platforms': dict(sorted(plat.items(), key=lambda x: -(x[1][1] - x[1][0]))),
           'newThisWeek': len(up), 'estimatesReplaced': sum(prev['state'][k] == 'estimated' for k in up) if prev else 0, 'unknownsFilled': sum(prev['state'][k] == 'unknown' for k in up) if prev else 0,
           'evidenceKept': kept, 'best': [{'source': n, 'prices': a, 'issues': k, 'perIssue': round(x, 1)} for x, n, a, k in rank if a][:8], 'worst': [{'source': n, 'prices': a, 'issues': k} for x, n, a, k in reversed(rank) if k >= 2 and x < .3][:8],
           'methods': {k: {'sources': m[0], 'accepted': m[1], 'per100pages': round(m[1] * 100 / m[2], 1) if m[2] else None, 'perHour': round(m[1] * 60 / m[3], 1) if m[3] else None, 'perRequest': round(m[1] / m[4], 2) if m[4] else None} for k, m in meth.items()},
           'week': {'sources': len(wk), 'accepted': sum(r.get('accepted', 0) for r in wk), 'candidates': sum(r.get('candidates', 0) for r in wk), 'minutes': sum(r.get('minutes', 0) for r in wk), 'requests': sum(r.get('requests', 0) for r in wk), 'rejections': dict(collections.Counter(r['reason'] for r in wk if r.get('reason')).most_common(6))},
           'checks': dict(ck),
           'top100': {'sourced': vd, 'total': vt, 'percent': round(vd * 100 / vt), 'complete': 100 - len(vopen), 'open': vopen}, 'queue': dict(collections.Counter(d['status'] for d in D.values()))}
    md = [f"# Price research, {today}", '', f"**{s:,} of {t:,} prices sourced ({out['percent']}%).** {out['to70']} more for 70%, {out['to80']} for 80%.", '', '| Region | Sourced | % |', '| --- | --- | --- |', *[f'| {k} | {a} of {b} | {a * 100 // b}% |' for k, (a, b) in out['regions'].items()], '',
          f"New since {since}: {out['newThisWeek']} ({out['estimatesReplaced']} replaced estimates, {out['unknownsFilled']} filled blanks)." if since else 'First snapshot: changes show from next week.', '',
          f"Top 100 games: {vd} of {vt} prices ({out['top100']['percent']}%), {out['top100']['complete']} games finished. Next: " + '; '.join(f"{x['game']} {x['platform']} ({', '.join(x['missing'])})" for x in vopen[:8]) + '.', '',
          '| Best sources | Prices | Issues |', '| --- | --- | --- |', *[f"| {b['source']} | {b['prices']} | {b['issues']} |" for b in out['best'][:5]], '', 'Poor returns: ' + (', '.join(f"{w['source']} ({w['prices']} from {w['issues']})" for w in out['worst']) or 'none') + '.', '', ('Re-checked prices: ' + ', '.join(f'{v} {k}' for k, v in ck.items()) + '. ' if ck else '') + f"Evidence kept: {kept:,}. Issues waiting: {out['queue'].get('queued', 0):,}."]
    print('\n'.join(md))
    if '--write' in sys.argv:
        os.makedirs(os.path.join(ROOT, 'research/weekly'), exist_ok=True); json.dump({**out, 'state': state}, open(os.path.join(ROOT, f'research/weekly/{today}.json'), 'w'), separators=(',', ':')); open(os.path.join(ROOT, 'research/weekly/latest.md'), 'w').write('\n'.join(md) + '\n')
if __name__ == '__main__': main()
