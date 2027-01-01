/* Gamer Gift Planner. Date rules are shared with the build; the rest runs in the browser. */
var GFPlan = (function () {
  function d(y, m, n) { return new Date(y, m - 1, n); }
  function nthSunday(y, m, n) { var a = d(y, m, 1), off = (7 - a.getDay()) % 7; return d(y, m, 1 + off + (n - 1) * 7); }
  function easter(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, e = Math.floor(b / 4), f = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - e - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * f + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return d(y, Math.floor(n / 31), n % 31 + 1); }
  function rule(ev, lang, y) {
    if (ev === 'valentines') return d(y, 2, 14);
    if (ev === 'christmas') return d(y, 12, lang === 'de' ? 24 : 25);
    if (ev === 'fathers-day') { if (lang === 'es') return d(y, 3, 19); if (lang === 'de') { var x = easter(y); return d(y, x.getMonth() + 1, x.getDate() + 39); } return nthSunday(y, 6, 3); }
    return null;
  }
  function next(ev, lang, now) { var t = d(now.getFullYear(), now.getMonth() + 1, now.getDate()), a = rule(ev, lang, t.getFullYear()); return !a ? null : a < t ? rule(ev, lang, t.getFullYear() + 1) : a; }
  function iso(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function parse(s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); if (!m) return null; var x = d(+m[1], +m[2], +m[3]); return x.getDate() === +m[3] ? x : null; }
  function between(a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); }
  // Main gifts first choice to last: never dearer than asked, never another world than the one chosen.
  function rank(gifts, a, slot, daysLeft) {
    var order = 'abcd', want = slot === 'extra' ? 0 : Math.max(0, order.indexOf(a.band));
    return gifts.map(function (g, i) {
      var b = order.indexOf(g.b), s = 0;
      if (b > want) return null;
      if (g.h && daysLeft !== null && daysLeft < 21) return null;
      if (a.fan !== 'any' && g.f !== a.fan && g.f !== 'any') return null;
      if (a.fan === 'any' && g.f !== 'any') s -= 9;
      s += g.f === a.fan ? 12 : 3; s += g.k === a.kind ? 7 : 0; s -= (want - b) * 8;
      if (g.h && (a.ev === 'anniversary' || a.time === 'years')) s += 3;
      return { g: g, s: s - i / 1000 };
    }).filter(Boolean).sort(function (x, y) { return y.s - x.s; }).map(function (x) { return x.g; });
  }
  function rankFree(free, a) {
    return free.map(function (f, i) { return { f: f, s: (f.ev.indexOf(a.ev) >= 0 ? 4 : 0) + (f.time.indexOf(a.time) >= 0 ? 3 : 0) + (a.ev === 'fathers-day' && f.id === 'drawing' && a.time !== 'me' ? 3 : 0) + (a.ev === 'anniversary' && f.id === 'savepoint' ? 2 : 0) - i / 100, ok: f.ev.indexOf(a.ev) >= 0 && f.time.indexOf(a.time) >= 0 }; })
      .filter(function (x) { return x.ok; }).sort(function (x, y) { return y.s - x.s; }).map(function (x) { return x.f; });
  }
  return { rule: rule, next: next, iso: iso, parse: parse, between: between, rank: rank, rankFree: rankFree };
})();
if (typeof module !== 'undefined') module.exports = GFPlan;
if (typeof document !== 'undefined') (function () {
  var root = document.getElementById('gpApp'), src = document.getElementById('gpData'); if (!root || !src) return;
  var D = JSON.parse(src.textContent), U = D.ui, KEY = 'gfPlan', a = {}, pos = 0, sw = { main: 0, extra: 0, free: 0 }, done = false, began = false;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fill = function (s, o) { return s.replace(/\{(\w)\}/g, function (_, k) { return o[k]; }); };
  var track = function (n, p) { try { if (typeof gtag === 'function') gtag('event', n, Object.assign({ planner_language: D.lang, occasion: a.ev || '', page_path: location.pathname }, p || {})); } catch (e) {} };
  var byId = {}; D.gifts.forEach(function (g) { byId[g.id] = g; });
  var TIMES = function () { return a.ev === 'fathers-day' ? 'from' : 'time'; };
  function steps() { return (D.ev ? [] : ['ev']).concat(['fan', 'kind', 'time', 'band', 'date']); }
  function today() { return new Date(); }
  function fmt(x) { return x.toLocaleDateString(D.locale, { weekday: 'short', day: 'numeric', month: 'long' }); }
  function valid(o) { return o && D.evs[o.ev] && U.fan[o.fan] && U.kind[o.kind] && (o.ev === 'fathers-day' ? U.from[o.time] : U.time[o.time]) && U.band[o.band]; }
  function hash() { return '#p=' + [a.ev, a.fan, a.kind, a.time, a.band, a.date || '', sw.main, sw.extra, sw.free].join('.'); }
  function unhash(h) { var m = /[#&]p=([^&]+)/.exec(h || ''); if (!m) return null; var v = decodeURIComponent(m[1]).split('.'), o = { ev: v[0], fan: v[1], kind: v[2], time: v[3], band: v[4], date: GFPlan.parse(v[5]) ? v[5] : '' }; return valid(o) ? { a: o, sw: { main: Math.abs(+v[6]) || 0, extra: Math.abs(+v[7]) || 0, free: Math.abs(+v[8]) || 0 } } : null; }
  function save() { try { localStorage.setItem(KEY + (D.ev || ''), hash()); } catch (e) {} try { history.replaceState(null, '', hash()); } catch (e) {} }
  function opt(key, val, t, pic) { var on = a[key] === val; return '<button type="button" class="gp-o' + (pic ? ' gp-op' : '') + '" data-k="' + key + '" data-v="' + val + '" aria-pressed="' + on + '">' + (pic ? '<img src="' + esc(pic) + '" alt="" width="110" height="110" referrerpolicy="no-referrer">' : '') + '<span><b>' + esc(t[0]) + '</b>' + (t[1] ? '<small>' + esc(t[1]) + '</small>' : '') + '</span></button>'; }
  function question() {
    var S = steps(), s = S[pos], h = '', q, hint = '';
    if (s === 'ev') { q = U.qEvent; h = Object.keys(D.evs).map(function (k) { return opt('ev', k, [D.evs[k]]); }).join(''); }
    if (s === 'fan') { q = U.qFan; hint = U.qFanH; h = Object.keys(U.fan).map(function (k) { return opt('fan', k, U.fan[k], D.pics[k]); }).join(''); }
    if (s === 'kind') { q = U.qKind; h = Object.keys(U.kind).map(function (k) { return opt('kind', k, U.kind[k]); }).join(''); }
    if (s === 'time') { var T = TIMES(); q = T === 'from' ? U.qFrom : U.qTime; h = Object.keys(U[T]).map(function (k) { return opt('time', k, U[T][k]); }).join(''); }
    if (s === 'band') { q = U.qBand; hint = U.qBandH; h = Object.keys(U.band).map(function (k) { return opt('band', k, U.band[k]); }).join(''); }
    if (s === 'date') { q = U.qDate; hint = U.qDateH; var n = GFPlan.next(a.ev, D.lang, today()); if (a.date === undefined && n) a.date = GFPlan.iso(n); }
    root.className = 'gp gp-q-' + s;
    root.innerHTML = '<div class="gp-bar"><span>' + esc(fill(U.step, { n: pos + 1, t: S.length })) + '</span><i aria-hidden="true"><b style="width:' + Math.round((pos + 1) / S.length * 100) + '%"></b></i></div><h2 id="gpQ" tabindex="-1">' + esc(q) + '</h2>' + (hint ? '<p class="gp-h">' + esc(hint) + '</p>' : '') +
      (s === 'date' ? '<div class="gp-date"><input type="date" id="gpDate" aria-labelledby="gpQ" min="' + GFPlan.iso(today()) + '" value="' + esc(a.date || '') + '"><button type="button" class="gp-b" data-go="make">' + esc(U.go) + '</button>' + (GFPlan.next(a.ev, D.lang, today()) ? '' : '<button type="button" class="gp-l" data-go="nodate">' + esc(U.noDate) + '</button>') + '</div>' : '<div class="gp-opts">' + h + '</div>') +
      (pos ? '<button type="button" class="gp-l" data-go="back">' + esc(U.back) + '</button>' : '');
  }
  function pick(list, n, not) { var l = list.filter(function (x) { return !not || x.id !== not; }); return l.length ? l[n % l.length] : null; }
  function card(slot, g) {
    if (slot === 'free') return '<li class="gp-c gp-free"><div class="gp-t"><p class="gp-k">' + esc(U.free) + '</p><h3>' + esc(D.free[g.id][0]) + '</h3><p>' + esc(D.free[g.id][1]) + '</p>' + (g.id === 'coupons' ? '<button type="button" class="gp-b gp-b2 gp-np" data-go="coupons">' + esc(U.couponsB) + '</button>' : '') + '<button type="button" class="gp-l gp-np" data-swap="free">' + esc(U.swap) + '</button></div></li>';
    return '<li class="gp-c"><div class="gp-p"><img src="' + esc(g.i) + '" alt="' + esc(g.n) + '" width="220" height="220" referrerpolicy="no-referrer"></div><div class="gp-t"><p class="gp-k">' + esc(U[slot]) + '</p><h3>' + esc(g.n) + '</h3><p>' + esc(g.w) + '</p><p class="gp-m">' + esc(U.bandWord + (D.lang === 'fr' ? '\u00a0: ' : ': ') + U.band[g.b][1]) + '</p>' + (g.h ? '<p class="gp-m">' + esc(U.etsyN) + '</p>' : '') +
      '<a class="gp-b gp-np" href="' + esc(g.u) + '" target="_blank" rel="' + (g.s === 'etsy' ? '' : 'sponsored ') + 'noopener" data-gid="' + g.id + '" data-w="planner-' + slot + '">' + esc(U[g.s]) + '</a><button type="button" class="gp-l gp-np" data-swap="' + slot + '">' + esc(U.swap) + '</button></div></li>';
  }
  function plan(focus) {
    var date = GFPlan.parse(a.date), left = date ? GFPlan.between(today(), date) : null;
    var mains = GFPlan.rank(D.gifts, a, 'main', left), m = pick(mains, sw.main), ex = GFPlan.rank(D.gifts, a, 'extra', left).filter(function (g) { return !m || g.id !== m.id; });
    if (m) ex.sort(function (x, y) { return (x.k === m.k) - (y.k === m.k); });
    var e = pick(ex, sw.extra), f = pick(GFPlan.rankFree(D.freeRules, a), sw.free), made = (m && m.h) || (e && e.h), L = [];
    var add = function (off, label, text) { if (left === null) L.push([label, text]); else if (left >= off) { var x = new Date(date.getFullYear(), date.getMonth(), date.getDate() - off); L.push([left === off ? U.todayW : fmt(x), text]); } };
    if (left === null || left >= 0) {
      if (made) add(28, fill(U.weeks, { n: 4 }), U.orderHand);
      if (left === null || left >= 14) { if (made && left !== null && left < 28) L.push([U.todayW, U.orderHand]); add(14, fill(U.weeks, { n: 2 }), U.order); } else if (left > 0) L.push([U.todayW, U.orderNow]);
      add(7, U.week, U.arrive); add(2, U.days, U.wrap); add(0, U.onDay, U.give);
    }
    var head = left === null ? '' : left < 0 ? '' : left === 0 ? U.today : left === 1 ? U.dayLeft : fill(U.daysLeft, { n: left });
    root.className = 'gp gp-plan';
    root.innerHTML = '<div class="gp-head"><div><h2 id="gpQ" tabindex="-1">' + esc(fill(U.planFor, { e: D.evs[a.ev] })) + '</h2>' + (date ? '<p>' + esc(fmt(date)) + '</p>' : '') + '</div>' + (head ? '<p class="gp-left">' + esc(head) + '</p>' : '') + '</div>' +
      (left !== null && left < 0 ? '<p class="gp-warn">' + esc(U.late) + '</p>' : left !== null && left < 8 ? '<p class="gp-warn">' + esc(U.tight) + '</p>' : '') + '<p class="gp-tip">' + esc(U.tip[a.time]) + '</p>' +
      '<ul class="gp-cs">' + (m ? card('main', m) : '') + (e ? card('extra', e) : '') + (f ? card('free', f) : '') + '</ul>' +
      (L.length ? '<div class="gp-todo"><h3>' + esc(U.todo) + '</h3><ul>' + L.map(function (x, i) { return '<li><label><input type="checkbox" id="gpC' + i + '"><span><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '</span></label></li>'; }).join('') + '</ul></div>' : '') +
      '<div class="gp-acts gp-np"><button type="button" class="gp-b" data-go="print">' + esc(U.print) + '</button><button type="button" class="gp-b gp-b2" data-go="share">' + esc(U.share) + '</button><button type="button" class="gp-l" data-go="edit">' + esc(U.edit) + '</button><button type="button" class="gp-l" data-go="restart">' + esc(U.restart) + '</button></div>' +
      '<p class="gp-m gp-np" role="status" id="gpS">' + esc(U.saved) + '</p><p class="gp-m gp-np">' + esc(U.disclosure + ' ' + U.stock) + '</p><p class="gp-po">' + esc(fill(U.printNote, { u: 'gameflation.com' + D.base })) + '</p>';
    save();
    if (focus) show();
  }
  function show() { var q = document.getElementById('gpQ'), y = root.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .5) root.scrollIntoView({ block: 'start' }); if (q) q.focus({ preventScroll: true }); }
  root.addEventListener('click', function (ev) {
    var b = ev.target.closest('button,a'); if (!b) return;
    if (b.dataset.k) {
      if (!began) { began = true; track('planner_start'); }
      if (b.dataset.k === 'ev' && a.ev !== b.dataset.v) { delete a.time; delete a.date; }
      a[b.dataset.k] = b.dataset.v; sw = { main: 0, extra: 0, free: 0 }; pos++; question(); show(); return;
    }
    if (b.dataset.swap) { var s = b.dataset.swap; sw[s]++; if (s === 'main') sw.extra = 0; track('planner_swap', { slot: s }); plan(); var again = root.querySelector('[data-swap="' + s + '"]'); if (again) again.focus({ preventScroll: true }); return; }
    var g = b.dataset.go; if (!g) return;
    if (g === 'back') { pos--; question(); show(); }
    if (g === 'make' || g === 'nodate') { var v = document.getElementById('gpDate').value; a.date = g === 'nodate' ? '' : v; done = true; plan(true); track('planner_complete', { fandom: a.fan, gift_style: a.kind, budget_band: a.band }); }
    if (g === 'edit') { pos = 0; question(); show(); }
    if (g === 'restart') { a = D.ev ? { ev: D.ev } : {}; pos = 0; sw = { main: 0, extra: 0, free: 0 }; try { localStorage.removeItem(KEY + (D.ev || '')); history.replaceState(null, '', location.pathname); } catch (e) {} question(); show(); }
    if (g === 'print' || g === 'coupons') { document.body.classList.toggle('gp-only-coupons', g === 'coupons'); document.body.classList.toggle('gp-with-coupons', g === 'print' && !!root.querySelector('[data-go="coupons"]')); track('planner_print', { what: g }); window.print(); }
    if (g === 'share') { var u = location.origin + location.pathname + hash(), t = fill(U.planFor, { e: D.evs[a.ev] }); track('planner_share'); if (navigator.share) navigator.share({ title: t, url: u }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { document.getElementById('gpS').textContent = U.copied; }); }
  });
  document.addEventListener('click', function (e) {
    var l = e.target.closest('a[data-gid]'), c = e.target.closest('[data-coupons]');
    if (l) track('store_click', { product_id: l.dataset.gid, retailer: byId[l.dataset.gid] ? byId[l.dataset.gid].s : '', budget_band: byId[l.dataset.gid] ? byId[l.dataset.gid].b : '', placement: l.dataset.w, transport_type: 'beacon' });
    if (c) { document.body.classList.remove('gp-with-coupons'); document.body.classList.add('gp-only-coupons'); track('planner_print', { what: 'coupons' }); window.print(); }
  });
  if (D.ev) a.ev = D.ev;
  var old = unhash(location.hash); if (!old) { try { old = unhash(localStorage.getItem(KEY + (D.ev || ''))); } catch (e) {} }
  if (old && (!D.ev || old.a.ev === D.ev)) { a = old.a; sw = old.sw; plan(); } else question();
})();
