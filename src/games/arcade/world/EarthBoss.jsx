import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { BossBar, OptionGrid, josa, sample, shuffle, useCountdown, useLater } from '../kit';
import { FLAG_COUNTRY, Flag, LANDMARK_INFO, Landmark } from '../../quest/visuals';
import { playClick, playImpact, playWrong } from '../../../utils/sound';

/* 5-6 지구 지킴이 보스 성 — the Disaster Storm Giant attacks with earthquakes,
   typhoons, floods and germs. Each right answer heals the Earth a little; world
   tour review questions are mixed in. */

const HP = 12;
const CHARGE = 20;

const QUAKE = ['🛡️ 책상 밑에서 머리 보호', '⏸️ 흔들림이 멈출 때까지 기다리기', '🚶 계단으로 나가기', '🏟️ 넓은 운동장으로 대피'];

const CHOICES = [
  ['🌀', '태풍이 오는 날에는 어떻게 할까요?', '🏠 밖에 나가지 않고 창문에서 떨어져 있어요', ['🪁 연날리기를 해요', '🌊 바닷가 구경을 가요'], '태풍 때는 바람과 비가 아주 세요. 집 안에 있어요.'],
  ['🌧️', '비가 너무 많이 와서 물이 차올라요(홍수). 어디로 피할까요?', '⛰️ 높은 곳', ['🕳️ 지하실', '🌉 다리 밑'], '물은 낮은 곳으로 모여요. 높은 곳으로 대피해요.'],
  ['🏚️', '지진으로 땅이 흔들릴 때 가장 먼저 할 일은?', '🛡️ 튼튼한 책상 밑에서 머리를 보호해요', ['🏢 엘리베이터를 타요', '🏃 창문 옆으로 뛰어가요'], '떨어지는 물건에서 머리를 지키는 게 가장 중요해요.'],
  ['🤒', '열이 나고 기침을 해요. 어떻게 할까요?', '🏠 집에서 쉬고 병원에 가요', ['🏫 참고 학교에서 친구와 놀아요', '🏊 수영장에 가요'], '아플 때는 쉬어야 빨리 낫고 친구에게 옮기지 않아요.'],
  ['🧼', '손은 얼마 동안 씻어야 세균이 잘 없어질까요?', '⏱️ 30초 넘게', ['⏱️ 1초', '💧 물만 묻히면 끝'], '생일 축하 노래를 두 번 부를 동안 비누로 꼼꼼히 씻어요.'],
  ['🤧', '재채기가 나오려고 해요. 어떻게 할까요?', '💪 옷소매로 입과 코를 가려요', ['🖐️ 손바닥으로 막고 악수해요', '🗣️ 친구 얼굴 쪽으로 해요'], '옷소매로 가리면 세균이 퍼지지 않아요.'],
];

const MULTI = {
  germ: {
    title: '감염병을 막는 방법을 모두 골라요!',
    right: ['🧼 비누로 손 씻기', '💪 옷소매로 기침 가리기', '😷 아플 때 마스크 쓰기'],
    wrong: ['🤧 손으로 코 닦고 악수하기', '🥤 친구와 컵 같이 쓰기', '👀 씻지 않은 손으로 눈 비비기'],
    why: '손 씻기, 기침 예절, 마스크! 나도 친구도 지킬 수 있어요.',
  },
  earth: {
    title: '지구를 지키는 방법을 모두 골라요!',
    right: ['💡 안 쓰는 전등 끄기', '🛍️ 장바구니 쓰기', '🚲 가까운 곳은 걸어가기'],
    wrong: ['🚰 물을 계속 틀어 두기', '🗑️ 쓰레기 아무 데나 버리기', '🚗 가까워도 차 타기'],
    why: '작은 실천이 모이면 지구가 건강해져요.',
  },
};

const HELLO = [
  ['미국', '헬로', 'us'],
  ['중국', '니하오', 'cn'],
  ['일본', '곤니치와', 'jp'],
  ['프랑스', '봉주르', 'fr'],
  ['베트남', '신짜오', 'vn'],
];
const FOOD = [
  ['🍕', '피자', '이탈리아'],
  ['🍣', '초밥', '일본'],
  ['🍜', '쌀국수', '베트남'],
  ['🥖', '바게트', '프랑스'],
  ['🌮', '타코', '멕시코'],
  ['🍛', '커리', '인도'],
];
const REVIEWS = ['flag', 'hello', 'food', 'landmark'];

function makeReview(type) {
  if (type === 'flag') {
    const [code, ...o] = sample(Object.keys(FLAG_COUNTRY), 4);
    return { title: '이 국기는 어느 나라의 국기일까요?', vis: <Flag code={code} />, right: FLAG_COUNTRY[code], opts: shuffle([code, ...o].map((c) => FLAG_COUNTRY[c])), why: `${FLAG_COUNTRY[code]}의 국기예요.` };
  }
  if (type === 'hello') {
    const [a, ...o] = sample(HELLO, 3);
    return { title: `${a[0]} 친구에게 그 나라 말로 인사해요!`, vis: <div className="w-40"><Flag code={a[2]} size="sm" /></div>, right: `👋 ${a[1]}`, opts: shuffle([a, ...o].map((h) => `👋 ${h[1]}`)), why: `${a[0]}에서는 "${a[1]}" 하고 인사해요.` };
  }
  if (type === 'food') {
    const [a, ...o] = sample(FOOD, 3);
    return { title: `"${a[1]}" 하면 떠오르는 나라는?`, vis: <span className="text-8xl">{a[0]}</span>, right: a[2], opts: shuffle([a, ...o].map((f) => f[2])), why: `${josa(a[1], '은/는')} ${a[2]}의 대표 음식이에요.` };
  }
  const keys = Object.keys(LANDMARK_INFO);
  const k = sample(keys, 1)[0];
  const country = LANDMARK_INFO[k][1];
  const others = sample([...new Set(keys.map((x) => LANDMARK_INFO[x][1]))].filter((c) => c !== country), 2);
  return { title: `${josa(LANDMARK_INFO[k][0], '이/가')} 있는 나라는?`, vis: <div className="w-full max-w-[220px]"><Landmark kind={k} /></div>, right: country, opts: shuffle([country, ...others]), why: `${josa(LANDMARK_INFO[k][0], '은/는')} ${country}에 있어요.` };
}

const KINDS = ['order', 'choice', 'germ', 'review', 'choice', 'earth', 'review', 'choice', 'review', 'choice', 'germ', 'review', 'choice', 'earth'];

// how many earlier rounds had the same kind, so each deck is dealt in order without repeats
function nth(k) {
  const kind = KINDS[k % KINDS.length];
  const per = KINDS.filter((x) => x === kind).length;
  return Math.floor(k / KINDS.length) * per + KINDS.slice(0, k % KINDS.length).filter((x) => x === kind).length;
}

function makeAttack(k, decks) {
  const kind = KINDS[k % KINDS.length];
  if (kind === 'order') return { kind, tiles: shuffle(QUAKE) };
  if (kind === 'choice') {
    const c = decks.choices[nth(k) % decks.choices.length];
    return { kind, c, opts: shuffle([c[2], ...c[3]]) };
  }
  if (kind === 'germ' || kind === 'earth') {
    const src = MULTI[kind];
    return { kind, src, tiles: shuffle([...src.right, ...src.wrong]) };
  }
  return { kind, r: makeReview(decks.reviews[nth(k) % decks.reviews.length]) };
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
  const healed = HP - hp;

  const next = () => {
    const nk = k + 1;
    setK(nk);
    setAtk(makeAttack(nk, decks));
    setBad([]);
    setGot([]);
    setBusy(false);
    setAnim(null);
  };

  const strike = (el, text) => {
    setBusy(true);
    setAnim('hit');
    playImpact();
    setHp((h) => h - 1);
    api.hit(el, text);
    later(next, 1600);
  };

  const why =
    atk.kind === 'order' ? '머리 보호 → 기다리기 → 계단 → 운동장' : atk.kind === 'choice' ? atk.c[4] : atk.kind === 'review' ? atk.r.why : atk.src.why;
  const charge = useCountdown(CHARGE, {
    roundKey: k,
    running: !busy && hp > 0,
    onExpire: () => {
      setBusy(true);
      setAnim('hurt');
      playWrong();
      api.miss(`폭풍 공격! ${why}`);
      later(next, 2400);
    },
  });

  const tapOrder = (t, e) => {
    if (busy || got.includes(t)) return;
    const want = QUAKE[got.length];
    if (t !== want) {
      api.miss(`흔들릴 때는 머리부터 지켜요! 지금은 '${want.slice(want.indexOf(' ') + 1)}' 차례예요.`);
      return;
    }
    playClick();
    const g = [...got, t];
    setGot(g);
    if (g.length === QUAKE.length) strike(e.currentTarget, '흔들릴 때는 머리를 보호하고, 멈추면 계단으로 넓은 곳에 대피해요!');
  };

  const tapMulti = (t, e) => {
    if (busy || got.includes(t) || bad.includes(t)) return;
    if (!atk.src.right.includes(t)) {
      setBad((b) => [...b, t]);
      api.miss(`'${t.slice(t.indexOf(' ') + 1)}'는 하면 안 돼요!`);
      return;
    }
    playClick();
    const g = [...got, t];
    setGot(g);
    if (g.length === atk.src.right.length) strike(e.currentTarget, atk.src.why);
  };

  const pick = (o, e) => {
    if (busy || bad.includes(o)) return;
    const right = atk.kind === 'choice' ? atk.c[2] : atk.r.right;
    if (o !== right) {
      setBad((b) => [...b, o]);
      api.miss(atk.kind === 'choice' ? '위험해요! 다시 골라요.' : '세계 여행을 떠올려 봐요!');
      return;
    }
    strike(e.currentTarget, atk.kind === 'choice' ? atk.c[4] : atk.r.why);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-indigo-900 via-slate-800 to-slate-900">
      <BossBar face="🌪️" name="재난 폭풍 거인" hp={hp} max={HP} charge={charge} chargeMax={CHARGE} anim={anim} chargeLabel="🌪️ 폭풍 공격 준비" />

      {/* the Earth heals */}
      <div className="flex items-center gap-2 rounded-2xl border-[3px] border-slate-900 bg-slate-700 px-3 py-1">
        <motion.span className="text-3xl" animate={{ rotate: 360 }} transition={{ duration: 12, repeat: Infinity, ease: 'linear' }} style={{ filter: `grayscale(${1 - healed / HP})` }}>
          🌍
        </motion.span>
        <div className="flex-1 h-3 rounded-full bg-slate-900 overflow-hidden">
          <motion.div className="h-full bg-gradient-to-r from-lime-400 to-emerald-400" animate={{ width: `${(healed / HP) * 100}%` }} />
        </div>
        <span className="text-xs font-black text-lime-200">지구 회복 {healed}/{HP}</span>
      </div>

      <motion.div
        key={k}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={anim === 'hurt' ? { x: [0, -10, 10, 0], opacity: 1, scale: 1 } : { scale: 1, opacity: 1 }}
        className="flex-1 min-h-0 rounded-3xl border-[3px] border-slate-900 bg-[#FFFDF5] p-3 flex flex-col items-center justify-center gap-2 text-center overflow-y-auto"
      >
        {atk.kind === 'order' && (
          <>
            <div className="text-5xl">🏚️</div>
            <div className="font-game text-xl md:text-2xl">지진이에요! 할 일을 순서대로 눌러요</div>
            <div className="grid grid-cols-2 gap-2 w-full max-w-xl">
              {atk.tiles.map((t) => {
                const n = got.indexOf(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={(e) => tapOrder(t, e)}
                    className={`mario-btn min-h-[64px] rounded-2xl px-2 font-black text-sm md:text-base cursor-pointer ${n >= 0 ? 'bg-lime-200' : 'bg-white'}`}
                  >
                    {n >= 0 ? `${n + 1}. ` : ''}
                    {t}
                  </button>
                );
              })}
            </div>
          </>
        )}
        {(atk.kind === 'germ' || atk.kind === 'earth') && (
          <>
            <div className="text-4xl">{atk.kind === 'germ' ? '🦠🦠🦠' : '🌍💚'}</div>
            <div className="font-game text-xl md:text-2xl">{atk.src.title}</div>
            <div className="text-sm font-black text-slate-500">
              {got.length} / {atk.src.right.length}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 w-full">
              {atk.tiles.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={(e) => tapMulti(t, e)}
                  className={`mario-btn min-h-[64px] rounded-2xl px-2 font-black text-sm md:text-base cursor-pointer ${got.includes(t) ? 'bg-lime-200' : bad.includes(t) ? 'bg-slate-300 text-slate-500' : 'bg-white'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </>
        )}
        {atk.kind === 'choice' && (
          <>
            <div className="text-6xl">{atk.c[0]}</div>
            <div className="font-game text-xl md:text-2xl">{atk.c[1]}</div>
            <OptionGrid opts={atk.opts} bad={bad} onPick={pick} className="w-full" />
          </>
        )}
        {atk.kind === 'review' && (
          <>
            <div className="text-xs font-black text-violet-600">🧳 세계 여행 복습</div>
            {atk.r.vis}
            <div className="font-game text-xl md:text-2xl">{atk.r.title}</div>
            <OptionGrid opts={atk.r.opts} bad={bad} onPick={pick} cols={atk.r.opts.length === 4 ? 4 : 3} className="w-full" />
          </>
        )}
      </motion.div>
    </div>
  );
}

export const game = {
  hero: '🌍',
  story: '재난 폭풍 거인이 지진, 태풍, 홍수와 세균으로 지구를 괴롭혀요! 안전 수칙과 세계 여행에서 배운 것으로 지구를 지켜요.',
  howTo: [
    ['🏚️', '재난 때 안전 수칙'],
    ['🦠', '감염병 막기'],
    ['🧳', '세계 여행 복습'],
  ],
  goal: HP,
  Game: BossGame,
};

export default function EarthBoss(props) {
  return <ArcadeShell {...props} game={game} />;
}
