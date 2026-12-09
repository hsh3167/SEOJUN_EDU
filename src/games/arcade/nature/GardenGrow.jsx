import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, josa, pickOne, shuffle, useLater } from '../kit';
import { playClick, playUpgrade } from '../../../utils/sound';

/* 2-3 미니 정원 타임랩스 — plant a seed in the right order, give the plant what
   it needs (sun, water) until it bears fruit, then say which part we eat. */

const PLANT_STEPS = [
  ['🟫', '화분에 흙 담기'],
  ['👆', '손가락으로 구멍 파기'],
  ['🌰', '씨앗 넣기'],
  ['🤲', '흙 덮기'],
];

const CROPS = [
  { name: '토마토', icon: '🍅', part: '열매', flower: '🌼' },
  { name: '딸기', icon: '🍓', part: '열매', flower: '🌸' },
  { name: '당근', icon: '🥕', part: '뿌리', flower: '🌼' },
  { name: '고구마', icon: '🍠', part: '뿌리', flower: '🌸' },
  { name: '배추', icon: '🥬', part: '잎', flower: '🌼' },
  { name: '상추', icon: '🥗', part: '잎', flower: '🌼' },
];

const STAGES = ['씨앗', '싹', '잎과 줄기', '꽃', '다 자랐어요'];

const NEEDS = {
  water: { label: '흙이 바싹 말랐어요!', tool: 'water', why: '흙이 마르면 물을 알맞게 줘요.' },
  sun: { label: '구름이 해를 가렸어요!', tool: 'sun', why: '식물은 햇빛을 받아야 튼튼하게 자라요.' },
  bug: { label: '애벌레가 잎을 갉아 먹어요!', tool: 'bug', why: '벌레는 살살 옮겨 주면 잎이 다시 쑥쑥!' },
};

const TOOLS = [
  ['water', '💧', '물 주기'],
  ['sun', '☀️', '구름 치우기'],
  ['bug', '🍃', '벌레 옮기기'],
  ['candy', '🍬', '사탕 주기'],
];

function PlantView({ stage, crop, need, wilt }) {
  const body = [
    <span key="s" className="text-5xl">🌰</span>,
    <span key="sp" className="text-6xl">🌱</span>,
    <span key="st" className="text-7xl">🌿</span>,
    <span key="f" className="text-7xl">{crop.flower}</span>,
    <span key="r" className="text-8xl">{crop.icon}</span>,
  ][stage];
  return (
    <div className="relative flex flex-col items-center">
      <motion.div
        key={stage}
        initial={{ scale: 0.3, y: 30 }}
        animate={{ scale: 1, y: 0, rotate: wilt ? -18 : 0, filter: wilt ? 'saturate(0.3)' : 'saturate(1)' }}
        transition={{ type: 'spring', stiffness: 220, damping: 14 }}
        className="origin-bottom"
      >
        {body}
      </motion.div>
      {need === 'bug' && (
        <motion.span
          animate={{ x: [-6, 6, -6] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="absolute -right-6 top-2 text-4xl"
        >
          🐛
        </motion.span>
      )}
      {/* pot */}
      <div
        className={`-mt-2 w-36 h-12 rounded-t-lg border-[3px] border-slate-900 ${need === 'water' ? 'bg-[#C8A27A]' : 'bg-[#6B4423]'}`}
        style={need === 'water' ? { backgroundImage: 'repeating-linear-gradient(60deg,transparent 0 10px,#8B6A45 10px 12px)' } : undefined}
      />
      <div className="w-28 h-16 rounded-b-3xl border-[3px] border-t-0 border-slate-900 bg-[#E07A3F]" />
    </div>
  );
}

function makeCrops() {
  return shuffle(CROPS).slice(0, 3);
}

function GardenGame({ api }) {
  const later = useLater();
  const crops = useMemo(makeCrops, []);
  const [ci, setCi] = useState(0);
  const crop = crops[ci % crops.length];
  const [phase, setPhase] = useState('plant'); // plant | grow | harvest
  const [done, setDone] = useState(0); // planting steps done
  const [stepOrder] = useState(() => shuffle(PLANT_STEPS));
  const [stage, setStage] = useState(0);
  const [need, setNeed] = useState(() => pickOne(['water', 'sun', 'bug']));
  const [rain, setRain] = useState(false);
  const [busy, setBusy] = useState(false);
  const [badTool, setBadTool] = useState(null);

  const nextNeed = (prev) => pickOne(['water', 'sun', 'bug'].filter((n) => n !== prev));

  const tapStep = (idx, e) => {
    if (busy) return;
    const want = PLANT_STEPS[done];
    const step = PLANT_STEPS[idx];
    if (step !== want) {
      api.miss(`순서가 달라요! 지금은 '${want[1]}' 차례예요.`);
      return;
    }
    playClick();
    const n = done + 1;
    setDone(n);
    if (n === PLANT_STEPS.length) {
      setBusy(true);
      api.hit(e.currentTarget, '씨앗을 잘 심었어요! 이제 정성껏 키워요.');
      later(() => {
        setPhase('grow');
        setBusy(false);
      }, 1200);
    }
  };

  const applyTool = (tool, e) => {
    if (busy) return;
    if (tool === 'candy') {
      setBadTool(tool);
      api.miss('식물은 사탕을 먹지 않아요! 햇빛, 물, 흙, 공기가 필요해요.');
      return;
    }
    if (tool !== need) {
      setBadTool(tool);
      api.miss(`지금은 그게 아니에요. ${NEEDS[need].label}`);
      return;
    }
    setBusy(true);
    setBadTool(null);
    if (tool === 'water') setRain(true);
    playUpgrade();
    const ns = stage + 1;
    api.hit(e.currentTarget, `${NEEDS[need].why} → ${STAGES[ns]}!`);
    later(() => {
      setRain(false);
      setStage(ns);
      if (ns >= STAGES.length - 1) {
        setNeed(null);
        setPhase('harvest');
        api.say(`${josa(crop.name, '이/가')} 다 자랐어요! 우리는 ${crop.name}의 어느 부분을 먹을까요?`, 'info');
      } else {
        setNeed(nextNeed(need));
      }
      setBusy(false);
    }, 1100);
  };

  const harvest = (part, e) => {
    if (busy) return;
    if (part !== crop.part) {
      api.miss(`${josa(crop.name, '은/는')} ${josa(part, '을/를')} 먹지 않아요. 다시 봐요!`);
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, `맞아요! ${josa(crop.name, '은/는')} ${josa(part, '을/를')} 먹어요. 수확 완료!`);
    later(() => {
      setCi((c) => c + 1);
      setPhase('plant');
      setDone(0);
      setStage(0);
      setNeed(pickOne(['water', 'sun', 'bug']));
      setBusy(false);
    }, 1500);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-sky-200 via-sky-100 to-lime-100 overflow-hidden">
      <Prompt
        sub={
          phase === 'plant'
            ? `${crop.name} 씨앗 심기 · ${done} / ${PLANT_STEPS.length}`
            : phase === 'grow'
              ? `지금: ${STAGES[stage]} → 다음: ${STAGES[stage + 1]}`
              : '먹는 부분을 골라 수확해요'
        }
      >
        {phase === 'plant' ? '🌷 순서대로 씨앗을 심어요!' : phase === 'grow' ? `🌱 ${NEEDS[need]?.label || ''}` : `🧺 ${crop.name} 수확!`}
      </Prompt>

      {/* garden scene */}
      <div className="relative flex-1 min-h-0 flex items-end justify-center pb-2">
        {/* sun & cloud */}
        <div className="absolute left-6 top-2 text-6xl">☀️</div>
        <AnimatePresence>
          {phase === 'grow' && need === 'sun' && (
            <motion.div
              key="cloud"
              initial={{ x: -120, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 260, opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="absolute left-2 top-2 text-8xl"
            >
              ☁️
            </motion.div>
          )}
        </AnimatePresence>
        {rain && (
          <motion.div initial={{ y: -40, opacity: 0 }} animate={{ y: 20, opacity: 1 }} className="absolute top-6 text-5xl">
            🚿💧💧
          </motion.div>
        )}
        {/* stage dots */}
        <div className="absolute right-3 top-2 flex flex-col gap-1">
          {STAGES.map((s, i) => (
            <span
              key={s}
              className={`rounded-full border-2 border-slate-900 px-2 text-xs font-black ${i <= stage && phase !== 'plant' ? 'bg-lime-300' : 'bg-white/70 text-slate-400'}`}
            >
              {s}
            </span>
          ))}
        </div>

        {phase === 'plant' ? (
          <div className="flex flex-col items-center">
            <div className="text-5xl h-14">{done >= 3 ? '🌰' : ''}</div>
            <div className={`w-36 h-12 rounded-t-lg border-[3px] border-slate-900 ${done >= 1 ? 'bg-[#6B4423]' : 'bg-white/60'}`}>
              {done === 2 && <div className="mx-auto mt-2 w-5 h-5 rounded-full bg-[#3b2414]" />}
            </div>
            <div className="w-28 h-16 rounded-b-3xl border-[3px] border-t-0 border-slate-900 bg-[#E07A3F]" />
          </div>
        ) : (
          <PlantView stage={stage} crop={crop} need={phase === 'grow' ? need : null} wilt={phase === 'grow' && need !== 'bug'} />
        )}
      </div>

      {phase === 'plant' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {stepOrder.map(([icon, text]) => {
            const idx = PLANT_STEPS.findIndex((s) => s[1] === text);
            const isDone = idx < done;
            return (
              <button
                key={text}
                type="button"
                disabled={isDone}
                onClick={(e) => tapStep(idx, e)}
                className={`mario-btn min-h-[72px] rounded-2xl flex flex-col items-center justify-center cursor-pointer ${isDone ? 'bg-lime-200 opacity-60' : 'bg-white'}`}
              >
                <span className="text-3xl">{isDone ? '✅' : icon}</span>
                <span className="text-sm md:text-base font-black text-slate-900">{text}</span>
              </button>
            );
          })}
        </div>
      )}

      {phase === 'grow' && (
        <div className="grid grid-cols-4 gap-2">
          {TOOLS.map(([id, icon, text]) => (
            <motion.button
              key={id}
              type="button"
              animate={badTool === id ? { x: [0, -8, 8, -4, 0] } : { x: 0 }}
              onClick={(e) => applyTool(id, e)}
              className="mario-btn min-h-[80px] rounded-2xl bg-white flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-4xl">{icon}</span>
              <span className="text-sm font-black text-slate-900">{text}</span>
            </motion.button>
          ))}
        </div>
      )}

      {phase === 'harvest' && (
        <div className="grid grid-cols-3 gap-3">
          {[
            ['열매', '🍎'],
            ['뿌리', '🥕'],
            ['잎', '🍃'],
          ].map(([part, icon]) => (
            <button
              key={part}
              type="button"
              onClick={(e) => harvest(part, e)}
              className="mario-btn min-h-[80px] rounded-2xl bg-[#FBD000] flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-3xl">{icon}</span>
              <span className="font-game text-xl text-slate-950">{josa(part, '을/를')} 먹어요</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '🌱',
  story: '미니 정원에 씨앗을 심어요! 순서대로 심고, 햇빛과 물을 주며 싹 → 잎과 줄기 → 꽃 → 열매까지 키워 봐요.',
  howTo: [
    ['🌷', '순서대로 씨앗 심기'],
    ['💧', '식물에게 필요한 것 주기'],
    ['🧺', '먹는 부분 골라 수확'],
  ],
  goal: 12,
  Game: GardenGame,
};

export default function GardenGrow(props) {
  return <ArcadeShell {...props} game={game} />;
}
