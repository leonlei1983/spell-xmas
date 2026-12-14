#!/usr/bin/env node
/* 一個指令跑全部測試：node tests/run.cjs [測試名…]
   1. 每個上架的題庫跑 tools/check_bank.js；app.js 和 index.html 的 ?v= 要是最新的（tools/build.js --check）
   2. 開一個本機伺服器（127.0.0.1、隨機 port）服務整個 repo；
      舊版頁面（存檔升級測試用）直接從 git 歷史拿：/old.html、/stage2.html、/head51.html
   3. 依序跑 tests/*.cjs（lib、run 除外），任何一個失敗 exit 1
   需要 playwright-core：設 PLAYWRIGHT_CORE=<路徑>，或 npm i -D playwright-core */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync, spawn } = require('child_process');
const REPO = path.resolve(__dirname, '..');

/* 舊版頁面 = 某個 commit 的 index.html（那時還沒拆檔、單字寫在頁面裡） */
const OLD = { 'old.html': 'f2e370e', 'stage2.html': '6776ac2', 'head51.html': '51b9d3c' };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };

const TESTS = ['bank-tool', 'load', 'save-upgrade', 'game', 'banks', 'pick', 'speech', 'fx'];

function checkBanks() {
  const w = {}; require('vm').runInNewContext(fs.readFileSync(path.join(REPO, 'banks/index.js'), 'utf8').replace(/\(function[\s\S]*$/, ''), { window: w });
  const ids = [...w.SP_BANK_LIST, '_test'];
  execFileSync('node', [path.join(REPO, 'tools/check_bank.js'), ...ids.map(id => path.join(REPO, 'banks', id + '.js'))], { stdio: 'inherit' });
  console.log(`✓ 題庫檢查：${ids.join(', ')}`);
}

function serve() {
  const cache = {};
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    if (u === '/') u = '/index.html';
    const name = u.slice(1);
    if (OLD[name]) {
      cache[name] = cache[name] || execFileSync('git', ['-C', REPO, 'show', OLD[name] + ':index.html']);
      res.writeHead(200, { 'Content-Type': TYPES['.html'] }); return res.end(cache[name]);
    }
    const f = path.join(REPO, path.normalize(u));
    if (!f.startsWith(REPO + path.sep) || /\/\./.test(u) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

function runOne(name, env) {
  return new Promise(r => {
    const t0 = Date.now();
    const p = spawn('node', [path.join(__dirname, name + '.cjs')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => r({ name, code, out, sec: ((Date.now() - t0) / 1000).toFixed(0) }));
  });
}

(async () => {
  const want = process.argv.slice(2);
  const list = want.length ? want : TESTS;
  require('./lib.cjs').loadPlaywright(); /* 找不到就印出原因並停下，不要讓每個測試各自安靜地失敗 */
  try { checkBanks(); } catch (e) { console.log('✗ 題庫檢查失敗'); process.exit(1); }
  try { execFileSync('node', [path.join(REPO, 'tools/build.js'), '--check'], { stdio: 'inherit' }); } catch (e) { process.exit(1); }
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const out = process.env.SP_OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'spell-shots-'));
  const env = Object.assign({}, process.env, { SP_BASE: base, SP_OUT: out });
  console.log(`伺服器 ${base}　截圖 ${out}`);
  let bad = 0;
  for (const name of list) {
    const r = await runOne(name, env);
    const sum = (r.out.match(/pass \d+\s+fail \d+/g) || []).pop() || '';
    console.log(`${r.code === 0 ? '✓' : '✗'} ${name.padEnd(13)} ${sum.padEnd(18)} ${r.sec}s`);
    if (r.code !== 0) { bad++; const ls = r.out.split('\n'), hit = ls.filter(l => /FAIL|Error|CRASH|錯|^errs|timeout/i.test(l)); /* 沒有符合的行就印最後幾行，失敗一定要看得到原因 */ console.log((hit.length ? hit.slice(0, 15) : ['（沒有 FAIL 行，最後輸出：）', ...ls.filter(Boolean).slice(-8)]).map(l => '    ' + l).join('\n')); }
  }
  srv.close();
  console.log(bad ? `\n✗ ${bad} 個測試失敗` : '\n✓ 全部通過');
  process.exit(bad ? 1 : 0);
})();
