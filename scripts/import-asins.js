// Fill in verified Amazon product codes in one go: node scripts/import-asins.js path/to/file.csv
// The CSV needs a header row with "id" and "asin" columns (docs/store-inventory.csv filled in works as it is).
// Rows with an empty asin are skipped. Nothing is written if any row is wrong.
const fs = require('fs'), path = require('path');
const file = process.argv[2]; if (!file) { console.error('usage: node scripts/import-asins.js file.csv'); process.exit(1); }
const parse = (line) => { const out = []; let cur = '', q = false; for (let i = 0; i < line.length; i++) { const c = line[i]; if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; } else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = ''; } else cur += c; } out.push(cur); return out.map((x) => x.trim()); };
const rows = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim()).map(parse);
const head = rows.shift().map((h) => h.toLowerCase()), iId = head.indexOf('id'), iAsin = head.indexOf('asin');
if (iId < 0 || iAsin < 0) { console.error('the CSV needs "id" and "asin" columns'); process.exit(1); }
const p = path.join(__dirname, '..', 'data/store.json'), store = JSON.parse(fs.readFileSync(p, 'utf8')), by = Object.fromEntries(store.items.map((i) => [i.id, i]));
const errors = [], seen = new Map(store.items.filter((i) => i.asin).map((i) => [i.asin, i.id])); let set = 0, same = 0;
const todo = [];
for (const r of rows) {
  const id = r[iId], asin = (r[iAsin] || '').toUpperCase(); if (!asin) continue;
  const it = by[id];
  if (!it) { errors.push(`${id}: no such gift`); continue; }
  if (it.shop !== 'amazon') { errors.push(`${id}: not an Amazon gift`); continue; }
  if (!/^[A-Z0-9]{10}$/.test(asin)) { errors.push(`${id}: "${asin}" is not a 10-character ASIN`); continue; }
  if (seen.has(asin) && seen.get(asin) !== id) { errors.push(`${id}: ${asin} is already used by ${seen.get(asin)}`); continue; }
  seen.set(asin, id); if (it.asin === asin) same++; else todo.push([it, asin]);
}
if (errors.length) { console.error('Nothing written. Fix these first:\n  ' + errors.join('\n  ')); process.exit(1); }
for (const [it, asin] of todo) { it.asin = asin; set++; }
fs.writeFileSync(p, JSON.stringify(store, null, 1));
const left = store.items.filter((i) => i.shop === 'amazon' && !i.asin && !i.url).length;
console.log(`${set} product codes added, ${same} already in place. ${left} Amazon gifts still open a search.`);
