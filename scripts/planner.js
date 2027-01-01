// Gamer Gift Planner: one main page and one page per occasion, in four languages. Text lives in data/planner/.
const PLAN = require('../src/js/gf-planner.js');
const G = require('../data/planner/gifts.json');
const LANGS = ['en', 'de', 'fr', 'es'].map((l) => require('../data/planner/' + l + '.js'));
const TODAY = { en: 'Today', de: 'Heute', fr: "Aujourd'hui", es: 'Hoy' };
const A11Y = { de: ['Hell oder dunkel', 'Nach oben', 'Pfad'], fr: ['Clair ou sombre', 'Haut de page', "Fil d'Ariane"], es: ['Claro u oscuro', 'Volver arriba', 'Ruta'] };
module.exports = ({ SITE, esc, shell, crumbs, crumbsLd, STORE }) => {
  const BY = Object.fromEntries(STORE.items.map((i) => [i.id, i])), urlOf = (L, ev) => L.base + (ev ? L.slugs[ev] + '/' : '');
  function gifts(L) {
    return G.gifts.filter((g) => !g.only || g.only.includes(L.lang)).map((g) => {
      const it = BY[g.id], t = L.g[g.id];
      if (!it || !it.img || !t) throw new Error(`planner: ${g.id} needs a store entry, a photo and ${L.lang} text`);
      const d = STORE.dest(it);
      if (!['amazon', 'etsy'].includes(d.shop)) throw new Error('planner: no button text for ' + d.shop);
      return { id: g.id, f: g.fan, k: g.kind, b: it.band, h: g.hand ? 1 : 0, n: t[0], w: t[1], i: it.img, u: d.href, s: d.shop };
    });
  }
  const pics = { mario: 1, zelda: 1, pokemon: 1, playstation: 1, sonic: 1, arcade: 1, epic: 1, any: 1 };
  const PICS = Object.fromEntries(Object.keys(pics).map((k) => [k, `/art/planner/${k}.webp`])); PICS.minecraft = BY['noble-minecraft-torch'].img;
  function page(L, ev) {
    const U = L.ui, P = L.pages[ev || 'main'], url = urlOf(L, ev), list = gifts(L), by = Object.fromEntries(list.map((g) => [g.id, g]));
    const trail = [[U.home, '/'], [U.planner, L.base], ...(ev ? [[L.ev[ev], url]] : [])];
    const langs = `<nav class="gp-langs" aria-label="${esc(U.langs)}">${LANGS.map((x) => `<a href="${urlOf(x, ev)}" hreflang="${x.lang}" lang="${x.lang}"${x === L ? ' aria-current="page"' : ''}>${x.langName}</a>`).join('')}</nav>`;
    const data = { lang: L.lang, locale: L.locale, base: url, ev: ev || null, evs: L.ev, ui: Object.assign({ todayW: TODAY[L.lang] }, U), gifts: list, free: L.free, freeRules: G.free, pics: PICS };
    const shown = G.show[ev || 'main'].map((id) => by[id]), free = G.free.filter((f) => !ev || f.ev.includes(ev)).slice(0, 6);
    const body = `${langs}${crumbs(trail)}
<div class="gp-hero"><h1>${esc(P.h1)}</h1><p class="gf-answer">${esc(P.lead)}</p></div>
<section id="gpApp" class="gp" aria-label="${esc(U.planner)}"><noscript><p>${esc(U.noJs)}</p></noscript></section>
${ev === 'fathers-day' ? '' : `<section class="gp-coupons" aria-label="${esc(U.couponsT)}"><h2>${esc(U.couponsT)}</h2><div class="gp-cg">${L.coupons.map((c) => `<p>${esc(c)}</p>`).join('')}</div><button type="button" class="gp-b gp-np" data-coupons>${esc(U.couponsB)}</button></section>`}
<section class="gp-more gp-np"><h2>${esc(U.picks)}</h2><ul class="gp-grid">${shown.map((g) => `<li><a href="${esc(g.u)}" target="_blank" rel="${g.s === 'amazon' ? 'sponsored ' : ''}noopener" data-gid="${g.id}" data-w="planner-picks"><span class="gp-p"><img src="${esc(g.i)}" alt="${esc(g.n)}" width="220" height="220" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span><b>${esc(g.n)}</b><span>${esc(g.w)}</span><em>${esc(U[g.s])}</em></a></li>`).join('')}</ul><p class="gf-note">${esc(U.disclosure)} ${esc(U.stock)}</p></section>
<section class="gp-np"><h2>${esc(U.freeH)}</h2><dl class="gp-fl">${free.map((f) => `<div><dt>${esc(L.free[f.id][0])}</dt><dd>${esc(L.free[f.id][1])}</dd></div>`).join('')}</dl></section>
<section class="gp-np"><h2>${esc(U.faq)}</h2>${P.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="gp-np"><h2>${esc(U.more)}</h2><p class="gp-evs">${G.events.filter((e) => e !== ev).map((e) => `<a href="${urlOf(L, e)}">${esc(L.ev[e])}</a>`).join('')}<a href="/retro-store/"${L.lang === 'en' ? '' : ' hreflang="en"'}>${esc(U.store)}</a></p></section>
<script type="application/json" id="gpData">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
    const ld = { '@context': 'https://schema.org', '@graph': [crumbsLd(trail), { '@type': 'WebPage', name: P.title, description: P.desc, url: SITE + url, inLanguage: L.lang }, { '@type': 'FAQPage', inLanguage: L.lang, mainEntity: P.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
    const head = LANGS.map((x) => `<link rel="alternate" hreflang="${x.lang}" href="${SITE}${urlOf(x, ev)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${SITE}${urlOf(LANGS[0], ev)}">`;
    const chrome = L.lang === 'en' ? {} : { lang: L.lang, navLinks: [[L.base, U.planner], ...G.events.map((e) => [urlOf(L, e), L.ev[e]])], foot: U.fanSite };
    const own = (h) => L.lang === 'en' ? h : [['aria-label="Main"', `aria-label="${esc(U.planner)}"`], ["l?'Switch to dark mode':'Switch to light mode'", JSON.stringify(A11Y[L.lang][0])], [/Switch to light mode(?=")/g, A11Y[L.lang][0]], [/Back to top/g, A11Y[L.lang][1]], ['aria-label="Breadcrumb"', `aria-label="${A11Y[L.lang][2]}"`]].reduce((x, [f, t]) => x.replace(f, () => t), h);
    return { url, name: P.title, lang: L.lang, html: own(shell(Object.assign({ title: P.title, description: P.desc, canonical: url, image: `${SITE}/art/planner/share-${L.lang}.jpg`, imageSize: [1200, 630], imageAlt: P.h1, body, jsonld: ld, head, scripts: '<script src="/assets/gf-planner.js" defer></script>' }, chrome))) };
  }
  return { pages: () => LANGS.flatMap((L) => [null, ...G.events].map((ev) => page(L, ev))) };
};
