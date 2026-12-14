#!/usr/bin/env node
/* 從純文字單字表做出一批題庫：
     node tools/new_bank.js words.txt            寫出 banks/<id>.js、跑格式檢查、列出每類字數
     node tools/new_bank.js words.txt --add      同上，通過後把 id 加到 banks/index.js 最前面（變成預設題庫）
     node tools/new_bank.js --export <id>        把現有題庫轉回純文字（看格式、改舊題庫用）
     加 --out <資料夾> 可以寫到別處（測試用）

   純文字格式（一行一筆，# 開頭是分類，// 開頭是註解）：
     id: grade5a
     title: 五年級上冊
     short: 五上
     # 動物 | Animals | 動物島          ← 分類名 | 英文名 | 島名（島名可省）；依序放進第 1～15 座島
     cat | 貓 | n.
     ice cream | 冰淇淋 | n. | ★        ← 第 4 欄寫 ★ 是 ★ 字
*/
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const REPO = path.resolve(__dirname, "..");
const SLOTS = "ABCDEFGHIJKLMNO".split("");
const die = m => { console.error("✗ " + m); process.exit(1); };

function parse(txt) {
  const meta = {}, groups = [], words = [], errs = [];
  txt.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim(), at = `第 ${i + 1} 行`;
    if (!line || line.startsWith("//")) return;
    let m;
    if ((m = line.match(/^(id|title|short)\s*[:：]\s*(.+)$/i))) { meta[m[1].toLowerCase()] = m[2].trim(); return; }
    if (line.startsWith("#")) {
      const [zh, en, isle] = line.slice(1).split("|").map(s => s.trim());
      if (!zh || !en) { errs.push(`${at}：分類要寫成「# 分類名 | 英文名 | 島名」`); return; }
      groups.push(isle ? [zh, en, isle] : [zh, en]); return;
    }
    const f = line.split("|").map(s => s.trim());
    if (f.length < 3) { errs.push(`${at}：單字要寫成「英文 | 中文 | 詞性」：${line}`); return; }
    if (!groups.length) { errs.push(`${at}：單字前面要先有一行「# 分類」`); return; }
    const w = { w: f[0].toLowerCase().replace(/\s+/g, " "), zh: f[1], pos: f[2], g: SLOTS[groups.length - 1] };
    if (f[3] && /★|\*|star/i.test(f[3])) w.star = 1;
    words.push(w);
  });
  for (const k of ["id", "title", "short"]) if (!meta[k]) errs.push(`缺少「${k}:」這一行`);
  if (groups.length > SLOTS.length) errs.push(`分類最多 ${SLOTS.length} 個，現在有 ${groups.length} 個`);
  return { meta, groups, words, errs };
}

function toJs({ meta, groups, words }) {
  const q = s => JSON.stringify(s);
  const gl = groups.map((g, i) => ` ${SLOTS[i]}:[${g.map(q).join(", ")}]`).join(",\n");
  const wl = words.map(w => " " + JSON.stringify(w)).join(",\n");
  return `/* ${meta.title}（tools/new_bank.js 產生；要改請改純文字單字表再重跑，或直接改這個檔）
   groups：分類代號 -> [分類名, 英文名, 島名]；第 k 個分類放在第 k 座島。
   words：w 英文（小寫）、zh 中文、pos 詞性、g 分類代號、star 1＝★ 字 */
(window.SP_BANKS=window.SP_BANKS||{})[${q(meta.id)}]={id:${q(meta.id)},title:${q(meta.title)},short:${q(meta.short)},
groups:{
${gl}
},
words:[
${wl}
]};
`;
}

function loadBank(file) {
  const w = {}; require("vm").runInNewContext(fs.readFileSync(file, "utf8"), { window: w });
  return Object.values(w.SP_BANKS)[0];
}

function exportTxt(id) {
  const b = loadBank(path.join(REPO, "banks", id + ".js"));
  const out = [`id: ${b.id}`, `title: ${b.title}`, `short: ${b.short}`];
  for (const [k, g] of Object.entries(b.groups)) {
    out.push("", "# " + g.join(" | "));
    for (const w of b.words.filter(x => x.g === k)) out.push([w.w, w.zh, w.pos].concat(w.star ? ["★"] : []).join(" | "));
  }
  return out.join("\n") + "\n";
}

function register(id, dir) {
  const f = path.join(dir, "index.js"), src = fs.readFileSync(f, "utf8");
  const m = src.match(/window\.SP_BANK_LIST\s*=\s*\[([^\]]*)\]/);
  if (!m) die("index.js 找不到 SP_BANK_LIST");
  const ids = JSON.parse("[" + m[1] + "]");
  if (ids.includes(id)) { console.log(`· ${id} 已經在題庫清單裡`); return; }
  fs.writeFileSync(f, src.replace(m[0], "window.SP_BANK_LIST = " + JSON.stringify([id, ...ids]).replace(/,/g, ", ")));
  console.log(`✓ 已把 ${id} 加到 banks/index.js 最前面（現在是預設題庫）`);
}

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const flag = k => { const i = args.indexOf(k); return i >= 0 ? (args.splice(i, 1), true) : false; };
const exp = opt("--export"), outDir = opt("--out") || path.join(REPO, "banks"), add = flag("--add");
if (exp) { process.stdout.write(exportTxt(exp)); process.exit(0); }
if (args.length !== 1) die("用法：node tools/new_bank.js words.txt [--add] [--out 資料夾]　或　--export <id>");

const bank = parse(fs.readFileSync(args[0], "utf8"));
if (bank.errs.length) die("單字表有問題：\n  " + bank.errs.join("\n  "));
const file = path.join(outDir, bank.meta.id + ".js");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(file, toJs(bank));
try { execFileSync("node", [path.join(__dirname, "check_bank.js"), file], { stdio: "inherit" }); }
catch (e) { die(`${file} 沒通過檢查，照上面的錯誤改單字表後再跑一次`); }
console.log("\n島 分類（字數，★ 字數）");
bank.groups.forEach((g, i) => {
  const ws = bank.words.filter(w => w.g === SLOTS[i]);
  console.log(` ${SLOTS[i]}  ${g[2] || g[0]}：${g[0]}（${ws.length}，★${ws.filter(w => w.star).length}）`);
});
console.log(`共 ${bank.words.length} 個字 → ${path.relative(REPO, file)}`);
if (add) register(bank.meta.id, outDir);
else console.log(`要上架：再跑一次加 --add（或手動把 "${bank.meta.id}" 加到 banks/index.js 最前面）`);
