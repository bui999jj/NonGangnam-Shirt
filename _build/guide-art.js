/* 필독 가이드 애니메이션 그림: 수채화 배경(_build/art-bg/*.webp) + 움직이는 셀화풍 인물.
   배경을 고치면 node _build/render-art.js 실행 후 node _build/build.js */
const fs = require('fs'), path = require('path');
const W = 1200, H = 675, INK = '#4d3329', LG = '#ffe08a';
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

.drift{animation:drift 40s ease-in-out infinite alternate}@keyframes drift{from{transform:translateX(-38px)}to{transform:translateX(38px)}}
.wind{animation:wind 3s ease-in-out infinite alternate}@keyframes wind{from{transform:skewX(-2.5deg)}to{transform:skewX(3deg)}}
.fall{animation:fall 7s linear infinite}@keyframes fall{from{transform:translate(60px,-60px) rotate(0)}to{transform:translate(-160px,720px) rotate(420deg)}}
.fire{animation:fire 5s ease-in-out infinite}@keyframes fire{0%,100%{transform:translate(0,0);opacity:0}30%,70%{opacity:1}50%{transform:translate(26px,-60px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;


const txt = (x, y, s, t, fill = INK, extra = '') => `<text x="${x}" y="${y}" font-size="${s}" font-weight="800" text-anchor="middle" fill="${fill}" ${FONT} ${extra}>${t}</text>`;
const org = (x, y) => `transform-origin:${x}px ${y}px`, delay = d => `animation-delay:${d}s`;
const SKIN = '#f8d9bb', SH = '#e3b08d';
const st = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const dk = (c, k = .76) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
const lt = c => '#' + [1, 3, 5].map(i => Math.round(255 - (255 - parseInt(c.substr(i, 2), 16)) * .72).toString(16).padStart(2, '0')).join('');

/* 머리: 앞머리 가닥 + 그늘 + 윤기 */
const HAIR = {
  messy: c => ['', `<path d="M-47-70C-58-88-60-104-52-118L-62-122Q-50-130-44-134L-47-146Q-32-144-24-150L-20-162Q-6-154 6-156L18-164Q22-152 32-148L46-150Q44-138 50-130L62-126Q54-118 55-106C58-92 52-80 47-70C46-80 45-88 41-96Q36-84 27-80Q30-92 27-101Q16-86 2-82Q8-94 6-104Q-8-88-22-84Q-16-94-17-103Q-30-92-38-90Q-44-80-47-70Z" fill="${c}" ${st()}/><path d="M-36-126Q-14-146 14-142Q-8-134-24-116Z" fill="${lt(c)}" opacity=".75"/><path d="M30-138Q50-122 48-90Q42-110 28-118Z" fill="${dk(c)}"/>`],
  part: c => ['', `<path d="M-46-66C-60-100-54-140-22-150Q4-164 30-150C58-138 58-98 46-66Q46-86 38-100Q18-104 2-118Q-4-122-10-130Q-12-108-34-98Q-44-86-46-66Z" fill="${c}" ${st()}/><path d="M4-142Q32-142 42-118Q22-120 4-134Z" fill="${lt(c)}" opacity=".7"/><path d="M-10-130Q-6-140 4-146" fill="none" ${st(2)}/>`],
  bun: c => [`<circle cx="4" cy="-162" r="21" fill="${c}" ${st()}/><path d="M-50-104C-58-60-52-34-44-22Q-34-40-34-70H36Q36-40 46-22C56-36 58-64 50-104Z" fill="${dk(c)}" ${st()}/>`, `<path d="M-47-60C-62-106-46-150 0-151C46-150 62-106 47-60Q46-86 36-102Q24-90 8-88Q14-98 14-108Q-8-86-34-86Q-28-94-28-102Q-42-88-47-60Z" fill="${c}" ${st()}/><path d="M-32-126Q-10-144 18-138Q-8-132-22-116Z" fill="${lt(c)}" opacity=".7"/><path d="M-10-156Q4-146 20-154" fill="none" stroke="#c9524a" stroke-width="7"/>`],
};
const MOUTH = {
  smile: `<path d="M-11-34Q0-25 11-35" fill="none" ${st(3)}/>`,
  open: `<path d="M-14-38Q0-34 14-39Q11-19 0-19Q-11-20-14-38Z" fill="#a4463f" ${st(2.5)}/><path d="M-7-24Q0-29 7-24Q0-19-7-24Z" fill="#ee9a8c"/>`,
  think: `<path d="M-7-32Q1-36 9-31" fill="none" ${st(3)}/>`,
  sing: `<ellipse cy="-30" rx="9" ry="11" fill="#a4463f" ${st(2.5)}/><ellipse cy="-24" rx="5" ry="4" fill="#ee9a8c"/>`,
};
let uid = 0;
/* 인물: (0,0)=목 아래. L/R=[팔꿈치x,y,손x,y] */
function person(o) {
  const { x, y, s = 1, hair = 'messy', hc = '#5b3a2a', coat = '#5b7f8c', shirt = '#fbf3df', tie = '#c9524a', face = 'smile', L = [-84, 122, -74, 204], R = [84, 122, 74, 204],
    la = '', ra = '', glasses, stache, vest, bow, head = 'sway', hand = '', handL = '', body = 'bob', len = 360, brow = 0, scarf } = o, id = 'p' + (++uid);
  const sl = vest ? shirt : coat, [back, front] = HAIR[hair](hc);
  const arm = (sg, [ex, ey, hx, hy], cls, held) => { const d = `M${sg * 53} 48Q${(sg * 53 + ex) / 2 + sg * 5} ${(46 + ey) / 2 - 7} ${ex} ${ey}Q${(ex + hx) / 2} ${(ey + hy) / 2 + 5} ${hx} ${hy}`, a = Math.atan2(hy - ey, hx - ex) * 57.3;
    return `<g class="${cls}" style="${org(sg * 54, 46)}"><g transform="translate(${hx} ${hy}) rotate(${a.toFixed(0)})"><path d="M-8-13Q12-17 25-12Q33-8 32 0Q32 9 24 12Q8 16-8 13Z" fill="${SKIN}" ${st(2.6)}/><path d="M20-5H31M20 4H31" ${st(1.8)}/><path d="M4-13Q12-24 20-19Q20-13 12-9" fill="${SKIN}" ${st(2.4)}/></g>
<path d="${d}" fill="none" stroke="${INK}" stroke-width="37" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${sl}" stroke-width="31.5" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${dk(sl, .82)}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" transform="translate(${sg > 0 ? 8 : 7} 7)" opacity=".75"/><path d="M${ex - sg * 14} ${ey - 9}q${sg * 9} 3 ${sg * 14} 13" fill="none" ${st(2)}/>${held ? `<g transform="translate(${hx} ${hy})">${held}</g>` : ''}</g>`; };
  const bd = `M-84 ${len}Q-60 210-70 74C-70 34-46 20-20 9H20C46 20 70 34 70 74Q60 210 84 ${len}Z`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="${body}"><clipPath id="${id}"><path d="${bd}"/></clipPath>
<path d="${bd}" fill="${coat}" ${st()}/><g clip-path="url(#${id})"><path d="M36 0Q52 160 40 ${len}H100V0Z" fill="${dk(coat)}" opacity=".75"/><path d="M-60 60Q-66 180-56 ${len}" stroke="${lt(coat)}" stroke-width="9" fill="none" opacity=".6"/><path d="M-46 210Q-34 224-18 226M44 180Q30 200 18 204M-40 290Q-22 300-8 298" fill="none" ${st(2)}/></g>
<path d="M-21 8L0 ${vest ? 92 : 112}L21 8Z" fill="${shirt}" ${st(2.4)}/><path d="M8 20L0 ${vest ? 92 : 112}L21 8Z" fill="${dk(shirt, .87)}"/>
${bow ? `<path d="M0 25Q-14 10-23 15V37Q-14 40 0 25Q14 10 23 15V37Q14 40 0 25Z" fill="${tie}" ${st(2.4)}/>` : scarf ? '' : `<path d="M-7 18H7L5 30L9 78L0 92L-9 78L-5 30Z" fill="${tie}" ${st(2.4)}/>`}
<path d="M-21 8L-40 34L-23 47L0 ${vest ? 92 : 112}L23 47L40 34L21 8" fill="none" ${st(2.6)}/><path d="M0 ${vest ? 92 : 112}V${len}" ${st(2)}/>${[140, 180].map(q => `<circle cx="9" cy="${q}" r="4.2" fill="#e2b45a" ${st(1.6)}/>`).join('')}
${arm(-1, L, la, handL)}
<g class="${head}" style="${org(0, 0)};animation-duration:3.6s"><g transform="translate(0 11) scale(1.06)">${back}<path d="M-13-32H13V14Q0 24-13 14Z" fill="${SH}" ${st(2.4)}/>
<path d="M-41-76Q-55-80-53-64Q-50-50-38-54ZM41-76Q55-80 53-64Q50-50 38-54Z" fill="${SKIN}" ${st(2.6)}/>
<path d="M-43-92C-46-58-36-32-15-17Q0-9 15-17C36-32 46-58 43-92C38-128-38-128-43-92Z" fill="${SKIN}" ${st()}/><path d="M42-92C46-58 36-32 15-17Q8-13 0-12Q28-40 30-96Z" fill="${SH}" opacity=".42"/>
<g class="blink ${o.b2 ? 'b2' : ''}" style="${org(0, -62)}">${[-18, 18].map(e => `<ellipse cx="${e}" cy="-62" rx="7" ry="9.4" fill="#3a251e"/><ellipse cx="${e}" cy="-57.5" rx="4.4" ry="3.6" fill="#8a5a40"/><circle cx="${e - 2}" cy="-66" r="2.9" fill="#fff"/><path d="M${e - 9}-67Q${e}-75 ${e + 9}-67" fill="none" ${st(3)}/>`).join('')}</g>
<path d="M-29 ${-82 + brow}Q-20 ${-88 - brow * .3}-9 ${-83 - brow}M29 ${-82 + brow}Q20 ${-88 - brow * .3} 9 ${-83 - brow}" fill="none" stroke="${dk(hc, .9)}" stroke-width="4.6" stroke-linecap="round"/>
<path d="M1-54Q5-47 0-46" fill="none" ${st(2)}/><path d="M-34-46l5-6M-28-45l5-6M24-45l5-6M30-46l5-6" stroke="#e2806a" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
${MOUTH[face]}${stache ? `<path d="M0-43Q-14-48-24-37Q-10-35 0-39Q10-35 24-37Q14-48 0-43Z" fill="${hc}" ${st(2)}/>` : ''}
${glasses ? `<g fill="#fff" fill-opacity=".18" ${st(2.6)}><circle cx="-18" cy="-62" r="14.5"/><circle cx="18" cy="-62" r="14.5"/><path d="M-4-63Q0-67 4-63" fill="none"/></g>` : ''}
<g class="wind" style="${org(0, -100)}">${front}</g></g></g>
${scarf ? `<path d="M-34 4Q0 26 34 4L38 26Q0 48-38 26Z" fill="${scarf}" ${st()}/><g class="wave" style="${org(-28, 28)}"><path d="M-34 24Q-80 26-122 6Q-124 26-132 38Q-84 58-24 42Z" fill="${scarf}" ${st()}/></g>` : ''}
${arm(1, R, ra, hand)}</g></g>`;
}
const bubble = (x, y, w, h, t, o = {}) => { const a = x + (o.tx || 0), b = y + h / 2; return `<g class="${o.cls || 'bob'}"><path d="M${x} ${y - h / 2}C${x + w * .4} ${y - h / 2 - 3} ${x + w / 2} ${y - h * .3} ${x + w / 2} ${y}C${x + w / 2} ${y + h * .36} ${x + w * .36} ${b} ${a + 16} ${b}L${a + (o.dx || 0)} ${b + 30}L${a - 14} ${b}C${x - w * .36} ${b} ${x - w / 2} ${y + h * .36} ${x - w / 2} ${y}C${x - w / 2} ${y - h * .3} ${x - w * .4} ${y - h / 2 - 3} ${x} ${y - h / 2}Z" fill="#fffaf0" ${st()}/>${txt(x, y + (o.fs || 34) * .36, o.fs || 34, t, o.fill)}</g>`; };
const lantern = (x, y, s, t = '', c = '#f0a04b') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway" style="${org(0, -60)};${delay(-x % 3)}"><circle class="glow" r="105" fill="#ffd27a" opacity=".3"/><path d="M0-90V-48" ${st()}/><path d="M-24-46H24Q50-20 50 4T24 54H-24Q-50 30-50 4T-24-46Z" fill="${c}" ${st()}/><path d="M-10-46Q-26 0-10 54H10Q26 0 10-46Z" fill="#ffe3a0" opacity=".75"/><path d="M-42-24H42M-49 4H49M-42 32H42" stroke="${dk(c)}" stroke-width="2" opacity=".6"/><rect x="-24" y="-54" width="48" height="10" fill="${INK}"/><rect x="-24" y="50" width="48" height="10" fill="${INK}"/><path d="M0 60V84" stroke="#c9524a" stroke-width="5"/>${t ? txt(0, 19, 42, t, '#7c2f24') : ''}</g></g>`;
const flies = p => p.map(([x, y], i) => `<g class="fire" style="${delay(-i * .7)}"><circle cx="${x}" cy="${y}" r="15" fill="#fff0a0" opacity=".3"/><circle cx="${x}" cy="${y}" r="5" fill="#fffbd6"/></g>`).join('');
const petals = (k, c) => Array.from({ length: k }, (_, i) => `<g class="fall" style="${org((i * 173 + 90) % 1250, 0)};${delay(-i * .9)};animation-duration:${7 + i % 4}s"><path d="M${(i * 173 + 90) % 1250} 0q12-13 21 0q-9 12-21 0Z" fill="${c[i % c.length]}"/></g>`).join('');
const birds = (x, y) => `<g class="bob2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round">${[[0, 0], [54, 24], [96, -8]].map(([a, b]) => `<path d="M${x + a - 18} ${y + b - 7}q11-8 18 6q8-14 19-7"/>`).join('')}</g>`;
const notes = (c, pts) => pts.map(([x, y], i) => `<g class="rise" style="${delay(-i * .8)}"><path d="M${x} ${y}V${y - 46}L${x + 32} ${y - 56}V${y - 10}" fill="none" stroke="${c}" stroke-width="6"/><ellipse cx="${x - 9}" cy="${y}" rx="12" ry="9" fill="${c}"/><ellipse cx="${x + 23}" cy="${y - 10}" rx="12" ry="9" fill="${c}"/></g>`).join('');
const shirtIcon = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22-60L-70-36L-92 14L-62 28L-52 8V74H52V8L62 28L92 14L70-36L22-60L0-34Z" fill="#fffaf0" stroke="${c}" stroke-width="6" stroke-linejoin="round"/><path d="M-22-60L-26-26L0-34L26-26L22-60M0-34V74" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/></g>`;
const mic = `<g transform="translate(4 -8) rotate(-20)"><rect x="-7" y="-16" width="14" height="58" rx="6" fill="#6b5a52" ${st(2.4)}/><circle cy="-28" r="17" fill="#ddd3c0" ${st(2.6)}/><path d="M-15-28H15M0-43V-13" stroke="#9a8c7c" stroke-width="2.5"/></g>`;
const phone = `<path d="M-9-42Q10-48 15-32L16 22Q12 38-8 33L-12 18L2 14L0-24L-12-26Z" fill="#4a3f45" ${st(2.4)}/>`;
const check = (x, y, s = 1, c = '#c9453a') => `<path d="M${x - 14 * s} ${y}L${x - 3 * s} ${y + 12 * s}L${x + 17 * s} ${y - 14 * s}" fill="none" stroke="${c}" stroke-width="${8 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
const star = (x, y, r, i) => { let p = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .5 : r; p += `${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)} `; } return `<g class="pop" style="${org(x, y)};${delay(i * .35)}"><circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="#fff0a0" opacity=".25"/><polygon points="${p}" fill="${LG}" ${st(2.5)}/></g>`; };
const glass = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-22-54H22L17 0H-17Z" fill="#fff" fill-opacity=".4" ${st(2.5)}/><path d="M-19-32H19L16-3H-16Z" fill="#e0a044"/><rect x="-9" y="-29" width="14" height="13" rx="3" fill="#fff" opacity=".6"/><path d="M-15-47L-12-10" stroke="#fff" stroke-width="3" opacity=".8"/></g>`;
const board = (x, y, w, h, t, c) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="9" fill="${c}" ${st(4)}/><path d="M${x - w / 2 + 14} ${y - h / 2 + 13}h${w * .6}M${x - w * .1} ${y + h / 2 - 11}h${w * .5}" stroke="${dk(c)}" stroke-width="3" opacity=".6"/>${txt(x, y + 14, 40, t, '#fffaf0', `stroke="${INK}" stroke-width="6" paint-order="stroke"`)}`;

const S = {};
S['shirtroom-guide'] = `${lantern(430, 340, .78, '환')}${lantern(780, 340, .78, '영')}
${board(605, 175, 300, 74, '셔 츠 룸', '#8f4a3a')}<g class="wind" style="${org(605, 296)}"><path d="M526 296H684V400Q664 408 645 400Q625 408 606 400Q586 408 566 400Q546 408 526 400Z" fill="#3f6d7d" ${st()}/><path d="M566 318V400M645 318V400" ${st(2)}/>${shirtIcon(605, 350, .42, '#33525e')}</g>
${person({ x: 935, y: 345, s: 1.18, hair: 'part', hc: '#3f2e2a', coat: '#7c3f3f', vest: 1, bow: 1, tie: '#e2b45a', face: 'open', L: [-118, 84, -184, 74], la: 'wave', body: 'bob2', b2: 1 })}
${person({ x: 255, y: 355, s: 1.18, hair: 'messy', hc: '#7a4a2c', coat: '#4f7f94', scarf: '#e0954a', R: [104, 98, 44, 18] })}
${flies([[470, 560], [700, 600], [380, 470], [830, 520], [90, 420], [1110, 430]])}${bubble(255, 88, 270, 88, '처음인데…?', { tx: 10, dx: -4 })}${bubble(950, 82, 260, 86, '어서오세요!', { cls: 'bob2', tx: -14, dx: -4 })}`;
S['hyperpublic-guide'] = `${lantern(200, 130, .9)}${lantern(1000, 130, .9)}${lantern(600, 128, .72, '♪')}
${person({ x: 270, y: 330, s: 1.22, hair: 'messy', hc: '#8a5230', coat: '#c0604f', tie: '#f0c25e', face: 'sing', R: [98, 100, 34, 4], hand: mic, L: [-120, 34, -148, -56], la: 'wave' })}
${person({ x: 930, y: 330, s: 1.22, hair: 'part', hc: '#33303a', glasses: 1, coat: '#4a7a72', tie: '#e0954a', face: 'open', L: [-118, 34, -128, -58], R: [118, 34, 134, -58], la: 'wave', ra: 'wave', body: 'bob2', b2: 1 })}
${board(600, 432, 300, 72, '하이퍼퍼블릭', '#7d4256')}${glass(470, 594)}${glass(740, 594)}<ellipse cx="605" cy="592" rx="86" ry="15" fill="#f7eedb" ${st()}/><g ${st(2.5)}><circle cx="566" cy="572" r="18" fill="#d9534a"/><circle cx="605" cy="566" r="20" fill="#e9a23f"/><circle cx="644" cy="572" r="18" fill="#93b559"/></g>
${notes('#fff0b0', [[410, 270], [790, 280], [90, 330], [1110, 340]])}`;
S['shirtroom-vs-hyperpublic'] = `${birds(560, 90)}${petals(7, ['#fff', '#ffe27a', '#f8b7c0'])}<path d="M190 690V240M1010 690V240" stroke="${INK}" stroke-width="26"/><path d="M190 690V240M1010 690V240" stroke="#8a6040" stroke-width="20"/>
<g class="bob"><path d="M72 270H308V360H72L30 315Z" fill="#c98a3d" ${st(4)}/>${txt(186, 331, 46, '셔츠룸', '#fffaf0', `stroke="${INK}" stroke-width="6" paint-order="stroke"`)}</g><g class="bob2"><path d="M862 270H1128L1174 315L1128 360H862Z" fill="#b5566b" ${st(4)}/>${txt(1000, 330, 42, '하이퍼퍼블릭', '#fffaf0', `stroke="${INK}" stroke-width="6" paint-order="stroke"`)}</g>
<rect x="66" y="384" width="250" height="52" rx="8" fill="#fff6df" ${st()}/>${txt(191, 419, 25, '텐션 · 단체 · 이벤트')}<rect x="862" y="384" width="284" height="52" rx="8" fill="#fff6df" ${st()}/>${txt(1004, 419, 25, '대화 · 접대 · 예산 관리')}
<g class="bob2">${shirtIcon(190, 178, .8, '#a06a28')}</g><g class="bob"><g transform="translate(975 216) rotate(9) scale(1.5)">${glass(0, 0)}</g><g transform="translate(1046 216) rotate(-9) scale(1.5)">${glass(0, 0)}</g></g>
${person({ x: 600, y: 400, s: 1.3, hair: 'messy', hc: '#4a352c', coat: '#5f7391', scarf: '#c9524a', face: 'think', brow: 3, R: [84, 104, 18, 2], L: [-88, 122, 14, 138] })}
<g class="tw">${txt(462, 250, 76, '?', '#fffaf0', `stroke="${INK}" stroke-width="9" paint-order="stroke"`)}</g><g class="tw" style="${delay(-1)}">${txt(738, 250, 76, '?', '#fffaf0', `stroke="${INK}" stroke-width="9" paint-order="stroke"`)}</g>`;
const coin = (x, y, dx, d) => `<g class="fly" style="--x:${dx}px;${delay(d)}"><circle cx="${x}" cy="${y}" r="25" fill="#f2c14e" ${st()}/><circle cx="${x}" cy="${y}" r="18" fill="none" stroke="#b8862c" stroke-width="2.5"/>${txt(x, y + 10, 26, '₩', '#8a5a1c')}</g>`;
S['no-extra-cost'] = `<style>.fly{animation:fly 2.6s ease-in infinite}@keyframes fly{0%{transform:translate(0,-330px);opacity:0}12%{opacity:1}50%{transform:translate(0,0)}62%{transform:translate(calc(var(--x)*.4),-40px)}100%{transform:translate(var(--x),440px) rotate(260deg);opacity:0}}</style>${birds(180, 90)}
<g class="wave" style="${org(690, 420)};animation-duration:2.6s"><path d="M690 130V425" stroke="${INK}" stroke-width="12"/><path d="M690 130V425" stroke="#a87548" stroke-width="7"/><path d="M405 270C425 90 955 90 975 270Q928 238 880 268Q832 236 785 266Q738 234 690 264Q642 234 595 266Q548 236 500 268Q452 238 405 270Z" fill="#c9524a" ${st(4)}/><path d="M690 134Q600 150 595 266Q642 234 690 264Q738 234 785 266Q780 150 690 134Z" fill="#fff1d2" ${st()}/><path d="M690 134Q850 140 880 268Q928 238 975 270C960 150 800 118 690 134Z" fill="#9f3b38" opacity=".55"/></g>
${person({ x: 610, y: 412, s: 1.22, hair: 'messy', hc: '#5b3a2a', coat: '#4f8a68', tie: '#f0c25e', face: 'open', R: [96, 96, 66, 14], L: [-108, 90, -168, 60] })}
<g class="wind" style="${org(290, 300)}"><path d="M165 300Q275 288 385 300L380 640Q270 628 160 642Z" fill="#fff9e8" ${st()}/>${txt(274, 350, 34, '계산서')}<path d="M190 368H358" stroke="${INK}" stroke-width="2.5" stroke-dasharray="8 6"/>${['기본 세트', '룸 이용', '기본 안주'].map((t, i) => `<text x="192" y="${406 + i * 42}" font-size="26" font-weight="700" fill="${INK}" ${FONT}>${t}</text>${check(338, 396 + i * 42, .8, '#5b9a4c')}`).join('')}<rect x="184" y="512" width="180" height="98" rx="10" fill="#eef3cf" stroke="#5b9a4c" stroke-width="3"/>${txt(274, 546, 24, '추가비용', '#3f7a45')}${txt(274, 596, 44, '0원', '#c9453a')}</g>
${bubble(925, 372, 290, 88, '추가요금 NO!', { fs: 37, fill: '#b23a30', tx: -118, dx: -40 })}
${coin(520, 150, -150, 0)}${coin(620, 112, -240, -.7)}${coin(775, 112, 230, -1.3)}${coin(870, 155, 160, -1.95)}`;
S['hyperpublic-fixed-price'] = `<style>.scan{animation:scan 8s ease-in-out infinite}@keyframes scan{0%,100%{transform:translate(0,0)}22%{transform:translate(150px,72px)}45%{transform:translate(0,144px)}70%{transform:translate(150px,212px)}}</style>
<g class="wind" style="${org(355, 40)};animation-duration:5s"><path d="M95 62Q355 48 615 62L608 612Q350 596 100 616Z" fill="#fff6df" ${st(4)}/><path d="M80 40H630V74H80Z" fill="#8a6040" ${st(4)}/><circle cx="80" cy="57" r="19" fill="#a87548" ${st()}/><circle cx="630" cy="57" r="19" fill="#a87548" ${st()}/>${txt(355, 146, 46, '정찰제 세트표', '#8f3f34')}<path d="M150 168Q355 160 560 168" stroke="#c98a3d" stroke-width="4" fill="none"/>
${[['룸 이용', 1], ['기본 양주', 1], ['기본 안주', 1], ['시간 연장', 0], ['주류 추가', 0]].map(([t, k], i) => `<text x="148" y="${236 + i * 74}" font-size="35" font-weight="700" fill="${INK}" ${FONT}>${t}</text><g class="pop" style="${org(495, 224 + i * 74)};${delay(i * .5)}"><rect x="432" y="${200 + i * 74}" width="126" height="49" rx="24" fill="${k ? '#6d9c56' : '#cf6a50'}" ${st(2.5)}/>${txt(495, 234 + i * 74, 27, k ? '포함' : '별도', '#fffaf0')}</g><path d="M135 ${260 + i * 74}H572" stroke="#dcc9a2" stroke-width="3"/>`).join('')}</g>
<g class="scan"><circle cx="265" cy="222" r="60" fill="#d5f0ee" opacity=".4"/><circle cx="265" cy="222" r="60" fill="none" stroke="${INK}" stroke-width="14"/><circle cx="265" cy="222" r="60" fill="none" stroke="#e2b45a" stroke-width="8"/><path d="M309 266L360 317" stroke="${INK}" stroke-width="25" stroke-linecap="round"/><path d="M311 268L358 315" stroke="#a06a40" stroke-width="18" stroke-linecap="round"/><path d="M232 198Q244 178 268 176" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/></g>
${person({ x: 860, y: 385, s: 1.35, hair: 'part', hc: '#6a4a36', glasses: 1, coat: '#a9764a', vest: 1, tie: '#4f7f94', face: 'think', brow: 3, L: [-122, 92, -166, 44], R: [92, 104, 22, 4], la: 'wave' })}
${bubble(800, 116, 280, 88, '어디까지 포함?', { fs: 33, tx: 30, dx: 10 })}<g class="sway" style="${org(1090, 20)}"><path d="M1090 20V92" ${st(4)}/><path d="M1090 84L1148 128V250H1032V128Z" fill="#c9524a" ${st(4)}/><circle cx="1090" cy="118" r="9" fill="#fff6df"/>${txt(1090, 182, 34, '정찰', '#fffaf0')}${txt(1090, 224, 34, '가격', '#fffaf0')}</g>`;
S['first-visit-checklist'] = `<style>.pen{animation:pen 7s linear infinite}@keyframes pen{0%{transform:translate(0,0)}${[1, 2, 3, 4, 5, 6].map(i => `${i * 9}%{transform:translate(0,${i * 59}px)}`).join('')}100%{transform:translate(0,354px)}}</style>${birds(330, 70)}${petals(6, ['#fff', '#cfe07c', '#ffe27a'])}
<path d="M560 690V70M1000 690V70" stroke="${INK}" stroke-width="30"/><path d="M560 690V70M1000 690V70" stroke="#8a6040" stroke-width="24"/><path d="M500 92L780 26L1060 92L1046 112L780 52L514 112Z" fill="#46617a" ${st(4)}/><rect x="530" y="104" width="500" height="520" rx="10" fill="#a87548" ${st(4)}/><path d="M552 124Q780 116 1008 124L1004 604Q780 596 556 606Z" fill="#fff6df" ${st()}/>${txt(780, 172, 37, '방문 전 체크 7', '#8f3f34')}
${['정식 업소 확인', '주대 · 포함 내역', '시간 · 연장 요금', '결제 수단', '예약 완료', '신분증 챙기기', '귀가 방법'].map((t, i) => `<rect x="592" y="${190 + i * 59}" width="38" height="38" rx="7" fill="#fff" ${st()}/><text x="654" y="${221 + i * 59}" font-size="32" font-weight="700" fill="${INK}" ${FONT}>${t}</text><g class="pop" style="${org(611, 209 + i * 59)};${delay(i * .63)}">${check(611, 207 + i * 59, 1.1)}</g>`).join('')}
<g class="pen"><g transform="translate(640 204) rotate(38)"><path d="M0 0L-10-28V-138H10V-28Z" fill="#e2a840" ${st()}/><path d="M0 0L-5-13H5Z" fill="${INK}"/><rect x="-10" y="-156" width="20" height="20" rx="5" fill="#d98276" ${st()}/></g></g>
<path d="M130 420Q100 440 104 690H200V420Z" fill="#8a6040" ${st()}/><path d="M350 420Q386 440 380 690H290V420Z" fill="#8a6040" ${st()}/>${person({ x: 240, y: 385, s: 1.3, hair: 'messy', hc: '#6b4028', coat: '#5b8a72', scarf: '#d9683f', face: 'open', R: [114, 84, 172, 36], L: [-90, 118, -62, 196], ra: 'wave' })}${bubble(230, 122, 290, 88, '이것만 확인!', { fs: 37, dx: 6 })}`;
S['reservation-tips'] = `<style>.run{animation:run 2.6s linear infinite}@keyframes run{from{offset-distance:0%}to{offset-distance:100%}}</style><path d="M182 250Q600 372 1018 250" fill="none" ${st(4)}/><path d="M118 250Q60 262 0 240M1082 250Q1140 262 1200 240" fill="none" ${st(4)}/>
${[0, 1, 2, 3].map(i => `<g class="run" style="offset-path:path('M182 250Q600 372 1018 250');${delay(-i * .65)}"><circle r="19" fill="#fff0a0" opacity=".35"/><circle r="8" fill="#fffbd6"/></g>`).join('')}
<circle cx="600" cy="236" r="56" fill="#fff6df" ${st(5)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M600 188V196" ${st(i % 3 ? 2.5 : 5)} transform="rotate(${i * 30} 600 236)"/>`).join('')}<g class="spin" style="${org(600, 236)}"><path d="M600 236V210" ${st(7)}/></g><g class="spinf" style="${org(600, 236)}"><path d="M600 236V198" stroke="#c9524a" stroke-width="4" stroke-linecap="round"/></g><circle cx="600" cy="236" r="6" fill="${INK}"/>
${person({ x: 285, y: 375, s: 1.28, hair: 'messy', hc: '#7a4a2c', coat: '#4f7f94', tie: '#f0c25e', face: 'open', R: [110, 66, 68, -44], hand: phone, L: [-94, 118, -56, 194] })}
${person({ x: 915, y: 375, s: 1.28, hair: 'bun', hc: '#4a2f2a', coat: '#8f4a4a', vest: 1, bow: 1, tie: '#e2b45a', L: [-110, 66, -68, -44], handL: `<g transform="scale(-1 1)">${phone}</g>`, R: [96, 112, 48, 166], body: 'bob2', b2: 1, hand: `<g transform="translate(-14 14) rotate(-8)"><rect x="-46" y="-38" width="92" height="82" rx="7" fill="#fff6df" ${st()}/><rect x="-46" y="-38" width="92" height="23" rx="7" fill="#c9524a" ${st()}/>${check(0, 15, 1.2, '#5b9a4c')}</g>` })}
${bubble(270, 96, 330, 90, '11시, 6명이요!', { fs: 36, tx: 10 })}${bubble(925, 96, 330, 90, '룸 준비할게요!', { fs: 36, cls: 'bob2', tx: -10 })}
<g class="pulse" style="${org(600, 590)}"><rect x="470" y="550" width="260" height="78" rx="12" fill="#6d9c56" ${st(4)}/>${check(512, 588, 1, '#fffaf0')}${txt(620, 602, 36, '대기 0분', '#fffaf0')}</g>`;
S['shirtroom-manners'] = `<style>.bow{animation:bow 4s ease-in-out infinite}@keyframes bow{0%,25%,85%,100%{transform:rotate(0)}45%,65%{transform:rotate(13deg)}}.bowm{animation:bowm 4s ease-in-out infinite}@keyframes bowm{0%,25%,85%,100%{transform:rotate(0)}45%,65%{transform:rotate(-13deg)}}</style>
${lantern(140, 130, .85)}${lantern(1060, 130, .85)}${[0, 1, 2, 3, 4].map(i => star(476 + i * 62, [138, 118, 110, 118, 138][i], 26, i)).join('')}
<g class="bow" style="${org(350, 640)}">${person({ x: 350, y: 350, s: 1.28, hair: 'messy', hc: '#4a352c', coat: '#4f6f8c', tie: '#f0c25e', L: [-90, 108, -34, 164], R: [90, 108, 34, 164], body: '', head: '' })}</g>
<g class="bowm" style="${org(850, 640)}">${person({ x: 850, y: 350, s: 1.28, hair: 'bun', hc: '#5a362c', coat: '#8f4a4a', vest: 1, bow: 1, tie: '#e2b45a', L: [-90, 108, -34, 164], R: [90, 108, 34, 164], body: '', head: '', b2: 1 })}</g>
${bubble(160, 262, 236, 82, '감사합니다!', { fs: 34, tx: 60, dx: 34 })}${bubble(1040, 262, 236, 82, '환영합니다!', { fs: 34, tx: -60, dx: -34, cls: 'bob2' })}${petals(11, ['#ffd9de', '#f5b3bf', '#fff'])}${glass(540, 594)}${glass(660, 594)}${txt(600, 648, 32, '매너가 곧 VIP', '#ffe6b0')}`;
S['business-entertainment-hyperpublic'] = `<style>.shake{animation:shake .7s ease-in-out infinite alternate}@keyframes shake{from{transform:translateY(-5px)}to{transform:translateY(6px)}}</style>${birds(560, 110)}<path d="M0 26Q300 104 600 40T1200 26" fill="none" ${st(4)}/>${lantern(150, 122, .55)}${lantern(395, 134, .55)}${lantern(805, 128, .55)}${lantern(1050, 122, .55)}
${person({ x: 330, y: 350, s: 1.32, hair: 'part', hc: '#3f2e2a', glasses: 1, coat: '#46627f', tie: '#c9524a', face: 'open', R: [120, 112, 186, 110], L: [-92, 118, -66, 196] })}
${person({ x: 870, y: 350, s: 1.32, hair: 'messy', hc: '#a39c94', stache: 1, coat: '#76634f', tie: '#4f7f94', L: [-120, 112, -186, 110], R: [92, 118, 66, 196], body: 'bob', b2: 1 })}
<g class="shake"><path d="M566 474Q600 458 634 474Q646 496 630 512Q600 526 570 512Q554 496 566 474Z" fill="${SKIN}" ${st()}/><path d="M586 474Q594 494 588 514M604 471Q612 492 606 516M621 474Q628 492 622 512" fill="none" ${st(2.2)}/></g>
${[0, 1, 2, 3, 4].map(i => `<path class="tw" style="${delay(-i * .3)}" d="M600 440V408" stroke="#fff3b8" stroke-width="8" stroke-linecap="round" transform="rotate(${-60 + i * 30} 600 494)"/>`).join('')}
${bubble(600, 278, 310, 90, '좋은 인연입니다', { fs: 36 })}${glass(200, 596)}${glass(1000, 596)}<path d="M520 606L540 586H680L664 606Z" fill="#fff6df" ${st()}/><path d="M556 595H630" stroke="#b9a68a" stroke-width="4"/>${flies([[480, 560], [740, 570], [80, 440], [1130, 430]])}`;
const META = {
  'shirtroom-guide': ['셔츠룸가이드', '셔츠룸에 처음 온 손님을 매니저가 반갑게 맞이하는 애니메이션 그림'],
  'hyperpublic-guide': ['하이퍼퍼블릭가이드', '하이퍼퍼블릭룸에서 노래하며 즐기는 두 친구 애니메이션 그림'],
  'shirtroom-vs-hyperpublic': ['셔츠룸하이퍼퍼블릭비교', '들판 갈림길에서 셔츠룸과 하이퍼퍼블릭 중 어디로 갈지 고민하는 손님 애니메이션 그림'],
  'no-extra-cost': ['추가비용없이즐기는법', '우산으로 추가 요금 동전을 막고 추가비용 0원 계산서를 든 손님 애니메이션 그림'],
  'hyperpublic-fixed-price': ['하이퍼퍼블릭정찰제주대', '돋보기로 정찰제 세트의 포함 내역을 확인하는 애니메이션 그림'],
  'first-visit-checklist': ['첫방문체크리스트', '첫 방문 전 체크리스트 7가지를 하나씩 확인하는 애니메이션 그림'],
  'reservation-tips': ['예약하고대기없이입장', '전화로 예약하고 대기 없이 입장하는 애니메이션 그림'],
  'shirtroom-manners': ['셔츠룸매너', '손님과 매니저가 서로 정중하게 인사하는 애니메이션 그림'],
  'business-entertainment-hyperpublic': ['거래처접대하이퍼퍼블릭', '노을 진 바닷가 테라스에서 거래처와 악수하는 애니메이션 그림'],
};

const DIR = path.join(__dirname, 'art-bg');
const layer = (k, l) => { const f = path.join(DIR, `${k}-${l}.webp`); return fs.existsSync(f) ? `<image ${l === 'cloud' ? 'class="drift" x="-60" width="1320"' : `width="${W}"`} height="${H}" href="data:image/webp;base64,${fs.readFileSync(f).toString('base64')}"/>` : ''; };
module.exports = Object.fromEntries(Object.entries(META).map(([k, [name, alt]]) => [k, { file: `img/guide/${name}.svg`, og: `img/guide/${name}.jpg`, alt,
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><title>${alt}</title><style>${CSS}</style>${['sky', 'cloud', 'land'].map(l => layer(k, l)).join('')}${S[k]}</svg>`.replace(/ class=""/g, '').replace(/\n\s*/g, '\n') }]));
