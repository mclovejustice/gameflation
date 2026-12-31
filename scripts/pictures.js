// Original illustrations used on the homepage. Drawn for Gameflation: no game characters, no logos.
const INK = '#171819';
// The coin: 14 x 16 pixels. o outline, y gold, l light, d shade, w white, b boot.
const COIN = [
  '....oooooo....', '..ooyyyyyyoo..', '.oyllyyyyyyyo.', '.oylyyyyyyydo.', 'oylyyyyyyyyydo', 'oyyywoyywoyydo', 'oyyywoyywoyydo', 'oyyyyyyyyyyydo',
  'oyyoyyyyyoyydo', '.oyyoooooyydo.', '.odyyyyyyyddo.', '..oodddddddo..', '....oooooo....', '...ow....wo...', '..obbo..obbo..', '.obbbo..obbbo.'];
const TONE = { o: INK, y: '#FFC83D', l: '#FFF0B0', d: '#E08A1E', w: '#FFFFFF', b: '#D8412F' };
function coin(x, y, px) {
  let s = '';
  COIN.forEach((row, r) => { for (let c = 0; c < row.length;) { const k = row[c]; let n = 1; while (row[c + n] === k) n++; if (k !== '.') s += `<rect x="${x + c * px}" y="${y + r * px}" width="${n * px}" height="${px}" fill="${TONE[k]}"/>`; c += n; } });
  return `<g shape-rendering="crispEdges">${s}</g>`;
}
// Small coin with the old price, giant coin with today's: the inflation joke in one picture.
function coins(then, now) {
  const tag = (x, y, w, t, fs) => `<g transform="rotate(-4 ${x + w / 2} ${y})"><rect x="${x}" y="${y}" width="${w}" height="${fs + 7}" fill="#FFFDF6" stroke="${INK}" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + fs + 1.5}" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="${fs}" fill="${INK}">${t}</text></g>`;
  return `<svg viewBox="0 0 132 116" focusable="false">${coin(4, 82, 2)}${coin(50, 20, 5.5)}${tag(2, 61, 33, then, 10)}${tag(62, 3, 48, now, 14)}</svg>`;
}
// A kid blowing on a cartridge, with the gifts flying out of the other side.
function blow(glyph) {
  const g = (k, x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r})">${glyph[k].replace('<svg ', `<svg x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" `)}</g>`;
  const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`, SKIN = '#F2B48A', SHADE = '#DE9468', HAIR = '#5A3320';
  const puff = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFDF6" fill-opacity=".92"/>`;
  return `<svg viewBox="0 -42 520 342" focusable="false">
<path d="M8 300c2-44 34-66 74-66h34c42 0 66 24 70 66z" fill="#2F6FB5" ${S}/><path d="M66 236l32 30 34-30" fill="none" ${S}/>
<path d="M76 196v42c14 16 34 16 48 0v-42z" fill="${SHADE}" ${S}/>
<path d="M44 128c0-50 34-84 78-84 40 0 66 26 70 62l3 14c10 6 16 13 14 20-1 5-8 7-14 7 3 6 8 8 12 10 5 3 5 9 0 12-3 2-7 3-10 3 0 24-20 42-50 42-62 0-103-30-103-86z" fill="${SKIN}" ${S}/>
<ellipse cx="160" cy="166" rx="26" ry="23" fill="#F0907A" fill-opacity=".55"/><path d="M178 146c10 8 12 28 2 38" fill="none" ${S}/>
<path d="M150 116c8 8 20 8 28 0M150 116l-6 4M160 121l-3 6" fill="none" ${S}/><path d="M146 96c10-7 22-7 32-1" fill="none" ${S}/>
<path d="M192 112c-6-14-16-22-30-24-16 14-40 18-58 14 4 14 0 26-8 32l-8-8c-14-2-20 12-12 24l8 22c-22 4-46-10-52-46C22 74 62 22 124 26c44 2 72 34 72 74z" fill="${HAIR}" ${S}/>
<path d="M82 132c-12-4-22 6-18 20 3 12 14 18 24 12" fill="${SKIN}" ${S}/>
<path d="M58 60c16-18 36-26 58-26" fill="none" stroke="#8A5636" stroke-width="7" stroke-linecap="round"/>
<g stroke="#FFFDF6" stroke-width="6" stroke-linecap="round"><path d="M220 150l22-5M222 166h22M220 182l22 6"/></g>
<g transform="rotate(-6 310 164)"><path d="M262 108h86c6 0 10 4 10 10v92c0 6-4 10-10 10h-86z" fill="#B9BBB6" ${S}/><path d="M262 122h-12v84h12z" fill="#8D9092" ${S}/>
<g fill="#F0C64A">${[128, 139, 150, 161, 172, 183, 194].map((y) => `<rect x="252" y="${y}" width="9" height="6"/>`).join('')}</g>
<rect x="280" y="122" width="62" height="70" fill="#D8412F" ${S}/><rect x="280" y="172" width="62" height="20" fill="#FFFDF6" ${S}/>
<g transform="translate(288 125)">${coin(2.6, 1, 2.7)}</g><path d="M276 204h66M276 212h66" stroke="#8D9092" stroke-width="3.500"/></g>
<path d="M186 300c4-30 20-52 46-66l34-20c10-5 20 4 14 14l-8 10 40-2c12 0 14 14 4 18 8 4 6 16-4 18 4 8-2 14-12 15l-34 3c-10 4-18 6-22 10z" fill="${SKIN}" ${S}/><path d="M282 254h30M280 271h26" fill="none" ${S}/>
${puff(384, 172, 16)}${puff(404, 150, 22)}${puff(424, 184, 19)}${puff(398, 200, 12)}${puff(446, 150, 13)}${puff(376, 140, 9)}
${g('ghost', 408, 62, 66, -10)}${g('hand', 478, 108, 72, 14)}${g('mug', 474, 214, 66, 12)}${g('pad', 404, 252, 80, -10)}${g('sword', 328, 52, 58, -24)}
</svg>`;
}
module.exports = { coins, blow };
