#!/usr/bin/env python3
"""Says which job this run does. Usage: role.py [hour 0-23, Sofia time] [--status]

The timetable is fixed, except that three of the six magazine slots turn into source hunting when the
magazines dry up (Dan asked for this on 31 December 2026).

HUNT ON:  the last 30 magazine issues read gave fewer than 15 prices (under one price per two issues).
HUNT OFF: the magazines are back above that, or a source run in the last 3 days gave 10 or more prices.
          In the second case the three slots finish that new source first.
"""
import datetime, json, os, sys
from zoneinfo import ZoneInfo
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
WINDOW, NEED, GOOD_SOURCE, DAYS = 30, 15, 10, 3
FIXED = {4: 'SECOND LOOK', 8: 'FAMOUS GAMES', 10: 'SOURCES US', 14: 'VERIFY', 16: 'SOURCES UK', 22: 'EXPERIMENT'}
SWING = {2: 'SOURCES US', 12: 'SOURCES UK', 20: 'SOURCES US'}   # magazine slots that switch
num = lambda r: float(r.get('accepted') or 0) if str(r.get('accepted') or 0).replace('.', '', 1).isdigit() else 0.0

def state(rows, now):
    """-> (mode, magazine issues counted, prices from them, name of a good new source or None)"""
    mags = [r for r in rows if 'layout' in str(r.get('method', '')) and r.get('role') not in ('sources', 'experiment')][-WINDOW:]
    got = sum(map(num, mags))
    since = (now - datetime.timedelta(days=DAYS)).strftime('%Y-%m-%dT%H:%MZ')
    found = {}
    for r in rows:
        if r.get('role') == 'sources' and r['when'] >= since: found[r['publication']] = found.get(r['publication'], 0) + num(r)
    good = max((k for k in found if found[k] >= GOOD_SOURCE), key=found.get, default=None)
    if len(mags) < WINDOW or got >= NEED: return 'normal', len(mags), got, None
    return ('found' if good else 'hunt'), len(mags), got, good

def role(hour, mode, good=None):
    h = hour // 2 * 2
    if h in FIXED: return FIXED[h]
    if h in SWING and mode == 'hunt': return SWING[h] + ' (extra hunt: the magazines have dried up)'
    if h in SWING and mode == 'found': return f'SOURCES, finish the new source "{good}" first, then EXTRACT'
    return 'EXTRACT'

if __name__ == '__main__':
    now = datetime.datetime.now(datetime.timezone.utc)
    rows = [json.loads(l) for l in open(os.path.join(ROOT, 'research/runs.jsonl'), encoding='utf-8') if l.strip()]
    a = [x for x in sys.argv[1:] if x.isdigit()]
    hour = int(a[0]) if a else now.astimezone(ZoneInfo('Europe/Sofia')).hour
    mode, n, got, good = state(rows, now)
    job = role(hour, mode, good)
    import wikipedia
    left = len(wikipedia.todo())
    if left and (job.startswith('EXTRACT') or hour // 2 * 2 in SWING): job = f'WIKIPEDIA PASS and CROSS-CHECK ({left} games left), then EXTRACT'
    print('ROLE:', job)
    print('Every role: check Wikipedia for a price before looking anywhere else (RUNS.md, "Wikipedia first").')
    print(f'Mode {mode}: last {n} magazine issues gave {got:.0f} prices (source hunting starts under {NEED} from {WINDOW}).')
