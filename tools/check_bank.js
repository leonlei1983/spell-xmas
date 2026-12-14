#!/usr/bin/env node
/* 檢查一個題庫檔：node tools/check_bank.js banks/<id>.js [更多檔案…]
   有錯就列出來並 exit 1；全部通過 exit 0。 */
const fs = require("fs"), path = require("path"), vm = require("vm");

const MAX_GROUPS = 15, MIN_PER_GROUP = 4, MIN_WORDS = 10;
const WORD_RE = /^[a-z]+(?:[ -][a-z]+)*$/;

function check(file) {
  const errs = [], warns = [];
  let src;
  try { src = fs.readFileSync(file, "utf8"); } catch (e) { return { errs: ["讀不到檔案：" + e.message], warns }; }
  const win = {}; const ctx = { window: win };
  try { vm.runInNewContext(src, ctx, { filename: file, timeout: 2000 }); } catch (e) { return { errs: ["JavaScript 語法錯誤：" + e.message], warns }; }
  const banks = win.SP_BANKS || {}, ids = Object.keys(banks);
  if (ids.length !== 1) return { errs: [`檔案要剛好放一個題庫到 window.SP_BANKS，現在有 ${ids.length} 個`], warns };
  const id = ids[0], b = banks[id], fname = path.basename(file, ".js");
  if (!/^[a-z0-9_-]+$/.test(id)) errs.push(`id「${id}」只能用小寫英文、數字、底線、連字號`);
  if (id.toLowerCase() === "all") errs.push("id 不能叫「all」（已經用在「全部混合」）");
  if (id !== fname) errs.push(`id「${id}」要跟檔名「${fname}」一樣`);
  if (!b || typeof b !== "object") return { errs: errs.concat("題庫不是物件"), warns };
  if (b.id !== id) errs.push(`id 欄位「${b.id}」要跟 SP_BANKS 的 key「${id}」一樣`);
  for (const k of ["title", "short"]) if (typeof b[k] !== "string" || !b[k].trim()) errs.push(`缺少 ${k}（題庫名稱）`);
  const groups = b.groups && typeof b.groups === "object" && !Array.isArray(b.groups) ? b.groups : null;
  if (!groups) errs.push("缺少 groups（分類）");
  const gk = groups ? Object.keys(groups) : [];
  if (groups && !gk.length) errs.push("groups 是空的");
  if (gk.length > MAX_GROUPS) errs.push(`分類有 ${gk.length} 個，最多 ${MAX_GROUPS} 個（一類一座島）`);
  for (const k of gk) {
    const v = groups[k];
    if (!Array.isArray(v) || typeof v[0] !== "string" || !v[0].trim()) errs.push(`分類 ${k} 要寫成 [分類名, 英文名, 島名]，至少要有分類名`);
    else for (let i = 1; i < v.length; i++) if (typeof v[i] !== "string") errs.push(`分類 ${k} 的第 ${i + 1} 個欄位要是文字`);
  }
  if (!Array.isArray(b.words) || !b.words.length) return { errs: errs.concat("缺少 words（單字）"), warns };
  if (b.words.length < MIN_WORDS) errs.push(`只有 ${b.words.length} 個字，至少要 ${MIN_WORDS} 個（比賽一次考 10 題）`);
  const seen = {}, per = {};
  b.words.forEach((x, i) => {
    const at = `第 ${i + 1} 個字${x && typeof x.w === "string" ? "「" + x.w + "」" : ""}`;
    if (!x || typeof x !== "object") { errs.push(`${at} 不是物件`); return; }
    for (const k of ["w", "zh", "pos", "g"]) if (typeof x[k] !== "string" || !x[k].trim()) errs.push(`${at} 缺少 ${k}`);
    if (typeof x.w === "string") {
      if (!WORD_RE.test(x.w)) errs.push(`${at}：英文只能用小寫字母，中間可以有一個空白或連字號`);
      if (seen[x.w]) errs.push(`${at} 重複了（第 ${seen[x.w]} 個也是）`); else seen[x.w] = i + 1;
    }
    if (typeof x.g === "string") { if (groups && !(x.g in groups)) errs.push(`${at} 的分類「${x.g}」不在 groups 裡`); per[x.g] = (per[x.g] || 0) + 1; }
    if ("star" in x && ![0, 1, true, false].includes(x.star)) errs.push(`${at} 的 star 只能是 1 或不寫`);
    const extra = Object.keys(x).filter(k => !["w", "zh", "pos", "g", "star"].includes(k));
    if (extra.length) warns.push(`${at} 有不認得的欄位 ${extra.join("、")}（會被忽略）`);
  });
  for (const k of gk) if ((per[k] || 0) < MIN_PER_GROUP) errs.push(`分類 ${k}（${groups[k][0]}）只有 ${per[k] || 0} 個字，每類至少 ${MIN_PER_GROUP} 個（迷宮要放怪物）`);
  const idx = path.join(path.dirname(file), "index.js");
  if (!id.startsWith("_") && fs.existsSync(idx) && !new RegExp(`["']${id}["']`).test(fs.readFileSync(idx, "utf8")))
    warns.push(`banks/index.js 的 SP_BANK_LIST 還沒有「${id}」，遊戲裡不會出現`);
  return { errs, warns, id, n: b.words.length, g: gk.length };
}

const files = process.argv.slice(2);
if (!files.length) { console.error("用法：node tools/check_bank.js banks/<id>.js"); process.exit(2); }
let bad = 0;
for (const f of files) {
  const r = check(f);
  for (const w of r.warns) console.log(`  提醒：${w}`);
  if (r.errs.length) { bad++; console.log(`✗ ${f}：${r.errs.length} 個錯誤`); for (const e of r.errs) console.log("  - " + e); }
  else console.log(`✓ ${f}：${r.id}，${r.g} 類、${r.n} 個字`);
}
process.exit(bad ? 1 : 0);
