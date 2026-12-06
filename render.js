// ===== 쿠키와 포장 그림 모음 =====
// 새 반죽, 틀, 장식, 포장지, 리본, 스티커를 추가하고 싶으면
// 아래 목록에 한 줄씩 추가하면 돼요. (팔로워 화면과 관리자 화면이 함께 써요)

let uidCounter = 0;
const uid = () => "u" + (++uidCounter) + Math.random().toString(36).slice(2, 6);

// ----- 반죽 -----
export const DOUGHS = {
  butter:     { name: "버터",     color: "#E2B172", edge: "#B98546" },
  ginger:     { name: "진저",     color: "#C27A3E", edge: "#8E5126" },
  choco:      { name: "초코",     color: "#7A4A2E", edge: "#4E2C18" },
  matcha:     { name: "말차",     color: "#A3B86C", edge: "#6E8545" },
  strawberry: { name: "딸기",     color: "#EBA7A2", edge: "#C27670" },
};

// ----- 쿠키 틀 (200x200 칸 안에 그려요) -----
function starPath(cx, cy, R, r, n = 5) {
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 === 0 ? R : r;
    const a = (Math.PI / n) * i - Math.PI / 2;
    d += (i === 0 ? "M" : "L") + (cx + rad * Math.cos(a)).toFixed(1) + " " + (cy + rad * Math.sin(a)).toFixed(1);
  }
  return d + "Z";
}

export const SHAPES = {
  circle: { name: "동그라미", d: "M22 100a78 78 0 1 0 156 0a78 78 0 1 0 -156 0Z" },
  heart:  { name: "하트", d: "M100 174C42 134 16 100 28 68C40 36 82 30 100 62C118 30 160 36 172 68C184 100 158 134 100 174Z" },
  star:   { name: "별", d: starPath(100, 108, 88, 44) },
  man:    { name: "진저맨", d: "M100 18C122 18 136 33 135 53C135 65 129 73 122 78C138 79 162 77 176 80C192 84 193 106 177 109C161 112 143 110 132 112C131 126 132 138 134 148C141 168 155 189 161 205C167 222 149 231 138 220C128 209 117 190 101 179C85 191 74 209 63 220C51 231 34 221 40 205C46 189 59 168 67 148C69 138 70 126 69 112C58 110 40 113 24 109C8 105 9 84 25 80C40 77 64 79 80 78C73 73 67 65 67 53C66 33 80 18 100 18Z", transform: "translate(100 100) scale(0.8) translate(-100 -125)" },
  tree:   { name: "트리", d: "M100 14L150 76L130 76L168 126L142 126L178 172L112 172L112 190L88 190L88 172L22 172L58 126L32 126L70 76L50 76Z" },
  mitten: { name: "장갑", d: "M66 60C64 28 124 20 130 52L134 100C146 88 170 92 170 114C170 134 150 144 136 150L136 164L144 164Q148 164 148 170L148 186Q148 192 142 192L58 192Q52 192 52 186L52 170Q52 164 58 164L64 164C60 128 64 90 66 60Z" },
};

// ----- 장식 (가운데가 0,0인 작은 그림) -----
export const TOPPINGS = {
  chip:     { name: "초코칩", svg: `<path d="M0 -8C5 -2 8 3 0 7C-8 3 -5 -2 0 -8Z" fill="#3B2314"/><path d="M-2 -2C-1 -4 0 -5 1 -5" stroke="#6B4630" stroke-width="1.4" fill="none" stroke-linecap="round"/>` },
  sprinkles:{ name: "스프링클", svg: `<g stroke-width="3.4" stroke-linecap="round"><path d="M-9 -6l5 -2" stroke="#E9B949"/><path d="M2 -9l2 5" stroke="#C23A3A"/><path d="M6 1l5 2" stroke="#FFFDF7"/><path d="M-6 4l4 3" stroke="#3E7A5A"/><path d="M-1 0l-4 -1" stroke="#E59AA6"/><path d="M3 8l4 -3" stroke="#E9B949"/></g>` },
  starSugar:{ name: "별사탕", svg: `<path d="${starPath(0, 0, 10, 4.6)}" fill="#E9B949" stroke="#B8862A" stroke-width="1.2" stroke-linejoin="round"/>` },
  pearl:    { name: "진주", svg: `<circle r="6.5" fill="#FFFDF7" stroke="#E2D6C2" stroke-width="1"/><circle cx="-2" cy="-2.4" r="2" fill="#fff"/>` },
  candy:    { name: "캔디", svg: `<circle r="9" fill="#FFFDF7" stroke="#C23A3A" stroke-width="1.2"/><path d="M0 -9A9 9 0 0 1 9 0L0 0ZM0 9A9 9 0 0 1 -9 0L0 0Z" fill="#C23A3A"/><circle r="2.6" fill="#FFFDF7"/>` },
  holly:    { name: "호랑가시", svg: `<path d="M0 0C-4 -6 -12 -6 -15 -2C-11 -1 -10 3 -6 3C-4 4 -2 2 0 0Z" fill="#2F5D46"/><path d="M0 0C4 -6 12 -6 15 -2C11 -1 10 3 6 3C4 4 2 2 0 0Z" fill="#3E7A5A"/><circle cx="-2.5" cy="2.5" r="3.2" fill="#C23A3A"/><circle cx="2.5" cy="3" r="3.2" fill="#A8282C"/>` },
  heart:    { name: "하트", svg: `<path d="M0 8C-7 3 -10 0 -9 -4C-8 -8 -3 -9 0 -5C3 -9 8 -8 9 -4C10 0 7 3 0 8Z" fill="#E59AA6" stroke="#FFFDF7" stroke-width="1.6"/>` },
  gumdrop:  { name: "젤리", svg: `<path d="M-9 6C-10 -3 -5 -9 0 -9C5 -9 10 -3 9 6Z" fill="#3E7A5A"/><path d="M-4 -4C-3 -6 -1 -7 1 -7" stroke="#A9D3B8" stroke-width="1.6" fill="none" stroke-linecap="round"/>` },
  snow:     { name: "눈꽃", svg: `<g stroke="#FFFDF7" stroke-width="2.4" stroke-linecap="round"><path d="M0 -9V9M-7.8 -4.5L7.8 4.5M-7.8 4.5L7.8 -4.5"/></g>` },
};

export const ICING_COLORS = ["#FFFDF7", "#C23A3A", "#3E7A5A", "#E59AA6", "#E9B949"];

// ----- 포장지 -----
export const PAPERS = {
  gingham: { name: "레드 체크", base: "#A8282C", pattern: (id) =>
    `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#A8282C"/><rect width="8" height="16" fill="#fff" opacity="0.28"/><rect width="16" height="8" fill="#fff" opacity="0.28"/></pattern>` },
  stripe:  { name: "그린 줄무늬", base: "#2F5D46", pattern: (id) =>
    `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="14" height="14" fill="#2F5D46"/><rect width="5" height="14" fill="#FBF3E4" opacity="0.9"/></pattern>` },
  kraft:   { name: "크라프트", base: "#C9A27A", pattern: (id) =>
    `<pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#C9A27A"/><circle cx="4" cy="4" r="2" fill="#FFFDF7"/><circle cx="13" cy="13" r="2" fill="#FFFDF7"/></pattern>` },
  snowy:   { name: "크림 눈송이", base: "#FBF3E4", pattern: (id) =>
    `<pattern id="${id}" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#FFF8EC"/><g stroke="#9DB8C9" stroke-width="1.3" stroke-linecap="round" transform="translate(7 7)"><path d="M0 -4V4M-3.5 -2L3.5 2M-3.5 2L3.5 -2"/></g><circle cx="20" cy="20" r="1.8" fill="#C23A3A"/></pattern>` },
  navy:    { name: "밤하늘 별", base: "#23314F", pattern: (id) =>
    `<pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#23314F"/><path d="${starPath(6, 6, 3.6, 1.6)}" fill="#E9B949"/><circle cx="18" cy="17" r="1.2" fill="#FFFDF7"/></pattern>` },
};

export const RIBBONS = {
  red:   { name: "빨강", color: "#C23A3A", dark: "#8E2326" },
  gold:  { name: "골드", color: "#E9B949", dark: "#B8862A" },
  green: { name: "초록", color: "#3E7A5A", dark: "#285440" },
  white: { name: "하양", color: "#FFFDF7", dark: "#D9CBB4" },
  pink:  { name: "핑크", color: "#E59AA6", dark: "#B9707C" },
};

export const STICKERS = {
  star:  { name: "별", svg: `<path d="${starPath(0, 0, 13, 6)}" fill="#E9B949" stroke="#FFFDF7" stroke-width="2.4" stroke-linejoin="round"/>` },
  heart: { name: "하트", svg: `<path d="M0 11C-10 4 -14 0 -12 -6C-10 -11 -4 -12 0 -7C4 -12 10 -11 12 -6C14 0 10 4 0 11Z" fill="#C23A3A" stroke="#FFFDF7" stroke-width="2.4"/>` },
  holly: { name: "호랑가시", svg: `<circle r="14" fill="#FFFDF7"/><g transform="scale(0.78)">${TOPPINGS.holly.svg}</g>` },
  snow:  { name: "눈송이", svg: `<circle r="14" fill="#9DB8C9"/><g stroke="#FFFDF7" stroke-width="2.2" stroke-linecap="round"><path d="M0 -9V9M-7.8 -4.5L7.8 4.5M-7.8 4.5L7.8 -4.5"/></g>` },
  bell:  { name: "종", svg: `<path d="M-10 6C-10 -4 -7 -11 0 -11C7 -11 10 -4 10 6L12 9L-12 9Z" fill="#E9B949" stroke="#FFFDF7" stroke-width="2"/><circle cy="11" r="3" fill="#B8862A"/>` },
  merry: { name: "메리", svg: `<ellipse rx="26" ry="15" fill="#FFFDF7" stroke="#C23A3A" stroke-width="2" stroke-dasharray="3 2.5"/><text y="-1" text-anchor="middle" font-family="Georgia, serif" font-size="9" font-style="italic" fill="#A8282C">Merry</text><text y="9" text-anchor="middle" font-family="Georgia, serif" font-size="8" font-style="italic" fill="#2F5D46">Christmas</text>` },
  foryou:{ name: "For you", svg: `<path d="M-20 -9H14L22 0L14 9H-20Z" fill="#FBF3E4" stroke="#6B3E1F" stroke-width="1.6" stroke-linejoin="round"/><circle cx="14" r="2" fill="#6B3E1F"/><text x="-4" y="3.5" text-anchor="middle" font-family="Georgia, serif" font-size="9.5" font-style="italic" fill="#6B3E1F">For you</text>` },
};

// ----- 그리기 함수 -----
export function shapeAttrs(shapeKey) {
  const s = SHAPES[shapeKey] || SHAPES.circle;
  return `d="${s.d}"${s.transform ? ` transform="${s.transform}"` : ""}`;
}

export function toppingG(t) {
  const def = TOPPINGS[t.type];
  if (!def) return "";
  return `<g transform="translate(${t.x} ${t.y}) rotate(${t.r || 0}) scale(1.25)">${def.svg}</g>`;
}

export function stickerG(s) {
  const def = STICKERS[s.type];
  if (!def) return "";
  return `<g transform="translate(${s.x} ${s.y}) rotate(${s.r || 0})">${def.svg}</g>`;
}

// 쿠키 한 개 전체 (layers 안에 장식과 아이싱을 넣어요)
export function cookieInner(cookie, id = uid()) {
  const dough = DOUGHS[cookie.dough] || DOUGHS.butter;
  const attrs = shapeAttrs(cookie.shape);
  const icing = (cookie.icing || []).map((p) =>
    `<path d="${p.d}" stroke="${p.c}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  const tops = (cookie.toppings || []).map(toppingG).join("");
  return `
    <defs>
      <radialGradient id="g${id}" cx="42%" cy="36%" r="75%">
        <stop offset="0" stop-color="#fff" stop-opacity="0.28"/>
        <stop offset="0.6" stop-color="#fff" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity="0.12"/>
      </radialGradient>
      <clipPath id="c${id}"><path ${attrs}/></clipPath>
      <filter id="s${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#5A3418" flood-opacity="0.25"/></filter>
    </defs>
    <g filter="url(#s${id})">
      <path ${attrs} fill="${dough.color}" stroke="${dough.edge}" stroke-width="4" stroke-linejoin="round"/>
    </g>
    <path ${attrs} fill="url(#g${id})"/>
    <g clip-path="url(#c${id})">${icing}</g>
    ${tops}`;
}

export function cookieSVG(cookie, cls = "") {
  return `<svg class="${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${cookieInner(cookie)}</svg>`;
}

// 포장 상자 (220x220 칸). closed=false면 뚜껑 없이 열린 상자
export function boxInner(w, { closed = true, cookie = null } = {}) {
  const id = uid();
  const paper = PAPERS[w.paper] || PAPERS.kraft;
  const rib = RIBBONS[w.ribbon] || RIBBONS.red;
  const fill = `url(#p${id})`;
  const stickers = (w.stickers || []).map(stickerG).join("");
  const peek = cookie && !closed
    ? `<g class="peek"><g transform="translate(62 18) scale(0.48)">${cookieInner(cookie)}</g></g>` : "";
  const lid = closed ? `<g class="lid">
    <rect x="30" y="66" width="160" height="34" rx="6" fill="${fill}" stroke="#5A3418" stroke-opacity="0.35" stroke-width="2"/>
    <rect x="30" y="92" width="160" height="8" fill="#000" opacity="0.08"/></g>` : "";
  const ribbon = closed && w.ribbon ? `<g class="ribbon">
    <rect x="100" y="66" width="20" height="132" fill="${rib.color}" stroke="${rib.dark}" stroke-width="1"/>
    <rect x="38" y="138" width="144" height="18" fill="${rib.color}" stroke="${rib.dark}" stroke-width="1"/>
    <g stroke="${rib.dark}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M110 66C92 40 64 42 70 58C74 70 96 70 110 66Z" fill="${rib.color}"/>
      <path d="M110 66C128 40 156 42 150 58C146 70 124 70 110 66Z" fill="${rib.color}"/>
      <path d="M106 68L94 92L102 90L106 98L110 70Z" fill="${rib.color}"/>
      <path d="M114 68L126 92L118 90L114 98L110 70Z" fill="${rib.color}"/>
      <ellipse cx="110" cy="66" rx="8" ry="7" fill="${rib.color}"/>
    </g></g>` : "";
  return `
    <defs>${paper.pattern("p" + id)}
      <filter id="f${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#5A3418" flood-opacity="0.25"/></filter>
    </defs>
    ${closed ? "" : `<path d="M38 96L56 80H164L182 96Z" fill="#000" opacity="0.18"/>`}
    ${peek}
    <g filter="url(#f${id})">
      <rect x="38" y="96" width="144" height="102" rx="6" fill="${fill}" stroke="#5A3418" stroke-opacity="0.35" stroke-width="2"/>
      ${lid}
    </g>
    ${ribbon}
    <g class="stickers">${closed ? stickers : ""}</g>`;
}

export function boxSVG(w, opts = {}, cls = "") {
  return `<svg class="${cls}" viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg">${boxInner(w, opts)}</svg>`;
}

// 장식 버튼에 쓰는 작은 그림
export function iconSVG(svgInner, size = 24) {
  return `<svg viewBox="${-size / 2} ${-size / 2} ${size} ${size}" xmlns="http://www.w3.org/2000/svg">${svgInner}</svg>`;
}
