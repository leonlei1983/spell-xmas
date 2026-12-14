#!/usr/bin/env node
/* 程式分檔寫在 js/，網頁實際載入的是合併出來的 app.js（不要直接改 app.js）。
   合併方式跟拆檔前一模一樣：依下面的順序接起來、外面包一層 { }，所以函式在哪個檔案都能互相呼叫，
   也不會有「前一個檔案的計時器先跑、後一個檔案還沒載入」的問題。
   順便在 index.html 引用的 app.js、css 後面加 ?v=<內容雜湊>（GitHub Pages 快取 10 分鐘，網址變了才會抓新的）。
     node tools/build.js          產生 app.js、更新 index.html 的 ?v=
     node tools/build.js --check  只檢查 app.js 和 ?v= 是不是最新的，不是就 exit 1（tests/run.cjs 會跑；pre-commit 會自動 build） */
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const REPO = path.resolve(__dirname, "..");

/* 載入順序：前面的檔案放共用的東西；新檔案加在這裡 */
const FILES = [
  "core",        // 共用小工具、存檔、題庫載入、熟悉度、發音
  "learn-quiz",  // 背誦、小考、手寫板、深淺色
  "art",         // 寵物／怪物／配件 SVG 與資料
  "pet",         // 寵物遊戲狀態、音效、金幣、2D 貼紙
  "fx",          // 金幣／寶石／碎片圖示、飛進上方欄動畫、數字跳動
  "3d-base",     // three.js 初始化與小工具
  "scenes",      // 8 種場景、陷阱
  "3d-render",   // 鏡頭、建 3D 迷宮、每幀繪製
  "game",        // 對話框、選寵物、商店、挑字、島嶼、每日任務、衣櫃
  "gacha",       // 扭蛋、兌換、寵物圖鑑
  "maze",        // 技能、迷宮題目、移動、HUD 與按鈕
  "save-ui",     // 單字收藏、進度碼、跨分頁同步
  "race",        // 拼字比賽
  "main",        // 開機：每日寶石、__g、題庫選單、分頁路由
];

const check = process.argv.includes("--check");
const sha = buf => crypto.createHash("sha1").update(buf).digest("hex").slice(0, 8);

const parts = FILES.map(n => {
  const f = path.join(REPO, "js", n + ".js");
  if (!fs.existsSync(f)) { console.error(`✗ 找不到 js/${n}.js（FILES 清單和 js/ 資料夾對不上）`); process.exit(1); }
  return `/* ==================== js/${n}.js ==================== */\n` + fs.readFileSync(f, "utf8").replace(/\n?$/, "\n");
});
const extra = fs.readdirSync(path.join(REPO, "js")).filter(f => f.endsWith(".js") && !FILES.includes(f.slice(0, -3)));
if (extra.length) { console.error(`✗ js/ 裡有沒列在 tools/build.js FILES 的檔案：${extra.join(", ")}`); process.exit(1); }
const app = "/* 自動產生，不要直接改：改 js/ 底下的檔案，再跑 node tools/build.js（commit 時會自動跑） */\n{\n" + parts.join("") + "}\n";

const appFile = path.join(REPO, "app.js");
const appStale = !fs.existsSync(appFile) || fs.readFileSync(appFile, "utf8") !== app;

const HTML = path.join(REPO, "index.html"), html = fs.readFileSync(HTML, "utf8");
const stale = [];
const newHtml = html.replace(/(<(?:script|link)\b[^>]*?\b(?:src|href)=")(app\.js|css\/[^"?]+|banks\/index\.js)(?:\?v=([0-9a-f]*))?"/g, (m, pre, file, v) => {
  const buf = file === "app.js" ? Buffer.from(app) : fs.readFileSync(path.join(REPO, file));
  const h = sha(buf); if (h !== v) stale.push(file);
  return `${pre}${file}?v=${h}"`;
});
if (!/src="app\.js\?v=/.test(newHtml)) { console.error("✗ index.html 沒有引用 app.js"); process.exit(1); }

if (check) {
  const bad = [];
  if (appStale) bad.push("app.js 跟 js/ 對不上（有人直接改了 app.js，或改了 js/ 沒 build）");
  if (stale.length) bad.push("index.html 的 ?v= 過期：" + stale.join(", "));
  if (bad.length) { console.error("✗ " + bad.join("\n✗ ") + "\n  跑 node tools/build.js"); process.exit(1); }
  console.log("✓ app.js 與 ?v= 都是最新的");
} else {
  if (appStale) fs.writeFileSync(appFile, app);
  if (newHtml !== html) fs.writeFileSync(HTML, newHtml);
  console.log(`✓ app.js ${appStale ? "已更新" : "沒變"}（${FILES.length} 個檔、${(app.length / 1024).toFixed(0)} KB）${stale.length ? "；?v= 已更新：" + stale.join(", ") : ""}`);
}
