// Gameflation share card: a thermal till receipt on dark arcade artwork, drawn pixel by pixel
// with a built-in 5x7 font. No web fonts, no images, no canvas text: the same code draws the
// card in the browser (putImageData), in the build (static card) and at Netlify's edge
// (personalised link previews), so all three look the same and none can fail on a missing asset.
//
// The browser copy (/assets/gf-card.js) is written by scripts/build.js from this file.

// ---------- the public summary carried by an opt-in share link ----------
// s = 1.CUR.now.then.consoles.games.firstYear.lastYear   ("-" for an unknown value)
// Every field is bounded; anything else is rejected, so a link can never inject text.
const CURS = { USD: '$', GBP: '£', JPY: '¥' };
export function parseSummary(s) {
  if (typeof s !== 'string' || s.length > 64) return null;
  const p = s.split('.');
  if (p.length !== 8 || p[0] !== '1' || !CURS[p[1]]) return null;
  const int = (v, lo, hi) => (v === '-' ? null : /^\d{1,10}$/.test(v) && Number(v) >= lo && Number(v) <= hi ? Number(v) : undefined);
  const now = int(p[2], 1, 9999999999), then = int(p[3], 0, 9999999999), con = int(p[4], 0, 200), gam = int(p[5], 0, 200), y1 = int(p[6], 1970, 2030), y2 = int(p[7], 1970, 2030);
  if ([now, then, con, gam, y1, y2].some((v) => v === undefined) || now === null || con === null || gam === null) return null;
  if (con + gam < 1 || con + gam > 200) return null;
  if ((y1 === null) !== (y2 === null) || (y1 !== null && y1 > y2)) return null;
  return { cur: p[1], now, then, consoles: con, games: gam, y1, y2 };
}
export function encodeSummary(x) {
  const v = (n) => (n === null || n === undefined ? '-' : String(Math.round(n)));
  return ['1', x.cur, v(x.now), v(x.then), v(x.consoles), v(x.games), v(x.y1), v(x.y2)].join('.');
}
export function money(n, cur) { return CURS[cur] + Math.round(n).toLocaleString('en-US'); }
// The words on the card, from a summary. Counts are pluralised; a missing year range is left out.
export function cardText(x) {
  const parts = [];
  if (x.consoles) parts.push(x.consoles + (x.consoles === 1 ? ' CONSOLE' : ' CONSOLES'));
  if (x.games) parts.push(x.games + (x.games === 1 ? ' GAME' : ' GAMES'));
  if (x.y1) parts.push(x.y1 === x.y2 ? String(x.y1) : x.y1 + '-' + x.y2);
  return { big: money(x.now, x.cur), title: 'MY CHILDHOOD COST', sub: "IN TODAY'S MONEY", line: parts.join(' · '),
    then: x.then ? 'PAID AT THE TIME: ' + money(x.then, x.cur) : '', ask: 'HOW MUCH DID YOURS COST?', site: 'GAMEFLATION.COM' };
}

// ---------- 5x7 pixel font ----------
const G = {
  A: '.###.#...##...#######...##...##...#', B: '####.#...#####.#...##...##...#####.', C: '.###.#...##....#....#....#...#.###.', D: '####.#...##...##...##...##...#####.',
  E: '######....####.#....#....#....#####', F: '######....####.#....#....#....#....', G: '.###.#...##....#.####...##...#.####', H: '#...##...#######...##...##...##...#',
  I: '.###...#....#....#....#....#...###.', J: '..###...#....#....#....#.#..#..##..', K: '#...##..#.###..#.#..#..#.#...##...#', L: '#....#....#....#....#....#....#####',
  M: '#...###.###.#.##...##...##...##...#', N: '#...###..##.#.##..###...##...##...#', O: '.###.#...##...##...##...##...#.###.', P: '####.#...##...#####.#....#....#....',
  Q: '.###.#...##...##...##.#.##..#..##.#', R: '####.#...##...#####.#.#..#..#.#...#', T: '#####..#....#....#....#....#....#..',
  U: '#...##...##...##...##...##...#.###.', V: '#...##...##...##...##...#.#.#...#..', W: '#...##...##...##.#.##.#.##.#.#.#.#.', X: '#...##...#.#.#...#...#.#.#...##...#',
  Y: '#...##...#.#.#...#....#....#....#..', Z: '#####....#...#...#...#...#....#####',
  0: '.###.#...##..###.#.###..##...#.###.', 1: '..#...##....#....#....#....#...###.', 2: '.###.#...#....#...#...#...#...#####', 3: '####.....#....#.###.....#....#####.',
  4: '...#...##..#.#.#..#.#####...#....#.', 5: '######....####.....#....##...#.###.', 6: '..##..#...#....####.#...##...#.###.', 7: '#####....#...#...#...#....#....#...',
  8: '.###.#...##...#.###.#...##...#.###.', 9: '.###.#...##...#.####....#...#..##..',
  ' ': '...................................', '.': '.........................##...##...', ',': '....................##...##...#....', ':': '.....##...##.........##...##.......',
  "'": '..#....#...#.......................', '-': '...............###.................', '?': '.###.#...#....#...#...#.........#..', '!': '..#....#....#....#....#.........#..',
  '$': '..#...####.#.#..###...#.#.####...#.', '£': '..##..#..#.#....###...#....#...####', '¥': '#...#.#.#.#####..#..#####..#....#..', '·': '.................##...##...........',
  '/': '.....#....#...#...#...#....#.......', '(': '...#...#...#....#....#.....#.....#.', ')': '.#.....#.....#....#....#...#...#...', '%': '##...##..#...#...#...#...#..##...##',
  '+': '.......#....#..#####..#....#.......', '&': '.##..#..#.#.#...#...#.#.##..#..##.#', '≈': '......##.##..##.....##.##..##......', '*': '.......#..#.#.#.###.#.#.#..#.......',
};
G.S = '.####' + '#....' + '#....' + '.###.' + '....#' + '....#' + '####.';
function glyph(ch) { return G[ch] || G[ch.toUpperCase()] || G['?']; }

// ---------- drawing ----------
function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
function canvas(w, h) {
  const d = new Uint8ClampedArray(w * h * 4);
  const rect = (x, y, rw, rh, c, a) => {
    const [r, g, b] = hex(c), al = a === undefined ? 1 : a;
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y)), x1 = Math.min(w, Math.round(x + rw)), y1 = Math.min(h, Math.round(y + rh));
    for (let yy = y0; yy < y1; yy++) for (let xx = x0, i = (yy * w + x0) * 4; xx < x1; xx++, i += 4) {
      if (al >= 1) { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; }
      else { d[i] = d[i] + (r - d[i]) * al; d[i + 1] = d[i + 1] + (g - d[i + 1]) * al; d[i + 2] = d[i + 2] + (b - d[i + 2]) * al; d[i + 3] = 255; }
    }
  };
  const tw = (t, s) => Math.max(0, [...t].length * 6 * s - s);
  const text = (t, x, y, s, c, align) => {
    const chars = [...t], width = tw(t, s);
    let cx = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
    cx = Math.round(cx);
    for (const ch of chars) {
      const g = glyph(ch);
      for (let i = 0; i < 35; i++) if (g[i] === '#') rect(cx + (i % 5) * s, y + Math.floor(i / 5) * s, s, s, c);
      cx += 6 * s;
    }
    return width;
  };
  // Largest whole pixel size (up to max) that fits the width.
  const fit = (t, maxW, maxS) => { let s = maxS; while (s > 1 && tw(t, s) > maxW) s--; return s; };
  return { w, h, data: d, rect, text, tw, fit };
}
// A small seeded random generator so stars and barcodes are the same every time.
function rng(seed) { let x = seed || 1; return () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); }

export function drawCard(t, W, H) {
  const c = canvas(W, H), { rect, text, fit } = c, portrait = H > W;
  // Arcade sky: banded night gradient, stars, a striped sunset sun and a neon grid floor.
  const sky = ['#0B0618', '#120A24', '#1A0F33', '#231542', '#2E1A52', '#3B1F5E', '#4B2466', '#5E2A6B'];
  const horizon = Math.round(H * (portrait ? 0.3 : 0.66));
  for (let i = 0; i < sky.length; i++) rect(0, Math.floor(horizon * i / sky.length), W, Math.ceil(horizon / sky.length) + 1, sky[i]);
  const r = rng(W * 7 + H);
  for (let i = 0; i < (portrait ? 160 : 140); i++) { const sx = Math.floor(r() * W / 4) * 4, sy = Math.floor(r() * horizon * 0.8 / 4) * 4, big = r() > 0.85; rect(sx, sy, big ? 8 : 4, big ? 8 : 4, r() > 0.5 ? '#F6EEFF' : '#F7C948', big ? 1 : 0.7); }
  const sunR = Math.round(portrait ? W * 0.2 : H * 0.3), scx = Math.round(portrait ? W / 2 : W - 150), scy = horizon;
  const sunCols = ['#F7C948', '#FFB347', '#FF8A3D', '#FF6B4A', '#E8475C', '#C8336E'];
  for (let y = scy - sunR; y < scy; y += 4) {
    const dy = scy - y, half = Math.sqrt(Math.max(0, sunR * sunR - dy * dy)), k = 1 - dy / sunR;
    const col = sunCols[Math.min(sunCols.length - 1, Math.floor(k * sunCols.length))];
    const gap = k > 0.45 && Math.floor((y - (scy - sunR)) / 4) % Math.max(2, Math.round(6 - k * 4)) === 0;
    if (!gap) rect(scx - half, y, half * 2, 4, col);
  }
  rect(0, horizon, W, H - horizon, '#140B26');
  rect(0, horizon, W, 4, '#FF8A3D');
  for (let k = 1; k < 12; k++) { const y = horizon + Math.round((H - horizon) * Math.pow(k / 11, 1.8)); rect(0, y, W, 3, '#FF8A3D', 0.55); }
  for (let k = -12; k <= 12; k++) {
    const xb = scx + k * (W / 9);
    for (let y = horizon; y < H; y += 3) { const f = (y - horizon) / (H - horizon); rect(scx + (xb - scx) * f - 1, y, 3, 3, '#FF8A3D', 0.55); }
  }
  // Scanlines over the artwork
  for (let y = 0; y < H; y += 6) rect(0, y, W, 2, '#000000', 0.18);

  // The receipt, sized to its contents: drawn once to measure, then for real.
  const RW = portrait ? Math.round(W * 0.76) : 600, pad = portrait ? 46 : 36, zig = portrait ? 18 : 14;
  const paper = '#F6EEFF', ink = '#1C1233', orange = '#FF8A3D', accent = '#C8413A';
  const inner = RW - pad * 2, cx = W / 2, RX = Math.round((W - RW) / 2);
  const gapL = portrait ? 34 : 16, gapS = portrait ? 22 : 12;
  function content(y0, draw) {
    let y = y0;
    const T = (str, s, col) => { if (draw) text(str, cx, y, s, col, 'center'); y += 7 * s; };
    const dashed = () => { if (draw) for (let x = RX + pad; x < RX + RW - pad; x += 16) rect(x, y, 9, 3, ink); y += 3; };
    const ws = fit('GAMEFLATION', inner, portrait ? 9 : 6), ww = c.tw('GAMEFLATION', ws), wx = Math.round(cx - ww / 2), sh = Math.max(2, Math.round(ws / 3));
    if (draw) { text('GAME', wx + sh, y + sh, ws, '#B3A6D4'); text('FLATION', wx + 24 * ws + sh, y + sh, ws, accent); text('GAME', wx, y, ws, ink); text('FLATION', wx + 24 * ws, y, ws, orange); }
    y += 7 * ws + sh + gapL; dashed(); y += gapL;
    T(t.title, fit(t.title, inner, portrait ? 5 : 4), ink); y += gapS;
    const bs = fit(t.big, inner, portrait ? 20 : 13), bsh = Math.max(2, Math.round(bs / 4));
    if (draw) { text(t.big, cx + bsh, y + bsh, bs, orange, 'center'); text(t.big, cx, y, bs, ink, 'center'); }
    y += 7 * bs + bsh + gapS;
    T(t.sub, fit(t.sub, inner, portrait ? 4 : 3), ink); y += gapL;
    dashed(); y += gapL;
    if (t.line) { T(t.line, fit(t.line, inner, portrait ? 4 : 3), ink); y += gapS; }
    if (t.then) { T(t.then, fit(t.then, inner, portrait ? 3 : 2), '#4B3577'); y += gapS; }
    dashed(); y += gapL;
    T(t.ask, fit(t.ask, inner, portrait ? 4 : 3), accent); y += gapS - 2;
    T(t.site, fit(t.site, inner, portrait ? 5 : 3), ink); y += gapS;
    const bh = portrait ? 70 : 30;
    if (draw) { const br = rng(t.big.length * 31 + 7); for (let x = RX + pad + 20; x < RX + RW - pad - 20;) { const bw = br() > 0.6 ? 6 : 3; rect(x, y, bw, bh, ink); x += bw + (br() > 0.5 ? 3 : 6); } }
    return y + bh - y0;
  }
  const RH = content(0, false) + zig * 2 + (portrait ? 80 : 36);
  const RY = portrait ? Math.max(40, H - RH - 70) : Math.round((H - RH) / 2);
  const paperRect = (ox, oy, col) => {
    rect(RX + ox, RY + zig + oy, RW, RH - zig * 2, col);
    for (let x = 0; x < RW; x += 2) {
      const tooth = zig - Math.abs((x % (zig * 2)) - zig);
      rect(RX + ox + x, RY + zig - tooth + oy, 2, tooth, col);
      rect(RX + ox + x, RY + RH - zig + oy, 2, tooth, col);
    }
  };
  paperRect(14, 14, orange);
  paperRect(0, 0, paper);
  content(RY + zig + (portrait ? 40 : 18), true);
  return c;
}

// ---------- PNG (no dependencies; deflate is passed in) ----------
let CRC = null;
function crc32(buf) {
  if (!CRC) { CRC = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } }
  let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const out = new Uint8Array(12 + data.length), dv = new DataView(out.buffer);
  dv.setUint32(0, data.length); for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8); dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length))); return out;
}
// deflate(Uint8Array) -> Uint8Array | Promise<Uint8Array>, zlib format (RFC 1950)
export async function encodePNG(img, deflate) {
  const { w, h, data } = img, raw = new Uint8Array((w * 3 + 1) * h);
  for (let y = 0, o = 0; y < h; y++) { raw[o++] = 0; for (let x = 0, i = y * w * 4; x < w; x++, i += 4) { raw[o++] = data[i]; raw[o++] = data[i + 1]; raw[o++] = data[i + 2]; } }
  const ihdr = new Uint8Array(13), dv = new DataView(ihdr.buffer);
  dv.setUint32(0, w); dv.setUint32(4, h); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const z = await deflate(raw);
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', z), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}
// Web-standard deflate (Deno, browsers, Node 18+).
export async function deflateStream(bytes) {
  const cs = new CompressionStream('deflate'), wr = cs.writable.getWriter(); wr.write(bytes); wr.close();
  return new Uint8Array(await new Response(cs.readable).arrayBuffer());
}
