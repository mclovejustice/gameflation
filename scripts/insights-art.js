'use strict';
// The pictures on /insights/. Each function takes figures worked out by compute() in insights-page.js and returns HTML.
// Lengths and heights are true to the figures unless a comment says otherwise. Words and prices are real text, not pictures of text.
// scripts/insights-graphics.js photographs the finished panels to make the share pictures in art/insights/.
const { franchise } = require('../src/js/gf-insights.js');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const R = Math.round, usd = (v) => '$' + R(v).toLocaleString('en-US'), price = (v) => '$' + (Math.abs(v - R(v)) < 0.005 ? R(v) : v.toFixed(2)), h1 = (v) => v.toFixed(1);
const PAPER = '#FFFDF3', INK = '#171819', NAVY = '#14242E', RED = '#CB3726', HOT = '#FF624D', CREAM = '#F7EFD2', GREEN = '#264B3C';
const pic = (src, w, h, alt) => `<img src="${esc(src)}" alt="${esc(alt || '')}"${w ? ` width="${w}" height="${h}"` : ''} loading="lazy" decoding="async">`;
const hwPic = (h) => pic(h.img, h.imgW, h.imgH, h.name);
const tag = (t, c) => `<span class="ig-tag${c ? ' ' + c : ''}">${t}</span>`;
const svg = (box, body, cls) => `<svg viewBox="${box}"${cls ? ` class="${cls}"` : ''} aria-hidden="true" focusable="false">${body}</svg>`;

const cart = (c, ghost) => svg('0 0 40 44', `<path d="M3 1h28v5h6v35a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="${c}"${ghost ? ' opacity=".28"' : ''}/>` + (ghost ? '' : `<path d="M6 5h22M6 8h22" stroke="#0004" stroke-width="1.5"/><rect x="7" y="13" width="26" height="22" rx="1.5" fill="${PAPER}"/><path d="M7 29h26v4.5a1.5 1.5 0 0 1-1.5 1.5h-23A1.5 1.5 0 0 1 7 33.5z" fill="${NAVY}"/><path d="M17 39h6l-3 2.6z" fill="#0005"/>`));
const disc = (c) => svg('0 0 44 44', `<circle cx="22" cy="22" r="21" fill="${c}"/><circle cx="22" cy="22" r="15" fill="none" stroke="#fff6" stroke-width="1.4"/><circle cx="22" cy="22" r="10" fill="none" stroke="#fff6" stroke-width="1.4"/><circle cx="22" cy="22" r="6" fill="${PAPER}"/><circle cx="22" cy="22" r="2.6" fill="${c}"/>`);

// Yearly averages as one thick line with price stickers on the peak and the last year. Drawn twice, because a wide line is unreadable on a phone.
function trend({ years, peak, late, covers }) {
  const vs = years.map((y) => y.adj), lo = Math.floor(Math.min(...vs) / 20) * 20 - 20, hi = Math.ceil(Math.max(...vs) / 20) * 20 + 10, y0 = years[0].year, y1 = years[years.length - 1].year, ticks = [];
  for (let v = lo + 20; v <= Math.max(...vs); v += 20) ticks.push(v);
  const draw = (W, H, m) => {
    const L = m ? 46 : 64, X = (y) => L + (y - y0) / (y1 - y0) * (W - L - (m ? 26 : 56)), Y = (v) => H - 40 - (v - lo) / (hi - lo) * (H - 40), fs = m ? 14 : 17, pts = years.map((y) => `${X(y.year).toFixed(1)} ${Y(y.adj).toFixed(1)}`).join('L');
    const st = (x, y, t, s, r) => { const w = s * t.length * .5 + s * .34; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r})"><rect x="${(-w / 2 + 3).toFixed(1)}" y="${-s * .6 + 4}" width="${w.toFixed(1)}" height="${s * 1.2}" fill="#0005"/><rect x="${(-w / 2).toFixed(1)}" y="${-s * .6}" width="${w.toFixed(1)}" height="${s * 1.2}" fill="${PAPER}"/><text y="${s * .37}" text-anchor="middle" font-family="Anton" font-size="${s}" fill="${INK}">${t}</text></g>`; };
    const big = m ? 42 : 76, sm = m ? 30 : 54, yrs = []; for (let y = Math.ceil(y0 / 5) * 5; y <= y1; y += 5) yrs.push(y);
    return svg(`0 0 ${W} ${H}`, `<g stroke="#fff3">${ticks.map((v) => `<path d="M${L} ${Y(v).toFixed(1)}H${W}"/>`).join('')}</g><g fill="#FFF8EC" font-family="Inter" font-weight="700" font-size="${fs}">${ticks.map((v) => `<text x="${L - 10}" y="${(Y(v) + 5).toFixed(1)}" text-anchor="end">$${v}</text>`).join('')}${yrs.map((y) => `<text x="${X(y).toFixed(1)}" y="${H - 8}" text-anchor="middle">${y}</text>`).join('')}</g>
<path d="M${pts}" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="${m ? 7 : 11}" stroke-linejoin="round" stroke-linecap="round" transform="translate(3 5)"/><path d="M${pts}" fill="none" stroke="${PAPER}" stroke-width="${m ? 7 : 11}" stroke-linejoin="round" stroke-linecap="round"/>
${st(X(peak.year), Y(peak.adj) - big * .78, usd(peak.adj), big, -4)}${st(X(late.year) - sm * .5, Y(late.adj) - sm * .95, usd(late.adj), sm, 3)}`, m ? 'ig-m' : 'ig-d');
  };
  return `<div class="ig-hero"><div class="ig-nums"><div>${tag(usd(peak.avg), 'was')}<small>average game, ${peak.year}</small></div><div>${tag(usd(peak.adj), 'big')}<small>the same game in today’s money</small></div></div><div class="ig-fan">${covers.map((g) => pic(g.art, 0, 0, `${g.title} box art`)).join('')}</div></div>
<p class="ig-cap">Average price of a new game each year, in today’s money</p><div class="ig-trend">${draw(1080, 400, 0)}${draw(360, 300, 1)}</div>`;
}
// A till receipt. --v is the price, and the stylesheet turns it into a height, so twice the price is twice the paper.
const bars = `<svg class="ig-bc" viewBox="0 0 120 20" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: 38 }, (_, i) => `<rect x="${(i * 3.16).toFixed(1)}" width="${[1, 2, 1.4, .8, 2.3][i * 7 % 5]}" height="20" fill="${INK}"/>`).join('')}</svg>`;
const receipt = (head, rows, total, v) => `<div class="ig-rc"${v ? ` style="--v:${R(v)}"` : ''}><div><span class="h">${esc(head)}</span><hr>${rows.map((r) => `<p><span>${r[0]}</span><span>${r[1]}</span></p>`).join('')}<hr><small>TODAY</small><b>${total}</b>${bars}</div></div>`;
const decades = (d) => `<div class="ig-rcs">${d.map((x) => receipt(`${x.decade}s`, [['1 GAME', price(R(x.avg * 100) / 100)]], usd(x.adj), x.adj)).join('')}</div>`;
const hundred = (n) => `<div class="ig-hund">${Array.from({ length: 100 }, (_, i) => (i < n ? cart(HOT) : cart(CREAM, 1))).join('')}</div>`;
// The printed area of each box follows its price: width goes with the square root.
function shelf(e) {
  const f = (r) => `flex-grow:${Math.sqrt(r.adj / e[0].adj).toFixed(3)}`;
  return `<div class="ig-shelf">${e.map((r, i) => `<a href="/games/${r.g.id}/" style="${f(r)}">${tag(usd(r.adj), i ? '' : 'r')}${pic(r.g.art, 0, 0, `${r.g.title} box art`)}</a>`).join('')}</div><div class="ig-under" aria-hidden="true">${e.map((r) => `<span style="${f(r)}">${esc(r.g.title)}<i>${price(r.usd)} in ${r.year}</i></span>`).join('')}</div>`;
}
const consoles = (p) => { const mx = Math.max(...p.map((x) => x.adj)); return `<div class="ig-con">${p.map((x) => `<div><i style="--w:${(x.adj / mx).toFixed(4)}">${hwPic(x.hw)}</i><span><b>${usd(x.adj)}</b>${esc(x.name)}</span></div>`).join('')}</div>`; };
// strip: one picture of that genre's covers, made by insights-graphics.js, so the page doesn't pull in sixty box scans.
const genres = (g, strip) => { const mx = Math.max(...g.map((x) => x.adj)); return `<div class="ig-gen">${g.map((x) => { const s = strip(x.name); return `<div><span>${esc(x.name)}</span><div><i style="--w:${(x.adj / mx).toFixed(4)}">${s ? pic(s, 1800, 168) : ''}</i><b>${usd(x.adj)}</b></div></div>`; }).join('')}</div>`; };
const SPINE = [RED, '#1F5F8B', GREEN, '#9A5410', INK, '#8C3B2A'];
const spines = (p) => { const mx = Math.max(...p.map((x) => x.adj)); return `<div class="ig-sp">${p.map((x, i) => `<div style="height:${(x.adj / mx * 100).toFixed(1)}%;background:${SPINE[i % 6]}"><b>${usd(x.adj)}</b><span>${esc(x.name)}</span></div>`).join('')}</div>`; };
const media = (pair, years) => `<div class="ig-duo">${pair.map((x) => `<div>${hwPic(x.hw)}${tag(usd(x.avg), 'big')}<p>${x.name}</p></div>`).join('')}</div>
<div class="ig-yy"><div><b>&nbsp;</b><span>Cartridge</span><i>Disc</i></div>${years.map((x) => `<div><b>${x.year}</b><span>${usd(x.cart)}</span><i>${usd(x.disc)}</i></div>`).join('')}</div>`;
const clocks = (l) => `<div class="ig-clk">${l.map((x) => { const a = x.h / 12 * 2 * Math.PI; return `<div>${svg('0 0 100 100', `<circle cx="50" cy="50" r="47" fill="${PAPER}" stroke="${NAVY}" stroke-width="5"/><path d="M50 50V8A42 42 0 ${x.h > 6 ? 1 : 0} 1 ${(50 + 42 * Math.sin(a)).toFixed(2)} ${(50 - 42 * Math.cos(a)).toFixed(2)}Z" fill="${x.modern ? GREEN : RED}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M50 7v6" stroke="${NAVY}" stroke-width="2.5" transform="rotate(${i * 30} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="4" fill="${NAVY}"/>`)}<b>${h1(x.h)}h</b><span>${esc(x.name)}</span></div>`; }).join('')}</div>`;
const notes = (l) => `<div class="ig-nt">${l.map((x, i) => { const p = R(x.share * 100), face = (c, o) => `<g${o}><rect x="2" y="2" width="316" height="136" rx="6" fill="${c}"/><rect x="12" y="12" width="296" height="116" rx="3" fill="none" stroke="#F4E9CC" stroke-width="2"/><circle cx="160" cy="70" r="44" fill="none" stroke="#F4E9CC" stroke-width="2"/><g font-family="Anton" fill="#F4E9CC"><text x="160" y="91" text-anchor="middle" font-size="56">50</text><text x="26" y="44" font-size="24">50</text><text x="294" y="118" text-anchor="end" font-size="24">50</text></g></g>`;
  return `<div>${svg('0 0 320 140', `<defs><clipPath id="ig-n${i}"><rect width="${(3.2 * p).toFixed(1)}" height="140"/></clipPath></defs>${face('#1B2926', ' opacity=".2"')}${face('#2F6B4F', ` clip-path="url(#ig-n${i})"`)}`)}<p><span>${esc(x.name)}<small>${esc(x.who)}</small></span><b>${p}%</b></p></div>`; }).join('')}</div>`;
const DISCS = new Set(['saturn', 'ps1', 'dc', 'ps2', 'gc', 'xbox']);
const piles = (l) => { const n = Math.ceil(Math.max(...l.map((x) => x.games))); return `<div class="ig-rt">${l.map((x) => { const one = DISCS.has(x.key) ? disc('#9CC9E6') : cart(HOT), g = R(x.games * 10) / 10; return `<div>${hwPic(x.hw)}<div style="grid-template-columns:repeat(${n},1fr)">${Array.from({ length: Math.ceil(g) }, (_, i) => { const f = Math.min(1, g - i); return `<span${f < .995 ? ` style="clip-path:inset(0 ${R(100 - f * 100)}% 0 0)"` : ''}>${one}</span>`; }).join('')}</div><b>${h1(x.games)}</b></div>`; }).join('')}</div>`; };
function start(top, rest) {
  const mx = Math.max(...rest.map((s) => s.now));
  return `<div class="ig-st">${receipt(`${top.name}, ${top.year}`.toUpperCase(), [['CONSOLE', price(top.price)], ['3 GAMES', price(R(top.then * 100) / 100 - top.price)], ['TOTAL', price(R(top.then * 100) / 100)]], usd(top.now))}<div class="ig-li">${rest.map((s) => `<div>${hwPic(s.hw)}<span>${esc(s.name)}</span><i style="--w:${(s.now / mx).toFixed(4)}">${usd(s.now)}</i></div>`).join('')}</div></div>`;
}
const podium = (g, best) => { const mx = Math.max(...g.map((x) => x.start)); return `<div class="ig-pod">${g.map((x) => `<div>${hwPic(x.hw)}<div class="${x === best ? 'x' : ''}" style="--w:${(x.start / mx).toFixed(4)}"><b>${R(x.start)}h</b></div><span>${esc(x.name)}</span></div>`).join('')}</div>`; };
module.exports = { trend, decades, hundred, shelf, consoles, genres, spines, media, clocks, notes, piles, start, podium, franchise: (set) => `<div id="igFr">${franchise(set.p, 11, 'ig-d')}${franchise(set.p, 6, 'ig-m')}</div>` };
