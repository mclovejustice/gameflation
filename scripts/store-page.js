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
    sword: svg('0 0 100 110', `<g stroke="${S}" stroke-width="5"><path d="M50 4l9 14v52H41V18z" fill="#E4DAF7"/><path d="M26 70h48l-6 12H32z" fill="#5A2A82"/><rect x="45" y="82" width="10" height="20" fill="#5A2A82"/></g><path d="M50 34l5 9h-10z" fill="#F7C948"/>`),
  };
  const TONE = { nintendo: ['#A31D0E', '#FFD9D2'], sega: ['#0B3F8F', '#7CC4FF'], playstation: ['#27324F', '#9DB7FF'], arcade: ['#5A4A00', '#F7C948'], any: ['#3A2A6B', '#FF8A3D'] };
  const BOOK = ['#12305E', '#5BC8F5'];
  const SECTIONS = [
    ['small', 'Gifts for gamers under $25', 'Stocking fillers, secret santa and thank-yous. Small things that land well.'],
    ['desk', 'Gamer gift ideas for the desk and game room', 'Lights, clocks and shelf pieces for the place they play.'],
    ['play', 'Gifts that play the old games again', 'Modern hardware that runs the classics without hunting down a 30-year-old console.'],
    ['books', 'Books for retro gamers', 'For the person who already owns every console.'],
    ['fans', 'Gifts for Zelda, Mario and arcade fans', 'The showpieces. For when you know exactly which series they love.'],
    ['handmade', 'Handmade retro gamer gifts on Etsy', 'Made by small sellers, often to order. Each button opens the current Etsy listings for that kind of gift.'],
  ];
  const FAQ = [
    ['What is a good gift for a retro gamer?', 'Something they can use or display rather than another game they may already own: a modern controller in a classic shape, a licensed desk light, a well-made book about the era, or a mini console that plays the originals on a modern TV.'],
    ['What can I get a gamer for under $25?', 'Cartridge coasters, a Pac-Man or Game Boy light, a Tamagotchi, a warp pipe mug or a paperback such as Console Wars are all usually in that range.'],
    ['What do you buy a gamer who has everything?', 'Go for books, wall art or a LEGO set. Collectors rarely buy those for themselves, and they do not clash with what is already on the shelf.'],
  ];
  const SHOP = { amazon: 'Amazon', etsy: 'Etsy' };
  const link = (it) => it.url || (it.shop === 'etsy' ? `https://www.etsy.com/search?q=${encodeURIComponent(it.search)}` : `https://www.amazon.com/s?k=${encodeURIComponent(it.search)}`);
  function card(it) {
    const t = it.section === 'books' ? BOOK : it.shop === 'etsy' ? ['#7A3A0C', '#FFB47A'] : TONE[it.fan] || TONE.any;
    return `<li class="rs-c" data-band="${it.band}" data-type="${esc(it.type)}" data-fr="${esc(it.franchise || '')}" data-con="${esc(it.console || '')}" data-shop="${it.shop}" style="--g:${t[0]};--a:${t[1]}"><a href="${esc(link(it))}" rel="sponsored nofollow noopener" target="_blank"><span class="rs-v"><span class="rs-band">${esc(store.bands[it.band])}</span>${GLYPH[it.glyph] || GLYPH.cart}</span><span class="rs-t"><small>${esc(it.maker)}</small><b>${esc(it.name)}</b><span class="rs-w">${esc(it.why)}</span><span class="rs-btn">See it on ${SHOP[it.shop]} <span aria-hidden="true">→</span></span></span></a></li>`;
  }
  function page() {
    const url = '/retro-store/', trail = [['Home', '/'], ['Retro store', url]];
    for (const it of store.items) {
      if (!GLYPH[it.glyph]) throw new Error('store.json: unknown glyph ' + it.glyph + ' on ' + it.id);
      if (!SHOP[it.shop]) throw new Error('store.json: unknown shop on ' + it.id);
      if (!store.bands[it.band]) throw new Error('store.json: unknown band on ' + it.id);
      if (!it.name || !it.why || !it.maker || !it.search) throw new Error('store.json: missing text on ' + it.id);
    }
    const pile = ['c-20', 'c-05', 'c-11', 'c-09'].map((id) => HW_BY[id]).filter((h) => h && h.imgCut);
    const uniq = (k) => [...new Set(store.items.map((x) => x[k]).filter(Boolean))].sort((p, q) => p.localeCompare(q));
    const count = (k, v) => store.items.filter((x) => x[k] === v).length;
    const sel = (id, label, all, k, vals, names) => `<label class="gl-f">${label}<select id="${id}"><option value="">${all}</option>${vals.map((v) => `<option value="${esc(v)}">${esc(names ? names[v] : v)} (${count(k, v)})</option>`).join('')}</select></label>`;
    for (const it of store.items) if (!it.type) throw new Error('store.json: no gift type on ' + it.id);
    const body = `${crumbs(trail)}
<div class="cx-hero"><div class="cx-hero-t"><p class="cx-kicker">Retro store · ${store.items.length} gift ideas</p>
<h1>Retro gamer gifts <span>worth giving</span></h1>
<p class="gf-answer">Gift ideas for gamers who remember blowing on the cartridge. ${store.items.length} gifts for gamers, picked by hand and sorted by budget, from coasters and desk lights to LEGO sets and handmade pieces from Etsy.</p></div><div class="cx-pile" aria-hidden="true">${pile.map((h, i) => `<img class="cx-p${i + 1}" src="${esc(h.img)}" alt="" width="${h.imgW}" height="${h.imgH}" decoding="async">`).join('')}</div></div>
<form class="gl-bar rs-bar" id="rsBar" onsubmit="return false" hidden>${sel('rsBand', 'Budget', 'Any budget', 'band', Object.keys(store.bands), store.bands)}${sel('rsType', 'Gift type', 'Every type', 'type', uniq('type'))}${sel('rsFr', 'Franchise', 'Any franchise', 'franchise', uniq('franchise'))}${sel('rsCon', 'Console', 'Any console', 'console', uniq('console'))}${sel('rsShop', 'Shop', 'Amazon and Etsy', 'shop', ['amazon', 'etsy'], SHOP)}<button type="button" class="gl-reset" id="rsReset">Clear</button></form>
<p class="gf-note" id="rsCount" aria-live="polite" hidden></p><p class="gl-none" id="rsNone" hidden>No gifts match all of those. Try clearing one filter.</p>
${SECTIONS.map(([key, h, sub]) => { const l = store.items.filter((x) => x.section === key); return `<section class="cx-era rs-sec"><h2 class="rs-h">${h}</h2><p class="rs-sub">${sub}</p><ul class="rs-grid">${l.map(card).join('')}</ul></section>`; }).join('')}
<h2>Gamer gift questions</h2>
${FAQ.map(([q, a]) => `<details class="gf-details"><summary>${esc(q)}</summary><div><p>${esc(a)}</p></div></details>`).join('')}
<p class="gf-note">The budget labels are a guide: prices move, so check the listing. Links open Amazon or Etsy in a new tab. Gameflation may earn a commission on some purchases, at no cost to you.</p>`;
    const js = `(function(){var bar=document.getElementById('rsBar');if(!bar)return;bar.hidden=false;var cnt=document.getElementById('rsCount'),none=document.getElementById('rsNone'),F={band:document.getElementById('rsBand'),type:document.getElementById('rsType'),fr:document.getElementById('rsFr'),con:document.getElementById('rsCon'),shop:document.getElementById('rsShop')},total=document.querySelectorAll('.rs-c').length;function run(push){var n=0,any=false,q=new URLSearchParams();for(var k in F){if(F[k].value){any=true;q.set(k,F[k].value)}}[].forEach.call(document.querySelectorAll('.rs-sec'),function(s){var m=0;[].forEach.call(s.querySelectorAll('.rs-c'),function(c){var on=true;for(var k in F){if(F[k].value&&c.getAttribute('data-'+k)!==F[k].value)on=false}c.hidden=!on;if(on)m++});s.hidden=!m;n+=m});cnt.hidden=!any;cnt.textContent='Showing '+n+' of '+total+' gifts';none.hidden=n>0;if(push){try{history.replaceState(null,'',location.pathname+(any?'?'+q.toString():''))}catch(e){}}}for(var k in F)F[k].addEventListener('change',function(){run(true)});document.getElementById('rsReset').addEventListener('click',function(){for(var k in F)F[k].value='';run(true)});var q=new URLSearchParams(location.search);for(var k in F){var v=q.get(k);if(v&&[].some.call(F[k].options,function(o){return o.value===v}))F[k].value=v}run(false)})();`;
    const ld = { '@context': 'https://schema.org', '@graph': [crumbsLd(trail),
      { '@type': 'ItemList', name: 'Retro gamer gifts', numberOfItems: store.items.length, itemListElement: store.items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name })) },
      { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
    return shell({ title: `Retro gamer gifts: ${store.items.length} gift ideas for gamers | Gameflation`, description: `${store.items.length} hand-picked retro gamer gifts and gamer gift ideas, sorted by budget: cartridge coasters, desk lights, mini consoles, books, a Master Sword and LEGO sets.`, canonical: url, body, jsonld: ld, scripts: `<script>${js}</script>` });
  }
  return { page, count: store.items.length };
};
