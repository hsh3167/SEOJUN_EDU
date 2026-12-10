import ArcadeShell from '../ArcadeShell';
import { makeMemoryGame } from '../bonus/MemoryGame';

/* 보너스 · 몸 짝꿍 카드 — memory pairs: a body part and what it does. */

const PAIRS = [
  ['👀', '눈', '🌈', '보기', '눈으로 색과 모양을 봐요.'],
  ['👂', '귀', '🎵', '듣기', '귀로 소리를 들어요.'],
  ['👃', '코', '🌹', '냄새 맡기', '코로 냄새를 맡고 숨을 쉬어요.'],
  ['👅', '혀', '🍋', '맛보기', '혀로 단맛·신맛을 느껴요.'],
  ['✋', '손', '🧸', '만지기', '손으로 만지고 물건을 잡아요.'],
  ['🦷', '이', '🍎', '씹기', '이로 음식을 잘게 씹어요.'],
  ['🧠', '뇌', '💭', '생각하기', '뇌로 생각하고 기억해요.'],
  ['❤️', '심장', '🔄', '피 보내기', '심장은 피를 온몸으로 보내요.'],
  ['🦴', '뼈', '🏛️', '몸 받치기', '뼈는 몸을 받치고 지켜 줘요.'],
  ['💪', '근육', '🏃', '움직이기', '근육이 있어서 몸을 움직여요.'],
  ['🦶', '발', '👟', '걷기', '발로 걷고 뛰어요.'],
];

const { goal, Game } = makeMemoryGame({ pairs: PAIRS, boards: 2, perBoard: 6, prompt: '몸 부분과 하는 일을 짝지어요!' });

export const game = {
  hero: '🃏',
  story: '지호의 몸 카드가 뒤죽박죽 섞였어요! 몸 부분과 그 부분이 하는 일을 짝꿍으로 찾아 줘요.',
  howTo: [
    ['👀', '처음 3초 동안 외워요'],
    ['🃏', '카드 2장을 뒤집어요'],
    ['💞', '짝꿍이면 성공!'],
  ],
  goal,
  Game,
};

export default function BodyPairs(props) {
  return <ArcadeShell {...props} game={game} />;
}
