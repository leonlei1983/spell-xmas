// tools/new_bank.js：現有題庫轉純文字再轉回來要一模一樣；--add 加到清單最前面；壞的單字表要擋下
const { REPO, TMP, counter } = require('./lib.cjs');
const fs = require('fs'), vm = require('vm'), { execFileSync } = require('child_process');
const { ok, done } = counter();
const tool = (...a) => { try { return { code: 0, out: execFileSync('node', [REPO + 'tools/new_bank.js', ...a], { stdio: 'pipe' }).toString() } } catch (e) { return { code: e.status, out: String(e.stdout) + String(e.stderr) } } };
/* 分類代號可以不同（第 k 類就是第 k 座島），單字順序可以不同；其他要一樣 */
const norm = b => { const ks = Object.keys(b.groups), idx = k => ks.indexOf(k);
  return JSON.stringify([b.id, b.title, b.short, Object.values(b.groups), b.words.map(w => [w.w, w.zh, w.pos, idx(w.g), w.star || 0]).sort((x, y) => x[0] < y[0] ? -1 : 1)]); };
const same = (a, b) => norm(a) === norm(b);
const load = f => { const w = {}; vm.runInNewContext(fs.readFileSync(f, 'utf8'), { window: w }); return Object.values(w.SP_BANKS)[0]; };

for (const id of ['xmas150', '_test']) {
  const f = TMP + id + '.txt'; fs.writeFileSync(f, tool('--export', id).out);
  const dir = TMP + 'rt-' + id; const r = tool(f, '--out', dir);
  ok(`${id}: export -> build passes check`, r.code === 0, r.out.slice(-300));
  ok(`${id}: round trip same bank`, same(load(REPO + 'banks/' + id + '.js'), load(dir + '/' + id + '.js')));
}

fs.copyFileSync(REPO + 'banks/index.js', TMP + 'index.js');
const src = [
  'id: demo5', 'title: 示範', 'short: 示範',
  '# 動物 | Animals', 'cat | 貓 | n.', 'dog | 狗 | n.', 'bird | 鳥 | n.', 'ice cream | 冰淇淋 | n. | ★',
  '# 顏色 | Colors | 彩虹島', 'red | 紅色 | adj.', 'blue | 藍色 | adj.', 'green | 綠色 | adj.', 'pink | 粉紅色 | adj.', 'black | 黑色 | adj.', 'white | 白色 | adj.', ''
].join('\n');
fs.writeFileSync(TMP + 'demo.txt', src);
const r = tool(TMP + 'demo.txt', '--out', TMP, '--add');
ok('demo: builds and is registered first', r.code === 0 && /window\.SP_BANK_LIST = \["demo5", "xmas150"/.test(fs.readFileSync(TMP + 'index.js', 'utf8')), r.out);
const d = load(TMP + 'demo5.js');
ok('demo: slots, star, two-word entry', d.words.find(w => w.w === 'ice cream').star === 1 && d.words.find(w => w.w === 'red').g === 'B' && d.groups.B[2] === '彩虹島', d.words.slice(0, 4));
ok('demo: --add twice does not duplicate', tool(TMP + 'demo.txt', '--out', TMP, '--add').code === 0 && (fs.readFileSync(TMP + 'index.js', 'utf8').match(/demo5/g) || []).length === 1);

const bad = {
  'no group header': 'id: x1\ntitle: t\nshort: s\ncat | 貓 | n.\n',
  'missing id': 'title: t\nshort: s\n# A | B\ncat | 貓 | n.\n',
  'too few in a group': 'id: x2\ntitle: t\nshort: s\n# A | B\ncat | 貓 | n.\ndog | 狗 | n.\n',
  'duplicate word': src.replace('demo5', 'x3').replace('black | 黑色', 'cat | 黑色'),
  'two-field line': src.replace('demo5', 'x4').replace('red | 紅色 | adj.', 'red 紅色'),
};
for (const [k, s] of Object.entries(bad)) { fs.writeFileSync(TMP + 'bad.txt', s); ok(`rejects: ${k}`, tool(TMP + 'bad.txt', '--out', TMP + 'bad').code === 1); }
ok('repo banks/index.js untouched', !/demo5/.test(fs.readFileSync(REPO + 'banks/index.js', 'utf8')));
done();
