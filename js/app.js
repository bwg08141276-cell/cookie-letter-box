// ===== Puffy Buddy: 친구 목록, 대화창, 쪽지 보내기 =====
import { CONFIG, EMOTES } from './config.js';
import { pix } from './pixels.js';

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const pad = (n) => String(n).padStart(2, '0');
const fmtDate = (d) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${DAYS[d.getDay()]}`;
const fmtTime = (d) => `${d.getHours() < 12 ? '오전' : '오후'} ${d.getHours() % 12 || 12}:${pad(d.getMinutes())}`;
const len = (s) => [...s].length;

// ----- 이 기기에만 저장되는 것 -----
const KEY = 'puffy-buddy:v1';
const store = Object.assign({ sound: true, sent: [], lastSend: 0, day: '', dayCount: 0, visits: 0, nick: '', draft: '' }, JSON.parse(localStorage.getItem(KEY) || '{}'));
const save = () => localStorage.setItem(KEY, JSON.stringify(store));
store.visits += 1;
save();

// ===== 몽글몽글 효과음 (파일 없이 만들어요) =====
let ctx = null;
function audio() {
  if (!store.sound) return null;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}
// 뽀용: 사인파가 미끄러지듯 올라가는 동그란 소리
function bloop(f0, f1, dur = 0.12, vol = 0.12, delay = 0, type = 'sine') {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
let lastKey = 0;
const sfx = {
  tap: () => bloop(420, 760, 0.1),
  open: () => { bloop(360, 620, 0.11); bloop(560, 980, 0.12, 0.1, 0.09); },
  back: () => bloop(700, 380, 0.12),
  key: () => { const n = Date.now(); if (n - lastKey > 70) { lastKey = n; bloop(900 + Math.random() * 300, 1300, 0.04, 0.035); } },
  send: () => { bloop(380, 820, 0.12, 0.12); bloop(560, 1100, 0.12, 0.1, 0.08); bloop(760, 1500, 0.14, 0.08, 0.16); },
  done: () => { bloop(1046, 1046, 0.45, 0.06, 0, 'triangle'); bloop(1568, 1568, 0.55, 0.05, 0.1, 'triangle'); bloop(500, 900, 0.1, 0.08, 0.05); },
  error: () => { bloop(320, 220, 0.18, 0.1); bloop(260, 180, 0.2, 0.08, 0.15); },
};

// ===== 그림 넣기 =====
$('st-signal').innerHTML = pix('signal', 2);
$('st-battery').innerHTML = pix('battery', 2);
$('logo-pix').innerHTML = pix('cloud', 2);
$('me-pix').innerHTML = pix('heart', 3);
$('owner-pix').insertAdjacentHTML('afterbegin', pix('cloud', 2));
$('chat-pix').insertAdjacentHTML('afterbegin', pix('cloud', 1));
$('back-btn').innerHTML = pix('back', 3);
const drawSound = () => {
  const svg = pix(store.sound ? 'soundOn' : 'soundOff', 3);
  $('sound-btn').innerHTML = svg;
  $('sound-btn2').innerHTML = svg;
};
drawSound();

// ===== 글자 채우기 =====
$('owner-name').textContent = CONFIG.owner;
$('owner-mood').textContent = CONFIG.ownerMood;
$('chat-name').textContent = CONFIG.owner;
$('notice-text').textContent = `${CONFIG.todayLine}   ♡   ${CONFIG.todayLine}`;
$('visit').textContent = store.visits === 1 ? '처음 와 줬네요, 반가워요 ♡' : `${store.visits}번째 놀러 왔어요 ♡`;
$('msg').placeholder = `${CONFIG.owner}에게 쪽지 쓰기…`;

const nick = $('nick');
nick.maxLength = CONFIG.nickMax;
nick.value = store.nick;
nick.addEventListener('input', () => { store.nick = nick.value; save(); });

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return '새벽이에요. 아직 안 자고 있었어요?';
  if (h < 11) return '좋은 아침이에요. 오늘 첫 쪽지 남겨 볼래요?';
  if (h < 17) return '나른한 오후예요. 궁금한 거 있어요?';
  if (h < 21) return '저녁 먹었어요? 천천히 쪽지 써 주세요.';
  return '오늘 하루도 수고했어요. 밤 쪽지 기다릴게요.';
}

function tick() {
  const d = new Date();
  const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  $('st-clock').textContent = hm;
  $('big-time').textContent = hm;
  $('big-date').textContent = fmtDate(d);
}
tick();
setInterval(tick, 10000);

function sentBadge() {
  const b = $('sent-badge');
  b.hidden = !store.sent.length;
  b.textContent = `보낸 쪽지 ${store.sent.length}`;
}

// ===== 화면 이동 =====
function showList() {
  $('page-chat').hidden = true;
  $('page-list').hidden = false;
  $('greet').textContent = greeting();
  sentBadge();
}
function showChat() {
  $('page-list').hidden = true;
  $('page-chat').hidden = false;
  renderLog();
  $('msg').value = store.draft;
  onType();
}
$('open-chat').addEventListener('click', () => { sfx.open(); showChat(); });
$('back-btn').addEventListener('click', () => { sfx.back(); showList(); });
for (const id of ['sound-btn', 'sound-btn2']) {
  $(id).addEventListener('click', () => {
    store.sound = !store.sound;
    save();
    drawSound();
    sfx.tap();
  });
}

// ===== 대화 기록 =====
const log = $('log');
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function sysLine(text) { log.append(el('p', 'sys', text)); }

function inRow(text) {
  const row = el('div', 'row row-in');
  const av = el('span', 'av');
  av.innerHTML = pix('cloud', 1);
  const col = el('div', 'col');
  col.append(el('span', 'who', CONFIG.owner), el('p', 'bub', text));
  row.append(av, col);
  log.append(row);
}
function outRow(item, state = 'ok') {
  const row = el('div', 'row row-out');
  const meta = el('span', 'meta');
  const st = el('span', 'state');
  meta.append(st, el('span', '', fmtTime(new Date(item.at))));
  const bub = el('p', 'bub', item.text);
  row.append(bub, meta);
  log.append(row);
  const setState = (s) => {
    st.className = `state ${s}`;
    st.textContent = s === 'wait' ? '보내는 중' : s === 'fail' ? '전송 실패' : '✓ 전달됨';
  };
  setState(state);
  return { row, setState, nickLine: item.nickname };
}
const scrollEnd = () => { log.scrollTop = log.scrollHeight; };

function renderLog() {
  log.textContent = '';
  const first = store.sent.length ? new Date(store.sent[store.sent.length - 1].at) : new Date();
  sysLine(`${fmtDate(first)} · ${CONFIG.owner}님과 대화를 시작했어요`);
  sysLine(`쪽지는 ${CONFIG.owner}만 볼 수 있어요`);
  inRow(CONFIG.ownerMood);
  [...store.sent].reverse().forEach((s) => outRow(s));
  requestAnimationFrame(scrollEnd);
}

// ===== 쪽지 쓰기 =====
const msg = $('msg');
const formMsg = (t) => { $('form-msg').textContent = t; };

EMOTES.forEach((em) => {
  const b = el('button', 'emote', em);
  b.type = 'button';
  b.addEventListener('click', () => {
    sfx.key();
    const { selectionStart: a, selectionEnd: z, value } = msg;
    msg.value = value.slice(0, a) + em + value.slice(z);
    msg.focus();
    msg.selectionStart = msg.selectionEnd = a + em.length;
    onType();
  });
  $('emotes').append(b);
});
$('emote-btn').addEventListener('click', () => {
  const box = $('emotes');
  box.hidden = !box.hidden;
  $('emote-btn').setAttribute('aria-expanded', String(!box.hidden));
  sfx.tap();
});

function onType() {
  const n = len(msg.value);
  $('count').textContent = `${n}/${CONFIG.maxLength}`;
  $('count').classList.toggle('over', n > CONFIG.maxLength);
  // 글이 길어지면 칸이 늘어나요
  msg.style.height = 'auto';
  msg.style.height = `${Math.min(msg.scrollHeight + 4, 120)}px`;
  store.draft = msg.value;
  save();
}
msg.addEventListener('input', () => { sfx.key(); formMsg(''); onType(); });

function checkCanSend(text) {
  if ($('hp').value) return '보낼 수 없어요.';
  if (len(text) < 2) return '두 글자 이상 적어 주세요.';
  if (len(text) > CONFIG.maxLength) return `${CONFIG.maxLength}자까지만 보낼 수 있어요.`;
  const left = Math.ceil((store.lastSend + CONFIG.cooldownSec * 1000 - Date.now()) / 1000);
  if (left > 0) return `조금만 쉬었다가 보내 주세요. (${left}초)`;
  if (store.day === new Date().toDateString() && store.dayCount >= CONFIG.dailyLimit) return `오늘은 쪽지를 ${CONFIG.dailyLimit}통까지 보낼 수 있어요. 내일 또 와 주세요!`;
  return '';
}

async function sendToServer(text, nickname) {
  const [{ db }, fs] = await Promise.all([
    import('./firebase.js'),
    import('https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js'),
  ]);
  await fs.addDoc(fs.collection(db, 'notes'), { text, nickname, createdAt: fs.serverTimestamp(), read: false });
}

function soapBubbles() {
  const box = $('bubbles');
  for (let i = 0; i < 9; i++) {
    const s = el('span', 'soap');
    const size = 10 + Math.random() * 22;
    s.style.width = s.style.height = `${size}px`;
    s.style.left = `${50 + Math.random() * 45}%`;
    s.style.setProperty('--dx', `${(Math.random() - 0.5) * 80}px`);
    s.style.animationDelay = `${i * 0.08}s`;
    box.append(s);
    setTimeout(() => s.remove(), 2800);
  }
}

let busy = false;
$('composer').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) return;
  const text = msg.value.trim();
  const problem = checkCanSend(text);
  if (problem) { sfx.error(); formMsg(problem); return; }

  busy = true;
  $('send-btn').disabled = true;
  const item = { text, nickname: nick.value.trim().slice(0, CONFIG.nickMax), at: Date.now() };
  const bubble = outRow(item, 'wait');
  msg.value = '';
  onType();
  scrollEnd();
  sfx.send();

  let ok = true;
  await Promise.all([
    sendToServer(item.text, item.nickname).catch((err) => { console.error(err); ok = false; }),
    wait(700),
  ]);
  busy = false;
  $('send-btn').disabled = false;

  if (!ok) {
    bubble.setState('fail');
    sfx.error();
    formMsg('쪽지를 보내지 못했어요. 쓴 글을 다시 넣어 뒀으니 잠시 뒤 다시 눌러 주세요.');
    msg.value = text;
    onType();
    setTimeout(() => bubble.row.remove(), 2500);
    return;
  }

  bubble.setState('ok');
  sfx.done();
  soapBubbles();
  const today = new Date().toDateString();
  store.dayCount = store.day === today ? store.dayCount + 1 : 1;
  store.day = today;
  store.lastSend = Date.now();
  store.sent.unshift(item);
  store.sent = store.sent.slice(0, 50);
  save();
});

showList();
