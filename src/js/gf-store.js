// Gift slider on game pages: arrows for the mouse; on a phone the row just swipes.
(function () {
  if (typeof document === 'undefined') return;
  [].forEach.call(document.querySelectorAll('.rs-slide'), function (s) {
    var row = s.querySelector('.rs-grid'), arr = s.querySelector('.rs-arr'); if (!row || !arr) return;
    var b = arr.querySelectorAll('button'), still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function state() { var max = row.scrollWidth - row.clientWidth; arr.hidden = max < 8; b[0].disabled = row.scrollLeft < 8; b[1].disabled = row.scrollLeft > max - 8; }
    arr.addEventListener('click', function (e) { var k = e.target.closest('button'); if (!k) return; var c = row.children, step = c[1].offsetLeft - c[0].offsetLeft, n = Math.max(1, Math.floor((row.clientWidth + 16) / step)); row.scrollBy({ left: +k.getAttribute('data-dir') * step * n, behavior: still ? 'auto' : 'smooth' }); });
    row.addEventListener('scroll', state, { passive: true }); window.addEventListener('resize', state); state();
  });
})();
/* Gameflation gift store: one search engine shared by the storefront search and the Gift Goblin,
   plus filters, sorting, Surprise me and the Wishlist. No dependencies. Works without it: the page is plain links. */
(function (root) {
  'use strict';
  // ---------------------------------------------------------------- search core (pure, tested in tests/run.js)
  var PHRASES = [[/\bgame ?boys?\b/g, 'gameboy'], [/\bplay ?stations?\b/g, 'playstation'], [/\b(mega ?drive|megadrive|sega genesis|genesis)\b/g, 'megadrive'],
    [/\b(nintendo ?64|n ?64)\b/g, 'n64'], [/\b(super nintendo|super nes|super famicom|snes)\b/g, 'snes'], [/\bpoke ?balls?\b/g, 'pokeball'], [/\bpac ?man\b/g, 'pacman'],
    [/\bgame ?cube\b/g, 'gamecube'], [/\bdream ?cast\b/g, 'dreamcast'], [/\bx ?box\b/g, 'xbox'], [/\bstreet ?fighter\b/g, 'streetfighter'], [/\bmega ?man\b/g, 'megaman'],
    [/\bt ?shirts?\b/g, 'tshirt'], [/\bheat[ -]?chang\w*\b/g, 'heatchange'], [/\bpokemon\b/g, 'pokemon'], [/\bpokmon|pokeman|pokemans\b/g, 'pokemon'], [/\bzelda'?s\b/g, 'zelda'], [/\bnintnedo|nintedo\b/g, 'nintendo'], [/\b(amiibos?|amibos?|ammibos?|amiboos?|amiibo'?s|ameebos?|amibbos?|amiibio|amiobo|amibio|amiiboo)\b/g, 'amiibo'], [/\b(fun[ck]os? ?pops?|pop vinyls?|fun[ck]os?)\b/g, 'funko']];
  var STOP = {};
  'a an the for of and with to on in my some something someone anyone who has have is are that this it i me we you get buy want need really idea ideas gift gifts present presents stuff thing things best good great cool nice gamer gamers gaming'.split(' ').forEach(function (w) { STOP[w] = 1; });
  var PEOPLE = {};
  'dad dads father husband wife mum mom mother boyfriend girlfriend brother sister him her son daughter friend partner uncle aunt grandad grandpa nan'.split(' ').forEach(function (w) { PEOPLE[w] = 1; });
  var KIDS = { kid: 1, kids: 1, child: 1, children: 1, boy: 1, boys: 1, girl: 1, girls: 1, toddler: 1, nephew: 1, niece: 1 }, TEENS = { teen: 1, teens: 1, teenager: 1, teenagers: 1 };
  var MOOD = { funny: 1, weird: 1, silly: 1, ridiculous: 1, novelty: 1, unusual: 1, quirky: 1, everything: 1 };
  var SYN = { lamp: ['light'], lights: ['light', 'lamp'], light: ['lamp'], cup: ['mug'], plushie: ['plush'], plushies: ['plush'], teddy: ['plush'], toy: ['plush', 'toy'], figure: ['figur', 'statu', 'amiibo', 'funko'], figures: ['figur', 'statu', 'amiibo', 'funko'], statue: ['statu', 'figur'], blanket: ['throw', 'blanket'], jigsaw: ['puzzl', 'jigsaw'], clock: ['clock', 'watch'], handheld: ['handheld'], book: ['book'], desk: ['desk', 'light', 'clock'], bag: ['backpack', 'bag'], drinkware: ['drinkwar', 'mug', 'tumbler'] };
  // character -> franchise as named in the catalogue
  var CHARS = { pikachu: 'Pokémon', gengar: 'Pokémon', snorlax: 'Pokémon', eevee: 'Pokémon', charizard: 'Pokémon', bulbasaur: 'Pokémon', squirtle: 'Pokémon', mew: 'Pokémon', link: 'Zelda', ganondorf: 'Zelda', ganon: 'Zelda', triforce: 'Zelda', hyrule: 'Zelda', yoshi: 'Super Mario', bowser: 'Super Mario', luigi: 'Super Mario', peach: 'Super Mario', toad: 'Super Mario', tails: 'Sonic', knuckles: 'Sonic', shadow: 'Sonic', eggman: 'Sonic', ryu: 'Street Fighter', ken: 'Street Fighter', chunli: 'Street Fighter', samus: 'Metroid', cloud: 'Final Fantasy', snake: 'Metal Gear', kirby: 'Kirby', blinky: 'Pac-Man', lara: 'Tomb Raider', masterchief: 'Halo', crash: 'Crash Bandicoot' };
  function norm(t) {
    var s = String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[’']/g, '').replace(/[^a-z0-9$]+/g, ' ');
    for (var i = 0; i < PHRASES.length; i++) s = s.replace(PHRASES[i][0], PHRASES[i][1]);
    return s.replace(/\s+/g, ' ').trim();
  }
  function stem(w) { return w.length > 4 ? w.replace(/(ing|ers|er|es|ed|s|e)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w; }
  function tokens(t) { var n = norm(t).replace(/\$/g, ' '); return n ? n.split(' ').map(stem) : []; }
  function bandsUpTo(n) { return n <= 25 ? ['a'] : n <= 60 ? ['a', 'b'] : n <= 150 ? ['a', 'b', 'c'] : ['a', 'b', 'c', 'd']; }
  // Turns "pokemon gifts under $25 for kids" into words to match plus the filters the sentence implies.
  function parseQuery(q) {
    var n = norm(q), out = { raw: String(q || '').trim(), words: [], chars: [], bands: null, age: null, stocking: false, mood: false };
    var m = n.match(/\b(?:under|below|less than|up to|max|around)\s*\$?\s*(\d{1,5})\b/) || n.match(/\$\s*(\d{1,5})\b/);
    if (m) { out.bands = bandsUpTo(+m[1]); out.max = +m[1]; n = n.replace(m[0], ' '); }
    if (/\b(cheap|inexpensive|budget|small gift)\b/.test(n)) { out.bands = out.bands || ['a']; n = n.replace(/\b(cheap|inexpensive|budget)\b/g, ' '); }
    if (/\b(premium|expensive|luxury|splurge)\b/.test(n)) { out.bands = ['c', 'd']; n = n.replace(/\b(premium|expensive|luxury|splurge)\b/g, ' '); }
    if (/\b(stocking (filler|stuffer)s?|secret santa)\b/.test(n)) { out.stocking = true; n = n.replace(/\b(stocking (filler|stuffer)s?|secret santa)\b/g, ' '); }
    n.replace(/\$/g, ' ').split(' ').forEach(function (w) {
      if (!w) return;
      if (KIDS[w]) { out.age = 'kids'; return; }
      if (TEENS[w]) { out.age = 'teen'; return; }
      if (PEOPLE[w] || STOP[w]) return;
      if (MOOD[w]) { out.mood = true; return; }
      var s = stem(w);
      if (CHARS[w] || CHARS[s]) out.chars.push({ w: s, fr: CHARS[w] || CHARS[s] });
      out.words.push({ w: s, alt: (SYN[w] || SYN[s] || []).slice() });
    });
    return out;
  }
  function hit(tok, w) { for (var i = 0; i < tok.length; i++) { if (tok[i] === w) return 3; } if (w.length >= 3) for (var j = 0; j < tok.length; j++) { if (tok[j].indexOf(w) === 0) return 2; } return 0; }
  // 0 = no match. Every word must be found; exact words outrank prefixes, and name matches outrank description matches.
  function score(doc, pq) {
    var total = 0;
    for (var i = 0; i < pq.words.length; i++) {
      var w = pq.words[i], s = hit(doc.name, w.w) * 2 || hit(doc.tok, w.w);
      if (!s) for (var k = 0; k < w.alt.length && !s; k++) s = hit(doc.name, w.alt[k]) || hit(doc.tok, w.alt[k]) ? 1 : 0;
      if (!s) return 0;
      total += s;
    }
    return total || 1;
  }
  // Spelling help. A typed word that matches nothing in the catalogue is swapped for the closest catalogue word: one slip for words of 4+ letters, two for 8+.
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return 9;
    var prev = [], i, j; for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) { var cur = [i], low = i;
      for (j = 1; j <= b.length; j++) { var v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1); cur[j] = v; if (v < low) low = v; }
      if (low > max) return 9; var prev2 = prev; prev = cur; }
    return prev[b.length];
  }
  function respell(pq, vocab) {
    pq.fixed = [];
    pq.words.forEach(function (w) {
      if (w.w.length < 4 || vocab[w.w]) return;
      for (var k in vocab) if (k.indexOf(w.w) === 0) return;
      for (var a = 0; a < w.alt.length; a++) if (vocab[w.alt[a]]) return;
      var max = w.w.length >= 8 ? 2 : 1, best = null, bd = 9, bn = 0;
      for (var v in vocab) { if (v.length < 4) continue; var d = dist(w.w, v, max); if (d < bd || (d === bd && vocab[v] > bn)) { bd = d; best = v; bn = vocab[v]; } }
      if (best && bd <= max) { pq.fixed.push([w.w, best]); w.w = best; w.alt = (SYN[best] || []).slice(); if (CHARS[best]) pq.chars.push({ w: best, fr: CHARS[best] }); }
    });
    return pq;
  }
  var core = { norm: norm, tokens: tokens, parseQuery: parseQuery, score: score, bandsUpTo: bandsUpTo, CHARS: CHARS, respell: respell, dist: dist };
  if (typeof module !== 'undefined' && module.exports) { module.exports = core; return; }
  root.GFStore = core;
  var doc = root.document; if (!doc) return;
  var $ = function (s, r) { return (r || doc).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || doc).querySelectorAll(s)); };
  function track(ev, p) { try { if (typeof root.gtag === 'function') root.gtag('event', ev, p || {}); } catch (e) {} }

  // ---------------------------------------------------------------- Wishlist (browser storage, no account)
  var KEY = 'gfWish.v1', mem = null, storageOk = true;
  var Wish = {
    ids: function () {
      if (mem) return mem.slice();
      try { var v = JSON.parse(root.localStorage.getItem(KEY) || 'null'); if (v && v.v === 1 && Array.isArray(v.ids)) return v.ids.filter(function (x) { return typeof x === 'string' && /^[a-z0-9-]{1,80}$/.test(x); }).slice(0, 300); } catch (e) { storageOk = false; }
      return [];
    },
    set: function (ids) {
      var u = []; ids.forEach(function (x) { if (u.indexOf(x) < 0) u.push(x); });
      try { root.localStorage.setItem(KEY, JSON.stringify({ v: 1, ids: u })); mem = null; storageOk = true; } catch (e) { mem = u; storageOk = false; }
      paintHearts(); return u;
    },
    has: function (id) { return Wish.ids().indexOf(id) >= 0; },
    toggle: function (id) { var l = Wish.ids(), i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else l.push(id); Wish.set(l); return i < 0; }
  };
  function paintHearts() {
    var l = Wish.ids();
    $$('[data-save]').forEach(function (b) { var on = l.indexOf(b.getAttribute('data-save')) >= 0; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('on', on); });
    $$('[data-wish-count]').forEach(function (e) { e.textContent = l.length; e.hidden = !l.length && e.hasAttribute('data-hide0'); });
  }
  var toastT;
  function toast(msg, action, fn) {
    var t = $('#gfToast'); if (!t) { t = doc.createElement('div'); t.id = 'gfToast'; t.className = 'gf-toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); doc.body.appendChild(t); }
    t.textContent = msg + ' ';
    if (action) { var b = doc.createElement('button'); b.type = 'button'; b.textContent = action; b.addEventListener('click', function () { t.classList.remove('show'); fn(); }); t.appendChild(b); }
    t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 6000);
  }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-save]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var id = b.getAttribute('data-save'), added = Wish.toggle(id);
    track(added ? 'wishlist_save' : 'wishlist_remove', { product_id: id });
    if (added) toast(storageOk ? 'Saved to your Wishlist.' : 'Saved for now. This browser is blocking storage, so it may not last.', 'View Wishlist', function () { root.location.href = '/retro-store/wishlist/'; });
    else toast('Removed from your Wishlist.', 'Undo', function () { Wish.toggle(id); });
    doc.dispatchEvent(new CustomEvent('gf:wish'));
  }, true);
  root.GFWish = Wish; paintHearts();
  root.addEventListener('storage', function (e) { if (e.key === KEY) paintHearts(); });

  // ---------------------------------------------------------------- storefront
  var bar = $('#rsBar'); if (!bar) return;
  bar.hidden = false;
  var cards = $$('.rs-sec .rs-c').map(function (el, i) {
    var a = $('a[data-gid]', el), g = function (k) { return el.getAttribute('data-' + k) || ''; }, name = $('.rs-t b', el).textContent;
    return { el: el, i: i, id: a.getAttribute('data-gid'), name: tokens(name + ' ' + $('.rs-t small', el).textContent), label: name, band: g('band'), type: g('type'), fr: g('fr') ? g('fr').split('|') : [], con: g('con') ? g('con').split('|') : [], shop: g('shop'), age: g('age').split('|'), size: g('size'), stocking: g('for') === 'stocking',
      tok: tokens(el.textContent + ' ' + g('k') + ' ' + g('type') + ' ' + g('fr').replace(/\|/g, ' ') + ' ' + g('con').replace(/\|/g, ' ') + ' ' + g('shop')) };
  });
  var VOCAB = {}; cards.forEach(function (c) { c.tok.forEach(function (t) { VOCAB[t] = (VOCAB[t] || 0) + 1; }); });
  function parse(q) { return respell(parseQuery(q), VOCAB); }
  var F = { band: $('#rsBand'), type: $('#rsType'), fr: $('#rsFr'), con: $('#rsCon'), shop: $('#rsShop'), age: $('#rsAge') }, Q = $('#rsQ'), SORT = $('#rsSort'), MAX = $('#rsMax');
  var TOP = { a: 25, b: 60, c: 150 }; // where each budget band ends; the last one has no top
  function maxVal() { var n = MAX ? parseInt(MAX.value.replace(/[^0-9]/g, ''), 10) : 0; return n > 0 ? n : 0; }
  var cnt = $('#rsCount'), none = $('#rsNone'), flat = $('#rsFlat'), secs = $$('.rs-sec'), chips = $('#rsChips');
  var BAND = { a: 0, b: 1, c: 2, d: 3 };
  function passes(c, pq) {
    for (var k in F) { var v = F[k] && F[k].value; if (!v) continue;
      if (k === 'type' && v === '__stocking') { if (!c.stocking) return false; }
      else if (k === 'age') { if (c.age.indexOf(v) < 0) return false; }
      else if (k === 'fr' || k === 'con') { if (c[k].indexOf(v) < 0) return false; }
      else if (c[k] !== v) return false; }
    var mx = maxVal(); if (mx && bandsUpTo(mx).indexOf(c.band) < 0) return false;
    if (pq.bands && !mx && !F.band.value && pq.bands.indexOf(c.band) < 0) return false;
    if (pq.age && !F.age.value && c.age.indexOf(pq.age) < 0) return false;
    if (pq.stocking && !c.stocking) return false;
    return true;
  }
  function find() {
    var pq = parse(Q.value), main = [], alt = [], frs = pq.chars.map(function (c) { return c.fr; });
    cards.forEach(function (c) {
      if (!passes(c, pq)) return;
      var s = pq.words.length ? score(c, pq) : 1;
      if (s) main.push([s, c]);
      else if (frs.length && c.fr.some(function (f) { return frs.indexOf(f) >= 0; })) alt.push([0, c]);
    });
    return { pq: pq, main: main, alt: alt };
  }
  function order(list, textual) {
    var s = SORT ? SORT.value : '';
    return list.slice().sort(function (p, q) {
      if (s === 'lo') return BAND[p[1].band] - BAND[q[1].band] || p[1].i - q[1].i;
      if (s === 'hi') return BAND[q[1].band] - BAND[p[1].band] || p[1].i - q[1].i;
      if (s === 'az') return p[1].label.localeCompare(q[1].label);
      if (s === 'za') return q[1].label.localeCompare(p[1].label);
      return (textual ? q[0] - p[0] : 0) || p[1].i - q[1].i;
    }).map(function (x) { return x[1]; });
  }
  var last = { main: [] };
  // We hold price ranges, not exact prices, so say when the top range can run past the number typed.
  function budgetNote() {
    var n = maxVal(); if (!n) return '';
    if (n < 25) return '. Our lowest range is “under $25”, so some of these may cost more than $' + n + '. Check the listing.';
    var b = bandsUpTo(n), t = b[b.length - 1];
    return TOP[t] === n ? '' : t === 'd' ? '. Gifts marked “$150+” may cost more than $' + n + '. Check the listing.' : '. Gifts marked “$' + TOP[b[b.length - 2]] + '–' + TOP[t] + '” may cost more than $' + n + '. Check the listing.';
  }
  function anyFilter() { for (var k in F) if (F[k] && F[k].value) return true; return maxVal() > 0; }
  function run(push) {
    var r = find(), textual = r.pq.words.length > 0, sorted = SORT && SORT.value, useFlat = !!(Q.value.trim() || sorted), any = anyFilter() || !!Q.value.trim();
    last = r;
    flat.innerHTML = ''; flat.hidden = !useFlat;
    if (useFlat) {
      secs.forEach(function (s) { s.hidden = true; });
      order(r.main, textual).forEach(function (c) { flat.appendChild(c.el.cloneNode(true)); });
      if (r.alt.length && textual) {
        var h = doc.createElement('li'); h.className = 'rs-alt'; h.textContent = (r.main.length ? 'More ' : 'Nothing with that exact name. Other ') + r.pq.chars.map(function (c) { return c.fr; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' and ') + ' gifts';
        flat.appendChild(h); order(r.alt).forEach(function (c) { flat.appendChild(c.el.cloneNode(true)); });
      }
      $$('.rs-c', flat).forEach(function (e) { e.hidden = false; });
    } else {
      var show = {}; r.main.forEach(function (x) { show[x[1].id] = 1; });
      secs.forEach(function (s) { var m = 0; $$('.rs-c', s).forEach(function (e) { var a = $('a[data-gid]', e), on = !!show[a.getAttribute('data-gid')]; e.hidden = !on; if (on) m++; }); s.hidden = !m; });
    }
    // Help me buy and the two lists always come after the results: after the last section while a filter is on, after the first one otherwise.
    var after = any ? secs[secs.length - 1] : secs[0], extra = [$('#hmb')].concat($$('.rs-dd'));
    if (after && extra[0] && after.nextElementSibling !== extra[0]) extra.forEach(function (e) { after.parentNode.insertBefore(e, after.nextSibling); after = e; });
    var n = r.main.length;
    cnt.hidden = !any; cnt.textContent = any ? 'Showing ' + n + ' of ' + cards.length + ' gifts' + (r.alt.length && textual ? ', plus ' + r.alt.length + ' related' : '') + (sorted === 'lo' || sorted === 'hi' ? '. Sorted by budget band, not exact price.' : '') + budgetNote() : '';
    renderNone(r, n);
    renderChips();
    paintHearts();
    $$('[data-rs-count]').forEach(function (e) { e.textContent = n; });
    if (push) { var q = new URLSearchParams(); for (var k in F) if (F[k] && F[k].value) q.set(k, F[k].value); if (maxVal()) q.set('max', maxVal()); if (Q.value.trim()) q.set('q', Q.value.trim()); if (sorted) q.set('sort', sorted); try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : '') + location.hash); } catch (e) {} }
  }
  function btn(label, fn) { var b = doc.createElement('button'); b.type = 'button'; b.className = 'rs-sug'; b.textContent = label; b.addEventListener('click', fn); return b; }
  function countWith(fn) { return cards.filter(fn).length; }
  var TYPEWORD = { mug: 'Drinkware', cup: 'Drinkware', tumbler: 'Drinkware', book: 'Books', plush: 'Plush', light: 'Lights', lamp: 'Lights', lego: 'LEGO', figur: 'Statues and figures', statu: 'Statues and figures', watch: 'Clocks and watches', clock: 'Clocks and watches' };
  function renderNone(r, n) {
    none.hidden = n > 0 || r.alt.length > 0; if (none.hidden) return;
    none.innerHTML = ''; var p = doc.createElement('p'); p.textContent = Q.value.trim() ? 'No gift matches “' + Q.value.trim() + '” with those filters. Try one of these:' : 'No gifts match all of those filters. Try one of these:'; none.appendChild(p);
    var box = doc.createElement('div'); box.className = 'rs-sugs'; none.appendChild(box);
    var frSeen = {}, tySeen = {};
    r.pq.words.forEach(function (w) {
      $$('option', F.fr).forEach(function (o) { if (o.value && !frSeen[o.value] && tokens(o.value).indexOf(w.w) >= 0) { frSeen[o.value] = 1; var c = countWith(function (x) { return x.fr.indexOf(o.value) >= 0; }); box.appendChild(btn('All ' + o.value + ' gifts (' + c + ')', function () { reset(true); F.fr.value = o.value; run(true); })); } });
      var t = TYPEWORD[w.w]; if (t && !tySeen[t]) { tySeen[t] = 1; var c2 = countWith(function (x) { return x.type === t; }); if (c2) box.appendChild(btn('All ' + t.toLowerCase() + ' (' + c2 + ')', function () { reset(true); F.type.value = t; run(true); })); }
    });
    r.pq.chars.forEach(function (c) { if (!frSeen[c.fr]) { frSeen[c.fr] = 1; box.appendChild(btn('All ' + c.fr + ' gifts', function () { reset(true); F.fr.value = c.fr; run(true); })); } });
    for (var k in F) (function (k) { if (F[k] && F[k].value) box.appendChild(btn('Drop the ' + F[k].options[F[k].selectedIndex].text.replace(/\s*\(\d+\)$/, '') + ' filter', function () { F[k].value = ''; run(true); })); })(k);
    if (maxVal()) box.appendChild(btn('Drop the $' + maxVal() + ' budget', function () { MAX.value = ''; run(true); }));
    box.appendChild(btn('Ask the Gift Goblin', function () { var h = $('#hmb'); if (h) { h.open = true; var fc = $('#hmbFC'); if (fc && Q.value.trim()) fc.value = Q.value.trim(); h.scrollIntoView({ behavior: 'smooth' }); } }));
    track('store_no_results', { filters: Object.keys(F).filter(function (k) { return F[k] && F[k].value; }).join(',') });
  }
  function renderChips() {
    if (!chips) return; chips.innerHTML = '';
    for (var k in F) (function (k) { if (!F[k] || !F[k].value) return; var b = btn(F[k].options[F[k].selectedIndex].text.replace(/\s*\(\d+\)$/, '') + ' ×', function () { F[k].value = ''; run(true); }); b.className = 'rs-chip'; b.setAttribute('aria-label', 'Remove filter ' + b.textContent.replace(' ×', '')); chips.appendChild(b); })(k);
    if (maxVal()) { var mb = btn('Up to $' + maxVal() + ' ×', function () { MAX.value = ''; run(true); }); mb.className = 'rs-chip'; mb.setAttribute('aria-label', 'Remove filter Up to $' + maxVal()); chips.appendChild(mb); }
    chips.hidden = !chips.children.length;
    $$('[data-filter-count]').forEach(function (e) { e.textContent = chips.children.length || ''; });
    var on = chips.children.length + (Q.value.trim() ? 1 : 0); $$('[data-clear-all]').forEach(function (e) { e.hidden = !on; }); $$('[data-clear-count]').forEach(function (e) { e.textContent = on || ''; });
    $$('.rs-fr-t').forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-fr') === F.fr.value); t.setAttribute('aria-pressed', t.getAttribute('data-fr') === F.fr.value ? 'true' : 'false'); });
  }
  function reset(keepQ) { for (var k in F) if (F[k]) F[k].value = ''; if (MAX) MAX.value = ''; if (!keepQ) Q.value = ''; if (SORT) SORT.value = ''; }
  for (var k in F) if (F[k]) (function (k) { F[k].addEventListener('change', function () { if (k === 'band' && F.band.value && MAX) MAX.value = ''; run(true); }); })(k);
  // A typed budget and a chosen band would fight each other, so using one clears the other.
  var mt; if (MAX) {
    MAX.addEventListener('input', function () { var c = MAX.value.replace(/[^0-9]/g, ''); if (c !== MAX.value) MAX.value = c; if (c) F.band.value = ''; clearTimeout(mt); mt = setTimeout(function () { run(true); }, 250); });
    MAX.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); MAX.blur(); } });
  }
  if (SORT) SORT.addEventListener('change', function () { try { root.localStorage.setItem('gfStoreSort', SORT.value); } catch (e) {} run(true); });
  var qt; Q.addEventListener('input', function () { clearTimeout(qt); qt = setTimeout(function () { run(true); }, 120); });
  $('#rsReset').addEventListener('click', function () { reset(); run(true); });
  // The same clear, reachable from anywhere down the page: in the bottom bar on a phone, floating on a computer.
  $$('[data-clear-all]').forEach(function (b) { b.addEventListener('click', function () { reset(); run(true); $('#rsTop').scrollIntoView({ block: 'start' }); }); });
  var goBtn = $('#rsGo'); if (goBtn) goBtn.addEventListener('click', function () { run(true); var n = cnt ? cnt.textContent.replace(/\s+/g, ' ').trim() : ''; toast(n ? 'Filters applied: ' + n : 'Filters applied'); var top = $('#rsCount') || $('#rsTop'); if (top) top.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  doc.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-set]'); if (!t) return;
    e.preventDefault(); var kv = t.getAttribute('data-set').split('='), same = F[kv[0]] && F[kv[0]].value === kv[1];
    if (kv[0] === 'q') Q.value = kv[1]; else if (F[kv[0]]) { F[kv[0]].value = same ? '' : kv[1]; if (kv[0] === 'band' && MAX) MAX.value = ''; }
    run(true); var top = $('#rsTop'); if (top && t.hasAttribute('data-jump')) top.scrollIntoView({ behavior: 'smooth' });
  });
  var fd = $('#rsFd');
  if (fd && root.matchMedia && root.matchMedia('(max-width:700px)').matches) fd.open = false; // filters start folded away on a phone
  var mbS = $('#mbSearch'), mbF = $('#mbFilters');
  if (mbS) mbS.addEventListener('click', function () { $('#rsTop').scrollIntoView({ behavior: 'smooth' }); setTimeout(function () { Q.focus(); }, 300); });
  if (mbF) mbF.addEventListener('click', function () { fd.open = true; fd.scrollIntoView({ behavior: 'smooth' }); });
  var sp = new URLSearchParams(location.search);
  for (var k2 in F) { var v = sp.get(k2); if (v && F[k2] && [].some.call(F[k2].options, function (o) { return o.value === v; })) F[k2].value = v; }
  if (sp.get('for') === 'stocking' && !sp.get('type')) F.type.value = '__stocking';
  if (MAX && !F.band.value && /^[0-9]{1,5}$/.test(sp.get('max') || '')) MAX.value = sp.get('max');
  if (sp.get('q')) Q.value = sp.get('q');
  if (SORT) { var sv = sp.get('sort'); if (!sv) { try { sv = root.localStorage.getItem('gfStoreSort') || ''; } catch (e) {} } if (sv && [].some.call(SORT.options, function (o) { return o.value === sv; })) SORT.value = sv; }
  run(false);

  // ---------------------------------------------------------------- Gift Goblin (uses the same matcher as the search box)
  var box = $('#hmb'); if (!box) return;
  box.hidden = false;
  // The help panel sits after the gifts, a long way down, so the jump is instant. Checked twice because cards above can settle after the first jump.
  function toHelp() { box.open = true; box.scrollIntoView({ block: 'start' }); setTimeout(function () { if (Math.abs(box.getBoundingClientRect().top) > 90) box.scrollIntoView({ block: 'start' }); }, 250); }
  $$('a[href="#hmb"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); toHelp(); }); });
  if (location.hash === '#hmb') toHelp();
  var MID = { a: 15, b: 40, c: 100, d: 250 }, LOW = { a: 5, b: 25, c: 60, d: 150 }, HIGH = { a: 25, b: 60, c: 150, d: null };
  var out = $('#hmbOut'), grid = $('#hmbGrid'), head = $('#hmbHead'), say = $('#hmbSay'), wild = $('#hmbWild'), wildGrid = $('#hmbWildGrid');
  var state = { picks: [], locked: {}, removed: {}, shown: {} };
  function val(n) { var e = $('input[name="' + n + '"]:checked', box); return e ? e.value : ''; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function answers() {
    var typed = ($('#hmbFC').value || '').trim(), own = parseFloat($('#hmbBC').value);
    return { budget: own > 0 ? own : +val('hmbB') || 100, mode: val('hmbM') || 'few', size: val('hmbS') || 'any', who: val('hmbW') || '', frs: $$('input[name="hmbFr"]:checked', box).map(function (i) { return i.value; }), typed: typed, pq: parse(typed) };
  }
  var WHO = { collector: ['Statues and figures', 'Collector accessories', 'Replicas', 'Books'], nostalgic: ['Mini consoles', 'Handhelds', 'Books', 'Arcade cabinets'], practical: ['Drinkware', 'Clothing and bags', 'Homeware', 'Controllers and add-ons', 'Clocks and watches', 'Desk and storage'], room: ['Lights', 'Wall art', 'Arcade cabinets', 'Homeware', 'Desk and storage', 'LEGO'], silly: ['Toys and games', 'Plush', 'Ornaments', 'Drinkware'], everything: ['Books', 'Wall art', 'LEGO', 'Music'], casual: ['Drinkware', 'Plush', 'Toys and games', 'Lights'], hardcore: ['Controllers and add-ons', 'Handhelds', 'Collector accessories', 'Statues and figures'] };
  function candidates(a) {
    var fav = [], rest = [];
    cards.forEach(function (c) {
      if (state.removed[c.id]) return;
      if (a.size !== 'any' && c.size !== a.size && !(a.size === 'small' && c.size === 'mid' && c.band === 'a')) return;
      if (a.pq.age && c.age.indexOf(a.pq.age) < 0) return;
      var s = 0;
      if (a.frs.length && c.fr.some(function (f) { return a.frs.indexOf(f) >= 0; })) s = 4;
      if (a.pq.words.length) { var t = score(c, a.pq); if (t) s = Math.max(s, 4 + t); else if (a.pq.chars.some(function (ch) { return c.fr.indexOf(ch.fr) >= 0; })) s = Math.max(s, 2); }
      if (a.who && WHO[a.who] && WHO[a.who].indexOf(c.type) >= 0) s += 1.5;
      if ($('.rs-img', c.el)) s += 0.5;
      if (c.el.getAttribute('data-kind') === 'direct') s += 0.3;
      ((a.frs.length || a.pq.words.length) && s >= 2 ? fav : rest).push([s, c]);
    });
    return { fav: fav, rest: rest, wanted: a.frs.length > 0 || a.pq.words.length > 0 };
  }
  // Chooses gifts whose budget bands plausibly fit. Bands are ranges, so totals are shown as a range, never a promise.
  function choose(list, a, have) {
    var picks = have.slice(), spent = picks.reduce(function (t, c) { return t + MID[c.band]; }, 0), max = a.mode === 'one' ? 2 : Math.min(12, Math.max(5, Math.floor(a.budget / 20)));
    var pool = shuffle(list.slice()).sort(function (p, q) { return q[0] - p[0] || (state.shown[p[1].id] || 0) - (state.shown[q[1].id] || 0); }).map(function (x) { return x[1]; });
    if (a.mode === 'one') pool.sort(function (p, q) { return BAND[q.band] - BAND[p.band]; });
    for (var pass = 0; pass < 2; pass++) pool.forEach(function (c) {
      if (picks.length >= max || picks.indexOf(c) >= 0) return;
      if (LOW[c.band] > a.budget) return;
      if (spent + MID[c.band] > a.budget * 1.05 && !(picks.length === 0 && LOW[c.band] <= a.budget)) return;
      if (!pass && picks.some(function (p) { return p.type === c.type; })) return;
      picks.push(c); spent += MID[c.band];
    });
    return picks;
  }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function pickCard(c, wildcard) {
    var li = c.el.cloneNode(true); li.hidden = false; li.classList.add('hmb-p');
    var tools = doc.createElement('div'); tools.className = 'hmb-tools';
    if (!wildcard) { var lock = doc.createElement('button'); lock.type = 'button'; lock.className = 'hmb-t' + (state.locked[c.id] ? ' on' : ''); lock.setAttribute('aria-pressed', state.locked[c.id] ? 'true' : 'false'); lock.textContent = state.locked[c.id] ? 'Locked in' : 'Lock this in'; lock.addEventListener('click', function () { state.locked[c.id] = !state.locked[c.id]; track('gift_helper_lock', { product_id: c.id }); render(false); }); tools.appendChild(lock); }
    var rm = doc.createElement('button'); rm.type = 'button'; rm.className = 'hmb-t'; rm.textContent = 'Not this one'; rm.addEventListener('click', function () { state.removed[c.id] = 1; delete state.locked[c.id]; render(true); }); tools.appendChild(rm);
    li.appendChild(tools); return li;
  }
  function render(fresh) {
    var a = answers(), cand = candidates(a), keep = state.picks.filter(function (c) { return state.locked[c.id] && !state.removed[c.id]; });
    var picks = fresh ? choose(cand.wanted ? cand.fav : cand.rest, a, keep) : state.picks.filter(function (c) { return !state.removed[c.id]; });
    var wildcards = [];
    if (fresh && cand.wanted && picks.length < (a.mode === 'one' ? 1 : 3)) wildcards = choose(cand.rest, a, picks).filter(function (c) { return picks.indexOf(c) < 0; }).slice(0, 3);
    state.picks = picks; picks.concat(wildcards).forEach(function (c) { state.shown[c.id] = (state.shown[c.id] || 0) + 1; });
    grid.innerHTML = ''; picks.forEach(function (c) { grid.appendChild(pickCard(c)); });
    wild.hidden = !wildcards.length; wildGrid.innerHTML = ''; wildcards.forEach(function (c) { wildGrid.appendChild(pickCard(c, true)); });
    var lo = picks.reduce(function (t, c) { return t + LOW[c.band]; }, 0), open = picks.some(function (c) { return HIGH[c.band] == null; }), hi = picks.reduce(function (t, c) { return t + (HIGH[c.band] || 0); }, 0);
    var what = a.typed || a.frs.join(', ');
    if (!picks.length) {
      head.textContent = cand.wanted ? 'Nothing for “' + what + '” fits ' + money(a.budget) : 'Nothing fits ' + money(a.budget) + ' with those answers';
      say.textContent = a.budget < 10 ? 'Our lowest budget band is “under $25”, and we cannot confirm anything this low. Try a bigger budget.' : cand.wanted ? 'The Goblin has no ' + what + ' gift in that range' + (a.size !== 'any' ? ' and size' : '') + '. Some other ideas are below, or change an answer.' : 'Try a bigger budget or a different size.';
    } else {
      head.textContent = (picks.length === 1 ? 'One gift' : picks.length + ' gifts') + ' for a budget of ' + money(a.budget);
      var range = 'Going by budget bands this comes to roughly ' + money(lo) + (open ? ' and up' : '–' + money(hi)) + '. Check each listing for the real price.';
      say.textContent = (a.budget < 25 ? 'Our lowest band is “under $25”, so these may cost more than ' + money(a.budget) + '. ' : '') + range + (cand.wanted && cand.fav.length < 3 ? ' Only ' + cand.fav.length + ' ' + what + ' gift' + (cand.fav.length === 1 ? '' : 's') + ' fit, so that is all the Goblin has picked.' : '');
    }
    out.hidden = false; paintHearts();
    $('#hmbSaveAll').hidden = !picks.length;
  }
  $('#hmbGo').addEventListener('click', function () { state.locked = {}; state.removed = {}; state.picks = []; render(true); var a = answers(); track('gift_helper', { budget: a.budget, mode: a.mode, size: a.size, picks: state.picks.length }); out.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $$('[data-hmb-clear]', box).forEach(function (b) { b.addEventListener('click', function () { $('#hmbF').reset(); state.picks = []; state.locked = {}; state.removed = {}; state.shown = {}; out.hidden = true; grid.innerHTML = ''; wildGrid.innerHTML = ''; wild.hidden = true; box.scrollIntoView({ block: 'start' }); }); });
  $('#hmbAgain').addEventListener('click', function () { track('gift_helper_shuffle', {}); render(true); });
  $('#hmbSaveAll').addEventListener('click', function () { var l = Wish.ids(); state.picks.forEach(function (c) { if (l.indexOf(c.id) < 0) l.push(c.id); }); Wish.set(l); toast('Saved ' + state.picks.length + ' to your Wishlist.', 'View Wishlist', function () { root.location.href = '/retro-store/wishlist/'; }); });
  $('#hmbBC').addEventListener('input', function () { if (this.value) $$('input[name="hmbB"]', box).forEach(function (i) { i.checked = false; }); });
  $$('input[name="hmbB"]', box).forEach(function (i) { i.addEventListener('change', function () { $('#hmbBC').value = ''; }); });
})(typeof window !== 'undefined' ? window : this);
