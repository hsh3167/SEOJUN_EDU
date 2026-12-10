import ArcadeShell from '../ArcadeShell';
import { makeCatchGame } from '../bonus/CatchGame';
import { josa } from '../kit';

/* 보너스 · 튼튼 바구니 — catch what keeps the body healthy and clean, and
   let the rest fall: food first, then washing, then safety gear. */

const JUNK = [['🍭', '막대사탕'], ['🥤', '탄산음료'], ['🍟', '감자튀김'], ['🍩', '도넛'], ['🎮', '밤새 게임'], ['📱', '누워서 휴대폰']];

const ROUNDS = [
  {
    title: '🥕 튼튼 음식',
    prompt: '몸을 튼튼하게 하는 음식만 담아요!',
    bg: 'from-lime-100 to-emerald-100',
    good: [['🥕', '당근'], ['🥦', '브로콜리'], ['🥛', '우유'], ['🍚', '밥'], ['🐟', '생선'], ['🍎', '사과']],
    bad: JUNK,
    why: (n) => `${josa(n, '은/는')} 자주 먹거나 하면 몸에 좋지 않아요!`,
  },
  {
    title: '🧼 깨끗 습관',
    prompt: '몸을 깨끗하게 하는 물건만 담아요!',
    bg: 'from-sky-100 to-cyan-100',
    good: [['🧼', '비누'], ['🛁', '목욕'], ['🦷', '이 닦기'], ['🧽', '때 밀기'], ['🧻', '휴지'], ['🚿', '샤워']],
    bad: JUNK,
    why: (n) => `${josa(n, '은/는')} 몸을 깨끗하게 해 주지 않아요!`,
  },
  {
    title: '⛑️ 안전 장비',
    prompt: '나를 지켜 주는 안전 장비만 담아요!',
    bg: 'from-amber-100 to-orange-100',
    good: [['⛑️', '헬멧'], ['🦺', '안전 조끼'], ['😷', '마스크'], ['🧤', '장갑'], ['🥽', '물안경'], ['🔦', '손전등']],
    bad: [['🔪', '칼'], ['🔥', '불장난'], ['⚡', '콘센트 장난'], ['💊', '모르는 약'], ['🧪', '모르는 약품'], ['🍭', '막대사탕']],
    why: (n) => `${josa(n, '은/는')} 위험해요! 안전 장비가 아니에요.`,
  },
];

const { goal, Game } = makeCatchGame({ rounds: ROUNDS, perRound: 4 });

export const game = {
  hero: '💪',
  story: '튼튼 대장 지호의 바구니에 몸에 좋은 것만 모아요! 몸에 나쁜 것과 위험한 것은 피해요.',
  howTo: [
    ['👆', '화면을 끌어 지호를 움직여요'],
    ['🥕', '몸에 좋은 것만 담기'],
    ['🙅', '나쁜 것은 피해요'],
  ],
  goal,
  Game,
};

export default function HealthyCatch(props) {
  return <ArcadeShell {...props} game={game} />;
}
