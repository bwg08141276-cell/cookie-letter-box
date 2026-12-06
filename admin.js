import { db, auth } from "./firebase.js";
import { cookieSVG, boxSVG } from "./render.js";
import {
  signInWithEmailAndPassword, onAuthStateChanged, signOut,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const loginScreen = document.getElementById("login-screen");
const boxScreen = document.getElementById("box-screen");
const listEl = document.getElementById("list");
const sortBtn = document.getElementById("sort");
const toastEl = document.getElementById("toast");

let letters = [];
let newestFirst = true;
let stopListening = null;
const openIds = new Set();   // 펼쳐 둔 편지 기억하기

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2600);
}

// ===== 로그인 =====
document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errEl = document.getElementById("login-error");
  errEl.textContent = "";
  try {
    await signInWithEmailAndPassword(
      auth,
      document.getElementById("email").value.trim(),
      document.getElementById("password").value,
    );
  } catch (err) {
    console.error(err);
    errEl.textContent = "이메일이나 비밀번호가 맞지 않아요";
  }
});

document.getElementById("logout").addEventListener("click", () => signOut(auth));

// 로그인 상태가 바뀔 때마다 화면을 바꿔요
onAuthStateChanged(auth, (user) => {
  if (stopListening) { stopListening(); stopListening = null; }
  if (!user) {
    boxScreen.hidden = true;
    loginScreen.classList.add("active");
    return;
  }
  loginScreen.classList.remove("active");
  boxScreen.hidden = false;
  listen();
});

// ===== 편지 불러오기 (새 편지가 오면 자동으로 나타나요) =====
function listen() {
  const q = query(collection(db, "letters"), orderBy("createdAt", "desc"));
  stopListening = onSnapshot(q, (snap) => {
    letters = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    render();
  }, (err) => {
    console.error(err);
    listEl.innerHTML = `<p class="empty">편지를 불러오지 못했어요.<br>관리자 계정이 맞는지 확인해 주세요.</p>`;
  });
}

sortBtn.addEventListener("click", () => {
  newestFirst = !newestFirst;
  sortBtn.textContent = newestFirst ? "최신순" : "오래된 순";
  render();
});

function formatDate(ts) {
  if (!ts) return "방금";
  const d = ts.toDate();
  return d.toLocaleString("ko-KR", {
    month: "long", day: "numeric", weekday: "short",
    hour: "numeric", minute: "2-digit",
  });
}

function render() {
  const items = newestFirst ? letters : [...letters].reverse();
  const unread = letters.filter((l) => !l.read).length;
  document.getElementById("total").textContent = letters.length;
  const badge = document.getElementById("unread-badge");
  badge.hidden = unread === 0;
  badge.textContent = `새 편지 ${unread}`;

  listEl.innerHTML = "";
  if (items.length === 0) {
    listEl.innerHTML = `<p class="empty">아직 도착한 편지가 없어요.</p>`;
    return;
  }

  items.forEach((l) => {
    const card = document.createElement("article");
    card.className = "card" + (l.read ? "" : " unread") + (openIds.has(l.id) ? " open" : "");

    const head = document.createElement("div");
    head.className = "card-head";
    const who = document.createElement("span");
    who.innerHTML = l.read ? "" : `<span class="new">NEW</span> `;
    who.append("From. " + (l.nickname || "익명의 쿠키"));
    const when = document.createElement("span");
    when.textContent = formatDate(l.createdAt);
    head.append(who, when);

    const gifts = document.createElement("div");
    gifts.className = "card-gifts";
    if (l.cookie) gifts.innerHTML += cookieSVG(l.cookie);
    if (l.wrapping) gifts.innerHTML += boxSVG(l.wrapping);

    const body = document.createElement("div");
    body.className = "card-body";
    (l.questions || []).forEach((text) => {
      const q = document.createElement("div");
      q.className = "q";
      q.textContent = text;   // 글자로만 보여 줘서 안전해요
      body.appendChild(q);
    });

    const foot = document.createElement("div");
    foot.className = "card-foot";
    foot.innerHTML = `<span>질문 ${(l.questions || []).length}개</span>`;
    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "삭제";
    del.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (!confirm("이 편지를 삭제할까요? 삭제하면 되돌릴 수 없어요.")) return;
      try {
        await deleteDoc(doc(db, "letters", l.id));
        toast("편지를 삭제했어요");
      } catch (err) {
        console.error(err);
        toast("삭제하지 못했어요");
      }
    });
    foot.appendChild(del);

    card.append(head, gifts, body, foot);
    card.addEventListener("click", () => {
      card.classList.toggle("open");
      if (card.classList.contains("open")) openIds.add(l.id); else openIds.delete(l.id);
      if (!l.read) {
        updateDoc(doc(db, "letters", l.id), { read: true }).catch(console.error);
      }
    });
    listEl.appendChild(card);
  });
}
