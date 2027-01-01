// Gameflation tools: inflation calculator, side-by-side compare, "What did your childhood cost?".
// Needs GF (gf-core.js) and GF_DATA; the childhood page also loads GFKid (gf-collection.js) and GFCard (gf-card.js).
// Every figure goes through GF.adjust / GF.hours, the same calculation the rest of the site uses,
// and every money box goes through GF.parseMoney. Nothing typed here leaves the browser.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = GF.esc, fmt = GF.fmtMoney;
  var CUR = { USD: 'United States', GBP: 'United Kingdom', JPY: 'Japan' };
  var IN = { USD: 'the US', GBP: 'the UK', JPY: 'Japan' };
  var ADJ = { USD: 'US', GBP: 'UK', JPY: 'Japanese' };
  var MONEY = { USD: 'dollars', GBP: 'pounds', JPY: 'yen' };
  var D = GF_DATA, THIS_YEAR = new Date().getFullYear();
  var KEY = 'gfChildhood', BACKUP = 'gfChildhoodBackup';

  // ---------- storage that may be missing (private mode, blocked cookies, full quota) ----------
  var storageOk = (function () { try { localStorage.setItem('gfTest', '1'); localStorage.removeItem('gfTest'); return true; } catch (e) { return false; } })();
  function load(k) { if (!storageOk) return null; try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function save(k, v) { if (!storageOk) return false; try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function market() { var m = GF.readMarket(); return CUR[m] ? m : null; }
  function rememberMarket(c) { GF.writeMarket(c); }

  function chip(st) { if (st === 'estimated') return ''; var s = GF.STATUS[st] || GF.STATUS.unknown; return '<span class="ev-chip ev-' + st + '" title="' + esc(s.help) + '">' + s.short + '</span>'; }
  function hrs(h) { return h ? h.hours.toFixed(1) + 'h' : 'unavailable'; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }

  // An inline, accessible error under a box. The typed text is never cleared.
  function fieldError(input, msg) {
    var id = input.id + 'Err', el = $(id);
    if (!el) { el = document.createElement('span'); el.id = id; el.className = 'tl-err'; el.setAttribute('role', 'alert'); input.insertAdjacentElement('afterend', el); }
    el.textContent = msg || ''; el.hidden = !msg;
    if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', id); } else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
  }

  // ---------- shared catalogue of things you can pick ----------
  var plat = {}; (D.platforms || []).forEach(function (p) { plat[p.key] = p; });
  var ITEMS = null, BY = {};
  function items() {
    if (ITEMS) return ITEMS;
    ITEMS = [];
    (D.hardware || []).forEach(function (h) { ITEMS.push({ id: h.id, kind: 'console', name: h.name, year: h.year, hw: h }); });
    (D.games || []).forEach(function (g) {
      var ys = (g.releases || []).map(function (r) { return GF.yearOf(r.date); }).filter(Boolean);
      ITEMS.push({ id: g.id, kind: 'game', name: g.title, sys: (plat[g.platform] || {}).name || '', year: g.year, first: ys.length ? Math.min.apply(null, ys) : g.year, game: g });
    });
    ITEMS.forEach(function (i) { BY[i.id] = i; });
    return ITEMS;
  }
  function label(i) { return i.kind === 'console' ? i.name : i.name + ' (' + i.sys + ')'; }
  function kindLabel(i) { return i.kind === 'game' ? 'game' : i.hw.type === 'handheld' ? 'handheld' : i.hw.hybrid ? 'hybrid console' : 'console'; }
  // Launch facts for an item in one market. A missing price or index stays missing.
  function facts(i, cur) {
    if (i.kind === 'game') { var f = GF.priceFacts(i.game, cur); return { amount: f.amount, year: f.year || i.year, status: f.status, adjusted: f.adjusted, hours: f.hours }; }
    var a = i.hw['orig' + cur]; if (a === undefined || a === '') a = null;
    var ps = (i.hw.priceStatus || {})[cur];
    var st = a === null ? (ps === 'not-released' ? 'not-released' : 'unknown') : (ps || 'estimated');
    var y = GF.hwYear(i.hw, cur);
    return { amount: a, year: y, status: st, adjusted: a === null ? null : GF.adjust(a, cur, y), hours: a === null ? null : GF.hours(a, cur, y) };
  }
  function find(q, n) {
    items();
    var r = GF.searchAll(q, n || 8);
    var hw = r.hardware.map(function (h) { return BY[h.id]; }), gs = r.games.map(function (g) { return BY[g.id]; });
    return (r.hardwareFirst ? hw.concat(gs) : gs.concat(hw)).slice(0, n || 8);
  }
  // A search box that offers matching consoles and games as buttons (arrows move, Enter picks).
  function picker(input, list, onPick) {
    function close() { list.innerHTML = ''; list.hidden = true; input.setAttribute('aria-expanded', 'false'); }
    input.setAttribute('aria-expanded', 'false'); input.setAttribute('aria-controls', list.id);
    input.addEventListener('input', function () {
      if (!input.value.trim()) return close();
      var r = find(input.value, 8);
      list.hidden = false; input.setAttribute('aria-expanded', 'true');
      list.innerHTML = r.length ? r.map(function (i) {
        return '<li><button type="button" data-id="' + esc(i.id) + '"><b>' + esc(label(i)) + '</b> <small>' + kindLabel(i) + ' · ' + i.year + '</small></button></li>';
      }).join('') : '<li class="tl-none">Nothing found. Try a shorter name, or a console such as SNES.</li>';
    });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-id]'); if (!b) return;
      input.value = ''; close(); onPick(BY[b.dataset.id]); input.focus();
    });
    function move(from, d) { var bs = [].slice.call(list.querySelectorAll('button[data-id]')); if (!bs.length) return; var i = bs.indexOf(from); var n = i + d; if (n < 0) return input.focus(); bs[Math.min(n, bs.length - 1)].focus(); }
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); var b = list.querySelector('button[data-id]'); if (b) b.click(); }
      if (e.key === 'ArrowDown') { e.preventDefault(); move(null, 1); }
      if (e.key === 'Escape') close();
    });
    list.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); move(document.activeElement, e.key === 'ArrowDown' ? 1 : -1); }
      if (e.key === 'Escape') { close(); input.focus(); }
    });
  }
  function copyLink(url, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
    else done(false);
  }
  function share(text, url, toast) {
    if (navigator.share) { navigator.share({ title: text, text: text, url: url }).catch(function () {}); return; }
    copyLink(url, function (ok) { if (ok && toast) { toast.hidden = false; setTimeout(function () { toast.hidden = true; }, 2500); } else if (!ok) window.prompt('Copy this link:', url); });
  }

  // ---------- 1. inflation calculator ----------
  function initCalc() {
    var cur = $('calcCur'), yr = $('calcYear'), amt = $('calcAmount'), out = $('calcOut');
    function years() {
      var keep = yr.value, ys = Object.keys(D.cpi[cur.value].annual);
      yr.innerHTML = ys.map(function (y) { return '<option>' + y + '</option>'; }).join('');
      yr.value = ys.indexOf(keep) >= 0 ? keep : (ys.indexOf('1997') >= 0 ? '1997' : ys[0]);
    }
    function run() {
      var c = cur.value, p = GF.parseMoney(amt.value, c), y = yr.value, s = GF.SYMBOL[c];
      amt.placeholder = c === 'JPY' ? '5800' : '49.99';
      if (p.blank) { fieldError(amt, ''); out.innerHTML = '<p class="gf-note">Type a price to see what it comes to now.</p>'; return; }
      if (!p.ok) { fieldError(amt, p.error); out.innerHTML = '<p class="gf-note">Fix the price above to see the answer.</p>'; return; }
      if (p.value <= 0) { fieldError(amt, 'Type a price above zero.'); out.innerHTML = '<p class="gf-note">Fix the price above to see the answer.</p>'; return; }
      fieldError(amt, '');
      var a = p.value, r = GF.adjust(a, c, y), h = GF.hours(a, c, y);
      if (!r) { out.innerHTML = '<p class="gf-answer">No official index is loaded for ' + esc(y) + ' in ' + CUR[c] + ', so no figure is shown.</p>'; return; }
      out.innerHTML = '<p class="gf-answer"><b>' + fmt(a, c) + '</b> in ' + esc(y) + ' is about <b class="now">' + fmt(r.value, c) + '</b> in ' + esc(r.targetPeriod) + ' money' +
        (h ? ', or <b>' + h.hours.toFixed(1) + ' hours</b> of work at the average hourly wage of ' + esc(y) + ' (' + s + h.wage.toFixed(2) + ').' : '. Hours of work: unavailable, no official wage figure is loaded for that year.') + '</p>' +
        '<p class="gf-note">' + fmt(a, c) + ' × ' + r.targetIndex + ' (' + esc(r.targetPeriod) + ') ÷ ' + r.baseIndex + ' (' + esc(y) + ' annual average) = ' + fmt(r.value, c) + ' ' + GF.nearest(c) + '. ' + esc(r.publisher) + ', ' + esc(r.series) + '.</p>' + picture(a, c, y, r, h);
    }
    // The picture: then-and-now card, a year-by-year climb with game covers riding the bars, and what that money bought.
    function picture(a, c, y, r, h) {
      var P = typeof GF_CALC !== 'undefined' ? GF_CALC : null; if (!P) return '';
      var ann = D.cpi[c].annual, ys = Object.keys(ann).map(Number).filter(function (x) { return x >= +y; }).sort(function (p, q) { return p - q; });
      var base = ann[y], pts = ys.map(function (x) { return { y: x, v: a * ann[x] / base }; });
      pts.push({ y: 'Now', v: r.exact, now: 1 });
      var max = Math.max.apply(null, pts.map(function (p) { return p.v; })), step = Math.max(1, Math.round(pts.length / 6));
      var bars = pts.map(function (p, i) {
        var t = !p.now && i > 0 && i % step === 0 && i < pts.length - 2 ? P.top[p.y] : null, lab = p.now || i === 0 || (i % step === 0 && i < pts.length - 2);
        return '<li' + (p.now ? ' class="cc-now"' : '') + ' style="--h:' + Math.max(4, Math.round(p.v / max * 100)) + '%">' +
          (t ? '<a class="cc-sp" href="/years/' + p.y + '/" title="' + esc(t.t) + ' (' + p.y + ')"><img src="' + encodeURI(t.a) + '" alt="' + esc(t.t) + '" loading="lazy"></a>' : '') +
          (p.now ? '<b>' + fmt(r.value, c) + '</b>' : i === 0 ? '<b>' + fmt(a, c) + '</b>' : '') + '<i></i>' + (lab ? '<small>' + p.y + '</small>' : '') + '</li>';
      }).join('');
      var hw = P.hw[y], buy = (P.buy[c] || {})[y] || [];
      var hrs = h ? '<p class="cc-hrs"><span>' + new Array(Math.min(40, Math.floor(h.hours)) + 1).join('<i></i>') + '</span>' + h.hours.toFixed(1) + ' hours of work in ' + esc(y) + '</p>' : '';
      return '<div class="cc"><div class="cc-top"><div><small>' + esc(y) + '</small><b>' + fmt(a, c) + '</b></div><span class="cc-arrow" aria-hidden="true">→</span><div class="cc-big"><small>' + esc(r.targetPeriod) + '</small><b>' + fmt(r.value, c) + '</b></div>' +
        (hw ? '<a class="cc-hw" href="' + hw.u + '"><img src="' + hw.i + '" alt="' + esc(hw.n) + '"><small>New in ' + hw.y + ': ' + esc(hw.n) + '</small></a>' : '') + '</div>' + hrs +
        '<h2 class="cc-h">The same money, year by year</h2><ol class="cc-chart" aria-label="Value of ' + fmt(a, c) + ' from ' + esc(y) + ' in each later year">' + bars + '</ol><p class="gf-note">Each bar is what you would need that year to match ' + fmt(a, c) + ' in ' + esc(y) + '. The covers are a big game from that year.</p>' +
        (buy.length ? '<h2 class="cc-h">Games that launched in ' + esc(y) + '</h2><ul class="cc-shelf">' + buy.map(function (g) { return '<li><a href="' + g.u + '"><img src="' + encodeURI(g.a) + '" alt="" loading="lazy"><span>' + esc(g.t) + '</span><b>' + g.p + '</b></a></li>'; }).join('') + '</ul>' : '') + '</div>';
    }
    cur.addEventListener('change', function () { rememberMarket(cur.value); years(); run(); });
    yr.addEventListener('change', run); amt.addEventListener('input', run);
    var q = new URLSearchParams(location.search);
    cur.value = CUR[q.get('c')] ? q.get('c') : (market() || cur.value);
    years();
    if (q.get('y') && D.cpi[cur.value].annual[q.get('y')]) yr.value = q.get('y');
    if (q.get('a') && String(q.get('a')).length <= 24) amt.value = q.get('a');
    run();
  }

  // ---------- 2. compare two games or consoles ----------
  function initCompare() {
    var cur = $('cmpCur'), pay = $('cmpPay'), out = $('cmpOut'), side = { a: null, b: null };
    function url() { var p = new URLSearchParams(); if (side.a) p.set('a', side.a.id); if (side.b) p.set('b', side.b.id); p.set('m', cur.value); return location.pathname + '?' + p.toString(); }
    function render() {
      ['a', 'b'].forEach(function (k) { $('cmpName' + k.toUpperCase()).innerHTML = side[k] ? esc(label(side[k])) + ' <button type="button" class="tl-x" data-clear="' + k + '" aria-label="Remove ' + esc(label(side[k])) + '">×</button>' : '<span class="tl-empty">Nothing picked yet</span>'; });
      var c = cur.value, s = GF.SYMBOL[c], pp = GF.parseMoney(pay.value, c), p = null;
      if (pp.blank) fieldError(pay, '');
      else if (!pp.ok) fieldError(pay, pp.error);
      else if (pp.value <= 0) fieldError(pay, 'Hourly pay has to be above zero to work out hours.');
      else { fieldError(pay, ''); p = pp.value; }
      if (!side.a || !side.b) { out.innerHTML = '<p class="gf-note">Pick two things to compare. Both use the same country, the same kind of price (launch price) and the same target month.</p>'; try { history.replaceState(null, '', url()); } catch (e) {} return; }
      var fa = facts(side.a, c), fb = facts(side.b, c);
      function cell(f, fn) { return '<td>' + fn(f) + '</td>'; }
      function row(name, fn) { return '<tr><th scope="row">' + name + '</th>' + cell(fa, fn) + cell(fb, fn) + '</tr>'; }
      var rows = row('Launch year', function (f) { return f.status === 'not-released' ? '—' : f.year || '—'; }) +
        row('Launch price', function (f) { return f.status === 'not-released' ? 'Not released in ' + (c === 'USD' ? 'the US' : c === 'GBP' ? 'the UK' : 'Japan') : f.amount === null ? 'No price yet' : fmt(f.amount, c); }) +
        ((fa.status !== 'estimated' || fb.status !== 'estimated') ? row('Source', function (f) { return f.status === 'estimated' || f.amount === null ? '—' : chip(f.status); }) : '') +
        row('In today’s money', function (f) { return f.adjusted ? '<b>' + fmt(f.adjusted.value, c) + '</b>' : '—'; }) +
        row('Hours of work then', function (f) { return f.amount === null ? '—' : hrs(f.hours); }) +
        (p ? row('Hours at your pay (' + s + p.toFixed(c === 'JPY' ? 0 : 2) + ')', function (f) { return f.adjusted ? (f.adjusted.exact / p).toFixed(1) + 'h' : '—'; }) : '');
      var verdict = '';
      if (fa.adjusted && fb.adjusted) {
        var hi = fa.adjusted.exact >= fb.adjusted.exact ? side.a : side.b, lo = hi === side.a ? side.b : side.a;
        var x = Math.max(fa.adjusted.exact, fb.adjusted.exact), n = Math.min(fa.adjusted.exact, fb.adjusted.exact), pct = Math.round((x / n - 1) * 100);
        verdict = pct === 0 ? 'In today’s money the two cost about the same.' : '<b>' + esc(label(hi)) + '</b> cost about <b>' + pct + '% more</b> than ' + esc(label(lo)) + ' in today’s money (' + esc(fa.adjusted.targetPeriod) + ').';
      } else verdict = 'There isn’t a fair answer in ' + CUR[c] + ' yet: at least one side has no launch price there or no official index for its year. Try another country.';
      out.innerHTML = '<p class="gf-answer">' + verdict + '</p><div class="gf-table-wrap" role="region" tabindex="0" aria-label="Comparison (table)"><table class="gf-table tl-cmp tl-fit"><thead><tr><th scope="col">' + CUR[c] + '</th><th scope="col">' + esc(label(side.a)) + '</th><th scope="col">' + esc(label(side.b)) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="gf-actions"><button type="button" class="share-btn" id="cmpShare">Share this comparison</button> <a class="share-btn" href="/what-did-your-childhood-cost/?add=' + encodeURIComponent(side.a.id) + ',' + encodeURIComponent(side.b.id) + '&amp;c=' + c + '" data-kid="' + esc(side.a.id) + ',' + esc(side.b.id) + '">+ My Childhood</a> <span id="cmpToast" class="gf-toast" hidden>Link copied</span></p>' +
        '<p class="gf-note">Your hourly pay is only used on this screen. It is not saved and is not part of the shared link.</p>';
      try { history.replaceState(null, '', url()); } catch (e) {}
    }
    picker($('cmpA'), $('cmpListA'), function (i) { side.a = i; render(); });
    picker($('cmpB'), $('cmpListB'), function (i) { side.b = i; render(); });
    document.addEventListener('click', function (e) {
      var x = e.target.closest('[data-clear]'); if (x) { side[x.dataset.clear] = null; render(); }
      if (e.target.id === 'cmpShare') share(label(side.a) + ' vs ' + label(side.b) + ': which really cost more?', location.origin + url(), $('cmpToast'));
    });
    cur.addEventListener('change', function () { rememberMarket(cur.value); render(); }); pay.addEventListener('input', render);
    items();
    var q = new URLSearchParams(location.search);
    cur.value = CUR[q.get('m')] ? q.get('m') : (market() || cur.value);
    side.a = BY[q.get('a')] || null; side.b = BY[q.get('b')] || null;
    render();
  }

  // ---------- 3. What did your childhood cost? ----------
  // Saved list (version 2): { v: 2, cur, rows: [{ id, mode, mem: { USD: { paid, year } } }], pending: [...] }
  // Remembered prices belong to one item in one market: switching country never relabels $25 as £25.
  // A shared link (?i=…) is a read-only preview and never touches the saved list.
  var MODES = ['bought', 'gift', 'bundled'];
  var LINK_MAX = 6000, ROWS_MAX = 150;
  function compatible(i) { return i.kind === 'game' ? ((plat[i.game.platform] || {}).compat || []) : []; }
  function cleanRows(rows) {
    var seen = {}, out = [];
    (rows || []).forEach(function (r) {
      if (!r || typeof r.id !== 'string' || !BY[r.id] || seen[r.id] || out.length >= ROWS_MAX) return;
      seen[r.id] = 1;
      var mem = {};
      if (r.mem && typeof r.mem === 'object') Object.keys(CUR).forEach(function (c) { var m = r.mem[c]; if (m && (m.paid || m.year)) mem[c] = { paid: String(m.paid || '').slice(0, 24), year: String(m.year || '').slice(0, 4) }; });
      var mode = MODES.indexOf(r.mode) >= 0 ? r.mode : 'bought';
      if (mode === 'bundled' && BY[r.id].kind !== 'game') mode = 'bought';
      out.push({ id: r.id, mode: mode, mem: mem });
    });
    return out;
  }
  // Old saved lists (version 1) kept one price per row with no currency. Those prices are kept
  // aside until the owner says which money they were in.
  function migrate(saved) {
    if (!saved || typeof saved !== 'object') return null;
    if (saved.v === 2) return { v: 2, cur: CUR[saved.cur] ? saved.cur : 'USD', rows: cleanRows(saved.rows), pending: Array.isArray(saved.pending) ? saved.pending.filter(function (p) { return p && BY[p.id]; }).slice(0, ROWS_MAX) : [], kept: saved.kept && typeof saved.kept === 'object' ? saved.kept : {} };
    if (!Array.isArray(saved.rows)) return null;
    var rows = cleanRows(saved.rows.map(function (r) { return r && { id: r.id, mode: r.mode }; }));
    var pending = saved.rows.filter(function (r) { return r && BY[r.id] && (r.paid || r.year); }).map(function (r) { return { id: r.id, paid: String(r.paid || '').slice(0, 24), year: String(r.year || '').slice(0, 4) }; });
    return { v: 2, cur: CUR[saved.cur] ? saved.cur : 'USD', rows: rows, pending: pending, kept: {}, migratedFrom: 1 };
  }
  // ?i=id,id.g,id.b  (g = gift, b = came in the box). Untrusted: bounded, validated, deduplicated.
  function parseShared(q) {
    var raw = q.get('i');
    if (raw === null) return null;
    if (raw.length > LINK_MAX) return { error: 'This shared link is too long to read.' };
    var parts = raw.split(','), rows = [], skipped = 0, bad = 0, seen = {};
    if (parts.length > ROWS_MAX * 3) return { error: 'This shared link has too many items to read.' };
    parts.forEach(function (p) {
      var m = /^([a-z0-9]+(?:-[a-z0-9]+)*)(?:\.([gb]))?$/.exec(p.trim());
      if (!m) { if (p.trim()) bad++; return; }
      if (!BY[m[1]]) { skipped++; return; }
      if (seen[m[1]] || rows.length >= ROWS_MAX) return;
      seen[m[1]] = 1;
      rows.push({ id: m[1], mode: m[2] === 'g' ? 'gift' : m[2] === 'b' && BY[m[1]].kind === 'game' ? 'bundled' : 'bought', mem: {} });
    });
    if (!rows.length) return { error: skipped ? 'None of the items in this link are in our catalogue.' : 'This shared link couldn’t be read.' };
    return { cur: CUR[q.get('c')] ? q.get('c') : 'USD', rows: rows, skipped: skipped + bad };
  }
  function shareParam(rows) { return rows.map(function (r) { return r.id + (r.mode === 'bought' ? '' : '.' + r.mode.charAt(0)); }).join(','); }

  // One line of the sum for one market. A remembered price replaces the launch price, with its year.
  function lineFor(r, cur, rows) {
    var i = BY[r.id], f = facts(i, cur), mem = r.mem[cur] || {}, pp = GF.parseMoney(mem.paid, cur), py = GF.parseYear(mem.year, i.first || i.year, THIS_YEAR);
    var paid = pp.ok && pp.value > 0 ? pp.value : null;
    var o = { item: i, row: r, mode: r.mode, launch: f, memory: paid !== null, paidErr: pp.ok === false ? pp.error : pp.ok && pp.value <= 0 ? 'Type a price above zero, or leave it blank.' : '', yearErr: py.ok === false ? py.error : '', status: paid !== null ? 'memory' : f.status, adjusted: null, hours: null, counted: true, amount: null, year: null };
    if (py.ok === false && /from/.test(py.error) && i.first) o.yearErr = esc(i.name) + ' came out in ' + i.first + ', so pick ' + i.first + ' or later (up to ' + THIS_YEAR + ').';
    if (r.mode === 'bundled') {
      var c = compatible(i), host = rows.filter(function (x) { return c.indexOf(x.id) >= 0; })[0];
      o.host = host ? BY[host.id] : null; o.counted = false; o.amount = 0; o.year = f.year;
      return o;
    }
    o.amount = paid !== null ? paid : f.amount;
    o.year = paid !== null && py.ok ? py.value : f.year;
    if (o.amount !== null) { o.adjusted = GF.adjust(o.amount, cur, o.year); o.hours = GF.hours(o.amount, cur, o.year); }
    return o;
  }
  function total(lines) {
    var t = { n: 0, then: 0, now: 0, hours: 0, priced: 0, adjusted: 0, timed: 0, gaps: [] };
    lines.forEach(function (l) {
      if (!l.counted) return;
      t.n++;
      if (l.amount === null) { t.gaps.push(label(l.item) + ' (' + (l.launch.status === 'not-released' ? 'not released in this country' : 'no price for this country') + ')'); return; }
      t.priced++; t.then += l.amount;
      if (l.adjusted) { t.adjusted++; t.now += l.adjusted.exact; } else t.gaps.push(label(l.item) + ' (no official index for ' + l.year + ')');
      if (l.hours) { t.timed++; t.hours += l.hours.hours; }
    });
    return t;
  }
  // What the share card and link may say: totals and counts only, never a typed price or year.
  function summary(lines, all, cur) {
    var inc = lines.filter(function (l) { return (l.counted && l.adjusted) || (l.mode === 'bundled' && l.host); });
    var ys = inc.map(function (l) { return l.year; }).filter(function (y) { return y; });
    return { cur: cur, now: Math.round(all.now), then: Math.round(all.then), consoles: inc.filter(function (l) { return l.item.kind === 'console'; }).length,
      games: inc.filter(function (l) { return l.item.kind === 'game'; }).length, y1: ys.length ? Math.min.apply(null, ys) : null, y2: ys.length ? Math.max.apply(null, ys) : null,
      usesMemory: lines.some(function (l) { return l.counted && l.memory; }) };
  }

  // ---- what the picker and the bill need, with no page involved so the tests can call it ----
  var GROUPS = ['Consoles', 'Handhelds', 'Games'];
  function groupOf(i) { return i.kind === 'game' ? 2 : i.hw.type === 'handheld' ? 1 : 0; }
  function sales(g) { var m = /([\d.]+)\s*([MK])?/i.exec(g.sales || ''); return m ? parseFloat(m[1]) * (/k/i.test(m[2] || '') ? 0.001 : 1) : 0; }
  // Best sellers first, then our own rating, then the alphabet, so the order never shuffles.
  function popular(key) { return D.games.filter(function (g) { return g.platform === key; }).sort(function (a, b) { return sales(b) - sales(a) || (b.rating || 0) - (a.rating || 0) || a.title.localeCompare(b.title); }).map(function (g) { return BY[g.id]; }); }
  function ownedPlatforms(rows) {
    var ids = rows.map(function (r) { return r.id; });
    var own = (D.platforms || []).filter(function (p) { return ids.indexOf(p.console) >= 0 || (p.compat || []).some(function (x) { return ids.indexOf(x) >= 0; }); });
    return own.sort(function (a, b) { return (ids.indexOf(b.console) >= 0) - (ids.indexOf(a.console) >= 0) || BY[a.console].year - BY[b.console].year; });
  }
  // Rounded parts that always add up to the rounded total.
  function parts(vals) {
    var sum = Math.round(vals.reduce(function (a, b) { return a + b; }, 0)), out = vals.map(Math.floor), left = sum - out.reduce(function (a, b) { return a + b; }, 0);
    vals.map(function (v, i) { return [v - out[i], i]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, left).forEach(function (x) { out[x[1]]++; });
    return out;
  }
  function bill(rows, cur) {
    var lines = rows.map(function (r) { return lineFor(r, cur, rows); }), by = [0, 1, 2].map(function (g) { return lines.filter(function (l) { return groupOf(l.item) === g; }); });
    var t = by.map(total), now = parts(t.map(function (x) { return x.now; })), all = total(lines);
    return { lines: lines, all: all, now: now, total: now[0] + now[1] + now[2], count: by.map(function (x) { return x.length; }), priced: t.map(function (x) { return x.adjusted; }),
      waiting: lines.filter(function (l) { return l.mode === 'bundled' && !l.host; }), boxed: lines.filter(function (l) { return l.mode === 'bundled' && l.host; }) };
  }

  function initChildhood() {
    var curSel = $('kidCur'), listEl = $('kidItems'), out = $('kidOut'), banner = $('kidBanner');
    items();
    var q = new URLSearchParams(location.search), stored = load(KEY);
    var own = migrate(stored) || { v: 2, cur: market() || 'USD', rows: [], pending: [], kept: {} };
    if (market() && stored && stored.v === 2) own.cur = market();
    var preview = null, linkError = null, notice = '', low = false, undo = null, last = null;
    function persist() { var o = { v: 2, cur: own.cur, rows: own.rows, pending: own.pending || [], kept: own.kept || {} }; save(KEY, o); GFKid.refresh(); }
    function backup(reason) {
      var b = load(BACKUP); b = Array.isArray(b) ? b : [];
      b.unshift({ at: new Date().toISOString(), reason: reason, list: { v: 2, cur: own.cur, rows: own.rows, pending: own.pending || [], kept: own.kept || {} } });
      save(BACKUP, b.slice(0, 3));
    }
    function view() { return preview || own; }
    function cleanUrl() { try { history.replaceState(null, '', location.pathname); } catch (e) {} }

    // --- incoming link ---
    var shared = parseShared(q);
    if (shared && shared.error) linkError = shared.error;
    else if (shared) preview = shared;
    if (q.get('add') !== null && !preview) {
      var add = String(q.get('add')).slice(0, 400).split(',').filter(function (id) { return /^[a-z0-9-]{1,80}$/.test(id) && BY[id]; });
      var added = [];
      if (!own.rows.length && CUR[q.get('c')]) own.cur = q.get('c');
      add.forEach(function (id) { if (GFKid.addTo(own, id)) added.push(label(BY[id])); });
      notice = added.length ? 'Added ' + added.join(' and ') + ' to your list.' : add.length ? 'Already on your list.' : 'That item isn’t in our catalogue.';
      persist(); cleanUrl();
    }
    if (own.migratedFrom) { delete own.migratedFrom; if (own.pending.length) backup('upgrade'); persist(); }

    // --- banner: shared preview, link errors, storage, old prices, notices ---
    function bannerHtml() {
      var h = '';
      if (!storageOk) h += '<div class="kid-msg kid-warn">Your browser isn’t letting this page save, so your list will be lost when you close the tab. Download your receipt to keep it.</div>';
      if (linkError) h += '<div class="kid-msg kid-warn" role="alert"><b>' + esc(linkError) + '</b> Your own list is unchanged. <button type="button" class="share-btn" data-act="dismiss">OK</button></div>';
      if (preview) {
        h += '<div class="kid-shared" role="region" aria-label="Shared collection"><p class="kid-shared-h">Viewing a shared collection</p><p>This is someone else’s list of ' + plural(preview.rows.length, 'item') + ' in ' + CUR[preview.cur] + ' prices. It is a preview: nothing here changes your own list' + (own.rows.length ? ' of ' + plural(own.rows.length, 'item') : '') + '.' + (preview.skipped ? ' ' + plural(preview.skipped, 'item') + ' in the link ' + (preview.skipped === 1 ? 'wasn’t' : 'weren’t') + ' recognised and ' + (preview.skipped === 1 ? 'was' : 'were') + ' left out.' : '') + '</p>' +
          '<div class="gf-actions"><button type="button" class="share-btn" data-act="merge">＋ Add to mine</button><button type="button" class="share-btn" data-act="replace">Replace mine</button><button type="button" class="share-btn" data-act="mine">Back to mine</button></div><div id="kidConfirm"></div></div>';
      }
      if (!preview && own.pending && own.pending.length) {
        h += '<div class="kid-msg" role="region" aria-label="Prices from an older version"><p><b>We found prices you typed in an older version of this page:</b> ' + own.pending.slice(0, 6).map(function (p) { return esc(BY[p.id].name) + ' ' + esc(p.paid || '—') + (p.year ? ' (' + esc(p.year) + ')' : ''); }).join('; ') + (own.pending.length > 6 ? '…' : '') + '. That version didn’t record which money they were in. Which was it?</p><div class="gf-actions">' +
          Object.keys(CUR).map(function (c) { return '<button type="button" class="share-btn" data-pending="' + c + '">' + GF.SYMBOL[c] + ' ' + MONEY[c].toUpperCase() + '</button>'; }).join('') + '<button type="button" class="share-btn" data-pending="drop">Discard them</button></div></div>';
      }
      if (notice && !low) h += noteHtml();
      return h;
    }
    function noteHtml() {
      return '<div class="kid-msg kid-ok" role="status">' + esc(notice) + (undo ? ' <button type="button" class="share-btn" data-act="undo">Undo</button>' : '') + '</div>';
    }
    function confirmBox(html) { var el = $('kidConfirm'); if (!el) return; el.innerHTML = html ? '<div class="kid-confirm" role="alertdialog" aria-labelledby="kidConfirmText"><p id="kidConfirmText">' + html + '</p></div>' : ''; var b = el.querySelector('button'); if (b) b.focus(); }

    // --- the pictures you tap ---
    var gamesBox = $('kidGroups'), results = $('kidList'), search = $('kidAdd'), shown = {}, opened = {}, ownedKey = null, found = 12;
    function pic(i) { return i.kind === 'game' ? i.game.art : i.hw.img; }
    function rowOf(id) { return view().rows.filter(function (r) { return r.id === id; })[0]; }
    function tileHtml(i, sys) {
      return '<button type="button" class="kid-t" data-id="' + esc(i.id) + '" aria-pressed="false"><span class="kid-tp"><img src="' + esc(encodeURI(pic(i))) + '" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;' + (i.kind === 'game' ? 'this.remove()' : 'this.src=\'/art/consoles/fallback/' + esc(i.id) + '.svg\'') + '"></span><b>' + esc(i.name) + '</b>' + (sys ? '<small>' + esc(i.kind === 'game' ? i.sys : kindLabel(i)) + '</small>' : '') + '<i></i></button>';
    }
    function paintTiles() {
      var c = view().cur, on = {}; last.bill.lines.forEach(function (l) { on[l.item.id] = l; });
      document.querySelectorAll('.kid-t').forEach(function (b) {
        var i = BY[b.dataset.id], l = on[i.id], f = l ? null : facts(i, c), a = l ? l.amount : f.amount, st = l ? l.launch.status : f.status;
        b.setAttribute('aria-pressed', String(!!l));
        b.lastElementChild.textContent = l && l.mode === 'bundled' ? 'In the box' : a !== null && a !== undefined ? fmt(a, c) : st === 'not-released' ? 'Not sold in ' + IN[c] : 'No price yet';
      });
    }
    function plats(list) {
      return list.map(function (p) {
        var n = D.games.filter(function (g) { return g.platform === p.key; }).length, open = opened[p.key];
        return '<details class="kid-g" data-plat="' + p.key + '"' + (open ? ' open' : '') + '><summary><img src="' + esc(BY[p.console].hw.img) + '" alt="" loading="lazy" decoding="async"><span><b>' + esc(p.name) + '</b><small data-pn="' + p.key + '">' + n + ' games</small></span></summary><div class="kid-gb">' + (open ? platGames(p.key) : '') + '</div></details>';
      }).join('');
    }
    function platGames(key) {
      var l = popular(key), n = shown[key] || 12;
      return '<div class="kid-grid">' + l.slice(0, n).map(function (i) { return tileHtml(i); }).join('') + '</div>' + (l.length > n ? '<button type="button" class="kid-more" data-more="' + key + '">Show more <small>' + (l.length - n) + ' left</small></button>' : '');
    }
    // Consoles you ticked come first. This is only rebuilt when that changes, so an open group stays put while you tap.
    function paintGroups() {
      if (!$('kidP2').open || preview) return;
      var own2 = ownedPlatforms(own.rows), key = own2.map(function (p) { return p.key; }).join();
      if (key !== ownedKey) {
        if (own2.length && !Object.keys(opened).some(function (k) { return opened[k]; })) opened[own2[0].key] = true;
        ownedKey = key;
        var rest = D.platforms.filter(function (p) { return own2.indexOf(p) < 0; }).sort(function (a, b) { return BY[a.console].year - BY[b.console].year; });
        var none = own.rows.map(function (r) { return BY[r.id]; }).filter(function (i) { return i.kind === 'console' && !D.platforms.some(function (p) { return p.console === i.id || (p.compat || []).indexOf(i.id) >= 0; }); });
        gamesBox.innerHTML = (own2.length ? '<p class="kid-gh">For the consoles you had</p>' + plats(own2) + (rest.length ? '<details class="kid-rest"' + (opened.rest ? ' open' : '') + '><summary>Browse other consoles</summary>' + plats(rest) + '</details>' : '') : '<p class="kid-gh">Pick a console to see its games</p>' + plats(rest)) +
          (none.length ? '<p class="gf-note">We don’t have game lists for the ' + none.slice(0, 4).map(function (i) { return esc(i.name); }).join(', ') + (none.length > 4 ? ' and others' : '') + ' yet.</p>' : '');
      }
      D.platforms.forEach(function (p) {
        var el = gamesBox.querySelector('[data-pn="' + p.key + '"]'); if (!el) return;
        var n = D.games.filter(function (g) { return g.platform === p.key; }).length, k = own.rows.filter(function (r) { return BY[r.id].kind === 'game' && BY[r.id].game.platform === p.key; }).length;
        el.textContent = n + ' games' + (k ? ' · ' + k + ' selected' : '');
      });
    }
    function paintSearch() {
      var q2 = search.value.trim(); gamesBox.hidden = !!q2; results.hidden = !q2;
      if (!q2) { results.innerHTML = ''; return; }
      var r = GF.searchAll(q2, 5000), hw = r.hardware.map(function (h) { return BY[h.id]; }), gs = r.games.map(function (g) { return BY[g.id]; }), l = r.hardwareFirst ? hw.concat(gs) : gs.concat(hw);
      results.innerHTML = l.length ? '<p class="kid-gh" role="status">' + plural(l.length, 'match', 'matches') + '</p><div class="kid-grid">' + l.slice(0, found).map(function (i) { return tileHtml(i, true); }).join('') + '</div>' + (l.length > found ? '<button type="button" class="kid-more" data-more="?">Show more <small>' + (l.length - found) + ' left</small></button>' : '') : '<p class="tl-none" role="status">Nothing found. Try a shorter name, or a console such as SNES.</p>';
    }
    function paintHeads() {
      var B = last.bill, c = view().cur, HWN = [D.hardware.filter(function (h) { return h.type !== 'handheld'; }).length + ' consoles', D.hardware.filter(function (h) { return h.type === 'handheld'; }).length + ' handhelds', D.games.length + ' games'];
      [0, 1, 2].forEach(function (g) {
        $('kidN' + g).textContent = B.count[g] ? B.count[g] + ' selected · ' + (B.priced[g] ? fmt(B.now[g], c) + ' today' : B.lines.some(function (l) { return groupOf(l.item) === g && l.mode === 'bundled'; }) ? 'in the box' : 'no price yet') : 'Tap to browse ' + HWN[g];
        $('kidP' + g).classList.toggle('has', B.count[g] > 0);
      });
    }

    // --- the bill ---
    function monthOf(c) { return (GF.adjust(1, c, Object.keys(D.cpi[c].annual)[0]) || {}).targetPeriod || 'today'; }
    function paintBill() {
      var v = view(), c = v.cur, ro = !!preview, B = last.bill, all = B.all, tp = last.tp, name = ro ? 'Their gaming childhood' : 'My gaming childhood';
      var gaps = all.gaps.length || B.waiting.length ? '<p class="kid-gap"><b>Partial total.</b> ' + all.adjusted + ' of ' + (all.n + B.waiting.length) + ' items have a figure.' + (all.gaps.length ? ' Left out: ' + all.gaps.slice(0, 6).map(esc).join('; ') + (all.gaps.length > 6 ? ' and ' + (all.gaps.length - 6) + ' more' : '') + '.' : '') + (B.waiting.length ? ' Waiting for their console: ' + B.waiting.map(function (l) { return esc(l.item.name); }).join(', ') + '.' : '') + '</p>' : '';
      if (!v.rows.length) { out.innerHTML = '<div class="kid-paper kid-empty"><p class="kid-k">' + name + '</p><p class="kid-sum">' + fmt(0, c) + '</p><p>Nothing here yet. Start with the console that was under the telly.</p></div>'; return; }
      if (!all.adjusted) {
        out.innerHTML = '<div class="kid-paper"><p class="kid-k">' + name + '</p><p><b>Nothing to total yet.</b> ' + (B.waiting.length && B.waiting.length === B.lines.length ? 'Every item came in the box, so add the console they came with.' : all.priced ? 'None of the items has an official index for its year in ' + CUR[c] + '.' : 'None of the items has a ' + ADJ[c] + ' launch price. Try another country, or type the price you remember.') + (all.gaps.length ? ' Left out: ' + all.gaps.map(esc).join('; ') + '.' : '') + '</p></div>';
        return;
      }
      var art = B.lines.filter(function (l) { return pic(l.item); }).sort(function (a, b) { return (b.adjusted ? b.adjusted.exact : 0) - (a.adjusted ? a.adjusted.exact : 0); }), img = function (l) { return '<img src="' + esc(encodeURI(pic(l.item))) + '" alt="' + esc(l.item.name) + '" decoding="async" onerror="this.remove()">'; };
      var thumbs = art.slice(1, 8);
      out.innerHTML = '<div class="kid-paper"><div class="kid-top"><div><p class="kid-k">' + name + '</p><p class="kid-sum">' + fmt(B.total, c) + '</p><p class="kid-per">in ' + esc(tp) + ' money' + (gaps ? ', so far' : '') + '</p></div>' + (art[0] ? '<div class="kid-hero">' + img(art[0]) + '</div>' : '') + '</div>' +
        '<div class="kid-bar" role="img" aria-label="' + GROUPS.map(function (g, i) { return g + ' ' + fmt(B.now[i], c); }).join(', ') + '">' + B.now.map(function (n, g) { return n ? '<i class="kc' + g + '" style="width:' + (n / B.total * 100).toFixed(2) + '%"></i>' : ''; }).join('') + '</div>' +
        '<dl class="kid-leg">' + GROUPS.map(function (g, i) { return '<div><dt><i class="kc' + i + '"></i>' + g + '</dt><dd>' + fmt(B.now[i], c) + '</dd></div>'; }).join('') + '</dl>' +
        (thumbs.length ? '<div class="kid-thumbs">' + thumbs.map(img).join('') + (art.length > 8 ? '<span>+' + (art.length - 8) + '</span>' : '') + '</div>' : '') + gaps +
        (B.boxed.length ? '<p class="kid-gap">' + plural(B.boxed.length, 'game') + ' that came in the box ' + (B.boxed.length > 1 ? 'are' : 'is') + ' counted once, with the console.</p>' : '') + (last.sum.usesMemory ? '<p class="kid-gap">Includes prices ' + (ro ? 'someone' : 'you') + ' remembered.</p>' : '') +
        '</div><div class="kid-strip"><p><span>At launch</span><b>' + fmt(Math.round(all.then * 100) / 100, c) + '</b></p>' + (all.timed ? '<p><span>Hours of work</span><b>' + Math.round(all.hours) + (all.timed < all.n ? '*' : '') + '</b></p>' : '') + '<p><span>On the list</span><b>' + plural(v.rows.length, 'item') + '</b></p></div>';
    }
    function paintUnder() {
      var v = view(), ro = !!preview, ready = last.bill.all.adjusted > 0;
      $('kidNote').innerHTML = notice && low ? noteHtml() : '';
      $('kidActs').innerHTML = ro ? '<button type="button" class="share-btn" data-act="merge">Add to mine</button><button type="button" class="share-btn" data-act="mine">Back to mine</button>' : v.rows.length ? '<button type="button" class="kid-clear" id="kidClear">Clear all</button>' + (ready ? '<button type="button" class="kid-share" id="kidCard">Share my total</button>' : '') : '';
      $('kidShelf').innerHTML = v.rows.map(function (r) { var i = BY[r.id], n = esc(label(i)); return '<li>' + (ro ? '<span>' + n + '</span>' : '<button type="button" data-off="' + esc(r.id) + '" aria-label="Remove ' + n + '">' + esc(i.name) + ' <em aria-hidden="true">×</em></button>') + '</li>'; }).join('');
      $('kidEdit').hidden = !v.rows.length;
      var a = last.bill.all;
      $('kidFoot').innerHTML = v.rows.length ? 'Each item is adjusted from its own year, then added up. ' + (a.timed && a.timed < a.n ? '* Hours cover only the ' + plural(a.timed, 'item') + ' with an official wage figure for that year. ' : '') + 'A shared link carries only your list and the country. Prices and years you type stay on this device.' : '';
      $('kidLive').textContent = v.rows.length ? plural(v.rows.length, 'item') + ', ' + (ready ? fmt(last.bill.total, v.cur) + ' today' : 'no total yet') : 'List empty';
      $('kidFloat').innerHTML = ready ? '<b>' + fmt(last.bill.total, v.cur) + '</b> today · See total ↓' : ''; float();
    }
    function float() { $('kidFloat').hidden = !(last && last.bill.all.adjusted) || out.getBoundingClientRect().top < innerHeight - 70; }

    // --- details for anyone who wants them: gifts, boxed games, remembered prices ---
    function render(keepRows) {
      var v = view(), c = v.cur, s = GF.SYMBOL[c], ro = !!preview;
      curSel.value = c;
      if (!keepRows) banner.innerHTML = bannerHtml();
      document.body.classList.toggle('kid-previewing', ro);
      $('kidPick').hidden = ro;
      var B = bill(v.rows, c), lines = B.lines;
      last = { lines: lines, cur: c, bill: B, all: B.all, tp: monthOf(c), sum: summary(lines, B.all, c) };
      last.sum.now = B.total;
      if (!ro) { paintGroups(); paintHeads(); paintTiles(); }
      paintBill(); paintUnder();
      if (!$('kidEdit').open) { listEl.innerHTML = ''; return last; }
      function priceHtml(l) {
        var f = l.launch;
        if (l.mode === 'bundled') return l.host ? 'Came in the box with the ' + esc(l.host.name) + ', so it is counted once, with the console.' : '<b class="tl-warn">Not counted yet:</b> it came in the box, but no console it came with is on the list.';
        var price = l.amount === null ? (f.status === 'not-released' ? 'Not released in ' + IN[c] + '. Left out of the total.' : 'No ' + ADJ[c] + ' price yet. Left out of the total.') : fmt(l.amount, c) + ' in ' + l.year + (l.adjusted ? ' → <b>' + fmt(l.adjusted.value, c) + '</b> today' : ' → no official index for that year');
        return price + ' ' + (l.memory ? '<span class="ev-chip ev-unknown" title="The price you remember paying. Not a verified launch price.">Your memory</span>' : l.amount !== null ? chip(l.status) : '');
      }
      function otherMem(r) { return Object.keys(r.mem).filter(function (k) { return k !== c && r.mem[k] && r.mem[k].paid; }).map(function (k) { return GF.SYMBOL[k] + esc(r.mem[k].paid) + (r.mem[k].year ? ' (' + esc(r.mem[k].year) + ')' : '') + ' for ' + CUR[k]; }); }
      function bundleHelp(l, n) {
        if (ro || l.mode !== 'bundled' || l.host) return '';
        var opts = compatible(l.item).map(function (id) { return BY[id]; }).filter(Boolean);
        return '<div class="kid-bundle" role="group" aria-label="Pick the console it came with"><p>Which console did ' + esc(l.item.name) + ' come with? Add it and the game is counted once, with the console.</p><div class="gf-actions">' +
          opts.map(function (h) { return '<button type="button" class="share-btn" data-host="' + n + '" data-hw="' + h.id + '">＋ ' + esc(h.name) + '</button>'; }).join('') +
          '<button type="button" class="share-btn" data-unbundle="' + n + '">Undo: I bought it</button></div></div>';
      }
      if (keepRows && listEl.querySelectorAll('.tl-row').length === lines.length) lines.forEach(function (l, n) {
        listEl.querySelector('[data-price="' + n + '"]').innerHTML = priceHtml(l);
        var p = listEl.querySelector('[data-paid="' + n + '"]'), y = listEl.querySelector('[data-year="' + n + '"]');
        if (p) fieldError(p, l.paidErr); if (y) fieldError(y, l.yearErr);
      });
      else listEl.innerHTML = lines.map(function (l, n) {
        var r = v.rows[n], f = l.launch, mem = r.mem[c] || {}, others = otherMem(r), game = l.item.kind === 'game';
        var modes = '<option value="bought"' + (r.mode === 'bought' ? ' selected' : '') + '>Bought it</option><option value="gift"' + (r.mode === 'gift' ? ' selected' : '') + '>It was a gift</option>' + (game ? '<option value="bundled"' + (r.mode === 'bundled' ? ' selected' : '') + '>Came in the box with a console</option>' : '');
        return '<li class="tl-row' + (l.mode === 'bundled' && !l.host ? ' tl-row-warn' : '') + '"><div class="tl-row-top"><span class="tl-name">' + esc(label(l.item)) + ' <small>' + kindLabel(l.item) + ' · ' + (f.status === 'not-released' ? l.item.year : f.year) + '</small></span>' + (ro ? '' : '<button type="button" class="tl-x" data-del="' + n + '" aria-label="Remove ' + esc(label(l.item)) + '">×</button>') + '</div>' +
          '<div class="tl-row-price" data-price="' + n + '">' + priceHtml(l) + '</div>' +
          (ro ? '<div class="tl-row-ro">' + (r.mode === 'gift' ? 'A gift' : r.mode === 'bundled' ? 'Came in the box' : 'Bought') + '</div>' :
          '<div class="tl-row-ctl"><label>How you got it <select data-mode="' + n + '">' + modes + '</select></label>' +
          (r.mode === 'bundled' ? '' : '<label>Price you remember (' + s + ') <input type="text" inputmode="decimal" autocomplete="off" id="kidPaid' + n + '" data-paid="' + n + '" value="' + esc(mem.paid || '') + '" placeholder="' + (f.amount !== null ? f.amount : 'optional') + '"></label><label>Year you got it <input type="text" inputmode="numeric" autocomplete="off" maxlength="4" id="kidYear' + n + '" data-year="' + n + '" value="' + esc(mem.year || '') + '" placeholder="' + (f.year || l.item.year) + '"></label>') + '</div>') +
          (others.length && !ro ? '<p class="gf-note tl-kept">Also kept: ' + others.join('; ') + '. It comes back when you switch to that country.</p>' : '') +
          bundleHelp(l, n) + '</li>';
      }).join('');
      if (!(keepRows && listEl.querySelectorAll('.tl-row').length === lines.length)) lines.forEach(function (l, n) { var p = listEl.querySelector('[data-paid="' + n + '"]'), y = listEl.querySelector('[data-year="' + n + '"]'); if (p) fieldError(p, l.paidErr); if (y) fieldError(y, l.yearErr); });
      return last;
    }

    // --- actions ---
    function exitPreview(msg, withUndo) { preview = null; low = false; ownedKey = null; linkError = null; notice = msg || ''; undo = withUndo || null; cleanUrl(); render(); banner.scrollIntoView && banner.scrollIntoView({ block: 'nearest' }); }
    function doMerge(choices) {
      backup('add');
      var before = own.rows.length, kept = 0;
      if (!own.rows.length) own.cur = preview.cur;
      preview.rows.forEach(function (r) {
        var mine = own.rows.filter(function (x) { return x.id === r.id; })[0];
        if (mine) { kept++; if (choices && choices[r.id] === 'theirs') mine.mode = r.mode; return; }
        if (GFKid.addTo(own, r.id)) own.rows[own.rows.length - 1].mode = r.mode;
      });
      persist();
      var n = own.rows.length - before;
      exitPreview('Added ' + plural(n, 'item') + ' to your list.' + (kept ? ' ' + plural(kept, 'item was', 'items were') + ' already on it and kept your details.' : ''), 'add');
    }
    function startMerge() {
      var conflicts = preview.rows.filter(function (r) { var m = own.rows.filter(function (x) { return x.id === r.id; })[0]; return m && m.mode !== r.mode; });
      var curDiff = own.rows.length && own.cur !== preview.cur;
      if (!conflicts.length && !curDiff) return doMerge();
      var h = '';
      if (curDiff) h += 'This list was made with <b>' + CUR[preview.cur] + '</b> prices and yours uses <b>' + CUR[own.cur] + '</b>. The items will join your ' + CUR[own.cur] + ' list at ' + ADJ[own.cur] + ' prices; no money is converted, and your remembered prices are untouched. ';
      if (conflicts.length) h += 'These are on both lists, recorded differently:</p><ul class="kid-conf">' + conflicts.map(function (r) { var m = own.rows.filter(function (x) { return x.id === r.id; })[0], w = { bought: 'bought', gift: 'a gift', bundled: 'in the box' }; return '<li>' + esc(BY[r.id].name) + ': <label><input type="radio" name="kc-' + esc(r.id) + '" value="mine" checked> keep mine (' + w[m.mode] + ')</label> <label><input type="radio" name="kc-' + esc(r.id) + '" value="theirs"> use theirs (' + w[r.mode] + ')</label></li>'; }).join('') + '</ul><p>';
      confirmBox(h + '</p><div class="gf-actions"><button type="button" class="share-btn" data-act="merge-go">Add them</button><button type="button" class="share-btn" data-act="cancel">Cancel</button></div><p>');
    }
    function startReplace() {
      confirmBox('Replace your list' + (own.rows.length ? ' of ' + plural(own.rows.length, 'item') : '') + ' with this one? Your current list' + (own.rows.some(function (r) { return Object.keys(r.mem).length; }) ? ', including the prices you typed,' : '') + ' is kept as a backup so you can undo this.</p><div class="gf-actions"><button type="button" class="share-btn" data-act="replace-go">Replace my list</button><button type="button" class="share-btn" data-act="cancel">Cancel</button></div><p>');
    }
    function restoreBackup() { var b = load(BACKUP); if (!Array.isArray(b) || !b[0]) return; var m = migrate(b[0].list); if (!m) return; own = m; save(BACKUP, b.slice(1)); persist(); notice = 'Your previous list is back.'; undo = null; ownedKey = null; render(); }

    // --- share card and link ---
    var dlg = $('kidShareDlg'), fmtSel = 'wide', cardBlob = null;
    function publicUrl(withTotal) {
      var v = view(), u = location.origin + location.pathname + '?c=' + v.cur + '&i=' + shareParam(v.rows);
      if (withTotal && last && last.sum && last.sum.now > 0 && window.GFCard) u += '&s=' + encodeURIComponent(GFCard.encodeSummary(last.sum));
      return u;
    }
    function drawCard() {
      var msg = $('kidShareMsg'); cardBlob = null; msg.textContent = '';
      try {
        if (!window.GFCard) throw new Error('card');
        var w = fmtSel === 'wide' ? 1200 : 1080, h = fmtSel === 'wide' ? 630 : 1350;
        var img = GFCard.drawCard(GFCard.cardText(last.sum), w, h), cv = document.createElement('canvas');
        cv.width = w; cv.height = h; cv.getContext('2d').putImageData(new ImageData(img.data, w, h), 0, 0);
        var im = $('kidCardImg'); im.width = w; im.height = h;
        im.alt = 'Share card: my childhood cost ' + GFCard.money(last.sum.now, last.sum.cur) + ' in today’s money';
        im.src = cv.toDataURL('image/png');
        cv.toBlob(function (b) { cardBlob = b; if (!b) msg.textContent = 'This browser couldn’t make the image file. Try the full receipt instead.'; }, 'image/png');
      } catch (e) { msg.textContent = 'This browser couldn’t draw the card. The full receipt download still works.'; }
    }
    function revealText() {
      var v = view(), withTotal = $('kidShowTotal').checked;
      $('kidReveal').innerHTML = '<b>What the link shows:</b> the ' + plural(v.rows.length, 'item') + ' on your list and the country (' + CUR[v.cur] + ')' + (withTotal ? ', plus this card’s total (' + esc(GFCard.money(last.sum.now, last.sum.cur)) + ') in link previews' : '') + '. It never includes the prices or years you typed.' + (withTotal && last.sum.usesMemory ? ' The total uses prices you remembered.' : '') + ' The image itself shows only the totals and counts on it.';
    }
    function openShare() {
      render();
      if (!last || !last.sum || !(last.sum.now > 0)) return;
      if (!dlg || typeof dlg.showModal !== 'function') { share('What did your childhood cost? Here is mine.', publicUrl(false), $('kidToast')); return; }
      revealText(); drawCard();
      $('kidShareFile').hidden = !(navigator.canShare && window.File);
      dlg.showModal();
    }
    function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
    if (dlg) {
      dlg.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) { if (e.target === dlg) dlg.close(); return; }
        var msg = $('kidShareMsg'), name = 'gameflation-childhood-' + (fmtSel === 'wide' ? '1200x630' : '1080x1350') + '.png';
        if (b.dataset.fmt) { fmtSel = b.dataset.fmt; dlg.querySelectorAll('[data-fmt]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); drawCard(); }
        if (b.id === 'kidShareClose') dlg.close();
        if (b.id === 'kidSaveCard') { if (cardBlob) { download(cardBlob, name); msg.textContent = 'Image saved.'; } else msg.textContent = 'The image isn’t ready yet. Try again in a moment.'; }
        if (b.id === 'kidCopyLink') copyLink(publicUrl($('kidShowTotal').checked), function (ok) { msg.textContent = ok ? 'Link copied.' : 'Couldn’t copy. Here it is: ' + publicUrl($('kidShowTotal').checked); });
        if (b.id === 'kidShareFile') {
          if (!cardBlob) { msg.textContent = 'The image isn’t ready yet. Try again in a moment.'; return; }
          var file = new File([cardBlob], name, { type: 'image/png' }), data = { files: [file], title: 'My childhood cost', text: 'My childhood cost ' + GFCard.money(last.sum.now, last.sum.cur) + ' in today’s money. How much did yours cost?', url: publicUrl($('kidShowTotal').checked) };
          if (!navigator.canShare || !navigator.canShare({ files: [file] })) { download(cardBlob, name); msg.textContent = 'Sharing images isn’t supported here, so the image was downloaded instead.'; return; }
          navigator.share(data).then(function () { msg.textContent = 'Shared.'; }, function (err) { msg.textContent = err && err.name === 'AbortError' ? 'Share cancelled. Nothing was sent.' : 'Sharing didn’t work here. Download the image instead.'; });
        }
      });
      $('kidShowTotal').addEventListener('change', revealText);
    }

    // Detailed receipt (every line), drawn with the site fonts where they have loaded.
    function receipt() {
      var r = render(); if (!r || !r.all || !r.all.adjusted) return;
      var c = r.cur, W = 720, pad = 36, lh = 30;
      var body = '24px "VT323"' + ', monospace', head = '15px "Press Start 2P"' + ', monospace';
      var rows = r.lines.map(function (l) { return [label(l.item).toUpperCase() + ' ' + (l.year || ''), l.mode === 'bundled' ? (l.host ? 'IN THE BOX' : 'NOT COUNTED') : l.amount === null ? 'NO PRICE' : fmt(l.amount, c) + (l.mode === 'gift' ? ' GIFT' : '')]; });
      var counts = {}; r.lines.forEach(function (l) { if (l.counted && l.amount !== null) counts[l.status] = (counts[l.status] || 0) + 1; });
      var ev = Object.keys(counts).filter(function (k) { return k !== 'estimated'; }).map(function (k) { return counts[k] + ' ' + (k === 'memory' ? 'from memory' : (GF.STATUS[k] || GF.STATUS.unknown).label.toLowerCase()); }).join(' · ') || 'launch prices';
      var H = pad * 2 + lh * (rows.length + 11 + (r.all.gaps.length ? 1 : 0)) + 24;
      try {
        var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        var x = cv.getContext('2d'), y = pad + 10;
        x.fillStyle = '#171819'; x.fillRect(0, 0, W, H);
        x.fillStyle = '#F4EFE6'; x.fillRect(18, 18, W - 36, H - 36);
        x.fillStyle = '#171819'; x.textBaseline = 'top';
        var centre = function (t, f) { x.font = f; x.textAlign = 'center'; x.fillText(t, (W - 8) / 2, y); y += lh; };
        var pair = function (a, b, f) { x.font = f || body; var max = W - 8 - pad * 2 - x.measureText(b).width - 16; while (a.length > 4 && x.measureText(a).width > max) a = a.slice(0, -2); x.textAlign = 'left'; x.fillText(a, pad + 4, y); x.textAlign = 'right'; x.fillText(b, W - 26 - pad, y); y += lh; };
        var rule = function () { x.save(); x.setLineDash([8, 6]); x.lineWidth = 2; x.strokeStyle = '#171819'; x.beginPath(); x.moveTo(pad + 4, y + 8); x.lineTo(W - 26 - pad, y + 8); x.stroke(); x.restore(); y += lh - 8; };
        centre('GAMEFLATION STORES', head); y += 4;
        centre('WHAT MY CHILDHOOD COST', body);
        centre(CUR[c].toUpperCase(), body); rule();
        rows.forEach(function (p) { pair(p[0], p[1]); }); rule();
        pair('PAID AT THE TIME', r.all.priced ? fmt(Math.round(r.all.then * 100) / 100, c) : 'N/A');
        pair('IN ' + r.tp.toUpperCase() + ' MONEY', '≈ ' + fmt(Math.round(r.all.now), c), '28px "VT323", monospace');
        pair('HOURS OF WORK', r.all.timed ? r.all.hours.toFixed(1) + 'H' + (r.all.timed < r.all.n ? ' (PART)' : '') : 'UNAVAILABLE');
        if (r.all.gaps.length) centre('PARTIAL TOTAL: ' + r.all.adjusted + ' OF ' + r.all.n + ' ITEMS', body);
        rule();
        centre(ev.toUpperCase(), body);
        centre('GAMEFLATION.COM', body); y += 4;
        centre('WHAT DID YOUR CHILDHOOD COST?', '12px "Press Start 2P", monospace');
        cv.toBlob(function (b) { if (b) download(b, 'gameflation-childhood-receipt.png'); else { notice = 'This browser couldn’t make the receipt image.'; render(); } }, 'image/png');
      } catch (e) { notice = 'This browser couldn’t make the receipt image.'; render(); }
    }

    // --- events ---
    function toggleItem(id) {
      if (preview || !BY[id]) return;
      low = true; undo = null; notice = '';
      if (rowOf(id)) GFKid.dropFrom(own, id); else if (!GFKid.addTo(own, id)) notice = 'The list holds up to ' + ROWS_MAX + ' items.';
      persist(); render();
    }
    search.addEventListener('input', function () { found = 12; paintSearch(); paintTiles(); });
    search.addEventListener('keydown', function (e) { if (e.key === 'Escape' && search.value) { search.value = ''; paintSearch(); } });
    document.addEventListener('toggle', function (e) {
      var d = e.target; if (!d.matches || !d.matches('details')) return;
      if (d.id === 'kidP2' && d.open) { paintGroups(); paintTiles(); }
      if (d.id === 'kidEdit') render();
      if (d.className === 'kid-rest') opened.rest = d.open;
      if (d.dataset.plat) { opened[d.dataset.plat] = d.open; if (d.open && !d.querySelector('.kid-t')) { d.lastElementChild.innerHTML = platGames(d.dataset.plat); paintTiles(); } }
      float();
    }, true);
    var tick = 0; window.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(function () { tick = 0; float(); }); }, { passive: true }); window.addEventListener('resize', float);
    // Another tab, or a page you went back to, may have changed the list.
    function reread() { var m = migrate(load(KEY)) || { v: 2, cur: own.cur, rows: [], pending: [], kept: {} }; if (market()) m.cur = market(); own = m; if (!preview) { notice = ''; undo = null; render(); } }
    window.addEventListener('storage', function (e) { if (!e.key || e.key === KEY || e.key === 'gfMarket') reread(); });
    window.addEventListener('pageshow', function (e) { if (e.persisted) reread(); });
    curSel.addEventListener('change', function () {
      var from = view().cur, to = curSel.value, v = view();
      v.cur = to;
      if (!preview) {
        rememberMarket(to); persist();
        var kept = own.rows.filter(function (r) { return r.mem[from] && r.mem[from].paid; }).length, back = own.rows.filter(function (r) { return r.mem[to] && r.mem[to].paid; }).length;
        notice = kept ? 'Now showing ' + ADJ[to] + ' prices. The ' + plural(kept, 'price') + ' you typed in ' + MONEY[from] + ' ' + (kept === 1 ? 'is' : 'are') + ' kept with the ' + CUR[from] + ' list, not relabelled, and come back when you switch back.' + (back ? ' Your prices in ' + MONEY[to] + ' are back.' : '') : back ? 'Your prices in ' + MONEY[to] + ' are back.' : '';
        undo = null; low = false;
      }
      render();
    });
    listEl.addEventListener('change', function (e) {
      var t = e.target, n = t.dataset.mode;
      if (n === undefined || preview) return;
      own.rows[n].mode = MODES.indexOf(t.value) >= 0 ? t.value : 'bought'; persist(); render();
      var again = listEl.querySelector('[data-mode="' + n + '"]'); if (again) again.focus();
    });
    // Typing updates the figures in place so the box keeps focus; bad input shows an error and
    // clears the figure, and the text stays as typed.
    listEl.addEventListener('input', function (e) {
      var t = e.target, c = own.cur, n;
      if (preview) return;
      if (t.dataset.paid !== undefined) { n = t.dataset.paid; own.rows[n].mem[c] = own.rows[n].mem[c] || {}; own.rows[n].mem[c].paid = t.value.slice(0, 24); }
      else if (t.dataset.year !== undefined) { n = t.dataset.year; own.rows[n].mem[c] = own.rows[n].mem[c] || {}; own.rows[n].mem[c].year = t.value.slice(0, 4); }
      else return;
      var m = own.rows[n].mem[c]; if (!m.paid && !m.year) delete own.rows[n].mem[c];
      persist(); render(true);
    });
    document.addEventListener('click', function (e) {
      var t = e.target.closest('button, a'); if (!t) return;
      var d = t.dataset;
      if (t.classList.contains('kid-t')) return toggleItem(d.id);
      if (d.off) { toggleItem(d.off); var nx = $('kidShelf').querySelector('button') || $('kidP0').querySelector('summary'); nx.focus({ preventScroll: true }); return; }
      if (d.del !== undefined && !preview) return toggleItem(own.rows[Number(d.del)].id);
      if (d.more) {
        if (d.more === '?') { found += 24; var was = results.querySelectorAll('.kid-t').length; paintSearch(); paintTiles(); var f1 = results.querySelectorAll('.kid-t')[was]; if (f1) f1.focus({ preventScroll: true }); }
        else { var n0 = shown[d.more] || 12, box = t.parentNode; shown[d.more] = n0 + 24; box.innerHTML = platGames(d.more); paintTiles(); box.querySelectorAll('.kid-t')[n0].focus({ preventScroll: true }); }
        return;
      }
      if (t.id === 'kidFloat') return out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      if (d.host !== undefined && !preview) { GFKid.addTo(own, d.hw); notice = ''; persist(); render(); return; }
      if (d.unbundle !== undefined && !preview) { own.rows[d.unbundle].mode = 'bought'; notice = ''; persist(); render(); return; }
      if (d.pending) {
        if (d.pending !== 'drop') own.pending.forEach(function (p) { var r = own.rows.filter(function (x) { return x.id === p.id; })[0]; if (r && !(r.mem[d.pending] && r.mem[d.pending].paid)) r.mem[d.pending] = { paid: p.paid, year: p.year }; });
        notice = d.pending === 'drop' ? 'Old prices discarded.' : 'Old prices filed as ' + MONEY[d.pending] + '.'; own.pending = []; if (d.pending !== 'drop') own.cur = d.pending; persist(); render(); return;
      }
      switch (d.act) {
        case 'merge': return startMerge();
        case 'merge-go': var ch = {}; document.querySelectorAll('.kid-conf input:checked').forEach(function (x) { ch[x.name.slice(3)] = x.value; }); return doMerge(ch);
        case 'replace': return startReplace();
        case 'replace-go': backup('replace'); own = { v: 2, cur: preview.cur, rows: cleanRows(preview.rows), pending: [], kept: {} }; persist(); return exitPreview('Your list was replaced. The old one is saved as a backup.', 'replace');
        case 'cancel': return confirmBox('');
        case 'mine': return exitPreview('');
        case 'dismiss': linkError = null; cleanUrl(); return render();
        case 'undo': return restoreBackup();
      }
      if (t.id === 'kidClear' && !preview) { if (!own.rows.length) return; backup('clear'); own.rows = []; own.pending = []; persist(); notice = 'List cleared.'; undo = 'clear'; low = true; render(); }
      if (t.id === 'kidCard') openShare();
    });
    $('kidReceipt').addEventListener('click', function () { { if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('24px "VT323"'), document.fonts.load('15px "Press Start 2P"')]).then(receipt, receipt); else receipt(); } });
    window.addEventListener('popstate', function () { if (preview && !new URLSearchParams(location.search).get('i')) exitPreview(''); });
    render();
  }

  // Exposed for the automated tests only.
  window.GFTools = { parseShared: function (s) { items(); return parseShared(new URLSearchParams(s)); }, migrate: function (o) { items(); return migrate(o); },
    bill: function (rows, cur) { items(); return bill(cleanRows(rows), cur); }, popular: function (k) { items(); return popular(k).map(function (i) { return i.id; }); }, owned: function (rows) { items(); return ownedPlatforms(rows).map(function (p) { return p.key; }); }, shareParam: shareParam };
  function start() { if ($('calcAmount')) initCalc(); if ($('cmpA')) initCompare(); if ($('kidAdd')) initChildhood(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
