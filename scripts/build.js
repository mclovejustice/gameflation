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
const { validate, loadData } = require('./validate');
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
// Longer write-ups for the best-known games (data/editorial.json), attached as game.story.
const EDITORIAL = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/editorial.json'), 'utf8')).games;
for (const [id, text] of Object.entries(EDITORIAL)) {
  const g = data.catalogue.games.find((x) => x.id === id);
  if (!g) { console.error('BUILD FAILED — editorial.json: unknown game id ' + id); process.exit(1); }
  g.story = text;
}
GF.setData(browserData(data));

const esc = GF.esc;
const PLAT = Object.fromEntries(data.platforms.map((p) => [p.key, p]));
const GAMES = data.catalogue.games;
const BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]));
const YEARS = [...new Set(GAMES.map((g) => g.year))].sort((a, b) => a - b);
const target = data.cpi.USD.target.period;
const fmt = GF.fmtMoney;

// ---------------------------------------------------------------------------
function browserData(d) {
  // Trim notes that repeat the default wording, to keep the homepage light.
  const DEFAULT = d.catalogue.games[0].releases.find((r) => r.status === 'estimated').note;
  const games = d.catalogue.games.map((g) => {
    const { facts, homeDesc, releaseEvidence, ...rest } = g;
    return Object.assign(rest, { releases: g.releases.map((r) => {
      const o = { region: r.region, regionName: r.regionName, currency: r.currency, date: r.date, amount: r.amount, status: r.status };
      if (r.observed) o.observed = r.observed;
      if (r.evidence) o.evidence = r.evidence;
      if (r.note && r.note !== DEFAULT) o.note = r.note;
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
const template = fs.readFileSync(path.join(ROOT, 'src/index.html'), 'utf8');
const coreJs = fs.readFileSync(path.join(ROOT, 'src/js/gf-core.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const appJs = fs.readFileSync(path.join(ROOT, 'src/js/gf-app.js'), 'utf8');
const smb = GF.priceFacts(BY_ID['super-mario-bros-nes'], 'USD');
const ex = GF.adjust(50, 'USD', 1985);
const short = (p) => p.replace(/^([A-Z][a-z]{2})[a-z]* (\d{4})$/, '$1 $2');
// Sunset Cartridge homepage: console grid and receipt, figures from the data (never typed in).
const SC_CONSOLES = [['c-05', 'nes', 'NES', '#C8413A'], ['c-09', 'mega-drive', 'Mega Drive / Genesis', '#6B6B80'], ['c-11', 'game-boy', 'Game Boy', '#A9A48E'],
  ['c-13', 'snes', 'Super Nintendo', '#7B6CC4'], ['c-20', 'playstation', 'PlayStation', '#5BC8F5'], ['c-22', 'n64', 'Nintendo 64', '#3ABF3A']];
const hwById = Object.fromEntries(data.hardware.map((h) => [h.id, h]));
const scGrid = SC_CONSOLES.map(([id, slug, name, colour]) => {
  const h = hwById[id];
  if (!h) throw new Error('console grid: missing hardware ' + id);
  const adj = h.origUSD ? GF.adjust(h.origUSD, 'USD', GF.hwYear(h, 'USD')) : null;
  const count = GAMES.filter((g) => (data.platforms.find((p) => p.slug === slug) || {}).key === g.platform).length;
  return `<a class="sc-card" href="/consoles/${slug}/"><span class="strip" style="background:${colour}"></span><span class="body">`
    + `<span class="yr">${GF.hwYear(h, 'USD')} • US</span><span class="nm">${esc(name)}</span>`
    + `<span class="pr"><span class="stk">${h.origUSD ? fmt(h.origUSD, 'USD') : 'N/A'}</span>${adj ? `<span class="now">≈ ${fmt(adj.value, 'USD')} today</span>` : ''}</span>`
    + `<span class="go">BROWSE ${count} GAMES →</span></span></a>`;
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
  .replace(/\{\{RECEIPT\}\}/g, scReceipt)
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
<h2 class="search-meta">Consoles</h2><ul class="noscript-list">${items}<li><a href="/games/">All games A–Z</a></li><li><a href="/franchises/">Franchises</a></li><li><a href="/years/">Games by year</a></li><li><a href="/compare/">Compare consoles</a></li><li><a href="/video-game-inflation-calculator/">Inflation calculator</a></li><li><a href="/what-did-your-childhood-cost/">What did your childhood cost?</a></li><li><a href="/about/methodology/">Methodology</a></li></ul>
<h2 class="search-meta">Favourites</h2><ul class="noscript-list">${fav}</ul></div></noscript>`;
}
const gfDataJs = 'const GF_DATA=' + JSON.stringify(browserData(data)).replace(/</g, '\\u003c') + ';';
let home = fill(template)
  .replace('/*@@GF_DATA@@*/', () => gfDataJs)
  .replace('/*@@GF_CORE@@*/', () => coreJs)
  .replace('/*@@GF_APP@@*/', () => appJs)
  .replace('<!--@@NOSCRIPT@@-->', () => noscriptHome());
if (/\{\{[A-Z_]+\}\}|@@GF_|@@NOSCRIPT/.test(home)) throw new Error('unfilled placeholder in homepage');
fs.rmSync(DIST, { recursive: true, force: true });
write('index.html', home);
write('assets/site.css', fill(css));

// ---------------------------------------------------------------------------
// Shared page shell for generated pages
const NAV = `<nav class="gf-nav" aria-label="Main"><a href="/">Home</a><a href="/games/">All games</a><a href="/consoles/">Consoles</a><a href="/franchises/">Franchises</a><a href="/years/">Years</a><a href="/compare/">Compare</a><a href="/video-game-inflation-calculator/">Calculator</a><a href="/what-did-your-childhood-cost/">Childhood cost</a><a href="/about/methodology/">Methodology</a></nav>`;
function shell({ title, description, canonical, image, imageAlt, body, jsonld, robots, scripts }) {
  const img = image || SITE + '/art/banner-art.jpg';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index, follow'}">
${canonical ? `<link rel="canonical" href="${SITE}${canonical}">` : ''}
<meta name="theme-color" content="#f7c948">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Gameflation">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${canonical ? `<meta property="og:url" content="${SITE}${canonical}">` : ''}
<meta property="og:image" content="${esc(img)}">
${imageAlt ? `<meta property="og:image:alt" content="${esc(imageAlt)}">` : ''}
<meta name="twitter:card" content="${image ? 'summary' : 'summary_large_image'}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(img)}">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&family=Inter:wght@400;500;600;700&family=Anton&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/pages.css">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-2XF7ED1Z60"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-2XF7ED1Z60');</script>
</head>
<body class="mode-pixel gf-page"><script>try{if(localStorage.getItem('gfMode')==='smooth')document.body.className='mode-smooth gf-page'}catch(e){}</script>
<div class="sc-strip">THE REAL COST OF GAMING • NES TO PLAYSTATION</div>
<header class="gf-head"><a class="gf-logo" href="/">GAME<span>FLATION</span></a>
<div class="gf-mode" role="group" aria-label="Text style"><button type="button" class="gf-mode-btn" data-mode="pixel" aria-pressed="true" onclick="gfSetMode('pixel')">8-BIT</button><button type="button" class="gf-mode-btn" data-mode="smooth" aria-pressed="false" onclick="gfSetMode('smooth')">NORMAL</button></div></header>
${NAV}
<main class="gf-main">
${body}
</main>
<footer class="gf-foot">Prices adjusted with official indices to ${esc(target)} (US: BLS CPI-U · UK: ONS CPI) — <a href="/about/methodology/">methodology and sources</a>. Gameflation is an independent fan site.</footer>
<script>
function gfSetMode(m){var b=document.body;b.classList.toggle('mode-pixel',m==='pixel');b.classList.toggle('mode-smooth',m!=='pixel');document.querySelectorAll('.gf-mode-btn').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.mode===m?'true':'false')});try{localStorage.setItem('gfMode',m)}catch(e){}}
function gfToggle(){gfSetMode(document.body.classList.contains('mode-pixel')?'smooth':'pixel')}
gfSetMode(document.body.classList.contains('mode-smooth')?'smooth':'pixel');
function gfShare(t,u){var d={title:t,text:t,url:u};if(navigator.share){navigator.share(d).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(t+'\\n'+u).then(function(){var e=document.getElementById('gfToast');if(e){e.hidden=false;setTimeout(function(){e.hidden=true},2000)}})}else{prompt('Copy this link:',u)}}
</script>
${scripts || ''}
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
  if (!g.art || !artOk(g.art)) return titleCard(g, big);
  return `${titleCard(g, big)}<img src="${esc(g.art)}" alt="${esc(g.title)} box art (${esc(PLAT[g.platform].name)})" class="box-art-img" width="480" height="480" ${big ? '' : 'loading="lazy" '}decoding="async" onload="this.previousElementSibling&&this.previousElementSibling.remove()" onerror="this.remove()">`;
}
const artCache = {};
function artOk(u) { if (!(u in artCache)) artCache[u] = fs.existsSync(path.join(ROOT, decodeURI(u))); return artCache[u]; }
function headline(g) {
  for (const c of ['USD', 'GBP', 'JPY']) { const f = GF.priceFacts(g, c); if (f.amount != null && f.adjusted) return Object.assign({ cur: c }, f); }
  for (const c of ['USD', 'GBP', 'JPY']) { const f = GF.priceFacts(g, c); if (f.amount != null) return Object.assign({ cur: c }, f); }
  return null;
}
function franchisesFor(g) { return data.franchises.filter((f) => f.games.some((e) => e.ref === g.id)); }

// ---------------------------------------------------------------------------
// Game pages
function gamePage(g) {
  const p = PLAT[g.platform];
  const h = headline(g);
  const url = `/games/${g.id}/`;
  const trail = [['Home', '/'], [p.name, `/consoles/${p.slug}/`], [g.title, url]];
  const rows = g.releases.map((r) => {
    const f = GF.priceFacts(g, r.currency);
    const when = r.status === 'not-released' ? '—' : esc(r.date || '—');
    const price = r.status === 'not-released' ? 'Not released' : f.amount == null ? 'Unknown' : fmt(f.amount, r.currency);
    const today = f.adjusted ? fmt(f.adjusted.value, r.currency) : '—';
    const hrs = f.hours ? `${f.hours.hours.toFixed(1)}h` : '—';
    return `<tr><th scope="row">${GF.FLAG[r.currency]} ${esc(r.regionName)}</th><td>${when}</td><td>${price}</td><td>${chip(r.status)}</td><td>${today}</td><td>${hrs}</td></tr>`;
  }).join('');
  const answer = h
    ? `<p class="gf-answer"><b>${esc(g.title)}</b> launched ${h.release.regionName === 'North America' ? 'in North America' : 'in ' + esc(h.release.regionName)} in ${h.year} at <b>${fmt(h.amount, h.cur)}</b>${h.status === 'estimated' ? '' : ` (${GF.STATUS[h.status].label.toLowerCase()})`}.` +
      (h.adjusted ? ` That is about <b>${fmt(h.adjusted.value, h.cur)}</b> in ${esc(h.adjusted.targetPeriod)} money` : '') +
      (h.hours ? `, or <b>${h.hours.hours.toFixed(1)} hours</b> of work at the average ${h.cur === 'USD' ? 'US' : 'UK'} hourly wage of the time.` : '.') + `</p>`
    : `<p class="gf-answer">We do not have launch-price evidence for <b>${esc(g.title)}</b> yet.</p>`;
  const calc = ['USD', 'GBP', 'JPY'].map((c) => {
    const f = GF.priceFacts(g, c);
    if (!f.adjusted) return '';
    const a = f.adjusted;
    return `<li>${fmt(f.amount, c)} × ${a.targetIndex} (${esc(a.targetPeriod)}) ÷ ${a.baseIndex} (${f.year} annual average) = ${GF.SYMBOL[c]}${a.exact.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})} → <b>${fmt(a.value, c)}</b>. <span class="calc-src">${esc(a.publisher)}, ${esc(a.series)}.</span></li>`;
  }).join('');
  const hoursNotes = ['USD', 'GBP'].map((c) => { const f = GF.priceFacts(g, c); return f.hours ? `<li>${c === 'USD' ? 'US' : 'UK'}: ${fmt(f.amount, c)} ÷ ${GF.SYMBOL[c]}${f.hours.wage.toFixed(2)} an hour (${f.year}) = ${f.hours.hours.toFixed(1)} hours. <span class="calc-src">${esc(f.hours.measure)} — ${esc(f.hours.publisher)}.</span></li>` : ''; }).join('');
  const evidence = g.releases.filter((r) => r.evidence || r.status !== 'estimated').map((r) => `<li><b>${esc(r.regionName)}:</b> ${esc(r.note || GF.STATUS[r.status].help)}${r.evidence ? ` <a href="${esc(r.evidence)}" rel="noopener">Source</a>` : ''}</li>`).join('');
  const frs = franchisesFor(g);
  const similar = GAMES.filter((x) => x.platform === g.platform && x.id !== g.id && Math.abs(x.year - g.year) <= 1).sort((a, b) => (b.rating || 0) - (a.rating || 0) || a.title.localeCompare(b.title)).slice(0, 6);
  const desc = h
    ? `${g.title} (${p.name}, ${h.year}) launched at ${fmt(h.amount, h.cur)}${h.adjusted ? ` — about ${fmt(h.adjusted.value, h.cur)} in ${h.adjusted.targetPeriod} money` : ''}. Launch prices by region, inflation-adjusted values and hours of work to buy it.`
    : `${g.title} (${p.name}, ${g.year}): release details on Gameflation. Launch price evidence still needed.`;
  const titleTag = h && h.adjusted ? `${g.title} (${p.name}, ${h.year}) price: ${fmt(h.amount, h.cur)} then, ${fmt(h.adjusted.value, h.cur)} today | Gameflation` : `${g.title} (${p.name}, ${g.year}) launch price | Gameflation`;
  const body = `${crumbs(trail)}
<article class="gf-game">
  <div class="gf-game-top">
    <div class="modal-box-art gf-art">${art(g, true)}</div>
    <div>
      <h1>${esc(g.title)}</h1>
      <p class="gf-sub">${esc(p.fullName)} · ${g.year}${g.publisher ? ' · ' + esc(g.publisher) : ''}${g.genre ? ' · ' + esc(g.genre) : ''}</p>
      ${answer}
      <p class="gf-actions"><button class="share-btn" type="button" onclick="gfShare(${esc(JSON.stringify(desc.split(' Launch prices')[0]))},'${SITE}${url}')">📤 SHARE</button> <a class="share-btn" href="/consoles/${p.slug}/">ALL ${esc(p.name.toUpperCase())} GAMES</a> <span id="gfToast" class="gf-toast" hidden>Link copied</span></p>
    </div>
  </div>
  <h2>Launch prices by territory</h2>
  <div class="gf-table-wrap"><table class="gf-table"><thead><tr><th scope="col">Territory</th><th scope="col">Released</th><th scope="col">Launch price</th><th scope="col">Source</th><th scope="col">In ${esc(target)} money*</th><th scope="col">Hours of work</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="gf-note">* Japanese prices are adjusted to the ${esc(data.cpi.JPY.target.period)}. Launch prices are the typical price for the platform and year unless a source is shown.</p>
  <details class="gf-details"><summary>How it is calculated</summary><div>
  <ul class="gf-list">${calc || '<li>No adjusted figure: the launch price or the index for that year is missing.</li>'}${hoursNotes}</ul>
  <p class="gf-note">Only the launch year is known, so the annual average index for that year is used and the result is rounded to the nearest whole unit. <a href="/about/methodology/">Full methodology</a>.</p>
  </div></details>
  ${evidence ? `<h2>Evidence notes</h2><ul class="gf-list">${evidence}</ul>` : ''}
  ${g.desc || g.story ? `<h2>About the game</h2>${g.desc ? `<p>${esc(g.desc)}</p>` : ''}${g.story ? `<p>${esc(g.story)}</p>` : ''}` : ''}
  ${g.sales ? `<p class="gf-note">Reported sales: ${esc(g.sales)}.</p>` : ''}
  <h2>Explore more</h2>
  <ul class="gf-list">
    <li>All <a href="/consoles/${p.slug}/">${esc(p.name)} games</a></li>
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
function gameTable(list) {
  const ev = list.some((g) => { const h = headline(g); return !h || h.status !== 'estimated'; });
  return `<div class="gf-table-wrap"><table class="gf-table${ev ? '' : ' tl-fit'}"><thead><tr><th scope="col">Game</th><th scope="col">Year</th><th scope="col">Launch price</th><th scope="col">Today</th>${ev ? '<th scope="col">Source</th>' : ''}</tr></thead><tbody>${list.map((g) =>
    `<tr><th scope="row"><a href="/games/${g.id}/">${esc(g.title)}</a>${g.platform && list.some((x) => x.platform !== g.platform) ? ` <small>(${esc(PLAT[g.platform].name)})</small>` : ''}</th><td>${g.year}</td>${priceCellsFor(g, ev)}</tr>`).join('')}</tbody></table></div>`;
}
// Picture cards: one link per game, cover art (or its title card), launch price and today's money.
function gameCards(list) {
  const mixed = list.some((x) => x.platform !== list[0].platform);
  return `<ul class="gc-grid">${list.map((g) => {
    const h = headline(g);
    const price = h ? `${fmt(h.amount, h.cur)}${h.adjusted ? ` → <b>${fmt(h.adjusted.value, h.cur)}</b> today` : ''}` : 'No price yet';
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
<p class="gf-answer">${list.length} ${esc(p.name)} games from ${Math.min(...years)} to ${Math.max(...years)}. The average US launch price in the catalogue is <b>${fmt(Math.round(avgNom * 100) / 100, 'USD')}</b>, about <b>${fmt(Math.round(avgAdj), 'USD')}</b> in ${esc(target)} money.</p>
<p class="gf-actions"><a class="share-btn" href="/?tab=byConsole&amp;console=${p.key}">BROWSE WITH FILTERS</a></p>
${gameCards(list)}
<p class="gf-note">Launch prices are the typical price for the platform and year unless a source is shown. <a href="/about/methodology/">How the figures are worked out</a>.</p>`;
  const ld = { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'CollectionPage', name: `${p.fullName} game prices`, url: SITE + url }] };
  return shell({ title: `${p.name} game prices then and now (${list.length} games) | Gameflation`, description: `Launch prices of ${list.length} ${p.fullName} games in dollars, pounds and yen, adjusted for inflation with official price indices.`, canonical: url, body, jsonld: ld });
}
// Franchise hubs
function frArt(f, lazy) {
  const ok = f.art && artOk(f.art);
  return `<span class="fr-art" style="background:${esc(f.color || '#2A1C4A')}22"><span aria-hidden="true">${esc(f.emoji || '🎮')}</span>${ok ? `<img src="${esc(encodeURI(f.art))}" alt="${esc(f.name)} artwork" width="240" height="240" ${lazy ? 'loading="lazy" ' : ''}decoding="async" onerror="this.remove()">` : ''}</span>`;
}
function franchisePage(f) {
  const url = `/franchises/${f.slug}/`;
  const trail = [['Home', '/'], ['Franchises', '/franchises/'], [f.name, url]];
  const frEv = f.games.some((e) => e.usdStatus !== 'estimated');
  // Facts can carry {{adj:CUR:amount:year}} tokens: fill them with the site's own calculation.
  const fillAdj = (t) => t.replace(/\{\{adj:([A-Z]{3}):([0-9.]+):(\d{4})\}\}/g, (m, c, a, y) => { const r = GF.adjust(Number(a), c, Number(y)); return r ? fmt(r.value, c) : 'no figure'; });
  const facts = (f.facts || []).map((x) => `<li>${fillAdj(x.text)}</li>`).join('');
  const pills = [f.genres, f.entries ? f.entries + ' entries' : '', f.totalSales && f.totalSales !== 'null' ? f.totalSales + ' sold (reported)' : ''].filter(Boolean).map(esc).join(' · ');
  const rows = f.games.map((e) => {
    const a = e.usd != null ? GF.adjust(e.usd, 'USD', e.year) : null;
    const name = e.ref ? `<a href="/games/${e.ref}/">${esc(e.title)}</a>` : esc(e.title);
    return `<tr><th scope="row">${name}</th><td>${e.year}</td><td>${e.usd != null ? fmt(e.usd, 'USD') : 'Unknown'}</td><td>${a ? fmt(a.value, 'USD') : '—'}</td>${frEv ? `<td>${chip(e.usdStatus)}</td>` : ''}</tr>`;
  }).join('');
  const body = `${crumbs(trail)}
<div class="fr-hero">${frArt(f, false)}<h1>${esc(f.name)} price history</h1></div>
<p class="gf-sub">${pills}</p>
<p class="gf-answer">${esc(f.maker)} · ${esc(f.years)} · ${f.games.length} entries. US launch prices for each entry, and what they come to in ${esc(target)} money (US CPI-U).</p>
<p class="gf-actions"><a class="share-btn" href="/?tab=franchises&amp;franchise=${encodeURIComponent(f.name)}">OPEN THE CHART</a></p>
${facts ? `<h2>Worth knowing</h2><ul class="gf-list fr-facts">${facts}</ul>` : ''}
<h2>Every entry and its launch price</h2>
<div class="gf-table-wrap"><table class="gf-table"><thead><tr><th scope="col">Entry</th><th scope="col">Year</th><th scope="col">US launch price</th><th scope="col">Today</th>${frEv ? '<th scope="col">Source</th>' : ''}</tr></thead><tbody>${rows}</tbody></table></div>
<p class="gf-note">Entries from ${new Date().getFullYear()} show no adjusted figure until a full year of index data exists. Linked titles have their own page.</p>`;
  return shell({ title: `${f.name} game prices adjusted for inflation | Gameflation`, description: `${f.name} launch prices from ${f.years}, entry by entry, adjusted for inflation with US CPI-U.`, canonical: url, body,
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail)] } });
}
function indexPage(kind) {
  if (kind === 'games') {
    const list = [...GAMES].sort((a, b) => a.title.localeCompare(b.title) || a.year - b.year);
    return shell({ title: `All ${GAMES.length} retro games A–Z | Gameflation`, description: `Every game in the Gameflation catalogue, with launch price and today's value.`, canonical: '/games/',
      body: `${crumbs([['Home', '/'], ['All games', '/games/']])}<h1>All ${GAMES.length} games</h1>${gameTable(list)}` });
  }
  if (kind === 'consoles') {
    return shell({ title: 'Consoles | Gameflation', description: 'Retro game libraries by console, with launch prices adjusted for inflation.', canonical: '/consoles/',
      body: `${crumbs([['Home', '/'], ['Consoles', '/consoles/']])}<h1>Game libraries by console</h1><ul class="gf-links">${data.platforms.map((p) => `<li><a href="/consoles/${p.slug}/">${esc(p.fullName)}</a> (${GAMES.filter((g) => g.platform === p.key).length} games)</li>`).join('')}</ul><p class="gf-note">Console hardware prices are in the <a href="/?tab=consoles">consoles tab</a>.</p>` });
  }
  return shell({ title: 'Game franchises | Gameflation', description: 'Price histories for classic game franchises, adjusted for inflation.', canonical: '/franchises/',
    body: `${crumbs([['Home', '/'], ['Franchises', '/franchises/']])}<h1>Franchise price histories</h1><ul class="fr-grid">${data.franchises.map((f) => `<li><a href="/franchises/${f.slug}/">${frArt(f, true)}<b>${esc(f.name)}</b><small>${esc(f.maker)} · ${f.games.length} entries</small></a></li>`).join('')}</ul>` });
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
<h2>Inflation</h2>
<p><b>Adjusted price = original local price × target index ÷ launch-period index</b>, always within one country's own series. When only the launch year is known, the annual average for that year is used. Results are rounded to the nearest whole unit. If the index for a year is not loaded, no adjusted figure is shown.</p>
<ul class="gf-list">${series}</ul>
<p class="gf-note">Arithmetic check: $49.99 × 333.952 (CPI-U, June 2026) ÷ 160.5 (1997 average) = $104.01. This tests the formula only; it does not verify a launch price.</p>
<h2>Hours of work</h2>
<p>Hours = local launch price ÷ an official hourly wage for the same country and year. Where no wage figure is loaded, the site shows “unavailable” instead of borrowing another year.</p>
<ul class="gf-list">${wages}</ul>
<h2>What changed in December 2026</h2>
<ul class="gf-list"><li>Duplicate homepage records were merged into one catalogue of ${GAMES.length} games (the homepage had counted ${GAMES.length + data.featured.ids.length} records).</li>
<li>Fixed inflation multipliers, a flat 1.01 uplift on console prices and a 2009 wage fallback were replaced by the official series above.</li>
<li>Chrono Trigger: the UK price for the Super Nintendo version was removed — it had no official European release.</li>
<li>The Legend of Zelda: release years are stored per territory (Japan 1986 on the Disk System; North America and UK 1987), and the UK price now cites a contemporary review.</li></ul>
<p class="gf-note">Spotted a price you can prove from an old advert or catalogue? That is exactly the evidence we are looking for.</p>`;
  return shell({ title: 'Methodology and sources | Gameflation', description: 'How Gameflation adjusts retro game prices for inflation and wages, which official series it uses and what the evidence labels mean.', canonical: '/about/methodology/', body });
}
function notFoundPage() {
  return shell({ title: 'Game over — page not found | Gameflation', description: 'This page does not exist.', robots: 'noindex', body: `<div class="gf-404"><h1>GAME OVER</h1><p class="gf-answer">That page isn't in the cartridge. Try a search instead:</p>
<form action="/" method="get" class="gf-search"><label class="sr-only" for="q404">Search games</label><input id="q404" class="pixel-input" type="search" name="q" placeholder="SEARCH ${GAMES.length} GAMES..."><button class="share-btn" type="submit">SEARCH</button></form>
<p><a href="/">Back to the homepage</a> · <a href="/games/">All games</a></p></div>` });
}

// ---------------------------------------------------------------------------
// Year hubs, calculator, compare and childhood-cost pages (Dec 2026)
const slugify = (s) => GF.norm(s).replace(/ /g, '-');
const HW = data.hardware;
const HW_BY = Object.fromEntries(HW.map((h) => [h.id, h]));
const HUB = Object.fromEntries(SC_CONSOLES.map(([id, slug]) => [id, slug]));
const hwName = (h) => (HUB[h.id] ? `<a href="/consoles/${HUB[h.id]}/">${esc(h.name)}</a>` : esc(h.name));
const hwStatus = (h, c) => (h['orig' + c] == null ? 'unknown' : (h.priceStatus || {})[c] || 'estimated');
function hwTable(list) {
  return `<div class="gf-table-wrap"><table class="gf-table"><thead><tr><th scope="col">Console</th><th scope="col">Year</th><th scope="col">US launch price</th><th scope="col">Today</th></tr></thead><tbody>${list.map((h) => {
    const a = h.origUSD != null ? GF.adjust(h.origUSD, 'USD', GF.hwYear(h, 'USD')) : null;
    return `<tr><th scope="row">${hwName(h)}</th><td>${h.year}</td><td>${h.origUSD != null ? fmt(h.origUSD, 'USD') : 'Unknown'}</td><td>${a ? fmt(a.value, 'USD') : '—'}</td></tr>`;
  }).join('')}</tbody></table></div>`;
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
<p class="gf-answer">${list.length} game${list.length === 1 ? '' : 's'} in the catalogue ${list.length === 1 ? 'was' : 'were'} released in ${y}.${usd.length ? ` The average US launch price was <b>${fmt(Math.round(avg(usd.map((f) => f.amount)) * 100) / 100, 'USD')}</b>, about <b>${fmt(Math.round(avg(usd.map((f) => f.adjusted.exact))), 'USD')}</b> in ${esc(target)} money.` : ''}${one ? ` $1 in ${y} buys what $${one.factor.toFixed(2)} does now${oneUk ? `, and £1 what £${oneUk.factor.toFixed(2)} does` : ''}.` : ''}</p>
${hw.length ? `<h2>Consoles launched in ${y}</h2>${hwTable(hw)}` : ''}
<h2>Games released in ${y}</h2>
${gameCards(list)}
<p class="gf-note">The year is the game's first release in the catalogue; other territories can differ and are listed on each game page. Launch prices are the typical price for the platform and year unless a source is shown. <a href="/about/methodology/">How the figures are worked out</a>.</p>
<p class="gf-pager">${prev ? `<a class="share-btn" href="/years/${prev}/">← ${prev}</a>` : '<span></span>'}<a class="share-btn" href="/years/">ALL YEARS</a>${next ? `<a class="share-btn" href="/years/${next}/">${next} →</a>` : '<span></span>'}</p>`;
  return shell({ title: `Video game prices in ${y}: what games cost then and now | Gameflation`, description: `What ${list.length} games released in ${y} cost at launch${usd.length ? `, on average ${fmt(Math.round(avg(usd.map((f) => f.amount)) * 100) / 100, 'USD')} in the US,` : ''} and what that comes to in today's money. NES to PlayStation, adjusted with official price indices.`, canonical: url, body,
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'CollectionPage', name: `Video game prices in ${y}`, url: SITE + url }] } });
}
function yearsIndex() {
  const trail = [['Home', '/'], ['Years', '/years/']];
  return shell({ title: `Video game prices by year, ${YEARS[0]}–${YEARS[YEARS.length - 1]} | Gameflation`, description: `Pick a year from ${YEARS[0]} to ${YEARS[YEARS.length - 1]} and see what that year's games and consoles cost at launch, and in today's money.`, canonical: '/years/',
    body: `${crumbs(trail)}<h1>Game prices by year</h1><p class="gf-answer">Pick the year you remember. Each page lists that year's games and consoles with launch prices and today's money.</p>${yearLinks()}<p class="gf-note">The small number is how many catalogue games came out that year.</p>`,
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail)] } });
}
const TOOL_CARDS = `<ul class="gf-cards"><li><a href="/what-did-your-childhood-cost/"><b>What did your childhood cost?</b><span>Add the consoles and games you had. Get the total in today's money and a receipt to share.</span></a></li><li><a href="/compare/"><b>Compare two</b><span>Any two games or consoles side by side, same country, same target month.</span></a></li><li><a href="/video-game-inflation-calculator/"><b>Inflation calculator</b><span>Type a price and a year. See today's money and hours of work.</span></a></li><li><a href="/years/"><b>Browse by year</b><span>Every game and console in the catalogue, year by year.</span></a></li></ul>`;
const liteData = (() => { const b = browserData(data); return { cpi: b.cpi, wages: b.wages, platforms: [], games: [] }; })();
const dataScript = '<script src="/assets/gf-data.js" defer></script><script src="/assets/gf-tools.js" defer></script>';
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
<h2>What a typical game price comes to today</h2>
<div class="gf-table-wrap"><table class="gf-table"><thead><tr><th scope="col">Year paid</th><th scope="col">$49.99 in the US</th><th scope="col">£39.99 in the UK</th><th scope="col">¥5,800 in Japan</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="gf-note">US and UK figures are in ${esc(target)} money; Japan uses the ${esc(data.cpi.JPY.target.period)}. A dash means no official index is loaded for that year (UK CPI starts in 1988). These are sums on example prices, not launch prices. <a href="/about/methodology/">Methodology and sources</a>.</p>
<h2>More to work out</h2>${TOOL_CARDS}`;
  return shell({ title: 'Video game inflation calculator: old game prices in today\'s money | Gameflation', description: `What would a $49.99 game from 1997 cost today? Enter any price and year from ${ys[0]} on for the US, UK or Japan and get today's money and hours of work.`, canonical: url, body,
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'WebApplication', name: 'Video game inflation calculator', url: SITE + url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] },
    scripts: `<script>const GF_DATA=${JSON.stringify(liteData).replace(/</g, '\\u003c')};</script><script src="/assets/gf-core.js"></script><script src="/assets/gf-tools.js"></script>` });
}
// Console match-ups. Only published when both sides have a US launch price and an index for their year.
const PAIRS = [['c-13', 'c-09', 'snes-vs-mega-drive', 'SNES', 'Mega Drive / Genesis'], ['c-22', 'c-20', 'n64-vs-playstation', 'Nintendo 64', 'PlayStation'], ['c-05', 'c-07', 'nes-vs-master-system', 'NES', 'Master System'],
  ['c-11', 'c-14', 'game-boy-vs-game-gear', 'Game Boy', 'Game Gear'], ['c-18', 'c-20', 'saturn-vs-playstation', 'Saturn', 'PlayStation'], ['c-25', 'c-26', 'dreamcast-vs-ps2', 'Dreamcast', 'PlayStation 2'],
  ['c-26', 'c-29', 'ps2-vs-xbox', 'PlayStation 2', 'Xbox'], ['c-28', 'c-29', 'gamecube-vs-xbox', 'GameCube', 'Xbox'], ['c-33', 'c-35', 'xbox-360-vs-ps3', 'Xbox 360', 'PlayStation 3'],
  ['c-39', 'c-40', 'ps4-vs-xbox-one', 'PlayStation 4', 'Xbox One'], ['c-45', 'c-44', 'ps5-vs-xbox-series-x', 'PlayStation 5', 'Xbox Series X'], ['c-20', 'c-45', 'playstation-vs-ps5', 'PlayStation', 'PlayStation 5'],
  ['c-13', 'c-50', 'snes-vs-switch-2', 'SNES', 'Switch 2'], ['c-22', 'c-41', 'n64-vs-switch', 'Nintendo 64', 'Switch'], ['c-11', 'c-42', 'game-boy-vs-switch-lite', 'Game Boy', 'Switch Lite']]
  .map(([a, b, slug, na, nb]) => ({ a: HW_BY[a], b: HW_BY[b], slug, na, nb }))
  .filter((p) => { if (!p.a || !p.b) throw new Error('compare pair: unknown console in ' + p.slug); return [p.a, p.b].every((h) => h.origUSD != null && GF.adjust(h.origUSD, 'USD', GF.hwYear(h, 'USD'))); });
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
<p class="gf-answer">The ${esc(p.a.name)} launched in the US in ${GF.hwYear(p.a, 'USD')} at <b>${fmt(A.amt, 'USD')}</b>, about <b>${fmt(A.adj.value, 'USD')}</b> today. The ${esc(p.b.name)} launched in ${GF.hwYear(p.b, 'USD')} at <b>${fmt(B.amt, 'USD')}</b>, about <b>${fmt(B.adj.value, 'USD')}</b> today. ${verdict}</p>
<div class="gf-table-wrap"><table class="gf-table tl-cmp tl-fit"><thead><tr><th scope="col">United States</th><th scope="col">${hwName(p.a)}</th><th scope="col">${hwName(p.b)}</th></tr></thead><tbody>
${row('US launch year', (h) => GF.hwYear(h, 'USD'))}
${row('US launch price', (h) => fmt(h.origUSD, 'USD'))}
${row(`In ${esc(target)} money`, (h) => `<b>${fmt(f(h, 'USD').adj.value, 'USD')}</b>`)}
${row('Hours of work at the US wage of the time', (h) => { const x = f(h, 'USD').hrs; return x ? `${x.hours.toFixed(1)}h` : 'unavailable'; })}
${row('UK launch price → today', money('GBP'))}
${row('Japan launch price → today', money('JPY'))}
${[p.a, p.b].every((h) => /\d/.test(String(h.units || ''))) ? row('Reported lifetime sales', (h) => esc(h.units)) : ''}
</tbody></table></div>
<p class="gf-note">Both sides use the same market, the same kind of price (console launch price) and the same target month. Launch bundles differed from console to console and are not adjusted for. Hours of work show “unavailable” where no official wage figure is loaded for that year. Console launch prices are the typical US launch price. <a href="/about/methodology/">Methodology</a>.</p>
<p class="gf-actions"><a class="share-btn" href="/compare/?a=${p.a.id}&amp;b=${p.b.id}&amp;m=USD">COMPARE IN ANOTHER COUNTRY OR AT YOUR OWN PAY</a></p>
<h2>More match-ups</h2><ul class="gf-links">${PAIRS.filter((x) => x !== p).map((x) => `<li><a href="/compare/${x.slug}/">${esc(x.na)} vs ${esc(x.nb)}</a></li>`).join('')}</ul>`;
  return shell({ title: `${p.na} vs ${p.nb} launch price, adjusted for inflation | Gameflation`, description: `${p.a.name} (${p.a.year}, ${fmt(A.amt, 'USD')}) against ${p.b.name} (${p.b.year}, ${fmt(B.amt, 'USD')}): what each console's US launch price comes to in today's money, and the hours of work it took.`, canonical: url, body,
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
<h2>Classic console match-ups</h2>
<ul class="gf-links">${PAIRS.map((p) => `<li><a href="/compare/${p.slug}/">${esc(p.na)} vs ${esc(p.nb)}</a></li>`).join('')}</ul>
<h2>More to work out</h2>${TOOL_CARDS}`;
  return shell({ title: 'Compare game and console launch prices side by side | Gameflation', description: `Compare any two of ${GAMES.length} games and ${HW.length} consoles: launch price, today's money and hours of work, for the US, UK or Japan.`, canonical: url, body,
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail)] }, scripts: dataScript });
}
function childhoodPage() {
  const url = '/what-did-your-childhood-cost/', trail = [['Home', '/'], ['What did your childhood cost?', url]];
  const body = `${crumbs(trail)}
<h1>What did your childhood cost?</h1>
<p class="gf-answer">Add the consoles and games you remember having. Gameflation adds them up at their launch prices, then shows the total in ${esc(target)} money and the hours of work it took.</p>
<form class="tl-form" onsubmit="return false">
  <label>Where you grew up <select id="kidCur"><option value="USD">United States ($)</option><option value="GBP">United Kingdom (£)</option><option value="JPY">Japan (¥)</option></select></label>
</form>
<div class="tl-pick"><label for="kidAdd">Add a console or game</label><input id="kidAdd" type="search" placeholder="e.g. Game Boy, Tetris, Final Fantasy VII" autocomplete="off"><ul class="tl-results" id="kidList" hidden></ul></div>
<ul class="tl-items" id="kidItems"><li class="tl-none">Nothing added yet. Start with the console that was under the telly.</li></ul>
<div id="kidOut" aria-live="polite"><noscript><p class="gf-note">This tool needs JavaScript. You can still look up any game from the <a href="/games/">A–Z list</a>.</p></noscript></div>
<h2>How it works</h2>
<ul class="gf-list"><li>Each item starts at its launch price for your country. If you remember paying something else, type that and the year; it is then labelled as your memory.</li>
<li>Every item is adjusted from its own year before the figures are added up. Currencies are never mixed.</li>
<li>A game that came in the box with a console is counted once, with the console. Gifts are totalled separately from what you bought yourself.</li>
<li>If an item has no price or no official index for its year, the total is labelled partial and the gap is listed.</li>
<li>Your list is kept on this device only. A shared link carries the list of items, never the prices you typed.</li></ul>
<h2>More to work out</h2>${TOOL_CARDS}`;
  return shell({ title: 'What did your childhood cost? Add up your games in today\'s money | Gameflation', description: `Add the consoles and games you grew up with and see the total at launch prices, in today's money and in hours of work. ${GAMES.length} games, ${HW.length} consoles, a receipt to share.`, canonical: url, body,
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'WebApplication', name: 'What did your childhood cost?', url: SITE + url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] }, scripts: dataScript });
}

// ---------------------------------------------------------------------------
const pages = [];
const gameList = only.length ? only.map((id) => { if (!BY_ID[id]) throw new Error('unknown id ' + id); return BY_ID[id]; }) : GAMES;
for (const g of gameList) { write(`games/${g.id}/index.html`, gamePage(g)); pages.push(`/games/${g.id}/`); }
if (!only.length) {
  for (const p of data.platforms) { write(`consoles/${p.slug}/index.html`, consolePage(p)); pages.push(`/consoles/${p.slug}/`); }
  for (const f of data.franchises) { write(`franchises/${f.slug}/index.html`, franchisePage(f)); pages.push(`/franchises/${f.slug}/`); }
  write('games/index.html', indexPage('games')); pages.push('/games/');
  write('consoles/index.html', indexPage('consoles')); pages.push('/consoles/');
  write('franchises/index.html', indexPage('franchises')); pages.push('/franchises/');
  write('about/methodology/index.html', methodologyPage()); pages.push('/about/methodology/');
  for (const y of YEARS) { write(`years/${y}/index.html`, yearPage(y)); pages.push(`/years/${y}/`); }
  write('years/index.html', yearsIndex()); pages.push('/years/');
  write('video-game-inflation-calculator/index.html', calculatorPage()); pages.push('/video-game-inflation-calculator/');
  write('compare/index.html', comparePage()); pages.push('/compare/');
  for (const p of PAIRS) { write(`compare/${p.slug}/index.html`, pairPage(p)); pages.push(`/compare/${p.slug}/`); }
  write('what-did-your-childhood-cost/index.html', childhoodPage()); pages.push('/what-did-your-childhood-cost/');
  write('assets/gf-core.js', coreJs);
  write('assets/gf-data.js', gfDataJs + '\n' + coreJs);
  write('assets/gf-tools.js', fs.readFileSync(path.join(ROOT, 'src/js/gf-tools.js'), 'utf8'));
}
write('404.html', notFoundPage());
write('assets/pages.css', fs.readFileSync(path.join(ROOT, 'src/css/pages.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'src/css/catalogue.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'src/css/tools.css'), 'utf8'));
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  ['/', ...pages].map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') + `\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
for (const f of ['art', 'banner.jpg', 'banner.png', 'favicon.png', 'apple-touch-icon.png']) copy(f);
console.log(`built ${pages.length + 1} pages (${gameList.length} game pages) into dist/ · ${problems.warnings.length} warnings`);
