import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, josa, pickOne, rand, shuffle, useLater } from '../kit';
import { playClick, playWhoosh } from '../../../utils/sound';

/* 2-4 동물 친구 탐구소 — a photo safari: animals run, swim and fly past;
   snap only the ones that fit the explorer's mission. Now and then a pet
   friend visits and we choose how to treat it safely. */

// legs: null when the count would confuse a leg mission (문어 arms).
const ANIMALS = [
  { icon: '🦅', name: '독수리', home: 'sky', legs: 2, born: 'egg', move: 'fly' },
  { icon: '🐦', name: '참새', home: 'sky', legs: 2, born: 'egg', move: 'fly' },
  { icon: '🦋', name: '나비', home: 'sky', legs: 6, born: 'egg', move: 'fly' },
  { icon: '🐝', name: '꿀벌', home: 'sky', legs: 6, born: 'egg', move: 'fly' },
  { icon: '🦇', name: '박쥐', home: 'sky', legs: 2, born: 'baby', move: 'fly', sleep: true },
  { icon: '🐇', name: '토끼', home: 'land', legs: 4, born: 'baby', move: 'hop' },
  { icon: '🐘', name: '코끼리', home: 'land', legs: 4, born: 'baby', move: 'walk' },
  { icon: '🐕', name: '강아지', home: 'land', legs: 4, born: 'baby', move: 'walk' },
  { icon: '🐓', name: '닭', home: 'land', legs: 2, born: 'egg', move: 'walk' },
  { icon: '🐜', name: '개미', home: 'land', legs: 6, born: 'egg', move: 'walk' },
  { icon: '🐞', name: '무당벌레', home: 'land', legs: 6, born: 'egg', move: 'walk' },
  { icon: '🕷️', name: '거미', home: 'land', legs: 8, born: 'egg', move: 'walk' },
  { icon: '🐍', name: '뱀', home: 'land', legs: 0, born: 'egg', move: 'crawl', sleep: true },
  { icon: '🐌', name: '달팽이', home: 'land', legs: 0, born: 'egg', move: 'crawl' },
  { icon: '🐻', name: '곰', home: 'land', legs: 4, born: 'baby', move: 'walk', sleep: true },
  { icon: '🐢', name: '거북', home: 'land', legs: 4, born: 'egg', move: 'walk' },
  { icon: '🐟', name: '물고기', home: 'water', legs: 0, born: 'egg', move: 'fins' },
  { icon: '🐠', name: '열대어', home: 'water', legs: 0, born: 'egg', move: 'fins' },
  { icon: '🐙', name: '문어', home: 'water', legs: null, born: 'egg', move: 'swim' },
  { icon: '🐬', name: '돌고래', home: 'water', legs: 0, born: 'baby', move: 'fins' },
  { icon: '🐳', name: '고래', home: 'water', legs: 0, born: 'baby', move: 'fins' },
  { icon: '🐸', name: '개구리', home: 'water', legs: 4, born: 'egg', move: 'swim', sleep: true },
];

const MOVE_KO = { fly: '날개로 날아요', hop: '깡충깡충 뛰어요', walk: '다리로 걸어요', crawl: '몸을 구불구불 움직여 기어요', fins: '지느러미로 헤엄쳐요', swim: '다리로 헤엄쳐요' };

const MISSIONS = [
  {
    text: '다리가 6개인 곤충을 찍어요!',
    legRule: true,
    ok: (a) => a.legs === 6,
    why: (a) => `${josa(a.name, '은/는')} 다리가 ${a.legs}개예요. 곤충은 다리가 6개!`,
    good: (a) => `${josa(a.name, '은/는')} 다리가 6개인 곤충이에요.`,
  },
  {
    text: '다리가 8개인 동물을 찍어요!',
    legRule: true,
    ok: (a) => a.legs === 8,
    why: (a) => `${josa(a.name, '은/는')} 다리가 ${a.legs}개예요.`,
    good: () => '거미는 다리가 8개라서 곤충이 아니에요!',
  },
  {
    text: '알에서 태어나는 동물을 찍어요!',
    ok: (a) => a.born === 'egg',
    why: (a) => `${josa(a.name, '은/는')} 새끼로 태어나요.`,
    good: (a) => `${josa(a.name, '은/는')} 알에서 태어나요.`,
  },
  {
    text: '새끼로 태어나는 동물을 찍어요!',
    ok: (a) => a.born === 'baby',
    why: (a) => `${josa(a.name, '은/는')} 알에서 태어나요.`,
    good: (a) => `${josa(a.name, '은/는')} 새끼로 태어나 젖을 먹고 자라요.`,
  },
  {
    text: '지느러미로 헤엄치는 동물을 찍어요!',
    ok: (a) => a.move === 'fins',
    why: (a) => `${josa(a.name, '은/는')} ${MOVE_KO[a.move]}.`,
    good: (a) => `${josa(a.name, '은/는')} 지느러미와 꼬리로 헤엄쳐요.`,
  },
  {
    text: '날개로 하늘을 나는 동물을 찍어요!',
    ok: (a) => a.move === 'fly',
    why: (a) => `${josa(a.name, '은/는')} ${MOVE_KO[a.move]}.`,
    good: (a) => `${josa(a.name, '은/는')} 날개로 날아요.`,
  },
  {
    text: '다리 없이 기어가는 동물을 찍어요!',
    ok: (a) => a.move === 'crawl',
    why: (a) => `${josa(a.name, '은/는')} ${MOVE_KO[a.move]}.`,
    good: (a) => `${josa(a.name, '은/는')} 다리가 없어서 몸으로 기어가요.`,
  },
  {
    text: '겨울잠을 자는 동물을 찍어요!',
    ok: (a) => !!a.sleep,
    why: (a) => `${josa(a.name, '은/는')} 겨울잠을 자지 않아요.`,
    good: (a) => `${josa(a.name, '은/는')} 추운 겨울 동안 겨울잠을 자요.`,
  },
];

const PET_EVENTS = [
  {
    scene: '🐕',
    text: '처음 보는 강아지를 쓰다듬고 싶어요!',
    right: '주인에게 먼저 물어보고 천천히 다가가요',
    wrong: ['갑자기 꼬리를 잡아요', '뛰어가서 꽉 끌어안아요'],
    why: '동물도 깜짝 놀랄 수 있어요. 꼭 주인에게 먼저 물어봐요.',
  },
  {
    scene: '🐈🧼',
    text: '고양이를 쓰다듬고 나서 무엇을 할까요?',
    right: '비누로 손을 깨끗이 씻어요',
    wrong: ['바로 과자를 먹어요', '손으로 눈을 비벼요'],
    why: '동물을 만진 뒤에는 꼭 손을 씻어요.',
  },
  {
    scene: '🐶🍚',
    text: '반려견이 밥을 먹고 있어요.',
    right: '다 먹을 때까지 조용히 기다려요',
    wrong: ['밥그릇을 빼앗으며 장난쳐요', '귀 옆에서 크게 소리쳐요'],
    why: '밥 먹을 때 건드리면 동물이 놀라서 물 수도 있어요.',
  },
  {
    scene: '🐹',
    text: '우리 집 햄스터를 어떻게 돌볼까요?',
    right: '먹이와 물을 챙기고 집을 깨끗이 해요',
    wrong: ['심심할 때만 놀아 줘요', '먹이는 일주일에 한 번 줘요'],
    why: '반려동물은 가족이에요. 매일 아끼고 책임지고 돌봐요.',
  },
];

const LANES = { sky: 6, land: 38, water: 70 }; // top % of each lane

function makeRound(k) {
  const m = MISSIONS[k % MISSIONS.length];
  const pool = ANIMALS.filter((a) => !m.legRule || a.legs !== null);
  const yes = shuffle(pool.filter(m.ok)).slice(0, 2);
  const no = shuffle(pool.filter((a) => !m.ok(a))).slice(0, 6 - yes.length);
  const all = shuffle([...yes, ...no]);
  // Animals sharing a row share one speed and are spread evenly along it,
  // so they never bunch up on top of each other.
  const rows = {};
  all.forEach((a, i) => {
    const lane = a.home;
    const row = `${lane}-${(rows[`${lane}-n`] = (rows[`${lane}-n`] ?? -1) + 1) % 2}`;
    (rows[row] = rows[row] || []).push(i);
  });
  const cast = all.map((a, i) => {
    const rowKey = Object.keys(rows).find((r) => !r.endsWith('-n') && rows[r].includes(i));
    const members = rows[rowKey];
    const odd = rowKey.endsWith('-1');
    const dur = a.home === 'sky' ? 10 : a.home === 'water' ? 11 : 12;
    const pos = members.indexOf(i) / members.length;
    return {
      ...a,
      id: `${k}-${i}`,
      top: LANES[a.home] + (odd ? 12 : 0),
      dur,
      delay: -(pos + (odd ? 0.25 : 0) + rand(0, 10) / 100) * dur,
      dir: odd ? 'reverse' : 'normal',
    };
  });
  return { mission: m, cast, need: yes.length };
}

function SafariGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(() => rand(0, MISSIONS.length - 1));
  const [round, setRound] = useState(0);
  const { mission, cast, need } = useMemo(() => makeRound(k), [k]);
  const [snapped, setSnapped] = useState([]);
  const [flash, setFlash] = useState(0);
  const [pet, setPet] = useState(null);
  const [petBad, setPetBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const petOpts = useMemo(() => (pet ? shuffle([pet.right, ...pet.wrong]) : []), [pet]);

  const nextRound = () => {
    const r = round + 1;
    setRound(r);
    setSnapped([]);
    setBusy(false);
    if (r % 2 === 0) {
      setPet(PET_EVENTS[(r / 2 - 1) % PET_EVENTS.length]);
      setPetBad([]);
      playWhoosh();
    } else {
      setK((x) => x + 1);
    }
  };

  const snap = (a, e) => {
    if (busy || pet || snapped.includes(a.id)) return;
    playClick();
    setFlash((f) => f + 1);
    if (!mission.ok(a)) {
      api.miss(`앗, ${mission.why(a)}`);
      return;
    }
    const s = [...snapped, a.id];
    setSnapped(s);
    api.hit(e.currentTarget, `찰칵! ${mission.good(a)}`);
    if (s.length >= need) {
      setBusy(true);
      later(nextRound, 1300);
    }
  };

  const answerPet = (opt, e) => {
    if (busy || petBad.includes(opt)) return;
    if (opt !== pet.right) {
      setPetBad((b) => [...b, opt]);
      api.miss(`그러면 안 돼요! ${pet.why}`);
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, pet.why);
    later(() => {
      setPet(null);
      setK((x) => x + 1);
      setBusy(false);
    }, 1600);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 overflow-hidden bg-gradient-to-b from-sky-300 via-lime-200 to-cyan-300">
      <style>{'@keyframes safari-run { from { left: -14%; } to { left: 104%; } }'}</style>
      <Prompt sub={pet ? '동물 친구를 안전하게 대해요' : `📸 ${snapped.length} / ${need}장 찍었어요`}>
        {pet ? `🐾 ${pet.text}` : `📷 ${mission.text}`}
      </Prompt>

      <div className="relative flex-1 min-h-0 rounded-2xl border-[3px] border-slate-900 overflow-hidden">
        {/* lanes */}
        <div className="absolute inset-x-0 top-0 h-[33%] bg-gradient-to-b from-sky-300 to-sky-200" />
        <div className="absolute inset-x-0 top-[33%] h-[34%] bg-gradient-to-b from-lime-300 to-green-400" />
        <div className="absolute inset-x-0 top-[67%] h-[33%] bg-gradient-to-b from-cyan-400 to-blue-500" />
        <span className="absolute left-2 top-1 text-xs font-black text-sky-900/70">☁️ 하늘</span>
        <span className="absolute left-2 top-[34%] text-xs font-black text-green-900/70">🌳 땅</span>
        <span className="absolute left-2 top-[68%] text-xs font-black text-white/80">🌊 물</span>

        {!pet &&
          cast.map((a) => {
            const got = snapped.includes(a.id);
            return (
              <button
                key={a.id}
                type="button"
                onClick={(e) => snap(a, e)}
                className="absolute h-[19%] min-h-[48px] aspect-square flex items-center justify-center cursor-pointer"
                style={{
                  top: `${a.top}%`,
                  animation: `safari-run ${a.dur}s linear ${a.delay}s infinite ${a.dir}`,
                  animationPlayState: got ? 'paused' : 'running',
                }}
              >
                <span className={`text-5xl md:text-6xl ${a.dir === 'normal' ? '-scale-x-100' : ''} inline-block`}>{a.icon}</span>
                {got && <span className="absolute -top-1 -right-1 rounded-full bg-white border-2 border-slate-900 text-lg leading-none p-0.5">📸</span>}
              </button>
            );
          })}

        <AnimatePresence>
          {flash > 0 && (
            <motion.div
              key={flash}
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-0 bg-white pointer-events-none"
            />
          )}
        </AnimatePresence>

        {pet && (
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-white/40"
          >
            <motion.span animate={{ y: [0, -10, 0] }} transition={{ duration: 1.2, repeat: Infinity }} className="text-8xl">
              {pet.scene}
            </motion.span>
          </motion.div>
        )}
      </div>

      {pet && (
        <div className="grid gap-2 md:grid-cols-3">
          {petOpts.map((o) => (
            <button
              key={o}
              type="button"
              onClick={(e) => answerPet(o, e)}
              className={`mario-btn min-h-[64px] rounded-2xl px-3 text-base md:text-lg font-black cursor-pointer ${petBad.includes(o) ? 'bg-slate-300 text-slate-500' : 'bg-white text-slate-900'}`}
            >
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '🐾',
  story: '동물 친구 탐구소의 사진 탐험! 하늘, 땅, 물에서 움직이는 동물 중에 임무에 맞는 친구만 찰칵 찍어요. 반려동물 친구도 만나요!',
  howTo: [
    ['📋', '탐험 임무를 읽어요'],
    ['📷', '맞는 동물만 찰칵!'],
    ['🐶', '동물 친구를 안전하게'],
  ],
  goal: 12,
  Game: SafariGame,
};

export default function AnimalSafari(props) {
  return <ArcadeShell {...props} game={game} />;
}
