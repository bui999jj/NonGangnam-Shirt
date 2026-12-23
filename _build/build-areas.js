/* 지역 페이지(area/*.html), 업소 페이지(venue/*.html), 지역 목록(area.html),
   메인 업소 데이터 주입 — build.js 에서 호출됩니다. */
const fs = require('fs');
const path = require('path');

module.exports = function ({ ROOT, SITE, BRAND, REGIONS, VENUES, head, header, footer, esc }) {
  const vIn = r => VENUES.filter(v => v.region === r.slug);
  const telHref = t => 'tel:' + t.replace(/-/g, '');
  const ld = o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
  const crumbLd = items => ({ '@context':'https://schema.org', '@type':'BreadcrumbList',
    itemListElement: items.map(([name, item], i) => ({ '@type':'ListItem', position:i+1, name, item })) });
  const bg = v => v.img ? `url(${v.img.startsWith('http') ? v.img : '../' + v.img})` : `radial-gradient(circle at 30% 30%,${v.color},#0a0a0c 85%)`;
  const badges = v => `<span class="bdg type">${v.type}</span>${v.hyper?'<span class="bdg type">하이퍼퍼블릭</span>':''}${v.hot?'<span class="bdg hot">HOT</span>':''}${v.new?'<span class="bdg new">NEW</span>':''}`;
  const infoTable = v => `<table class="vinfo">
    <tr><th>업종</th><td>${v.typeLabel}</td></tr>
    <tr><th>지역</th><td>${v.area}</td></tr>
    <tr><th>위치</th><td>${v.addr}</td></tr>
    <tr><th>주대</th><td class="g">${v.price}</td></tr>
    <tr><th>영업시간</th><td>${v.hours}</td></tr>
    <tr><th>예약</th><td><a href="${telHref(v.tel)}">${v.tel}</a></td></tr></table>`;
  const btns = (v, pre) => `<div class="vbtns"><a class="btn-gold" href="${telHref(v.tel)}">☎ 전화문의</a><a class="kk" href="https://open.kakao.com/o/s99iMK2i" target="_blank" rel="noopener">💬 카톡 문의</a>${pre!==null?`<a class="ln" href="${pre}venue/${v.slug}.html">상세 보기 →</a>`:''}</div>`;

  /* 지역 분위기 사진: img/region/<지역><셔츠룸|룸싸롱>.jpg (region-photos.py 로 생성) */
  const rphoto = (r, kind) => `img/region/${r.name.replace(/\s/g,'')}${kind}.jpg`;
  const rimg = (r, kind, pre, lazy=true) => `<img src="${pre}${rphoto(r, kind)}" alt="${r.name} ${kind} 분위기 이미지 사진" width="1000" height="625"${lazy?' loading="lazy"':''}>`;

  for (const d of ['area', 'venue']) fs.mkdirSync(path.join(ROOT, d), { recursive: true });

  /* ---------- 지역 목록 ---------- */
  const areaIndex = head({ title:`지역별 셔츠룸·룸싸롱 안내 | 부천·인천·신촌·강서·마곡·여의도 | ${BRAND}`,
      desc:`${REGIONS.map(r=>r.name).join('·')} 등 비강남 지역별 셔츠룸 정보. 지역 특징과 업소 소개를 한눈에 확인하세요.`,
      keywords: REGIONS.map(r=>r.name+' 셔츠룸, '+r.name+' 룸싸롱').join(', '), url:`${SITE}/area.html`, pre:'',
      extra: ld(crumbLd([['홈',SITE+'/'],['지역별 업소',SITE+'/area.html']])) })
  + header('', 'area') + `
<div class="board-hero"><div class="wrap"><div class="en">AREA GUIDE</div>
  <h1>지역별 <span class="gold">셔츠룸 · 룸싸롱</span></h1><p>우리 동네 상권의 특징과 업소, 룸 고르는 법까지 한 번에</p></div></div>
<div class="wrap areas">
  ${REGIONS.map(r=>`<div class="acard" style="--c:${r.color}">
    <div class="atop"><b>${r.name}</b><span>${vIn(r).length}곳</span></div>
    <p>${r.headline}</p>
    <ul>${vIn(r).map(v=>`<li>${v.short}</li>`).join('')}</ul>
    <div class="alinks"><a href="area/${r.slug}.html">${rimg(r,'셔츠룸','')}<span>${r.name} 셔츠룸 →</span></a><a href="roomsalon/${r.slug}.html">${rimg(r,'룸싸롱','')}<span>${r.name} 룸싸롱 →</span></a></div></div>`).join('')}
  <p class="pnote">※ 이 페이지의 사진은 분위기 참고용 이미지 사진이며, 실제 업소의 룸과 다를 수 있습니다.</p>
</div>` + footer('');
  fs.writeFileSync(path.join(ROOT, 'area.html'), areaIndex);

  /* ---------- 지역 상세: <지역> 셔츠룸 / <지역> 룸싸롱 가이드 ---------- */
  const report = require('./build-guides.js')({ ROOT, SITE, BRAND, REGIONS, VENUES, head, header, footer, ld, crumbLd, bg, badges, infoTable, btns, vIn, rphoto, rimg });
  console.log('지역 가이드 글자수(본문):\n  ' + report.join('\n  '));

  /* ---------- 업소 상세 ---------- */
  const regionBy = Object.fromEntries(REGIONS.map(r => [r.slug, r]));
  for (const v of VENUES) {
    const pre = '../', r = regionBy[v.region], url = `${SITE}/venue/${v.slug}.html`;
    const sibs = VENUES.filter(x => x.region === v.region && x !== v);
    const page = head({ title:`${v.name}${v.hyper?' · 하이퍼퍼블릭':''} | ${r.name} 셔츠룸${v.hyper?'·하퍼':''} 위치·주대·예약 | ${BRAND}`,
      desc:`${v.name} — ${v.catch}. ${r.name} 셔츠룸 위치, 주대, 영업시간, 예약 방법 안내.`,
      keywords:`${v.name}, ${r.name} ${v.short}, ${r.name} 셔츠룸, ${r.name} 셔츠룸 추천${v.hyper?`, ${r.name} ${v.short} 하이퍼퍼블릭, ${r.name} ${v.short} 하퍼, ${r.name} 하이퍼퍼블릭`:''}`, url, pre,
      extra: ld(crumbLd([['홈',SITE+'/'],['지역별 업소',SITE+'/area.html'],[r.name,`${SITE}/area/${r.slug}.html`],[v.name,url]]))
           + ld({ '@context':'https://schema.org', '@type':'NightClub', name:v.name, description:v.intro, url,
                  address:{ '@type':'PostalAddress', addressRegion:r.full, addressCountry:'KR' } }) })
    + header(pre, 'area') + `
<div class="vhero" style="--img:${bg(v)};background-position:${v.imgPos||'center'}"><div class="wrap">
  <nav class="crumb"><a href="${pre}index.html">홈</a> › <a href="${pre}area.html">지역별 업소</a> › <a href="${pre}area/${r.slug}.html">${r.name}</a> › <span>${v.short}</span></nav>
  <div class="badges">${badges(v)}</div>
  <h1>${v.name}</h1>
  <p class="sub">“${v.catch}”</p>
</div></div>
<div class="wrap vdetail">
  <div class="vmain">
    <h2 class="st"><small>ABOUT</small>업소 소개</h2>
    ${v.img?`<figure class="vphoto"><img src="${pre}${v.img}" alt="${v.name} ${v.imgCap||'외관'} 사진" loading="lazy"><figcaption>${v.name} ${v.imgCap||'외관'}</figcaption></figure>`:''}
    <p class="rintro">${v.intro}</p>
    ${v.hyper?`<div class="tip"><b>💡 하이퍼퍼블릭(하퍼)도 함께 운영합니다</b><br>활기찬 셔츠룸은 물론, 세트 정찰제로 차분하게 즐기는 하이퍼퍼블릭도 이용할 수 있습니다. 예약할 때 원하는 쪽을 말씀해 주세요. <a class="ilink" href="${pre}posts/shirtroom-vs-hyperpublic.html">셔츠룸 vs 하이퍼퍼블릭 차이 보기 →</a></div>`:''}
    <h2 class="st"><small>INFO</small>이용 정보</h2>
    ${infoTable(v)}
    <p class="note">※ 주대·영업시간은 요일·인원에 따라 달라질 수 있습니다. 방문 전 전화로 꼭 확인하세요.</p>
    <h2 class="st"><small>AREA</small>${r.name}은 어떤 곳?</h2>
    <p>${r.intro}</p>
    <dl class="mini"><dt>주요 상권</dt><dd>${r.hub}</dd><dt>지하철</dt><dd>${r.subway}</dd></dl>
    <a class="ilink" href="${pre}area/${r.slug}.html">${r.name} 지역 안내 전체 보기 →</a>
  </div>
  <aside class="vside">
    <div class="sbox"><b>${v.name}</b><span>${v.area} · ${v.typeLabel}</span>
      <a class="btn-gold" href="${telHref(v.tel)}">☎ 전화문의</a><a class="kk" href="https://open.kakao.com/o/s99iMK2i" target="_blank" rel="noopener">💬 카카오톡 문의</a>
      <small>“셔츠룸 월드 보고 연락드려요” 라고 말씀해 주세요</small></div>
    ${sibs.length?`<div class="sbox"><b>${r.name}의 다른 업소</b>${sibs.map(x=>`<a class="sl" href="${x.slug}.html">${x.name} →</a>`).join('')}</div>`:''}
    <div class="sbox"><b>방문 전 읽어보세요</b>
      <a class="sl" href="${pre}posts/shirtroom-guide.html">셔츠룸이란? 완벽 가이드</a>
      <a class="sl" href="${pre}posts/no-extra-cost.html">추가비용 없이 즐기는 법</a>
      <a class="sl" href="${pre}posts/first-visit-checklist.html">첫 방문 체크리스트 7가지</a></div>
  </aside>
</div>` + footer(pre);
    fs.writeFileSync(path.join(ROOT, 'venue', v.slug + '.html'), page);
  }

  /* ---------- 메인 index.html 에 업소 데이터 주입 ---------- */
  const idxPath = path.join(ROOT, 'index.html');
  let idx = fs.readFileSync(idxPath, 'utf8');
  const data = VENUES.map(({ slug,name,type,hyper,imgPos,area,addr,price,hours,tel,tags,hot,new:nw,color,img,catch:c }) =>
    ({ slug,name,type,hyper,imgPos,area,addr,price,hours,tel,tags,hot,new:nw,color,img,desc:c }));
  const block = `/* VENUES:START — 자동 생성 영역입니다. _build/venues.js 를 수정하고 build 하세요. */
const VENUES = ${JSON.stringify(data)};
const AREAS = ${JSON.stringify(['전체', ...REGIONS.map(r => r.name)])};
/* VENUES:END */
`;
  if (idx.includes('/* VENUES:START')) idx = idx.replace(/\/\* VENUES:START[\s\S]*?\/\* VENUES:END \*\/\n/, block);
  else idx = idx.replace(/\/\* =+\n   업소 데이터[\s\S]*?(?=const TYPES)/, block + '\n');
  idx = idx.replace(/onclick="openM\(\$\{VENUES\.indexOf\(v\)\}\)"/, `onclick="location.href='venue/\${v.slug}.html'"`)
           .replace('<li><em>규모</em><span>${v.rooms}</span></li>', '<li><em>지역</em><span>${v.area}</span></li>')
           .replace(/<b>\d+<\/b><span>서비스 지역<\/span>/, `<b>${REGIONS.length}</b><span>서비스 지역</span>`)
           .replace(/<p>[^<]*<br>검증된 비강남 셔츠룸 업소를 한곳에서 비교하세요\.<\/p>/,
                    `<p>${REGIONS.slice(0,7).map(r=>r.name.replace('인천 ','')).join(' · ')}까지<br>검증된 비강남 셔츠룸 업소를 한곳에서 비교하세요.</p>`)
           .replace(`<li><a href="#venues" onclick="setArea('전체')">지역별 업소</a></li>`, `<li><a href="area.html">지역별 업소</a></li>`);
  fs.writeFileSync(idxPath, idx);
};
