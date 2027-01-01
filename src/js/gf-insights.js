// /insights/. Everything on the page is already in the HTML; this file opens panels from links, swaps the
// franchise picture and shares pictures. franchise() is also used by the build, so both draw the same thing.
var gfInsights = (function () {
  'use strict';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  // p: [[year, price today, title, cover], ...]. Long series are thinned to `max` covers, always keeping the first, the dearest and the last.
  function franchise(p, max, cls) {
    var n = p.length, keep = {}, top = 0, i; for (i = 1; i < n; i++) if (p[i][1] > p[top][1]) top = i;
    if (n > max) { keep[0] = keep[n - 1] = keep[top] = 1; for (i = 1; Object.keys(keep).length < max && i < max * 4; i++) { var best = -1, gap = 0, k = Object.keys(keep).map(Number).sort(function (a, b) { return a - b; }); for (var j = 1; j < k.length; j++) if (k[j] - k[j - 1] > gap) { gap = k[j] - k[j - 1]; best = (k[j] + k[j - 1]) >> 1; } if (gap < 2) break; keep[best] = 1; } p = p.filter(function (_, x) { return keep[x]; }); }
    var v = p.map(function (x) { return x[1]; }), lo = Math.min.apply(0, v), hi = Math.max.apply(0, v), m = p.length;
    var X = function (i) { return ((i + .5) / m * 100).toFixed(2); }, Y = function (x) { return (hi === lo ? 42 : 68 - (x - lo) / (hi - lo) * 50).toFixed(2); };
    return '<div class="ig-fr ' + cls + '"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M' + p.map(function (x, i) { return X(i) + ' ' + Y(x[1]); }).join('L') + '" fill="none" stroke="#14242E" stroke-width="5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>' +
      p.map(function (x, i) { return '<div style="left:' + X(i) + '%;top:' + Y(x[1]) + '%;width:' + (100 / m).toFixed(2) + '%">' + (x[3] ? '<img src="' + esc(x[3]) + '" alt="' + esc(x[2]) + '" loading="lazy" decoding="async">' : '<em>' + esc(x[2]) + '</em>') + '<b>$' + x[1] + '</b></div><i style="left:' + X(i) + '%">' + x[0] + '</i>'; }).join('') + '</div>';
  }
  return { franchise: franchise };
})();
if (typeof module !== 'undefined') module.exports = gfInsights;
else (function () {
  'use strict';
  var panels = [].slice.call(document.querySelectorAll('.in-s>details')); if (!panels.length) return;
  function go(jump) {
    var s = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))), d = s && s.querySelector && s.querySelector('details'); if (!d || panels.indexOf(d) < 0) return;
    if (jump) panels.forEach(function (x) { if (x !== d) x.open = false; });
    d.open = true; s.scrollIntoView();
  }
  go(true); window.addEventListener('hashchange', function () { go(false); });
  // Opening a question puts its link in the address bar, so copying the address shares that question.
  panels.forEach(function (d) { d.firstElementChild.addEventListener('click', function () { if (!d.open) try { history.replaceState(null, '', '#' + d.parentNode.id); } catch (e) {} }); });
  var all = document.getElementById('inAll');
  if (all) { all.hidden = false; all.addEventListener('click', function () { var o = !panels.every(function (d) { return d.open; }); panels.forEach(function (d) { d.open = o; }); label(); }); panels.forEach(function (d) { d.addEventListener('toggle', label); }); }
  function label() { all.textContent = panels.every(function (d) { return d.open; }) ? 'Close all' : 'Open all'; }
  var src = document.getElementById('inData'), pick = document.getElementById('inFr'), SETS = src ? JSON.parse(src.textContent).franchise : {};
  if (pick) pick.addEventListener('change', function () {
    var s = SETS[pick.value]; if (!s) return;
    document.getElementById('igFr').innerHTML = gfInsights.franchise(s.p, 11, 'ig-d') + gfInsights.franchise(s.p, 6, 'ig-m'); document.getElementById('inFrName').textContent = s.n + ', ' + s.p[0][0] + ' to ' + s.p[s.p.length - 1][0];
  });
  // Share sends the picture with the link where the phone allows it, and the link on its own where it doesn't.
  document.querySelectorAll('.in-share').forEach(function (b) { b.addEventListener('click', function () {
    var q = b.getAttribute('data-q'), u = location.origin + '/insights/#' + b.getAttribute('data-id'), f = b.getAttribute('data-pic');
    var link = function () { gfShare(q, u); if (!navigator.share && navigator.clipboard) { var t = b.textContent; b.textContent = 'Link copied'; setTimeout(function () { b.textContent = t; }, 2000); } };
    if (!f || !navigator.canShare || !window.File) return link();
    fetch(f).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (x) { var d = { files: [new File([x], f.split('/').pop(), { type: 'image/jpeg' })], text: q + ' ' + u }; if (!navigator.canShare(d)) return link(); return navigator.share(d).catch(function (e) { if (e && e.name !== 'AbortError') link(); }); }).catch(link);
  }); });
})();
