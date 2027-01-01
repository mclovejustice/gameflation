#!/usr/bin/env node
// Release checks for Dec 2026 (bug fixes + handhelds). Run against tests/serve.js:
//   node tests/serve.js 8765 &  node tests/browser-release.js http://localhost:8765
// Needs Playwright. Runs in Chromium, and in WebKit too when it is installed (BROWSERS=chromium,webkit).
// Desktop and phone sizes here are emulated viewports with touch, not real devices.
const pw = require('playwright');
const fs = require('fs');
const BASE = process.argv[2] || 'http://localhost:8765';
const SHOTS = process.env.SHOTS || '/tmp/gf-release-shots';
const ENGINES = (process.env.BROWSERS || 'chromium').split(',');
fs.mkdirSync(SHOTS, { recursive: true });
let pass = 0; const fails = [], skipped = [];
const ok = (c, m) => { if (c) pass++; else fails.push(m); };
const KID = BASE + '/what-did-your-childhood-cost/';

(async () => {
  for (const engine of ENGINES) {
    let browser;
    try { browser = await pw[engine].launch(); } catch (e) { skipped.push(`${engine}: not installed (${e.message.split('\n')[0]})`); continue; }
    const tag = (m) => `[${engine}] ${m}`;
    async function page(opts = {}, init) {
      const ctx = await browser.newContext(Object.assign({ viewport: { width: 1280, height: 900 } }, opts));
      const p = await ctx.newPage();
      p.errs = [];
      p.on('pageerror', (e) => p.errs.push(e.message));
      await p.route(/googletagmanager|fonts\.g|cdnjs/, (r) => r.abort());
      if (init) await p.addInitScript(init);
      return p;
    }
    const stored = (p) => p.evaluate(() => localStorage.getItem('gfChildhood'));
    // The picker and the details start folded; the older checks below read inside them, so open everything first.
    const unfold = (p) => p.evaluate(() => { for (const id of ['kidP0', 'kidP1', 'kidP2', 'kidEdit']) { const d = document.getElementById(id); if (d) d.open = true; } }).then(() => p.waitForTimeout(80));
    const kid = async (p, q = '') => { await p.goto(KID + q); await unfold(p); };
    const text = (p, s) => p.locator(s).innerText().catch(() => '');

    // ---------- 1. Saved collections are never overwritten by a shared link ----------
    let p = await page();
    await kid(p);
    await p.fill('#kidAdd', 'Chrono Trigger'); await p.click('#kidList button[data-id="chrono-trigger-snes"]');
    await p.fill('#kidPaid0', '25'); await p.fill('#kidYear0', '1999');
    const mine = await stored(p);
    ok(/"USD":\{"paid":"25","year":"1999"\}/.test(mine), tag('remembered $25 in 1999 saved against USD: ' + mine));
    await kid(p, '?c=USD&i=final-fantasy-vii-ps1');
    ok(/Viewing a shared collection/.test(await text(p, '#kidBanner')), tag('shared link shows the preview banner'));
    ok(await stored(p) === mine, tag('opening a shared link leaves my list untouched'));
    ok(await p.locator('#kidItems input').count() === 0 && await p.locator('#kidItems .tl-x').count() === 0, tag('preview is read-only'));
    await p.reload(); await unfold(p); ok(await stored(p) === mine, tag('refresh on a shared link leaves my list untouched'));
    await p.selectOption('#kidCur', 'JPY'); ok(await stored(p) === mine, tag('changing the preview country leaves my list untouched'));
    await p.goBack(); await p.goForward(); ok(await stored(p) === mine, tag('back/forward leave my list untouched'));
    for (const bad of ['?i=%3Cscript%3Ealert(1)%3C/script%3E', '?i=zzz-not-a-game', '?i=' + 'a,'.repeat(3000), '?c=XXX&i=,,,', '?i=chrono-trigger-snes.x']) {
      await kid(p, bad);
      ok(await stored(p) === mine, tag('malformed link leaves my list untouched: ' + bad.slice(0, 30)));
      ok(p.errs.length === 0, tag('no errors on malformed link ' + bad.slice(0, 30) + ': ' + p.errs.join(';')));
    }
    await kid(p, '?c=USD&i=final-fantasy-vii-ps1,zzz-unknown');
    ok(/1 item in the link wasn’t recognised/.test(await text(p, '#kidBanner')), tag('unknown ids are skipped and reported'));
    await p.click('[data-act="mine"]');
    ok(!/i=/.test(p.url()) && /Chrono Trigger/.test(await text(p, '#kidItems')) && await p.inputValue('#kidPaid0') === '25', tag('Back to mine shows my own list with my price'));
    // Close the page and come back
    const ctx2 = p.context(); await p.close(); p = await ctx2.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); await p.route(/googletagmanager|fonts\.g|cdnjs/, (r) => r.abort());
    await kid(p); ok(await stored(p) === mine && /Chrono Trigger/.test(await text(p, '#kidItems')), tag('closing and reopening keeps my list'));

    // Add to mine: merge by id, keep local edits, prompt on conflicts and on a different country
    await kid(p, '?c=GBP&i=chrono-trigger-snes.g,tetris-game-boy,c-11');
    await p.click('[data-act="merge"]');
    const conf = await text(p, '#kidConfirm');
    ok(/United Kingdom/.test(conf) && /no money is converted/.test(conf) && /Chrono Trigger/.test(conf), tag('merge asks about the country and the conflicting item: ' + conf.slice(0, 80)));
    await p.click('[data-act="merge-go"]');
    const merged = JSON.parse(await stored(p));
    ok(merged.cur === 'USD' && merged.rows.length === 3 && merged.rows[0].mode === 'bought' && merged.rows[0].mem.USD.paid === '25', tag('merge keeps my mode and price, adds new items: ' + JSON.stringify(merged)));
    ok(/Added 2 items/.test(await text(p, '#kidBanner')), tag('merge reports what was added'));
    // Replace mine: confirmation, backup, undo
    const before = await stored(p);
    await kid(p, '?c=GBP&i=sonic-the-hedgehog-mega-drive');
    await p.click('[data-act="replace"]');
    ok(/backup/.test(await text(p, '#kidConfirm')), tag('replace asks first and mentions the backup'));
    ok(await stored(p) === before, tag('nothing replaced before confirming'));
    await p.click('[data-act="replace-go"]');
    ok(JSON.parse(await stored(p)).rows.length === 1, tag('replace replaces after confirming'));
    await p.click('[data-act="undo"]');
    ok(JSON.parse(await stored(p)).rows.length === 3 && JSON.parse(await stored(p)).rows[0].mem.USD.paid === '25', tag('undo restores the backup with my price'));
    // Old links keep working (gift and in-the-box suffixes)
    await kid(p, '?c=USD&i=c-05,super-mario-bros-nes.b,tetris-game-boy.g,c-05');
    const old = await text(p, '#kidItems');
    ok(/Came in the box/.test(old) && /A gift/.test(old) && (await p.locator('#kidItems .tl-name').allInnerTexts()).filter((t) => /^Nintendo Entertainment System/.test(t)).length === 1, tag('old share links: modes kept, duplicates removed'));
    await p.click('[data-act="mine"]');

    // ---------- 2. Money input and markets ----------
    await p.evaluate(() => localStorage.clear()); await kid(p);
    await p.fill('#kidAdd', 'Chrono Trigger'); await p.click('#kidList button[data-id="chrono-trigger-snes"]');
    await p.fill('#kidPaid0', '25'); await p.fill('#kidYear0', '1999');
    await p.selectOption('#kidCur', 'GBP');
    ok(await p.inputValue('#kidPaid0') === '' && !/£25/.test(await text(p, '#kidItems')) && /\$25 \(1999\) for United States/.test(await text(p, '#kidItems')), tag('switching to GBP never relabels $25 as £25'));
    ok(/kept with the United States list/.test(await text(p, '#kidBanner')), tag('the reset is explained'));
    await p.selectOption('#kidCur', 'JPY'); ok(!/¥25\b/.test(await text(p, '#kidItems')), tag('JPY never shows ¥25'));
    await p.selectOption('#kidCur', 'USD'); ok(await p.inputValue('#kidPaid0') === '25' && await p.inputValue('#kidYear0') === '1999', tag('back to USD restores $25 and 1999'));
    const usd1 = await text(p, '#kidOut');
    await p.fill('#kidPaid0', '25,00'); ok(await text(p, '#kidOut') === usd1, tag('25,00 and 25 give identical totals'));
    for (const [v, re] of [['25abc', /digits only/], ['1,234', /could mean/], ['-3', /negative/], ['1.2.3', /too many/]]) {
      await p.fill('#kidPaid0', v);
      ok(re.test(await text(p, '#kidPaid0Err')) && await p.inputValue('#kidPaid0') === v && await p.getAttribute('#kidPaid0', 'aria-invalid') === 'true', tag('inline error keeps the text: ' + v));
      ok(!/\$25 in 1999/.test(await text(p, '#kidItems')), tag('stale figure cleared for ' + v));
    }
    await p.fill('#kidPaid0', '25'); await p.fill('#kidYear0', '1990');
    ok(/came out in 1995/.test(await text(p, '#kidYear0Err')), tag('impossible year (before release) rejected'));
    await p.fill('#kidYear0', '2099'); ok(/2026|later/.test(await text(p, '#kidYear0Err')), tag('future year rejected'));
    await p.fill('#kidYear0', '1999');
    // Calculator and compare
    await p.goto(BASE + '/video-game-inflation-calculator/');
    await p.selectOption('#calcCur', 'USD'); await p.selectOption('#calcYear', '1997');
    await p.fill('#calcAmount', '49.99'); const c1 = await text(p, '#calcOut');
    await p.fill('#calcAmount', '49,99'); const c2 = await text(p, '#calcOut');
    ok(c1 === c2 && /is about \$1\d\d in/.test(c1), tag('calculator: 49.99 and 49,99 identical, never 100x: ' + c1.slice(0, 60)));
    await p.fill('#calcAmount', '1,234'); ok(/could mean/.test(await text(p, '#calcAmountErr')) && !/\$104/.test(await text(p, '#calcOut')), tag('calculator: ambiguous input explained, stale result cleared'));
    await p.fill('#calcAmount', ''); ok(/Type a price/.test(await text(p, '#calcOut')) && !(await text(p, '#calcAmountErr')), tag('calculator: blank is not an error'));
    await p.fill('#calcAmount', '0'); ok(/above zero/.test(await text(p, '#calcAmountErr')), tag('calculator: zero rejected'));
    await p.selectOption('#calcCur', 'JPY'); await p.fill('#calcAmount', '5,800'); ok(/¥5,800/.test(await text(p, '#calcOut')), tag('calculator: whole yen with grouping'));
    await p.fill('#calcAmount', '5800.5'); ok(/whole numbers/.test(await text(p, '#calcAmountErr')), tag('calculator: yen decimals rejected'));
    await p.goto(BASE + '/compare/?a=c-11&b=c-14&m=USD');
    await p.fill('#cmpPay', '0'); ok(/above zero/.test(await text(p, '#cmpPayErr')) && !/Infinity|NaN/.test(await text(p, '#cmpOut')), tag('compare: zero pay never divides by zero'));
    await p.fill('#cmpPay', '18,50'); ok(/\$18\.50/.test(await text(p, '#cmpOut')), tag('compare: 18,50 read as 18.50'));
    ok(p.errs.length === 0, tag('no errors in tools: ' + p.errs.join(';')));

    // Old saved lists (no currency per price): asked, never guessed
    p = await page({}, () => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('gfChildhood', JSON.stringify({ cur: 'USD', rows: [{ id: 'chrono-trigger-snes', mode: 'bought', paid: '25', year: '1999' }] })); sessionStorage.setItem('seeded', '1'); } });
    await kid(p);
    ok(/older version/.test(await text(p, '#kidBanner')) && await p.inputValue('#kidPaid0') === '', tag('old saved prices are held back until the currency is known'));
    await p.click('[data-pending="GBP"]');
    const mig = JSON.parse(await stored(p));
    ok(mig.v === 2 && mig.rows[0].mem.GBP.paid === '25' && !mig.rows[0].mem.USD && mig.cur === 'GBP', tag('old prices filed under the chosen currency: ' + JSON.stringify(mig)));
    ok(Array.isArray(JSON.parse(await p.evaluate(() => localStorage.getItem('gfChildhoodBackup')))), tag('a backup is kept before upgrading'));
    // Storage unavailable
    p = await page({}, () => { Storage.prototype.setItem = function () { throw new Error('blocked'); }; });
    await kid(p); await p.fill('#kidAdd', 'Game Boy'); await p.click('#kidList button[data-id="c-11"]');
    ok(/isn’t letting this page save/.test(await text(p, '#kidBanner')) && /Game Boy/.test(await text(p, '#kidItems')) && p.errs.length === 0, tag('works without storage and says so'));

    // ---------- 3. Bundles and receipts ----------
    p = await page({ viewport: { width: 390, height: 844 }, isMobile: engine === 'chromium', hasTouch: true });
    await kid(p);
    await p.fill('#kidAdd', 'Tetris'); await p.click('#kidList button[data-id="tetris-game-boy"]');
    await p.selectOption('[data-mode="0"]', 'bundled');
    const lone = await text(p, '#kidOut');
    ok(/Nothing to total yet/.test(lone) && await p.locator('#kidCard').count() === 0, tag('lone boxed game: no empty total, no download or share'));
    ok(await p.locator('[data-hw="c-11"]').count() === 1 && await p.locator('[data-unbundle="0"]').count() === 1, tag('offers a compatible console or undo'));
    await p.click('[data-hw="c-11"]');
    ok(/counted once, with the console/.test(await text(p, '#kidOut')) && /\$89\.95|\$89\.99/.test(await text(p, '#kidOut')), tag('bundle counted once with its console'));
    await p.click('.tl-row:nth-child(2) .tl-x');
    ok(/Nothing to total yet/.test(await text(p, '#kidOut')), tag('removing the console suspends the boxed game again'));
    await p.click('[data-unbundle="0"]'); { // Tetris has no sourced US price yet, so undoing the bundle keeps it on the list and says so; once it has one it must count again.
      const priced = require('../data/catalogue.json').games.find((g) => g.id === 'tetris-game-boy').releases.some((x) => x.region === 'US' && x.amount != null && x.status !== 'estimated');
      const o = await text(p, '#kidOut'), li = await text(p, '#kidItems'); console.log('  after undo: ' + o.replace(/\s+/g, ' ').slice(0, 200) + ' || ' + li.replace(/\s+/g, ' ').slice(0, 160));
      ok(priced ? /My gaming childhood/.test(o) && await p.locator('#kidCard').count() === 1 : /Tetris/.test(li) && !/24\.99/.test(o + li), tag('undo puts the game back'));
    }
    await p.click('.tl-row .tl-x');
    // Not released here: excluded, and all-excluded suppresses totals
    await p.selectOption('#kidCur', 'GBP');
    await p.fill('#kidAdd', 'Chrono Trigger'); await p.click('#kidList button[data-id="chrono-trigger-snes"]');
    ok(/Not released in the UK/.test(await text(p, '#kidItems')) && /Nothing to total yet/.test(await text(p, '#kidOut')), tag('unavailable release excluded; nothing to total'));
    // Long titles and mixed generations at 320 px
    await p.setViewportSize({ width: 320, height: 700 });
    for (const id of ['c-75', 'c-11', 'the-legend-of-zelda-a-link-to-the-past-snes', 'c-45']) { await p.fill('#kidAdd', id.startsWith('c-') ? '' : 'link to the past'); await p.click(id.startsWith('c-') ? `#kidPick .kid-grid [data-id="${id}"]` : '#kidList button'); }
    await p.fill('#kidAdd', 'PlayStation 5 Digital'); await p.click('#kidList button').catch(() => {});
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, tag('long titles and mixed generations fit at 320 px'));
    await p.screenshot({ path: `${SHOTS}/${engine}-childhood-320.png`, fullPage: true });
    ok(p.errs.length === 0, tag('no errors in bundle checks: ' + p.errs.join(';')));

    // ---------- 3b. Tap to add, one list across the site ----------
    for (const w of [360, 390]) {
      p = await page({ viewport: { width: w, height: 800 }, isMobile: engine === 'chromium', hasTouch: true });
      const art = []; p.on('request', (r) => { if (/\/art\//.test(r.url())) art.push(r.url()); });
      await p.goto(KID); await p.waitForTimeout(300);
      ok(await p.locator('#kidPick details[open]').count() === 0 && /Nothing here yet/.test(await text(p, '#kidOut')) && await stored(p) === null, tag(w + ': a new visitor starts empty and folded, with nothing saved'));
      ok(art.length < 12, tag(w + ': the cover library is not loaded up front: ' + art.length));
      await p.tap('#kidP1 > summary'); await p.tap('#kidP1 [data-id="c-11"]');
      ok(/1 selected · \$\d+ today/.test(await text(p, '#kidN1')) && await p.getAttribute('#kidP1 [data-id="c-11"]', 'aria-pressed') === 'true', tag(w + ': one tap adds and ticks'));
      ok(await p.isVisible('#kidFloat'), tag(w + ': running total shows while the bill is below the screen'));
      await p.tap('#kidP1 > summary'); await p.tap('#kidP2 > summary'); await p.waitForTimeout(100);
      ok(await p.locator('.kid-g[open]').getAttribute('data-plat') === 'gb' && await p.locator('.kid-g[open] .kid-t').count() === 12, tag(w + ': the owned console opens first with 12 games'));
      await p.tap('.kid-g[open] .kid-more'); ok(await p.locator('.kid-g[open] .kid-t').count() === 36, tag(w + ': Show more adds a batch'));
      const box = await p.locator('.kid-g[open] .kid-t').first().boundingBox(); ok(box.height >= 44 && box.width >= 44, tag(w + ': tiles are big enough to tap'));
      await p.fill('#kidAdd', 'chrono trigger'); await p.tap('#kidList [data-id="chrono-trigger-snes"]');
      ok(JSON.parse(await stored(p)).rows.length === 2, tag(w + ': a game can be added from search'));
      await p.tap('#kidList [data-id="chrono-trigger-snes"]'); ok(JSON.parse(await stored(p)).rows.length === 1, tag(w + ': a second tap takes it off'));
      ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, tag(w + ': no sideways scroll'));
      await p.tap('#kidClear'); ok(JSON.parse(await stored(p)).rows.length === 0, tag(w + ': clear all')); await p.tap('#kidNote [data-act="undo"]'); ok(JSON.parse(await stored(p)).rows.length === 1, tag(w + ': clear all can be undone'));
      ok(p.errs.length === 0, tag(w + ': no errors while tapping: ' + p.errs.join(';')));
    }
    // Two tabs, one list; keyboard; a typed price survives being taken off and put back
    const t2 = await p.context().newPage(); await t2.route(/googletagmanager|fonts\.g|cdnjs/, (r) => r.abort()); await t2.goto(BASE + '/games/chrono-trigger-snes/');
    await t2.focus('a[data-kid="chrono-trigger-snes"]'); await t2.keyboard.press('Space'); await p.waitForTimeout(250);
    ok(/2 items/.test(await text(p, '#kidOut')) && await text(t2, '.gf-nav [data-kid-n]') === '2', tag('a game added in another tab by keyboard appears in the open calculator'));
    await unfold(p); await p.fill('[data-paid="1"]', '40'); await p.fill('#kidAdd', ''); await p.click('#kidShelf [data-off="chrono-trigger-snes"]'); await t2.waitForTimeout(250);
    ok(await t2.getAttribute('a[data-kid]', 'aria-pressed') === 'false', tag('taking it off in the calculator clears the button in the other tab'));
    await t2.click('a[data-kid="chrono-trigger-snes"]'); ok(JSON.parse(await stored(t2)).rows[1].mem.USD.paid === '40', tag('a remembered price comes back with the item'));

    // ---------- 4. Share card ----------
    p = await page({}, () => {
      window.__shared = []; window.__mode = 'ok';
      navigator.canShare = () => true;
      navigator.share = (d) => { window.__shared.push({ files: (d.files || []).map((f) => [f.name, f.type, f.size]), url: d.url, text: d.text }); return window.__mode === 'abort' ? Promise.reject(Object.assign(new Error('x'), { name: 'AbortError' })) : Promise.resolve(); };
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { window.__copied = t; return Promise.resolve(); } } });
    });
    await kid(p, '?add=c-11,tetris-game-boy,c-31&c=GBP');
    ok(/Added/.test(await text(p, '#kidBanner')) && !/add=/.test(p.url()), tag('?add= from a handheld page adds to my list and cleans the URL'));
    await p.fill('#kidPaid0', '69.99');
    await p.click('#kidCard'); await p.waitForTimeout(300);
    const dims = await p.evaluate(() => { const i = document.getElementById('kidCardImg'); return [i.naturalWidth, i.naturalHeight]; });
    ok(dims[0] === 1200 && dims[1] === 630, tag('landscape card 1200x630: ' + dims));
    ok(/never includes the prices or years you typed/.test(await text(p, '#kidReveal')), tag('explains what the link reveals'));
    await p.click('[data-fmt="tall"]'); await p.waitForTimeout(300);
    const dims2 = await p.evaluate(() => { const i = document.getElementById('kidCardImg'); return [i.naturalWidth, i.naturalHeight]; });
    ok(dims2[0] === 1080 && dims2[1] === 1350, tag('portrait card 1080x1350: ' + dims2));
    await p.locator('#kidShareDlg').screenshot({ path: `${SHOTS}/${engine}-share-dialog.png` });
    await p.evaluate(async () => { const i = document.getElementById('kidCardImg'); const a = document.createElement('a'); a.href = i.src; });
    fs.writeFileSync(`${SHOTS}/${engine}-card-portrait.png`, Buffer.from((await p.evaluate(() => document.getElementById('kidCardImg').src)).split(',')[1], 'base64'));
    await p.click('[data-fmt="wide"]'); await p.waitForTimeout(300);
    fs.writeFileSync(`${SHOTS}/${engine}-card-landscape.png`, Buffer.from((await p.evaluate(() => document.getElementById('kidCardImg').src)).split(',')[1], 'base64'));
    const dl = p.waitForEvent('download'); await p.click('#kidSaveCard'); const d = await dl;
    ok(/gameflation-childhood-1200x630\.png/.test(d.suggestedFilename()), tag('download gives the PNG: ' + d.suggestedFilename()));
    await p.click('#kidShareFile'); await p.waitForTimeout(150);
    const sh = await p.evaluate(() => window.__shared[0]);
    ok(sh && sh.files[0][1] === 'image/png' && sh.files[0][2] > 5000 && !/&s=/.test(sh.url), tag('native file share sends the PNG, no total in the link by default: ' + JSON.stringify(sh)));
    await p.evaluate(() => { window.__mode = 'abort'; }); await p.click('#kidShareFile'); await p.waitForTimeout(150);
    ok(/cancelled/.test(await text(p, '#kidShareMsg')), tag('cancelled share handled'));
    await p.click('#kidCopyLink'); await p.waitForTimeout(100);
    let link = await p.evaluate(() => window.__copied);
    ok(/\?c=GBP&i=c-11,tetris-game-boy,c-31$/.test(link) && !/69/.test(link), tag('copied link: items and country only: ' + link));
    await p.check('#kidShowTotal'); await p.click('#kidCopyLink'); await p.waitForTimeout(100);
    link = await p.evaluate(() => window.__copied);
    ok(/&s=1\.GBP\.\d+\.\d+\.2\.[01]\./.test(link) && !/69\.99/.test(link), tag('opt-in link carries only the public summary: ' + link));
    // The opted-in link unfurls with its own card, in raw HTML (no JavaScript)
    const raw = await (await fetch(link.replace(/^https?:\/\/[^/]+/, BASE))).text();
    const ogImg = (raw.match(/og:image" content="([^"]+)"/) || [])[1] || '';
    ok(/My childhood cost £/.test(raw) && /\/og\/childhood\.png\?s=1\.GBP/.test(ogImg), tag('raw HTML has personalised OG tags'));
    const card = await fetch(ogImg.replace(/^https?:\/\/[^/]+/, BASE));
    ok(card.status === 200 && card.headers.get('content-type') === 'image/png', tag('personalised card image serves'));
    await p.click('#kidShareClose');
    ok(p.errs.length === 0, tag('no errors in share flow: ' + p.errs.join(';')));
    // Offline: share card still draws (no external assets), receipt still downloads
    await p.context().setOffline(true);
    await p.click('#kidCard'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.getElementById('kidCardImg').naturalWidth) === 1200, tag('card draws offline'));
    await p.click('#kidShareClose');
    if (!await p.isVisible('#kidReceipt')) await p.click('#kidCard');
    const dl2 = p.waitForEvent('download', { timeout: 5000 }).catch(() => null); await p.click('#kidReceipt'); ok(!!(await dl2), tag('detailed receipt downloads offline'));
    await p.context().setOffline(false);

    // ---------- 5. Homepage search ----------
    p = await page();
    await p.goto(BASE + '/');
    await p.focus('#heroSearch'); await p.keyboard.type('PS5');
    const groups = await p.locator('#heroResults .sc-grp').allInnerTexts();
    ok(groups[0] === 'Consoles and handhelds', tag('PS5: hardware group first'));
    ok(/PlayStation 5/.test(await p.locator('#heroResults .sc-opt').first().innerText()), tag('PS5: PlayStation 5 first'));
    ok(await p.getAttribute('#heroSearch', 'aria-expanded') === 'true', tag('combobox expanded'));
    await p.keyboard.press('ArrowDown');
    ok(/hr-0/.test(await p.getAttribute('#heroSearch', 'aria-activedescendant') || ''), tag('arrow keys move the active option'));
    await Promise.all([p.waitForURL(/\/consoles\/playstation-5\/$/), p.keyboard.press('Enter')]);
    ok(true, tag('Enter opens the PlayStation 5 page'));
    await p.goto(BASE + '/'); await p.focus('#heroSearch'); await p.keyboard.type('tetris'); await p.keyboard.press('ArrowDown');
    const chosen = await p.getAttribute('#heroResults .sc-opt[aria-selected="true"]', 'href'); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
    ok(new URL(p.url()).pathname === chosen, tag('Enter opens the highlighted game, not a plain search'));
    await p.goto(BASE + '/'); await p.fill('#heroSearch', 'PlayStation 5'); await Promise.all([p.waitForURL(/playstation-5/), p.click('.sc-search button[type="submit"]')]);
    ok(/\/consoles\/playstation-5\/$/.test(p.url()), tag('FIND IT on an exact model opens it'));
    await p.goto(BASE + '/');
    for (const [q, re] of [['Switch 2', /Nintendo Switch 2/], ['Genesis', /Sega Genesis/], ['Mega Drive', /Sega Genesis/], ['FF7', /Final Fantasy VII/], ['Final Fantasy VII', /Final Fantasy VII/], ['Pokémon', /Pokémon/], ['Pokemon', /Pokémon/], ['game boy pocket', /Game Boy Pocket/]]) {
      await p.fill('#heroSearch', q);
      ok(re.test(await p.locator('#heroResults .sc-opt').first().innerText()), tag(`search "${q}" leads with ${re}`));
    }
    await p.fill('#heroSearch', 'FF7'); ok(/Game · PlayStation · 1997/.test(await text(p, '#heroResults')), tag('results show type, platform and year'));
    await p.fill('#heroSearch', 'zzqxv'); ok(/Nothing called/.test(await text(p, '#heroResults')) && /full catalogue/.test(await text(p, '#heroResults')), tag('useful no-results state'));
    await p.keyboard.press('Escape'); ok(await p.locator('#heroResults').isHidden(), tag('Escape closes the list'));
    await p.fill('#heroSearch', 'zelda'); await p.locator('#heroResults .sc-opt').last().click();
    ok((await p.inputValue('#searchInput')) === 'zelda' && (await p.locator('#gamesGrid .game-card').count()) > 0, tag('catalogue option keeps the game-only filters below'));
    ok(p.errs.length === 0, tag('no errors in hero search: ' + p.errs.join(';')));
    // Touch
    p = await page({ viewport: { width: 390, height: 844 }, isMobile: engine === 'chromium', hasTouch: true });
    await p.goto(BASE + '/'); await p.tap('#heroSearch'); await p.keyboard.type('ds lite');
    await Promise.all([p.waitForURL(/ds-lite/), p.locator('#heroResults .sc-opt').first().tap()]);
    ok(/\/handhelds\/nintendo-ds-lite\/$/.test(p.url()), tag('tapping a result opens the handheld page'));

    // ---------- 6. First screen, navigation, layout ----------
    for (const w of [320, 430, 900, 1024, 1100, 1280]) for (const u of ['/', '/?tab=facts']) { p = await page({ viewport: { width: w, height: 900 } }); await p.goto(BASE + u); await p.waitForTimeout(500);
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), tag(`${u} fits ${w}px without sideways scrolling`)); }
    for (const [w, h] of [[1280, 760], [390, 844]]) for (const mode of ['dark', 'light']) {
      p = await page({ viewport: { width: w, height: h }, hasTouch: w < 500, isMobile: w < 500 && engine === 'chromium' }, `localStorage.setItem('gfTheme','${mode}')`);
      await p.goto(BASE + '/');
      const r = await p.evaluate(() => { const b = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().bottom : 9999; }; return { search: b('.sc-search'), quick: Math.max(...[...document.querySelectorAll('.sc-quick a')].filter((a) => a.offsetParent).slice(0, 3).map((a) => a.getBoundingClientRect().bottom)), banner: b('.sc-banner') }; });
      ok(r.search <= h && r.quick <= h, tag(`search and Compare/Calculator/Childhood shortcuts in the first screen at ${w}x${h} ${mode}: ${JSON.stringify(r)}`));
      const navOk = await p.evaluate(() => { const n = document.querySelector('.sc-nav'), hb = document.getElementById('hamburger'); return (n && n.offsetParent && n.getBoundingClientRect().bottom < innerHeight) || (hb && hb.offsetParent && hb.getBoundingClientRect().bottom < innerHeight); });
      ok(navOk, tag(`navigation reachable without scrolling at ${w}x${h}`));
      await p.screenshot({ path: `${SHOTS}/${engine}-home-${w}x${h}-${mode}.png` });
    }
    // Every width, both modes, key pages: no page-wide sideways scroll, no tiny targets
    const PAGES = ['/', '/games/chrono-trigger-snes/', '/handhelds/', '/consoles/playstation-5/', '/handhelds/game-boy-pocket/', '/compare/ds-vs-psp/', '/what-did-your-childhood-cost/?c=USD&i=c-11,tetris-game-boy,chrono-trigger-snes', '/years/1995/', '/consoles/game-boy/'];
    for (const w of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440]) for (const mode of ['dark', 'light']) {
      p = await page({ viewport: { width: w, height: 800 }, hasTouch: w < 800, isMobile: w < 800 && engine === 'chromium' }, `localStorage.setItem('gfTheme','${mode}')`);
      for (const u of PAGES) {
        await p.goto(BASE + u);
        const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        ok(over <= 1, tag(`no sideways scroll ${u} at ${w}px ${mode}: ${over}`));
        const tiny = await p.evaluate(() => [...document.querySelectorAll('.gf-nav a, .sc-nav a, .sc-quick a, .share-btn, .hh-seg button, .hh-add, .kid-chip, .tl-x, .gf-years a, .sc-search button, select, input:not([type=checkbox])')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5).map((e) => (e.textContent || e.id || e.tagName).trim().slice(0, 20)));
        ok(!tiny.length, tag(`no tiny tap targets ${u} at ${w}px ${mode}: ${tiny.slice(0, 4).join('|')}`));
      }
      ok(p.errs.length === 0, tag(`no errors at ${w}px ${mode}: ${p.errs.join(';')}`));
      await p.context().close();
    }
    // Narrow game page: current section shown, scroll cue on the nav, labelled table regions
    p = await page({ viewport: { width: 360, height: 780 }, isMobile: engine === 'chromium', hasTouch: true });
    await p.goto(BASE + '/handhelds/game-boy-pocket/');
    const navState = await p.evaluate(() => { const c = document.querySelector('.gf-nav [aria-current="page"]'), n = document.querySelector('.gf-nav'); const r = c.getBoundingClientRect(); return { text: c.textContent, visible: r.left >= 0 && r.right <= innerWidth, cue: n.parentNode.classList.contains('scrolls') }; });
    ok(navState.text === 'Handhelds' && navState.visible && navState.cue, tag('narrow page: selected section visible with a scroll cue: ' + JSON.stringify(navState)));
    await p.goto(BASE + '/games/chrono-trigger-snes/');
    const reg = await p.evaluate(() => { const w = document.querySelector('.gf-table-wrap'); const th = w.querySelector('tbody th'); w.scrollLeft = 300; return { role: w.getAttribute('role'), label: w.getAttribute('aria-label'), tab: w.tabIndex, cue: w.classList.contains('scrolls'), sticky: getComputedStyle(th).position, firstVisible: th.getBoundingClientRect().left >= w.getBoundingClientRect().left - 1 }; });
    ok(reg.role === 'region' && /Launch prices by territory/.test(reg.label) && reg.tab === 0 && reg.cue && reg.sticky === 'sticky' && reg.firstVisible, tag('territory table: labelled region, scroll cue, first column kept visible: ' + JSON.stringify(reg)));
    await p.screenshot({ path: `${SHOTS}/${engine}-game-360.png` });
    // Landscape phone and 200% zoom (a 1280 px window at 200% is 640 CSS px wide)
    for (const [w, h, name] of [[844, 390, 'landscape'], [640, 380, 'zoom200'], [1366, 400, 'zoom200-wide']]) {
      p = await page({ viewport: { width: w, height: h }, deviceScaleFactor: name.startsWith('zoom') ? 2 : 1 });
      for (const u of ['/', '/handhelds/', '/what-did-your-childhood-cost/', '/games/chrono-trigger-snes/']) { await p.goto(BASE + u); ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, tag(`${name}: no sideways scroll on ${u}`)); }
      await p.goto(BASE + '/'); ok(await p.evaluate(() => document.getElementById('heroSearch').getBoundingClientRect().top < innerHeight * 1.5), tag(`${name}: search near the top`));
    }
    // Keyboard only
    p = await page();
    await p.goto(BASE + '/handhelds/');
    let found = false;
    for (let i = 0; i < 40 && !found; i++) { await p.keyboard.press('Tab'); found = await p.evaluate(() => document.activeElement && document.activeElement.dataset.m === 'GBP'); }
    ok(found, tag('keyboard reaches the country buttons'));
    await p.keyboard.press('Enter');
    const outline = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    ok(outline !== 'none', tag('visible focus on buttons'));

    // ---------- 7. Handhelds ----------
    p = await page();
    await p.goto(BASE + '/handhelds/');
    ok(await p.locator('#hhTools').isVisible(), tag('handheld tools shown with JavaScript'));
    const n0 = await p.locator('#hhGrid .hh-card').count();
    await p.click('[data-m="GBP"]');
    const gb = await p.locator('#hh-c-11 .hh-p').innerText();
    ok(/£/.test(gb) && !/\$/.test(gb), tag('GBP market relabels the Game Boy card: ' + gb));
    ok(/Not released in the UK/.test(await p.locator('#hh-c-57 .hh-p').innerText()), tag('WonderSwan: unsupported region shown, not compared'));
    await p.click('[data-s="cost"]');
    const order = await p.locator('#hhGrid .hh-card').evaluateAll((cs) => cs.map((c) => c.id));
    const lastWs = order.indexOf('hh-c-57') > order.indexOf('hh-c-11');
    ok(lastWs && /m=GBP/.test(p.url()) && /sort=cost/.test(p.url()), tag('sort by cost puts handhelds without a UK figure last; URL keeps the choice'));
    await p.click('[data-s="hours"]'); ok(/hours of work/.test(await text(p, '#hhStatus')), tag('sort by hours'));
    await p.reload(); ok(await p.getAttribute('[data-m="GBP"]', 'aria-pressed') === 'true', tag('market choice survives a reload'));
    ok(await p.locator('#hhGrid .hh-card').count() === n0, tag('no cards lost when sorting'));
    await p.click('#hh-c-11 .hh-add'); await p.waitForTimeout(150);
    ok(await p.getAttribute('#hh-c-11 .hh-add', 'aria-pressed') === 'true' && await text(p, '.gf-nav [data-kid-n]') === '1' && /handhelds/.test(p.url()), tag('adding from the handheld page stays there, ticks the button and counts it in the menu'));
    await kid(p);
    ok(/Game Boy/.test(await text(p, '#kidItems')) && (await p.inputValue('#kidCur')) === 'GBP', tag('“I had one” adds the Game Boy to my list in the chosen country'));
    // Missing images: Commons and inflationstation are unreachable here, so every photo must fall back
    await p.goto(BASE + '/handhelds/'); await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => i.loading = 'eager')); await p.waitForFunction(() => [...document.querySelectorAll('img')].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 15000 }).catch(() => {});
    const imgs = await p.evaluate(() => [...document.querySelectorAll('.hh-art img')].map((i) => ({ ok: i.complete && i.naturalWidth > 0, fb: /fallback/.test(i.src) })));
    ok(imgs.length >= 40 && imgs.every((i) => i.ok), tag(`every handheld card shows a decoded image or its fallback (${imgs.filter((i) => i.fb).length} fallbacks)`));
    await p.goto(BASE + '/?tab=consoles'); await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => i.loading = 'eager')); await p.waitForFunction(() => [...document.querySelectorAll('img')].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 15000 }).catch(() => {});
    const cimgs = await p.evaluate(() => [...document.querySelectorAll('.console-art-wrap img')].map((i) => i.complete && i.naturalWidth > 0));
    ok(cimgs.length >= 70 && cimgs.every(Boolean), tag(`consoles tab: every card image decoded or fell back (${cimgs.length})`));
    // Both themes on the handheld page
    for (const mode of ['dark', 'light']) { const q = await page({ viewport: { width: 390, height: 844 } }, `localStorage.setItem('gfTheme','${mode}')`); await q.goto(BASE + '/handhelds/'); await q.screenshot({ path: `${SHOTS}/${engine}-handhelds-390-${mode}.png` }); ok(q.errs.length === 0, tag('handhelds no errors ' + mode)); }
    // Without JavaScript the gallery is still complete and crawlable
    const nj = await page({ javaScriptEnabled: false });
    await nj.goto(BASE + '/handhelds/');
    ok(await nj.locator('#hhGrid .hh-card a.hh-link').count() === n0 && await nj.locator('#hhTools').isHidden(), tag('handheld cards are crawlable without JavaScript'));
    await nj.goto(BASE + '/consoles/playstation-5/'); ok(/PlayStation 5 price/.test(await nj.locator('h1').innerText()), tag('console page works without JavaScript'));
    // Legacy and 404
    const lg = await page(); await lg.goto(BASE + '/?game=ps1-002'); await lg.waitForTimeout(400);
    ok(/Final Fantasy VII/.test(await text(lg, '#modalTitle')), tag('legacy ?game=ps1-002 still opens FFVII'));
    const r404 = await (await page()).goto(BASE + '/handhelds/no-such-thing/'); ok(r404.status() === 404, tag('real 404'));

    await browser.close();
  }
  console.log(`${pass} passed, ${fails.length} failed${skipped.length ? ', skipped: ' + skipped.join('; ') : ''}`);
  if (fails.length) { console.log(fails.join('\n')); process.exit(1); }
})();
