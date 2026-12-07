// ===== THE LITTLE CHRISTMAS POST : 게임 화면 틀 =====
// 무대는 270×480 픽셀이에요. 그림 파일은 assets 폴더에 넣으면 자동으로 나타나고,
// 아직 없으면 파일 이름과 크기가 적힌 칸이 대신 보여요.

const W = 270, H = 480;
const SAFE_W = 222, SAFE_H = 360;   // 어떤 기기에서도 보이는 가운데 영역

// ----- 에셋 목록 (기획서와 같은 이름) -----
// x, y, w, h는 그림이 없을 때 빈 칸을 그릴 위치예요. 그림이 오면 그림 크기를 써요.
export const ASSETS = {
  ext_bg:     { file: "ext_bg.png",     x: 0,   y: 0,   w: 270, h: 480, bg: true, hires: true },  // 파일 540×960
  // 문은 외관 그림 안에 있어요. 아래 위치가 누르는 곳이에요. (문 열림 그림이 생기면 ext_door.png로 덧씌워요)
  ext_door:   { file: "ext_door.png",   x: 112, y: 258, w: 47,  h: 90, optional: true },
  shop_bg:    { file: "shop_bg.png",    x: 0,   y: 0,   w: 270, h: 480, bg: true },
  desk_bg:    { file: "desk_bg.png",    x: 0,   y: 0,   w: 270, h: 480, bg: true },
  // 책상 위에서 자는 고양이: 64×44 프레임 2장(숨쉬기)
  desk_cat:   { file: "desk_cat_64x44_2f.png", x: 190, y: 318, w: 64, h: 44, frames: 2, optional: true },
  // 편지지: 파일은 2배 크기(400×544), 화면에는 200×272로 보여요
  paper_1:    { file: "paper_1.png",    x: 35,  y: 88,  w: 200, h: 272, hires: true },
  paper_2:    { file: "paper_2.png",    x: 35,  y: 88,  w: 200, h: 272, hires: true },
  paper_3:    { file: "paper_3.png",    x: 35,  y: 88,  w: 200, h: 272, hires: true },
  // 봉투 담기 애니메이션: 280×340 프레임 5장(열림 → 편지 위 → 편지 안 → 닫힘 → 봉인), 화면에는 140×170
  env_insert: { file: "env_insert_280x340_5f.png", x: 65, y: 150, w: 140, h: 170, hires: true, frames: 5 },
  env_seal:   { file: "env_seal.png",   x: 123, y: 262, w: 24,  h: 24,  hires: true },
  env_small:  { file: "env_small.png",  x: 113, y: 330, w: 44,  h: 33,  hires: true },
  street_bg:  { file: "street_bg.png",  x: 0,   y: 0,   w: 270, h: 480, bg: true },
  mailbox:    { file: "mailbox.png",    x: 105, y: 170, w: 60,  h: 110 },
  end_bg:     { file: "end_bg.png",     x: 0,   y: 0,   w: 270, h: 480, bg: true, optional: true },
};

// 편지지마다 글씨 쓰는 칸 (편지지 안에서의 위치, 줄 간격은 편지지에 그려진 줄에 맞췄어요)
const PAPERS = {
  paper_1: { name: "리본",   text: { x: 28, y: 54, w: 144, h: 140, line: 20 } },
  paper_2: { name: "숲속",   text: { x: 34, y: 52, w: 138, h: 160, line: 20 } },
  paper_3: { name: "체크",   text: { x: 36, y: 74, w: 138, h: 146, line: 18.2 } },
};

// 화면마다 쓰는 에셋 (확인 목록에 보여 줘요)
const SCENE_ASSETS = {
  exterior: ["ext_bg"],
  shop: ["shop_bg"],
  paper: ["desk_bg", "desk_cat", "paper_1", "paper_2", "paper_3"],
  write: ["desk_bg", "desk_cat", "paper_1", "paper_2", "paper_3"],
  envelope: ["desk_bg", "desk_cat", "paper_1", "paper_2", "paper_3", "env_insert", "env_seal"],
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
  if (img && a.frames) {
    // 스프라이트 시트: 한 프레임만 보이게 하고 frame(i)로 바꿔요
    const el = document.createElement("div");
    el.className = "layer sprite" + (a.hires ? " hires" : "");
    Object.assign(el.style, {
      left: x + "px", top: y + "px", width: a.w + "px", height: a.h + "px",
      backgroundImage: `url(${img.src})`, backgroundSize: `${a.w * a.frames}px ${a.h}px`,
    });
    el.frame = (i) => { el.style.backgroundPosition = `${-i * a.w}px 0`; };
    el.frame(0);
    return el;
  }
  if (img) {
    const el = document.createElement("img");
    el.src = img.src;
    el.className = "layer";
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.width = (a.hires ? a.w : img.naturalWidth) + "px";
    el.style.height = (a.hires ? a.h : img.naturalHeight) + "px";
    if (a.hires) el.classList.add("hires");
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
let lastW = window.innerWidth;
window.addEventListener("resize", () => {
  // 키보드가 올라와 높이만 줄어들 때는 화면 크기를 그대로 둬요
  const typing = ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName);
  if (typing && window.innerWidth === lastW) return;
  lastW = window.innerWidth;
  fit();
});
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

// ----- 지금 쓰고 있는 편지 -----
const letter = { paper: "paper_1", title: "", name: "", body: "" };

// ----- 아래 버튼 줄 -----
function bottomBar(btns) {
  const bar = document.createElement("div");
  bar.className = "bottom-bar";
  btns.forEach((b) => {
    const el = document.createElement("button");
    el.className = "pbtn " + (b.cls || "");
    el.textContent = b.label;
    el.onclick = b.fn;
    bar.appendChild(el);
  });
  uiEl.appendChild(bar);
  return bar;
}

// ----- 짧은 알림 -----
function say(msg) {
  const t = document.createElement("div");
  t.className = "box toast";
  t.textContent = msg;
  uiEl.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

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
    if (idx === 0 || ASSETS[k].bg || loaded[k]) sceneEl.appendChild(asset(k));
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

// 자는 고양이 (숨쉬기 애니메이션)
function addCat(x, y) {
  if (!loaded.desk_cat) return;
  const cat = asset("desk_cat", { x, y });
  cat.style.transform = "scaleX(-1)";  // 머리가 오른쪽(가장자리)으로 보이게
  sceneEl.appendChild(cat);
  let f = 0;
  const t = setInterval(() => {
    if (!cat.isConnected) return clearInterval(t);
    f = 1 - f; cat.frame(f);
  }, 900);
  return cat;
}

// ----- 화면들 -----
const SCENES = {
  // 1. 마을과 가게 외관
  exterior() {
    snowOn = true;
    sceneEl.appendChild(asset("ext_bg"));
    if (loaded.ext_door) sceneEl.appendChild(asset("ext_door"));

    const title = document.createElement("div");
    title.className = "title";
    title.innerHTML = "THE LITTLE<br>CHRISTMAS POST";
    uiEl.appendChild(title);

    const a = ASSETS.ext_door;
    const hot = document.createElement("div");
    hot.className = "hot" + (loaded.ext_bg ? "" : " outline");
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
    hot.className = "hot" + (loaded.shop_bg ? "" : " outline");
    Object.assign(hot.style, { left: "30px", top: "232px", width: "210px", height: "60px" });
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

  // 3. 편지지 고르기
  paper() {
    sceneEl.appendChild(asset("desk_bg"));
    addCat(182, 318);
    const keys = Object.keys(PAPERS);
    let idx = Math.max(0, keys.indexOf(letter.paper));

    const big = document.createElement("div");
    big.className = "layer";
    Object.assign(big.style, { left: "55px", top: "92px", width: "160px", height: "218px" });
    sceneEl.appendChild(big);

    const label = document.createElement("div");
    label.className = "label-tag";
    label.style.top = "316px";
    uiEl.appendChild(label);

    const thumbs = document.createElement("div");
    thumbs.className = "thumbs";
    uiEl.appendChild(thumbs);

    const draw = () => {
      const k = keys[idx];
      big.innerHTML = "";
      const el = asset(k, { x: 0, y: 0 });
      el.style.width = "160px"; el.style.height = "218px";
      big.appendChild(el);
      label.textContent = `${PAPERS[k].name} 편지지 (${idx + 1}/${keys.length})`;
      thumbs.innerHTML = "";
      keys.forEach((kk, i) => {
        const t = document.createElement("button");
        t.className = "thumb" + (i === idx ? " on" : "");
        const im = asset(kk, { x: 0, y: 0 });
        im.style.width = "34px"; im.style.height = "46px"; im.style.position = "static";
        t.appendChild(im);
        t.onclick = () => { idx = i; draw(); };
        thumbs.appendChild(t);
      });
    };
    const prev = document.createElement("button");
    prev.className = "pbtn plain arrow"; prev.textContent = "◀"; prev.style.left = "28px";
    const next = document.createElement("button");
    next.className = "pbtn plain arrow"; next.textContent = "▶"; next.style.left = "222px";
    prev.onclick = () => { idx = (idx + keys.length - 1) % keys.length; draw(); };
    next.onclick = () => { idx = (idx + 1) % keys.length; draw(); };
    uiEl.append(prev, next);

    // 좌우로 밀어서 넘기기
    let sx = null;
    big.style.pointerEvents = "auto";
    sceneEl.addEventListener("pointerdown", (e) => { sx = e.clientX; });
    sceneEl.addEventListener("pointerup", (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 30) (dx < 0 ? next : prev).click();
    });

    const head = document.createElement("div");
    head.className = "box head"; head.textContent = "편지지를 골라 주세요";
    uiEl.appendChild(head);

    bottomBar([
      { label: "뒤로", cls: "plain", fn: () => go("shop") },
      { label: "이걸로 쓸게요 ▶", cls: "green", fn: () => { letter.paper = keys[idx]; go("write"); } },
    ]);
    draw();
  },

  // 4. 편지 쓰기
  write() {
    sceneEl.appendChild(asset("desk_bg"));
    addCat(182, 318);
    const p = PAPERS[letter.paper];
    sceneEl.appendChild(asset(letter.paper));

    const title = document.createElement("input");
    title.className = "pinput"; title.maxLength = 60; title.placeholder = "제목 (선택)";
    title.value = letter.title;
    Object.assign(title.style, { left: "30px", top: "60px", width: "210px" });

    const body = document.createElement("textarea");
    body.className = "paper-text"; body.maxLength = 3000;
    body.placeholder = "하고 싶은 말이나 질문을 자유롭게 적어 주세요.";
    body.value = letter.body;
    Object.assign(body.style, {
      left: 35 + p.text.x + "px", top: 88 + p.text.y + "px",
      width: p.text.w + "px", height: p.text.h + "px", lineHeight: p.text.line + "px",
    });

    const count = document.createElement("div");
    count.className = "count";
    const upd = () => { count.textContent = `${body.value.length} / 3000`; };
    body.addEventListener("input", upd); upd();

    const from = document.createElement("input");
    from.className = "pinput"; from.maxLength = 30; from.placeholder = "From. 이름 (비우면 익명)";
    from.value = letter.name;
    Object.assign(from.style, { left: "30px", top: "364px", width: "210px" });

    uiEl.append(title, body, count, from);
    const save = () => { letter.title = title.value.trim(); letter.body = body.value; letter.name = from.value.trim(); };
    bottomBar([
      { label: "편지지 바꾸기", cls: "plain", fn: () => { save(); go("paper"); } },
      { label: "미리보기 ▶", cls: "green", fn: () => {
        save();
        if (!letter.body.trim()) { say("편지 내용을 한 줄 이상 적어 주세요"); body.focus(); return; }
        go("envelope");
      } },
    ]);
  },

  // 5. 미리보기와 봉투에 담기
  envelope() {
    sceneEl.appendChild(asset("desk_bg"));
    addCat(182, 280);
    const p = PAPERS[letter.paper];
    const paperWrap = document.createElement("div");
    paperWrap.className = "layer paper-wrap";
    Object.assign(paperWrap.style, { left: "35px", top: "88px", width: "200px", height: "272px" });
    paperWrap.appendChild(asset(letter.paper, { x: 0, y: 0 }));
    const text = document.createElement("div");
    text.className = "paper-text read";
    text.textContent = letter.body;
    Object.assign(text.style, { left: p.text.x + "px", top: p.text.y + "px", width: p.text.w + "px", height: p.text.h + "px", lineHeight: p.text.line + "px" });
    paperWrap.appendChild(text);
    sceneEl.appendChild(paperWrap);

    const head = document.createElement("div");
    head.className = "box head";
    head.textContent = letter.title || "제목 없는 편지";
    const from = document.createElement("div");
    from.className = "label-tag"; from.style.top = "366px";
    from.textContent = "From. " + (letter.name || "익명");
    uiEl.append(head, from);

    const env = asset("env_insert");
    env.style.opacity = "0";
    sceneEl.appendChild(env);

    const bar = bottomBar([
      { label: "고치기", cls: "plain", fn: () => go("write") },
      { label: "봉투에 담기 ▶", cls: "", fn: async () => {
        bar.remove(); head.remove(); from.remove();
        // 편지를 접어 봉투 쪽으로
        env.style.transition = "opacity 0.3s steps(3)";
        env.style.opacity = "1";
        paperWrap.classList.add("fold");
        const f = env.frame || (() => {});
        f(0);
        await wait(650);
        paperWrap.remove();
        f(1); await wait(300);
        f(2); await wait(300);
        f(3); await wait(450);
        // 밀랍 직인 쿵
        const seal = asset("env_seal");
        seal.classList.add("seal-drop");
        sceneEl.appendChild(seal);
        await wait(420);
        f(4); seal.remove();
        await wait(500);
        await dialog({
          lines: ["편지를 봉투에 담고 밀랍으로 봉인했어요.", "이제 가게 밖 빨간 우체통에 넣으러 가요."],
          choices: [{ label: "우체통으로 가기", value: 1 }],
        });
        go("street");
      } },
    ]);
  },

  // 6~8: 다음 단계에서 만들어요
  street()   { placeholderScene("street", "6~7. 우체통에 넣기", "ending"); },
  ending()   { placeholderScene("ending", "8. 전송 완료와 엔딩", "shop", "한 통 더 쓰기"); },
};

go("exterior");
