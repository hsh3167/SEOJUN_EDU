import ArcadeShell from '../ArcadeShell';
import { makeRunnerGame } from '../bonus/RunnerGame';

/* 보너스 · 세계 여행 달리기 — greetings of the world and how people live in
   hot and cold places: run through the right gate. */

const COUNTRIES = ['🌍 프랑스', '🌏 중국', '🌏 일본', '🌎 미국', '🌍 스페인', '🌏 인도', '🌍 독일', '🌍 케냐', '🌏 태국', '🌏 베트남'];
const hello = (word, country, tip, also = []) => ({
  q: `“${word}!” 하고 인사하는 나라는?`,
  a: country,
  wrong: COUNTRIES.filter((c) => c !== country && !also.includes(c)),
  tip,
});

const QUESTIONS = [
  hello('봉주르', '🌍 프랑스', '봉주르는 프랑스 말 인사예요.'),
  hello('니하오', '🌏 중국', '니하오는 중국 말 인사예요.'),
  hello('곤니치와', '🌏 일본', '곤니치와는 일본 말 인사예요.'),
  hello('올라', '🌍 스페인', '올라는 스페인 말 인사예요.'),
  hello('나마스테', '🌏 인도', '나마스테는 인도 말 인사예요.'),
  hello('구텐 탁', '🌍 독일', '구텐 탁은 독일 말 인사예요.'),
  hello('잠보', '🌍 케냐', '잠보는 케냐 사람들이 쓰는 인사예요.'),
  hello('사와디캅', '🌏 태국', '사와디캅은 태국 말 인사예요.'),
  hello('신 짜오', '🌏 베트남', '신 짜오는 베트남 말 인사예요.'),
  {
    q: '🥶 아주 추운 북극에 가요! 무엇을 입을까요?',
    a: '🧥 두꺼운 털옷',
    wrong: ['👕 얇은 반팔', '👙 수영복', '👡 샌들'],
    tip: '추운 곳에서는 두꺼운 털옷으로 몸을 따뜻하게 해요.',
  },
  {
    q: '🏜️ 햇볕이 뜨거운 사막에서 꼭 챙길 것은?',
    a: '💧 마실 물',
    wrong: ['🛷 눈썰매', '🧣 털목도리', '⛄ 눈사람'],
    tip: '사막은 덥고 비가 적어서 물이 아주 중요해요.',
  },
  {
    q: '🧊 얼음과 눈 벽돌로 지은 집은?',
    a: '⛄ 이글루',
    wrong: ['⛺ 게르', '🏠 수상 가옥', '🏡 기와집'],
    tip: '추운 북극 사람들은 눈 벽돌로 이글루를 지었어요.',
  },
  {
    q: '🌊 물 위에 기둥을 세워 지은 집은?',
    a: '🏠 수상 가옥',
    wrong: ['⛄ 이글루', '⛺ 게르', '🏡 기와집'],
    tip: '물가에 사는 사람들은 물 위에 수상 가옥을 지어요.',
  },
  {
    q: '🐎 초원을 옮겨 다니는 몽골 사람들의 집은?',
    a: '⛺ 게르',
    wrong: ['⛄ 이글루', '🏠 수상 가옥', '🏢 아파트'],
    tip: '게르는 접어서 옮길 수 있는 천막집이에요.',
  },
];

const { goal, Game } = makeRunnerGame({
  questions: QUESTIONS,
  goal: 10,
  prompt: '알맞은 문으로 달려서 세계 여행!',
  road: 'from-amber-600 to-amber-700',
  side: ['🌴', '✈️', '🗺️', '🧳'],
});

export const game = {
  hero: '✈️',
  story: '지호가 세계 일주 달리기에 나섰어요! 나라별 인사말과 더운 곳·추운 곳 생활을 보고 알맞은 문을 통과해요.',
  howTo: [
    ['📣', '문제를 읽어요'],
    ['👆', '길을 눌러 줄을 바꿔요'],
    ['🚪', '정답 문 통과!'],
  ],
  goal,
  Game,
};

export default function TravelRunner(props) {
  return <ArcadeShell {...props} game={game} />;
}
