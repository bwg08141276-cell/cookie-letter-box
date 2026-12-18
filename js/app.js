// ===== Puffy Buddy: 화면 이동, 쪽지 쓰기·보내기, 보낸 쪽지함 =====
import { CONFIG, EMOTES } from './config.js';
import { pix } from './pixels.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const pad = (n) => String(n).padStart(2, '0');
const fmtDate = (d) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${DAYS[d.getDay()]}`;
const fmtFull = (d) => `${fmtDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

// ----- 이 기기에만 저장되는 것 (보낸 쪽지, 소리 설정, 보낸 횟수) -----
const KEY = 'puffy-buddy:v1';
const store = Object.assign({ sound: true, sent: [], lastSend: 0, day: '', dayCount: 0, visits: 0 }, JSON.parse(localStorage.getItem(KEY) || '{}'));
const save = () => localStorage.setItem(KEY, JSON.stringify(store));
store.visits += 1;
save();

// ----- 소리 (파일 없이 삑 소리 만들기) -----
let ctx = null;
function beep(freqs, len = 0.07, type = 'square') {
  if (!store.sound) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    let t = ctx.currentTime;
    for (const f of freqs) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + len);
      t += len * 0.9;
    }
  } catch { /* 소리를 못 내는 환경이면 조용히 넘어가요 */ }
}
const sfx = {
  tap: () => beep([880], 0.04),
  key: () => beep([1320], 0.025),
  back: () => beep([660], 0.04),
  send: () => beep([660, 880, 1320], 0.08),
  done: () => beep([1046, 1318, 1568, 2093], 0.09, 'triangle'),
  error: () => beep([220, 180], 0.12),
};

// ----- 그림 넣기 -----
$('st-signal').innerHTML = pix('signal', 2);
$('st-battery').innerHTML = pix('battery', 2);
$('owner-pic').innerHTML = pix('cloud', 3);
$('ticker-icon').innerHTML = pix('heart', 2);
$('mi-write').innerHTML = pix('envelope', 3) + `<span class="heart-badge">${pix('heart', 2)}</span>`;
$('mi-sent').innerHTML = pix('inbox', 3);
$('fly').innerHTML = pix('envelope', 4);
$('key-back').innerHTML = pix('back', 3);
$('key-home').innerHTML = pix('home', 3);
const drawSoundKey = () => { $('key-sound').innerHTML = pix(store.sound ? 'soundOn' : 'soundOff', 3); };
drawSoundKey();

// ----- 글자 채우기 -----
$('owner-name').textContent = CONFIG.owner;
$('owner-mood').textContent = CONFIG.ownerMood;
$('ticker-text').textContent = `${CONFIG.todayLine}   ♡   ${CONFIG.todayLine}`;
$('to-name').textContent = CONFIG.owner;
$('nick').maxLength = CONFIG.nickMax;
$('lcd-visit').textContent = store.visits === 1 ? '처음 와 줬네요, 반가워요 ♡' : `${store.visits}번째 놀러 왔어요 ♡`;

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return '새벽이에요. 아직 안 자고 있었어요?';
  if (h < 11) return '좋은 아침이에요. 오늘 첫 쪽지 남겨 볼래요?';
  if (h < 17) return '나른한 오후예요. 궁금한 거 있어요?';
  if (h < 21) return '저녁 먹었어요? 천천히 쪽지 써 주세요.';
  return '오늘 하루도 수고했어요. 밤 쪽지 기다릴게요.';
}

// ----- 시계 -----
function tick() {
  const d = new Date();
  $('st-clock').textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  $('lcd-time').innerHTML = `${pad(d.getHours())}<span class="colon">:</span>${pad(d.getMinutes())}`;
  $('lcd-date').textContent = fmtDate(d);
}
tick();
setInterval(tick, 10000);

// ----- 반짝이 -----
for (let i = 0; i < 10; i++) {
  const s = document.createElement('span');
  s.className = 'sparkle';
  s.innerHTML = pix('star', 2);
  s.style.left = `${5 + Math.random() * 90}%`;
  s.style.top = `${12 + Math.random() * 80}%`;
  s.style.animationDelay = `${(Math.random() * 4).toFixed(2)}s`;
  $('sparkles').append(s);
}

// ===== 화면 이동 =====
const PATH = { home: ['홈'], write: ['홈', '쪽지 보내기'], sending: ['홈', '쪽지 보내기', '전송'], sent: ['홈', '보낸 쪽지함'], read: ['홈', '보낸 쪽지함', '쪽지 보기'] };
const BACK = { write: 'home', sent: 'home', read: 'sent', sending: 'home' };
let current = 'home';
let sendingNow = false;

function go(name) {
  if (sendingNow) return;
  document.querySelectorAll('.view').forEach((v) => { v.hidden = v.id !== `view-${name}`; });
  current = name;
  $('crumb').textContent = PATH[name].join(' > ');
  $('key-back').disabled = name === 'home';
  if (name === 'home') { $('greet').textContent = greeting(); renderSentCount(); }
  if (name === 'write') prepareWrite();
  if (name === 'sent') renderSent();
  document.querySelector('.views').scrollTop = 0;
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]');
  if (!b) return;
  sfx.tap();
  go(b.dataset.go);
});
$('key-back').addEventListener('click', () => {
  if (current === 'write' && $('msg').value.trim() && !confirm('쓰던 쪽지는 이 기기에 남겨 둘게요. 홈으로 갈까요?')) return;
  sfx.back();
  go(BACK[current] || 'home');
});
$('key-home').addEventListener('click', () => { sfx.back(); go('home'); });
$('key-sound').addEventListener('click', () => {
  store.sound = !store.sound;
  save();
  drawSoundKey();
  sfx.tap();
});

// ===== 쪽지 쓰기 =====
const DRAFT = 'puffy-buddy:draft';
const msg = $('msg');
const nick = $('nick');
const formMsg = (text, ok = false) => { $('form-msg').textContent = text; $('form-msg').classList.toggle('ok', ok); };

EMOTES.forEach((em) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'emote';
  b.textContent = em;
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

function onType() {
  const n = [...msg.value].length;
  const c = $('count');
  c.textContent = `(${n} / ${CONFIG.maxLength})`;
  c.classList.toggle('over', n > CONFIG.maxLength);
  localStorage.setItem(DRAFT, JSON.stringify({ msg: msg.value, nick: nick.value }));
}
msg.addEventListener('input', () => { sfx.key(); onType(); });
nick.addEventListener('input', onType);

function prepareWrite() {
  $('today').textContent = fmtDate(new Date());
  const d = JSON.parse(localStorage.getItem(DRAFT) || '{}');
  if (!msg.value && d.msg) msg.value = d.msg;
  if (!nick.value && d.nick) nick.value = d.nick;
  formMsg('');
  onType();
}

$('clear-btn').addEventListener('click', () => {
  if (!msg.value && !nick.value) return;
  if (!confirm('쓰던 쪽지를 지울까요?')) return;
  msg.value = '';
  nick.value = '';
  onType();
  sfx.back();
});

// ----- 보내기 전 확인 (스팸 막기 포함) -----
function checkCanSend(text) {
  const len = [...text].length;
  if ($('hp').value) return '보낼 수 없어요.';
  if (len < 2) return '두 글자 이상 적어 주세요.';
  if (len > CONFIG.maxLength) return `${CONFIG.maxLength}자까지만 보낼 수 있어요.`;
  const left = Math.ceil((store.lastSend + CONFIG.cooldownSec * 1000 - Date.now()) / 1000);
  if (left > 0) return `조금만 쉬었다가 보내 주세요. (${left}초)`;
  const today = new Date().toDateString();
  if (store.day === today && store.dayCount >= CONFIG.dailyLimit) return `오늘은 쪽지를 ${CONFIG.dailyLimit}통까지 보낼 수 있어요. 내일 또 와 주세요!`;
  return '';
}

// ----- Firebase 로 보내기 -----
async function sendToServer(text, nickname) {
  const [{ db }, fs] = await Promise.all([
    import('./firebase.js'),
    import('https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js'),
  ]);
  await fs.addDoc(fs.collection(db, 'notes'), {
    text,
    nickname,
    createdAt: fs.serverTimestamp(),
    read: false,
  });
}

$('write-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (sendingNow) return;
  const text = msg.value.trim();
  const nickname = nick.value.trim().slice(0, CONFIG.nickMax);
  const problem = checkCanSend(text);
  if (problem) { sfx.error(); formMsg(problem); return; }

  // 전송 화면
  go('sending');
  sendingNow = true;
  $('key-back').disabled = true;
  $('done').hidden = true;
  $('sending-text').hidden = false;
  $('sending-text').textContent = '쪽지를 보내는 중…';
  $('fly').classList.remove('go');
  $('bar-fill').style.width = '0';
  sfx.send();

  let ok = true;
  const job = sendToServer(text, nickname).catch((err) => { console.error(err); ok = false; });
  for (let i = 1; i <= 7; i++) { await wait(140); $('bar-fill').style.width = `${i * 12}%`; }
  await job;
  sendingNow = false;

  if (!ok) {
    sfx.error();
    go('write');
    formMsg('쪽지를 보내지 못했어요. 쓴 글은 그대로 있으니 잠시 뒤 다시 눌러 주세요.');
    return;
  }

  $('bar-fill').style.width = '100%';
  $('fly').classList.add('go');
  await wait(700);
  $('sending-text').hidden = true;
  $('done').hidden = false;
  $('key-back').disabled = false;
  sfx.done();

  const now = new Date();
  const today = now.toDateString();
  store.dayCount = store.day === today ? store.dayCount + 1 : 1;
  store.day = today;
  store.lastSend = Date.now();
  store.sent.unshift({ text, nickname, at: now.getTime() });
  store.sent = store.sent.slice(0, 50);
  save();
  msg.value = '';
  localStorage.removeItem(DRAFT);
});

// ===== 보낸 쪽지함 =====
function renderSentCount() { $('sent-count').textContent = `${store.sent.length}통`; }

function renderSent() {
  const list = $('sent-list');
  if (!store.sent.length) {
    list.innerHTML = '<li class="empty">아직 보낸 쪽지가 없어요.</li>';
    return;
  }
  list.innerHTML = store.sent.map((s, i) => `
    <li><button class="sent-item" type="button" data-i="${i}">
      ${pix('envelope', 2)}
      <span class="sent-text"><b>${esc(s.text)}</b><small>${fmtFull(new Date(s.at))}</small></span>
    </button></li>`).join('');
}
$('sent-list').addEventListener('click', (e) => {
  const b = e.target.closest('.sent-item');
  if (!b) return;
  sfx.tap();
  openRead(Number(b.dataset.i));
});

let readIndex = 0;
function openRead(i) {
  readIndex = i;
  const s = store.sent[i];
  go('read');
  $('read-head').textContent = `받는 사람: ${CONFIG.owner}  ·  보낸 이: ${s.nickname || '익명'}`;
  $('read-body').textContent = s.text;
  $('read-date').textContent = fmtFull(new Date(s.at));
  $('read-count').textContent = `(${[...s.text].length} / ${CONFIG.maxLength})`;
  $('read-prev').disabled = i >= store.sent.length - 1;
  $('read-next').disabled = i <= 0;
}
$('read-prev').addEventListener('click', () => { sfx.tap(); openRead(readIndex + 1); });
$('read-next').addEventListener('click', () => { sfx.tap(); openRead(readIndex - 1); });

go('home');
