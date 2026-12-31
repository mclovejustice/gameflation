import pins as p
from pins import *
p.P.clear()
def ok(*a):
    for i in a: assert i in S,i
ok('n64-visual-compendium','hyperkin-captain-n64','evoretro-box-protectors','zelda-chess','mega-drive-works','micro-player','masters-of-doom','gb-box-art','grid-studio','retro-receiver','1upcard-cleaning-kit','etsy-cart-stand','ps2-hdmi','console-wars')
P['22-husband-turning-40']=f'''<body style="background:#f2b705">
{T(60,56,880,'Is he turning 40 in 2027?','font-size:126px','anton')}
{T(60,350,880,'He was about 9 when this came out.','font-family:Abril;font-size:54px;color:#b3261e')}
{img('c-22','left:40px;top:470px;width:920px;filter:drop-shadow(0 26px 14px #1a103066)')}
<div class="a" style="left:0;top:905px;width:1000px;height:595px;background:{INK}"></div>
{T(60,945,880,'Three gifts he’ll go quiet over','font-family:Abril;font-size:54px;color:#ffd42f')}
{T(60,1030,880,rows([(None,'N64: a visual compendium','A big art book of the games he grew up on'),(None,'A new N64 controller','For the console in the attic, sticks intact'),(None,'Clear cases for his boxed games','Stops the cardboard getting crushed')],'border-top:2px solid #ffffff33',num=False,sz=37,sub=27,gap=10,c2='#cfc7dd'),'color:#fff0d0')}
{foot(True,cta='Nintendo 64 gifts')}'''.replace(', sticks intact','')
tr=[('“It’s just one shelf.”','Cartridge display stands'),('“I might fix it up one day.”','A gamebit screwdriver set'),('“This is basically history.”','Console Wars, the book'),('“They don’t make these now.”','A framed console teardown'),('“It still works, you know.”','PS2 to HDMI adapter')]
ok('gamebit-screwdrivers')
P['23-husband-translator']=f'''<body style="background:#f7d9c4">
{T(60,58,880,'Gamer husband phrasebook','font-family:Alfa;font-size:98px;line-height:1.04;color:#7a1f3d')}
<div class="a" style="left:60px;top:330px;width:880px;display:flex;justify-content:space-between;font-size:30px;font-family:SpaceM;font-weight:700"><span>He says</span><span>You buy</span></div>
<div class="a" style="left:60px;top:400px;width:880px">{''.join(f'<div style="height:178px;position:relative"><div style="position:absolute;left:0;top:0;width:620px;background:#fffdf6;border-radius:30px 30px 30px 4px;padding:20px 30px;font-size:39px;font-weight:700;line-height:1.2">{a}</div><div style="position:absolute;right:0;top:80px;background:#7a1f3d;color:#fff0d0;border-radius:30px 30px 4px 30px;padding:18px 30px;font-size:35px;font-weight:700">{b}</div></div>' for a,b in tr)}</div>
{foot(cta='Gifts for him')}'''
by=[('Zelda','The collector’s chess set'),('Doom','Masters of Doom, the book'),('Pac-Man','A six-inch working arcade'),('Sega','Mega Drive/Genesis: Collected Works'),('His Game Boy','The Box Art Collection'),('“My old consoles”','A Bluetooth receiver for them')]
P['24-husband-wont-shut-up']=f'''<body style="background:#fffdf6"><div class="a" style="left:0;top:0;width:1000px;height:520px;background:#2743d2"></div>
{T(60,56,880,'What to buy your gamer husband','font-size:124px;color:#fff','anton')}
{T(60,375,880,'Pick the thing he never stops talking about.','font-size:40px;font-weight:700;color:#ffd42f')}
<div class="a" style="left:60px;top:560px;width:880px">{''.join(f'<div style="height:134px;border-bottom:4px solid #1a1030;padding-top:20px"><div class="anton" style="font-size:52px;color:#ee3a24;line-height:1">{a}</div><div style="font-size:36px;font-weight:700;margin-top:10px">{b}</div></div>' for a,b in by)}</div>
{foot(cta='Gift ideas for him')}'''
P['25-husband-valentine']=f'''<body style="background:#33091d"><div class="a" style="left:60px;top:60px;width:880px;height:1270px;background:#fff0d0;clip-path:polygon(0 0,100% 0,100% 100%,0 100%)"></div>
<div class="a" style="left:82px;top:82px;width:836px;height:1226px;border:4px dashed #b3123a"></div>
{T(130,130,740,'Player Two’s Valentine coupons','font-family:Alfa;font-size:92px;line-height:1.05;color:#b3123a;text-align:center')}
{T(130,470,740,'Free, and he’ll love them more than chocolate','font-size:32px;font-weight:700;text-align:center')}
<div class="a" style="left:130px;top:560px;width:740px">{''.join(f'<div style="height:134px;margin-bottom:12px;border:4px solid #1a1030;background:{c};display:flex;align-items:center;gap:26px;padding:0 28px;font-size:37px;font-weight:800;line-height:1.2"><span style="font-family:PS2P;font-size:34px;color:#b3123a;font-weight:400">x1</span>{t}</div>' for t,c in [('One whole evening, no pausing','#ffd42f'),('I’ll play co-op. Properly.','#ffc9d2'),('Snacks delivered mid-boss','#bfe3d6'),('You explain the lore. I listen.','#cfc7ef'),('Breakfast after a late one','#ffd42f')])}</div>
{foot(True,cta='Then add a real gift')}'''
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/google-chrome'); g=b.new_page(viewport={'width':1000,'height':1500})
    for k,v in P.items():
        f=f'/home/claude/pins/src/{k}.html'; open(f,'w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style>'+v); g.goto('file://'+f); g.wait_for_timeout(300); g.screenshot(path=f'/home/claude/pins/out/{k}.png')
W=Image.new('RGB',(1260,1860),'#fff')
for n,k in enumerate(P): W.paste(Image.open(f'out/{k}.png').convert('RGB').resize((600,900),Image.LANCZOS),(20+n%2*620,20+n//2*920))
W.save('Gameflation husband pins preview.jpg',quality=90)
