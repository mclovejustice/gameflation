// Draws the shareable "versus" picture for every console match-up in build.js (PAIRS): art/versus/<slug>.jpg (1200x630)
// plus a small copy for the /compare/ page, and records what was drawn in data/versus-graphics.json.
// Usage: NODE_PATH=<folder with playwright> GF_FONTS=<node_modules with @fontsource/inter, press-start-2p> node scripts/versus-graphics.js [slug ...]
// Needs: npm i playwright @fontsource/press-start-2p @fontsource/inter
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const FONTS = process.env.GF_FONTS || path.join(ROOT, 'node_modules');
const only = process.argv.slice(2);
const tmp = path.join(os.tmpdir(), 'gf-versus.json');
execFileSync('node', [path.join(__dirname, 'build.js')], { env: { ...process.env, GF_VERSUS_OUT: tmp } });
const list = JSON.parse(fs.readFileSync(tmp, 'utf8'));
const b64 = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const font = (n, f, w) => `@font-face{font-family:'${n}';font-weight:${w};src:url(${b64(path.join(FONTS, '@fontsource', f), 'font/woff2')})}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const author = (c) => (c ? c.author.replace(/^.*Original by /, '').replace(/^Evan-Amos.*$/, 'Evan-Amos').replace(/Evan-AmosDerivative version by /, 'Evan-Amos, ').replace(/\.$/, '').split(/, (?:PNG|modified)/)[0] : '');
const credit = (d) => { const f = (s) => author(s.credit) + (/BY/.test(s.credit.licence) ? ` (${s.credit.licence})` : ''); return 'Photos: ' + [...new Set([f(d.a), f(d.b)])].join(', '); };

// Console photos on their maker's colour (data/maker-tones.json), prices on plain paper, the dearer one in red.
const TONES = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/maker-tones.json'), 'utf8'));
const HW = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/hardware.json'), 'utf8'));
const MAKER = Object.fromEntries((Array.isArray(HW) ? HW : HW.hardware || Object.values(HW)[0]).map((h) => [h.id, h.maker]));
const tone = (s) => TONES.tones[MAKER[s.id]] || TONES.default;
function html(d) {
  const side = (s, k) => {
    const c = k === 'l' && tone(d.a) === tone(d.b) ? TONES.default : tone(s); // two of the same maker: the first goes grey
    const win = d.pct > 0 && s.name === d.dearer;
    return `<section class="${k}${win ? ' win' : ''}" style="--c:${c}"><h2><span class="fit" data-max="500">${esc(s.name)}</span></h2>
<div class="con"><img src="${b64(path.join(ROOT, s.img), 'image/webp')}"></div>
<div class="price"><b>${esc(s.now)}</b><span>today<br><i>${esc(s.then)} in ${s.year}</i></span></div></section>`;
  };
  const verdict = d.pct === 0 ? 'A dead heat in today’s money' : d.pct === 100 ? `${esc(d.dearer)} cost twice as much` : `${esc(d.dearer)} cost ${d.pct}% more`;
  return `<!doctype html><meta charset="utf-8"><style>
${[400, 500, 600, 700].map((w) => font('Inter', `inter/files/inter-latin-${w}-normal.woff2`, w)).join('')}${font('PS2P', 'press-start-2p/files/press-start-2p-latin-400-normal.woff2', 400)}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#ECE9E0;color:#171819;font-family:Inter}
section{position:absolute;top:0;bottom:78px;width:600px;padding:30px 46px 0;background:linear-gradient(var(--c) 0 406px,#F1EEE6 406px)}.l{left:0}.r{left:600px}.r::before{content:'';position:absolute;left:0;top:430px;bottom:24px;width:1px;background:#C9C5B9}
h2{color:#FFFDF6;font-size:44px;line-height:54px;height:54px;font-weight:700;letter-spacing:-.02em;white-space:nowrap}
.con{height:290px;margin-top:10px;display:flex;align-items:center;justify-content:center}
.con img{width:100%;height:100%;max-width:470px;object-fit:contain;filter:drop-shadow(0 0 1px rgba(255,255,255,.5)) drop-shadow(0 14px 16px rgba(0,0,0,.4))}
.price{display:flex;align-items:center;gap:18px;margin-top:46px}
.price b{font-size:98px;line-height:1;font-weight:700;letter-spacing:-.045em}.win .price b{color:#CE3425}
.price span{font-size:26px;line-height:1.3;font-weight:600}.price i{font-style:normal;font-weight:500;color:#505456}
.vs{position:absolute;left:600px;top:225px;transform:translate(-50%,-50%);width:76px;height:76px;border-radius:50%;background:#171819;color:#F5F5F0;display:flex;align-items:center;justify-content:center;font:400 20px PS2P;padding-left:3px}
.foot{position:absolute;left:0;right:0;bottom:0;height:78px;background:#171819;color:#F5F5F0;display:flex;align-items:center;justify-content:space-between;padding:0 46px}
.foot b{font-size:28px;font-weight:600;letter-spacing:-.01em}.foot div{text-align:right}.foot em{font:400 16px PS2P}.foot small{display:block;font-size:12px;color:#B8B8B8;margin-top:7px}
</style>${side(d.a, 'l')}${side(d.b, 'r')}<div class="vs">vs</div>
<div class="foot"><b>${verdict}</b><div><em>GAMEFLATION.COM</em><small>US launch prices in ${esc(d.target)} money. ${esc(credit(d))}</small></div></div>`;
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
    await big.evaluate(() => document.querySelectorAll('.fit').forEach((e) => { let s = 44; e.style.fontSize = s + 'px'; while (e.offsetWidth > +e.dataset.max && s > 20) e.style.fontSize = --s + 'px'; }));
    const f = path.join(dir, d.slug + '.jpg'); await big.screenshot({ path: f, type: 'jpeg', quality: 86 });
    await small.setContent(`<style>*{margin:0}img{width:480px;height:252px;display:block}</style><img src="${b64(f, 'image/jpeg')}">`);
    await small.screenshot({ path: path.join(dir, d.slug + '-small.jpg'), type: 'jpeg', quality: 80 });
    out[d.slug] = d; console.log('drew', d.slug, Math.round(fs.statSync(f).size / 1024) + ' KB');
  }
  await b.close();
  fs.writeFileSync(reg, JSON.stringify({ _about: 'What each picture in art/versus/ says. Written by scripts/versus-graphics.js. The build shows a picture only while these facts still match the site.', graphics: out }, null, 1) + '\n');
})();
