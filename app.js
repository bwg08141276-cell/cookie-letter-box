import { db } from "./firebase.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ===== 설정 =====
const MAX_QUESTIONS = 10;   // 편지 한 통에 쓸 수 있는 질문 수
const MAX_LENGTH = 1000;    // 질문 하나의 최대 글자 수
const COOLDOWN_SEC = 20;    // 보낸 뒤 다시 보내기까지 기다리는 시간(장난 방지)

// ===== 화면 전환 =====
function go(name) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById("screen-" + name).classList.add("active");
  window.scrollTo(0, 0);
}
document.querySelectorAll("[data-go]").forEach((btn) => {
  btn.addEventListener("click", () => go(btn.dataset.go));
});

// ===== 알림 =====
const toastEl = document.getElementById("toast");
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

// ===== 질문 칸 만들기 =====
const listEl = document.getElementById("questions");
const addBtn = document.getElementById("add-question");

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

// ===== 최종 확인 =====
document.getElementById("to-confirm").addEventListener("click", () => {
  const qs = getQuestions();
  if (qs.length === 0) {
    toast("질문이나 하고 싶은 말을 한 줄 이상 적어 주세요");
    return;
  }
  const preview = document.getElementById("preview");
  preview.innerHTML = "";
  qs.forEach((q) => {
    const div = document.createElement("div");
    div.className = "preview-q";
    div.textContent = q;   // textContent라서 이상한 코드를 넣어도 글자로만 보여요
    preview.appendChild(div);
  });
  const nick = document.getElementById("nickname").value.trim();
  document.getElementById("preview-from").textContent = "From. " + (nick || "익명의 쿠키");
  go("confirm");
});

// ===== 보내기 =====
const sendBtn = document.getElementById("send");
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
      nickname: document.getElementById("nickname").value.trim(),
      cookie: null,     // 쿠키 만들기 단계가 생기면 여기에 저장해요
      wrapping: null,   // 포장 단계가 생기면 여기에 저장해요
      createdAt: serverTimestamp(),
      read: false,
    });
    localStorage.setItem("lastSentAt", String(Date.now()));
    go("done");
  } catch (err) {
    console.error(err);
    toast("앗, 편지를 보내지 못했어요. 잠시 뒤 다시 시도해 주세요");
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "보내기";
  }
});

// ===== 한 통 더 =====
document.getElementById("again").addEventListener("click", () => {
  listEl.innerHTML = "";
  addQuestion();
  document.getElementById("nickname").value = "";
  go("letter");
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
