#!/usr/bin/env node
// One-off migration: reads the data arrays from the legacy single-file site
// (restore point d0215a5) and writes the unified catalogue under data/.
// After this runs, data/*.json is the source of truth; edit those files, not index.html.
//
//   node scripts/migrate-legacy.js [path-to-legacy-index.html]
//
// It never invents prices, dates or sources: every carried-over price is labelled
// "estimated" (see data/README.md for the label definitions) unless a correction
// below cites evidence that was actually read.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { grab } = require('./lib-extract');

const ROOT = path.join(__dirname, '..');
const RESTORE_POINT = 'd0215a5';
const src = process.argv[2]
  ? fs.readFileSync(process.argv[2], 'utf8')
  : execSync(`git -C "${ROOT}" show ${RESTORE_POINT}:index.html`, { maxBuffer: 64 * 1024 * 1024 }).toString('utf8');

const platforms = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/platforms.json'), 'utf8'));
const get = (n) => { const g = grab(src, n); if (!g) throw new Error('missing ' + n); return g.value; };

const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const norm = (s) => fold(s).toLowerCase().replace(/&/g, ' and ').replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const slugify = (s) => norm(s).replace(/ /g, '-');

const CURRENCY_REGION = { USD: 'US', GBP: 'UK', JPY: 'JP' };
const REGION_NAME = { US: 'North America', UK: 'United Kingdom', JP: 'Japan' };
const ESTIMATE_NOTE = 'Carried over from the original Gameflation dataset. It is the typical launch price for this platform and era, not yet checked against a contemporary advert, catalogue or review.';

// Hand-curated aliases (abbreviations people actually type). Accent-free spellings,
// '&' / 'and' and Roman/Arabic numerals are matched automatically by the search.
const MANUAL_ALIASES = {
  'Final Fantasy VII': ['FF7', 'FFVII', 'FF VII'],
  'Final Fantasy VIII': ['FF8', 'FFVIII'],
  'Final Fantasy IX': ['FF9', 'FFIX'],
  'Final Fantasy VI': ['FF6', 'FFVI', 'Final Fantasy III (US)'],
  'Final Fantasy IV': ['FF4', 'FFIV', 'Final Fantasy II (US)'],
  'Final Fantasy Tactics': ['FFT'],
  'Super Mario Bros.': ['SMB'],
  'Super Mario Bros. 3': ['SMB3'],
  'Super Mario 64': ['SM64', 'Mario 64'],
  'The Legend of Zelda: Ocarina of Time': ['OoT', 'Zelda OOT', 'Ocarina of Time'],
  "The Legend of Zelda: Majora's Mask": ['MM', 'Majoras Mask'],
  "The Legend of Zelda: Link's Awakening": ['LA', 'Links Awakening'],
  'The Legend of Zelda': ['Zelda 1', 'LoZ'],
  'GoldenEye 007': ['Goldeneye', 'GE007'],
  'Metal Gear Solid': ['MGS'],
  'Gran Turismo': ['GT1'],
  'Gran Turismo 2': ['GT2'],
  'Street Fighter II Turbo': ['SF2 Turbo', 'SFII Turbo'],
  'Super Street Fighter II': ['SSF2'],
  'Resident Evil': ['Biohazard', 'RE1'],
  'Resident Evil 2': ['Biohazard 2', 'RE2'],
  'Resident Evil 3: Nemesis': ['Biohazard 3', 'RE3'],
  'Castlevania: Symphony of the Night': ['SOTN', 'Symphony of the Night'],
  'Crash Bandicoot': ['Crash 1'],
  'Mario Kart 64': ['MK64'],
  'Super Smash Bros.': ['Smash 64', 'SSB'],
  "Tony Hawk's Pro Skater": ['THPS', 'Tony Hawks'],
  "Tony Hawk's Pro Skater 2": ['THPS2'],
  "Tony Hawk's Pro Skater 3": ['THPS3'],
  'Pokémon Red & Blue': ['Pokemon Red', 'Pokemon Blue'],
  'Pokémon Gold & Silver': ['Pokemon Gold', 'Pokemon Silver'],
  'Sonic the Hedgehog': ['Sonic 1'],
  'Super Mario World 2: Yoshi\'s Island': ['Yoshis Island', 'SMW2'],
  'Everybody\'s Golf': ['Hot Shots Golf', 'Minna no Golf'],
  'Everybody\'s Golf 2': ['Hot Shots Golf 2', 'Minna no Golf 2'],
  'Super Mario Land 2: 6 Golden Coins': ['Super Mario Land 2', 'SML2'],
};

// Evidence that was actually read during the 18 Dec 2026 run. Anything not listed
// here stays "estimated" (or "unknown" where the old data had no amount).
const CORRECTIONS = {
  'snes:Chrono Trigger': {
    releaseDates: { JP: '1995-03-11', US: '1995-08-22' },
    releaseEvidence: 'https://en.wikipedia.org/wiki/Chrono_Trigger (release dates; distributed in Japan and North America in 1995)',
    regions: {
      UK: {
        status: 'not-released', amount: null,
        note: 'The original Super Nintendo game had no official European release. The £54.99 previously shown has been removed. The 2009 Nintendo DS release in Europe is a different product and is not part of this record. An import advert could support a separate "import" price in future.',
      },
    },
    conflict: 'Old data showed a UK launch price of £54.99 for 1995 although there was no official UK/European SNES release.',
  },
  'nes:The Legend of Zelda': {
    releaseDates: { JP: '1986-02-21', US: '1987-08-22', UK: '1987-11-15' },
    releaseEvidence: 'https://en.wikipedia.org/wiki/The_Legend_of_Zelda_(video_game) (infobox and release section)',
    regions: {
      JP: {
        status: 'unknown', amount: null,
        note: 'In Japan the game launched on the Famicom Disk System (21 Feb 1986), a different format from the NES cartridge; the cartridge version followed in 1994. The ¥6,500 previously shown matched neither and has been withheld until a price for the right format and year is found.',
      },
      UK: {
        status: 'documented', amount: 39, observed: '1988-08-16', priceType: 'retail price quoted in a contemporary review',
        evidence: 'https://en.wikipedia.org/wiki/The_Legend_of_Zelda_(video_game)',
        evidenceNote: 'Wikipedia cites Tony Takoushi\'s review in Computer and Video Games (16 Aug 1988), which criticised the "hefty" £39 UK price. Replaces the £34.99 previously shown.',
      },
    },
    conflict: 'The homepage list used 1986 (Japanese Disk System launch) while the NES library used 1987 (North American NES launch). Now stored per territory: JP 1986 (Disk System), US 1987, UK 1987.',
  },
};

// ---------------------------------------------------------------------------
const home = get('GAMES');
const conflicts = [];
const games = [];
const byKey = new Map();
const usedIds = new Set();

for (const p of platforms) {
  const arr = get(p.legacyArray);
  for (const g of arr) {
    const key = norm(g.title) + '|' + p.key;
    if (byKey.has(key)) { conflicts.push({ type: 'duplicate-in-library', key, ids: [byKey.get(key).legacyIds[0], g.id] }); continue; }
    let id = slugify(g.title) + '-' + p.gameSuffix;
    if (usedIds.has(id)) { id = id + '-' + g.id; conflicts.push({ type: 'slug-collision', id, legacyId: g.id }); }
    usedIds.add(id);
    const corr = CORRECTIONS[p.key + ':' + g.title];
    const releases = ['USD', 'GBP', 'JPY'].map((cur) => {
      const region = CURRENCY_REGION[cur];
      const amount = g.prices && g.prices[cur] != null && g.prices[cur] !== '' ? Number(g.prices[cur]) : null;
      const r = {
        region, regionName: REGION_NAME[region], currency: cur,
        date: corr && corr.releaseDates && corr.releaseDates[region] ? corr.releaseDates[region] : String(g.year),
        dateSource: corr && corr.releaseDates && corr.releaseDates[region] ? 'documented' : 'original-dataset',
        amount,
        status: amount == null ? 'unknown' : 'estimated',
        priceType: amount == null ? null : 'launch price (assumed recommended retail)',
        evidence: null,
        note: amount == null ? 'No launch price recorded for this territory yet.' : ESTIMATE_NOTE,
      };
      const o = corr && corr.regions && corr.regions[region];
      if (o) {
        Object.assign(r, { status: o.status, amount: o.amount, note: o.note || o.evidenceNote || r.note });
        if (o.priceType) r.priceType = o.priceType;
        if (o.evidence) r.evidence = o.evidence;
        if (o.observed) r.observed = o.observed;
        if (o.status === 'not-released') { r.date = null; r.priceType = null; }
      }
      return r;
    });
    const rec = {
      id,
      title: g.title,
      platform: p.key,
      year: g.year,
      aliases: MANUAL_ALIASES[g.title] ? [...MANUAL_ALIASES[g.title]] : [],
      legacyIds: [g.id],
      genre: g.genre || null,
      publisher: g.publisher || null,
      rating: g.rating || null,
      sales: g.sales || null,
      desc: g.desc || null,
      facts: g.facts || [],
      art: g.driveFile ? p.artBase + g.driveFile : null,
      releases,
    };
    if (corr) {
      rec.releaseEvidence = corr.releaseEvidence;
      conflicts.push({ type: 'corrected', id, detail: corr.conflict });
    }
    byKey.set(key, rec);
    games.push(rec);
  }
}

// Homepage favourites become references to catalogue records.
const homeNameToPlatform = { 'NES': 'nes', 'SNES': 'snes', 'Mega Drive': 'genesis', 'N64': 'n64', 'Game Boy': 'gb', 'PlayStation': 'ps1' };
const HOME_MANUAL_MATCH = { 'Super Mario Land 2|gb': 'Super Mario Land 2: 6 Golden Coins' };
const featured = [];
for (const h of home) {
  const plat = homeNameToPlatform[h.console];
  let key = norm(h.title) + '|' + plat;
  if (!byKey.has(key) && HOME_MANUAL_MATCH[h.title + '|' + plat]) key = norm(HOME_MANUAL_MATCH[h.title + '|' + plat]) + '|' + plat;
  const rec = byKey.get(key);
  if (!rec) { conflicts.push({ type: 'unmatched-home-record', title: h.title, console: h.console }); continue; }
  rec.legacyIds.push(String(h.id));
  featured.push(rec.id);
  // Log every field where the homepage copy disagreed with the library copy.
  const diffs = [];
  if (h.year !== rec.year) diffs.push(`year: home ${h.year} vs library ${rec.year}`);
  for (const cur of ['USD', 'GBP', 'JPY']) {
    const lib = rec.releases.find((r) => r.currency === cur);
    const hv = h.prices ? h.prices[cur] : null;
    const libOld = get(platforms.find((p) => p.key === plat).legacyArray).find((x) => x.id === rec.legacyIds[0]).prices[cur];
    if ((hv ?? null) !== (libOld ?? null)) diffs.push(`${cur}: home ${hv} vs library ${libOld}`);
  }
  if (h.title !== rec.title) diffs.push(`title: home "${h.title}" vs library "${rec.title}"`);
  if (h.art && rec.art && h.art !== rec.art) diffs.push(`art: home ${h.art} vs library ${rec.art}`);
  if (!rec.desc && h.desc) rec.desc = h.desc; // keep the homepage blurb where the library had none
  else if (h.desc && rec.desc && h.desc !== rec.desc) rec.homeDesc = h.desc;
  if (!rec.art && h.art) rec.art = h.art;
  if (diffs.length) conflicts.push({ type: 'home-vs-library', id: rec.id, kept: 'library values (see corrections for named examples)', diffs });
}

// Facts that never mention the game they are attached to are probably misfiled.
for (const g of games) {
  if (!g.facts.length) continue;
  const words = norm(g.title).split(' ').filter((w) => w.length > 3 && !['legend', 'super', 'the', 'world', 'game', 'adventure'].includes(w));
  if (!words.length) continue;
  const text = norm(g.facts.map((f) => f.text).join(' '));
  if (!words.some((w) => text.includes(w))) conflicts.push({ type: 'facts-may-be-misfiled', id: g.id, title: g.title, firstFact: g.facts[0].text.slice(0, 90) });
}

// Franchises: keep their own entry list (many entries are modern games outside the
// catalogue) and link entries that match a catalogue record.
const franchises = get('FRANCHISES').map((f) => {
  const games2 = f.games.map((e) => {
    const hits = games.filter((g) => norm(g.title) === norm(e.t) || g.aliases.some((a) => norm(a) === norm(e.t)));
    const ref = hits.length === 1 ? hits[0].id : (hits.find((g) => g.year === e.y) || {}).id;
    return { title: e.t, year: e.y, usd: e.usd ?? null, usdStatus: e.usd == null ? 'unknown' : 'estimated', ref: ref || null };
  });
  const { games: _drop, ...rest } = f;
  return { slug: slugify(f.name), ...rest, games: games2 };
});

const hardware = get('CONSOLES').map((c) => {
  const { adj2025, ...rest } = c; // adj2025 came from a third-party site and a fixed 1.01 uplift: recalculated from CPI instead
  return { ...rest, priceStatus: { USD: c.origUSD == null ? 'unknown' : 'estimated', GBP: c.origGBP == null ? 'unknown' : 'estimated', JPY: c.origJPY == null ? 'unknown' : 'estimated' } };
});

const out = (f, v) => fs.writeFileSync(path.join(ROOT, 'data', f), JSON.stringify(v, null, 1) + '\n');
out('catalogue.json', { _about: 'Gameflation game catalogue. One record per title per platform. Edit here; the build regenerates every page from it. See data/README.md.', restorePoint: RESTORE_POINT, games });
out('featured.json', { _about: 'Homepage favourites, as references to catalogue ids (shown in this order).', ids: featured });
out('franchises.json', franchises);
out('hardware.json', hardware);
out('conflicts.json', { _about: 'Log of conflicts found while merging the legacy arrays. Values were not silently chosen: see each entry.', generated: new Date().toISOString().slice(0, 10), conflicts });
console.log(`games ${games.length}, featured ${featured.length}, franchises ${franchises.length}, hardware ${hardware.length}, conflicts ${conflicts.length}`);
