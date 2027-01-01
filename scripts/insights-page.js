'use strict';
// /insights/: questions about game prices, each answered from the catalogue.
// Nothing here is typed in as a finding. compute() works every figure out when the site is built and
// render() writes the sentences round them, so a price change moves the chart, the table and the text together.
// A comparison that stops being true drops out of the text instead of staying there and being wrong.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), ART = require('./insights-art');

const FACTS = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/insights.json'), 'utf8'));
const SOURCED = new Set(['verified', 'documented', 'shop-price']);
const HW_ID = { nes: 'c-05', sms: 'c-07', genesis: 'c-09', gb: 'c-11', snes: 'c-13', gg: 'c-14', saturn: 'c-18', ps1: 'c-20', n64: 'c-22', dc: 'c-25', ps2: 'c-26', gba: 'c-27', gc: 'c-28', xbox: 'c-29' };
const GENS = [
  { key: '8', name: '8-bit', who: 'NES and Master System', plats: ['nes', 'sms'] },
  { key: '16', name: '16-bit', who: 'SNES and Mega Drive', plats: ['snes', 'genesis'] },
  { key: '32', name: '32 and 64-bit', who: 'PlayStation, Saturn and N64', plats: ['ps1', 'saturn', 'n64'] },
  { key: '128', name: 'Dreamcast to Xbox', who: 'Dreamcast, PS2, GameCube and Xbox', plats: ['dc', 'ps2', 'gc', 'xbox'] }
];
const CART = ['snes', 'genesis', 'n64'], DISC = ['ps1', 'saturn', 'dc'];
// The catalogue spells a few genres and company names more than one way. They are joined here so one genre isn't split in three.
const genreOf = (x) => { const s = String(x || ''); return !s ? null : /role-playing|RPG/i.test(s) ? 'Role-playing' : /^action-adventure/i.test(s) ? 'Action-adventure' : /light.?gun/i.test(s) ? 'Light gun' : /^(action |3D )?platformer$/i.test(s) ? 'Platformer' : /^sports\b/i.test(s) ? 'Sports'
  : /\bracing$/i.test(s) ? 'Racing' : /^(shooter|shoot 'em up)$/i.test(s) ? 'Shoot ’em up' : /^beat ?'em up$/i.test(s) ? 'Beat ’em up' : /^(FPS|first-person shooter)/i.test(s) ? 'First-person shooter' : /rhythm/i.test(s) ? 'Rhythm' : /^survival horror/i.test(s) ? 'Survival horror' : s; };
const pubOf = (p) => !p ? null : /\/ ?Nintendo$/.test(p) ? 'Nintendo' : /^(EA|Electronic Arts)\b/.test(p) ? 'Electronic Arts' : /^(Sony C|989 Studios)/.test(p) ? 'Sony' : /^Microsoft/.test(p) ? 'Microsoft' : /^Hudson/.test(p) ? 'Hudson' : /^Ubi ?soft/i.test(p) ? 'Ubisoft' : p.split(/ ?\/ ?/)[0];
const MIN = { genre: 8, publisher: 8, year: 7, start: 5 };

const avg = (a) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
const median = (a) => { if (!a.length) return null; const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
const group = (rows, fn) => { const m = new Map(); for (const r of rows) { const k = fn(r); if (k == null) continue; if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; };
const r1 = (v) => v == null ? null : Math.round(v * 10) / 10, r0 = (v) => v == null ? null : Math.round(v), r2 = (v) => v == null ? null : Math.round(v * 100) / 100;

function stats(rows) {
  const top = rows.reduce((a, b) => (b.usd > a.usd ? b : a)), low = rows.reduce((a, b) => (b.usd < a.usd ? b : a)), h = rows.filter((r) => r.hours != null);
  return { n: rows.length, avg: avg(rows.map((r) => r.usd)), median: median(rows.map((r) => r.usd)), adj: avg(rows.map((r) => r.adj)), hours: h.length ? avg(h.map((r) => r.hours)) : null,
    factor: avg(rows.map((r) => r.adj / r.usd)), under50: rows.filter((r) => r.usd <= 50).length / rows.length, top, low };
}

function compute({ GF, GAMES, HW, PLAT, franchises }) {
  // Exact hours (GF.hours rounds to one decimal, which would show up in averages).
  const row = (cur) => (g) => { const f = GF.priceFacts(g, cur); if (f.amount == null || !f.adjusted) return null; return { g, plat: g.platform, usd: f.amount, year: f.year, adj: f.adjusted.exact, hours: f.hours ? f.amount / f.hours.wage : null, status: f.status }; };
  const all = GAMES.map(row('USD')).filter(Boolean), rows = all.filter((r) => SOURCED.has(r.status));
  const uk = GAMES.map(row('GBP')).filter((r) => r && SOURCED.has(r.status) && r.hours != null);
  const S = { all: all.length, n: rows.length, minYear: Math.min(...rows.map((r) => r.year)), maxYear: Math.max(...rows.map((r) => r.year)), byStatus: {} };
  for (const r of rows) S.byStatus[r.status] = (S.byStatus[r.status] || 0) + 1;
  const years = [...group(rows, (r) => r.year)].filter(([, v]) => v.length >= MIN.year).map(([year, v]) => ({ year, ...stats(v) })).sort((a, b) => a.year - b.year);
  const ukYears = new Map([...group(uk, (r) => r.year)].filter(([, v]) => v.length >= MIN.year).map(([y, v]) => [y, { n: v.length, hours: avg(v.map((r) => r.hours)) }]));
  const decades = [...group(rows, (r) => Math.floor(r.year / 10) * 10)].map(([d, v]) => ({ decade: d, ...stats(v) })).sort((a, b) => a.decade - b.decade);
  const modern = FACTS.modern.map((m) => { const a = GF.adjust(m.usd, 'USD', m.year); return { ...m, adj: a.exact, hours: m.usd / FACTS.wages.hourly[m.year] }; });
  const plats = Object.keys(HW_ID).map((k) => { const v = rows.filter((r) => r.plat === k); return v.length ? { key: k, name: PLAT[k].name, hw: HW.find((h) => h.id === HW_ID[k]), ...stats(v), rows: v } : null; }).filter(Boolean);
  const rank = (m, min) => [...m].filter(([, v]) => v.length >= min).map(([name, v]) => ({ name, ...stats(v) })).sort((a, b) => b.adj - a.adj);
  // Genres and publishers use home consoles only: Game Boy games were cheaper whoever made them, so mixing them in would compare machines.
  const home = rows.filter((r) => HW.find((h) => h.id === HW_ID[r.plat]).type !== 'handheld');
  const genres = rank(group(home, (r) => genreOf(r.g.genre)), MIN.genre);
  const publishers = rank(group(home, (r) => pubOf(r.g.publisher)), MIN.publisher);
  const gens = GENS.map((G) => { const v = rows.filter((r) => G.plats.includes(r.plat)); return { ...G, ...stats(v), years: [Math.min(...v.map((r) => r.year)), Math.max(...v.map((r) => r.year))] }; });
  const expensive = [...rows].sort((a, b) => b.adj - a.adj).slice(0, 12);
  // Cartridges and discs: home consoles only, and only the years when both were on sale with enough prices on each side.
  const cd = []; for (let y = 1995; y <= 2001; y++) { const c = rows.filter((r) => r.year === y && CART.includes(r.plat)), d = rows.filter((r) => r.year === y && DISC.includes(r.plat)); if (c.length >= 4 && d.length >= 4) cd.push({ year: y, cart: avg(c.map((r) => r.usd)), disc: avg(d.map((r) => r.usd)), cn: c.length, dn: d.length, c, d }); }
  const cdAll = { cart: stats(cd.flatMap((x) => x.c)), disc: stats(cd.flatMap((x) => x.d)) };
  // Console plus three games. The games are the console's own sourced prices from its launch year and the three after it.
  const ratio = plats.filter((p) => p.hw.origUSD).map((p) => ({ name: p.name, hw: p.hw, price: p.hw.origUSD, avg: p.avg, n: p.n, games: p.hw.origUSD / p.avg })).sort((a, b) => b.games - a.games);
  const start = plats.filter((p) => p.hw.origUSD && p.hw.priceStatus.USD !== 'estimated').map((p) => {
    const y = GF.hwYear(p.hw, 'USD'), early = p.rows.filter((r) => r.year >= y && r.year <= y + 3); if (early.length < MIN.start) return null;
    const a = GF.adjust(p.hw.origUSD, 'USD', y), h = GF.hours(p.hw.origUSD, 'USD', y), e = stats(early);
    return { key: p.key, name: p.name, hw: p.hw, year: y, price: p.hw.origUSD, game: e.avg, n: e.n, then: p.hw.origUSD + 3 * e.avg, hwAdj: a.exact, gamesAdj: 3 * e.adj, now: a.exact + 3 * e.adj, hours: p.hw.origUSD / h.wage + 3 * e.hours };
  }).filter(Boolean).sort((a, b) => b.now - a.now);
  for (const G of gens) { const s = start.filter((x) => G.plats.includes(x.key)); G.start = s.length ? avg(s.map((x) => x.hours)) : null; G.startNow = s.length ? avg(s.map((x) => x.now)) : null; G.startN = s.length; }
  // A series needs four sourced prices before we say anything about how it changed.
  const fr = franchises.filter((f) => f.games.filter((e) => e.usd).length >= 4).map((f) => {
    const pts = f.games.filter((e) => e.usd).map((e) => { const a = GF.adjust(e.usd, 'USD', e.year); return { title: e.title, year: e.year, usd: e.usd, adj: a ? a.exact : e.usd, est: !SOURCED.has(e.usdStatus), art: e.art || null, ref: e.ref || null }; }).sort((a, b) => a.year - b.year);
    return { slug: f.slug, name: f.name, pts, first: pts[0], last: pts[pts.length - 1], peak: pts.reduce((a, b) => (b.adj > a.adj ? b : a)) };
  });
  return { S, rows, home, years, ukYears, decades, modern, plats, genres, publishers, gens, expensive, cd, cdAll, ratio, start, fr, facts: FACTS };
}

function render(ctx, D) {
  const { GF, esc, crumbs, crumbsLd, SITE, target, YEARS, BY_ID, artOk } = ctx;
  const $ = (v) => '$' + (Math.abs(v - Math.round(v)) < 0.005 ? Math.round(v) : v.toFixed(2)), w = (v) => '$' + Math.round(v).toLocaleString('en-US'), h1 = (v) => v.toFixed(1), pct = (v) => Math.round(v * 100) + '%';
  const b = (s) => `<b>${s}</b>`, now = (s) => `<b class="now">${s}</b>`;
  const when = (c, s) => (c ? s : ''), list = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const yr = (y) => YEARS.includes(y) ? `<a href="/years/${y}/">${y}</a>` : String(y), game = (g) => `<a href="/games/${g.id}/">${esc(g.title)}</a>`, hwA = (h, n) => `<a href="${GF.hwUrl(h)}">${esc(n || h.name)}</a>`;
  const plat = (k) => D.plats.find((p) => p.key === k), ext = (u, n) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`;
  const table = (head, rows) => `<div class="gf-table-wrap"><table class="gf-table"><thead><tr>${head.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const THEN = 'Price at launch', NOW = `In ${target} money`;
  const S = D.S, yearsBy = Object.fromEntries(D.years.map((y) => [y.year, y])), solid = D.years.filter((y) => y.n >= 10);
  const peak = solid.reduce((a, c) => (c.adj > a.adj ? c : a)), late = solid[solid.length - 1], m80 = D.modern.find((m) => m.id === 'mario-kart-world'), m70 = D.modern.find((m) => m.id === 'nba-2k21');
  const strip = (n) => { const u = `/art/insights/${stripSlug(n)}.jpg`; return artOk(u) ? u : null; };
  const SEC = [];
  const add = (o) => SEC.push(o);

  // 1. Are games getting more expensive?
  {
    const fifties = D.years.filter((y) => y.year >= 1990 && y.median >= 49.9 && y.median <= 50).length, span = D.years.filter((y) => y.year >= 1990).length;
    add({ id: 'prices-over-time', nav: 'Are games getting dearer?', q: 'Are video games actually getting more expensive?',
      alt: `Launch prices of ${S.n} games by year with the yearly average in today's money, which peaks at ${w(peak.adj)} in ${peak.year} and falls to ${w(late.adj)} by ${late.year}`,
      a: `The number on the box has gone up. The real cost has come down. Games in our catalogue averaged ${b($(r2(peak.avg)))} in ${yr(peak.year)}, which is ${now(w(peak.adj))} in today’s money. By ${yr(late.year)} the average was ${b($(r2(late.avg)))}, or ${now(w(late.adj))}.`,
      t: [when(fifties >= span / 2, `Shop prices barely moved for years. From 1990 on, the middle-priced game cost $49.95 to $50 in ${fifties} of the ${span} years we can measure. Inflation kept going, so the same $50 was worth a little less each Christmas.`),
        `Big-budget prices have gone up since: $69.99 for <i>NBA 2K21</i> in 2020, and $79.99 for <i>Mario Kart World</i> in 2025. ${m80.adj < peak.adj ? `Even the second one is ${pct(1 - m80.adj / peak.adj)} cheaper than the average ${peak.year} game once inflation is counted.` : ''} Put in <a href="/video-game-inflation-calculator/">any price and year</a> to check one yourself.`],
      table: table(['Year', 'Games', 'Average', 'Median', 'Lowest to highest', NOW], D.years.map((y) => [yr(y.year), y.n, $(r2(y.avg)), $(r2(y.median)), `${$(y.low.usd)} to ${$(y.top.usd)}`, w(y.adj)])),
      m: `Years with fewer than ${MIN.year} sourced prices are left out of the table, and years with fewer than 10 are left out of the line. Modern prices: ${ext(m70.url, m70.source)}; ${ext(m80.url, m80.source)}.` });
  }
  // 2. Decades
  {
    const d = D.decades, hi = d.reduce((a, c) => (c.adj > a.adj ? c : a)), last = d[d.length - 1], first = d[0], n = (x) => `${x.decade}s`;
    add({ id: 'prices-by-decade', nav: 'The 80s, 90s and 2000s', q: 'How much did video games cost in the 80s, 90s and 2000s?',
      alt: d.map((x) => `${n(x)}: ${$(r2(x.avg))} at launch, ${w(x.adj)} today`).join('; '),
      a: `${list(d.map((x) => `${b($(r2(x.avg)))} in the ${n(x)}`))}, on average. In today’s money that is ${list(d.map((x) => now(w(x.adj))))}.`,
      t: [`The ${n(hi)} were the dearest decade to buy a game in our catalogue${[...d].sort((a, c) => c.adj - a.adj)[1].adj / hi.adj > 0.95 ? `, just ahead of the ${n([...d].sort((a, c) => c.adj - a.adj)[1])}` : ''}. ${when(hi !== last, `Prices in the ${n(last)} look ${Math.abs(last.avg / hi.avg - 1) < 0.1 ? 'much the same on paper' : last.avg < hi.avg ? 'lower on paper' : 'higher on paper'}, but they cost ${pct(1 - last.adj / hi.adj)} less in real terms.`)}`,
        `The spread was wide too. ${n(first) === '1980s' ? `In the 1980s you could pay ${$(first.low.usd)} for ${game(first.low.g)} or ${$(first.top.usd)} for ${game(first.top.g)}.` : ''} See <a href="/years/">every year on its own</a>.`],
      table: table(['Decade', 'Games', 'Average', 'Median', 'Lowest to highest', NOW], d.map((x) => [n(x), x.n, $(r2(x.avg)), $(r2(x.median)), `${$(x.low.usd)} to ${$(x.top.usd)}`, w(x.adj)])),
      m: `The catalogue starts in ${S.minYear}, so the 1980s here means the NES, Master System and early Mega Drive and Game Boy, not Atari. The 2000s stop at ${S.maxYear}, and most of those prices are from before 2006.` });
  }
  // 3. The $80 game
  {
    const over = D.rows.filter((r) => r.adj > m80.adj).length, g = D.gens;
    const L = [...g.map((x) => ({ l: x.name, v: x.adj, n: x.n, p: $(r2(x.avg)) })), ...D.modern.map((m) => ({ l: m.label, v: m.adj, p: $(m.usd) }))];
    const more = g.filter((x) => x.adj > m80.adj);
    add({ id: '80-dollar-games', nav: 'The $80 game', q: 'Is an $80 game expensive by old standards?',
      alt: L.map((x) => `${x.l}: ${w(x.v)} in today's money`).join('; '),
      a: over / S.n > 0.5 ? `No. ${b(pct(over / S.n))} of the games we have a sourced launch price for cost more than that once you allow for inflation. <i>Mario Kart World</i> was $79.99 in 2025, which is ${now(w(m80.adj))} now. The average 16-bit game was ${now(w(g[1].adj))}.` : `For about half of them, yes. ${b(pct(over / S.n))} of the games we have a sourced launch price for cost more than $79.99 once you allow for inflation.`,
      t: [`The $69.99 games of 2020 work out at ${w(m70.adj)} today, ${m80.adj < m70.adj ? `which makes them dearer than the $79.99 game of 2025, at ${w(m80.adj)}` : `against ${w(m80.adj)} for the $79.99 game of 2025`}. ${when(more.length === g.length, `All four older generations averaged more than an $80 game does now.`)}`,
        `What this can’t show is everything sold after the box: season passes, skins and deluxe editions. A 1994 cartridge was the whole bill. A 2025 game might not be. You can follow one series all the way up to $79.99 on the <a href="/franchises/grand-theft-auto/">Grand Theft Auto</a> page.`],
      table: table(['Game or generation', 'Price then', NOW, 'Based on'], L.map((x) => [x.l, x.p, w(x.v), x.n ? `${x.n} games` : '1 price'])),
      m: `The two modern prices are single launch prices, not averages: <i>NBA 2K21</i> on ${m70.platform} (${ext(m70.url, m70.source)}) and <i>Mario Kart World</i> on ${m80.platform} (${ext(m80.url, m80.source)}). Plenty of games still cost less than either.` });
  }
  // 4. Most expensive
  {
    const e = D.expensive, lab = (r) => `${r.g.title} (${ctx.PLAT[r.g.platform].name})`;
    const has = (id) => e.find((r) => r.g.id === id), a52 = has('action-52-nes'), sb = has('steel-battalion-xbox'), vr = has('virtua-racing-mega-drive'), md = e.filter((r) => r.plat === 'genesis').length;
    add({ id: 'most-expensive-games', nav: 'The most expensive games', q: 'The most expensive retro video games, adjusted for inflation',
      alt: e.slice(0, 5).map((r) => `${lab(r)} ${w(r.adj)}`).join('; '),
      a: `${game(e[0].g)} on the ${esc(ctx.PLAT[e[0].g.platform].name)} is the dearest game in our catalogue: ${b($(e[0].usd))} in ${yr(e[0].year)}, or ${now(w(e[0].adj))} today. ${game(e[1].g)} is next at ${now(w(e[1].adj))}.`,
      t: [`${when(a52 && sb, `The top two are special cases. Action 52 squeezed 52 games on to one cartridge, and Steel Battalion came with its own two-stick, 40-button controller. `)}${when(vr, `Virtua Racing needed an extra processor inside the cartridge to draw its 3D tracks, and you paid for it.`)}`,
        when(md >= 4, `${['', '', '', '', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'All'][md]} of the twelve are Mega Drive games. Several are role-playing games, and those cartridges carried a battery to save your progress.`)],
      table: table(['Game', 'Year', THEN, NOW, 'Evidence'], e.map((r) => [`${game(r.g)} (${esc(ctx.PLAT[r.g.platform].name)})`, r.year, $(r.usd), w(r.adj), GF.STATUS[r.status].label])),
      m: `These are launch prices in US shops. They have nothing to do with what a copy sells for now: Action 52 and several others fetch very different money as collector’s items.` });
  }
  // 5. By console
  {
    const p = [...D.plats].sort((a, c) => c.adj - a.adj), home = p.filter((x) => x.hw.type !== 'handheld'), hi = p[0], lo = home[home.length - 1], hand = p.filter((x) => x.hw.type === 'handheld'), lowHand = hand[hand.length - 1];
    add({ id: 'prices-by-console', nav: 'Prices by console', q: 'Which console had the most expensive games?',
      alt: p.map((x) => `${x.name} ${w(x.adj)}`).join('; ') + ' in today\'s money',
      a: `The ${hwA(hi.hw, hi.name)}. Its games averaged ${b($(r2(hi.avg)))} at launch, which is ${now(w(hi.adj))} today${p[1].adj / hi.adj > 0.95 ? `, with the ${hwA(p[1].hw, p[1].name)} right behind it at ${now(w(p[1].adj))}` : ''}.`,
      t: [`The cheapest home console to buy for was the ${hwA(lo.hw, lo.name)}, at ${w(lo.adj)} a game in today’s money. That’s ${pct(1 - lo.adj / hi.adj)} less than the ${esc(hi.name)}, even though the prices on the shelf were only ${$(r2(hi.avg - lo.avg))} apart.`,
        `Handhelds were cheaper again. ${hwA(lowHand.hw, lowHand.name)} games averaged ${$(r2(lowHand.avg))}, or ${w(lowHand.adj)} now. Put two machines <a href="/compare/">side by side</a> to see the consoles themselves.`],
      table: table(['Console', 'Games', 'Average', 'Median', 'Lowest to highest', NOW], p.map((x) => [`<a href="/consoles/">${esc(x.name)}</a>`.replace('/consoles/', GF.hwUrl(x.hw)), x.n, $(r2(x.avg)), $(r2(x.median)), `${$(x.low.usd)} to ${$(x.top.usd)}`, w(x.adj)])),
      m: `The sample is uneven. ${esc([...p].sort((a, c) => a.n - c.n)[0].name)} has the fewest sourced prices (${Math.min(...p.map((x) => x.n))}), ${esc([...p].sort((a, c) => c.n - a.n)[0].name)} the most (${Math.max(...p.map((x) => x.n))}). The full game list for each console is on its own page.` });
  }
  // 6. Genres
  {
    const g = D.genres.slice(0, 15), lo = g[g.length - 1];
    const era = avg(D.home.filter((r) => genreOf(r.g.genre) === g[0].name).map((r) => r.year)), eraLo = avg(D.home.filter((r) => genreOf(r.g.genre) === lo.name).map((r) => r.year));
    add({ id: 'prices-by-genre', nav: 'Prices by genre', q: 'Which video game genres were the most expensive?',
      alt: g.map((x) => `${x.name} ${w(x.adj)}`).join('; ') + ' in today\'s money',
      a: `${esc(g[0].name)} games, at ${b($(r2(g[0].avg)))} on average and ${now(w(g[0].adj))} in today’s money. ${esc(lo.name)} games were the cheapest of the ${g.length} genres we can compare, at ${now(w(lo.adj))}.`,
      t: [`${when(Math.abs(era - eraLo) >= 2, `Our ${esc(g[0].name.toLowerCase())} games date from around ${Math.round(era)} on average, and the ${esc(lo.name.toLowerCase())} ones from around ${Math.round(eraLo)}, so they have ${era < eraLo ? 'more' : 'less'} inflation behind them. `)}On the shelf, the gap between the dearest genre and the cheapest was ${$(r2(Math.max(...g.map((x) => x.avg)) - Math.min(...g.map((x) => x.avg))))}.`,
        (() => { const k = g.filter((x) => x.median >= 49.9 && x.median <= 50).length; return k >= g.length / 2 ? `The middle price hardly moves from one genre to the next. In ${k === g.length ? `all ${k} of them` : `${k} of these ${g.length}`} the median is $49.95 to $50, so the differences come from a few dear or cheap games at the edges.` : ''; })()],
      table: table(['Genre', 'Games', 'Average', 'Median', NOW], g.map((x) => [esc(x.name), x.n, $(r2(x.avg)), $(r2(x.median)), w(x.adj)])),
      m: `Home consoles only, because handheld games usually cost less. Only genres with at least ${MIN.genre} sourced prices are shown. Role-playing and action role-playing games are counted together. Genre comes from our catalogue, and plenty of games could sit in two.` });
  }
  // 7. Publishers
  {
    const p = D.publishers.slice(0, 12), big = [...D.publishers].sort((a, c) => c.n - a.n)[0], nin = D.publishers.find((x) => x.name === 'Nintendo'), sega = D.publishers.find((x) => x.name === 'Sega'), lo = D.publishers[D.publishers.length - 1];
    add({ id: 'prices-by-publisher', nav: 'Prices by publisher', q: 'Which video game publishers charged the most?',
      alt: p.map((x) => `${x.name} ${w(x.adj)}`).join('; ') + ' in today\'s money',
      a: `${esc(p[0].name)}, among publishers with at least ${MIN.publisher} sourced prices: ${b($(r2(p[0].avg)))} a game, or ${now(w(p[0].adj))} in today’s money. ${esc(p[1].name)} ${p[1].name.endsWith('s') ? 'are' : 'is'} second at ${now(w(p[1].adj))}.`,
      t: [when(nin && sega, `The two rivals of the 16-bit years ${Math.abs(nin && sega ? nin.adj - sega.adj : 0) < 5 ? 'came out almost level' : 'were further apart than you might think'}: ${nin ? w(nin.adj) : ''} a game for Nintendo and ${sega ? w(sega.adj) : ''} for Sega in today’s money, across ${nin ? nin.n : 0} and ${sega ? sega.n : 0} games.`),
        `A publisher’s place here depends on when it was busy. One that sold mostly 16-bit cartridges lands near the top, and one that arrived with the PlayStation or Xbox lands lower, whatever it charged next to its rivals.`],
      table: table(['Publisher', 'Games', 'Average', 'Median', NOW], D.publishers.map((x) => [esc(x.name), x.n, $(r2(x.avg)), $(r2(x.median)), w(x.adj)])),
      m: `Home consoles only, so Nintendo’s cheaper Game Boy games don’t drag it down. ${D.publishers.length > p.length ? `The picture shows the top ${p.length} and the table has all ${D.publishers.length}.` : ''} Company names are joined where the catalogue spells one two ways, such as EA and Electronic Arts.` });
  }
  // 8. Cartridges and discs
  if (D.cd.length >= 3) {
    const c = D.cd, A = D.cdAll, gap = A.cart.avg - A.disc.avg, always = c.every((x) => x.cart > x.disc), M = FACTS.media, n64 = plat('n64').hw, ps = plat('ps1').hw;
    add({ id: 'cartridges-vs-discs', nav: 'Cartridges against discs', q: 'Did cartridges make games more expensive than discs?',
      alt: c.map((x) => `${x.year}: cartridge ${$(r2(x.cart))}, disc ${$(r2(x.disc))}`).join('; '),
      a: gap > 0 ? `Cartridge games cost more. Between ${c[0].year} and ${c[c.length - 1].year} they averaged ${b($(r2(A.cart.avg)))} at launch against ${b($(r2(A.disc.avg)))} for discs, a gap of ${b($(r2(gap)))} or ${pct(gap / A.disc.avg)}.` : `Not in our catalogue. Between ${c[0].year} and ${c[c.length - 1].year} cartridge games averaged ${b($(r2(A.cart.avg)))} and discs ${b($(r2(A.disc.avg)))}.`,
      t: [`${when(always && gap > 0, 'The cartridge was dearer in every one of those years. ')}It also cost far more to make. In 1996 a PlayStation CD reportedly cost about $${M.cdUsd} to press and a Nintendo 64 cartridge could cost $${M.n64CartUsd} or more.`,
        `That doesn’t prove the cartridge set the price. These are different games from different publishers, and a few dear ones can pull a small year up. The <a href="/compare/n64-vs-playstation/">Nintendo 64 and PlayStation</a> went head to head on exactly this.`],
      table: table(['Year', 'Cartridge', 'Games', 'Disc', 'Games'], c.map((x) => [yr(x.year), $(r2(x.cart)), x.cn, $(r2(x.disc)), x.dn])),
      m: `Home consoles only: SNES, Mega Drive and N64 on one side, PlayStation, Saturn and Dreamcast on the other. Prices are as charged at the time, because both sides are from the same years. Only years with at least four sourced prices on each side count, so some of these averages rest on few games. Manufacturing costs: ${ext(M.url, M.source)}.` });
  }
  // 9. Franchises
  {
    const F = D.fr, cheaper = F.filter((f) => f.last.adj < f.first.adj), def = F.find((f) => f.slug === 'super-mario') || F[0], drop = [...F].sort((a, c) => a.last.adj / a.first.adj - c.last.adj / c.first.adj)[0];
    add({ id: 'franchise-prices', nav: 'Franchise prices', q: 'How have video game franchise prices changed over time?',
      alt: `${def.name}: from ${w(def.first.adj)} in today's money for ${def.first.title} (${def.first.year}) to ${w(def.last.adj)} for ${def.last.title} (${def.last.year})`,
      a: `${cheaper.length > F.length / 2 ? 'Most series got cheaper. ' : ''}In ${b(`${cheaper.length} of the ${F.length}`)} series with enough sourced prices, the newest one we can price costs less in today’s money than the first.`,
      t: [`<a href="/franchises/${esc(drop.slug)}/">${esc(drop.name)}</a> fell furthest, from ${w(drop.first.adj)} for <i>${esc(drop.first.title)}</i> in ${drop.first.year} to ${w(drop.last.adj)} for <i>${esc(drop.last.title)}</i> in ${drop.last.year}. ${when(def.peak !== def.last, `<a href="/franchises/${esc(def.slug)}/">${esc(def.name)}</a> peaked at ${w(def.peak.adj)} with <i>${esc(def.peak.title)}</i> in ${def.peak.year}.`)}`,
        `Pick a series above to see its own line. Only prices with a source are used, so some games are missing from the lines until we confirm theirs.`],
      table: table(['Franchise', 'First game', NOW, 'Newest game', NOW, 'Change'], F.map((f) => [`<a href="/franchises/${esc(f.slug)}/">${esc(f.name)}</a>`, `${esc(f.first.title)}, ${f.first.year}: ${$(f.first.usd)}${f.first.est ? ' (est.)' : ''}`, w(f.first.adj), `${esc(f.last.title)}, ${f.last.year}: ${$(f.last.usd)}${f.last.est ? ' (est.)' : ''}`, w(f.last.adj), (f.last.adj < f.first.adj ? '−' : '+') + Math.abs(Math.round((f.last.adj / f.first.adj - 1) * 100)) + '%'])),
      m: `Only series with at least four sourced US prices are here, and the first and newest games are the first and newest we have a source for. Games from 2026 are shown at their own price, with no adjustment. Remakes and handheld games are included where they are part of the series.` });
  }
  // 10. Hours of work
  {
    const g = D.gens, L = [...g.map((x) => ({ l: x.name, v: x.hours, n: x.n, p: $(r2(x.avg)) })), ...D.modern.map((m) => ({ l: m.label, v: m.hours, p: $(m.usd) }))], hi = L.slice(0, g.length).reduce((a, c) => (c.v > a.v ? c : a)), hiG = g.find((x) => x.name === hi.l);
    const ys = D.years.filter((y) => y.hours != null);
    const ukL = ys.filter((y) => D.ukYears.has(y.year)), uk1 = ukL[0], m = m80.hours < Math.min(...g.map((x) => x.hours));
    add({ id: 'hours-of-work', nav: 'Hours of work', q: 'How long did you have to work to buy a game?',
      alt: L.map((x) => `${x.l}: ${h1(x.v)} hours`).join('; '),
      a: `About ${b(h1(hiG.hours) + ' hours')} on an average US wage in the ${hiG.name} years. By the time of the PS2 and Xbox it was ${b(h1(g[3].hours) + ' hours')}.${m ? ` An $80 game in 2025 took ${now(h1(m80.hours) + ' hours')}, less than any of them.` : ''}`,
      t: [`This is the fairest test of whether games were dear, because pay goes up as well as prices. A game that looks cheap next to your wage is cheap, whatever the sticker says.`,
        when(uk1, `The numbers below go year by year and add the UK, where the official pay figures we can match start in ${uk1 ? uk1.year : ''}. ${uk1 && D.ukYears.get(uk1.year).hours > uk1.hours ? `That year a game took ${h1(D.ukYears.get(uk1.year).hours)} hours in Britain and ${h1(uk1.hours)} in America.` : ''}`)],
      table: table(['Generation or game', 'Hours of work', 'Price then', 'Based on'], L.map((x) => [x.l, h1(x.v), x.p, x.n ? `${x.n} games` : '1 price'])) + table(['Year', 'US hours', 'US games', 'UK hours', 'UK games'], ys.map((y) => { const u = D.ukYears.get(y.year); return [yr(y.year), h1(y.hours), y.n, u ? h1(u.hours) : 'No figure', u ? u.n : '']; })),
      m: `Pay is before tax. US: average hourly earnings of production and nonsupervisory workers, from the Bureau of Labor Statistics (2020 and 2025 from ${ext(FACTS.wages.url, 'FRED')}). UK: median hourly pay from the ONS. The two measures aren’t the same, so compare each line with itself before you compare them with each other. We don’t yet hold wage figures for Japan.` });
  }
  // 11. What $50 bought
  {
    const g = D.gens, first = g[0], last = g[g.length - 1], lo = g.reduce((a, c) => (c.under50 < a.under50 ? c : a));
    add({ id: 'what-50-dollars-bought', nav: 'What $50 bought', q: 'What could $50 buy you in each gaming generation?',
      alt: g.map((x) => `${x.name}: ${pct(x.under50)} of games cost $50 or less`).join('; '),
      a: `In the ${lo.name} years $50 covered only ${b(pct(lo.under50))} of the games in our catalogue. ${lo !== last ? `By the PS2 and Xbox it covered ${b(pct(last.under50))}.` : ''}`,
      t: [`Each note is filled in by the share of games you could buy with one $50 note. The average 16-bit game was ${$(r2(g[1].avg))}, so birthday money often came up short.`,
        `That note was worth more, too. $50 from the NES years is about ${now(w(50 * first.factor))} now, and $50 from the PS2 years about ${now(w(50 * last.factor))}. See what your own pile came to with <a href="/what-did-your-childhood-cost/">the childhood cost tool</a>.`],
      table: table(['Generation', 'Games', 'At $50 or less', 'Average price', 'Games per $50', '$50 then, now'], g.map((x) => [`${x.name}<small> ${x.who}</small>`, x.n, pct(x.under50), $(r2(x.avg)), h1(50 / x.avg), w(50 * x.factor)])),
      m: `Home consoles only, before sales tax. Today’s value uses the average inflation since each game came out, so it is a middle figure for the generation and not for one year.` });
  }
  // 12. Games per console price
  {
    const r = D.ratio, hi = r[0], lo = r[r.length - 1];
    add({ id: 'games-per-console', nav: 'Games for the price of a console', q: 'How many games could you buy for the price of a console?',
      alt: r.map((x) => `${x.name} ${h1(x.games)}`).join('; ') + ' games',
      a: `The ${hwA(hi.hw, hi.name)} cost as much as ${b(h1(hi.games))} of its own games. The ${hwA(lo.hw, lo.name)} cost the same as ${b(h1(lo.games))}.`,
      t: [`A low number means the machine was cheap next to its games, so the games were where your money went. At ${$(lo.price)} for the console and ${$(r2(lo.avg))} a game, ${['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][Math.ceil(lo.games)]} games cost more than the ${esc(lo.name)} did.`,
        `A high number means the opposite. The ${esc(hi.name)} launched at ${$(hi.price)}. All the <a href="/consoles/">console launch prices</a> and <a href="/handhelds/">handheld launch prices</a> are here in today’s money.`],
      table: table(['Console', 'Launch price', 'Average game', 'Games for the price', 'Games counted'], r.map((x) => [hwA(x.hw, x.name), $(x.price), $(r2(x.avg)), h1(x.games), x.n])),
      m: `Console launch price divided by the average launch price of that console’s games. Consoles usually got cheaper within a year or two, and this doesn’t count that.` });
  }
  // 13. Getting started
  {
    const s = D.start, hi = s[0], lo = s[s.length - 1], skipped = D.plats.filter((p) => !s.some((x) => x.key === p.key)).map((p) => p.name), homeLo = [...s].reverse().find((x) => x.hw.type !== 'handheld');
    add({ id: 'cost-of-getting-started', nav: 'A console and three games', q: 'What did it really cost to get started?',
      alt: s.map((x) => `${x.name} ${w(x.now)}`).join('; ') + ' in today\'s money for a console and three games',
      a: `A ${hwA(hi.hw, hi.name)} and three games came to ${b($(r2(hi.then)))} in ${hi.year}. That’s ${now(w(hi.now))} in today’s money, and the dearest start of any console in our catalogue.`,
      t: [`The ${esc(homeLo.name)} was the cheapest home console to get going with, at ${w(homeLo.now)}. ${when(lo !== homeLo, `The ${hwA(lo.hw, lo.name)} was cheaper still at ${w(lo.now)}, being a handheld.`)} In time at work, that runs from ${Math.round(Math.min(...s.map((x) => x.hours)))} hours to ${Math.round(Math.max(...s.map((x) => x.hours)))}.`,
        `Your real bill was usually a bit different. Some consoles came with a game in the box, and nearly everyone wanted a second controller. We don’t have sourced controller prices for every machine, so they aren’t in here.`],
      table: table(['Console', 'Year', 'Console price', 'Average early game', 'Total then', NOW, 'Hours of work'], s.map((x) => [hwA(x.hw, x.name), x.year, $(x.price), `${$(r2(x.game))} <small>(${x.n})</small>`, $(r2(x.then)), w(x.now), Math.round(x.hours)])),
      m: `The game price is the average for that console in its launch year and the three years after, with the number of games in brackets.${skipped.length ? ` ${list(skipped.map(esc))} ${skipped.length > 1 ? 'are' : 'is'} left out because we have fewer than ${MIN.start} sourced prices from those years.` : ''} Bundled games, extra controllers, memory cards and tax are not counted. The NES price is the 1985 Deluxe Set, and there was a $99 version.` });
  }
  // 14. Most affordable generation
  {
    const g = D.gens.filter((x) => x.start != null), by = (k) => g.reduce((a, c) => (c[k] < a[k] ? c : a)), wins = [by('adj'), by('hours'), by('start')], same = wins.every((x) => x === wins[0]), W = wins[0], worst = g.reduce((a, c) => (c.hours > a.hours ? c : a));
    add({ id: 'most-affordable-generation', nav: 'The most affordable generation', q: 'Which gaming generation was the most affordable?',
      alt: g.map((x) => `${x.name}: ${Math.round(x.start)} hours of work for a console and three games`).join('; '),
      a: same ? `${W.who}. That generation had the cheapest games in today’s money (${now(w(W.adj))}), took the fewest hours of work per game (${b(h1(W.hours))}), and cost the least to start from nothing (${b(Math.round(W.start) + ' hours')}).` : `It depends what you measure. ${wins[0].name} games were cheapest in today’s money (${now(w(wins[0].adj))}), ${wins[1].name} games took the fewest hours of work (${b(h1(wins[1].hours))}), and a ${wins[2].name} console with three games cost the least to start with (${b(Math.round(wins[2].start) + ' hours')}).`,
      t: [when(worst !== W, `Games were hardest to afford in the ${worst.name} years, at ${h1(worst.hours)} hours of work each. ${(() => { const k = g.reduce((a, c) => (c.start > a.start ? c : a)); return k === worst ? 'Those consoles took the longest to start with, too.' : `The ${k.name} consoles took the longest to start with: ${Math.round(k.start)} hours for the machine and three games.`; })()}`),
        `We used the same three tests for each generation: the average game in today’s money, the hours of work to buy it, and the hours to buy a console with three games. Newer generations aren’t ranked because our catalogue stops at the original Xbox, but the <a href="#hours-of-work">hours of work question</a> shows where a new $80 game would land.`],
      table: table(['Generation', 'Average game, ' + NOW.toLowerCase().replace(target.toLowerCase(), target), 'Hours per game', 'Hours to get started', 'Games'], g.map((x) => [`${x.name}<small> ${x.who}</small>`, w(x.adj), h1(x.hours), Math.round(x.start), x.n])),
      m: `The start-up figure averages the consoles in each generation that we can price (see <a href="#cost-of-getting-started">the question before it</a>). It uses US launch prices and US pay. Japan and Britain could come out differently.` });
  }

  // What each panel looks like: colour, the short answer and price tag seen while it is closed, and the picture (insights-art.js).
  const P = Object.fromEntries(D.plats.map((p) => [p.key, p])), G = D.gens, desc = (a) => [...a].sort((x, y) => y.adj - x.adj), hasArt = (g) => g.art && artOk(g.art);
  const L = {};
  {
    const fame = ['super-metroid-snes', 'virtua-racing-mega-drive', 'donkey-kong-country-snes'].map((id) => BY_ID[id]).filter((g) => g && g.year === peak.year && hasArt(g));
    const of = [...new Set([...fame, ...D.rows.filter((r) => r.year === peak.year && hasArt(r.g)).sort((x, y) => (y.g.rating || 0) - (x.g.rating || 0)).map((r) => r.g)])].slice(0, 3);
    L['prices-over-time'] = { c: 'red', lead: late.adj < peak.adj ? 'The number on the box went up. The real cost came down.' : 'Yes. The real cost has gone up as well.', tag: [w(peak.adj), `average in ${peak.year}`], g: ART.trend({ years: solid, peak, late, covers: of }) };
    const dh = desc(D.decades)[0];
    L['prices-by-decade'] = { c: 'pap', lead: `The ${dh.decade}s were the dearest, in today’s money. The longer the receipt, the more you paid.`, tag: [w(dh.adj), `a game in the ${dh.decade}s`], g: ART.decades(D.decades) };
    const ov = Math.round(D.rows.filter((r) => r.adj > m80.adj).length / S.n * 100);
    L['80-dollar-games'] = { c: 'grn', lead: `${ov > 50 ? 'No' : 'For about half of them, yes'}. Out of every 100 old games, ${ov} cost more than that once you allow for inflation.`, tag: [`${ov}%`, 'cost more'], g: ART.hundred(ov) };
    const cov = (x) => { const g = x.ref && BY_ID[x.ref]; return g && hasArt(g) ? g.art : x.art && artOk(x.art) ? x.art : ''; }, F = D.fr, ch = F.filter((f) => f.last.adj < f.first.adj).length, def = F.find((f) => f.slug === 'super-mario') || F[0], sets = Object.fromEntries(F.map((f) => [f.slug, { n: f.name, p: f.pts.map((x) => [x.year, r0(x.adj), x.title, cov(x)]) }]));
    L['franchise-prices'] = { c: 'sky', lead: `In ${ch} of the ${F.length} series we follow, the newest game is cheaper than the first.`, tag: [`${ch} of ${F.length}`, 'got cheaper'], sets,
      g: `${ART.franchise(sets[def.slug])}<p class="ig-cap" id="inFrName">${esc(def.name)}, ${def.first.year} to ${def.last.year}</p>`, pre: `<label class="in-pick">Pick a series <select id="inFr">${F.map((f) => `<option value="${esc(f.slug)}"${f === def ? ' selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>` };
    const e = D.expensive.filter((r) => hasArt(r.g)).slice(0, 6);
    L['most-expensive-games'] = { c: 'pap', lead: 'The dearer the game, the bigger the box. Prices are in today’s money.', tag: [w(D.expensive[0].adj), D.expensive[0].g.title], g: ART.shelf(e) };
    const all = desc(D.plats), show = [...new Set([...all.slice(0, 4), ...['ps1', 'gc', 'gb'].map((k) => P[k])])].sort((x, y) => y.adj - x.adj);
    L['prices-by-console'] = { c: 'grn', lead: `The ${esc(all[0].name)}${all[1].adj / all[0].adj > 0.95 ? ', by a whisker' : ''}. These are average game prices in today’s money.`, tag: [w(all[0].adj), `a game on ${all[0].name}`], g: ART.consoles(show) };
    const g = D.genres, lo = g.slice(0, 15).slice(-1)[0];
    L['prices-by-genre'] = { c: 'ink', lead: `${esc(g[0].name)} games, at ${w(g[0].adj)} each in today’s money. ${esc(lo.name)} was the cheapest.`, tag: [w(g[0].adj), g[0].name], g: ART.genres([...g.slice(0, 5), lo], strip) };
    const pb = D.publishers.slice(0, 12);
    L['prices-by-publisher'] = { c: 'pap', lead: `${esc(pb[0].name)}, at ${w(pb[0].adj)} a game in today’s money.`, tag: [w(pb[0].adj), pb[0].name], g: ART.spines(pb) };
    if (D.cd.length >= 3) {
      const gap = D.cdAll.cart.avg - D.cdAll.disc.avg, every = D.cd.every((x) => x.cart > x.disc);
      L['cartridges-vs-discs'] = { c: 'red', lead: gap > 0 ? `Yes${every ? ', every single year' : ''}. ${$(r2(gap))} more on average, at launch prices.` : 'Not in our catalogue.', tag: [(gap > 0 ? '+' : '−') + $(r2(Math.abs(gap))), 'on cartridge'], g: ART.media([{ hw: P.n64.hw, name: 'Cartridge', avg: D.cdAll.cart.avg }, { hw: P.ps1.hw, name: 'Disc', avg: D.cdAll.disc.avg }], D.cd) };
    }
    const gh = G.reduce((x, y) => (y.hours > x.hours ? y : x)), less = m80.hours < Math.min(...G.map((x) => x.hours));
    L['hours-of-work'] = { c: 'sky', lead: less ? 'An $80 game takes less work to buy than a game in any of these older generations.' : `Longest in the ${gh.name} years.`, tag: [h1(gh.hours) + 'h', `${gh.name} games`], g: ART.clocks([...G.map((x) => ({ name: x.name, h: x.hours })), ...D.modern.map((m) => ({ name: m.label, h: m.hours, modern: 1 }))]) };
    const fl = G.reduce((x, y) => (y.under50 < x.under50 ? y : x));
    L['what-50-dollars-bought'] = { c: 'pap', lead: 'How much of the shop you could afford with one note.', tag: [pct(fl.under50), `of ${fl.name} games`], g: ART.notes(G.map((x) => ({ name: x.name, who: x.who, share: x.under50 }))) };
    const ra = D.ratio.map((x) => ({ ...x, key: D.plats.find((p) => p.hw === x.hw).key })), rs = [...new Set([ra[0], ...['ps2', 'nes', 'snes', 'gb'].map((k) => ra.find((x) => x.key === k)).filter(Boolean)])];
    L['games-per-console'] = { c: 'grn', lead: `A ${esc(ra[0].name)} cost as much as ${h1(ra[0].games)} of its games.`, tag: [h1(ra[0].games), `games per ${ra[0].name}`], g: ART.piles(rs) };
    L['cost-of-getting-started'] = { c: 'pap', lead: 'One console and three games, added up at the till.', tag: [w(D.start[0].now), D.start[0].name], g: ART.start(D.start[0], D.start.slice(1, 11)) };
    const gs = G.filter((x) => x.start != null), gb = gs.reduce((x, y) => (y.start < x.start ? y : x)), face = { 8: 'nes', 16: 'snes', 32: 'ps1', 128: 'ps2' };
    gs.forEach((x) => { x.hw = P[face[x.key]].hw; });
    L['most-affordable-generation'] = { c: 'ink', lead: `${gb.who}. ${Math.round(gb.start)} hours of work bought a console and three games.`, tag: [Math.round(gb.start) + 'h', gb.name], g: ART.podium(gs, gb) };
  }
  // The share pictures are photographs of these panels. Each is shown only while it still matches what the panel says.
  const PICS = ctx.pics || {}, hashOf = (s, l) => crypto.createHash('sha1').update([s.q, l.lead, l.g].join('|')).digest('hex').slice(0, 16), hashes = {};
  const plain = (x) => String(x).replace(/<[^>]+>/g, '');
  const sec = (s, i) => {
    const l = L[s.id]; hashes[s.id] = hashOf(s, l);
    const k = PICS[s.id], ok = k && k.hash === hashes[s.id] && artOk(`/art/insights/${s.id}.jpg`), src = `/art/insights/${s.id}.jpg`; s.pic = ok ? { src, w: k.w, h: k.h, alt: `${s.q} ${s.alt}` } : null;
    return `<section class="in-s in-${l.c}" id="${s.id}" aria-labelledby="h-${s.id}"><details${i ? '' : ' open'}>
<summary><div class="in-w"><div><h2 id="h-${s.id}">${esc(s.q)}</h2><p class="in-lead">${l.lead}</p></div><span class="in-tag" aria-hidden="true"><b>${esc(l.tag[0])}</b><small>${esc(l.tag[1])}</small></span><i class="in-chev" aria-hidden="true"></i></div></summary>
<div class="in-w in-open">${l.pre || ''}<div class="in-g">${l.g}</div>
<div class="in-words"><p class="in-a">${s.a}</p>${s.t.filter((x) => x && x.trim()).map((x) => `<p>${x.trim()}</p>`).join('')}</div>
${s.pic ? `<figure class="in-pic"><img src="${src}" width="${k.w}" height="${k.h}" alt="${esc(s.pic.alt)}" loading="lazy" decoding="async"><figcaption>` : '<div class="in-pic">'}<button type="button" class="in-share" data-q="${esc(s.q)}" data-id="${s.id}"${ok ? ` data-pic="${src}"` : ''} aria-label="Share: ${esc(s.q)}">${ok ? 'Share this picture' : 'Share'}</button>${ok ? `<a class="in-save" href="${src}" download="gameflation-${s.id}.jpg">Save it</a></figcaption></figure>` : '</div>'}
<details class="in-num"><summary>See the numbers</summary>${s.table}<p class="gf-note">${s.m}</p></details></div></details></section>`;
  };
  const order = ['prices-over-time', 'prices-by-decade', '80-dollar-games', 'franchise-prices', 'most-expensive-games', 'prices-by-console', 'prices-by-genre', 'prices-by-publisher', 'cartridges-vs-discs', 'hours-of-work', 'what-50-dollars-bought', 'games-per-console', 'cost-of-getting-started', 'most-affordable-generation'];
  const byId = Object.fromEntries(SEC.map((s) => [s.id, s]));
  if (SEC.some((s) => !order.includes(s.id) || !L[s.id])) throw new Error('insights: a section has no place or no picture');
  for (let i = order.length; i--;) if (!byId[order[i]]) order.splice(i, 1);
  const url = '/insights/', trail = [['Home', '/'], ['Insights', url]];
  const about = `Are games getting more expensive? ${order.length} questions about video game prices over time, answered with ${S.n} sourced launch prices from ${S.minYear} to ${S.maxYear}, adjusted for inflation.`;
  const panels = order.map((id, i) => sec(byId[id], i)).join('\n'), shots = order.map((id) => byId[id]).filter((x) => x.pic), cover = PICS.card && PICS.card.hash === hashes['prices-over-time'] && artOk('/art/insights/card.jpg');
  const body = `<div class="in-w in-top">${crumbs(trail)}
<h1>Video game prices over time</h1>
<p class="gf-answer">What games really cost, ${S.minYear} to ${S.maxYear}, and what that is in today’s money. Everything here comes from ${b(S.n)} US launch prices in our catalogue that we can trace to a source.</p>
<p class="in-how">${order.length} questions. Tap one to open it.<button type="button" id="inAll" hidden>Open all</button></p></div>
${panels}
<section class="in-method" id="method" aria-labelledby="h-method"><div class="in-w"><h2 id="h-method">Where the numbers come from</h2>
<div class="in-t"><p>We hold ${S.n} US launch prices. Every one comes from an advert, a magazine, a price list or another source you can check, and those are the ones used here. Games whose launch price we haven’t confirmed are left out. ${S.byStatus['shop-price'] ? `${S.byStatus['shop-price']} of the sourced prices are what one named shop charged, which could be a few dollars under the official price.` : ''}</p>
<p>Today’s money means US prices moved to ${esc(target)} with the official consumer price index. The figures describe the games in our catalogue, which leans towards well-known ones, so they aren’t a survey of every game ever sold. They are launch prices, never what a copy is worth now.</p>
<p>The page rebuilds itself when a price is added or corrected. <a href="/about/methodology/">Full method and sources</a>, or <a href="/games/">look up a game</a>.</p></div></div></section>
<script type="application/json" id="inData">${JSON.stringify({ franchise: L['franchise-prices'].sets }).replace(/</g, '\\u003c')}</script>`;
  const img = (x) => ({ '@type': 'ImageObject', '@id': SITE + url + '#pic-' + x.id, contentUrl: SITE + x.pic.src, url: SITE + x.pic.src, name: x.q, caption: plain(x.a), width: x.pic.w, height: x.pic.h, creditText: 'Gameflation', isPartOf: { '@id': SITE + url } });
  return { html: body, url, trail, title: 'Video game prices over time, adjusted for inflation | Gameflation', desc: about, ids: order, hashes, pics: shots.map((x) => x.pic.src), image: cover ? SITE + '/art/insights/card.jpg' : null, genres: [...D.genres.slice(0, 5), D.genres.slice(0, 15).slice(-1)[0]].map((x) => x.name),
    jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'WebPage', '@id': SITE + url, url: SITE + url, name: 'Video game prices over time, adjusted for inflation', description: about, isPartOf: { '@type': 'WebSite', name: 'Gameflation', url: SITE + '/' }, ...(shots.length ? { image: shots.map((x) => ({ '@id': SITE + url + '#pic-' + x.id })) } : {}), mainEntity: { '@type': 'ItemList', numberOfItems: order.length, itemListElement: order.map((id, i) => ({ '@type': 'ListItem', position: i + 1, name: byId[id].q, url: SITE + url + '#' + id })) } }, ...shots.map(img)] } };
}
const stripSlug = (n) => 'genre-' + n.toLowerCase().replace(/’/g, '').replace(/[^a-z0-9]+/g, '-');
// Covers for a genre's bar: best known first, one per game.
const genreCovers = (D, name, ok) => { const seen = new Set(); return D.home.filter((r) => genreOf(r.g.genre) === name && r.g.art && ok(r.g.art)).sort((a, b) => (b.g.rating || 0) - (a.g.rating || 0) || a.year - b.year).filter((r) => !seen.has(r.g.title) && seen.add(r.g.title)).slice(0, 24).map((r) => r.g.art); };

module.exports = { compute, render, genreOf, pubOf, MIN, stripSlug, genreCovers };
