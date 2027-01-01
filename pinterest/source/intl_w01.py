# German, Brazilian and Mexican pins, week 1 (1-10 January 2027). Needs pins.py beside it.
# python3 intl_w01.py  -> ../2027-w01-intl/*.jpg, intl_w01.json
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pins import *
from pins import P as _EN
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','2027-w01-intl')
L={
'de':dict(m=lambda v:f'{v} $',dec=',',us='US-Preis zum Start',now='HEUTIGES GELD',cpi='US-Inflation, Nov. 2026',
 arch='DAS PREISARCHIV',n64='Das Nintendo 64 war <span style="color:#ee3a24">teurer</span>, als du denkst',
 ps='Was die PlayStation 1995 kostete',launch='Start, 1995',then='DAMALS',nowr='HEUTE',psn='US-Preis, mit US-Inflation bis Nov. 2026 umgerechnet. Ohne Spiele.',pscta='War das günstig?',
 kid='Was hat deine Kindheit gekostet?',kid1='EIN 90ER-KIND',kidn='US-Startpreise, mit Inflation bis Nov. 2026. Ohne Spiele, ohne Batterien.',kidb='Anklicken, was du hattest. Kassenbon holen.',free='Gratis, auf Englisch',
 own='Wie viele davon hattest du?',ownb='Zähl nach und schau, was sie gekostet haben.',
 room='Checkliste: Retro-Gaming-Zimmer',rooms='10 Dinge, die es gemütlich machen',
 ck=['Röhrenfernseher oder guter Scaler','Warme Lampen statt Deckenlicht','Module offen zeigen, nicht verstecken','Ein gerahmtes Bild, nicht zehn','Ein Regal für die Lieblingskonsolen','Kabel beschriften und verstecken','Ein bequemer Sessel','Immer ein zweiter Controller','Ein Korb für die Anleitungen','Ein Teil, das dich zum Lachen bringt'],roomcta='Ideen fürs Zimmer',
 bingo='90er Gamer-Bingo',bi=['Ins Modul gepustet','Eigene Karte gemalt','Batterien leer, mitten im Level','Zu zweit auf dem Sofa','Spiel aus der Videothek geholt','Memory Card verloren','Cheats aus dem Heft abge&shy;schrieben','Heimlich unter der Decke gezockt','Passwort falsch notiert','Pokémon per Link&shy;kabel getauscht','In die Kurve gelehnt','Anleitung im Auto gelesen','„Nur noch ein Level“','Den kaputten Controller bekommen','Die ganze Nacht auf Pause','Spiele auf dem Schulhof getauscht'],bib='Merken und an Spieler 2 schicken.',bicta='Wie viele hast du?',
 nin='Nintendo wurde immer günstiger',nins='US-Startpreis in heutigem Geld',wii='… bis zur Wii.',
 hh='Der Game Boy war der günstige',hhs='Handhelds: US-Startpreis, heutiges Geld',
 y97='Vor 30 Jahren hast du das gespielt',y97b='Acht Spiele aus dem Jahr 1997',sf='Lylat Wars (Star Fox 64)',
 vb='Kennst du das rote Ding noch? Preis:',vbn='Virtual Boy, US-Start 1995: {}.<br>So viel wäre das in heutigem Geld.'),
'br':dict(m=lambda v:f'US$ {v}',dec=',',us='PREÇO NOS EUA',now='EM DINHEIRO DE HOJE',cpi='Inflação dos EUA, nov. 2026',
 arch='ARQUIVO DE PREÇOS',n64='O Nintendo 64 era <span style="color:#ee3a24">mais caro</span> do que você lembra',
 ps='Quanto custava um PlayStation em 1995',launch='Lançamento, 1995',then='NA ÉPOCA',nowr='HOJE',psn='Preço nos EUA, corrigido pela inflação americana até nov. 2026. Jogos à parte.',pscta='Era barato?',
 kid='Quanto custou a sua infância?',kid1='CRIANÇA DOS ANOS 90',kidn='Preços de lançamento nos EUA, corrigidos até nov. 2026. Sem jogos e sem pilhas.',kidb='Marque o que você teve. Veja a sua conta.',free='Grátis, em inglês',
 own='Quantos desses você teve?',ownb='Conte e veja quanto eles custavam.',
 room='Checklist: quarto gamer retrô',rooms='10 coisas que fazem a diferença',
 ck=['TV de tubo, ou um bom conversor','Luz quente em vez de luz de teto','Cartuchos à mostra, não na gaveta','Um quadro bonito, não dez','Prateleira para os consoles favoritos','Cabos etiquetados e escondidos','Uma poltrona confortável','Sempre um segundo controle','Uma cesta para os manuais','Um item que faz você sorrir'],roomcta='Ideias de decoração',
 bingo='Bingo gamer dos anos 90',bi=['Soprou a fita','Desenhou o próprio mapa','A pilha acabou no meio da fase','Dois no mesmo sofá','Alugou fita na locadora','Perdeu o memory card','Copiou dica de revista','Jogou escondido de madrugada','Anotou a senha errada','Gastou a mesada em ficha de fliperama','Inclinou o corpo na curva','Leu o manual no carro','“Só mais uma fase”','Ficou com o controle ruim','Deixou no pause a noite toda','Trocou jogo na escola'],bib='Salve e mande para o player 2.',bicta='Quantos você fez?',
 nin='A Nintendo foi ficando mais barata',nins='Preço nos EUA, em dinheiro de hoje',wii='…até o Wii.',
 hh='O Game Boy era o baratinho',hhs='Portáteis: preço nos EUA, dinheiro de hoje',
 y97='Há 30 anos, você jogava isto',y97b='Oito jogos de 1997',sf='Star Fox 64',
 vb='Lembra desse aparelho vermelho?',vbn='Virtual Boy, lançado nos EUA em 1995: {}.<br>Isso é quanto daria em dinheiro de hoje.'),
'mx':dict(m=lambda v:f'US${v}',dec='.',us='PRECIO EN EE. UU.',now='EN DINERO DE HOY',cpi='Inflación de EE. UU., nov. 2026',
 arch='ARCHIVO DE PRECIOS',n64='El Nintendo 64 era <span style="color:#ee3a24">más caro</span> de lo que recuerdas',
 ps='Lo que costaba un PlayStation en 1995',launch='Lanzamiento, 1995',then='ANTES',nowr='HOY',psn='Precio en EE. UU., ajustado por inflación a nov. 2026. Juegos aparte.',pscta='¿Era barato?',
 kid='¿Cuánto costó tu infancia?',kid1='NIÑO DE LOS 90',kidn='Precios de lanzamiento en EE. UU., ajustados a nov. 2026. Sin juegos ni pilas.',kidb='Marca lo que tuviste. Mira tu cuenta.',free='Gratis, en inglés',
 own='¿Cuántas de estas tuviste?',ownb='Cuéntalas y mira cuánto costaban.',
 room='Checklist para tu cuarto gamer retro',rooms='10 cosas que hacen la diferencia',
 ck=['Tele de bulbos, o un buen escalador','Luz cálida en vez de la del techo','Cartuchos a la vista, no en el cajón','Un cuadro padre, no diez','Repisa para tus consolas favoritas','Cables etiquetados y escondidos','Un sillón cómodo','Siempre un segundo control','Una canasta para los manuales','Algo que te saque una sonrisa'],roomcta='Ideas de decoración',
 bingo='Bingo gamer de los 90',bi=['Le soplaste al cartucho','Dibujaste tu propio mapa','Se acabaron las pilas a medio nivel','Dos en el mismo sillón','Rentaste un juego el viernes','Perdiste la memory card','Copiaste trucos de una revista','Jugaste a escondidas de noche','Anotaste mal la contraseña','Te gastaste todo en las maquinitas','Te inclinaste en la curva','Leíste el manual en el coche','“Nomás un nivel más”','Te tocó el control malo','Lo dejaste en pausa toda la noche','Cambiaste juegos en la escuela'],bib='Guárdalo y mándaselo al player 2.',bicta='¿Cuántas hiciste?',
 nin='Nintendo fue bajando de precio',nins='Precio en EE. UU., en dinero de hoy',wii='…hasta el Wii.',
 hh='El Game Boy era el barato',hhs='Portátiles: precio en EE. UU., dinero de hoy',
 y97='Hace 30 años<br>jugabas esto',y97b='Ocho juegos de 1997',sf='Star Fox 64',
 vb='¿Te acuerdas de este aparato rojo?',vbn='Virtual Boy, salió en EE. UU. en 1995: {}.<br>Eso costaría en dinero de hoy.')}
Q={}
def fit(t,big,n): return round(big*min(1,(n/len(t))**.55))
import re
plain=lambda s:re.sub('<[^>]+>','',s).replace('&shy;','')
for k,l in L.items():
    M=l['m']
    def W(c,f2=False):
        v=H[c]['origUSD']; s=f'{v:.2f}' if (v%1 or f2) else f'{v:.0f}'; return M(s.replace('.',l['dec']))
    N=lambda c:M(now(c))
    hd=lambda t,big,n,css='':f'font-size:{fit(plain(t),big,n)}px;{css}'
    def cover(c,year,title,bgc,im,cls=''):
        return f'''<body style="background:{bgc}"><div class="a dots" style="inset:640px 0 0 0;opacity:.6"></div>
{T(60,52,880,f'<span>{l["arch"]}</span><span>{year}</span>','display:flex;justify-content:space-between;font-size:30px;border-bottom:6px solid #1a1030;padding-bottom:14px','mono')}
{T(60,124,890,title,hd(title,136,42,'letter-spacing:-1px;line-height:1.1'),'anton')}
{img(c,im)}
<div class="a" style="left:60px;top:1150px;width:415px;height:210px;background:#fff;border:7px solid {INK};transform:rotate(-3deg);padding:18px 24px"><div class="mono" style="font-size:26px;text-transform:uppercase;white-space:nowrap">{l['us']}</div><div class="anton" style="font-size:96px;white-space:nowrap;margin-top:6px">{W(c)}</div></div>
<div class="a" style="right:56px;top:1130px;width:445px;height:240px;background:{RED};border:7px solid {INK};transform:rotate(2.5deg);padding:18px 24px;color:#fff"><div class="mono" style="font-size:28px;white-space:nowrap">{l['now']}</div><div class="anton" style="font-size:118px;white-space:nowrap;margin-top:8px">{N(c)}</div></div>
{foot(cta=l['cpi'])}'''
    Q[k+'-n64']=cover('c-22',1996,l['n64'],YEL,'left:40px;top:725px;width:920px;filter:drop-shadow(0 26px 14px #1a103066)')
    Q[k+'-ps1']=f'''<body style="background:#7d8590">{T(60,56,880,l['ps'],hd(l['ps'],116,32,'color:#fff'),'anton')}
{img('c-20','left:70px;top:385px;width:860px;filter:drop-shadow(0 26px 18px #0007)')}
{receipt(110,800,780,ln('PLAYSTATION','US' if k=='de' else ('EUA' if k=='br' else 'EE. UU.'))+ln(l['launch'],'')+HR+ln(l['then'],W('c-20'))+ln(l['nowr'],N('c-20'),'font-size:64px;line-height:1.3;color:#ee3a24')+HR+f'<div style="font-size:26px;line-height:1.4">{l["psn"]}</div>',-2,40)}
{wm(True)}<div class="a mono" style="right:60px;bottom:60px;font-size:27px;color:#fff">{l['pscta']}</div>'''
    Q[k+'-childhood']=f'''<body style="background:#17646e">{T(60,54,880,l['kid'],hd(l['kid'],114,29,'color:#fff0d0'),'anton')}
{receipt(60,410,650,f'<div style="text-align:center;font-size:36px">{l["kid1"]}</div>'+HR+''.join(ln(H[c]['name'],W(c,True)) for c in kid)+HR+ln(l['then'],M(f'{tw:.2f}'.replace('.',l['dec'])))+ln(l['nowr'],M(tn),'font-size:72px;line-height:1.25;color:#ee3a24')+HR+f'<div style="font-size:25px;line-height:1.4">{l["kidn"]}</div>',-2,33)}
{img('c-23','right:20px;top:440px;width:262px;transform:rotate(6deg);filter:drop-shadow(0 20px 12px #0006)')}
{img('c-11','right:8px;top:810px;width:290px;transform:rotate(-3deg);filter:drop-shadow(0 20px 12px #0006)')}
<div class="a mono" style="left:60px;top:1262px;width:880px;background:{YEL};padding:20px 20px;font-size:31px;text-align:center">{l['kidb']}</div>
{wm(True)}<div class="a mono" style="right:60px;bottom:60px;font-size:27px;color:#fff0d0">{l['free']}</div>'''
    ow=[('c-05','NES'),('c-07','Master System'),('c-11','Game Boy'),('c-14','Game Gear'),('c-18','Saturn'),('c-20','PlayStation'),('c-22','Nintendo 64'),('c-23','Game Boy Color'),('c-26','PlayStation 2'),('c-27','Game Boy Advance'),('c-28','GameCube'),('c-29','Xbox')]
    if k=='br': ow[0],ow[1]=ow[1],ow[0]
    Q[k+'-owned']=f'''<body style="background:{YEL}">{T(50,52,900,l['own'],hd(l['own'],112,27,'text-align:center;line-height:1.12'),'anton')}
<div class="a" style="left:60px;top:322px;width:880px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px">{''.join(f'<div style="background:#fff;border:6px solid {INK};height:216px;position:relative"><i style="position:absolute;right:12px;top:12px;width:36px;height:36px;border:5px solid {INK}"></i><div style="height:158px;display:flex;align-items:center;justify-content:center;padding-right:16px"><img src="file:///home/claude/pins/a/{c}.png" style="max-width:190px;max-height:128px"></div><div style="text-align:center;font-weight:800;font-size:25px;white-space:nowrap">{n}</div></div>' for c,n in ow)}</div>
{T(50,1298,900,l['ownb'],'font-size:34px;font-weight:800;text-align:center')}{foot(cta=l['free'])}'''
    Q[k+'-room']=f'''<body style="background:#23405c;background-image:linear-gradient(#ffffff14 2px,transparent 2px),linear-gradient(90deg,#ffffff14 2px,transparent 2px);background-size:50px 50px;color:#eaf4ff">
<div class="a" style="inset:34px;border:4px solid #eaf4ff"></div>{T(80,78,840,l['room'],hd(l['room'],92,31,'color:#ffd42f;line-height:1.16'),'anton')}
{T(80,335,840,l['rooms'],'font-size:33px','mono')}
<div class="a" style="left:80px;top:438px;width:840px">{''.join(f'<div style="display:flex;align-items:center;gap:26px;height:82px;border-bottom:2px dashed #ffffff55;font-size:36px;font-weight:700;white-space:nowrap"><i style="width:42px;height:42px;border:5px solid #ffd42f;flex:none"></i>{c}</div>' for c in l['ck'])}</div>
{wm(True,'left:80px;bottom:76px;width:330px')}<div class="a mono" style="right:80px;bottom:84px;font-size:27px">{l['roomcta']}</div>'''
    Q[k+'-bingo']=f'''<body style="background:#00a19a"><div class="a" style="left:-80px;top:-80px;width:420px;height:420px;background:#ff5fa2;border-radius:50%"></div><div class="a" style="right:-60px;top:120px;width:0;height:0;border-left:170px solid transparent;border-right:170px solid transparent;border-bottom:290px solid #ffd42f"></div>
{T(50,70,900,l['bingo'],hd(l['bingo'],122,16,'font-family:Bungee;line-height:1.02;color:#fff;text-shadow:7px 7px 0 #1a1030'))}
<div class="a" style="left:50px;top:392px;width:900px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;background:#1a1030;padding:12px">{''.join(f'<div lang="{dict(de="de",br="pt",mx="es")[k]}" style="background:{YEL if i==12 else "#fffdf6"};height:212px;min-width:0;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;font-size:29px;line-height:1.18;padding:8px"><span style="max-width:100%">{t}</span></div>' for i,t in enumerate(l['bi']))}</div>
{T(50,1312,900,l['bib'],'font-size:34px;color:#fff;text-align:center;font-weight:800')}{foot(True,cta=l['bicta'])}'''
    mx=now('c-05')
    Q[k+'-nintendo']=f'''<body style="background:#e4e0d8"><div class="a" style="left:0;top:0;width:1000px;height:310px;background:#1a1030"></div>
{T(60,50,880,l['nin'],hd(l['nin'],96,36,'color:#fff0d0;line-height:1.18'),'anton')}{T(60,345,880,l['nins'],'font-size:31px','mono')}
<div class="a" style="left:60px;top:1235px;width:880px;height:6px;background:#1a1030"></div>
{''.join(f'<div class="a" style="left:{60+n*180}px;top:{1235-round(760*now(c)/mx)}px;width:160px;height:{round(760*now(c)/mx)}px;background:{["#8f8a80","#8b7bc4","#3f7d57","#5b4aa0","#ee3a24"][n]};color:#fff;font-family:Anton;font-size:{58 if k=="de" else 46}px;text-align:center;padding-top:14px;white-space:nowrap">{N(c)}</div><div class="a" style="left:{50+n*180}px;top:1254px;width:180px;text-align:center;font-weight:800;font-size:26px;line-height:1.25">{t}<br><span style="font-weight:600;color:#5b5470">{H[c]["year"]}</span></div>' for n,(c,t) in enumerate(nn))}
{T(480,440,460,l['wii'],'font-family:Caveat;font-size:72px;color:#ee3a24;text-align:right;transform:rotate(-4deg)')}{foot(cta=l['cpi'])}'''
    m2=now(hh[0][0])
    Q[k+'-handhelds']=f'''<body style="background:#fff0d0">{T(60,54,880,l['hh'],hd(l['hh'],112,27),'anton')}{T(60,335,880,l['hhs'],'font-size:29px;white-space:nowrap','mono')}
<div class="a" style="left:60px;top:430px;width:880px">{''.join(f'<div style="height:180px;position:relative;border-top:3px solid #1a1030"><img src="file:///home/claude/pins/a/{c}.png" style="position:absolute;left:0;top:14px;max-width:196px;max-height:150px"><div style="position:absolute;left:220px;top:20px;font-size:32px;font-weight:800;white-space:nowrap">{n} <span style="font-weight:600;color:#6a6476;font-size:27px">{H[c]["year"]}, {W(c)}</span></div><div style="position:absolute;left:220px;top:76px;height:78px;width:{round(655*now(c)/m2)}px;background:{RED if n=="Game Boy" else INK};color:#fff0d0;font-family:Anton;font-size:48px;text-align:right;padding-right:16px;line-height:76px;white-space:nowrap">{N(c)}</div></div>' for c,n in hh)}</div>{foot(cta=l['cpi'])}'''
    g97=['GoldenEye 007','Final Fantasy VII',l['sf'],'Diddy Kong Racing','Tomb Raider II','Crash Bandicoot 2','Turok: Dinosaur Hunter','Castlevania: Symphony of the Night']
    Q[k+'-1997']=f'''<body style="background:#0f7173">{T(50,58,900,l['y97'],'font-family:Alfa;font-size:76px;line-height:1.14;color:#fff0d0;text-align:center')}
<div class="a" style="left:72px;top:292px;width:872px;height:1056px;background:#c9c2b0"></div><div class="a" style="left:60px;top:280px;width:872px;height:1056px;background:#fffdf6"></div><div class="a" style="left:60px;top:280px;width:872px;height:310px;background:#d5282b;color:#fff;font-family:Anton;font-size:250px;line-height:306px;text-align:center">1997</div>
<div class="a" style="left:60px;top:622px;width:872px;text-align:center;font-family:Elite;font-size:41px;line-height:76px;white-space:nowrap">{'<br>'.join(g97)}</div>{T(60,1262,872,l['y97b'],'font-size:30px;font-weight:800;text-align:center;color:#0f7173')}{wm(True)}<div class="a mono" style="right:60px;bottom:60px;font-size:27px;color:#fff0d0">{'auf Englisch' if k=='de' else ('em inglês' if k=='br' else 'en inglés')}</div>'''
    Q[k+'-virtualboy']=f'''<body style="background:#0b0406;color:#ff2a2a;background-image:repeating-linear-gradient(#ff2a2a12 0 3px,transparent 3px 9px)">
{T(60,60,880,l['vb'],'font-family:PS2P;font-size:42px;line-height:1.5')}{T(60,205,900,N('c-19'),f'font-family:Anton;font-size:{310 if k=="de" else 250}px;line-height:1.2;white-space:nowrap')}
{img('c-19','left:250px;top:575px;width:500px;filter:drop-shadow(0 0 60px #ff2a2a88) brightness(1.15)')}
<div class="a" style="left:60px;top:1258px;width:880px;font-size:32px;font-weight:700;color:#ffb9b0;line-height:1.4;text-align:center;background:#0b0406cc;padding:8px">{l['vbn'].format(W('c-19'))}</div>
{wm(True)}<div class="a mono" style="right:60px;bottom:60px;font-size:25px;color:#ffb9b0">{l['cpi']}</div>'''
    if k=='br':
        Q['br-mastersystem']=cover('c-07',1986,'O Master System custava <span style="color:#ee3a24">uma fortuna</span>','#8ecbd0','left:40px;top:640px;width:920px;filter:drop-shadow(0 26px 14px #1a103066)')
    if k=='mx':
        Q['mx-saturn']=f'''<body style="background:{INK}"><div class="a" style="left:0;top:0;width:1000px;height:1500px;background:#c7ccd4;clip-path:polygon(0 0,100% 0,100% 53%,0 63%)"></div>
{T(60,60,880,'1995: ¿Saturn o PlayStation?','font-size:120px','anton')}{img('c-20','left:40px;top:310px;width:580px;filter:drop-shadow(0 20px 12px #0005)')}
{T(480,570,470,N('c-20'),'font-size:136px;color:#ee3a24;text-align:right;white-space:nowrap','anton')}{T(60,600,480,f'PlayStation<br>{W("c-20")} en EE. UU.','font-size:33px;font-weight:800;line-height:1.35')}
{img('c-18','right:14px;top:850px;width:500px;filter:drop-shadow(0 20px 12px #000) brightness(1.35)')}{T(60,1010,480,N('c-18'),'font-size:136px;color:#ffd42f;white-space:nowrap','anton')}
{T(60,1195,560,f'Sega Saturn<br>{W("c-18")} en EE. UU.','font-size:33px;font-weight:800;line-height:1.35;color:#fff0d0')}{T(60,1310,880,'Números grandes: dinero de hoy, con inflación de EE. UU.','font-size:27px;color:#cfc7dd;font-weight:600')}{foot(True,cta='Guárdalo')}'''
    if k=='de':
        e=[('casio-calculator-pac-man','Pac-Man-Uhr mit Rechner','Der Casio-Klassiker'),('tiny-arcade-atari','Mini-Atari am Schlüsselbund','Ein Atari 2600, der wirklich läuft'),('etsy-teardown-art','Zerlegter Game Boy','Beschriftet und gerahmt'),('qa-polybius-hub','USB-Hub „Polybius“','Wie der Automat aus der Legende'),('huzzle-triforce','Triforce-Metallpuzzle','Stufe 5 von 6, wirklich knifflig'),('etsy-shadow-box','Spielszene im Rahmen','Aus Papier, in Schichten')]
        Q['de-geschenke']=f'''<body style="background:#d8c7f2">{T(60,58,880,'Geschenke für Gamer, die schon alles haben','font-family:Alfa;font-size:88px;line-height:1.08')}
<div class="a" style="left:60px;top:410px;width:880px;display:grid;grid-template-columns:1fr 1fr;gap:26px">{''.join(f'<div style="background:#fffdf6;border:5px solid #1a1030;box-shadow:12px 12px 0 #1a1030;height:290px;padding:26px 24px;transform:rotate({r}deg)"><div style="font-family:Alfa;font-size:37px;line-height:1.14">{n}</div><div style="font-size:29px;font-weight:600;margin-top:16px;color:#514a63;line-height:1.3">{t}</div></div>' for (i,n,t),r in zip(e,[-1.2,.8,1,-.8,-.6,1.2]) if S[i])}</div>{foot(cta='Geschenkideen')}'''
if __name__=='__main__':
    from playwright.sync_api import sync_playwright
    from PIL import Image
    only=sys.argv[1:]; os.makedirs(OUT,exist_ok=True)
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1000,'height':1500})
        for k,v in Q.items():
            if only and k not in only: continue
            f=f'/home/claude/pins/intl/{k}.html'; open(f,'w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style>'+v)
            pg.goto('file://'+f); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(200)
            bad=pg.evaluate('''()=>{const o=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const t=w.currentNode;if(!t.textContent.trim())continue;const r=document.createRange();r.selectNodeContents(t);const b=r.getBoundingClientRect();if(b.left<28||b.right>972||b.bottom>1480)o.push(t.textContent.slice(0,30)+' '+Math.round(b.left)+'-'+Math.round(b.right))}return o}''')
            if bad: print(k,bad)
            pg.screenshot(path=f'/home/claude/pins/intl/{k}.png'); Image.open(f'/home/claude/pins/intl/{k}.png').convert('RGB').save(f'{OUT}/{k}.jpg',quality=93,subsampling=0)
        b.close()
    print(len(Q))
