#!/usr/bin/env node
// Artwork inventory: checks every catalogue art reference against the files in the
// repository (case-sensitively), repairs paths when exactly one existing file matches,
// and writes data/art-register.json. It never downloads anything.
//   node scripts/art-inventory.js           report + register
//   node scripts/art-inventory.js --repair  also fix catalogue art paths that have one clear match
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const repair = process.argv.includes('--repair');
const catPath = path.join(ROOT, 'data/catalogue.json');
const cat = JSON.parse(fs.readFileSync(catPath, 'utf8'));
const platforms = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/platforms.json'), 'utf8'));
const regPath = path.join(ROOT, 'data/art-register.json');
const old = fs.existsSync(regPath) ? JSON.parse(fs.readFileSync(regPath, 'utf8')).items || [] : [];
const oldById = Object.fromEntries(old.map((x) => [x.id, x]));

const key = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\.(png|jpe?g|webp|gif)$/, '').replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/^the |, the\b/g, ' ').replace(/[^a-z0-9]+/g, '');

function imageInfo(file) {
  const b = fs.readFileSync(file);
  const sha = crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
  if (b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { type: 'png', w: b.readUInt32BE(16), h: b.readUInt32BE(20), bytes: b.length, sha };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { type: 'jpeg', h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7), bytes: b.length, sha };
      i += 2 + b.readUInt16BE(i + 2);
    }
    return { type: 'jpeg', bytes: b.length, sha };
  }
  if (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') return { type: 'webp', bytes: b.length, sha };
  if (b.slice(0, 3).toString() === 'GIF') return { type: 'gif', w: b.readUInt16LE(6), h: b.readUInt16LE(8), bytes: b.length, sha };
  return { type: 'unknown', bytes: b.length, sha };
}

const used = new Set(cat.games.map((g) => g.art).filter(Boolean));
const items = [];
const tally = { reused: 0, repaired: 0, fallback: 0, unresolved: 0 };
for (const g of cat.games) {
  const p = platforms.find((x) => x.key === g.platform);
  const dir = path.join(ROOT, p.artBase);
  const files = fs.readdirSync(dir).filter((f) => !f.startsWith('.'));
  const prev = oldById[g.id] || {};
  const item = { id: g.id, title: g.title, platform: g.platform, asset: g.art, status: null, reason: null,
    source: prev.source || 'already in repository (origin not recorded)', licence: prev.licence || 'not recorded — needs rights review before reuse outside the site', credit: prev.credit || null,
    lastAttempt: new Date().toISOString().slice(0, 10) };
  let file = g.art && files.includes(path.basename(g.art)) && g.art.startsWith(p.artBase) ? path.join(dir, path.basename(g.art)) : null;
  if (!file) {
    const want = key(g.art ? path.basename(g.art) : g.title);
    const wantTitle = key(g.title);
    const cands = files.filter((f) => { const k = key(f); return k === want || k === wantTitle; });
    if (cands.length === 1 && !used.has(p.artBase + cands[0])) {
      item.previous = g.art; item.asset = p.artBase + cands[0]; item.status = 'repaired';
      item.reason = `path did not match a file; one file matches by title (${g.art ? 'was ' + path.basename(g.art) : 'no path set'})`;
      file = path.join(dir, cands[0]);
      if (repair) g.art = item.asset;
      used.add(item.asset);
    } else {
      item.status = 'fallback';
      item.reason = cands.length > 1 ? `ambiguous: ${cands.length} possible files (${cands.join(' | ')})` : `no file for this title in ${p.artBase}`;
      item.asset = null; item.wanted = g.art;
    }
  } else item.status = 'reused';
  if (file) {
    const info = imageInfo(file);
    Object.assign(item, { type: info.type, width: info.w || null, height: info.h || null, bytes: info.bytes, checksum: info.sha });
    if (info.type === 'unknown') { item.status = 'unresolved'; item.reason = 'file does not decode as an image'; }
    else if (info.w && Math.max(info.w, info.h) > 480) item.note = `larger than the 480px target (${info.w}×${info.h})`;
  }
  tally[item.status]++;
  items.push(item);
}
const orphans = [];
for (const p of platforms) {
  for (const f of fs.readdirSync(path.join(ROOT, p.artBase))) if (!f.startsWith('.') && !used.has(p.artBase + f) && !cat.games.some((g) => g.art === p.artBase + f)) orphans.push(p.artBase + f);
}
fs.writeFileSync(regPath, JSON.stringify({ _about: 'Artwork register, one entry per catalogue game. status: reused (valid file already referenced), repaired (path fixed to an existing file), fallback (original title card shown), unresolved (file present but unusable). Manual fields source/licence/credit are kept between runs. Never overwrite a good cover with an unverified match.', generated: new Date().toISOString().slice(0, 10), totals: tally, unusedFiles: orphans, items }, null, 1) + '\n');
if (repair) fs.writeFileSync(catPath, JSON.stringify(cat, null, 1) + '\n');
console.log(JSON.stringify(tally), `unused files: ${orphans.length}`);
items.filter((i) => i.status !== 'reused').forEach((i) => console.log(`${i.status.padEnd(9)} ${i.id}: ${i.reason}`));
