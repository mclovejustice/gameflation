// Makes the share pictures for /insights/: art/insights/<question>.jpg, the link preview card.jpg, and the strips of covers in the genre bars.
// It photographs the real panels, so a picture always says what the page says. What was photographed is recorded in data/insights-graphics.json,
// and the build hides any picture whose panel has changed since. Run this again after prices or the inflation month change.
// Usage: NODE_PATH=<folder with playwright> GF_FONTS=<node_modules with @fontsource/anton, press-start-2p, inter> node scripts/insights-graphics.js
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { execFileSync } = require('child_process'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), DIST = path.join(ROOT, 'dist'), OUT = path.join(ROOT, 'art/insights'), FONTS = process.env.GF_FONTS || path.join(ROOT, 'node_modules'), tmp = path.join(os.tmpdir(), 'gf-insights.json');
const build = () => { execFileSync('node', [path.join(__dirname, 'build.js')], { env: { ...process.env, GF_INSIGHTS_OUT: tmp } }); return JSON.parse(fs.readFileSync(tmp, 'utf8')); };
const b64 = (f) => fs.readFileSync(f).toString('base64');
const font = (n, f, w) => `@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/woff2;base64,${b64(path.join(FONTS, '@fontsource', f))})}`;
const CSS = font('Anton', 'anton/files/anton-latin-400-normal.woff2', 400) + font('Press Start 2P', 'press-start-2p/files/press-start-2p-latin-400-normal.woff2', 400) + [400, 600, 700, 900].map((w) => font('Inter', `inter/files/inter-latin-${w}-normal.woff2`, w)).join('');
const TYPE = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const first = build(), b = await chromium.launch(process.env.GF_CHROME ? { executablePath: process.env.GF_CHROME } : {});
  const srv = http.createServer((q, r) => { let f = path.join(DIST, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!f.startsWith(DIST) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[path.extname(f).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const base = `http://127.0.0.1:${srv.address().port}`;
  const open = async (w, h, scale) => { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale }); await p.route((u) => !u.href.startsWith(base), (r) => r.abort()); return p; };
  // Genre strips: covers side by side, two pixels per screen pixel, cut at the width of the longest bar.
  const sp = await open(900, 84, 2);
  await sp.goto(base + '/404.html');
  for (const [slug, covers] of Object.entries(first.strips)) {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    await sp.evaluate((h) => { document.body.className = ''; document.body.innerHTML = h; }, `<style>*{margin:0;padding:0}body{width:900px;height:84px;overflow:hidden;background:#FF624D!important}div{display:flex;width:900px;height:84px;overflow:hidden}img{height:84px;width:auto;flex:none}</style><div>${[...covers, ...covers, ...covers, ...covers].slice(0, Math.max(24, covers.length)).map((c) => `<img src="${esc(c)}">`).join('')}</div>`);
    await sp.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => 0))));
    await sp.screenshot({ path: path.join(OUT, slug + '.jpg'), type: 'jpeg', quality: 80 });
  }
  const now = build(), graphics = {}, p = await open(720, 900, 1.5);
  await p.goto(base + '/insights/'); await p.addStyleTag({ content: CSS + '*{animation:none!important;transition:none!important}.gf-top{display:none!important}' });
  const snap = async (id, sel, clip) => {
    await p.evaluate(async () => { await document.fonts.ready; await Promise.all(['Anton', "900 20px Inter", "700 20px Inter", "400 20px Inter", "20px 'Press Start 2P'"].map((f) => document.fonts.load(/px/.test(f) ? f : `20px ${f}`))); });
    await p.evaluate(async (s) => { const e = document.querySelector(s); e.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); await Promise.all([...e.querySelectorAll('img')].filter((i) => i.offsetParent).map((i) => i.decode().catch(() => 0))); }, sel);
    const file = path.join(OUT, id + '.jpg'), el = p.locator(sel); await el.screenshot({ path: file, type: 'jpeg', quality: 86, ...(clip || {}) });
    const q = await el.boundingBox(); graphics[id] = { hash: now.hashes[id === 'card' ? 'prices-over-time' : id], w: Math.round(q.width * 1.5), h: Math.round(q.height * 1.5) };
  };
  for (const id of Object.keys(now.hashes)) {
    await p.evaluate((i) => { document.querySelectorAll('.in-s').forEach((s) => { s.classList.toggle('shot', s.id === i); s.firstElementChild.open = s.id === i; }); const s = document.getElementById(i), d = document.createElement('div'); d.className = 'shot-by'; d.innerHTML = '<b>GAMEFLATION.COM</b><span>' + (i === 'franchise-prices' ? 'US prices in today’s money, some estimated' : 'US launch prices') + '</span>'; s.querySelector('.in-open').appendChild(d); }, id);
    await snap(id, `[id="${id}"]`);
  }
  // The link preview: the first panel without its chart, 1200 x 630.
  await p.setViewportSize({ width: 800, height: 900 });
  await p.evaluate(() => { const s = document.getElementById('prices-over-time'); document.querySelectorAll('.in-s').forEach((x) => x.classList.toggle('shot', x === s)); s.firstElementChild.open = true; s.querySelectorAll('.ig-cap,.ig-trend').forEach((x) => x.remove()); s.style.cssText = 'height:420px;overflow:hidden'; s.querySelector('summary').style.paddingTop = '30px'; s.querySelector('.in-g').style.marginTop = '26px'; s.querySelector('.ig-hero').style.gridTemplateColumns = '1.3fr 1fr'; s.querySelector('.ig-nums').style.flexWrap = 'nowrap'; s.querySelector('.ig-tag.big').style.fontSize = '84px'; const f = s.querySelector('.shot-by'); s.appendChild(f); f.style.cssText = 'position:absolute;left:20px;right:20px;bottom:0;margin:0'; });
  await snap('card', '#prices-over-time');
  fs.writeFileSync(path.join(ROOT, 'data/insights-graphics.json'), JSON.stringify({ note: 'Written by scripts/insights-graphics.js. Do not edit.', graphics }, null, 1) + '\n');
  await b.close(); srv.close(); build(); console.log(Object.entries(graphics).map(([k, v]) => `${k} ${v.w}x${v.h}`).join('\n'));
})().catch((e) => { console.error(e); process.exit(1); });
