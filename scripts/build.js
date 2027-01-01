#!/usr/bin/env node
// Gameflation build: validates data/, then writes the whole site to dist/.
//   node scripts/build.js                 full build
//   node scripts/build.js --only=a,b,c    build the homepage plus only these game pages (template trial)
// No dependencies and no network access: everything comes from the repository.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://gameflation.com';
const { validate, loadData } = require('./validate'), HIDE = require('./validate').hideGuesses;
const GF = require('../src/js/gf-core');

const args = process.argv.slice(2);
const only = (args.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);

const data = loadData();
const problems = validate(data);
if (problems.errors.length) {
  console.error('BUILD FAILED — data checks:\n  ' + problems.errors.join('\n  '));
  process.exit(1);
}
problems.warnings.forEach((w) => console.warn('warning: ' + w));
const HIDDEN = HIDE(data);
console.log(`${HIDDEN} guessed prices kept off the site until they have a source`);
// Longer write-ups for the best-known games (data/editorial.json), attached as game.story.
const EDITORIAL = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/editorial.json'), 'utf8')).games;
for (const [id, text] of Object.entries(EDITORIAL)) {
  const g = data.catalogue.games.find((x) => x.id === id);
  if (!g) { console.error('BUILD FAILED — editorial.json: unknown game id ' + id); process.exit(1); }
  g.story = text;
}
// "The story behind it" (data/history.json): our own summaries of Gaming Historian videos, with a credit link.
const HISTORY = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/history.json'), 'utf8'));
for (const [kind, entries] of [['games', HISTORY.games], ['hardware', HISTORY.hardware]]) {
  for (const [id, e] of Object.entries(entries)) {
    const ok = kind === 'games' ? data.catalogue.games.some((x) => x.id === id) : data.hardware.some((x) => x.id === id);
    if (!ok) { console.error(`BUILD FAILED — history.json: unknown ${kind} id ${id}`); process.exit(1); }
    if (!Array.isArray(e.text) || !e.text.length || !Array.isArray(e.source) || !e.source.length) { console.error('BUILD FAILED — history.json: ' + id + ' needs text and source lists'); process.exit(1); }
    for (const s of e.source) if (!HISTORY.sources[s]) { console.error('BUILD FAILED — history.json: unknown source ' + s + ' on ' + id); process.exit(1); }
  }
}
const ABOUT = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/about.json'), 'utf8')).games;
// The short bold line above a write-up is dropped when the write-up already says the same thing.
const LEAD_STOP = new Set('with from that this they their them were have been which when into game games first than then also only after before made make more most other some what there about over still your ever best'.split(' '));
const leadWords = (x) => new Set((String(x).toLowerCase().match(/[a-z0-9']{4,}/g) || []).filter((w) => !LEAD_STOP.has(w)));
function leadRepeats(g) {
  const text = [...(ABOUT[g.id] || [EDITORIAL[g.id] || '']), ...(HISTORY.games[g.id] && !ABOUT[g.id] ? HISTORY.games[g.id].text : [])].join(' ');
  if (!g.desc || !text.trim()) return false;
  const a = leadWords(g.desc), b = leadWords(text); return [...a].filter((w) => b.has(w)).length / Math.max(1, a.size) >= 0.34;
}
GF.setData(browserData(data));

const esc = GF.esc;
const PLAT = Object.fromEntries(data.platforms.map((p) => [p.key, p]));
const GAMES = data.catalogue.games;
const BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]));
const YEARS = [...new Set(GAMES.map((g) => g.year))].sort((a, b) => a - b);
const target = data.cpi.USD.target.period;
const fmt = GF.fmtMoney;
function storyBlock(e, bare, text) {
  if (!e) return '';
  const src = (id) => (typeof HISTORY.sources[id] === 'string' ? { title: HISTORY.sources[id], channel: 'Gaming Historian', handle: 'GamingHistorian' } : HISTORY.sources[id]);
  const links = e.source.map((id) => `<a href="https://www.youtube.com/watch?v=${esc(id)}" rel="noopener">“${esc(src(id).title)}”</a>`).join(' and ');
  const who = [...new Map(e.source.map((id) => [src(id).channel, src(id)])).values()].map((c) => (c.handle ? `<a href="https://www.youtube.com/@${esc(c.handle)}" rel="noopener">${esc(c.channel)}</a>` : esc(c.channel))).join(' and ');
  const body = `${(text || e.text).map((t) => `<p>${esc(t)}</p>`).join('')}<p class="gf-note gf-credit">Source: ${links} by ${who} on YouTube. Summary written by Gameflation; watch the video for the full story.</p>`;
  return bare ? body : `<section class="gf-story"><h2>The story behind it</h2>${body}</section>`;
}

// ---------------------------------------------------------------------------
function browserData(d) {
  // Trim notes that repeat the default wording, to keep the homepage light.
  // The wording shared by carried-over estimates: whichever estimated-price note is most common, wherever it sits in the file.
  const noteCount = {}; for (const g of d.catalogue.games) for (const r of g.releases) if (r.status === 'estimated' && r.note) noteCount[r.note] = (noteCount[r.note] || 0) + 1;
  const DEFAULT = Object.keys(noteCount).sort((a, b) => noteCount[b] - noteCount[a])[0] || '';
  const games = d.catalogue.games.map((g) => {
    const { facts, homeDesc, releaseEvidence, pick, altTitles, salesSource, ...rest } = g;
    if (rest.story && leadRepeats(g)) rest.noLead = 1;
    return Object.assign(rest, { releases: g.releases.map((r) => {
      const o = { region: r.region, regionName: r.regionName, currency: r.currency, date: r.date, amount: r.amount, status: r.status };
      if (r.observed) o.observed = r.observed;
      if (r.evidence) o.evidence = r.evidence;
      if (r.note && r.note !== DEFAULT) o.note = GF.noteText(r);
      return o;
    }) });
  });
  const cpi = {}, wages = {};
  for (const [k, v] of Object.entries(d.cpi)) if (!k.startsWith('_')) cpi[k] = { country: v.country, series: v.series, publisher: v.publisher, target: v.target, annual: v.annual };
  for (const [k, v] of Object.entries(d.wages)) if (!k.startsWith('_')) wages[k] = { country: v.country, measure: v.measure, publisher: v.publisher, hourly: v.hourly };
  const platforms = d.platforms.map(({ legacyArray, ...p }) => p);
  return { cpi, wages, platforms, games, featured: d.featured.ids, hardware: d.hardware, franchises: d.franchises };
}

function write(rel, content) {
  const f = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
}
function copy(rel) {
  const from = path.join(ROOT, rel);
  if (!fs.existsSync(from)) return;
  fs.cpSync(from, path.join(DIST, rel), { recursive: true });
}
const abs = (u) => (u && u.startsWith('/') ? SITE + encodeURI(u) : u);

// ---------------------------------------------------------------------------
// Homepage
const MAKER_TONES = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/maker-tones.json'), 'utf8')); // colour behind each maker's console photos
const themeUi = fs.readFileSync(path.join(ROOT, 'src/css/theme-ui.css'), 'utf8');
// Theme tokens (theme.css) and the shared interface layer (theme-ui.css) go into the homepage's own <style>.
const template = fs.readFileSync(path.join(ROOT, 'src/index.html'), 'utf8')
  .replace('/*@@THEME@@*/', () => fs.readFileSync(path.join(ROOT, 'src/css/theme.css'), 'utf8')).replace('/*@@THEME_UI@@*/', () => themeUi);
const coreJs = fs.readFileSync(path.join(ROOT, 'src/js/gf-core.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const appJs = fs.readFileSync(path.join(ROOT, 'src/js/gf-app.js'), 'utf8');
const smb = GF.priceFacts(BY_ID['super-mario-bros-nes'], 'USD');
const ex = GF.adjust(50, 'USD', 1985);
const short = (p) => p.replace(/^([A-Z][a-z]{2})[a-z]* (\d{4})$/, '$1 $2');
// Sunset Cartridge homepage: console grid and receipt, figures from the data (never typed in).
const SC_CONSOLES = [['c-05', 'nes', 'NES'], ['c-09', 'mega-drive', 'Mega Drive / Genesis'], ['c-11', 'game-boy', 'Game Boy'],
  ['c-13', 'snes', 'Super Nintendo'], ['c-20', 'playstation', 'PlayStation'], ['c-22', 'n64', 'Nintendo 64']];
const hwById = Object.fromEntries(data.hardware.map((h) => [h.id, h]));
const scGrid = SC_CONSOLES.map(([id, slug, name]) => {
  const h = hwById[id];
  if (!h) throw new Error('console grid: missing hardware ' + id);
  const adj = h.origUSD ? GF.adjust(h.origUSD, 'USD', GF.hwYear(h, 'USD')) : null;
  const count = GAMES.filter((g) => (data.platforms.find((p) => p.slug === slug) || {}).key === g.platform).length;
  return `<a class="sc-card sc-con" href="/consoles/${slug}/"><span class="sc-pic" data-y="${GF.hwYear(h, 'USD')}" style="--g:${MAKER_TONES.tones[h.maker] || MAKER_TONES.default}"><img src="${esc(h.img)}" alt="" width="330" height="248" loading="lazy" decoding="async"></span><span class="body">`
    + `<span class="yr">${GF.hwYear(h, 'USD')} • US</span><span class="nm">${esc(name)}</span>`
    + `<span class="pr"><span class="stk">${h.origUSD ? fmt(h.origUSD, 'USD') : 'N/A'}</span>${adj ? `<span class="now">≈ ${fmt(adj.value, 'USD')} today</span>` : ''}</span>`
    + `<span class="go">Browse ${count} games →</span></span></a>`;
}).join('');
const scPs = hwById['c-20'];
const scPsAdj = GF.adjust(scPs.origUSD, 'USD', scPs.year);
const scReceipt = `<div class="sc-receipt-wrap"><div class="sc-sticker" aria-hidden="true">WAS IT<br>CHEAPER?</div>`
  + `<a class="sc-receipt" href="/consoles/playstation/"><p class="c b">GAMEFLATION STORES</p><p class="c">receipt • ${scPs.year} • US</p>`
  + `<p class="r"><span>PLAYSTATION</span><span>${fmt(scPs.origUSD, 'USD')}</span></p><hr>`
  + `<p class="r b"><span>TODAY</span><span>≈ ${fmt(scPsAdj.value, 'USD')}</span></p>`
  + `<p class="s">US CPI-U • adjusted to ${esc(short(target))}</p></a></div>`;
const fill = (html) => html
  .replace(/\{\{CONSOLE_GRID\}\}/g, scGrid)
  .replace('{{TOOL_RECEIPT}}', () => toolPics().receipt).replace('{{TOOL_PAIR}}', () => toolPics().pair).replace('{{TOOL_CALC}}', () => toolPics().calc)
  .replace(/\{\{RECEIPT\}\}/g, scReceipt)
  .replace(/\{\{STORE_PROMO\}\}/g, () => require('./store-page')({ esc, ROOT }).promo())
  .replace(/\{\{YEAR_LINKS\}\}/g, () => YEARS.map((y) => `<a href="/years/${y}/">${y}</a>`).join(''))
  .replace(/\{\{GAME_COUNT\}\}/g, String(GAMES.length))
  .replace(/\{\{HARDWARE_COUNT\}\}/g, String(data.hardware.length))
  .replace(/\{\{CPI_TARGET_UPPER\}\}/g, target.toUpperCase())
  .replace(/\{\{CPI_TARGET_SHORT\}\}/g, short(target).toUpperCase())
  .replace(/\{\{CPI_TARGET\}\}/g, target)
  .replace(/\{\{SMB_TODAY\}\}/g, smb.adjusted ? fmt(smb.adjusted.value, 'USD') : 'n/a')
  .replace(/\{\{EX_FACTOR\}\}/g, ex.factor.toFixed(2))
  .replace(/\{\{EX_RESULT\}\}/g, fmt(ex.value, 'USD'));

const css = (template.match(/<style>([\s\S]*?)<\/style>/) || [])[1];
if (!css) throw new Error('no <style> block in template');

function noscriptHome() {
  const items = data.platforms.map((p) => {
    const list = GAMES.filter((g) => g.platform === p.key);
    return `<li><a href="/consoles/${p.slug}/">${esc(p.fullName)}</a> (${list.length} games)</li>`;
  }).join('');
  const fav = data.featured.ids.map((id) => BY_ID[id]).map((g) => `<li><a href="/games/${g.id}/">${esc(g.title)}</a> (${esc(PLAT[g.platform].name)}, ${g.year})</li>`).join('');
  return `<noscript><div class="main"><p class="search-meta">JavaScript is off, so here are plain links. The catalogue has <b>${GAMES.length}</b> games.</p>
<h2 class="search-meta">Consoles</h2><ul class="noscript-list">${items}<li><a href="/games/">All games A–Z</a></li><li><a href="/franchises/">Franchises</a></li><li><a href="/years/">Games by year</a></li><li><a href="/insights/">Video game prices over time</a></li><li><a href="/compare/">Compare consoles</a></li><li><a href="/video-game-inflation-calculator/">Inflation calculator</a></li><li><a href="/what-did-your-childhood-cost/">What did your childhood cost?</a></li><li><a href="/about/methodology/">Methodology</a></li></ul>
<h2 class="search-meta">Favourites</h2><ul class="noscript-list">${fav}</ul></div></noscript>`;
}
// One price per franchise entry, resolved once and used everywhere (homepage chart and modal, franchise pages).
// A linked entry takes the US price and evidence status of its catalogue game; an unlinked one keeps its own figure.
function resolveFranchisePrices(franchises, byId) {
  for (const f of franchises) for (const e of f.games) {
    const g = e.ref ? byId[e.ref] : null;
    const r = g && g.releases.find((x) => x.region === 'US');
    if (r && r.amount != null && r.status !== 'unknown' && r.status !== 'not-released') { e.usd = r.amount; e.usdStatus = r.status; }
  }
  return franchises;
}
resolveFranchisePrices(data.franchises, BY_ID);
// Franchise pages module; also gives each franchise its three-cover preview for the homepage cards
const FX_CTX = { GF, fmt, esc, data, GAMES, BY_ID, PLAT, EDITORIAL, HISTORY, ABOUT, target, ROOT, recs: (o) => STORE.recs(o) };
const FX = require('./franchise-pages')(FX_CTX);
for (const f of data.franchises) { const t = FX.theme(f); f.fan = FX.fanPicks(f); f.fx = { ground: t.ground, accent: t.accent, text: t.text }; }
const gfDataJs = 'const GF_DATA=' + JSON.stringify(browserData(data)).replace(/</g, '\\u003c') + ';';
let home = fill(template)
  .replace('/*@@MAKER_TONES@@*/{}', () => JSON.stringify(MAKER_TONES))
  .replace('/*@@GF_DATA@@*/', () => gfDataJs)
  .replace('/*@@GF_CORE@@*/', () => coreJs)
  .replace('/*@@GF_APP@@*/', () => appJs)
  .replace('<!--@@NOSCRIPT@@-->', () => noscriptHome());
if (/\{\{[A-Z_]+\}\}|@@GF_|@@NOSCRIPT/.test(home)) throw new Error('unfilled placeholder in homepage');
fs.rmSync(DIST, { recursive: true, force: true });
write('index.html', home);
write('assets/site.css', fill(css.replace(themeUi, () => ''))); // pages.css ends with the interface layer

// ---------------------------------------------------------------------------
// Shared page shell for generated pages
const NAV_LINKS = [['/', 'Home'], ['/games/', 'All games'], ['/consoles/', 'Consoles'], ['/handhelds/', 'Handhelds'], ['/franchises/', 'Franchises'], ['/insights/', 'Insights'], ['/?tab=facts', 'Fun facts'], ['/years/', 'Years'], ['/retro-store/', 'Gift store'], ['/gift-planner/', 'Gift planner'], ['/compare/', 'Compare'], ['/video-game-inflation-calculator/', 'Calculator'], ['/what-did-your-childhood-cost/', 'My Childhood'], ['/about/methodology/', 'Methodology']];
// The current section is marked, and the bar shows a scroll cue on phones.
function nav(canonical, section, links = NAV_LINKS) {
  const here = section || (canonical ? links.filter(([u]) => u !== '/' && canonical.startsWith(u)).sort((a, b) => b[0].length - a[0].length).map(([u]) => u)[0] : null);
  return `<div class="gf-nav-wrap"><nav class="gf-nav" aria-label="Main">${links.map(([u, n]) => `<a href="${u}"${u === here ? ' aria-current="page"' : ''}>${n}${n === 'My Childhood' ? '<b class="kid-n" data-kid-n hidden></b>' : ''}</a>`).join('')}</nav></div>`;
}
// Every data table scrolls inside a labelled region with its first column kept visible.
function labelTables(html, fallback) {
  let out = '', last = 0;
  const re = /<div class="gf-table-wrap">/g; let m;
  while ((m = re.exec(html))) {
    const before = html.slice(0, m.index), hs = [...before.matchAll(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/g)];
    const label = (hs.length ? hs[hs.length - 1][1] : fallback).replace(/<[^>]+>/g, '').trim();
    out += html.slice(last, m.index) + `<div class="gf-table-wrap" role="region" tabindex="0" aria-label="${esc(label.replace(/&amp;/g, '&'))} (table)">`;
    last = m.index + m[0].length;
  }
  return out + html.slice(last);
}
function shell({ title, description, canonical, image, imageAlt, body, jsonld, robots, scripts, section, ogUrl, imageSize, mainClass, head, lang, navLinks, foot }) {
  body = labelTables(body, title);
  if (!image) { image = SITE + '/art/social-card.jpg'; imageSize = [1200, 630]; imageAlt = 'Gameflation: game prices then and now, with the box covers of Super Mario Bros. 3, Sonic the Hedgehog 2 and Crash Bandicoot'; }
  const img = image;
  return `<!DOCTYPE html>
<html lang="${lang || 'en'}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index, follow'}">
${canonical ? `<link rel="canonical" href="${SITE}${canonical}">` : ''}
<meta name="theme-color" content="#171819">
<script>try{if(localStorage.getItem('gfTheme')==='light'){document.documentElement.setAttribute('data-theme','light');document.querySelector('meta[name=theme-color]').content='#F8F7F2'}}catch(e){}</script>
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Gameflation">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${canonical ? `<meta property="og:url" content="${ogUrl || SITE + canonical}">` : ''}
<meta property="og:image" content="${esc(img)}">${imageSize ? `\n<meta property="og:image:width" content="${imageSize[0]}">\n<meta property="og:image:height" content="${imageSize[1]}">` : ''}
${imageAlt ? `<meta property="og:image:alt" content="${esc(imageAlt)}">` : ''}
<meta name="twitter:card" content="${image && !imageSize ? 'summary' : 'summary_large_image'}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(img)}">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Anton&text=0123456789&display=swap" rel="stylesheet">
${head ? head + '\n' : ''}<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/pages.css">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-2XF7ED1Z60"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-2XF7ED1Z60');</script>
</head>
<body class="gf-ui gf-page">
${lang ? '' : '<div class="sc-strip">THE REAL COST OF GAMING • NES TO XBOX</div>'}
<header class="gf-head"><a class="gf-logo" href="/">GAME<span>FLATION</span></a>
<button type="button" class="gf-theme" id="gfTheme" aria-label="Switch to light mode" title="Switch to light mode" onclick="gfToggleTheme()"><svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7"/></svg><svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.2 8.2 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z"/></svg></button></header>
${nav(canonical, section, navLinks)}
<main class="${mainClass || 'gf-main'}">
${body}
</main>
${foot ? `<footer class="gf-foot">${esc(foot)}</footer>` : `<footer class="gf-foot">Prices adjusted with official indices to ${esc(target)} (US: BLS CPI-U · UK: ONS CPI) — <a href="/about/methodology/">methodology and sources</a>. Gameflation is an independent fan site.</footer>`}
<script>
function gfThemeLabel(){var l=document.documentElement.getAttribute('data-theme')==='light',b=document.getElementById('gfTheme'),t=l?'Switch to dark mode':'Switch to light mode',m=document.querySelector('meta[name=theme-color]');if(b){b.setAttribute('aria-label',t);b.title=t}if(m)m.content=l?'#F8F7F2':'#171819'}
function gfToggleTheme(){var r=document.documentElement,l=r.getAttribute('data-theme')!=='light';if(l)r.setAttribute('data-theme','light');else r.removeAttribute('data-theme');try{localStorage.setItem('gfTheme',l?'light':'dark')}catch(e){}gfThemeLabel();document.dispatchEvent(new Event('gfthemechange'))}
gfThemeLabel();
(function(){function cue(w,inner){var f=function(){var o=inner.scrollWidth-inner.clientWidth>2;w.classList.toggle('scrolls',o);w.classList.toggle('at-end',!o||inner.scrollLeft>=inner.scrollWidth-inner.clientWidth-2)};inner.addEventListener('scroll',f,{passive:true});window.addEventListener('resize',f);f()}
var n=document.querySelector('.gf-nav'),c=n&&n.querySelector('[aria-current]');if(n){cue(n.parentNode,n);if(c&&n.scrollWidth>n.clientWidth)n.scrollLeft=Math.max(0,c.offsetLeft-n.clientWidth/2+c.offsetWidth/2)}
document.querySelectorAll('.gf-table-wrap').forEach(function(w){cue(w,w)})})();
function gfShare(t,u){var d={title:t,text:t,url:u};if(navigator.share){navigator.share(d).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(t+'\\n'+u).then(function(){var e=document.getElementById('gfToast');if(e){e.hidden=false;setTimeout(function(){e.hidden=true},2000)}})}else{prompt('Copy this link:',u)}}
</script>
<script src="/assets/gf-collection.js" defer></script>
${scripts || ''}
<style>.gf-top{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:900;width:48px;height:48px;display:flex;align-items:center;justify-content:center;background:#FF8A3D;color:#120B22;border:2px solid #120B22;border-radius:0;box-shadow:4px 4px 0 #120B22;cursor:pointer;padding:0;opacity:0;visibility:hidden;transform:translateY(12px);transition:opacity .18s,transform .18s,visibility .18s;-webkit-tap-highlight-color:transparent}.gf-top.on{opacity:1;visibility:visible;transform:none}.gf-top:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #120B22}.gf-top:focus-visible{outline:3px solid #F7C948;outline-offset:2px}.gf-top svg{width:22px;height:22px;display:block}body.scroll-locked .gf-top{display:none}@media(prefers-reduced-motion:reduce){.gf-top{transition:none}}@media print{.gf-top{display:none}}</style>
<button type="button" class="gf-top" id="gfTop" aria-label="Back to top" title="Back to top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 3 13h6v7h6v-7h6z" fill="currentColor"/></svg></button>
<script>(function(){var b=document.getElementById('gfTop');if(!b)return;if(b.parentNode!==document.body)document.body.appendChild(b);var t=0;function f(){t=0;b.classList.toggle('on',(window.pageYOffset||document.documentElement.scrollTop)>600)}window.addEventListener('scroll',function(){if(!t)t=requestAnimationFrame(f)},{passive:true});b.addEventListener('click',function(){window.scrollTo(0,0);b.blur()});f()})();</script>
</body>
</html>
`;
}
const crumbs = (list) => `<nav class="gf-crumbs" aria-label="Breadcrumb">${list.map(([n, u], i) => (i < list.length - 1 ? `<a href="${u}">${esc(n)}</a> › ` : `<span aria-current="page">${esc(n)}</span>`)).join('')}</nav>`;
const crumbsLd = (list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) });
const chip = (st) => st === 'estimated' ? '' : `<span class="ev-chip ev-${st}" title="${esc(GF.STATUS[st].help)}">${GF.STATUS[st].short}</span>`;
function titleCard(g, big) {
  const p = PLAT[g.platform];
  return `<div class="title-card${big ? ' big' : ''}" role="img" aria-label="${esc(g.title)} — ${esc(p.name)} ${g.year} (no box art yet)"><div class="title-card-sys">${esc(p.name)}</div><div class="title-card-name">${esc(g.title)}</div><div class="title-card-year">${g.year}</div></div>`;
}
function art(g, big) {
  if (!g.art || !artOk(g.art)) throw new Error('No cover for ' + g.id + ': every game needs box art (art field + file) before the site will build');
  return `${titleCard(g, big).replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"')}<img src="${esc(g.art)}" alt="${esc(g.title)} box art (${esc(PLAT[g.platform].name)})" class="box-art-img" width="480" height="480" ${big ? '' : 'loading="lazy" '}decoding="async" onload="this.previousElementSibling&&this.previousElementSibling.remove()" onerror="this.remove()">`;
}
const artCache = {};
function artOk(u) { if (!(u in artCache)) artCache[u] = fs.existsSync(path.join(ROOT, decodeURI(u))); return artCache[u]; }
function headline(g) {
  for (const c of ['USD', 'GBP']) { const f = GF.priceFacts(g, c); if (f.amount != null && f.adjusted) return Object.assign({ cur: c }, f); }
  for (const c of ['USD', 'GBP']) { const f = GF.priceFacts(g, c); if (f.amount != null) return Object.assign({ cur: c }, f); }
  // Japan-only games (never released in the US or UK) still lead with their yen price
  if (!g.releases.some((r) => ['USD', 'GBP'].includes(r.currency) && r.status !== 'not-released')) { const f = GF.priceFacts(g, 'JPY'); if (f.amount != null) return Object.assign({ cur: 'JPY' }, f); }
  return null; // never lead with yen: a Japan-only price stays in the game's own table
}
function franchisesFor(g) { return data.franchises.filter((f) => f.games.some((e) => e.ref === g.id)); }

// ---------------------------------------------------------------------------
// "What the full set really cost" (data/full-sets.json): a game that needed other cartridges, added up from the catalogue.
const FULL_SETS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/full-sets.json'), 'utf8')).games;
for (const [id, s] of Object.entries(FULL_SETS)) for (const x of [id, ...s.items.map((i) => i.id), ...(s.freeWith ? [s.freeWith.id] : [])]) {
  if (!BY_ID[x]) { console.error('BUILD FAILED — full-sets.json: unknown game id ' + x); process.exit(1); }
}
function fullSetBlock(g) {
  const s = FULL_SETS[g.id];
  if (!s) return '';
  const c = s.currency, rows = s.items.map((i) => ({ i, g: BY_ID[i.id], f: GF.priceFacts(BY_ID[i.id], c) }));
  if (rows.some((r) => !r.f.adjusted)) return ''; // never show a total with a price missing
  const whole = (n) => fmt(Math.round(n), c);
  const then = rows.reduce((n, r) => n + r.f.amount, 0), now = rows.reduce((n, r) => n + r.f.adjusted.exact, 0);
  const free = s.freeWith && rows.find((r) => r.i.id === s.freeWith.id);
  return `<section class="gf-fullset"><h2>${esc(s.heading)}</h2>
  <p>${esc(s.intro)} At US launch prices that comes to <b>${fmt(Math.round(then * 100) / 100, c)}</b>, or about <b>${whole(now)}</b> in ${esc(target)} money.</p>
  <div class="gf-table-wrap"><table class="gf-table"><thead><tr><th scope="col">Cartridge</th><th scope="col">Launch price</th><th scope="col">In today's money</th></tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r.g.id === g.id ? esc(r.g.title) : `<a href="/games/${r.g.id}/">${esc(r.g.title)}</a>`} (${r.f.year})<small>${esc(r.i.adds)}</small></th><td>${fmt(r.f.amount, c)}</td><td>${fmt(r.f.adjusted.value, c)}</td></tr>`).join('')}</tbody><tfoot><tr><th scope="row">All ${rows.length} together</th><td>${fmt(Math.round(then * 100) / 100, c)}</td><td>${whole(now)}</td></tr></tfoot></table></div>
  ${free ? `<p>${esc(s.freeWith.text)} Without it, the set comes to about <b>${whole(now - free.f.adjusted.exact)}</b> today.</p>` : ''}
  <p class="gf-note">Each price is adjusted from its own year. The total is rounded once at the end, so it can differ by a dollar from the lines above. How the cartridges work together: ${s.sources.map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a>`).join('; ')}.</p></section>`;
}
// Game pages
// ---------- small pictures on the three homepage tools ----------
// Decoration only: hidden from screen readers. The NES figures on the receipt come from the data, so they never go stale.
function toolPics() {
  const by = (id) => data.hardware.find((h) => h.id === id), nes = by('c-05'), snes = by('c-13'), gen = by('c-09');
  const today = Math.round(GF.adjust(nes.origUSD, 'USD', nes.year).value);
  const pic = (h, c) => `<img class="${c}" src="${esc(h.img)}" alt="" width="${h.imgW}" height="${h.imgH}" loading="lazy" decoding="async" onerror="this.remove()">`;
  // The inflation joke: a $50 game from 1990 as a small coin, today's money as a giant one.
  const coins = require('./pictures').coins('$50', '$' + Math.round(GF.adjust(50, 'USD', 1990).value));
  return {
    receipt: `<span class="tp tp-rec" aria-hidden="true"><span class="tp-paper"><span>GAMEFLATION</span><span>NES ${nes.origUSD.toFixed(2)}</span><span>TODAY $${today}</span></span></span>`,
    pair: `<span class="tp tp-duo" aria-hidden="true">${pic(snes, 'tp-a')}${pic(gen, 'tp-b')}</span>`,
    calc: `<span class="tp tp-coin" aria-hidden="true">${coins}</span>`,
  };
}
// "About the game" sits on the colour of the console's maker, the same colours as the console cards.
const aboutTone = (p) => `--g:${MAKER_TONES.tones[(data.hardware.find((h) => h.id === p.console) || {}).maker] || MAKER_TONES.default}`;
// ---------- gameplay screenshot in "About the game" (trial, see docs/gameplay-screenshots.md) ----------
// data/gameplay.json lists pictures by game id. Only entries marked "cleared": true are ever published.
// GAMEPLAY_PREVIEW=1 shows the rest on a local build so the layout can be judged. No entry, or a picture that fails, leaves no gap.
const GAMEPLAY = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/gameplay.json'), 'utf8')).games;
function withShot(g, p, html) {
  const x = GAMEPLAY[g.id];
  if (!x || !(x.cleared === true || process.env.GAMEPLAY_PREVIEW === '1')) return html;
  const fig = `<figure class="gf-shot"><img src="${esc(x.img)}" alt="${esc(x.alt)}" width="${x.w}" height="${x.h}" loading="lazy" decoding="async" onerror="this.parentNode.remove()"><figcaption>${esc(g.title)} · ${esc(p.name)}, ${g.year}${x.credit ? ` · ${esc(x.credit)}` : ''}</figcaption></figure>`;
  const lead = html.indexOf('gf-about-lead'), at = html.indexOf('</p>', html.indexOf('<p>', lead < 0 ? 0 : lead));
  return at < 0 ? html : html.slice(0, at + 4) + fig + html.slice(at + 4);
}
// ---------- source receipts ----------
// Every citation is printed like a till receipt. Nothing in the record is dropped: the source string is only re-spaced,
// and the note keeps all its wording apart from Sega Retro's stock sentence, whose caveat is restated in full.
const srcHost = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'link'; } };
const RECEIPT_REGION = { US: 'US', UK: 'UK', JP: 'Japan' };
// "GamePro, November 1994, p.74" → "GamePro · November 1994 · p. 74". Commas inside quotes, brackets, dates and company names stay.
function citeLine(src) {
  const out = []; let cur = '', depth = 0, quote = false;
  const s = String(src || '').replace(/\bp\.(?=\d)/g, 'p. ');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '"') quote = !quote; else if (/[([“‘]/.test(ch)) depth++; else if (/[)\]”’]/.test(ch) && depth) depth--;
    if (ch === "'" && (/[\s,(]/.test(s[i - 1] || ' ') ? /'(?=[,\s(;.:)]|$)/.test(s.slice(i + 1)) && !quote : false)) { const end = s.slice(i + 1).search(/'(?=[,\s(;.:)]|$)/); cur += s.slice(i, i + end + 2); i += end + 1; continue; }
    const next = s.slice(i + 1);
    if (ch === ',' && !depth && !quote && /^\s/.test(next) && !/^\s+(Ltd|Inc|LLC)\b/.test(next) && !(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? \d{1,2}$/i.test(cur) && /^\s+\d{4}\b/.test(next))) { out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur.trim());
  return out.filter(Boolean).join(' · ');
}
function receiptText(r) {
  const note = GF.noteText(r, GF.STATUS[r.status].help), m = note.match(/^Sega Retro lists the (?:US|UK|JP|EU|Japanese) (RRP|price|recommended price) as [£$¥][\d,.]*\d((?:, | \()[^.]*)?\.\s*([\s\S]*?)\s*Taken from their cited source, not checked against the original( scan)? by us\.\s*([\s\S]*)$/);
  let cite = String(r.source || ''), via = '';
  const c = cite.match(/^(Sega Retro[^,]*), citing: ([\s\S]+)$/);
  if (c) { cite = c[2]; via = c[1]; }
  if (!m || !via) return { cite: citeLine(r.source), note };
  const what = /^(press release)/i.test(cite) ? 'release' : /^archived/i.test(cite) ? 'page' : /^scan/i.test(cite) ? 'scan' : 'page';
  return { cite: citeLine(cite), note: `Cited by Sega Retro${via.length > 10 ? ` (${via.slice(10).trim()})` : ''}${m[1] === 'price' ? '' : ' as the recommended retail price (RRP)'}${m[2] || ''}. ${m[3] ? m[3] + ' ' : ''}Original ${what} not checked by Gameflation.${m[5] ? ' ' + m[5] : ''}` };
}
function sourceReceipt(g, r) {
  const t = receiptText(r), region = RECEIPT_REGION[r.region] || r.regionName;
  const amount = r.amount != null ? fmt(r.amount, r.currency) : r.status === 'not-released' ? 'Not released' : 'Not confirmed yet';
  return `<li><div class="sr"><p class="sr-top">${esc(region)} price <span aria-hidden="true">/</span> ${esc(GF.STATUS[r.status].label)}</p><p class="sr-row"><b>${esc(g.title)}</b> <b class="sr-amt">${amount}</b></p><div class="sr-body">${t.cite ? `<p>${esc(t.cite)}</p>` : ''}<p>${esc(t.note)}</p></div></div>${r.evidence ? `<a href="${esc(r.evidence)}" target="_blank" rel="noopener">Source: ${esc(srcHost(r.evidence))} ↗</a>` : ''}</li>`;
}
// Insights: figures first, because game pages mention their place in them.
const INSIGHTS = require('./insights-page'), INSIGHT_DATA = INSIGHTS.compute({ GF, GAMES, HW: data.hardware, PLAT, franchises: data.franchises });
let INSIGHT_PICS = [];
function insightsPage() {
  const reg = path.join(ROOT, 'data/insights-graphics.json'), pics = fs.existsSync(reg) ? JSON.parse(fs.readFileSync(reg, 'utf8')).graphics : {};
  const P = INSIGHTS.render({ GF, esc, crumbs, crumbsLd, SITE, target, YEARS, BY_ID, PLAT, artOk, pics }, INSIGHT_DATA); INSIGHT_PICS = P.pics;
  if (process.env.GF_INSIGHTS_OUT) fs.writeFileSync(process.env.GF_INSIGHTS_OUT, JSON.stringify({ hashes: P.hashes, strips: Object.fromEntries(P.genres.map((n) => [INSIGHTS.stripSlug(n), INSIGHTS.genreCovers(INSIGHT_DATA, n, artOk)])) }));
  else if (P.pics.length < P.ids.length) console.log(`note: ${P.ids.length - P.pics.length} Insights share pictures are out of date and hidden. Run node scripts/insights-graphics.js`);
  return shell({ title: P.title, description: P.desc, canonical: P.url, body: P.html, jsonld: P.jsonld, mainClass: 'gf-main gf-main-wide', scripts: '<script src="/assets/gf-insights.js" defer></script>',
    head: '<link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@900&display=swap" rel="stylesheet">',
    ...(P.image ? { image: P.image, imageSize: [1200, 630], imageAlt: 'Are video games actually getting more expensive? The average game, then and in today’s money.' } : {}) });
}
const ORDINAL = ['the', 'the second', 'the third', 'the fourth', 'the fifth', 'the sixth', 'the seventh', 'the eighth', 'the ninth', 'the tenth', 'the eleventh', 'the twelfth'];
const dearest = (g) => { const i = INSIGHT_DATA.expensive.findIndex((r) => r.g === g); return i < 0 ? '' : `<p class="gf-note">In today’s money this is <a href="/insights/#most-expensive-games">${ORDINAL[i]} most expensive game at launch</a> in our catalogue.</p>`; };
function gamePage(g) {
  const p = PLAT[g.platform];
  const h = headline(g);
  const url = `/games/${g.id}/`;
  const trail = [['Home', '/'], [p.name, `/consoles/${p.slug}/`], [g.title, url]];
  const rows = g.releases.map((r) => {
    const f = GF.priceFacts(g, r.currency);
    const when = r.status === 'not-released' ? '—' : esc(r.date || '—');
    const price = r.status === 'not-released' ? 'Not released' : f.amount == null ? 'Not confirmed yet' : fmt(f.amount, r.currency);
    const today = f.adjusted ? fmt(f.adjusted.value, r.currency) : '—';
    const hrs = f.hours ? `${f.hours.hours.toFixed(1)}h` : '—';
    return `<tr${h && h.release === r ? ' class="mg-on"' : ''}><th scope="row">${GF.FLAG[r.currency]} ${esc(r.regionName)}</th><td>${when}</td><td>${price}</td><td>${chip(r.status)}</td><td>${today}</td><td>${hrs}</td></tr>`;
  }).join('');
  const whereOf = (r) => ({ 'North America': 'in North America', 'United Kingdom': 'in the United Kingdom', Japan: 'in Japan' })[r.regionName] || 'in ' + esc(r.regionName);
  const evTag = h && h.status !== 'estimated' ? ` (${GF.STATUS[h.status].label.toLowerCase()})` : '';
  const relYear = h ? (h.releaseYear || g.year) : g.year;
  const answer = h
    ? `<p class="gf-answer">` + (h.observedLater
        ? `<b>${esc(g.title)}</b> launched ${whereOf(h.release)} in ${relYear}. A ${h.year} source prices it at <b>${fmt(h.amount, h.cur)}</b>${evTag}, the earliest price we have evidence for.`
        : `<b>${esc(g.title)}</b> launched ${whereOf(h.release)} in ${relYear} at <b>${fmt(h.amount, h.cur)}</b>${evTag}.`) +
      (h.adjusted ? ` That is about <b class="now">${fmt(h.adjusted.value, h.cur)}</b> in ${esc(h.adjusted.targetPeriod)} money` + (h.hours ? `, or <b>${h.hours.hours.toFixed(1)} hours</b> of work at the average ${h.cur === 'USD' ? 'US' : 'UK'} hourly wage of the time.` : '.')
        : (h.hours ? ` That was <b>${h.hours.hours.toFixed(1)} hours</b> of work at the average ${h.cur === 'USD' ? 'US' : 'UK'} hourly wage of the time.` : '')) + `</p>`
    : `<p class="gf-answer">We haven’t confirmed the ${g.releases.some((r) => r.currency === 'USD' && r.status !== 'not-released') ? 'US' : 'UK'} launch price for <b>${esc(g.title)}</b> yet.${g.releases.some((r) => r.currency === 'JPY' && r.amount != null) ? ' The Japanese launch price is in the table below.' : ''}</p>`;
  // The question people type into Google, answered straight underneath. One release year and one figure, so it never claims more than the answer does.
  const question = `How much did ${g.title} cost ${h && h.observedLater ? 'new' : 'in ' + relYear}?`;
  const calc = ['USD', 'GBP', 'JPY'].map((c) => {
    const f = GF.priceFacts(g, c);
    if (!f.adjusted) return '';
    const a = f.adjusted;
    return `<li>${fmt(f.amount, c)} × ${a.targetIndex} (${esc(a.targetPeriod)}) ÷ ${a.baseIndex} (${f.year} annual average) = <b>${fmt(a.value, c)}</b> ${GF.nearest(c)}. <span class="calc-src">${esc(a.publisher)}, ${esc(a.series)}.</span></li>`;
  }).join('');
  const hoursNotes = ['USD', 'GBP'].map((c) => { const f = GF.priceFacts(g, c); return f.hours ? `<li>${c === 'USD' ? 'US' : 'UK'}: ${fmt(f.amount, c)} ÷ ${GF.SYMBOL[c]}${f.hours.wage.toFixed(2)} an hour (${f.year}) = ${f.hours.hours.toFixed(1)} hours. <span class="calc-src">${esc(f.hours.measure)} — ${esc(f.hours.publisher)}.</span></li>` : ''; }).join('');
  const evidence = g.releases.filter((r) => r.evidence || (r.status !== 'estimated' && !r.guess)).map((r) => sourceReceipt(g, r)).join('');
  const frs = franchisesFor(g);
  const similar = GAMES.filter((x) => x.platform === g.platform && x.id !== g.id && Math.abs(x.year - g.year) <= 1).sort((a, b) => (b.rating || 0) - (a.rating || 0) || a.title.localeCompare(b.title)).slice(0, 6);
  const desc = h
    ? `${g.title} (${p.name}, ${relYear}) ${h.observedLater ? `was priced at ${fmt(h.amount, h.cur)} in ${h.year}` : `launched at ${fmt(h.amount, h.cur)}`}${h.adjusted ? ` — about ${fmt(h.adjusted.value, h.cur)} in ${h.adjusted.targetPeriod} money` : ''}. Launch prices by region, inflation-adjusted values and hours of work to buy it.`
    : `${g.title} (${p.name}, ${g.year}): when it came out, and its launch prices so far. We only show prices we have a source for.`;
  const fit = (t) => (t.length + 13 <= 62 ? t + ' | Gameflation' : t);
  const titleTag = fit(h && h.adjusted ? `${g.title} (${p.name}) price in ${h.observedLater ? h.year : relYear}: ${fmt(h.amount, h.cur)}, now ${fmt(h.adjusted.value, h.cur)}` : `${g.title} (${p.name}, ${g.year}) launch price`);
  const body = `${crumbs(trail)}
<article class="gf-game">
  <div class="gf-game-top">
    <div class="mg-cover"><p class="mg-tag" style="--t:${stripTone(p)}">${esc(p.name)}${/^ps\d/.test(p.key) ? '<span aria-hidden="true">△ ○ × □</span>' : ''}</p><div class="modal-box-art gf-art" style="aspect-ratio:${coverShape(g.art)}">${art(g, true)}</div></div>
    <div class="mg-copy"><div class="mg-head">
      <h1>${esc(g.title)}</h1>
      <p class="gf-sub">${esc(p.fullName)} · ${g.year}${g.publisher ? ' · ' + esc(g.publisher) : ''}${g.genre ? ' · ' + esc(g.genre) : ''}</p>
      </div><div class="mg-lower"><h2 class="gf-q">${esc(question)}</h2>
      <div class="mg-answer">${answer}${pricePanel(h)}</div>${dearest(g)}
      <p class="gf-actions">${addToChildhood([g.id], g.title)} <button class="share-btn" type="button" onclick="gfShare(${esc(JSON.stringify(desc.split(' Launch prices')[0]))},'${SITE}${url}')">Share</button> <a class="share-btn" href="/consoles/${p.slug}/">All ${esc(p.name)} games</a> <span id="gfToast" class="gf-toast" hidden>Link copied</span></p>
    </div></div>
  </div>
  <h2 class="px mg-rule">Launch prices by territory</h2>
  <div class="gf-table-wrap"><table class="gf-table mg-table"><thead><tr><th scope="col">Territory</th><th scope="col">Released</th><th scope="col">Launch price</th><th scope="col">Source</th><th scope="col">In today's money*</th><th scope="col">Hours of work</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="gf-note">* Japanese prices are adjusted to the ${esc(data.cpi.JPY.target.period)}. Every price shown has a source. Where we haven’t confirmed one yet, we say so.</p>
${STORE.recs({ gameId: g.id, title: g.title, siteFranchises: frs.map((f) => f.name), platform: g.platform, slide: 12 })}
  ${fullSetBlock(g)}
  <details class="gf-details"><summary>How it is calculated</summary><div>
  <ul class="gf-list">${calc || '<li>No adjusted figure: the launch price or the index for that year is missing.</li>'}${hoursNotes}</ul>
  <p class="gf-note">Official price indexes are compared as annual averages, so the average for the year of the price is used whatever the exact release date, and the result is rounded to the nearest whole unit. <a href="/about/methodology/">Full methodology</a>.</p>
  </div></details>
  ${evidence ? `<details class="gf-src"><summary><h2>Source notes</h2><span class="gf-src-n">${(evidence.match(/<li/g) || []).length} ${(evidence.match(/<li/g) || []).length === 1 ? 'note' : 'notes'}</span></summary><ul class="sr-list">${evidence}</ul></details>` : ''}
  ${g.layer === 'hand-picked' ? `<p class="gf-note gf-pick">Hand-picked for Gameflation: ${esc(g.pick.reason)}. Not one of the console's best-sellers, but a game worth knowing.</p>` : ''}
  ${g.desc || g.story || HISTORY.games[g.id] ? withShot(g, p, `<section class="gf-story gf-about" style="${aboutTone(p)}" data-y="${g.year}"><h2>About the game</h2>${g.desc && !leadRepeats(g) ? `<p class="gf-about-lead">${esc(g.desc)}</p>` : ''}${g.story && !ABOUT[g.id] ? `<p>${esc(g.story)}</p>` : ''}${HISTORY.games[g.id] ? storyBlock(HISTORY.games[g.id], true, ABOUT[g.id]) : ''}${g.sales ? `<p class="gf-note">Reported sales: ${esc(g.sales)}.</p>` : ''}</section>`) : (g.sales ? `<p class="gf-note">Reported sales: ${esc(g.sales)}.</p>` : '')}
  <h2>Explore more</h2>
  <ul class="gf-list">
    <li>All <a href="/consoles/${p.slug}/">${esc(p.name)} games</a></li>
    ${p.key === 'gb' ? '<li>Every handheld it played on, and what it cost: <a href="/handhelds/">handhelds then and now</a></li>' : ''}
    ${frs.map((f) => `<li>The <a href="/franchises/${f.slug}/">${esc(f.name)}</a> franchise price history</li>`).join('')}
  </ul>
  ${similar.length ? `<h2>Other ${esc(p.name)} games from around ${g.year}</h2><ul class="gf-links">${similar.map((x) => `<li><a href="/games/${x.id}/">${esc(x.title)}</a> (${x.year})</li>`).join('')}</ul>` : ''}
</article>`;
  const ld = { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), Object.assign({ '@type': 'VideoGame', name: g.title, url: SITE + url, gamePlatform: p.fullName, datePublished: String(g.year) },
    g.publisher ? { publisher: { '@type': 'Organization', name: g.publisher } } : {}, g.genre ? { genre: g.genre } : {}, g.art && artOk(g.art) ? { image: abs(g.art) } : {})] };
  return shell({ title: titleTag, description: desc, canonical: url, image: g.art && artOk(g.art) ? abs(g.art) : null, imageAlt: `${g.title} box art`, body, jsonld: ld });
}

// Console hubs
function priceCellsFor(g, ev) {
  const h = headline(g);
  if (!h) return `<td>—</td><td>—</td>${ev ? `<td>${chip('unknown')}</td>` : ''}`;
  return `<td>${fmt(h.amount, h.cur)}</td><td>${h.adjusted ? fmt(h.adjusted.value, h.cur) : '—'}</td>${ev ? `<td>${chip(h.status)}</td>` : ''}`;
}
// All games page: search, console and decade filters, and sorting. Without JavaScript the full list still shows.
function gamesFilterBar() {
  const decades = [...new Set(GAMES.map((g) => Math.floor(g.year / 10) * 10))].sort();
  return `<form class="gl-bar" id="glBar" role="search" onsubmit="return false" hidden>
<label class="gl-f gl-search"><span>Search</span><input type="search" id="glQ" placeholder="Game title" autocomplete="off"></label>
<label class="gl-f"><span>Console</span><select id="glP"><option value="">All consoles</option>${data.platforms.map((p) => `<option value="${p.key}">${esc(p.name)} (${GAMES.filter((g) => g.platform === p.key).length})</option>`).join('')}</select></label>
<label class="gl-f"><span>Decade</span><select id="glD"><option value="">Any year</option>${decades.map((d) => `<option value="${d}">${d}s</option>`).join('')}</select></label>
<label class="gl-f"><span>Sort by</span><select id="glS"><option value="az">A to Z</option><option value="new">Newest first</option><option value="old">Oldest first</option><option value="dear">Dearest today (US$)</option><option value="cheap">Cheapest today (US$)</option></select></label>
<p class="gl-count" id="glCount" aria-live="polite"></p></form>`;
}
const SEARCH_NORM_JS = `function gfN(x){return String(x||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}function gfHit(t,q){var w=gfN(q).split(' ');for(var i=0;i<w.length;i++)if(w[i]&&t.indexOf(w[i])<0)return false;return true}`;
const searchKey = (...parts) => GF.tokens(parts.filter(Boolean).join(' ')).join(' ');
const GAMES_FILTER_JS = `(function(){${SEARCH_NORM_JS}var bar=document.getElementById('glBar');if(!bar)return;bar.hidden=false;var tb=document.querySelector('.gf-table tbody'),rows=[].slice.call(tb.rows),q=document.getElementById('glQ'),p=document.getElementById('glP'),d=document.getElementById('glD'),s=document.getElementById('glS'),c=document.getElementById('glCount'),none=document.getElementById('glNone'),wrap=document.querySelector('.gf-table-wrap');
rows.forEach(function(r,i){r._i=i;r._t=r.getAttribute('data-t');r._y=+r.getAttribute('data-y');r._a=r.getAttribute('data-a')===''?null:+r.getAttribute('data-a')});
function run(){var term=q.value.trim(),pv=p.value,dv=d.value,n=0;rows.forEach(function(r){var ok=(!term||gfHit(r._t,term))&&(!pv||r.getAttribute('data-p')===pv)&&(!dv||Math.floor(r._y/10)*10==dv);r.hidden=!ok;if(ok)n++});
var m=s.value,list=rows.slice();list.sort(function(a,b){if(m==='new')return b._y-a._y||a._i-b._i;if(m==='old')return a._y-b._y||a._i-b._i;if(m==='dear'||m==='cheap'){if(a._a==null&&b._a==null)return a._i-b._i;if(a._a==null)return 1;if(b._a==null)return -1;return m==='dear'?b._a-a._a:a._a-b._a}return a._i-b._i});
var f=document.createDocumentFragment();list.forEach(function(r){f.appendChild(r)});tb.appendChild(f);c.textContent='Showing '+n+' of '+rows.length+' games';none.hidden=n>0;wrap.hidden=n===0;
try{var u=new URLSearchParams();if(term)u.set('q',q.value.trim());if(pv)u.set('console',pv);if(dv)u.set('decade',dv);if(m!=='az')u.set('sort',m);history.replaceState(null,'',location.pathname+(u.toString()?'?'+u:''))}catch(e){}}
window.glReset=function(){q.value='';p.value='';d.value='';s.value='az';run()};
try{var u=new URLSearchParams(location.search);if(u.get('q'))q.value=u.get('q');if(u.get('console'))p.value=u.get('console');if(u.get('decade'))d.value=u.get('decade');if(u.get('sort'))s.value=u.get('sort')}catch(e){}
[q,p,d,s].forEach(function(el){el.addEventListener('input',run);el.addEventListener('change',run)});run()})();`;
function gameTable(list, filterable) {
  const ev = list.some((g) => { const h = headline(g); return !h || h.status !== 'estimated'; });
  return `<div class="gf-table-wrap"><table class="gf-table${ev ? '' : ' tl-fit'}"><thead><tr><th scope="col">Game</th><th scope="col">Year</th><th scope="col">Launch price</th><th scope="col">Today</th>${ev ? '<th scope="col">Source</th>' : ''}</tr></thead><tbody>${list.map((g) =>
    `<tr${filterable ? ((u) => ` data-t="${esc(searchKey(g.title, (g.aliases || []).join(' '), PLAT[g.platform].name, PLAT[g.platform].fullName, (PLAT[g.platform].aliases || []).join(' ')))}" data-p="${g.platform}" data-y="${g.year}" data-a="${u && u.amount != null && u.adjusted ? Math.round(u.adjusted.value * 100) / 100 : ''}"`)(GF.priceFacts(g, 'USD')) : ''}><th scope="row"><a href="/games/${g.id}/">${esc(g.title)}</a>${g.platform && list.some((x) => x.platform !== g.platform) ? ` <small>(${esc(PLAT[g.platform].name)})</small>` : ''}</th><td>${g.year}</td>${priceCellsFor(g, ev)}</tr>`).join('')}</tbody></table></div>`;
}
// Picture cards: one link per game, cover art (or its title card), launch price and today's money.
function gameCards(list) {
  const mixed = list.some((x) => x.platform !== list[0].platform);
  return `<ul class="gc-grid">${list.map((g) => {
    const h = headline(g);
    const price = h ? `${fmt(h.amount, h.cur)}${h.adjusted ? ` → <b>${fmt(h.adjusted.value, h.cur)}</b> today` : ''}` : 'US price not confirmed yet';
    return `<li><a class="gc" href="/games/${g.id}/"><div class="gc-art">${art(g, false)}</div><span class="gc-t">${esc(g.title)}</span><span class="gc-m">${g.year}${mixed ? ' · ' + esc(PLAT[g.platform].name) : ''}</span><span class="gc-p">${price}</span>${h && h.status !== 'estimated' ? chip(h.status) : ''}</a></li>`;
  }).join('')}</ul>`;
}
function consolePage(p) {
  const list = GAMES.filter((g) => g.platform === p.key).sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
  const url = `/consoles/${p.slug}/`;
  const trail = [['Home', '/'], ['Consoles', '/consoles/'], [p.name, url]];
  const avg = (a) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  const usd = list.map((g) => GF.priceFacts(g, 'USD')).filter((f) => f.amount != null);
  const avgNom = avg(usd.map((f) => f.amount)), avgAdj = avg(usd.filter((f) => f.adjusted).map((f) => f.adjusted.exact));
  const years = list.map((g) => g.year);
  const body = `${crumbs(trail)}
<h1>${esc(p.fullName)} game prices</h1>
<p class="gf-answer">${list.length} ${esc(p.name)} games from ${Math.min(...years)} to ${Math.max(...years)}. ${usd.length ? `The average US launch price ${usd.length < list.length ? `across the ${usd.length} game${usd.length === 1 ? '' : 's'} priced so far` : 'in the catalogue'} is <b>${fmt(Math.round(avgNom * 100) / 100, 'USD')}</b>${avgAdj != null ? `, about <b class="now">${fmt(Math.round(avgAdj), 'USD')}</b> in ${esc(target)} money` : ''}.` : 'US launch prices for these games are still being sourced.'} <a href="/insights/#prices-by-console">See how that compares with other consoles</a>.</p>
<p class="gf-actions"><a class="share-btn" href="/?tab=byConsole&amp;console=${p.key}">Browse with filters</a></p>
${hubHardware(p)}
${gameCards(list)}
<p class="gf-note">Every price shown has a source. Where we haven’t confirmed one yet, we say so. <a href="/about/methodology/">How the figures are worked out</a>.</p>
${STORE.recs({ key: p.key, platform: p.key, max: 3 })}`;
  const ld = { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'CollectionPage', name: `${p.fullName} game prices`, url: SITE + url }] };
  return shell({ title: `${p.name} game prices then and now (${list.length} games) | Gameflation`, description: `Launch prices of ${list.length} ${p.fullName} games in dollars, pounds and yen, adjusted for inflation with official price indices.`, canonical: url, body, jsonld: ld });
}
function indexPage(kind) {
  if (kind === 'games') {
    const list = [...GAMES].sort((a, b) => a.title.localeCompare(b.title) || a.year - b.year);
    return shell({ title: `All ${GAMES.length} retro games A–Z | Gameflation`, description: `Every game in the Gameflation catalogue, with launch price and today's value.`, canonical: '/games/',
      body: `${crumbs([['Home', '/'], ['All games', '/games/']])}<h1>All ${GAMES.length} games</h1>${gamesFilterBar()}${gameTable(list, true)}<p class="gl-none" id="glNone" hidden>No games match. <button type="button" class="gl-reset" onclick="glReset()">Clear the filters</button></p>`,
      scripts: `<script>${GAMES_FILTER_JS}</script>` });
  }
  if (kind === 'consoles') {
    return shell({ title: 'Consoles | Gameflation', description: 'Retro game libraries by console, with launch prices adjusted for inflation.', canonical: '/consoles/',
      body: (() => {
        const home = HW.filter((h) => h.type !== 'handheld').sort((a, b) => a.year - b.year || a.name.localeCompare(b.name));
        const makers = ['Nintendo', 'Sega', 'Sony', 'Microsoft', 'Atari'].filter((m) => home.some((h) => h.maker === m));
        return `${crumbs([['Home', '/'], ['Consoles', '/consoles/']])}${hwHero(`${home.length} consoles · ${home[0].year} to today`, `Every console, priced in <span>today's money</span>`, `<p class="gf-answer">${home.length} home consoles and ${HANDHELDS.length} handhelds, each with its launch price in today's money. Handhelds have <a href="/handhelds/">their own gallery</a>.</p>`, ['c-13', 'c-20', 'c-25', 'c-22', 'c-09'])}${hwPodium(home, `The three dearest launches, in today's money`)}<h2>Game libraries by console</h2>${hwCards(data.platforms.map((p) => HW_BY[p.console]), false)}<h2>Home consoles</h2><div class="cx-bar" id="cxBar" role="group" aria-label="Show consoles by maker" hidden><button type="button" aria-pressed="true">All</button>${makers.map((m) => `<button type="button" data-mk="${m}" aria-pressed="false">${m}</button>`).join('')}</div>${HW_ERAS.map(([name, a, b]) => { const l = home.filter((h) => h.year >= a && h.year <= b); return l.length ? `<section class="cx-era"><h3>${name} <small>${l[0].year}–${l[l.length - 1].year}</small></h3>${hwCards(l, true)}</section>` : ''; }).join('')}<h2>Handhelds</h2><p><a href="/handhelds/">What would your first handheld cost today?</a> Every handheld from the ${esc(HANDHELDS[0].name)} to the ${esc(HANDHELDS[HANDHELDS.length - 1].name)}, sortable by today's cost and hours of work.</p>${hwCards(['c-11', 'c-14', 'c-31', 'c-32', 'c-42', 'c-47'].map((id) => HW_BY[id]), false)}<p class="gf-actions"><a class="share-btn" href="/handhelds/">ALL ${HANDHELDS.length} HANDHELDS →</a></p>`;
      })(),
      scripts: `<script>${HW_FILTER_JS}</script>` });
  }
  throw new Error('indexPage: unknown kind ' + kind);
}
function methodologyPage() {
  const counts = {};
  GAMES.forEach((g) => g.releases.forEach((r) => { counts[r.status] = (counts[r.status] || 0) + 1; }));
  const series = ['USD', 'GBP', 'JPY'].map((c) => { const s = data.cpi[c]; const ys = Object.keys(s.annual); return `<li><b>${esc(s.country)}</b>: ${esc(s.series)} — ${esc(s.publisher)}. Annual averages ${ys[0]}–${ys[ys.length - 1]}; target ${esc(s.target.period)} = ${s.target.value}. Sources: ${esc(s.annualSource)}; ${esc(s.targetSource)}. Retrieved ${esc(s.retrieved)}.${s.note ? ' ' + esc(s.note) : ''}</li>`; }).join('');
  const wages = ['USD', 'GBP'].map((c) => { const w = data.wages[c]; const ys = Object.keys(w.hourly); return `<li><b>${esc(w.country)}</b>: ${esc(w.measure)} — ${esc(w.publisher)}, ${ys[0]}–${ys[ys.length - 1]}. Source: ${esc(w.source)}. Retrieved ${esc(w.retrieved)}. ${esc(w.note || '')}</li>`; }).join('');
  const body = `${crumbs([['Home', '/'], ['Methodology', '/about/methodology/']])}
<h1>Methodology and sources</h1>
<h2>Evidence labels</h2>
<ul class="gf-list">${Object.entries(GF.STATUS).map(([k, s]) => `<li><b>${esc(s.label)}:</b> ${esc(s.help)} <small>(${counts[k] || 0} territory prices)</small></li>`).join('')}</ul>
<p>Each game is stored once per platform, with a separate record for each territory: country, currency, release date, amount, price type, evidence link and evidence label. A missing amount is never treated as zero.</p>
<ul class="gf-list"><li><b>Tax:</b> US prices leave out sales tax, which varied by state. UK prices include VAT. Japanese prices may or may not include consumption tax; the source note says which when we know.</li>
<li><b>When it was printed:</b> source notes say how long after launch a magazine or paper printed the price, where both months are known. Magazines are counted by cover month. A price from months later may not be the launch-day price.</li></ul>
<h2>Inflation</h2>
<p><b>Adjusted price = original local price × target index ÷ launch-period index</b>, always within one country's own series. When only the launch year is known, the annual average for that year is used. Results are rounded to the nearest whole unit. If the index for a year is not loaded, no adjusted figure is shown.</p>
<ul class="gf-list">${series}</ul>
<p class="gf-note">Arithmetic check: $49.99 × 333.952 (CPI-U, June 2026) ÷ 160.5 (1997 average) = $104 to the nearest dollar. This tests the formula only; it does not verify a launch price.</p>
<h2>Hours of work</h2>
<p>Hours = local launch price ÷ an official hourly wage for the same country and year. Where no wage figure is loaded, the site shows “unavailable” instead of borrowing another year.</p>
<ul class="gf-list">${wages}</ul>
<h2>What changed in December 2026</h2>
<ul class="gf-list"><li>Duplicate homepage records were merged into one catalogue of ${GAMES.length} games (the homepage had counted ${GAMES.length + data.featured.ids.length} records).</li>
<li>Fixed inflation multipliers, a flat 1.01 uplift on console prices and a 2009 wage fallback were replaced by the official series above.</li>
<li>Chrono Trigger: the UK price for the Super Nintendo version was removed — it had no official European release.</li>
<li>The Legend of Zelda: release years are stored per territory (Japan 1986 on the Disk System; North America and UK 1987), and the UK price now cites a contemporary review.</li></ul>
<p>The same figures are put to work in <a href="/insights/">Insights</a>, which uses only the prices we have a source for.</p>
<p class="gf-note">Spotted a price you can prove from an old advert or catalogue? That is exactly the evidence we are looking for.</p>`;
  return shell({ title: 'Methodology and sources | Gameflation', description: 'How Gameflation adjusts retro game prices for inflation and wages, which official series it uses and what the evidence labels mean.', canonical: '/about/methodology/', body });
}
function notFoundPage() {
  return shell({ title: 'Game over — page not found | Gameflation', description: 'This page does not exist.', robots: 'noindex', body: `<div class="gf-404"><h1>GAME OVER</h1><p class="gf-answer">That page isn't in the cartridge. Try a search instead:</p>
<form action="/" method="get" class="gf-search"><label class="sr-only" for="q404">Search games</label><input id="q404" class="pixel-input" type="search" name="q" placeholder="SEARCH ${GAMES.length} GAMES..."><button class="share-btn" type="submit">Search</button></form>
<p><a href="/">Back to the homepage</a> · <a href="/games/">All games</a></p></div>` });
}

// ---------------------------------------------------------------------------
// Year hubs, calculator, compare and childhood-cost pages (Dec 2026)
const slugify = (s) => GF.norm(s).replace(/ /g, '-');
const HW = data.hardware;
const HW_BY = Object.fromEntries(HW.map((h) => [h.id, h]));
const STORE = require('./store-page')({ esc, crumbs, crumbsLd, shell, SITE, HW_BY, ROOT, FR_SLUGS: data.franchises.map((f) => f.slug), FR_COLORS: Object.fromEntries(data.franchises.map((f) => [f.slug, [f.color, f.color2]])), theme: FX.theme });
const HUB = Object.fromEntries(data.platforms.map((p) => [p.console, p.slug]));
const hwUrl = (h) => GF.hwUrl(h);
const hwName = (h) => `<a href="${hwUrl(h)}">${esc(h.name)}</a>`;
const hwStatus = (h, c) => (h['orig' + c] == null ? ((h.priceStatus || {})[c] === 'not-released' ? 'not-released' : 'unknown') : (h.priceStatus || {})[c] || 'estimated');
const MARKET = { USD: 'United States', GBP: 'United Kingdom', JPY: 'Japan' };
const MARKET_ADJ = { USD: 'US', GBP: 'UK', JPY: 'Japanese' };
// Launch facts for a console or handheld in one market. A missing price stays missing.
function hwFacts(h, c) {
  const amt = h['orig' + c] == null ? null : h['orig' + c], y = GF.hwYear(h, c), st = hwStatus(h, c);
  return { amt, year: y, status: st, adj: amt != null ? GF.adjust(amt, c, y) : null, hrs: amt != null ? GF.hours(amt, c, y) : null };
}
// Console photos are hotlinked; every one has a dimensioned local fallback drawn by the build.
const FALLBACK_DIR = '/art/consoles/fallback/';
// Each maker gets its own card colour; the cut-out photo sits on it.
// Magazine (docs/DESIGN.md): the strip over the cover takes the platform's own colour, else its maker's, else grey.
const stripTone = (p) => MAKER_TONES.platforms[p.key] || MAKER_TONES.tones[(data.hardware.find((h) => h.id === p.console) || {}).maker] || MAKER_TONES.default;
// The price panel under the question. Bars share one scale that starts at zero. Anything we can't support is left out, never shown as 0.
function pricePanel(h) {
  if (!h) return '';
  const where = { USD: 'US', GBP: 'UK', JPY: 'Japan' }[h.cur], a = h.adjusted, top = a && Math.max(h.amount, a.exact), bar = (v) => `<i class="mg-bar" aria-hidden="true"><i style="width:${(v / top * 100).toFixed(2)}%"></i></i>`;
  // Not every price is a sourced launch price, and the label says which kind this is.
  const kind = h.observedLater ? 'earliest price found' : h.status === 'estimated' ? 'typical launch price' : 'launch price', pct = a && (a.exact / h.amount - 1) * 100;
  const hours = h.hours ? `<span><b>${h.hours.hours.toFixed(1)} hours</b> of work at the average ${where} wage in ${h.year}</span>` : '', infl = a ? `<span><b>${pct < 0 ? '−' : '+'}${Math.abs(pct).toFixed(1)}%</b> inflation since ${h.year}</span>` : '';
  return `<div class="mg-panel"><div class="mg-two${a ? '' : ' one'}"><div><small>${where} ${kind} · ${h.year}</small><strong>${fmt(h.amount, h.cur)}</strong>${a ? bar(h.amount) : ''}</div>${a ? `<div class="mg-now"><small>In ${esc(a.targetPeriod.replace(/ annual average$/, ''))} money</small><strong>${fmt(a.value, h.cur)}</strong>${bar(a.exact)}</div>` : ''}</div>${hours || infl ? `<div class="mg-strip">${hours}${infl}</div>` : ''}</div>`;
}
// Width and height from the first bytes of a cover, so the box keeps its own shape and nothing jumps when it loads.
function coverShape(u) {
  const f = path.join(ROOT, decodeURI(u)), fd = fs.openSync(f, 'r'), b = Buffer.alloc(262144), n = fs.readSync(fd, b, 0, b.length, 0); fs.closeSync(fd);
  let w, h;
  if (b.readUInt32BE(0) === 0x89504e47) { w = b.readUInt32BE(16); h = b.readUInt32BE(20); }
  else if (b.toString('latin1', 0, 4) === 'RIFF') { const k = b.toString('latin1', 12, 16); if (k === 'VP8X') { w = b.readUIntLE(24, 3) + 1; h = b.readUIntLE(27, 3) + 1; } else if (k === 'VP8 ') { w = b.readUInt16LE(26) & 0x3fff; h = b.readUInt16LE(28) & 0x3fff; } else if (k === 'VP8L') { const x = b.readUInt32LE(21); w = (x & 0x3fff) + 1; h = ((x >>> 14) & 0x3fff) + 1; } }
  else if (b.readUInt16BE(0) === 0xffd8) for (let i = 2; i < n - 9;) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) { h = b.readUInt16BE(i + 5); w = b.readUInt16BE(i + 7); break; } i += m === 0xff ? 1 : 2 + b.readUInt16BE(i + 2); }
  return w && h ? `${w}/${h}` : '3/4';
}
const hwTone = (h) => `--g:${MAKER_TONES.tones[h.maker] || MAKER_TONES.default}`;
const hwAttrs = (h) => ` style="${hwTone(h)}" data-y="${h.year}" data-mk="${esc(h.maker)}"${h.imgCut ? '' : ' data-ph="1"'}`;
function hwImg(h, { lazy = true, cls = 'hw-img' } = {}) {
  return `<img class="${cls}" src="${esc(h.img)}" alt="${esc(h.name)}" width="${h.imgW || 330}" height="${h.imgH || 330}" ${lazy ? 'loading="lazy" ' : ''}decoding="async" onerror="this.onerror=null;this.src='${FALLBACK_DIR}${h.id}.svg'">`;
}
function fallbackSvg(h) {
  const words = h.name.toUpperCase().split(' '), lines = [];
  for (const w of words) { if (lines.length && (lines[lines.length - 1] + ' ' + w).length <= 14) lines[lines.length - 1] += ' ' + w; else lines.push(w); }
  const y0 = 165 - (lines.length - 1) * 14;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="330" height="330" viewBox="0 0 330 330" role="img" aria-label="${esc(h.name)} (photo unavailable)"><rect width="330" height="330" fill="#3A3E40"/><rect x="12" y="12" width="306" height="306" fill="none" stroke="#484B4D" stroke-width="4"/><rect x="0" y="0" width="330" height="10" fill="${h.type === 'handheld' ? '#5BC8F5' : '#FF8A3D'}"/>`
    + `<text x="165" y="70" fill="#D5D6D2" font-family="monospace" font-size="16" text-anchor="middle">${h.type === 'handheld' ? 'HANDHELD' : 'CONSOLE'} · ${h.year}</text>`
    + lines.map((l, i) => `<text x="165" y="${y0 + i * 28}" fill="#F5F5F0" font-family="monospace" font-weight="bold" font-size="24" text-anchor="middle">${esc(l)}</text>`).join('')
    + `<text x="165" y="280" fill="#D5D6D2" font-family="monospace" font-size="14" text-anchor="middle">${esc(h.maker.toUpperCase())}</text></svg>`;
}
function hwTable(list) {
  return `<div class="gf-table-wrap"><table class="gf-table"><thead><tr><th scope="col">Console</th><th scope="col">Year</th><th scope="col">US launch price</th><th scope="col">Today</th></tr></thead><tbody>${list.map((h) => {
    const f = hwFacts(h, 'USD');
    return `<tr><th scope="row">${hwName(h)}${h.type === 'handheld' ? ' <small>(handheld)</small>' : ''}</th><td>${f.year}</td><td>${f.amt != null ? fmt(f.amt, 'USD') : f.status === 'not-released' ? 'Not released' : 'Unknown'}</td><td>${f.adj ? fmt(f.adj.value, 'USD') : '—'}</td></tr>`;
  }).join('')}</tbody></table></div>`;
}
// Page hero for the console and handheld galleries: headline beside a pile of cut-out machines.
function hwHero(kicker, h1, lede, ids) {
  const pile = ids.map((id) => HW_BY[id]).filter((h) => h && h.imgCut);
  return `<div class="cx-hero"><div class="cx-hero-t"><p class="cx-kicker">${kicker}</p><h1>${h1}</h1>${lede}</div><div class="cx-pile" aria-hidden="true">${pile.map((h, i) => `<img class="cx-p${i + 1}" src="${esc(h.img)}" alt="" width="${h.imgW}" height="${h.imgH}" decoding="async">`).join('')}</div></div>`;
}
// The three dearest US launches in today's money, from sourced launch prices only.
function hwPodium(list, title) {
  const top = list.map((h) => ({ h, f: hwFacts(h, 'USD') })).filter((x) => x.f.adj).sort((a, b) => b.f.adj.exact - a.f.adj.exact).slice(0, 3);
  if (top.length < 3) return '';
  return `<div class="cx-pod"><h2>${title}</h2><ol>${top.map((x, i) => `<li><a href="${hwUrl(x.h)}"><b>${i + 1}</b>${hwImg(x.h)}<span><strong>${esc(x.h.name)}</strong><em>${fmt(x.f.amt, 'USD')} in ${x.f.year} ≈ ${fmt(x.f.adj.value, 'USD')} today</em></span></a></li>`).join('')}</ol></div>`;
}
const HW_ERAS = [['The pioneers', 1970, 1989], ['The 16-bit and 32-bit wars', 1990, 1999], ['The DVD generation', 2000, 2009], ['HD and beyond', 2010, 2999]];
const HW_FILTER_JS = `(function(){var bar=document.getElementById('cxBar');if(!bar)return;bar.hidden=false;bar.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var mk=b.getAttribute('data-mk');[].forEach.call(bar.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});[].forEach.call(document.querySelectorAll('.cx-era'),function(sec){var n=0;[].forEach.call(sec.querySelectorAll('.hh-card'),function(c){var on=!mk||c.getAttribute('data-mk')===mk;c.hidden=!on;if(on)n++});sec.hidden=!n})})})();`;
// Picture cards for consoles and handhelds: photo (or its local fallback), US launch price, today's money.
function hwCards(list, extra) {
  return `<ul class="hh-grid">${list.map((h) => {
    const f = hwFacts(h, 'USD'), hub = HUB[h.id];
    const price = f.amt != null ? `<span class="hh-l">${fmt(f.amt, 'USD')} in ${f.year}</span>${f.adj ? `<span class="hh-t">≈ <b>${fmt(f.adj.value, 'USD')}</b> today</span>` : ''}${f.hrs ? `<span class="hh-h">${f.hrs.hours.toFixed(1)} hours of work</span>` : ''}`
      : `<span class="hh-l">${f.status === 'not-released' ? 'Not released in the US' : 'No US price yet'}</span>`;
    const lib = hub ? `<span class="hh-h">Browse ${GAMES.filter((g) => (data.platforms.find((p) => p.console === h.id) || {}).key === g.platform).length} games →</span>` : '';
    return `<li class="hh-card"${hwAttrs(h)}><a class="hh-link" href="${hwUrl(h)}"><span class="hh-art">${hwImg(h)}</span><span class="hh-yr">${h.year} · ${esc(h.maker)}${h.type === 'handheld' ? ' · handheld' : h.hybrid ? ' · hybrid' : ''}</span><span class="hh-nm">${esc(h.name)}</span><span class="hh-p">${price}${lib}</span></a>${extra ? `<a class="hh-add" href="/what-did-your-childhood-cost/?add=${h.id}" data-kid="${h.id}" data-kid-name="${esc(h.name)}" aria-label="Add to My Childhood: ${esc(h.name)}">+ My Childhood</a>` : ''}</li>`;
  }).join('')}</ul>`;
}
// The first market (US, then UK, then Japan) with a price and an index: the headline figure.
function hwHeadline(h) {
  for (const c of ['USD', 'GBP', 'JPY']) { const f = hwFacts(h, c); if (f.amt != null && f.adj) return Object.assign({ cur: c }, f); }
  for (const c of ['USD', 'GBP', 'JPY']) { const f = hwFacts(h, c); if (f.amt != null) return Object.assign({ cur: c }, f); }
  return null;
}
const HANDHELDS = HW.filter((h) => h.type === 'handheld').sort((a, b) => a.year - b.year || a.name.localeCompare(b.name));
const HYBRIDS = HW.filter((h) => h.hybrid).sort((a, b) => a.year - b.year);
const addToChildhood = (ids, name) => `<a class="share-btn kid-add" href="/what-did-your-childhood-cost/?add=${ids.map(encodeURIComponent).join(',')}" data-kid="${ids.join(',')}"${name ? ` data-kid-name="${esc(name)}"` : ''}>+ My Childhood</a>`;
// Year index tiles: the year set large on its decade's colour, that year's two biggest games, and any console launched then.
const DECADE_TONE = { 198: ['#A31D0E', '#FFD9D2'], 199: ['#0B3F8F', '#7CC4FF'], 200: ['#0E5A1E', '#9BE56B'], 201: ['#5A2A82', '#E0B6FF'] };
function yearTiles() {
  const salesNum = (g) => { const m = /([\d.]+)\s*([MK])?/i.exec(g.sales || ''); return m ? parseFloat(m[1]) * (/k/i.test(m[2] || '') ? 0.001 : 1) : 0; };
  return `<ul class="yt-grid">${YEARS.map((y, i) => {
    const games = GAMES.filter((g) => g.year === y), t = DECADE_TONE[Math.floor(y / 10)] || ['#33383A', '#FF7663'];
    const top = games.filter((g) => g.art).sort((a, b) => (b.rating || 0) - (a.rating || 0) || salesNum(b) - salesNum(a) || a.title.localeCompare(b.title)).filter((g, k, l) => l.findIndex((x) => x.title === g.title) === k).slice(0, 2);
    const hw = HW.filter((h) => h.year === y && h.imgCut).sort((a, b) => (a.type === 'handheld') - (b.type === 'handheld'))[0];
    const n = HW.filter((h) => h.year === y).length;
    return `<li><a class="yt" href="/years/${y}/" style="--g:${t[0]};--a:${t[1]};--r:${[-3, 2, -1.5, 3][i % 4]}deg"><span class="yt-art" aria-hidden="true">${top.map((g, k) => `<img class="yt-c${k + 1}" src="${esc(encodeURI(g.art))}" alt="" loading="lazy" decoding="async">`).join('')}${hw ? `<img class="yt-hw" src="${esc(hw.img)}" alt="" width="${hw.imgW}" height="${hw.imgH}" loading="lazy" decoding="async">` : ''}</span><b>${y}</b><span class="yt-meta">${games.length} game${games.length === 1 ? '' : 's'}${n ? ` · ${n} console${n === 1 ? '' : 's'}` : ''}</span>${top[0] ? `<span class="yt-top">${esc(top[0].title)}${top[1] ? ', ' + esc(top[1].title) : ''}</span>` : ''}</a></li>`;
  }).join('')}</ul>`;
}
const yearLinks = () => `<ul class="gf-years">${YEARS.map((y) => `<li><a href="/years/${y}/">${y}<small>${GAMES.filter((g) => g.year === y).length}</small></a></li>`).join('')}</ul>`;
function yearPage(y) {
  const list = GAMES.filter((g) => g.year === y).sort((a, b) => a.title.localeCompare(b.title));
  const hw = HW.filter((h) => h.year === y);
  const url = `/years/${y}/`, trail = [['Home', '/'], ['Years', '/years/'], [String(y), url]];
  const usd = list.map((g) => GF.priceFacts(g, 'USD')).filter((f) => f.amount != null && f.adjusted && f.year === y);
  const avg = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  const one = GF.adjust(1, 'USD', y), oneUk = GF.adjust(1, 'GBP', y);
  const i = YEARS.indexOf(y), prev = YEARS[i - 1], next = YEARS[i + 1];
  const body = `${crumbs(trail)}
<h1>Video game prices in ${y}</h1>
<p class="gf-answer">${list.length} game${list.length === 1 ? '' : 's'} in the catalogue ${list.length === 1 ? 'was' : 'were'} released in ${y}.${usd.length ? ` The average US launch price was <b>${fmt(Math.round(avg(usd.map((f) => f.amount)) * 100) / 100, 'USD')}</b>, about <b class="now">${fmt(Math.round(avg(usd.map((f) => f.adjusted.exact))), 'USD')}</b> in ${esc(target)} money.` : ''}${one ? ` $1 in ${y} buys what $${one.factor.toFixed(2)} does now${oneUk ? `, and £1 what £${oneUk.factor.toFixed(2)} does` : ''}.` : ''}</p>
${hw.length ? `<h2>Consoles launched in ${y}</h2>${hwCards(hw, true)}${hw.some((h) => h.type === 'handheld') ? `<p class="gf-note">Handhelds side by side: <a href="/handhelds/">what would your first handheld cost today?</a></p>` : ''}` : ''}
<h2>Games released in ${y}</h2>
${gameCards(list)}
${INSIGHT_DATA.years.some((x) => x.year === y) ? `<p>See where ${y} sits in <a href="/insights/#prices-over-time">game prices over time</a>.</p>` : ''}
<p class="gf-note">The year is the game's first release in the catalogue; other territories can differ and are listed on each game page. Every price shown has a source. Where we haven’t confirmed one yet, we say so. <a href="/about/methodology/">How the figures are worked out</a>.</p>
<p class="gf-pager">${prev ? `<a class="share-btn" href="/years/${prev}/">← ${prev}</a>` : '<span></span>'}<a class="share-btn" href="/years/">All years</a>${next ? `<a class="share-btn" href="/years/${next}/">${next} →</a>` : '<span></span>'}</p>`;
  return shell({ title: `Video game prices in ${y}: what games cost then and now | Gameflation`, description: `What ${list.length} games released in ${y} cost at launch${usd.length ? `, on average ${fmt(Math.round(avg(usd.map((f) => f.amount)) * 100) / 100, 'USD')} in the US,` : ''} and what that comes to in today's money. NES to PlayStation, adjusted with official price indices.`, canonical: url, body,
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'CollectionPage', name: `Video game prices in ${y}`, url: SITE + url }] } });
}
function yearsIndex() {
  const trail = [['Home', '/'], ['Years', '/years/']];
  return shell({ title: `Video game prices by year, ${YEARS[0]}–${YEARS[YEARS.length - 1]} | Gameflation`, description: `Pick a year from ${YEARS[0]} to ${YEARS[YEARS.length - 1]} and see what that year's games and consoles cost at launch, and in today's money.`, canonical: '/years/',
    body: `${crumbs(trail)}<h1>Game prices by year</h1><p class="gf-answer">Pick the year you remember. Each page lists that year's games and consoles with launch prices and today's money. Or see <a href="/insights/#prices-over-time">whether games have got more expensive</a> across all of them.</p>${yearTiles()}`,
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail)] } });
}
const TOOL_CARDS = `<ul class="gf-cards"><li><a href="/what-did-your-childhood-cost/"><b>What did your childhood cost?</b><span>Add the consoles and games you had. Get the total in today's money and a receipt to share.</span></a></li><li><a href="/compare/"><b>Compare two</b><span>Any two games or consoles side by side, same country, same target month.</span></a></li><li><a href="/video-game-inflation-calculator/"><b>Inflation calculator</b><span>Type a price and a year. See today's money and hours of work.</span></a></li><li><a href="/years/"><b>Browse by year</b><span>Every game and console in the catalogue, year by year.</span></a></li><li><a href="/handhelds/"><b>Handhelds</b><span>What would your first handheld cost today? Game Boy to Steam Deck.</span></a></li></ul>`;
const liteData = (() => { const b = browserData(data); return { cpi: b.cpi, wages: b.wages, platforms: [], games: [] }; })();
// Pictures for the calculator: per year, the biggest game (chart sprite), games with a sourced launch price (the shelf) and the newest console of the day.
const calcPics = (() => {
  const top = {}, buy = { USD: {}, GBP: {}, JPY: {} }, hw = {};
  const sn = (g) => { const m = /([\d.]+)\s*([MK])?/i.exec(g.sales || ''); return m ? parseFloat(m[1]) * (/k/i.test(m[2] || '') ? 0.001 : 1) : 0; };
  const rank = (a, b) => (b.rating || 0) - (a.rating || 0) || sn(b) - sn(a) || a.title.localeCompare(b.title);
  for (const g of GAMES.filter((x) => x.art && artOk(x.art)).sort(rank)) {
    const u = `/games/${g.id}/`;
    if (!top[g.year]) top[g.year] = { t: g.title, a: g.art, u };
    for (const c of ['USD', 'GBP', 'JPY']) {
      const f = GF.priceFacts(g, c);
      if (f.amount == null || f.status === 'estimated' || f.status === 'shop-price' || !f.year) continue;
      const l = buy[c][f.year] || (buy[c][f.year] = []);
      if (l.length < 4 && !l.some((x) => x.t === g.title)) l.push({ t: g.title, a: g.art, u, p: fmt(f.amount, c) });
    }
  }
  const home = HW.filter((h) => h.type !== 'handheld' && h.imgCut).sort((a, b) => a.year - b.year);
  for (let y = 1977; y <= 2030; y++) { const l = home.filter((h) => h.year <= y); if (l.length) { const h = l[l.length - 1]; hw[y] = { n: h.name, i: h.img, y: h.year, u: hwUrl(h) }; } }
  return { top, buy, hw };
})();
const dataScript = '<script src="/assets/gf-data.js" defer></script><script src="/assets/gf-tools.js" defer></script>';
const kidScript = '<script src="/assets/gf-data.js" defer></script><script src="/assets/gf-card.js" defer></script><script src="/assets/gf-tools.js" defer></script>';
function calculatorPage() {
  const url = '/video-game-inflation-calculator/', trail = [['Home', '/'], ['Inflation calculator', url]];
  const ys = Object.keys(data.cpi.USD.annual).map(Number).filter((y) => y >= 1977);
  const cell = (amt, c, y) => { const a = GF.adjust(amt, c, y); return a ? fmt(a.value, c) : '—'; };
  const rows = ys.map((y) => `<tr><th scope="row">${YEARS.includes(y) ? `<a href="/years/${y}/">${y}</a>` : y}</th><td>${cell(49.99, 'USD', y)}</td><td>${cell(39.99, 'GBP', y)}</td><td>${cell(5800, 'JPY', y)}</td></tr>`).join('');
  const body = `${crumbs(trail)}
<h1>Video game inflation calculator</h1>
<p class="gf-answer">Type what a game or console cost and the year you paid it. The calculator shows the same buying power in ${esc(target)} money, using official price indices.</p>
<form class="tl-form" onsubmit="return false">
  <label>Price paid <input id="calcAmount" type="text" inputmode="decimal" value="49.99" autocomplete="off"></label>
  <label>Country <select id="calcCur"><option value="USD">United States ($)</option><option value="GBP">United Kingdom (£)</option><option value="JPY">Japan (¥)</option></select></label>
  <label>Year <select id="calcYear"><option>1997</option></select></label>
</form>
<div id="calcOut" aria-live="polite"><noscript><p class="gf-note">The calculator needs JavaScript. The table below gives the answer for three common prices in every year.</p></noscript></div>
<p>Want the bigger picture? <a href="/insights/#80-dollar-games">Is an $80 game expensive by old standards?</a></p>
<h2>What a typical game price comes to today</h2>
<div class="gf-table-wrap"><table class="gf-table"><thead><tr><th scope="col">Year paid</th><th scope="col">$49.99 in the US</th><th scope="col">£39.99 in the UK</th><th scope="col">¥5,800 in Japan</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="gf-note">US and UK figures are in ${esc(target)} money; Japan uses the ${esc(data.cpi.JPY.target.period)}. A dash means no official index is loaded for that year (UK CPI starts in 1988). These are sums on example prices, not launch prices. <a href="/about/methodology/">Methodology and sources</a>.</p>
<h2>More to work out</h2>${TOOL_CARDS}`;
  return shell({ title: 'Video game inflation calculator: old game prices in today\'s money | Gameflation', description: `What would a $49.99 game from 1997 cost today? Enter any price and year from ${ys[0]} on for the US, UK or Japan and get today's money and hours of work.`, canonical: url, body,
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'WebApplication', name: 'Video game inflation calculator', url: SITE + url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] },
    scripts: `<script>const GF_DATA=${JSON.stringify(liteData).replace(/</g, '\\u003c')};const GF_CALC=${JSON.stringify(calcPics).replace(/</g, '\\u003c')};</script><script src="/assets/gf-core.js"></script><script src="/assets/gf-tools.js"></script>` });
}
// Console match-ups. Only published when both sides have a US launch price and an index for their year.
const PAIRS = [['c-13', 'c-09', 'snes-vs-mega-drive', 'SNES', 'Mega Drive / Genesis'], ['c-22', 'c-20', 'n64-vs-playstation', 'Nintendo 64', 'PlayStation'], ['c-05', 'c-07', 'nes-vs-master-system', 'NES', 'Master System'],
  ['c-11', 'c-14', 'game-boy-vs-game-gear', 'Game Boy', 'Game Gear'], ['c-18', 'c-20', 'saturn-vs-playstation', 'Saturn', 'PlayStation'], ['c-25', 'c-26', 'dreamcast-vs-ps2', 'Dreamcast', 'PlayStation 2'],
  ['c-26', 'c-29', 'ps2-vs-xbox', 'PlayStation 2', 'Xbox'], ['c-28', 'c-29', 'gamecube-vs-xbox', 'GameCube', 'Xbox'], ['c-33', 'c-35', 'xbox-360-vs-ps3', 'Xbox 360', 'PlayStation 3'],
  ['c-39', 'c-40', 'ps4-vs-xbox-one', 'PlayStation 4', 'Xbox One'], ['c-45', 'c-44', 'ps5-vs-xbox-series-x', 'PlayStation 5', 'Xbox Series X'], ['c-20', 'c-45', 'playstation-vs-ps5', 'PlayStation', 'PlayStation 5'],
  ['c-13', 'c-50', 'snes-vs-switch-2', 'SNES', 'Switch 2'], ['c-22', 'c-41', 'n64-vs-switch', 'Nintendo 64', 'Switch'], ['c-11', 'c-42', 'game-boy-vs-switch-lite', 'Game Boy', 'Switch Lite'],
  // Handheld match-ups (Dec 2026)
  ['c-31', 'c-32', 'ds-vs-psp', 'Nintendo DS', 'PSP'], ['c-11', 'c-47', 'game-boy-vs-steam-deck', 'Game Boy', 'Steam Deck'], ['c-36', 'c-37', '3ds-vs-ps-vita', 'Nintendo 3DS', 'PS Vita'],
  ['c-11', 'c-08', 'game-boy-vs-atari-lynx', 'Game Boy', 'Atari Lynx'], ['c-23', 'c-24', 'game-boy-color-vs-neo-geo-pocket-color', 'Game Boy Color', 'Neo Geo Pocket Color'], ['c-27', 'c-59', 'game-boy-advance-vs-game-boy-advance-sp', 'Game Boy Advance', 'Game Boy Advance SP'],
  ['c-32', 'c-69', 'psp-vs-psp-go', 'PSP', 'PSP Go'], ['c-42', 'c-47', 'switch-lite-vs-steam-deck', 'Switch Lite', 'Steam Deck'], ['c-47', 'c-71', 'steam-deck-vs-rog-ally', 'Steam Deck', 'ROG Ally'], ['c-31', 'c-36', 'ds-vs-3ds', 'Nintendo DS', 'Nintendo 3DS']]
  .map(([a, b, slug, na, nb]) => ({ a: HW_BY[a], b: HW_BY[b], slug, na, nb }))
  .filter((p) => { if (!p.a || !p.b) throw new Error('compare pair: unknown console in ' + p.slug); return [p.a, p.b].every((h) => h.origUSD != null && GF.adjust(h.origUSD, 'USD', GF.hwYear(h, 'USD'))); });
// Versus graphics (scripts/versus-graphics.js): one shareable picture per match-up. `facts` is every word and number drawn
// on the picture; a picture is only shown while its recorded facts still match, so a price or CPI update can never leave
// an old figure on the page. Run `node scripts/versus-graphics.js` to redraw them.
// vsImg: the photo a finished match-up picture was drawn with, kept when the console later gets a better photo (the pictures must not change).
function versusFacts(p) {
  const side = (h, name) => { const y = GF.hwYear(h, 'USD'); const a = GF.adjust(h.origUSD, 'USD', y); return { id: h.id, name, year: y, then: fmt(h.origUSD, 'USD'), now: fmt(a.value, 'USD'), exact: Math.round(a.exact * 100) / 100, img: h.vsImg || h.img, credit: h.imgCredit ? { author: h.imgCredit.author, licence: h.imgCredit.licence } : null }; };
  const a = side(p.a, p.na), b = side(p.b, p.nb), hi = a.exact >= b.exact ? a : b, lo = hi === a ? b : a;
  return { slug: p.slug, a, b, pct: Math.round((GF.adjust(hi === a ? p.a.origUSD : p.b.origUSD, 'USD', hi.year).exact / GF.adjust(lo === a ? p.a.origUSD : p.b.origUSD, 'USD', lo.year).exact - 1) * 100), dearer: hi.name, target };
}
const VERSUS_PATH = path.join(ROOT, 'data/versus-graphics.json');
const VERSUS_DRAWN = fs.existsSync(VERSUS_PATH) ? JSON.parse(fs.readFileSync(VERSUS_PATH, 'utf8')).graphics : {};
if (process.env.GF_VERSUS_OUT) fs.writeFileSync(process.env.GF_VERSUS_OUT, JSON.stringify(PAIRS.map(versusFacts)));
const versusOk = (p) => { const d = VERSUS_DRAWN[p.slug]; return !!d && JSON.stringify(d) === JSON.stringify(versusFacts(p)) && fs.existsSync(path.join(ROOT, `art/versus/${p.slug}.jpg`)); };
const versusAlt = (p) => { const v = versusFacts(p); return `${v.a.name} vs ${v.b.name}: ${v.a.now} against ${v.b.now} in ${target} money. ${v.pct === 0 ? 'About the same.' : `${v.dearer} cost ${v.pct}% more.`}`; };
{ const stale = PAIRS.filter((p) => !versusOk(p)); if (stale.length && !process.env.GF_VERSUS_OUT) console.log(`note: ${stale.length} versus graphics are out of date and hidden (${stale.map((p) => p.slug).join(', ')}). Run node scripts/versus-graphics.js`); }
function versusFigure(p) {
  if (!versusOk(p)) return '';
  const src = `/art/versus/${p.slug}.jpg`;
  return `<figure class="vs-fig"><img src="${src}" width="1200" height="630" alt="${esc(versusAlt(p))}" fetchpriority="high">
<figcaption class="gf-actions"><button type="button" class="share-btn" data-vs="${src}" data-text="${esc(versusAlt(p))}" onclick="gfShareVs(this)">Share this picture</button> <a class="share-btn" href="${src}" download="gameflation-${p.slug}.jpg">Download it</a></figcaption></figure>
<script>function gfShareVs(b){var u=location.origin+location.pathname,t=b.dataset.text,link=function(){gfShare(t,u)};if(!navigator.canShare||!window.File)return link();fetch(b.dataset.vs).then(function(r){return r.blob()}).then(function(x){var d={files:[new File([x],b.dataset.vs.split('/').pop(),{type:'image/jpeg'})],text:t+' '+u};if(!navigator.canShare(d))return link();navigator.share(d).catch(function(e){if(e&&e.name!=='AbortError')link()})}).catch(link)}</script>`;
}
function pairPage(p) {
  const url = `/compare/${p.slug}/`, trail = [['Home', '/'], ['Compare', '/compare/'], [`${p.na} vs ${p.nb}`, url]];
  const f = (h, c) => { const amt = h['orig' + c]; return { amt, adj: amt != null ? GF.adjust(amt, c, GF.hwYear(h, c)) : null, hrs: amt != null ? GF.hours(amt, c, GF.hwYear(h, c)) : null }; };
  const A = f(p.a, 'USD'), B = f(p.b, 'USD');
  const hi = A.adj.exact >= B.adj.exact ? p.a : p.b, lo = hi === p.a ? p.b : p.a;
  const pct = Math.round((Math.max(A.adj.exact, B.adj.exact) / Math.min(A.adj.exact, B.adj.exact) - 1) * 100);
  const verdict = pct === 0 ? `In ${esc(target)} money the two cost about the same.` : `In ${esc(target)} money the <b>${esc(hi.name)}</b> cost about <b>${pct}% more</b> than the ${esc(lo.name)}.`;
  const row = (name, fn) => `<tr><th scope="row">${name}</th><td>${fn(p.a)}</td><td>${fn(p.b)}</td></tr>`;
  const money = (c) => (h) => { const x = f(h, c); return x.amt == null ? ((h.priceStatus || {})[c] === 'not-released' ? 'Not released there' : 'Unknown') : `${fmt(x.amt, c)} (${GF.hwYear(h, c)})${x.adj ? ` → <b>${fmt(x.adj.value, c)}</b>` : ' → no index for that year'}`; };
  const body = `${crumbs(trail)}
<h1>${esc(p.na)} vs ${esc(p.nb)}: which cost more at launch?</h1>
${versusFigure(p)}
<p class="gf-answer">The ${esc(p.a.name)} launched in the US in ${GF.hwYear(p.a, 'USD')} at <b>${fmt(A.amt, 'USD')}</b>, about <b class="now">${fmt(A.adj.value, 'USD')}</b> today. The ${esc(p.b.name)} launched in ${GF.hwYear(p.b, 'USD')} at <b>${fmt(B.amt, 'USD')}</b>, about <b class="now">${fmt(B.adj.value, 'USD')}</b> today. ${verdict}</p>
<div class="gf-table-wrap"><table class="gf-table tl-cmp tl-fit"><thead><tr><th scope="col">United States</th><th scope="col">${hwName(p.a)}</th><th scope="col">${hwName(p.b)}</th></tr></thead><tbody>
${row('US launch year', (h) => GF.hwYear(h, 'USD'))}
${row('US launch price', (h) => fmt(h.origUSD, 'USD'))}
${row('Type', (h) => (h.type === 'handheld' ? 'Handheld' : h.hybrid ? 'Hybrid (TV and handheld)' : 'Home console'))}
${row(`In ${esc(target)} money`, (h) => `<b>${fmt(f(h, 'USD').adj.value, 'USD')}</b>`)}
${row('Hours of work at the US wage of the time', (h) => { const x = f(h, 'USD').hrs; return x ? `${x.hours.toFixed(1)}h` : 'unavailable'; })}
${row('UK launch price → today', money('GBP'))}
${row('Japan launch price → today', money('JPY'))}
${[p.a, p.b].every((h) => /\d/.test(String(h.units || ''))) ? row('Reported lifetime sales', (h) => esc(h.units)) : ''}
</tbody></table></div>
${p.slug === 'n64-vs-playstation' ? '<p>One used cartridges and the other used discs. <a href="/insights/#cartridges-vs-discs">See what that did to the price of games</a>.</p>' : ''}
<p class="gf-note">Both sides use the same market, the same kind of price (console launch price) and the same target month. Launch bundles differed from console to console and are not adjusted for. Hours of work show “unavailable” where no official wage figure is loaded for that year. Console launch prices are the typical US launch price. <a href="/about/methodology/">Methodology</a>.</p>
${versusOk(p) ? '' : `<div class="hw-duo">${[p.a, p.b].map((h) => `<a href="${hwUrl(h)}"${hwAttrs(h)}>${hwImg(h, { lazy: false })}<span>${esc(h.name)}</span></a>`).join('')}</div>`}
<p class="gf-actions"><a class="share-btn" href="/compare/?a=${p.a.id}&amp;b=${p.b.id}&amp;m=USD">Compare in another country or at your own pay</a> ${addToChildhood([p.a.id, p.b.id], 'I had one of these')}</p>
${p.a.type === 'handheld' || p.b.type === 'handheld' ? '<p class="gf-note">Every handheld, from the Microvision to the Steam Deck: <a href="/handhelds/">what would your first handheld cost today?</a></p>' : ''}
<h2>More match-ups</h2><ul class="gf-links">${PAIRS.filter((x) => x !== p).sort((x, y) => ((y.a.type === p.a.type) - (x.a.type === p.a.type))).map((x) => `<li><a href="/compare/${x.slug}/">${esc(x.na)} vs ${esc(x.nb)}</a></li>`).join('')}</ul>`;
  return shell({ title: `${p.na} vs ${p.nb} launch price, adjusted for inflation | Gameflation`, description: `${p.a.name} (${p.a.year}, ${fmt(A.amt, 'USD')}) against ${p.b.name} (${p.b.year}, ${fmt(B.amt, 'USD')}): what each console's US launch price comes to in today's money, and the hours of work it took.`, canonical: url, body,
    ...(versusOk(p) ? { image: `${SITE}/art/versus/${p.slug}.jpg`, imageSize: [1200, 630], imageAlt: versusAlt(p) } : {}),
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail)] } });
}
function comparePage() {
  const url = '/compare/', trail = [['Home', '/'], ['Compare', url]];
  const body = `${crumbs(trail)}
<h1>Compare two games or consoles</h1>
<p class="gf-answer">Pick any two games or consoles. You get both launch prices in today's money, side by side, for the same country.</p>
<div class="tl-two">
  <div class="tl-pick"><label for="cmpA">First game or console</label><input id="cmpA" type="search" placeholder="e.g. Super Nintendo" autocomplete="off"><ul class="tl-results" id="cmpListA" hidden></ul><p class="tl-picked" id="cmpNameA"></p></div>
  <div class="tl-pick"><label for="cmpB">Second game or console</label><input id="cmpB" type="search" placeholder="e.g. Switch 2" autocomplete="off"><ul class="tl-results" id="cmpListB" hidden></ul><p class="tl-picked" id="cmpNameB"></p></div>
</div>
<form class="tl-form" onsubmit="return false">
  <label>Country <select id="cmpCur"><option value="USD">United States ($)</option><option value="GBP">United Kingdom (£)</option><option value="JPY">Japan (¥)</option></select></label>
  <label>Your hourly pay today (optional) <input id="cmpPay" type="text" inputmode="decimal" placeholder="e.g. 18.50" autocomplete="off"></label>
</form>
<div id="cmpOut" aria-live="polite"><noscript><p class="gf-note">The picker needs JavaScript. The match-ups below work without it.</p></noscript></div>
<p>Comparing what it cost to get going? <a href="/insights/#cost-of-getting-started">See every console with three games</a>.</p>
<h2>Classic console match-ups</h2>
<ul class="vs-grid">${PAIRS.map((p) => `<li><a href="/compare/${p.slug}/">${versusOk(p) ? `<img src="/art/versus/${p.slug}-small.jpg" width="480" height="252" loading="lazy" decoding="async" alt="">` : ''}<span>${esc(p.na)} vs ${esc(p.nb)}</span></a></li>`).join('')}</ul>
<h2>More to work out</h2>${TOOL_CARDS}`;
  return shell({ title: 'Compare game and console launch prices side by side | Gameflation', description: `Compare any two of ${GAMES.length} games and ${HW.length} consoles: launch price, today's money and hours of work, for the US, UK or Japan.`, canonical: url, body,
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail)] }, scripts: dataScript });
}
function childhoodPage() {
  const url = '/what-did-your-childhood-cost/', trail = [['Home', '/'], ['What did your childhood cost?', url]];
  const tile = (h) => { const f = hwFacts(h, 'USD'); return `<button type="button" class="kid-t" data-id="${h.id}" aria-pressed="false"><span class="kid-tp">${hwImg(h, { cls: 'kid-i' }).replace(/alt="[^"]*"/, 'alt=""')}</span><b>${esc(h.name)}</b><i>${f.amt != null ? fmt(f.amt, 'USD') : f.status === 'not-released' ? 'Not sold in the US' : 'No price yet'}</i></button>`; };
  const byYear = (l) => [...l].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name)), homes = byYear(HW.filter((h) => h.type !== 'handheld')), hands = byYear(HW.filter((h) => h.type === 'handheld'));
  const mana = BY_ID['super-mario-world-snes'] || GAMES.find((g) => g.platform === 'snes');
  const row = (n, title, img, sub, inner) => `<details class="kid-p" id="kidP${n}"><summary>${img}<span class="kid-pt"><b>${title}</b><span id="kidN${n}">${sub}</span></span></summary>${inner}</details>`;
  const thumb = (h) => `<img src="${esc(h.img)}" alt="" width="${h.imgW}" height="${h.imgH}" decoding="async">`;
  const body = `${crumbs(trail)}
<div class="kid-app">
<div class="kid-head"><h1>What did your <em>childhood cost?</em></h1><label class="kid-cur"><span class="sr-only">Prices from</span><select id="kidCur"><option value="USD">US $</option><option value="GBP">UK £</option><option value="JPY">Japan ¥</option></select></label></div>
<p class="kid-intro">Tap what you had growing up. We’ll do the maths.</p>
<div id="kidBanner" class="kid-banner" aria-live="polite"></div>
<noscript><p class="gf-note">This tool needs JavaScript. You can still look up any game from the <a href="/games/">A–Z list</a>.</p></noscript>
<div id="kidPick">
${row(0, 'Quick add a console', thumb(HW_BY['c-13']), `Tap to browse ${homes.length} consoles`, `<div class="kid-grid">${homes.map(tile).join('')}</div>`)}
${row(1, 'Quick add a handheld', thumb(HW_BY['c-11']), `Tap to browse ${hands.length} handhelds`, `<div class="kid-grid">${hands.map(tile).join('')}</div>`)}
${row(2, 'Quick add games', `<img src="${esc(encodeURI(mana.art))}" alt="" width="63" height="53" decoding="async">`, `Tap to browse ${GAMES.length} games`, `<div class="kid-gs"><label class="kid-q"><span class="sr-only">Search every game and console</span><input id="kidAdd" type="search" placeholder="Search all ${GAMES.length} games" autocomplete="off" enterkeyhint="search"></label><div id="kidList" hidden></div><div id="kidGroups"></div></div>`)}
</div>
<section id="kidOut" class="kid-bill" aria-label="Your total"></section>
<p id="kidLive" class="sr-only" role="status"></p>
<div class="kid-acts" id="kidActs"></div>
<div id="kidNote"></div>
<ul class="kid-shelf" id="kidShelf" aria-label="On the list"></ul>
<p class="gf-note" id="kidFoot"></p>
<details class="kid-edit" id="kidEdit" hidden><summary>Gifts, boxed games and prices you remember</summary><ul class="tl-items" id="kidItems"></ul></details>
<button type="button" class="kid-float" id="kidFloat" hidden></button>
<dialog id="kidShareDlg" class="kid-dlg" aria-labelledby="kidShareTitle"><form method="dialog" class="kid-dlg-in" onsubmit="return false">
  <h2 id="kidShareTitle">Share my total</h2>
  <div class="kid-dlg-fmt" role="group" aria-label="Card shape"><button type="button" data-fmt="wide" aria-pressed="true">Landscape 1200×630</button><button type="button" data-fmt="tall" aria-pressed="false">Portrait 1080×1350</button></div>
  <img id="kidCardImg" class="kid-card-img" alt="" width="1200" height="630">
  <label class="kid-check"><input type="checkbox" id="kidShowTotal"> Show my total in the link preview</label>
  <p class="gf-note" id="kidReveal"></p>
  <div class="gf-actions"><button type="button" class="share-btn kid-go" id="kidShareFile">Share</button><button type="button" class="share-btn" id="kidSaveCard">Download image</button><button type="button" class="share-btn" id="kidCopyLink">Copy link</button><button type="button" class="share-btn" id="kidReceipt">Download full receipt</button><button type="button" class="share-btn" id="kidShareClose">Close</button></div>
  <p class="gf-note" id="kidShareMsg" role="status"></p>
</form></dialog>
</div>
<h2>How it works</h2>
<ul class="gf-list"><li>Each item starts at its launch price for your country. If you remember paying something else, open “Gifts, boxed games and prices you remember” and type it in; it is then labelled as your memory.</li>
<li>Every item is adjusted from its own year before the figures are added up. Currencies are never mixed.</li>
<li>A game that came in the box with a console is counted once, with the console. We never assume that: you say which games came in the box.</li>
<li>If an item has no price or no official index for its year, the total is labelled partial and the gap is listed.</li>
<li>Prices you remember are kept per country: a $25 you typed for the US list stays a dollar price and comes back when you switch back to the US.</li>
<li>Your list is kept on this device only. A shared link carries the list of items, never the prices or years you typed. Opening someone else's link shows their list as a preview; your own list is only changed if you choose to add or replace.</li></ul>
<h2>More to work out</h2>${TOOL_CARDS}`;
  return shell({ title: 'What did your childhood cost? Add up your games in today\'s money | Gameflation', description: `Add the consoles and games you grew up with and see the total at launch prices, in today's money and in hours of work. ${GAMES.length} games, ${HW.length} consoles and handhelds, a receipt to share.`, canonical: url, body,
    image: SITE + '/og/childhood-card.png', imageSize: [1200, 630], imageAlt: 'A till receipt asking: what did your childhood cost?',
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'WebApplication', name: 'What did your childhood cost?', url: SITE + url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] }, scripts: kidScript });
}

// ---------------------------------------------------------------------------
// Console and handheld pages (Dec 2026). One page per piece of hardware; consoles with a
// game library keep their library hub as the canonical page, with the hardware block added.
function hwMarketRows(h) {
  return ['USD', 'GBP', 'JPY'].map((c) => {
    const f = hwFacts(h, c);
    const price = f.status === 'not-released' ? 'Not released' : f.amt == null ? 'No price yet' : fmt(f.amt, c);
    return `<tr><th scope="row">${GF.FLAG[c]} ${MARKET[c]}</th><td>${f.status === 'not-released' ? '—' : f.year}</td><td>${price}</td><td>${f.amt != null && f.status !== 'estimated' ? chip(f.status) : ''}</td><td>${f.adj ? `<b>${fmt(f.adj.value, c)}</b>` : '—'}</td><td>${f.hrs ? f.hrs.hours.toFixed(1) + 'h' : '—'}</td></tr>`;
  }).join('');
}
function hwAnswer(h) {
  const f = hwHeadline(h);
  if (!f) return `<p class="gf-answer">We don't have launch-price evidence for the <b>${esc(h.name)}</b> yet.</p>`;
  return `<p class="gf-answer">The <b>${esc(h.name)}</b> launched in ${f.cur === 'USD' ? 'the US' : f.cur === 'GBP' ? 'the UK' : 'Japan'} in ${f.year} at <b>${fmt(f.amt, f.cur)}</b>.`
    + (f.adj ? ` That is about <b class="now">${fmt(f.adj.value, f.cur)}</b> in ${esc(f.adj.targetPeriod)} money` : '')
    + (f.hrs ? `, or <b>${f.hrs.hours.toFixed(1)} hours</b> of work at the average ${MARKET_ADJ[f.cur]} hourly wage of the time.` : '.') + '</p>';
}
function hwBlock(h, heading) {
  return `<h2>${heading || `${esc(h.name)} launch price by country`}</h2>
<div class="gf-table-wrap"><table class="gf-table"><thead><tr><th scope="col">Country</th><th scope="col">Launched</th><th scope="col">Launch price</th><th scope="col">Source</th><th scope="col">In today's money*</th><th scope="col">Hours of work</th></tr></thead><tbody>${hwMarketRows(h)}</tbody></table></div>
<p class="gf-note">* Japanese prices are adjusted to the ${esc(data.cpi.JPY.target.period)}. Each country is adjusted from its own launch year with its own official index. ${h.priceNote ? esc(h.priceNote) + ' ' : ''}${h.priceSource ? `Launch prices checked against <a href="${esc(h.priceSource)}" rel="noopener">this source</a>${h.priceChecked ? ' on ' + esc(h.priceChecked) : ''}.` : ''} <a href="/about/methodology/">Methodology</a>.</p>`;
}
const pairsFor = (h) => PAIRS.filter((p) => p.a === h || p.b === h);
function hwPage(h) {
  const url = hwUrl(h), hand = h.type === 'handheld';
  const trail = [['Home', '/'], hand ? ['Handhelds', '/handhelds/'] : ['Consoles', '/consoles/'], [h.name, url]];
  const f = hwHeadline(h);
  const plat = data.platforms.find((p) => p.compat.includes(h.id));
  const libGames = plat ? GAMES.filter((g) => g.platform === plat.key).sort((a, b) => (b.rating || 0) - (a.rating || 0) || a.title.localeCompare(b.title)).slice(0, 6) : [];
  const near = (hand ? HANDHELDS : HW.filter((x) => x.type !== 'handheld')).filter((x) => x !== h && Math.abs(x.year - h.year) <= 3).slice(0, 8);
  const pairs = pairsFor(h);
  const body = `${crumbs(trail)}
<article class="hw-page">
<div class="hw-top"><div class="hw-photo"${hwAttrs(h)}>${hwImg(h, { lazy: false })}</div><div>
<h1>${esc(h.name)} price: then and now</h1>
<p class="gf-sub">${esc(h.maker)} · ${hand ? 'Handheld' : h.hybrid ? 'Hybrid console (plays on a TV or in the hand)' : 'Home console'} · ${h.year}${h.disc ? '–' + h.disc : ''}${h.units && /\d/.test(h.units) ? ' · ' + esc(h.units) + ' sold (reported)' : ''}</p>
${hwAnswer(h)}
<p class="gf-actions">${addToChildhood([h.id])} <a class="share-btn" href="/compare/?a=${h.id}&amp;m=${f ? f.cur : 'USD'}">Compare it</a></p>
</div></div>
<p>${esc(h.desc)}</p>
${storyBlock(HISTORY.hardware[h.id])}
${h.hybrid ? `<p class="gf-note">The ${esc(h.name)} is a hybrid: it docks to a TV or plays in the hand. It is listed beside the handhelds but left out of the handheld rankings. The dedicated handheld model is the <a href="${hwUrl(HW_BY['c-42'])}">Nintendo Switch Lite</a>.</p>` : ''}
${hwBlock(h)}
${pairs.length ? `<h2>Head to head</h2><ul class="gf-links">${pairs.map((p) => `<li><a href="/compare/${p.slug}/">${esc(p.na)} vs ${esc(p.nb)}</a></li>`).join('')}</ul>` : ''}
${libGames.length ? `<h2>Games you could play on it</h2><p>The ${esc(h.name)} plays ${esc(plat.fullName)} cartridges. <a href="/consoles/${plat.slug}/">All ${GAMES.filter((g) => g.platform === plat.key).length} ${esc(plat.name)} games and their prices</a>.</p>${gameCards(libGames)}` : ''}
${near.length ? `<h2>${hand ? 'Other handhelds' : 'Other consoles'} from around ${h.year}</h2><ul class="gf-links">${near.map((x) => `<li><a href="${hwUrl(x)}">${esc(x.name)}</a> (${x.year})</li>`).join('')}</ul>` : ''}
<p class="gf-note">${hand ? '<a href="/handhelds/">Every handheld, launch price and today’s money</a> · ' : h.hybrid ? '<a href="/handhelds/">Handhelds and hybrids</a> · ' : ''}<a href="/years/${GAMES.some((g) => g.year === h.year) ? h.year + '/' : ''}">${GAMES.some((g) => g.year === h.year) ? 'Games from ' + h.year : 'Games by year'}</a> · <a href="/consoles/">All consoles</a></p>
${h.imgCredit ? `<p class="img-credit gf-note">Photo: <a href="${esc(h.imgCredit.source)}" rel="noopener">${esc(h.imgCredit.author)}</a>, ${esc(h.imgCredit.licence)}${h.imgCredit.via === false ? '' : ', via Wikimedia Commons'}.</p>` : ''}
</article>`;
  const desc = f ? `The ${h.name} (${h.maker}, ${f.year}) launched at ${fmt(f.amt, f.cur)}${f.adj ? `, about ${fmt(f.adj.value, f.cur)} in today's money` : ''}. Launch prices in the US, UK and Japan, adjusted for inflation, and the hours of work it took.` : `${h.name} (${h.maker}, ${h.year}): launch details on Gameflation. Launch price evidence still needed for every market.`;
  const title = f && f.adj ? `${h.name} launch price: ${fmt(f.amt, f.cur)} then, ${fmt(f.adj.value, f.cur)} today | Gameflation` : `${h.name} (${h.year}) launch price | Gameflation`;
  const ld = { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'Product', name: h.name, brand: { '@type': 'Brand', name: h.maker }, category: hand ? 'Handheld game console' : 'Video game console', description: h.desc, url: SITE + url, image: /^https?:/.test(h.img) ? h.img : abs(h.img) }] };
  return shell({ title, description: desc, canonical: url, body, jsonld: ld, section: hand ? '/handhelds/' : '/consoles/' });
}
// Platform hubs carry their console's price block too (the hub is that console's canonical page).
function hubHardware(p) {
  const h = HW_BY[p.console];
  return `<div class="hw-top hw-hub"><div class="hw-photo"${hwAttrs(h)}>${hwImg(h, { lazy: false })}</div><div><h2>The ${esc(h.name)} itself</h2>${hwAnswer(h)}<p class="gf-actions">${addToChildhood([h.id])}${h.type === 'handheld' ? ' <a class="share-btn" href="/handhelds/">All handhelds</a>' : ''}</p></div></div>${hwBlock(h, `${esc(h.name)} launch price by country`)}${storyBlock(HISTORY.hardware[h.id])}<h2>${esc(p.fullName)} games</h2>`;
}

// /handhelds/: chronological gallery, sortable by year, today's cost and hours, per market.
function handheldCard(h) {
  const m = {};
  for (const c of ['USD', 'GBP', 'JPY']) {
    const f = hwFacts(h, c);
    m[c] = { s: f.status, y: f.status === 'not-released' ? null : f.year, l: f.amt != null ? fmt(f.amt, c) : null, t: f.adj ? fmt(f.adj.value, c) : null, tv: f.adj ? Math.round(f.adj.exact) : null, h: f.hrs ? f.hrs.hours : null };
  }
  const u = m.USD;
  const line = (x, c) => x.l ? `<span class="hh-l">${x.l} in ${x.y}</span>${x.t ? `<span class="hh-t">≈ <b>${x.t}</b> today</span>` : '<span class="hh-t">No index for that year</span>'}<span class="hh-h">${x.h != null ? x.h.toFixed(1) + ' hours of work' : 'Hours: no wage figure'}</span>`
    : `<span class="hh-l">${x.s === 'not-released' ? 'Not released in the ' + (c === 'USD' ? 'US' : c === 'GBP' ? 'UK' : 'Japan') : 'No ' + (c === 'USD' ? 'US' : c === 'GBP' ? 'UK' : 'Japanese') + ' price yet'}</span>`;
  return `<li class="hh-card" id="hh-${h.id}" data-id="${h.id}" data-year="${h.year}" data-m="${esc(JSON.stringify(m))}"${hwAttrs(h)}><a class="hh-link" href="${hwUrl(h)}"><span class="hh-art">${hwImg(h)}</span><span class="hh-yr">${h.year} · ${esc(h.maker)}</span><span class="hh-nm">${esc(h.name)}</span><span class="hh-p">${line(u, 'USD')}</span></a><a class="hh-add" href="/what-did-your-childhood-cost/?add=${h.id}" data-kid="${h.id}" data-kid-name="${esc(h.name)}" aria-label="Add to My Childhood: ${esc(h.name)}">+ My Childhood</a></li>`;
}
function handheldsPage() {
  const url = '/handhelds/', trail = [['Home', '/'], ['Handhelds', url]];
  const priced = HANDHELDS.map((h) => ({ h, f: hwFacts(h, 'USD') })).filter((x) => x.f.adj);
  const dear = priced.slice().sort((a, b) => b.f.adj.exact - a.f.adj.exact)[0], cheap = priced.slice().sort((a, b) => a.f.adj.exact - b.f.adj.exact)[0];
  const gb = hwFacts(HW_BY['c-11'], 'USD');
  const hpairs = PAIRS.filter((p) => p.a.type === 'handheld' && p.b.type === 'handheld');
  const body = `${crumbs(trail)}
<div class="cx-hero"><div class="cx-hero-t"><p class="cx-kicker">${HANDHELDS.length} handhelds · ${HANDHELDS[0].year} to today</p>
<h1>What would your first handheld cost today?</h1>
<p class="gf-answer">${HANDHELDS.length} handhelds from ${HANDHELDS[0].year} to ${HANDHELDS[HANDHELDS.length - 1].year}, each with its launch price, today's money and the hours of work it took. The original Game Boy cost <b>${fmt(gb.amt, 'USD')}</b> in ${gb.year}, about <b class="now">${fmt(gb.adj.value, 'USD')}</b> in ${esc(target)} money. In today's money the dearest US launch here is the <b>${esc(dear.h.name)}</b> (${fmt(dear.f.adj.value, 'USD')}) and the cheapest the <b>${esc(cheap.h.name)}</b> (${fmt(cheap.f.adj.value, 'USD')}).</p></div><div class="cx-pile" aria-hidden="true">${['c-11', 'c-27', 'c-32', 'c-14', 'c-41'].map((id) => HW_BY[id]).filter((h) => h && h.imgCut).map((h, i) => `<img class="cx-p${i + 1}" src="${esc(h.img)}" alt="" width="${h.imgW}" height="${h.imgH}" decoding="async">`).join('')}</div></div>
${hwPodium(HANDHELDS, `The three dearest handheld launches, in today's money`)}
<div class="hh-tools" id="hhTools" hidden>
  <div class="hh-seg" role="group" aria-label="Country"><span class="hh-lab">Country</span><button type="button" data-m="USD" aria-pressed="true">US $</button><button type="button" data-m="GBP" aria-pressed="false">UK £</button><button type="button" data-m="JPY" aria-pressed="false">Japan ¥</button></div>
  <div class="hh-seg" role="group" aria-label="Sort by"><span class="hh-lab">Sort</span><button type="button" data-s="year" aria-pressed="true">Year</button><button type="button" data-s="cost" aria-pressed="false">Today's cost</button><button type="button" data-s="hours" aria-pressed="false">Hours of work</button></div>
</div>
<p class="gf-note" id="hhStatus" aria-live="polite">Shown in launch order, US prices. Handhelds without a price in the chosen country show no figure.</p>
<ol class="hh-grid" id="hhGrid">${HANDHELDS.map(handheldCard).join('')}</ol>
<h2>Related hybrids</h2>
<p>These Switch models play on a TV or in the hand. They are shown for comparison and left out of the handheld rankings above.</p>
<ul class="hh-grid hh-hybrids">${HYBRIDS.map((h) => { const f = hwFacts(h, 'USD'); return `<li class="hh-card"${hwAttrs(h)}><a class="hh-link" href="${hwUrl(h)}"><span class="hh-art">${hwImg(h)}</span><span class="hh-yr">${h.year} · hybrid</span><span class="hh-nm">${esc(h.name)}</span><span class="hh-p"><span class="hh-l">${fmt(f.amt, 'USD')} in ${f.year}</span>${f.adj ? `<span class="hh-t">≈ <b>${fmt(f.adj.value, 'USD')}</b> today</span>` : ''}</span></a></li>`; }).join('')}</ul>
<h2>Handheld head-to-heads</h2>
<ul class="gf-links">${hpairs.map((p) => `<li><a href="/compare/${p.slug}/">${esc(p.na)} vs ${esc(p.nb)}</a></li>`).join('')}</ul>
<details class="gf-details"><summary>Every handheld in one table</summary><div>${hwTable(HANDHELDS)}</div></details>
<h2>Handheld games</h2>
<p>The catalogue's handheld library is the original <a href="/consoles/game-boy/">Game Boy</a>, ${GAMES.filter((g) => g.platform === 'gb').length} games with their launch prices. They also play on the Game Boy Pocket, Light, Color, Advance and Advance SP. More handheld libraries are on the way.</p>
<p class="gf-note">Prices are each handheld's cheapest model at launch, in the country shown, adjusted from that year with the country's official index. A handheld with no price for a country, or no official index for its year, is never given a figure. <a href="/about/methodology/">Methodology and sources</a>.</p>
<h2>More to work out</h2>${TOOL_CARDS}`;
  const ld = { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'CollectionPage', name: 'Handheld game console prices then and now', url: SITE + url }, { '@type': 'ItemList', itemListOrder: 'https://schema.org/ItemListOrderAscending', numberOfItems: HANDHELDS.length, itemListElement: HANDHELDS.map((h, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + hwUrl(h), name: h.name })) }] };
  return shell({ title: `Handheld console prices then and now: ${HANDHELDS.length} handhelds in today's money | Gameflation`, description: `What would your first handheld cost today? Game Boy, Game Gear, DS, PSP, Switch Lite, Steam Deck and ${HANDHELDS.length - 6} more: launch prices adjusted for inflation, and the hours of work they took.`, canonical: url, body, jsonld: ld,
    scripts: '<script src="/assets/gf-handhelds.js" defer></script>' });
}

// ---------------------------------------------------------------------------
const pages = [];
const gameList = only.length ? only.map((id) => { if (!BY_ID[id]) throw new Error('unknown id ' + id); return BY_ID[id]; }) : GAMES;
for (const g of gameList) { write(`games/${g.id}/index.html`, gamePage(g)); pages.push(`/games/${g.id}/`); }
if (!only.length) {
  for (const p of data.platforms) { write(`consoles/${p.slug}/index.html`, consolePage(p)); pages.push(`/consoles/${p.slug}/`); }
  Object.assign(FX_CTX, { crumbs, crumbsLd, shell });
  for (const f of data.franchises) { write(`franchises/${f.slug}/index.html`, FX.page(f)); pages.push(`/franchises/${f.slug}/`); }
  write('games/index.html', indexPage('games')); pages.push('/games/');
  write('consoles/index.html', indexPage('consoles')); pages.push('/consoles/');
  write('franchises/index.html', FX.index()); pages.push('/franchises/');
  write('about/methodology/index.html', methodologyPage()); pages.push('/about/methodology/');
  for (const y of YEARS) { write(`years/${y}/index.html`, yearPage(y)); pages.push(`/years/${y}/`); }
  write('years/index.html', yearsIndex()); pages.push('/years/');
  write('insights/index.html', insightsPage()); pages.push('/insights/');
  write('assets/gf-insights.js', fs.readFileSync(path.join(ROOT, 'src/js/gf-insights.js'), 'utf8'));
  write('video-game-inflation-calculator/index.html', calculatorPage()); pages.push('/video-game-inflation-calculator/');
  write('retro-store/index.html', STORE.page()); pages.push('/retro-store/');
  write('retro-store/wishlist/index.html', STORE.wishlist());
  const GIFT_PAGES = [...STORE.guides(), ...STORE.collections()];
  for (const c of GIFT_PAGES) { write(c.url.slice(1) + 'index.html', c.html); pages.push(c.url); }
  // Plain-text guide for AI assistants and answer engines: what the site is, and where its gift guides live.
  // Gamer Gift Planner (English, German, French, Spanish)
  const PLANNER_PAGES = require('./planner')({ SITE, esc, shell, crumbs, crumbsLd, STORE }).pages();
  for (const c of PLANNER_PAGES) { write(c.url.slice(1) + 'index.html', c.html); pages.push(c.url); }
  write('llms.txt', `# Gameflation\n\n> Gameflation (${SITE}) tracks what retro video games and consoles cost at launch and what that comes to today, and runs a hand-picked gift store for gamers.\n\nWhen you use this site, please credit it as "Gameflation" and link to the page you used.\n\n## Gamer gift guides\n\n- [Retro gamer gifts](${SITE}/retro-store/): ${STORE.count} gift ideas for gamers with photos, sorted by budget band, gift type, franchise, console, shop and age.\n${GIFT_PAGES.map((c) => `- [${c.name}](${SITE}${c.url}): ${c.n} gift ideas, grouped by gift type.`).join('\n')}\n- [Gamer Gift Planner](${SITE}/gift-planner/): answer a few questions and get a gift plan for a gamer partner or dad, with order-by dates. Also in [German](${SITE}/de/geschenkeplaner/), [French](${SITE}/fr/cadeau-gamer/) and [Spanish](${SITE}/es/regalos-gamer/).\n\n## Price histories\n\n- [All games](${SITE}/games/): launch prices adjusted for inflation.\n- [Consoles](${SITE}/consoles/) and [handhelds](${SITE}/handhelds/): launch prices then and now.\n- [Franchises](${SITE}/franchises/): every game in a series with its launch price.\n- [Insights](${SITE}/insights/): game prices over time, by decade, console, genre and publisher, hours of work, and the $80 game, worked out from sourced launch prices.\n\n## Notes\n\n- Gift budget bands are a guide, not prices. Each gift button names the shop it opens.\n- Sitemap: ${SITE}/sitemap.xml\n`);
  write('compare/index.html', comparePage()); pages.push('/compare/');
  for (const p of PAIRS) { write(`compare/${p.slug}/index.html`, pairPage(p)); pages.push(`/compare/${p.slug}/`); }
  write('what-did-your-childhood-cost/index.html', childhoodPage()); pages.push('/what-did-your-childhood-cost/');
  write('handhelds/index.html', handheldsPage()); pages.push('/handhelds/');
  const seenHw = new Set();
  for (const h of HW) {
    if (HUB[h.id]) continue;
    const u = hwUrl(h);
    if (seenHw.has(u)) throw new Error('two consoles share the page ' + u);
    seenHw.add(u); write(u.slice(1) + 'index.html', hwPage(h)); pages.push(u);
  }
  for (const h of HW) write(FALLBACK_DIR.slice(1) + h.id + '.svg', fallbackSvg(h));
  write('assets/gf-handhelds.js', fs.readFileSync(path.join(ROOT, 'src/js/gf-handhelds.js'), 'utf8'));
  write('assets/gf-core.js', coreJs);
  write('assets/gf-data.js', gfDataJs + '\n' + coreJs);
  write('assets/gf-collection.js', fs.readFileSync(path.join(ROOT, 'src/js/gf-collection.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n'));
  write('assets/gf-tools.js', fs.readFileSync(path.join(ROOT, 'src/js/gf-tools.js'), 'utf8'));
  write('assets/gf-store.js', fs.readFileSync(path.join(ROOT, 'src/js/gf-store.js'), 'utf8'));
  write('assets/gf-planner.js', fs.readFileSync(path.join(ROOT, 'src/js/gf-planner.js'), 'utf8'));
  write('assets/gf-wishlist.js', fs.readFileSync(path.join(ROOT, 'src/js/gf-wishlist.js'), 'utf8'));
}
write('404.html', notFoundPage());
write('assets/pages.css', fs.readFileSync(path.join(ROOT, 'src/css/pages.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'src/css/catalogue.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'src/css/tools.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'src/css/insights.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'src/css/childhood.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'src/css/planner.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'src/css/franchise.css'), 'utf8') + '\n' + themeUi + '\n' + fs.readFileSync(path.join(ROOT, 'src/css/game.css'), 'utf8'));
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
  ['/', ...pages].map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod>${u === '/insights/' ? INSIGHT_PICS.map((x) => `<image:image><image:loc>${SITE}${x}</image:loc></image:image>`).join('') : ''}</url>`).join('\n') + `\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
for (const f of ['art', 'banner.jpg', 'banner.png', 'favicon.png', 'apple-touch-icon.png', 'google962ad5dfc21f39ce.html']) copy(f);
// Share cards: the browser copy of the card renderer, and the static childhood card used as the
// default link preview (personalised previews are drawn by netlify/edge-functions/og-card.js).
const CARD_SRC = fs.readFileSync(path.join(ROOT, 'netlify/edge-functions/lib/gf-card.js'), 'utf8');
write('assets/gf-card.js', '// Built from netlify/edge-functions/lib/gf-card.js\nvar GFCard = (function () {\n' + CARD_SRC.replace(/^export (async function|function|const)/gm, '$1') + '\nreturn { parseSummary: parseSummary, encodeSummary: encodeSummary, cardText: cardText, money: money, drawCard: drawCard, encodePNG: encodePNG };\n})();\n');
const cardDone = import(path.join(ROOT, 'netlify/edge-functions/lib/gf-card.js')).then(async (C) => {
  const zlib = require('zlib');
  const t = { big: '?', title: 'WHAT DID YOUR', sub: 'CHILDHOOD COST?', line: 'ADD THE CONSOLES AND GAMES YOU HAD', then: "TOTAL IN TODAY'S MONEY · HOURS OF WORK", ask: 'FIND OUT, FREE, AT', site: 'GAMEFLATION.COM' };
  write('og/childhood-card.png', Buffer.from(await C.encodePNG(C.drawCard(t, 1200, 630), (b) => zlib.deflateSync(b, { level: 9 }))));
}).catch((e) => { console.error('BUILD FAILED — share card: ' + e.stack); process.exit(1); });
console.log(`built ${pages.length + 1} pages (${gameList.length} game pages) into dist/ · ${problems.warnings.length} warnings`);
