#!/usr/bin/env node
// Data, search and output checks. Runs after scripts/build.js (also on Netlify); any failure exits 1.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const { loadData, validate } = require('../scripts/validate');
const GF = require('../src/js/gf-core');

const data = loadData();
let passed = 0, failed = 0;
const fails = [];
function t(name, fn) { try { fn(); passed++; } catch (e) { failed++; fails.push(`${name}: ${e.message}`); } }

const v = validate(data); require('../scripts/validate').hideGuesses(data); // the site never shows a guess, so the tests see what visitors see
t('data validation has no errors', () => assert.deepStrictEqual(v.errors, []));

// Same shape the browser gets
const games = data.catalogue.games;
GF.setData({ cpi: data.cpi, wages: data.wages, platforms: data.platforms, games, hardware: data.hardware });
const byId = Object.fromEntries(games.map((g) => [g.id, g]));

// 1. Every canonical title is found, and with its platform filter it comes first.
for (const g of games) {
  t(`lookup ${g.id}`, () => {
    const all = GF.search(g.title).map((x) => x.id);
    assert(all.includes(g.id), `"${g.title}" not found`);
    const sameTitle = games.filter((x) => GF.norm(x.title) === GF.norm(g.title)).length;
    assert(all.indexOf(g.id) < sameTitle, `"${g.title}" ranked ${all.indexOf(g.id) + 1}`);
    assert.strictEqual(GF.search(g.title, { platform: g.platform })[0].id, g.id);
    for (const a of g.aliases || []) assert(GF.search(a).map((x) => x.id).includes(g.id), `alias "${a}" misses ${g.id}`);
  });
}
for (const p of data.platforms) {
  t(`platform filter ${p.key}`, () => assert.strictEqual(GF.search('', { platform: p.key }).length, games.filter((g) => g.platform === p.key).length));
  for (const a of p.aliases) t(`platform alias "${a}"`, () => { const r = GF.search(a); assert(r.length >= games.filter((g) => g.platform === p.key).length * 0.9 && r.slice(0, 5).every((g) => g.platform === p.key), `"${a}" -> ${r.slice(0, 3).map((g) => g.id)}`); });
}
// 2. The brief's named searches
const first = (q) => (GF.search(q)[0] || {}).id;
t('FF7', () => assert.strictEqual(first('FF7'), 'final-fantasy-vii-ps1'));
t('Final Fantasy VII', () => assert.strictEqual(first('Final Fantasy VII'), 'final-fantasy-vii-ps1'));
t('Final Fantasy 7', () => assert.strictEqual(first('Final Fantasy 7'), 'final-fantasy-vii-ps1'));
t('Final Fantasy VII does not return VIII', () => assert(!GF.search('Final Fantasy VII').some((g) => g.id === 'final-fantasy-viii-ps1')));
t('Pokemon without accent', () => assert(GF.search('Pokemon').length >= 6 && GF.search('pokemon red')[0].id === 'pokemon-red-and-blue-game-boy'));
t('Genesis = Mega Drive', () => assert.deepStrictEqual(GF.search('Genesis').map((g) => g.id).sort(), GF.search('Mega Drive').map((g) => g.id).sort()));
t('Tetris NES and Game Boy kept distinct', () => { const r = GF.search('Tetris').slice(0, 2).map((g) => g.id).sort(); assert.deepStrictEqual(r, ['tetris-game-boy', 'tetris-nes']); });
t('no-results suggestions', () => assert(GF.suggest('Finl Fantsy').length > 0 && GF.search('xyzzq').length === 0));

// 3. Calculation
t('CPI worked example from the brief ($49.99, 1997 -> June 2026 = $104.01)', () => {
  const save = data.cpi.USD.target; data.cpi.USD.target = { period: 'June 2026', value: 333.952 };
  try { assert.strictEqual(GF.adjust(49.99, 'USD', 1997).exact.toFixed(2), '104.01'); } finally { data.cpi.USD.target = save; }
});
t('missing index year gives no figure (UK 1985)', () => assert.strictEqual(GF.adjust(19.99, 'GBP', 1985), null));
t('missing wage year gives no figure (no 2009 fallback)', () => { assert.strictEqual(GF.hours(59.99, 'USD', 2014), null); assert.strictEqual(GF.hours(39.99, 'GBP', 1995), null); });
t('missing amount never calculates as zero', () => { assert.strictEqual(GF.adjust(null, 'USD', 1990), null); assert.strictEqual(GF.hours(null, 'USD', 1990), null); });
t('Chrono Trigger: no UK SNES release', () => { const r = GF.release(byId['chrono-trigger-snes'], 'GBP'); assert.strictEqual(r.status, 'not-released'); assert.strictEqual(r.amount, null); });
t('Zelda: territories and evidence', () => { const g = byId['the-legend-of-zelda-nes']; assert.strictEqual(GF.release(g, 'USD').date, '1987-08-22'); assert.strictEqual(GF.release(g, 'JPY').date, '1986-02-21'); const uk = GF.release(g, 'GBP'); assert.strictEqual(uk.status, 'documented'); assert(uk.evidence); });
t('no Verified/Documented price without evidence', () => games.forEach((g) => g.releases.forEach((r) => { if (['verified', 'documented', 'shop-price'].includes(r.status)) assert(r.evidence, g.id); if (r.status === 'shop-price') assert(/^shop /.test(r.sourceType), g.id); })));

// 4. Built output
const exists = (u) => { let f = path.join(DIST, decodeURI(u.split('#')[0].split('?')[0])); if (u.endsWith('/') || !path.extname(f)) f = path.join(f, 'index.html'); return fs.existsSync(f); };
if (fs.existsSync(path.join(DIST, 'index.html'))) {
  const home = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  t('homepage tabs and console panels are not nested in each other (a missing </div> hides everything after it)', () => {
    const at = {}; let depth = 0;
    const html = home.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '');
    for (const m of html.matchAll(/<div\b[^>]*>|<\/div>/g)) {
      if (m[0] === '</div>') { depth--; continue; }
      const id = (m[0].match(/id="(consolePanel-[^"]+|[a-zA-Z]+Tab)"/) || [])[1];
      if (id) at[id] = depth;
      depth++;
    }
    const tabs = Object.keys(at).filter((k) => /Tab$/.test(k)), panels = Object.keys(at).filter((k) => /^consolePanel-/.test(k));
    assert(tabs.length >= 6 && panels.length >= 14, 'tabs or panels missing');
    assert.deepStrictEqual(tabs.filter((k) => at[k] !== at.gamesTab), []);
    assert.deepStrictEqual(panels.filter((k) => at[k] !== at.byConsoleTab + 1), []);
  });
  t('homepage counts agree', () => {
    assert(!/500\+|over 500/.test(home), 'stale 500+ claim');
    assert(home.includes(`id="heroGames">${games.length}<`), 'hero count');
    assert((home.match(new RegExp(`\\b${games.length} classic`, 'g')) || []).length >= 3, 'meta descriptions');
  });
  t('no LIVE label, no fixed multipliers', () => { assert(!/🟢 LIVE/.test(home)); assert(!/inflationUSD|hourlyUS|adj2025|\*1\.01/.test(home)); });
  t('art paths relative, not encoded', () => { assert(!/https?:\/\/[^"']*netlify\.app\/art/.test(home)); assert(!/encodeURIComponent\([^)]*(art|driveFile)/.test(home)); });
  const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>https:\/\/gameflation\.com([^<]*)<\/loc>/g)].map((m) => m[1]);
  const yearSet = [...new Set(games.map((g) => g.year))];
  const pairs = locs.filter((u) => /^\/compare\/[^/]+\/$/.test(u));
  // home + games + console hubs + franchises + 4 indexes/methodology + year hubs + years index + 3 tools + match-ups
  // + /handhelds/ + one page per console or handheld without a library hub
  const hwPages = data.hardware.filter((h) => !data.platforms.some((p) => p.console === h.id)).length;
  const giftPages = fs.readdirSync(path.join(DIST, 'retro-store')).filter((d) => /-gifts$/.test(d)).length;
  t('gift pages by franchise: at least ten, each with cards, photos-first FAQ data, a link back to the store and no price figure', () => {
    assert(giftPages >= 10, 'gift pages are missing');
    for (const d of fs.readdirSync(path.join(DIST, 'retro-store')).filter((x) => /-gifts$/.test(x))) {
      const h = fs.readFileSync(path.join(DIST, 'retro-store', d, 'index.html'), 'utf8');
      assert((h.match(/<li class="rs-c"/g) || []).length >= 5, d + ' has too few gifts'); assert(/"@type":"FAQPage"/.test(h) && /"@type":"ItemList"/.test(h), d + ' has no structured data');
      assert(/href="\/retro-store\/"/.test(h) && /data-save=/.test(h), d + ' lacks the store link or Wishlist hearts');
      assert(!/[$£]\d+\.\d\d/.test(h.replace(/<script[\s\S]*?<\/script>/g, '')), d + ' shows a price figure');
    }
    assert(/Gifts by franchise/.test(fs.readFileSync(path.join(DIST, 'retro-store', 'index.html'), 'utf8')), 'the store does not link to the gift pages');
  });
  t('sitemap lists every game, console, handheld, franchise, year, tool and match-up page', () => assert.strictEqual(locs.length, 1 + games.length + data.platforms.length + data.franchises.length + 4 + yearSet.length + 1 + 3 + pairs.length + 1 + hwPages + 1 + giftPages + 1 + 24)); // + 24: the gift planner, six pages in four languages. + 1: Insights. + 1: retro store, plus its gift pages by franchise
  // ---------- Gamer Gift Planner ----------
  {
    const PL = require('../src/js/gf-planner.js'), G = require('../data/planner/gifts.json'), LG = ['en', 'de', 'fr', 'es'].map((l) => require('../data/planner/' + l + '.js'));
    const urls = LG.flatMap((L) => ['', ...G.events.map((e) => L.slugs[e] + '/')].map((x) => L.base + x)), read = (u) => fs.readFileSync(path.join(DIST, u, 'index.html'), 'utf8');
    t('planner: right Father\'s Day per country', () => { const on = (l, y) => PL.iso(PL.rule('fathers-day', l, y)); assert.deepStrictEqual([on('en', 2027), on('de', 2027), on('fr', 2027), on('es', 2027), on('de', 2026), on('en', 2026)], ['2027-06-20', '2027-05-06', '2027-06-20', '2027-03-19', '2026-05-14', '2026-06-21']); assert.strictEqual(PL.iso(PL.next('valentines', 'en', new Date(2027, 1, 14))), '2027-02-14'); assert.strictEqual(PL.iso(PL.next('valentines', 'en', new Date(2027, 1, 15))), '2028-02-14'); });
    for (const L of LG) t(`planner ${L.lang}: every mix of answers gives a main gift, an extra and a free idea`, () => {
      const data = JSON.parse(read(L.base).match(/id="gpData">([\s\S]*?)<\/script>/)[1]);
      for (const ev of G.events) for (const fan of Object.keys(L.ui.fan)) for (const kind of Object.keys(L.ui.kind)) for (const time of Object.keys(ev === 'fathers-day' ? L.ui.from : L.ui.time)) for (const band of 'abcd') for (const left of [null, 3, 60]) {
        const a = { ev, fan, kind, time, band }, m = PL.rank(data.gifts, a, 'main', left), x = PL.rank(data.gifts, a, 'extra', left), f = PL.rankFree(G.free, a), id = JSON.stringify(a);
        assert(m.length > 1 && x.length > 1 && f.length, id); assert(m.every((g) => g.b <= band) && x.every((g) => g.b === 'a'), id); assert(left !== 3 || !m[0].h, id); assert([fan, 'any'].includes(m[0].f) || fan === 'any', id);
      }
    });
    for (const u of urls) t(`planner page ${u}`, () => {
      const h = read(u), L = LG.find((x) => u.startsWith(x.base)); assert(h.includes(`<html lang="${L.lang}">`)); assert.strictEqual((h.match(/rel="alternate" hreflang=/g) || []).length, 5);
      for (const m of h.matchAll(/rel="alternate" hreflang="[^"]+" href="https:\/\/gameflation\.com([^"]+)"/g)) assert(urls.includes(m[1]), m[1]);
      for (const m of h.matchAll(/https:\/\/www\.amazon\.[^"\\ ]+/g)) assert(/^https:\/\/www\.amazon\.com\/.*tag=gameflation-20/.test(m[0]), m[0]);
      assert(h.includes(L.ui.disclosure.replace(/'/g, '&#39;')) || h.includes(L.ui.disclosure)); assert(!/undefined|\{[ntue]\}<|NaN/.test(h.slice(h.indexOf('<main'), h.indexOf('id="gpData"'))));
    });
  }
  // ---------- Insights ----------
  {
    const IP = require('../scripts/insights-page'), I = IP.compute({ GF, GAMES: games, HW: data.hardware, PLAT: Object.fromEntries(data.platforms.map((p) => [p.key, p])), franchises: data.franchises });
    const ih = fs.readFileSync(path.join(DIST, 'insights', 'index.html'), 'utf8'), home = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8'), sets = JSON.parse(ih.match(/id="inData">([\s\S]*?)<\/script>/)[1]).franchise;
    const text = ih.slice(ih.indexOf('<main'), ih.indexOf('id="inData"')), ids = [...text.matchAll(/<section class="in-s [^"]+" id="([^"]+)"/g)].map((m) => m[1]);
    const panel = (id) => text.slice(text.indexOf(`id="${id}"`), text.indexOf('</section>', text.indexOf(`id="${id}"`))), art = (id) => { const p = panel(id); return p.slice(p.indexOf('<div class="in-g">'), p.indexOf('<div class="in-words">')); };
    const sourced = games.map((g) => GF.priceFacts(g, 'USD')).filter((f) => f.amount != null && f.adjusted && ['verified', 'documented', 'shop-price'].includes(f.status));
    t('insights: one question per section, each with its own answer, chart, table, method note and share link', () => {
      assert.strictEqual(ids.length, 14); assert.strictEqual(new Set(ids).size, 14);
      for (const id of ids) { for (const x of ['<details', '<summary>', '<h2', 'class="in-lead"', 'class="in-tag"', '<div class="in-g">', 'class="in-a"', '<table', 'class="gf-note"', 'class="in-share"']) assert(panel(id).includes(x), id + ' lacks ' + x); assert(art(id).length > 300, id + ' has no picture'); }
      assert.strictEqual((text.match(/<h1/g) || []).length, 1); assert.strictEqual((text.match(/<details open>/g) || []).length, 1, 'one panel open to start with');
      assert(!/<canvas|chart\.js/i.test(ih)); assert.strictEqual(Object.keys(sets).length, I.fr.length);
    });
    t('insights: every question has its own picture file, described, in the sitemap and the structured data, and drawn from the current figures', () => {
      const reg = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/insights-graphics.json'), 'utf8')).graphics, sm = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8'), ld = JSON.parse(ih.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
      for (const id of ids) { const u = `/art/insights/${id}.jpg`; if (!panel(id).includes(`<img src="${u}"`)) { assert(!sm.includes(u), id); continue; } assert(fs.existsSync(path.join(DIST, u)) && reg[id], id); assert((panel(id).match(new RegExp(`${u}" width="\\d+" height="\\d+" alt="([^"]+)"`)) || ['', ''])[1].length > 40, id + ' alt'); assert(sm.includes(`<image:loc>https://gameflation.com${u}</image:loc>`), id); assert(ld.some((x) => x['@type'] === 'ImageObject' && x.contentUrl === 'https://gameflation.com' + u), id); }
    });
    t('insights: no broken figures in the text', () => assert(!/NaN|undefined|null|Infinity|\$\{|\$-|>\s*hours</.test(text.replace(/aria-label="[^"]*"/g, ''))));
    t('insights: only sourced prices are counted, and the count shown is right', () => { assert.strictEqual(I.S.n, sourced.length); assert(text.includes(`<b>${sourced.length}</b> US launch prices`)); assert(I.rows.every((r) => r.status !== 'estimated')); });
    t('insights: averages, medians and adjusted prices match a separate sum from the catalogue', () => {
      const y94 = sourced.filter((f) => f.year === 1994), a = y94.reduce((s, f) => s + f.amount, 0) / y94.length, j = y94.reduce((s, f) => s + f.amount * data.cpi.USD.target.value / data.cpi.USD.annual['1994'], 0) / y94.length, got = I.years.find((y) => y.year === 1994);
      assert(Math.abs(got.avg - a) < 1e-9 && Math.abs(got.adj - j) < 1e-6 && got.n === y94.length);
      const srt = y94.map((f) => f.amount).sort((p, q) => p - q), mid = srt.length % 2 ? srt[(srt.length - 1) / 2] : (srt[srt.length / 2 - 1] + srt[srt.length / 2]) / 2; assert(Math.abs(got.median - mid) < 1e-9);
      const s = I.start.find((x) => x.key === 'snes'); assert(Math.abs(s.then - (199 + 3 * s.game)) < 1e-9);
      assert(Math.abs(I.modern.find((m) => m.id === 'mario-kart-world').hours - 79.99 / 31.35) < 1e-9);
    });
    t('insights: the picture, the table and the sentence give the same figure', () => {
      const d = (v) => '$' + Math.round(v).toLocaleString('en-US'), nums = (id) => art(id).replace(/<[^>]+>/g, ' ');
      const words = (id) => panel(id).replace(art(id), ''), both = (id, v) => { assert(nums(id).includes(v), `${id}: ${v} not in the picture`); assert(words(id).includes(v), `${id}: ${v} not in the text or table`); };
      I.decades.forEach((x) => both('prices-by-decade', d(x.adj))); I.expensive.slice(0, 6).forEach((x) => both('most-expensive-games', d(x.adj))); both('prices-by-console', d(Math.max(...I.plats.map((x) => x.adj)))); I.genres.slice(0, 5).forEach((x) => both('prices-by-genre', d(x.adj))); I.publishers.slice(0, 12).forEach((x) => both('prices-by-publisher', d(x.adj)));
      I.start.slice(0, 11).forEach((x) => both('cost-of-getting-started', d(x.now))); I.gens.forEach((x) => { both('hours-of-work', x.hours.toFixed(1)); both('what-50-dollars-bought', Math.round(x.under50 * 100) + '%'); both('most-affordable-generation', String(Math.round(x.start))); });
      const over = Math.round(I.rows.filter((r) => r.adj > I.modern.find((m) => m.id === 'mario-kart-world').adj).length / I.S.n * 100); assert.strictEqual((art('80-dollar-games').match(/opacity="\.28"/g) || []).length, 100 - over); assert(panel('80-dollar-games').includes(`<b>${over}%</b>`));
      const tb = panel('franchise-prices'); for (const k of Object.keys(sets)) { const at = tb.indexOf(`/franchises/${k}/">`, tb.indexOf('<table')), row = tb.slice(at, tb.indexOf('</tr>', at)), p = sets[k].p; assert(row.includes(`<td>${d(p[0][1])}</td>`) && row.includes(`<td>${d(p[p.length - 1][1])}</td>`), k + ': the picture and the table differ'); }
    });
    t('insights: small samples stay out', () => { assert(I.genres.every((g) => g.n >= 8) && I.publishers.every((p) => p.n >= 8) && I.years.every((y) => y.n >= 7) && I.cd.every((x) => x.cn >= 4 && x.dn >= 4) && I.start.every((x) => x.n >= 5)); });
    t('insights: no gift or affiliate links', () => assert(!/retro-store|amazon\.|sponsored|etsy\./.test(text)));
    t('insights: its own links and anchors all work', () => { const bad = [...text.matchAll(/href="(\/[^"#]*)(#[^"]*)?"/g)].map((m) => m[1]).filter((u) => !exists(u)); assert.deepStrictEqual(bad, []); [...text.matchAll(/href="#([^"]+)"/g)].forEach((m) => assert(text.includes(`id="${m[1]}"`), m[1])); });
    t('links to Insights sections from other pages point at sections that exist', () => { const back = {}; for (const u of locs) { if (u === '/insights/' || u.startsWith('/retro-store/')) continue; const h = fs.readFileSync(path.join(DIST, u, 'index.html'), 'utf8'); for (const m of h.matchAll(/\/insights\/#([a-z0-9-]+)/g)) { assert(ids.includes(m[1]), u + ' -> ' + m[1]); back[m[1]] = 1; } } assert(Object.keys(back).length >= 7, Object.keys(back).join()); });
    t('Charts became Insights in both menus, and the old address leads there', () => {
      for (const h of [ih, home]) { assert(/href="\/insights\/"[^>]*>Insights</.test(h)); assert(!/>Charts</.test(h)); assert(h.indexOf('>Franchises<') < h.indexOf('>Insights<') && h.indexOf('>Insights<') < h.indexOf('>Fun facts<')); }
      assert(!/id="chartsTab"|initFunCharts/.test(home)); assert(/tab=charts.*location\.replace\("\/insights\/"\)/.test(home));
      const toml = fs.readFileSync(path.join(__dirname, '..', 'netlify.toml'), 'utf8'); assert(/query = \{tab = "charts"\}\s+to = "\/insights\/"/.test(toml));
    });
  }
  t('no page is larger than the 2 MB of HTML Googlebot reads', () => {
    const big = []; (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.html$/.test(f.name) && fs.statSync(p).size > 2050000) big.push(p + ' ' + fs.statSync(p).size); } })(DIST);
    assert.deepStrictEqual(big, []);
  });
  t('retro store: every gift has a card, a sponsored link and no price figure', () => {
    const st = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/store.json'), 'utf8')), h = fs.readFileSync(path.join(DIST, 'retro-store', 'index.html'), 'utf8');
    assert.strictEqual((h.match(/<li class="rs-c"/g) || []).length, st.items.length);
    const aff = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/affiliate.json'), 'utf8'));
    assert.strictEqual((h.match(/rel="(sponsored )?nofollow noopener"/g) || []).length, st.items.length);
    // no tracking ID is configured until the owner supplies one, and then no link may carry any other
    const tags = [...h.matchAll(/[?&]tag=([^"&]+)/g)].map((m) => m[1]);
    const usTag = ((aff.amazon || {}).US || {}).tag, ukTag = ((aff.amazon || {}).UK || {}).tag;
    if (!usTag && !ukTag) { assert.strictEqual(tags.length, 0, 'a tracking ID appears with none configured'); assert(!/Amazon Associate/.test(h), 'claims Associates membership with no tracking ID'); }
    else assert(tags.every((x) => [usTag, ukTag].filter(Boolean).map(encodeURIComponent).includes(x)));
    const orig = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/store-original-ids.json'), 'utf8')), ids = new Set(st.items.map((i) => i.id));
    assert.strictEqual(orig.length, 52); // Simon removed on the owner's say-so, 29 Dec orig.forEach((id) => assert(ids.has(id), 'original gift removed: ' + id));
    const asins = st.items.map((i) => i.asin).filter(Boolean), urls = st.items.map((i) => i.url).filter(Boolean), names = st.items.map((i) => i.name.toLowerCase());
    assert.strictEqual(new Set(asins).size, asins.length, 'duplicate ASIN'); assert.strictEqual(new Set(urls).size, urls.length, 'duplicate url'); assert.strictEqual(new Set(names).size, names.length, 'duplicate gift name');
    const links = [...h.matchAll(/<li class="rs-c"[^>]*><a href="([^"]+)"/g)].map((m) => m[1]);
    links.forEach((u) => assert(/^https:\/\/(www\.amazon\.com|www\.etsy\.com)\//.test(u.replace(/&amp;/g, '&')) || st.items.some((i) => i.url === u), 'unexpected shop link ' + u));
    const games = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/catalogue.json'), 'utf8')).games.map((g) => g.id));
    st.items.forEach((i) => (i.games || []).forEach((g) => assert(games.has(g), i.id + ' points at a game that is not in the catalogue: ' + g)));
    assert.strictEqual(new Set(st.items.map((i) => i.id)).size, st.items.length);
    const cards = h.split('<ul class="rs-grid">').slice(1).map((x) => x.split('</ul>')[0]).join('').replace(/<span class="rs-band">[^<]*<\/span>/g, '');
    assert(!/[$£]\d/.test(cards.replace(/<[^>]+>/g, ' ')), 'a price figure appears on a card');
    assert((h.match(/<h1[ >]/g) || []).length === 1);
  });
  t('store: every button names the shop it really opens, and no Amazon tracking ID is on another shop', () => {
    const h = fs.readFileSync(path.join(DIST, 'retro-store', 'index.html'), 'utf8'), bad = [];
    for (const m of h.matchAll(/<li class="rs-c"[^>]*data-shop="([^"]+)"[^>]*data-kind="([^"]+)"[^>]*>.*?<a href="([^"]+)"[^>]*data-gid="([^"]+)".*?<span class="rs-btn">([^<]+)</g)) {
      const [, shop, kind, href, id, label] = m, host = new URL(href.replace(/&amp;/g, '&')).hostname, amazon = /(^|\.)amazon\./.test(host);
      if ((shop === 'amazon') !== amazon) bad.push(id + ': labelled ' + shop + ' but goes to ' + host);
      if (!amazon && /[?&]tag=/.test(href)) bad.push(id + ': Amazon tag on ' + host);
      if (/Amazon/.test(label) !== amazon) bad.push(id + ': button says "' + label.trim() + '" for ' + host);
      if ((kind === 'direct') !== /^View /.test(label.trim())) bad.push(id + ': ' + kind + ' link with button "' + label.trim() + '"');
      if (amazon && (kind === 'direct') !== /\/dp\/[A-Z0-9]{10}/.test(href)) bad.push(id + ': kind ' + kind + ' does not match ' + href);
    }
    assert.deepStrictEqual(bad, []);
    assert(!/See it on/.test(h), 'an old "See it on" button is still on the page');
  });
  t('store: no section heading promises a price its cards do not have, and every gift has a valid age guide', () => {
    const h = fs.readFileSync(path.join(DIST, 'retro-store', 'index.html'), 'utf8');
    for (const sec of h.split('<section class="cx-era rs-sec">').slice(1)) {
      const head = (sec.match(/<h2 class="rs-h">([^<]+)</) || [])[1] || '', m = head.match(/under \$(\d+)/i);
      if (m) assert(!/data-band="[bcd]"/.test(sec.split('</section>')[0]), 'section "' + head + '" holds gifts from a higher budget band');
    }
    const ages = [...h.matchAll(/data-age="([^"]*)"/g)].map((m) => m[1]);
    assert(ages.length > 300 && ages.every((a) => a && a.split('|').every((x) => ['kids', 'teen', 'adult'].includes(x))), 'a gift has no age guide');
    assert(ages.some((a) => a.includes('kids')) && /id="rsAge"/.test(h), 'the age filter is missing');
  });
  t('store search: spelling, accents, plurals and console names all find the same gifts', () => {
    const S = require('../src/js/gf-store.js'), st = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/store.json'), 'utf8')), arr = (v) => (v == null ? [] : [].concat(v));
    const docs = st.items.map((it) => ({ id: it.id, name: S.tokens(it.name + ' ' + it.maker), tok: S.tokens([it.name, it.maker, it.why, it.search, it.type, arr(it.franchise).join(' '), arr(it.console).join(' ')].join(' ')), fr: arr(it.franchise) }));
    const find = (q) => { const pq = S.parseQuery(q); return docs.filter((d) => S.score(d, pq) > 0).map((d) => d.id).sort(); };
    for (const [p, q] of [['pokemon', 'Pokémon'], ['pokeball', 'Poké Ball'], ['gameboy', 'Game Boy'], ['playstation', 'PlayStation'], ['megadrive', 'Mega Drive'], ['genesis', 'mega drive'], ['n64', 'Nintendo 64'], ['snes', 'Super Nintendo'], ['mug', 'mugs'], ['heat changing mug', 'heat-change mug']]) {
      const a = find(p), b = find(q); assert(a.length > 0, 'nothing found for ' + p); assert.deepStrictEqual(a, b, p + ' and ' + q + ' return different gifts');
    }
    assert(find('pokemon').length >= 30 && find('pokemon mug').length >= 1 && find('zzzqq').length === 0);
    const vocab = {}; docs.forEach((d) => d.tok.forEach((t) => { vocab[t] = (vocab[t] || 0) + 1; }));
    const fuzzy = (q) => { const pq = S.respell(S.parseQuery(q), vocab); return docs.filter((d) => S.score(d, pq) > 0).length; };
    for (const [bad, good] of [['amibo', 'amiibo'], ['ammibos', 'amiibo'], ['amiboo', 'amiibo'], ['funco pop', 'funko'], ['pikachoo', 'pikachu'], ['zleda', 'zelda'], ['castelvania', 'castlevania'], ['metriod', 'metroid'], ['kirbey', 'kirby']]) {
      assert(fuzzy(good) > 0, 'nothing for ' + good); assert.strictEqual(fuzzy(bad), fuzzy(good), 'misspelling "' + bad + '" does not find what "' + good + '" finds');
    }
    assert(fuzzy('amiibo') >= 200, 'the amiibo range is missing'); assert.strictEqual(fuzzy('zzzqq'), 0);
    const pq = S.parseQuery('Pokémon gifts under $25 for kids'); assert.deepStrictEqual(pq.bands, ['a']); assert.strictEqual(pq.age, 'kids'); assert.deepStrictEqual(pq.words.map((w) => w.w), ['pokemon']);
    assert.strictEqual(S.parseQuery('pikachu').chars[0].fr, 'Pokémon'); assert.strictEqual(S.parseQuery('mario stocking fillers').stocking, true);
  });
  t('wishlist page: built, not indexed, carries every gift with its real shop link and no personal data in the share format', () => {
    const h = fs.readFileSync(path.join(DIST, 'retro-store', 'wishlist', 'index.html'), 'utf8'), st = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/store.json'), 'utf8'));
    assert(/<meta name="robots" content="noindex/.test(h), 'the wishlist page can be indexed');
    const d = JSON.parse(h.match(/window\.GF_WL=(\{.*?\});<\/script>/s)[1]);
    assert.strictEqual(Object.keys(d.gifts).length, st.items.length);
    for (const [id, g] of Object.entries(d.gifts)) { assert(/^[a-z0-9-]{1,80}$/.test(id), 'gift id is not link-safe: ' + id); assert(/^https:\/\//.test(g.h) && g.n && g.l, 'wishlist entry incomplete: ' + id); assert(/Amazon/.test(g.l) === /(^|\.)amazon\./.test(new URL(g.h).hostname), 'wishlist label does not match shop: ' + id); }
    assert(Object.keys(d.art).length >= 10 && Object.values(d.art).every((l) => l.every((a) => fs.existsSync(path.join(__dirname, '..', decodeURI(a.src))))), 'wishlist cover art is missing');
    assert(!locs.includes('https://gameflation.com/retro-store/wishlist/'), 'the wishlist page is in the sitemap');
    const js = fs.readFileSync(path.join(DIST, 'assets', 'gf-wishlist.js'), 'utf8'); assert(/#w=/.test(js) && !/tag=/.test(js), 'the share link format changed or carries tracking');
  });
  t('gift picks: two or three relevant gifts, never an empty section, and the homepage links to the store', () => {
    const st = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/store.json'), 'utf8')), by = Object.fromEntries(st.items.map((i) => [i.id, i]));
    const read = (u) => fs.readFileSync(path.join(DIST, u, 'index.html'), 'utf8');
    const picks = (h) => { const m = h.match(/<section class="rs-rec[^"]*"[\s\S]*?<\/section>/); return m ? [...m[0].matchAll(/data-gid="([^"]+)"[^>]*data-w="rec"/g)].map((x) => by[x[1]]) : null; };
    let withPicks = 0;
    for (const g of games) { const h = read('games/' + g.id), p = picks(h); assert.strictEqual((h.match(/class="rs-rec[^"]*"/g) || []).length, p ? 1 : 0); if (!p) continue; withPicks++; assert(p.length >= 2 && p.length <= 12 && p.every(Boolean) && new Set(p).size === p.length, g.id); assert(p.slice(3).every((x) => x.img), g.id + ': a gift without a photo in the slider'); assert.strictEqual(h.includes('class="rs-arr"'), p.length > 3, g.id); assert(h.indexOf('class="rs-rec') > h.indexOf('class="gf-answer"'), g.id + ': gifts sit above the price answer'); }
    assert(withPicks > 300, 'only ' + withPicks + ' game pages carry gift picks');
    const fr = (u) => picks(read(u)).map((i) => [].concat(i.franchise || []));
    assert(fr('games/the-legend-of-zelda-ocarina-of-time-n64').every((f) => f.includes('Zelda')));
    assert(fr('games/tetris-game-boy').slice(0, 2).every((f) => f.includes('Tetris')));
    assert(fr('franchises/sonic-the-hedgehog').every((f) => f.includes('Sonic')));
    const home = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
    assert((home.match(/href="\/retro-store\/"/g) || []).length >= 2, 'homepage does not link to the store from the menu and the phone menu');
  });
  t('every console and handheld has exactly one canonical page in the sitemap', () => { const urls = data.hardware.map((h) => GF.hwUrl(h)); assert.strictEqual(new Set(urls).size, urls.length); urls.forEach((u) => assert(locs.includes(u), u)); });
  t('a year hub for every release year', () => yearSet.forEach((y) => { const h = fs.readFileSync(path.join(DIST, 'years', String(y), 'index.html'), 'utf8'); assert.strictEqual((h.match(/<a [^>]*href="\/games\/[^"]+\/"/g) || []).length, games.filter((g) => g.year === y).length, String(y)); }));
  t('game pages use the Magazine look: platform strip, price panel that matches the answer, highlighted row, and no invented figures', () => {
    const css = fs.readFileSync(path.join(DIST, 'assets/pages.css'), 'utf8'); assert(css.includes('.mg-panel{'));
    for (const g of games) {
      const h = fs.readFileSync(path.join(DIST, 'games', g.id, 'index.html'), 'utf8'), ans = h.match(/<h2 class="gf-q">[^<]*<\/h2>\s*<div class="mg-answer"><p class="gf-answer">([\s\S]*?)<\/p>/), pan = (h.match(/<div class="mg-panel">[\s\S]*?<\/div>(?=<\/div>(?:<p class="gf-note">|\s*<p class="gf-actions">))/) || [''])[0];
      assert(ans, g.id + ': the answer is not straight after the question'); assert(/class="mg-tag" style="--t:#[0-9A-F]{6}"/i.test(h), g.id + ' strip'); assert(/gf-art" style="aspect-ratio:\d+\/\d+"/.test(h), g.id + ' cover shape');
      assert.strictEqual(!!pan, !/We haven’t confirmed/.test(ans[1]), g.id + ' panel'); assert.strictEqual((h.match(/<tr class="mg-on">/g) || []).length, pan ? 1 : 0, g.id + ' row'); if (!pan) continue;
      assert(!/NaN|undefined|Infinity|null/.test(pan), g.id); const price = pan.match(/<strong>([^<]+)<\/strong>/g).map((x) => x.replace(/<[^>]+>/g, '')); price.forEach((x) => assert(ans[1].includes(x), `${g.id}: ${x} is not in the answer`));
      const c = { $: 'USD', '£': 'GBP', '¥': 'JPY' }[price[0][0]], f = GF.priceFacts(g, c), w = [...pan.matchAll(/width:([\d.]+)%/g)].map((m) => +m[1]);
      assert.strictEqual(price.length, f.adjusted ? 2 : 1, g.id); assert.strictEqual(/ hours<\/b>/.test(pan), !!f.hours, g.id + ' hours');
      if (f.adjusted) { const pct = (f.adjusted.exact / f.amount - 1) * 100; assert(pan.includes(`${Math.abs(pct).toFixed(1)}%</b> inflation since ${f.year}`), g.id + ' inflation'); assert(Math.abs(w[0] / w[1] - f.amount / f.adjusted.exact) < 0.001 && Math.max(...w) === 100, g.id + ' bars'); }
      assert.strictEqual(/typical launch price/.test(pan), f.status === 'estimated' && !f.observedLater, g.id + ' label'); assert.strictEqual(/earliest price found/.test(pan), !!f.observedLater, g.id + ' label');
    }
  });
  t('versus graphics: every one shown exists in both sizes, says what the page says, and is the share picture', () => {
    const drawn = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/versus-graphics.json'), 'utf8')).graphics;
    pairs.forEach((u) => {
      const h = fs.readFileSync(path.join(DIST, u, 'index.html'), 'utf8'), slug = u.split('/').filter(Boolean).pop();
      if (!h.includes('class="vs-fig"')) return; // out of date: hidden by the build until redrawn
      const d = drawn[slug], answer = (h.match(/class="gf-answer">([\s\S]*?)<\/p>/) || [])[1];
      ['', '-small'].forEach((x) => assert(fs.existsSync(path.join(DIST, `art/versus/${slug}${x}.jpg`)), slug + x));
      [d.a.now, d.b.now, d.a.then, d.b.then].forEach((m) => assert(answer.replace(/ class="now"/g, '').includes(`<b>${m}</b>`), `${slug}: ${m}`));
      assert(h.includes(`property="og:image" content="https://gameflation.com/art/versus/${slug}.jpg"`), slug + ' share picture');
    });
  });
  t('console match-ups: at least 10, both sides priced', () => { assert(pairs.length >= 10); pairs.forEach((u) => { const h = fs.readFileSync(path.join(DIST, u, 'index.html'), 'utf8'); assert(/class="gf-answer"/.test(h) && !/NaN|undefined|N\/A|>null</.test(h.replace(/<script[\s\S]*?<\/script>/g, '')), u); }); });
  t('tools: calculator, compare and childhood pages carry their scripts and a no-JavaScript note', () => {
    for (const [u, id] of [['video-game-inflation-calculator', 'calcAmount'], ['compare', 'cmpA'], ['what-did-your-childhood-cost', 'kidAdd']]) {
      const h = fs.readFileSync(path.join(DIST, u, 'index.html'), 'utf8');
      assert(h.includes(`id="${id}"`) && h.includes('/assets/gf-tools.js') && h.includes('<noscript>'), u);
    }
    assert(fs.readFileSync(path.join(DIST, 'assets/gf-data.js'), 'utf8').startsWith('const GF_DATA='));
  });
  t('calculator table reproduces the site calculation', () => { const h = fs.readFileSync(path.join(DIST, 'video-game-inflation-calculator/index.html'), 'utf8'); assert(h.includes(`<td>${GF.fmtMoney(GF.adjust(49.99, 'USD', 1997).value, 'USD')}</td>`)); });
  t('old whole-site copy under /art/ is gone', () => assert(!fs.existsSync(path.join(DIST, 'art/index.html'))));
  t('homepage has one h1 and no hidden text block', () => { assert.strictEqual((home.match(/<h1[\s>]/g) || []).length, 1); assert(!/clip:rect\(0,0,0,0\);white-space:nowrap" aria-hidden/.test(home)); });
  t('franchise pages: every game has a description, and every series that should open with its first game does', () => {
    const bare = [];
    for (const f of data.franchises) { const h = fs.readFileSync(path.join(DIST, 'franchises', f.slug, 'index.html'), 'utf8'); h.split('<li class="fx-g">').slice(1).forEach((c, i) => { if (!/class="fx-g-story"|class="fx-g-fact"/.test(c)) bare.push(`${f.slug}: ${f.games[i].title}`); }); }
    assert.deepStrictEqual(bare, []);
    const first = (s) => data.franchises.find((f) => f.slug === s).games[0];
    assert.strictEqual(first('street-fighter').year, 1987); assert.strictEqual(first('fire-emblem').year, 1990);
  });
  t('franchise cards: one block of text each, and no two paragraphs on a card tell the same story', () => {
    const STOP = new Set('with from that this they their them were have been which when into would could first game games than then also only after before made make more most other some what there about over'.split(' ')), bad = [];
    const words = (x) => new Set((x.replace(/<[^>]+>/g, ' ').toLowerCase().match(/[a-z0-9']{4,}/g) || []).filter((w) => !STOP.has(w)));
    for (const f of data.franchises) { const h = fs.readFileSync(path.join(DIST, 'franchises', f.slug, 'index.html'), 'utf8');
      h.split('<li class="fx-g">').slice(1).forEach((c, i) => { c = c.split('</li>')[0]; const p = (c.match(/<p class="fx-g-story">[\s\S]*?<\/p>/g) || []);
        if (/fx-g-fact/.test(c) || p.length > 2) bad.push(`${f.slug}: ${f.games[i].title} has stacked blocks`);
        if (p.length === 2) { const a = words(p[0]), b = words(p[1]), n = [...a].filter((w) => b.has(w)); if (n.length / Math.min(a.size, b.size) > 0.22) bad.push(`${f.slug}: ${f.games[i].title} repeats (${n.join(' ')})`); } }); }
    assert.deepStrictEqual(bad, []);
  });
  t('franchise charts show every game in the series, with a reason where there is no US price', () => { for (const f of data.franchises) { const h = fs.readFileSync(path.join(DIST, 'franchises', f.slug, 'index.html'), 'utf8'), c = h.match(/<ol class="fx-chart[\s\S]*?<\/ol>/); if (!c) continue; assert.strictEqual((c[0].match(/<li/g) || []).length, f.games.length, f.slug); assert.strictEqual((c[0].match(/fx-c-none/g) || []).length, f.games.filter((g) => g.usd == null).length, f.slug); } });
  t('franchise pages: one h1, chart on the page, game cards for every entry, no holder text', () => { for (const f of data.franchises) { const h = fs.readFileSync(path.join(DIST, 'franchises', f.slug, 'index.html'), 'utf8'); const txt = h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' '); assert.strictEqual((h.match(/<h1[\s>]/g) || []).length, 1, f.slug); assert.strictEqual(h.includes('class="fx-chart'), f.games.filter((g) => g.usd != null).length > 1, f.slug + ' chart'); assert.strictEqual((h.match(/<li class="fx-g">/g) || []).length, f.games.length, f.slug + ' cards'); assert(!/\[[A-Za-z][^\]]{6,}\]|goes here|lorem ipsum|undefined|NaN|[$£¥]0(?![\d.,])/.test(txt), f.slug + ' holder text'); assert(!h.includes('OPEN THE CHART'), f.slug); } });
  t('franchise index: a preview card for every franchise', () => { const h = fs.readFileSync(path.join(DIST, 'franchises/index.html'), 'utf8'); assert.strictEqual((h.match(/class="fx-card"/g) || []).length, data.franchises.length); });
  t('sitemap URLs all exist', () => locs.forEach((u) => assert(exists(u), u)));
  t('sitemap has no duplicates', () => assert.strictEqual(new Set(locs).size, locs.length));
  // Hand-picked layer: every research file is carried over field for field, nothing invented, nothing overwritten
  const hpDir = path.join(__dirname, '..', 'data/sources/hand-picked');
  for (const f of fs.existsSync(hpDir) ? fs.readdirSync(hpDir).filter((x) => x.endsWith('.json')) : []) {
    const src = JSON.parse(fs.readFileSync(path.join(hpDir, f), 'utf8'));
    const hp = games.filter((g) => g.pick && g.pick.file === 'data/sources/hand-picked/' + f);
    t(`hand-picked ${f}: every game imported once`, () => { assert.strictEqual(hp.length, src.length); assert.strictEqual(new Set(hp.map((g) => g.title)).size, src.length); });
    t(`hand-picked ${f}: no title clashes with the best-sellers`, () => { const n = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); const base = new Set(games.filter((g) => g.layer !== 'hand-picked').map((g) => n(g.title) + '|' + g.platform)); hp.forEach((g) => assert(!base.has(n(g.title) + '|' + g.platform), g.title)); });
    t(`hand-picked ${f}: releases preserved exactly`, () => {
      for (const s of src) {
        const g = hp.find((x) => x.title === s.title);
        assert(g, s.title);
        /* wording lives in the catalogue: it can be corrected, or dropped where a full write-up covers it */ assert.strictEqual(g.pick.reason, s.whyPicked); assert.deepStrictEqual(g.altTitles, s.altTitles);
        assert.strictEqual(g.publisher, s.publisher); assert.strictEqual(g.developer, s.developer); assert.strictEqual(g.genre, s.genre);
        assert.strictEqual(g.sales, s.reportedSales); assert.strictEqual(g.salesSource, s.salesSource);
        assert.strictEqual(g.releases.length, s.releases.length, s.title);
        for (const r of s.releases) {
          const m = g.releases.find((x) => x.region === r.region);
          if (m.priceResearch) { assert.strictEqual(r.status, 'unknown', `${s.title}/${r.region}: price research only fills unknowns`); assert.deepStrictEqual(m.date, r.date); continue; }
          for (const [a, b] of [['date', 'date'], ['currency', 'currency'], ['amount', 'amount'], ['status', 'status'], ['evidence', 'url'], ['sourceType', 'sourceType'], ['source', 'source'], ['note', 'note']]) assert.deepStrictEqual(m[a], r[b], `${s.title}/${r.region}/${b}`);
        }
      }
    });
    t(`hand-picked ${f}: price states`, () => {
      const rs = hp.flatMap((g) => g.releases);
      const c = (st) => rs.filter((r) => r.status === st).length;
      console.log(`    ${f}: ${hp.length} games, ${rs.length} releases, ${rs.filter((r) => r.amount != null).length} priced, ${c('unknown')} unknown, ${c('not-released')} not released`);
      rs.forEach((r) => { if (['verified', 'documented', 'shop-price'].includes(r.status)) assert(r.amount > 0 && r.evidence); else assert.strictEqual(r.amount, null); });
    });
    t(`hand-picked ${f}: pages never show a missing price as 0 or free`, () => hp.forEach((g) => { const h = fs.readFileSync(path.join(DIST, 'games', g.id, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''); assert(!/[$£¥]0(?![\d.,])|[$£¥]0\.00|\bfree\b/i.test(h.replace(/given away free|Free Radical Design/gi, '')), g.id); assert(h.includes('Hand-picked for Gameflation'), g.id); }));
  }
  // Best-seller research files (new platforms): same field-for-field rule, plus rank order and no hand-picked label
  const bsDir = path.join(__dirname, '..', 'data/sources/best-sellers');
  for (const f of fs.existsSync(bsDir) ? fs.readdirSync(bsDir).filter((x) => x.endsWith('.json')) : []) {
    const src = JSON.parse(fs.readFileSync(path.join(bsDir, f), 'utf8')).filter((x) => x.title);
    const bs = games.filter((g) => g.research && g.research.file === 'data/sources/best-sellers/' + f);
    t(`best-sellers ${f}: every game imported once, ranked, not marked hand-picked`, () => {
      assert.strictEqual(bs.length, src.length); assert.strictEqual(new Set(bs.map((g) => g.title)).size, src.length);
      bs.forEach((g) => { assert(!g.layer && !g.pick, g.id); });
      src.forEach((s) => assert.strictEqual(bs.find((g) => g.title === s.title).salesRank, s.rank, s.title));
    });
    t(`best-sellers ${f}: releases preserved exactly`, () => {
      for (const s of src) {
        const g = bs.find((x) => x.title === s.title);
        assert.deepStrictEqual(g.altTitles, s.altTitles); assert.strictEqual(g.publisher, s.publisher); assert.strictEqual(g.developer, s.developer); assert.strictEqual(g.genre, s.genre);
        assert.strictEqual(g.sales, typeof s.reportedSales === 'number' ? s.reportedSales + 'M' : s.reportedSales); assert.strictEqual(g.salesSource, s.salesSource);
        assert.strictEqual(g.releases.length, s.releases.length, s.title);
        for (const r of s.releases) {
          const m = g.releases.find((x) => x.region === r.region);
          if (m.priceResearch) { assert.strictEqual(r.status, 'unknown', `${s.title}/${r.region}: price research only fills unknowns`); assert.deepStrictEqual(m.date, r.date); continue; }
          for (const [a, b] of [['date', 'date'], ['currency', 'currency'], ['amount', 'amount'], ['status', 'status'], ['evidence', 'url'], ['sourceType', 'sourceType'], ['source', 'source'], ['note', 'note']]) assert.deepStrictEqual(m[a], r[b], `${s.title}/${r.region}/${b}`);
        }
      }
    });
    t(`best-sellers ${f}: price states and pages`, () => {
      const rs = bs.flatMap((g) => g.releases);
      const c = (st) => rs.filter((r) => r.status === st).length;
      console.log(`    ${f}: ${bs.length} games, ${rs.length} releases, ${rs.filter((r) => r.amount != null).length} priced, ${c('unknown')} unknown, ${c('not-released')} not released`);
      rs.forEach((r) => { if (['verified', 'documented', 'shop-price'].includes(r.status)) assert(r.amount > 0 && r.evidence); else assert.strictEqual(r.amount, null); });
      bs.forEach((g) => { const h = fs.readFileSync(path.join(DIST, 'games', g.id, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''); assert(!/[$£¥]0(?![\d.,])|[$£¥]0\.00|\bfree\b/i.test(h), g.id); assert(!h.includes('Hand-picked for Gameflation'), g.id); });
    });
  }
  // Evidence archive (research/): every line parses, has its key fields, and points at a real game if it points at one.
  t('evidence archive: every candidate is complete and points at a real game', () => {
    const dir = path.join(__dirname, '..', 'research/evidence'); const ids = new Set(games.map((g) => g.id));
    for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith('.jsonl')) : []) fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter(Boolean).forEach((l, i) => {
      const e = JSON.parse(l); assert(e.src && e.printed && e.amount > 0 && e.currency && e.region && ['candidate', 'accepted', 'held'].includes(e.state), `${f}:${i + 1}`); if (e.match) assert(ids.has(e.match), `${f}:${i + 1} ${e.match}`);
    });
    assert(!fs.existsSync(path.join(DIST, 'research')), 'research must stay out of the built site');
  });
  // Price-research files: every sourced entry is in the catalogue exactly, every filled release points back to its file
  const prDir = path.join(__dirname, '..', 'data/sources/price-research');
  for (const f of fs.existsSync(prDir) ? fs.readdirSync(prDir).filter((x) => x.endsWith('.json')) : []) {
    const src = JSON.parse(fs.readFileSync(path.join(prDir, f), 'utf8'));
    t(`price research ${f}: every sourced price applied exactly, nothing else`, () => {
      const filled = games.flatMap((g) => g.releases.filter((r) => r.priceResearch && r.priceResearch.file === 'data/sources/price-research/' + f).map((r) => ({ g, r })));
      const relOf = (e) => games.find((x) => x.title === e.title && x.platform === e.platform).releases.find((x) => x.region === e.region);
      // A shop price may since have been replaced by a list price from another file.
      const replaced = src.filter((e) => e.status === 'shop-price' && ['verified', 'documented'].includes(relOf(e).status));
      // An entry can also give way to a different source for the same release; it then names the file that is shown.
      const gaveWay = src.filter((e) => e.supersededBy);
      gaveWay.forEach((e) => assert.strictEqual(relOf(e).priceResearch.file, e.supersededBy, e.title));
      const sourced = src.filter((e) => ['verified', 'documented', 'shop-price'].includes(e.status) && !replaced.includes(e) && !gaveWay.includes(e));
      assert.strictEqual(filled.length, sourced.length);
      for (const e of sourced) {
        const g = games.find((x) => x.title === e.title && x.platform === e.platform); const r = g.releases.find((x) => x.region === e.region);
        assert(e.amount > 0 && e.url, e.title);
        for (const [a, b] of [['amount', 'amount'], ['status', 'status'], ['currency', 'currency'], ['evidence', 'url'], ['sourceType', 'sourceType'], ['source', 'source'], ['note', 'note']]) assert.deepStrictEqual(r[a], e[b], `${e.title}/${e.region}/${b}`);
      }
      src.filter((e) => !sourced.includes(e) && !replaced.includes(e) && !gaveWay.includes(e)).forEach((e) => assert.strictEqual(e.amount, null, e.title));
      console.log(`    ${f}: ${src.length} searched, ${sourced.length} prices found`);
    });
  }
  t('genuine 404 page', () => assert(/noindex/.test(fs.readFileSync(path.join(DIST, '404.html'), 'utf8'))));
  // Every internal link in every generated page resolves
  const broken = new Set();
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === 'art' ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(e.name) ? [path.join(d, e.name)] : []);
  for (const f of walk(DIST)) {
    const html = fs.readFileSync(f, 'utf8');
    const markup = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
    for (const m of markup.matchAll(/(?:href|src)="(\/[^"]*)"/g)) { const u = m[1].replace(/&amp;/g, '&'); if (u.startsWith('//')) continue; if (!exists(u)) broken.add(`${path.relative(DIST, f)} -> ${u}`); }
    const relAny = '/' + path.relative(DIST, f).split(path.sep).join('/');
    const h1Any = (html.match(/<h1[\s>]/g) || []).length;
    if (h1Any !== 1) broken.add(`${relAny}: ${h1Any} h1`);
    if (!/<meta name="description" content="[^"]{50,}/.test(html) && !/noindex/.test(html)) broken.add(`${relAny}: description`);
    if (!/rel="canonical"/.test(html) && !/noindex/.test(html)) broken.add(`${relAny}: canonical missing`);
    if (f.includes(`${path.sep}games${path.sep}`) && !f.endsWith(`games${path.sep}index.html`)) {
      const rel = '/' + path.relative(DIST, path.dirname(f)).split(path.sep).join('/') + '/';
      const h1 = (html.match(/<h1[\s>]/g) || []).length;
      if (h1 !== 1) broken.add(`${rel}: ${h1} h1`);
      if (!html.includes(`<link rel="canonical" href="https://gameflation.com${rel}">`)) broken.add(`${rel}: canonical`);
      if (!/property="og:title"/.test(html) || !/class="gf-answer"/.test(html)) broken.add(`${rel}: og/answer`);
    }
  }
  t('no broken internal links; every page has one h1, a description and a canonical; game pages have og and answer', () => assert.deepStrictEqual([...broken].slice(0, 20), []));

  // ---- SEO re-crawl (Dec 2026 release) ----
  const pageOf = (u) => fs.readFileSync(path.join(DIST, u, 'index.html'), 'utf8');
  const crawl = locs.map((u) => ({ u, h: u === '/' ? home : pageOf(u) }));
  t('baseline kept: at least 509 distinct sitemap URLs', () => assert(locs.length >= 509, String(locs.length)));
  t('unique titles across the sitemap', () => { const seen = {}; const dup = []; crawl.forEach(({ u, h }) => { const m = h.match(/<title>([^<]*)<\/title>/); const k = m && m[1]; if (!k) dup.push(u + ' no title'); else if (seen[k]) dup.push(`${seen[k]} = ${u}`); else seen[k] = u; }); assert.deepStrictEqual(dup.slice(0, 10), []); });
  t('every sitemap page is self-canonical', () => { const bad = crawl.filter(({ u, h }) => !h.includes(`<link rel="canonical" href="https://gameflation.com${u}">`)).map((x) => x.u); assert.deepStrictEqual(bad.slice(0, 10), []); });
  t('every sitemap page has incoming internal links', () => {
    const inc = new Set(['/']);
    for (const f of walk(DIST)) { const h = fs.readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''); for (const m of h.matchAll(/href="(\/[^"#?]*)/g)) inc.add(m[1]); }
    const orphans = locs.filter((u) => !inc.has(u)); assert.deepStrictEqual(orphans.slice(0, 10), []);
  });
  t('element ids are unique on every page', () => { const bad = []; for (const f of walk(DIST)) { const h = fs.readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''); const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]); const d = ids.filter((x, i) => ids.indexOf(x) !== i); if (d.length) bad.push(path.relative(DIST, f) + ': ' + d[0]); } assert.deepStrictEqual(bad.slice(0, 10), []); });
  t('structured data parses on every page', () => { const bad = []; crawl.forEach(({ u, h }) => { for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { bad.push(u); } } }); assert.deepStrictEqual(bad, []); });
  t('robots.txt allows crawling and names the sitemap', () => { const r = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8'); assert(/Allow: \//.test(r) && /Sitemap: https:\/\/gameflation\.com\/sitemap\.xml/.test(r)); });
  t('shared tool variants are not in the sitemap', () => assert(!locs.some((u) => /[?&](i|s|add)=/.test(u))));

  // ---- Handhelds (Dec 2026 release) ----
  const hh = data.hardware.filter((h) => h.type === 'handheld');
  const hhPage = pageOf('/handhelds/');
  t('/handhelds/ lists every handheld as a crawlable card, launch order, without JavaScript', () => {
    const cards = [...hhPage.split('id="hhGrid"')[1].split('</ol>')[0].matchAll(/<li class="hh-card" id="hh-([^"]+)"[^>]*>\s*<a class="hh-link" href="([^"]+)"/g)];
    assert.strictEqual(cards.length, hh.length);
    const years = cards.map((c) => data.hardware.find((h) => h.id === c[1]).year); assert.deepStrictEqual(years, [...years].sort((a, b) => a - b));
    cards.forEach((c) => assert(exists(c[2]), c[2]));
  });
  t('hybrids shown apart and left out of the handheld rankings', () => {
    const grid = hhPage.split('id="hhGrid"')[1].split('</ol>')[0];
    ['c-41', 'c-48', 'c-50'].forEach((id) => assert(!grid.includes(`hh-${id}"`), id));
    assert(grid.includes('hh-c-42"'), 'Switch Lite is a handheld');
    assert(/Related hybrids[\s\S]*Nintendo Switch 2/.test(hhPage));
  });
  t('handheld page: title, h1, canonical, lead question, comparisons', () => {
    assert(/<h1>What would your first handheld cost today\?<\/h1>/.test(hhPage));
    ['/compare/game-boy-vs-game-gear/', '/compare/ds-vs-psp/', '/compare/game-boy-vs-steam-deck/'].forEach((u) => { assert(hhPage.includes(`href="${u}"`), u); assert(locs.includes(u), u); });
  });
  t('listing pages use picture cards, not text tables', () => {
    const c = pageOf('/consoles/'), home = data.hardware.filter((h) => h.type !== 'handheld');
    assert(!/<table/.test(c), '/consoles/ has a table');
    home.forEach((h) => assert(c.includes(`href="${GF.hwUrl(h)}"><span class="hh-art"><img`), h.id));
    data.platforms.forEach((p) => assert(c.includes(`href="/consoles/${p.slug}/"><span class="hh-art"><img`), p.slug));
    const y = pageOf('/years/1989/'); assert(!/<h2>Consoles launched in 1989<\/h2><div class="gf-table-wrap"/.test(y) && /Consoles launched in 1989<\/h2><ul class="hh-grid">/.test(y), 'year page consoles');
  });
  t('nav links to Handhelds from every generated page', () => { for (const u of ['/games/chrono-trigger-snes/', '/years/1995/', '/consoles/', '/compare/']) assert(pageOf(u).includes('<a href="/handhelds/"'), u); });
  t('handheld pages link back from hardware, game and year pages', () => {
    assert(pageOf('/games/tetris-game-boy/').includes('href="/handhelds/"'), 'game');
    assert(pageOf('/years/1989/').includes('href="/handhelds/"'), 'year');
    assert(pageOf('/consoles/game-boy/').includes('href="/handhelds/"'), 'hub');
    assert(pageOf('/handhelds/game-boy-pocket/').includes('href="/handhelds/"'), 'hardware');
  });
  t('handheld prices: documented ones carry a source, missing ones show no figure', () => {
    hh.forEach((h) => ['USD', 'GBP', 'JPY'].forEach((c) => { const st = (h.priceStatus || {})[c]; if (h['orig' + c] == null) assert(st !== 'documented' && st !== 'verified', h.id + c); if (st === 'documented') assert(h.priceSource, h.id); }));
    const ws = pageOf('/handhelds/wonderswan/'); assert(/Not released/.test(ws) && /¥4,800/.test(ws));
  });
  t('every console photo has a dimensioned local fallback', () => data.hardware.forEach((h) => assert(fs.existsSync(path.join(DIST, 'art/consoles/fallback', h.id + '.svg')), h.id)));
  t('hardware images are dimensioned and fall back locally', () => { const h = pageOf('/consoles/playstation-5/'); assert(/<img class="hw-img" src="\/art\/consoles\/c-45\.webp" alt="PlayStation 5" width="\d+" height="\d+"[^>]*onerror="this.onerror=null;this.src='\/art\/consoles\/fallback\/c-45\.svg'"/.test(h)); });
  t('add-to-childhood links point at known items', () => { const bad = []; for (const f of walk(DIST)) { const h = fs.readFileSync(f, 'utf8'); for (const m of h.matchAll(/\?add=([a-z0-9,-]+)/g)) m[1].split(',').forEach((id) => { if (!byId[id] && !data.hardware.some((x) => x.id === id)) bad.push(id); }); } assert.deepStrictEqual([...new Set(bad)], []); });
  t('local artwork decodes (valid JPEG/PNG headers with sizes)', () => {
    const bad = [];
    const check = (f) => { const b = fs.readFileSync(f); if (/\.png$/i.test(f)) { if (b.readUInt32BE(0) !== 0x89504e47 || !(b.readUInt32BE(16) > 0 && b.readUInt32BE(20) > 0)) bad.push(f); } else if (/\.jpe?g$/i.test(f)) { if (b[0] !== 0xff || b[1] !== 0xd8) { bad.push(f); return; } let i = 2, ok = false; while (i < b.length - 9) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc3) { ok = b.readUInt16BE(i + 5) > 0 && b.readUInt16BE(i + 7) > 0; break; } i += 2 + b.readUInt16BE(i + 2); } if (!ok) bad.push(f); } };
    const art = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? art(path.join(d, e.name)) : check(path.join(d, e.name))));
    art(path.join(DIST, 'art')); ['banner.jpg', 'banner.png', 'favicon.png', 'apple-touch-icon.png', 'og/childhood-card.png'].forEach((f) => check(path.join(DIST, f)));
    assert.deepStrictEqual(bad.slice(0, 10), []);
  });
  t('my childhood: both hardware lists match the catalogue, in launch order, each with a picture', () => {
    const h = pageOf('/what-did-your-childhood-cost/'), part = (n) => h.slice(h.indexOf(`id="kidP${n}"`), h.indexOf(`id="kidP${n + 1}"`)), ids = (x) => [...x.matchAll(/class="kid-t" data-id="([^"]+)"/g)].map((m) => m[1]), year = (id) => data.hardware.find((x) => x.id === id).year;
    for (const [n, want] of [[0, data.hardware.filter((x) => x.type !== 'handheld')], [1, data.hardware.filter((x) => x.type === 'handheld')]]) {
      const got = ids(part(n)); assert.strictEqual(got.length, want.length); assert.deepStrictEqual([...got].sort(), want.map((x) => x.id).sort());
      for (let i = 1; i < got.length; i++) assert(year(got[i]) >= year(got[i - 1]), got[i]); assert.strictEqual((part(n).match(/class="kid-i"/g) || []).length, got.length);
    }
    for (const x of data.hardware) assert(fs.existsSync(path.join(DIST, decodeURI(x.img))), x.name + ' picture');
    assert(!/<details class="kid-p"[^>]* open/.test(h), 'a picker starts open'); assert(/<h1>What did your <em>childhood cost\?<\/em><\/h1>/.test(h));
  });
  {
    const vm = require('vm'), A = (f) => fs.readFileSync(path.join(DIST, 'assets', f), 'utf8');
    const fresh = (seed) => { const m = Object.assign({}, seed), ls = { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }, c = { localStorage: ls, URLSearchParams, Date, console, document: { readyState: 'complete', body: {}, getElementById: () => null, querySelectorAll: () => [], addEventListener() {} }, addEventListener() {} }; c.window = c; vm.createContext(c); vm.runInContext(A('gf-data.js') + '\n' + A('gf-collection.js') + '\n' + A('gf-tools.js') + '\nthis.K=GFKid;this.G=GF;', c); return { K: c.K, T: c.GFTools, G: c.G, m }; };
    const X = fresh(), row = (id, mode, mem) => ({ id, mode: mode || 'bought', mem: mem || {} }), J = (x) => JSON.parse(JSON.stringify(x));
    t('my childhood: each item is adjusted from its own year, and the three parts add up to the total', () => {
      const b = X.T.bill([row('c-13'), row('c-11'), row('super-metroid-snes'), row('final-fantasy-vii-ps1')], 'USD'), one = (a, y) => a * data.cpi.USD.target.value / data.cpi.USD.annual[y];
      const f = (id) => GF.priceFacts(byId[id], 'USD'), sm = f('super-metroid-snes'), ff = f('final-fantasy-vii-ps1');
      assert.strictEqual(b.total, Math.round(one(199, 1991) + one(89.99, 1989) + one(sm.amount, sm.year) + one(ff.amount, ff.year))); assert.strictEqual(b.now[0] + b.now[1] + b.now[2], b.total); assert.deepStrictEqual(J(b.count), [1, 1, 2]);
    });
    t('my childhood: the same item is never counted twice', () => { const o = X.K.read(); assert(X.K.addTo(o, 'c-11')); assert(!X.K.addTo(o, 'c-11')); assert.strictEqual(o.rows.length, 1); assert.strictEqual(X.T.bill([row('c-11'), row('c-11')], 'USD').lines.length, 1); });
    t('my childhood: a boxed game is counted once with its console, waits without it, and is never assumed', () => {
      const alone = X.T.bill([row('c-11')], 'USD').total, both = X.T.bill([row('c-11'), row('tetris-game-boy', 'bundled')], 'USD'); assert.strictEqual(both.total, alone); assert.strictEqual(both.boxed.length, 1);
      assert.strictEqual(X.T.bill([row('tetris-game-boy', 'bundled')], 'USD').waiting.length, 1); assert(((b) => b.total > alone || /Tetris/.test(b.all.gaps.join()))(X.T.bill([row('c-11'), row('tetris-game-boy')], 'USD')), 'Tetris was assumed to be in the box');
    });
    t('my childhood: a missing price makes a named gap, never a zero', () => { const b = X.T.bill([row('c-13'), row('chrono-trigger-snes')], 'GBP'); assert.strictEqual(b.all.adjusted, 1); assert(/Chrono Trigger/.test(b.all.gaps.join())); });
    t('my childhood: saved lists from both versions survive a button press on another page', () => {
      const v2 = fresh({ gfChildhood: JSON.stringify({ v: 2, cur: 'GBP', rows: [row('c-11', 'gift', { GBP: { paid: '60', year: '1991' } })], pending: [] }) }); v2.K.toggle(['c-13']); let s = JSON.parse(v2.m.gfChildhood); assert.strictEqual(s.cur, 'GBP'); assert.deepStrictEqual(s.rows[0], row('c-11', 'gift', { GBP: { paid: '60', year: '1991' } })); assert.strictEqual(s.rows.length, 2);
      v2.K.toggle(['c-11']); v2.K.toggle(['c-11']); s = JSON.parse(v2.m.gfChildhood); assert.strictEqual(s.rows[1].mem.GBP.paid, '60'); assert.strictEqual(s.rows[1].mode, 'gift');
      const v1 = fresh({ gfChildhood: JSON.stringify({ cur: 'USD', rows: [{ id: 'c-11', mode: 'bought', paid: '25', year: '1999' }] }) }); v1.K.toggle(['c-13']); s = JSON.parse(v1.m.gfChildhood); assert.strictEqual(s.v, 2); assert.deepStrictEqual(s.pending, [{ id: 'c-11', paid: '25', year: '1999' }]); assert(JSON.parse(v1.m.gfChildhoodBackup)[0].list.rows[0].paid === '25');
    });
    t('my childhood: a shared link round-trips, and a full list still fits in one', () => { const rows = games.slice(0, 150).map((g) => row(g.id)), q = 'c=USD&i=' + X.T.shareParam(rows), r = X.T.parseShared(q); assert(!r.error, r.error); assert.strictEqual(r.rows.length, 150); assert.strictEqual(X.T.parseShared('i=c-05,super-mario-bros-nes.b,tetris-game-boy.g,c-05').rows.length, 3); });
    t('my childhood: search by full title reaches every game, and every game is in its console group', () => { const miss = games.filter((g) => !X.G.searchAll(g.title, 5000).games.some((x) => x.id === g.id)).map((g) => g.id); assert.deepStrictEqual(miss, []); assert.strictEqual(data.platforms.reduce((n, p) => n + X.T.popular(p.key).length, 0), games.length); });
    t('my childhood: consoles you had come first in the game list, with no console needed', () => { assert.deepStrictEqual(J(X.T.owned([row('c-13'), row('c-22')])), ['snes', 'n64']); assert.deepStrictEqual(J(X.T.owned([])), []); });
  }
  t('GRID Studio: every link carries the affiliate code, is marked sponsored, and each console’s frame is on its game pages', () => {
    const st = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/store.json'), 'utf8')).items.filter((i) => /gridstudio\.cc/.test(i.url || '')), q = '?source_type=sales_plugin_af&amp;slt=sales_plugin_af&amp;referral_code=TGW86WN3CSFU"';
    assert(st.length >= 23); assert.strictEqual(new Set(st.map((i) => i.url)).size, st.length);
    const shop = pageOf('/retro-store/'); for (const i of st) assert(shop.includes(`href="${i.url}${q} rel="sponsored nofollow noopener"`), i.id);
    for (const f of walk(DIST)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/<a [^>]*gridstudio\.cc[^>]*>/g)) assert(m[0].includes(q) && /rel="sponsored /.test(m[0]), f + ' ' + m[0].slice(0, 200));
    for (const i of st) for (const p of i.pinFor || []) for (const g of games.filter((x) => x.platform === p)) assert(pageOf('/games/' + g.id + '/').includes(i.url), g.id + ' has no ' + i.id);
    assert(pageOf('/consoles/game-boy/').includes(st.find((i) => i.id === 'grid-studio').url));
  });
  t('my childhood: one menu entry with a count, and add buttons on every game and hardware page', () => {
    for (const u of ['/', '/games/chrono-trigger-snes/', '/consoles/playstation-5/', '/handhelds/game-boy-pocket/', '/consoles/game-boy/']) { const h = pageOf(u), nav = h.slice(h.indexOf('<nav class="' + (u === '/' ? 'sc-nav' : 'gf-nav')), h.indexOf('</nav>', h.indexOf('<nav class="' + (u === '/' ? 'sc-nav' : 'gf-nav')))); assert.strictEqual((nav.match(/what-did-your-childhood-cost/g) || []).length, 1, u); assert(/My Childhood<b class="kid-n" data-kid-n hidden>/.test(nav), u); assert(h.includes('/assets/gf-collection.js'), u); }
    for (const f of walk(DIST)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/<a [^>]*\?add=[^>]*>/g)) assert(/data-kid=/.test(m[0]), f + ' has an add link that leaves the page');
    for (const g of games) assert(pageOf('/games/' + g.id + '/').includes(`data-kid="${g.id}"`), g.id);
    for (const x of data.hardware) assert(pageOf(GF.hwUrl(x)).includes(`data-kid="${x.id}"`), x.name);
  });
  t('childhood page: static share card is the default preview, canonical is the base tool', () => { const h = pageOf('/what-did-your-childhood-cost/'); assert(h.includes('<meta property="og:image" content="https://gameflation.com/og/childhood-card.png">') && h.includes('content="1200"') && h.includes('<link rel="canonical" href="https://gameflation.com/what-did-your-childhood-cost/">')); });
}

// ---- Money and year input (one parser for every box) ----
const pm = (t, c) => GF.parseMoney(t, c || 'USD');
t('parser: 49.99 and 49,99 are the same in USD', () => { assert.strictEqual(pm('49.99').value, 49.99); assert.strictEqual(pm('49,99').value, 49.99); });
t('parser: grouped 1,234.56 and 1.234,56', () => { assert.strictEqual(pm('1,234.56').value, 1234.56); assert.strictEqual(pm('1.234,56').value, 1234.56); assert.strictEqual(pm('1 234,56', 'GBP').value, 1234.56); assert.strictEqual(pm('1,234,567').value, 1234567); });
t('parser: ambiguous 1,234 and 1.234 rejected with guidance in USD/GBP', () => { for (const x of ['1,234', '1.234']) { const r = pm(x); assert(r.ok === false && /thousands/.test(r.error), x); } });
t('parser: whole yen', () => { assert.strictEqual(pm('5,800', 'JPY').value, 5800); assert.strictEqual(pm('¥5800', 'JPY').value, 5800); assert.strictEqual(pm('5800.5', 'JPY').ok, false); });
t('parser: rejects negatives, junk, NaN, infinity, overflow, malformed grouping', () => { for (const x of ['-5', '−5', '25abc', '1.2.3', 'NaN', 'Infinity', '1e9', '99999999', '12,34,567', '1,,2', '1.', '$', '49.999']) assert.strictEqual(pm(x).ok, false, x); });
t('parser: blank is not zero; zero is a value', () => { assert.strictEqual(pm('').blank, true); assert.strictEqual(pm('   ').blank, true); assert.strictEqual(pm('0').value, 0); });
t('no guessed price is anywhere on the site', () => {
  const site = fs.readFileSync(path.join(__dirname, '../dist/assets/gf-data.js'), 'utf8'); assert(!site.includes('"estimated"'), 'a guess is in the site data');
  for (const g of require('../data/catalogue.json').games) for (const r of g.releases) if (r.status === 'estimated') {
    const row = (fs.readFileSync(path.join(__dirname, '../dist/games', g.id, 'index.html'), 'utf8').match(/<h2 class="px mg-rule">Launch prices by territory[\s\S]*?<\/table>/) || [''])[0].split('<tr').find((x) => x.includes(r.regionName)) || '';
    assert(row.includes('Not confirmed yet') && !/[$£¥]\d/.test(row), g.id + ' ' + r.region);
  }
  for (const f of require('../data/franchises.json')) { const h = fs.readFileSync(path.join(__dirname, '../dist/franchises', f.slug, 'index.html'), 'utf8'); assert(!/each with its US launch price/.test(h) || !/not confirmed yet/.test(h), f.slug); }
});
t('every source note is a receipt that keeps its link, amount and "not checked" caveat', () => {
  let n = 0;
  for (const g of require('../data/catalogue.json').games) {
    const cites = g.releases.filter((r) => r.evidence || r.status !== 'estimated'); if (!cites.length) continue;
    const f = path.join(__dirname, '../dist/games', g.id, 'index.html'); if (!fs.existsSync(f)) continue;
    const box = (fs.readFileSync(f, 'utf8').match(/<details class="gf-src">[\s\S]*?<\/details>/) || [''])[0], lis = box.match(/<li>[\s\S]*?<\/li>/g) || [];
    assert.strictEqual(lis.length, cites.length, g.id);
    cites.forEach((r, i) => {
      n++; if (r.evidence) assert(lis[i].includes('target="_blank"') && lis[i].includes('Source: '), g.id);
      if (/not checked against the original/.test(r.note || '')) assert(/not checked (by Gameflation|against the original)/.test(lis[i]), g.id);
    });
  }
  assert(n > 2000, String(n));
});
t('no gameplay screenshot is published unless it is marked cleared', () => {
  for (const [id, x] of Object.entries(require('../data/gameplay.json').games)) {
    const f = path.join(__dirname, '../dist/games', id, 'index.html');
    if (x.cleared !== true) assert(!fs.readFileSync(f, 'utf8').includes('gf-shot'), id);
  }
});
t('local series pictures in the gift store exist', () => {
  const h = fs.readFileSync(path.join(__dirname, '../dist/retro-store/index.html'), 'utf8'), l = [...h.matchAll(/rs-fr-p"><img src="(\/[^"]+)"/g)];
  assert(l.length >= 10); for (const m of l) assert(fs.existsSync(path.join(__dirname, '../dist', m[1])), m[1]);
});
t('source notes say when a price was printed, once, and only when both months are known', () => {
  const r = (o) => GF.printedWhen(Object.assign({ status: 'documented', date: '1992-12-10', note: 'Price printed in the games guide.', source: 'Nintendo Game Zone (UK) issue 8, June 1993, page 88' }, o));
  assert.strictEqual(r({}), 'Printed about six months after launch.');
  assert.strictEqual(r({ source: 'GamePro, January 1993' }), 'Printed around launch.');
  assert.strictEqual(r({ source: 'Magazine, July 1992' }), 'Printed about five months before launch.');
  assert.strictEqual(r({ note: 'Printed about six months after the UK launch.' }), '');
  assert.strictEqual(r({ date: '1992' }), ''); assert.strictEqual(r({ source: 'Magazine issue 8' }), ''); assert.strictEqual(r({ status: 'estimated' }), '');
  assert.strictEqual(r({ source: 'DVDfever review, reposted 18 Apr 2017' }), ''); assert.strictEqual(r({ sourceType: 'press release' }), '');
  assert.strictEqual(GF.noteText({ status: 'documented', date: '1992-12', note: 'List price', source: 'GamePro, January 1993' }), 'List price. Printed around launch.');
  const html = fs.readFileSync(path.join(DIST, 'games/final-fight-snes/index.html'), 'utf8');
  assert(html.includes('Printed about six months after launch.'), 'line on the game page');
});
t('inflation sums show whole pounds and dollars, and the methodology page covers tax', () => {
  const html = fs.readFileSync(path.join(DIST, 'games/final-fight-snes/index.html'), 'utf8'), m = fs.readFileSync(path.join(DIST, 'about/methodology/index.html'), 'utf8');
  assert(/annual average\) = <b>£\d+<\/b> to the nearest pound/.test(html), 'whole pounds'); assert(!/annual average\) = [$£][\d,]+\.\d\d/.test(html), 'no pennies');
  assert(m.includes('UK prices include VAT')); assert(!m.includes('104.01'));
});
t('parser: both decimal forms give identical adjusted results, never 100x apart', () => { const a = GF.adjust(pm('49.99').value, 'USD', 1997), b = GF.adjust(pm('49,99').value, 'USD', 1997); assert.strictEqual(a.exact, b.exact); });
t('year parser: four digits within bounds', () => { assert.strictEqual(GF.parseYear('1999', 1995, 2026).value, 1999); for (const y of ['99', '1990', '2099', '19a9']) assert.strictEqual(GF.parseYear(y, 1995, 2026).ok, false, y); assert(GF.parseYear('', 1995, 2026).blank); });

// ---- Homepage search: hardware and games together ----
const all = (q) => GF.searchAll(q, 6);
t('search: PS5 and PlayStation 5 lead to the PlayStation 5', () => { for (const q of ['PS5', 'PlayStation 5', 'ps 5']) { const r = all(q); assert(r.hardwareFirst && r.hardware[0].id === 'c-45', q); } });
t('search: Switch 2 leads to its console', () => { const r = all('Switch 2'); assert(r.hardwareFirst && r.hardware[0].id === 'c-50'); });
t('search: Genesis and Mega Drive lead to the same hardware, games kept', () => { for (const q of ['Genesis', 'Mega Drive']) { const r = all(q); assert(r.hardware[0].id === 'c-09' && r.games.length, q); } });
t('search: FF7, Final Fantasy VII, Pokémon and Pokemon still find games first', () => { assert.strictEqual(all('FF7').games[0].id, 'final-fantasy-vii-ps1'); assert.strictEqual(all('Final Fantasy VII').games[0].id, 'final-fantasy-vii-ps1'); for (const q of ['Pokémon', 'Pokemon']) { const r = all(q); assert(!r.hardwareFirst && r.games.length >= 6, q); } });
t('search: handheld models by alias', () => { assert.strictEqual(all('ds lite').hardware[0].id, 'c-61'); assert.strictEqual(all('gba sp').hardware[0].id, 'c-59'); assert.strictEqual(all('steam deck').hardware[0].id, 'c-47'); });
t('search: no results is empty, not an error', () => { const r = all('xyzzq'); assert(!r.hardware.length && !r.games.length); });
t('hardware destinations: hubs for library consoles, own pages for the rest', () => { assert.strictEqual(GF.hwUrl(data.hardware.find((h) => h.id === 'c-11')), '/consoles/game-boy/'); assert.strictEqual(GF.hwUrl(data.hardware.find((h) => h.id === 'c-45')), '/consoles/playstation-5/'); assert.strictEqual(GF.hwUrl(data.hardware.find((h) => h.id === 'c-42')), '/handhelds/nintendo-switch-lite/'); });

// ---- Share card summaries and link previews (async: ES modules) ----
(async () => {
  const C = await import(path.join(ROOT, 'netlify/edge-functions/lib/gf-card.js'));
  const E = await import(path.join(ROOT, 'netlify/edge-functions/childhood-share.js'));
  const O = (await import(path.join(ROOT, 'netlify/edge-functions/og-card.js'))).default;
  t('summary: round trip and bounds', () => {
    const s = { cur: 'GBP', now: 4782, then: 1203, consoles: 3, games: 27, y1: 1992, y2: 2001 };
    assert.deepStrictEqual(C.parseSummary(C.encodeSummary(s)), s);
    for (const bad of ['', '1.EUR.1.1.1.1.-.-', '1.USD.0.1.1.1.-.-', '1.USD.5.1.0.0.-.-', '1.USD.5.1.1.1.2001.1990', '1.USD.5.1.1.1.1990.-', '1.USD.<b>.1.1.1.-.-', '2.USD.5.1.1.1.-.-', '1.USD.5.1.300.1.-.-', '1.USD.' + '9'.repeat(70)]) assert.strictEqual(C.parseSummary(bad), null, bad);
  });
  t('every game has a cover file, and no built page falls back to a title card or a year tile', () => {
    const none = games.filter((g) => !g.art || !fs.existsSync(path.join(ROOT, decodeURI(g.art)))).map((g) => g.id);
    assert.deepStrictEqual(none, []);
    const fr = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/franchises.json'), 'utf8'));
    const norm = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const bare = [];
    for (const f of fr) for (const e of f.games) {
      if (e.art && fs.existsSync(path.join(ROOT, e.art))) continue;
      const g = (e.ref && games.find((x) => x.id === e.ref)) || games.find((x) => norm(x.title) === norm(e.title) && Math.abs(x.year - e.year) <= 1);
      if (!g || !g.art) bare.push(f.slug + ': ' + e.title);
    }
    assert.deepStrictEqual(bare, []);
    const DIST = path.join(ROOT, 'dist'), hits = [];
    const walk = (d) => { for (const n of fs.readdirSync(d)) { const q = path.join(d, n); if (fs.statSync(q).isDirectory()) walk(q); else if (n.endsWith('.html')) { const h = fs.readFileSync(q, 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''); if (/class="fx-g-year|no box art yet/.test(h)) hits.push(path.relative(DIST, q)); } } };
    walk(DIST);
    assert.deepStrictEqual(hits, []);
  });
  // ---- December 2026 audit: checks that would have caught each fault ----
  t('no regional release is dated before the console reached that region, except the recorded exceptions', () => {
    const EXC = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/date-exceptions.json'), 'utf8')).records, hwById = Object.fromEntries(data.hardware.map((h) => [h.id, h])), bad = [], stale = new Set(Object.keys(EXC));
    const cur = { US: 'USD', UK: 'GBP', JP: 'JPY' };
    for (const g of games) { const h = hwById[data.platforms.find((p) => p.key === g.platform).console];
      for (const r of g.releases) { if (r.status === 'not-released' || !r.date) continue; const hy = (h.years && h.years[cur[r.region]]) || h.year;
        if (GF.yearOf(r.date) < hy) { const k = g.id + ':' + r.region; if (EXC[k]) stale.delete(k); else bad.push(`${k} ${r.date} (console ${hy})`); } } }
    assert.deepStrictEqual(bad, []);
    assert.deepStrictEqual([...stale], [], 'exceptions that no longer apply should be removed from data/date-exceptions.json');
  });
  t('franchise links: every ref is the same game (title agrees) and never a different year without a stated reason', () => {
    const fr = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/franchises.json'), 'utf8')), bad = [];
    const core = (x) => GF.norm(x).replace(/^the legend of zelda /, '').replace(/^castlevania /, '');
    for (const f of fr) for (const e of f.games) {
      if (!e.ref) continue;
      const g = byId[e.ref];
      if (!g) { bad.push(`${f.slug}: ${e.title} -> missing ${e.ref}`); continue; }
      if (core(g.title) !== core(e.title)) bad.push(`${f.slug}: "${e.title}" linked to "${g.title}"`);
      const us = g.releases.find((r) => r.region === 'US'), years = g.releases.filter((r) => r.status !== 'not-released').map((r) => GF.yearOf(r.date)).filter(Boolean);
      const usYear = us && us.status !== 'not-released' ? GF.yearOf(us.date) : null;
      if (!(usYear === e.year || (!usYear && years.includes(e.year)) || e.yearNote)) bad.push(`${f.slug}: ${e.title} is ${e.year} on the franchise page but its US release is ${usYear} (${g.id})`);
    }
    assert.deepStrictEqual(bad, []);
  });
  t('franchise prices: the homepage data and every franchise page show the same US price for the same entry', () => {
    const src = fs.readFileSync(path.join(DIST, 'assets/gf-data.js'), 'utf8');
    const D = (new Function(src + ';return GF_DATA;'))(), bad = [];
    for (const f of D.franchises) {
      const html = fs.readFileSync(path.join(DIST, 'franchises', f.slug, 'index.html'), 'utf8');
      for (const e of f.games) {
        if (e.ref) { const us = byId[e.ref].releases.find((r) => r.region === 'US'); if (us && us.amount != null && us.status !== 'unknown' && us.status !== 'not-released' && us.amount !== e.usd) bad.push(`${f.slug}: ${e.title} homepage ${e.usd} vs catalogue ${us.amount}`); }
        if (e.usd != null && !html.includes('$' + (Number.isInteger(e.usd) ? e.usd : e.usd.toFixed(2)))) bad.push(`${f.slug}: ${e.title} $${e.usd} not on its franchise page`);
      }
    }
    assert.deepStrictEqual(bad, []);
  });
  t('no two games share one cover image (same path or same file) unless reviewed', () => {
    const crypto = require('crypto'), seen = {}, dup = [], OK = new Set([]);
    for (const g of games) { const k = crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, decodeURI(g.art)))).digest('hex'); if (seen[k] && !OK.has(g.id)) dup.push(`${g.id} = ${seen[k]}`); else seen[k] = g.id; }
    assert.deepStrictEqual(dup, []);
  });
  t('search ignores accents, apostrophes and punctuation on the All games and Franchises pages', () => {
    const gh = fs.readFileSync(path.join(DIST, 'games/index.html'), 'utf8'), fh = fs.readFileSync(path.join(DIST, 'franchises/index.html'), 'utf8');
    const rows = [...gh.matchAll(/data-t="([^"]*)"/g)].map((m) => m[1]);
    const hit = (q) => rows.filter((t) => GF.norm(q).split(' ').every((w) => t.indexOf(w) > -1)).length;
    assert.strictEqual(rows.length, games.length);
    assert(hit('pokemon') >= 10 && hit('pokemon') === hit('Pokémon'), 'pokemon / Pokémon');
    assert(hit('links awakening') >= 1 && hit("Link's Awakening") === hit('links awakening'), 'apostrophes');
    assert(hit('final fantasy 7') >= 1 && hit('final fantasy vii') >= hit('final fantasy 7'), 'numerals');
    assert(hit('mega drive sonic') >= 3, 'platform alias');
    assert(hit('TOEJAM & EARL') >= 1, 'case and ampersand');
    const keys = [...fh.matchAll(/data-k="([^"]*)"/g)].map((m) => m[1]);
    assert.strictEqual(keys.filter((k) => k.indexOf('pokemon') > -1).length >= 1, true);
    assert(/function gfN/.test(gh) && /function gfN/.test(fh), 'both pages carry the shared normaliser');
  });
  t('money parser: wrong-currency symbols, negatives, zero and blanks are refused; valid input is accepted', () => {
    for (const [cur, wrong] of [['USD', ['£50', '¥5000', '50 GBP']], ['GBP', ['$50', 'US$50', '¥5000']], ['JPY', ['$50', '£50']]]) for (const w of wrong) assert.strictEqual(GF.parseMoney(w, cur).ok, false, `${w} accepted as ${cur}`);
    for (const [cur, right, val] of [['USD', '$49.99', 49.99], ['USD', 'US$1299', 1299], ['GBP', '£39.99', 39.99], ['JPY', '¥6800', 6800], ['JPY', '6800円', 6800]]) assert.strictEqual(GF.parseMoney(right, cur).value, val, `${right} as ${cur}`);
    assert.strictEqual(GF.parseMoney('-50', 'USD').ok, false);
    assert.strictEqual(GF.parseMoney('', 'USD').blank, true);
    const app = fs.readFileSync(path.join(ROOT, 'src/js/gf-app.js'), 'utf8'), home = fs.readFileSync(path.join(ROOT, 'src/index.html'), 'utf8');
    assert(/function doCalc\(\)[\s\S]{0,700}GF\.parseMoney/.test(app), 'homepage calculator uses the strict parser');
    assert(!/parseFloat\(document\.getElementById\('calcAmt'\)/.test(app), 'no loose parseFloat on the amount');
    for (const id of ['calcAmt', 'calcYear', 'calcCur']) assert(new RegExp(`<label[^>]*for="${id}"`).test(home), `label for ${id}`);
  });
  t('saved country: one reader and writer, and both old formats are understood', () => {
    const store = {}; global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
    store.gfMarket = '"GBP"'; assert.strictEqual(GF.readMarket(), 'GBP');
    store.gfMarket = 'JPY'; assert.strictEqual(GF.readMarket(), 'JPY');
    store.gfMarket = 'nonsense'; assert.strictEqual(GF.readMarket(), null);
    GF.writeMarket('GBP'); assert.strictEqual(store.gfMarket, 'GBP');
    delete global.localStorage;
    assert(!/localStorage\.(get|set)Item\('gfMarket'/.test(fs.readFileSync(path.join(ROOT, 'src/js/gf-tools.js'), 'utf8')), 'calculator touches gfMarket directly');
    const hh = fs.readFileSync(path.join(ROOT, 'src/js/gf-handhelds.js'), 'utf8');
    assert(hh.includes('function readMarket()') && hh.includes("replace(/^\"|\"$/g, '')") && hh.includes("localStorage.setItem('gfMarket', c)") && !/\bGF\.(read|write)Market\(/.test(hh.replace(/\/\/[^\n]*/g, '')), 'handhelds reads both saved formats and writes the bare string, without needing gf-core');
  });
  t('a price seen after launch never changes the stated launch year', () => {
    for (const g of games) for (const r of g.releases) {
      if (!r.observed || GF.yearOf(r.observed) === GF.yearOf(r.date)) continue;
      const f = GF.priceFacts(g, r.currency);
      assert.strictEqual(f.releaseYear, GF.yearOf(r.date)); assert.strictEqual(f.observedLater, true);
    }
    const halo = fs.readFileSync(path.join(DIST, 'games/halo-combat-evolved-xbox/index.html'), 'utf8');
    assert(/launched in North America in 2001\./.test(halo) && !/launched in North America in 2002/.test(halo), 'Halo page states the 2001 launch');
  });
  t('the build does not depend on the order of the catalogue', () => {
    const b = fs.readFileSync(path.join(ROOT, 'scripts/build.js'), 'utf8');
    assert(!/games\[0\]\.releases/.test(b), 'build.js reads the first game for a default');
  });
  t('generated sentences: no doubled full stops, no "in United Kingdom", no stray tokens', () => {
    const hits = [];
    const walk = (d) => { for (const n of fs.readdirSync(d)) { const q = path.join(d, n); if (fs.statSync(q).isDirectory()) walk(q); else if (n.endsWith('.html')) { const x = fs.readFileSync(q, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' '); if (/[a-z)]\.\.(?!\.)|\bin United Kingdom\b|\blaunched in North America in (undefined|NaN|null)\b/.test(x)) hits.push(path.relative(DIST, q)); } } };
    walk(DIST);
    assert.deepStrictEqual(hits, []);
  });
  t('every internal link and image on every built page points at something that exists', () => {
    const dec = (x) => x.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"'), bad = new Set();
    const walk = (d) => { for (const n of fs.readdirSync(d)) { const q = path.join(d, n); if (fs.statSync(q).isDirectory()) walk(q); else if (n.endsWith('.html')) { const h = fs.readFileSync(q, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
      for (const m of h.matchAll(/(?:href|src)="(\/[^"]*)"/g)) { let u = dec(m[1]).split('#')[0].split('?')[0]; try { u = decodeURI(u); } catch (e) {} const tgt = path.join(DIST, u); if (!(fs.existsSync(tgt) && (fs.statSync(tgt).isFile() || fs.existsSync(path.join(tgt, 'index.html'))))) bad.add(u); } } } };
    walk(DIST);
    assert.deepStrictEqual([...bad].slice(0, 20), []);
  });
  t('homepage banner and share picture: right files, real sizes', () => {
    const h = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8'), g = fs.readFileSync(path.join(DIST, 'games/index.html'), 'utf8');
    for (const f of ['banner-desktop.webp', 'banner-mobile.webp', 'social-card.jpg']) assert(fs.existsSync(path.join(DIST, 'art', f)), f);
    assert(/<source media="\(max-width:600px\)"[^>]*banner-mobile\.webp" width="800" height="420"/.test(h) && /src="\/art\/banner-desktop\.webp" width="1600" height="440"/.test(h));
    const j = fs.readFileSync(path.join(DIST, 'art/social-card.jpg')); let w, ht; for (let i = 2; i < j.length;) { const m = j[i + 1], n = j.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc2) { ht = j.readUInt16BE(i + 5); w = j.readUInt16BE(i + 7); break; } i += 2 + n; }
    assert.deepStrictEqual([w, ht], [1200, 630]);
    for (const x of [h, g]) assert(x.includes('og:image" content="https://gameflation.com/art/social-card.jpg"') && x.includes('og:image:width" content="1200"') && x.includes('og:image:height" content="630"') && x.includes('twitter:image" content="https://gameflation.com/art/social-card.jpg"'));
  });
  t('no unchecked facts: games carry none, and every franchise fact has the date it was checked', () => {
    assert.deepStrictEqual(games.filter((g) => 'facts' in g).map((g) => g.id), [], 'put new facts in data/editorial.json, once checked');
    const fr = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/franchises.json'), 'utf8')), bad = [];
    for (const f of fr) for (const x of f.facts || []) if (!/^\d{4}-\d{2}-\d{2}$/.test(x.checked || '')) bad.push(`${f.slug}: ${x.text.slice(0, 60)}`);
    assert.deepStrictEqual(bad, []);
  });
  t('game pages: the short lead never repeats the write-up under it', () => {
    const stop = new Set('with from that this they their them were have been which when into game games first than then also only after before made make more most other some what there about over still your ever best'.split(' '));
    const W = (x) => new Set((x.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").toLowerCase().match(/[a-z0-9']{4,}/g) || []).filter((w) => !stop.has(w))), bad = [];
    for (const g of games) { const h = fs.readFileSync(path.join(DIST, 'games', g.id, 'index.html'), 'utf8'), m = h.match(/<p class="gf-about-lead">([\s\S]*?)<\/p>([\s\S]*?)<\/section>/); if (!m) continue;
      const a = W(m[1]), b = W(m[2]), o = [...a].filter((w) => b.has(w)).length / Math.max(1, a.size); if (o >= 0.5 && a.size > 3) bad.push(`${g.id} ${o.toFixed(2)}`); }
    assert.deepStrictEqual(bad, []);
  });
  t('card text: pluralised counts, no invented years', () => {
    const a = C.cardText({ cur: 'USD', now: 100, then: 50, consoles: 1, games: 1, y1: null, y2: null }); assert.strictEqual(a.line, '1 CONSOLE · 1 GAME'); assert.strictEqual(a.big, '$100');
    const b = C.cardText({ cur: 'JPY', now: 30000, then: 0, consoles: 0, games: 2, y1: 1995, y2: 1995 }); assert.strictEqual(b.line, '2 GAMES · 1995'); assert.strictEqual(b.big, '¥30,000'); assert.strictEqual(b.then, '');
  });
  for (const [w, h] of [[1200, 630], [1080, 1350]]) {
    const png = Buffer.from(await C.encodePNG(C.drawCard(C.cardText({ cur: 'GBP', now: 4782, then: 1203, consoles: 3, games: 27, y1: 1992, y2: 2001 }), w, h), (b) => require('zlib').deflateSync(b)));
    t(`card ${w}x${h}`, () => { assert.strictEqual(png.readUInt32BE(0), 0x89504e47); assert.strictEqual(png.readUInt32BE(16), w); assert.strictEqual(png.readUInt32BE(20), h); });
  }
  if (fs.existsSync(path.join(DIST, 'what-did-your-childhood-cost/index.html'))) {
    const base = fs.readFileSync(path.join(DIST, 'what-did-your-childhood-cost/index.html'), 'utf8');
    const ctx = { next: async () => new Response(base, { headers: { 'content-type': 'text/html; charset=utf-8' } }) };
    const get = async (q) => (await E.default(new Request('https://gameflation.com/what-did-your-childhood-cost/' + q), ctx)).text();
    const a = await get('?c=GBP&i=c-11&s=1.GBP.4782.1203.3.27.1992.2001'), b = await get('?c=USD&i=c-11&s=1.USD.999.100.1.0.-.-'), plain = await get('?c=USD&i=c-11'), evil = await get('?s=1.USD.%3Cscript%3E.1.1.1.-.-');
    t('link preview: personalised OG and Twitter tags in the first HTML response', () => { assert(a.includes('<meta property="og:title" content="My childhood cost £4,782 in today&#39;s money | Gameflation">') || a.includes("My childhood cost £4,782 in today's money")); assert(a.includes('og:image" content="https://gameflation.com/og/childhood.png?s=1.GBP.4782.1203.3.27.1992.2001"')); assert(a.includes('name="twitter:card" content="summary_large_image"')); });
    t('link preview: two links never share artwork or text', () => { const img = (h) => h.match(/og:image" content="([^"]+)"/)[1]; assert.notStrictEqual(img(a), img(b)); assert(b.includes('$999') && !b.includes('£4,782')); });
    t('link preview: shared variants noindex and canonical to the base tool', () => { assert(a.includes('content="noindex, follow"') && a.includes('<link rel="canonical" href="https://gameflation.com/what-did-your-childhood-cost/">')); });
    t('link preview: no summary or a bad one leaves the page untouched', () => { assert.strictEqual(plain, base); assert.strictEqual(evil, base); assert(!/<script>\.1/.test(evil)); });
    const ok = await O(new Request('https://gameflation.com/og/childhood.png?s=1.GBP.4782.1203.3.27.1992.2001')), bad = await O(new Request('https://gameflation.com/og/childhood.png?s=nope'));
    const okB = Buffer.from(await ok.arrayBuffer());
    t('card image: valid summary draws a PNG; anything else gets the static card', () => { assert.strictEqual(ok.headers.get('content-type'), 'image/png'); assert.strictEqual(okB.readUInt32BE(16), 1200); assert.strictEqual(bad.status, 302); assert(/\/og\/childhood-card\.png$/.test(bad.headers.get('location'))); assert(/query=s/.test(ok.headers.get('netlify-vary'))); });
  }
  // "What the full set really cost" boxes (data/full-sets.json): shown, and the totals match the catalogue.
  const SETS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/full-sets.json'), 'utf8')).games;
  for (const [id, s] of Object.entries(SETS)) t(`full set ${id}`, () => {
    const page = fs.readFileSync(path.join(DIST, 'games', id, 'index.html'), 'utf8');
    const block = (page.match(/<section class="gf-fullset">[\s\S]*?<\/section>/) || [])[0];
    assert(block, 'section missing: a price in the set is probably unknown');
    const f = s.items.map((i) => GF.priceFacts(byId[i.id], s.currency));
    const then = Math.round(f.reduce((n, x) => n + x.amount, 0) * 100) / 100, now = Math.round(f.reduce((n, x) => n + x.adjusted.exact, 0));
    assert(block.includes(`<td>${GF.fmtMoney(then, s.currency)}</td><td>${GF.fmtMoney(now, s.currency)}</td></tr></tfoot>`), 'total does not match the catalogue');
  });
  console.log(`${passed} passed, ${failed} failed`);
  if (failed) { console.error(fails.slice(0, 40).join('\n')); process.exit(1); }
})();

