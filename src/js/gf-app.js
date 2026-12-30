// ── Gameflation catalogue layer (generated data + shared core) ──────────────
// Everything below reads the single catalogue in GF_DATA. The per-console arrays
// keep their old names so the existing filters, sort bars and deep links still work,
// but they are views of the catalogue, not copies of the data.
const GF_PLATFORMS = GF_DATA.platforms;
const GF_PLAT = {}; GF_PLATFORMS.forEach(p => { GF_PLAT[p.key] = p; });
const GF_BY_ID = {}; GF_DATA.games.forEach(g => { GF_BY_ID[g.id] = g; });

function gfLegacy(g) {
  const p = GF_PLAT[g.platform];
  const prices = {}, priceStatus = {};
  ['USD', 'GBP', 'JPY'].forEach(c => { const f = GF.priceFacts(g, c); prices[c] = f.amount; priceStatus[c] = f.status; });
  return Object.assign({}, g, { console: p.name, prices, priceStatus, driveFile: g.art && g.art.indexOf(p.artBase) === 0 ? g.art.slice(p.artBase.length) : null });
}
const GF_GAMES = GF_DATA.games.map(gfLegacy);
const GF_LEGACY_BY_ID = {}; GF_GAMES.forEach(g => { GF_LEGACY_BY_ID[g.id] = g; });
const gfList = key => GF_GAMES.filter(g => g.platform === key);
const NES_GAMES = gfList('nes'), SNES_GAMES = gfList('snes'), GENESIS_GAMES = gfList('genesis');
const N64_GAMES = gfList('n64'), GB_GAMES = gfList('gb'), PS1_GAMES = gfList('ps1'), PS2_GAMES = gfList('ps2'), GC_GAMES = gfList('gc');
const GBA_GAMES = gfList('gba'), XBOX_GAMES = gfList('xbox'), DC_GAMES = gfList('dc'), SATURN_GAMES = gfList('saturn'), SMS_GAMES = gfList('sms'), GG_GAMES = gfList('gg');
const GAMES = GF_DATA.featured.map(id => GF_LEGACY_BY_ID[id]).filter(Boolean);
const CONSOLES = GF_DATA.hardware;
const FRANCHISES = GF_DATA.franchises.map(f => Object.assign({}, f, { games: f.games.map(e => ({ t: e.title, y: e.year, usd: e.usd, ref: e.ref })) }));
const GF_TOTAL = GF_GAMES.length;
const GF_TARGET = GF_DATA.cpi.USD.target.period;

// Old helpers, now backed by the official index snapshots (no fixed factors, no fallbacks).
function applyInflation(a, c, y) { const r = GF.adjust(a, c, y); return r ? r.value : null; }
function fmt(a, c) { return GF.fmtMoney(a, c); }
function cpiFactor(c, y) { const r = GF.adjust(1, c, y); return r ? r.factor : null; }
function tooltipHTML(orig, year, cur) {
  cur = cur || 'USD';
  const r = GF.adjust(orig, cur, year);
  const s = GF_DATA.cpi[cur];
  const text = r
    ? `Original: ${fmt(orig, cur)} in ${year}. Multiplied by ${r.factor.toFixed(2)}× (${s.publisher} ${s.series.split(',')[0]}: ${r.targetIndex} in ${r.targetPeriod} ÷ ${r.baseIndex} in ${year}).`
    : `No official ${s.country} index value is loaded for ${year}, so no adjusted figure is shown.`;
  return `<span class="tooltip-wrap"><span class="tooltip-btn" tabindex="0" aria-label="How this is calculated">?</span><span class="tooltip-box"><span class="tooltip-box-text">${GF.esc(text)}</span></span></span>`;
}
function evChip(status) {
  const s = GF.STATUS[status] || GF.STATUS.unknown;
  if (status === 'estimated') return ''; // the default state gets no badge
  return `<span class="ev-chip ev-${status}" title="${GF.esc(s.help)}">${s.short}</span>`;
}
function titleCardHTML(title, platName, year, big) {
  return `<div class="title-card${big ? ' big' : ''}" role="img" aria-label="${GF.esc(title)} — ${GF.esc(platName)} ${year} (no box art yet)"><div class="title-card-sys">${GF.esc(platName)}</div><div class="title-card-name">${GF.esc(title)}</div><div class="title-card-year">${year}</div></div>`;
}
function fallbackHTML(cons, title, year) { return titleCardHTML(title, cons, year || ''); }
function gfArtHTML(game, big) {
  const p = GF_PLAT[game.platform];
  const card = titleCardHTML(game.title, p.name, game.year, big);
  if (!game.art) return card;
  return `${card}<img decoding="async" loading="lazy" width="480" height="480" src="${GF.esc(game.art)}" alt="${GF.esc(game.title)} box art (${GF.esc(p.name)})" class="box-art-img" onload="this.previousElementSibling&&this.previousElementSibling.remove()" onerror="this.remove()">`;
}
function gfHeadline(game) {
  // The figure used on cards and in share text: US first, then UK. Never yen by default (the yen price stays in the game's own table).
  for (const c of ['USD', 'GBP']) { const f = GF.priceFacts(game, c); if (f.amount != null && f.adjusted) return Object.assign({ cur: c }, f); }
  for (const c of ['USD', 'GBP']) { const f = GF.priceFacts(game, c); if (f.amount != null) return Object.assign({ cur: c }, f); }
  // Japan-only games (never released in the US or UK) still lead with their yen price
  if (!game.releases.some((r) => ['USD', 'GBP'].includes(r.currency) && r.status !== 'not-released')) { const f = GF.priceFacts(game, 'JPY'); if (f.amount != null) return Object.assign({ cur: 'JPY' }, f); }
  return null;
}
function gfPriceCell(game, cur) {
  const f = GF.priceFacts(game, cur);
  const label = `${cur} ${f.year || ''}`.trim();
  const val = f.status === 'not-released' ? 'NOT RELEASED' : (f.amount == null ? 'N/A' : fmt(f.amount, cur));
  return `<div class="price-cell"><span class="price-cell-label">${label}</span><span class="price-cell-val">${val}</span></div>`;
}
function gfCardHTML(game) {
  const p = GF_PLAT[game.platform];
  const stars = game.rating ? '★'.repeat(game.rating) + '☆'.repeat(5 - game.rating) : '';
  const head = gfHeadline(game);
  const us = GF.priceFacts(game, 'USD').hours, uk = GF.priceFacts(game, 'GBP').hours;
  const hw = [us ? `🇺🇸${us.hours.toFixed(1)}h` : '', uk ? `🇬🇧${uk.hours.toFixed(1)}h` : ''].filter(Boolean).join(' ');
  return `<div class="card-overlay">VIEW ▶</div>
    <div class="box-art-wrap">${gfArtHTML(game)}<div class="console-badge">${GF.esc(p.name)} · ${game.year}</div></div>
    <div class="card-info">
      <div class="card-title"><a class="card-link" href="/games/${game.id}/" onclick="event.preventDefault()">${GF.esc(game.title)}</a></div>
      <div class="card-year"><span style="color:var(--text3)">${stars}</span></div>
      <div class="price-table-mini">
        ${gfPriceCell(game, 'USD')}${gfPriceCell(game, 'GBP')}
        ${head && head.adjusted ? `<div class="price-cell adjusted"><span class="price-cell-label">🪙 TODAY ${tooltipHTML(head.amount, head.year, head.cur)}</span><span class="price-cell-val">${fmt(head.adjusted.value, head.cur)}</span></div>` : ''}
        ${hw ? `<div class="hours-cell"><span class="hours-cell-label">⏱ HRS TO BUY</span><span class="hours-cell-vals">${hw}</span></div>` : ''}
        <div class="ev-row">${head ? evChip(head.status) : evChip('unknown')}</div>
      </div>
    </div>`;
}
function gfRenderGrid(gridId, games, emptyHTML) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  grid.innerHTML = '';
  if (!games.length) { grid.innerHTML = emptyHTML || '<div class="no-results">NO GAMES FOUND — GAME OVER</div>'; return; }
  const frag = document.createDocumentFragment();
  games.forEach(game => {
    const card = document.createElement('div');
    card.className = 'game-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${game.title}, ${GF_PLAT[game.platform].name}, ${game.year}`);
    card.onclick = () => openCatalogueModal(game);
    card.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCatalogueModal(game); } };
    card.innerHTML = gfCardHTML(game);
    frag.appendChild(card);
  });
  grid.appendChild(frag);
}
function gfRenderLibrary(key, list) {
  const countEl = document.getElementById(key + 'Count');
  const all = gfList(key);
  if (countEl) countEl.textContent = list.length + ' of ' + all.length + ' games';
  gfRenderGrid(key + 'Grid', list);
}
function renderNES() { gfRenderLibrary('nes', nesFiltered); }
function renderSNES() { gfRenderLibrary('snes', snesFiltered); }
function renderGenesis() { gfRenderLibrary('genesis', genesisFiltered); }
function renderN64() { gfRenderLibrary('n64', n64Filtered); }
function renderGB() { gfRenderLibrary('gb', gbFiltered); }
function renderPS1() { gfRenderLibrary('ps1', ps1Filtered); }
function renderPS2() { gfRenderLibrary('ps2', ps2Filtered); }
function renderGC() { gfRenderLibrary('gc', gcFiltered); }
function renderGBA() { gfRenderLibrary('gba', gbaFiltered); }
function renderXBOX() { gfRenderLibrary('xbox', xboxFiltered); }
function renderDC() { gfRenderLibrary('dc', dcFiltered); }
function renderSATURN() { gfRenderLibrary('saturn', saturnFiltered); }
function renderSMS() { gfRenderLibrary('sms', smsFiltered); }
function renderGG() { gfRenderLibrary('gg', ggFiltered); }
function openNESModal(g) { openCatalogueModal(g); }
function openSNESModal(g) { openCatalogueModal(g); }
function openGenesisModal(g) { openCatalogueModal(g); }
function openN64Modal(g) { openCatalogueModal(g); }
function openGBModal(g) { openCatalogueModal(g); }
function openPS1Modal(g) { openCatalogueModal(g); }
function openPS2Modal(g) { openCatalogueModal(g); }
function openGCModal(g) { openCatalogueModal(g); }
function openGameModal(g) { openCatalogueModal(g); }

// ── One modal for every game ─────────────────────────────────────────────
function gfPriceCol(game, cur) {
  const f = GF.priceFacts(game, cur);
  const flag = `${GF.FLAG[cur]} ${cur}`;
  let body;
  if (f.status === 'not-released') body = `<span class="price-missing">Not released in ${GF.esc(f.release.regionName)}</span>`;
  else if (f.amount == null) body = `<span class="price-missing">No price evidence yet</span>`;
  else body = `<span class="price-original">${fmt(f.amount, cur)} in ${f.year}</span><span class="price-arrow">↓</span>` +
    (f.adjusted ? `<span class="price-2026">${fmt(f.adjusted.value, cur)} <small>${GF.esc(f.adjusted.targetPeriod)}</small></span>` : `<span class="price-missing">No official index for ${f.year}</span>`);
  return `<div class="price-col"><div class="price-currency">${flag}</div>${evChip(f.status)}${body}</div>`;
}
function gfHoursCol(game, cur) {
  const f = GF.priceFacts(game, cur);
  const lbl = cur === 'USD' ? '🇺🇸 USA' : '🇬🇧 UK';
  if (!f.hours) {
    const why = f.amount == null ? 'no launch price' : `no official wage figure for ${f.year} loaded`;
    return `<div class="hours-col"><div class="hours-col-lbl">${lbl}</div><div class="hours-col-val">—</div><div class="hours-col-sub">Unavailable: ${why}</div></div>`;
  }
  return `<div class="hours-col"><div class="hours-col-lbl">${lbl}</div><div class="hours-col-val">${f.hours.hours.toFixed(1)}h</div><div class="hours-col-sub">${GF.SYMBOL[cur]}${f.hours.wage.toFixed(2)}/hr in ${f.year}</div></div>`;
}
function gfCalcDetails(game) {
  const rows = ['USD', 'GBP', 'JPY'].map(c => {
    const f = GF.priceFacts(game, c);
    if (f.amount == null || !f.adjusted) return '';
    const a = f.adjusted;
    return `<li>${fmt(f.amount, c)} × ${a.targetIndex} (${GF.esc(a.targetPeriod)}) ÷ ${a.baseIndex} (${f.year} annual average) = ${GF.SYMBOL[c]}${a.exact.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})}, rounded to ${fmt(a.value, c)}. <span class="calc-src">${GF.esc(a.publisher)}: ${GF.esc(a.series)}.</span></li>`;
  }).filter(Boolean).join('');
  const notes = (game.releases || []).filter(r => r.status !== 'estimated' || r.evidence).map(r =>
    `<li><b>${r.currency}:</b> ${GF.esc(r.note || '')}${r.evidence ? ` <a href="${GF.esc(r.evidence)}" target="_blank" rel="noopener">Source</a>` : ''}</li>`).join('');
  return `<details class="calc-details"><summary>HOW THIS IS CALCULATED</summary><ul>${rows || '<li>No adjusted figure: the launch price or the index for that year is missing.</li>'}</ul>
    <p>Only the year is known for most launches, so the launch year's annual average index is used. Launch prices are the typical price for the platform and year unless a source is shown.</p>${notes ? `<ul>${notes}</ul>` : ''}
    <p><a href="/about/methodology/">Methodology and sources</a></p></details>`;
}
function openCatalogueModal(game) {
  if (typeof game === 'string') game = GF_LEGACY_BY_ID[game];
  if (!game) return;
  const p = GF_PLAT[game.platform];
  pushGameUrl(game.id);
  currentModalGame = game;
  document.getElementById('modalTitle').textContent = game.title;
  document.getElementById('modalBg').classList.add('open');
  lockScroll();
  const stars = game.rating ? '★'.repeat(game.rating) + '☆'.repeat(5 - game.rating) : '—';
  const rel = (game.releases || []).filter(r => r.status !== 'not-released' && r.date).map(r => `${r.region} ${GF.yearOf(r.date)}`).join(' · ');
  document.getElementById('modalBody').innerHTML = `
    <div class="modal-layout">
      <div class="modal-box-art">${gfArtHTML(game, true)}</div>
      <div class="modal-info">
        <h2>${GF.esc(game.title)}</h2>
        <div class="info-row"><span class="info-label">CONSOLE</span><span class="info-val">${GF.esc(p.name)}</span></div>
        <div class="info-row"><span class="info-label">RELEASED</span><span class="info-val">${GF.esc(rel || game.year)}</span></div>
        ${game.genre ? `<div class="info-row"><span class="info-label">GENRE</span><span class="info-val">${GF.esc(game.genre)}</span></div>` : ''}
        ${game.publisher ? `<div class="info-row"><span class="info-label">PUBLISHER</span><span class="info-val">${GF.esc(game.publisher)}</span></div>` : ''}
        ${game.sales ? `<div class="info-row"><span class="info-label">SALES</span><span class="info-val">${GF.esc(game.sales)}</span></div>` : ''}
        <div class="info-row"><span class="info-label">RATING</span><span class="info-val" style="color:var(--accent)">${stars}</span></div>
        <div class="info-row modal-actions"><button class="share-btn" onclick="shareGameById('${game.id}')">📤 SHARE THIS GAME</button><a class="share-btn" href="/games/${game.id}/">OPEN FULL PAGE</a></div>
        <div class="hours-block">
          <div class="hours-block-title">⏱ HOURS WORKED TO BUY AT LAUNCH</div>
          <div class="hours-cols">${gfHoursCol(game, 'USD')}${gfHoursCol(game, 'GBP')}</div>
        </div>
      </div>
    </div>
    ${game.desc ? `<p class="modal-desc">${GF.esc(game.desc)}</p>` : ''}
    ${game.story ? `<p class="modal-story">${GF.esc(game.story)}</p>` : ''}
    <div class="price-breakdown">
      <div class="price-breakdown-header">💰 LAUNCH PRICE vs TODAY'S MONEY</div>
      <div class="price-grid">${gfPriceCol(game, 'USD')}${gfPriceCol(game, 'GBP')}${gfPriceCol(game, 'JPY')}</div>
    </div>
    ${gfCalcDetails(game)}`;
}

// ── Sharing ──────────────────────────────────────────────────────────────
function gfShareText(game) {
  const p = GF_PLAT[game.platform];
  const h = gfHeadline(game);
  if (!h) return `${game.title} (${p.name}, ${game.year}) on Gameflation 🎮`;
  const adj = h.adjusted ? ` — about ${fmt(h.adjusted.value, h.cur)} in ${h.adjusted.targetPeriod} money` : '';
  const label = '';
  return `${game.title} (${p.name}, ${h.year}) launched at ${fmt(h.amount, h.cur)}${label}${adj}! 🎮`;
}
function gfShare(title, text, url) {
  const shareData = { title, text, url };
  const fallback = () => {
    const done = () => { const el = document.getElementById('shareToast'); if (el) { el.style.opacity = '1'; setTimeout(() => el.style.opacity = '0', 2000); } };
    if (navigator.clipboard) navigator.clipboard.writeText(`${text}\n${url}`).then(done).catch(() => prompt('Copy this link:', url));
    else prompt('Copy this link:', url);
  };
  if (navigator.share) navigator.share(shareData).catch(fallback); else fallback();
}
function shareGameById(id) {
  const game = GF_LEGACY_BY_ID[id];
  if (!game) return;
  gfShare(`${game.title} — Gameflation`, gfShareText(game), `${window.location.origin}/games/${game.id}/`);
}
// Old signature kept for any cached markup: shareGame(title, console, year, usd, id)
function shareGame(title, consoleName, year, usd, id) {
  const g = (id && gameIndex[String(id)]) || null;
  if (g) return shareGameById(g.id);
  gfShare(`${title} — Gameflation`, `${title} (${consoleName}, ${year}) on Gameflation 🎮`, window.location.href);
}

// ── Deep links: canonical ids, old library ids (nes-001), old homepage ids (12) ──
function buildGameIndex() {
  const idx = {};
  GF_GAMES.forEach(g => {
    idx[g.id] = g;
    (g.legacyIds || []).forEach(l => { idx[String(l)] = g; });
    idx['title:' + GF.norm(g.title) + '|' + GF.norm(g.console)] = g;
  });
  return idx;
}
function openGameById(id) {
  let game = gameIndex[String(id)];
  if (!game) {
    const c = new URLSearchParams(window.location.search).get('console');
    if (c) game = gameIndex['title:' + GF.norm(id) + '|' + GF.norm(c)];
  }
  if (!game) return false;
  openCatalogueModal(game);
  return true;
}
function pushGameUrl(id) {
  if (!id || _restoringUrl) return;
  const params = new URLSearchParams(window.location.search);
  params.set('game', id);
  try { history.pushState({ gameId: id }, '', `?${params}`); } catch (e) {}
}
function clearGameUrl() {
  const params = new URLSearchParams(window.location.search);
  params.delete('game');
  const qs = params.toString();
  try { history.pushState({}, '', qs ? `?${qs}` : window.location.pathname); } catch (e) {}
}

// ── Main search (whole catalogue) ────────────────────────────────────────
function populateFilters() {
  const sel = document.getElementById('consoleFilter');
  GF_PLATFORMS.forEach(p => {
    const o = document.createElement('option');
    o.value = p.key;
    o.textContent = `${p.key === 'genesis' ? 'Mega Drive / Genesis' : p.name} (${gfList(p.key).length})`;
    sel.appendChild(o);
  });
}
function gfSetMeta(html) { const el = document.getElementById('searchMeta'); if (el) el.innerHTML = html; }
function resetSearch() {
  document.getElementById('searchInput').value = '';
  document.getElementById('consoleFilter').value = '';
  document.getElementById('eraFilter').value = '';
  filterGames();
  document.getElementById('searchInput').focus();
}
function filterGames() {
  const q = document.getElementById('searchInput').value;
  const platform = document.getElementById('consoleFilter').value;
  const era = document.getElementById('eraFilter').value;
  const active = q.trim() || platform || era;
  if (!active) {
    filteredGames = GAMES;
    gfSetMeta(`Showing <b>${GAMES.length}</b> favourites · <b>${GF_TOTAL}</b> games in the catalogue — search or pick a console to see them all`);
    gfRenderGrid('gamesGrid', GAMES);
  } else {
    filteredGames = GF.search(q, { platform, era }).map(g => GF_LEGACY_BY_ID[g.id]);
    gfSetMeta(`<b>${filteredGames.length}</b> result${filteredGames.length === 1 ? '' : 's'} · <b>${GF_TOTAL}</b> games in the catalogue <button class="reset-btn" onclick="resetSearch()">RESET</button>`);
    let empty = '';
    if (!filteredGames.length) {
      const sug = GF.suggest(q, 3);
      empty = `<div class="no-results">NO GAMES FOUND${q ? ` FOR “${GF.esc(q)}”` : ''}<br><br>${sug.length ? 'Did you mean ' + sug.map(g => `<button class="suggest-btn" onclick="document.getElementById('searchInput').value=this.textContent;filterGames()">${GF.esc(g.title)}</button>`).join(' ') + '?<br><br>' : ''}<button class="reset-btn" onclick="resetSearch()">RESET SEARCH AND FILTERS</button></div>`;
    }
    gfRenderGrid('gamesGrid', filteredGames, empty);
  }
  if (!_restoringUrl) {
    const params = new URLSearchParams(window.location.search);
    q.trim() ? params.set('q', q) : params.delete('q');
    platform ? params.set('platform', platform) : params.delete('platform');
    era ? params.set('era', era) : params.delete('era');
    const qs = params.toString();
    try { history.replaceState(history.state, '', qs ? `?${qs}` : window.location.pathname); } catch (e) {}
  }
}
function renderGames(list) { gfRenderGrid('gamesGrid', list); }

// ── Sort and calculator ──────────────────────────────────────────────────
function getSortFn(method) {
  if (method === 'year') return (a, b) => a.year - b.year;
  if (method === 'price') return (a, b) => (b.prices.USD || 0) - (a.prices.USD || 0);
  if (method === 'rating') return (a, b) => (b.rating || 0) - (a.rating || 0);
  if (method === 'title') return (a, b) => a.title.localeCompare(b.title);
  if (method === 'inflation') return (a, b) => {
    const ma = a.prices.USD ? (cpiFactor('USD', GF.priceFacts(a, 'USD').year) || 0) : 0;
    const mb = b.prices.USD ? (cpiFactor('USD', GF.priceFacts(b, 'USD').year) || 0) : 0;
    return mb - ma;
  };
  return () => 0;
}
function doCalc() {
  const year = parseInt(document.getElementById('calcYear').value, 10);
  const cur = document.getElementById('calcCur').value;
  const sym = GF.SYMBOL[cur];
  const lbl = document.getElementById('calcResLbl');
  if (lbl) lbl.textContent = (GF_DATA.cpi[cur].target.period + ' EQUIVALENT').toUpperCase();
  const inp = document.getElementById('calcAmt'), parsed = GF.parseMoney(inp.value, cur);
  const bad = parsed.blank ? 'Type a price to see what it comes to today.' : parsed.ok === false ? parsed.error : !(parsed.value > 0) ? 'Type a price above zero.' : '';
  inp.setAttribute('aria-invalid', bad && !parsed.blank ? 'true' : 'false');
  if (bad) {
    document.getElementById('calcRes').textContent = '—';
    document.getElementById('calcMul').textContent = '—';
    document.getElementById('calcCtx').textContent = bad;
    return;
  }
  const amt = parsed.value;
  const r = GF.adjust(amt, cur, year);
  if (!r) {
    document.getElementById('calcRes').textContent = '—';
    document.getElementById('calcMul').textContent = '—';
    document.getElementById('calcCtx').textContent = `No official ${GF_DATA.cpi[cur].country} index value is loaded for ${year}.`;
    return;
  }
  document.getElementById('calcRes').textContent = sym + r.value.toLocaleString('en-GB');
  document.getElementById('calcMul').textContent = r.factor.toFixed(2) + '×';
  document.getElementById('calcCtx').textContent = `That ${sym}${amt} in ${year} had the same buying power as ${sym}${r.value.toLocaleString('en-GB')} in ${r.targetPeriod} (${r.publisher}).`;
}

// ── Hardware ─────────────────────────────────────────────────────────────
function openConsoleModal(c) {
  document.getElementById('modalTitle').textContent = c.name;
  document.getElementById('modalBg').classList.add('open');
  lockScroll();
  const discStr = c.disc ? c.disc : 'present';
  const col = (cur, amount) => {
    const r = amount != null ? GF.adjust(amount, cur, GF.hwYear(c, cur)) : null;
    const st = (c.priceStatus || {})[cur] || (amount == null ? 'unknown' : 'estimated');
    return `<div class="price-col"><div class="price-currency">${GF.FLAG[cur]} ${cur}</div>${st === 'not-released' ? '' : evChip(st)}` + (amount == null ? `<span class="price-missing">${st === 'not-released' ? 'Not released here' : 'No price evidence yet'}</span>` :
      `<span class="price-original">${fmt(amount, cur)} in ${GF.hwYear(c, cur)}</span><span class="price-arrow">↓</span>` + (r ? `<span class="price-2026">${fmt(r.value, cur)} <small>${GF.esc(r.targetPeriod)}</small></span>` : `<span class="price-missing">No official index for ${c.year}</span>`)) + `</div>`;
  };
  document.getElementById('modalBody').innerHTML = `
    <div class="console-modal-art">
      <img decoding="async" loading="lazy" src="${GF.esc(c.img)}" alt="${GF.esc(c.name)}" width="330" height="330" onerror="this.onerror=null;this.src='/art/consoles/fallback/${c.id}.svg'">
    </div>
    ${c.imgCredit ? `<p class="img-credit">Photo: <a href="${GF.esc(c.imgCredit.source)}" target="_blank" rel="noopener">${GF.esc(c.imgCredit.author)}</a>, ${GF.esc(c.imgCredit.licence)}, via Wikimedia Commons</p>` : ''}
    <div class="modal-info" style="margin-bottom:14px">
      <h2>${GF.esc(c.name)}</h2>
      <div class="info-row"><span class="info-label">MAKER</span><span class="info-val">${GF.esc(c.maker)}</span></div>
      <div class="info-row"><span class="info-label">TYPE</span><span class="info-val">${c.type === 'handheld' ? '🎯 Handheld' : '🏠 Home console'}</span></div>
      <div class="info-row"><span class="info-label">LAUNCHED</span><span class="info-val">${c.year}</span></div>
      <div class="info-row"><span class="info-label">DISCONTINUED</span><span class="info-val">${discStr}</span></div>
      ${c.units && c.units !== 'null' ? `<div class="info-row"><span class="info-label">UNITS SOLD</span><span class="info-val">${GF.esc(c.units)}</span></div>` : ''}
    </div>
    <p class="modal-desc">${GF.esc(c.desc)}</p>
    <div class="price-breakdown">
      <div class="price-breakdown-header">💰 LAUNCH PRICE vs TODAY'S MONEY</div>
      <div class="price-grid">${col('USD', c.origUSD)}${col('GBP', c.origGBP)}${col('JPY', c.origJPY)}</div>
    </div>
    <p class="gf-actions" style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><a class="share-btn" href="${GF.hwUrl(c)}">OPEN FULL PAGE</a> <a class="share-btn" href="/what-did-your-childhood-cost/?add=${c.id}">＋ ADD TO MY CHILDHOOD LIST</a></p>
    <div class="inflation-note">📊 Adjusted with official consumer price indices (BLS, ONS, Statistics Bureau of Japan) from the launch year's annual average. ${c.priceNote ? GF.esc(c.priceNote) + ' ' : ''}${c.priceSource ? `Launch prices checked against <a href="${GF.esc(c.priceSource)}" target="_blank" rel="noopener">Wikipedia</a>${c.priceChecked ? ' on ' + GF.esc(c.priceChecked) : ''}; any figure it does not give is our best typical price. ` : 'Launch prices are typical prices for the platform and year. '}<a href="/about/methodology/">Methodology</a></div>`;
}

// ── Charts: every figure computed from the catalogue and the index snapshots ──
function gfAvg(a) { const v = a.filter(x => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; }
function gfUsdRows() {
  return GF_GAMES.map(g => { const f = GF.priceFacts(g, 'USD'); return f.amount != null ? { g, usd: f.amount, year: f.year, adj: f.adjusted ? f.adjusted.exact : null, hrs: f.hours ? f.hours.hours : null } : null; }).filter(Boolean);
}
function initFunCharts() {
  if (typeof Chart === 'undefined') return; // chart library not loaded (offline or blocked): the tab shows its fallback note
  const gridColor = 'rgba(136,135,128,0.15)';
  const textColor = '#888780';
  const rows = gfUsdRows();
  const r0 = v => v == null ? null : Math.round(v);
  const r1 = v => v == null ? null : Math.round(v * 10) / 10;

  // Chart 1: average by decade (catalogue only)
  const decades = [...new Set(rows.map(r => Math.floor(r.year / 10) * 10))].sort();
  new Chart(document.getElementById('chart-decade'), {
    type: 'bar',
    data: { labels: decades.map(d => d + 's'), datasets: [
      { label: 'Nominal', data: decades.map(d => r0(gfAvg(rows.filter(r => Math.floor(r.year / 10) * 10 === d).map(r => r.usd)))), backgroundColor: '#7F77DD', borderRadius: 4, order: 2 },
      { label: GF_TARGET + ' value', data: decades.map(d => r0(gfAvg(rows.filter(r => Math.floor(r.year / 10) * 10 === d).map(r => r.adj)))), type: 'line', borderColor: '#1D9E75', borderWidth: 2.5, borderDash: [6, 3], pointRadius: 5, pointBackgroundColor: '#1D9E75', fill: false, tension: 0.3, order: 1 }
    ] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => c.dataset.label + ': $' + c.parsed.y } } }, scales: { x: { ticks: { color: textColor }, grid: { display: false } }, y: { beginAtZero: true, ticks: { color: textColor, callback: v => '$' + v }, grid: { color: gridColor } } } }
  });

  // Chart 2: hours worked (US: BLS; UK: ONS ASHE from 1997)
  const years = [...new Set(rows.map(r => r.year))].sort();
  const ukRows = GF_GAMES.map(g => GF.priceFacts(g, 'GBP')).filter(f => f.hours);
  new Chart(document.getElementById('chart-hours'), {
    type: 'line',
    data: { labels: years.map(String), datasets: [
      { label: 'USA', data: years.map(y => r1(gfAvg(rows.filter(r => r.year === y).map(r => r.hrs)))), borderColor: '#E24B4A', backgroundColor: 'rgba(226,75,74,0.08)', borderWidth: 2.5, pointRadius: 3, pointBackgroundColor: '#E24B4A', fill: true, tension: 0.3, spanGaps: true },
      { label: 'UK', data: years.map(y => r1(gfAvg(ukRows.filter(f => f.year === y).map(f => f.hours.hours)))), borderColor: '#378ADD', backgroundColor: 'rgba(55,138,221,0.06)', borderWidth: 2.5, pointRadius: 3, pointBackgroundColor: '#378ADD', fill: true, tension: 0.3, spanGaps: true }
    ] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => c.dataset.label + ': ' + c.parsed.y.toFixed(1) + 'h' } } }, scales: { x: { ticks: { color: textColor }, grid: { display: false } }, y: { beginAtZero: true, ticks: { color: textColor }, grid: { color: gridColor } } } }
  });

  // Chart 3: by genre (genres with 5+ priced games)
  const byKey = (fn, min) => { const m = {}; rows.forEach(r => { const k = fn(r.g); if (k) (m[k] = m[k] || []).push(r.usd); }); return Object.entries(m).filter(([, v]) => v.length >= min).map(([k, v]) => ({ k, v: r0(gfAvg(v)), n: v.length })).sort((a, b) => b.v - a.v); };
  const genreData = byKey(g => g.genre, 5).slice(0, 15);
  new Chart(document.getElementById('chart-genre'), {
    type: 'bar', data: { labels: genreData.map(d => d.k), datasets: [{ data: genreData.map(d => d.v), backgroundColor: '#5DCAA5', borderRadius: 3 }] },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => 'avg $' + c.parsed.x + ' (' + genreData[c.dataIndex].n + ' games)' } } }, scales: { x: { beginAtZero: true, ticks: { color: textColor, callback: v => '$' + v }, grid: { color: gridColor } }, y: { ticks: { color: textColor, font: { size: 11 } }, grid: { display: false } } } }
  });

  // Chart 4: by publisher (publishers with 6+ priced games)
  const pubData = byKey(g => g.publisher, 6).slice(0, 10);
  new Chart(document.getElementById('chart-publisher'), {
    type: 'bar', data: { labels: pubData.map(d => d.k), datasets: [{ data: pubData.map(d => d.v), backgroundColor: pubData.map((_, i) => `hsl(${200 + i * 15},60%,55%)`), borderRadius: 4 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => 'avg $' + c.parsed.y + ' (' + pubData[c.dataIndex].n + ' games)' } } }, scales: { x: { ticks: { color: textColor, maxRotation: 35 }, grid: { display: false } }, y: { beginAtZero: true, ticks: { color: textColor, callback: v => '$' + v }, grid: { color: gridColor } } } }
  });

  // Chart 5: most expensive in today's money
  const expensive = rows.filter(r => r.adj != null).sort((a, b) => b.adj - a.adj).slice(0, 12);
  new Chart(document.getElementById('chart-expensive'), {
    type: 'bar', data: { labels: expensive.map(r => `${r.g.title} (${GF_PLAT[r.g.platform].name})`), datasets: [{ data: expensive.map(r => r0(r.adj)), backgroundColor: '#D85A30', borderRadius: 3 }] },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => '$' + c.parsed.x + ' in ' + GF_TARGET + ' money (launch $' + expensive[c.dataIndex].usd + ', ' + expensive[c.dataIndex].year + ')' } } }, scales: { x: { beginAtZero: true, ticks: { color: textColor, callback: v => '$' + v }, grid: { color: gridColor } }, y: { ticks: { color: textColor, font: { size: 11 } }, grid: { display: false } } } }
  });

  // Chart 6: average game price per console
  const perPlat = GF_PLATFORMS.map(p => { const rr = rows.filter(r => r.g.platform === p.key); return { name: p.name, nom: r0(gfAvg(rr.map(r => r.usd))), adj: r0(gfAvg(rr.map(r => r.adj))) }; });
  new Chart(document.getElementById('chart-console'), {
    type: 'bar', data: { labels: perPlat.map(d => d.name), datasets: [
      { label: 'Nominal', data: perPlat.map(d => d.nom), backgroundColor: '#7F77DD', borderRadius: 4 },
      { label: GF_TARGET + ' adjusted', data: perPlat.map(d => d.adj), backgroundColor: '#EF9F27', borderRadius: 4 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => c.dataset.label + ': $' + c.parsed.y } } }, scales: { x: { ticks: { color: textColor }, grid: { display: false } }, y: { beginAtZero: true, ticks: { color: textColor, callback: v => '$' + v }, grid: { color: gridColor } } } }
  });

  // Chart 7: games per console price (only platforms in the catalogue, using its average)
  const hwMatch = { nes: /^(NES|Nintendo Entertainment System)/, snes: /^(SNES|Super Nintendo)/, genesis: /(Genesis|Mega Drive)/, n64: /(N64|Nintendo 64)/, gb: /^Game Boy$/, ps1: /^PlayStation$/, ps2: /^PlayStation 2$/, gc: /^GameCube$/, gba: /^Game Boy Advance$/, xbox: /^Xbox$/, dc: /Dreamcast/, saturn: /Saturn/, sms: /Master System/, gg: /Game Gear/ };
  const ratioData = GF_PLATFORMS.map(p => { const hw = CONSOLES.find(c => hwMatch[p.key].test(c.name)); const avg = gfAvg(rows.filter(r => r.g.platform === p.key).map(r => r.usd)); return hw && hw.origUSD && avg ? { name: p.name, ratio: +(hw.origUSD / avg).toFixed(1), hw: hw.origUSD, avg: avg } : null; }).filter(Boolean).sort((a, b) => b.ratio - a.ratio);
  new Chart(document.getElementById('chart-ratio'), {
    type: 'bar', data: { labels: ratioData.map(d => d.name), datasets: [{ data: ratioData.map(d => d.ratio), backgroundColor: ratioData.map(d => d.ratio > 6 ? '#E24B4A' : d.ratio > 4 ? '#EF9F27' : '#1D9E75'), borderRadius: 3 }] },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => c.parsed.x.toFixed(1) + ' games ($' + ratioData[c.dataIndex].hw + ' console ÷ $' + ratioData[c.dataIndex].avg.toFixed(2) + ' average game)' } } }, scales: { x: { beginAtZero: true, ticks: { color: textColor }, grid: { color: gridColor } }, y: { ticks: { color: textColor, font: { size: 11 } }, grid: { display: false } } } }
  });

  // Chart 8: scatter
  const minY = Math.min(...rows.map(r => r.year)), maxY = Math.max(...rows.map(r => r.year));
  new Chart(document.getElementById('chart-scatter'), {
    type: 'scatter', data: { datasets: [{ label: 'Game', data: rows.map(r => ({ x: r.year, y: r.usd })), backgroundColor: 'rgba(127,119,221,0.4)', pointRadius: 4, pointHoverRadius: 6 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => '$' + c.parsed.y + ' (' + c.parsed.x + ')' } } }, scales: { x: { type: 'linear', min: minY - 1, max: maxY + 1, ticks: { color: textColor, callback: v => v }, grid: { color: gridColor } }, y: { beginAtZero: true, ticks: { color: textColor, callback: v => '$' + v }, grid: { color: gridColor } } } }
  });

  // Chart 9: what $50 bought (average catalogue price that year; value of $50 today from CPI-U)
  const fiftyYears = [1985, 1990, 1995, 2000].filter(y => rows.some(r => r.year === y));
  new Chart(document.getElementById('chart-fifty'), {
    type: 'bar', data: { labels: fiftyYears.map(String), datasets: [
      { label: 'Games you could buy', data: fiftyYears.map(y => r1(50 / gfAvg(rows.filter(r => r.year === y).map(r => r.usd)))), backgroundColor: '#9FE1CB', borderRadius: 4, yAxisID: 'y' },
      { label: '$50 worth today', data: fiftyYears.map(y => applyInflation(50, 'USD', y)), backgroundColor: 'rgba(239,159,39,0.7)', borderRadius: 4, yAxisID: 'y2', type: 'bar' }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => c.datasetIndex === 0 ? c.parsed.y.toFixed(1) + ' games' : '$' + c.parsed.y + ' in ' + GF_TARGET } } }, scales: { x: { ticks: { color: textColor }, grid: { display: false } }, y: { beginAtZero: true, position: 'left', ticks: { color: '#1D9E75', callback: v => v + ' games' }, grid: { color: gridColor } }, y2: { beginAtZero: true, position: 'right', ticks: { color: '#EF9F27', callback: v => '$' + v }, grid: { display: false } } } }
  });
}

// ── "How it works" figures, computed instead of typed in ──────────────────
function gfFillExplainer() {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  const r = GF.adjust(50, 'USD', 1985);
  if (r) { set('exFactor', r.factor.toFixed(1)); set('exResult', '$' + r.value); set('exTarget', r.targetPeriod); }
  const smb = GF_BY_ID['super-mario-bros-nes'];
  if (smb) { const f = GF.priceFacts(smb, 'USD'); if (f.adjusted) set('exSmb', fmt(f.adjusted.value, 'USD')); }
  const pain = document.getElementById('painList');
  if (pain) {
    const ids = ['duck-hunt-nes', 'super-mario-bros-nes', 'the-legend-of-zelda-nes', 'street-fighter-ii-turbo-snes', 'chrono-trigger-snes', 'final-fantasy-vii-ps1'];
    const items = ids.map(id => GF_BY_ID[id]).filter(Boolean).map(g => ({ g, f: GF.priceFacts(g, 'USD') })).filter(x => x.f.hours);
    const max = Math.max(...items.map(x => x.f.hours.hours));
    pain.innerHTML = items.map(x => { const pct = Math.round(x.f.hours.hours / max * 90) + 10; const lvl = pct > 66 ? 'high' : pct > 40 ? 'mid' : 'low';
      return `<div class="pain-row"><div class="pain-game">${GF.esc(x.g.title)} · ${x.f.year} (${fmt(x.f.amount, 'USD')})</div><div class="pain-bar-wrap"><div class="pain-bar-fill ${lvl}" style="width:${pct}%"><span class="pain-bar-val">${x.f.hours.hours.toFixed(1)}h</span></div></div></div>`; }).join('');
  }
}

// Figures inside editorial text are written as tokens and computed on display, so they
// follow the index snapshots: {{adj:USD:49.99:1990}}, {{wage:USD:1990}}, {{hours:USD:49.99:1990}}.
function gfTok(text) {
  return String(text || '').replace(/\{\{(adj|wage|hours):(USD|GBP|JPY):([0-9.]+)(?::(\d{4}))?\}\}/g, (m, kind, cur, a, y) => {
    if (kind === 'wage') { const w = GF_DATA.wages[cur] && GF_DATA.wages[cur].hourly[a]; return w ? GF.SYMBOL[cur] + w.toFixed(2) : 'n/a'; }
    if (kind === 'hours') { const h = GF.hours(+a, cur, +y); return h ? h.hours.toFixed(1) + ' hours' : 'n/a'; }
    const r = GF.adjust(+a, cur, +y); return r ? fmt(r.value, cur) : 'n/a';
  });
}
