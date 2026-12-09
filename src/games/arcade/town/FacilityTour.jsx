import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, shuffle, useLater } from '../kit';
import { playClick, playUpgrade } from '../../../utils/sound';

/* 4-5 마을 시설 안전 탐험 — tour the playground, elevator, pool and library;
   spot the unsafe behaviour in each scene, then practise a fire escape. */

const SCENES = [
  {
    id: 'playground',
    icon: '🎠',
    name: '놀이터',
    bg: 'from-lime-100 to-emerald-100',
    acts: [
      ['🧗', '미끄럼틀을 거꾸로 올라가요', '미끄럼틀은 계단으로 올라가서 앉아서 내려와요.'],
      ['🏃', '움직이는 그네 앞으로 뛰어가요', '그네 앞뒤는 부딪힐 수 있어요. 멀리 돌아가요.'],
      ['✋', '깨진 유리 조각을 손으로 주워요', '위험한 물건은 만지지 말고 어른에게 알려요.'],
    ],
    safe: [
      ['🧒', '미끄럼틀에 앉아서 발부터 내려와요'],
      ['↩️', '그네에서 멀리 돌아서 가요'],
    ],
  },
  {
    id: 'elevator',
    icon: '🏢',
    name: '엘리베이터',
    bg: 'from-slate-100 to-sky-100',
    acts: [
      ['🚪', '엘리베이터 문에 기대요', '문에 기대면 문이 열릴 때 넘어질 수 있어요.'],
      ['🤸', '엘리베이터 안에서 쿵쿵 뛰어요', '안에서 뛰면 엘리베이터가 멈출 수 있어요.'],
      ['🖐️', '닫히는 문을 손으로 막아요', '손이 끼일 수 있어요. 다음 엘리베이터를 기다려요.'],
    ],
    safe: [
      ['🔔', '갇히면 비상벨을 누르고 기다려요'],
      ['🧍', '문에서 떨어져 얌전히 서 있어요'],
    ],
  },
  {
    id: 'pool',
    icon: '🏊',
    name: '수영장과 에스컬레이터',
    bg: 'from-cyan-100 to-blue-100',
    acts: [
      ['🏃', '수영장 옆 젖은 바닥을 달려요', '물기 있는 바닥은 미끄러워요. 천천히 걸어요.'],
      ['🤽', '친구를 물속으로 밀어요', '장난으로 밀면 친구가 크게 다칠 수 있어요.'],
      ['👟', '에스컬레이터 노란 선을 밟고 장난쳐요', '노란 선 안쪽에 서고 손잡이를 꼭 잡아요.'],
    ],
    safe: [
      ['🟨', '노란 선 안에 서서 손잡이를 잡아요'],
      ['🤸', '물에 들어가기 전에 준비 운동해요'],
    ],
  },
  {
    id: 'library',
    icon: '📚',
    name: '도서관',
    bg: 'from-amber-50 to-orange-100',
    acts: [
      ['📢', '큰 소리로 책을 읽어요', '도서관은 모두가 함께 쓰는 곳이라 조용히 해요.'],
      ['✂️', '마음에 드는 그림을 오려 가요', '책은 모두의 것! 소중히 다뤄요.'],
    ],
    safe: [
      ['🤫', '조용히 책을 읽어요'],
      ['📖', '다 읽은 책은 제자리에 꽂아요'],
      ['🚶', '천천히 걸어 다녀요'],
    ],
  },
];

const FIRE_STEPS = [
  ['📢', '"불이야!" 크게 외쳐요'],
  ['🧣', '젖은 수건으로 코와 입을 막아요'],
  ['🧎', '낮은 자세로 계단으로 나가요'],
  ['📞', '119에 신고해요'],
];

const FIRE_Q = {
  title: '불이 났을 때 신고하는 번호는?',
  right: '📞 119',
  wrong: ['📞 112', '📞 114'],
  why: '불이 나거나 다쳤을 때는 119! 엘리베이터 말고 계단으로 대피해요.',
};

// tour order; fire drills sit between scenes
const PLAN = ['playground', 'elevator', 'fireOrder', 'pool', 'fireCall', 'library'];
const GOAL = SCENES.reduce((s, sc) => s + sc.acts.length, 0) + 2;

function Spot({ scene, onHit, onDone, miss }) {
  const tiles = useMemo(() => shuffle([...scene.acts.map((a) => ({ ...a, bad: true, key: a[1] })), ...scene.safe.map((a) => ({ ...a, bad: false, key: a[1] }))]), [scene]);
  const [found, setFound] = useState([]);
  const tap = (t, e) => {
    if (found.includes(t.key)) return;
    playClick();
    if (!t.bad) {
      miss(`'${t[1]}'는 안전한 행동이에요!`);
      return;
    }
    const n = [...found, t.key];
    setFound(n);
    onHit(e.currentTarget, `${scene.id === 'library' ? '안 돼요!' : '위험해요!'} ${t[2]}`);
    if (n.length === scene.acts.length) onDone();
  };
  return (
    <div className="h-full grid grid-cols-2 md:grid-cols-3 gap-2 content-center">
      {tiles.map((t) => {
        const got = found.includes(t.key);
        return (
          <motion.button
            key={t.key}
            type="button"
            onClick={(e) => tap(t, e)}
            animate={got ? { scale: [1, 1.08, 1] } : {}}
            className={`mario-btn relative min-h-[92px] rounded-2xl p-2 flex flex-col items-center justify-center gap-1 cursor-pointer ${got ? 'bg-red-200' : 'bg-white'}`}
          >
            <span className="text-4xl">{t[0]}</span>
            <span className="text-sm md:text-base font-black leading-tight text-center">{t[1]}</span>
            {got && <span className="absolute top-1 right-2 text-2xl">⛔</span>}
          </motion.button>
        );
      })}
    </div>
  );
}

function FireOrder({ onDone, miss }) {
  const order = useMemo(() => shuffle(FIRE_STEPS), []);
  const [done, setDone] = useState(0);
  const tap = (text, e) => {
    if (text !== FIRE_STEPS[done][1]) {
      miss(`지금은 '${FIRE_STEPS[done][1]}' 차례예요. 알리고, 막고, 낮게 나가서, 신고해요!`);
      return;
    }
    playClick();
    const n = done + 1;
    setDone(n);
    if (n === FIRE_STEPS.length) onDone(e.currentTarget);
  };
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3">
      <div className="text-6xl">🏢🔥</div>
      <div className="grid gap-2 md:grid-cols-2 w-full max-w-3xl">
        {order.map(([icon, text]) => {
          const isDone = FIRE_STEPS.findIndex((s) => s[1] === text) < done;
          return (
            <button
              key={text}
              type="button"
              disabled={isDone}
              onClick={(e) => tap(text, e)}
              className={`mario-btn min-h-[64px] rounded-2xl px-3 flex items-center gap-2 cursor-pointer ${isDone ? 'bg-lime-200 opacity-60' : 'bg-white'}`}
            >
              <span className="text-3xl">{isDone ? '✅' : icon}</span>
              <span className="text-base font-black text-left">{text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TourGame({ api }) {
  const later = useLater();
  const fireOpts = useMemo(() => shuffle([FIRE_Q.right, ...FIRE_Q.wrong]), []);
  const [step, setStep] = useState(0);
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [stamps, setStamps] = useState([]);
  const kind = PLAN[step % PLAN.length];
  const scene = SCENES.find((s) => s.id === kind);

  const next = () => {
    setStamps((s) => [...s, scene ? scene.icon : '🚒']);
    setStep((x) => x + 1);
    setBad([]);
    setBusy(false);
  };
  const win = (el, text, ms = 1600) => {
    setBusy(true);
    playUpgrade();
    api.hit(el, text);
    later(next, ms);
  };
  const pickCall = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== FIRE_Q.right) {
      setBad((b) => [...b, o]);
      api.miss(o.includes('112') ? '112는 경찰서예요. 불이 나면?' : '114는 전화번호 안내예요. 불이 나면?');
      return;
    }
    win(e.currentTarget, FIRE_Q.why, 1900);
  };

  return (
    <div className={`absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b ${scene ? scene.bg : 'from-red-100 to-orange-100'}`}>
      <div className="flex items-center gap-1 text-2xl">
        <span className="text-sm font-black text-slate-700 mr-1">탐험 도장</span>
        {stamps.map((s, i) => (
          <motion.span key={i} initial={{ scale: 2, rotate: -30 }} animate={{ scale: 1, rotate: 0 }}>
            {s}
          </motion.span>
        ))}
      </div>
      <Prompt sub={scene ? `${scene.id === 'library' ? '지키지 않은' : '위험한'} 행동 ${scene.acts.length}개를 찾아요` : '🔥 불이 났을 때'}>
        {scene && `${scene.icon} ${scene.name}에서 ${scene.id === 'library' ? '약속을 어긴' : '위험한'} 행동을 찾아요!`}
        {kind === 'fireOrder' && '불이 났을 때 할 일을 순서대로 눌러요!'}
        {kind === 'fireCall' && FIRE_Q.title}
      </Prompt>
      <div className="relative flex-1 min-h-0">
        {scene && (
          <Spot
            key={step}
            scene={scene}
            onHit={(el, text) => api.hit(el, text)}
            onDone={() => {
              setBusy(true);
              later(next, 1600);
            }}
            miss={api.miss}
          />
        )}
        {kind === 'fireOrder' && <FireOrder key={step} onDone={(el) => win(el, '알리고, 막고, 낮게 나가서, 119에 신고! 엘리베이터는 타지 않아요.', 2000)} miss={api.miss} />}
        {kind === 'fireCall' && <div className="h-full flex items-center justify-center text-8xl">☎️🔥</div>}
      </div>
      {kind === 'fireCall' && <OptionGrid opts={fireOpts} bad={bad} onPick={pickCall} big />}
    </div>
  );
}

export const game = {
  hero: '🦺',
  story: '마을 시설 안전 탐험대! 놀이터, 엘리베이터, 수영장, 도서관을 돌며 위험한 행동을 찾고, 불이 났을 때 대피 방법도 연습해요.',
  howTo: [
    ['🔍', '장소마다 잘못된 행동 찾기'],
    ['⛔', '눌러서 멈추기'],
    ['🔥', '불 날 때 대피 연습'],
  ],
  goal: GOAL,
  Game: TourGame,
};

export default function FacilityTour(props) {
  return <ArcadeShell {...props} game={game} />;
}
