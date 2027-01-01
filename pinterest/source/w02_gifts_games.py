# Week of 11 January 2027: gift pins for women buying for a gamer (de, br, mx) and "most expensive games" pins (en, de, br, mx)
# Game prices come only from US releases with a source (status documented or verified) in data/catalogue.json.
import os,sys,json,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pins import *
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','2027-w02')
C=json.load(open(os.environ.get('CAT','/tmp/c_main.json')))['games']; G={}
for x in C:
    for r in x['releases']:
        if r['region']=='US' and r.get('amount') and r['status'] in('documented','verified'):
            y=str(r['date'])[:4]
            if y in CPI['annual']: G[x['id']]=(x['title'],x['platform'],int(y),r['amount'],round(r['amount']*CPI['target']['value']/CPI['annual'][y]))
PL={'nes':'NES','snes':'SNES','genesis':'Mega Drive','n64':'N64','ps1':'PlayStation','sms':'Master System','xbox':'Xbox','saturn':'Saturn','gg':'Game Gear'}
known=['mortal-kombat-snes','killer-instinct-snes','street-fighter-ii-turbo-snes','sonic-and-knuckles-mega-drive','donkey-kong-country-snes','super-mario-64-n64','goldeneye-007-n64','final-fantasy-vii-ps1']
known.sort(key=lambda i:-G[i][4])
top90=sorted([i for i in G if 1990<=G[i][2]<=1999],key=lambda i:-G[i][4])[:8]
sega=max((i for i in G if G[i][1] in('genesis','sms','gg','saturn','dc')),key=lambda i:G[i][4]); assert sega=='virtua-racing-mega-drive'
assert top90[0]=='action-52-nes' and G['action-52-nes'][3]==199==H['c-22']['origUSD']
ok=lambda *a:[S[i] for i in a]
ok('etsy-led-sign','huzzle-master-sword','ocarina','etsy-coasters','zelda-chess','mario-mushroom-light','nes-coasters','gb-heat-mug','zelda-uno','gamebit-screwdrivers','etsy-teardown-art','ps2-hdmi','etsy-cart-stand','micro-player','retro-receiver','hyperkin-captain-n64','evoretro-box-protectors','casio-calculator-pac-man','tiny-arcade-atari','huzzle-triforce','etsy-shadow-box')
M={'en':lambda v:f'${v}','de':lambda v:f'{v} $','br':lambda v:f'US$ {v}','mx':lambda v:f'US${v}'}
L={
'de':dict(
 val=('Valentinstag: Geschenke für Gamer',[('Sein Gamertag als Leuchtschild','Wird für ihn angefertigt, also früh bestellen'),('Ein Schwert zum Herausziehen','Metallpuzzle, passt in die Hosentasche'),('Eine Okarina, die man spielen kann','Die Zelda-Lieder liegen als Noten bei'),('Untersetzer mit euren Namen','Viele Etsy-Shops gravieren sie'),('Ein Zelda-Schachspiel','Für einen Abend zu zweit'),('Eine Pilzlampe fürs Bett','Klein, warm und ziemlich süß')],'Süß, nicht kitschig'),
 ph=('Gamer-Mann: das Wörterbuch','Er sagt','Du schenkst',[('„Das ist doch nur ein Regal.“','Ständer für seine Module'),('„Das repariere ich irgendwann.“','Schraubendreher für Konsolen'),('„Kaffee? Gleich, nur speichern.“','Game-Boy-Tasse, die aufleuchtet'),('„So was baut heute keiner mehr.“','Ein Game Boy, zerlegt im Rahmen'),('„Die läuft noch, weißt du?“','PS2-Adapter für euren Fernseher')],'Geschenke für ihn'),
 buy=('Was schenke ich meinem Gamer?','Nimm das, wovon er ständig redet.',[('Zelda','Das Schachspiel für Sammler'),('Super Mario','Die kleine Pilzlampe'),('Pac-Man','Ein Mini-Automat, der läuft'),('Sein Game Boy','Die Tasse, die aufleuchtet'),('„Meine alten Konsolen“','Ein Bluetooth-Empfänger dafür')],'Geschenkideen für ihn'),
 cou=('Gutscheine von Spieler 2','Kosten nichts, schlagen jede Pralinenschachtel',['Ein ganzer Abend ohne Pause','Ich spiele mit. Richtig.','Snacks mitten im Endkampf','Du erklärst, ich höre zu','Frühstück nach langer Nacht'],'Dazu ein Geschenk?'),
 forty=('Wird er 2027 vierzig?','Da war er ungefähr 9.','Drei Geschenke, bei denen er still wird',[('Ein neuer N64-Controller','Für die Konsole vom Dachboden'),('Hüllen für seine Spielekartons','Damit die Pappe nicht weiter leidet'),('Untersetzer in Modul-Form','Kaffee ja, Ränder nein')],'Nintendo-64-Geschenke'),
 five=('5 kleine Geschenke für deinen Gamer-Freund','Nichts davon braucht ein Ladekabel.',[('Eine spielbare Okarina','Mit den Liedern aus Ocarina of Time'),('UNO im Zelda-Look','Der nächste Spieleabend steht'),('Untersetzer in Modul-Form','Wird jeden Tag benutzt'),('Game-Boy-Tasse','Der Bildschirm leuchtet, sobald es heiß wird'),('Triforce-Puzzle aus Metall','Hält ihn einen Abend beschäftigt')],'Mehr Ideen'),
 top=('So teuer waren deine Spiele','US-Preis zum Start, in heutigem Geld'),t90=('Die teuersten Spiele der 90er','Aus unserem Archiv. US-Preis, heutiges Geld'),
 a52=('Ein NES-Spiel für 199 $','ACTION 52','USA, 1992','DAMALS','HEUTE','So viel kostete vier Jahre später ein ganzes Nintendo 64.','52 Spiele drin'),
 seg=('Das teuerste Sega-Spiel in unserem Archiv','Mega Drive, USA 1994','Ladenpreis damals','in heutigem Geld'),cpi='US-Inflation, Nov. 2026'),
'br':dict(
 val=('Presentes para namorado gamer',[('O nick dele em luz de LED','Feito sob encomenda, peça com antecedência'),('Uma espada para tirar da base','Quebra-cabeça de metal, cabe no bolso'),('Uma ocarina que toca de verdade','Vem com as músicas de Zelda'),('Porta-copos com os dois nomes','Muitas lojas da Etsy gravam'),('Um xadrez do Zelda','Para uma noite a dois'),('Um abajur de cogumelo','Pequeno, quentinho e fofo')],'Fofo, sem ser brega'),
 ph=('Dicionário do marido gamer','Ele diz','Você dá',[('“É só uma prateleira.”','Suporte para os cartuchos'),('“Um dia eu conserto.”','Chaves para abrir consoles'),('“Café? Já vou, só salvar.”','Caneca de Game Boy que acende'),('“Hoje não fazem mais assim.”','Um Game Boy desmontado no quadro'),('“Ainda funciona, sabia?”','Adaptador de PS2 para a TV')],'Presentes para ele'),
 buy=('O que dar para o namorado gamer?','Escolha aquilo de que ele não para de falar.',[('Zelda','O xadrez de colecionador'),('Super Mario','O abajur de cogumelo'),('Pac-Man','Um mini fliperama que funciona'),('O Game Boy dele','A caneca que acende'),('“Meus consoles antigos”','Um receptor Bluetooth para eles')],'Ideias de presente'),
 cou=('Vales do player 2','Não custam nada e ganham de qualquer bombom',['Uma noite inteira sem pausar','Eu jogo junto. De verdade.','Lanche no meio do chefão','Você explica, eu escuto','Café da manhã depois da maratona'],'E um presente junto?'),
 forty=('Ele faz 40 em 2027?','Ele tinha uns 9 anos.','Três presentes que deixam ele sem palavras',[('Um controle novo de N64','Para o console que está no armário'),('Capas para as caixas dos jogos','O papelão para de amassar'),('Porta-copos em forma de fita','Café sim, mancha não')],'Presentes de Nintendo 64'),
 five=('5 presentinhos para namorado gamer','Nenhum deles precisa de carregador.',[('Uma ocarina que toca','Com as músicas de Ocarina of Time'),('UNO do Zelda','A próxima noite de jogos está pronta'),('Porta-copos em forma de fita','Para usar todo dia'),('Caneca de Game Boy','A tela acende quando esquenta'),('Quebra-cabeça da Triforce','Distração para uma noite inteira')],'Mais ideias'),
 top=('Quanto custavam seus jogos favoritos','Preço nos EUA, em dinheiro de hoje'),t90=('Os jogos mais caros dos anos 90','Do nosso arquivo. Preço nos EUA, dinheiro de hoje'),
 a52=('Uma fita de NES por US$ 199','ACTION 52','EUA, 1992','NA ÉPOCA','HOJE','O mesmo preço de um Nintendo 64 inteiro, quatro anos depois.','52 jogos em uma'),
 seg=('O jogo de Sega mais caro do nosso arquivo','Mega Drive, EUA, 1994','preço na loja','em dinheiro de hoje'),cpi='Inflação dos EUA, nov. 2026'),
'mx':dict(
 val=('Regalos de San Valentín para gamers',[('Su gamertag en luces LED','Se hace sobre pedido, encárgalo ya'),('Una espada para sacar de su base','Rompecabezas de metal, cabe en la bolsa'),('Una ocarina que sí se toca','Trae las canciones de Zelda'),('Portavasos con sus dos nombres','Muchas tiendas de Etsy los graban'),('Un ajedrez de Zelda','Para una noche en casa'),('Una lamparita de hongo','Chiquita, cálida y muy tierna')],'Tierno, no cursi'),
 ph=('Diccionario del esposo gamer','Él dice','Tú le regalas',[('“Es nomás una repisa.”','Bases para sus cartuchos'),('“Un día la arreglo.”','Desarmadores para consolas'),('“¿Café? Voy, nomás guardo.”','Taza de Game Boy que se enciende'),('“Ya no las hacen así.”','Un Game Boy desarmado en cuadro'),('“Todavía sirve, ¿eh?”','Adaptador de PS2 para la tele')],'Regalos para él'),
 buy=('¿Qué le regalo a mi novio gamer?','Elige eso de lo que no deja de hablar.',[('Zelda','El ajedrez de colección'),('Super Mario','La lamparita de hongo'),('Pac-Man','Una mini maquinita que funciona'),('Su Game Boy','La taza que se enciende'),('“Mis consolas viejitas”','Un receptor Bluetooth para ellas')],'Ideas de regalo'),
 cou=('Vales de amor del player 2','Gratis, y le ganan a cualquier chocolate',['Una noche entera sin pausa','Juego contigo. En serio.','Botana a media pelea final','Tú me explicas, yo escucho','Desayuno después del desvelo'],'¿Y un regalo?'),
 forty=('¿Cumple 40 en 2027?','Tenía como 9 años.','Tres regalos que lo van a dejar mudo',[('Un control nuevo de N64','Para la consola que está guardada'),('Fundas para las cajas de sus juegos','Para que ya no se aplasten'),('Portavasos de cartucho','Café sí, manchas no')],'Regalos de Nintendo 64'),
 five=('5 regalitos para tu novio gamer','Ninguno necesita cargador.',[('Una ocarina que sí se toca','Con las canciones de Ocarina of Time'),('UNO de Zelda','La próxima noche de juegos, lista'),('Portavasos de cartucho','Para usar diario'),('Taza de Game Boy','La pantalla se enciende con el calor'),('Rompecabezas de la Trifuerza','Lo entretiene toda una noche')],'Más ideas'),
 top=('Lo que costaban tus juegos favoritos','Precio en EE. UU., en dinero de hoy'),t90=('Los juegos más caros de los 90','De nuestro archivo. Precio en EE. UU., dinero de hoy'),
 a52=('Un juego de NES por US$199','ACTION 52','EE. UU., 1992','ANTES','HOY','Lo mismo que costó un Nintendo 64 completo cuatro años después.','52 juegos en uno'),
 seg=('El juego de Sega más caro de nuestro archivo','Genesis, EE. UU., 1994','precio en tienda','en dinero de hoy'),cpi='Inflación de EE. UU., nov. 2026'),
'en':dict(top=('What your favorite games really cost','US launch price in today’s money'),t90=('The most expensive games of the 90s','From our archive. US prices, today’s money'),
 a52=('One NES game cost $199','ACTION 52','US, 1992','THEN','NOW','The same price as a whole Nintendo 64 four years later.','52 games in one'),
 seg=('The most expensive Sega game in our archive','Genesis, US, 1994','in the store','in today’s money'),cpi='US CPI, Nov 2026')}
Q={}
plain=lambda s:re.sub('<[^>]+>','',s)
def fs(t,big,n): return round(big*min(1,(n/len(plain(t)))**.5))
def bars(ids,k,title,sub,bg,dark,hi,cpi,tc):
    m=max(G[i][4] for i in ids); o=''
    for n,i in enumerate(ids):
        t,p,y,a,v=G[i]; t={'Street Fighter II Turbo':'Street Fighter II Turbo','Advanced Dungeons & Dragons: Pool of Radiance':'AD&D: Pool of Radiance'}.get(t,t)
        pl=PL[p] if not(k in('en','mx') and p=='genesis') else 'Genesis'
        amt=(f'{a:.2f}' if a%1 else f'{a:.0f}'); amt=amt.replace('.',',') if k in('de','br') else amt
        o+=f'<div style="height:112px;border-top:3px solid {dark}33;position:relative"><div style="position:absolute;left:0;top:10px;font-size:31px;font-weight:800;color:{dark};white-space:nowrap">{t} <span style="font-weight:600;font-size:24px;opacity:.72">{pl} {y}, {M[k](amt)}</span></div><div style="position:absolute;left:0;top:53px;height:50px;width:{max(200,round(880*v/m))}px;background:{hi if n==0 else dark};color:{"#fff" if n==0 else bg};font-family:Anton;font-size:38px;line-height:49px;text-align:right;padding-right:14px;white-space:nowrap">{M[k](v)}</div></div>'
    return f'''<body style="background:{bg}">{T(60,52,880,title,f"font-size:{fs(title,98,31)}px;line-height:1.14;color:{tc}","anton")}{T(60,318,880,sub,'font-size:27px;color:'+dark+';white-space:nowrap','mono')}<div class="a" style="left:60px;top:385px;width:880px">{o}</div>{foot(dark!=INK,cta=cpi)}'''
for k,l in L.items():
    q={}
    q['top']=bars(known,k,*l['top'],'#ffd42f',INK,RED,l['cpi'],INK)
    q['top90']=bars(top90,k,*l['t90'],'#1f2a5c','#fff0d0',RED,l['cpi'],'#ffd42f')
    a=l['a52']; now_=G['action-52-nes'][4]
    q['action52']=f'''<body style="background:#1d5c63">{T(60,56,880,a[0],f"font-size:{fs(a[0],132,23)}px;color:#fff;line-height:1.12","anton")}
{img('c-05','left:70px;top:345px;width:860px;filter:drop-shadow(0 26px 18px #0007)')}
{receipt(110,790,780,ln(a[1],a[2])+f'<div style="font-size:30px">{a[6]}</div>'+HR+ln(a[3],M[k](199))+ln(a[4],M[k](now_),'font-size:72px;line-height:1.25;color:#ee3a24')+HR+f'<div style="font-size:28px;line-height:1.4">{a[5]}</div>',-2,40)}
{wm(True)}<div class="a mono" style="right:60px;bottom:60px;font-size:25px;color:#fff">{l['cpi']}</div>'''
    s=l['seg']; v=G[sega]; amt='99,95' if k in('de','br') else '99.95'
    q['sega']=f'''<body style="background:#0f4fd6"><div class="a dots" style="inset:0;opacity:.35"></div>{T(60,56,880,s[0],f"font-size:{fs(s[0],118,34)}px;color:#fff;line-height:1.14","anton")}
<div class="a" style="left:95px;top:490px;width:810px;height:770px;background:#fffdf6;border:8px solid {INK};border-radius:26px;transform:rotate(-3deg);box-shadow:18px 18px 0 {INK}"></div>
<div class="a" style="left:455px;top:520px;width:70px;height:70px;border-radius:50%;background:#0f4fd6;border:8px solid {INK};transform:rotate(-3deg)"></div>
<div class="a" style="left:110px;top:620px;width:780px;text-align:center;transform:rotate(-3deg)"><div class="anton" style="font-size:96px">Virtua Racing</div><div class="mono" style="font-size:30px;margin-top:8px">{s[1]}</div>
<div style="font-size:64px;font-weight:800;margin-top:34px;color:#5b5470">{M[k](amt)}</div><div style="font-size:30px;font-weight:700;color:#5b5470">{s[2]}</div>
<div class="anton" style="font-size:190px;color:{RED};line-height:1.16;margin-top:10px;white-space:nowrap">{M[k](v[4])}</div><div style="font-size:34px;font-weight:800">{s[3]}</div></div>{foot(True,cta=l['cpi'])}'''
    if k!='en':
        t,it,c=l['val']
        q['valentine' if k!='br' else 'namorado']=f'''<body style="background:#ffc9d2"><div class="a" style="left:46px;top:46px;right:46px;bottom:150px;border:6px solid #b3123a"></div>
<svg class="a" style="left:412px;top:84px" width="176" height="150" viewBox="0 0 7 6" shape-rendering="crispEdges"><path fill="#b3123a" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/><path fill="#fff" d="M1 1h1v1H1z"/></svg>
{T(80,258,840,t,f'font-family:Abril;font-size:{fs(t,96,21)}px;line-height:1.06;color:#b3123a;text-align:center')}
{T(110,505,780,rows([(None,x,y) for x,y in it],'border-top:3px solid #b3123a',num=False,sz=39,sub=28,gap=17,c2='#7d3a4b'),'color:#4a0a1c')}{foot(cta=c,col='#4a0a1c')}'''
        t,h1,h2,tr,c=l['ph']
        q['phrasebook']=f'''<body style="background:#f7d9c4">{T(60,58,880,t,f'font-family:Alfa;font-size:{fs(t,94,24)}px;line-height:1.08;color:#7a1f3d')}
<div class="a" style="left:60px;top:330px;width:880px;display:flex;justify-content:space-between;font-size:30px;font-family:SpaceM;font-weight:700"><span>{h1}</span><span>{h2}</span></div>
<div class="a" style="left:60px;top:400px;width:880px">{''.join(f'<div style="height:178px;position:relative"><div style="position:absolute;left:0;top:0;background:#fffdf6;border-radius:30px 30px 30px 4px;padding:18px 28px;font-size:36px;font-weight:700;line-height:1.2;white-space:nowrap">{x}</div><div style="position:absolute;right:0;top:82px;background:#7a1f3d;color:#fff0d0;border-radius:30px 30px 4px 30px;padding:16px 28px;font-size:34px;font-weight:700;white-space:nowrap">{y}</div></div>' for x,y in tr)}</div>{foot(cta=c)}'''
        t,s2,by,c=l['buy']
        q['whattobuy']=f'''<body style="background:#fffdf6"><div class="a" style="left:0;top:0;width:1000px;height:500px;background:#2743d2"></div>{T(60,52,880,t,f"font-size:{fs(t,122,29)}px;color:#fff;line-height:1.14","anton")}
{T(60,385,880,s2,'font-size:36px;font-weight:700;color:#ffd42f')}<div class="a" style="left:60px;top:530px;width:880px">{''.join(f'<div style="height:160px;border-bottom:4px solid #1a1030;padding-top:30px"><div class="anton" style="font-size:52px;color:#ee3a24;line-height:1.05">{x}</div><div style="font-size:36px;font-weight:700;margin-top:8px">{y}</div></div>' for x,y in by)}</div>{foot(cta=c)}'''
        t,s2,co,c=l['cou']
        q['coupons']=f'''<body style="background:#33091d"><div class="a" style="left:60px;top:60px;width:880px;height:1270px;background:#fff0d0"></div><div class="a" style="left:82px;top:82px;width:836px;height:1226px;border:4px dashed #b3123a"></div>
{T(120,140,760,t,f'font-family:Alfa;font-size:{fs(t,98,20)}px;line-height:1.08;color:#b3123a;text-align:center')}{T(120,410,760,s2,'font-size:32px;font-weight:700;text-align:center;line-height:1.3')}
<div class="a" style="left:130px;top:535px;width:740px">{''.join(f'<div style="height:138px;margin-bottom:13px;border:4px solid #1a1030;background:{col};display:flex;align-items:center;gap:26px;padding:0 26px;font-size:36px;font-weight:800;line-height:1.2"><span style="font-family:PS2P;font-size:32px;color:#b3123a;font-weight:400">x1</span>{x}</div>' for x,col in zip(co,['#ffd42f','#ffc9d2','#bfe3d6','#cfc7ef','#ffd42f']))}</div>{foot(True,cta=c)}'''
        t,s2,s3,it,c=l['forty']
        q['turning40']=f'''<body style="background:#f2b705">{T(60,56,880,t,f"font-size:{fs(t,122,24)}px;line-height:1.14","anton")}{T(60,350,880,s2,'font-family:Abril;font-size:54px;color:#b3261e')}
{img('c-22','left:40px;top:440px;width:920px;filter:drop-shadow(0 26px 14px #1a103066)')}<div class="a" style="left:0;top:880px;width:1000px;height:620px;background:{INK}"></div>
{T(60,915,880,s3,f'font-family:Abril;font-size:{round(fs(s3,52,34)*(.9 if k=='br' else 1))}px;color:#ffd42f;white-space:nowrap')}{T(60,1000,880,rows([(None,x,y) for x,y in it],'border-top:2px solid #ffffff33',num=False,sz=38,sub=29,gap=15,c2='#cfc7dd'),'color:#fff0d0')}{foot(True,cta=c)}'''
        t,s2,it,c=l['five']
        q['fivegifts']=f'''<body style="background:#f4ede2"><div class="a" style="left:0;top:0;width:1000px;height:430px;background:{RED}"></div>{T(60,56,880,t,f'font-family:Abril;font-size:{fs(t,104,33)}px;line-height:1.06;color:#fff0d0')}
{T(60,458,880,s2,'font-size:32px;font-weight:700;color:#5b5470')}{T(60,525,880,rows([(None,x,y) for x,y in it],'border-top:3px solid #1a1030',sz=39,sub=29,gap=22),'')}{foot(cta=c)}'''
    for n,h in q.items(): Q[f'{k}-{n}']=h
if __name__=='__main__':
    from playwright.sync_api import sync_playwright
    from PIL import Image
    only=sys.argv[1:]
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1000,'height':1500})
        for k,v in Q.items():
            if only and k not in only: continue
            f=f'/home/claude/pins/w2/{k}.html'; open(f,'w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style>'+v)
            pg.goto('file://'+f); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(200)
            bad=pg.evaluate('''()=>{const o=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const t=w.currentNode;if(!t.textContent.trim())continue;const r=document.createRange();r.selectNodeContents(t);const b=r.getBoundingClientRect();if(b.left<40||b.right>962||b.bottom>1475)o.push(t.textContent.slice(0,40)+' '+Math.round(b.left)+'-'+Math.round(b.right))}return o}''')
            if bad: print(k,bad)
            pg.screenshot(path=f'/home/claude/pins/w2/{k}.png'); Image.open(f'/home/claude/pins/w2/{k}.png').convert('RGB').save(f'{OUT}/{k}.jpg',quality=93,subsampling=0)
        b.close()
    print(len(Q)); print([(G[i][0],G[i][2],G[i][3],G[i][4]) for i in top90]); print([(G[i][0],G[i][4]) for i in known])
