// Applies a price-research file (data/sources/price-research/<name>.json) to catalogue.json.
// Each entry: {title, platform, region, currency, amount, status, sourceType, source, url, note}.
// Only fills releases that are still "unknown" (or "estimated"); never overwrites a sourced price.
// "shop-price" (a shop's own catalogue or advert) is a fallback: it only fills unknown or estimated prices,
// and a verified or documented price replaces it later.
// Entries with status "unknown" are kept in the file as a record of what was searched, and change nothing.
// Usage: node scripts/apply-price-research.js data/sources/price-research/ps2-us-uk-2026-12-19.json 2026-12-19
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const [file, researched] = process.argv.slice(2);
const src = JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const catPath = path.join(ROOT, 'data/catalogue.json');
const cat = JSON.parse(fs.readFileSync(catPath, 'utf8'));
const problems = [];
let applied = 0;
for (const e of src) {
  if (!['verified', 'documented', 'shop-price'].includes(e.status)) continue;
  if (e.status === 'shop-price' && !/^shop /.test(e.sourceType || '')) { problems.push(`${e.title}/${e.region}: shop-price needs sourceType "shop catalogue" or "shop advert"`); continue; }
  if (!(e.amount > 0) || !e.url) { problems.push(`${e.title}/${e.region}: priced entry without amount or url`); continue; }
  const g = cat.games.find((x) => x.title === e.title && x.platform === e.platform);
  if (!g) { problems.push(`${e.title}: not in catalogue`); continue; }
  const r = g.releases.find((x) => x.region === e.region);
  if (!r) { problems.push(`${e.title}/${e.region}: no release`); continue; }
  if (r.priceResearch && r.priceResearch.file === file && r.amount === e.amount) continue; // already applied from this file: re-runs are safe
  if (e.status === 'shop-price' && ['verified', 'documented'].includes(r.status)) continue; // a list price is already in place
  if (!['unknown', 'estimated'].includes(r.status) && !(r.status === 'shop-price' && e.status !== 'shop-price')) { problems.push(`${e.title}/${e.region}: already ${r.status}, not overwritten`); continue; }
  if (r.currency !== e.currency) { problems.push(`${e.title}/${e.region}: currency mismatch`); continue; }
  Object.assign(r, { amount: e.amount, status: e.status, priceType: 'price as stated in the source (see note)', evidence: e.url, sourceType: e.sourceType, source: e.source, note: e.note, priceResearch: { researched, file } });
  applied++;
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
fs.writeFileSync(catPath, JSON.stringify(cat, null, 1) + '\n');
console.log(`applied ${applied} prices from ${file}`);
