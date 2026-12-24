/* 실행: node _build/build.js  (site 폴더 기준 어디서 실행해도 됨) */
const fs = require('fs');
const path = require('path');
const POSTS = require('./posts.js');
const { REGIONS, VENUES } = require('./venues.js');
const SEO = require('./seo.js');         // 페이지별 검색 제목·설명
const ART = require('./guide-art.js');   // 필독 가이드 애니메이션 그림

const SITE = 'https://bui999jj.github.io/NonGangnam-Shirt';   // ← 도메인이 바뀌면 여기만 수정
const BRAND = '셔츠룸 월드';
const ROOT = path.join(__dirname, '..');
const bySlug = Object.fromEntries(POSTS.map(p => [p.slug, p]));
const esc = s => s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const strip = s => s.replace(/<[^>]+>/g,'');
const art = (p, pre, lazy=true) => `<img src="${pre}${ART[p.slug].file}" alt="${ART[p.slug].alt}" width="1200" height="675"${lazy?' loading="lazy"':''}>`;
fs.mkdirSync(path.join(ROOT, 'img/guide'), { recursive:true });
for (const a of Object.values(ART)) fs.writeFileSync(path.join(ROOT, a.file), a.svg);

const header = (pre, on='board') => `
<div class="topbar"><div class="wrap"><span>강남 밖 프리미엄 셔츠룸 · 하이퍼퍼블릭 <b>통합 가이드</b></span><span class="r">24시간 예약 상담 <b>010-2151-6813</b></span></div></div>
<header><div class="wrap">
  <a href="${pre}index.html" class="logo"><span class="en gold">SHIRT WORLD</span><span class="ko">셔츠룸 월드</span></a>
  <nav id="nav"><ul>
    <li><a href="${pre}index.html#venues">업소 정보</a></li>
    <li><a href="${pre}area.html"${on==='area'?' class="on"':''}>지역별 업소</a></li>
    <li><a href="${pre}board.html"${on==='board'?' class="on"':''}>가이드 매거진</a></li>
    <li><a href="${pre}index.html#guide">이용안내</a></li>
    <li><a href="${pre}index.html#faq">자주묻는질문</a></li>
  </ul></nav>
  <div class="hd-btns"><a href="tel:01021516813" class="hd-call">☎ 전화문의</a><a href="https://open.kakao.com/o/s99iMK2i" target="_blank" rel="noopener" class="hd-call hd-kakao">💬 카톡문의</a></div>
  <button class="burger" onclick="document.getElementById('nav').classList.toggle('open')" aria-label="메뉴">☰</button>
</div></header>`;

const footer = (pre) => `
<footer><div class="wrap">
  <a href="${pre}index.html" class="logo"><span class="en gold">SHIRT WORLD</span><span class="ko">셔츠룸 월드</span></a>
  <p style="margin-top:14px">상호: 셔츠룸월드 | 고객센터: 010-2151-6813 | 이메일: contact@example.com</p>
  <p>© 2026 SHIRT WORLD. All rights reserved.</p>
  <div class="warn">본 사이트는 업소 정보를 제공하는 광고·안내 플랫폼이며, 게재된 주대·영업시간은 업소 사정에 따라 변경될 수 있습니다. 19세 미만 청소년의 출입 및 이용을 금합니다. 음주운전은 범죄입니다.</div>
</div></footer>`;

/* 제목·설명·공유 태그. 문구는 seo.js, 대표 이미지는 image(사이트 기준 경로) */
const seoOf = url => { const m = SEO[url.replace(SITE, '')]; if (!m) throw new Error('seo.js 에 없음: ' + url); return m; };
const IMAGES = {};   // sitemap 이미지 목록
const metaTags = (url, image) => { const [title, desc] = seoOf(url), img = encodeURI(`${SITE}/${image}`); IMAGES[url] = img;
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="${BRAND}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">`; };
const head = ({keywords, url, pre, image, type='article', extra=''}) => `<!DOCTYPE html>
<html lang="ko"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
${metaTags(url, image)}
${keywords?`<meta name="keywords" content="${esc(keywords)}">`:''}
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="${type}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700;900&family=Cinzel:wght@600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${pre}assets/board.css">
${extra}
</head><body>`;

const cta = (pre) => `<div class="cta-box"><div><b>지금 우리 동네 업소 확인하기</b><p>지역·업종·주대를 한 번에 비교하고 바로 예약하세요.</p></div><a class="btn-gold" href="${pre}index.html#venues">업소 목록 보기 →</a></div>`;

function renderBody(p, pre) {
  let html = p.body
    .replace(/\{\{CTA\}\}/g, cta(pre))
    .replace(/\{\{LINK:([\w-]+)\}\}/g, (_, s) => {
      const t = bySlug[s]; if (!t) throw new Error('없는 링크: ' + s);
      return `<a class="ilink" href="${s}.html">「${t.title}」</a>`;
    });
  const toc = [];
  let i = 0;
  html = html.replace(/<h2>(.*?)<\/h2>/g, (_, t) => { const id = 's' + (++i); toc.push([id, strip(t)]); return `<h2 id="${id}">${t}</h2>`; });
  return { html, toc };
}

/* ---------- article pages ---------- */
for (const p of POSTS) {
  const pre = '../';
  const url = `${SITE}/posts/${p.slug}.html`;
  const { html, toc } = renderBody(p, pre);
  const minutes = Math.max(3, Math.round(strip(p.body).length / 500));
  const ld = [
    { '@context':'https://schema.org', '@type':'Article', headline:p.title, description:seoOf(url)[1], image:encodeURI(`${SITE}/${ART[p.slug].og}`),
      datePublished:p.date, dateModified:p.date, author:{'@type':'Organization',name:BRAND},
      publisher:{'@type':'Organization',name:BRAND}, mainEntityOfPage:url, keywords:p.keywords },
    { '@context':'https://schema.org', '@type':'FAQPage',
      mainEntity:p.faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}})) },
    { '@context':'https://schema.org', '@type':'BreadcrumbList', itemListElement:[
      {'@type':'ListItem',position:1,name:'홈',item:SITE+'/'},
      {'@type':'ListItem',position:2,name:'가이드 매거진',item:SITE+'/board.html'},
      {'@type':'ListItem',position:3,name:p.title,item:url}]},
  ];
  const related = p.related.map(s => bySlug[s]).filter(Boolean);
  const idx = POSTS.indexOf(p), prev = POSTS[idx-1], next = POSTS[idx+1];

  const page = head({ keywords:p.keywords, url, pre, image:ART[p.slug].og,
    extra:`<script type="application/ld+json">${JSON.stringify(ld)}</script>` })
  + header(pre) + `
<div id="progress"></div>
<article class="post">
  <div class="post-hero" style="--c:${p.color}"><div class="wrap narrow">
    <nav class="crumb" aria-label="breadcrumb"><a href="${pre}index.html">홈</a> › <a href="${pre}board.html">가이드 매거진</a> › <span>${p.cat}</span></nav>
    <span class="cat">${p.cat}</span>
    <h1>${p.title}</h1>
    <div class="meta">${BRAND} 에디터 · <time datetime="${p.date}">${p.date.replace(/-/g,'.')}</time> · 읽는 시간 약 ${minutes}분</div>
  </div></div>
  <div class="wrap narrow">
    <figure class="gart">${art(p, pre, false)}</figure>
    <p class="lead">${p.hook}</p>
    <div class="content">${html}</div>

    <section class="pfaq"><h2>자주 묻는 질문</h2>
      ${p.faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
    </section>

    <section class="related"><h2>이 글을 읽은 분들이 함께 본 글</h2><div class="rgrid">
      ${related.map(r=>`<a href="${r.slug}.html" class="rcard"><div class="rth">${art(r, pre)}</div><b>${r.title}</b></a>`).join('')}
    </div></section>

    <div class="pager">
      ${prev?`<a href="${prev.slug}.html"><small>← 이전 글</small>${prev.title}</a>`:'<span></span>'}
      <a href="${pre}board.html" class="list">목록</a>
      ${next?`<a href="${next.slug}.html" style="text-align:right"><small>다음 글 →</small>${next.title}</a>`:'<span></span>'}
    </div>
  </div>
</article>` + footer(pre) + `
<script>
addEventListener('scroll',()=>{const h=document.documentElement;document.getElementById('progress').style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%'});
</script>
</body></html>`;
  fs.writeFileSync(path.join(ROOT, 'posts', p.slug + '.html'), page);
}

/* ---------- board list ---------- */
const cats = ['전체', ...new Set(POSTS.map(p => p.cat))];
const board = head({ image:ART['first-visit-checklist'].og, type:'website',
  keywords:'셔츠룸 가이드, 하이퍼퍼블릭 가이드, 셔츠룸 주대, 룸 이용방법', url:`${SITE}/board.html`, pre:'',
  extra:`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'ItemList',
    itemListElement:POSTS.map((p,i)=>({'@type':'ListItem',position:i+1,url:`${SITE}/posts/${p.slug}.html`,name:p.title}))})}</script>` })
+ header('') + `
<div class="board-hero"><div class="wrap">
  <div class="en">GUIDE MAGAZINE</div>
  <h1>셔츠룸·하이퍼퍼블릭 <span class="gold">이용 가이드</span></h1>
  <p>알고 가면 더 즐겁다. 처음부터 끝까지 필요한 모든 정보</p>
</div></div>
<div class="wrap board">
  <div class="cats">${cats.map((c,i)=>`<button class="${i?'':'on'}" data-c="${c}">${c}</button>`).join('')}</div>
  <div class="feature">
    <a href="posts/${POSTS[0].slug}.html" class="fcard" style="--c:${POSTS[0].color}">
      <span class="cat">BEST · ${POSTS[0].cat}</span><h2>${POSTS[0].title}</h2><p>${strip(POSTS[0].hook)}</p><em>읽어보기 →</em></a>
  </div>
  <ul class="plist" id="plist">
  ${POSTS.map(p=>`<li data-c="${p.cat}"><a href="posts/${p.slug}.html">
    <div class="th">${art(p, '')}</div>
    <div class="tx"><b>${p.title}</b><p>${p.desc}</p><small>${p.cat} · ${p.date.replace(/-/g,'.')} · ${BRAND}</small></div></a></li>`).join('')}
  </ul>
</div>` + footer('') + `
<script>
document.querySelectorAll('.cats button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.cats button').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('#plist li').forEach(li=>li.style.display=(b.dataset.c==='전체'||li.dataset.c===b.dataset.c)?'':'none');
});
</script></body></html>`;
fs.writeFileSync(path.join(ROOT, 'board.html'), board);

/* ---------- index: latest posts block ---------- */
const idxPath = path.join(ROOT, 'index.html');
let index = fs.readFileSync(idxPath, 'utf8');
const latest = `<!-- POSTS:START -->
<section id="magazine" style="padding-top:0"><div class="wrap">
  <div class="sec-hd"><div class="en">GUIDE MAGAZINE</div><h2>알고 가면 <span class="gold">더 즐겁다</span></h2><p>처음 가는 분을 위한 필독 가이드</p><div class="bar"></div></div>
  <div class="grid">${POSTS.slice(0,8).map(p=>`
    <a class="card" href="posts/${p.slug}.html"><div class="thumb gthumb">${art(p, '')}</div>
    <div class="info"><h3 class="gtit">${p.title}</h3><p style="font-size:13px;color:var(--sub);flex:1">${p.desc.slice(0,60)}…</p><span class="call" style="margin-top:12px">자세히 보기</span></div></a>`).join('')}
  </div>
  <div style="text-align:center;margin-top:30px"><a href="board.html" class="hd-call" style="display:inline-block">가이드 전체 보기 →</a></div>
</div></section>
<!-- POSTS:END -->`;
if (index.includes('<!-- POSTS:START -->')) index = index.replace(/<!-- POSTS:START -->[\s\S]*?<!-- POSTS:END -->/, latest);
else index = index.replace('<!-- PARTNER -->', latest + '\n\n<!-- PARTNER -->');
if (!index.includes('<li><a href="board.html">')) index = index.replace('<li><a href="#guide">이용안내</a></li>', '<li><a href="board.html">가이드 매거진</a></li>\n    <li><a href="#guide">이용안내</a></li>');
const home = SITE + '/';
const homeSeo = `<!-- SEO:START (seo.js 에서 수정) -->
${metaTags(home, ART['shirtroom-guide'].og)}
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<script type="application/ld+json">${JSON.stringify([
  { '@context':'https://schema.org', '@type':'WebSite', name:BRAND, alternateName:'SHIRT WORLD', url:home, inLanguage:'ko-KR', description:seoOf(home)[1] },
  { '@context':'https://schema.org', '@type':'ItemList', name:'지역별 셔츠룸 업소', itemListElement:VENUES.map((v,i)=>({'@type':'ListItem',position:i+1,name:v.name,url:`${SITE}/venue/${v.slug}.html`})) }])}</script>
<!-- SEO:END -->`;
index = index.replace(/<!-- SEO:START[\s\S]*?<!-- SEO:END -->/, () => homeSeo);
fs.writeFileSync(idxPath, index);

require('./build-areas.js')({ ROOT, SITE, BRAND, REGIONS, VENUES, head, header, footer, esc, seoOf });

/* ---------- sitemap / robots ---------- */
const urls = ['/', '/board.html', '/area.html', ...POSTS.map(p => `/posts/${p.slug}.html`),
  ...REGIONS.map(r => `/area/${r.slug}.html`), ...REGIONS.map(r => `/roomsalon/${r.slug}.html`), ...VENUES.map(v => `/venue/${v.slug}.html`)];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(u=>`  <url><loc>${SITE}${u}</loc><lastmod>${new Date().toISOString().slice(0,10)}</lastmod><image:image><image:loc>${IMAGES[SITE+u]}</image:loc></image:image></url>`).join('\n')}
</urlset>\n`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`완료: 글 ${POSTS.length}개, board.html, sitemap.xml, robots.txt`);
