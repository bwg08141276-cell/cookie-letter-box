// ===== 관리자 쪽지함: 로그인한 관리자만 쪽지를 읽을 수 있어요 (보안 규칙이 막아 줘요) =====
import { db, auth } from './firebase.js';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const fmt = (ts) => {
  if (!ts) return '방금';
  const d = ts.toDate();
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

let notes = [];
let stop = null;
const open = new Set();

$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('login-error').textContent = '';
  try {
    await signInWithEmailAndPassword(auth, $('email').value.trim(), $('password').value);
  } catch (err) {
    console.error(err);
    $('login-error').textContent = '이메일이나 비밀번호가 맞지 않아요';
  }
});
$('logout').addEventListener('click', () => signOut(auth));

onAuthStateChanged(auth, (user) => {
  if (stop) { stop(); stop = null; }
  $('login-form').hidden = !!user;
  $('box').hidden = !user;
  if (!user) return;
  const q = query(collection(db, 'notes'), orderBy('createdAt', 'desc'));
  stop = onSnapshot(q, (snap) => {
    notes = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    render();
  }, (err) => {
    console.error(err);
    $('stats').textContent = '쪽지를 불러오지 못했어요. 관리자 계정이 맞는지, 보안 규칙을 게시했는지 확인해 주세요.';
  });
});

function render() {
  const unread = notes.filter((n) => !n.read).length;
  $('stats').textContent = `전체 ${notes.length}통 · 안 읽음 ${unread}통`;
  $('list').innerHTML = notes.length ? notes.map((n) => `
    <article class="note panel ${n.read ? '' : 'unread'} ${open.has(n.id) ? 'open' : ''}" data-id="${esc(n.id)}">
      <button class="note-btn" type="button">
        <span class="note-head"><span>${n.read ? '' : '<span class="note-new">NEW </span>'}${esc(n.nickname || '익명')}</span><span>${fmt(n.createdAt)}</span></span>
        <p class="note-text">${esc(n.text)}</p>
      </button>
      <div class="note-foot"><button class="pbtn small" type="button" data-del>지우기</button></div>
    </article>`).join('') : '<p class="empty">아직 받은 쪽지가 없어요.</p>';
}

$('list').addEventListener('click', async (e) => {
  const card = e.target.closest('.note');
  if (!card) return;
  const id = card.dataset.id;
  if (e.target.closest('[data-del]')) {
    if (!confirm('이 쪽지를 지울까요? 되돌릴 수 없어요.')) return;
    await deleteDoc(doc(db, 'notes', id)).catch((err) => { console.error(err); alert('지우지 못했어요.'); });
    return;
  }
  if (open.has(id)) open.delete(id); else open.add(id);
  const n = notes.find((x) => x.id === id);
  if (n && !n.read) await updateDoc(doc(db, 'notes', id), { read: true }).catch(console.error);
  render();
});
