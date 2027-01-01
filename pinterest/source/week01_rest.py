# Pins GF-PIN-20270105-04, 20270107-05, 20270108-03, 20270109-02, 20270109-03, 20270110-04
# Usage: python3 week01_rest.py  (run from the repo; needs `npm i @fontsource/...` in $FONTS and Playwright)
import os, sys
from playwright.sync_api import sync_playwright
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PIN = os.path.dirname(HERE)                       # pinterest/
PHOTOS = PIN + '/console-photos'
FONTS = os.environ.get('FONTS', '/home/claude/pins/node_modules/@fontsource')
OUT = os.environ.get('OUT', '/home/claude/pins/out')
os.makedirs(OUT, exist_ok=True)

def ff(name, pkg, w=400):
    return f"@font-face{{font-family:'{name}';src:url(file://{FONTS}/{pkg}/files/{pkg}-latin-{w}-normal.woff2);font-weight:{w}}}"
CSS = ''.join([ff('Alfa','alfa-slab-one'), ff('Anton','anton'), ff('Abril','abril-fatface'), ff('Bungee','bungee'),
    ff('Elite','special-elite'), ff('Archivo','archivo-black'), ff('Inter','inter',500), ff('Inter','inter',800)]) + '''
*{box-sizing:border-box;margin:0;padding:0}body{width:1000px;height:1500px;overflow:hidden;position:relative;font-family:Inter;font-weight:500;color:#1a1030}
.a{position:absolute}img{display:block}.nw{white-space:nowrap}'''

def logo(light=False, left=60, bottom=60):
    n = 'wm-light' if light else 'wm-dark'
    return f'<img class="a" src="file://{PIN}/{n}.png" style="left:{left}px;bottom:{bottom}px;width:330px">'
def T(x, y, w, t, css): return f'<div class="a" style="left:{x}px;top:{y}px;width:{w}px;{css}">{t}</div>'
def box(x, y, w, h, css='', inner=''): return f'<div class="a" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;{css}">{inner}</div>'

P = {}

# ---- 105-04 basket checklist
rows = [('Something warm','Game Boy heat-change mug'), ('Something that glows','Pac-Man ghost light'),
        ('Something to play','UNO: The Legend of Zelda'), ('Something to read','Masters of Doom'),
        ('Something tiny','A cartridge keychain'), ('Something sweet','His favorite snack')]
h = '<body style="background:#D9B88F">' + box(60, 60, 880, 1380, 'background:#FFFDF6')
h += T(60, 112, 880, '<div class="nw">Build a gamer</div><div class="nw">boyfriend basket</div>', 'font-family:Alfa;font-size:92px;line-height:1.14;color:#8A1538;text-align:center')
h += T(60, 332, 880, 'One of each. Done.', 'font-weight:800;font-size:38px;text-align:center')
for i, (a, b) in enumerate(rows):
    y = 400 + i * 150
    h += box(120, y, 760, 150, 'border-top:3px solid #8A153833' if i else '')
    h += box(132, y + 52, 44, 44, 'border:5px solid #8A1538')
    h += T(214, y + 24, 680, a, 'font-weight:800;font-size:42px;line-height:1.25')
    h += T(214, y + 84, 680, b, 'font-size:32px;line-height:1.3;color:#5b4a52')
P['26-valentine-basket'] = h + logo(left=120, bottom=100)

# ---- 107-05 twelve consoles
cons = [('05','NES'),('07','Master System'),('11','Game Boy'),('14','Game Gear'),('18','Saturn'),('20','PlayStation'),
        ('22','Nintendo 64'),('23','Game Boy Color'),('26','PlayStation 2'),('27','Game Boy Advance'),('28','GameCube'),('29','Xbox')]
h = '<body style="background:#FFD42F">'
h += T(40, 42, 920, '<div class="nw">How many of these</div><div class="nw">did you own?</div>', 'font-family:Anton;text-transform:uppercase;font-size:118px;line-height:1.08;text-align:center')
for i, (n, name) in enumerate(cons):
    x, y = 70 + (i % 3) * 295, 330 + (i // 3) * 236
    inner = f'<div class="a" style="left:14px;top:50px;width:230px;height:114px;display:flex;align-items:center;justify-content:center"><img src="file://{PHOTOS}/c-{n}.png" style="max-width:230px;max-height:114px"></div>'
    inner += '<div class="a" style="right:10px;top:10px;width:40px;height:40px;border:4px solid #1a1030"></div>'
    inner += f'<div class="a nw" style="left:0;bottom:8px;width:258px;text-align:center;font-weight:800;font-size:26px">{name}</div>'
    h += box(x, y, 270, 220, 'background:#fff;border:6px solid #1a1030', inner)
h += T(40, 1290, 920, 'Count them, then see what they cost.', 'font-weight:800;font-size:38px;text-align:center')
P['27-how-many-owned'] = h + logo()

# ---- 108-03 Sonic gifts (type and shapes only)
gifts = ['Sonic Encyclo-speed-ia','Dr. Eggman desk pad','Sonic 2 canvas print','Sonic tiki mug','Plug-in arcade stick',
         'Dr. Eggman bottle opener']
h = '<body style="background:#1455D9">'
h += T(60, 56, 900, '<div class="nw">6 Sonic</div><div class="nw">gifts for</div><div class="nw">grown-ups</div>', 'font-family:Bungee;font-size:92px;line-height:1.12;color:#fff')
h += '<div class="a nw" style="left:64px;top:400px;background:#FFD42F;font-weight:800;font-size:40px;padding:10px 28px;transform:rotate(-3deg)">No kids’ stuff.</div>'
for i, g in enumerate(gifts):
    y = 520 + i * 116
    h += box(68, y + 10, 40, 40, 'border:7px solid #E8B93A;border-radius:50%')
    h += T(134, y, 820, g, 'font-weight:800;font-size:40px;line-height:60px;color:#fff;white-space:nowrap')
for r in range(2):
    for c in range(17):
        h += box(c * 60, 1380 + r * 60, 60, 60, f'background:{"#F3D9A4" if (r + c) % 2 == 0 else "#8A4B22"}')
P['28-sonic-grownups'] = h + logo(light=True, bottom=156)

# ---- 109-02 tear-off calendar, 1997
games = ['GoldenEye 007','Final Fantasy VII','Star Fox 64','Diddy Kong Racing','Tomb Raider II','Crash Bandicoot 2',
         'Turok: Dinosaur Hunter','Castlevania: Symphony of the Night']
h = '<body style="background:#0F6E73">'
h += T(40, 48, 920, '<div class="nw">30 years ago, you</div><div class="nw">were playing these</div>', 'font-family:Archivo;font-size:76px;line-height:1.16;color:#FFFDF6;text-align:center')
h += box(84, 302, 860, 1046, 'background:#d9d3c3') + box(72, 290, 860, 1046, 'background:#eee9da;')
h += box(60, 278, 860, 1046, 'background:#FFFDF6;box-shadow:0 18px 30px #00000040')
h += box(60, 278, 860, 320, 'background:#D5282B')
h += T(60, 300, 860, '1997', 'font-family:Anton;font-size:250px;line-height:1.16;color:#fff;text-align:center')
for x in (230, 480, 730):
    h += box(x, 252, 24, 66, 'background:#c9ced3;border-radius:12px;border:4px solid #5c666d')
for i, g in enumerate(games):
    h += T(60, 626 + i * 74, 860, g, 'font-family:Elite;font-size:42px;line-height:74px;text-align:center;white-space:nowrap')
h += T(60, 1244, 860, 'Eight games from 1997', 'font-weight:800;font-size:30px;text-align:center;color:#0F6E73')
P['29-games-of-1997'] = h + logo(light=True, bottom=54)

# ---- 109-03 small room illustration
S = '''<svg class="a" style="left:0;top:0" width="1000" height="1000" viewBox="0 0 1000 1000">
<rect width="1000" height="1000" fill="#E9C9A5"/><rect y="850" width="1000" height="150" fill="#8A5A3C"/>
<path d="M0 900H1000M0 950H1000M220 850V900M640 850V900M420 900V950M830 900V950M150 950V1000M560 950V1000" stroke="#6f452d" stroke-width="4" fill="none"/>
<rect y="840" width="1000" height="14" fill="#c9a27c"/>
<!-- shelf with three games -->
<rect x="80" y="470" width="390" height="24" rx="4" fill="#6f452d"/><path d="M120 494v40l40-40zM430 494v40l-40-40z" fill="#6f452d"/>
<g stroke="#1a1030" stroke-width="5">
<rect x="118" y="360" width="92" height="110" rx="8" fill="#5b7fa6"/><rect x="236" y="360" width="92" height="110" rx="8" fill="#8d8a93"/><rect x="354" y="360" width="92" height="110" rx="8" fill="#3f7d57"/></g>
<g fill="#FFF0D0"><rect x="132" y="382" width="64" height="52" rx="4"/><rect x="250" y="382" width="64" height="52" rx="4"/><rect x="368" y="382" width="64" height="52" rx="4"/></g>
<!-- framed print: sunset shapes -->
<rect x="590" y="330" width="270" height="250" fill="#FFF0D0" stroke="#1a1030" stroke-width="14"/>
<circle cx="725" cy="440" r="62" fill="#EE3A24"/><path d="M612 556L690 462L748 522L786 486L838 556Z" fill="#2f3e6b"/>
<!-- chair -->
<g fill="#2f3e6b"><rect x="82" y="610" width="34" height="210" rx="16"/><rect x="82" y="726" width="210" height="46" rx="18"/></g>
<path d="M112 770L96 890M260 770L280 890" stroke="#1a1030" stroke-width="16" stroke-linecap="round"/>
<!-- table with drawer -->
<rect x="400" y="730" width="520" height="30" rx="6" fill="#b9824f" stroke="#1a1030" stroke-width="5"/>
<path d="M425 760V890M895 760V890" stroke="#1a1030" stroke-width="18" stroke-linecap="round"/>
<rect x="470" y="760" width="220" height="72" fill="#c99561" stroke="#1a1030" stroke-width="5"/><rect x="548" y="788" width="64" height="14" rx="7" fill="#1a1030"/>
<!-- old TV -->
<path d="M540 640L505 590M585 640L625 590" stroke="#1a1030" stroke-width="7" stroke-linecap="round"/>
<rect x="450" y="636" width="240" height="94" rx="14" fill="#4a4550" stroke="#1a1030" stroke-width="6"/>
<rect x="466" y="648" width="164" height="70" rx="16" fill="#9fd8c8"/><circle cx="661" cy="666" r="10" fill="#FFF0D0"/><circle cx="661" cy="700" r="10" fill="#FFF0D0"/>
<!-- small lamp -->
<path d="M772 672L868 672L846 604L794 604Z" fill="#FFD42F" stroke="#1a1030" stroke-width="5"/><rect x="813" y="672" width="14" height="46" fill="#1a1030"/><rect x="786" y="714" width="68" height="16" rx="6" fill="#1a1030"/>
</svg>'''
h = '<body style="background:#FFF0D0">' + S
h += T(30, 46, 940, '<div class="nw">A retro gaming corner</div><div class="nw">for a small room</div>', 'font-family:Abril;font-size:88px;line-height:1.08;text-align:center')
h += T(30, 250, 940, '5 moves. No spare room needed.', 'font-weight:800;font-size:34px;text-align:center')
def dot(x, y, n, d=62, fs=32): return box(x, y, d, d, f'background:#EE3A24;border-radius:50%;color:#fff;font-weight:800;font-size:{fs}px;line-height:{d-8}px;text-align:center;border:4px solid #fff', str(n))
h += dot(442, 452, 1) + dot(842, 570, 2) + dot(830, 300, 3) + dot(660, 806, 4) + dot(89, 330, 5)
keys = ['One shelf, not a wall.','A small lamp instead of the big light.','One framed print.','A drawer for the cables.','Your three best games on show.']
for i, k in enumerate(keys):
    y = 1030 + i * 66
    h += dot(80, y + 5, i + 1, 50, 26) + T(152, y, 820, k, 'font-weight:800;font-size:34px;line-height:60px;white-space:nowrap')
P['30-small-gaming-corner'] = h + logo(bottom=54)

# ---- 110-04 five shelves
shelves = [('1','Cartridge stands','labels facing out'), ('2','Pixel frames','a game scene in layers'),
           ('3','A framed console','taken apart and labeled'), ('4','Patent prints','blueprint style'),
           ('5','Clear box cases','no more crushed corners')]
h = '<body style="background:#1F4D3A">'
h += T(40, 48, 920, '<div class="nw">5 ways to show</div><div class="nw">off your games</div>', 'font-family:Anton;text-transform:uppercase;font-size:104px;line-height:1.1;color:#FFF0D0;text-align:center')
h += T(40, 296, 920, 'For shelves, walls and desks', 'font-weight:800;font-size:36px;color:#FFD42F;text-align:center')
for i, (n, a, b) in enumerate(shelves):
    y = 520 + i * 180                      # top of the shelf board
    h += box(0, y, 1000, 26, 'background:#B9824F;box-shadow:0 14px 16px #00000055;border-bottom:6px solid #8d5f36')
    h += T(80, y - 140, 100, n, 'font-family:Abril;font-size:110px;line-height:140px;color:#FFD42F;text-align:center')
    h += T(220, y - 116, 740, a, 'font-weight:800;font-size:44px;line-height:56px;color:#FFF0D0;white-space:nowrap')
    h += T(220, y - 56, 740, b, 'font-size:30px;line-height:40px;color:#FFF0D0;white-space:nowrap')
P['31-display-games'] = h + logo(light=True, bottom=88)

only = sys.argv[1:]
with sync_playwright() as w:
    b = w.chromium.launch(); g = b.new_page(viewport={'width': 1000, 'height': 1500})
    for k, v in P.items():
        if only and k not in only: continue
        f = f'{OUT}/{k}.html'; open(f, 'w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style>' + v)
        g.goto('file://' + f); g.evaluate('document.fonts.ready'); g.wait_for_timeout(300)
        bad = g.evaluate('''() => [...document.querySelectorAll('div')].filter(e => e.textContent.trim() && !e.children.length).map(e => {const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return [e.textContent, Math.round(b.left), Math.round(b.right), Math.round(b.width)]}).filter(a => a[1] < 30 || a[2] > 970)''')
        missing = g.evaluate('() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src)')
        assert not missing, missing
        if bad: print(k, 'TIGHT', bad)
        g.screenshot(path=f'{OUT}/{k}.png')
        Image.open(f'{OUT}/{k}.png').convert('RGB').save(f'{OUT}/{k}.jpg', quality=93, subsampling=0)
    b.close()
