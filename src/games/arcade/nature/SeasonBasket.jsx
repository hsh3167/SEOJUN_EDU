import ArcadeShell from '../ArcadeShell';
import { makeCatchGame } from '../bonus/CatchGame';
import { josa } from '../kit';

/* 보너스 · 사계절 바구니 — things fall from the sky; Jiho catches only what
   belongs to the season on the sign. The season turns every 3 catches. */

const SEASONS = [
  {
    title: '🌸 봄',
    prompt: '봄에 볼 수 있는 것만 바구니에 담아요!',
    bg: 'from-pink-100 to-lime-100',
    good: [['🌸', '벚꽃'], ['🌼', '개나리'], ['🌱', '새싹'], ['🍓', '딸기'], ['🌷', '튤립']],
  },
  {
    title: '☀️ 여름',
    prompt: '여름에 볼 수 있는 것만 바구니에 담아요!',
    bg: 'from-sky-200 to-yellow-100',
    good: [['🍉', '수박'], ['🌻', '해바라기'], ['🍧', '빙수'], ['🏖️', '해수욕'], ['🍑', '복숭아'], ['🌂', '장마 우산']],
  },
  {
    title: '🍁 가을',
    prompt: '가을에 볼 수 있는 것만 바구니에 담아요!',
    bg: 'from-orange-100 to-amber-100',
    good: [['🍁', '단풍잎'], ['🌰', '밤'], ['🍂', '낙엽'], ['🌾', '익은 벼'], ['🍎', '사과'], ['🌕', '한가위 보름달']],
  },
  {
    title: '❄️ 겨울',
    prompt: '겨울에 볼 수 있는 것만 바구니에 담아요!',
    bg: 'from-slate-100 to-sky-100',
    good: [['⛄', '눈사람'], ['🧤', '장갑'], ['🧣', '목도리'], ['❄️', '눈송이'], ['🍊', '귤'], ['🛷', '썰매']],
  },
].map((s) => ({
  ...s,
  why: (name) => `${josa(name, '은/는')} ${s.title.split(' ')[1]}에 볼 수 있는 게 아니에요!`,
}));

const { goal, Game } = makeCatchGame({ rounds: SEASONS, perRound: 3 });

export const game = {
  hero: '🧺',
  story: '하늘에서 사계절 물건이 쏟아져요! 지호가 바구니를 들고 달려요. 지금 계절에 맞는 것만 쏙쏙 담아요!',
  howTo: [
    ['👆', '화면을 끌어 지호를 움직여요'],
    ['🌸', '지금 계절 물건만 담기'],
    ['🔄', '3개 담으면 계절이 바뀌어요'],
  ],
  goal,
  Game,
};

export default function SeasonBasket(props) {
  return <ArcadeShell {...props} game={game} />;
}
