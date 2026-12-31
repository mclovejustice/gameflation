#!/usr/bin/env node
// Theme checks (run locally, not on Netlify):  node tests/serve.js 8765 & node tests/browser-theme.js http://localhost:8765
// Dark by default, light on request, remembered everywhere, old gfMode ignored, no sideways scroll, AA contrast, wishlist kept.
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:8765';
let pass = 0; const fails = [];
const ok = (c, m) => { if (c) pass++; else fails.push(m); };
const PAGES = ['/', '/?tab=facts', '/?tab=explainer', '/?tab=consoles', '/?tab=franchises', '/?tab=byConsole', '/games/', '/games/sonic-and-knuckles-mega-drive/', '/games/the-legend-of-zelda-nes/', '/consoles/', '/consoles/snes/', '/consoles/playstation-5/', '/handhelds/', '/franchises/', '/franchises/resident-evil/', '/years/', '/years/1991/',
  '/compare/', '/compare/snes-vs-mega-drive/', '/video-game-inflation-calculator/', '/what-did-your-childhood-cost/', '/retro-store/', '/retro-store/wishlist/', '/retro-store/zelda-gifts/', '/retro-store/pokemon-gifts/', '/retro-store/sonic-gifts/', '/franchises/the-legend-of-zelda/', '/franchises/super-mario/', '/about/methodology/', '/nope/'];
const themeOf = (p) => p.evaluate(() => [document.documentElement.getAttribute('data-theme') || 'dark', getComputedStyle(document.body).backgroundColor].join(' '));
// Text whose own background is a plain colour must reach AA. Text over pictures is skipped.
const contrast = (p) => p.evaluate(() => {
  const rgb = (s) => { const m = s.match(/[\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m; };
  const lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const bad = {};
  for (const e of document.querySelectorAll('body *')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !e.offsetParent || e.closest('svg,noscript,option,.sr-only')) continue;
    const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (r.width < 4 || s.visibility === 'hidden' || Number(s.opacity) < 0.5) continue;
    let b = e, bg = null; while (b) { const x = getComputedStyle(b); if (x.backgroundImage !== 'none') { bg = null; break; } const c = rgb(x.backgroundColor); if (c[3] > 0.95) { bg = c; break; } if (b.matches('.wl-mast,.ff-rel')) break; b = b.parentElement; }
    if (!bg) continue;
    const a = lum(rgb(s.color)), z = lum(bg), k = (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05), size = parseFloat(s.fontSize), big = size >= 24 || (size >= 18.6 && Number(s.fontWeight) >= 700);
    if (k < (big ? 3 : 4.5)) bad[`${e.tagName}.${e.className} "${e.textContent.trim().slice(0, 24)}" ${s.color} on ${bg.slice(0, 3)}`] = +k.toFixed(2);
  }
  return Object.entries(bad).slice(0, 8).map((x) => x.join(' = '));
});
(async () => {
  const browser = await chromium.launch();
  const open = async (o = {}, init) => { const c = await browser.newContext({ viewport: { width: 390, height: 844 }, ...o }); if (init) await c.addInitScript(init); const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); await c.route(/^https?:\/\/(?!localhost)/, (r) => r.abort()); return p; };
  let p = await open({}, "try{if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('gfMode','smooth')}}catch(e){}");
  await p.goto(BASE + '/'); ok((await themeOf(p)) === 'dark rgb(23, 24, 25)', 'first visit is dark, old gfMode ignored: ' + await themeOf(p));
  ok(await p.getAttribute('#gfTheme', 'aria-label') === 'Switch to light mode', 'toggle names its action');
  const box = await p.locator('#gfTheme').boundingBox(), menu = await p.locator('#hamburger').boundingBox(), logo = await p.locator('.sc-logo').boundingBox();
  ok(box.width >= 44 && box.height >= 44, 'toggle is a 44px target'); ok(Math.abs(box.y + box.height / 2 - menu.y - menu.height / 2) < 4 && logo.y > box.y - 10 && logo.y < box.y + box.height, 'logo, toggle and menu share one row');
  await p.focus('#gfTheme'); await p.keyboard.press('Enter'); ok((await themeOf(p)) === 'light rgb(248, 247, 242)', 'keyboard switches to light');
  ok(await p.getAttribute('#gfTheme', 'aria-label') === 'Switch to dark mode', 'label follows the theme');
  await p.reload(); ok((await themeOf(p)).startsWith('light'), 'light survives a refresh');
  for (const u of ['/games/sonic-and-knuckles-mega-drive/', '/retro-store/', '/compare/']) { await p.goto(BASE + u); ok((await themeOf(p)).startsWith('light'), 'light carries to ' + u); }
  // Wishlist data is untouched by the theme
  await p.goto(BASE + '/retro-store/'); await p.waitForSelector('.rs-heart'); await p.locator('.rs-heart').first().click(); await p.click('#gfTheme');
  await p.goto(BASE + '/retro-store/wishlist/'); await p.waitForTimeout(300); ok(await p.locator('.wl-it').count() === 1, 'wishlist keeps its gift after a theme change'); ok((await themeOf(p)).startsWith('dark'), 'back to dark is remembered');
  ok((await contrast(p)).length === 0, 'wishlist with a gift, contrast: ' + (await contrast(p)).join(' | '));
  p = await open({}, "Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})");
  await p.goto(BASE + '/about/methodology/'); await p.click('#gfTheme'); ok((await themeOf(p)).startsWith('light') && !p.errs.length, 'works with storage blocked: ' + p.errs.join(';'));
  await browser.newContext({ javaScriptEnabled: false }).then(async (c) => { const q = await c.newPage(); await q.goto(BASE + '/games/'); ok(/1015|\d{3,}/.test(await q.innerText('h1')), 'pages read without JavaScript'); });
  for (const theme of ['dark', 'light']) {
    p = await open({}, `localStorage.setItem('gfTheme','${theme}')`);
    for (const u of PAGES) {
      await p.setViewportSize({ width: 390, height: 844 }); await p.goto(BASE + u); await p.waitForTimeout(u.includes('?') ? 500 : 120);
      const c = await contrast(p); ok(!c.length, `${theme} ${u} contrast: ${c.join(' | ')}`);
      for (const w of [320, 360, 375, 390, 430, 600, 768, 1024, 1280, 1440, 1920]) { await p.setViewportSize({ width: w, height: 850 }); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(o <= 1, `${theme} ${u} scrolls sideways at ${w}px by ${o}`); }
      ok(!p.errs.length, `${theme} ${u} errors: ${p.errs.join(';')}`); p.errs = [];
    }
    await p.context().close();
  }
  await browser.close();
  console.log(`${pass} passed, ${fails.length} failed`); fails.forEach((f) => console.log(' - ' + f)); process.exit(fails.length ? 1 : 0);
})();
