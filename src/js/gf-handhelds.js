// /handhelds/: switch the country and sort the gallery. The cards are complete HTML without
// JavaScript (US prices, launch order); this only re-labels and re-orders them.
(function () {
  'use strict';
  var grid = document.getElementById('hhGrid'), tools = document.getElementById('hhTools'), status = document.getElementById('hhStatus');
  if (!grid || !tools) return;
  var NAME = { USD: 'US', GBP: 'UK', JPY: 'Japanese' }, WHERE = { USD: 'the US', GBP: 'the UK', JPY: 'Japan' };
  var SORT = { year: 'launch order', cost: 'today’s cost, dearest first', hours: 'hours of work, most first' };
  var cards = [].slice.call(grid.querySelectorAll('.hh-card'));
  var state = { m: 'USD', s: 'year' };
  // Same saved-country setting as the calculator (GF.readMarket in gf-core.js, which this page does not load): bare string, older JSON form also read.
  function readMarket() { try { var v = String(localStorage.getItem('gfMarket') || '').replace(/^"|"$/g, ''); return NAME[v] ? v : null; } catch (e) { return null; } }
  function writeMarket(c) { try { localStorage.setItem('gfMarket', c); } catch (e) {} }
  var saved = readMarket(); if (saved) state.m = saved;
  var q = new URLSearchParams(location.search);
  if (NAME[q.get('m')]) state.m = q.get('m');
  if (SORT[q.get('sort')]) state.s = q.get('sort');
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function data(card) { try { return JSON.parse(card.getAttribute('data-m'))[state.m]; } catch (e) { return null; } }
  function render() {
    cards.forEach(function (card) {
      var x = data(card), p = card.querySelector('.hh-p');
      if (!x || !p) return;
      p.innerHTML = x.l
        ? '<span class="hh-l">' + esc(x.l) + ' in ' + x.y + '</span>' + (x.t ? '<span class="hh-t">≈ <b>' + esc(x.t) + '</b> today</span>' : '<span class="hh-t">No index for that year</span>') + '<span class="hh-h">' + (x.h !== null ? x.h.toFixed(1) + ' hours of work' : 'Hours: no wage figure') + '</span>'
        : '<span class="hh-l">' + (x.s === 'not-released' ? 'Not released in ' + WHERE[state.m] : 'No ' + NAME[state.m] + ' price yet') + '</span>';
      card.classList.toggle('hh-none', !x.l);
    });
    var key = state.s === 'cost' ? 'tv' : state.s === 'hours' ? 'h' : null;
    var sorted = cards.slice().sort(function (a, b) {
      var ya = Number(a.dataset.year) - Number(b.dataset.year);
      if (!key) return ya || cards.indexOf(a) - cards.indexOf(b);
      var va = data(a)[key], vb = data(b)[key];
      if (va === null && vb === null) return ya;
      if (va === null) return 1; if (vb === null) return -1;
      return vb - va || ya;
    });
    sorted.forEach(function (c) { grid.appendChild(c); });
    var missing = cards.filter(function (c) { var x = data(c); return !x || x[key || 'l'] === null; }).length;
    status.textContent = 'Shown in ' + SORT[state.s] + ', ' + NAME[state.m] + ' prices.' + (missing ? ' ' + missing + ' handheld' + (missing === 1 ? ' has' : 's have') + ' no ' + (key === 'h' ? 'wage figure' : key === 'tv' ? 'adjusted figure' : 'price') + ' for ' + WHERE[state.m] + (key ? ' and ' + (missing === 1 ? 'is' : 'are') + ' listed last, without a figure.' : ' and ' + (missing === 1 ? 'shows' : 'show') + ' no figure; ' + (missing === 1 ? 'it stays' : 'they stay') + ' in launch order.') : '');
    tools.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === state.m || b.dataset.s === state.s)); });
    var u = new URLSearchParams(location.search); u.set('m', state.m); if (state.s !== 'year') u.set('sort', state.s); else u.delete('sort');
    try { history.replaceState(null, '', location.pathname + '?' + u.toString()); } catch (e) {}
  }
  tools.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) { state.m = b.dataset.m; writeMarket(state.m); }
    if (b.dataset.s) state.s = b.dataset.s;
    render();
  });
  // Add links carry the chosen market, so the childhood list opens in the same country.
  grid.addEventListener('click', function (e) { var a = e.target.closest('.hh-add'); if (a) a.href = a.href.split('&c=')[0] + '&c=' + state.m; });
  tools.hidden = false;
  if (state.m !== 'USD' || state.s !== 'year') render();
})();
