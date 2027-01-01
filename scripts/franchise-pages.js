// Franchise pages and franchise preview cards ("the feature" layout).
// Everything shown is drawn from data files: franchises.json, catalogue.json, editorial.json, history.json.
// Nothing is invented here and no placeholder text is ever written: a block with no data is left out.
module.exports = function makeFranchisePages(ctx) {
  const fs = require('fs'), path = require('path');
  const { GF, fmt, esc, data, GAMES, BY_ID, PLAT, EDITORIAL, HISTORY, ABOUT, target, ROOT, recs } = ctx;
  // crumbs, crumbsLd and shell are read from ctx when a page is built (they are defined later in build.js)
  const crumbs = (...a) => ctx.crumbs(...a), crumbsLd = (...a) => ctx.crumbsLd(...a), shell = (...a) => ctx.shell(...a);
  const seenArt = {};
  const artOk = (u) => { if (!(u in seenArt)) seenArt[u] = fs.existsSync(path.join(ROOT, decodeURI(u))); return seenArt[u]; };

  // ---- colour: one layout, re-skinned from the two colours saved against each franchise ----
  const hexRgb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const rgbHsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; };
  const hslHex = (h, s, l) => { const f = (n) => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  const lum = (hex) => { const [r, g, b] = hexRgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  function theme(f) {
    const base = rgbHsl(hexRgb(f.color || '#2A1C4A')), acc = rgbHsl(hexRgb(f.color2 || '#F7C948'));
    const hue = base[1] > 0.15 ? base[0] : acc[0];
    const sat = Math.min(0.6, Math.max(base[1], 0.25) * (base[1] > 0.15 ? 1 : 0.5));
    const ground = hslHex(hue, sat, 0.085), panel = hslHex(hue, sat * 0.9, 0.14), line = hslHex(hue, sat * 0.8, 0.26);
    let l = Math.max(acc[2], 0.5), accent = hslHex(acc[0], acc[1], l);
    while (contrast(accent, ground) < 5 && l < 0.9) { l += 0.03; accent = hslHex(acc[0], acc[1], l); }
    const ink = lum(accent) > 0.18 ? '#14100c' : '#ffffff';
    const text = '#F4EFE6', muted = hslHex(hue, 0.12, 0.74), soft = hslHex(acc[0], Math.min(acc[1], 0.9), Math.max(l, 0.74));
    return { ground, panel, line, accent, ink, text, muted, soft, css: `--fx-ground:${ground};--fx-panel:${panel};--fx-line:${line};--fx-accent:${accent};--fx-ink:${ink};--fx-text:${text};--fx-muted:${muted};--fx-soft:${soft}` };
  }

  // ---- data ----
  const norm = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
  const KEY = { 'super-mario': ['mario'], 'the-legend-of-zelda': ['zelda'], 'sonic-the-hedgehog': ['sonic'], pokemon: ['pokemon'], 'tony-hawks': ['tony hawk'], 'fifa-ea-sports-fc': ['fifa'], 'donkey-kong': ['donkey kong'] };
  const usPrice = (g) => { const r = g && g.releases.find((x) => x.region === 'US'); return r && r.amount != null ? r.amount : null; };
  // Entries are linked to catalogue games only by an explicit ref in data/franchises.json; the build resolves
  // each entry's price once (see resolveFranchisePrices in build.js) so the homepage and these pages always agree.
  function entries(f) {
    return f.games.map((e) => {
      const g = e.ref ? BY_ID[e.ref] : null;
      const usd = e.usd != null ? e.usd : null;
      const adj = usd != null ? GF.adjust(usd, 'USD', e.year) : null;
      return { title: e.title, year: e.year, usd, adj: adj ? adj.value : null, g, art: e.art, artW: e.artW, artH: e.artH, text: e.text, video: e.video, priceLabel: e.priceLabel };
    });
  }
  function alsoInCatalogue(f, list) {
    const keys = KEY[f.slug] || [norm(f.name)];
    const have = new Set(list.filter((e) => e.g).map((e) => e.g.id));
    return GAMES.filter((g) => !have.has(g.id) && keys.some((k) => new RegExp('\\b' + k + '\\b').test(norm(g.title)))).sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
  }
  const cover = (g, cls, lazy) => (g && g.art && artOk(g.art)) ? `<img class="${cls}" src="${esc(encodeURI(g.art))}" alt="${esc(g.title)} box art (${esc(PLAT[g.platform].name)})" width="480" height="480" ${lazy ? 'loading="lazy" ' : ''}decoding="async">` : '';
  const frImg = (f, cls, lazy) => (f.art && artOk(f.art)) ? `<img class="${cls}" src="${esc(encodeURI(f.art))}" alt="${esc(f.name)} artwork" width="480" height="480" ${lazy ? 'loading="lazy" ' : ''}decoding="async">` : '';
  function fanGames(list) {
    const seen = new Set(), picks = [];
    for (const e of list) { if (e.g && e.g.art && artOk(e.g.art) && !seen.has(e.g.art)) { seen.add(e.g.art); picks.push(e.g); } if (picks.length === 3) break; }
    return picks;
  }
  // Cover art for the three-box preview used by the homepage cards: [] when a franchise has fewer than two covers
  const fanPicks = (f) => { const p = fanGames(entries(f)); return p.length >= 2 ? p.map((g) => encodeURI(g.art)) : []; };
  function fan(f, list, lazy) {
    const picks = fanGames(list);
    if (picks.length >= 2) { const order = picks.length === 3 ? [picks[0], picks[2], picks[1]] : picks; return `<div class="fx-fan fx-fan${picks.length}">${order.map((g, i) => cover(g, 'fx-fan-i fx-fan-' + (i + 1), lazy)).join('')}</div>`; }
    const one = frImg(f, 'fx-fan-i fx-fan-solo', lazy) || (picks[0] ? cover(picks[0], 'fx-fan-i fx-fan-solo', lazy) : '');
    return one ? `<div class="fx-fan fx-fan1">${one}</div>` : '';
  }
  const fillAdj = (t) => t.replace(/\{\{adj:([A-Z]{3}):([0-9.]+):(\d{4})\}\}/g, (m, c, a, y) => { const r = GF.adjust(Number(a), c, Number(y)); return r ? fmt(r.value, c) : 'no figure'; });
  const money = (v) => fmt(v, 'USD');
  const round = (v) => fmt(Math.round(v), 'USD');

  function chart(list) {
    const priced = list.filter((e) => e.usd != null);
    if (priced.length < 2) return '';
    // Every game in the series gets a place. One that never had a US price shows the reason where its bar would be, never a made-up figure.
    const rows = list, why = (e) => `<li class="fx-c-none"><span class="fx-c-name">${esc(e.title)} <small>${e.year}</small></span><span class="fx-c-why">${esc(e.priceLabel || 'US price not confirmed yet')}</span></li>`;
    const longest = Math.max(...rows.map((e) => e.title.length)); // upright bars only where the names fit under them
    const top = Math.max(...priced.map((e) => e.adj || e.usd)) * 1.04;
    return `<section class="fx-panel fx-chartbox"><h2>What each one really cost</h2><p class="fx-small">US launch price, and the same money in ${esc(target)} terms.</p>
<ol class="fx-chart${rows.length > 9 || longest > 34 ? ' fx-chart-many' : longest > 16 ? ' fx-chart-tall' : ''}">${rows.map((e) => e.usd == null ? why(e) : `<li style="--now:${((e.adj || e.usd) / top).toFixed(3)};--then:${(e.usd / (e.adj || e.usd)).toFixed(3)}"><span class="fx-c-name">${esc(e.title)} <small>${e.year}</small></span><span class="fx-c-bar"><i></i></span><span class="fx-c-val">${e.adj ? `<b class="fx-c-then">${round(e.usd)}</b><span class="fx-c-now">${round(e.adj)}</span>` : `<b class="fx-c-then">${round(e.usd)}</b>`}</span></li>`).join('')}</ol>
<p class="fx-key"><span><i class="fx-k1"></i>price at launch</span><span><i class="fx-k2"></i>in today's money</span></p></section>`;
  }

  function gameCard(e) {
    const g = e.g;
    const img = cover(g, 'fx-g-art', true) || ((e.art && artOk(e.art)) ? `<img class="fx-g-art" src="${esc(encodeURI(e.art))}" alt="${esc(e.title)} cover art" width="${e.artW || 480}" height="${e.artH || 480}" loading="lazy" decoding="async">` : '');
    const price = e.usd != null ? `<b>${money(e.usd)}</b> <span>then</span>${e.adj ? ` · <b class="fx-now">${round(e.adj)}</b> <span>now</span>` : ''}` : `<span>${e.priceLabel ? esc(e.priceLabel) : 'US price not confirmed yet'}</span>`;
    // One block of text per card, so nothing is said twice: the merged write-up (about.json) when there is one, else the
    // editorial paragraph followed by the video story, else whichever of story or short description exists.
    // Entries without a catalogue page carry their own text in franchises.json; `video` is a key in history.json sources.
    if (e.video && !HISTORY.sources[e.video]) throw new Error(`franchises.json: unknown video ${e.video} on ${e.title}`);
    const hist = g && HISTORY.games[g.id], merged = g && ABOUT[g.id], ed = g && EDITORIAL[g.id];
    let paras = [], more = false;
    if (!g) paras = [e.text];
    else if (merged) { paras = merged.slice(0, 1); more = merged.length > 1; }
    else if (hist) { paras = [ed, hist.text[0]]; more = hist.text.length > 1; }
    else paras = [ed || g.desc || ''];
    paras = paras.filter(Boolean).map(esc);
    if (more) paras[paras.length - 1] += ` <a href="/games/${g.id}/">Read the rest</a>`;
    const vids = hist ? hist.source : (!g && e.video ? [e.video] : []), src = (id) => HISTORY.sources[id];
    const credit = vids.length ? `<span class="fx-credit">Research: ${vids.map((id) => `<a href="https://www.youtube.com/watch?v=${esc(id)}" rel="noopener">“${esc(src(id).title || src(id))}”</a>`).join(' and ')} by ${esc([...new Set(vids.map((id) => src(id).channel || 'Gaming Historian'))].join(' and '))}</span>` : '';
    const name = g ? `<a href="/games/${g.id}/">${esc(e.title)}</a>` : esc(e.title);
    return `<li class="fx-g"><div class="fx-g-top">${img || `<span class="fx-g-year" aria-hidden="true">${e.year}</span>`}<div class="fx-g-head"><span class="fx-chip">${e.year}</span><h3>${name}</h3>${g ? `<span class="fx-g-plat">${esc(PLAT[g.platform].name)}</span>` : ''}<span class="fx-g-price">${price}</span></div></div>
${paras.map((t) => `<p class="fx-g-story">${t}</p>`).join('')}${credit}
${g ? `<a class="fx-g-more" href="/games/${g.id}/">Full price history</a>` : ''}</li>`;
  }

  function page(f) {
    const url = `/franchises/${f.slug}/`;
    const trail = [['Home', '/'], ['Franchises', '/franchises/'], [f.name, url]];
    const t = theme(f), list = entries(f), priced = list.filter((e) => e.usd != null), first = priced[0];
    const dear = priced.filter((e) => e.adj).sort((a, b) => b.adj - a.adj)[0];
    const facts = (f.facts || []).map((x) => fillAdj(x.text));
    const words = f.name.split(' '); const last = words.pop();
    const stats = [
      first ? [money(first.usd), `${first === list[0] ? 'first game' : 'first with a price'}, ${first.year}`, false] : null,
      first && first.adj ? [round(first.adj), "in today's money", true] : null,
      [String(f.games.length), 'games in the series', false],
      f.totalSales && f.totalSales !== 'null' ? [esc(f.totalSales), 'copies sold (reported)', false] : null,
    ].filter(Boolean).map(([v, l, hot]) => `<div class="fx-stat${hot ? ' fx-hot' : ''}"><b>${v}</b><span>${l}</span></div>`).join('');
    const span = `${f.games.length} ${esc(f.name)} games from ${list[0].year} to ${list[list.length - 1].year}`;
    const top = dear && first && dear !== first ? ` ${priced.length === list.length ? 'The' : 'Of the ones we can price, the'} dearest in real terms was ${esc(dear.title)} (${dear.year}) at ${round(dear.adj)}.` : '';
    const lede = priced.length === list.length ? `${span}, each with its US launch price and what that comes to in ${esc(target)} money.${top}`
      : priced.length ? `${span}. We have a source for the US launch price of ${priced.length} of them, shown here with what it comes to in ${esc(target)} money. The rest stay blank until we find one.${top}`
      : `${span}. We haven’t confirmed their US launch prices yet, and we only show a price when we have a source for it.`;
    const decades = [...new Set(list.map((e) => Math.floor(e.year / 10) * 10))];
    const more = alsoInCatalogue(f, list);
    const body = `<div class="fx" style="${t.css}">
<div class="fx-in">${crumbs(trail)}</div>
<header class="fx-in fx-hero"><div class="fx-hero-t"><p class="fx-kicker">${[f.maker, f.genres, f.years].filter(Boolean).map(esc).join(' · ')}</p>
<h1>${words.length ? esc(words.join(' ')) + ' ' : ''}<span>${esc(last)}</span><small> price history</small></h1>
<p class="fx-lede">${lede}</p><div class="fx-stats">${stats}</div></div>${fan(f, list, false)}</header>
<div class="fx-in fx-row">${chart(list)}${facts[0] ? `<aside class="fx-know"><span class="fx-tag">Did you know</span><p>${facts[0]}</p></aside>` : ''}</div>
${facts.length > 1 ? `<div class="fx-in fx-facts">${facts.slice(1).map((x) => `<aside class="fx-panel fx-fact"><span class="fx-tag">Worth knowing</span><p>${x}</p></aside>`).join('')}</div>` : ''}
<section class="fx-in"><h2 class="fx-h">The series, game by game</h2>
${decades.map((d) => `<h3 class="fx-decade"><span>${d}s</span></h3><ul class="fx-games">${list.filter((e) => Math.floor(e.year / 10) * 10 === d).map(gameCard).join('')}</ul>`).join('')}</section>
${more.length ? `<section class="fx-in"><h2 class="fx-h">More ${esc(f.name)} in the catalogue</h2><ul class="fx-shelf">${more.map((g) => { const p = usPrice(g); const a = p != null ? GF.adjust(p, 'USD', g.year) : null; return `<li><a href="/games/${g.id}/">${cover(g, 'fx-shelf-art', true)}<b>${esc(g.title)}</b><small>${g.year} · ${esc(PLAT[g.platform].name)}${p != null ? ` · ${money(p)}${a ? ' → ' + round(a.value) : ''}` : ''}</small></a></li>`; }).join('')}</ul></section>` : ''}
<p class="fx-in fx-note">Prices are US launch prices adjusted with US CPI-U. Games from ${new Date().getFullYear()} show no adjusted figure until a full year of index data exists. <a href="/about/methodology/">How the figures are worked out</a>. <a href="/franchises/">All franchises</a>.</p>
</div>`;
    // Guard: a live page must never carry holder text
    if (/\[[A-Za-z][^\]<>]{6,}\]|goes here|lorem ipsum|TODO|undefined|NaN/.test(body.replace(/<[^>]+>/g, ' '))) throw new Error('franchise page ' + f.slug + ': holder text or a broken value in the page');
    return shell({ title: `${f.name} game prices adjusted for inflation | Gameflation`, description: `${f.name} launch prices from ${f.years}, game by game, adjusted for inflation with US CPI-U.`, canonical: url, body: body.replace(/<\/div>$/, `${recs({ key: f.slug, title: f.name, siteFranchises: [f.name] })}</div>`), mainClass: 'gf-main gf-main-wide',
      jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail)] } });
  }

  function card(f) {
    const t = theme(f), list = entries(f), priced = list.filter((e) => e.usd != null), first = priced[0];
    const top = Math.max(1, ...priced.map((e) => e.adj || e.usd));
    const strip = priced.length > 1 ? `<span class="fx-strip" aria-hidden="true">${priced.map((e) => `<i style="height:${Math.max(12, Math.round((e.adj || e.usd) / top * 100))}%"></i>`).join('')}</span>` : '';
    const y0 = list.length ? list[0].year : 0, y1 = list.length ? list[list.length - 1].year : 0;
    return `<li data-n="${esc(f.name.toLowerCase())}" data-k="${esc(GF.tokens(f.name + ' ' + f.maker + ' ' + f.games.map((e) => e.title).join(' ')).join(' '))}" data-mk="${esc(f.maker)}" data-y="${y0}" data-y1="${y1}" data-g="${f.games.length}" data-a="${first && first.adj ? Math.round(first.adj) : ''}"><a class="fx-card" style="${t.css}" href="/franchises/${f.slug}/"><span class="fx-card-art">${fan(f, list, true)}</span><span class="fx-card-b"><b>${esc(f.name)}</b><small>${esc(f.maker)} · ${esc(f.years)} · ${f.games.length} games</small>${strip}${first ? `<span class="fx-hook"><em>${money(first.usd)}</em> in ${first.year}${first.adj ? ` = <strong>${round(first.adj)}</strong> today` : ''}</span>` : ''}</span></a></li>`;
  }
  function index() {
    const makers = [...new Set(data.franchises.map((f) => f.maker))].sort();
    const bar = `<form class="gl-bar" id="fxBar" role="search" onsubmit="return false" hidden>
<label class="gl-f gl-search"><span>Search</span><input type="search" id="fxQ" placeholder="Series name" autocomplete="off"></label>
<label class="gl-f"><span>Maker</span><select id="fxM"><option value="">All makers</option>${makers.map((m) => `<option value="${esc(m)}">${esc(m)} (${data.franchises.filter((f) => f.maker === m).length})</option>`).join('')}</select></label>
<label class="gl-f"><span>Sort by</span><select id="fxS"><option value="">Featured</option><option value="az">A to Z</option><option value="old">Oldest series first</option><option value="new">Newest series first</option><option value="most">Most games charted</option><option value="dear">Dearest first game today</option></select></label>
<p class="gl-count" id="fxCount" aria-live="polite"></p></form>`;
    const js = `<script>(function(){function gfN(x){return String(x||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}function gfHit(t,q){var w=gfN(q).split(' ');for(var i=0;i<w.length;i++)if(w[i]&&t.indexOf(w[i])<0)return false;return true}var bar=document.getElementById('fxBar');if(!bar)return;bar.hidden=false;var ul=document.querySelector('.fx-cards'),li=[].slice.call(ul.children),q=document.getElementById('fxQ'),m=document.getElementById('fxM'),s=document.getElementById('fxS'),c=document.getElementById('fxCount'),none=document.getElementById('fxNone');
li.forEach(function(e,i){e._i=i;e._n=e.getAttribute('data-n');e._y=+e.getAttribute('data-y');e._g=+e.getAttribute('data-g');e._a=e.getAttribute('data-a')===''?null:+e.getAttribute('data-a')});
function run(){var t=q.value.trim(),mv=m.value,n=0;li.forEach(function(e){var ok=(!t||gfHit(e.getAttribute('data-k'),t))&&(!mv||e.getAttribute('data-mk')===mv);e.hidden=!ok;if(ok)n++});
var k=s.value,l=li.slice();l.sort(function(a,b){if(k==='az')return a._n<b._n?-1:a._n>b._n?1:0;if(k==='old')return a._y-b._y||a._i-b._i;if(k==='new')return b._y-a._y||a._i-b._i;if(k==='most')return b._g-a._g||a._i-b._i;if(k==='dear'){if(a._a==null&&b._a==null)return a._i-b._i;if(a._a==null)return 1;if(b._a==null)return -1;return b._a-a._a}return a._i-b._i});
l.forEach(function(e){ul.appendChild(e)});c.textContent=n===li.length?'All '+n+' series':n+' of '+li.length+' series';none.hidden=n>0}
q.addEventListener('input',run);m.addEventListener('change',run);s.addEventListener('change',run);run()})();</script>`;
    return shell({ title: 'Game franchises | Gameflation', description: 'Price histories for classic game franchises, adjusted for inflation.', canonical: '/franchises/', mainClass: 'gf-main gf-main-wide', scripts: js,
      body: `<div class="fx-index">${crumbs([['Home', '/'], ['Franchises', '/franchises/']])}<h1>Franchise price histories</h1><p class="gf-answer">${data.franchises.length} series, each with every game's launch price and what it comes to today. <a href="/insights/#franchise-prices">See how they compare over time</a>.</p>${bar}<ul class="fx-cards">${data.franchises.map(card).join('')}</ul><p class="gl-none" id="fxNone" hidden>No series match. Clear the search or pick another maker.</p></div>` });
  }
  return { page, index, theme, contrast, fanPicks };
};
