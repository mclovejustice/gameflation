/* Gameflation Wishlist page. Your own list lives in this browser (see gf-store.js). A shared list travels in the link's
   fragment as product IDs only: no names, no shop links, no tracking IDs, and it is never sent to a server. */
(function () {
  'use strict';
  var D = window.GF_WL, Wish = window.GFWish, host = document.getElementById('wl'); if (!D || !Wish || !host) return;
  var MAX = 150, $ = function (s, r) { return (r || document).querySelector(s); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function parseHash() {
    var h = location.hash.replace(/^#/, ''), o = {}; if (!h) return null;
    h.split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) { try { o[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); } catch (e) {} } });
    if (!o.w) return null;
    var raw = o.w.split(',').slice(0, 400), ids = [], gone = 0;
    raw.forEach(function (x) { if (!/^[a-z0-9-]{1,80}$/.test(x)) { gone++; return; } if (ids.indexOf(x) >= 0) return; if (D.gifts[x]) ids.push(x); else gone++; });
    return { ids: ids.slice(0, MAX), gone: gone, pin: D.gifts[o.p] ? o.p : null, feat: D.art[o.f] ? o.f : null };
  }
  var shared = parseHash(), state = { pin: null, feat: null };
  try { var saved = JSON.parse(localStorage.getItem('gfWishMeta.v1') || '{}'); state.pin = saved.pin || null; state.feat = saved.feat || null; } catch (e) {}
  function saveMeta() { try { localStorage.setItem('gfWishMeta.v1', JSON.stringify(state)); } catch (e) {} }
  function listIds() { return shared ? shared.ids : Wish.ids().filter(function (x) { return D.gifts[x]; }); }
  function franchises(ids) {
    var c = {}; ids.forEach(function (id) { (D.gifts[id].f || []).forEach(function (f) { if (D.art[f]) c[f] = (c[f] || 0) + 1; }); });
    return Object.keys(c).sort(function (a, b) { return c[b] - c[a] || a.localeCompare(b); });
  }
  function coverArt(ids) {
    var frs = franchises(ids), feat = (shared ? shared.feat : state.feat);
    if (feat && frs.indexOf(feat) >= 0) frs = [feat].concat(frs.filter(function (f) { return f !== feat; }));
    if (!frs.length) return { imgs: [], frs: [] };
    var single = frs.length === 1 || ids.every(function (id) { return (D.gifts[id].f || []).indexOf(frs[0]) >= 0; });
    if (single) return { imgs: [D.art[frs[0]][0]], frs: [frs[0]] };
    return { imgs: frs.slice(0, 3).map(function (f) { return D.art[f][0]; }), frs: frs.slice(0, 3) };
  }
  function shareUrl(ids) {
    var u = location.origin + '/retro-store/wishlist/#w=' + ids.slice(0, MAX).join(','), pin = state.pin, feat = state.feat;
    if (pin && ids.indexOf(pin) >= 0) u += '&p=' + pin; if (feat) u += '&f=' + encodeURIComponent(feat);
    return u;
  }
  function note(msg) { var n = $('#wlMsg'); if (n) { n.textContent = msg; n.hidden = !msg; } }
  function copy(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { note(ok); }, function () { prompt('Copy this link', text); }); else prompt('Copy this link', text); }
  function ordered(ids) { var pin = shared ? shared.pin : state.pin; return pin && ids.indexOf(pin) >= 0 ? [pin].concat(ids.filter(function (x) { return x !== pin; })) : ids; }

  function render() {
    var ids = ordered(listIds()), n = ids.length, pin = shared ? shared.pin : state.pin;
    host.innerHTML = '';
    var cover = el('div', 'wl-cover'), art = coverArt(ids), strip = el('div', 'wl-art ' + (art.imgs.length ? 'n' + art.imgs.length : 'none'));
    art.imgs.forEach(function (a, i) { var im = new Image(); im.src = a.src; im.alt = a.title + ' box art'; im.decoding = 'async'; im.onerror = function () { im.remove(); }; strip.appendChild(im); });
    cover.appendChild(strip);
    var badge = el('div', 'wl-badge'); badge.appendChild(document.createTextNode(n)); badge.appendChild(el('small', '', n === 1 ? 'GIFT' : 'GIFTS')); cover.appendChild(badge);
    var mast = el('div', 'wl-mast'); mast.appendChild(el('h1', '', shared ? 'A gaming wishlist' : 'My gaming wishlist'));
    mast.appendChild(el('p', '', (art.frs.length ? art.frs.join(' · ') + ' · ' : '') + 'A Gameflation special')); cover.appendChild(mast);
    var bar = el('div', 'wl-bar');
    function b(label, fn, alt) { var x = el('button', 'wl-btn' + (alt ? ' alt' : ''), label); x.type = 'button'; x.addEventListener('click', fn); bar.appendChild(x); return x; }
    if (shared) {
      if (n) b('Save all to my Wishlist', function () { var mine = Wish.ids(), add = 0; ids.forEach(function (x) { if (mine.indexOf(x) < 0) { mine.push(x); add++; } }); Wish.set(mine); note(add ? 'Added ' + add + ' to your own Wishlist. The list you were sent is unchanged.' : 'You already had all of these saved.'); });
      var mineLink = el('a', 'wl-btn alt', 'Open my own Wishlist'); mineLink.href = '/retro-store/wishlist/'; mineLink.addEventListener('click', function () { setTimeout(function () { location.reload(); }, 50); }); bar.appendChild(mineLink);
    } else if (n) {
      b('Share wishlist', function () { var u = shareUrl(ids); if (navigator.share) navigator.share({ title: 'My gaming wishlist', text: 'My gaming wishlist on Gameflation', url: u }).catch(function () {}); else copy(u, 'Link copied. Anyone with it can see this list.'); if (typeof gtag === 'function') gtag('event', 'wishlist_share', { items: n }); });
      b('Copy link', function () { copy(shareUrl(ids), 'Link copied. Anyone with it can see this list.'); }, true);
      b('Make a poster', function () { poster(ids); }, true);
      b('Clear', function () { if (confirm('Remove all ' + n + ' gifts from your Wishlist?')) { var old = Wish.ids(); Wish.set([]); render(); note('Wishlist cleared.'); var u = el('button', 'wl-x', 'Undo'); u.type = 'button'; u.addEventListener('click', function () { Wish.set(old); render(); }); $('#wlMsg').appendChild(u); } }, true);
    }
    var shop = el('a', 'wl-btn alt', shared ? 'Browse the gift store' : 'Add more gifts'); shop.href = '/retro-store/'; bar.appendChild(shop);
    cover.appendChild(bar); host.appendChild(cover);
    var msg = el('p', 'wl-note'); msg.id = 'wlMsg'; msg.setAttribute('role', 'status'); msg.hidden = true; host.appendChild(msg);
    host.appendChild(el('p', 'wl-note', shared ? 'Someone sent you this list. It is a snapshot: if they change their mind they need to send a new link. Your own Wishlist is not touched unless you press “Save all”.' + (shared.gone ? ' ' + shared.gone + ' gift' + (shared.gone === 1 ? ' is' : 's are') + ' no longer in the store and ' + (shared.gone === 1 ? 'is' : 'are') + ' not shown.' : '')
      : 'Your Wishlist is saved in this browser on this device, with no account. Sharing sends a link to a copy of the list: anyone with the link can see it, and later changes need a fresh link.' + (n > MAX ? ' Only the first ' + MAX + ' gifts fit in a link.' : '')));
    if (!n) { var e = el('div', 'wl-empty'); e.appendChild(el('p', '', shared ? 'This list is empty, or its gifts are no longer in the store.' : 'Nothing saved yet. Tap the heart on any gift to add it here.')); var go = el('a', 'wl-btn', 'Find some gifts'); go.href = '/retro-store/'; e.appendChild(go); host.appendChild(e); return; }
    if (!shared && franchises(ids).length > 1) {
      var lab = el('label', 'wl-note', 'Cover star: '), sel = el('select'); sel.appendChild(new Option('Pick for me', ''));
      franchises(ids).forEach(function (f) { sel.appendChild(new Option(f, f)); }); sel.value = state.feat && franchises(ids).indexOf(state.feat) >= 0 ? state.feat : '';
      sel.addEventListener('change', function () { state.feat = sel.value || null; saveMeta(); render(); }); lab.appendChild(sel); host.appendChild(lab);
    }
    var ul = el('ol', 'wl-list');
    ids.forEach(function (id, i) {
      var g = D.gifts[id], li = el('li', 'wl-it' + (id === pin ? ' pin' : ''));
      li.appendChild(el('span', 'wl-n', String(i + 1)));
      var ph = el('span', 'wl-ph'); if (g.i) { var im = new Image(); im.src = g.i; im.alt = g.n; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer'; im.onerror = function () { ph.innerHTML = ''; ph.appendChild(el('span', '', g.n.charAt(0))); }; ph.appendChild(im); } else ph.appendChild(el('span', '', g.n.charAt(0)));
      li.appendChild(ph);
      var tx = el('div', 'wl-tx'); tx.appendChild(el('small', '', (id === pin ? 'Most wanted · ' : '') + g.m)); tx.appendChild(el('b', '', g.n));
      var row = el('div', 'wl-row'); row.appendChild(el('span', 'wl-tag', g.b));
      var buy = el('a', 'wl-buy', g.l + ' →'); buy.href = g.h; buy.target = '_blank'; buy.rel = (g.p ? 'sponsored ' : '') + 'nofollow noopener'; buy.setAttribute('data-gid', id); buy.setAttribute('data-w', shared ? 'wishlist-shared' : 'wishlist'); row.appendChild(buy);
      if (shared) { var sv = el('button', 'wl-x', Wish.has(id) ? 'Saved' : 'Save'); sv.type = 'button'; sv.addEventListener('click', function () { if (!Wish.has(id)) Wish.toggle(id); sv.textContent = 'Saved'; }); row.appendChild(sv); }
      else {
        var pn = el('button', 'wl-x', id === pin ? 'Unpin' : 'Most wanted'); pn.type = 'button'; pn.addEventListener('click', function () { state.pin = id === pin ? null : id; saveMeta(); render(); }); row.appendChild(pn);
        var rm = el('button', 'wl-x', 'Remove'); rm.type = 'button'; rm.setAttribute('aria-label', 'Remove ' + g.n); rm.addEventListener('click', function () { Wish.toggle(id); render(); note('Removed ' + g.n + '. '); var u = el('button', 'wl-x', 'Undo'); u.type = 'button'; u.addEventListener('click', function () { Wish.toggle(id); render(); }); $('#wlMsg').appendChild(u); }); row.appendChild(rm);
      }
      tx.appendChild(row); li.appendChild(tx); ul.appendChild(li);
    });
    host.appendChild(ul);
    var pw = el('div', 'wl-poster'); pw.id = 'wlPoster'; pw.hidden = true; host.appendChild(pw);
  }

  // ---- Poster: 1080 x 1350, drawn in the browser. Box art is the site's own same-origin files; product photos are used only if their host allows it.
  function load(src, cors) { return new Promise(function (res) { if (!src) return res(null); var im = new Image(); if (cors) im.crossOrigin = 'anonymous'; im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); }
  function cover(ctx, im, x, y, w, h, fy) { var r = Math.max(w / im.width, h / im.height), sw = w / r, sh = h / r; ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) * (fy == null ? 0.22 : fy), sw, sh, x, y, w, h); }
  function fit(ctx, text, max) { var t = text; while (ctx.measureText(t).width > max && t.length > 4) t = t.slice(0, -2); return t === text ? t : t.replace(/\s+\S*$/, '') + '…'; }
  function wrap(ctx, text, max, lines) { var w = text.split(' '), out = [], cur = ''; w.forEach(function (x) { var t = cur ? cur + ' ' + x : x; if (ctx.measureText(t).width > max && cur) { out.push(cur); cur = x; } else cur = t; }); if (cur) out.push(cur); if (out.length > lines) { out = out.slice(0, lines); out[lines - 1] = fit(ctx, out[lines - 1] + ' …', max); } return out; }
  function poster(ids) {
    var box = $('#wlPoster'); box.hidden = false; box.innerHTML = ''; box.appendChild(el('p', 'wl-note', 'Drawing your poster…'));
    var W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var ctx = cv.getContext('2d'), art = coverArt(ids), top = ordered(ids).slice(0, 3), pin = state.pin && ids.indexOf(state.pin) >= 0 ? state.pin : top[0];
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 96px Inter'), document.fonts.load('600 24px Inter')]).catch(function () {}) : Promise.resolve();
    Promise.all([fonts, Promise.all(art.imgs.map(function (a) { return load(a.src); })), load(D.gifts[pin].i, true)]).then(function (r) {
      var arts = r[1].filter(Boolean), photo = r[2], AH = 470;
      ctx.fillStyle = '#171819'; ctx.fillRect(0, 0, W, H);
      if (arts.length === 1) cover(ctx, arts[0], 0, 0, W, AH);
      else if (arts.length) { var pw = W / arts.length; arts.forEach(function (im, i) { ctx.save(); ctx.beginPath(); var sk = 46, x0 = i * pw; ctx.moveTo(x0 + (i ? sk : 0), 0); ctx.lineTo(x0 + pw + (i < arts.length - 1 ? sk : 0), 0); ctx.lineTo(x0 + pw - (i < arts.length - 1 ? sk : 0), AH); ctx.lineTo(x0 - (i ? sk : 0), AH); ctx.closePath(); ctx.clip(); cover(ctx, im, x0 - sk, 0, pw + sk * 2, AH); ctx.restore(); }); }
      else { ctx.fillStyle = '#FF624D'; ctx.fillRect(0, 0, W, AH); ctx.fillStyle = 'rgba(23,24,25,.2)'; for (var yy = 12; yy < AH; yy += 22) for (var xx = 12; xx < W; xx += 22) { ctx.beginPath(); ctx.arc(xx, yy, 3, 0, 7); ctx.fill(); } }
      var g = ctx.createLinearGradient(0, AH - 200, 0, AH); g.addColorStop(0, 'rgba(23,24,25,0)'); g.addColorStop(1, '#171819'); ctx.fillStyle = g; ctx.fillRect(0, AH - 200, W, 200);
      // pixel border
      ctx.fillStyle = '#F4EFE6'; for (var bx = 0; bx < W; bx += 36) { ctx.fillRect(bx, AH + 150, 18, 8); }
      ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#000'; ctx.font = '700 95px Inter, Arial, sans-serif'; ctx.fillText('MY GAMING', 46, AH + 26); ctx.fillStyle = '#F4EFE6'; ctx.fillText('MY GAMING', 40, AH + 20);
      ctx.fillStyle = '#000'; ctx.fillText('WISHLIST', 46, AH + 142); ctx.fillStyle = '#fff'; ctx.fillText('WISHLIST', 40, AH + 136);
      // badge
      ctx.save(); ctx.translate(W - 130, 130); ctx.rotate(0.16); ctx.fillStyle = '#171819'; ctx.beginPath(); ctx.arc(6, 6, 96, 0, 7); ctx.fill(); ctx.fillStyle = '#FF624D'; ctx.beginPath(); ctx.arc(0, 0, 96, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '700 60px Inter, Arial, sans-serif'; ctx.fillText(String(ids.length), 0, 18); ctx.font = '600 22px Inter, Arial, sans-serif'; ctx.fillText(ids.length === 1 ? 'GIFT' : 'GIFTS', 0, 56); ctx.restore(); ctx.textAlign = 'left';
      // spotlight: the most wanted gift
      var y = AH + 190, pg = D.gifts[pin];
      ctx.fillStyle = '#F4EFE6'; ctx.fillRect(40, y, W - 80, 300); ctx.fillStyle = '#fff'; ctx.fillRect(56, y + 16, 268, 268);
      var drew = false; if (photo) { try { var r2 = Math.min(248 / photo.width, 248 / photo.height), dw = photo.width * r2, dh = photo.height * r2; ctx.drawImage(photo, 56 + (268 - dw) / 2, y + 16 + (268 - dh) / 2, dw, dh); ctx.getImageData(0, 0, 1, 1); drew = true; } catch (e) { drew = false; ctx.fillStyle = '#fff'; ctx.fillRect(56, y + 16, 268, 268); } }
      if (!drew) { ctx.fillStyle = '#171819'; ctx.font = '700 122px Inter, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(pg.n.charAt(0).toUpperCase(), 190, y + 210); ctx.textAlign = 'left'; }
      ctx.fillStyle = '#171819'; ctx.font = '600 22px Inter, Arial, sans-serif'; ctx.fillText('MOST WANTED', 350, y + 58);
      ctx.font = '700 42px Inter, Arial, sans-serif'; wrap(ctx, pg.n.toUpperCase(), W - 80 - 330, 3).forEach(function (l, i) { ctx.fillText(l, 350, y + 124 + i * 64); });
      ctx.font = '600 26px Inter, Arial, sans-serif'; ctx.fillText(fit(ctx, pg.m + ' · ' + pg.b, W - 80 - 330), 350, y + 276);
      // numbered picks
      y += 330; var rest = ordered(ids).filter(function (x) { return x !== pin; }).slice(0, 2);
      rest.forEach(function (id, i) { var q = D.gifts[id]; ctx.fillStyle = '#2A2D2E'; ctx.fillRect(40, y, W - 80, 104); ctx.fillStyle = '#F4EFE6'; ctx.fillRect(40, y, 104, 104); ctx.fillStyle = '#171819'; ctx.font = '700 50px Inter, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(i + 2), 92, y + 78); ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '700 36px Inter, Arial, sans-serif'; ctx.fillText(fit(ctx, q.n, W - 80 - 140), 164, y + 48); ctx.fillStyle = '#B9A8E0'; ctx.font = '600 24px Inter, Arial, sans-serif'; ctx.fillText(fit(ctx, q.m + ' · ' + q.b, W - 80 - 140), 164, y + 84); y += 120; });
      var more = ids.length - 1 - rest.length; if (more > 0) { ctx.fillStyle = '#F4EFE6'; ctx.font = '700 39px Inter, Arial, sans-serif'; ctx.fillText('+ ' + more + ' MORE ON THE FULL LIST', 40, y + 56); }
      ctx.fillStyle = '#FF624D'; ctx.fillRect(0, H - 86, W, 86); ctx.fillStyle = '#171819'; ctx.font = '700 32px Inter, Arial, sans-serif'; ctx.fillText('GAMEFLATION', 40, H - 30); ctx.font = '600 22px Inter, Arial, sans-serif'; ctx.textAlign = 'right'; ctx.fillText('gameflation.com/retro-store', W - 40, H - 34); ctx.textAlign = 'left';
      box.innerHTML = ''; box.appendChild(cv);
      var acts = el('div', 'wl-bar'); box.appendChild(acts);
      function act(label, fn) { var x = el('button', 'wl-btn', label); x.type = 'button'; x.addEventListener('click', fn); acts.appendChild(x); }
      function blob(cb) { try { cv.toBlob(function (bl) { cb(bl); }, 'image/png'); } catch (e) { cb(null); } }
      act('Share poster', function () { blob(function (bl) { var u = shareUrl(ids), f = bl && new File([bl], 'my-gaming-wishlist.png', { type: 'image/png' }); if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'My gaming wishlist', text: 'My gaming wishlist: ' + u, url: u }).catch(function () {}); else { copy(u, 'This browser cannot share images directly. The list link is copied: save the image and send both.'); } }); });
      act('Save image', function () { blob(function (bl) { if (!bl) return note('This browser would not export the image.'); var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'my-gaming-wishlist.png'; document.body.appendChild(a); a.click(); a.remove(); }); });
      act('Copy wishlist link', function () { copy(shareUrl(ids), 'Link copied. Send it with the poster so people can open the full list.'); });
      box.appendChild(el('p', 'wl-note', 'The poster shows your most wanted gift and the next two. Every gift is on the linked list.' + (photo && !drew ? '' : '')));
      box.scrollIntoView({ behavior: 'smooth' });
    });
  }
  window.addEventListener('hashchange', function () { shared = parseHash(); render(); });
  document.addEventListener('gf:wish', function () { if (!shared) render(); });
  render();
})();
