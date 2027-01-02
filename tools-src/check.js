// 道具の名前と数を確かめる。使い方: node tools-src/check.js
// 一覧の名前(data.js の n)と、道具ページの見出し・タブ名が違えば一覧を出して失敗にする。
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8') + '\n;this.ITEMS = ITEMS;', ctx);
const items = ctx.ITEMS;
const text = s => s.replace(/<span class="badge">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
const bad = [];
for (const x of items.filter(x => x.k === 'open')) {
  const dir = x.u.replace(/^https?:\/\/[^/]+\//, '').replace(/\/$/, '');
  const html = fs.readFileSync(path.join(root, dir, 'index.html'), 'utf8');
  const h1 = text((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '');
  const title = text((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
  if (h1 !== x.n) bad.push(`${dir}: 見出し「${h1}」/ 一覧「${x.n}」`);
  if (!title.startsWith(`${x.n}：`) || !title.endsWith(' - あきこま')) bad.push(`${dir}: タブ名「${title}」/ 一覧「${x.n}」`);
}
const n = k => items.filter(x => x.k === k).length;
console.log(`道具 ${items.length - n('mv')}（開くだけ ${n('open')}、保存して使う ${n('dl')}）、動画 ${n('mv')}`);
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
console.log('名前はそろっています');
