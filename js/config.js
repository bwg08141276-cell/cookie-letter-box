// ===== 여기만 고치면 화면 글자가 바뀌어요 =====
export const CONFIG = {
  appName: 'Puffy Buddy',
  owner: '닷지♡',                         // 쪽지 받는 사람
  ownerMood: '무엇이든 물어보세요 ∩^ω^∩', // 이름 아래 한 줄 + 대화창 첫 인사
  todayLine: '어서 와요, 쪽지는 언제나 열려 있어요 ♡', // 첫 화면 NOTICE 줄에 흐르는 글
  ownerPhoto: 'images/dodge.png', // 닷지♡ 프로필 사진 (정사각형)
  mood: '설렘',        // 오늘의 기분 (설렘, 행복, 졸림, 바쁨, 우울, 신남 중 하나)
  maxLength: 300,      // 쪽지 최대 글자 수
  nickMax: 12,         // 보내는 이 이름 최대 글자 수
  cooldownSec: 30,     // 쪽지 보낸 뒤 다음 쪽지까지 기다리는 시간
  dailyLimit: 10,      // 한 기기에서 하루에 보낼 수 있는 쪽지 수
};

// 쪽지 쓸 때 누르면 들어가는 옛날 이모티콘
export const EMOTES = ['♡', '☆', '(ㅇㅅㅇ)', '(*´▽`*)', '(｡•́︿•̀｡)', 'ㅠㅠ', '(๑•̀ㅂ•́)و✧', '♪', '…'];
