// Lists games whose "About the game" text is missing or thin, most important first.
// node scripts/thin-games.js [how many]   (default 40; "all" for the lot)   --count = totals only
// Used by the daily description task: see docs/DESCRIPTIONS.md
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const THIN = 40;
const cat = rd('data/catalogue.json'), games = Array.isArray(cat) ? cat : cat.games;
const ed = rd('data/editorial.json').games, hist = rd('data/history.json').games, about = rd('data/about.json').games;
const log = rd('data/description-sources.json');
const n = (t) => (String(t || '').trim().match(/\S+/g) || []).length;
const words = (g) => n(g.desc) + (about[g.id] ? n(about[g.id].join(' ')) : n(ed[g.id]) + n(hist[g.id] && hist[g.id].text.join(' ')));
// Fame: reported sales first, then our own rating, then a place in the franchise and best-seller lists.
const sales = (s) => { const m = /([\d.]+)\s*(M|K)?/i.exec(s || ''); return m ? parseFloat(m[1]) * (/k/i.test(m[2] || '') ? 0.001 : 1) : 0; };
const fame = (g) => Math.min(sales(g.sales), 20) + (g.rating || 0) * 1.5 + (g.salesRank ? Math.max(0, 6 - g.salesRank / 20) : 0) + (g.pick ? 3 : 0);
const thin = games.filter((g) => !ed[g.id] && !about[g.id] && !hist[g.id] && !(log.skipped || {})[g.id] && words(g) <= THIN)
  .sort((a, b) => fame(b) - fame(a) || a.title.localeCompare(b.title));
const arg = process.argv[2] || '40';
console.log(`${thin.length} thin games left, ${Object.keys(log.games || {}).length} written by this job, ${Object.keys(log.skipped || {}).length} skipped.`);
if (!process.argv.includes('--count')) for (const g of arg === 'all' ? thin : thin.slice(0, +arg || 40))
  console.log([g.id, g.title, g.platform, g.year, g.developer || '', g.publisher, words(g) + ' words', g.desc || ''].join(' | '));
