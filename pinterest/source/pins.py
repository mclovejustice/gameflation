import json,os,sys
R='/home/claude/gameflation'
S={i['id']:i for i in json.load(open(R+'/data/store.json'))['items']}
CPI=json.load(open(R+'/data/sources/price-indices.json'))['USD']
h=json.load(open(R+'/data/hardware.json')); h=h if isinstance(h,list) else next(v for v in h.values() if isinstance(v,list))
H={x['id']:x for x in h}
def now(c): x=H[c]; assert x['priceStatus']['USD']=='documented',c; return round(x['origUSD']*CPI['target']['value']/CPI['annual'][str(x['year'])])
def was(c): v=H[c]['origUSD']; return f'${v:.2f}' if v%1 else f'${v:.0f}'
F='file:///home/claude/pins/node_modules/@fontsource/'
def ff(n,p,w=400): return f"@font-face{{font-family:'{n}';src:url({F}{p}/files/{p}-latin-{w}-normal.woff2);font-weight:{w}}}"
CSS=''.join([ff('SpaceM','space-mono'),ff('SpaceM','space-mono',700),ff('Abril','abril-fatface'),ff('PS2P','press-start-2p'),ff('Monoton','monoton'),ff('Elite','special-elite'),ff('Bungee','bungee'),ff('Caveat','caveat-brush'),ff('Alfa','alfa-slab-one')])+'''
*{box-sizing:border-box;margin:0;padding:0}body{width:1000px;height:1500px;overflow:hidden;position:relative;font-family:Inter;color:#1a1030}
.a{position:absolute}.anton{font-family:Anton;text-transform:uppercase;line-height:1.04;font-weight:400}.mono{font-family:SpaceM;font-weight:700}
img{display:block}.dots{background-image:radial-gradient(#1a103055 3px,transparent 3.4px);background-size:16px 16px}
'''
INK,RED,CREAM,YEL='#1a1030','#ee3a24','#fff0d0','#ffd42f'
def img(n,css): return f'<img class="a" src="file:///home/claude/pins/a/{n}.png" style="{css}">'
def wm(light=False,css='left:60px;bottom:52px;width:330px'): return img('wm-light' if light else 'wm-dark',css)
def foot(light=False,cta='',col=None,mono=True):
    c=col or ('#fff0d0' if light else INK)
    return wm(light)+f'<div class="a mono" style="right:60px;bottom:60px;font-size:27px;color:{c};text-align:right">{cta}</div>'
def T(x,y,w,t,css,cls=''): return f'<div class="a {cls}" style="left:{x}px;top:{y}px;width:{w}px;{css}">{t}</div>'
P={}
SRC='<b>US launch price. Today’s money = US CPI, Nov 2026.</b>'

# 1 magazine cover, N64
P['01-n64-cost']=f'''<body style="background:{YEL}"><div class="a dots" style="inset:640px 0 0 0;opacity:.6"></div>
{T(60,52,880,'<span>THE PRICE ARCHIVE</span><span>1996</span>','display:flex;justify-content:space-between;font-size:30px;border-bottom:6px solid #1a1030;padding-bottom:14px','mono')}
{T(60,124,900,'The Nintendo 64 was <span style="color:#ee3a24">more expensive</span> than you remember','font-size:138px;letter-spacing:-1px','anton')}
{img('c-22','left:40px;top:735px;width:920px;filter:drop-shadow(0 26px 14px #1a103066)')}
<div class="a" style="left:70px;top:1155px;width:400px;height:205px;background:#fff;border:7px solid {INK};transform:rotate(-3deg);padding:18px 26px"><div class="mono" style="font-size:30px">US LAUNCH</div><div class="anton" style="font-size:118px">{was('c-22')}</div></div>
<div class="a" style="right:60px;top:1130px;width:430px;height:240px;background:{RED};border:7px solid {INK};transform:rotate(2.5deg);padding:18px 26px;color:#fff"><div class="mono" style="font-size:30px">IN TODAY’S MONEY</div><div class="anton" style="font-size:146px">${now('c-22')}</div></div>
{foot(cta='US CPI, Nov 2026')}'''

# 2 minimalist list, boyfriend
def rows(items,css,num=True,band=False,sz=37,sub=27,gap=20,c2='#5b5470'):
    o=''
    for n,(i,name,note) in enumerate(items,1):
        if i: assert i in S,i
        o+=f'<div style="display:flex;gap:26px;align-items:baseline;padding:{gap}px 0;{css}">'+(f'<span style="font-family:Abril;font-size:{sz+16}px;width:58px;flex:none;color:{RED}">{n}</span>' if num else '')+f'<div><div style="font-weight:800;font-size:{sz}px;line-height:1.15">{name}</div><div style="font-size:{sub}px;color:{c2};margin-top:5px;line-height:1.3;font-weight:500">{note}</div></div></div>'
    return o
bf=[('ghost-light','Pac-Man ghost light','Changes color and pulses to music'),('ocarina','A playable ocarina','With the Ocarina of Time songs written out'),('masters-of-doom','Masters of Doom','The book about the two friends who made Doom'),('nes-coasters','NES cartridge coasters','The gift that gets used every day'),('gb-heat-mug','Game Boy heat-change mug','The screen lights up when the coffee goes in'),('zelda-uno','UNO: The Legend of Zelda','Date night, sorted')]
assert all(S[i[0]]['band']=='a' for i in bf)
P['02-boyfriend-under-25']=f'''<body style="background:#f4ede2"><div class="a" style="left:0;top:0;width:1000px;height:455px;background:{RED}"></div>
{T(60,58,880,'6 gifts for your gamer boyfriend','font-family:Abril;font-size:118px;line-height:1.0;color:#fff0d0')}
<div class="a" style="right:52px;top:350px;width:196px;height:196px;border-radius:50%;background:{YEL};display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(9deg)"><span class="mono" style="font-size:27px">all under</span><span class="anton" style="font-size:88px">$25</span></div>
{T(60,482,700,'Our guide prices. Check the shop for today’s.','font-size:27px;font-weight:600;color:#5b5470')}
{T(60,540,880,rows(bf,'border-top:3px solid #1a1030',gap=14),'')}
{foot(cta='More under $25')}'''

# 3 checklist
ck=['A CRT, or a scaler that suits your TV','Warm lamps instead of one big light','Cartridges out where you can see them','One framed print, not ten','A shelf for the consoles you still play','Cables labeled and hidden','A comfy chair at the right height','A second controller, always','A basket for the manuals','One silly thing that makes you smile']
P['03-room-checklist']=f'''<body style="background:#23405c;background-image:linear-gradient(#ffffff14 2px,transparent 2px),linear-gradient(90deg,#ffffff14 2px,transparent 2px);background-size:50px 50px;color:#eaf4ff">
<div class="a" style="inset:34px;border:4px solid #eaf4ff"></div>
{T(80,78,840,'The retro gaming room checklist','font-size:106px;color:#ffd42f','anton')}
{T(80,335,840,'10 things to get right','font-size:33px','mono')}
<div class="a" style="left:80px;top:438px;width:840px">{''.join(f'<div style="display:flex;align-items:center;gap:26px;height:82px;border-bottom:2px dashed #ffffff55;font-size:36px;font-weight:700"><i style="width:42px;height:42px;border:5px solid #ffd42f;flex:none"></i>{c}</div>' for c in ck)}</div>
{wm(True,'left:80px;bottom:76px;width:330px')}<div class="a mono" style="right:80px;bottom:84px;font-size:27px">game room gifts</div>'''

# 4 book, photo grid
g=['c-05','c-11','c-20','c-22','c-28','c-19','c-14','c-26','c-18']
P['04-console-book']=f'''<body style="background:#fbfaf7">
<div class="a" style="left:60px;top:60px;width:880px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px">{''.join(f'<div style="background:{c};height:236px;display:flex;align-items:center;justify-content:center"><img src="file:///home/claude/pins/a/{n}.png" style="max-width:240px;max-height:200px"></div>' for n,c in zip(g,['#ffd42f','#bfe3d6','#f6b6a4','#cfc7ef','#f1e6cf','#ffd42f','#f6b6a4','#bfe3d6','#cfc7ef']))}</div>
{T(60,838,880,'The coffee-table book for people who still love these','font-family:Abril;font-size:92px;line-height:1.03')}
{T(60,1160,880,'<b>The Game Console 2.0</b> by Evan Amos. A photographic history from Atari to Xbox.','font-size:38px;line-height:1.38')}
{T(60,1290,880,'Pictured: Evan Amos’s own public-domain console photos, not pages from the book.','font-size:25px;color:#6a6476;line-height:1.35')}
{foot(cta='Gift idea')}'''

# 5 receipt PS1
def receipt(x,y,w,body,rot=0,fs=36): return f'<div class="a" style="left:{x}px;top:{y}px;width:{w}px;background:#fffdf6;padding:52px 48px 60px;transform:rotate({rot}deg);font-family:SpaceM;font-weight:700;font-size:{fs}px;line-height:1.5;box-shadow:0 24px 50px #0006;clip-path:polygon(0 0,100% 0,100% 98.4%,96% 100%,92% 98.4%,88% 100%,84% 98.4%,80% 100%,76% 98.4%,72% 100%,68% 98.4%,64% 100%,60% 98.4%,56% 100%,52% 98.4%,48% 100%,44% 98.4%,40% 100%,36% 98.4%,32% 100%,28% 98.4%,24% 100%,20% 98.4%,16% 100%,12% 98.4%,8% 100%,4% 98.4%,0 100%)">{body}</div>'
def ln(a,b,css=''): return f'<div style="display:flex;justify-content:space-between;gap:20px;{css}"><span>{a}</span><span>{b}</span></div>'
HR='<div style="border-top:4px dashed #1a1030;margin:22px 0"></div>'
P['05-ps1-receipt']=f'''<body style="background:#7d8590">
{T(60,56,880,'What a PlayStation cost in 1995','font-size:120px;color:#fff','anton')}
{img('c-20','left:70px;top:385px;width:860px;filter:drop-shadow(0 26px 18px #0007)')}
{receipt(120,800,760,ln('PLAYSTATION','US')+ln('Launch, 1995','')+HR+ln('PRICE THEN',was('c-20'))+ln('PRICE NOW',f'${now("c-20")}','font-size:66px;line-height:1.3;color:#ee3a24')+HR+'<div style="font-size:26px;line-height:1.4">Adjusted with US CPI to Nov 2026. Games sold separately.</div>',-2,42)}
{wm(True)}<div class="a mono" style="right:60px;bottom:60px;font-size:27px;color:#fff">Was it cheaper?</div>'''

# 6 zelda index card
z=[('huzzle-master-sword','Master Sword metal puzzle'),('ocarina','Playable 12-hole ocarina'),('hyrule-historia','Hyrule Historia art book'),('zelda-chess','Collector’s chess set'),('zelda-hyrule-jigsaw','Hyrule map jigsaw, 1,000 pieces'),('triforce-light','Triforce night light'),('zelda-tumbler','Hyrule steel tumbler'),('etsy-zelda-leather','Engraved leather journal'),('lego-deku-tree','LEGO Great Deku Tree'),('master-sword','Full-size sword and wall plaque')]
for i in z: assert S[i[0]]['franchise']=='Zelda',i
P['06-zelda-gifts']=f'''<body style="background:#143a2b;color:#f3e6bd">
<div class="a" style="inset:36px;border:3px solid #c9a44c"></div><div class="a" style="inset:50px;border:9px solid #c9a44c"></div>
{T(100,112,800,'10 Zelda gifts','font-family:Abril;font-size:122px;line-height:1;text-align:center')}
{T(100,268,800,'that aren’t another figure','font-family:Elite;font-size:50px;text-align:center;color:#e2c779')}
<div class="a" style="left:110px;top:372px;width:780px">{''.join(f'<div style="display:flex;align-items:center;height:89px;border-bottom:2px solid #c9a44c66;font-family:Elite;font-size:39px"><span style="width:80px;color:#c9a44c;font-size:44px">{n}</span>{t}</div>' for n,(_,t) in enumerate(z,1))}</div>
{wm(True,'left:100px;bottom:92px;width:310px')}<div class="a" style="right:100px;bottom:98px;font-family:Elite;font-size:30px">74 Zelda gifts inside</div>'''

# 7 childhood calc
kid=['c-11','c-22','c-23']; tw=sum(H[c]['origUSD'] for c in kid); tn=sum(now(c) for c in kid)
P['07-childhood-cost']=f'''<body style="background:#17646e">
{T(60,54,880,'What did your childhood cost?','font-size:114px;color:#fff0d0','anton')}
{receipt(70,420,620,'<div style="text-align:center;font-size:40px">ONE 90s KID</div>'+HR+''.join(ln(H[c]['name'],f"${H[c]['origUSD']:.2f}") for c in kid)+HR+ln('THEN',f'${tw:.2f}')+ln('NOW',f'${tn}','font-size:84px;line-height:1.25;color:#ee3a24')+HR+'<div style="font-size:25px;line-height:1.4">US launch prices, adjusted by CPI to Nov 2026. No games, no batteries.</div>',-2,36)}
{img('c-23','right:36px;top:450px;width:275px;transform:rotate(6deg);filter:drop-shadow(0 20px 12px #0006)')}
{img('c-11','right:20px;top:820px;width:310px;transform:rotate(-3deg);filter:drop-shadow(0 20px 12px #0006)')}
<div class="a mono" style="left:60px;top:1262px;width:880px;background:{YEL};padding:20px 28px;font-size:35px;text-align:center">Tick what you owned. Get your receipt.</div>
{wm(True)}<div class="a mono" style="right:60px;bottom:60px;font-size:27px;color:#fff0d0">Free, no sign-up</div>'''

# 8 product: cartridges
P['08-cartridge-drawer']=f'''<body style="background:#c9d3b0"><div class="a" style="left:0;bottom:0;width:1000px;height:610px;background:#6f7d55"></div>
{T(60,60,540,'For the one with a drawer full of loose Game Boy games','font-size:98px','anton')}
{img('c-11','right:26px;top:110px;width:370px;transform:rotate(5deg);filter:drop-shadow(0 26px 16px #0006)')}
<div class="a" style="left:60px;top:745px;width:880px;background:#f6f3e4;border-radius:22px;padding:42px 46px">{rows([('collector-craft-gb-tray','Cartridge tray','Holds 20 Game Boy, Color or Advance games so the labels show'),('r2d3-gb-display','Game display stand','3D-printed, shows off 20 like a shop shelf'),('gamenook-throne','The Throne','A handheld stand with slots for four cartridges')],'border-bottom:2px solid #1a103022',num=False,sz=46,sub=32,gap=22)}</div>
{foot(True,cta='Collector gifts')}'''

# 9 handheld bars
hh=[('c-15','TurboExpress'),('c-08','Atari Lynx'),('c-21','Sega Nomad'),('c-14','Game Gear'),('c-11','Game Boy')]
hh.sort(key=lambda x:-now(x[0])); mx=now(hh[0][0])
P['09-handheld-prices']=f'''<body style="background:#fff0d0">
{T(60,54,880,'The Game Boy was the cheap one','font-size:112px','anton')}
{T(60,335,880,'Handhelds at US launch, in today’s money','font-size:29px','mono')}
<div class="a" style="left:60px;top:430px;width:880px">{''.join(f'<div style="height:180px;position:relative;border-top:3px solid #1a1030"><img src="file:///home/claude/pins/a/{c}.png" style="position:absolute;left:0;top:14px;max-width:196px;max-height:150px"><div style="position:absolute;left:220px;top:20px;font-size:32px;font-weight:800">{n} <span style="font-weight:600;color:#6a6476;font-size:27px">{H[c]["year"]}, {was(c)}</span></div><div style="position:absolute;left:220px;top:76px;height:78px;width:{round(655*now(c)/mx)}px;background:{RED if n=="Game Boy" else INK};color:#fff0d0;font-family:Anton;font-size:52px;text-align:right;padding-right:16px;line-height:76px">${now(c)}</div></div>' for c,n in hh)}</div>
{foot(cta='US CPI, Nov 2026')}'''

# 10 pokemon
pk=[('pokeball-toaster','Poké Ball toaster','Brands the ball onto your toast'),('snorlax-mug','Snorlax 20oz mug','A big mug for a big sleepy drink'),('razer-gengar-mouse','Gengar gaming mouse','Lightweight, and very purple'),('lego-trainer-poke-ball','LEGO Poké Ball','Opens to scenes from the games'),('pokemon-labyrinth','Pokémon Labyrinth','The sliding-maze board game'),('poke-ball','Die-cast Poké Ball','Metal, lights up, display case'),('hori-gengar-case','Gengar Switch case','Hard shell, Mimikyu on the lid'),('pokemon-monopoly','Pokémon Monopoly','Gyms instead of properties')]
cols=['#ffcb3d','#7fc8f8','#b79cf0','#ff8a70','#9fdc8c','#ffcb3d','#b79cf0','#7fc8f8']
for i in pk: assert S[i[0]]['type']!='Plush'
P['10-pokemon-not-plush']=f'''<body style="background:#fff">
{T(60,56,880,'8 Pokémon gifts that <span style="background:#ffcb3d;padding:0 14px">aren’t plushies</span>','font-family:Bungee;font-size:82px;line-height:1.12')}
<div class="a" style="left:60px;top:372px;width:880px;display:grid;grid-template-columns:1fr 1fr;gap:20px">{''.join(f'<div style="background:{c};border-radius:26px;height:234px;padding:26px 28px"><div style="font-family:Bungee;font-size:35px;line-height:1.08">{n}</div><div style="font-size:29px;font-weight:600;margin-top:14px;line-height:1.25">{t}</div></div>' for (i,n,t),c in zip(pk,cols))}</div>
{foot(cta='136 Pokémon gifts')}'''

# 11 neon lights
lt=[('tetris-light','Stackable Tetris blocks'),('ps-icons-light','PlayStation icons'),('ghost-light','Pac-Man ghost'),('piranha-light','Posable Piranha Plant'),('question-lamp','Question block lamp'),('game-boy-light','Tiny Game Boy night light'),('etsy-marquee','Arcade marquee lightbox')]
nc=['#ff4fa3','#43e0ff','#ffe14d','#7dff8a','#ff9b42','#43e0ff','#ff4fa3']
P['11-game-room-lights']=f'''<body style="background:radial-gradient(circle at 50% 20%,#3a1450,#120919 62%);color:#fff">
{T(40,96,920,'GAME','font-family:Monoton;font-size:236px;line-height:1;text-align:center;color:#ffd9ef;text-shadow:0 0 14px #ff4fa3,0 0 44px #ff4fa3')}
{T(40,322,920,'ROOM','font-family:Monoton;font-size:236px;line-height:1;text-align:center;color:#d6f8ff;text-shadow:0 0 14px #43e0ff,0 0 44px #43e0ff')}
{T(60,585,880,'7 lights that change the whole mood','font-size:41px;font-weight:700;text-align:center')}
<div class="a" style="left:110px;top:680px;width:780px">{''.join(f'<div style="height:93px;display:flex;align-items:center;gap:30px;font-size:43px;font-weight:800;border-bottom:2px solid #ffffff22"><i style="width:26px;height:26px;border-radius:50%;background:{c};box-shadow:0 0 26px 7px {c}"></i>{S[i] and t}</div>' for (i,t),c in zip(lt,nc))}</div>
{foot(True,cta='Gaming room lights')}'''

# 12 virtual boy
P['12-virtual-boy']=f'''<body style="background:#0b0406;color:#ff2a2a;background-image:repeating-linear-gradient(#ff2a2a12 0 3px,transparent 3px 9px)">
{T(60,60,880,'Remember this red thing? It cost','font-family:PS2P;font-size:46px;line-height:1.5')}
{T(60,205,880,f'${now("c-19")}','font-family:Anton;font-size:330px;line-height:1.05')}
{img('c-19','left:250px;top:575px;width:500px;filter:drop-shadow(0 0 60px #ff2a2a88) brightness(1.15)')}
<div class="a" style="left:60px;top:1258px;width:880px;font-size:33px;font-weight:700;color:#ffb9b0;line-height:1.4;text-align:center;background:#0b0406cc;padding:8px">Virtual Boy, US launch 1995: {was('c-19')}.<br>That’s what it comes to in today’s money.</div>
{wm(True)}<div class="a mono" style="right:60px;bottom:60px;font-size:27px;color:#ffb9b0">US CPI, Nov 2026</div>'''

# 13 has everything
ev=[('casio-calculator-pac-man','A Pac-Man calculator watch','By Casio. Yes, the buttons work.'),('tiny-arcade-atari','An Atari on a keychain','A working Atari 2600, very small'),('etsy-teardown-art','A Game Boy, taken apart','Labeled and framed behind glass'),('qa-polybius-hub','A USB hub with a story','Shaped like the Polybius arcade myth'),('huzzle-triforce','A metal puzzle they can’t solve','Level 5 of 6, and lovely in the hand'),('etsy-shadow-box','A game scene in a box','Layered paper, many made to request')]
ev[0]=(ev[0][0],ev[0][1],'The Casio calculator classic')
P['13-has-everything']=f'''<body style="background:#d8c7f2">
{T(60,58,880,'For the gamer who already has everything','font-family:Alfa;font-size:98px;line-height:1.06')}
<div class="a" style="left:60px;top:410px;width:880px;display:grid;grid-template-columns:1fr 1fr;gap:26px 26px">{''.join(f'<div style="background:#fffdf6;border:5px solid #1a1030;box-shadow:12px 12px 0 #1a1030;height:290px;padding:26px 26px;transform:rotate({r}deg)"><div style="font-family:Alfa;font-size:39px;line-height:1.14">{n}</div><div style="font-size:29px;font-weight:600;margin-top:16px;color:#514a63;line-height:1.3">{t}</div></div>' for (i,n,t),r in zip(ev,[-1.2,.8,1,-.8,-.6,1.2]) if S[i])}</div>
{foot(cta='Odd, but useful')}'''

# 14 cleaning kit
P['14-stop-blowing']=f'''<body style="background:#f3f1ec"><div class="a" style="left:0;top:0;width:1000px;height:640px;background:#d5382b"></div>
{T(60,58,880,'Stop blowing on the cartridge','font-size:128px;color:#fff','anton')}
{img('c-05','left:40px;top:415px;width:920px;filter:drop-shadow(0 26px 16px #0005)')}
{T(60,1015,880,'A cartridge cleaning kit is kinder to the contacts.','font-family:Abril;font-size:66px;line-height:1.12')}
{T(60,1190,880,'A useful gift for anyone who still plays the originals. Pair it with a gamebit screwdriver set and they’ll never need another tool.','font-size:33px;line-height:1.42;font-weight:500')}
{foot(cta='Collector gifts')}'''
P['14-stop-blowing']=P['14-stop-blowing'].replace(' and they’ll never need another tool.',' for opening cartridges.')

# 15 saturn v playstation
P['15-saturn-vs-ps1']=f'''<body style="background:{INK}"><div class="a" style="left:0;top:0;width:1000px;height:1500px;background:#c7ccd4;clip-path:polygon(0 0,100% 0,100% 53%,0 63%)"></div>
{T(60,60,880,'1995: $100 between them','font-size:120px;text-align:left','anton')}
{img('c-20','left:40px;top:300px;width:600px;filter:drop-shadow(0 20px 12px #0005)')}
{T(560,545,380,f'${now("c-20")}','font-size:170px;color:#ee3a24;text-align:right','anton')}
{T(60,590,480,f'PlayStation<br>{was("c-20")} at US launch','font-size:33px;font-weight:800;line-height:1.35')}
{img('c-18','right:24px;top:850px;width:560px;filter:drop-shadow(0 20px 12px #000) brightness(1.35)')}
{T(60,1000,420,f'${now("c-18")}','font-size:170px;color:#ffd42f','anton')}
{T(60,1195,560,f'Sega Saturn<br>{was("c-18")} at US launch','font-size:33px;font-weight:800;line-height:1.35;color:#fff0d0')}
{T(60,1310,880,'Big numbers are today’s money, US CPI to Nov 2026.','font-size:27px;color:#cfc7dd;font-weight:600')}
{foot(True,cta='Compare any two')}'''

# 16 books spines
bk=[('handheld-history','A HANDHELD HISTORY','#e8b33a','#1a1030',62),('n64-visual-compendium','N64: A VISUAL COMPENDIUM','#2f6b4f','#fff0d0',52),('console-wars','CONSOLE WARS','#c5372c','#fff0d0',72),('art-of-the-box','THE ART OF THE BOX','#27324f','#ffd42f',66),('hyrule-historia','HYRULE HISTORIA','#4a7a3c','#fff0d0',66),('ultimate-history','THE ULTIMATE HISTORY OF VIDEO GAMES','#ece2cc','#1a1030',42),('gb-box-art','GAME BOY: THE BOX ART COLLECTION','#7b7f8c','#fff',44),('trigger-happy','TRIGGER HAPPY','#d9744a','#1a1030',72),('mario-encyclopedia','SUPER MARIO ENCYCLOPEDIA','#b3262a','#fff0d0',52)]
off=[30,0,64,14,48,0,36,70,10]; ht=[88,92,82,96,90,86,92,84,96]
P['16-book-stack']=f'''<body style="background:#efe6d6">
{T(60,58,880,'9 books that belong on a gamer’s coffee table','font-family:Abril;font-size:86px;line-height:1.02')}
<div class="a" style="left:60px;top:430px;width:880px">{''.join(f'<div style="margin-left:{o}px;width:{800-(o//3)}px;height:{q}px;background:linear-gradient(180deg,#ffffff30,transparent 18%,transparent 80%,#00000035),{c};color:{k};font-family:Anton;font-size:{f}px;line-height:{q}px;padding-left:34px;border-radius:5px 3px 3px 5px;white-space:nowrap;box-shadow:0 5px 6px #0003">{t}</div>' for (i,t,c,k,f),o,q in zip(bk,off,ht) if S[i]['type']=='Books')}</div>
<div class="a" style="left:0;top:1238px;width:1000px;height:262px;background:#8a5a3c"></div>
{T(60,1270,880,'Spines drawn by us. Real covers and shops on the site.','font-size:29px;color:#fff0d0;font-weight:600')}
{foot(True,cta='46 gaming books')}'''

# 17 wishlist
P['17-wishlist']=f'''<body style="background:#8ecbd0"><div class="a" style="left:75px;top:70px;width:850px;height:1250px;background:#fffef8;background-image:linear-gradient(#8ecbd088 3px,transparent 3px);background-size:100% 82px;background-position:0 34px;box-shadow:0 20px 40px #0004;transform:rotate(-1.4deg)"></div>
<div class="a" style="left:190px;top:70px;width:5px;height:1240px;background:#ee3a2466;transform:rotate(-1.4deg)"></div>
{T(225,118,680,'Dear everyone,<br>this is what I<br>actually want.','font-family:Caveat;font-size:112px;line-height:1.02;color:#1d2f86;transform:rotate(-1.4deg)')}
<div class="a" style="left:228px;top:535px;width:660px;font-family:Caveat;font-size:62px;line-height:82px;color:#1a1030;transform:rotate(-1.4deg)">1. The LEGO PlayStation<br>2. A retro keyboard<br>3. That Pac-Man watch<br>4. Warp pipe mug<br>5. NOT socks</div>
<div class="a" style="left:225px;top:1000px;width:650px;background:{YEL};padding:28px 32px;font-size:37px;line-height:1.35;font-weight:700;transform:rotate(-1.4deg)">Heart the gifts you like, then send one link. No account, no app.</div>
{T(232,1222,640,'Free gamer wishlist maker','font-size:31px;transform:rotate(-1.4deg);color:#ee3a24','mono')}
{foot(cta='Build yours')}'''
for i in('lego-playstation','retro-keyboard','casio-f91-pac-man','warp-pipe-mug'): assert i in S

# 18 nintendo consoles
nn=[('c-05','NES'),('c-13','Super Nintendo'),('c-22','Nintendo 64'),('c-28','GameCube'),('c-34','Wii')]
mx=now('c-05')
P['18-nintendo-got-cheaper']=f'''<body style="background:#e4e0d8">
<div class="a" style="left:0;top:0;width:1000px;height:310px;background:#1a1030"></div>
{T(60,52,880,'Nintendo consoles kept getting cheaper','font-size:104px;color:#fff0d0','anton')}
{T(60,345,880,'US launch price in today’s money','font-size:31px','mono')}
<div class="a" style="left:60px;top:1235px;width:880px;height:6px;background:#1a1030"></div>
{''.join(f'<div class="a" style="left:{60+n*180}px;top:{1235-round(760*now(c)/mx)}px;width:160px;height:{round(760*now(c)/mx)}px;background:{["#8f8a80","#8b7bc4","#3f7d57","#5b4aa0","#ee3a24"][n]};color:#fff;font-family:Anton;font-size:66px;text-align:center;padding-top:10px">${now(c)}</div><div class="a" style="left:{50+n*180}px;top:1254px;width:180px;text-align:center;font-weight:800;font-size:26px;line-height:1.25">{t}<br><span style="font-weight:600;color:#5b5470">{H[c]["year"]}</span></div>' for n,(c,t) in enumerate(nn))}
{T(480,440,460,'…until the Wii.','font-family:Caveat;font-size:76px;color:#ee3a24;text-align:right;transform:rotate(-4deg)')}
{foot(cta='US CPI, Nov 2026')}'''

# 19 valentines
va=[('etsy-led-sign','Their gamertag in lights','Made to order, so do this one first'),('huzzle-master-sword','A sword to pull from a pedestal','Metal puzzle, pocket-sized'),('ocarina','An ocarina, and one learned song','The songs are written out for them'),('etsy-coasters','Coasters with both your names','Many Etsy sellers will add them'),('zelda-chess','A Zelda chess set','For staying in'),('mario-mushroom-light','A mushroom bedside light','Small, warm, very sweet')]
P['19-valentines']=f'''<body style="background:#ffc9d2">
<div class="a" style="left:46px;top:46px;right:46px;bottom:150px;border:6px solid #b3123a"></div>
<svg class="a" style="left:395px;top:86px" width="210" height="180" viewBox="0 0 7 6" shape-rendering="crispEdges"><path fill="#b3123a" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/><path fill="#fff" d="M1 1h1v1H1z"/></svg>
{T(80,292,840,'Valentine’s gifts for a gamer','font-family:Abril;font-size:112px;line-height:1;color:#b3123a;text-align:center')}
{T(120,540,760,rows(va,'border-top:3px solid #b3123a',num=False,sz=41,sub=29,gap=17,c2='#7d3a4b'),'color:#4a0a1c')}
{foot(cta='Sweet, not cheesy',col='#4a0a1c')}'''

# 20 gamertag neon
P['20-gamertag-sign']=f'''<body style="background:#2b2a33;background-image:repeating-linear-gradient(0deg,#00000030 0 4px,transparent 4px 88px),repeating-linear-gradient(90deg,#00000022 0 4px,transparent 4px 200px)">
<div class="a" style="left:0;top:130px;width:1000px;height:640px;background:radial-gradient(ellipse,#ff7a3a66,transparent 66%)"></div>
{T(30,235,940,'Player','font-family:Caveat;font-size:270px;line-height:1;text-align:center;color:#fff1e2;text-shadow:0 0 12px #ff7a3a,0 0 40px #ff7a3a,0 0 90px #ff7a3a')}
{T(30,470,940,'One','font-family:Caveat;font-size:270px;line-height:1;text-align:center;color:#e9fbff;text-shadow:0 0 12px #37c8ff,0 0 40px #37c8ff,0 0 90px #37c8ff')}
<div class="a" style="left:0;top:840px;width:1000px;height:660px;background:#fff0d0"></div>
{T(60,884,880,'Put their gamertag on the wall','font-size:104px','anton')}
{T(60,1148,880,'Personalized gamer LED signs, made to order by Etsy makers. Allow time for delivery.','font-size:38px;line-height:1.4;font-weight:600')}
{T(60,1290,880,'Example lettering drawn by us. Styles vary by maker.','font-size:26px;color:#6a6476;font-weight:500')}
{foot(cta='Personalized gifts')}'''
assert 'etsy-led-sign' in S

# 21 bingo
bg=['Blew on a cartridge','Drew your own map','Ran out of AA batteries','Two-player on one couch','Rented a game on Friday','Lost a memory card','Called a tip line','Hid from your bedtime','FREE<br>SPACE','Saved with a password','Held the pad up for signal','Read the manual first','Unplugged the house phone','Got player two’s bad controller','Left it on pause all night','Swapped games at school']
bg[10]='Leaned into the corners'; bg[12]='Wrote a cheat code down'
P['21-90s-bingo']=f'''<body style="background:#00a19a"><div class="a" style="left:-80px;top:-80px;width:420px;height:420px;background:#ff5fa2;border-radius:50%"></div><div class="a" style="right:-60px;top:120px;width:0;height:0;border-left:170px solid transparent;border-right:170px solid transparent;border-bottom:290px solid #ffd42f"></div>
{T(60,64,880,'90s gamer bingo','font-family:Bungee;font-size:134px;line-height:.98;color:#fff;text-shadow:8px 8px 0 #1a1030')}
<div class="a" style="left:50px;top:392px;width:900px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;background:#1a1030;padding:12px">{''.join(f'<div style="background:{YEL if "FREE" in t else "#fffdf6"};height:212px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;font-size:33px;line-height:1.16;padding:10px">{t}</div>' for t in bg)}</div>
{T(50,1312,900,'Save it. Send it to player two.','font-size:34px;color:#fff;text-align:center;font-weight:800')}
{foot(True,cta='How many did you get?')}'''
if __name__=='__main__':
    from playwright.sync_api import sync_playwright
    only=sys.argv[1:]
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1000,'height':1500})
        for k,v in P.items():
            if only and not any(k.startswith(o) for o in only): continue
            f=f'/home/claude/pins/src/{k}.html'; open(f,'w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style>'+v)
            pg.goto('file://'+f); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(120)
            bad=pg.evaluate("[...document.querySelectorAll('div')].filter(e=>e.scrollWidth>e.clientWidth+2&&e.children.length<3&&e.innerText).map(e=>e.innerText.slice(0,40)+' '+e.scrollWidth+'>'+e.clientWidth)")
            if bad: print(k,bad)
            pg.screenshot(path=f'/home/claude/pins/out/{k}.png')
        b.close()
    from PIL import Image
    import glob
    fs=sorted(glob.glob('/home/claude/pins/out/*.png'))
    for s in range(0,len(fs),6):
        W=Image.new('RGB',(1560,1560),'#999')
        for n,x in enumerate(fs[s:s+6]):
            im=Image.open(x).convert('RGB').resize((510,765),Image.LANCZOS); W.paste(im,(n%3*520,n//3*780))
        W.save(f'/home/claude/pins/t/c{s//6}.png')
