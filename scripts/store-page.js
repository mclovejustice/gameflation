// /retro-store/: hand-picked retro gamer gifts. Links go to the affiliate url when data/store.json has one,
// otherwise to an Amazon search for the product. No prices are shown, only a budget band.
const fs = require('fs');
const path = require('path');
module.exports = function makeStore(ctx) {
  const { esc, crumbs, crumbsLd, shell, SITE, HW_BY, ROOT } = ctx;
  const store = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/store.json'), 'utf8'));
  const S = '#120B22';
  const svg = (vb, inner) => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;
  const GLYPH = {
    ghost: svg('0 0 100 100', `<path d="M15 92V48a35 35 0 0 1 70 0v44l-12-10-11 10-12-10-12 10-11-10z" fill="#fff" stroke="${S}" stroke-width="5"/><circle cx="38" cy="46" r="9" fill="${S}"/><circle cx="64" cy="46" r="9" fill="${S}"/>`),
    tet: svg('0 0 100 100', `<g stroke="${S}" stroke-width="5" fill="#F7C948"><rect x="8" y="50" width="28" height="28"/><rect x="36" y="50" width="28" height="28"/><rect x="64" y="50" width="28" height="28"/><rect x="36" y="22" width="28" height="28"/></g>`),
    pad: svg('0 0 120 80', `<rect x="6" y="14" width="108" height="52" rx="12" fill="#E4DAF7" stroke="${S}" stroke-width="5"/><rect x="22" y="34" width="26" height="9" fill="${S}"/><rect x="30.5" y="25.5" width="9" height="26" fill="${S}"/><circle cx="82" cy="46" r="8" fill="#E24B4A" stroke="${S}" stroke-width="4"/><circle cx="100" cy="34" r="8" fill="#E24B4A" stroke="${S}" stroke-width="4"/>`),
    brick: svg('0 0 100 100', `<g stroke="${S}" stroke-width="5" fill="#E24B4A"><rect x="12" y="34" width="76" height="50"/><rect x="22" y="20" width="20" height="14"/><rect x="58" y="20" width="20" height="14"/></g>`),
    book: svg('0 0 100 100', `<g stroke="${S}" stroke-width="5"><rect x="18" y="12" width="64" height="78" fill="#5BC8F5"/><rect x="18" y="12" width="12" height="78" fill="#1C1233"/><rect x="40" y="28" width="32" height="8" fill="#fff"/><rect x="40" y="44" width="22" height="6" fill="#fff"/></g>`),
    cab: svg('0 0 100 110', `<g stroke="${S}" stroke-width="5"><path d="M22 6h56v30l10 14v54H12V50l10-14z" fill="#B4AEF5"/><rect x="30" y="14" width="40" height="26" fill="${S}"/><rect x="24" y="52" width="52" height="12" fill="#F7C948"/></g><circle cx="38" cy="58" r="4" fill="#E24B4A"/>`),
    cart: svg('0 0 100 100', `<g stroke="${S}" stroke-width="5"><path d="M14 10h72v80H70v-10H30v10H14z" fill="#8E8AA8"/><rect x="26" y="22" width="48" height="34" fill="#F7C948"/></g>`),
    lamp: svg('0 0 100 100', `<rect x="18" y="18" width="64" height="64" fill="#F7C948" stroke="${S}" stroke-width="5"/><path d="M40 42c0-14 22-14 22-1 0 9-10 9-10 18" fill="none" stroke="${S}" stroke-width="7"/><rect x="48" y="66" width="8" height="8" fill="${S}"/>`),
    hand: svg('0 0 100 110', `<g stroke="${S}" stroke-width="5"><path d="M18 6h64v84a14 14 0 0 1-14 14H18z" fill="#D9D3C7"/><rect x="28" y="16" width="44" height="36" fill="#8BAC0F"/></g><rect x="27" y="68" width="20" height="7" fill="${S}"/><rect x="33.5" y="61.5" width="7" height="20" fill="${S}"/><circle cx="62" cy="76" r="5" fill="#A31D0E"/><circle cx="74" cy="68" r="5" fill="#A31D0E"/>`),
    pet: svg('0 0 100 110', `<path d="M50 8c22 0 36 28 36 54a36 36 0 0 1-72 0C14 36 28 8 50 8z" fill="#FF9BD2" stroke="${S}" stroke-width="5"/><rect x="32" y="40" width="36" height="30" fill="#E4DAF7" stroke="${S}" stroke-width="4"/><circle cx="36" cy="86" r="4" fill="${S}"/><circle cx="50" cy="90" r="4" fill="${S}"/><circle cx="64" cy="86" r="4" fill="${S}"/>`),
    mug: svg('0 0 110 100', `<g stroke="${S}" stroke-width="5"><path d="M78 36h12a12 12 0 0 1 0 28H78" fill="none"/><rect x="14" y="14" width="68" height="18" fill="#3FB950"/><rect x="20" y="32" width="56" height="54" fill="#2EA043"/></g>`),
    cards: svg('0 0 110 100', `<g stroke="${S}" stroke-width="5"><rect x="10" y="22" width="50" height="66" fill="#E4DAF7" transform="rotate(-10 35 55)"/><rect x="46" y="14" width="50" height="66" fill="#F7C948" transform="rotate(8 71 47)"/></g>`),
    simon: svg('0 0 100 100', `<g stroke="${S}" stroke-width="5"><path d="M50 50V10a40 40 0 0 1 40 40z" fill="#E24B4A"/><path d="M50 50h40a40 40 0 0 1-40 40z" fill="#5BC8F5"/><path d="M50 50v40a40 40 0 0 1-40-40z" fill="#F7C948"/><path d="M50 50H10a40 40 0 0 1 40-40z" fill="#3FB950"/><circle cx="50" cy="50" r="13" fill="${S}"/></g>`),
    ocarina: svg('0 0 120 80', `<g stroke="${S}" stroke-width="5"><path d="M10 46c0-20 30-30 60-30 26 0 42 12 42 28s-18 26-44 26c-10 0-14 0-22 6l-6-12C22 62 10 58 10 46z" fill="#5BC8F5"/></g><circle cx="52" cy="38" r="5" fill="${S}"/><circle cx="72" cy="34" r="5" fill="${S}"/><circle cx="90" cy="42" r="5" fill="${S}"/><circle cx="66" cy="54" r="5" fill="${S}"/>`),
    frame: svg('0 0 100 100', `<g stroke="${S}" stroke-width="5"><rect x="12" y="12" width="76" height="76" fill="#F2A541"/><rect x="26" y="26" width="48" height="48" fill="#1C1233"/></g><rect x="38" y="46" width="24" height="8" fill="#fff"/><rect x="46" y="38" width="8" height="24" fill="#fff"/>`),
    plug: svg('0 0 110 80', `<g stroke="${S}" stroke-width="5"><rect x="34" y="20" width="50" height="40" fill="#E4DAF7"/><rect x="84" y="30" width="16" height="8" fill="#F7C948"/><rect x="84" y="44" width="16" height="8" fill="#F7C948"/><path d="M34 40H8" fill="none"/></g>`),
    keys: svg('0 0 120 80', `<rect x="6" y="18" width="108" height="46" fill="#D9D3C7" stroke="${S}" stroke-width="5"/><g fill="${S}"><rect x="16" y="28" width="10" height="10"/><rect x="30" y="28" width="10" height="10"/><rect x="44" y="28" width="10" height="10"/><rect x="58" y="28" width="10" height="10"/><rect x="72" y="28" width="10" height="10"/><rect x="24" y="44" width="46" height="10"/></g><circle cx="98" cy="34" r="6" fill="#A31D0E"/><circle cx="98" cy="50" r="6" fill="#A31D0E"/>`),
    watch: svg('0 0 100 110', `<g stroke="${S}" stroke-width="5"><rect x="36" y="2" width="28" height="106" fill="#8E8AA8"/><rect x="22" y="30" width="56" height="50" fill="#D9D3C7"/><rect x="32" y="40" width="36" height="24" fill="#8BAC0F"/></g>`),
    ball: svg('0 0 100 100', `<g stroke="${S}" stroke-width="5"><circle cx="50" cy="50" r="40" fill="#fff"/><path d="M10 50a40 40 0 0 1 80 0z" fill="#E24B4A"/><path d="M10 50h80" fill="none"/><circle cx="50" cy="50" r="11" fill="#fff"/></g>`),
    shield: svg('0 0 100 110', `<g stroke="${S}" stroke-width="5"><path d="M12 10h76v38c0 28-18 46-38 56C30 94 12 76 12 48z" fill="#2B4FA8"/><path d="M50 26l11 19H39z" fill="#F7C948"/><path d="M34 60h32L50 86z" fill="#E24B4A"/></g>`),
    statue: svg('0 0 100 110', `<g stroke="${S}" stroke-width="5"><rect x="18" y="88" width="64" height="16" fill="#5A2A82"/><path d="M36 88V62l-12-14 8-8 12 10h12l12-10 8 8-12 14v26z" fill="#F7C948"/><circle cx="50" cy="26" r="16" fill="#F7C948"/></g>`),
    sword: svg('0 0 100 110', `<g stroke="${S}" stroke-width="5"><path d="M50 4l9 14v52H41V18z" fill="#E4DAF7"/><path d="M26 70h48l-6 12H32z" fill="#5A2A82"/><rect x="45" y="82" width="10" height="20" fill="#5A2A82"/></g><path d="M50 34l5 9h-10z" fill="#F7C948"/>`),
  };
  const TONE = { nintendo: ['#A31D0E', '#FFD9D2'], sega: ['#0B3F8F', '#7CC4FF'], playstation: ['#27324F', '#9DB7FF'], arcade: ['#5A4A00', '#F7C948'], any: ['#3A2A6B', '#FF8A3D'] };
  const BOOK = ['#12305E', '#5BC8F5'];
  const SECTIONS = [
    ['small', 'Gifts for gamers under $25', 'Stocking fillers, secret santa and thank-yous. Small things that land well.'],
    ['desk', 'Gamer gift ideas for the desk and game room', 'Lights, clocks and shelf pieces for the place they play.'],
    ['play', 'Gifts that play the old games again', 'Modern hardware that runs the classics without hunting down a 30-year-old console.'],
    ['books', 'Books for retro gamers', 'For the person who already owns every console.'],
    ['figs', 'Video game statues and figures', 'Display pieces, from pocket-money figures to statues that need their own shelf.'],
    ['collect', 'Gifts for retro game collectors', 'Stands, cases and tools for someone who already has the games and wants to look after them.'],
    ['fans', 'Gifts for Zelda, Mario and arcade fans', 'The showpieces. For when you know exactly which series they love.'],
    ['handmade', 'Handmade retro gamer gifts on Etsy', 'Made by small sellers, often to order. Each button opens the current Etsy listings for that kind of gift.'],
  ];
  const FAQ = [
    ['What is a good gift for a retro gamer?', 'Something they can use or display rather than another game they may already own: a modern controller in a classic shape, a licensed desk light, a well-made book about the era, or a mini console that plays the originals on a modern TV.'],
    ['What can I get a gamer for under $25?', 'Cartridge coasters, a Pac-Man or Game Boy light, a Tamagotchi, a warp pipe mug or a paperback such as Console Wars are all usually in that range.'],
    ['What do you buy a gamer who has everything?', 'Go for books, wall art or a LEGO set. Collectors rarely buy those for themselves, and they do not clash with what is already on the shelf.'],
  ];
  const SHOP = { amazon: 'Amazon', etsy: 'Etsy' };
  const aff = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/affiliate.json'), 'utf8'));
  const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
  // Destination: a hand-set url wins; then a verified ASIN; otherwise a search for the product. The tracking ID comes from data/affiliate.json only.
  function link(it, cfg, country) {
    const a = cfg || aff;
    if (it.url) return it.url;
    if (it.shop === 'etsy') { const u = `https://www.etsy.com/search?q=${encodeURIComponent(it.search)}`; return a.etsyLinkTemplate ? a.etsyLinkTemplate.replace('{url}', encodeURIComponent(u)) : u; }
    const m = (a.amazon || {})[country || 'US'] || {}, host = m.domain || 'www.amazon.com', tag = m.tag ? encodeURIComponent(m.tag) : '';
    if (country === 'UK') return `https://${host}/s?k=${encodeURIComponent(it.search)}${tag ? '&tag=' + tag : ''}`; // product codes differ by country, so the UK link is always a search
    return it.asin ? `https://${host}/dp/${encodeURIComponent(it.asin)}${tag ? '?tag=' + tag : ''}` : `https://${host}/s?k=${encodeURIComponent(it.search)}${tag ? '&tag=' + tag : ''}`;
  }
  const US = (aff.amazon || {}).US || {}, UK = (aff.amazon || {}).UK || {};
  const paid = (it) => !!(it.url || (it.shop === 'etsy' ? aff.etsyLinkTemplate : US.tag));
  const anyPaid = store.items.some(paid);
  const BIG = ['Arcade cabinets', 'LEGO', 'Wall art', 'Replicas', 'Homeware'], SMALL = ['Drinkware', 'Ornaments', 'Clocks and watches', 'Collector accessories', 'Books', 'Music'];
  const sizeOf = (it) => (it.stocking || it.band === 'a' || SMALL.includes(it.type) ? 'small' : BIG.includes(it.type) || it.band === 'd' || (it.band === 'c' && ['Statues and figures', 'Mini consoles'].includes(it.type)) ? 'big' : 'mid');
  function card(it, where, pos) {
    const t = it.section === 'books' ? BOOK : it.shop === 'etsy' ? ['#7A3A0C', '#FFB47A'] : TONE[it.fan] || TONE.any;
    return `<li class="rs-c" data-band="${it.band}" data-type="${esc(it.type)}" data-fr="${esc(list(it.franchise).join('|'))}" data-con="${esc(list(it.console).join('|'))}" data-shop="${it.shop}" data-size="${sizeOf(it)}" data-for="${it.stocking ? 'stocking' : ''}" style="--g:${t[0]};--a:${t[1]}"><a href="${esc(link(it))}" rel="${paid(it) ? 'sponsored ' : ''}nofollow noopener" target="_blank" data-gid="${esc(it.id)}"${UK.tag && it.shop === 'amazon' && !it.url ? ` data-uk="${esc(link(it, null, 'UK'))}"` : ''} data-w="${where || 'store'}"${pos ? ` data-pos="${pos}"` : ''}><span class="rs-v"><span class="rs-band">${esc(store.bands[it.band])}</span>${GLYPH[it.glyph] || GLYPH.cart}</span><span class="rs-t"><small>${esc(it.maker)}</small><b>${esc(it.name)}</b><span class="rs-w">${esc(it.why)}</span><span class="rs-btn">See it on ${SHOP[it.shop]} <span aria-hidden="true">→</span></span></span></a></li>`;
  }
  // Visitors who chose pounds on the site get the UK shop. Runs only when a UK tracking ID is configured.
  const UKJS = UK.tag ? `<script>(function(){try{var m=localStorage.getItem('gfMarket')||'';if(m.replace(/"/g,'')!=='GBP')return;[].forEach.call(document.querySelectorAll('a[data-uk]'),function(a){a.href=a.getAttribute('data-uk')})}catch(e){}})();</script>` : '';
  // Outbound click event for the site's existing analytics. Product facts only, nothing about the visitor, and it never delays the link.
  const TRACK = `<script>document.addEventListener('click',function(e){try{var a=e.target.closest&&e.target.closest('a[data-gid]');if(!a||typeof gtag!=='function')return;var c=a.parentNode;gtag('event','store_click',{product_id:a.getAttribute('data-gid'),retailer:c.getAttribute('data-shop'),product_type:c.getAttribute('data-type'),franchise:c.getAttribute('data-fr'),console:c.getAttribute('data-con'),budget_band:c.getAttribute('data-band'),placement:a.getAttribute('data-w'),position:a.getAttribute('data-pos')||'',page_path:location.pathname,transport_type:'beacon'})}catch(x){}});</script>`;
  // Contextual picks for a game, console or franchise page: exact game, then franchise, then console, then maker. Never padded with unrelated gifts.
  const FR_TITLE = { Zelda: /\bzelda\b/, Sonic: /\bsonic\b/, 'Super Mario': /\bmario\b/, 'Pokémon': /\bpokemon\b/, 'Teenage Mutant Ninja Turtles': /\bturtles\b/ };
  const FR_SITE = { 'The Legend of Zelda': 'Zelda', 'Sonic the Hedgehog': 'Sonic' };
  const CON = { dc: 'Dreamcast', nes: 'NES', snes: 'Super Nintendo', gb: 'Game Boy', gba: 'Game Boy Advance', n64: 'Nintendo 64', gc: 'GameCube', ps1: 'PlayStation', genesis: 'Genesis', saturn: 'Saturn', xbox: 'Xbox' };
  const FAN = { nes: 'nintendo', snes: 'nintendo', gb: 'nintendo', gba: 'nintendo', n64: 'nintendo', gc: 'nintendo', ps1: 'playstation', ps2: 'playstation', genesis: 'sega', sms: 'sega', saturn: 'sega', dc: 'sega' };
  const FAN_NAME = { nintendo: 'Nintendo', sega: 'Sega', playstation: 'PlayStation' };
  const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const allFr = [...new Set(store.items.flatMap((x) => list(x.franchise)))];
  function franchisesOf(title, siteNames) {
    const t = plain(title || ''), out = new Set((siteNames || []).map((n) => FR_SITE[n] || n).filter((n) => allFr.includes(n)));
    for (const f of allFr) if ((FR_TITLE[f] || new RegExp('\\b' + plain(f).replace(/[^a-z0-9]+/g, '[^a-z0-9]+') + '\\b')).test(t)) out.add(f);
    return [...out];
  }
  function hash(s) { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
  function recs({ key, gameId, title, siteFranchises, platform, consoleName, max = 3 }) {
    const frs = franchisesOf(title, siteFranchises), con = consoleName || CON[platform], fan = FAN[platform];
    const tier = (it) => (gameId && list(it.games).includes(gameId) ? 1 : list(it.franchise).some((f) => frs.includes(f)) ? 2 : con && list(it.console).includes(con) ? 3 : fan && it.fan === fan && it.shop !== 'etsy' && !it.franchise && !it.console ? 4 : 0);
    const pool = store.items.map((it) => [tier(it), it]).filter(([t]) => t), rot = hash(key || gameId || title || '');
    const picks = [];
    for (const t of [1, 2, 3, 4]) {
      if (t === 4 && !picks.length && con) break; // maker-level gifts only top up, unless the console has no gifts of its own
      const l = pool.filter(([x]) => x === t).map(([, it]) => it); if (!l.length) continue;
      const turned = l.map((_, i) => l[(i + rot) % l.length]);
      // spread the picks across gift types before repeating one
      for (const pass of [0, 1]) for (const it of turned) { if (picks.length >= max) break; if (picks.includes(it)) continue; if (!pass && picks.some((p) => p.type === it.type)) continue; picks.push(it); }
    }
    if (picks.length < 2) return '';
    const top = Math.min(...picks.map(tier)), f = frs[0];
    const [head, more, n] = top <= 2 && f ? [`Gifts for ${f} fans`, `/retro-store/?fr=${encodeURIComponent(f)}`, store.items.filter((x) => list(x.franchise).includes(f)).length]
      : top === 3 ? [`For the ${con} collector`, `/retro-store/?con=${encodeURIComponent(con)}`, store.items.filter((x) => list(x.console).includes(con)).length]
      : [`Something for the ${FAN_NAME[fan]} fan`, '/retro-store/', store.items.length];
    return `<section class="rs-rec" aria-label="Gift ideas"><h2>${esc(head)}</h2><ul class="rs-grid">${picks.map((it, i) => card(it, 'rec', i + 1)).join('')}</ul><p class="rs-more"><a href="${more}">${more === '/retro-store/' ? `Browse all ${n} gifts in the retro store` : `See all ${n} in the retro store`} →</a></p>${anyPaid ? '<p class="gf-note">Gameflation may earn a commission on some purchases, at no cost to you.</p>' : ''}</section>${TRACK}${UKJS}`;
  }
  function page() {
    const url = '/retro-store/', trail = [['Home', '/'], ['Retro store', url]];
    for (const it of store.items) {
      if (!GLYPH[it.glyph]) throw new Error('store.json: unknown glyph ' + it.glyph + ' on ' + it.id);
      if (!SHOP[it.shop]) throw new Error('store.json: unknown shop on ' + it.id);
      if (!store.bands[it.band]) throw new Error('store.json: unknown band on ' + it.id);
      if (!it.name || !it.why || !it.maker || !it.search) throw new Error('store.json: missing text on ' + it.id);
      if (it.asin && !/^[A-Z0-9]{10}$/.test(it.asin)) throw new Error('store.json: malformed ASIN on ' + it.id);
      if (it.url && !/^https:\/\//.test(it.url)) throw new Error('store.json: url must be https on ' + it.id);
    }
    const pile = ['c-20', 'c-05', 'c-11', 'c-09'].map((id) => HW_BY[id]).filter((h) => h && h.imgCut);
    const uniq = (k) => [...new Set(store.items.flatMap((x) => list(x[k])).filter(Boolean))].sort((p, q) => p.localeCompare(q));
    const count = (k, v) => store.items.filter((x) => list(x[k]).includes(v)).length;
    const sel = (id, label, all, k, vals, names) => `<label class="gl-f">${label}<select id="${id}"><option value="">${all}</option>${vals.map((v) => `<option value="${esc(v)}">${esc(names ? names[v] : v)} (${count(k, v)})</option>`).join('')}</select></label>`;
    for (const it of store.items) if (!it.type) throw new Error('store.json: no gift type on ' + it.id);
    const body = `${crumbs(trail)}
<div class="cx-hero"><div class="cx-hero-t"><p class="cx-kicker">Retro store · ${store.items.length} gift ideas</p>
<h1>Retro gamer gifts <span>worth giving</span></h1>
<p class="gf-answer">Gift ideas for gamers who remember blowing on the cartridge. ${store.items.length} gifts for gamers, picked by hand and sorted by budget, from coasters and desk lights to LEGO sets and handmade pieces from Etsy.</p></div><div class="cx-pile" aria-hidden="true">${pile.map((h, i) => `<img class="cx-p${i + 1}" src="${esc(h.img)}" alt="" width="${h.imgW}" height="${h.imgH}" decoding="async">`).join('')}</div></div>
<section class="hmb" id="hmb" hidden aria-labelledby="hmbT">
<div class="hmb-top"><p class="hmb-k">Player 2 has entered the shop</p><h2 id="hmbT">Help me buy</h2><p class="hmb-l">Stuck? Answer four quick questions and the Gift Goblin will pull a haul off the shelves for you.</p></div>
<form class="hmb-f" id="hmbF" onsubmit="return false">
<fieldset><legend><b>1</b> Top budget for the lot</legend><div class="hmb-o" data-k="b">${[[25, '$25'], [50, '$50'], [100, '$100'], [250, '$250'], [500, '$500'], [1500, 'Sky high']].map(([v, n], i) => `<label><input type="radio" name="hmbB" value="${v}"${i === 2 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
<fieldset><legend><b>2</b> One showstopper or a few things?</legend><div class="hmb-o">${[['few', 'A few gifts'], ['one', 'One or two big ones']].map(([v, n], i) => `<label><input type="radio" name="hmbM" value="${v}"${i === 0 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
<fieldset><legend><b>3</b> Big things or small things?</legend><div class="hmb-o">${[['any', 'Don\u2019t mind'], ['small', 'Small, easy to wrap'], ['big', 'Big, makes an entrance']].map(([v, n], i) => `<label><input type="radio" name="hmbS" value="${v}"${i === 0 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
<fieldset><legend><b>4</b> Their favourite series <small>(optional, pick any)</small></legend><div class="hmb-o hmb-fr">${uniq('franchise').filter((f) => count('franchise', f) >= 3).sort((p, q) => count('franchise', q) - count('franchise', p)).map((f) => `<label><input type="checkbox" name="hmbFr" value="${esc(f)}"><span>${esc(f)}</span></label>`).join('')}</div></fieldset>
<p class="hmb-go"><button type="button" class="hmb-btn" id="hmbGo">Find my gifts</button></p>
</form>
<div class="hmb-out" id="hmbOut" hidden aria-live="polite"><h3 id="hmbHead"></h3><p class="hmb-say" id="hmbSay"></p><ul class="rs-grid" id="hmbGrid"></ul><p class="hmb-go"><button type="button" class="hmb-btn hmb-alt" id="hmbAgain">Shuffle, show me others</button></p><p class="gf-note">Picked to fit your budget using each gift\u2019s budget label. Prices move, so check the listing before you buy.</p></div>
</section>
<form class="gl-bar rs-bar" id="rsBar" onsubmit="return false" hidden>${sel('rsBand', 'Budget', 'Any budget', 'band', Object.keys(store.bands), store.bands)}${sel('rsType', 'Gift type', 'Every type', 'type', uniq('type'))}${sel('rsFr', 'Franchise', 'Any franchise', 'franchise', uniq('franchise'))}${sel('rsCon', 'Console', 'Any console', 'console', uniq('console'))}${sel('rsShop', 'Shop', 'Amazon and Etsy', 'shop', ['amazon', 'etsy'], SHOP)}<label class="gl-f">Occasion<select id="rsFor"><option value="">Any occasion</option><option value="stocking">Stocking fillers (${store.items.filter((x) => x.stocking).length})</option></select></label><button type="button" class="gl-reset" id="rsReset">Clear</button></form>
<p class="gf-note" id="rsCount" aria-live="polite" hidden></p><p class="gl-none" id="rsNone" hidden>No gifts match all of those. Try clearing one filter.</p>
${SECTIONS.map(([key, h, sub]) => { const l = store.items.filter((x) => x.section === key); return `<section class="cx-era rs-sec"><h2 class="rs-h">${h}</h2><p class="rs-sub">${sub}</p><ul class="rs-grid">${l.map((it) => card(it)).join('')}</ul></section>`; }).join('')}
<h2>Gamer gift questions</h2>
${FAQ.map(([q, a]) => `<details class="gf-details"><summary>${esc(q)}</summary><div><p>${esc(a)}</p></div></details>`).join('')}
<p class="gf-note">The budget labels are a guide: prices move, so check the listing. Links open Amazon or Etsy in a new tab.${US.tag || UK.tag ? ' As an Amazon Associate Gameflation earns from qualifying purchases.' : ''}${anyPaid ? ' Gameflation may earn a commission on some purchases, at no cost to you.' : ''}</p>`;
    const js = `(function(){var bar=document.getElementById('rsBar');if(!bar)return;bar.hidden=false;var cnt=document.getElementById('rsCount'),none=document.getElementById('rsNone'),F={band:document.getElementById('rsBand'),type:document.getElementById('rsType'),fr:document.getElementById('rsFr'),con:document.getElementById('rsCon'),shop:document.getElementById('rsShop'),for:document.getElementById('rsFor')},total=document.querySelectorAll('.rs-c').length;function run(push){var n=0,any=false,q=new URLSearchParams();for(var k in F){if(F[k].value){any=true;q.set(k,F[k].value)}}[].forEach.call(document.querySelectorAll('.rs-sec'),function(s){var m=0;[].forEach.call(s.querySelectorAll('.rs-c'),function(c){var on=true;for(var k in F){if(F[k].value&&c.getAttribute('data-'+k).split('|').indexOf(F[k].value)<0)on=false}c.hidden=!on;if(on)m++});s.hidden=!m;n+=m});cnt.hidden=!any;cnt.textContent='Showing '+n+' of '+total+' gifts';none.hidden=n>0;if(push){try{history.replaceState(null,'',location.pathname+(any?'?'+q.toString():''))}catch(e){}}}for(var k in F)F[k].addEventListener('change',function(){run(true)});document.getElementById('rsReset').addEventListener('click',function(){for(var k in F)F[k].value='';run(true)});var q=new URLSearchParams(location.search);for(var k in F){var v=q.get(k);if(v&&[].some.call(F[k].options,function(o){return o.value===v}))F[k].value=v}run(false)})();`;
    const HMB = "(function(){var box=document.getElementById('hmb');if(!box)return;box.hidden=false;var COST={a:25,b:50,c:150,d:300},out=document.getElementById('hmbOut'),grid=document.getElementById('hmbGrid'),head=document.getElementById('hmbHead'),say=document.getElementById('hmbSay');\nfunction val(n){var e=box.querySelector('input[name=\"'+n+'\"]:checked');return e?e.value:''}\nfunction shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}\nvar SAY=['The Gift Goblin has spoken.','Fresh off the shelf.','No batteries included. Probably.','Wrap these and take the credit.','Chosen with the confidence of a kid in 1996 with birthday money.'];\nfunction run(){var B=+val('hmbB')||100,mode=val('hmbM'),size=val('hmbS'),frs=[].map.call(box.querySelectorAll('input[name=\"hmbFr\"]:checked'),function(e){return e.value});\nvar all=[].map.call(document.querySelectorAll('.rs-sec .rs-c'),function(c){return{el:c,band:c.getAttribute('data-band'),type:c.getAttribute('data-type'),fr:c.getAttribute('data-fr').split('|'),size:c.getAttribute('data-size')}});\nvar fits=function(x){return COST[x.band]<=B&&(size==='any'||x.size===size||(size==='big'&&x.size==='mid'&&B<150))};\nvar pool=all.filter(fits),loose=false;if(!pool.length&&size!=='any'){size='any';loose=true;pool=all.filter(fits)}var fav=frs.length?pool.filter(function(x){return x.fr.some(function(f){return frs.indexOf(f)>=0})}):[];\nvar want=mode==='one'?(B>=120?2:1):Math.max(1,Math.min(5,Math.floor(B/25))),cap=mode==='one'?B:Math.max(25,B/Math.min(want,3));\nfunction take(src,picks,spent){shuffle(src);if(mode==='one')src.sort(function(p,q){return COST[q.band]-COST[p.band]});for(var pass=0;pass<2;pass++)for(var i=0;i<src.length&&picks.length<want;i++){var x=src[i];if(picks.indexOf(x)>=0||COST[x.band]>cap||spent.v+COST[x.band]>B)continue;if(!pass&&picks.some(function(p){return p.type===x.type}))continue;picks.push(x);spent.v+=COST[x.band]}}\nvar picks=[],spent={v:0};take(fav,picks,spent);var favN=picks.length;if(picks.length<want)take(pool.filter(function(x){return fav.indexOf(x)<0}),picks,spent);\ngrid.innerHTML='';picks.forEach(function(x,i){var c=x.el.cloneNode(true);c.hidden=false;var a=c.querySelector('a');a.setAttribute('data-w','helper');a.setAttribute('data-pos',i+1);grid.appendChild(c)});\nout.hidden=false;if(!picks.length){head.textContent='Nothing fits that combination';say.textContent='Try a bigger budget or switch to \\u201cDon\\u2019t mind\\u201d on size.';return}\nhead.textContent=(picks.length===1?'One gift':picks.length+' gifts')+' for a budget of '+(B>=1500?'whatever it takes':'$'+B);\nsay.textContent=SAY[Math.floor(Math.random()*SAY.length)]+(loose?' Nothing that size fits the budget, so size was ignored.':'')+(frs.length&&favN<picks.length?(favN?' '+favN+' for the '+frs.join(' and ')+' fan, plus '+(picks.length-favN)+' wildcard'+(picks.length-favN>1?'s':'')+'.':' Nothing for '+frs.join(' or ')+' fits that budget and size, so these are wildcards.'):'');\ntry{if(typeof gtag==='function')gtag('event','gift_helper',{budget:B,mode:mode,size:size,franchises:frs.join('|'),results:picks.length})}catch(e){}\nout.scrollIntoView({behavior:'smooth',block:'start'})}\ndocument.getElementById('hmbGo').addEventListener('click',run);document.getElementById('hmbAgain').addEventListener('click',run)})();";
    const ld = { '@context': 'https://schema.org', '@graph': [crumbsLd(trail),
      { '@type': 'ItemList', name: 'Retro gamer gifts', numberOfItems: store.items.length, itemListElement: store.items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name })) },
      { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
    return shell({ title: `Retro gamer gifts: ${store.items.length} gift ideas for gamers | Gameflation`, description: `${store.items.length} hand-picked retro gamer gifts and gamer gift ideas, sorted by budget: cartridge coasters, desk lights, mini consoles, books, a Master Sword and LEGO sets.`, canonical: url, body, jsonld: ld, scripts: `<script>${js}</script><script>${HMB}</script>${TRACK}${UKJS}` });
  }
  // Homepage banner for the store.
  function promo() {
    const n = store.items.length, tiles = [['ghost', '#5A4A00', -7], ['hand', '#A31D0E', 5], ['statue', '#0B3F8F', -4], ['shield', '#27324F', 6], ['mug', '#3A2A6B', -6], ['cab', '#7A3A0C', 4]];
    return `<style>.sp{position:relative;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:18px;align-items:center;margin:26px 0;padding:24px;background-color:#FF8A3D;background-image:radial-gradient(rgba(18,11,34,.16) 1.5px,transparent 1.7px);background-size:14px 14px;border:3px solid #120B22;box-shadow:8px 8px 0 #000;color:#120B22;overflow:hidden}.sp-k{margin:0 0 6px;font:700 11px 'Space Mono',monospace;letter-spacing:2px;text-transform:uppercase}.sp h2{margin:0;font:400 clamp(38px,9vw,70px)/.92 'Anton',sans-serif;text-transform:uppercase;color:#120B22;text-shadow:3px 3px 0 #F7C948;letter-spacing:.5px}.sp p.sp-l{margin:12px 0 16px;max-width:44ch;font-size:15.5px;font-weight:600;line-height:1.45;color:#120B22}.sp-b{display:flex;flex-wrap:wrap;gap:10px}.sp-b a{display:inline-block;background:#120B22;color:#F7C948;font:400 19px 'Anton',sans-serif;text-transform:uppercase;letter-spacing:.5px;padding:11px 18px 9px;border:3px solid #120B22;box-shadow:4px 4px 0 #000;text-decoration:none}.sp-b a+a{background:#F7C948;color:#120B22}.sp-b a:hover{transform:translate(-2px,-2px)}.sp-b a:focus-visible{outline:3px solid #fff;outline-offset:3px}.sp-t{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.sp-t span{display:flex;align-items:center;justify-content:center;aspect-ratio:1;border:3px solid #120B22;box-shadow:5px 5px 0 #000;background-image:radial-gradient(rgba(255,255,255,.12) 1.5px,transparent 1.7px);background-size:12px 12px}.sp-t svg{width:58%;height:auto;max-height:62%;filter:drop-shadow(4px 4px 0 rgba(0,0,0,.5))}.sp-n{position:absolute;right:14px;top:12px;background:#F7C948;border:2px solid #120B22;box-shadow:3px 3px 0 #000;font:400 17px 'Anton',sans-serif;padding:4px 9px 3px;transform:rotate(5deg);z-index:2}@media(max-width:720px){.sp{grid-template-columns:1fr;padding:18px 16px 20px;box-shadow:5px 5px 0 #000}.sp-t{grid-template-columns:repeat(6,1fr);gap:6px;order:-1;margin-right:74px}.sp-t span{border-width:2px;box-shadow:3px 3px 0 #000}.sp-n{font-size:14px}}</style>
<section class="sp" aria-labelledby="spT"><span class="sp-n">${n} gifts</span><div><p class="sp-k">New · the retro gift store</p><h2 id="spT">Gifts for people who blew on the cartridge</h2><p class="sp-l">Mugs, plush, LEGO, statues, mini arcades and handmade pieces, sorted by budget and by the series they love.</p><div class="sp-b"><a href="/retro-store/">Browse the store</a><a href="/retro-store/#hmb">Help me buy</a></div></div><div class="sp-t" aria-hidden="true">${tiles.map(([g, c, r]) => `<span style="background-color:${c};transform:rotate(${r}deg)">${GLYPH[g]}</span>`).join('')}</div></section>`;
  }
  return { page, count: store.items.length, recs, link, items: store.items, promo };
};
