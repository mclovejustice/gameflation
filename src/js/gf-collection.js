// My Childhood: the one list of games and consoles a visitor had, used by every page.
// Kept on this device under gfChildhood, the key the calculator has always used:
//   { v: 2, cur, rows: [{ id, mode, mem }], pending: [], kept: { id: row } }
// "kept" holds the details of something taken off the list, so a typed price comes back if it is added again.
// Needs no catalogue, so it is small enough to load everywhere. The gift wishlist is a separate list.
var GFKid = (function (root) {
  'use strict';
  var KEY = 'gfChildhood', BACKUP = 'gfChildhoodBackup', MAX = 150, HOME = '/what-did-your-childhood-cost/';
  var ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/, CUR = { USD: 1, GBP: 1, JPY: 1 }, last = 0;
  function get(k) { try { return JSON.parse(root.localStorage.getItem(k)); } catch (e) { return null; } }
  function put(k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function market() { try { var v = String(root.localStorage.getItem('gfMarket') || '').replace(/"/g, ''); return CUR[v] ? v : null; } catch (e) { return null; } }
  function has(o, id) { return o.rows.some(function (r) { return r.id === id; }); }
  function read() {
    var s = get(KEY), o = { v: 2, cur: market() || 'USD', rows: [], pending: [], kept: {} };
    if (!s || typeof s !== 'object' || !Array.isArray(s.rows)) return o;
    var seen = {}, rows = s.rows.filter(function (r) { return r && typeof r.id === 'string' && ID.test(r.id) && !seen[r.id] && (seen[r.id] = 1); });
    if (CUR[s.cur]) o.cur = s.cur;
    if (s.v === 2) { o.rows = rows; o.pending = Array.isArray(s.pending) ? s.pending : []; o.kept = s.kept && typeof s.kept === 'object' ? s.kept : {}; return o; }
    // The first version kept one price per item with no currency. The calculator asks which money it was, so hold it back here.
    o.rows = rows.map(function (r) { return { id: r.id, mode: r.mode || 'bought', mem: {} }; });
    o.pending = rows.filter(function (r) { return r.paid || r.year; }).map(function (r) { return { id: r.id, paid: String(r.paid || ''), year: String(r.year || '') }; });
    o.old = s;
    return o;
  }
  function write(o) {
    if (o.old) { var b = get(BACKUP); b = Array.isArray(b) ? b : []; b.unshift({ at: new Date().toISOString(), reason: 'upgrade', list: o.old }); put(BACKUP, b.slice(0, 3)); }
    return put(KEY, { v: 2, cur: o.cur, rows: o.rows, pending: o.pending, kept: o.kept });
  }
  // Shared by this file and the calculator, so both treat a list the same way.
  function addTo(o, id) {
    if (has(o, id) || o.rows.length >= MAX) return false;
    var k = o.kept && o.kept[id]; o.rows.push(k && k.id === id ? { id: id, mode: k.mode || 'bought', mem: k.mem || {} } : { id: id, mode: 'bought', mem: {} });
    if (k) delete o.kept[id]; return true;
  }
  function dropFrom(o, id) {
    var n = -1; o.rows.forEach(function (r, i) { if (r.id === id) n = i; }); if (n < 0) return null;
    var r = o.rows.splice(n, 1)[0]; o.kept = o.kept || {};
    if (r.mode !== 'bought' || (r.mem && Object.keys(r.mem).length)) { o.kept[id] = r; var ks = Object.keys(o.kept); if (ks.length > 60) delete o.kept[ks[0]]; }
    return r;
  }
  function toggle(ids) {
    var o = read(), on = ids.every(function (id) { return has(o, id); }), full = false;
    ids.forEach(function (id) { if (on) dropFrom(o, id); else if (!has(o, id) && !addTo(o, id)) full = true; });
    return { ok: write(o), on: !on, full: full, count: o.rows.length };
  }
  function idsOf(el) { return String(el.getAttribute('data-kid') || '').split(',').filter(function (x) { return ID.test(x); }); }
  function refresh() {
    if (!root.document) return;
    var o = read(), n = o.rows.length;
    [].forEach.call(document.querySelectorAll('[data-kid-n]'), function (e) { if (e.textContent !== String(n)) e.textContent = n; e.hidden = !n; var a = e.closest('a'); if (a) { if (n) a.setAttribute('aria-label', 'My Childhood, ' + n + (n === 1 ? ' item' : ' items')); else a.removeAttribute('aria-label'); } });
    [].forEach.call(document.querySelectorAll('[data-kid]'), function (e) {
      var on = idsOf(e).every(function (id) { return has(o, id); }), what = e.getAttribute('data-kid-name');
      if (e.getAttribute('aria-pressed') === String(on)) return;
      e.setAttribute('role', 'button'); e.setAttribute('aria-pressed', String(on)); e.classList.toggle('kid-on', on);
      e.textContent = (on ? '✓ In ' : '+ ') + 'My Childhood'; if (what) e.setAttribute('aria-label', (on ? 'In My Childhood: ' : 'Add to My Childhood: ') + what);
    });
  }
  function say(msg) {
    var t = document.getElementById('kidToastAll');
    if (!t) { t = document.createElement('div'); t.id = 'kidToastAll'; t.className = 'kid-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = '<span></span><a href="' + HOME + '">See my total</a>'; t.firstChild.textContent = msg; t.classList.add('on');
    clearTimeout(last); last = setTimeout(function () { t.classList.remove('on'); }, 4000);
  }
  if (root.document) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-kid]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      var ids = idsOf(a); if (!ids.length) return;
      var r = toggle(ids); if (!r.ok) return; // nothing can be saved here: follow the link, which carries the item to the calculator
      e.preventDefault(); refresh(); say(r.full ? 'Your list is full at ' + MAX + ' items.' : r.on ? 'Added to My Childhood.' : 'Taken off My Childhood.');
    });
    document.addEventListener('keydown', function (e) { if (e.key === ' ' && e.target.matches && e.target.matches('a[data-kid]')) { e.preventDefault(); e.target.click(); } });
    root.addEventListener('storage', function (e) { if (!e.key || e.key === KEY) refresh(); });
    root.addEventListener('pageshow', function (e) { if (e.persisted) refresh(); });
    // Buttons drawn later (pop-ups, compare results) get their state as they arrive.
    var go = function () { refresh(); if (root.MutationObserver) { var q = 0; new MutationObserver(function () { if (q) return; q = setTimeout(function () { q = 0; if (document.querySelector('[data-kid]:not([aria-pressed])')) refresh(); }, 60); }).observe(document.body, { childList: true, subtree: true }); } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
  return { KEY: KEY, MAX: MAX, read: read, write: write, toggle: toggle, addTo: addTo, dropFrom: dropFrom, refresh: refresh, count: function () { return read().rows.length; } };
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = GFKid;
