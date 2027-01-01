#!/usr/bin/env node
// Browser checks (run locally, not on Netlify):  node tests/browser.js http://localhost:8765
// Needs Playwright + Chromium. Chart.js is served from node_modules if CHARTJS points at it.
const TOTAL = require('../data/expected-counts.json').games;
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.argv[2] || 'http://localhost:8765';
const SHOTS = process.env.SHOTS || '/tmp/gf-shots';
const CHARTJS = process.env.CHARTJS;
fs.mkdirSync(SHOTS, { recursive: true });
let pass = 0; const fails = [];
const ok = (c, m) => { if (c) pass++; else fails.push(m); };

(async () => {
  const browser = await chromium.launch();
  async function newPage(opts = {}) {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 1280, height: 900 } }, opts));
    const page = await ctx.newPage();
    page.errs = [];
    page.on('pageerror', (e) => page.errs.push(e.message));
    if (CHARTJS) await page.route(/cdnjs\.cloudflare\.com.*chart/, (r) => r.fulfill({ path: CHARTJS, contentType: 'application/javascript' }));
    await page.route(/googletagmanager|fonts\.g/, (r) => r.abort());
    return page;
  }
  const search = async (page, q) => { await page.fill('#searchInput', q); await page.dispatchEvent('#searchInput', 'input'); };
  const titles = (page) => page.locator('#gamesGrid .card-title').allInnerTexts();

  // Homepage, search, open, refresh, back, fresh browser
  let page = await newPage();
  await page.goto(BASE + '/'); await page.waitForSelector('#gamesGrid .game-card');
  ok((await page.locator('#gamesGrid .game-card').count()) === 36, 'homepage shows 36 favourites');
  ok(new RegExp(String(TOTAL)).test(await page.locator('#searchMeta').innerText()), 'homepage shows catalogue total');
  ok((await page.locator('#heroGames').innerText()) === String(TOTAL), 'hero count matches catalogue total');
  ok(await page.locator('#consoleFilter option[value="ps1"]').count() === 1, 'PlayStation filter on homepage');
  await search(page, 'FF7'); ok((await titles(page))[0] === 'Final Fantasy VII', 'FF7 search');
  await search(page, 'Final Fantasy 7'); ok((await titles(page))[0] === 'Final Fantasy VII', 'Final Fantasy 7 search');
  await search(page, 'Pokemon'); ok((await titles(page)).length >= 6, 'Pokemon search');
  await search(page, 'genesis'); ok((await titles(page)).length === 89, 'Genesis search');
  await search(page, 'Tetris'); const tb = await page.locator('#gamesGrid .console-badge').allInnerTexts();
  ok(tb[0].startsWith('NES') && tb[1].startsWith('Game Boy') || tb[1].startsWith('NES') && tb[0].startsWith('Game Boy'), 'Tetris NES and Game Boy distinct');
  await search(page, 'zzqx'); ok(await page.locator('.no-results .reset-btn').count() === 1, 'no-results reset button');
  await search(page, 'final fantasy'); await page.selectOption('#consoleFilter', 'ps1');
  ok((await titles(page)).every((t) => /Final Fantasy/.test(t)) && (await titles(page)).length === 4, 'search + platform filter');
  await page.locator('#gamesGrid .game-card').first().click();
  ok(/game=/.test(page.url()) && /q=final/.test(page.url()) && /platform=ps1/.test(page.url()), 'modal URL keeps search: ' + page.url());
  const link = page.url();
  await page.reload(); await page.waitForTimeout(500);
  ok(await page.locator('#modalBg.open').count() === 1, 'refresh reopens the game');
  ok((await page.inputValue('#searchInput')) === 'final fantasy' && (await page.inputValue('#consoleFilter')) === 'ps1', 'refresh keeps the search and filter');
  await page.click('.modal-close, #modalBg .close-btn, button[onclick*="closeModalBtn"]').catch(() => page.evaluate(() => closeModalBtn()));
  await page.waitForTimeout(200);
  ok(!/game=/.test(page.url()) && /q=final/.test(page.url()), 'closing returns to the search: ' + page.url());
  ok(page.errs.length === 0, 'no JS errors on homepage: ' + page.errs.join('; '));
  const fresh = await newPage(); await fresh.goto(link); await fresh.waitForTimeout(500);
  ok(await fresh.locator('#modalBg.open').count() === 1 && (await fresh.locator('#modalTitle').innerText()).length > 0, 'copied link opens in a fresh browser');

  // Sharing: capture what would be shared
  await fresh.evaluate(() => { window.__shared = null; navigator.share = (d) => { window.__shared = d; return Promise.resolve(); }; });
  await fresh.evaluate(() => shareGameById(currentModalGame.id));
  const shared = await fresh.evaluate(() => window.__shared);
  ok(shared && /\/games\/final-fantasy-[a-z]+-ps1\/$/.test(shared.url) && /launched at/.test(shared.text), 'share text + canonical link: ' + JSON.stringify(shared));

  // Old links
  for (const [u, expect] of [['/?game=ps1-002', 'Final Fantasy VII'], ['/?game=12', 'Chrono Trigger'], ['/?game=nes-001', 'Super Mario Bros.'], ['/?game=final-fantasy-vii-ps1', 'Final Fantasy VII']]) {
    const p = await newPage(); await p.goto(BASE + u); await p.waitForTimeout(500);
    ok((await p.locator('#modalTitle').innerText().catch(() => '')) === expect, `old link ${u}`);
    await p.context().close();
  }
  const pc = await newPage(); await pc.goto(BASE + '/?tab=byConsole&console=ps1'); await pc.waitForTimeout(500);
  ok(/133 of 133/.test(await pc.locator('#ps1Count').innerText()), 'console tab link ?tab=byConsole&console=ps1');
  for (const k of ['nes', 'snes', 'genesis', 'n64', 'gb', 'ps1', 'ps2', 'gc', 'gba', 'xbox', 'dc', 'saturn', 'sms', 'gg']) { await pc.evaluate((k) => switchConsole(k, document.querySelector(`.sub-tab[onclick*="'${k}'"]`)), k); await pc.waitForTimeout(150); ok((await pc.locator(`#${k}Grid .game-card:visible`).count()) > 39, 'console tab ' + k); }
  await pc.evaluate(() => sortGames('gb', 'price', document.querySelector('#consolePanel-gb .sort-btn')));
  ok(pc.errs.length === 0, 'console tabs no errors: ' + pc.errs.join('; '));
  const pf = await newPage(); await pf.goto(BASE + '/?tab=franchises&franchise=Super%20Mario'); await pf.waitForTimeout(800);
  ok(await pf.locator('#frModalBg.open').count() === 1, 'franchise link opens');
  ok(pf.errs.length === 0, 'franchise no errors: ' + pf.errs.join('; '));
  ok(!/\{\{/.test(await pf.locator('#frModalBg').innerText()), 'franchise facts have no raw tokens');
  await pf.goto(BASE + '/?tab=facts'); await pf.waitForTimeout(400);
  const factsTxt = await pf.locator('#factsTab').innerText();
  ok(!/\{\{/.test(factsTxt) && /\$129/.test(factsTxt), 'fun facts computed (NES 1990 $49.99 -> $129)');
  await pf.goto(BASE + '/?tab=explainer'); await pf.waitForTimeout(400);
  ok(/\$156/.test(await pf.locator('#exResult').innerText()) && (await pf.locator('#painList .pain-row').count()) >= 5, 'How it works figures computed');
  {
    const ch = await newPage(); await ch.goto(BASE + '/?tab=charts'); await ch.waitForURL('**/insights/');
    const open = () => ch.evaluate(() => [...document.querySelectorAll('.in-s>details[open]')].map((d) => d.parentNode.id).join());
    ok((await open()) === 'prices-over-time', 'insights: first question open, the rest closed');
    await ch.click('#prices-by-console summary'); ok((await open()).includes('prices-by-console') && ch.url().endsWith('#prices-by-console'), 'insights: a tap opens a question and puts its link in the address');
    await ch.click('#inAll'); ok((await open()).split(',').length === 14 && (await ch.locator('#inAll').innerText()) === 'Close all', 'insights: open all');
    await ch.selectOption('#inFr', 'sonic-the-hedgehog'); ok(/Sonic/.test(await ch.locator('#inFrName').innerText()) && (await ch.locator('#igFr .ig-d img, #igFr .ig-d em').count()) > 3, 'franchise picker redraws');
    const small = await ch.evaluate(() => [...document.querySelectorAll('.in-g')].filter((g) => g.getBoundingClientRect().height < 80).length); ok(small === 0, 'insights: every picture has size');
    await ch.goto(BASE + '/years/'); await ch.goto(BASE + '/insights/#hours-of-work'); await ch.waitForTimeout(300);
    ok((await open()) === 'hours-of-work' && Math.abs(await ch.evaluate(() => document.getElementById('hours-of-work').getBoundingClientRect().top)) < 40, 'insights: a link to one question opens it and lands on it');
    ok(ch.errs.length === 0, 'insights no errors: ' + ch.errs.join('; '));
    await ch.screenshot({ path: SHOTS + '/insights.png', fullPage: false });
  }
  {
    const gs = await newPage({ viewport: { width: 1280, height: 900 } }); await gs.goto(BASE + '/games/super-metroid-snes/'); await gs.waitForTimeout(400);
    const at = () => gs.evaluate(() => document.querySelector('.rs-slide .rs-grid').scrollLeft), btn = gs.locator('.rs-arr button');
    ok((await at()) === 0 && (await btn.first().isDisabled()) && !(await btn.last().isDisabled()), 'gift slider starts at the left');
    await btn.last().click(); await gs.waitForTimeout(900); ok((await at()) > 400 && !(await btn.first().isDisabled()), 'gift slider moves on: ' + await at());
    for (let i = 0; i < 6 && !(await btn.last().isDisabled()); i++) { await btn.last().click(); await gs.waitForTimeout(900); } ok(await btn.last().isDisabled(), 'gift slider stops at the end'); ok(gs.errs.length === 0, 'gift slider no errors: ' + gs.errs.join('; '));
  }
  {
    const st = await newPage({ viewport: { width: 390, height: 844 } }); await st.goto(BASE + '/retro-store/', { waitUntil: 'domcontentloaded' }); await st.waitForTimeout(500);
    ok(await st.locator('[data-surprise]').count() === 0 && await st.locator('.rs-help').count() === 1, 'store: one helper button, no Surprise me');
    const order = await st.evaluate(() => { const y = (s) => document.querySelector(s).getBoundingClientRect().top; return y('.rs-sec') < y('#hmb') && y('#hmb') < y('.rs-dd-k') && y('.rs-dd-k') < y('.rs-dd-f'); }); ok(order, 'store: gifts first, then Help me buy, then the two lists');
    ok(await st.locator('.rs-dd[open]').count() === 0, 'store: both lists start closed');
    await st.click('.rs-help'); await st.waitForTimeout(700); ok(await st.evaluate(() => document.getElementById('hmb').open && Math.abs(document.getElementById('hmb').getBoundingClientRect().top) < 60), 'store: the yellow button opens Help me buy and lands on it');
    await st.click('#hmbGo'); await st.waitForTimeout(600); ok((await st.locator('#hmbGrid .rs-c').count()) > 0, 'store: Help me buy finds gifts');
    await st.click('.hmb-o label:has(input[name="hmbB"][value="25"])'); await st.click('#hmbF [data-hmb-clear]'); await st.waitForTimeout(300); ok(await st.evaluate(() => document.getElementById('hmbOut').hidden && document.querySelector('input[name=hmbB]:checked').value === '100' && !document.querySelector('#hmbGrid .rs-c')), 'store: Clear empties Help me buy');
    ok(!(await st.locator('.rs-mbar [data-clear-all]').isVisible()), 'store: no Clear in the bar with nothing to clear');
    await st.fill('#rsQ', 'zelda mug'); await st.waitForTimeout(700); ok(await st.evaluate(() => { const f = document.getElementById('rsFlat'); return !f.hidden && f.getBoundingClientRect().top < document.getElementById('hmb').getBoundingClientRect().top; }), 'store: search results come before Help me buy');
    await st.click('.rs-mbar [data-clear-all]'); await st.waitForTimeout(600); ok(await st.evaluate(() => document.getElementById('rsFlat').hidden && !document.getElementById('rsQ').value && document.querySelector('.rs-mbar [data-clear-all]').hidden), 'store: Clear in the phone bar empties the search and filters');
    await st.goto(BASE + '/retro-store/?fr=Zelda', { waitUntil: 'domcontentloaded' }); await st.waitForTimeout(600); ok(await st.evaluate(() => { const last = [...document.querySelectorAll('.rs-sec .rs-c')].filter((c) => c.checkVisibility()).pop(); return last.getBoundingClientRect().top < document.getElementById('hmb').getBoundingClientRect().top; }), 'store: with a filter on, Help me buy follows every result');
    await st.click('.rs-mbar [data-clear-all]'); await st.waitForTimeout(500); ok(await st.evaluate(() => document.querySelector('.rs-sec').nextElementSibling.id === 'hmb'), 'store: clearing puts it back');
    ok(st.errs.length === 0, 'store no errors: ' + st.errs.join('; '));
  }
  {
    const fx = await newPage({ viewport: { width: 1280, height: 900 } }), slugs = (await (await fx.request.get(BASE + '/sitemap.xml')).text()).match(/\/franchises\/[a-z0-9-]+\//g), faults = [];
    for (const w of [1280, 1000, 390]) { await fx.setViewportSize({ width: w, height: 900 }); for (const u of slugs) { await fx.goto(BASE + u, { waitUntil: 'domcontentloaded' }); const r = await fx.evaluate(() => [[...document.querySelectorAll('.fx-chart .fx-c-bar i')].filter((e) => { const b = e.getBoundingClientRect(); return b.width < 8 || b.height < 8; }).length, [...document.querySelectorAll('.fx-chart .fx-c-name')].filter((e) => e.clientHeight && e.scrollHeight > e.clientHeight + 2).length, document.documentElement.scrollWidth - innerWidth]); if (r[0] || r[1] || r[2] > 1) faults.push(u + w + ':' + r); } }
    ok(slugs.length >= 31 && !faults.length, 'franchise charts: every bar shows and no name is cut off: ' + faults.join(' '));
  }
  // Both display modes, phone widths, no sideways scrolling
  for (const [w, h] of [[360, 780], [390, 844], [768, 1024], [1280, 900]]) {
    for (const mode of ['first', 'toggled']) {
      const p = await newPage({ viewport: { width: w, height: h } });
      await p.goto(BASE + '/?q=zelda'); await p.waitForTimeout(400);
      if (mode === 'toggled') await p.evaluate(() => gfToggleTheme());
      const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      ok(over <= 1, `no sideways scroll on homepage at ${w}px (${mode}): ${over}`);
      await p.screenshot({ path: `${SHOTS}/home-${w}-${mode}.png` });
      await p.goto(BASE + '/games/the-legend-of-zelda-nes/'); await p.waitForTimeout(300);
      if (mode === 'toggled') await p.evaluate(() => gfToggleTheme());
      const over2 = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      ok(over2 <= 1, `no sideways scroll on game page at ${w}px (${mode}): ${over2}`);
      await p.screenshot({ path: `${SHOTS}/game-${w}-${mode}.png`, fullPage: true });
      ok(p.errs.length === 0, `no errors ${w} ${mode}: ` + p.errs.join('; '));
      await p.context().close();
    }
  }
  // Missing art: block one cover and check the title card + search + share still work
  const ma = await newPage();
  await ma.route(/\/art\/ps1\/Final%20Fantasy%20VII/, (r) => r.fulfill({ status: 404, body: '' }));
  await ma.goto(BASE + '/?q=FF7'); await ma.waitForTimeout(500);
  ok(await ma.locator('#gamesGrid .game-card .title-card').count() === 1, 'missing cover shows the title card');
  await ma.locator('#gamesGrid .game-card').first().click(); await ma.waitForTimeout(200);
  ok(await ma.locator('#modalBody .title-card').count() === 1, 'missing cover in modal shows the title card');
  ok(ma.errs.length === 0, 'missing art no errors');
  // JavaScript off: useful HTML
  const nj = await newPage({ javaScriptEnabled: false });
  await nj.goto(BASE + '/'); ok(await nj.locator('noscript').count() >= 1, 'homepage has noscript links');
  const html = await nj.content();
  ok(/\/consoles\/playstation\//.test(html) && /\/games\/super-mario-bros-nes\//.test(html), 'homepage no-JS links present');
  await nj.goto(BASE + '/games/chrono-trigger-snes/');
  const txt = await nj.locator('main').innerText();
  ok(/Chrono Trigger/.test(txt) && /Not released/.test(txt) && /Not confirmed yet/.test(txt), 'game page useful without JS');
  await nj.screenshot({ path: SHOTS + '/game-nojs.png', fullPage: true });
  await nj.goto(BASE + '/consoles/playstation/'); ok((await nj.locator('.gc-grid li a').count()) === 133, 'console page lists 133 games without JS');
  // 404
  const r404 = await (await newPage()).goto(BASE + '/no-such-page/');
  ok(r404.status() === 404, '404 status for unknown URL');

  await browser.close();
  console.log(`${pass} passed, ${fails.length} failed`);
  if (fails.length) { console.log(fails.join('\n')); process.exit(1); }
})();
