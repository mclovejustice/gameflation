#!/usr/bin/env python3
"""Read title/price pairs from a page picture with a reusable layout template (Tesseract only, no AI credits).

Usage: python3 scripts/research/ocr_template.py <picture.jpg> research/templates/<name>.json --platforms snes,gb [--json]

For pages whose titles scan as gibberish. Take a close-up of about half a page (cloud browser, saved picture,
2.5x or more) and run this on it. Price lines are read in black; the title is read separately from the coloured
strip just above each price line. Every row whose title is not a confident match prints as CHECK: look at it.
"""
import argparse, json, os, re, sys
import cv2, numpy as np, pytesseract
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout_harvest import matcher
PRICE = re.compile(r'(.{2,28}?)\s*[/|]\s*(?:[£E€fF]\s?)?(\d{2}(?:[.,]\d{2})?)(?!\d)')

def deskew(im):
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); e = cv2.Canny(g, 80, 200)
    L = cv2.HoughLinesP(e, 1, np.pi / 720, 200, minLineLength=im.shape[1] // 4, maxLineGap=10)
    a = [np.degrees(np.arctan2(y2 - y1, x2 - x1)) for x1, y1, x2, y2 in (L[:, 0] if L is not None else [])]
    a = [x for x in a if .2 < abs(x) < 4]
    if len(a) < 5: return im
    M = cv2.getRotationMatrix2D((im.shape[1] / 2, im.shape[0] / 2), float(np.median(a)), 1)
    return cv2.warpAffine(im, M, (im.shape[1], im.shape[0]), borderValue=(255, 255, 255))

def read(path, tpl):
    im = cv2.imread(path); im = cv2.resize(im, None, fx=tpl['upscale'], fy=tpl['upscale'], interpolation=cv2.INTER_CUBIC)
    b, g, r = [c.astype(int) for c in cv2.split(im)]; c = tpl['titleColour']
    title = ((r > c['rMin']) & (g < c['gMax']) & (b < c['bMax'])).astype(np.uint8) * 255
    black = 255 - (np.maximum(np.maximum(r, g), b) < 125).astype(np.uint8) * 255
    best = {}
    for src, psm in ((black, 11), (cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), 3), (black, 4)):
        d = pytesseract.image_to_data(src, config=f'--psm {psm}', output_type=pytesseract.Output.DICT); L = {}
        for i, t in enumerate(d['text']):
            if t.strip(): L.setdefault((d['block_num'][i], d['par_num'][i], d['line_num'][i]), []).append((d['left'][i], d['top'][i], d['width'][i], d['height'][i], t))
        for ws in L.values():
            for k in range(len(ws)):                      # a scanned line may run across columns: test from each word
                if k and ws[k][0] - ws[k-1][0] - ws[k-1][2] < 1.0 * ws[k][3]: continue
                s = ' '.join(w[4] for w in ws[k:]); m = PRICE.match(re.sub(r'^\W+', '', s))
                if m and re.search('[A-Za-z?]{2}', m[1]):
                    x, y, h = ws[k][0], ws[k][1], sorted(w[3] for w in ws[k:])[len(ws[k:]) // 2]
                    key = next((q for q in best if abs(q[0] - x) < 60 and abs(q[1] - y) < 25), (x, y)); best.setdefault(key, []).append((m[1].strip(), m[2].replace(',', '.'), h))
    rows = []
    for (x, y), v in sorted(best.items(), key=lambda q: (q[0][0] // 300, q[0][1])):
        amounts = [a for _, a, _ in v]; amount = max(set(amounts), key=amounts.count); h = v[0][2]
        n, lab, stat, _ = cv2.connectedComponentsWithStats(cv2.dilate(title, np.ones((3, int(h * 1.1)), np.uint8)))
        c2 = [s for s in stat[1:] if h * .7 < s[3] < h * 4 and s[2] > h * 2 and -h * .8 < y - (s[1] + s[3]) < h * tpl['maxTitleGap'] and s[0] < x + h * 2 and s[0] + s[2] > x - h * 9]
        t = ''
        if c2:
            s = min(c2, key=lambda s: (y - (s[1] + s[3])) + .1 * abs(x - s[0])); p = 14
            crop = title[max(0, s[1] - p):s[1] + s[3] + p, max(0, s[0] - p):s[0] + s[2] + p]
            crop = cv2.copyMakeBorder(255 - crop, 12, 12, 12, 12, cv2.BORDER_CONSTANT, value=255)
            t = re.sub(r'\s+', ' ', pytesseract.image_to_string(crop, config='--psm 7')).strip(' |_.')
        rows.append({'title': t, 'publisher': v[0][0], 'amount': float(amount), 'agree': len(set(amounts)) == 1 and len(amounts) > 1, 'x': x, 'y': y})
    # the same row can be caught twice when a badge sits beside it: keep the row both reads agree on
    return [r for r in rows if r['agree'] or not any(q is not r and q['agree'] and q['amount'] == r['amount'] and abs(q['y'] - r['y']) < 70 and abs(q['x'] - r['x']) < 420 for q in rows)]

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('picture'); a.add_argument('template'); a.add_argument('--platforms', required=True); a.add_argument('--json', action='store_true'); a = a.parse_args()
    rows = read(a.picture, json.load(open(a.template))); find = matcher(a.platforms.split(','))
    for r in rows:
        g, s = find(r['title']); r['match'] = g['id'] if g else None; r['score'] = s
    if a.json: print(json.dumps(rows, ensure_ascii=False, indent=1))
    else:
        for r in rows: print('MATCH' if r['match'] else 'CHECK', '|', r['title'], '|', r['publisher'], '|', r['amount'], '| both reads agree' if r['agree'] else '| one read', '|', r['match'] or '')
        print(len(rows), 'rows;', sum(bool(r['match']) for r in rows), 'matched')
