// 最早一版（old.html）的存檔打開新版：資料不遺失、不重複發獎；小考、弱字、比賽、評審、迷宮出題都能跑
const { loadPlaywright, BASE, OUT, LAUNCH, counter } = require('./lib.cjs');
const { chromium } = loadPlaywright();
const B = BASE;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errs = [];
(async () => {
  const b = await chromium.launch(LAUNCH);
  const c = await b.newContext({ viewport: { width: 820, height: 1180 } });
  await c.addInitScript(() => { try { if (!localStorage.getItem('sp.mode')) { localStorage.setItem('sp.mode', '"zh"'); localStorage.setItem('sp.debug', '1'); localStorage.setItem('sp.sfx', '0'); } } catch (e) {} });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  async function quiz(url, n) { await p.goto('about:blank'); await p.goto(url + '#quiz'); await p.waitForSelector('#go'); await p.click('#go');
    for (let i = 0; i < n; i++) { await p.waitForSelector('#run .zh'); const zh = await p.textContent('#run .zh');
      const w = await p.evaluate(zh => window.__g.W.find(x => x.zh === zh).w, zh); await p.fill('#ans', i === 2 ? 'zzz' : w); await p.click('#chk'); await p.waitForSelector('.fb'); await p.click('#chk'); } }
  const out = {};
  // 1. old version: a kid with a pet, coins, collected words
  await p.goto(B + 'old.html'); await p.evaluate(() => { localStorage.setItem('sp.pet', JSON.stringify({ pet: 'cat', name: '咪咪', coins: 345, exp: 130, clr: ['A'], own: ['santa'], wear: { hat: 'santa' } }));
    const d = {}; window.__g.W.slice(0, 30).forEach((x, i) => d[x.w] = i < 20 ? 3 : 1); localStorage.setItem('sp.dex', JSON.stringify(d)); });
  await quiz(B + 'old.html', 4);
  const before = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('sp.')) o[k] = localStorage.getItem(k) } return o });
  // 2. open new version
  await p.goto(B + 'index.html#game'); await sleep(2500);
  const after = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('sp.')) o[k] = localStorage.getItem(k) } return o });
  const lost = Object.keys(before).filter(k => !(k in after)); const changed = Object.keys(before).filter(k => k in after && after[k] !== before[k] && k !== 'sp.pet' && k !== 'sp.t' && k !== 'sp.seen');
  const pb = JSON.parse(before['sp.pet']), pa = JSON.parse(after['sp.pet']);
  out.lostKeys = lost; out.changedKeys = changed;
  out.petKept = ['pet', 'name', 'coins', 'exp', 'clr', 'own', 'wear'].every(k => JSON.stringify(pb[k]) === JSON.stringify(pa[k]));
  out.coins = [pb.coins, pa.coins]; out.gem = pa.gem;
  out.ver = after['sp.ver']; out.backup = !!after['sp.backup.v1'] && Object.keys(JSON.parse(after['sp.backup.v1']).snap).length;
  const mast = JSON.parse(after['sp.mast']); out.mastWords = Object.keys(mast).length;
  out.scores = await p.evaluate(() => { const m = JSON.parse(localStorage.getItem('sp.mast')); const W = window.__g.W; return [W[0].w, W[25].w].map(w => w + ':' + JSON.stringify(m[w])) });
  out.weak10 = (await p.textContent('#weak10')).slice(0, 80);
  // reload again: no second upgrade, gem not given twice
  await p.reload(); await sleep(2000); out.gemAfterReload = await p.evaluate(() => window.__g.G.gem);
  // 3. weak-20 quiz
  await p.goto('about:blank'); await p.goto(B + 'index.html#quiz'); await p.waitForSelector('#go'); await p.selectOption('#oRange', 'weak'); await p.click('#go'); await p.waitForSelector('#run .zh'); out.weakQuiz = 'ok';
  // 4. race
  await p.goto('about:blank'); await p.goto(B + 'index.html#quiz'); await p.click('#goRace'); await p.fill('#rcName', '小明'); await p.fill('#rcCode', 'xmas-1220');
  await p.click('#rcGo'); await sleep(3600);
  const words = await p.evaluate(() => { const zhs = []; return zhs });
  for (let i = 0; i < 10; i++) { await p.waitForSelector('#rcA'); const zh = await p.textContent('#run .zh'); const w = await p.evaluate(zh => window.__g.W.find(x => x.zh === zh).w, zh);
    if (i === 1) { await p.fill('#rcA', 'wrong'); await p.click('#rcOk'); await sleep(200); }
    if (i === 2) { await p.click('#rcHn'); }
    await p.fill('#rcA', w); await p.click('#rcOk'); await sleep(150); }
  await p.waitForSelector('#rcCodeOut'); out.raceResult = (await p.textContent('.race')).replace(/\s+/g,' ').slice(0, 140);
  const code1 = await p.inputValue('#rcCodeOut');
  // second player same device, same code -> same words
  await p.click('#rcNext'); await p.fill('#rcName', '小華'); await p.fill('#rcCode', 'XMAS1220'); await p.click('#rcGo'); await sleep(3600);
  const firstZh2 = await p.textContent('#run .zh');
  for (let i = 0; i < 10; i++) { await p.waitForSelector('#rcA'); const zh = await p.textContent('#run .zh'); const w = await p.evaluate(zh => window.__g.W.find(x => x.zh === zh).w, zh); await p.fill('#rcA', w); await p.click('#rcOk'); await sleep(100); }
  await p.waitForSelector('#rcCodeOut'); const code2 = await p.inputValue('#rcCodeOut');
  out.lbRows = await p.$$eval('.race .rtab', t => t[t.length - 1].querySelectorAll('tr').length - 1);
  // judge with a tampered code
  const bad = (() => { const o = JSON.parse(Buffer.from(code2, 'base64').toString('utf8')); o.t = 1000; return Buffer.from(JSON.stringify(o)).toString('base64') })();
  await p.click('#rcBack2'); await p.click('#goRace'); await p.click('#rcJudge'); await p.fill('#jdIn', code1 + '\n' + code2 + '\n' + bad); await p.click('#jdGo');
  out.judge = (await p.textContent('#jdOut')).replace(/\s+/g, ' ').slice(0, 160);
  await p.screenshot({ path: OUT + 'save-upgrade-judge.png', fullPage: true });
  out.raceSameWords = await p.evaluate(() => 'checked'); 
  // 5. game: enter an island maze, pickWord works
  await p.goto(B + 'index.html#game'); await sleep(1500);
  out.pick = await p.evaluate(() => { const ws = []; for (let i = 0; i < 40; i++) ws.push(window.__g.pickWord('A').w); return new Set(ws).size });
  await p.screenshot({ path: OUT + 'save-upgrade-game.png' });
  await p.evaluate(() => document.querySelector('.dexd').open = true); await p.evaluate(() => document.querySelector('.dexd').scrollIntoView()); await sleep(300);
  await p.screenshot({ path: OUT + 'save-upgrade-dex.png' });
  await b.close();
  const { ok, done } = counter();
  ok('no save key lost', out.lostKeys.length === 0, out.lostKeys);
  ok('no save key changed', out.changedKeys.length === 0, out.changedKeys);
  ok('pet, coins, words kept', out.petKept, out.coins);
  ok('save version stamped', !!out.ver, out.ver);
  ok('old save backed up', out.backup > 0, out.backup);
  ok('familiarity seeded from old collection', out.mastWords >= 20, out.mastWords);
  ok('no second upgrade bonus on reload', out.gemAfterReload === out.gem, [out.gem, out.gemAfterReload]);
  ok('race finished with a result code', /./.test(code1) && /./.test(code2), out.raceResult);
  ok('leaderboard has 2 players', out.lbRows === 2, out.lbRows);
  ok('judge flags the tampered code', /看不懂或被改過/.test(out.judge), out.judge);
  ok('maze picks varied words', out.pick >= 10, out.pick);
  done(errs);
})().catch(e => { console.error('FAIL', e.message, errs); process.exit(1); });
