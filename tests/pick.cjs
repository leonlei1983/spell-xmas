// 出題偏向還沒考過的字：全部題庫、單一島、小考範圍「還沒考過的字」
const { loadPlaywright, BASE, OUT, LAUNCH, counter, sleep } = require('./lib.cjs');
const { chromium } = loadPlaywright();
(async () => {
  const { ok, done } = counter();
  const b = await chromium.launch(LAUNCH);
  const c = await b.newContext({ viewport: { width: 820, height: 1180 } });
  await c.addInitScript(() => { try { if (!localStorage.getItem('sp.debug')) { localStorage.setItem('sp.debug', '1'); localStorage.setItem('sp.sfx', '0'); localStorage.setItem('sp.pet', JSON.stringify({ pet: 'cat', name: 'x' })) } } catch (e) {} });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + 'index.html#game'); await sleep(1500);
  const big = await p.evaluate(() => {
    const g = window.__g, W = g.W, m = {}; W.slice(10).forEach(x => m[x.w] = { h: [[1, 2000, 0]], t: Date.now() }); localStorage.setItem('sp.mast', JSON.stringify(m));
    const un = W.slice(0, 10).map(x => x.w); let gaps = [], last = -1, hits = 0;
    for (let i = 0; i < 60; i++) { const w = g.pickWord().w; if (un.includes(w)) { hits++; gaps.push(i - last); last = i } }
    return { hits60: hits, maxGap: Math.max(...gaps) };
  });
  ok('all words: unseen words come up often', big.hits60 >= 20, big);
  ok('all words: an unseen word at least every 3rd pick', big.maxGap <= 3, big);
  const r = await p.evaluate(() => {
    const g = window.__g, words = g.W.filter(x => x.g.split(':').pop() === 'D'), m = {};
    words.slice(4).forEach((x, i) => m[x.w] = { h: [[i % 2, 3000, 0]], t: Date.now() });
    localStorage.setItem('sp.mast', JSON.stringify(m)); localStorage.setItem('sp.t', Date.now());
    const un = words.slice(0, 4).map(x => x.w); let hits = 0, first = -1; const seq = [];
    for (let i = 0; i < 30; i++) { const w = g.pickWord('D').w; seq.push(w); if (un.includes(w)) { hits++; if (first < 0) first = i } }
    return { pool: words.length, hitsIn30: hits, firstNewAt: first, distinctNew: new Set(seq.filter(w => un.includes(w))).size };
  });
  ok('island D: first unseen word within 3 picks', r.firstNewAt >= 0 && r.firstNewAt <= 2, r);
  ok('island D: all 4 unseen words show up', r.distinctNew === 4, r);
  await p.evaluate(() => window.__g.islandMap()); await sleep(500);
  ok('island map shows new-word badge', await p.evaluate(() => /新字多/.test(document.body.textContent)));
  await p.screenshot({ path: OUT + 'pick-map.png' });
  await p.goto('about:blank'); await p.goto(BASE + 'index.html#quiz'); await sleep(1000);
  const opts = await p.evaluate(() => [...document.querySelectorAll('#oRange option')].map(o => o.textContent).join('|'));
  ok('quiz range has "not yet tested"', /還沒考過/.test(opts), opts);
  await b.close(); done(errs);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
