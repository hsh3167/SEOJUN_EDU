import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { BossBar, OptionGrid, shuffle, useCountdown, useLater } from '../kit';
import { Flag } from '../../quest/visuals';
import { playClick, playImpact, playWrong } from '../../../utils/sound';

/* 6-6 대한민국 보스 성 — the Forgetting Demon is erasing Korean history. Rebuild
   the Taegukgi, pair national holidays with their dates, put modern history in
   order and remember the earlier eras to bring the timeline back. */

const HP = 12;
const CHARGE = 22;

const FLAG_TILES = {
  right: ['☯️ 가운데 태극 문양', '☰ 네 귀퉁이 4괘'],
  wrong: ['⭐ 가운데 큰 별', '🍁 빨간 단풍잎', '🌙 노란 초승달'],
};

const HOLIDAYS = [
  ['📣 3·1절', '3월 1일'],
  ['🎉 광복절', '8월 15일'],
  ['🏔️ 개천절', '10월 3일'],
  ['🔤 한글날', '10월 9일'],
];

const TIMELINE = ['📣 3·1 운동 (1919)', '🎉 광복 (1945)', '🏅 서울 올림픽 (1988)'];

const CHOICES = [
  ['📣', '1919년 3월 1일, 사람들이 태극기를 들고 다 함께 외친 말은?', '📣 "대한 독립 만세!"', ['📣 "파이팅!"', '📣 "생일 축하해!"'], '3·1 운동 때 온 나라 사람들이 독립 만세를 외쳤어요.'],
  ['🙋‍♀️', '3·1 운동 때 아우내 장터에서 만세 운동을 이끈 학생은?', '🙋‍♀️ 유관순', ['⚓ 이순신', '🏹 주몽'], '유관순 열사는 어린 나이에도 용기 있게 독립 만세를 외쳤어요.'],
  ['🏛️', '독립을 위해 중국 상하이에 세운 정부는?', '🏛️ 대한민국 임시 정부', ['🏫 초등학교', '🏪 백화점'], '김구 선생님 등이 임시 정부에서 독립을 위해 힘썼어요.'],
  ['🌺', '우리나라의 나라꽃은?', '🌺 무궁화', ['🌹 장미', '🌷 튤립'], '무궁화는 우리나라를 대표하는 꽃이에요.'],
  ['🎵', '우리나라를 대표하는 노래, 국가의 이름은?', '🎵 애국가', ['🎵 생일 축하 노래', '🎵 산토끼'], '애국가를 부를 때는 바른 자세로 태극기를 바라봐요.'],
  ['🕊️', '태극기의 흰 바탕은 무엇을 뜻할까요?', '🕊️ 밝음과 순수, 평화', ['❄️ 눈과 겨울', '☁️ 구름'], '흰 바탕은 밝음과 순수, 평화를 사랑하는 마음을 뜻해요.'],
  ['🏅', '1988년 서울에서 열린 세계적인 운동 대회는?', '🏅 서울 올림픽', ['⚽ 동네 축구', '🎮 게임 대회'], '서울 올림픽으로 세계가 대한민국을 더 잘 알게 되었어요.'],
];

const REVIEWS = [
  ['🐻', '곰이 웅녀가 되고, 단군왕검이 세운 우리 역사의 첫 나라는?', '🏔️ 고조선', ['🏺 고려', '🐢 조선'], '단군왕검이 고조선을 세웠어요.'],
  ['👑', '고구려·백제·신라 가운데 삼국을 통일한 나라는?', '👑 신라', ['🏹 고구려', '🌸 백제'], '신라가 삼국을 통일했어요.'],
  ['📗', '지금 남아 있는 가장 오래된 금속 활자 책, 고려의 보물은?', '📗 직지', ['📕 난중일기', '📘 그림일기'], '직지는 고려 때 금속 활자로 찍은 책이에요.'],
  ['📜', '백성을 위해 한글(훈민정음)을 만든 임금은?', '📜 세종대왕', ['👑 왕건', '🏹 주몽'], '세종대왕이 누구나 쉽게 쓰도록 한글을 만들었어요.'],
  ['🐢', '거북선을 이끌고 바다를 지킨 장군은?', '⚓ 이순신', ['🗡️ 김유신', '🔧 장영실'], '이순신 장군은 임진왜란 때 바다를 지켰어요.'],
];

const KINDS = ['flag', 'choice', 'timeline', 'review', 'choice', 'holiday', 'review', 'choice', 'review', 'choice', 'timeline', 'review', 'choice', 'review'];

// how many earlier rounds had the same kind, so each deck is dealt in order without repeats
function nth(k) {
  const kind = KINDS[k % KINDS.length];
  const per = KINDS.filter((x) => x === kind).length;
  return Math.floor(k / KINDS.length) * per + KINDS.slice(0, k % KINDS.length).filter((x) => x === kind).length;
}

function makeAttack(k, decks) {
  const kind = KINDS[k % KINDS.length];
  if (kind === 'flag') return { kind, tiles: shuffle([...FLAG_TILES.right, ...FLAG_TILES.wrong]) };
  if (kind === 'holiday') return { kind, names: shuffle(HOLIDAYS.map((h) => h[0])), dates: shuffle(HOLIDAYS.map((h) => h[1])) };
  if (kind === 'timeline') return { kind, tiles: shuffle(TIMELINE) };
  const deck = kind === 'choice' ? decks.choices : decks.reviews;
  const c = deck[nth(k) % deck.length];
  return { kind, c, opts: shuffle([c[2], ...c[3]]) };
}

function BossGame({ api }) {
  const later = useLater();
  const decks = useMemo(() => ({ choices: shuffle(CHOICES), reviews: shuffle(REVIEWS) }), []);
  const [k, setK] = useState(0);
  const [atk, setAtk] = useState(() => makeAttack(0, decks));
  const [hp, setHp] = useState(HP);
  const [anim, setAnim] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState([]);
  const [got, setGot] = useState([]);
  const [held, setHeld] = useState(null);
  const restored = HP - hp;

  const next = () => {
    const nk = k + 1;
    setK(nk);
    setAtk(makeAttack(nk, decks));
    setBad([]);
    setGot([]);
    setHeld(null);
    setBusy(false);
    setAnim(null);
  };

  const strike = (el, text) => {
    setBusy(true);
    setAnim('hit');
    playImpact();
    setHp((h) => h - 1);
    api.hit(el, text);
    later(next, 1700);
  };

  const why =
    atk.kind === 'flag'
      ? '태극기는 가운데 태극 문양, 네 귀퉁이 4괘예요.'
      : atk.kind === 'holiday'
        ? '3·1절 3월 1일, 광복절 8월 15일, 개천절 10월 3일, 한글날 10월 9일!'
        : atk.kind === 'timeline'
          ? '3·1 운동 → 광복 → 서울 올림픽 순서예요.'
          : atk.c[4];
  const charge = useCountdown(CHARGE, {
    roundKey: k,
    running: !busy && hp > 0,
    onExpire: () => {
      setBusy(true);
      setAnim('hurt');
      playWrong();
      api.miss(`망각 공격! ${why}`);
      later(next, 2600);
    },
  });

  const tapFlag = (t, e) => {
    if (busy || got.includes(t) || bad.includes(t)) return;
    if (!FLAG_TILES.right.includes(t)) {
      setBad((b) => [...b, t]);
      api.miss('태극기에는 없는 무늬예요!');
      return;
    }
    playClick();
    const g = [...got, t];
    setGot(g);
    if (g.length === 2) strike(e.currentTarget, '태극기 완성! 흰 바탕, 가운데 태극 문양, 네 귀퉁이 건·곤·감·리 4괘예요.');
  };

  const tapName = (n) => {
    if (busy || got.includes(n)) return;
    playClick();
    setHeld(n);
  };
  const tapDate = (d, e) => {
    if (busy || !held) {
      if (!held) api.miss('국경일을 먼저 누르고 날짜를 눌러요!');
      return;
    }
    const want = HOLIDAYS.find((h) => h[0] === held)[1];
    if (d !== want) {
      api.miss(`${held.slice(held.indexOf(' ') + 1)}은 ${want}이에요!`);
      setHeld(null);
      return;
    }
    playClick();
    const g = [...got, held, d];
    setGot(g);
    setHeld(null);
    if (g.length === HOLIDAYS.length * 2) strike(e.currentTarget, '국경일에는 집 앞에 태극기를 달아요!');
  };

  const tapTime = (t, e) => {
    if (busy || got.includes(t)) return;
    const want = TIMELINE[got.length];
    if (t !== want) {
      api.miss(`옛날 일부터! 지금은 '${want}' 차례예요.`);
      return;
    }
    playClick();
    const g = [...got, t];
    setGot(g);
    if (g.length === TIMELINE.length) strike(e.currentTarget, '3·1 운동(1919) → 광복(1945) → 서울 올림픽(1988)!');
  };

  const pick = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== atk.c[2]) {
      setBad((b) => [...b, o]);
      api.miss('역사책을 다시 떠올려 봐요!');
      return;
    }
    strike(e.currentTarget, atk.c[4]);
  };

  const tileCls = (on) => `mario-btn min-h-[60px] rounded-2xl px-2 font-black text-sm md:text-base cursor-pointer ${on ? 'bg-lime-200' : 'bg-white'}`;

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-slate-800 via-indigo-950 to-slate-900">
      <BossBar face="👺" name="망각 대마왕" hp={hp} max={HP} charge={charge} chargeMax={CHARGE} anim={anim} chargeLabel="🌀 망각 공격 준비" />

      {/* the timeline comes back */}
      <div className="flex items-center gap-1 rounded-2xl border-[3px] border-slate-900 bg-slate-700 px-2 py-1 text-lg">
        {['🏔️', '🏹', '🏺', '📜', '🐢', '📣', '🎉', '🌺'].map((e, i) => (
          <motion.span key={e} animate={{ opacity: restored >= (i + 1) * 1.5 ? 1 : 0.2, scale: restored >= (i + 1) * 1.5 ? 1 : 0.8 }} className="flex-1 text-center">
            {e}
          </motion.span>
        ))}
        <span className="text-xs font-black text-amber-200 whitespace-nowrap">역사 되찾기 {restored}/{HP}</span>
      </div>

      <motion.div
        key={k}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={anim === 'hurt' ? { x: [0, -10, 10, 0], opacity: 1, scale: 1 } : { scale: 1, opacity: 1 }}
        className="flex-1 min-h-0 rounded-3xl border-[3px] border-slate-900 bg-[#FFFDF5] p-3 flex flex-col items-center justify-center gap-2 text-center overflow-y-auto"
      >
        {atk.kind === 'flag' && (
          <>
            <div className="font-game text-xl md:text-2xl">망각 대마왕이 태극기 무늬를 지웠어요! 알맞은 무늬 2개를 골라요</div>
            <div className="w-40 md:w-48">
              {got.length === 2 ? <Flag code="kr" size="sm" /> : <div className="aspect-[3/2] rounded border-[3px] border-slate-900 bg-white flex items-center justify-center text-3xl">{got.map((g) => g.split(' ')[0]).join(' ') || '❓'}</div>}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 w-full">
              {atk.tiles.map((t) => (
                <button key={t} type="button" onClick={(e) => tapFlag(t, e)} className={`${tileCls(got.includes(t))} ${bad.includes(t) ? 'opacity-30' : ''}`}>
                  {t}
                </button>
              ))}
            </div>
          </>
        )}
        {atk.kind === 'holiday' && (
          <>
            <div className="font-game text-xl md:text-2xl">국경일을 누르고, 알맞은 날짜를 눌러요!</div>
            <div className="grid grid-cols-2 gap-3 w-full max-w-xl">
              <div className="flex flex-col gap-2">
                {atk.names.map((n) => (
                  <button key={n} type="button" onClick={() => tapName(n)} className={`${tileCls(got.includes(n))} ${held === n ? 'ring-4 ring-yellow-400 bg-yellow-100' : ''}`}>
                    {n}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-2">
                {atk.dates.map((d) => (
                  <button key={d} type="button" onClick={(e) => tapDate(d, e)} className={tileCls(got.includes(d))}>
                    📅 {d}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
        {atk.kind === 'timeline' && (
          <>
            <div className="font-game text-xl md:text-2xl">우리 역사를 일어난 순서대로 눌러요!</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 w-full">
              {atk.tiles.map((t) => {
                const n = got.indexOf(t);
                return (
                  <button key={t} type="button" onClick={(e) => tapTime(t, e)} className={tileCls(n >= 0)}>
                    {n >= 0 ? `${n + 1}. ` : ''}
                    {t}
                  </button>
                );
              })}
            </div>
          </>
        )}
        {(atk.kind === 'choice' || atk.kind === 'review') && (
          <>
            {atk.kind === 'review' && <div className="text-xs font-black text-violet-600">⏳ 앞선 시대 복습</div>}
            <div className="text-6xl">{atk.c[0]}</div>
            <div className="font-game text-xl md:text-2xl">{atk.c[1]}</div>
            <OptionGrid opts={atk.opts} bad={bad} onPick={pick} className="w-full" />
          </>
        )}
      </motion.div>
    </div>
  );
}

export const game = {
  hero: '☯️',
  story: '망각 대마왕이 우리 역사를 지우고 있어요! 태극기를 되살리고, 국경일과 독립운동, 앞선 시대의 이야기를 기억해서 역사를 되찾아요.',
  howTo: [
    ['☯️', '태극기 되살리기'],
    ['📅', '국경일과 날짜 짝짓기'],
    ['⏳', '역사 순서와 복습'],
  ],
  goal: HP,
  Game: BossGame,
};

export default function KoreaBoss(props) {
  return <ArcadeShell {...props} game={game} />;
}
