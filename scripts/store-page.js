// /retro-store/: hand-picked retro gamer gifts. Links go to the affiliate url when data/store.json has one,
// otherwise to an Amazon search for the product. No prices are shown, only a budget band.
const fs = require('fs');
const path = require('path');
// One recognisable product picture per series for the filter buttons. A picture that cannot load is removed and the name and count stay.
const AMIIBO = (n) => `/art/store/amiibo/amiibo-${n}.webp`;
const FR_THUMB = {
  'Pokémon': AMIIBO('pikachu-super-smash-bros'), Zelda: AMIIBO('link-super-smash-bros'), 'Super Mario': AMIIBO('mario-super-smash-bros'), Sonic: AMIIBO('sonic-super-smash-bros'),
  'Pac-Man': AMIIBO('pac-man-super-smash-bros'), 'Street Fighter': AMIIBO('ryu-super-smash-bros'), Kirby: AMIIBO('kirby-kirby'), 'Final Fantasy': AMIIBO('cloud-super-smash-bros'),
  'Mega Man': AMIIBO('mega-man-super-smash-bros'), Metroid: AMIIBO('samus-super-smash-bros'), Splatoon: AMIIBO('inkling-girl-splatoon'), 'Animal Crossing': AMIIBO('tom-nook-animal-crossing'),
  'Resident Evil': 'https://media.gamestop.com/i/gamestop/20031063?w=240',
  'Mortal Kombat': 'https://media.gamestop.com/i/gamestop/20021923/McFarlane-Toys-Mortal-Kombat-Klassic-Scorpion-7-in-Scale-Figure?w=240',
};
module.exports = function makeStore(ctx) {
  const { esc, crumbs, crumbsLd, shell, SITE, HW_BY, ROOT } = ctx;
  const FR_SLUGS = ctx.FR_SLUGS || [];
  const FR_COLORS = { 'pac-man': ['#0a0a3a', '#f7c948'], splatoon: ['#2a0a4a', '#f02d7d'], 'animal-crossing': ['#0f3d2a', '#7ed957'], 'monster-hunter': ['#2a1400', '#f7a23a'], 'teenage-mutant-ninja-turtles': ['#0a2a0a', '#3abf3a'], ...(ctx.FR_COLORS || {}) };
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
  const TONE = { nintendo: ['#A31D0E', '#FFD9D2'], sega: ['#0B3F8F', '#7CC4FF'], playstation: ['#27324F', '#9DB7FF'], arcade: ['#5A4A00', '#F7C948'], any: ['#2F4A48', '#B8D8D2'] };
  const BOOK = ['#12305E', '#5BC8F5'];
  const SECTIONS = [
    ['small', 'Small gifts and stocking fillers', 'Secret santa and thank-yous. Small things that land well. Budgets vary, so check the label on each card.'],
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
  // Where a gift actually goes decides its shop label, filter, disclosure and tracking. Unknown shops fail the build.
  const MERCH = { amazon: { name: 'Amazon', host: /(^|\.)amazon\.(com|co\.uk)$/, on: 'on' }, etsy: { name: 'Etsy', host: /(^|\.)etsy\.com$/, on: 'on' }, grid: { name: 'GRID Studio', host: /^gridstudio\.cc$/, on: 'at' }, sega: { name: 'Sega Shop', host: /^shop\.sega\.com$/, on: 'at' }, lego: { name: 'LEGO', host: /^www\.lego\.com$/, on: 'at' }, neca: { name: 'NECA', host: /^store\.necaonline\.com$/, on: 'at' }, gamestop: { name: 'GameStop', host: /^www\.gamestop\.com$/, on: 'at' }, fangamer: { name: 'Fangamer', host: /^www\.fangamer\.com$/, on: 'at' },
    // Maker shops added January 2027 for gifts that are sold direct and may not be on Amazon.
    bethesda: { name: 'Bethesda Gear', host: /^gear\.bethesda\.net$/, on: 'at' }, blizzard: { name: 'Blizzard Gear', host: /^gear\.blizzard\.com$/, on: 'at' }, laced: { name: 'Laced Records', host: /^www\.lacedrecords\.com$/, on: 'at' }, iam8bit: { name: 'iam8bit', host: /^www\.iam8bit\.com$/, on: 'at' }, youtooz: { name: 'Youtooz', host: /^youtooz\.com$/, on: 'at' }, lita: { name: 'Light in the Attic', host: /^lightintheattic\.net$/, on: 'at' }, bandcamp: { name: 'Bandcamp', host: /^valvehl\.bandcamp\.com$/, on: 'on' }, modretro: { name: 'ModRetro', host: /^modretro\.com$/, on: 'at' }, stoneage: { name: 'Stone Age Gamer', host: /^stoneagegamer\.com$/, on: 'at' }, kingice: { name: 'King Ice', host: /^www\.kingice\.com$/, on: 'at' }, squareenix: { name: 'the Square Enix Store', host: /^na\.store\.square-enix-games\.com$/, on: 'at' } };
  function dest(it, country) {
    const raw = it.url || (it.shop === 'etsy' ? `https://www.etsy.com/search?q=${encodeURIComponent(it.search)}` : link(it, null, country)), host = new URL(raw).hostname;
    const shop = Object.keys(MERCH).find((k) => MERCH[k].host.test(host));
    if (!shop) throw new Error('store.json: ' + it.id + ' links to a shop the store does not know: ' + host);
    // GRID Studio pays commission only on links in exactly the form its affiliate page hands out: product number plus these three fields.
    const grid = shop === 'grid' && (aff.grid || {}).referral;
    if (grid && !/^https:\/\/gridstudio\.cc\/products\/\d{20,}$/.test(it.url)) throw new Error('store.json: a GRID Studio link needs the plain product number address: ' + it.id);
    const href = grid ? `${it.url}?source_type=sales_plugin_af&slt=sales_plugin_af&referral_code=${encodeURIComponent(grid)}` : it.url ? it.url : link(it, null, country);
    if (shop !== 'amazon' && /[?&]tag=/.test(href)) throw new Error('store.json: an Amazon tracking ID is on a non-Amazon link: ' + it.id);
    const direct = shop === 'amazon' ? /\/dp\/[A-Z0-9]{10}/.test(raw) : shop === 'etsy' ? /\/listing\//.test(raw) : true;
    const isPaid = shop === 'amazon' ? !!(country === 'UK' ? UK : US).tag && /[?&]tag=/.test(href) : shop === 'etsy' ? !!aff.etsyLinkTemplate && !it.url : !!grid;
    return { href, shop, shopName: MERCH[shop].name, kind: direct ? 'direct' : 'search', paid: isPaid, label: `${direct ? 'View' : 'Find'} ${MERCH[shop].on} ${MERCH[shop].name}` };
  }
  const paid = (it) => dest(it).paid;
  // Who a gift suits. An editorial guide for shoppers, not the maker's age rating; set "age" on an item to override.
  const MATURE = ['Resident Evil', 'Silent Hill', 'Doom', 'Mortal Kombat', 'Metal Gear', 'Halo', 'Tomb Raider', 'Castlevania', 'Grand Theft Auto', 'Fallout'];
  const KID_FR = ['Pokémon', 'Super Mario', 'Sonic', 'Kirby', 'Zelda', 'Pac-Man', 'Donkey Kong', 'Tetris', 'Mega Man'];
  function ageOf(it) {
    if (it.age) return list(it.age);
    const fr = list(it.franchise), t = it.type, cheap = it.band === 'a' || it.band === 'b', txt = it.name + ' ' + it.maker;
    if (fr.some((f) => MATURE.includes(f)) || it.band === 'd' || t === 'Replicas') return ['adult'];
    const school = /backpack|rucksack|lunch|bento|pencil|school|water bottle|puppet|sticker|colou?ring|pyjama|pajama|slipper|headband|bedding/i.test(it.name + ' ' + (it.search || ''));
    const kid = it.shop !== 'etsy' && (t === 'Plush' || school || /amiibo/i.test(it.name) || (['Toys and games', 'Lights', 'Ornaments'].includes(t) && it.band !== 'c')
      || (t === 'LEGO' && fr.some((f) => ['Pokémon', 'Sonic', 'Super Mario'].includes(f)))
      || (t === 'Statues and figures' && cheap && /Funko|Jakks|amiibo|Jada|Nendoroid/i.test(txt) && fr.some((f) => KID_FR.includes(f)))
      || (['Handhelds', 'Mini consoles'].includes(t) && cheap && /My Arcade|Super Impulse|Tiny Arcade|Game & Watch/i.test(txt))
      || (['Clothing and bags', 'Homeware'].includes(t) && cheap && fr.some((f) => KID_FR.includes(f)))
      || (t === 'Books' && /manga|Cookbook|Crochet|Encyclopedia|Adventures|Tiny Book/i.test(it.name)));
    return kid ? ['kids', 'teen', 'adult'] : ['teen', 'adult'];
  }
  const AGE = { kids: 'Kids (under 12)', teen: 'Teens', adult: 'Grown-ups' };
  const anyPaid = store.items.some(paid);
  // Keychains, pins and Funko Pops are small things: they count as stocking fillers and as small gifts.
  for (const it of store.items) if (it.type === 'Keychains and pins' || (/funko/i.test(it.name + ' ' + it.maker) && (it.band === 'a' || it.band === 'b') && !/set|bundle|moments|deluxe/i.test(it.name))) it.stocking = true;
  const BIG = ['Arcade cabinets', 'LEGO', 'Wall art', 'Replicas', 'Homeware'], SMALL = ['Keychains and pins', 'Jewellery', 'Drinkware', 'Ornaments', 'Clocks and watches', 'Collector accessories', 'Books', 'Music'];
  const sizeOf = (it) => (it.stocking || it.band === 'a' || SMALL.includes(it.type) ? 'small' : BIG.includes(it.type) || it.band === 'd' || (it.band === 'c' && ['Statues and figures', 'Mini consoles'].includes(it.type)) ? 'big' : 'mid');
  // Words the store's search box should match that are not already printed on the card. Repeating the rest would only make the page bigger.
  function moreWords(it) {
    const w = (t) => String(t || '').split(/[\s:,/()]+/).filter(Boolean), on = new Set(w([it.name, it.maker, it.why, it.type, ...list(it.franchise), ...list(it.console)].join(' ')).map((x) => x.toLowerCase().replace(/[.!?]+$/, '')));
    const extra = w(it.search).filter((x) => !on.has(x.toLowerCase()));
    return extra.length ? ` data-k="${esc(extra.join(' '))}"` : '';
  }
  function card(it, where, pos) {
    const t = it.section === 'books' ? BOOK : it.shop === 'etsy' ? ['#7A3A0C', '#FFB47A'] : TONE[it.fan] || TONE.any;
    const d = dest(it);
    return `<li class="rs-c" data-band="${it.band}" data-type="${esc(it.type)}" data-fr="${esc(list(it.franchise).join('|'))}" data-con="${esc(list(it.console).join('|'))}" data-shop="${d.shop}" data-kind="${d.kind}" data-size="${sizeOf(it)}" data-for="${it.stocking ? 'stocking' : ''}" data-age="${ageOf(it).join('|')}"${moreWords(it)} style="--g:${t[0]};--a:${t[1]}"><button class="rs-heart" type="button" data-save="${esc(it.id)}" aria-pressed="false" aria-label="Save ${esc(it.name)} to your Wishlist"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.400 2.800 4.500 6.500 4.500c2.100 0 3.700 1.100 5.500 3.300 1.800-2.200 3.400-3.300 5.500-3.300 3.700 0 5.600 3.900 4.100 7.300C19.500 16.400 12 21 12 21z"/></svg></button><a href="${esc(d.href)}" rel="${d.paid ? 'sponsored ' : ''}nofollow noopener" target="_blank" data-gid="${esc(it.id)}"${UK.tag && d.shop === 'amazon' && !it.url ? ` data-uk="${esc(link(it, null, 'UK'))}"` : ''} data-w="${where || 'store'}"${pos ? ` data-pos="${pos}"` : ''}><span class="rs-v"><span class="rs-band">${esc(store.bands[it.band])}</span>${GLYPH[it.glyph] || GLYPH.cart}${it.img ? `<img class="rs-img" src="${esc(it.img)}" alt="${esc(it.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="300" height="300" onerror="this.remove()">` : ''}</span><span class="rs-t"><small>${esc(it.maker)}</small><b>${esc(it.name)}</b><span class="rs-w">${esc(it.why)}</span><span class="rs-btn">${d.label} <span aria-hidden="true">→</span></span></span></a></li>`;
  }
  // Visitors who chose pounds on the site get the UK shop. Runs only when a UK tracking ID is configured.
  const UKJS = UK.tag ? `<script>(function(){try{var m=localStorage.getItem('gfMarket')||'';if(m.replace(/"/g,'')!=='GBP')return;[].forEach.call(document.querySelectorAll('a[data-uk]'),function(a){a.href=a.getAttribute('data-uk')})}catch(e){}})();</script>` : '';
  // Outbound click event for the site's existing analytics. Product facts only, nothing about the visitor, and it never delays the link.
  const TRACK = `<script>document.addEventListener('click',function(e){try{var a=e.target.closest&&e.target.closest('a[data-gid]');if(!a||typeof gtag!=='function')return;var c=a.parentNode;gtag('event','store_click',{product_id:a.getAttribute('data-gid'),retailer:c.getAttribute('data-shop'),product_type:c.getAttribute('data-type'),franchise:c.getAttribute('data-fr'),console:c.getAttribute('data-con'),budget_band:c.getAttribute('data-band'),placement:a.getAttribute('data-w'),position:a.getAttribute('data-pos')||'',page_path:location.pathname,transport_type:'beacon'})}catch(x){}});</script>`;
  // Contextual picks for a game, console or franchise page: exact game, then franchise, then console, then maker. Never padded with unrelated gifts.
  const FR_TITLE = { Zelda: /\bzelda\b/, Sonic: /\bsonic\b/, 'Super Mario': /\bmario\b/, 'Pokémon': /\bpokemon\b/, 'Teenage Mutant Ninja Turtles': /\bturtles\b/ };
  const FR_SITE = { 'The Legend of Zelda': 'Zelda', 'Sonic the Hedgehog': 'Sonic' };
  const CON = { dc: 'Dreamcast', nes: 'NES', snes: 'Super Nintendo', gb: 'Game Boy', gba: 'Game Boy Advance', n64: 'Nintendo 64', gc: 'GameCube', ps1: 'PlayStation', genesis: 'Genesis', saturn: 'Saturn', xbox: 'Xbox' };
  const FAN = { nes: 'nintendo', snes: 'nintendo', gb: 'nintendo', gba: 'nintendo', n64: 'nintendo', gc: 'nintendo', ps1: 'playstation', ps2: 'playstation', genesis: 'sega', sms: 'sega', gg: 'sega', saturn: 'sega', dc: 'sega' };
  const FAN_NAME = { nintendo: 'Nintendo', sega: 'Sega', playstation: 'PlayStation' };
  const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const allFr = [...new Set(store.items.flatMap((x) => list(x.franchise)))];
  function franchisesOf(title, siteNames) {
    const t = plain(title || ''), out = new Set((siteNames || []).map((n) => FR_SITE[n] || n).filter((n) => allFr.includes(n)));
    for (const f of allFr) if ((FR_TITLE[f] || new RegExp('\\b' + plain(f).replace(/[^a-z0-9]+/g, '[^a-z0-9]+') + '\\b')).test(t)) out.add(f);
    return [...out];
  }
  function hash(s) { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
  function recs({ key, gameId, title, siteFranchises, platform, consoleName, max = 3, slide = 0 }) {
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
    // A gift the owner wants seen on every page for one console: first on a plain page, last where the series has its own gifts.
    const pin = platform && store.items.find((it) => list(it.pinFor).includes(platform));
    if (pin && !picks.includes(pin)) { if (picks.length >= max) picks.pop(); if (picks.length && Math.min(...picks.map(tier)) <= 2) picks.push(pin); else picks.unshift(pin); }
    if (picks.length < 2) return '';
    // Game pages: the same first three, then more of the series' and console's own gifts to scroll through. Only gifts with a photo.
    const first = picks.length;
    if (slide) for (const t of [1, 2, 3]) { const l = pool.filter(([x, it]) => x === t && it.img && !picks.includes(it)).map(([, it]) => it), turned = l.map((_, i) => l[(i + rot) % l.length]); for (const pass of [0, 1]) for (const it of turned) { if (picks.length >= slide) break; if (picks.includes(it) || (!pass && picks.slice(-4).some((q) => q.type === it.type))) continue; picks.push(it); } }
    const top = Math.min(...picks.slice(0, first).map(tier)), f = frs[0], long = picks.length > 3;
    const [head, more, n] = top <= 2 && f ? [`Gifts for ${f} fans`, `/retro-store/?fr=${encodeURIComponent(f)}`, store.items.filter((x) => list(x.franchise).includes(f)).length]
      : top === 3 ? [`For the ${con} collector`, `/retro-store/?con=${encodeURIComponent(con)}`, store.items.filter((x) => list(x.console).includes(con)).length]
      : [`Something for the ${FAN_NAME[fan]} fan`, '/retro-store/', store.items.length];
    // When the series runs out and the console's gifts take over, the heading says so, and a series with only a few gifts links to the console instead.
    const both = long && top <= 2 && f && con && picks.some((it) => tier(it) === 3), few = both && n < 4, title2 = both ? `Gifts for ${f} and ${con} fans` : head, nC = few ? store.items.filter((x) => list(x.console).includes(con)).length : n, url2 = few ? `/retro-store/?con=${encodeURIComponent(con)}` : more, label2 = few ? `See all ${nC} ${con} gifts` : more === '/retro-store/' ? `Browse all ${n} gifts in the retro store` : both ? `See all ${n} ${f} gifts` : `See all ${n} in the retro store`;
    return `<section class="rs-rec${long ? ' rs-slide' : ''}" aria-label="Gift ideas"><h2>${esc(title2)}</h2>${long ? '<div class="rs-arr" hidden><button type="button" data-dir="-1" aria-label="Previous gifts" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" data-dir="1" aria-label="More gifts"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>' : ''}<ul class="rs-grid">${picks.map((it, i) => card(it, 'rec', i + 1)).join('')}</ul><p class="rs-more"><a href="${url2}">${esc(label2)} →</a></p>${anyPaid ? '<p class="gf-note">Gameflation may earn a commission on some purchases, at no cost to you.</p>' : ''}</section>${TRACK}${UKJS}<script src="/assets/gf-store.js" defer></script>`;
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
    const FR_ORDER = ['Pokémon', 'Zelda', 'Super Mario', 'Sonic', 'Pac-Man', 'Street Fighter', 'Kirby', 'Resident Evil', 'Final Fantasy', 'Mega Man', 'Metroid'];
    const sel = (id, label, all, k, vals, names) => `<label class="gl-f">${label}<select id="${id}"><option value="">${all}</option>${vals.map((v) => `<option value="${esc(v)}">${esc(names ? names[v] : v)} (${count(k, v)})</option>`).join('')}</select></label>`;
    for (const it of store.items) if (!it.type) throw new Error('store.json: no gift type on ' + it.id);
    const body = `${crumbs(trail)}
<div class="cx-hero"><div class="cx-hero-t"><p class="cx-kicker">Retro store · ${store.items.length} gift ideas</p>
<h1>Retro gamer gifts <span>worth giving</span></h1>
<p class="gf-answer">Gift ideas for gamers who remember blowing on the cartridge. ${store.items.length} gifts for gamers, picked by hand and sorted by budget, from coasters and desk lights to LEGO sets and handmade pieces from Etsy.</p></div><div class="cx-pile" aria-hidden="true">${pile.map((h, i) => `<img class="cx-p${i + 1}" src="${esc(h.img)}" alt="" width="${h.imgW}" height="${h.imgH}" decoding="async">`).join('')}</div></div>
<div class="rs-top" id="rsTop"><label class="rs-q"><span class="sr-only">Search the gift store</span><input type="search" id="rsQ" placeholder="Search gifts, games or budgets…" autocomplete="off" enterkeyhint="search"></label><div class="rs-acts"><a class="rs-act rs-help" href="#hmb">Help me buy</a><a class="rs-act rs-wl" href="/retro-store/wishlist/"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.400 2.800 4.500 6.500 4.500c2.100 0 3.700 1.100 5.500 3.300 1.800-2.200 3.400-3.300 5.500-3.300 3.700 0 5.600 3.900 4.100 7.300C19.500 16.400 12 21 12 21z"/></svg> Wishlist <b data-wish-count>0</b></a></div></div>
<nav class="rs-frs" aria-label="Shop by series">${FR_ORDER.filter((f) => count('franchise', f)).concat(uniq('franchise').filter((f) => !FR_ORDER.includes(f)).sort((p, q) => count('franchise', q) - count('franchise', p))).slice(0, 14).map((f) => `<button type="button" class="rs-fr-t" data-set="fr=${esc(f)}" data-fr="${esc(f)}" aria-pressed="false">${FR_THUMB[f] ? `<span class="rs-fr-p"><img src="${esc(FR_THUMB[f])}" alt="" width="104" height="104" decoding="async" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></span>` : ''}<span class="rs-fr-n">${esc(f)}</span> <b>${count('franchise', f)}<i> gifts</i></b></button>`).join('')}</nav>
<nav class="rs-cols" aria-label="Quick collections">${[['band=a', 'Under $25', store.items.filter((x) => x.band === 'a').length], ['type=__stocking', 'Stocking fillers', store.items.filter((x) => x.stocking).length], ['age=kids', 'For kids', store.items.filter((x) => ageOf(x).includes('kids')).length], ['type=Drinkware', 'Mugs and drinkware', count('type', 'Drinkware')], ['type=Plush', 'Plushies', count('type', 'Plush')], ['type=LEGO', 'LEGO', count('type', 'LEGO')], ['type=Books', 'Books', count('type', 'Books')], ['type=Lights', 'Lights', count('type', 'Lights')], ['type=Statues and figures', 'Figures', count('type', 'Statues and figures')], ['q=funko', 'Funko Pops', store.items.filter((x) => /funko/i.test(x.name + ' ' + x.maker)).length], ['q=amiibo', 'amiibo', store.items.filter((x) => /amiibo/i.test(x.name)).length], ['type=Keychains and pins', 'Keychains and pins', count('type', 'Keychains and pins')], ['shop=etsy', 'Handmade', store.items.filter((x) => x.shop === 'etsy').length], ['band=d', 'Premium', store.items.filter((x) => x.band === 'd').length]].filter((x) => x[2]).map(([k, n, c]) => `<button type="button" class="rs-col" data-set="${esc(k)}">${n} <b>${c}</b></button>`).join('')}</nav>
<details class="rs-fd" id="rsFd" open><summary><span>Filters and sorting</span><b data-filter-count></b></summary>
<form class="gl-bar rs-bar" id="rsBar" onsubmit="return false" hidden>${sel('rsBand', 'Budget', 'Any budget', 'band', Object.keys(store.bands), store.bands)}<label class="gl-f">Or type your top budget<span class="rs-max"><span aria-hidden="true">$</span><input type="text" id="rsMax" inputmode="numeric" pattern="[0-9]*" maxlength="5" placeholder="e.g. 40" autocomplete="off" enterkeyhint="done" aria-label="Your top budget in dollars"></span></label>${sel('rsType', 'Gift type', 'Every type', 'type', uniq('type')).replace('</option>', `</option><option value="__stocking">Stocking fillers (${store.items.filter((x) => x.stocking).length})</option>`)}${sel('rsFr', 'Franchise', 'Any franchise', 'franchise', uniq('franchise'))}${sel('rsCon', 'Console', 'Any console', 'console', uniq('console'))}<label class="gl-f">Shop<select id="rsShop"><option value="">Every shop</option>${Object.keys(MERCH).filter((k) => store.items.some((x) => dest(x).shop === k)).map((k) => `<option value="${k}">${MERCH[k].name} (${store.items.filter((x) => dest(x).shop === k).length})</option>`).join('')}</select></label><label class="gl-f">Who is it for?<select id="rsAge"><option value="">Any age</option>${Object.keys(AGE).map((k) => `<option value="${k}">${AGE[k]} (${store.items.filter((x) => ageOf(x).includes(k)).length})</option>`).join('')}</select></label><label class="gl-f">Sort<select id="rsSort"><option value="">Recommended</option><option value="lo">Budget: low to high</option><option value="hi">Budget: high to low</option><option value="az">Name: A to Z</option><option value="za">Name: Z to A</option></select></label><button type="button" class="gl-reset rs-go" id="rsGo">Go</button><button type="button" class="gl-reset rs-clear" id="rsReset">Clear all</button></form>
<p class="gf-note rs-agenote">“Who is it for?” is our own guide for shoppers, not the maker’s age rating. Check the box for small parts.</p></details>
<div class="rs-chips" id="rsChips" hidden></div>
<p class="gf-note" id="rsCount" aria-live="polite" hidden></p><div class="gl-none rs-none" id="rsNone" hidden></div>
<ul class="rs-grid rs-flat" id="rsFlat" hidden></ul>
${SECTIONS.map(([key, h, sub], i) => { const l = store.items.filter((x) => x.section === key); return `<section class="cx-era rs-sec"><h2 class="rs-h">${h}</h2><p class="rs-sub">${sub}</p><ul class="rs-grid">${l.map((it) => card(it)).join('')}</ul></section>${i === 0 ? goblin() + `<aside class="gp-cta"><p><b>Buying for a gamer boyfriend or husband?</b>Get a full gift plan with dates, even if you have never played a game.</p><a class="gp-b" href="/gift-planner/">Open the gift planner</a></aside>` + colNav() : ''}`; }).join('')}
<nav class="rs-mbar" aria-label="Store shortcuts"><button type="button" id="mbSearch">Search<b data-rs-count></b></button><button type="button" id="mbFilters">Filters<b data-filter-count></b></button><a href="/retro-store/wishlist/">Wishlist<b data-wish-count>0</b></a><button type="button" data-clear-all hidden>Clear<b data-clear-count></b></button><a href="#rsTop">Top</a></nav>
<button type="button" class="rs-clr" data-clear-all hidden>Clear filters <b data-clear-count></b></button>
<p class="gf-note">The budget labels are a guide: prices move, so check the listing. Each button names the shop it opens, in a new tab.${US.tag || UK.tag ? ' As an Amazon Associate Gameflation earns from qualifying purchases.' : ''}${anyPaid ? ' Gameflation may earn a commission on some purchases, at no cost to you.' : ''}</p>`;
    const ld = { '@context': 'https://schema.org', '@graph': [crumbsLd(trail),
      { '@type': 'ItemList', name: 'Retro gamer gifts', numberOfItems: guideList().length + colList().length, itemListElement: [...guideList().map((g) => [g.title, g.url]), ...colList().map((c) => [`${c.f} gifts`, c.url])].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, url: SITE + u })) }] };
    return shell({ title: `Retro gamer gifts: ${store.items.length} gift ideas for gamers | Gameflation`, description: `${store.items.length} hand-picked retro gamer gifts and gamer gift ideas, sorted by budget: cartridge coasters, desk lights, mini consoles, books, a Master Sword and LEGO sets.`, canonical: url, body: slim(body), jsonld: ld, scripts: `<script src="/assets/gf-store.js" defer></script>${TRACK}${UKJS}` });
  }
  // Homepage banner for the store.
  function promo() {
    const n = store.items.length;
    return `<style>.sp{position:relative;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:18px;align-items:center;margin:26px 0;padding:24px;background-color:var(--card);border:1px solid var(--border);box-shadow:none;color:var(--text);overflow:hidden}.sp-k{margin:0 0 6px;font:600 12px 'Inter',sans-serif;letter-spacing:0}.sp h2{margin:0;font:700 clamp(26.6px,6.3vw,49px)/1.12 'Inter',sans-serif;color:var(--text);text-shadow:none;letter-spacing:0}.sp p.sp-l{margin:12px 0 16px;max-width:44ch;font-size:15.5px;font-weight:600;line-height:1.45;color:var(--text)}.sp-b{display:flex;flex-wrap:wrap;gap:10px}.sp-b a{display:inline-block;background:var(--card);color:var(--text);font:700 13.3px/1.15 'Inter',sans-serif;letter-spacing:0;padding:11px 18px 9px;border:1px solid var(--border);box-shadow:none;text-decoration:none}.sp-b a+a{background:var(--card);color:var(--text)}.sp-b a:hover{transform:translate(-2px,-2px)}.sp-b a:focus-visible{outline:2px solid var(--focus);outline-offset:3px}.sp-n{position:absolute;right:14px;top:12px;background:var(--card);border:1px solid var(--border);box-shadow:none;font:700 12px/1.15 'Inter',sans-serif;padding:4px 9px 3px;transform:rotate(5deg);z-index:2}@media(max-width:720px){.sp-pic{order:-1;margin:-18px -16px 0;border-width:0 0 1px;border-radius:0}.sp{grid-template-columns:1fr;padding:18px 16px 20px;box-shadow:none}.sp-n{font-size:14px}}.sp-b a{background:var(--accent);color:var(--btn-ink);border:1px solid var(--accent);border-radius:6px;font-size:15px;font-weight:600;padding:12px 18px}.sp-b a+a{background:var(--elev);color:var(--text);border-color:var(--border-strong)}.sp-b a:hover{transform:none}.sp-n{background:none;border:0;color:var(--text3);transform:none;font-size:14px;font-weight:500}.sp h2{font-size:clamp(26px,4vw,38px);line-height:1.12;letter-spacing:-.02em}.sp p.sp-l{font-weight:400;color:var(--text2);font-size:16px}.sp-pic{background:#FF8A3D radial-gradient(rgba(255,255,255,.16) 1.5px,transparent 1.7px) 0 0/14px 14px;border:1px solid #171819;border-radius:6px;overflow:hidden;line-height:0}.sp-pic svg{display:block;width:100%;height:auto}.sp .sp-n{background:#FFFDF6;color:#171819;border:1.5px solid #171819;font-weight:700;font-size:13px;padding:6px 9px;transform:rotate(4deg);right:12px;top:10px}@media(min-width:721px){.sp .sp-n{right:32px;top:32px}}@media(max-width:720px){.sp .sp-pic{margin:-18px -16px 0;border-width:0 0 1px;border-radius:0}}</style>
<section class="sp" aria-labelledby="spT"><span class="sp-n">${n} gifts</span><div><p class="sp-k">New · the retro gift store</p><h2 id="spT">Gifts for people who blew on the cartridge</h2><p class="sp-l">Mugs, plush, LEGO, statues, mini arcades and handmade pieces, sorted by budget and by the series they love.</p><div class="sp-b"><a href="/retro-store/">Browse the store</a><a href="/retro-store/#hmb">Help me buy</a></div></div><div class="sp-pic" aria-hidden="true">${require('./pictures').blow(GLYPH)}</div></section>`;
  }
  // The Wishlist page. Not indexed: a shared list lives in the link's fragment, which is never sent to the server.
  function wishlist() {
    const url = '/retro-store/wishlist/', trail = [['Home', '/'], ['Retro store', '/retro-store/'], ['Wishlist', url]];
    const games = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/catalogue.json'), 'utf8')).games, sales = (g) => parseFloat(g.sales) || 0, art = {};
    for (const f of allFr) {
      const rx = FR_TITLE[f] || new RegExp('\\b' + plain(f).replace(/[^a-z0-9]+/g, '[^a-z0-9]+') + '\\b');
      const l = games.filter((g) => g.art && rx.test(plain(g.title)) && fs.existsSync(path.join(ROOT, decodeURI(g.art)))).sort((p, q) => sales(q) - sales(p)).slice(0, 3);
      if (l.length) art[f] = l.map((g) => ({ src: g.art, title: g.title, id: g.id }));
    }
    const gifts = {};
    for (const it of store.items) { const d = dest(it); gifts[it.id] = { n: it.name, m: it.maker, b: store.bands[it.band], i: it.img || '', h: d.href, l: d.label, p: d.paid, f: list(it.franchise) }; }
    const body = `${crumbs(trail)}
<div class="wl" id="wl"><h1>My gaming wishlist</h1><p class="gf-answer">Save gifts from the <a href="/retro-store/">retro gift store</a> with the heart on each card, then share the list with family and friends. No account needed. This page needs JavaScript to show your list.</p></div>
<p class="gf-note">Box art belongs to its publishers and is shown to identify the games. Each button names the shop it opens.${US.tag || UK.tag ? ' As an Amazon Associate Gameflation earns from qualifying purchases.' : ''}</p>`;
    return shell({ title: 'My gaming wishlist | Gameflation', description: 'Save retro gaming gifts and share the list with family and friends. No account needed.', canonical: url, robots: 'noindex, follow', body, scripts: `<script>window.GF_WL=${JSON.stringify({ gifts, art }).replace(/</g, '\\u003c')};</script><script src="/assets/gf-store.js" defer></script><script src="/assets/gf-wishlist.js" defer></script>${TRACK}` });
  }
  // Gift pages by franchise: one indexable page per series with enough gifts, grouped by gift type. Everything on them is worked out from store.json.
  const COL_MIN = 5;
  const COL_INTRO = {
    'Pokémon': 'Plush for the bed, LEGO for the shelf, board games for the table and a Poké Ball for the desk. These are the Pokémon gifts we would actually wrap, from pocket-money picks to showpieces.',
    'Zelda': 'Hyrule on a shelf: LEGO sets, puzzles, books, amiibo of nearly every Link, and handmade Master Swords and Hylian Shields from Etsy makers.',
    'Super Mario': 'Mario is the easiest gamer to buy for. LEGO, plush, mugs, books, Game & Watch handhelds and the full run of Mario amiibo are all here.',
    'Sonic': 'Blue, fast and very giftable. LEGO sets, plush, figures and pieces straight from the official Sega Shop.',
    'Pac-Man': 'Arcade cabinets, lights, mugs and LEGO for anyone who still hears the waka-waka.',
    'Street Fighter': 'Figures, statues and arcade hardware for the person who still picks Ryu every time.',
    'Kirby': 'Soft, round and pink: plush, amiibo and small gifts for Kirby fans.',
    'Metroid': 'Samus in every suit, plus books and collectables for Metroid fans.',
    'Splatoon': 'Every Inkling, Octoling and idol released as an amiibo figure.',
    'Animal Crossing': 'Isabelle, Tom Nook, K.K. Slider and the rest of the village as amiibo figures.',
  };
  const FR_PAGE = { Zelda: 'the-legend-of-zelda', Sonic: 'sonic-the-hedgehog' };
  const slugOf = (t) => plain(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // Googlebot reads the first 2 MB of a page's HTML and ignores the rest. Each gift card used to repeat its icons in full,
  // which put the store over that. This draws every repeated icon once and points the cards at it.
  function slim(html) {
    const seen = new Map();
    const body = html.replace(/(<button class="rs-heart"[^>]*>|<span class="rs-band">[^<]*<\/span>)<svg viewBox="([^"]+)"[^>]*>([\s\S]*?)<\/svg>/g, (m, pre, box, inner) => {
      const k = box + inner; if (!seen.has(k)) seen.set(k, { id: 'i' + seen.size, box, inner });
      return `${pre}<svg viewBox="${box}" aria-hidden="true"><use href="#${seen.get(k).id}"/></svg>`;
    });
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">${[...seen.values()].map((v) => `<symbol id="${v.id}" viewBox="${v.box}">${v.inner}</symbol>`).join('')}</svg>` + body.replace(/ decoding="async"/g, '');
  }
  const colList = () => allFr.map((f) => ({ f, items: store.items.filter((x) => list(x.franchise).includes(f)) })).filter((c) => c.items.length >= COL_MIN).sort((p, q) => q.items.length - p.items.length)
    .map((c) => ({ ...c, url: `/retro-store/${slugOf(c.f)}-gifts/` }));
  // Gift guides for the other ways people search: by console, by kind of gift, by budget and by who it is for.
  // Each needs at least GUIDE_MIN gifts, or it is left out.
  const GUIDE_MIN = 10, con = (c) => (x) => list(x.console).includes(c), typ = (t) => (x) => x.type === t;
  const GUIDES = [
    { slug: 'nintendo-gifts', f: 'Nintendo', title: 'Nintendo gifts', sub: 'for every console they made', pick: (x) => x.fan === 'nintendo' && !/amiibo|funko/i.test(x.name + ' ' + x.maker), intro: 'Mario, Zelda, Pokémon, Kirby and the consoles they lived on, without the amiibo and Funko Pops, which have guides of their own.' },
    { slug: 'playstation-gifts', f: 'PlayStation', title: 'PlayStation gifts', sub: 'for the grey box generation', pick: (x) => x.fan === 'playstation' || con('PlayStation')(x), intro: 'For anyone who can still hear the start-up sound. Mugs, lights, books and figures with the grey box in mind.' },
    { slug: 'sega-gifts', f: 'Sega', title: 'Sega gifts', sub: 'for people who took the other side', pick: (x) => (x.fan === 'sega' || ['Genesis', 'Dreamcast', 'Saturn'].some((c) => con(c)(x))) && !list(x.franchise).includes('Sonic'), intro: 'Genesis, Saturn, Dreamcast and the games beyond Sonic, who has a guide to himself.' },
    { slug: 'game-boy-gifts', f: 'Game Boy', title: 'Game Boy gifts', sub: 'for pocket-sized nostalgia', pick: (x) => con('Game Boy')(x) || con('Game Boy Advance')(x), intro: 'Lights, mugs, LEGO and framed hardware for people who played under the covers by torchlight.' },
    { slug: 'nes-and-snes-gifts', f: 'NES and SNES', title: 'NES and SNES gifts', sub: 'for people who blew on the cartridge', pick: (x) => con('NES')(x) || con('Super Nintendo')(x), intro: 'Controllers, mugs, books and mini consoles from the 8-bit and 16-bit years.' },
    { slug: 'nintendo-64-gifts', f: 'Nintendo 64', title: 'Nintendo 64 gifts', sub: 'for four-player evenings', pick: con('Nintendo 64'), intro: 'Three-pronged controllers, GoldenEye evenings and a small, good set of gifts to match.' },
    { slug: 'arcade-gifts', f: 'Arcade', title: 'Arcade gifts', sub: 'for anyone saving up their quarters', pick: con('Arcade'), intro: 'From a cabinet that fits on a desk to one that needs its own corner of the garage.' },
    { slug: 'lego-video-game-gifts', f: 'LEGO', title: 'LEGO gifts for gamers', sub: 'every set, by series', pick: typ('LEGO'), byFr: true, intro: 'Every video game LEGO set in the store, grouped by series.' },
    { slug: 'amiibo-gifts', f: 'amiibo', title: 'amiibo gifts', sub: 'every figure, by series', pick: (x) => /amiibo/i.test(x.name), byFr: true, intro: 'amiibo figures grouped by series. Check which ones they already own before you buy.' },
    { slug: 'funko-pop-gamer-gifts', f: 'Funko Pop', title: 'Video game Funko Pop gifts', sub: 'by series', pick: (x) => /funko/i.test(x.name + ' ' + x.maker), byFr: true, intro: 'Big heads, small price tags. Video game Funko Pops grouped by series.' },
    { slug: 'gaming-book-gifts', f: 'Book', title: 'Books for gamers', sub: 'art, history and cookery', pick: typ('Books'), byFr: true, intro: 'Art books, histories and cookbooks. The safest gift for someone who already owns every game.' },
    { slug: 'gaming-mug-gifts', f: 'Mug', title: 'Gaming mugs and glasses', sub: 'small enough to post', pick: typ('Drinkware'), byFr: true, intro: 'Mugs, glasses and flasks, all small enough to post.' },
    { slug: 'gaming-light-gifts', f: 'Light', title: 'Gaming lights and night lights', sub: 'for desks, shelves and bedrooms', pick: (x) => x.type === 'Lights' || /night ?light|\blamp\b/i.test(x.name), byFr: true, intro: 'Night lights, desk lamps and icon lights from the games they grew up with.' },
    { slug: 'gamer-stocking-stuffer-gifts', f: 'Stocking stuffer', title: 'Stocking stuffers for gamers', sub: 'all under $25', pick: (x) => x.stocking && x.band === 'a', intro: 'Small, easy to wrap and all in the under $25 band. Good for Secret Santa too.' },
    { slug: 'big-gamer-gifts', f: 'Big', title: 'Big gifts for gamers', sub: 'for milestone birthdays', pick: (x) => x.band === 'd', intro: 'Home arcade machines, statues and the sets nobody buys for themselves. For a fortieth, a wedding or a very good year.' },
  ];
  const guideList = () => GUIDES.map((g) => ({ ...g, items: store.items.filter(g.pick), url: `/retro-store/${g.slug}/` })).filter((g) => g.items.length >= GUIDE_MIN);
  const TYPE_H = { 'Statues and figures': 'figures, statues and amiibo', 'Toys and games': 'toys and games', Plush: 'plush', LEGO: 'LEGO sets', Books: 'books', Drinkware: 'mugs and drinkware', Lights: 'lights', 'Wall art': 'wall art', Replicas: 'replicas', 'Clothing and bags': 'clothing and bags',
    Homeware: 'homeware', 'Mini consoles': 'mini consoles', Handhelds: 'handhelds', 'Arcade cabinets': 'arcade cabinets', 'Controllers and add-ons': 'controllers', 'Desk and storage': 'desk gifts', 'Collector accessories': 'collector accessories', 'Clocks and watches': 'clocks and watches', Ornaments: 'ornaments', Music: 'music', 'Keychains and pins': 'keychains and pins', Jewellery: 'jewellery' };
  const TYPE_ORDER = ['Plush', 'LEGO', 'Toys and games', 'Books', 'Drinkware', 'Lights', 'Clothing and bags', 'Homeware', 'Desk and storage', 'Wall art', 'Replicas', 'Mini consoles', 'Handhelds', 'Arcade cabinets', 'Controllers and add-ons', 'Clocks and watches', 'Keychains and pins', 'Jewellery', 'Ornaments', 'Collector accessories', 'Music', 'Statues and figures'];
  // Help me buy. It follows the gifts, never sits above them; the yellow button at the top of the store jumps to it.
  function goblin() {
    const uniq = (k) => [...new Set(store.items.flatMap((x) => list(x[k])).filter(Boolean))], count = (k, v) => store.items.filter((x) => list(x[k]).includes(v)).length;
    return `<details class="hmb" id="hmb" hidden>
<summary class="hmb-top"><span class="hmb-k">Stuck? Let the Gift Goblin choose</span><span class="hmb-h" role="heading" aria-level="2">Help me buy</span><span class="hmb-l">Tell us the budget and who it is for. Tap to open.</span><span class="hmb-x" aria-hidden="true">+</span></summary>
<form class="hmb-f" id="hmbF" onsubmit="return false">
<fieldset><legend><b>1</b> Top budget for the lot</legend><div class="hmb-o" data-k="b">${[[25, '$25'], [50, '$50'], [100, '$100'], [250, '$250'], [500, '$500'], [1500, 'Sky high']].map(([v, n], i) => `<label><input type="radio" name="hmbB" value="${v}"${i === 2 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div><label class="hmb-c">Or type your own budget <span>$<input type="number" id="hmbBC" min="5" max="100000" step="1" inputmode="numeric" placeholder="e.g. 75"></span></label></fieldset>
<fieldset><legend><b>2</b> One showstopper or a few things?</legend><div class="hmb-o">${[['few', 'A few gifts'], ['one', 'One or two big ones']].map(([v, n], i) => `<label><input type="radio" name="hmbM" value="${v}"${i === 0 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
<fieldset><legend><b>3</b> Big things or small things?</legend><div class="hmb-o">${[['any', 'Don\u2019t mind'], ['small', 'Small, easy to wrap'], ['big', 'Big, makes an entrance']].map(([v, n], i) => `<label><input type="radio" name="hmbS" value="${v}"${i === 0 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
<fieldset><legend><b>4</b> Their favourite series <small>(optional, pick any)</small></legend><div class="hmb-o hmb-fr">${uniq('franchise').filter((f) => count('franchise', f) >= 3).sort((p, q) => count('franchise', q) - count('franchise', p)).map((f) => `<label><input type="checkbox" name="hmbFr" value="${esc(f)}"><span>${esc(f)}</span></label>`).join('')}</div><label class="hmb-c">Not listed? Type a series, character or console <span><input type="text" id="hmbFC" maxlength="40" placeholder="e.g. Tails, Dreamcast"></span></label></fieldset>
<fieldset><legend><b>5</b> What are they like? <small>(optional)</small></legend><div class="hmb-o hmb-fr">${[['', 'No idea'], ['collector', 'Collector'], ['nostalgic', 'Nostalgic'], ['practical', 'Practical'], ['room', 'Proud of their gaming room'], ['silly', 'Loves ridiculous things'], ['everything', 'Owns everything'], ['casual', 'Casual player'], ['hardcore', 'Hardcore']].map(([v, n], i) => `<label><input type="radio" name="hmbW" value="${v}"${i === 0 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
<p class="hmb-go"><button type="button" class="hmb-btn" id="hmbGo">Find my gifts</button> <button type="button" class="hmb-btn hmb-alt" data-hmb-clear>Clear</button></p>
</form>
<div class="hmb-out" id="hmbOut" hidden aria-live="polite"><h3 id="hmbHead"></h3><p class="hmb-say" id="hmbSay"></p><ul class="rs-grid" id="hmbGrid"></ul><div id="hmbWild" hidden><h4 class="hmb-wh">Wildcards, not what you asked for</h4><ul class="rs-grid" id="hmbWildGrid"></ul></div><p class="hmb-go"><button type="button" class="hmb-btn hmb-alt" id="hmbAgain">Shuffle the rest</button> <button type="button" class="hmb-btn hmb-alt" id="hmbSaveAll" hidden>Save these to my Wishlist</button> <button type="button" class="hmb-btn hmb-alt" data-hmb-clear>Clear and start again</button></p><p class="gf-note">Chosen using each gift\u2019s budget band, which is a range, not a price. Lock a pick to keep it when you shuffle. Prices move, so check the listing before you buy.</p></div>
</details>`;
  }
  function colNav() {
    const l = colList(), g = guideList(); if (!l.length) return '';
    return `<details class="rs-byfr rs-dd rs-dd-k"><summary><span><h2 id="rsByKind">Shop by console and type</h2><small>${g.length} pages, one kind of gift on each</small></span></summary><ul class="rs-byfr-l">${g.map((c) => `<li><a href="${c.url}"><b>${esc(c.title)}</b><span>${c.items.length} ideas</span></a></li>`).join('')}</ul></details><details class="rs-byfr rs-dd rs-dd-f"><summary><span><h2 id="rsByFr">Gifts by franchise</h2><small>${l.length} series, a page for each</small></span></summary><ul class="rs-byfr-l">${l.map((c) => `<li><a href="${c.url}"><b>${esc(c.f)} gifts</b><span>${c.items.length} ideas</span></a></li>`).join('')}</ul></details>`;
  }
  function collections() {
    const games = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/catalogue.json'), 'utf8')).games, sales = (g) => parseFloat(g.sales) || 0, all = colList();
    return all.map((c) => {
      const f = c.f, n = c.items.length, trail = [['Home', '/'], ['Retro store', '/retro-store/'], [`${f} gifts`, c.url]];
      const rx = FR_TITLE[f] || new RegExp('\\b' + plain(f).replace(/[^a-z0-9]+/g, '[^a-z0-9]+') + '\\b');
      const art = games.filter((g) => g.art && rx.test(plain(g.title)) && fs.existsSync(path.join(ROOT, decodeURI(g.art)))).sort((p, q) => sales(q) - sales(p)).slice(0, 4);
      const types = TYPE_ORDER.filter((t) => c.items.some((x) => x.type === t)), by = (t) => c.items.filter((x) => x.type === t);
      const low = c.items.filter((x) => x.band === 'a'), kids = c.items.filter((x) => ageOf(x).includes('kids')), shops = [...new Set(c.items.map((x) => dest(x).shopName))];
      const names = (l, k) => l.slice(0, k).map((x) => x.name).join(', ');
      const frSlug = FR_PAGE[f] || slugOf(f);
      const faq = [
        [`What are good ${f} gifts?`, `Gameflation lists ${n} ${f} gift ideas: ${types.map((t) => `${by(t).length} ${TYPE_H[t] || t.toLowerCase()}`).join(', ')}. Picks include ${names(c.items.filter((x) => x.img), 4)}.`],
        low.length ? [`What ${f} gifts are under $25?`, `${low.length} of the ${n} sit in our under $25 budget band, including ${names(low, 5)}. Bands are a guide, so check the listing for the price on the day.`] : null,
        kids.length ? [`Which ${f} gifts suit kids?`, `${kids.length} are marked as suitable for under-12s in our own age guide, including ${names(kids, 5)}. It is our judgement, not the maker's age rating.`] : null,
        [`Where do the ${f} gift links go?`, `Each button names the shop it opens: ${shops.join(', ')}. Handmade pieces link to Etsy search results because many makers sell their own version.`]].filter(Boolean);
      const col = FR_COLORS[frSlug] || ['#2A1C4A', '#F7C948'], th = ctx.theme ? ctx.theme({ color: col[0], color2: col[1] }) : { css: '' };
      const body = `<div class="fx rs-cpage" style="${th.css}"><div class="fx-in">${crumbs(trail)}
<header class="cx-hero rs-chero"><p class="cx-kicker">Gift guide · ${n} ideas</p><h1>${esc(f)} gifts <span>${kids.length ? 'for fans of every age' : 'for grown-up fans'}</span></h1></header>
${art.length ? `<div class="rs-cart" aria-hidden="true">${art.map((g) => `<img src="${esc(g.art)}" alt="" loading="lazy" decoding="async" width="150" height="150">`).join('')}</div>` : ''}
<p class="gf-answer">${esc(COL_INTRO[f] || `${n} gift ideas for ${f} fans, from small extras to shelf centrepieces.`)} There are ${n} ${esc(f)} gift ideas here${low.length ? `, ${low.length} of them in the under $25 band` : ''}${kids.length ? ` and ${kids.length} that suit kids` : ''}.</p>
<nav class="rs-cols rs-jump" aria-label="Jump to a gift type">${types.map((t) => `<a class="rs-col" href="#t-${slugOf(t)}">${esc((TYPE_H[t] || t).replace(/^./, (x) => x.toUpperCase()))} <b>${by(t).length}</b></a>`).join('')}<a class="rs-col" href="/retro-store/wishlist/">Wishlist <b data-wish-count>0</b></a></nav>
${types.map((t) => `<section class="cx-era rs-sec"><h2 class="rs-h" id="t-${slugOf(t)}">${esc(f)} ${esc(TYPE_H[t] || t.toLowerCase())}</h2><ul class="rs-grid">${by(t).map((it, i) => card(it, 'collection', i + 1)).join('')}</ul></section>`).join('')}
<section class="rs-faq"><h2 class="rs-h">${esc(f)} gift questions</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="rs-more"><a href="/retro-store/">All ${store.items.length} gamer gifts</a>${FR_SLUGS.includes(frSlug) ? ` · <a href="/franchises/${frSlug}/">${esc(f)} game prices through the years</a>` : ''}</p>
<nav class="rs-byfr" aria-label="More gift guides"><h2 class="rs-h">More gifts by franchise</h2><ul class="rs-byfr-l">${all.filter((o) => o.f !== f).map((o) => `<li><a href="${o.url}"><b>${esc(o.f)} gifts</b><span>${o.items.length} ideas</span></a></li>`).join('')}</ul></nav>
<p class="gf-note">The budget labels are a guide: prices move, so check the listing. Each button names the shop it opens, in a new tab. Box art belongs to its publishers and is shown to identify the series.${US.tag || UK.tag ? ' As an Amazon Associate Gameflation earns from qualifying purchases.' : ''}${anyPaid ? ' Gameflation may earn a commission on some purchases, at no cost to you.' : ''}</p></div></div>`;
      const ld = { '@context': 'https://schema.org', '@graph': [crumbsLd(trail),
        { '@type': 'CollectionPage', name: `${f} gifts`, url: SITE + c.url, description: COL_INTRO[f] || `${n} gift ideas for ${f} fans.`, isPartOf: { '@type': 'WebSite', name: 'Gameflation', url: SITE + '/' } },
        { '@type': 'ItemList', name: `${f} gift ideas`, numberOfItems: n, itemListElement: c.items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, ...(it.img ? { image: it.img.startsWith('/') ? SITE + it.img : it.img } : {}) })) },
        { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
      return { url: c.url, name: `${f} gifts`, n, html: shell({ title: `${f} gifts: ${n} gift ideas for ${f} fans | Gameflation`, description: `${n} ${f} gift ideas sorted by type and budget: ${types.slice(0, 5).map((t) => TYPE_H[t] || t.toLowerCase()).join(', ')}. Hand-picked, with photos, from Amazon, Etsy and official shops.`.slice(0, 300), canonical: c.url, body: slim(body), mainClass: 'gf-main gf-main-wide', jsonld: ld, scripts: `<script src="/assets/gf-store.js" defer></script>${TRACK}${UKJS}` }) };
    });
  }
  function guides() {
    const all = guideList(), frs = colList();
    return all.map((c) => {
      const n = c.items.length, trail = [['Home', '/'], ['Retro store', '/retro-store/'], [c.title, c.url]], low = c.items.filter((x) => x.band === 'a'), kids = c.items.filter((x) => ageOf(x).includes('kids'));
      const groups = new Map(), key = (x) => (c.byFr ? list(x.franchise)[0] || 'More picks' : x.type);
      for (const x of c.items) { const k = key(x); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(x); }
      // a heading over one or two cards is clutter: small groups share the last section
      const big = [...groups].filter(([k, l]) => l.length >= 3 && k !== 'More picks').sort((p, q) => (c.byFr ? q[1].length - p[1].length : TYPE_ORDER.indexOf(p[0]) - TYPE_ORDER.indexOf(q[0])));
      const rest = [...groups].filter(([k]) => !big.some(([b]) => b === k)).flatMap(([, l]) => l);
      const secs = big.map(([k, l]) => [c.byFr ? k : (TYPE_H[k] || k.toLowerCase()).replace(/^./, (x) => x.toUpperCase()), l]).concat(rest.length ? [[big.length ? 'More picks' : c.title, rest]] : []);
      const names = (l, k) => l.slice(0, k).map((x) => x.name).join(', ');
      const faq = [[`What are good ${c.title.replace(/^(Big|Books|Gaming|Stocking|Video)/, (x) => x.toLowerCase())}?`, `We list ${n}. Good places to start: ${names(c.items.filter((x) => x.img), 4)}.`],
        low.length && low.length < n ? [`Are any of these under $25?`, `Yes, ${low.length} of the ${n} sit in our under $25 band, including ${names(low, 4)}. Bands are a guide, so check the listing for the price on the day.`] : null,
        kids.length ? ['Which ones suit children?', `${kids.length} are marked as suitable for under-12s in our own age guide, including ${names(kids, 4)}. It is our judgement, not the maker's age rating.`] : null].filter(Boolean);
      const body = `<div class="rs-cpage rs-guide">${crumbs(trail)}
<header class="cx-hero rs-chero"><p class="cx-kicker">Retro store · ${n} gifts</p><h1>${esc(c.title)} <span>${esc(c.sub)}</span></h1></header>
<p class="gf-answer">${esc(c.intro)} There are ${n} here${low.length && low.length < n ? `, ${low.length} of them under $25` : ''}.</p>
<nav class="rs-cols rs-jump" aria-label="Jump to a section">${secs.map(([h, l]) => `<a class="rs-col" href="#t-${slugOf(h)}">${esc(h)} <b>${l.length}</b></a>`).join('')}<a class="rs-col" href="/retro-store/wishlist/">Wishlist <b data-wish-count>0</b></a></nav>
${secs.map(([h, l]) => `<section class="cx-era rs-sec"><h2 class="rs-h" id="t-${slugOf(h)}">${esc(h)}</h2><ul class="rs-grid">${l.map((it, i) => card(it, 'guide', i + 1)).join('')}</ul></section>`).join('')}
<section class="rs-faq"><h2 class="rs-h">Questions</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="rs-more"><a href="/retro-store/">All ${store.items.length} gamer gifts</a></p>
<nav class="rs-byfr" aria-label="More gift pages"><h2 class="rs-h">Shop by console and type</h2><ul class="rs-byfr-l">${all.filter((o) => o.slug !== c.slug).map((o) => `<li><a href="${o.url}"><b>${esc(o.title)}</b><span>${o.items.length} ideas</span></a></li>`).join('')}${frs.slice(0, 8).map((o) => `<li><a href="${o.url}"><b>${esc(o.f)} gifts</b><span>${o.items.length} ideas</span></a></li>`).join('')}</ul></nav>
<p class="gf-note">The budget labels are a guide: prices move, so check the listing. Each button names the shop it opens, in a new tab.${US.tag || UK.tag ? ' As an Amazon Associate Gameflation earns from qualifying purchases.' : ''}${anyPaid ? ' Gameflation may earn a commission on some purchases, at no cost to you.' : ''}</p></div>`;
      const ld = { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'CollectionPage', name: c.title, url: SITE + c.url, description: c.intro, isPartOf: { '@type': 'WebSite', name: 'Gameflation', url: SITE + '/' } },
        { '@type': 'ItemList', name: c.title, numberOfItems: n, itemListElement: c.items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, ...(it.img ? { image: it.img.startsWith('/') ? SITE + it.img : it.img } : {}) })) },
        { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
      return { url: c.url, name: c.title, n, html: shell({ title: `${c.title}: ${n} ideas | Gameflation`, description: `${c.intro} ${n} ideas with photos.`, canonical: c.url, body: slim(body), jsonld: ld, scripts: `<script src="/assets/gf-store.js" defer></script>${TRACK}${UKJS}` }) };
    });
  }
  return { page, wishlist, guides, collections, count: store.items.length, recs, link, dest, ageOf, items: store.items, promo };
};
