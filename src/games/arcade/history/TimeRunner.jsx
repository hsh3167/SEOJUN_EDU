import ArcadeShell from '../ArcadeShell';
import { makeRunnerGame } from '../bonus/RunnerGame';

/* 보너스 · 시간 여행 달리기 — a treasure from Korean history appears; run
   through the gate of the country (era) it comes from. */

const ERAS = ['고조선', '고구려', '백제', '신라', '고려', '조선'];

const TREASURES = [
  ['🐻 곰과 호랑이 이야기 (단군 신화)', '고조선', '단군 신화는 고조선이 세워진 이야기예요.'],
  ['🏇 광개토대왕의 큰 비석', '고구려', '광개토대왕릉비는 고구려의 비석이에요.'],
  ['🏹 말 타고 사냥하는 벽화', '고구려', '고구려 무덤 벽에는 사냥 그림이 있어요.'],
  ['🔥 금동대향로', '백제', '백제 금동대향로는 백제의 보물이에요.'],
  ['⭐ 별을 보던 첨성대', '신라', '첨성대는 신라 때 세웠어요.'],
  ['👑 반짝이는 금관', '신라', '신라 무덤에서 금관이 많이 나왔어요.'],
  ['🔔 성덕대왕 신종 (에밀레종)', '신라', '에밀레종은 신라의 큰 종이에요.'],
  ['🏺 푸른빛 고려청자', '고려', '고려청자는 고려 사람들이 만들었어요.'],
  ['📜 팔만대장경', '고려', '팔만대장경은 고려 때 새긴 나무판이에요.'],
  ['📖 직지 (금속활자 책)', '고려', '직지는 고려 때 금속활자로 찍은 책이에요.'],
  ['🔤 훈민정음 (한글)', '조선', '세종대왕이 조선 때 한글을 만들었어요.'],
  ['🐢 거북선', '조선', '이순신 장군이 조선 때 거북선을 썼어요.'],
  ['🌧️ 측우기', '조선', '측우기는 조선 세종 때 만들었어요.'],
  ['🏰 수원 화성', '조선', '수원 화성은 조선 정조 때 쌓았어요.'],
];

const QUESTIONS = TREASURES.map(([q, a, tip]) => ({
  q,
  a,
  wrong: ERAS.filter((e) => e !== a),
  tip,
}));

const { goal, Game } = makeRunnerGame({
  questions: QUESTIONS,
  goal: 10,
  prompt: '이 보물이 나온 나라의 문으로 달려요!',
  road: 'from-stone-500 to-stone-600',
  side: ['🌲', '🏮', '⛰️', '🌸'],
});

export const game = {
  hero: '⏳',
  story: '지호가 시간 여행 길을 달려요! 길에 나타난 역사 보물이 어느 나라 것인지 맞는 문을 통과해요.',
  howTo: [
    ['🏺', '역사 보물을 봐요'],
    ['👆', '길을 눌러 줄을 바꿔요'],
    ['🚪', '그 나라 문 통과!'],
  ],
  goal,
  Game,
};

export default function TimeRunner(props) {
  return <ArcadeShell {...props} game={game} />;
}
