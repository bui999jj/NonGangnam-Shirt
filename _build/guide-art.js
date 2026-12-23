/* 필독 가이드 애니메이션 그림 (SVG). build.js 가 img/guide/ 에 저장합니다.
   ART[slug] = { file, alt, svg } */
const W = 1200, H = 675, INK = '#1a1220', GOLD = '#d4af37', LG = '#f5d77a';
const FONT = "font-family=\"'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif\"";

const CSS = `
.blink{animation:blink 4s infinite}.b2{animation-delay:1.3s}
@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}
.bob{animation:bob 2.6s ease-in-out infinite}.bob2{animation:bob 3.1s ease-in-out -1s infinite}
@keyframes bob{50%{transform:translateY(-9px)}}
.sway{animation:sway 2.2s ease-in-out infinite alternate}
@keyframes sway{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
.wave{animation:wave 1.1s ease-in-out infinite alternate}
@keyframes wave{from{transform:rotate(-9deg)}to{transform:rotate(11deg)}}
.pulse{animation:pulse 1.7s ease-in-out infinite}
@keyframes pulse{50%{transform:scale(1.08)}}
.glow{animation:glow 2.4s ease-in-out infinite}
@keyframes glow{50%{opacity:.45}}
.flick{animation:flick 5s infinite}
@keyframes flick{0%,40%,44%,48%,100%{opacity:1}42%,46%{opacity:.35}}
.tw{animation:tw 2s ease-in-out infinite}
@keyframes tw{50%{opacity:.15}}
.rise{animation:rise 3.6s ease-in infinite}
@keyframes rise{0%{transform:translateY(40px);opacity:0}20%{opacity:1}80%{opacity:1}100%{transform:translateY(-150px);opacity:0}}
.spin{animation:spin 8s linear infinite}.spinf{animation:spin 3s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.pop{animation:pop 7s ease-out infinite both}
@keyframes pop{0%{transform:scale(0);opacity:0}6%{transform:scale(1.2);opacity:1}10%,90%{transform:scale(1);opacity:1}97%,100%{transform:scale(1);opacity:0}}
.eq{animation:eq .8s ease-in-out infinite alternate}
@keyframes eq{from{transform:scaleY(.25)}to{transform:scaleY(1)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

const txt = (x, y, s, t, fill = '#fff', extra = '') => `<text x="${x}" y="${y}" font-size="${s}" font-weight="900" text-anchor="middle" fill="${fill}" ${FONT} ${extra}>${t}</text>`;
const org = (x, y) => `transform-origin:${x}px ${y}px`;
const delay = d => `animation-delay:${d}s`;

const SKIN = '#f6cfae', SKIN2 = '#eebf98';
const HAIR = {
  short: c => `<path d="M-60-78C-66-150-20-164 8-158C48-158 66-122 60-76C54-92 48-104 38-112C14-100-22-102-42-112C-52-102-56-92-60-78Z" fill="${c}"/>`,
  part: c => `<path d="M-60-74C-72-140-34-168 6-160C54-162 68-116 60-74C56-94 46-108 34-114C6-118-14-124-28-134C-34-114-54-100-60-74Z" fill="${c}"/>`,
  spike: c => `<path d="M-60-76L-68-120L-48-124L-46-156L-20-146L0-172L16-148L44-158L46-128L68-122L60-76C54-94 46-104 38-110C10-102-20-102-42-110C-52-102-56-92-60-76Z" fill="${c}"/>`,
  bun: c => `<circle cx="0" cy="-168" r="25" fill="${c}"/><path d="M-61-66C-72-146-28-160 0-158C36-160 72-140 61-66C58-92 46-112 26-122C4-104-40-102-52-98C-58-88-59-78-61-66Z" fill="${c}"/>`,
};
const MOUTH = {
  smile: `<path d="M-18-46Q0-26 18-46" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  open: `<path d="M-20-48Q0-52 20-48Q16-20 0-20Q-16-20-20-48Z" fill="#7d2434"/><path d="M-11-27Q0-36 11-27Q6-20 0-20Q-6-20-11-27Z" fill="#f08a8a"/>`,
  think: `<path d="M-10-40Q2-46 14-40" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  sing: `<ellipse cx="0" cy="-37" rx="13" ry="16" fill="#7d2434"/><ellipse cx="0" cy="-29" rx="8" ry="6" fill="#f08a8a"/>`,
};
/* 인물: (0,0)=목 아래. arms: [팔꿈치x,y, 손x,y] */
function person(o) {
  const { x, y, s = 1, flip, hair = 'short', hc = '#2a1c18', suit = '#27304f', shirt = '#fff', tie = '#b3202e', face = 'smile',
    L = [-104, 120, -88, 205], R = [104, 120, 88, 205], la = '', ra = '', glasses, stub, vest, bow, head = '', hand = '', handL = '', body = 'bob', len = 330, brow = 0 } = o;
  const sl = vest ? shirt : suit;
  const arm = (sg, [ex, ey, hx, hy], cls, held) => `<g class="${cls}" style="${org(sg * 66, 44)}"><path d="M${sg * 66} 48L${ex} ${ey}L${hx} ${hy}" fill="none" stroke="${INK}" stroke-width="45" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M${sg * 66} 48L${ex} ${ey}L${hx} ${hy}" fill="none" stroke="${sl}" stroke-width="37" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${hx}" cy="${hy}" r="21" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>${held ? `<g transform="translate(${hx} ${hy})">${held}</g>` : ''}</g>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g class="${body}">
<path d="M-92 ${len}L-88 62C-86 24-50 14-24 8L24 8C50 14 86 24 88 62L92 ${len}Z" fill="${suit}" stroke="${INK}" stroke-width="5"/>
<path d="M-27 8L0 ${vest ? 96 : 122}L27 8Z" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
${vest ? `<path d="M0 96V${len}" stroke="${INK}" stroke-width="3"/><circle cx="10" cy="125" r="4" fill="${GOLD}"/><circle cx="10" cy="155" r="4" fill="${GOLD}"/>` : `<path d="M-27 8L-46 34L-28 50L0 122L28 50L46 34L27 8" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`}
${bow ? `<path d="M0 26L-24 13V41ZM0 26L24 13V41Z" fill="${tie}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : `<path d="M-9 20H9L6 34L12 88L0 104L-12 88L-6 34Z" fill="${tie}" stroke="${INK}" stroke-width="3"/>`}
${arm(-1, L, la, handL)}
<g class="${head}" style="${org(0, 0)}"><rect x="-17" y="-32" width="34" height="46" rx="14" fill="${SKIN2}"/>
<circle cx="-59" cy="-68" r="13" fill="${SKIN}" stroke="${INK}" stroke-width="4"/><circle cx="59" cy="-68" r="13" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>
<path d="M-58-84C-58-134 58-134 58-84C60-40 34-10 0-10C-34-10-60-40-58-84Z" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>
${stub ? `<path d="M-52-56C-46-24-24-12 0-12C24-12 46-24 52-56C40-40 24-54 0-54C-24-54-40-40-52-56Z" fill="${hc}" opacity=".28"/>` : ''}
${HAIR[hair](hc)}
<g class="blink ${o.b2 ? 'b2' : ''}" style="${org(0, -74)}"><ellipse cx="-22" cy="-74" rx="7.5" ry="10" fill="${INK}"/><ellipse cx="22" cy="-74" rx="7.5" ry="10" fill="${INK}"/><circle cx="-19" cy="-78" r="3" fill="#fff"/><circle cx="25" cy="-78" r="3" fill="#fff"/></g>
<path d="M-34 ${-95 + brow}Q-22-103-11 ${-95 - brow}M11 ${-95 - brow}Q22-103 34 ${-95 + brow}" fill="none" stroke="${hc}" stroke-width="6" stroke-linecap="round"/>
<ellipse cx="-38" cy="-54" rx="9" ry="6" fill="#f08a7a" opacity=".5"/><ellipse cx="38" cy="-54" rx="9" ry="6" fill="#f08a7a" opacity=".5"/>
${glasses ? `<g fill="none" stroke="${INK}" stroke-width="4"><rect x="-41" y="-91" width="36" height="32" rx="10"/><rect x="5" y="-91" width="36" height="32" rx="10"/><path d="M-5-77H5"/></g>` : ''}
${MOUTH[face]}</g>
${arm(1, R, ra, hand)}
</g></g>`;
}
const bubble = (x, y, w, h, t, o = {}) => `<g class="${o.cls || 'pulse'}" style="${org(x, y)}"><path d="M${x + (o.tx || 0) - 16} ${y + h / 2 - 6}L${x + (o.tx || 0) + (o.dx || 0)} ${y + h / 2 + 34}L${x + (o.tx || 0) + 18} ${y + h / 2 - 6}Z" fill="#fff" stroke="${INK}" stroke-width="5"/>
<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.min(h / 2, 34)}" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M${x + (o.tx || 0) - 13} ${y + h / 2 - 6}H${x + (o.tx || 0) + 15}" stroke="#fff" stroke-width="10"/>${txt(x, y + (o.fs || 34) * .36, o.fs || 34, t, o.fill || INK)}</g>`;
const stars = n => Array.from({ length: n }, (_, i) => `<circle class="tw" style="${delay(-(i * .37) % 2)}" cx="${(i * 197 + 60) % W}" cy="${(i * 83) % 230 + 18}" r="${1.5 + i % 3}" fill="#ffe9a8"/>`).join('');
const city = (c, y = 520) => Array.from({ length: 13 }, (_, i) => { const h = 130 + (i * 97) % 190, x = i * 95 - 10; return `<rect x="${x}" y="${y - h}" width="88" height="${h}" fill="${c}"/>` + Array.from({ length: 8 }, (_, k) => (i * 3 + k * 5) % 4 ? `<rect class="${k % 3 ? '' : 'tw'}" style="${delay(-(i + k) * .3)}" x="${x + 16 + (k % 2) * 34}" y="${y - h + 18 + (k >> 1) * 32}" width="20" height="15" fill="#ffd873" opacity=".65"/>` : '').join(''); }).join('');
const notes = (c, pts) => pts.map(([x, y], i) => `<g class="rise" style="${delay(-i * .8)}"><path d="M${x} ${y}V${y - 46}L${x + 32} ${y - 56}V${y - 10}" fill="none" stroke="${c}" stroke-width="6"/><ellipse cx="${x - 9}" cy="${y}" rx="12" ry="9" fill="${c}"/><ellipse cx="${x + 23}" cy="${y - 10}" rx="12" ry="9" fill="${c}"/></g>`).join('');
const neon = (x, y, w, h, t, c, fs) => `<g class="flick"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="16" fill="#0d0912" stroke="${c}" stroke-width="6"/><rect class="glow" x="${x - w / 2 - 8}" y="${y - h / 2 - 8}" width="${w + 16}" height="${h + 16}" rx="22" fill="none" stroke="${c}" stroke-width="5" opacity=".6"/>${txt(x, y + fs * .36, fs, t, '#fff', `stroke="${c}" stroke-width="1.5"`)}</g>`;
const shirt = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22-60L-70-36L-92 14L-62 28L-52 8V74H52V8L62 28L92 14L70-36L22-60L0-34Z" fill="#fff" stroke="${c}" stroke-width="7" stroke-linejoin="round"/><path d="M-22-60L-26-26L0-34L26-26L22-60M0-34V74" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/></g>`;
const mic = `<g transform="rotate(-24)"><rect x="-8" y="-20" width="16" height="66" rx="7" fill="#333" stroke="${INK}" stroke-width="3"/><circle cy="-34" r="20" fill="#cfd3dc" stroke="${INK}" stroke-width="4"/><path d="M-18-34H18M0-52V-16" stroke="#8a90a0" stroke-width="3"/></g>`;
const phone = `<rect x="-15" y="-34" width="30" height="58" rx="7" fill="#20242e" stroke="${LG}" stroke-width="3"/>`;
const check = (x, y, s = 1, c = '#22a861') => `<path d="M${x - 14 * s} ${y}L${x - 3 * s} ${y + 12 * s}L${x + 17 * s} ${y - 14 * s}" fill="none" stroke="${c}" stroke-width="${9 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
const star = (x, y, r, i) => { let p = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; p += `${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)} `; } return `<g class="pop" style="${org(x, y)};${delay(i * .35)}"><polygon points="${p}" fill="${LG}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`; };
const sofa = (x, y, w, c) => `<g stroke="${INK}" stroke-width="5"><rect x="${x}" y="${y}" width="${w}" height="190" rx="40" fill="${c}"/><rect x="${x - 34}" y="${y + 66}" width="76" height="160" rx="32" fill="${c}"/><rect x="${x + w - 42}" y="${y + 66}" width="76" height="160" rx="32" fill="${c}"/></g>`;
const table = (y, c = '#3a2417') => `<rect x="-10" y="${y}" width="1220" height="${H - y + 10}" fill="${c}" stroke="${INK}" stroke-width="6"/><path d="M0 ${y + 16}H1200" stroke="${GOLD}" stroke-width="4" opacity=".7"/>`;
const glass = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-24-58H24L18 0H-18Z" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="4"/><path d="M-21-34H21L17-3H-17Z" fill="#e2a13a"/><rect x="-9" y="-30" width="15" height="14" rx="3" fill="#fff" opacity=".6"/></g>`;

const S = {};
S['shirtroom-guide'] = ['#2b1a45', '#120b1f', `${stars(26)}${city('#1b1230')}
<rect y="520" width="1200" height="155" fill="#231733"/><path d="M430 675L520 520H740L830 675Z" fill="#8e1f33"/><path d="M430 675L520 520M830 675L740 520" stroke="${GOLD}" stroke-width="7"/>
<rect x="480" y="150" width="300" height="372" rx="14" fill="#3b2230" stroke="${GOLD}" stroke-width="9"/><rect class="glow" x="505" y="250" width="250" height="272" fill="#ffcf6b"/><path d="M630 250V522" stroke="${INK}" stroke-width="5"/><circle cx="612" cy="392" r="8" fill="${INK}"/><circle cx="648" cy="392" r="8" fill="${INK}"/>
${neon(630, 98, 430, 92, 'SHIRT ROOM', '#ff5fa2', 50)}<g class="sway" style="${org(630, 150)}">${shirt(630, 208, .62, GOLD)}</g>
${person({ x: 930, y: 330, s: 1.12, hair: 'part', suit: '#3a1626', vest: 1, bow: 1, tie: GOLD, face: 'open', L: [-128, 92, -196, 96], la: 'wave', body: 'bob2', b2: 1, len: 340 })}
${person({ x: 250, y: 345, s: 1.12, hair: 'spike', hc: '#4a2c1c', suit: '#2f5d8c', tie: '#ffd166', face: 'smile', R: [118, 100, 60, 20], len: 340 })}
${bubble(255, 92, 270, 84, '처음인데…?', { tx: 10, dx: -4 })}${bubble(975, 84, 250, 84, '어서오세요!', { cls: 'bob', tx: -30 })}`];

S['hyperpublic-guide'] = ['#5a1240', '#1a0716', `
${[0, 1, 2, 3, 4].map(i => `<g class="sway" style="${org(600, 60)};${delay(-i * .6)}"><path d="M600 60L${60 + i * 240} 675H${190 + i * 240}Z" fill="${['#ff5fa2', '#ffd166', '#61d9ff', '#b388ff', '#7cf5a5'][i]}" opacity=".13"/></g>`).join('')}
<rect x="345" y="178" width="510" height="285" rx="18" fill="#0e0a18" stroke="${GOLD}" stroke-width="8"/>${txt(600, 262, 50, 'HYPER PUBLIC', '#ff8ac0', 'class="glow"')}
${Array.from({ length: 13 }, (_, i) => `<rect class="eq" style="${org(0, 440)};${delay(-(i * .23) % 1.6)};animation-duration:${.6 + i % 4 * .15}s" x="${382 + i * 34}" y="${440 - 70 - i * 31 % 70}" width="22" height="${70 + i * 31 % 70}" rx="5" fill="${['#ff5fa2', '#ffd166', '#61d9ff'][i % 3]}"/>`).join('')}
<path d="M600 0V34" stroke="#ccc" stroke-width="5"/><g><circle cx="600" cy="90" r="56" fill="#aab4d8" stroke="${INK}" stroke-width="5"/>${[-36, -12, 12, 36].map((d, i) => `<path class="tw" style="${delay(-i * .4)}" d="M${600 - 48 + Math.abs(d) * .4} ${90 + d}H${648 - Math.abs(d) * .4}" stroke="#fff" stroke-width="9" stroke-dasharray="13 9"/>`).join('')}</g>
${person({ x: 235, y: 318, s: 1.18, hair: 'spike', hc: '#5a3418', suit: '#c2356f', tie: '#ffd166', face: 'sing', R: [112, 104, 44, 6], hand: mic, L: [-128, 34, -158, -70], la: 'wave', head: 'sway' })}
${person({ x: 965, y: 318, s: 1.18, hair: 'part', glasses: 1, suit: '#2b5f9e', tie: '#ff8a3d', face: 'open', L: [-126, 34, -140, -74], R: [126, 34, 140, -74], la: 'wave', ra: 'wave', body: 'bob2', b2: 1 })}
${table(588)}${glass(430, 588)}${glass(770, 588)}<ellipse cx="600" cy="586" rx="92" ry="18" fill="#eee" stroke="${INK}" stroke-width="4"/><circle cx="560" cy="566" r="19" fill="#e4443a"/><circle cx="600" cy="560" r="21" fill="#7cc34a"/><circle cx="642" cy="566" r="19" fill="#f4a72c"/>
${notes(LG, [[370, 190], [810, 200], [70, 260], [1110, 260]])}`];

S['shirtroom-vs-hyperpublic'] = ['#111827', '#0a0a12', `
<path d="M0 0H660L540 675H0Z" fill="#59430f"/><path d="M660 0H1200V675H540Z" fill="#5b123a"/>
<g class="glow"><circle cx="215" cy="265" r="190" fill="${GOLD}" opacity=".16"/></g><g class="glow" style="${delay(-1.2)}"><circle cx="985" cy="265" r="190" fill="#ff5fa2" opacity=".18"/></g>
<path d="M660 0L540 675" stroke="#fff" stroke-width="9"/>
<g class="bob">${shirt(215, 268, 1.5, '#8a6a14')}</g><g class="bob2"><g transform="translate(925 350) rotate(9) scale(2.5)">${glass(0, 0)}</g><g transform="translate(1048 350) rotate(-9) scale(2.5)">${glass(0, 0)}</g></g>${notes(LG, [[75, 260], [340, 250]])}
${neon(215, 470, 290, 84, '셔츠룸', GOLD, 46)}${neon(985, 470, 330, 84, '하이퍼퍼블릭', '#ff5fa2', 42)}
${txt(215, 570, 30, '텐션 · 단체 · 이벤트', '#ffe9a8')}${txt(985, 570, 30, '대화 · 접대 · 예산 관리', '#ffc4dc')}
${person({ x: 600, y: 405, s: 1.18, hair: 'short', suit: '#30405f', tie: '#ffd166', face: 'think', brow: 4, R: [92, 118, 24, 2], L: [-104, 128, 20, 142], head: 'sway' })}
<g class="pulse" style="${org(600, 118)}"><circle cx="600" cy="118" r="78" fill="#e23a4a" stroke="#fff" stroke-width="8"/>${txt(600, 142, 66, 'VS')}</g>
<g class="tw">${txt(455, 330, 72, '?', LG)}</g><g class="tw" style="${delay(-1)}">${txt(745, 330, 72, '?', '#ff9cc6')}</g>`];

const coin = (x, y, d) => `<g class="fly" style="${delay(d)}"><circle cx="${x}" cy="${y}" r="35" fill="#ffd34d" stroke="${INK}" stroke-width="5"/>${txt(x, y + 14, 38, '₩', '#8a5a00')}</g>`;
S['no-extra-cost'] = ['#12463a', '#071512', `<style>.fly{animation:fly 2.8s ease-in infinite}@keyframes fly{0%{transform:translate(290px,-60px);opacity:0}15%{opacity:1}50%{transform:translate(0,0)}100%{transform:translate(230px,250px) rotate(200deg);opacity:0}}.hit{animation:hit .93s ease-out infinite}@keyframes hit{50%{transform:scale(1.03)}}</style>
${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 150} 0V675" stroke="#fff" opacity=".04" stroke-width="60"/>`).join('')}
<g class="sway" style="${org(205, 70)}"><path d="M75 80H335V520L313 500L292 520L270 500L248 520L227 500L205 520L183 500L162 520L140 500L118 520L97 500L75 520Z" fill="#fffdf4" stroke="${INK}" stroke-width="5"/>${txt(205, 140, 38, '계산서', INK)}<path d="M100 165H310" stroke="${INK}" stroke-width="3" stroke-dasharray="9 7"/>
${['기본 세트', '룸 이용', '안주'].map((t, i) => `<text x="100" y="${212 + i * 50}" font-size="29" font-weight="700" fill="#444" ${FONT}>${t}</text>${check(290, 202 + i * 50, .8)}`).join('')}
<rect x="92" y="345" width="226" height="112" rx="14" fill="#e6f7ec" stroke="#22a861" stroke-width="4"/>${txt(205, 385, 28, '추가비용', '#167a45')}${txt(205, 440, 48, '0원', '#d02c3a')}</g>
${person({ x: 565, y: 330, s: 1.3, hair: 'part', hc: '#35221a', suit: '#1f7a5c', tie: '#ffd166', face: 'open', R: [120, 92, 178, 62], L: [-126, 30, -118, -76], la: 'wave' })}
<g class="hit" style="${org(850, 330)}"><path d="M850 165Q925 212 985 205Q992 405 850 490Q708 405 715 205Q775 212 850 165Z" fill="#2f86d6" stroke="${INK}" stroke-width="7"/><path d="M850 198Q912 236 957 233Q958 384 850 454Q742 384 743 233Q788 236 850 198Z" fill="#59b0f5"/>${check(850, 325, 3.4, '#fff')}</g>
${coin(1010, 215, 0)}${coin(1020, 315, -.93)}${coin(1005, 415, -1.86)}${bubble(1050, 80, 230, 76, '추가요금 NO!', { fs: 29, fill: '#d02c3a', tx: -60, dx: -20 })}`];

S['hyperpublic-fixed-price'] = ['#2f2f6b', '#0c0c20', `<style>.scan{animation:scan 7s ease-in-out infinite}@keyframes scan{0%,100%{transform:translate(0,0)}22%{transform:translate(150px,72px)}45%{transform:translate(0,146px)}70%{transform:translate(150px,218px)}}</style>${stars(18)}
<g><rect x="90" y="70" width="500" height="535" rx="26" fill="#fffdf4" stroke="${INK}" stroke-width="7"/><rect x="90" y="70" width="500" height="92" rx="26" fill="${GOLD}" stroke="${INK}" stroke-width="7"/>${txt(340, 134, 46, '정찰제 세트표', INK)}
${[['룸 이용', 1], ['기본 주류', 1], ['기본 안주', 1], ['시간 연장', 0], ['주류 추가', 0]].map(([t, ok], i) => `<text x="135" y="${230 + i * 73}" font-size="36" font-weight="700" fill="#333" ${FONT}>${t}</text><g class="pop" style="${org(490, 218 + i * 73)};${delay(i * .5)}"><rect x="425" y="${194 + i * 73}" width="130" height="50" rx="25" fill="${ok ? '#22a861' : '#e2574a'}"/>${txt(490, 229 + i * 73, 28, ok ? '포함' : '별도')}</g><path d="M120 ${256 + i * 73}H560" stroke="#ddd" stroke-width="3"/>`).join('')}</g>
<g class="scan"><circle cx="250" cy="215" r="66" fill="#bfe6ff" opacity=".35"/><circle cx="250" cy="215" r="66" fill="none" stroke="${INK}" stroke-width="16"/><circle cx="250" cy="215" r="66" fill="none" stroke="#e9edf5" stroke-width="7"/><path d="M298 263L352 317" stroke="${INK}" stroke-width="28" stroke-linecap="round"/><path d="M300 265L350 315" stroke="#8a4b22" stroke-width="16" stroke-linecap="round"/></g>
${person({ x: 860, y: 345, s: 1.35, hair: 'short', glasses: 1, suit: '#8a5a2b', tie: '#2f86d6', face: 'think', brow: 4, L: [-138, 100, -192, 52], R: [104, 120, 34, 4], la: 'wave', head: 'sway' })}
<g class="sway" style="${org(1080, 60)}"><path d="M1080 60V120" stroke="#fff" stroke-width="5"/><path d="M1080 112L1148 160V290H1012V160Z" fill="#e23a4a" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="1080" cy="150" r="11" fill="#fff"/>${txt(1080, 218, 38, '정찰')}${txt(1080, 262, 38, '가격')}</g>
${bubble(760, 82, 270, 82, '어디까지 포함?', { fs: 33, tx: 50, dx: 14 })}`];

S['first-visit-checklist'] = ['#7a3b16', '#1d0d05', `<style>.pen{animation:pen 7s linear infinite}@keyframes pen{0%{transform:translate(0,0)}${[1, 2, 3, 4, 5, 6].map(i => `${i * 9}%{transform:translate(0,${i * 60}px)}`).join('')}100%{transform:translate(0,360px)}}</style>${Array.from({ length: 12 }, (_, i) => `<circle class="tw" style="${delay(-i * .3)}" cx="${40 + i * 105}" cy="${40 + i * 151 % 580}" r="${10 + i % 4 * 7}" fill="${LG}" opacity=".12"/>`).join('')}
<rect x="470" y="48" width="560" height="600" rx="30" fill="#8a5a2b" stroke="${INK}" stroke-width="8"/><rect x="500" y="98" width="500" height="522" rx="12" fill="#fffdf4" stroke="${INK}" stroke-width="4"/><rect x="650" y="22" width="200" height="66" rx="20" fill="#c9ced8" stroke="${INK}" stroke-width="7"/>${txt(750, 150, 36, '방문 전 체크 7', '#a03a12')}
${['정식 업소 확인', '주대 · 포함 내역', '시간 · 연장 요금', '결제 수단', '예약 완료', '신분증 챙기기', '귀가 방법'].map((t, i) => `<rect x="535" y="${176 + i * 60}" width="42" height="42" rx="9" fill="#fff" stroke="${INK}" stroke-width="5"/><text x="602" y="${209 + i * 60}" font-size="32" font-weight="700" fill="#333" ${FONT}>${t}</text><g class="pop" style="${org(556, 197 + i * 60)};${delay(i * .63)}">${check(556, 195 + i * 60, 1.15, '#e2402f')}</g>`).join('')}
<g class="pen"><g transform="translate(588 190) rotate(38)"><path d="M0 0L-13-30V-150H13V-30Z" fill="#ffd34d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M0 0L-6-14H6Z" fill="${INK}"/><rect x="-13" y="-172" width="26" height="24" rx="6" fill="#f08a8a" stroke="${INK}" stroke-width="5"/></g></g>
${person({ x: 245, y: 340, s: 1.32, hair: 'spike', hc: '#3a2418', suit: '#d9682b', tie: '#2f86d6', face: 'open', R: [126, 86, 176, 34], L: [-104, 128, -72, 205], ra: 'wave' })}
${bubble(240, 80, 290, 84, '이것만 확인!', { fs: 36 })}
<g class="bob2"><rect x="1050" y="430" width="124" height="82" rx="10" fill="#dcecff" stroke="${INK}" stroke-width="5"/><circle cx="1082" cy="464" r="15" fill="#5a7aa8"/><path d="M1108 456H1156M1108 474H1146M1066 494H1156" stroke="#5a7aa8" stroke-width="6"/></g>`];

S['reservation-tips'] = ['#0f4a6b', '#051520', `<style>.call{animation:tw 1.2s infinite}</style>${stars(20)}<path d="M600 0V675" stroke="#fff" stroke-width="7" stroke-dasharray="22 16" opacity=".35"/><rect x="600" width="600" height="675" fill="#40152c" opacity=".75"/>
<g><circle cx="600" cy="178" r="98" fill="#fffdf4" stroke="${GOLD}" stroke-width="13"/>${Array.from({ length: 12 }, (_, i) => `<path d="M600 95V108" stroke="${INK}" stroke-width="${i % 3 ? 4 : 8}" transform="rotate(${i * 30} 600 178)"/>`).join('')}<g class="spin" style="${org(600, 178)}"><path d="M600 178V132" stroke="${INK}" stroke-width="11" stroke-linecap="round"/></g><g class="spinf" style="${org(600, 178)}"><path d="M600 178V108" stroke="#e23a4a" stroke-width="6" stroke-linecap="round"/></g><circle cx="600" cy="178" r="9" fill="${INK}"/></g>
${person({ x: 235, y: 345, s: 1.28, hair: 'spike', hc: '#4a2c1c', suit: '#2f86d6', tie: '#ffd166', face: 'open', R: [122, 72, 72, -52], hand: phone, L: [-112, 122, -66, 200] })}
${person({ x: 965, y: 345, s: 1.28, hair: 'bun', hc: '#2a1a22', suit: '#7a1f3d', vest: 1, bow: 1, tie: GOLD, face: 'smile', L: [-122, 72, -72, -52], handL: phone, R: [110, 116, 54, 168], body: 'bob2', b2: 1, hand: `<g transform="translate(-20 14) rotate(-8)"><rect x="-52" y="-44" width="104" height="92" rx="8" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="-52" y="-44" width="104" height="26" rx="8" fill="#e23a4a" stroke="${INK}" stroke-width="5"/>${check(0, 16, 1.4)}</g>` })}
${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle class="call" style="${delay(i * .16 - 1.2)}" cx="${435 + i * 55}" cy="${352 - Math.sin(i / 6 * Math.PI) * 32}" r="10" fill="${LG}"/>`).join('')}
${bubble(215, 84, 330, 84, '11시, 6명이요!', { fs: 36, tx: 10 })}${bubble(975, 84, 330, 84, '룸 준비할게요!', { fs: 36, cls: 'bob', tx: -10 })}
<g class="pulse" style="${org(600, 590)}"><rect x="430" y="545" width="340" height="90" rx="45" fill="#22a861" stroke="#fff" stroke-width="6"/>${check(482, 588, 1.1, '#fff')}${txt(618, 604, 40, '대기 0분')}</g>`];

S['shirtroom-manners'] = ['#4b2768', '#150a1f', `<style>.bow{animation:bow 3.4s ease-in-out infinite}@keyframes bow{0%,25%,85%,100%{transform:rotate(0)}45%,65%{transform:rotate(17deg)}}.bowm{animation:bowm 3.4s ease-in-out infinite}@keyframes bowm{0%,25%,85%,100%{transform:rotate(0)}45%,65%{transform:rotate(-17deg)}}</style>
${sofa(170, 330, 860, '#6d2140')}
<g><rect x="355" y="36" width="490" height="124" rx="62" fill="#0d0912" stroke="${GOLD}" stroke-width="7"/>${[0, 1, 2, 3, 4].map(i => star(432 + i * 84, 100, 38, i)).join('')}</g>
<g class="bow" style="${org(330, 600)}">${person({ x: 330, y: 335, s: 1.25, hair: 'short', suit: '#30405f', tie: '#ffd166', face: 'smile', L: [-104, 112, -20, 168], R: [104, 112, 20, 168], body: '' })}</g>
<g class="bowm" style="${org(870, 600)}">${person({ x: 870, y: 335, s: 1.25, hair: 'bun', hc: '#3a2030', suit: '#8b1e3f', vest: 1, bow: 1, tie: GOLD, face: 'smile', L: [-104, 112, -20, 168], R: [104, 112, 20, 168], body: '', b2: 1 })}</g>
${bubble(136, 190, 236, 78, '감사합니다!', { fs: 34, tx: 70, dx: 34 })}${bubble(1064, 190, 236, 78, '환영합니다!', { fs: 34, tx: -70, dx: -34, cls: 'bob' })}
${[[560, 420], [640, 400], [600, 330]].map(([x, y], i) => `<path class="rise" style="${delay(-i * 1.2)}" d="M${x} ${y}c-34-24-40-58-14-58q12 0 14 14q2-14 14-14c26 0 20 34-14 58Z" fill="#ff6f91" stroke="${INK}" stroke-width="4"/>`).join('')}
${table(590)}${glass(520, 590)}${glass(680, 590)}<g class="pulse" style="${org(600, 632)}">${txt(600, 648, 36, 'MANNER = VIP', LG)}</g>`];

S['business-entertainment-hyperpublic'] = ['#1f2a44', '#0a0d18', `<style>.shake{animation:shake .7s ease-in-out infinite alternate}@keyframes shake{from{transform:translateY(-7px)}to{transform:translateY(7px)}}</style>
<rect x="70" y="40" width="1060" height="410" fill="#0e1530"/><svg x="70" y="40" width="1060" height="410" viewBox="70 40 1060 410">${stars(26)}<circle cx="1010" cy="110" r="38" fill="#fff3c4"/>${city('#1c2750', 460)}</svg><path d="M70 40H1130V450H70ZM423 40V450M777 40V450" fill="none" stroke="${GOLD}" stroke-width="10"/>
${person({ x: 285, y: 318, s: 1.3, hair: 'part', glasses: 1, suit: '#2b3a5e', tie: '#e23a4a', face: 'open', R: [150, 118, 220, 128], L: [-108, 126, -78, 205] })}
${person({ x: 915, y: 318, s: 1.3, hair: 'short', hc: '#6b6b72', stub: 1, suit: '#4a4a52', tie: '#2f86d6', face: 'smile', L: [-150, 118, -220, 128], R: [108, 126, 78, 205], body: 'bob', b2: 1 })}
<g class="shake"><g stroke="${INK}" stroke-width="5"><rect x="556" y="458" width="88" height="54" rx="26" fill="${SKIN}"/><path d="M584 458V496M604 458V500M624 460V498" stroke-width="4"/></g></g>
${[0, 1, 2, 3, 4, 5].map(i => `<path class="tw" style="${delay(-i * .3)}" d="M600 425V385" stroke="${LG}" stroke-width="9" stroke-linecap="round" transform="rotate(${-75 + i * 30} 600 480)"/>`).join('')}
${bubble(600, 215, 330, 92, '좋은 인연입니다', { fs: 37, tx: 0 })}
${table(585)}${glass(190, 585)}${glass(1010, 585)}<g transform="translate(600 585)"><rect x="-86" y="-14" width="172" height="26" rx="5" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M-66-1H20" stroke="#99a" stroke-width="5"/><circle class="pulse" style="${org(52, -1)}" cx="52" cy="-1" r="9" fill="#e23a4a"/></g>`];

const META = {
  'shirtroom-guide': ['셔츠룸가이드', '셔츠룸에 처음 온 손님을 매니저가 반갑게 맞이하는 애니메이션 그림'],
  'hyperpublic-guide': ['하이퍼퍼블릭가이드', '하이퍼퍼블릭룸에서 노래하며 즐기는 두 친구 애니메이션 그림'],
  'shirtroom-vs-hyperpublic': ['셔츠룸하이퍼퍼블릭비교', '셔츠룸과 하이퍼퍼블릭 사이에서 고민하는 손님 애니메이션 그림'],
  'no-extra-cost': ['추가비용없이즐기는법', '방패로 추가비용을 막고 추가비용 0원 계산서를 받은 손님 애니메이션 그림'],
  'hyperpublic-fixed-price': ['하이퍼퍼블릭정찰제주대', '돋보기로 정찰제 세트의 포함 내역을 확인하는 애니메이션 그림'],
  'first-visit-checklist': ['첫방문체크리스트', '첫 방문 전 체크리스트 7가지를 하나씩 확인하는 애니메이션 그림'],
  'reservation-tips': ['예약하고대기없이입장', '전화로 예약하고 대기 없이 입장하는 애니메이션 그림'],
  'shirtroom-manners': ['셔츠룸매너', '손님과 매니저가 서로 정중하게 인사하는 애니메이션 그림'],
  'business-entertainment-hyperpublic': ['거래처접대하이퍼퍼블릭', '야경이 보이는 룸에서 거래처와 악수하는 애니메이션 그림'],
};
module.exports = Object.fromEntries(Object.entries(META).map(([k, [name, alt]]) => {
  const [c1, c2, body] = S[k];
  return [k, { file: `img/guide/${name}.svg`, og: `img/guide/${name}.jpg`, alt, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><title>${alt}</title><style>${CSS}</style><defs><radialGradient id="bg" cx=".5" cy=".35" r=".85"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#bg)"/>${body}</svg>`.replace(/ class=""/g, '').replace(/\n\s*/g, '\n') }];
}));
