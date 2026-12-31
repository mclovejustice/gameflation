#!/usr/bin/env node
// Writes reports/: which prices still need evidence (with suspicious clusters first) and data-quality notes.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const cat = read('data/catalogue.json').games, plats = read('data/platforms.json'), art = read('data/art-register.json'), conf = read('data/conflicts.json').conflicts;
const P = Object.fromEntries(plats.map((p) => [p.key, p.name]));
// identical USD/GBP/JPY combinations within a platform = clusters to check first
const combo = (g) => g.platform + ' ' + ['USD', 'GBP', 'JPY'].map((c) => (g.releases.find((r) => r.currency === c) || {}).amount ?? '-').join('/');
const size = {}; cat.forEach((g) => { size[combo(g)] = (size[combo(g)] || 0) + 1; });
const rows = [];
for (const g of cat) for (const r of g.releases) rows.push({ id: g.id, title: g.title, platform: P[g.platform], currency: r.currency, amount: r.amount ?? '', date: r.date ?? '', status: r.status, cluster: size[combo(g)] });
rows.sort((a, b) => b.cluster - a.cluster || a.platform.localeCompare(b.platform) || a.title.localeCompare(b.title));
const csvq = (v) => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports/price-evidence.csv'), 'id,title,platform,currency,amount,date,status,same_price_cluster_size\n' + rows.map((r) => Object.values(r).map(csvq).join(',')).join('\n') + '\n');
const by = {}; rows.forEach((r) => { by[r.status] = (by[r.status] || 0) + 1; });
const clusters = Object.entries(size).filter(([, n]) => n >= 8).sort((a, b) => b[1] - a[1]);
const md = `# Data status (${new Date().toISOString().slice(0, 10)})

## Price evidence (${rows.length} territory prices across ${cat.length} games)

| Label | Count |
| --- | --- |
${['verified', 'documented', 'shop-price', 'estimated', 'unknown', 'not-released'].map((k) => `| ${k} | ${by[k] || 0} |`).join('\n')}

Every "estimated" price is listed in \`price-evidence.csv\`, biggest same-price clusters first.

### Clusters to check first (identical USD/GBP/JPY on one platform)

| Platform and USD/GBP/JPY | Games |
| --- | --- |
${clusters.map(([k, n]) => `| ${k} | ${n} |`).join('\n')}

## Artwork

${JSON.stringify(art.totals)} — ${art.unusedFiles.length} image files in /art are not used by any record.

Fallback (original title card shown):
${art.items.filter((i) => i.status === 'fallback').map((i) => `- ${i.title} (${P[i.platform]}): ${i.reason}`).join('\n')}

Repaired paths:
${art.items.filter((i) => i.status === 'repaired').map((i) => `- ${i.title}: ${i.previous} → ${i.asset}`).join('\n')}

Covers larger than the 480px target: ${art.items.filter((i) => i.note).length}. Rights: no licence or source is recorded for any existing cover; see data/art-register.json.

## Facts that may be attached to the wrong game (${conf.filter((c) => c.type === 'facts-may-be-misfiled').length})

These facts are stored but not shown on game pages. Check before using them:
${conf.filter((c) => c.type === 'facts-may-be-misfiled').map((c) => `- ${c.title}: "${c.firstFact}…"`).join('\n')}

## Merge conflicts logged

${conf.filter((c) => c.type !== 'facts-may-be-misfiled').map((c) => `- ${c.type}: ${c.id || c.title} — ${c.detail || (c.diffs || []).join('; ')}`).join('\n')}
`;
fs.writeFileSync(path.join(ROOT, 'reports/data-status.md'), md);
console.log(by, 'clusters>=8:', clusters.length);
