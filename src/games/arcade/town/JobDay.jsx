import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, TimerBar, josa, shuffle, useCountdown, useLater } from '../kit';
import { playClick, playWhoosh } from '../../../utils/sound';

/* 4-2 마을 직업 체험관 — townspeople come to the help desk; send the right
   worker, then hand that worker the right tool before patience runs out. */

const JOBS = {
  doctor: { icon: '👩‍⚕️', name: '의사', tool: ['🩺', '청진기'], does: '아픈 곳을 살피고 치료해요' },
  fire: { icon: '👨‍🚒', name: '소방관', tool: ['⛑️', '안전모'], does: '불을 끄고 위험에 빠진 사람을 구해요' },
  baker: { icon: '👨‍🍳', name: '제빵사', tool: ['🥣', '반죽 그릇'], does: '반죽을 오븐에 구워 빵을 만들어요' },
  courier: { icon: '🚚', name: '택배 기사', tool: ['📦', '택배 상자'], does: '물건을 집 앞까지 배달해요' },
  farmer: { icon: '👩‍🌾', name: '농부', tool: ['🚜', '트랙터'], does: '논과 밭에서 쌀과 채소를 길러요' },
  police: { icon: '👮', name: '경찰관', tool: ['🚓', '순찰차'], does: '마을의 안전을 지키고 잃어버린 물건을 찾아 줘요' },
};

const REQUESTS = [
  ['🤒', '열이 나고 기침이 나요.', 'doctor'],
  ['🤕', '넘어져서 팔을 다쳤어요.', 'doctor'],
  ['🔥', '집에 불이 났어요!', 'fire'],
  ['🐈🌳', '고양이가 높은 나무에서 못 내려와요!', 'fire'],
  ['🎂', '생일 케이크를 주문하고 싶어요.', 'baker'],
  ['🥐', '아침에 먹을 빵이 필요해요.', 'baker'],
  ['🎁', '멀리 계신 할머니께 선물을 보내고 싶어요.', 'courier'],
  ['🌾', '봄이 와서 논에 벼를 심어야 해요.', 'farmer'],
  ['👛', '길에서 지갑을 주웠어요.', 'police'],
  ['🚗💥', '찻길에서 자동차끼리 부딪쳤어요!', 'police'],
];

const PATIENCE = 20;
const CUSTOMERS = 6;

function JobGame({ api }) {
  const later = useLater();
  const queue = useMemo(() => {
    const byJob = {};
    shuffle(REQUESTS).forEach((r) => {
      (byJob[r[2]] = byJob[r[2]] || []).push(r);
    });
    // one request for every job, so each worker gets a turn
    return shuffle(Object.values(byJob).map((list) => list[0])).slice(0, CUSTOMERS);
  }, []);
  const toolOpts = useMemo(() => shuffle(Object.values(JOBS).map((j) => j.tool)), []);
  const [ci, setCi] = useState(0);
  const [phase, setPhase] = useState('who'); // who | tool | thanks
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState([]);
  const [served, setServed] = useState([]);
  const [attempt, setAttempt] = useState(0);
  const req = queue[ci % queue.length];
  const job = JOBS[req[2]];

  const left = useCountdown(PATIENCE, {
    roundKey: `${ci}-${phase}-${attempt}`,
    running: !busy,
    onExpire: () => {
      api.miss(`손님이 너무 오래 기다렸어요! ${job.name}에게 부탁해야 해요.`);
      setAttempt((a) => a + 1);
    },
  });

  const nextCustomer = () => {
    setServed((s) => [...s, req[0]]);
    setCi((x) => x + 1);
    setPhase('who');
    setBad([]);
    setBusy(false);
  };

  const pickJob = (id, e) => {
    if (busy || phase !== 'who' || bad.includes(id)) return;
    playClick();
    if (id !== req[2]) {
      setBad((b) => [...b, id]);
      api.miss(`${josa(JOBS[id].name, '은/는')} ${JOBS[id].does}. 다른 사람을 불러요!`);
      return;
    }
    setBusy(true);
    playWhoosh();
    api.hit(e.currentTarget, `${job.icon} ${job.name} 출동! ${job.does}.`);
    later(() => {
      setPhase('tool');
      setBad([]);
      setBusy(false);
    }, 1200);
  };

  const pickTool = (tool, e) => {
    if (busy || phase !== 'tool' || bad.includes(tool[1])) return;
    playClick();
    if (tool[1] !== job.tool[1]) {
      setBad((b) => [...b, tool[1]]);
      api.miss(`${josa(tool[1], '은/는')} ${job.name}의 도구가 아니에요.`);
      return;
    }
    setBusy(true);
    setPhase('thanks');
    api.hit(e.currentTarget, `${tool[0]} ${josa(tool[1], '과/와')} 함께 해결! 손님: "감사합니다!"`);
    later(nextCustomer, 1700);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-orange-100 to-amber-50">
      <Prompt sub={phase === 'who' ? `손님 ${ci + 1} / ${CUSTOMERS} · 누구를 부를까요?` : phase === 'tool' ? `${job.name}에게 필요한 도구는?` : '해결했어요!'}>
        {req[1]}
      </Prompt>
      <TimerBar left={left} total={PATIENCE} />

      <div className="relative flex-1 min-h-0 flex items-center justify-center gap-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={ci}
            initial={{ x: -200, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 200, opacity: 0 }}
            className="flex flex-col items-center"
          >
            <span className="text-7xl md:text-8xl">{req[0]}</span>
            <span className="rounded-full bg-white border-2 border-slate-900 px-3 text-sm font-black">손님</span>
          </motion.div>
        </AnimatePresence>
        {phase !== 'who' && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex flex-col items-center">
            <span className="text-7xl md:text-8xl">{job.icon}</span>
            <span className="rounded-full bg-amber-300 border-2 border-slate-900 px-3 text-sm font-black">{job.name}</span>
          </motion.div>
        )}
        <div className="absolute right-2 top-1 flex gap-1 text-2xl">
          {served.map((s, i) => (
            <span key={i}>{Array.from(s)[0]}</span>
          ))}
        </div>
      </div>

      {phase === 'who' && (
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {Object.entries(JOBS).map(([id, j]) => (
            <button
              key={id}
              type="button"
              onClick={(e) => pickJob(id, e)}
              className={`mario-btn min-h-[80px] rounded-2xl flex flex-col items-center justify-center cursor-pointer ${bad.includes(id) ? 'bg-slate-300 opacity-50' : 'bg-white'}`}
            >
              <span className="text-4xl">{j.icon}</span>
              <span className="text-sm font-black">{j.name}</span>
            </button>
          ))}
        </div>
      )}
      {phase !== 'who' && (
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {toolOpts.map((t) => (
            <button
              key={t[1]}
              type="button"
              onClick={(e) => pickTool(t, e)}
              className={`mario-btn min-h-[80px] rounded-2xl flex flex-col items-center justify-center cursor-pointer ${bad.includes(t[1]) ? 'bg-slate-300 opacity-50' : 'bg-sky-50'}`}
            >
              <span className="text-4xl">{t[0]}</span>
              <span className="text-sm font-black">{t[1]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '👨‍🚒',
  story: '마을 직업 체험관의 도움 창구예요! 손님의 부탁을 듣고 알맞은 사람을 보내고, 그 사람의 도구를 건네줘요.',
  howTo: [
    ['🙋', '손님의 부탁 듣기'],
    ['👮', '알맞은 사람 보내기'],
    ['🧰', '필요한 도구 건네기'],
  ],
  goal: CUSTOMERS * 2,
  Game: JobGame,
};

export default function JobDay(props) {
  return <ArcadeShell {...props} game={game} />;
}
