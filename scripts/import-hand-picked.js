// Imports a hand-picked research file (data/sources/hand-picked/<platform>-<date>.json) into catalogue.json
// as a separate layer (layer: "hand-picked"). Never overwrites: stops on any title/id that already exists.
// Usage: node scripts/import-hand-picked.js data/sources/hand-picked/nes-2026-12-19.json "/art/nes/" "2026-12-19"
// Best-seller research (data/sources/best-sellers/*.json) uses the same importer with a 4th argument "best-sellers":
// the games join the main best-seller list (no layer, no pick), keep their sales rank and research file, and get no
// boilerplate description.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const [file, artDir, researched, mode] = process.argv.slice(2);
const BEST = mode === 'best-sellers';
const src = JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const catPath = path.join(ROOT, 'data/catalogue.json');
const cat = JSON.parse(fs.readFileSync(catPath, 'utf8'));
const SUFFIX = { nes: 'nes', snes: 'snes', genesis: 'mega-drive', n64: 'n64', gb: 'game-boy', ps1: 'ps1', ps2: 'ps2', gc: 'gamecube', gba: 'gba', xbox: 'xbox', dc: 'dreamcast', saturn: 'saturn', sms: 'master-system', gg: 'game-gear' };
const REGION = { US: 'North America', UK: 'United Kingdom', JP: 'Japan' };
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const slug = (s) => norm(s.replace(/['’]/g, '')).replace(/ /g, '-');
const libretro = (t) => t.replace(/: /g, ' - ').replace(/[&*/:`<>?\\|]/g, '_');
const have = new Map(cat.games.map((g) => [norm(g.title) + '|' + g.platform, g.id]));
const ids = new Set(cat.games.map((g) => g.id));
const problems = [];
const added = [];
for (const s of src) {
  const key = norm(s.title) + '|' + s.platform;
  const id = `${slug(s.title)}-${SUFFIX[s.platform]}`;
  if (have.has(key)) { problems.push(`title collision: "${s.title}" already in catalogue as ${have.get(key)}`); continue; }
  if (ids.has(id)) { problems.push(`id collision: ${id}`); continue; }
  const us = s.releases.find((r) => r.region === 'US');
  const years = s.releases.map((r) => r.date && +r.date.slice(0, 4)).filter(Boolean);
  const year = us && us.date ? +us.date.slice(0, 4) : Math.min(...years);
  const art = `${artDir}${libretro(s.title)} (USA).png`;
  const aliases = [s.altTitles && s.altTitles.EU, s.altTitles && s.altTitles.JP].filter(Boolean);
  const g = {
    id, title: s.title, platform: s.platform, year, ...(BEST ? {} : { layer: 'hand-picked' }),
    ...(aliases.length ? { aliases } : {}),
    altTitles: s.altTitles,
    genre: s.genre, publisher: s.publisher, developer: s.developer,
    ...(BEST ? { salesRank: s.rank, research: { researched, file } }
      : { desc: s.whyNote, pick: { reason: s.whyPicked, note: s.whyNote, researched, file } }),
    sales: typeof s.reportedSales === 'number' ? s.reportedSales + 'M' : s.reportedSales, salesSource: s.salesSource,
    art: fs.existsSync(path.join(ROOT, art)) ? art : null,
    releases: s.releases.map((r) => ({
      region: r.region, regionName: REGION[r.region], currency: r.currency, date: r.date,
      dateSource: (BEST ? 'best-seller research ' : 'hand-picked research ') + researched,
      amount: r.amount, status: r.status,
      priceType: r.amount == null ? null : 'price as stated in the source (see note)',
      evidence: r.url, sourceType: r.sourceType, source: r.source, note: r.note,
    })),
  };
  cat.games.push(g); ids.add(id); have.set(key, id); added.push(id);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
fs.writeFileSync(catPath, JSON.stringify(cat, null, 1) + '\n');
console.log(`added ${added.length}: ${added.join(', ')}`);
