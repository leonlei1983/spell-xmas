// 小考、拼字比賽出題時自動唸單字（攔截 speechSynthesis.speak 記下唸了什麼）
const { loadPlaywright, BASE, OUT, LAUNCH, counter, sleep } = require('./lib.cjs');
const { chromium } = loadPlaywright();
(async () => {
  const { ok, done } = counter();
  const b = await chromium.launch(LAUNCH); const c = await b.newContext({ viewport: { width: 820, height: 1180 } });
  await c.addInitScript(() => {
    try { localStorage.setItem('sp.debug', '1'); localStorage.setItem('sp.sfx', '0'); localStorage.setItem('sp.pet', JSON.stringify({ pet: 'cat', name: 'x' })) } catch (e) {}
    window.__said = []; speechSynthesis.speak = u => { window.__said.push(u.text); };
  });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + 'index.html#quiz'); await sleep(1000);
  await p.evaluate(() => { const m = document.querySelector('input[name=mode][value=zh]'); if (m) m.click(); });
  await p.evaluate(() => { const s = [...document.querySelectorAll('button')].find(b => /開始/.test(b.textContent) && b.offsetParent); s && s.click(); });
  await sleep(600);
  const q1 = await p.evaluate(() => ({ said: [...__said], pl: !!document.querySelector('#pl.play') }));
  ok('quiz: first question is spoken', q1.said.length >= 1 && /^[a-z]/.test(q1.said[0]), q1);
  ok('quiz: replay button', q1.pl);
  await p.fill('#ans', 'zzz'); await p.press('#ans', 'Enter'); await sleep(300); await p.press('#ans', 'Enter'); await sleep(400);
  const n2 = await p.evaluate(() => __said.length);
  ok('quiz: next question spoken too', n2 >= 2, n2);
  await p.click('#pl'); const last = await p.evaluate(() => __said[__said.length - 1]);
  ok('quiz: replay speaks a word', /^[a-z]/.test(last || ''), last);
  await p.goto('about:blank'); await p.goto(BASE + 'index.html#quiz'); await sleep(1200);
  await p.evaluate(() => { __said.length = 0; document.getElementById('goRace').click() }); await sleep(500);
  await p.fill('#rcName', 'test'); await p.click('#rcGo'); await sleep(4500);
  const r1 = await p.evaluate(() => ({ said: [...__said], pl: !!document.getElementById('rcPl') }));
  ok('race: silent unlock inside the tap, then first word', r1.said[0] === ' ' && /^[a-z]/.test(r1.said[1] || ''), r1.said);
  ok('race: replay button', r1.pl);
  await p.screenshot({ path: OUT + 'speech-race.png' });
  await b.close(); done(errs);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
