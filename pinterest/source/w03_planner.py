# Pins for the Gamer Gift Planner: a dated Valentine plan, a "which one is he" quiz and the printable coupons, in four languages.
import asyncio,json,subprocess,os
os.environ.setdefault('X','1')
from playwright.async_api import async_playwright
SITE='/home/claude/site'; OUT=os.path.abspath('../2027-w03')
L=json.loads(subprocess.check_output(['node','-e',f"console.log(JSON.stringify(Object.fromEntries(['en','de','fr','es'].map(l=>[l,require('{SITE}/data/planner/'+l)]))))"]))
L['en']['coupons']=[c.replace('favourite','favorite').replace('film','movie').replace('lie-in','sleep-in') for c in L['en']['coupons']]  # most English traffic is American
F='file:///home/claude/pins/node_modules/@fontsource/'
CSS=f'''@font-face{{font-family:Abril;src:url({F}abril-fatface/files/abril-fatface-latin-400-normal.woff2)}}@font-face{{font-family:Hand;src:url({F}caveat-brush/files/caveat-brush-latin-400-normal.woff2)}}@font-face{{font-family:Alfa;src:url({F}alfa-slab-one/files/alfa-slab-one-latin-400-normal.woff2)}}
*{{box-sizing:border-box;margin:0;padding:0}}body{{width:1000px;height:1500px;overflow:hidden;position:relative;font-family:Inter,Arial;color:#212A28}}.a{{position:absolute}}img{{display:block}}'''
ART=f'file://{SITE}/art/store/'
TX={
'en':dict(k='Valentine’s planner',h='For women whose man games',dates=['Jan 17','Jan 31','Feb 7','Feb 12','Feb 14'],todo=['Order anything with his name on it','Order the main gift and the little extra','Has it all arrived? Buy paper and a card','Wrap it. Print the free love coupons','Hand it over and enjoy his face'],cta='Make your own plan free',qh='Which one is your man?',qs='Pick one. We plan the whole gift.',ch='Free love coupons for your gamer',cs='Print, cut out, done'),
'de':dict(k='Valentinstags-Planer',h='Für Frauen, deren Mann zockt',dates=['17. Jan.','31. Jan.','7. Feb.','12. Feb.','14. Feb.'],todo=['Alles mit seinem Namen bestellen','Hauptgeschenk und Zugabe bestellen','Ist alles da? Papier und Karte kaufen','Einpacken. Liebes-Gutscheine drucken','Überreichen und sein Gesicht genießen'],cta='Kostenlos selbst planen',qh='Welcher ist dein Mann?',qs='Such einen aus. Wir planen das ganze Geschenk.',ch='Liebes-Gutscheine für deinen Gamer',cs='Gratis drucken, ausschneiden, fertig'),
'fr':dict(k='Planning Saint-Valentin',h='Pour celles dont l’homme joue',dates=['17 janv.','31 janv.','7 févr.','12 févr.','14 févr.'],todo=['Commander ce qui porte son nom','Commander le cadeau et le petit plus','Tout est arrivé ? Acheter papier et carte','Emballer. Imprimer les bons d’amour','Offrir et profiter de sa tête'],cta='Crée ton plan gratuit',qh='Lequel est ton homme ?',qs='Choisis-en un. On prépare tout le cadeau.',ch='Bons d’amour pour ton gamer',cs='Gratuits : imprime, découpe, c’est prêt'),
'es':dict(k='Plan de San Valentín',h='Para mujeres con un hombre gamer',dates=['17 ene','31 ene','7 feb','12 feb','14 feb'],todo=['Encargar lo que lleve su nombre','Pedir el regalo principal y el detallito','¿Ha llegado todo? Comprar papel y tarjeta','Envolver. Imprimir los vales de amor','Entregarlo y disfrutar de su cara'],cta='Haz tu plan gratis',qh='¿Cuál es tu hombre?',qs='Elige uno. Te planeamos el regalo entero.',ch='Vales de amor para tu gamer',cs='Gratis: imprime, recorta y listo'),
}
def page(l,kind):
    t=TX[l]; o=L[l]; path='gameflation.com'+o['base']
    if kind=='plan':
        li=''.join(f'<div style="display:flex;gap:26px;align-items:center;padding:23px 0;border-top:3px solid #D9C9A4"><i style="width:44px;height:44px;border:5px solid #254C3B;border-radius:8px;flex:none"></i><div><div style="font-weight:800;font-size:35px;color:#B33924">{d}</div><div style="font-size:36px;font-weight:600;line-height:1.2">{x}</div></div></div>' for d,x in zip(t['dates'],t['todo']))
        mugs=''.join(f'<img src="{ART}{m}.webp" style="width:270px;height:215px;object-fit:contain;mix-blend-mode:multiply">' for m in ['playstation-heat-mug','gb-heat-mug','tetris-heat-mug'])
        holes=''.join(f'<i class="a" style="left:{95+i*101}px;top:34px;width:30px;height:64px;border-radius:15px;background:#254C3B;box-shadow:0 0 0 7px #cfd6cf"></i>' for i in range(9))
        return f'<body style="background:#254C3B"><div class="a" style="left:40px;top:64px;width:920px;height:1340px;background:#F5EAD0;border-radius:22px;padding:78px 52px 0">'\
          f'<h1 style="font-family:Abril;font-weight:400;font-size:{96 if l=="de" else 92 if len(t["k"])<20 else 88}px;line-height:1.1">{t["k"]}</h1><p style="font-size:35px;font-weight:700;color:#B33924;margin:10px 0 22px">{t["h"]}</p><div style="display:flex;justify-content:space-around;background:#fff;border-radius:16px;padding:14px;margin-bottom:20px">{mugs}</div>{li}</div>{holes}'\
          f'<div class="a" style="left:0;right:0;bottom:30px;text-align:center;color:#F5EAD0;font-size:31px;font-weight:800">{t["cta"]} · gameflation.com</div>'
    if kind=='quiz':
        C=[('mario','#E4492F','#fff'),('zelda','#2E7D4B','#fff'),('pokemon','#F3C63A','#212A28'),('playstation','#244986','#fff'),('sonic','#9CC9E6','#212A28'),('arcade','#212A28','#F5EAD0'),('minecraft','#8A5A34','#fff'),('any','#F5EAD0','#212A28')]
        tl=''.join(f'<div style="background:{b};color:{c};border-radius:20px;padding:24px 28px;height:246px;display:flex;flex-direction:column;justify-content:center"><div style="font-size:34px;line-height:1.22;font-weight:600">{o["ui"]["fan"][k][1]}</div><div style="font-family:Alfa;font-size:{38 if len(o["ui"]["fan"][k][0])<15 else 31}px;line-height:1.1;margin-top:12px">{o["ui"]["fan"][k][0]}</div></div>' for k,b,c in C)
        return f'<body style="background:#FF785E"><div style="padding:60px 56px 0"><h1 style="font-family:Alfa;font-weight:400;font-size:{98 if len(t["qh"])<21 else 90}px;line-height:1.02;color:#171819">{t["qh"]}</h1><p style="font-size:35px;font-weight:700;margin:18px 0 28px">{t["qs"]}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">{tl}</div></div><div class="a" style="left:56px;right:56px;bottom:38px;display:flex;justify-content:space-between;font-size:30px;font-weight:800;color:#171819"><span>{o["ui"]["planner"]}</span><span>gameflation.com</span></div>'
    cs=''.join(f'<div style="background:#FFFDF6;border:5px dashed #B33924;border-radius:16px;height:318px;padding:26px 28px;display:flex;align-items:center;font-family:Hand;font-size:{51 if len(c)<50 else 47}px;line-height:1.1;transform:rotate({r}deg)">{c}</div>' for c,r in zip(o['coupons'],[-1.2,.9,.8,-1,-.7,1.2]))
    return f'<body style="background:#F7B9B0"><div style="padding:58px 54px 0"><h1 style="font-family:Abril;font-weight:400;font-size:92px;line-height:1;color:#7E1F17">{t["ch"]}</h1><p style="font-size:36px;font-weight:700;margin:18px 0 30px;color:#212A28">{t["cs"]}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:22px">{cs}</div></div><div class="a" style="left:0;right:0;bottom:40px;text-align:center;font-size:32px;font-weight:800;color:#7E1F17">gameflation.com</div>'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':1000,'height':1500})
    for l in TX:
      for k in ('plan','quiz','coupons'):
        open('/home/claude/p.html','w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style>'+page(l,k)); await g.goto('file:///home/claude/p.html'); await g.evaluate('document.fonts.ready'); await g.wait_for_timeout(200)
        b2=await g.evaluate("[...document.querySelectorAll('*')].filter(e=>e.scrollWidth>e.clientWidth+2&&e.clientWidth>0&&getComputedStyle(e).display!='inline').length+'/'+Math.max(...[...document.querySelectorAll('body *')].map(e=>e.getBoundingClientRect().bottom))"); print(l,k,b2)
        await g.screenshot(path=f'{OUT}/{l}-{k}.jpg',type='jpeg',quality=88)
    await b.close()
if __name__=='__main__': asyncio.run(main())
