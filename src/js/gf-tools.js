// Gameflation tools: inflation calculator, side-by-side compare, "What did your childhood cost?".
// Needs GF (gf-core.js) and GF_DATA. Every figure goes through GF.adjust / GF.hours, the same
// calculation the rest of the site uses. Nothing typed here leaves the browser.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = GF.esc, fmt = GF.fmtMoney;
  var CUR = { USD: 'United States', GBP: 'United Kingdom', JPY: 'Japan' };
  var D = GF_DATA;
  function num(v) { var n = parseFloat(String(v).replace(/[^0-9.]/g, '')); return isFinite(n) && n > 0 ? n : null; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function chip(st) { if (st === 'estimated') return ''; var s = GF.STATUS[st] || GF.STATUS.unknown; return '<span class="ev-chip ev-' + st + '" title="' + esc(s.help) + '">' + s.short + '</span>'; }
  function hrs(h) { return h ? h.hours.toFixed(1) + 'h' : 'unavailable'; }

  // ---------- shared catalogue of things you can pick ----------
  var plat = {}; (D.platforms || []).forEach(function (p) { plat[p.key] = p; });
  var ITEMS = null, BY = {};
  function items() {
    if (ITEMS) return ITEMS;
    ITEMS = [];
    (D.hardware || []).forEach(function (h) { ITEMS.push({ id: h.id, kind: 'console', name: h.name, year: h.year, hw: h, key: GF.norm(h.name + ' ' + (h.maker || '')) }); });
    (D.games || []).forEach(function (g) { ITEMS.push({ id: g.id, kind: 'game', name: g.title, sys: (plat[g.platform] || {}).name || '', year: g.year, game: g }); });
    ITEMS.forEach(function (i) { BY[i.id] = i; });
    return ITEMS;
  }
  function label(i) { return i.kind === 'console' ? i.name : i.name + ' (' + i.sys + ')'; }
  // Launch facts for an item in one market. A missing price or index stays missing.
  function facts(i, cur) {
    if (i.kind === 'game') { var f = GF.priceFacts(i.game, cur); return { amount: f.amount, year: f.year || i.year, status: f.status, adjusted: f.adjusted, hours: f.hours }; }
    var a = i.hw['orig' + cur]; if (a === undefined || a === '') a = null;
    var st = a === null ? 'unknown' : ((i.hw.priceStatus || {})[cur] || 'estimated');
    var y = GF.hwYear(i.hw, cur);
    return { amount: a, year: y, status: st, adjusted: a === null ? null : GF.adjust(a, cur, y), hours: a === null ? null : GF.hours(a, cur, y) };
  }
  function find(q, n) {
    items();
    var nq = GF.norm(q); if (!nq) return [];
    var parts = nq.split(' ');
    var cons = ITEMS.filter(function (i) { return i.kind === 'console' && parts.every(function (p) { return (' ' + i.key).indexOf(' ' + p) >= 0; }); });
    var games = GF.search(q).map(function (g) { return BY[g.id]; });
    return cons.concat(games).slice(0, n || 8);
  }
  // A search box that offers matching consoles and games as buttons.
  function picker(input, list, onPick) {
    function close() { list.innerHTML = ''; list.hidden = true; }
    input.addEventListener('input', function () {
      var r = find(input.value, 8);
      if (!input.value.trim()) return close();
      list.hidden = false;
      list.innerHTML = r.length ? r.map(function (i) {
        return '<li><button type="button" data-id="' + esc(i.id) + '"><b>' + esc(label(i)) + '</b> <small>' + (i.kind === 'console' ? 'console' : 'game') + ' · ' + i.year + '</small></button></li>';
      }).join('') : '<li class="tl-none">Nothing found. Try a shorter name.</li>';
    });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-id]'); if (!b) return;
      input.value = ''; close(); onPick(BY[b.dataset.id]);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); var b = list.querySelector('button[data-id]'); if (b) b.click(); }
      if (e.key === 'Escape') close();
    });
  }
  function share(text, url, toast) {
    if (navigator.share) { navigator.share({ title: text, text: text, url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { if (toast) { toast.hidden = false; setTimeout(function () { toast.hidden = true; }, 2500); } });
    else window.prompt('Copy this link:', url);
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
      var c = cur.value, a = num(amt.value), y = yr.value, s = GF.SYMBOL[c];
      if (a === null) { out.innerHTML = '<p class="gf-note">Type a price to see what it comes to now.</p>'; return; }
      var r = GF.adjust(a, c, y), h = GF.hours(a, c, y);
      if (!r) { out.innerHTML = '<p class="gf-answer">No official index is loaded for ' + esc(y) + ' in ' + CUR[c] + ', so no figure is shown.</p>'; return; }
      out.innerHTML = '<p class="gf-answer"><b>' + fmt(a, c) + '</b> in ' + esc(y) + ' is about <b>' + fmt(r.value, c) + '</b> in ' + esc(r.targetPeriod) + ' money' +
        (h ? ', or <b>' + h.hours.toFixed(1) + ' hours</b> of work at the average hourly wage of ' + esc(y) + ' (' + s + h.wage.toFixed(2) + ').' : '. Hours of work: unavailable, no official wage figure is loaded for that year.') + '</p>' +
        '<p class="gf-note">' + fmt(a, c) + ' × ' + r.targetIndex + ' (' + esc(r.targetPeriod) + ') ÷ ' + r.baseIndex + ' (' + esc(y) + ' annual average) = ' + s + r.exact.toFixed(2) + '. ' + esc(r.publisher) + ', ' + esc(r.series) + '.</p>';
    }
    cur.addEventListener('change', function () { years(); run(); });
    yr.addEventListener('change', run); amt.addEventListener('input', run);
    var q = new URLSearchParams(location.search);
    if (CUR[q.get('c')]) cur.value = q.get('c');
    years();
    if (q.get('y') && D.cpi[cur.value].annual[q.get('y')]) yr.value = q.get('y');
    if (num(q.get('a'))) amt.value = num(q.get('a'));
    run();
  }

  // ---------- 2. compare two games or consoles ----------
  function initCompare() {
    var cur = $('cmpCur'), pay = $('cmpPay'), out = $('cmpOut'), side = { a: null, b: null };
    function url() { var p = new URLSearchParams(); if (side.a) p.set('a', side.a.id); if (side.b) p.set('b', side.b.id); p.set('m', cur.value); return location.pathname + '?' + p.toString(); }
    function render() {
      ['a', 'b'].forEach(function (k) { $('cmpName' + k.toUpperCase()).innerHTML = side[k] ? esc(label(side[k])) + ' <button type="button" class="tl-x" data-clear="' + k + '" aria-label="Remove ' + esc(label(side[k])) + '">×</button>' : '<span class="tl-empty">Nothing picked yet</span>'; });
      if (!side.a || !side.b) { out.innerHTML = '<p class="gf-note">Pick two things to compare. Both use the same country, the same kind of price (launch price) and the same target month.</p>'; return; }
      var c = cur.value, fa = facts(side.a, c), fb = facts(side.b, c), p = num(pay.value), s = GF.SYMBOL[c];
      function cell(f, fn) { return '<td>' + fn(f) + '</td>'; }
      function row(name, fn) { return '<tr><th scope="row">' + name + '</th>' + cell(fa, fn) + cell(fb, fn) + '</tr>'; }
      var rows = row('Launch year', function (f) { return f.year || '—'; }) +
        row('Launch price', function (f) { return f.status === 'not-released' ? 'Not released' : f.amount === null ? 'Unknown' : fmt(f.amount, c); }) +
        ((fa.status !== 'estimated' || fb.status !== 'estimated') ? row('Source', function (f) { return f.status === 'estimated' ? '—' : chip(f.status); }) : '') +
        row('In today’s money', function (f) { return f.adjusted ? '<b>' + fmt(f.adjusted.value, c) + '</b>' : '—'; }) +
        row('Hours of work then', function (f) { return f.amount === null ? '—' : hrs(f.hours); }) +
        (p ? row('Hours at your pay (' + s + p.toFixed(2) + ')', function (f) { return f.adjusted ? (f.adjusted.exact / p).toFixed(1) + 'h' : '—'; }) : '');
      var verdict = '';
      if (fa.adjusted && fb.adjusted) {
        var hi = fa.adjusted.exact >= fb.adjusted.exact ? side.a : side.b, lo = hi === side.a ? side.b : side.a;
        var x = Math.max(fa.adjusted.exact, fb.adjusted.exact), n = Math.min(fa.adjusted.exact, fb.adjusted.exact), pct = Math.round((x / n - 1) * 100);
        verdict = pct === 0 ? 'In today’s money the two cost about the same.' : '<b>' + esc(label(hi)) + '</b> cost about <b>' + pct + '% more</b> than ' + esc(label(lo)) + ' in today’s money (' + esc(fa.adjusted.targetPeriod) + ').';
      } else verdict = 'There isn’t a fair answer in ' + CUR[c] + ' yet: at least one side has no launch price or no official index for its year.';
      out.innerHTML = '<p class="gf-answer">' + verdict + '</p><div class="gf-table-wrap"><table class="gf-table tl-cmp tl-fit"><thead><tr><th scope="col">' + CUR[c] + '</th><th scope="col">' + esc(label(side.a)) + '</th><th scope="col">' + esc(label(side.b)) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="gf-actions"><button type="button" class="share-btn" id="cmpShare">📤 SHARE THIS COMPARISON</button> <span id="cmpToast" class="gf-toast" hidden>Link copied</span></p>' +
        '<p class="gf-note">Your hourly pay is only used on this screen. It is not saved and is not part of the shared link.</p>';
      try { history.replaceState(null, '', url()); } catch (e) {}
    }
    picker($('cmpA'), $('cmpListA'), function (i) { side.a = i; render(); });
    picker($('cmpB'), $('cmpListB'), function (i) { side.b = i; render(); });
    document.addEventListener('click', function (e) {
      var x = e.target.closest('[data-clear]'); if (x) { side[x.dataset.clear] = null; render(); }
      if (e.target.id === 'cmpShare') share(label(side.a) + ' vs ' + label(side.b) + ': which really cost more?', location.origin + url(), $('cmpToast'));
    });
    cur.addEventListener('change', render); pay.addEventListener('input', render);
    items();
    var q = new URLSearchParams(location.search);
    if (CUR[q.get('m')]) cur.value = q.get('m');
    side.a = BY[q.get('a')] || null; side.b = BY[q.get('b')] || null;
    render();
  }

  // ---------- 3. What did your childhood cost? ----------
  function initChildhood() {
    var cur = $('kidCur'), listEl = $('kidItems'), out = $('kidOut');
    var st = { cur: 'USD', rows: [] };
    items();
    function save() { store('gfChildhood', st); }
    function shareUrl() { return location.origin + location.pathname + '?c=' + st.cur + '&i=' + st.rows.map(function (r) { return r.id + (r.mode === 'bought' ? '' : '.' + r.mode.charAt(0)); }).join(','); }
    // One line of the sum. A remembered price replaces the launch price, with the year it was paid.
    function line(r) {
      var i = BY[r.id], f = facts(i, st.cur), paid = num(r.paid), year = paid && r.year ? Number(r.year) : f.year;
      var amount = paid !== null ? paid : f.amount;
      var o = { item: i, mode: r.mode, launch: f, amount: amount, year: year, memory: paid !== null,
        status: paid !== null ? 'memory' : f.status, adjusted: null, hours: null };
      if (r.mode === 'bundled') { o.amount = 0; o.counted = false; return o; }
      o.counted = true;
      if (amount !== null) { o.adjusted = GF.adjust(amount, st.cur, year); o.hours = GF.hours(amount, st.cur, year); }
      return o;
    }
    function total(lines) {
      var t = { n: lines.length, then: 0, now: 0, hours: 0, priced: 0, adjusted: 0, timed: 0, gaps: [] };
      lines.forEach(function (l) {
        if (l.amount === null) { t.gaps.push(label(l.item) + ' (no price for this country)'); return; }
        t.priced++; t.then += l.amount;
        if (l.adjusted) { t.adjusted++; t.now += l.adjusted.exact; } else t.gaps.push(label(l.item) + ' (no official index for ' + l.year + ')');
        if (l.hours) { t.timed++; t.hours += l.hours.hours; }
      });
      return t;
    }
    function render(keepRows) {
      var c = st.cur, s = GF.SYMBOL[c];
      cur.value = c;
      if (!st.rows.length) { listEl.innerHTML = '<li class="tl-none">Nothing added yet. Start with the console that was under the telly.</li>'; out.innerHTML = ''; save(); return; }
      var lines = st.rows.map(line);
      function priceHtml(l) {
        var f = l.launch;
        var price = l.mode === 'bundled' ? 'Counted with the console' : l.amount === null ? (f.status === 'not-released' ? 'Not released here' : 'No price yet') : fmt(l.amount, c) + ' in ' + l.year + (l.adjusted ? ' → <b>' + fmt(l.adjusted.value, c) + '</b> today' : ' → no figure');
        return price + ' ' + (l.mode === 'bundled' ? '' : l.memory ? '<span class="ev-chip ev-unknown" title="The price you remember paying. Not a verified launch price.">YOUR MEMORY</span>' : chip(l.status));
      }
      if (keepRows && listEl.querySelectorAll('.tl-row').length === lines.length) lines.forEach(function (l, n) { listEl.querySelector('[data-price="' + n + '"]').innerHTML = priceHtml(l); });
      else listEl.innerHTML = lines.map(function (l, n) {
        var r = st.rows[n], f = l.launch;
        return '<li class="tl-row"><div class="tl-row-top"><span class="tl-name">' + esc(label(l.item)) + ' <small>' + f.year + '</small></span><button type="button" class="tl-x" data-del="' + n + '" aria-label="Remove ' + esc(label(l.item)) + '">×</button></div>' +
          '<div class="tl-row-price" data-price="' + n + '">' + priceHtml(l) + '</div>' +
          '<div class="tl-row-ctl"><label>How you got it <select data-mode="' + n + '"><option value="bought"' + (r.mode === 'bought' ? ' selected' : '') + '>Bought it</option><option value="gift"' + (r.mode === 'gift' ? ' selected' : '') + '>It was a gift</option><option value="bundled"' + (r.mode === 'bundled' ? ' selected' : '') + '>Came in the box with a console</option></select></label>' +
          (r.mode === 'bundled' ? '' : '<label>Price you remember (' + s + ') <input type="text" inputmode="decimal" data-paid="' + n + '" value="' + esc(r.paid || '') + '" placeholder="' + (f.amount !== null ? f.amount : 'optional') + '"></label><label>Year you got it <input type="text" inputmode="numeric" maxlength="4" data-year="' + n + '" value="' + esc(r.year || '') + '" placeholder="' + f.year + '"></label>') + '</div></li>';
      }).join('');
      var counted = lines.filter(function (l) { return l.counted; });
      var all = total(counted), own = total(counted.filter(function (l) { return l.mode === 'bought'; })), gifts = total(counted.filter(function (l) { return l.mode === 'gift'; }));
      var tp = (GF.adjust(1, c, Object.keys(D.cpi[c].annual)[0]) || {}).targetPeriod || 'today';
      function tr(name, t) { return t.n ? '<tr><th scope="row">' + name + ' <small>(' + t.n + ')</small></th><td>' + (t.priced ? fmt(Math.round(t.then * 100) / 100, c) : '—') + '</td><td>' + (t.adjusted ? '<b>' + fmt(Math.round(t.now), c) + '</b>' : '—') + '</td><td>' + (t.timed ? t.hours.toFixed(1) + 'h' + (t.timed < t.n ? '*' : '') : 'unavailable') + '</td></tr>' : ''; }
      var partial = all.gaps.length ? '<p class="gf-answer tl-partial"><b>Partial total.</b> ' + all.adjusted + ' of ' + all.n + ' items have a figure. Missing: ' + all.gaps.map(esc).join('; ') + '.</p>' : '';
      var bundled = lines.length - counted.length;
      out.innerHTML = '<h2>Your total</h2>' +
        (all.adjusted ? '<p class="gf-answer">Your childhood cost about <b>' + fmt(Math.round(all.now), c) + '</b> in ' + esc(tp) + ' money' + (all.gaps.length ? ' so far' : '') + '. At the time it was ' + fmt(Math.round(all.then * 100) / 100, c) + '.</p>' : '') + partial +
        '<div class="gf-table-wrap"><table class="gf-table tl-fit"><thead><tr><th scope="col">' + CUR[c] + '</th><th scope="col">Paid then</th><th scope="col">In ' + esc(tp) + ' money</th><th scope="col">Hours of work</th></tr></thead><tbody>' +
        tr('Bought yourself', own) + tr('Gifts', gifts) + tr('Everything', all) + '</tbody></table></div>' +
        '<p class="gf-note">Each item is adjusted from its own year, then added up. ' + (bundled ? bundled + ' bundled game' + (bundled > 1 ? 's are' : ' is') + ' counted once, with the console. ' : '') + (all.timed < all.n ? '* Hours cover only the ' + all.timed + ' item' + (all.timed === 1 ? '' : 's') + ' with an official wage figure for that year. ' : '') + 'Prices you typed are your memory, not verified launch prices.</p>' +
        '<p class="gf-actions"><button type="button" class="share-btn tl-big" id="kidReceipt">🧾 DOWNLOAD MY RECEIPT</button> <button type="button" class="share-btn" id="kidShare">📤 SHARE MY LIST</button> <button type="button" class="share-btn" id="kidClear">START AGAIN</button> <span id="kidToast" class="gf-toast" hidden>Link copied</span></p>' +
        '<p class="gf-note">The shared link carries only the list of games and consoles. The prices and years you typed stay on this device.</p>' +
        '<p class="tl-cta">What did your childhood cost?</p>';
      save();
      return { lines: lines, all: all, tp: tp };
    }
    function receipt() {
      var r = render(); if (!r) return;
      var c = st.cur, W = 720, pad = 36, lh = 30, pixel = document.body.classList.contains('mode-pixel');
      var body = (pixel ? '24px "VT323"' : '15px "Space Mono"') + ', monospace', head = (pixel ? '15px "Press Start 2P"' : 'bold 20px "Space Mono"') + ', monospace';
      var rows = r.lines.map(function (l) { return [label(l.item).toUpperCase() + ' ' + l.year, l.mode === 'bundled' ? 'IN THE BOX' : l.amount === null ? 'NO PRICE' : fmt(l.amount, c) + (l.mode === 'gift' ? ' GIFT' : '')]; });
      var counts = {}; r.lines.forEach(function (l) { if (l.counted && l.amount !== null) counts[l.status] = (counts[l.status] || 0) + 1; });
      var ev = Object.keys(counts).filter(function (k) { return k !== 'estimated'; }).map(function (k) { return counts[k] + ' ' + (k === 'memory' ? 'from memory' : GF.STATUS[k].label.toLowerCase()); }).join(' · ') || 'launch prices';
      var H = pad * 2 + lh * (rows.length + 11 + (r.all.gaps.length ? 1 : 0)) + 24;
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var x = cv.getContext('2d'), y = pad + 10;
      x.fillStyle = '#1C1233'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#FF8A3D'; x.fillRect(30, 30, W - 44, H - 44);
      x.fillStyle = '#F6EEFF'; x.fillRect(18, 18, W - 44, H - 44);
      x.fillStyle = '#1C1233'; x.textBaseline = 'top';
      function centre(t, f) { x.font = f; x.textAlign = 'center'; x.fillText(t, (W - 8) / 2, y); y += lh; }
      function pair(a, b, f) { x.font = f || body; var max = W - 8 - pad * 2 - x.measureText(b).width - 16; while (a.length > 4 && x.measureText(a).width > max) a = a.slice(0, -2); x.textAlign = 'left'; x.fillText(a, pad + 4, y); x.textAlign = 'right'; x.fillText(b, W - 26 - pad, y); y += lh; }
      function rule() { x.save(); x.setLineDash([8, 6]); x.lineWidth = 2; x.strokeStyle = '#1C1233'; x.beginPath(); x.moveTo(pad + 4, y + 8); x.lineTo(W - 26 - pad, y + 8); x.stroke(); x.restore(); y += lh - 8; }
      centre('GAMEFLATION STORES', head); y += 4;
      centre('WHAT MY CHILDHOOD COST', body);
      centre(CUR[c].toUpperCase(), body); rule();
      rows.forEach(function (p) { pair(p[0], p[1]); }); rule();
      pair('PAID THEN', r.all.priced ? fmt(Math.round(r.all.then * 100) / 100, c) : 'N/A');
      pair('IN ' + r.tp.toUpperCase() + ' MONEY', r.all.adjusted ? '≈ ' + fmt(Math.round(r.all.now), c) : 'N/A', pixel ? '28px "VT323", monospace' : 'bold 17px "Space Mono", monospace');
      pair('HOURS OF WORK', r.all.timed ? r.all.hours.toFixed(1) + 'H' + (r.all.timed < r.all.n ? ' (PART)' : '') : 'UNAVAILABLE');
      if (r.all.gaps.length) centre('PARTIAL TOTAL: ' + r.all.adjusted + ' OF ' + r.all.n + ' ITEMS', body);
      rule();
      centre(ev.toUpperCase() || 'NO PRICES YET', body);
      centre('GAMEFLATION.COM', body); y += 4;
      centre('WHAT DID YOUR CHILDHOOD COST?', pixel ? '12px "Press Start 2P", monospace' : 'bold 16px "Space Mono", monospace');
      cv.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'gameflation-childhood-receipt.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }, 'image/png');
    }
    picker($('kidAdd'), $('kidList'), function (i) { if (!st.rows.some(function (r) { return r.id === i.id; })) st.rows.push({ id: i.id, mode: 'bought', paid: '', year: '' }); render(); });
    cur.addEventListener('change', function () { st.cur = cur.value; render(); });
    listEl.addEventListener('change', function (e) {
      var t = e.target, n = t.dataset.mode;
      if (n === undefined) return;
      st.rows[n].mode = t.value; render();
      var again = listEl.querySelector('[data-mode="' + n + '"]'); if (again) again.focus();
    });
    // Typing a remembered price or year updates the figures in place, so the box keeps focus.
    listEl.addEventListener('input', function (e) {
      var t = e.target;
      if (t.dataset.paid !== undefined) st.rows[t.dataset.paid].paid = t.value.trim();
      else if (t.dataset.year !== undefined) st.rows[t.dataset.year].year = /^(19|20)\d\d$/.test(t.value.trim()) ? t.value.trim() : '';
      else return;
      render(true);
    });
    document.addEventListener('click', function (e) {
      var d = e.target.closest('[data-del]');
      if (d) { st.rows.splice(Number(d.dataset.del), 1); render(); return; }
      if (e.target.id === 'kidClear') { st.rows = []; render(); }
      if (e.target.id === 'kidShare') share('What did your childhood cost? Here is mine.', shareUrl(), $('kidToast'));
      if (e.target.id === 'kidReceipt') { if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('24px "VT323"'), document.fonts.load('15px "Press Start 2P"'), document.fonts.load('15px "Space Mono"')]).then(receipt, receipt); else receipt(); }
    });
    var q = new URLSearchParams(location.search), saved = store('gfChildhood');
    if (q.get('i')) {
      st.cur = CUR[q.get('c')] ? q.get('c') : 'USD';
      st.rows = q.get('i').split(',').map(function (p) { var b = p.split('.'); return { id: b[0], mode: b[1] === 'g' ? 'gift' : b[1] === 'b' ? 'bundled' : 'bought', paid: '', year: '' }; }).filter(function (r) { return BY[r.id]; }).slice(0, 60);
    } else if (saved && saved.rows && CUR[saved.cur]) {
      st.cur = saved.cur;
      st.rows = saved.rows.filter(function (r) { return r && BY[r.id]; }).map(function (r) { return { id: r.id, mode: ['gift', 'bundled'].indexOf(r.mode) >= 0 ? r.mode : 'bought', paid: r.paid || '', year: r.year || '' }; });
    }
    render();
  }

  function start() { if ($('calcAmount')) initCalc(); if ($('cmpA')) initCompare(); if ($('kidAdd')) initChildhood(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
