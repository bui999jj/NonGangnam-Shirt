/* 가이드 그림 다시 굽기: node _build/render-art.js  (그림을 고쳤을 때만. playwright, python3+Pillow 필요)
   1) 수채화 배경 → _build/art-bg/*.webp   2) 공유 미리보기 JPG → img/guide/*.jpg */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { chromium } = require('playwright');
const BG = require('./guide-bg.js'), DIR = path.join(__dirname, 'art-bg');
const pool = async (jobs, k, f) => { const q = [...jobs]; await Promise.all(Array.from({ length: k }, async () => { let j; while ((j = q.shift())) await f(j); })); };
(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const b = await chromium.launch();
  const shot = async (html, file, wait, o) => { const p = await b.newPage({ viewport: { width: /-cloud/.test(file) ? 1320 : 1200, height: 675 } }); await p.setContent('<body style="margin:0;background:transparent">' + html); await p.waitForTimeout(wait); await p.screenshot({ path: file, ...o }); await p.close(); };
  await pool(Object.entries(BG).flatMap(([k, o]) => Object.entries(o).map(([l, s]) => [`${k}-${l}`, s])), 4, ([n, s]) => shot(s, path.join(DIR, n + '.png'), 50, { omitBackground: true }));
  execFileSync('python3', ['-c', `import glob,os,sys
from PIL import Image
for f in glob.glob(sys.argv[1]+'/*.png'):
    Image.open(f).save(f[:-4]+'.webp',quality=66,method=6); os.remove(f)`, DIR]);
  await pool(Object.values(require('./guide-art.js')), 9, a => shot(a.svg, path.join(__dirname, '..', a.og), 5200, { type: 'jpeg', quality: 80 }));
  await b.close();
})();
