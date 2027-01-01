// Data checks. Errors fail the build; warnings are printed and listed in reports.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

function loadData() {
  return {
    catalogue: read('data/catalogue.json'),
    featured: read('data/featured.json'),
    franchises: read('data/franchises.json'),
    hardware: read('data/hardware.json'),
    platforms: read('data/platforms.json'),
    cpi: read('data/sources/price-indices.json'),
    wages: read('data/sources/wages.json'),
    expected: read('data/expected-counts.json'),
  };
}

// No guessed price is ever shown (King Daniel, 1 January 2027). The guesses stay in data/ so the price research knows what to look
// for, but the site is built as if they were not there: "estimated" becomes "unknown", with no figure, until a source is found.
function hideGuesses(d) {
  let n = 0;
  for (const g of d.catalogue.games) for (const r of g.releases) if (r.status === 'estimated') { r.status = 'unknown'; r.amount = null; r.note = null; r.priceType = null; delete r.observed; r.guess = true; n++; }
  const by = Object.fromEntries(d.catalogue.games.map((g) => [g.id, g]));
  for (const f of d.franchises) for (const e of f.games) {
    const r = e.ref && by[e.ref] && by[e.ref].releases.find((x) => x.region === 'US'), own = e.usdStatus === 'estimated';
    if (r && r.amount != null) { e.usd = r.amount; e.usdStatus = r.status; } else if (own || (r && r.guess)) { e.usd = null; e.usdStatus = 'unknown'; if (!e.ref) n++; }
  }
  for (const h of d.hardware) for (const c of ['USD', 'GBP', 'JPY']) if (h['orig' + c] != null && ((h.priceStatus || {})[c] || 'estimated') === 'estimated') { h['orig' + c] = null; h.priceStatus = { ...(h.priceStatus || {}), [c]: 'unknown' }; n++; }
  return n;
}

const STATUSES = ['verified', 'documented', 'shop-price', 'estimated', 'unknown', 'not-released'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function validate(d) {
  const errors = [], warnings = [];
  const err = (m) => errors.push(m), warn = (m) => warnings.push(m);
  const plats = new Set(d.platforms.map((p) => p.key));
  const games = d.catalogue.games;
  const ids = new Map(), legacy = new Map(), titlePlat = new Map();
  for (const g of games) {
    if (!SLUG.test(g.id)) err(`bad id/slug "${g.id}"`);
    if (ids.has(g.id)) err(`duplicate id ${g.id}`);
    ids.set(g.id, g);
    if (!plats.has(g.platform)) err(`${g.id}: unknown platform ${g.platform}`);
    const tp = g.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + '|' + g.platform;
    if (titlePlat.has(tp)) err(`duplicate title/platform: ${g.id} and ${titlePlat.get(tp)}`);
    titlePlat.set(tp, g.id);
    for (const l of g.legacyIds || []) { if (legacy.has(String(l))) err(`legacy id ${l} used by ${legacy.get(String(l))} and ${g.id}`); legacy.set(String(l), g.id); }
    if (!Number.isInteger(g.year) || g.year < 1970 || g.year > 2030) err(`${g.id}: bad year ${g.year}`);
    const curs = new Set();
    for (const r of g.releases || []) {
      if (curs.has(r.currency)) err(`${g.id}: two ${r.currency} releases`);
      curs.add(r.currency);
      if (!STATUSES.includes(r.status)) err(`${g.id}/${r.currency}: unknown status ${r.status}`);
      if (['verified', 'documented', 'shop-price', 'estimated'].includes(r.status) && (r.amount === null || typeof r.amount !== 'number' || !(r.amount > 0))) err(`${g.id}/${r.currency}: ${r.status} price needs a positive amount`);
      if (['unknown', 'not-released'].includes(r.status) && r.amount !== null) err(`${g.id}/${r.currency}: ${r.status} must not carry an amount`);
      if (['verified', 'documented', 'shop-price'].includes(r.status) && !r.evidence) err(`${g.id}/${r.currency}: ${r.status} price needs an evidence link`);
      if (r.date && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(r.date)) err(`${g.id}/${r.currency}: bad date ${r.date}`);
    }
    if (g.art) {
      if (/^https?:/i.test(g.art)) err(`${g.id}: art must be a relative path, not ${g.art}`);
      else if (/%[0-9A-F]{2}/i.test(g.art)) err(`${g.id}: art path is URL-encoded (${g.art})`);
      else if (!fs.existsSync(path.join(ROOT, g.art))) warn(`${g.id}: art file missing (${g.art}) — title card shown`);
      else {
        // exact-case check: the live host is case-sensitive
        const dir = path.join(ROOT, path.dirname(g.art));
        if (!fs.readdirSync(dir).includes(path.basename(g.art))) err(`${g.id}: art filename case does not match (${g.art})`);
      }
    } else warn(`${g.id}: no art — title card shown`);
  }
  for (const id of d.featured.ids) if (!ids.has(id)) err(`featured: unknown id ${id}`);
  if (new Set(d.featured.ids).size !== d.featured.ids.length) err('featured: duplicate ids');
  const frSlugs = new Set();
  for (const f of d.franchises) {
    if (!SLUG.test(f.slug)) err(`franchise slug "${f.slug}"`);
    if (frSlugs.has(f.slug)) err(`duplicate franchise slug ${f.slug}`);
    frSlugs.add(f.slug);
    for (const e of f.games) if (e.ref && !ids.has(e.ref)) err(`franchise ${f.slug}: broken ref ${e.ref}`);
  }
  const pSlugs = new Set(d.platforms.map((p) => p.slug));
  if (pSlugs.size !== d.platforms.length) err('duplicate platform slug');
  // Index snapshots: numbers only, increasing years, target present.
  for (const c of ['USD', 'GBP', 'JPY']) {
    const s = d.cpi[c];
    if (!s || !s.target || !(s.target.value > 0)) err(`price index ${c}: missing target`);
    for (const [y, v] of Object.entries((s || {}).annual || {})) if (!/^\d{4}$/.test(y) || !(v > 0)) err(`price index ${c}: bad ${y}=${v}`);
  }
  // Unexpected count changes fail the build: update data/expected-counts.json on purpose.
  const counts = { games: games.length, featured: d.featured.ids.length, franchises: d.franchises.length, hardware: d.hardware.length };
  for (const p of d.platforms) counts['platform:' + p.key] = games.filter((g) => g.platform === p.key).length;
  for (const [k, v] of Object.entries(counts)) if (d.expected[k] !== v) err(`count changed: ${k} is ${v}, expected ${d.expected[k]} (update data/expected-counts.json if intended)`);
  return { errors, warnings, counts };
}
module.exports = { validate, loadData, hideGuesses };
if (require.main === module) {
  const r = validate(loadData());
  r.warnings.forEach((w) => console.warn('warning: ' + w));
  r.errors.forEach((e) => console.error('ERROR: ' + e));
  console.log(JSON.stringify(r.counts));
  process.exit(r.errors.length ? 1 : 0);
}
