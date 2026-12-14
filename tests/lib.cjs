/* 測試共用：由 tests/run.cjs 設好環境變數再執行各測試檔。
   SP_BASE  測試用網址（run.cjs 開的本機伺服器，結尾有 /）
   SP_OUT   截圖資料夾
   PLAYWRIGHT_CORE  playwright-core 的路徑（沒設就用 require('playwright-core')） */
const path = require('path'), os = require('os'), fs = require('fs');

function loadPlaywright() {
  const p = process.env.PLAYWRIGHT_CORE;
  try { return require(p || 'playwright-core'); }
  catch (e) {
    console.error('找不到 playwright-core。請設 PLAYWRIGHT_CORE=<node_modules/playwright-core 的路徑>，或在這個資料夾 npm i -D playwright-core');
    process.exit(2);
  }
}

const REPO = path.resolve(__dirname, '..') + '/';
const BASE = process.env.SP_BASE || 'http://127.0.0.1:8907/';
const OUT = (process.env.SP_OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'spell-shots-'))) + '/';
fs.mkdirSync(OUT, { recursive: true });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'spell-tmp-')) + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* 計分：ok(名稱, 條件, 失敗時印的資料)；done() 印總結並用 exit code 回報 */
function counter() {
  let pass = 0, fail = 0;
  const ok = (name, cond, info) => {
    if (cond) pass++;
    else { fail++; console.log('  FAIL:', name, info === undefined ? '' : JSON.stringify(info).slice(0, 400)); }
  };
  const done = (errs = []) => {
    if (errs.length) { fail++; console.log('  FAIL: page errors', JSON.stringify(errs.slice(0, 8))); }
    console.log(`pass ${pass}  fail ${fail}`);
    process.exit(fail ? 1 : 0);
  };
  return { ok, done };
}

/* 讀題庫檔裡的單字（不經過瀏覽器） */
function bankWords(id) {
  const vm = require('vm'), w = {};
  vm.runInNewContext(fs.readFileSync(REPO + 'banks/' + id + '.js', 'utf8'), { window: w });
  return w.SP_BANKS[id].words.map(x => x.w);
}

const LAUNCH = { args: ['--use-gl=angle', '--use-angle=swiftshader'] };

module.exports = { loadPlaywright, REPO, BASE, OUT, TMP, sleep, counter, bankWords, LAUNCH };
