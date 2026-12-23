/* 지역 가이드 페이지 생성
   - area/<slug>.html      : "<지역> 셔츠룸" 가이드 (긴 글 + 업소 소개)
   - roomsalon/<slug>.html : "<지역> 룸싸롱" 가이드
   build-areas.js 에서 호출됩니다. 지역별 고유 문장은 region-content.js */
const fs = require('fs');
const path = require('path');
const C = require('./region-content.js');

const KAKAO = 'https://open.kakao.com/o/s99iMK2i';
const strip = s => s.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

module.exports = function (ctx) {
  const { ROOT, SITE, BRAND, REGIONS, VENUES, head, header, footer, ld, crumbLd, bg, badges, infoTable, btns, vIn, rphoto, rimg } = ctx;
  fs.mkdirSync(path.join(ROOT, 'roomsalon'), { recursive: true });
  const report = [];

  const venueRows = (list, pre) => list.map(v => `<article class="vrow" id="${v.slug}">
      <a class="vth" href="${pre}venue/${v.slug}.html" style="--img:${bg(v)};background-position:${v.imgPos||'center'}"><div class="badges">${badges(v)}</div>${v.img?'':`<span class="mono">${v.short}</span>`}</a>
      <div class="vtx">
        <h3><a href="${pre}venue/${v.slug}.html">${v.name}</a></h3>
        <p class="catch">“${v.catch}”</p>
        <p>${v.intro}</p>
        ${infoTable(v)}
        ${btns(v, pre)}
      </div></article>`).join('');

  const cta = (n) => `<div class="cta-box"><div><b>${n} 예약·상담은 지금 바로</b><p>인원·시간·예산만 말씀하시면 맞는 룸으로 안내해 드립니다.</p></div><div class="cta-2"><a class="btn-gold" href="tel:01021516813">☎ 전화문의</a><a class="kk" href="${KAKAO}" target="_blank" rel="noopener">💬 카톡문의</a></div></div>`;

  function page({ r, kind, pre, url, title, desc, keywords, h1, cat, lead, sections, faq, crumbName, otherLink }) {
    const list = vIn(r), kn = kind === 'shirt' ? '셔츠룸' : '룸싸롱', og = encodeURI(`${SITE}/${rphoto(r, kn)}`);
    let i = 0; const toc = [];
    const body = sections.map(([h, html]) => { const id = 's' + (++i); toc.push([id, h]); return `<h2 id="${id}">${h}</h2>\n${html}`; }).join('\n');
    const html = head({ title, desc, keywords, url, pre,
      extra: `<meta property="og:image" content="${og}"><meta property="og:image:width" content="1000"><meta property="og:image:height" content="625">`
        + ld(crumbLd([['홈', SITE + '/'], ['지역별 업소', SITE + '/area.html'], [crumbName, url]]))
        + ld({ '@context':'https://schema.org', '@type':'Article', image:og, headline:h1.replace(/<[^>]+>/g,''), description:desc, author:{'@type':'Organization',name:BRAND}, publisher:{'@type':'Organization',name:BRAND}, mainEntityOfPage:url, keywords })
        + ld({ '@context':'https://schema.org', '@type':'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type':'Question', name:q, acceptedAnswer:{ '@type':'Answer', text:a } })) })
        + ld({ '@context':'https://schema.org', '@type':'ItemList', name:crumbName, itemListElement: list.map((v, k) => ({ '@type':'ListItem', position:k+1, name:v.name, url:`${SITE}/venue/${v.slug}.html` })) }) })
    + header(pre, 'area') + `
<div id="progress"></div>
<div class="post-hero" style="--c:${r.color}"><div class="wrap">
  <nav class="crumb"><a href="${pre}index.html">홈</a> › <a href="${pre}area.html">지역별 업소</a> › <span>${crumbName}</span></nav>
  <span class="cat">${cat}</span>
  <h1>${h1}</h1>
  <p class="sub">${r.headline}</p>
  <div class="chips">${list.map(v => `<a href="#${v.slug}">${v.short}</a>`).join('')}<a href="${otherLink[0]}" class="alt">${otherLink[1]} →</a></div>
</div></div>
<div class="wrap narrow">
  <figure class="gart rphoto">${rimg(r, kn, pre, false)}<figcaption>${crumbName} 분위기 참고용 이미지 사진 · 실제 업소의 룸과 다를 수 있습니다</figcaption></figure>
  <p class="lead">${lead}</p>
  <div class="content guide-body">${body}</div>
  ${cta(r.name)}
  <section class="pfaq"><h2>자주 묻는 질문</h2>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
  <section class="others"><h2 class="st"><small>MORE</small>함께 보면 좋은 페이지</h2>
    <div class="chips big"><a href="${otherLink[0]}">${otherLink[1]}</a><a href="${pre}posts/shirtroom-guide.html">셔츠룸이란?</a><a href="${pre}posts/no-extra-cost.html">추가비용 없이 즐기는 법</a><a href="${pre}posts/first-visit-checklist.html">첫 방문 체크리스트</a></div>
    <h2 class="st"><small>OTHER AREAS</small>다른 지역 ${kind === 'shirt' ? '셔츠룸' : '룸싸롱'}</h2>
    <div class="chips big">${REGIONS.filter(x => x !== r).map(x => `<a href="${kind === 'shirt' ? '' : ''}${x.slug}.html">${x.name} ${kind === 'shirt' ? '셔츠룸' : '룸싸롱'}</a>`).join('')}</div>
  </section>
</div>` + footer(pre) + `
<script>addEventListener('scroll',()=>{const h=document.documentElement;document.getElementById('progress').style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%'});</script>
</body></html>`;
    const len = strip(`${lead} ${body} ${faq.flat().join(' ')}`).length;
    return { html, len };
  }

  for (const r of REGIONS) {
    const c = C[r.slug]; if (!c) throw new Error('region-content 없음: ' + r.slug);
    const n = r.name, list = vIn(r), hasH = list.some(v => v.hyper), pre = '../';
    const names = list.map(v => v.short).join('·');
    const hyperNames = list.filter(v => v.hyper).map(v => v.short).join('·');
    const L = s => `<a class="ilink" href="${pre}posts/${s[0]}.html">「${s[1]}」</a>`;

    /* ===== <지역> 셔츠룸 ===== */
    const s = page({ r, kind:'shirt', pre, url:`${SITE}/area/${r.slug}.html`, crumbName:`${n} 셔츠룸`,
      title:`${n} 셔츠룸 추천 ${list.length}곳${hasH ? '·하이퍼퍼블릭' : ''} | ${n} 셔츠룸 가이드 (주대·위치·예약) | ${BRAND}`,
      desc:`${n} 셔츠룸 ${names} 소개와 ${r.hub} 상권 분석, 주대·시스템, 첫 방문 체크리스트까지. ${n}에서 셔츠룸 찾기 전 필독 가이드.`,
      keywords:`${n} 셔츠룸, ${n}셔츠룸, ${n} 셔츠룸 추천, ${n} 셔츠룸 주대, ${n} 셔츠룸 가격${hasH ? `, ${n} 하이퍼퍼블릭, ${n} 하퍼` : ''}, ${list.map(v => v.name).join(', ')}`,
      h1:`${n} 셔츠룸 <span class="gold">완벽 가이드</span>`, cat:`AREA GUIDE · ${n} 셔츠룸`,
      lead:c.s_hook, otherLink:[`${pre}roomsalon/${r.slug}.html`, `${n} 룸싸롱 가이드`],
      sections:[
        [`${n} 셔츠룸, 왜 ${n}일까?`, `
<div class="hook"><b>이 글 하나로 끝내세요.</b> ${n} 상권의 특징, 등록 업소 ${list.length}곳(${names}), 주대 확인법과 첫 방문 체크리스트까지 순서대로 정리했습니다.</div>
<p>${c.s_why}</p>
<p>${r.intro}</p>
<ul class="check">${r.points.map(p => `<li>${p}</li>`).join('')}</ul>`],
        [`${n} 상권 한눈에 보기`, `
<table class="t"><tr><th>구분</th><th>내용</th></tr>
<tr><td>주요 상권</td><td>${r.hub}</td></tr><tr><td>지하철</td><td>${r.subway}</td></tr>
<tr><td>행정구역</td><td>${r.full}</td></tr><tr><td>등록 업소</td><td>${list.length}곳 (${names})</td></tr></table>
<h3>1차에서 2차까지, ${n}의 동선</h3>
<p>${c.route}</p>
<div class="tip"><b>💡 ${n} 이용 팁</b><br>${r.tip}</div>`],
        [`${n} 셔츠룸 업소 소개`, `
<p>셔츠룸 월드에 등록된 ${n} 업소 ${list.length}곳입니다.${hasH ? ` 이 중 <b>${hyperNames}</b>은(는) 하이퍼퍼블릭(하퍼)도 함께 운영해, 분위기에 맞춰 고를 수 있습니다.` : ''} 주대와 영업시간은 요일·인원에 따라 달라질 수 있으니 방문 전 전화나 카톡으로 꼭 확인하세요.</p>
<div class="vlist">${venueRows(list, pre)}</div>`],
        [`${n} 셔츠룸 이용 시스템과 주대`, `
<p>처음 ${n} 셔츠룸을 찾는 분들이 가장 궁금해하는 건 “들어가면 어떻게 진행되고, 얼마가 나오느냐”입니다. 업소마다 세부 방식은 다르지만 큰 흐름은 비슷합니다.</p>
<ol><li><b>예약·도착</b> — 인원과 도착 시간을 알려두면 룸이 준비된 상태로 바로 입장할 수 있습니다.</li>
<li><b>주대 안내</b> — 기본 주대, 이용 시간, 포함 내역을 설명받습니다. <u>이 단계에서 금액을 숫자로 확인하는 것</u>이 가장 중요합니다.</li>
<li><b>초이스</b> — 셔츠룸의 핵심 단계입니다. 업소마다 횟수 규칙이 다르니 미리 물어보세요.</li>
<li><b>본 시간</b> — 보통 기본 1시간~1시간 30분 동안 노래와 대화, 이벤트가 이어집니다.</li>
<li><b>연장 여부 결정 → 계산</b> — 연장은 별도 요금이니 들어가기 전에 일행과 정해두면 좋습니다.</li></ol>
<p>${n} 셔츠룸은 1인 기준 정찰제로 안내하는 곳이 많고, 강남 대비 주대 부담이 적은 편입니다. 다만 주류 업그레이드, 추가 주문, 연장, 봉사료 포함 여부에 따라 최종 금액이 달라집니다. 자세한 내용은 ${L(['shirtroom-guide','셔츠룸이란? 처음 가는 분을 위한 완벽 가이드'])}와 ${L(['no-extra-cost','추가비용 없이 즐기는 법'])}에 정리해 두었습니다.</p>`],
        [`이런 모임에 ${n} 셔츠룸을 추천합니다`, `
<p>${c.who}</p>
${hasH ? `<table class="t"><tr><th>이런 자리라면</th><th>추천</th></tr>
<tr><td>6명 이상 회식·생일·축하 자리</td><td><b>셔츠룸</b> — 활기와 이벤트</td></tr>
<tr><td>2~5명, 대화 중심, 접대</td><td><b>하이퍼퍼블릭</b> — 차분함과 정찰제</td></tr>
<tr><td>룸이 처음이거나 예산이 빠듯할 때</td><td><b>하이퍼퍼블릭</b>부터 시작</td></tr></table>
<p>두 업종의 차이가 궁금하다면 ${L(['shirtroom-vs-hyperpublic','셔츠룸 vs 하이퍼퍼블릭, 나에게 맞는 곳은?'])}을 참고하세요.</p>` : `<p>조용한 대화가 목적이라면 하이퍼퍼블릭이 더 맞을 수도 있습니다. 차이는 ${L(['shirtroom-vs-hyperpublic','셔츠룸 vs 하이퍼퍼블릭, 나에게 맞는 곳은?'])}에서 확인하세요.</p>`}`],
        [`${n} 셔츠룸 첫 방문 체크리스트`, `
<p>${n}에서 처음 셔츠룸을 간다면, 출발 전에 아래 항목만 확인하세요. 1분이면 충분합니다.</p>
<ul class="check">
<li>연락처·위치가 공개된 업소인가? (길거리 호객은 따라가지 않기)</li>
<li>인원 기준 주대와 포함 내역을 <b>숫자로</b> 들었는가?</li>
<li>기본 시간과 연장 요금을 알고 있는가?</li>
<li>카드·법인카드 결제가 되는가?</li>
<li>${n} 지역 특성상 금·토 밤이라면 예약을 했는가?</li>
<li>신분증을 챙겼는가? (만 19세 이상만 출입 가능)</li>
<li>귀가 방법(택시·대리운전)을 정했는가?</li></ul>
<p>더 자세한 내용은 ${L(['first-visit-checklist','처음 방문 전 꼭 확인할 체크리스트 7가지'])}, 예약 요령은 ${L(['reservation-tips','예약하면 뭐가 좋을까?'])}, 매너는 ${L(['shirtroom-manners','셔츠룸 기본 매너 & 에티켓'])}에서 확인하세요.</p>`],
        [`마무리: ${n}에서 기분 좋은 밤을 보내려면`, `
<p>${n} 셔츠룸을 제대로 즐기는 방법은 생각보다 단순합니다. <b>미리 알아보고, 예약하고, 주대를 숫자로 확인하는 것.</b> 이 세 가지만 지켜도 “괜히 갔다”는 후회는 거의 사라집니다. ${r.hub}은(는) 1차부터 2차까지 한 동네에서 해결할 수 있는 상권이라, 동선만 잘 짜면 이동 시간과 귀가 부담까지 줄일 수 있습니다.</p>
<p>마음에 드는 업소가 있다면 아래 버튼으로 바로 문의하세요. 인원, 방문 시간, 원하는 분위기를 말씀해 주시면 ${n}에서 그날 모임에 맞는 룸으로 안내해 드립니다. 그리고 즐거운 자리의 마무리는 언제나 안전한 귀가입니다. 술을 마셨다면 택시나 대리운전을 이용하세요.</p>`],
      ],
      faq:[
        [`${n} 셔츠룸은 어디에 모여 있나요?`, `${n} 셔츠룸은 주로 ${r.hub}에 모여 있습니다. 지하철은 ${r.subway}을(를) 이용하면 편리합니다.`],
        [`${n} 셔츠룸 주대는 얼마인가요?`, `업소·요일·인원에 따라 다릅니다. ${n} 셔츠룸은 1인 기준 정찰제로 안내하는 곳이 많으니, 방문 전 전화나 카톡으로 총액과 포함 내역을 확인하세요.`],
        [`${n} 셔츠룸은 예약이 필요한가요?`, `예약 없이도 방문할 수 있지만 금·토 밤이나 단체 모임이라면 예약을 권장합니다. 예약하면 대기 없이 인원에 맞는 룸으로 바로 입장할 수 있습니다.`],
        ...(hasH ? [[`${n}에 하이퍼퍼블릭도 있나요?`, `네. ${hyperNames}은(는) 셔츠룸과 하이퍼퍼블릭(하퍼)을 함께 운영합니다. 예약할 때 원하는 쪽을 말씀하시면 됩니다.`]] : []),
      ] });
    fs.writeFileSync(path.join(ROOT, 'area', r.slug + '.html'), s.html);

    /* ===== <지역> 룸싸롱 ===== */
    const m = page({ r, kind:'room', pre, url:`${SITE}/roomsalon/${r.slug}.html`, crumbName:`${n} 룸싸롱`,
      title:`${n} 룸싸롱 추천 가이드 | ${n} 룸 고르는 법·셔츠룸·하이퍼퍼블릭 비교 | ${BRAND}`,
      desc:`${n} 룸싸롱 찾기 전 필독. ${n} 상권의 룸 문화, 룸싸롱·셔츠룸·하이퍼퍼블릭 차이, 추천 업소 ${list.length}곳(${names}), 접대·회식 팁과 비용 체크법.`,
      keywords:`${n} 룸싸롱, ${n}룸싸롱, ${n} 룸살롱, ${n} 룸 추천, ${n} 접대 장소, ${n} 회식 2차, ${n} 셔츠룸${hasH ? `, ${n} 하이퍼퍼블릭` : ''}`,
      h1:`${n} 룸싸롱 <span class="gold">고르는 법</span>`, cat:`AREA GUIDE · ${n} 룸싸롱`,
      lead:c.r_hook, otherLink:[`${pre}area/${r.slug}.html`, `${n} 셔츠룸 가이드`],
      sections:[
        [`${n} 룸싸롱, 요즘은 어떻게 고를까?`, `
<div class="hook"><b>3줄 요약</b><br>① ${n}의 룸 수요는 ${r.hub}에 모여 있다<br>② 요즘은 전통 룸싸롱 대신 <b>가격이 명확한 셔츠룸·하이퍼퍼블릭</b>을 고르는 손님이 늘었다<br>③ 업종 차이와 비용 구조만 알면 실패하지 않는다</div>
<p>${c.r_scene}</p>
<p>${r.intro}</p>`],
        [`룸싸롱 · 셔츠룸 · 하이퍼퍼블릭, 무엇이 다를까?`, `
<p>‘룸’이라고 다 같은 곳이 아닙니다. 셋 다 룸 형태의 유흥주점이지만 분위기와 가격 구조가 다릅니다. ${n}에서 룸을 찾기 전에 차이부터 정리해 두세요.</p>
<table class="t"><tr><th>구분</th><th>전통 룸싸롱</th><th>셔츠룸</th><th>하이퍼퍼블릭</th></tr>
<tr><td>분위기</td><td>격식·고급</td><td>활기·이벤트</td><td>차분·프라이빗</td></tr>
<tr><td>가격 구조</td><td>업소별 편차 큼</td><td>1인 기준 정찰제 많음</td><td>세트 정찰제</td></tr>
<tr><td>진행 속도</td><td>여유</td><td>빠름</td><td>여유</td></tr>
<tr><td>추천 상황</td><td>고급 접대</td><td>회식·단체·축하</td><td>접대·소규모·첫 방문</td></tr></table>
<p>셔츠룸은 셔츠 콘셉트의 초이스 시스템과 밝은 분위기가 특징이고, 하이퍼퍼블릭은 퍼블릭룸의 합리적인 가격에 고급 룸 수준의 응대를 더한 업종입니다. 각각의 자세한 설명은 ${L(['shirtroom-guide','셔츠룸이란?'])}과 ${L(['hyperpublic-guide','하이퍼퍼블릭이란?'])}에서 확인하세요.</p>`],
        [`${n}에서 셔츠룸·하이퍼퍼블릭을 고르는 이유`, `
<h3>1. 계산서가 예측 가능하다</h3>
<p>룸 문화에서 가장 큰 불만은 “들어갈 때와 나올 때 금액이 다르다”는 것입니다. 정찰제 중심의 셔츠룸·하이퍼퍼블릭은 포함 내역이 명확해 ${n}에서 회식비나 접대비 예산을 미리 정해두기 좋습니다.</p>
<h3>2. ${n} 안에서 해결된다</h3>
<p>${n} 손님이 강남까지 나가면 이동 시간과 귀가 비용이 만만치 않습니다. ${r.hub} 안에서 1차부터 2차까지 해결하면 시간도 비용도 아낄 수 있습니다.</p>
<h3>3. 처음 가도 부담이 적다</h3>
<p>시스템이 단순하고 설명이 명확해서, 룸 문화가 처음인 분이나 오랜만에 가는 분도 금방 적응합니다.${hasH ? ` 특히 ${hyperNames}처럼 셔츠룸과 하이퍼퍼블릭을 함께 운영하는 곳은 그날 모임 성격에 맞춰 고를 수 있습니다.` : ''}</p>`],
        [`${n} 추천 업소 ${list.length}곳`, `
<p>${n}에서 룸을 찾는 분께 추천하는 셔츠룸 월드 등록 업소입니다. 주대·영업시간은 변동될 수 있으니 방문 전 꼭 확인하세요.</p>
<div class="vlist">${venueRows(list, pre)}</div>`],
        [`${n} 접대·회식 장소로 이용할 때`, `
<p>${c.r_tip}</p>
<h3>${n} 동선 미리 보기</h3>
<p>${c.route}</p>
<div class="tip"><b>💡 접대라면 이것만은 꼭</b><br>예약 시 “조용한 룸”을 요청하고, 법인카드 사용 가능 여부와 영수증 발행 방식을 미리 확인하세요. 계산은 거래처가 보지 않는 타이밍에 조용히 하는 것이 기본입니다. 자세한 내용은 ${L(['business-entertainment-hyperpublic','거래처 접대에 어울리는 하이퍼퍼블릭 고르는 법'])}을 참고하세요.</div>`],
        [`계산서에서 놀라지 않는 법`, `
<p>${n}에서든 어디서든, 룸 비용이 불어나는 지점은 정해져 있습니다. <b>연장, 주류 업그레이드, 추가 주문, 인원 변동, 봉사료·부가세</b> 다섯 가지입니다.</p>
<ul class="check">
<li>입장 전 “인원 기준 총액, 포함 주류·안주, 기본 시간”을 숫자로 확인</li>
<li>연장 여부는 들어가기 전에 일행과 미리 결정</li>
<li>주문 창구는 한 명으로 통일</li>
<li>중간에 “지금까지 얼마 나왔나요?” 확인 요청</li>
<li>계산 전 영수증 항목과 입장 때 들은 내역 비교</li></ul>
<p>더 자세한 방법은 ${L(['no-extra-cost','추가비용 없이 즐기는 법'])}과 ${L(['hyperpublic-fixed-price','하이퍼퍼블릭 정찰제 주대, 정말 추가 요금이 없을까?'])}에서 확인하세요.</p>`],
        [`마무리: ${n}에서 실패 없는 룸 선택`, `
<p>정리하면, ${n}에서 룸을 고를 때 기억할 것은 세 가지입니다. 첫째, 모임의 목적(회식·접대·친구 모임)에 맞는 업종을 고를 것. 둘째, 예약 단계에서 인원 기준 총액과 포함 내역을 숫자로 확인할 것. 셋째, 귀가 동선까지 미리 정해둘 것. 이 기준만 있으면 ${r.hub}에서 굳이 여러 곳을 헤매지 않아도 됩니다.</p>
<p>${n} 업소에 대해 궁금한 점이 있다면 전화나 카카오톡으로 편하게 문의하세요. 방문 전에 주대와 시스템을 충분히 설명받고 가는 것이 가장 확실한 선택법입니다. 그리고 어떤 자리든 술을 마신 뒤에는 운전대를 잡지 마세요.</p>`],
      ],
      faq:[
        [`${n} 룸싸롱은 어디에 많나요?`, `${n}의 룸 업소는 주로 ${r.hub}에 모여 있습니다. 지하철은 ${r.subway}을(를) 이용하면 편리합니다.`],
        [`룸싸롱과 셔츠룸은 어떻게 다른가요?`, `둘 다 룸 형태의 유흥주점이지만, 셔츠룸은 셔츠 콘셉트의 초이스 시스템과 활기찬 분위기, 1인 기준 정찰제가 많다는 점이 특징입니다.`],
        [`${n}에서 접대 장소로는 어디가 좋나요?`, `대화가 중요한 접대라면 차분하고 정찰제인 하이퍼퍼블릭을, 분위기를 띄우는 회식이라면 셔츠룸을 추천합니다.${hasH ? ` ${n}에서는 ${hyperNames}이(가) 두 업종을 함께 운영합니다.` : ''}`],
        [`${n} 룸 비용은 미리 알 수 있나요?`, `네. 방문 전 전화나 카톡으로 인원 기준 총액, 포함 내역, 기본 시간, 연장 요금을 확인하면 대부분 미리 알 수 있습니다.`],
      ] });
    fs.writeFileSync(path.join(ROOT, 'roomsalon', r.slug + '.html'), m.html);
    report.push(`${n}: 셔츠룸 ${s.len}자 / 룸싸롱 ${m.len}자`);
  }
  return report;
};
