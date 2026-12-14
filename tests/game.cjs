// 第 3 階段起的主測試：存檔升級、屬性、地圖、帶誰出門、迷宮、手機版面
const { loadPlaywright, REPO, BASE, OUT, TMP, LAUNCH } = require('./lib.cjs');
const { chromium } = loadPlaywright();
const B = BASE;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errs = [];
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log('  FAIL:', name, info === undefined ? '' : JSON.stringify(info)); } };
const log = (...a) => console.log(...a);
const INIT = () => { try { if (!localStorage.getItem('sp.mode')) { localStorage.setItem('sp.mode', '"zh"'); localStorage.setItem('sp.debug', '1'); localStorage.setItem('sp.sfx', '0'); } } catch (e) {} };

(async () => {
  const b = await chromium.launch(LAUNCH);
  async function fresh(vp = { width: 820, height: 1180 }) {
    const c = await b.newContext({ viewport: vp });
    await c.addInitScript(INIT);
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    return { c, p };
  }
  const snap = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('sp.')) o[k] = localStorage.getItem(k) } return o });
  const SEED = () => {
    const g = window.__g;
    Object.assign(g.G, { pet: 'fox', el: 'fire', name: '小狐', coins: 200, gem: 3, frag: 60, pets: ['fox@fire', 'koala@wind', 'dragon@fire', 'seal@water', 'unicorn@light', 'phoenix@dark', 'dino@wind'] });
    g.gsave(); g.hud();
  };

  // ===== 1. upgrade from the stage-2 build =====
  log('--- 1. upgrade from stage 2');
  {
    const { c, p } = await fresh();
    await p.goto(B + 'stage2.html'); await sleep(2000);
    await p.evaluate(() => {
      localStorage.setItem('sp.pet', JSON.stringify({ pet: 'fox', el: 'fire', name: '阿狐', coins: 345, gem: 4, frag: 17, exp: 130, clr: ['A', 'B'], own: ['santa', 'glasses', 'bell'], wear: { hat: 'santa', face: 'glasses', neck: 'bell' }, full: 70, ch: 1, pets: ['fox@fire', 'dragon@light', 'koala@wind'], dexGem: ['fox'], pity: { pet: 3, pet4: 7, acc: 1, acc4: 2 } }));
      const d = {}; window.__g.W.slice(0, 30).forEach((x, i) => d[x.w] = i < 20 ? 3 : 1); localStorage.setItem('sp.dex', JSON.stringify(d));
      localStorage.setItem('sp.miss', JSON.stringify(window.__g.W.slice(40, 44).map(x => x.w)));
      localStorage.setItem('sp.best60', '12');
      localStorage.setItem('sp.mast', JSON.stringify({ [window.__g.W[0].w]: { h: [1, 1, 0], at: Date.now() } }));
      localStorage.setItem('sp.earn', JSON.stringify({ d: '2000-1-1', w: {}, g: {}, sum: 0 }));
    });
    await p.reload(); await sleep(800);
    const before = await snap(p);
    ok('start ver is 3', before['sp.ver'] === '3', before['sp.ver']);
    await p.goto(B + 'index.html#game'); await sleep(2500);
    const after = await snap(p);
    const lost = Object.keys(before).filter(k => !(k in after));
    const changed = Object.keys(before).filter(k => after[k] !== before[k] && !['sp.pet', 'sp.t', 'sp.seen', 'sp.gemDay', 'sp.ver'].includes(k)); /* stage 5: sp.ver 3->4 is expected */
    const pb = JSON.parse(before['sp.pet']), pa = JSON.parse(after['sp.pet']);
    ok('no lost keys', lost.length === 0, lost);
    ok('no changed keys', changed.length === 0, changed);
    ok('all old pet fields identical', Object.keys(pb).filter(k => !['at', 'full', 'gem'].includes(k)).every(k => JSON.stringify(pb[k]) === JSON.stringify(pa[k])), { pb, pa });
    ok('ver becomes 4 (word banks) and sp.backup.v3 was written', after['sp.ver'] === '4' && ('sp.backup.v3' in after)); /* stage 5: was 'ver stays 3' */
    const st = await p.evaluate(() => ({ key: window.__g.curKey(), overlay: !document.getElementById('gov').hidden, name: document.getElementById('gName').textContent }));
    ok('same pet, no popup', st.key === 'fox@fire' && !st.overlay, st);
    // old-style maze (no M.mon / bossEl): plays without errors
    const old = await p.evaluate(async () => {
      const g = window.__g; g.G.isl = 'C'; g.startIsland();
      const M = g.M; delete M.mon; delete M.bossEl; g.D && g.D.grp && 0;
      const k = Object.keys(M.things).find(k => M.things[k] === 'm' || M.things[k] === 'M');
      M.steps = 3; g.challenge(M.things[k], k);
      return { has: !!document.querySelector('#gA'), elrow: !!document.querySelector('#gov .elrow') };
    });
    ok('old maze without element data still shows a question, no element row', old.has && !old.elrow, old);
    await p.evaluate(() => { try { window.__g.build3d && 0 } catch (e) {} });
    const oldKey = await p.evaluate(async () => { const g = window.__g; const im = g.sticker('monster|d0663a', false); if (!im.complete) await new Promise(r => { im.onload = r; im.onerror = r }); const im2 = g.sticker('monster2|d0663a', false); if (!im2.complete) await new Promise(r => { im2.onload = r; im2.onerror = r }); return [im.naturalWidth, im2.naturalWidth] });
    ok('old monster|hex keys still draw', oldKey[0] > 0 && oldKey[1] > 0, oldKey);
    await p.screenshot({ path: OUT + 'upgraded-from-v3.png' });
    await c.close();
  }

  // ===== 2. counter table =====
  log('--- 2. counter table');
  const { c: c2, p } = await fresh();
  await p.goto(B + 'index.html#game'); await sleep(1500);
  await p.evaluate(SEED);
  const tbl = await p.evaluate(() => { const g = window.__g, E = ['fire', 'water', 'wind', 'thunder', 'earth', 'dark', 'light', ''], r = []; for (const a of E) for (const b of E) r.push([a, b, g.beats(a, b)]); return r });
  const WIN = new Set(['fire>wind', 'wind>earth', 'earth>thunder', 'thunder>water', 'water>fire', 'light>dark', 'dark>light']);
  const badT = tbl.filter(([a, b, r]) => r !== WIN.has(a + '>' + b));
  ok('8x8 (7 elements + plain) all combinations right', tbl.length === 64 && badT.length === 0, badT);
  ok('7 winning pairs exactly', tbl.filter(x => x[2]).length === 7);

  // ===== 3. coins + step bonus =====
  log('--- 3. advantage bonus');
  async function fight(el, mel, shape = 'monster', island = 'D') {
    await p.evaluate(([el, island]) => { const g = window.__g; localStorage.removeItem('sp.earn'); g.G.el = el; g.G.pet = 'fox'; g.G.coins = 0; g.G.isl = island; g.startIsland(); }, [el, island]);
    const info = await p.evaluate(([mel, shape]) => { const g = window.__g, M = g.M; const k = Object.keys(M.things).find(k => M.things[k] === 'm'); M.mon[k] = { sh: shape, el: mel }; M.steps = 3; g.hud(); g.challenge('m', k); return { k, w: M.words[k].w, row: (document.querySelector('#gov .elrow') || {}).textContent || '' } }, [mel, shape]);
    await p.fill('#gA', info.w); await sleep(520); await p.press('#gA', 'Enter'); await sleep(200);
    const res = await p.evaluate(() => ({ coins: window.__g.G.coins, steps: window.__g.M.steps, note: [...document.querySelectorAll('#gov .note.adv')].map(x => x.textContent).join('|') }));
    await p.evaluate(() => { const o = document.getElementById('gov'); o.hidden = true; o.innerHTML = ''; });
    return { ...info, ...res };
  }
  const rAdv = await fight('fire', 'wind'), rBad = await fight('wind', 'fire'), rPlain = await fight('', 'wind'), rSame = await fight('fire', 'fire');
  const mulOf = await p.evaluate(() => { const g = window.__g; localStorage.removeItem('sp.earn'); const w = g.W[0]; const a = g.reward(w, 3, { weak: false }); localStorage.removeItem('sp.earn'); const b = g.reward(w, 3, { weak: false, el: true }); localStorage.removeItem('sp.earn'); return [a, b] });
  ok('plain pet coins > 0', rPlain.coins > 0, rPlain);
  ok('advantage: coins x1.5 vs plain', rAdv.coins === Math.round(rPlain.coins / 3 * 3 * 1.5) || Math.abs(rAdv.coins - rPlain.coins * 1.5) <= 1, [rAdv.coins, rPlain.coins]);
  ok('advantage: steps +1', rAdv.steps === 4 && rPlain.steps === 3, [rAdv.steps, rPlain.steps]);
  ok('countered (wind pet vs fire monster): same as plain', rBad.coins === rPlain.coins && rBad.steps === 3, [rBad.coins, rBad.steps]);
  ok('same element: same as plain', rSame.coins === rPlain.coins && rSame.steps === 3);
  ok('plain-colour pet unaffected', rPlain.steps === 3 && rPlain.note === '');
  ok('advantage note shown', /剋制/.test(rAdv.note) && /1\.5/.test(rAdv.note), rAdv.note);
  ok('question shows monster element + hint', /風屬性/.test(rAdv.row) && /火屬性剋制牠/.test(rAdv.row) && /1\.5/.test(rAdv.row), rAdv.row);
  ok('no hint when not countering', /火屬性/.test(rBad.row) && !/剋制牠/.test(rBad.row), rBad.row);
  ok('reward(): el option multiplies by 1.5 after the 3x cap', mulOf[1].n === Math.round(3 * (mulOf[0].n / 3) * 1.5) || Math.abs(mulOf[1].n - mulOf[0].n * 1.5) <= 1, mulOf);
  // boss: coins boost on a non-final hit, no step change
  const boss = await p.evaluate(() => {
    const g = window.__g; localStorage.removeItem('sp.earn'); g.G.el = 'fire'; g.G.coins = 0; g.G.isl = 'D'; g.startIsland(); const M = g.M;
    M.awake = true; M.bossEl = 'wind'; M.bossQ = g.W.slice(0, 3); M.boss = 3; M.steps = 0; g.challenge('b');
    return { w: M.bossQ[0].w, row: document.querySelector('#gov .elrow').textContent };
  });
  ok('boss question shows element + hint', /風屬性的島主/.test(boss.row) && /剋制牠/.test(boss.row), boss.row);
  await p.fill('#gA', boss.w); await sleep(520); await p.press('#gA', 'Enter'); await sleep(200);
  const bossRes = await p.evaluate(() => ({ coins: window.__g.G.coins, steps: window.__g.M.steps }));
  ok('boss hit with advantage pays more (2 base x1.5 x1.5 new group = 5)', bossRes.coins >= 4 && bossRes.steps === 0, bossRes);
  await p.screenshot({ path: OUT + 'challenge-adv.png' });
  await p.evaluate(() => { const o = document.getElementById('gov'); o.hidden = true; o.innerHTML = ''; });
  // screenshot of a countering monster question (monster)
  await p.evaluate(() => { const g = window.__g; g.G.el = 'fire'; g.G.isl = 'D'; g.startIsland(); const M = g.M; const k = Object.keys(M.things).find(k => M.things[k] === 'm'); M.mon[k] = { sh: 'mPump', el: 'wind' }; M.steps = 3; g.challenge('m', k); });
  await sleep(300); await p.screenshot({ path: OUT + 'challenge-adv-monster.png' });
  await p.evaluate(() => { const o = document.getElementById('gov'); o.hidden = true; o.innerHTML = ''; });

  // ===== 4. distribution =====
  log('--- 4. island distribution');
  const dist = await p.evaluate(() => {
    const g = window.__g, out = {};
    for (const isl of Object.keys(g.ISLE)) {
      g.G.isl = isl; const prim = g.ISLE_EL[isl] || [], cnt = {}, shapes = {}; let n = 0, inP = 0; const bosses = {};
      for (let i = 0; i < 200; i++) {
        g.newMaze(); const M = g.M;
        for (const k of Object.keys(M.mon)) { const m = M.mon[k]; n++; cnt[m.el] = (cnt[m.el] || 0) + 1; shapes[m.sh] = (shapes[m.sh] || 0) + 1; if (prim.includes(m.el)) inP++; if (M.things[k] !== 'm' && M.things[k] !== 'M') throw new Error('mon on non-monster'); }
        for (const k of Object.keys(M.things)) if ((M.things[k] === 'm' || M.things[k] === 'M') && !M.mon[k]) throw new Error('monster w/o mon');
        bosses[M.bossEl] = (bosses[M.bossEl] || 0) + 1;
      }
      out[isl] = { n, frac: inP / n, cnt, shapes, bosses, prim };
    }
    return out;
  });
  for (const [isl, d] of Object.entries(dist)) {
    if (isl !== 'Z') {
      ok(`island ${isl}: primary share ~70-80% (${(d.frac * 100).toFixed(0)}%, n=${d.n})`, d.frac > .66 && d.frac < .86, d.frac);
      ok(`island ${isl}: boss element = first primary`, Object.keys(d.bosses).length === 1 && d.bosses[d.prim[0]] === 200, d.bosses);
      ok(`island ${isl}: 2-3 shapes`, Object.keys(d.shapes).length >= 2 && Object.keys(d.shapes).length <= 3 && Object.keys(d.shapes).every(s => ['monster', 'monster2', 'mSnow', 'mPump', 'mYarn', 'mCookie'].includes(s)), d.shapes);
    } else {
      ok('final island: all 7 elements, each 9-20%', Object.keys(d.cnt).length === 7 && Object.values(d.cnt).every(v => v / d.n > .09 && v / d.n < .2), d.cnt);
      ok('final boss is light or dark (both occur)', Object.keys(d.bosses).sort().join() === 'dark,light', d.bosses);
      ok('final island uses all 6 shapes', Object.keys(d.shapes).length === 6, d.shapes);
    }
  }
  const prims = await p.evaluate(() => Object.keys(window.__g.ISLE).filter(k => k !== 'Z').every(k => { const a = window.__g.ISLE_EL[k]; return a.length >= 1 && a.length <= 2 }));
  ok('every island has 1-2 primary elements', prims);

  // ===== 5. drawing =====
  log('--- 5. drawing');
  const draw = await p.evaluate(async () => {
    const g = window.__g, keys = [];
    for (const s of g.MON_ALL) for (const e of ['', ...g.EL_ALL]) for (const sh of [0, 1]) { keys.push([s + (e ? '@' + e : ''), sh]); keys.push([s + (e ? '@' + e : '') + '+hat:mcrown', sh]); }
    for (const e of ['', ...g.EL_ALL]) for (const sh of [0, 1]) { keys.push(['boss' + (e ? '@' + e : '') + '|1c1530|ffd94a+fx:aura', sh]); keys.push([g.bossKey('D', e), sh]); }
    keys.push(['monster|d0663a', 0], ['monster2|d0663a', 0], ['boss|2f8f6b|ffd94a', 0]);
    const fails = [];
    await Promise.all(keys.map(([k, s]) => new Promise(r => { const im = new Image(); im.onload = () => { if (!im.naturalWidth) fails.push(k); r() }; im.onerror = () => { fails.push(k + (s ? '(shut)' : '')); r() }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(g.PET_SVG(k, s)); })));
    const icons = g.EL_ALL.every(e => g.PET_SVG.icon(e).includes('<svg'));
    return { n: keys.length, fails, icons };
  });
  ok(`all ${draw.n} monster/boss key combinations draw (0 failed)`, draw.fails.length === 0, draw.fails.slice(0, 5));
  ok('element icons exist for 7 elements', draw.icons);
  // ===== 6. bring-pet flow =====
  log('--- 6. bring-pet flow');
  await p.evaluate(() => { const g = window.__g; g.G.pet = 'cat'; g.G.el = ''; g.G.isl = ''; g.gsave(); const o = document.getElementById('gov'); o.hidden = true; o.innerHTML = ''; g.G.pets = ['fox@fire', 'koala@wind', 'dragon@fire', 'seal@water', 'unicorn@light', 'phoenix@dark', 'dino@wind']; g.hud(); });
  await p.evaluate(() => { window.__g.islandMap(); });
  await sleep(500);
  ok('island map shows element icons on every island card', await p.evaluate(() => [...document.querySelectorAll('#gov [data-i]:not(.fin)')].every(b => b.querySelector('.eli svg'))));
  ok('island map shows counter chart', await p.evaluate(() => !!document.querySelector('#gov .elchart')));
  await p.screenshot({ path: OUT + 'island-map.png' });
  await p.click('[data-i="D"]'); await sleep(900);
  const bp = await p.evaluate(() => ({ title: document.querySelector('#gov h3').textContent, recs: [...document.querySelectorAll('#gov [data-k]')].filter(b => b.querySelector('.rec')).map(b => b.dataset.k), all: [...document.querySelectorAll('#gov [data-k]')].map(b => b.dataset.k), btn: document.getElementById('bGo').textContent, chart: !!document.querySelector('#gov .elchart') }));
  ok('"帶誰出門？" window appears', bp.title === '帶誰出門？', bp.title);
  ok('lists the 5 plain pets + owned element pets', ['slime', 'cat', 'dog', 'bunny', 'penguin'].every(k => bp.all.includes(k)) && ['fox@fire', 'koala@wind', 'dragon@fire', 'seal@water', 'unicorn@light', 'phoenix@dark', 'dino@wind'].every(k => bp.all.includes(k)) && bp.all.length === 12, bp.all);
  // forest island D: wind, earth -> counters: fire (beats wind), wind (beats earth)
  ok('recommended = pets that counter wind/earth (fire, wind), exactly', bp.recs.sort().join() === ['dino@wind', 'dragon@fire', 'fox@fire', 'koala@wind'].sort().join(), bp.recs);
  ok('recommended come first', await p.evaluate(() => { const l = [...document.querySelectorAll('#gov [data-k]')]; const last = l.map(b => !!b.querySelector('.rec')).lastIndexOf(true); return l.slice(0, last + 1).every(b => b.querySelector('.rec')) }));
  ok('has the chart and the keep-current button', bp.chart && bp.btn === '就帶現在這隻', bp);
  await p.screenshot({ path: OUT + 'bring-pet.png' });
  await p.click('[data-k="fox@fire"]');
  ok('selecting updates the button label', (await p.textContent('#bGo')) === '帶這隻出發');
  await p.click('#bGo'); await sleep(1500);
  const after1 = await p.evaluate(() => ({ pet: window.__g.G.pet, el: window.__g.G.el, mode: window.__g.mode, isl: window.__g.M && window.__g.M.isl, key: window.__g.curKey(), ov: !document.getElementById('gov').hidden, persisted: JSON.parse(localStorage.getItem('sp.pet')).el }));
  ok('after choosing fox@fire: G.pet/G.el changed, maze started', after1.pet === 'fox' && after1.el === 'fire' && after1.mode === 'maze' && after1.isl === 'D' && !after1.ov && after1.persisted === 'fire', after1);
  // keep current
  await p.evaluate(() => { const g = window.__g; g.G.pet = 'cat'; g.G.el = ''; g.gsave(); g.G.isl = ''; g.startIsland(); document.getElementById('gHome').click(); g.islandMap(); });
  await sleep(400); await p.click('[data-i="C"]'); await sleep(700);
  await p.click('#bGo'); await sleep(1200);
  const after2 = await p.evaluate(() => ({ pet: window.__g.G.pet, el: window.__g.G.el, mode: window.__g.mode, isl: window.__g.M.isl }));
  ok('"就帶現在這隻" keeps the pet and starts the maze', after2.pet === 'cat' && after2.el === '' && after2.mode === 'maze' && after2.isl === 'C', after2);
  // back button + final island has no recommendation
  await p.evaluate(() => { const g = window.__g; document.getElementById('gHome').click(); g.G.bk.xmas150.clr = 'ABCDEFGHIJKLMNO'.split(''); g.islandMap(); /* stage 5: was g.G.clr */ });
  await sleep(400); await p.click('[data-i="Z"]'); await sleep(700);
  ok('final island: no recommendations', await p.evaluate(() => !document.querySelector('#gov .rec')));
  await p.click('#bX'); await sleep(300);
  ok('"回島嶼地圖" returns to the map', await p.evaluate(() => !!document.querySelector('#gov [data-i="A"]')));
  await p.evaluate(() => { const g = window.__g; g.G.bk.xmas150.clr = []; g.gsave(); /* stage 5: was g.G.clr */ const o = document.getElementById('gov'); o.hidden = true; o.innerHTML = '' });

  // maze screenshot with element monsters (real build; Z island = random elements and all shapes)
  const mz = await p.evaluate(() => {
    const g = window.__g; g.G.el = 'fire'; g.G.isl = 'Z'; g.startIsland(); const M = g.M;
    const ks = Object.keys(M.things).filter(k => M.things[k] === 'm' || M.things[k] === 'M');
    const pts = ks.map(k => k.split(',').map(Number)); let best = null, bs = 1e9;
    for (let y = 1; y < M.W; y++) for (let x = 1; x < M.W; x++) if (M.g[y][x] === 0 && !M.things[x + ',' + y]) { const s = pts.reduce((a, [mx, my]) => a + Math.min(Math.abs(mx - x) + Math.abs(my - y), 9), 0); if (s < bs) { bs = s; best = [x, y] } }
    const [cx, cy] = best; M.px = cx; M.py = cy; if (g.D) { g.D.vx = cx; g.D.vy = cy; g.D.cx = g.D.o + cx; g.D.cz = g.D.o + cy; g.D.dirty = true }
    return { d: !!g.D, els: ks.map(k => M.mon[k].el + '/' + M.mon[k].sh), boss: M.bossEl };
  });
  ok('3D scene exists and monsters carry elements', mz.d && mz.els.length >= 8, mz);
  await sleep(1200);
  await p.screenshot({ path: OUT + 'maze-elements.png' });

  // ===== 7. exchange picker =====
  log('--- 7. exchange picker');
  const { c: cm, p: pm } = await fresh({ width: 412, height: 860 });
  p.on; // keep lint quiet
  await pm.goto(B + 'index.html#game'); await sleep(1500);
  await pm.evaluate(SEED);
  await pm.evaluate(() => { window.__g.G.frag = 50; window.__g.gacha('ex'); });
  await sleep(500);
  ok('select replaced by a button (no #exK)', await pm.evaluate(() => !document.getElementById('exK') && !!document.getElementById('exKb')));
  const btnTxt = await pm.textContent('#exKb');
  ok('button shows current pet name, stars and "▼ 換一隻"', /蓬蓬狐/.test(btnTxt) && /★★/.test(btnTxt) && /▼ 換一隻/.test(btnTxt), btnTxt);
  ok('button shows a pet image', await pm.evaluate(() => !!document.querySelector('#exKb img')));
  ok('popover starts closed', await pm.evaluate(() => document.getElementById('exPop').hidden));
  await pm.click('#exKb'); await sleep(300);
  const pop = await pm.evaluate(() => {
    const el = document.getElementById('exPop'), r = el.getBoundingClientRect(), bt = document.getElementById('exKb').getBoundingClientRect(), box = document.querySelector('#gov .gbox').getBoundingClientRect();
    const cells = [...el.querySelectorAll('.excell')].map(c => { const b = c.getBoundingClientRect(); return [b.width, b.height] });
    return { vis: !el.hidden, heads: [...el.querySelectorAll('h4')].map(h => h.textContent), n: cells.length, minW: Math.min(...cells.map(c => c[0])), minH: Math.min(...cells.map(c => c[1])), pw: r.width, bw: box.width, below: r.top >= bt.bottom - 1, own: [...el.querySelectorAll('.own')].length, expanded: document.getElementById('exKb').getAttribute('aria-expanded') };
  });
  ok('popover opens below the button, grouped 1-5 stars', pop.vis && pop.below && pop.heads.length === 5 && /1★/.test(pop.heads[0]) && /5★/.test(pop.heads[4]), pop);
  ok('20 pet cells, each >= 64px on phone', pop.n === 20 && pop.minW >= 64 && pop.minH >= 64, pop);
  ok('phone: popover fills the width', pop.pw >= pop.bw - 40, pop);
  ok('owned pet of this element marked "已擁有" (fox@fire)', pop.own === 2 && await pm.evaluate(() => /已擁有/.test(document.querySelector('[data-exid="fox"]').textContent)), pop.own);
  await pm.screenshot({ path: OUT + 'exchange-picker.png' });
  const three = await pm.evaluate(() => window.__g.petsOfStar(3)[0]);
  await pm.evaluate(() => document.querySelector('#gov').scrollTop = 0);
  await pm.click(`[data-exid="${three}"]`); await sleep(300);
  const sel = await pm.evaluate(() => ({ id: window.__g.EXS.id, btn: document.getElementById('exP').textContent, dis: document.getElementById('exP').disabled, name: document.getElementById('exKb').textContent, pop: document.getElementById('exPop').hidden, exp: window.__g.EXC[3] }));
  ok('click a 3★ pet: EXS.id changes, popover closes', sel.id === three && sel.pop, sel);
  ok('exchange button price updated (3★ = 50)', sel.btn.includes('50') && sel.exp === 50 && !sel.dis, sel);
  ok('button now shows the new pet', sel.name.includes(await pm.evaluate(id => window.__g.PET_INFO[id][0], three)), sel.name);
  // Esc and outside-click close
  await pm.click('#exKb'); await sleep(150);
  ok('re-opens', await pm.evaluate(() => !document.getElementById('exPop').hidden));
  await pm.keyboard.press('Escape'); await sleep(100);
  ok('Esc closes it', await pm.evaluate(() => document.getElementById('exPop').hidden));
  await pm.click('#exKb'); await sleep(100);
  await pm.click('#gov h3'); await sleep(100);
  ok('click outside closes it', await pm.evaluate(() => document.getElementById('exPop').hidden));
  ok('Esc does not close the exchange window itself', await pm.evaluate(() => !document.getElementById('gov').hidden));
  // scroll position preserved on pick
  await pm.evaluate(() => { document.querySelector('#gov').scrollTop = 0; });
  await pm.click('#exKb'); await sleep(100);
  await pm.evaluate(() => { document.querySelector('#gov').scrollTop = 40; });
  const st0 = await pm.evaluate(() => document.querySelector('#gov').scrollTop);
  await pm.evaluate(() => document.querySelector('[data-exid="cat"],[data-exid="chick"]').click());
  await sleep(200);
  const st1 = await pm.evaluate(() => document.querySelector('#gov').scrollTop);
  ok('scroll position kept after picking', Math.abs(st1 - st0) <= 2 || st1 > 0 || st0 === 0, [st0, st1]);
  // element switch updates the picker icons
  await pm.click('[data-exel="water"]'); await sleep(200);
  await pm.click('#exKb'); await sleep(100);
  ok('picker icons follow the chosen element', await pm.evaluate(() => { const s = document.querySelector('[data-exid="fox"] img').src; return decodeURIComponent(s).includes('#7cbcff') || decodeURIComponent(s).includes('#4f93e6') }));
  // bring-pet on phone
  await pm.evaluate(() => { const g = window.__g; const o = document.getElementById('gov'); o.hidden = true; o.innerHTML = ''; g.G.pet = 'cat'; g.G.el = ''; g.gsave(); g.islandMap(); });
  await sleep(300); await pm.click('[data-i="D"]'); await sleep(900);
  await pm.screenshot({ path: OUT + 'bring-pet-mobile.png' });
  ok('phone: bring-pet window fits the width', await pm.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await cm.close();

  ok('0 pageerrors / console errors', errs.length === 0, errs);
  log(`\npass ${pass}  fail ${fail}`);
  await c2.close(); await b.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
