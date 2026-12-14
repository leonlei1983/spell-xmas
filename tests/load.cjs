// 各種存檔狀態打開每一頁都不能有錯誤（拆檔後最容易壞的是載入順序）
const { loadPlaywright, BASE, LAUNCH, counter, sleep } = require('./lib.cjs');
const { chromium } = loadPlaywright();
const V1 = { 'sp.pet': JSON.stringify({ pet: 'cat', name: '咪咪', coins: 345, exp: 130, clr: ['A'], own: ['santa'], wear: { hat: 'santa' } }), 'sp.dex': '{"avoid":3}' };
const V3 = { 'sp.ver': '3', 'sp.pet': JSON.stringify({ pet: 'fox', el: 'fire', name: '阿狐', coins: 50, clr: ['A', 'B'], won: false, pets: ['fox@fire'] }) };
const STATES = [
  ['fresh', {}, ''], ['v1 save', V1, ''], ['v3 save', V3, ''],
  ['test bank', {}, '?testbank=1'], ['mixed', { 'sp.bank': '"all"' }, '?testbank=1'],
];
(async () => {
  const { ok, done } = counter(); const all = [];
  const b = await chromium.launch(LAUNCH);
  for (const [name, seed, q] of STATES) for (const page of ['', '#quiz', '#game', '#learn']) {
    const c = await b.newContext({ viewport: { width: 820, height: 1180 } });
    await c.addInitScript(s => { try { if (!localStorage.getItem('sp.__seeded')) { localStorage.setItem('sp.__seeded', '1'); localStorage.setItem('sp.debug', '1'); localStorage.setItem('sp.sfx', '0'); for (const k in s) localStorage.setItem(k, s[k]); } } catch (e) {} }, seed);
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await p.goto(BASE + 'index.html' + q + page); await sleep(1200);
    const g = await p.evaluate(() => !!(window.__g && window.__g.W && window.__g.W.length));
    ok(`${name} ${page || 'home'}: loads, words ready`, g && !errs.length, errs);
    all.push(...errs); await c.close();
  }
  await b.close(); done([]);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
