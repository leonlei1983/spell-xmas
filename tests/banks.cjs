// stage 5: word banks — upgrade v3->v4, bank switching, mixed mode, separate progress, race codes, check_bank
const { loadPlaywright, REPO, BASE, OUT, TMP, LAUNCH } = require('./lib.cjs');
const { chromium } = loadPlaywright();
const B = BASE;
const { execFileSync } = require('child_process');
const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0; const errs = [];
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log('  FAIL:', name, info === undefined ? '' : JSON.stringify(info).slice(0, 400)); } };
const log = (...a) => console.log(...a);
const INIT = () => { try { if (!localStorage.getItem('sp.debug')) { localStorage.setItem('sp.mode', '"zh"'); localStorage.setItem('sp.debug', '1'); localStorage.setItem('sp.sfx', '0'); } } catch (e) {} };
const snap = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('sp.')) o[k] = localStorage.getItem(k) } return o });

(async () => {
  const b = await chromium.launch(LAUNCH);
  async function fresh(vp = { width: 820, height: 1180 }) {
    const c = await b.newContext({ viewport: vp }); await c.addInitScript(INIT);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    return { c, p };
  }
  const T = B + 'index.html?testbank=1';
  const testWords = JSON.parse(execFileSync('node', ['-e', `const w={};require('vm').runInNewContext(require('fs').readFileSync('${REPO}banks/_test.js','utf8'),{window:w});console.log(JSON.stringify(w.SP_BANKS._test.words.map(x=>x.w)))`]).toString());
  const xWords = JSON.parse(execFileSync('node', ['-e', `const w={};require('vm').runInNewContext(require('fs').readFileSync('${REPO}banks/xmas150.js','utf8'),{window:w});console.log(JSON.stringify(w.SP_BANKS.xmas150.words.map(x=>x.w)))`]).toString());
  const inT = w => testWords.includes(w), inX = w => xWords.includes(w);

  // ===== 1. v3 -> v4 upgrade =====
  log('--- 1. v3 save -> v4');
  {
    const { c, p } = await fresh();
    await p.goto(B + 'head51.html#game'); await sleep(1200);
    await p.evaluate(() => {
      localStorage.setItem('sp.pet', JSON.stringify({ pet: 'fox', el: 'fire', name: '阿狐', coins: 345, gem: 4, frag: 17, exp: 130, isl: 'C', clr: ['A', 'B', 'C'], won: false, own: ['santa'], wear: { hat: 'santa' }, full: 70, ch: 1, pets: ['fox@fire', 'koala@wind'], dexGem: [], pity: { pet: 3, pet4: 7, acc: 1, acc4: 2 }, at: Date.now() }));
      const W = window.__g.W, d = {}, m = {}; W.slice(0, 30).forEach((x, i) => { d[x.w] = i < 20 ? 3 : 1; m[x.w] = { h: [1, i % 2, 1], at: Date.now() } });
      localStorage.setItem('sp.dex', JSON.stringify(d)); localStorage.setItem('sp.mast', JSON.stringify(m)); localStorage.setItem('sp.miss', JSON.stringify(W.slice(40, 43).map(x => x.w)));
      localStorage.setItem('sp.race', JSON.stringify({ DAY1214: { t: 30000, splits: [], at: 1 } }));
    });
    await p.reload(); await sleep(800);
    const before = await snap(p);
    ok('starts as v3', before['sp.ver'] === '3', before['sp.ver']);
    await p.goto(B + 'index.html#game'); await sleep(2000);
    const after = await snap(p);
    const pb = JSON.parse(before['sp.pet']), pa = JSON.parse(after['sp.pet']);
    ok('ver is 4', after['sp.ver'] === '4', after['sp.ver']);
    ok('sp.backup.v3 exists and holds the old sp.pet', !!after['sp.backup.v3'] && JSON.parse(JSON.parse(after['sp.backup.v3']).snap['sp.pet']).clr.join() === 'A,B,C');
    ok('no key lost', Object.keys(before).every(k => k in after), Object.keys(before).filter(k => !(k in after)));
    ok('every old pet field kept as-is (clr/won/isl too)', Object.keys(pb).filter(k => !['at', 'full', 'gem'].includes(k)).every(k => JSON.stringify(pb[k]) === JSON.stringify(pa[k])), Object.keys(pb).filter(k => JSON.stringify(pb[k]) !== JSON.stringify(pa[k])));
    ok('island progress moved to bk.xmas150', JSON.stringify(pa.bk) === JSON.stringify({ xmas150: { clr: ['A', 'B', 'C'], won: false } }), pa.bk);
    ok('coins, pet, element pets intact', pa.coins === 345 && pa.pet === 'fox' && pa.el === 'fire' && pa.pets.join() === 'fox@fire,koala@wind');
    ok('familiarity, dex, miss, race untouched', ['sp.mast', 'sp.dex', 'sp.miss', 'sp.race'].every(k => after[k] === before[k]));
    const map = await p.evaluate(() => { window.__g.islandMap(); return { h: document.querySelector('#gov h3').textContent, done: [...document.querySelectorAll('#gov [data-i].done')].map(b => b.dataset.i), fin: document.querySelector('#gov [data-i="Z"]').disabled } });
    ok('island map shows 3 / 15 freed: A, B, C', map.h.includes('3 / 15') && map.done.join() === 'A,B,C' && map.fin, map);
    // idempotent: progress made in v4, then sp.ver forced back to 3 and reloaded
    await p.evaluate(() => { const g = window.__g; g.prog('xmas150').clr.push('D'); g.gsave(); localStorage.setItem('sp.ver', '3'); });
    const bk3 = (await snap(p))['sp.backup.v3'];
    await p.reload(); await sleep(1500);
    const again = await snap(p), pa2 = JSON.parse(again['sp.pet']);
    ok('re-running the upgrade keeps v4 progress, no duplicates', pa2.bk.xmas150.clr.join() === 'A,B,C,D', pa2.bk);
    ok('re-running does not overwrite sp.backup.v3', again['sp.backup.v3'] === bk3);
    ok('legacy clr still there', pa2.clr.join() === 'A,B,C');
    // a progress code made by the old version, pasted after the upgrade (sp.ver already 4)
    const code = Buffer.from(JSON.stringify({ 'sp.pet': { pet: 'cat', coins: 50, clr: ['E', 'F'], won: true } })).toString('base64');
    await p.evaluate(code => { document.getElementById('bkIn').click(); document.getElementById('bkTxt').value = code; document.getElementById('bkGo').click(); }, code);
    await p.reload(); await sleep(1500);
    const rs = await p.evaluate(() => ({ bk: window.__g.G.bk, ver: localStorage.getItem('sp.ver') }));
    ok('old progress code restored after upgrade: folded into bk.xmas150', rs.bk.xmas150.clr.join() === 'E,F' && rs.bk.xmas150.won === true && rs.ver === '4', rs);
    await c.close();
  }

  // ===== 2. switching banks =====
  log('--- 2. switching banks');
  {
    const { c, p } = await fresh();
    await p.goto(T + '#learn'); await sleep(1200);
    const m0 = await p.evaluate(() => ({ opts: [...document.querySelectorAll('#bankSel option')].map(o => o.value), cur: document.getElementById('bankSel').value }));
    ok('menu lists the batches (+ 全部混合), default = first in list', m0.opts.join() === 'xmas150,_test,all' && m0.cur === 'xmas150', m0);
    await p.selectOption('#bankSel', '_test'); await sleep(1500);
    const st = await p.evaluate(() => ({ cur: window.__g.CUR, pref: localStorage.getItem('sp.bank'), h1: document.getElementById('hTitle').textContent, title: document.title, learn: [...document.querySelectorAll('#groups .tag')].map(t => t.dataset.w), heads: [...document.querySelectorAll('#groups h2')].map(h => h.textContent), all: document.getElementById('fAll').textContent }));
    ok('choice saved in sp.bank and applied after reload', st.cur === '_test' && st.pref === '"_test"', st);
    ok('title follows the bank', st.h1 === '測試小題庫 16 單字' && st.title === st.h1, st.h1);
    ok('study page: only the test bank (16 words, 4 groups)', st.learn.length === 16 && st.learn.every(inT) && st.heads.length === 4 && st.all === '全部 16 個', st);
    await p.goto(T + '#quiz'); await sleep(800);
    const q = await p.evaluate(() => ({ opts: [...document.querySelectorAll('#oRange option')].map(o => o.value + '|' + o.textContent) }));
    ok('quiz range: 全部 16、groups are the test bank', q.opts[0] === 'all|全部 16 個' && q.opts.filter(o => o.startsWith('_test:')).length === 4 && !q.opts.some(o => o.startsWith('xmas150:')), q.opts);
    const quizW = [];
    await p.evaluate(() => { document.querySelector('#oCount [data-v="0"]').click() });
    await p.click('#go'); await sleep(300);
    const Q = await p.evaluate(() => { const zhs = []; return document.querySelector('#run .zh')?.textContent });
    ok('quiz starts', !!Q);
    const wk = await p.evaluate(() => ({ weak: window.__g.weakest(20).map(x => x.w), uns: window.__g.unseen(window.__g.W).length, W: window.__g.W.map(x => x.w) }));
    ok('最不熟的 20 個字 / 還沒考過: only this bank', wk.weak.length === 16 && wk.weak.every(inT) && wk.uns <= 16 && wk.W.every(inT), wk);
    await p.goto(T + '#game'); await sleep(1200);
    const g = await p.evaluate(() => { const g = window.__g; g.G.pet = 'cat'; g.gsave(); g.islandMap(); return { isl: [...document.querySelectorAll('#gov .isles [data-i]')].map(b => b.dataset.i + ':' + b.querySelector('b').textContent), h: document.querySelector('#gov h3').textContent, sec: document.querySelectorAll('#gov .ibank').length, dex: document.getElementById('dexN').textContent, dexW: [...document.querySelectorAll('#dexG button')].length } });
    ok('island map: 4 islands (A–D) + final, names from the bank', g.isl.join() === 'A:動物島,B:顏色,C:天氣島,D:教室,Z:最終島' && g.h.includes('0 / 4') && g.sec === 0, g);
    ok('dex: only this bank', g.dex === '已收服 0 / 16' && g.dexW === 16, g);
    // maze words come from the island's group
    const mz = await p.evaluate(() => { const g = window.__g; document.getElementById('gov').hidden = true; g.G.isl = '_test:B'; g.startIsland(); const M = g.M; const ws = Object.values(M.words).map(x => x.w); const picks = []; for (let i = 0; i < 30; i++) picks.push(g.pickWord(M.ik).w); return { isl: M.isl, ik: M.ik, scn: M.scn, ws, picks: [...new Set(picks)] } });
    ok('maze on _test:B uses slot B look and only 顏色 words', mz.isl === 'B' && mz.ik === '_test:B' && mz.scn === 'jungle' && [...mz.ws, ...mz.picks].every(w => ['purple', 'orange', 'silver', 'turquoise'].includes(w)), mz);
    // switching during a maze asks first
    let asked = 0; p.once('dialog', d => { asked++; d.dismiss() });
    await p.selectOption('#bankSel', 'xmas150'); await sleep(600);
    const stay = await p.evaluate(() => ({ cur: window.__g.CUR, sel: document.getElementById('bankSel').value, mode: window.__g.mode }));
    ok('switching during a maze asks; "cancel" keeps bank and maze', asked === 1 && stay.cur === '_test' && stay.sel === '_test' && stay.mode === 'maze', { asked, stay });
    p.once('dialog', d => { asked++; d.accept() });
    await p.selectOption('#bankSel', 'xmas150'); await sleep(1800);
    const sw = await p.evaluate(() => ({ cur: window.__g.CUR, mode: window.__g.mode, n: window.__g.W.length, hash: location.hash }));
    ok('"OK" switches and comes back home on the same tab', asked === 2 && sw.cur === 'xmas150' && sw.mode === 'home' && sw.n === 150 && sw.hash === '#game', sw);
    await c.close();
  }

  // ===== 3. mixed mode + separate progress =====
  log('--- 3. mixed mode, progress per bank');
  {
    const { c, p } = await fresh();
    await p.goto(T + '#game'); await sleep(1000);
    // free _test:A in single-bank mode through the real islandCleared
    await p.evaluate(() => localStorage.setItem('sp.bank', '"_test"')); await p.reload(); await sleep(1500);
    const one = await p.evaluate(() => { const g = window.__g; g.G.pet = 'cat'; g.G.isl = 'A'; g.startIsland(); g.islandCleared(); document.getElementById('hm').click(); return { t: g.G.bk._test, x: g.G.bk.xmas150 } });
    ok('freeing an island in _test only touches bk._test', one.t.clr.join() === 'A' && one.x.clr.length === 0, one);
    await p.evaluate(() => localStorage.setItem('sp.bank', '"xmas150"')); await p.reload(); await sleep(1500);
    const xm = await p.evaluate(() => { const g = window.__g; g.islandMap(); return { done: [...document.querySelectorAll('#gov [data-i].done')].map(b => b.dataset.i), h: document.querySelector('#gov h3').textContent } });
    ok('xmas150 map: island A still not freed', xm.done.length === 0 && xm.h.includes('0 / 15'), xm);
    await p.evaluate(() => { const g = window.__g; document.getElementById('gov').hidden = true; g.G.isl = 'C'; g.startIsland(); g.islandCleared(); document.getElementById('hm').click(); });
    await p.evaluate(() => localStorage.setItem('sp.bank', '"all"')); await p.reload(); await sleep(1500);
    const mx = await p.evaluate(() => { const g = window.__g; g.islandMap(); return { cur: g.CUR, n: g.W.length, h1: document.getElementById('hTitle').textContent, secs: [...document.querySelectorAll('#gov .ibank')].map(h => h.textContent), done: [...document.querySelectorAll('#gov [data-i].done')].map(b => b.dataset.i), ids: [...document.querySelectorAll('#gov [data-i]')].map(b => b.dataset.i), fins: [...document.querySelectorAll('#gov .fin')].map(b => b.dataset.i + ':' + b.disabled) } });
    ok('mixed: 165 distinct words (150 + 16, "advice" shared once)', mx.cur === 'all' && mx.n === 165 && mx.h1 === '拼字大賽・全部混合 165 單字', mx);
    ok('mixed map: one section per batch, each with its own islands and final island', mx.secs.length === 2 && mx.secs[0].startsWith('聖誕 150') && mx.secs[1].startsWith('測試') && mx.ids.length === 15 + 1 + 4 + 1 && mx.fins.join() === 'xmas150:Z:true,_test:Z:true', mx);
    ok('mixed map: freed islands are per batch (xmas150:C, _test:A)', mx.done.sort().join() === '_test:A,xmas150:C', mx.done);
    const learn = await p.evaluate(() => { location.hash = '#learn'; return [...document.querySelectorAll('#groups .tag')].map(t => t.dataset.w) });
    ok('mixed study page shows both batches (shared word listed once)', learn.length === 165 && learn.some(inT) && learn.some(inX) && learn.filter(w => w === 'advice').length === 1, learn.length);
    await p.evaluate(() => { location.hash = '#quiz' }); await sleep(300);
    await p.evaluate(() => { document.querySelector('#oCount [data-v="0"]').click() }); await p.selectOption('#oRange', 'all'); await p.click('#go'); await sleep(200);
    const qn = await p.evaluate(() => ({ rng: [...document.querySelectorAll('#oRange option')].map(o => o.value).filter(v => v.includes(':')).length }));
    ok('mixed quiz range lists 19 groups', qn.rng === 19, qn);
    // mixed 10-question quiz: weakest first. Make 10 test words "practised and weak", everything else fine/unseen
    const wq = await p.evaluate(() => { const g = window.__g, m = {}; for (const x of g.W) m[x.w] = { h: [1, 1, 1, 1, 1], at: Date.now() };
      const weak = g.BI._test.words.slice(0, 10).map(x => x.w); for (const w of weak) m[w] = { h: [0, 0, 1], at: Date.now() }; localStorage.setItem('sp.mast', JSON.stringify(m));
      document.getElementById('run').hidden = true; document.getElementById('setup').hidden = false; document.querySelector('#oCount [data-v="10"]').click(); document.getElementById('oRange').value = 'all'; document.getElementById('go').click();
      return { weak, zh: document.querySelector('#run .zh')?.textContent } });
    const qWords = await p.evaluate(() => { const out = []; return out });
    const firstOk = await p.evaluate(weak => { const zh = document.querySelector('#run .zh').textContent; return weak.includes(window.__g.W.find(x => x.zh === zh).w) }, wq.weak);
    ok('mixed 10-question quiz starts with the least familiar words', firstOk, wq);
    await p.evaluate(() => localStorage.removeItem('sp.mast'));
    const pool = await p.evaluate(() => { const ws = new Set(); const g = window.__g; for (let i = 0; i < 400; i++) ws.add(g.pickWord().w); return [...ws] });
    ok('mixed: questions come from both batches', pool.some(inT) && pool.some(inX), pool.length);
    // mixed: freeing all 4 test islands opens only the test final island
    const fin = await p.evaluate(() => { const g = window.__g; g.prog('_test').clr = ['A', 'B', 'C', 'D']; g.gsave(); g.islandMap(); return [...document.querySelectorAll('#gov .fin')].map(b => b.dataset.i + ':' + b.disabled) });
    ok('test final island opens on its own', fin.join() === 'xmas150:Z:true,_test:Z:false', fin);
    const fq = await p.evaluate(() => { const g = window.__g; document.getElementById('gov').hidden = true; g.G.isl = '_test:Z'; g.startIsland(); return { isl: g.M.isl, bank: g.M.bank, q: g.M.bossQ.map(x => x.w) } });
    ok('test final boss asks only test words', fq.isl === 'Z' && fq.bank === '_test' && fq.q.length === 15 && fq.q.every(inT), fq);
    await c.close();
  }

  // ===== 4. race codes =====
  log('--- 4. race codes');
  {
    const r = [];
    for (const bank of ['xmas150', '_test', 'all']) {
      const { c, p } = await fresh();
      await p.goto(T + '#quiz'); await p.evaluate(b => localStorage.setItem('sp.bank', JSON.stringify(b)), bank); await p.reload(); await sleep(1000);
      r.push(await p.evaluate(() => { const g = window.__g, w = c => (g.raceWords(c) || []).map(x => x.w).join(); return { cur: g.CUR, x: w('DAY1214'), x2: w('XMAS150/DAY1214'), t: w('_TEST/DAY1214'), t2: w('_TEST/OTHER'), a: w('ALL/DAY1214'), bad: g.raceWords('NOPE/DAY1214'), p1: g.raceParse('xmas150/day-1214', 'ALL').full, p2: g.raceParse('day1214', '_TEST').full, p3: g.raceParse('day1214', 'XMAS150').full } }));
      await p.click('#goRace'); await sleep(200);
      r[r.length - 1].ui = await p.evaluate(() => ({ full: document.getElementById('rcFull').textContent, lb: document.getElementById('rcLbC').textContent }));
      await p.fill('#rcCode', 'nope/x1'); await sleep(100);
      r[r.length - 1].uiBad = await p.evaluate(() => document.getElementById('rcFull').textContent);
      await c.close();
    }
    ok('same code -> same 10 words whatever the menu says (3 devices)', r.every(o => o.x === r[0].x && o.t === r[0].t && o.a === r[0].a) && r[0].x.split(',').length === 10);
    ok('old bare code = xmas150 (same as XMAS150/…)', r[0].x === r[0].x2 && r[0].x.split(',').every(inX));
    ok('different bank -> different words; test code uses only test words', r[0].t !== r[0].x && r[0].t.split(',').every(inT) && r[0].t !== r[0].t2);
    ok('ALL code mixes batches', r[0].a.split(',').length === 10 && r[0].a !== r[0].x);
    ok('unknown bank tag -> no words (no crash)', r.every(o => o.bad === null));
    ok('parsing: tag in code wins over menu, bare code takes the menu bank, xmas150 stored bare', r[0].p1 === 'DAY1214' && r[0].p2 === '_TEST/DAY1214' && r[0].p3 === 'DAY1214', r[0]);
    ok('race page shows the full code for the menu bank', r[0].ui.lb.startsWith('XMAS150/DAY') && r[1].ui.lb.startsWith('_TEST/DAY') && r[2].ui.lb.startsWith('ALL/DAY') && r[1].ui.full.includes('測試'), r.map(o => o.ui));
    ok('race page warns on unknown bank tag', r.every(o => o.uiBad.includes('沒有「NOPE」')), r.map(o => o.uiBad));
    // full run on the test bank + judge
    const { c, p } = await fresh();
    await p.goto(T + '#quiz'); await p.evaluate(() => localStorage.setItem('sp.bank', '"_test"')); await p.reload(); await sleep(800);
    await p.click('#goRace'); await p.fill('#rcName', '小明'); await p.fill('#rcCode', 'T1'); await p.click('#rcGo'); await sleep(3600);
    for (let i = 0; i < 10; i++) { await p.waitForSelector('#rcA'); const zh = await p.textContent('#run .zh'); const w = await p.evaluate(zh => window.__g.BI._test.words.find(x => x.zh === zh).w, zh); await p.fill('#rcA', w); await p.click('#rcOk'); await sleep(80); }
    await p.waitForSelector('#rcCodeOut'); const code = await p.inputValue('#rcCodeOut');
    const head = await p.textContent('.race .note');
    const body = JSON.parse(Buffer.from(code, 'base64').toString('utf8'));
    ok('result code carries the bank (c = _TEST/T1)', body.c === '_TEST/T1' && head.includes('_TEST/T1'), { c: body.c, head });
    await p.click('#rcBack2'); await p.click('#goRace'); await p.click('#rcJudge'); await p.fill('#jdIn', code); await p.click('#jdGo');
    ok('judge accepts it', (await p.textContent('#jdOut')).includes('比賽碼 _TEST/T1（1 人）'));
    await c.close();
  }

  // ===== 5. check_bank =====
  log('--- 5. check_bank');
  {
    const run = f => { try { execFileSync('node', [REPO + 'tools/check_bank.js', f], { stdio: 'pipe' }); return 0 } catch (e) { return e.status } };
    ok('good banks pass', run(REPO + 'banks/xmas150.js') === 0 && run(REPO + 'banks/_test.js') === 0);
    const base = fs.readFileSync(REPO + 'banks/_test.js', 'utf8');
    const bad = {
      upper: base.replace('"w":"rabbit"', '"w":"Rabbit"'),
      digit: base.replace('"w":"rabbit"', '"w":"rabbit2"'),
      dup: base.replace('"w":"turtle"', '"w":"rabbit"'),
      nogroup: base.replace('"g":"P","star":1', '"g":"X","star":1'),
      small: base.replace('"w":"kangaroo","zh":"袋鼠","pos":"n.","g":"P"', '"w":"kangaroo","zh":"袋鼠","pos":"n.","g":"Q"').replace('"w":"elephant","zh":"大象","pos":"n.","g":"P"', '"w":"elephant","zh":"大象","pos":"n.","g":"Q"'),
      nozh: base.replace('"zh":"兔子",', ''),
      many: base.replace(' P:["動物","Animals","動物島"],', ' P:["動物","Animals","動物島"],' + Array.from({ length: 12 }, (_, i) => `G${i}:["g${i}"],`).join('')),
      syntax: base.replace(']};', ']'),
      allid: base.split('_test').join('all'),
    };
    const res = {};
    for (const [k, src] of Object.entries(bad)) { const f = TMP + 'bad/_test.js'; fs.mkdirSync(TMP + 'bad', { recursive: true }); fs.writeFileSync(f, src); res[k] = run(f); }
    ok('check_bank exits 1 on every broken file', Object.values(res).every(x => x === 1), res);
  }

  log(`pass ${pass}  fail ${fail}`); log('errs', errs.slice(0, 8));
  await b.close();
  process.exit(fail || errs.length ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
