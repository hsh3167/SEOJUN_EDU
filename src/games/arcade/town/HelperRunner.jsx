import ArcadeShell from '../ArcadeShell';
import { makeRunnerGame } from '../bonus/RunnerGame';

/* 보너스 · 마을 일꾼 달리기 — a request comes up; run through the gate of the
   person in the town who helps with it. */

const WORKERS = {
  fire: '👨‍🚒 소방관',
  police: '👮 경찰관',
  doctor: '👨‍⚕️ 의사',
  mail: '📮 집배원',
  farmer: '👨‍🌾 농부',
  cook: '👨‍🍳 요리사',
  librarian: '📚 사서',
  hair: '💈 미용사',
  mechanic: '👨‍🔧 정비사',
  teacher: '👨‍🏫 선생님',
  bus: '🚌 버스 기사',
  pharmacist: '💊 약사',
};

const ASKS = [
  ['🔥 불이 났어요! 누가 도와줄까요?', 'fire', '소방관은 불을 끄고 사람을 구해요.'],
  ['😢 길을 잃었어요! 누구에게 물어볼까요?', 'police', '경찰관은 길 잃은 사람을 도와줘요.'],
  ['🤒 열이 나고 배가 아파요!', 'doctor', '의사는 아픈 사람을 진찰하고 치료해요.'],
  ['✉️ 할머니께 편지를 보내고 싶어요!', 'mail', '집배원은 편지와 소포를 배달해요.'],
  ['🌾 쌀과 채소는 누가 기를까요?', 'farmer', '농부는 논밭에서 곡식과 채소를 길러요.'],
  ['🍜 식당에서 맛있는 음식을 만들어요!', 'cook', '요리사는 맛있는 음식을 만들어요.'],
  ['📖 도서관에서 책을 찾고 싶어요!', 'librarian', '사서는 도서관에서 책을 찾아 줘요.'],
  ['✂️ 머리카락이 너무 길어요!', 'hair', '미용사는 머리를 자르고 다듬어 줘요.'],
  ['🚗 자동차가 고장 났어요!', 'mechanic', '정비사는 고장 난 자동차를 고쳐요.'],
  ['✏️ 학교에서 공부를 가르쳐 줘요!', 'teacher', '선생님은 학교에서 공부를 가르쳐요.'],
  ['🚏 정류장에서 승객을 태우고 달려요!', 'bus', '버스 기사는 사람들을 안전하게 태워 줘요.'],
  ['📝 병원에서 받은 처방전으로 약을 받아요!', 'pharmacist', '약사는 처방전을 보고 약을 지어 줘요.'],
];

const QUESTIONS = ASKS.map(([q, id, tip]) => ({
  q,
  a: WORKERS[id],
  wrong: Object.entries(WORKERS)
    .filter(([k]) => k !== id)
    .map(([, v]) => v),
  tip,
}));

const { goal, Game } = makeRunnerGame({
  questions: QUESTIONS,
  goal: 10,
  prompt: '도와줄 사람이 적힌 문으로 달려요!',
  side: ['🏠', '🌳', '🏪', '🏥'],
});

export const game = {
  hero: '🏃',
  story: '마을에 도움이 필요한 일이 생겼어요! 지호가 달려가서 도와줄 수 있는 사람의 문을 통과해요.',
  howTo: [
    ['📣', '도움이 필요한 일을 읽어요'],
    ['👆', '길을 눌러 줄을 바꿔요'],
    ['🚪', '알맞은 사람 문 통과!'],
  ],
  goal,
  Game,
};

export default function HelperRunner(props) {
  return <ArcadeShell {...props} game={game} />;
}
