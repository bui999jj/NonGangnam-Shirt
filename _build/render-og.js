/* 카톡·SNS 공유 미리보기용 JPG 생성: node _build/render-og.js (그림을 고쳤을 때만 실행, playwright 필요) */
const path = require('path'), { chromium } = require('playwright'), ART = require('./guide-art.js');
(async () => {
  const b = await chromium.launch();
  await Promise.all(Object.values(ART).map(async a => {
    const p = await b.newPage({ viewport: { width: 1200, height: 675 } });
    await p.setContent('<body style="margin:0">' + a.svg);
    await p.waitForTimeout(5200);
    await p.screenshot({ path: path.join(__dirname, '..', a.og), type: 'jpeg', quality: 80 });
  }));
  await b.close();
})();
