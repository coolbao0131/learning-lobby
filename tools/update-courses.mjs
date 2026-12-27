// 從學習大廳的 lessons.js 重新產生 index.html 裡的課程清單、課數和日期。
//   node tools/update-courses.mjs [GameCenter 資料夾]     預設 ../GameCenter
// 只收 3D 課程（is3d），其他頁面不放上公開網頁。
import { readFileSync, writeFileSync, copyFileSync, rmSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lobby = resolve(process.argv[2] ?? join(root, '../GameCenter'));
const window = {};
new Function('window', readFileSync(join(lobby, 'lessons.js'), 'utf8'))(window);
const lessons = window.LESSONS.filter((l) => l.is3d);

// 每一組的三張截圖在 assets/shots/<id>.webp；有截圖的課不再列進下面的清單
const groups = [
  { title: '數學', subjects: ['數學'], shots: ['line-up', 'clock-station', 'coin-shop'] },
  { title: '自然科學', subjects: ['自然科學'], shots: ['shadowlamp', 'animalmoves', 'tornado'] },
  { title: '機械、航空與生活', subjects: ['物理', '航空科學', '生活常識', '理財'], shots: ['wind-tunnel', 'car', 'motor'] },
];
const known = groups.flatMap((g) => g.subjects);
const lost = lessons.filter((l) => !known.includes(l.subject));
if (lost.length) throw new Error(`這些課的分類還沒有對應的組：${lost.map((l) => `${l.title}（${l.subject}）`).join('、')}`);

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const byId = Object.fromEntries(lessons.map((l) => [l.id, l]));

const icons = join(root, 'assets/icons');
rmSync(icons, { recursive: true, force: true });
mkdirSync(icons, { recursive: true });
const shown = new Set(groups.flatMap((g) => g.shots));
for (const l of lessons) if (!shown.has(l.id)) copyFileSync(join(lobby, 'icons/lessons', `${l.id}.svg`), join(icons, `${l.id}.svg`));

const html = groups.map((g) => {
  const list = lessons.filter((l) => g.subjects.includes(l.subject));
  const shots = g.shots.map((id) => `
        <figure>
          <img src="assets/shots/${id}.webp" width="800" height="600" loading="lazy" alt="〈${esc(byId[id].title)}〉的課程畫面">
          <figcaption><b>${esc(byId[id].title)}</b>${esc(byId[id].tagline)}</figcaption>
        </figure>`).join('');
  const items = list.filter((l) => !g.shots.includes(l.id)).map((l) => `
        <li><img src="assets/icons/${l.id}.svg" width="28" height="28" loading="lazy" alt=""><div><b>${esc(l.title)}</b><span>${esc(l.tagline)}</span></div></li>`).join('');
  return `
      <section class="group">
        <h3>${g.title}<small>${list.length} 課</small></h3>
        <div class="shots">${shots}
        </div>
        <ul class="list">${items}
        </ul>
      </section>`;
}).join('');

const now = new Date();
const swap = (text, name, value) => {
  const re = new RegExp(`(<!--${name}-->)[\\s\\S]*?(<!--/${name}-->)`, 'g');
  if (!re.test(text)) throw new Error(`index.html 裡找不到 ${name} 的標記`);
  return text.replace(re, (_, a, b) => a + value + b);
};
const file = join(root, 'index.html');
let page = readFileSync(file, 'utf8');
page = swap(page, 'courses', `${html}\n      `);
page = swap(page, 'count', String(lessons.length));
page = swap(page, 'date', `${now.getFullYear()} 年 ${now.getMonth() + 1} 月`);
page = page.replace(/\d+ 堂 3D 互動課/g, `${lessons.length} 堂 3D 互動課`);   // <meta> 裡不能放註解標記
writeFileSync(file, page);
console.log(`${lessons.length} 課：${groups.map((g) => `${g.title} ${lessons.filter((l) => g.subjects.includes(l.subject)).length}`).join('、')}`);
