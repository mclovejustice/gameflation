// Gameflation core: price adjustment, hours worked, evidence labels and search.
// Shared by the browser (inlined into every page by the build) and by Node
// (scripts/build.js and the tests), so the site and the tests use one calculation.
// Needs GF_DATA = {cpi, wages, platforms, games, ...} to be defined first.
var GF = (function () {
  'use strict';
  var D = (typeof GF_DATA !== 'undefined') ? GF_DATA : null;

  var STATUS = {
    'verified':     { label: 'Verified',     short: 'Verified',     help: 'Backed by contemporary evidence such as an advert, catalogue or price list from the time.' },
    'documented':   { label: 'Documented',   short: 'Documented',   help: 'Taken from a reliable secondary source that cites the period.' },
    'shop-price':   { label: 'Shop price',   short: 'Shop price',   help: 'What a named shop charged around launch, from its own catalogue or advert. The official price may have been different.' },
    'estimated':    { label: 'Estimated',    short: 'Estimated',    help: 'A typical launch price for the platform and era, not yet checked against evidence.' },
    'unknown':      { label: 'Not confirmed yet', short: 'Not confirmed yet', help: 'We have no source for this price yet, so no figure is shown.' },
    'not-released': { label: 'Not released', short: 'Not released', help: 'There was no official release in this market.' }
  };
  var SYMBOL = { USD: '$', GBP: '£', JPY: '¥' };
  var FLAG = { USD: '🇺🇸', GBP: '🇬🇧', JPY: '🇯🇵' };

  function setData(d) { D = d; index = null; hwIndex = null; }

  // ---------- numbers ----------
  function fmtMoney(a, cur) {
    if (a === null || a === undefined || a === '' || isNaN(a)) return 'N/A';
    var n = Number(a);
    var s = cur === 'JPY' ? Math.round(n).toLocaleString('en-GB')
      : (Math.round(n) === n ? n.toLocaleString('en-GB') : n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    return (SYMBOL[cur] || '') + s;
  }
  function yearOf(s) { if (s === null || s === undefined) return null; var m = String(s).match(/^(\d{4})/); return m ? Number(m[1]) : null; }

  // Adjusted price = original local price x target index / launch-period index (same country).
  // Returns null when either index is missing: a missing value never becomes 1 or 0.
  function adjust(amount, cur, year) {
    if (amount === null || amount === undefined || amount === '' || !D || !D.cpi[cur]) return null;
    var s = D.cpi[cur], base = s.annual[String(year)];
    if (!base) return null;
    var exact = Number(amount) * s.target.value / base;
    return { value: Math.round(exact), exact: exact, factor: s.target.value / base, baseIndex: base, baseLabel: String(year) + ' annual average',
      targetIndex: s.target.value, targetPeriod: s.target.period, series: s.series, publisher: s.publisher };
  }
  function hours(amount, cur, year) {
    if (amount === null || amount === undefined || amount === '' || !D || !D.wages[cur]) return null;
    var w = D.wages[cur].hourly[String(year)];
    if (!w) return null;
    return { hours: Math.round(Number(amount) / w * 10) / 10, wage: w, measure: D.wages[cur].measure, publisher: D.wages[cur].publisher };
  }
  // The period a price applies to: when it was observed if recorded, otherwise its release year.
  function priceYear(r) { return yearOf(r.observed) || yearOf(r.date); }
  function release(game, cur) {
    if (!game || !game.releases) return null;
    for (var i = 0; i < game.releases.length; i++) if (game.releases[i].currency === cur) return game.releases[i];
    return null;
  }
  function priceFacts(game, cur) {
    var r = release(game, cur);
    if (!r) return { status: 'unknown', amount: null };
    var y = priceYear(r);
    var showable = r.amount !== null && r.status !== 'unknown' && r.status !== 'not-released';
    return {
      release: r, status: r.status, amount: showable ? r.amount : null, year: y,
      // year = the year the price applies to (used for inflation and wages); releaseYear = when the game came out there.
      releaseYear: yearOf(r.date) || null, observedLater: !!(yearOf(r.observed) && yearOf(r.date) && yearOf(r.observed) !== yearOf(r.date)),
      adjusted: showable ? adjust(r.amount, cur, y) : null,
      hours: showable ? hours(r.amount, cur, y) : null
    };
  }

  // When a price was printed, against its launch: one plain sentence for the source note, or '' when it can't be shown.
  // Magazines carry a cover month, so this counts in months and says "about". Silent when the note already says it, when the
  // source has no month, when only the launch year is known, and for reposted pages or Sega Retro's second-hand citations.
  var MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' '), COUNT = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
  function printedWhen(r) {
    if (!r || !r.source || !/^(verified|documented|shop-price)$/.test(r.status)) return '';
    var src = String(r.source), note = String(r.note || ''), all = src + ' ' + note, launch = String(r.date || '').match(/^(\d{4})-(\d\d)/);
    if (!launch || /repost|republish|re-post|stamped|migration|\bpage dat|\bc\. |copyright \d|sega retro|segaretro/i.test(all + ' ' + (r.evidence || ''))) return '';
    if (/official|publisher price|press/i.test(r.sourceType || '') || /press release|software list/i.test(src) || /database|price list/i.test(r.sourceType || '')) return '';
    if (/(months?|weeks?|days?|year) (after|before|of|earlier|later)\b|around (the |its )?((US|UK|Japanese|European) )?(launch|time|release)|the (month|week|day) (it|the game) came out|(near|before|time of) (the )?((US|UK) )?(launch|release)|launch[- ](period|era|month|day|news)|at launch|just before it came out|predates/i.test(note)) return '';
    var m = src.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?[ ,-]+((?:19|20)\d\d)\b/i), y, mo;
    if (m) { y = +m[2]; mo = MONTHS.indexOf(m[1].toLowerCase()) + 1; }
    else { m = src.match(/\b((?:19|20)\d\d)-(\d\d)-\d\d\b/); if (!m) return ''; y = +m[1]; mo = +m[2]; }
    var n = (y * 12 + mo) - (+launch[1] * 12 + +launch[2]), a = Math.abs(n);
    if (a <= 1) return 'Printed around launch.';
    return 'Printed about ' + (COUNT[a] || a) + ' months ' + (n > 0 ? 'after' : 'before') + ' launch.';
  }
  // A source note with that sentence on the end, closing the note's own sentence first when it has no full stop.
  function noteText(r, fallback) {
    var n = String(r.note || fallback || '').trim(), p = printedWhen(r);
    return !p ? n : (n && !/[.!?]["”’)]*$/.test(n) ? n + '. ' : n ? n + ' ' : '') + p;
  }
  // Inflation sums are shown to the nearest whole unit: no price index is exact to the penny.
  function nearest(cur) { return 'to the nearest ' + (cur === 'GBP' ? 'pound' : cur === 'JPY' ? 'yen' : 'dollar'); }

  // ---------- search ----------
  var ROMAN = { ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7', viii: '8', ix: '9', xi: '11', xii: '12', xiii: '13' };
  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/&/g, ' and ').replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  // Every token also gets its numeral twin, so "Final Fantasy 7" finds "Final Fantasy VII".
  function tokens(s) {
    var t = norm(s).split(' ').filter(Boolean), out = [];
    for (var i = 0; i < t.length; i++) {
      out.push(t[i]);
      if (ROMAN[t[i]]) out.push(ROMAN[t[i]]);
      for (var k in ROMAN) if (ROMAN[k] === t[i]) out.push(k);
    }
    return out;
  }
  var index = null;
  function buildIndex() {
    var plat = {};
    D.platforms.forEach(function (p) { plat[p.key] = p; });
    index = D.games.map(function (g) {
      var p = plat[g.platform] || { name: '', aliases: [] };
      var names = [g.title].concat(g.aliases || []);
      var titleTokens = {}, allTokens = {};
      names.forEach(function (n) { tokens(n).forEach(function (t) { titleTokens[t] = 1; allTokens[t] = 1; }); });
      [p.name, p.fullName].concat(p.aliases || [], [g.publisher || '', g.genre || '']).forEach(function (n) { tokens(n).forEach(function (t) { allTokens[t] = 1; }); });
      var platPhrases = [p.name, p.fullName].concat(p.aliases || []).map(norm);
      return { game: g, names: names.map(norm), compact: names.map(function (n) { return norm(n).replace(/ /g, ''); }),
        titleTokens: titleTokens, allTokens: allTokens, platPhrases: platPhrases, hay: ' ' + Object.keys(allTokens).join(' ') + ' ' };
    });
    return index;
  }
  // Returns matching games, best first. A query token matches a whole token or the start of one.
  function search(query, opts) {
    opts = opts || {};
    if (!index) buildIndex();
    var q = norm(query);
    var out = [];
    // A query that names a platform ("genesis", "super famicom") lists that platform.
    var platHit = null;
    D.platforms.forEach(function (p) { if ([p.name, p.fullName].concat(p.aliases || []).map(norm).indexOf(q) >= 0) platHit = p.key; });
    index.forEach(function (e) {
      var g = e.game;
      if (opts.platform && g.platform !== opts.platform) return;
      if (opts.era && !inEra(g.year, opts.era)) return;
      if (!q) { out.push({ g: g, score: 0 }); return; }
      var score = 0, qc = q.replace(/ /g, '');
      if (e.names.indexOf(q) >= 0) score = 100;
      else if (e.compact.indexOf(qc) >= 0) score = 95;
      else if (e.names.some(function (n) { return n.indexOf(q + ' ') === 0; })) score = 80;
      else if (platHit) score = g.platform === platHit ? 30 : 0;
      else {
        var qt = norm(query).split(' ').filter(Boolean), all = true, titleHits = 0;
        for (var i = 0; i < qt.length && all; i++) {
          var variants = [qt[i]]; if (ROMAN[qt[i]]) variants.push(ROMAN[qt[i]]);
          for (var k in ROMAN) if (ROMAN[k] === qt[i]) variants.push(k);
          var hit = variants.some(function (v) { return e.hay.indexOf(' ' + v + ' ') >= 0 || (v.length >= 3 && !ROMAN[v] && !/^\d+$/.test(v) && e.hay.indexOf(' ' + v) >= 0); });
          if (!hit) all = false;
          else if (variants.some(function (v) { return e.titleTokens[v]; })) titleHits++;
        }
        if (all) score = 40 + titleHits * 5;
      }
      if (score > 0) out.push({ g: g, score: score });
    });
    out.sort(function (a, b) { return b.score - a.score || a.g.title.localeCompare(b.g.title) || a.g.year - b.g.year; });
    return out.map(function (x) { return x.g; });
  }
  function inEra(y, era) {
    return (era === '70s' && y < 1980) || (era === '80s' && y >= 1980 && y < 1990) || (era === '90s' && y >= 1990 && y < 2000) || (era === '00s' && y >= 2000);
  }
  // Spelling suggestions for a no-results screen.
  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function suggest(query, n) {
    if (!index) buildIndex();
    var q = norm(query); if (!q) return [];
    var scored = [];
    index.forEach(function (e) {
      var best = Infinity;
      e.names.forEach(function (name) { best = Math.min(best, lev(q, name.slice(0, Math.max(q.length, 4)))); });
      scored.push({ g: e.game, d: best });
    });
    scored.sort(function (a, b) { return a.d - b.d; });
    var seen = {}, out = [];
    for (var i = 0; i < scored.length && out.length < (n || 3); i++) {
      if (scored[i].d > Math.max(2, Math.floor(q.length / 3))) break;
      if (!seen[scored[i].g.title]) { seen[scored[i].g.title] = 1; out.push(scored[i].g); }
    }
    return out;
  }

  // A console's launch year in one market (falls back to its first-listed year).
  function hwYear(h, cur) { return (h && h.years && h.years[cur]) || (h ? h.year : null); }

  // ---------- money and year input ----------
  // One strict parser for every money box (calculator, hourly pay, remembered prices).
  // Returns { blank: true } | { ok: true, value } | { ok: false, error }.
  // Accepts 49.99 and 49,99 (both mean 49.99), 1,234.56 and 1.234,56 where unambiguous,
  // whole yen only, and an optional currency sign. Never guesses: ambiguous input is refused.
  var PRECISION = { USD: 2, GBP: 2, JPY: 0 };
  var MAX_MONEY = { USD: 10000000, GBP: 10000000, JPY: 1000000000 };
  function parseMoney(text, cur) {
    var p = PRECISION[cur] === undefined ? 2 : PRECISION[cur], sym = SYMBOL[cur] || '';
    var s = String(text === null || text === undefined ? '' : text).replace(/[\u00a0\u202f\u2009]/g, ' ').trim();
    if (!s) return { blank: true };
    if (s.length > 24) return { ok: false, error: 'That is too long for a price.' };
    var named = /US\$|USD|\$/i.test(s) ? 'USD' : /GBP|£/i.test(s) ? 'GBP' : /JPY|[¥￥円]/i.test(s) ? 'JPY' : null;
    if (named && named !== cur) return { ok: false, error: 'That is a ' + ({ USD: 'dollar', GBP: 'pound', JPY: 'yen' })[named] + ' amount, but ' + ({ USD: 'US dollars', GBP: 'UK pounds', JPY: 'Japanese yen' })[cur] + ' is selected. Change the country or remove the symbol.' };
    s = s.replace(/^(US\$|USD|GBP|JPY|[$£¥￥])\s*/i, '').replace(/\s*(USD|GBP|JPY|[$£¥￥]|円)$/i, '').trim();
    if (/^[-−–]/.test(s)) return { ok: false, error: 'Prices can’t be negative.' };
    if (/^(nan|inf|infinity)$/i.test(s)) return { ok: false, error: 'Type a number, for example ' + example(cur) + '.' };
    if (!/^[0-9][0-9 .,]*$/.test(s) || /[ .,]$/.test(s) || /[ .,]{2}/.test(s)) return { ok: false, error: 'Use digits only, for example ' + example(cur) + '.' };
    var groups = /^\d{1,3}([ .,]\d{3})+$/;
    var lastDot = s.lastIndexOf('.'), lastComma = s.lastIndexOf(','), seps = (s.match(/[.,]/g) || []), kinds = {};
    seps.forEach(function (c) { kinds[c] = 1; });
    var intPart, frac = '';
    if (s.indexOf(' ') >= 0) {
      // spaces only as thousands separators ("1 234" or "1 234,56")
      var m = s.match(/^(\d{1,3}(?: \d{3})+)(?:[.,](\d+))?$/);
      if (!m) return { ok: false, error: 'Check the spacing, for example ' + example(cur) + '.' };
      intPart = m[1].replace(/ /g, ''); frac = m[2] || '';
    } else if (!seps.length) intPart = s;
    else if (Object.keys(kinds).length === 2) {
      // both kinds: the last one is the decimal mark, the other groups thousands
      var dec = lastDot > lastComma ? '.' : ',', grp = dec === '.' ? ',' : '.';
      var i = s.lastIndexOf(dec), head = s.slice(0, i);
      if (s.indexOf(dec) !== i) return { ok: false, error: 'That number has too many decimal marks.' };
      if (!new RegExp('^\\d{1,3}(\\' + grp + '\\d{3})+$').test(head)) return { ok: false, error: 'The thousands separators look wrong. Try ' + example(cur, true) + '.' };
      intPart = head.split(grp).join(''); frac = s.slice(i + 1);
    } else {
      var c = seps[0], parts = s.split(c);
      if (parts.length > 2) {
        if (!groups.test(s)) return { ok: false, error: 'That number has too many ' + (c === '.' ? 'dots' : 'commas') + '. Try ' + example(cur) + '.' };
        intPart = parts.join('');
      } else if (parts[1].length === 3) {
        // "1,234" or "1.234": thousands for whole-unit currencies; otherwise ambiguous
        if (p === 0) intPart = parts.join('');
        else return { ok: false, error: '“' + s + '” could mean ' + sym + parts[0] + parts[1] + ' or ' + sym + parts[0] + '.' + parts[1] + '. Type ' + sym + parts[0] + parts[1] + ' for thousands, or use two decimal places such as ' + sym + parts[0] + '.' + parts[1].slice(0, 2) + '.' };
      } else { intPart = parts[0]; frac = parts[1]; }
    }
    if (frac.length > p) return { ok: false, error: p === 0 ? 'Yen prices are whole numbers, for example ¥5,800.' : 'Use at most two decimal places.' };
    if (intPart.length > 1 && intPart.charAt(0) === '0' && !frac) intPart = intPart.replace(/^0+(?=\d)/, '');
    var v = Number(intPart + (frac ? '.' + frac : ''));
    if (!isFinite(v)) return { ok: false, error: 'Type a number, for example ' + example(cur) + '.' };
    if (v > (MAX_MONEY[cur] || 1e7)) return { ok: false, error: 'That is more than ' + fmtMoney(MAX_MONEY[cur] || 1e7, cur) + '. Check the number.' };
    return { ok: true, value: p === 0 ? Math.round(v) : Math.round(v * 100) / 100 };
  }
  function example(cur, grouped) { return cur === 'JPY' ? (grouped ? '¥5,800' : '¥5800') : (SYMBOL[cur] || '$') + (grouped ? '1,234.56' : '49.99'); }
  // A four-digit year inside [min, max]. Blank is not an error.
  function parseYear(text, min, max) {
    var s = String(text === null || text === undefined ? '' : text).trim();
    if (!s) return { blank: true };
    if (!/^\d{4}$/.test(s)) return { ok: false, error: 'Type a four-digit year, for example 1997.' };
    var y = Number(s);
    if (y < min || y > max) return { ok: false, error: 'Pick a year from ' + min + ' to ' + max + '.' };
    return { ok: true, value: y };
  }

  // ---------- hardware ----------
  function slug(s) { return norm(s).replace(/ /g, '-'); }
  var hwIndex = null;
  // Where a console or handheld lives: a platform hub (its game library) when it has one,
  // otherwise its own page under /handhelds/ or /consoles/.
  function hwUrl(h) {
    var hub = (D.platforms || []).filter(function (p) { return p.console === h.id; })[0];
    if (hub) return '/consoles/' + hub.slug + '/';
    return (h.type === 'handheld' ? '/handhelds/' : '/consoles/') + slug(h.name) + '/';
  }
  function buildHwIndex() {
    hwIndex = (D.hardware || []).map(function (h) {
      var names = [h.name].concat(h.aliases || []).map(norm);
      return { h: h, names: names, compact: names.map(function (n) { return n.replace(/ /g, ''); }), hay: ' ' + tokens([h.name, h.maker].concat(h.aliases || []).join(' ')).join(' ') + ' ' };
    });
    return hwIndex;
  }
  function searchHardware(query) {
    if (!hwIndex) buildHwIndex();
    var q = norm(query); if (!q) return [];
    var qc = q.replace(/ /g, ''), qt = q.split(' '), out = [];
    hwIndex.forEach(function (e) {
      var score = 0;
      if (e.names.indexOf(q) >= 0) score = e.names[0] === q ? 120 : 110;
      else if (e.compact.indexOf(qc) >= 0) score = 105;
      else if (e.names.some(function (n) { return n.indexOf(q + ' ') === 0; })) score = 70;
      else if (qt.every(function (t) { return e.hay.indexOf(' ' + t + ' ') >= 0 || (t.length >= 3 && !/^\d+$/.test(t) && e.hay.indexOf(' ' + t) >= 0); })) score = 40;
      if (score) out.push({ h: e.h, score: score });
    });
    out.sort(function (a, b) { return b.score - a.score || a.h.year - b.h.year || a.h.name.localeCompare(b.h.name); });
    return out;
  }
  // Hardware and games together. Exact models and aliases lead; fuzzy game matches follow.
  function searchAll(query, n) {
    var hw = searchHardware(query), games = search(query), q = norm(query);
    var exactHw = hw.length && hw[0].score >= 105;
    var exactGame = games.length && index.some(function (e) { return e.game === games[0] && (e.names.indexOf(q) >= 0 || e.compact.indexOf(q.replace(/ /g, '')) >= 0); });
    var isPlat = D.platforms.some(function (p) { return [p.name, p.fullName].concat(p.aliases || []).map(norm).indexOf(q) >= 0; });
    if (exactHw && !isPlat) {
      // a model name was typed: only games whose own title carries every word stay
      games = games.filter(function (g) { var t = tokens([g.title].concat(g.aliases || []).join(' ')); return norm(query).split(' ').every(function (w) { return t.indexOf(w) >= 0; }); });
    }
    var hwList = hw.filter(function (x) { return exactHw ? x.score >= 70 : x.score >= 40; }).map(function (x) { return x.h; });
    return { hardware: hwList.slice(0, n || 6), games: games.slice(0, n || 6), hardwareFirst: !!exactHw || (!exactGame && hwList.length > 0 && !games.length), exact: exactHw ? hw[0].h : null };
  }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // One saved-country setting for every tool. Older versions stored it as JSON ("GBP") or as a bare string (GBP); both are read.
  function readMarket() { try { var v = localStorage.getItem('gfMarket'); if (!v) return null; v = String(v).replace(/^"|"$/g, ''); return SYMBOL[v] ? v : null; } catch (e) { return null; } }
  function writeMarket(c) { try { if (SYMBOL[c]) localStorage.setItem('gfMarket', c); return true; } catch (e) { return false; } }
  return { STATUS: STATUS, SYMBOL: SYMBOL, FLAG: FLAG, setData: setData, readMarket: readMarket, writeMarket: writeMarket, fmtMoney: fmtMoney, adjust: adjust, hours: hours,
    printedWhen: printedWhen, noteText: noteText, nearest: nearest, priceYear: priceYear, release: release, priceFacts: priceFacts, norm: norm, tokens: tokens, search: search,
    suggest: suggest, inEra: inEra, esc: esc, hwYear: hwYear, yearOf: yearOf,
    parseMoney: parseMoney, parseYear: parseYear, PRECISION: PRECISION, slug: slug, hwUrl: hwUrl, searchHardware: searchHardware, searchAll: searchAll };
})();
if (typeof module !== 'undefined') module.exports = GF;
