import ArcadeShell from '../ArcadeShell';
import { makeSortGame } from '../bonus/SortGame';

/* 보너스 · 분리배출 대작전 — rubbish cards slide down; drag each into the
   right recycling bin: paper, plastic, can or glass. */

const BINS = [
  { id: 'paper', label: '종이', emoji: '📦', color: '#FDE68A' },
  { id: 'plastic', label: '플라스틱', emoji: '🧴', color: '#BAE6FD' },
  { id: 'can', label: '캔', emoji: '🥫', color: '#FECACA' },
  { id: 'glass', label: '유리', emoji: '🍾', color: '#BBF7D0' },
];

const TRASH = [
  ['📰', '다 본 신문지', 'paper', '종이는 펴서 차곡차곡 묶어요.'],
  ['📦', '택배 상자', 'paper', '테이프를 떼고 납작하게 접어요.'],
  ['📒', '다 쓴 공책', 'paper', '스프링은 빼고 종이만 넣어요.'],
  ['🗞️', '광고 전단지', 'paper', '종이로 만들었어요.'],
  ['🧴', '빈 샴푸 통', 'plastic', '안을 헹구고 뚜껑을 닫아요.'],
  ['🥤', '플라스틱 컵', 'plastic', '남은 음료를 버리고 헹궈요.'],
  ['💧', '생수 페트병', 'plastic', '비닐 라벨을 떼고 납작하게 눌러요.'],
  ['🧴', '빈 세제 통', 'plastic', '안을 물로 헹궈서 넣어요.'],
  ['🥫', '참치 캔', 'can', '기름을 헹궈 내고 넣어요.'],
  ['🥫', '옥수수 캔', 'can', '안을 비우고 헹궈요.'],
  ['🥫', '음료수 캔', 'can', '안을 비우고 꾹 눌러요.'],
  ['🥫', '빈 깡통', 'can', '쇠로 만든 캔이에요.'],
  ['🍾', '빈 유리병', 'glass', '깨지지 않게 살살 넣어요.'],
  ['🥛', '유리 우유병', 'glass', '유리라서 유리 칸이에요.'],
  ['🍶', '유리 간장병', 'glass', '안을 헹구고 넣어요.'],
  ['🍯', '유리 꿀단지', 'glass', '뚜껑은 따로 빼요.'],
];

const { goal, Game } = makeSortGame({
  bins: BINS,
  items: TRASH,
  goal: 12,
  prompt: '쓰레기 카드를 끌어서 알맞은 분리배출 통에 넣어요!',
  startTime: 7.5,
});

export const game = {
  hero: '♻️',
  story: '우리 마을 분리배출 날이에요! 지호와 함께 종이·플라스틱·캔·유리를 알맞은 통에 나눠 담아 마을을 깨끗하게 해요.',
  howTo: [
    ['🃏', '쓰레기 카드가 내려와요'],
    ['👆', '끌어서 넣거나 통을 눌러요'],
    ['♻️', '종이·플라스틱·캔·유리!'],
  ],
  goal,
  Game,
};

export default function RecycleSort(props) {
  return <ArcadeShell {...props} game={game} />;
}
