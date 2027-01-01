// Tall 1000 x 1500 pins from the Insights panels. Run from a gameflation build served on localhost:8765 (node tests/serve.js 8765).
// NODE_PATH=<folder with playwright-core> GF_CHROME=<chromium> GF_FONTS=<node_modules with @fontsource/anton, press-start-2p, inter> node w04_insights_tall.js
// Figures are the site's own: rebuild and rerun if prices or the inflation month change. No pin uses an estimated price.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright-core');
const F=path.join(process.env.GF_FONTS||'/tmp/gf-fonts','@fontsource'),OUT=path.join(__dirname,'../2027-w04'),BASE='http://localhost:8765';
const b64=f=>fs.readFileSync(f).toString('base64'),font=(n,f,w)=>`@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/woff2;base64,${b64(path.join(F,f))})}`;
const wm=k=>'data:image/png;base64,'+b64(path.join(__dirname,'../wm-'+k+'.png'));
const P=[ // id, file, headline (<i> = accent), line under it, fact strip
['prices-over-time','games-cost-more-then','Video games used to cost <i>way more</i>','The average new game, 1994','By 2005 it was down to <b>$78</b> in today’s money.'],
['prices-by-decade','game-prices-by-decade','What a video game cost in the <i>80s, 90s and 2000s</i>','Average US launch price','The 90s were the most expensive decade to buy a game.'],
['80-dollar-games','is-80-dollars-too-much','Is <i>$80</i> too much for a video game?','<b>73 out of 100</b> older games cost more than that in today’s money.',''],
['prices-by-console','most-expensive-console-games','Which console had the <i>most expensive</i> games?','Average game, US launch price in today’s money',''],
['prices-by-genre','most-expensive-genre','The <i>priciest</i> kind of retro game: beat ’em ups','Average US launch price in today’s money',''],
['prices-by-publisher','which-publisher-charged-most','Who charged the <i>most</i> for video games?','Average US launch price in today’s money','Nintendo and Sega came out just $4 apart.'],
['cartridges-vs-discs','cartridge-or-disc','Cartridge or disc: which <i>cost more?</i>','Average US launch price, 1995 to 2000','Cartridges cost more every single year.'],
['hours-of-work','hours-of-work-per-game','How long you had to <i>work</i> to buy one game','Hours on the average US wage',''],
['what-50-dollars-bought','what-50-dollars-bought','What <i>$50</i> got you at the game store','Share of games you could buy for $50 or less','In the SNES and Genesis years, $50 usually wasn’t enough.'],
['games-per-console','games-per-console','How many games for the <i>price of the console?</i>','US launch prices','A Sega Saturn cost as much as almost eight games.'],
['cost-of-getting-started','real-cost-of-getting-started','What it <i>really cost</i> to start gaming','One console and three games, in today’s money',''],
['most-affordable-generation','cheapest-time-to-be-a-gamer','When was it <i>cheapest</i> to be a gamer?','Hours of work to buy a console and three games','The PS2 and Xbox years won, by seven hours.'],
];
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({executablePath:process.env.GF_CHROME});
for(const [id,file,h,sub,fact] of P){
 const p=await b.newPage({viewport:{width:500,height:750},deviceScaleFactor:2});await p.route(u=>!u.href.startsWith(BASE),r=>r.abort());
 await p.goto(BASE+'/insights/');
 await p.addStyleTag({content:font('Anton','anton/files/anton-latin-400-normal.woff2',400)+font('Press Start 2P','press-start-2p/files/press-start-2p-latin-400-normal.woff2',400)+[400,600,700,900].map(w=>font('Inter',`inter/files/inter-latin-${w}-normal.woff2`,w)).join('')+`
*{animation:none!important;transition:none!important}body{overflow:hidden!important}body>*:not(#pin){display:none!important}
#pin{position:fixed;inset:0;z-index:9;margin:0!important;padding:26px 30px 24px!important;border:0!important;border-radius:0!important;display:flex!important;flex-direction:column;width:500px;height:750px;overflow:hidden}
#pin h1{font:400 55px/1.08 Anton,sans-serif!important;text-transform:uppercase;letter-spacing:0;margin:0;color:var(--text);text-wrap:balance}#pin h1 i{font-style:normal;color:var(--pa)}
#pin .s{font:600 17px/1.35 Inter;margin:12px 0 0;color:var(--text)}#pin .m{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center}#pin .in-g{margin:0!important;width:100%}
#pin .k{font:700 19px/1.3 Inter;margin:0 0 20px;padding:12px 15px;background:var(--pa);color:var(--pt);border-radius:4px}
#pin .f{display:flex;justify-content:space-between;align-items:center;font:600 13px Inter;color:var(--text)}#pin .f img{width:158px;height:auto}#pin.in-red .f img{filter:brightness(0) invert(1)}#pin .ig-nums{justify-content:center;gap:34px}#pin .ig-nums .was{transform:rotate(-3deg) scale(1.15);transform-origin:left bottom}#pin .k,#pin .s{text-wrap:balance}#pin.p-genre .ig-gen{gap:14px}
#pin .ig-cap,#pin .ig-trend{display:none}#pin.p-start .ig-li>div:nth-child(n+7){display:none}
`});
 const r=await p.evaluate(async([id,h,sub,fact,dark,light,file])=>{
  const s=document.getElementById(id),tone=[...s.classList].find(c=>/^in-(red|pap|grn|sky|ink)$/.test(c)),q=document.createElement('section');q.id='pin';q.className='in-s shot '+tone+(id==='cost-of-getting-started'?' p-start':id==='prices-by-genre'?' p-genre':'');
  const A={'in-red':['#FFD42F','#1a1a1a'],'in-pap':['#C73324','#fff'],'in-grn':['#FFD42F','#1a1a1a'],'in-sky':['#A8281B','#fff'],'in-ink':['#FF6A55','#1a1a1a']}[tone];q.style.setProperty('--pa',A[0]);q.style.setProperty('--pt',A[1]);
  const isLight=tone==='in-pap'||tone==='in-sky';
  q.innerHTML=`<h1>${h}</h1><p class="s">${sub}</p><div class="m"></div>${fact?`<p class="k">${fact}</p>`:''}<div class="f"><img src="${isLight?dark:light}"><span>US prices, Nov 2026 CPI</span></div>`;
  q.querySelector('.m').appendChild(s.querySelector('.in-g'));document.body.appendChild(q);if(id==='prices-by-genre'){const rows=[...q.querySelector('.in-g').firstElementChild.children];rows[4].remove();rows[1].remove();[84,41.5,84,61].forEach((w,n)=>{const i=q.querySelectorAll('.ig-gen i')[n],c=document.createElement('u');c.style.cssText='display:block;overflow:hidden;height:60px;width:'+w+'px';c.append(i.firstChild);i.append(c)})}if(id==='prices-over-time')q.querySelectorAll('.ig-nums small')[0].textContent='on the box';
  const w=document.createTreeWalker(q,NodeFilter.SHOW_TEXT);while(w.nextNode())w.currentNode.nodeValue=w.currentNode.nodeValue.replace(/Mega Drive/g,'Genesis').replace(/^Beat ’em up$/,'Beat ’em up');
  if(['cartridges-vs-discs','hours-of-work','games-per-console','80-dollar-games'].includes(id))q.querySelector('.f span').textContent=id==='80-dollar-games'?'US prices, Nov 2026 CPI':'US launch prices';
  if(id==='what-50-dollars-bought'||id==='most-affordable-generation')q.querySelector('.f span').textContent='US launch prices';
  await document.fonts.ready;await Promise.all(['55px Anton','900 20px Inter','700 20px Inter','600 20px Inter','400 20px Inter',"20px 'Press Start 2P'"].map(f=>document.fonts.load(f)));
  q.querySelectorAll('img').forEach(i=>i.loading='eager');await Promise.all([...q.querySelectorAll('img')].map(i=>i.decode().catch(()=>0)));
  const g=q.querySelector('.in-g'),m=q.querySelector('.m'),room=m.clientHeight-52;let z=1;
  if(g.scrollHeight>room){z=room/g.scrollHeight;g.style.transform=`scale(${z})`;g.style.transformOrigin='center'; m.style.overflow='visible'}
  return {id,graphic:g.scrollHeight,room,z:+z.toFixed(2),badImgs:[...q.querySelectorAll('img')].filter(i=>i.offsetParent&&!i.naturalWidth).length};
 },[id,h,sub,fact,wm('dark'),wm('light'),file]);console.log(JSON.stringify(r));
 await p.screenshot({path:path.join(OUT,file+'.jpg'),type:'jpeg',quality:92});await p.close();}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
