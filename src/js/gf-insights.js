// Draws the charts on /insights/. Every number comes from the JSON the build puts in the page;
// this file only draws. Chart.js is fetched when the first chart comes near the screen, and each
// chart is drawn when it gets there. If it can't load, the page keeps its text and tables.
(function () {
  'use strict';
  var src = document.getElementById('inData'); if (!src) return;
  var D = JSON.parse(src.textContent), lib = null, drawn = {};
  var LIB = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js';
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tok(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function load() {
    return lib || (lib = new Promise(function (ok, no) { if (window.Chart) return ok(); var s = document.createElement('script'); s.src = LIB; s.onload = ok; s.onerror = function () { lib = null; no(); }; document.head.appendChild(s); }));
  }
  function show(v, f) { return v == null ? '' : f === '$' ? '$' + Number(v).toLocaleString('en-US') : f === '%' ? v + '%' : f === 'h' ? v + 'h' : String(v); }
  // The value at the end of each bar, so nobody has to read it off the axis.
  var ends = { id: 'ends', afterDatasetsDraw: function (c, a, o) {
    if (!o || !o.on) return;
    var x = c.ctx, across = c.options.indexAxis === 'y'; x.save(); x.font = "600 12px 'Inter',sans-serif"; x.fillStyle = o.color; x.textBaseline = 'middle';
    c.data.datasets.forEach(function (d, i) {
      if (o.tot && i < c.data.datasets.length - 1) return;
      c.getDatasetMeta(i).data.forEach(function (el, k) {
        var v = o.tot ? o.tot[k] : d.data[k]; if (v == null) return;
        if (across) { x.textAlign = 'left'; x.fillText(show(v, o.fmt), el.x + 6, el.y); } else { x.textAlign = 'center'; x.fillText(show(v, o.fmt), el.x, el.y - 9); }
      });
    }); x.restore();
  } };
  function config(s, narrow) {
    var C = [null, tok('--chart-1'), tok('--chart-2'), tok('--chart-3')], ink = tok('--text2'), strong = tok('--text'), line = tok('--border'), card = tok('--card');
    var across = s.dir === 'h', fmt = s.fmt || '$', o = { responsive: true, maintainAspectRatio: false, animation: still ? false : { duration: 500 }, interaction: { mode: 'nearest', intersect: s.type === 'scatter', axis: across ? 'y' : 'x' },
      plugins: { legend: { display: false }, ends: { on: false }, tooltip: { backgroundColor: strong, titleColor: card, bodyColor: card, padding: 10, displayColors: false, callbacks: {} } }, scales: {} };
    var tips = o.plugins.tooltip.callbacks;
    function axis(grid, money) { return { beginAtZero: true, border: { display: false }, grid: { color: line, display: grid }, ticks: { color: ink, callback: money ? function (v) { return show(v, fmt); } : undefined } }; }
    if (s.type === 'scatter') {
      o.scales = { x: { type: 'linear', border: { display: false }, grid: { display: false }, ticks: { color: ink, callback: function (v) { return v % 1 ? '' : String(v); } } }, y: axis(true, true) };
      o.scales.y.max = s.max; o.scales.y.ticks.includeBounds = false; o.scales.y.ticks.stepSize = 50;
      tips.label = function (c) { return c.datasetIndex ? s.points[c.dataIndex][2] + ': $' + c.parsed.y + ' in ' + c.parsed.x : c.parsed.x + ' average: $' + c.parsed.y + ' today (' + s.lineN[c.dataIndex] + ' games)'; }; tips.title = function () { return ''; };
      return { type: 'scatter', data: { datasets: [
        { type: 'line', data: s.line.map(function (p) { return { x: p[0], y: p[1] }; }), borderColor: C[2], backgroundColor: C[2], borderWidth: 3, pointRadius: 3, pointHoverRadius: 6, tension: .25 },
        { data: s.points.map(function (p) { return { x: p[0], y: p[1] }; }), backgroundColor: C[1] + '77', borderWidth: 0, pointRadius: narrow ? 3 : 4, pointHoverRadius: 6 }] }, options: o };
    }
    if (s.type === 'franchise') {
      var P = s.sets[s.pick || s.def].p, est = P.map(function (p) { return p[4]; });
      o.interaction = { mode: 'index', intersect: false };
      o.scales = { x: { type: 'category', border: { display: false }, grid: { display: false }, ticks: { color: ink, maxRotation: 0, autoSkip: true } }, y: axis(true, true) };
      tips.title = function (i) { var p = P[i[0].dataIndex]; return p[3] + ' (' + p[0] + ')'; };
      tips.label = function (c) { var p = P[c.dataIndex]; return c.datasetIndex ? '$' + p[1] + ' at launch' + (p[4] ? ' (estimate)' : '') : '$' + p[2] + ' in today’s money'; };
      return { type: 'bar', data: { labels: P.map(function (p) { return String(p[0]); }), datasets: [
        { type: 'line', data: P.map(function (p) { return p[2]; }), borderColor: C[2], borderWidth: 3, tension: .2, pointRadius: 5, pointBorderWidth: 2, pointBorderColor: C[2], pointBackgroundColor: est.map(function (e) { return e ? card : C[2]; }) },
        { data: P.map(function (p) { return p[1]; }), backgroundColor: est.map(function (e) { return C[1] + (e ? '66' : ''); }), borderRadius: 3, maxBarThickness: 34 }] }, options: o };
    }
    o.indexAxis = across ? 'y' : 'x';
    var vals = axis(true, true), cats = { border: { display: false }, grid: { display: false }, stacked: !!s.stack, ticks: { color: strong, autoSkip: s.type === 'line', maxRotation: 0, font: { size: narrow ? 11 : 13 } } };
    vals.stacked = !!s.stack; if (s.max) vals.max = s.max;
    if (s.type === 'bar') { vals.ticks.display = false; vals.grid.display = false; vals.grace = across ? 0 : '8%'; if (s.max) { vals.max = undefined; } o.plugins.ends = { on: true, color: strong, fmt: fmt, tot: s.tot }; o.layout = { padding: across ? { right: 34 } : { top: 18 } }; }
    // Long names wrap on to two lines; on a phone they would squeeze the bars out otherwise.
    var wrap = narrow ? 15 : 26;
    cats.ticks.callback = function (v) { var t = this.getLabelForValue(v), out = [''], w; if (s.type === 'line') return t; w = t.split(' '); for (var i = 0; i < w.length; i++) { var j = out.length - 1; if (out[j] && (out[j] + ' ' + w[i]).length > wrap) { if (out.length === 3) { out[j] += '…'; break; } out.push(w[i]); } else out[j] = (out[j] + ' ' + w[i]).trim(); } return out; };
    o.scales = across ? { x: vals, y: cats } : { x: cats, y: vals };
    tips.label = function (c) {
      var v = across ? c.parsed.x : c.parsed.y, n = s.ns ? s.ns[c.datasetIndex][c.dataIndex] : s.n ? s.n[c.dataIndex] : null;
      return [(s.series.length > 1 ? s.series[c.datasetIndex].label + ': ' : '') + show(v, fmt) + (fmt === 'h' ? ' of work' : fmt === 'x' ? ' games' : '') + (n ? ' (' + n + ' games)' : '')].concat(s.tip ? [s.tip[c.dataIndex]] : []);
    };
    return { type: s.type, data: { labels: s.labels, datasets: s.series.map(function (d) {
      var col = d.cs ? d.cs.map(function (k) { return C[k]; }) : C[d.c];
      return s.type === 'line' ? { label: d.label, data: d.data, borderColor: col, backgroundColor: col, borderWidth: 3, pointRadius: 3, pointHoverRadius: 6, tension: .25, spanGaps: false } : { label: d.label, data: d.data, backgroundColor: col, borderRadius: 3, maxBarThickness: across ? 22 : 64 };
    }) }, options: o };
  }
  function draw(cv) {
    var id = cv.getAttribute('data-chart'); if (drawn[id]) drawn[id].destroy();
    Chart.defaults.font.family = "'Inter',sans-serif"; Chart.defaults.font.size = 12;
    var cfg = config(D[id], cv.parentNode.clientWidth < 560); cfg.plugins = [ends]; drawn[id] = new Chart(cv, cfg);
  }
  function want(cv) {
    load().then(function () { draw(cv); }, function () {
      cv.parentNode.hidden = true; var s = cv.closest('.in-s'), m = s.querySelector('.in-off'), t = s.querySelector('details'); if (m) m.hidden = false; if (t) t.open = true;
    });
  }
  var all = [].slice.call(document.querySelectorAll('canvas[data-chart]'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); want(e.target); } }); }, { rootMargin: '300px 0px' });
    all.forEach(function (c) { io.observe(c); });
  } else all.forEach(want);
  document.addEventListener('gfthemechange', function () { all.forEach(function (c) { if (drawn[c.getAttribute('data-chart')]) draw(c); }); });
  var pick = document.getElementById('inFr');
  if (pick) pick.addEventListener('change', function () { var c = document.querySelector('[data-chart="franchise"]'), s = D.franchise; s.pick = pick.value; c.setAttribute('aria-label', s.sets[s.pick].n + ' prices at launch and in today’s money'); load().then(function () { draw(c); }, function () {}); });
  document.querySelectorAll('.in-share').forEach(function (b) { b.addEventListener('click', function () { gfShare(b.getAttribute('data-q'), location.origin + '/insights/#' + b.getAttribute('data-id')); var t = b.lastChild; if (!navigator.share && navigator.clipboard) { t.textContent = 'Link copied'; setTimeout(function () { t.textContent = 'Share'; }, 2000); } }); });
})();
