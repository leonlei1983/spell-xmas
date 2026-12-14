// 金幣／寶石／碎片：上方欄有圖示；賺到時圖示飛進上方欄、數字一路跳上去、最後等於存檔裡的值；在小考分頁（看不到上方欄）不飛
const { loadPlaywright, BASE, OUT, LAUNCH, counter, sleep } = require('./lib.cjs');
const { chromium } = loadPlaywright();
(async () => {
  const { ok, done } = counter();
  const b = await chromium.launch(LAUNCH);
  const c = await b.newContext({ viewport: { width: 820, height: 1180 } });
  await c.addInitScript(() => { try { if (!localStorage.getItem('sp.debug')) { localStorage.setItem('sp.debug', '1'); const d = new Date(); localStorage.setItem('sp.gemDay', JSON.stringify(d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate())); localStorage.setItem('sp.pet', JSON.stringify({ pet: 'cat', name: 'x', coins: 50, gem: 2, frag: 3 })) } } catch (e) {} });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + 'index.html#game'); await sleep(2500);
  const icons = await p.evaluate(() => ['coins', 'gem', 'frag'].map(k => !!document.querySelector(`.cur [data-ico="${k}"] svg`)));
  ok('bar has coin / gem / fragment icons', icons.every(Boolean), icons);
  const before = await p.evaluate(() => [gCoins.textContent, gGem.textContent, gFrag.textContent].join(','));
  ok('bar shows saved numbers', before === '50,2,3', before);
  await p.screenshot({ path: OUT + 'fx-0.png' });
  await p.evaluate(() => window.__g.addCoins(20, 'test'));
  await sleep(250);
  const mid = await p.evaluate(() => ({ fly: document.querySelectorAll('.flyc').length, n: +gCoins.textContent, saved: window.__g.G.coins }));
  await p.screenshot({ path: OUT + 'fx-1.png' });
  ok('coins fly toward the bar', mid.fly >= 5, mid);
  ok('saved right away, number not jumped yet', mid.saved === 70 && mid.n === 50, mid);
  const seen = new Set(); for (let i = 0; i < 25; i++) { seen.add(await p.evaluate(() => +gCoins.textContent)); await sleep(60) }
  await p.screenshot({ path: OUT + 'fx-2.png' });
  ok('number counts up in steps', [...seen].filter(v => v > 50 && v < 70).length >= 3, [...seen]);
  await sleep(1200);
  const end = await p.evaluate(() => ({ fly: document.querySelectorAll('.flyc').length, n: +gCoins.textContent }));
  ok('ends at saved value, flying icons removed', end.n === 70 && end.fly === 0, end);
  await p.evaluate(() => { window.__g.addGem(1, 'test'); window.__g.addCoins(5, 'test') }); await sleep(2500);
  const both = await p.evaluate(() => [gCoins.textContent, gGem.textContent].join(','));
  ok('gem and coins together end right', both === '75,3', both);
  await p.evaluate(() => { window.__g.addCoins(3, 'a'); window.__g.G.coins -= 10 }); await sleep(2500);
  const spent = await p.evaluate(() => +gCoins.textContent);
  ok('spending while coins fly still ends right', spent === 68, spent);
  await p.goto(BASE + 'index.html#quiz'); await sleep(1500);
  await p.evaluate(() => window.__g.addCoins(4, 'q')); await sleep(100);
  const q = await p.evaluate(() => document.querySelectorAll('.flyc').length);
  ok('no flying icons when the bar is not on screen', q === 0, q);
  await b.close(); done(errs);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
