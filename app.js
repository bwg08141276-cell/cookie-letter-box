import { db } from "./firebase.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import {
  DOUGHS, SHAPES, TOPPINGS, ICING_COLORS, PAPERS, RIBBONS, STICKERS,
  cookieInner, cookieSVG, boxInner, boxSVG, iconSVG, shapeAttrs, toppingG, stickerG,
} from "./render.js";

// ===== 설정 =====
const MAX_QUESTIONS = 10;   // 편지 한 통에 쓸 수 있는 질문 수
const MAX_LENGTH = 1000;    // 질문 하나의 최대 글자 수
const COOLDOWN_SEC = 20;    // 보낸 뒤 다시 보내기까지 기다리는 시간(장난 방지)
const MAX_TOPPINGS = 60;    // 쿠키에 올릴 수 있는 장식 수
const MAX_STROKES = 40;     // 아이싱 펜 선 수
const MAX_STICKERS = 12;    // 상자에 붙일 수 있는 스티커 수

// ===== 지금까지 만든 것 =====
const state = {
  cookie: { dough: "butter", shape: "circle", toppings: [], icing: [] },
  wrapping: { paper: "kraft", ribbon: "red", stickers: [] },
  boxed: false,
};
const history = [];   // 되돌리기용

const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);

// ===== 화면 전환 =====
const STEP_NAMES = ["반죽·틀", "꾸미기", "포장", "편지"];
function drawSteps() {
  document.querySelectorAll(".steps").forEach((ol) => {
    const now = Number(ol.dataset.step);
    ol.innerHTML = STEP_NAMES.map((n, i) => {
      const cls = i + 1 < now ? "done" : i + 1 === now ? "now" : "";
      return `<li class="${cls}"><span>${i + 1 < now ? "✓" : i + 1}</span>${i + 1 === now ? n : ""}</li>`;
    }).join("");
  });
}
drawSteps();

function go(name) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $("screen-" + name).classList.add("active");
  window.scrollTo(0, 0);
  if (name === "dough") drawDoughScreen();
  if (name === "decorate") renderCookieStage();
  if (name === "wrap") enterWrap();
}
document.querySelectorAll("[data-go]").forEach((btn) => {
  btn.addEventListener("click", () => go(btn.dataset.go));
});

// ===== 알림 =====
const toastEl = $("toast");
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

// ===== 1. 반죽과 틀 =====
function drawDoughScreen() {
  $("dough-preview").innerHTML = cookieSVG({ ...state.cookie, toppings: [], icing: [] });
  $("dough-chips").innerHTML = Object.entries(DOUGHS).map(([k, d]) =>
    `<button class="chip ${state.cookie.dough === k ? "active" : ""}" data-dough="${k}">
       <span class="swatch" style="background:${d.color}"></span>${d.name}</button>`).join("");
  $("shape-chips").innerHTML = Object.entries(SHAPES).map(([k, s]) =>
    `<button class="chip ${state.cookie.shape === k ? "active" : ""}" data-shape="${k}">
       <span class="swatch" style="background:var(--paper)"><svg viewBox="0 0 200 200"><path ${shapeAttrs(k)} fill="${DOUGHS[state.cookie.dough].color}"/></svg></span>${s.name}</button>`).join("");
}
$("screen-dough").addEventListener("click", (e) => {
  const d = e.target.closest("[data-dough]");
  const s = e.target.closest("[data-shape]");
  if (d) state.cookie.dough = d.dataset.dough;
  if (s) {
    if (s.dataset.shape !== state.cookie.shape && (state.cookie.toppings.length || state.cookie.icing.length)) {
      // 틀을 바꾸면 장식이 쿠키 밖으로 나갈 수 있어서 비워요
      state.cookie.toppings = [];
      state.cookie.icing = [];
      toast("틀을 바꿔서 장식을 새로 시작해요");
    }
    state.cookie.shape = s.dataset.shape;
  }
  if (d || s) drawDoughScreen();
});

// ===== 2. 꾸미기 =====
const cookieStage = $("cookie-stage");
let mode = "topping";
let penColor = ICING_COLORS[0];

function saveHistory() {
  history.push(JSON.stringify(state.cookie));
  if (history.length > 40) history.shift();
}

function renderCookieStage() {
  const base = cookieInner({ ...state.cookie, toppings: [], icing: [] }, "stage");
  const icing = state.cookie.icing.map((p) =>
    `<path d="${p.d}" stroke="${p.c}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  const tops = state.cookie.toppings.map((t, i) =>
    toppingG(t).replace("<g ", `<g class="item" data-i="${i}" `)).join("");
  cookieStage.innerHTML = `${base}
    <path class="hit" ${shapeAttrs(state.cookie.shape)} fill="transparent" stroke="transparent" stroke-width="8"/>
    <g class="icing" clip-path="url(#cstage)">${icing}</g>
    <g class="tops">${tops}</g>`;
}

// 화면 위치(손가락) → 무대 안 좌표
function toStage(svg, clientX, clientY) {
  const pt = svg.createSVGPoint();
  pt.x = clientX; pt.y = clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

// 그 좌표가 쿠키 위인지 확인
function onCookie(x, y) {
  const hit = cookieStage.querySelector(".hit");
  if (!hit) return false;
  let pt = cookieStage.createSVGPoint();
  pt.x = x; pt.y = y;
  const m = hit.transform.baseVal.consolidate();
  if (m) pt = pt.matrixTransform(m.matrix.inverse());
  return hit.isPointInFill(pt) || hit.isPointInStroke(pt);
}

function randomSpotOnCookie() {
  for (let i = 0; i < 60; i++) {
    const x = rand(30, 170), y = rand(30, 170);
    if (onCookie(x, y)) return { x, y };
  }
  return { x: 100, y: 100 };
}

// --- 장식 쟁반 ---
$("topping-tray").innerHTML = Object.entries(TOPPINGS).map(([k, t]) =>
  `<button class="tray-item" data-type="${k}">${iconSVG(t.svg, 32)}${t.name}</button>`).join("");
$("pen-tray").innerHTML = ICING_COLORS.map((c, i) =>
  `<button class="tray-item ${i === 0 ? "active" : ""}" data-color="${c}"><span class="pen-dot" style="background:${c}"></span></button>`).join("");

document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
  mode = b.dataset.mode;
  document.querySelectorAll("[data-mode]").forEach((x) => x.classList.toggle("active", x === b));
  $("topping-tray").hidden = mode !== "topping";
  $("pen-tray").hidden = mode !== "pen";
  cookieStage.classList.toggle("pen-mode", mode === "pen");
  $("deco-hint").textContent = mode === "pen"
    ? "손가락으로 쿠키 위에 아이싱을 그려요."
    : "장식을 끌어다 쿠키 위에 올려요. 톡 누르면 돌아가고, 쿠키 밖으로 빼면 지워져요.";
}));

$("pen-tray").addEventListener("click", (e) => {
  const b = e.target.closest("[data-color]");
  if (!b) return;
  penColor = b.dataset.color;
  $("pen-tray").querySelectorAll(".tray-item").forEach((x) => x.classList.toggle("active", x === b));
});

// --- 쟁반에서 끌어오기 (스티커에도 같이 써요) ---
const ghost = $("ghost");
function trayDrag(trayEl, { getSvg, sizeUnits, viewSize, onDrop, onTap }) {
  trayEl.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest(".tray-item");
    if (!btn) return;
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    const svg = getSvg();
    const px = (svg.getBoundingClientRect().width / viewSize) * sizeUnits;
    ghost.innerHTML = btn.querySelector("svg").outerHTML;
    ghost.style.width = ghost.style.height = px + "px";
    const startX = e.clientX, startY = e.clientY;
    let moved = false;
    const place = (ev) => {
      ghost.style.transform = `translate(${ev.clientX - px / 2}px, ${ev.clientY - px / 2}px)`;
    };
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) {
        moved = true;
        ghost.style.display = "block";
      }
      if (moved) place(ev);
    };
    const up = (ev) => {
      btn.removeEventListener("pointermove", move);
      btn.removeEventListener("pointerup", up);
      btn.removeEventListener("pointercancel", up);
      ghost.style.display = "none";
      if (!moved) { onTap(btn.dataset.type); return; }
      const p = toStage(svg, ev.clientX, ev.clientY);
      onDrop(btn.dataset.type, p.x, p.y);
    };
    btn.addEventListener("pointermove", move);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointercancel", up);
  });
}

function addTopping(type, x, y) {
  if (state.cookie.toppings.length >= MAX_TOPPINGS) { toast("쿠키가 장식으로 꽉 찼어요!"); return; }
  saveHistory();
  state.cookie.toppings.push({ type, x: Math.round(x), y: Math.round(y), r: Math.round(rand(-25, 25)) });
  renderCookieStage();
}

trayDrag($("topping-tray"), {
  getSvg: () => cookieStage,
  sizeUnits: 32 * 1.25,
  viewSize: 200,
  onDrop: (type, x, y) => { if (onCookie(x, y)) addTopping(type, x, y); },
  onTap: (type) => { const p = randomSpotOnCookie(); addTopping(type, p.x, p.y); },
});

// --- 올려 둔 장식 옮기기 / 돌리기 / 빼기 (스티커에도 같이 써요) ---
function itemDrag(stageEl, { list, isInside, render, beforeChange }) {
  stageEl.addEventListener("pointerdown", (e) => {
    const g = e.target.closest(".item");
    if (!g || stageEl.classList.contains("pen-mode")) return;
    e.preventDefault();
    const i = Number(g.dataset.i);
    const item = list()[i];
    stageEl.setPointerCapture(e.pointerId);
    const start = toStage(stageEl, e.clientX, e.clientY);
    const ox = item.x, oy = item.y;
    let moved = false;
    g.parentNode.appendChild(g);   // 맨 위로
    const move = (ev) => {
      const p = toStage(stageEl, ev.clientX, ev.clientY);
      if (!moved && Math.hypot(p.x - start.x, p.y - start.y) > 3) moved = true;
      if (!moved) return;
      item.x = Math.round(ox + p.x - start.x);
      item.y = Math.round(oy + p.y - start.y);
      const t = g.getAttribute("transform").replace(/translate\([^)]*\)/, `translate(${item.x} ${item.y})`);
      g.setAttribute("transform", t);
      g.style.opacity = isInside(item.x, item.y) ? 1 : 0.4;
    };
    const up = () => {
      stageEl.removeEventListener("pointermove", move);
      stageEl.removeEventListener("pointerup", up);
      stageEl.removeEventListener("pointercancel", up);
      const arr = list();
      if (!moved) {
        beforeChange(ox, oy, i);
        item.r = ((item.r || 0) + 30) % 360;   // 톡 누르면 돌리기
      } else {
        beforeChange(ox, oy, i);
        if (!isInside(item.x, item.y)) arr.splice(i, 1);   // 밖으로 빼면 지우기
      }
      render();
    };
    stageEl.addEventListener("pointermove", move);
    stageEl.addEventListener("pointerup", up);
    stageEl.addEventListener("pointercancel", up);
  });
}

itemDrag(cookieStage, {
  list: () => state.cookie.toppings,
  isInside: onCookie,
  render: renderCookieStage,
  beforeChange: (ox, oy, i) => {
    // 옮기기 전 모습을 되돌리기 목록에 저장
    const snap = JSON.parse(JSON.stringify(state.cookie));
    snap.toppings[i].x = ox; snap.toppings[i].y = oy;
    history.push(JSON.stringify(snap));
  },
});

// --- 아이싱 펜 ---
cookieStage.addEventListener("pointerdown", (e) => {
  if (mode !== "pen") return;
  e.preventDefault();
  if (state.cookie.icing.length >= MAX_STROKES) { toast("아이싱을 충분히 그렸어요!"); return; }
  cookieStage.setPointerCapture(e.pointerId);
  const p0 = toStage(cookieStage, e.clientX, e.clientY);
  const pts = [[Math.round(p0.x), Math.round(p0.y)]];
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("stroke", penColor);
  path.setAttribute("stroke-width", "5");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  cookieStage.querySelector(".icing").appendChild(path);
  const toD = () => "M" + pts.map((p) => p.join(" ")).join("L") + (pts.length === 1 ? "l0.1 0" : "");
  path.setAttribute("d", toD());
  const move = (ev) => {
    const p = toStage(cookieStage, ev.clientX, ev.clientY);
    const last = pts[pts.length - 1];
    if (Math.hypot(p.x - last[0], p.y - last[1]) < 2.5 || pts.length > 400) return;
    pts.push([Math.round(p.x), Math.round(p.y)]);
    path.setAttribute("d", toD());
  };
  const up = () => {
    cookieStage.removeEventListener("pointermove", move);
    cookieStage.removeEventListener("pointerup", up);
    cookieStage.removeEventListener("pointercancel", up);
    saveHistory();
    state.cookie.icing.push({ c: penColor, d: toD() });
  };
  cookieStage.addEventListener("pointermove", move);
  cookieStage.addEventListener("pointerup", up);
  cookieStage.addEventListener("pointercancel", up);
});

$("undo").addEventListener("click", () => {
  if (!history.length) { toast("더 되돌릴 게 없어요"); return; }
  state.cookie = JSON.parse(history.pop());
  renderCookieStage();
});
$("reset").addEventListener("click", () => {
  if (!state.cookie.toppings.length && !state.cookie.icing.length) return;
  saveHistory();
  state.cookie.toppings = [];
  state.cookie.icing = [];
  renderCookieStage();
  toast("깨끗한 쿠키로 돌아왔어요 (↶로 되돌릴 수 있어요)");
});

// --- 굽기 ---
$("bake").addEventListener("click", () => {
  $("oven-cookie").innerHTML = cookieSVG(state.cookie);
  $("oven").hidden = false;
  setTimeout(() => {
    $("oven").hidden = true;
    state.boxed = false;
    go("wrap");
  }, 2000);
});

// ===== 3. 포장 =====
const boxStage = $("box-stage");

function renderBox(extraClass = "") {
  boxStage.setAttribute("class", "stage " + extraClass);
  if (!state.boxed) {
    boxStage.innerHTML = boxInner(state.wrapping, { closed: false, cookie: state.cookie });
    return;
  }
  const stickers = state.wrapping.stickers.map((s, i) =>
    stickerG(s).replace("<g ", `<g class="item" data-i="${i}" `)).join("");
  boxStage.innerHTML = boxInner({ ...state.wrapping, stickers: [] }) + `<g class="sticker-layer">${stickers}</g>`;
}

function drawWrapPickers() {
  $("paper-chips").innerHTML = Object.entries(PAPERS).map(([k, p]) =>
    `<button class="chip ${state.wrapping.paper === k ? "active" : ""}" data-paper="${k}">
       <span class="swatch"><svg viewBox="0 0 26 26"><defs>${p.pattern("sw" + k)}</defs><rect width="26" height="26" fill="url(#sw${k})"/></svg></span>${p.name}</button>`).join("");
  $("ribbon-chips").innerHTML = Object.entries(RIBBONS).map(([k, r]) =>
    `<button class="chip ${state.wrapping.ribbon === k ? "active" : ""}" data-ribbon="${k}">
       <span class="swatch" style="background:${r.color}"></span>${r.name}</button>`).join("");
}

$("sticker-tray").innerHTML = Object.entries(STICKERS).map(([k, s]) =>
  `<button class="tray-item" data-type="${k}">${iconSVG(s.svg, 34)}${s.name}</button>`).join("");

function enterWrap() {
  $("wrap-before").hidden = state.boxed;
  $("wrap-after").hidden = !state.boxed;
  $("wrap-title").textContent = state.boxed ? "예쁘게 포장해요" : "상자에 담아요";
  drawWrapPickers();
  renderBox();
}

$("put-in").addEventListener("click", () => {
  renderBox("dropping-ready");
  requestAnimationFrame(() => requestAnimationFrame(() => boxStage.classList.add("dropping")));
  setTimeout(() => {
    state.boxed = true;
    renderBox("closing");
    $("wrap-before").hidden = true;
    $("wrap-after").hidden = false;
    $("wrap-title").textContent = "예쁘게 포장해요";
  }, 750);
});

$("wrap-back").addEventListener("click", () => go("decorate"));

$("wrap-after").addEventListener("click", (e) => {
  const p = e.target.closest("[data-paper]");
  const r = e.target.closest("[data-ribbon]");
  if (p) state.wrapping.paper = p.dataset.paper;
  if (r) state.wrapping.ribbon = r.dataset.ribbon;
  if (p || r) { drawWrapPickers(); renderBox(); }
});

const onBox = (x, y) => x > 34 && x < 186 && y > 70 && y < 196;

function addSticker(type, x, y) {
  if (state.wrapping.stickers.length >= MAX_STICKERS) { toast("스티커는 여기까지 붙일 수 있어요!"); return; }
  state.wrapping.stickers.push({ type, x: Math.round(x), y: Math.round(y), r: Math.round(rand(-15, 15)) });
  renderBox();
}

trayDrag($("sticker-tray"), {
  getSvg: () => boxStage,
  sizeUnits: 34,
  viewSize: 220,
  onDrop: (type, x, y) => { if (onBox(x, y)) addSticker(type, x, y); },
  onTap: (type) => addSticker(type, rand(55, 165), rand(110, 185)),
});

itemDrag(boxStage, {
  list: () => state.wrapping.stickers,
  isInside: onBox,
  render: () => renderBox(),
  beforeChange: () => {},
});

// ===== 4. 편지 =====
const listEl = $("questions");
const addBtn = $("add-question");

function addQuestion(text = "") {
  const block = document.createElement("div");
  block.className = "q-block";
  block.innerHTML = `
    <div class="q-head"><span></span><button class="q-remove" type="button">지우기</button></div>
    <textarea maxlength="${MAX_LENGTH}" placeholder="궁금한 것이나 하고 싶은 말을 자유롭게 적어 주세요"></textarea>
    <div class="counter">0 / ${MAX_LENGTH}</div>`;
  const ta = block.querySelector("textarea");
  const counter = block.querySelector(".counter");
  ta.value = text;
  ta.addEventListener("input", () => {
    counter.textContent = `${ta.value.length} / ${MAX_LENGTH}`;
    ta.style.height = "auto";
    ta.style.height = ta.scrollHeight + "px";
  });
  block.querySelector(".q-remove").addEventListener("click", () => {
    block.remove();
    refreshQuestions();
  });
  listEl.appendChild(block);
  refreshQuestions();
  return ta;
}

function refreshQuestions() {
  const blocks = listEl.querySelectorAll(".q-block");
  blocks.forEach((b, i) => {
    b.querySelector(".q-head span").textContent = `질문 ${i + 1}`;
    b.querySelector(".q-remove").style.visibility = blocks.length > 1 ? "visible" : "hidden";
  });
  addBtn.style.display = blocks.length >= MAX_QUESTIONS ? "none" : "block";
}

addBtn.addEventListener("click", () => addQuestion().focus());
addQuestion();

function getQuestions() {
  return [...listEl.querySelectorAll("textarea")]
    .map((t) => t.value.trim())
    .filter((t) => t.length > 0);
}

// ===== 5. 최종 확인 =====
$("to-confirm").addEventListener("click", () => {
  const qs = getQuestions();
  if (qs.length === 0) {
    toast("질문이나 하고 싶은 말을 한 줄 이상 적어 주세요");
    return;
  }
  $("confirm-cookie").innerHTML = cookieSVG(state.cookie);
  $("confirm-box").innerHTML = boxSVG(state.wrapping);
  const preview = $("preview");
  preview.innerHTML = "";
  qs.forEach((q) => {
    const div = document.createElement("div");
    div.className = "preview-q";
    div.textContent = q;   // textContent라서 이상한 코드를 넣어도 글자로만 보여요
    preview.appendChild(div);
  });
  const nick = $("nickname").value.trim();
  $("preview-from").textContent = "From. " + (nick || "익명의 쿠키");
  go("confirm");
});

// ===== 6. 보내기 =====
const sendBtn = $("send");
sendBtn.addEventListener("click", async () => {
  const last = Number(localStorage.getItem("lastSentAt") || 0);
  const wait = Math.ceil((last + COOLDOWN_SEC * 1000 - Date.now()) / 1000);
  if (wait > 0) {
    toast(`쿠키를 굽는 중이에요. ${wait}초 뒤에 다시 보내 주세요`);
    return;
  }

  sendBtn.disabled = true;
  sendBtn.textContent = "보내는 중...";
  try {
    await addDoc(collection(db, "letters"), {
      questions: getQuestions(),
      nickname: $("nickname").value.trim(),
      cookie: state.cookie,
      wrapping: state.wrapping,
      createdAt: serverTimestamp(),
      read: false,
    });
    localStorage.setItem("lastSentAt", String(Date.now()));
    $("fly-box").innerHTML = boxSVG(state.wrapping);
    go("done");
  } catch (err) {
    console.error(err);
    toast("앗, 편지를 보내지 못했어요. 잠시 뒤 다시 시도해 주세요");
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "보내기";
  }
});

// ===== 처음부터 다시 =====
$("again").addEventListener("click", () => {
  state.cookie = { dough: "butter", shape: "circle", toppings: [], icing: [] };
  state.wrapping = { paper: "kraft", ribbon: "red", stickers: [] };
  state.boxed = false;
  history.length = 0;
  listEl.innerHTML = "";
  addQuestion();
  $("nickname").value = "";
  go("dough");
});

// ===== 내리는 눈 =====
for (let i = 0; i < 24; i++) {
  const s = document.createElement("div");
  s.className = "snow";
  const size = 3 + Math.random() * 5;
  s.style.width = s.style.height = size + "px";
  s.style.left = Math.random() * 100 + "vw";
  s.style.opacity = 0.5 + Math.random() * 0.5;
  s.style.animationDuration = 7 + Math.random() * 9 + "s";
  s.style.animationDelay = -Math.random() * 16 + "s";
  document.body.appendChild(s);
}
