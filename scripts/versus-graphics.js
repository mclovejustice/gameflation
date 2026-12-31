// Draws the shareable "versus" picture for every console match-up in build.js (PAIRS): art/versus/<slug>.jpg (1200x630)
// plus a small copy for the /compare/ page, and records what was drawn in data/versus-graphics.json.
// Usage: NODE_PATH=<folder with playwright> GF_FONTS=<node_modules with @fontsource/anton, press-start-2p, inter> node scripts/versus-graphics.js [slug ...]
// Needs: npm i playwright @fontsource/anton @fontsource/press-start-2p @fontsource/inter
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const FONTS = process.env.GF_FONTS || path.join(ROOT, 'node_modules');
const only = process.argv.slice(2);
const tmp = path.join(os.tmpdir(), 'gf-versus.json');
execFileSync('node', [path.join(__dirname, 'build.js')], { env: { ...process.env, GF_VERSUS_OUT: tmp } });
const list = JSON.parse(fs.readFileSync(tmp, 'utf8'));
// Corner colour per console, picked to stand clear of the machine itself and of its opponents.
const COLOUR = { 'c-05': '#e0243c', 'c-07': '#1769e0', 'c-08': '#dd4a10', 'c-09': '#0c84f5', 'c-11': '#86b817', 'c-13': '#7c4dea', 'c-14': '#e8267a', 'c-18': '#ee5a12', 'c-20': '#00a9a5',
  'c-22': '#d9272f', 'c-23': '#b635dc', 'c-24': '#ff7a1a', 'c-25': '#ff6a13', 'c-26': '#3f5fff', 'c-27': '#e0409a', 'c-28': '#ff9417', 'c-29': '#55b30a', 'c-31': '#f7a600', 'c-32': '#0ea2ea', 'c-33': '#6cbd07',
  'c-35': '#d3203a', 'c-36': '#ec452b', 'c-37': '#247dff', 'c-39': '#1f74f2', 'c-40': '#4fb01c', 'c-41': '#8a45fa', 'c-42': '#ff5d4d', 'c-44': '#3fae36', 'c-45': '#2a72ff', 'c-47': '#6d5cff', 'c-50': '#fb3b2f',
  'c-59': '#12a566', 'c-69': '#ff7a00', 'c-71': '#ff2f72' };
// Taller than wide: nudged towards the middle so the price does not sit on top of them.
const TALL = new Set(['c-11', 'c-23', 'c-44', 'c-45', 'c-59', 'c-36', 'c-31']);
const b64 = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const font = (n, f, w) => `@font-face{font-family:'${n}';font-weight:${w};src:url(${b64(path.join(FONTS, '@fontsource', f), 'font/woff2')})}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const author = (c) => (c ? c.author.replace(/^.*Original by /, '').replace(/^Evan-Amos.*$/, 'Evan-Amos').replace(/Evan-AmosDerivative version by /, 'Evan-Amos, ').replace(/\.$/, '').split(/, (?:PNG|modified)/)[0] : '');
const credit = (d) => { const f = (s) => author(s.credit) + (/BY/.test(s.credit.licence) ? ` (${s.credit.licence})` : ''); return 'Photos: ' + [...new Set([f(d.a), f(d.b)])].join(', '); };

function html(d) {
  const max = Math.max(d.a.exact, d.b.exact);
  for (const s of [d.a, d.b]) s.tall = TALL.has(s.id);
  const side = (s, k) => {
    const win = d.pct > 0 && s.name === d.dearer;
    return `<div class="side ${k}" style="--c:${COLOUR[s.id]}"><div class="bg"></div><div class="rays"></div><div class="dots"></div></div>
<div class="hud ${k}" style="--c:${COLOUR[s.id]}"><div class="bar"><i style="width:${(s.exact / max * 100).toFixed(1)}%"></i></div><div class="name fit" data-max="395">${esc(s.name)}</div></div>
<div class="con ${k}${s.tall ? ' tall' : ''}"><img src="${b64(path.join(ROOT, s.img), 'image/webp')}"></div>
<div class="price ${k}${win ? ' win' : ''}"><div class="now">${esc(s.now)}<span>today</span></div><div class="then">${esc(s.then)} in ${s.year}</div></div>`;
  };
  const verdict = d.pct === 0 ? 'A dead heat in today’s money' : d.pct === 100 ? `${esc(d.dearer)} cost twice as much` : `${esc(d.dearer)} cost ${d.pct}% more`;
  return `<!doctype html><meta charset="utf-8"><style>
${font('Anton', 'anton/files/anton-latin-400-normal.woff2', 400)}${font('PS2P', 'press-start-2p/files/press-start-2p-latin-400-normal.woff2', 400)}${font('Inter', 'inter/files/inter-latin-600-normal.woff2', 600)}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#120b22;color:#fff;font-family:Anton}
.side{position:absolute;inset:0}.side.l{clip-path:polygon(0 0,668px 0,532px 630px,0 630px)}.side.r{clip-path:polygon(668px 0,1200px 0,1200px 630px,532px 630px)}
.bg{position:absolute;inset:0;background:radial-gradient(circle 430px at var(--x) 285px,color-mix(in srgb,var(--c) 45%,#fff) 0,var(--c) 52%,color-mix(in srgb,var(--c) 52%,#120b22) 135%)}
.l{--x:290px}.r{--x:910px}
.rays{position:absolute;inset:0;background:repeating-conic-gradient(from 4deg at var(--x) 285px,rgba(255,255,255,.17) 0 5deg,transparent 5deg 15deg);mask:radial-gradient(circle at var(--x) 285px,transparent 110px,#000 330px)}
.dots{position:absolute;inset:0;background:radial-gradient(circle,rgba(18,11,34,.5) 0 2.6px,transparent 3px) 0 0/13px 13px;mask:linear-gradient(transparent 40%,#000 100%)}
.slash{position:absolute;inset:0;background:#fff;clip-path:polygon(660px 0,676px 0,540px 630px,524px 630px)}
.hud{position:absolute;top:26px;width:474px}.hud.l{left:32px}.hud.r{right:32px;text-align:right}
.bar{height:34px;background:#120b22;border:4px solid #fff;display:flex;padding:3px}.hud.l .bar{justify-content:flex-end}
.bar i{display:block;height:100%;background:#ffd23f}
.name{font-size:46px;line-height:1.1;text-transform:uppercase;margin-top:8px;white-space:nowrap;display:inline-block;text-shadow:0 4px 0 #120b22}
.con{position:absolute;top:128px;width:500px;height:290px;display:flex;align-items:center;justify-content:center}.con.l{left:34px}.con.r{right:34px}
.con.tall.l{left:104px}.con.tall.r{right:104px}.con img{max-width:455px;max-height:290px;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 16px rgba(255,255,255,.55)) drop-shadow(0 20px 14px rgba(18,11,34,.55))}
.price{position:absolute;bottom:72px}.price.l{left:34px}.price.r{right:34px;text-align:right}
.now{font-size:116px;line-height:1;letter-spacing:-1px;text-shadow:0 6px 0 #120b22}.win .now{color:#ffe14d}.now span{font-size:34px;letter-spacing:0;margin-left:10px;text-transform:uppercase;text-shadow:0 4px 0 #120b22}
.then{font:600 24px Inter;margin-top:2px;background:#120b22;display:inline-block;padding:4px 12px}
.vs{position:absolute;left:600px;top:300px;transform:translate(-50%,-50%) rotate(-6deg);font-size:150px;line-height:1;color:#ffe14d;-webkit-text-stroke:14px #120b22;paint-order:stroke fill;letter-spacing:-2px}
.foot{position:absolute;left:0;right:0;bottom:0;height:56px;background:#120b22;display:flex;align-items:center;justify-content:space-between;padding:0 34px}
.foot b{font:400 27px Anton;color:#ffe14d;text-transform:uppercase;letter-spacing:.4px}.foot .r2{text-align:right}.foot em{font:400 15px PS2P;color:#fff}.foot small{display:block;font:600 11px Inter;color:#b9aed3;margin-top:5px}
</style>${side(d.a, 'l')}${side(d.b, 'r')}<div class="slash"></div><div class="vs">VS</div>
<div class="foot"><div><b>${verdict}</b></div><div class="r2"><em>GAMEFLATION.COM</em><small>US launch prices in ${esc(d.target)} money. ${esc(credit(d))}</small></div></div>
<script>document.querySelectorAll('.fit').forEach(e=>{let s=46;while(e.offsetWidth>+e.dataset.max&&s>20)e.style.fontSize=--s+'px'})</script>`;
}
(async () => {
  const dir = path.join(ROOT, 'art/versus'); fs.mkdirSync(dir, { recursive: true });
  const reg = path.join(ROOT, 'data/versus-graphics.json');
  const old = fs.existsSync(reg) ? JSON.parse(fs.readFileSync(reg, 'utf8')).graphics : {};
  const out = {};
  const b = await chromium.launch(process.env.GF_CHROME ? { executablePath: process.env.GF_CHROME } : {});
  const big = await b.newPage({ viewport: { width: 1200, height: 630 } }), small = await b.newPage({ viewport: { width: 480, height: 252 } });
  for (const d of list) {
    if (only.length && !only.includes(d.slug)) { if (old[d.slug]) out[d.slug] = old[d.slug]; continue; }
    await big.setContent(html(d)); await big.evaluate(() => document.fonts.ready); await big.waitForTimeout(120);
    await big.evaluate(() => document.querySelectorAll('.fit').forEach((e) => { let s = 46; e.style.fontSize = s + 'px'; while (e.offsetWidth > +e.dataset.max && s > 20) e.style.fontSize = --s + 'px'; }));
    const f = path.join(dir, d.slug + '.jpg'); await big.screenshot({ path: f, type: 'jpeg', quality: 86 });
    await small.setContent(`<style>*{margin:0}img{width:480px;height:252px;display:block}</style><img src="${b64(f, 'image/jpeg')}">`);
    await small.screenshot({ path: path.join(dir, d.slug + '-small.jpg'), type: 'jpeg', quality: 80 });
    delete d.a.tall; delete d.b.tall; out[d.slug] = d; console.log('drew', d.slug, Math.round(fs.statSync(f).size / 1024) + ' KB');
  }
  await b.close();
  fs.writeFileSync(reg, JSON.stringify({ _about: 'What each picture in art/versus/ says. Written by scripts/versus-graphics.js. The build shows a picture only while these facts still match the site.', graphics: out }, null, 1) + '\n');
})();
