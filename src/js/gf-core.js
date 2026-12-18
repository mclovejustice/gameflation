// Gameflation core: price adjustment, hours worked, evidence labels and search.
// Shared by the browser (inlined into every page by the build) and by Node
// (scripts/build.js and the tests), so the site and the tests use one calculation.
// Needs GF_DATA = {cpi, wages, platforms, games, ...} to be defined first.
var GF = (function () {
  'use strict';
  var D = (typeof GF_DATA !== 'undefined') ? GF_DATA : null;

  var STATUS = {
    'verified':     { label: 'Verified',     short: 'VERIFIED',     help: 'Backed by contemporary evidence such as an advert, catalogue or price list from the time.' },
    'documented':   { label: 'Documented',   short: 'DOCUMENTED',   help: 'Taken from a reliable secondary source that cites the period.' },
    'estimated':    { label: 'Estimated',    short: 'ESTIMATED',    help: 'A typical launch price for the platform and era, not yet checked against evidence.' },
    'unknown':      { label: 'Unknown',      short: 'UNKNOWN',      help: 'No price evidence yet, so no figure is shown.' },
    'not-released': { label: 'Not released', short: 'NOT RELEASED', help: 'There was no official release in this market.' }
  };
  var SYMBOL = { USD: '$', GBP: '£', JPY: '¥' };
  var FLAG = { USD: '🇺🇸', GBP: '🇬🇧', JPY: '🇯🇵' };

  function setData(d) { D = d; index = null; }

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
      adjusted: showable ? adjust(r.amount, cur, y) : null,
      hours: showable ? hours(r.amount, cur, y) : null
    };
  }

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

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  return { STATUS: STATUS, SYMBOL: SYMBOL, FLAG: FLAG, setData: setData, fmtMoney: fmtMoney, adjust: adjust, hours: hours,
    priceYear: priceYear, release: release, priceFacts: priceFacts, norm: norm, tokens: tokens, search: search,
    suggest: suggest, inEra: inEra, esc: esc, hwYear: hwYear, yearOf: yearOf };
})();
if (typeof module !== 'undefined') module.exports = GF;
