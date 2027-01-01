# Upload file and register rows for w03_planner.py. Nothing is uploaded from here.
import csv,json
from urllib.parse import urlencode
RAW='https://raw.githubusercontent.com/mclovejustice/gameflation/pinterest-pins/pinterest/2027-w03/'
B={'en':'Gifts for Gamer Husbands & Boyfriends','de':'Geschenke für Gamer: Freund & Mann','fr':'Idées Cadeaux pour Copain et Mari Gamer','es':'Regalos para Novio y Esposo Gamer'}
U={'en':('/gift-planner/','/gift-planner/valentines-day/'),'de':('/de/geschenkeplaner/','/de/geschenkeplaner/valentinstag/'),'fr':('/fr/cadeau-gamer/','/fr/cadeau-gamer/saint-valentin/'),'es':('/es/regalos-gamer/','/es/regalos-gamer/san-valentin/')}
C={'en':' We may earn a commission from shop links.','de':' Gameflation erhält für Shop-Links evtl. eine Provision.','fr':' Gameflation peut toucher une commission sur les liens vers les boutiques.','es':' Gameflation puede ganar una comisión por los enlaces a tiendas.'}
D=[
('en-quiz',0,'Gift Ideas for Your Gamer Boyfriend: Which One Is He?','Mario, Zelda, Pokémon or “I have no idea”? Pick the clue that sounds like him and our free planner gives you a main gift, a little extra and one that costs nothing. No gaming knowledge needed.','gifts for gamer boyfriend, gamer boyfriend gift ideas, gifts for gamer husband, gift guide for him'),
('de-quiz',0,'Geschenke für Gamer: Welcher ist dein Mann?','Mario, Zelda, Pokémon oder „keine Ahnung“? Such dir den passenden Hinweis aus. Der kostenlose Planer findet Hauptgeschenk, kleine Zugabe und eine Idee, die nichts kostet.','geschenke für gamer, geschenk für gamer freund, geschenk ideen für gamer, geschenk für mann'),
('fr-quiz',0,'Cadeau gamer : lequel est ton homme ?','Mario, Zelda, Pokémon ou « aucune idée » ? Choisis l’indice qui lui ressemble. Le planificateur gratuit te propose un cadeau principal, un petit plus et une idée qui ne coûte rien.','cadeau gamer, idée cadeau copain gamer, cadeau homme gamer, idée cadeau mari'),
('es-quiz',0,'Regalos para gamer: ¿cuál es tu hombre?','¿Mario, Zelda, Pokémon o «ni idea»? Elige la pista que más le pega. El planificador gratis te da un regalo principal, un detallito y una idea que no cuesta nada.','regalos para novio gamer, regalos gamer, ideas de regalos para novio, regalos para esposo gamer'),
('en-plan',1,'Valentine’s Day Planner for a Gamer Boyfriend or Husband','Five dates and five small jobs, and Valentine’s Day is sorted. The free planner picks the gifts and works out your to-do list.','valentines gifts for gamer boyfriend, valentines day planner, valentines gifts for husband, gamer valentine'),
('de-plan',1,'Valentinstag planen: Geschenk für Gamer-Freund und Mann','Fünf Termine, fünf kleine Aufgaben, und der Valentinstag steht. Der kostenlose Planer sucht die Geschenke aus und rechnet deine Termine aus.','valentinstag geschenk freund, valentinstag geschenk mann, valentinstag geschenk für gamer, valentinstag ideen'),
('fr-plan',1,'Saint-Valentin : le planning cadeau pour ton copain gamer','Cinq dates, cinq petites choses à faire, et la Saint-Valentin est prête. Le planificateur gratuit choisit les cadeaux et calcule tes dates.','cadeau saint valentin homme, cadeau saint valentin gamer, idée cadeau saint valentin copain, saint valentin'),
('es-plan',1,'Plan de San Valentín para tu novio o marido gamer','Cinco fechas, cinco tareas pequeñas y San Valentín queda listo. El planificador gratis elige los regalos y calcula tus fechas.','regalo san valentin novio gamer, regalos san valentin para hombres, san valentin ideas, regalo san valentin'),
('en-coupons',1,'Printable Love Coupons for Your Gamer Boyfriend','One evening of gaming, no questions, no sighing. Six love coupons to print and cut out for free. Tuck them in with a small gift or give them on their own.','love coupons for boyfriend, printable love coupons, valentines diy gifts for boyfriend, gamer boyfriend gifts'),
('de-coupons',1,'Liebes-Gutscheine zum Ausdrucken für deinen Gamer','Ein ganzer Abend Zocken, ohne Fragen, ohne Seufzen. Sechs Liebes-Gutscheine zum kostenlosen Ausdrucken und Ausschneiden. Perfekt als kleine Zugabe.','gutscheine zum ausdrucken, liebesgutscheine, gutscheine für freund, kleines geschenk valentinstag freund'),
('fr-coupons',1,'Bons d’amour à imprimer pour ton copain gamer','Une soirée jeu entière, sans question, sans soupir. Six bons d’amour gratuits à imprimer et à découper, seuls ou avec un petit cadeau.','bons d’amour à imprimer, bon pour amoureux, cadeau diy copain, cadeau saint valentin fait maison'),
('es-coupons',1,'Vales de amor para imprimir: para tu novio gamer','Una noche entera de juego, sin preguntas ni suspiros. Seis vales de amor gratis para imprimir y recortar, solos o con un detallito.','vales de amor para imprimir, vales de amor para novio, regalos hechos a mano para novio, regalo san valentin'),
]
days={'quiz':12,'plan':14,'coupons':16}; tm={'en':'17:00:00','de':'17:30:00','fr':'18:30:00','es':'19:30:00'}
rows=[];reg=[]
for k,v,t,d,kw in D:
    l,x=k.split('-'); u=U[l][v]; assert len(t)<=100 and len(d+C[l])<=500 and len(B[l])<=50
    day=days[x]; rows.append([t,RAW+k+'.jpg',B[l],'',d+C[l],'https://gameflation.com'+u+'?'+urlencode(dict(utm_source='pinterest',utm_medium='social',utm_campaign='2027w02',utm_term='planner-'+l,utm_content='gf-pin-planner-'+k)),f'2027-01-{day}T{tm[l]}',kw])
    reg.append([f'GF-PIN-PLANNER-{k.upper()}',f'2027-01-{day}','Awaiting preview approval','Ready',k,B[l],'Gifts: women buying','',kw.split(', ')[0],'',t])
w=csv.writer(open('/home/claude/up/gameflation-planner-pins.csv','w',newline='',encoding='utf-8')); w.writerow(['Title','Media URL','Pinterest board','Thumbnail','Description','Link','Publish date','Keywords']); w.writerows(rows)
print(json.dumps(reg,ensure_ascii=False))
