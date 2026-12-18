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

const v = validate(data);
t('data validation has no errors', () => assert.deepStrictEqual(v.errors, []));

// Same shape the browser gets
const games = data.catalogue.games;
GF.setData({ cpi: data.cpi, wages: data.wages, platforms: data.platforms, games });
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
t('no Verified/Documented price without evidence', () => games.forEach((g) => g.releases.forEach((r) => { if (['verified', 'documented'].includes(r.status)) assert(r.evidence, g.id); })));

// 4. Built output
const exists = (u) => { let f = path.join(DIST, decodeURI(u.split('#')[0].split('?')[0])); if (u.endsWith('/') || !path.extname(f)) f = path.join(f, 'index.html'); return fs.existsSync(f); };
if (fs.existsSync(path.join(DIST, 'index.html'))) {
  const home = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  t('homepage counts agree', () => {
    assert(!/500\+|over 500/.test(home), 'stale 500+ claim');
    assert(home.includes(`id="heroGames">${games.length}<`), 'hero count');
    assert((home.match(new RegExp(`\\b${games.length} classic`, 'g')) || []).length >= 3, 'meta descriptions');
  });
  t('no LIVE label, no fixed multipliers', () => { assert(!/🟢 LIVE/.test(home)); assert(!/inflationUSD|hourlyUS|adj2025|\*1\.01/.test(home)); });
  t('art paths relative, not encoded', () => { assert(!/https?:\/\/[^"']*netlify\.app\/art/.test(home)); assert(!/encodeURIComponent\([^)]*(art|driveFile)/.test(home)); });
  const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>https:\/\/gameflation\.com([^<]*)<\/loc>/g)].map((m) => m[1]);
  t('sitemap lists every game, console and franchise page', () => assert.strictEqual(locs.length, 1 + games.length + data.platforms.length + data.franchises.length + 4));
  t('sitemap URLs all exist', () => locs.forEach((u) => assert(exists(u), u)));
  t('sitemap has no duplicates', () => assert.strictEqual(new Set(locs).size, locs.length));
  t('genuine 404 page', () => assert(/noindex/.test(fs.readFileSync(path.join(DIST, '404.html'), 'utf8'))));
  // Every internal link in every generated page resolves
  const broken = new Set();
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === 'art' ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
  for (const f of walk(DIST)) {
    const html = fs.readFileSync(f, 'utf8');
    const markup = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
    for (const m of markup.matchAll(/(?:href|src)="(\/[^"]*)"/g)) { const u = m[1].replace(/&amp;/g, '&'); if (u.startsWith('//')) continue; if (!exists(u)) broken.add(`${path.relative(DIST, f)} -> ${u}`); }
    if (f.includes(`${path.sep}games${path.sep}`) && !f.endsWith(`games${path.sep}index.html`)) {
      const rel = '/' + path.relative(DIST, path.dirname(f)).split(path.sep).join('/') + '/';
      const h1 = (html.match(/<h1[\s>]/g) || []).length;
      if (h1 !== 1) broken.add(`${rel}: ${h1} h1`);
      if (!html.includes(`<link rel="canonical" href="https://gameflation.com${rel}">`)) broken.add(`${rel}: canonical`);
      if (!/property="og:title"/.test(html) || !/class="gf-answer"/.test(html)) broken.add(`${rel}: og/answer`);
    }
  }
  t('no broken internal links; game pages have one h1, canonical, og, answer', () => assert.deepStrictEqual([...broken].slice(0, 20), []));
}

console.log(`${passed} passed, ${failed} failed`);
if (failed) { console.error(fails.slice(0, 40).join('\n')); process.exit(1); }
