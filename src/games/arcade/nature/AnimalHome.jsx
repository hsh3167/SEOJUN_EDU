import ArcadeShell from '../ArcadeShell';
import { makeSortGame } from '../bonus/SortGame';

/* 보너스 · 동물 집 찾아주기 — animal cards slide down; drag each one to where
   it lives and moves: on land, in water, or in the sky. */

const BINS = [
  { id: 'land', label: '땅', emoji: '🌳', color: '#BBF7D0' },
  { id: 'water', label: '물', emoji: '🌊', color: '#BAE6FD' },
  { id: 'sky', label: '하늘', emoji: '☁️', color: '#E0E7FF' },
];

const ANIMALS = [
  ['🐇', '토끼', 'land', '깡충깡충 뛰어요.'],
  ['🐿️', '다람쥐', 'land', '나무를 타고 다녀요.'],
  ['🐍', '뱀', 'land', '몸으로 기어 다녀요.'],
  ['🐘', '코끼리', 'land', '네 다리로 걸어요.'],
  ['🐌', '달팽이', 'land', '배로 천천히 기어요.'],
  ['🐕', '강아지', 'land', '네 다리로 뛰어요.'],
  ['🐟', '붕어', 'water', '지느러미로 헤엄쳐요.'],
  ['🐙', '문어', 'water', '다리 8개로 헤엄쳐요.'],
  ['🐬', '돌고래', 'water', '꼬리로 헤엄쳐요.'],
  ['🦀', '꽃게', 'water', '옆으로 걸어요.'],
  ['🐳', '고래', 'water', '바다에서 헤엄쳐요.'],
  ['🐠', '열대어', 'water', '지느러미로 헤엄쳐요.'],
  ['🦅', '독수리', 'sky', '큰 날개로 날아요.'],
  ['🦋', '나비', 'sky', '날개로 팔랑팔랑 날아요.'],
  ['🐝', '꿀벌', 'sky', '날개로 윙윙 날아요.'],
  ['🕊️', '비둘기', 'sky', '날개로 날아요.'],
  ['🦇', '박쥐', 'sky', '날개를 펴고 날아요.'],
  ['🐦', '참새', 'sky', '날개로 포르르 날아요.'],
];

const { goal, Game } = makeSortGame({
  bins: BINS,
  items: ANIMALS,
  goal: 12,
  prompt: '동물 카드를 끌어서 사는 곳(땅·물·하늘)에 넣어요!',
});

export const game = {
  hero: '🐾',
  story: '동물 친구들이 길을 잃었어요! 카드가 내려오기 전에 땅·물·하늘 중 알맞은 집으로 보내 줘요.',
  howTo: [
    ['🃏', '동물 카드가 내려와요'],
    ['👆', '끌어서 넣거나 집을 눌러요'],
    ['🏠', '땅·물·하늘 집 찾기!'],
  ],
  goal,
  Game,
};

export default function AnimalHome(props) {
  return <ArcadeShell {...props} game={game} />;
}
