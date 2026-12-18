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
GF.setData(browserData(data));

const esc = GF.esc;
const PLAT = Object.fromEntries(data.platforms.map((p) => [p.key, p]));
const GAMES = data.catalogue.games;
const BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]));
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
  const adj = h.origUSD ? GF.adjust(h.origUSD, 'USD', h.year) : null;
  const count = GAMES.filter((g) => (data.platforms.find((p) => p.slug === slug) || {}).key === g.platform).length;
  return `<a class="sc-card" href="/consoles/${slug}/"><span class="strip" style="background:${colour}"></span><span class="body">`
    + `<span class="yr">${h.year} • US</span><span class="nm">${esc(name)}</span>`
    + `<span class="pr"><span class="stk">${h.origUSD ? fmt(h.origUSD, 'USD') : 'N/A'}</span>${adj ? `<span class="now">≈ ${fmt(adj.value, 'USD')} today</span>` : ''}</span>`
    + `<span class="go">BROWSE ${count} GAMES →</span></span></a>`;
}).join('');
const scPs = hwById['c-20'];
const scPsAdj = GF.adjust(scPs.origUSD, 'USD', scPs.year);
const scReceipt = `<div class="sc-receipt-wrap"><div class="sc-sticker" aria-hidden="true">WAS IT<br>CHEAPER?</div>`
  + `<a class="sc-receipt" href="/consoles/playstation/"><p class="c b">GAMEFLATION STORES</p><p class="c">receipt • ${scPs.year} • US</p>`
  + `<p class="r"><span>PLAYSTATION</span><span>${fmt(scPs.origUSD, 'USD')}</span></p><hr>`
  + `<p class="r b"><span>TODAY</span><span>≈ ${fmt(scPsAdj.value, 'USD')}</span></p>`
  + `<p class="s">US CPI-U • launch price ${esc(GF.STATUS[(scPs.priceStatus || {}).USD || 'estimated'].label.toLowerCase())}</p></a></div>`;
const fill = (html) => html
  .replace(/\{\{CONSOLE_GRID\}\}/g, scGrid)
  .replace(/\{\{RECEIPT\}\}/g, scReceipt)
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
<h2 class="search-meta">Consoles</h2><ul class="noscript-list">${items}<li><a href="/games/">All games A–Z</a></li><li><a href="/franchises/">Franchises</a></li><li><a href="/about/methodology/">Methodology</a></li></ul>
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
const NAV = `<nav class="gf-nav" aria-label="Main"><a href="/">Home</a><a href="/games/">All games</a><a href="/consoles/">Consoles</a><a href="/franchises/">Franchises</a><a href="/about/methodology/">Methodology</a></nav>`;
function shell({ title, description, canonical, image, imageAlt, body, jsonld, robots }) {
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
<div class="sc-strip">THE REAL COST OF GAMING • NES TO PLAYSTATION • NOW WITH SOURCES</div>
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
</body>
</html>
`;
}
const crumbs = (list) => `<nav class="gf-crumbs" aria-label="Breadcrumb">${list.map(([n, u], i) => (i < list.length - 1 ? `<a href="${u}">${esc(n)}</a> › ` : `<span aria-current="page">${esc(n)}</span>`)).join('')}</nav>`;
const crumbsLd = (list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) });
const chip = (st) => `<span class="ev-chip ev-${st}" title="${esc(GF.STATUS[st].help)}">${GF.STATUS[st].short}</span>`;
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
    ? `<p class="gf-answer"><b>${esc(g.title)}</b> launched ${h.release.regionName === 'North America' ? 'in North America' : 'in ' + esc(h.release.regionName)} in ${h.year} at <b>${fmt(h.amount, h.cur)}</b> (${GF.STATUS[h.status].label.toLowerCase()}).` +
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
    ? `${g.title} (${p.name}, ${h.year}) launched at ${fmt(h.amount, h.cur)}${h.status === 'estimated' ? ' (estimated)' : ''}${h.adjusted ? ` — about ${fmt(h.adjusted.value, h.cur)} in ${h.adjusted.targetPeriod} money` : ''}. Launch prices by region, inflation-adjusted values and hours of work to buy it.`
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
      <p class="gf-actions"><button class="share-btn" type="button" onclick="gfShare(${esc(JSON.stringify(desc.split(' Launch prices')[0]))},'${SITE}${url}')">📤 SHARE</button> <a class="share-btn" href="/?game=${g.id}">OPEN IN THE MUSEUM</a> <span id="gfToast" class="gf-toast" hidden>Link copied</span></p>
    </div>
  </div>
  <h2>Launch prices by territory</h2>
  <div class="gf-table-wrap"><table class="gf-table"><thead><tr><th scope="col">Territory</th><th scope="col">Released</th><th scope="col">Launch price</th><th scope="col">Evidence</th><th scope="col">In ${esc(target)} money*</th><th scope="col">Hours of work</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="gf-note">* Japanese prices are adjusted to the ${esc(data.cpi.JPY.target.period)}. ${GF.STATUS.estimated.label}: ${esc(GF.STATUS.estimated.help)}</p>
  <h2>How it is calculated</h2>
  <ul class="gf-list">${calc || '<li>No adjusted figure: the launch price or the index for that year is missing.</li>'}${hoursNotes}</ul>
  <p class="gf-note">Only the launch year is known, so the annual average index for that year is used and the result is rounded to the nearest whole unit. <a href="/about/methodology/">Full methodology</a>.</p>
  ${evidence ? `<h2>Evidence notes</h2><ul class="gf-list">${evidence}</ul>` : ''}
  ${g.desc ? `<h2>About the game</h2><p>${esc(g.desc)}</p>` : ''}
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
function priceCellsFor(g) {
  const h = headline(g);
  if (!h) return `<td>—</td><td>—</td><td>${chip('unknown')}</td>`;
  return `<td>${fmt(h.amount, h.cur)}</td><td>${h.adjusted ? fmt(h.adjusted.value, h.cur) : '—'}</td><td>${chip(h.status)}</td>`;
}
function gameTable(list) {
  return `<div class="gf-table-wrap"><table class="gf-table"><thead><tr><th scope="col">Game</th><th scope="col">Year</th><th scope="col">Launch price</th><th scope="col">Today</th><th scope="col">Evidence</th></tr></thead><tbody>${list.map((g) =>
    `<tr><th scope="row"><a href="/games/${g.id}/">${esc(g.title)}</a>${g.platform && list.some((x) => x.platform !== g.platform) ? ` <small>(${esc(PLAT[g.platform].name)})</small>` : ''}</th><td>${g.year}</td>${priceCellsFor(g)}</tr>`).join('')}</tbody></table></div>`;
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
${gameTable(list)}
<p class="gf-note">Most launch prices are still labelled estimated. <a href="/about/methodology/">How the figures are worked out</a>.</p>`;
  const ld = { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'CollectionPage', name: `${p.fullName} game prices`, url: SITE + url }] };
  return shell({ title: `${p.name} game prices then and now (${list.length} games) | Gameflation`, description: `Launch prices of ${list.length} ${p.fullName} games in dollars, pounds and yen, adjusted for inflation with official price indices.`, canonical: url, body, jsonld: ld });
}
// Franchise hubs
function franchisePage(f) {
  const url = `/franchises/${f.slug}/`;
  const trail = [['Home', '/'], ['Franchises', '/franchises/'], [f.name, url]];
  const rows = f.games.map((e) => {
    const a = e.usd != null ? GF.adjust(e.usd, 'USD', e.year) : null;
    const name = e.ref ? `<a href="/games/${e.ref}/">${esc(e.title)}</a>` : esc(e.title);
    return `<tr><th scope="row">${name}</th><td>${e.year}</td><td>${e.usd != null ? fmt(e.usd, 'USD') : 'Unknown'}</td><td>${a ? fmt(a.value, 'USD') : '—'}</td><td>${chip(e.usdStatus)}</td></tr>`;
  }).join('');
  const body = `${crumbs(trail)}
<h1>${esc(f.emoji || '')} ${esc(f.name)} price history</h1>
<p class="gf-answer">${esc(f.maker)} · ${esc(f.years)} · ${f.games.length} entries. US launch prices for each entry, and what they come to in ${esc(target)} money (US CPI-U).</p>
<p class="gf-actions"><a class="share-btn" href="/?tab=franchises&amp;franchise=${encodeURIComponent(f.name)}">OPEN THE CHART</a></p>
<div class="gf-table-wrap"><table class="gf-table"><thead><tr><th scope="col">Entry</th><th scope="col">Year</th><th scope="col">US launch price</th><th scope="col">Today</th><th scope="col">Evidence</th></tr></thead><tbody>${rows}</tbody></table></div>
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
    body: `${crumbs([['Home', '/'], ['Franchises', '/franchises/']])}<h1>Franchise price histories</h1><ul class="gf-links">${data.franchises.map((f) => `<li><a href="/franchises/${f.slug}/">${esc(f.name)}</a> (${f.games.length} entries)</li>`).join('')}</ul>` });
}
function methodologyPage() {
  const counts = {};
  GAMES.forEach((g) => g.releases.forEach((r) => { counts[r.status] = (counts[r.status] || 0) + 1; }));
  const series = ['USD', 'GBP', 'JPY'].map((c) => { const s = data.cpi[c]; const ys = Object.keys(s.annual); return `<li><b>${esc(s.country)}</b>: ${esc(s.series)} — ${esc(s.publisher)}. Annual averages ${ys[0]}–${ys[ys.length - 1]}; target ${esc(s.target.period)} = ${s.target.value}. Sources: ${esc(s.annualSource)}; ${esc(s.targetSource)}. Retrieved ${esc(s.retrieved)}.${s.note ? ' ' + esc(s.note) : ''}</li>`; }).join('');
  const wages = ['USD', 'GBP'].map((c) => { const w = data.wages[c]; const ys = Object.keys(w.hourly); return `<li><b>${esc(w.country)}</b>: ${esc(w.measure)} — ${esc(w.publisher)}, ${ys[0]}–${ys[ys.length - 1]}. Source: ${esc(w.source)}. Retrieved ${esc(w.retrieved)}. ${esc(w.note || '')}</li>`; }).join('');
  const body = `${crumbs([['Home', '/'], ['Methodology', '/about/methodology/']])}
<h1>Methodology and sources</h1>
<h2>Evidence labels</h2>
<ul class="gf-list">${Object.entries(GF.STATUS).map(([k, s]) => `<li>${chip(k)} ${esc(s.help)} <small>(${counts[k] || 0} territory prices)</small></li>`).join('')}</ul>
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
}
write('404.html', notFoundPage());
write('assets/pages.css', fs.readFileSync(path.join(ROOT, 'src/css/pages.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'src/css/catalogue.css'), 'utf8'));
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  ['/', ...pages].map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') + `\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
for (const f of ['art', 'banner.jpg', 'banner.png', 'favicon.png', 'apple-touch-icon.png']) copy(f);
console.log(`built ${pages.length + 1} pages (${gameList.length} game pages) into dist/ · ${problems.warnings.length} warnings`);
