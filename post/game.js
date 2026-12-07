// ===== THE LITTLE CHRISTMAS POST : 게임 화면 틀 =====
// 무대는 270×480 픽셀이에요. 그림 파일은 assets 폴더에 넣으면 자동으로 나타나고,
// 아직 없으면 파일 이름과 크기가 적힌 칸이 대신 보여요.

const W = 270, H = 480;
const SAFE_W = 222, SAFE_H = 360;   // 어떤 기기에서도 보이는 가운데 영역

// ----- 에셋 목록 (기획서와 같은 이름) -----
// x, y, w, h는 그림이 없을 때 빈 칸을 그릴 위치예요. 그림이 오면 그림 크기를 써요.
export const ASSETS = {
  ext_bg:        { file: "ext_bg.png",        x: 0,   y: 0,   w: 270, h: 480, bg: true },
  ext_door:      { file: "ext_door.png",      x: 121, y: 300, w: 28,  h: 44, note: "문 스프라이트 시트" },
  shop_bg:       { file: "shop_bg.png",       x: 0,   y: 0,   w: 270, h: 480, bg: true },
  desk_bg:       { file: "desk_bg.png",       x: 0,   y: 0,   w: 270, h: 480, bg: true },
  paper_1:       { file: "paper_1.png",       x: 35,  y: 90,  w: 200, h: 280 },
  paper_2:       { file: "paper_2.png",       x: 35,  y: 90,  w: 200, h: 280 },
  paper_3:       { file: "paper_3.png",       x: 35,  y: 90,  w: 200, h: 280 },
  letter_folded: { file: "letter_folded.png", x: 85,  y: 205, w: 100, h: 70 },
  env_back:      { file: "env_back.png",      x: 75,  y: 180, w: 120, h: 120 },
  env_front:     { file: "env_front.png",     x: 75,  y: 180, w: 120, h: 120 },
  env_closed:    { file: "env_closed.png",    x: 75,  y: 180, w: 120, h: 120 },
  env_seal:      { file: "env_seal.png",      x: 127, y: 232, w: 16,  h: 16 },
  street_bg:     { file: "street_bg.png",     x: 0,   y: 0,   w: 270, h: 480, bg: true },
  mailbox:       { file: "mailbox.png",       x: 105, y: 170, w: 60,  h: 110 },
  env_small:     { file: "env_small.png",     x: 115, y: 330, w: 40,  h: 28 },
  end_bg:        { file: "end_bg.png",        x: 0,   y: 0,   w: 270, h: 480, bg: true, optional: true },
};

// 화면마다 쓰는 에셋 (확인 목록에 보여 줘요)
const SCENE_ASSETS = {
  exterior: ["ext_bg", "ext_door"],
  shop: ["shop_bg"],
  paper: ["desk_bg", "paper_1", "paper_2", "paper_3"],
  write: ["desk_bg", "paper_1"],
  envelope: ["desk_bg", "letter_folded", "env_back", "env_front", "env_closed", "env_seal"],
  street: ["street_bg", "mailbox", "env_small"],
  ending: ["end_bg"],
};

// ----- 그림 불러오기 (있으면 그림, 없으면 빈 칸) -----
const loaded = {};
function preload(key) {
  const a = ASSETS[key];
  if (loaded[key] !== undefined) return Promise.resolve(loaded[key]);
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => { loaded[key] = img; res(img); };
    img.onerror = () => { loaded[key] = null; res(null); };
    img.src = "assets/" + a.file;
  });
}

function asset(key, opts = {}) {
  const a = ASSETS[key];
  const img = loaded[key];
  const x = opts.x ?? a.x, y = opts.y ?? a.y;
  if (img) {
    const el = document.createElement("img");
    el.src = img.src;
    el.className = "layer";
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.width = img.naturalWidth + "px";
    el.style.height = img.naturalHeight + "px";
    el.draggable = false;
    return el;
  }
  const ph = document.createElement("div");
  ph.className = "ph" + (a.bg ? " bg" : "");
  ph.style.left = x + "px"; ph.style.top = y + "px";
  ph.style.width = a.w + "px"; ph.style.height = a.h + "px";
  if (!a.bg || opts.label) ph.innerHTML = `<b>${a.file}</b><span>${a.w}×${a.h}</span>${a.note ? `<span>${a.note}</span>` : ""}`;
  return ph;
}

// ----- 무대 크기 맞추기 -----
const stage = document.getElementById("stage");
function fit() {
  const vw = window.innerWidth, vh = window.innerHeight;
  // 화면을 꽉 채우되(가장자리는 잘려도 됨), 가운데 안전 영역은 항상 다 보이게
  let s = Math.max(vw / W, vh / H);
  s = Math.min(s, vw / SAFE_W, vh / SAFE_H);
  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
}
window.addEventListener("resize", fit);
fit();

// ----- 눈 (픽셀 알갱이) -----
const snowCanvas = document.getElementById("snow");
const sctx = snowCanvas.getContext("2d");
const flakes = Array.from({ length: 70 }, () => ({
  x: Math.random() * W, y: Math.random() * H,
  s: Math.random() < 0.25 ? 2 : 1,
  v: 0.25 + Math.random() * 0.45,
  d: Math.random() * Math.PI * 2,
}));
let snowOn = true;
function snowLoop() {
  sctx.clearRect(0, 0, W, H);
  if (snowOn) {
    sctx.fillStyle = "#F4F1EA";
    for (const f of flakes) {
      f.y += f.v * f.s;
      f.d += 0.02;
      f.x += Math.sin(f.d) * 0.2;
      if (f.y > H) { f.y = -2; f.x = Math.random() * W; }
      sctx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
    }
  }
  requestAnimationFrame(snowLoop);
}
snowLoop();

// ----- 화면 전환 -----
const sceneEl = document.getElementById("scene");
const uiEl = document.getElementById("ui");
const fadeEl = document.getElementById("fade");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function go(name) {
  fadeEl.classList.add("on");
  await Promise.all([wait(380), ...(SCENE_ASSETS[name] || []).map(preload)]);
  sceneEl.innerHTML = "";
  uiEl.innerHTML = "";
  SCENES[name]();
  await wait(60);
  fadeEl.classList.remove("on");
}

// ----- 대화창 (글자가 한 글자씩 나와요) -----
function dialog({ name, lines, choices }) {
  return new Promise((resolve) => {
    const box = document.createElement("div");
    box.className = "box dialog";
    box.innerHTML = `${name ? `<span class="name">${name}</span>` : ""}<p class="text"></p><span class="next">▼</span><div class="choices"></div>`;
    uiEl.appendChild(box);
    const textEl = box.querySelector(".text");
    const nextEl = box.querySelector(".next");
    const choiceEl = box.querySelector(".choices");
    let i = 0, typing = null, full = "";

    const showChoices = () => {
      nextEl.style.display = "none";
      (choices || []).forEach((c) => {
        const b = document.createElement("button");
        b.className = "pbtn" + (c.plain ? " plain" : "");
        b.textContent = "▶ " + c.label;
        b.addEventListener("click", (e) => { e.stopPropagation(); box.remove(); resolve(c.value); });
        choiceEl.appendChild(b);
      });
    };
    const type = () => {
      full = lines[i];
      textEl.textContent = "";
      let n = 0;
      nextEl.style.visibility = "hidden";
      typing = setInterval(() => {
        n++;
        textEl.textContent = full.slice(0, n);
        if (n >= full.length) finish();
      }, 35);
    };
    const finish = () => {
      clearInterval(typing); typing = null;
      textEl.textContent = full;
      nextEl.style.visibility = "visible";
      if (i === lines.length - 1 && choices) showChoices();
    };
    box.addEventListener("click", () => {
      if (typing) { finish(); return; }
      if (i < lines.length - 1) { i++; type(); }
      else if (!choices) { box.remove(); resolve(); }
    });
    type();
  });
}

// ----- 화면마다 필요한 그림 확인 상자 (그림이 다 오면 사라져요) -----
function assetChecklist(name, top = 64) {
  const keys = SCENE_ASSETS[name] || [];
  const missing = keys.filter((k) => !loaded[k] && !ASSETS[k].optional);
  if (!missing.length) return;
  const box = document.createElement("div");
  box.className = "box";
  box.style.cssText = `left:30px; right:30px; top:${top}px;`;
  box.innerHTML = `<p style="font-weight:700">필요한 그림</p><ul class="panel-list">${keys.map((k) =>
    `<li class="${loaded[k] ? "ok" : "no"}">${loaded[k] ? "✓" : "·"} ${ASSETS[k].file} (${ASSETS[k].w}×${ASSETS[k].h})</li>`).join("")}</ul>`;
  uiEl.appendChild(box);
}

function placeholderScene(name, title, nextName, nextLabel = "다음") {
  (SCENE_ASSETS[name] || []).forEach((k, idx) => {
    if (idx === 0 || ASSETS[k].bg) sceneEl.appendChild(asset(k));
  });
  const box = document.createElement("div");
  box.className = "box";
  box.style.cssText = "left:30px; right:30px; top:64px;";
  box.innerHTML = `<p style="font-weight:700">${title}</p><p class="panel-list" style="margin-top:4px">다음 단계에서 만들어요.</p>`;
  uiEl.appendChild(box);
  const bar = document.createElement("div");
  bar.className = "bottom-bar";
  bar.innerHTML = `<button class="pbtn plain" data-a="home">처음으로</button><button class="pbtn green" data-a="next">${nextLabel} ▶</button>`;
  bar.querySelector('[data-a="home"]').onclick = () => go("exterior");
  bar.querySelector('[data-a="next"]').onclick = () => go(nextName);
  uiEl.appendChild(bar);
}

// ----- 화면들 -----
const SCENES = {
  // 1. 마을과 가게 외관
  exterior() {
    snowOn = true;
    sceneEl.appendChild(asset("ext_bg"));
    const door = asset("ext_door");
    sceneEl.appendChild(door);

    const title = document.createElement("div");
    title.className = "title";
    title.innerHTML = "THE LITTLE<br>CHRISTMAS POST";
    uiEl.appendChild(title);

    const a = ASSETS.ext_door;
    const hot = document.createElement("div");
    hot.className = "hot" + (loaded.ext_door ? "" : " outline");
    Object.assign(hot.style, { left: a.x - 6 + "px", top: a.y - 6 + "px", width: a.w + 12 + "px", height: a.h + 12 + "px" });
    uiEl.appendChild(hot);

    const hand = document.createElement("div");
    hand.className = "hand";
    hand.textContent = "▼";
    Object.assign(hand.style, { left: a.x + a.w / 2 - 6 + "px", top: a.y - 16 + "px" });
    uiEl.appendChild(hand);

    const hint = document.createElement("div");
    hint.className = "hint";
    hint.textContent = "문을 눌러 들어가요";
    uiEl.appendChild(hint);

    hot.addEventListener("click", async () => {
      hot.style.pointerEvents = "none";
      hand.remove();
      // 문 열리는 애니메이션은 문 스프라이트 시트가 오면 연결해요
      await wait(250);
      go("shop");
    });
    assetChecklist("exterior", 122);
  },

  // 2. 가게 내부
  async shop() {
    sceneEl.appendChild(asset("shop_bg"));
    // 책상 누르는 곳 (그림이 오면 위치를 맞춰요)
    const hot = document.createElement("div");
    hot.className = "hot outline";
    Object.assign(hot.style, { left: "85px", top: "250px", width: "100px", height: "50px" });
    uiEl.appendChild(hot);
    assetChecklist("shop");
    const pick = new Promise((r) => hot.addEventListener("click", () => r("write")));
    const talk = dialog({
      name: "POST",
      lines: ["어서 오세요, 작은 크리스마스 우체국이에요.", "따뜻한 마음을 편지에 담아 보내 보시겠어요?"],
      choices: [{ label: "편지 쓰기", value: "write" }],
    });
    await Promise.race([pick, talk]);
    go("paper");
  },

  // 3~8: 다음 단계에서 하나씩 만들어요
  paper()    { placeholderScene("paper", "3. 편지지 고르기", "write"); },
  write()    { placeholderScene("write", "4. 편지 쓰기", "envelope"); },
  envelope() { placeholderScene("envelope", "5. 미리보기와 봉투에 담기", "street"); },
  street()   { placeholderScene("street", "6~7. 우체통에 넣기", "ending"); },
  ending()   { placeholderScene("ending", "8. 전송 완료와 엔딩", "shop", "한 통 더 쓰기"); },
};

go("exterior");
