import ArcadeShell from '../ArcadeShell';
import { makeMemoryGame } from '../bonus/MemoryGame';

/* 보너스 · 세계 짝꿍 카드 — memory pairs: something famous and its country.
   The globe on a country card shows its part of the world. */

const PAIRS = [
  ['🗼', '에펠탑', '🌍', '프랑스', '에펠탑은 프랑스 파리에 있어요.'],
  ['🗽', '자유의 여신상', '🌎', '미국', '자유의 여신상은 미국 뉴욕에 있어요.'],
  ['🍣', '초밥', '🌏', '일본', '초밥은 일본의 대표 음식이에요.'],
  ['🐼', '판다', '🌏', '중국', '판다는 중국 대나무 숲에 살아요.'],
  ['🦘', '캥거루', '🌏', '호주', '캥거루는 호주에 살아요.'],
  ['🍝', '스파게티', '🌍', '이탈리아', '스파게티는 이탈리아 음식이에요.'],
  ['🌮', '타코', '🌎', '멕시코', '타코는 멕시코 음식이에요.'],
  ['🔺', '피라미드', '🌍', '이집트', '피라미드는 이집트에 있어요.'],
  ['🍛', '카레', '🌏', '인도', '카레는 인도에서 시작된 음식이에요.'],
  ['💃', '삼바 축제', '🌎', '브라질', '브라질에서는 신나는 삼바 축제를 열어요.'],
  ['💂', '근위병', '🌍', '영국', '영국 궁전에는 근위병이 있어요.'],
  ['🍜', '쌀국수', '🌏', '베트남', '쌀국수는 베트남 음식이에요.'],
  ['🌷', '풍차와 튤립', '🌍', '네덜란드', '네덜란드는 풍차와 튤립으로 유명해요.'],
];

const { goal, Game } = makeMemoryGame({ pairs: PAIRS, boards: 2, perBoard: 6, prompt: '유명한 것과 나라를 짝지어요!' });

export const game = {
  hero: '🌍',
  story: '세계 여행 카드가 섞여 버렸어요! 유명한 건물·음식·동물과 그 나라를 짝꿍으로 찾아요.',
  howTo: [
    ['👀', '처음 3초 동안 외워요'],
    ['🃏', '카드 2장을 뒤집어요'],
    ['🌏', '나라 짝꿍 찾기!'],
  ],
  goal,
  Game,
};

export default function WonderPairs(props) {
  return <ArcadeShell {...props} game={game} />;
}
