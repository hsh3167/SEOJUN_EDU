import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, josa, sample, shuffle, useLater } from '../kit';
import { playClick, playUpgrade } from '../../../utils/sound';

/* 3-5 내 몸 지킴이 — practise "싫어요 → 피해요 → 알려요", sort secrets,
   spot bullying on the playground, and choose safe answers. */

const STEPS = [
  ['🙅', '싫어요! 크게 말하기'],
  ['🏃', '그 자리를 피하기'],
  ['👩‍🏫', '믿는 어른에게 알리기'],
];

const STOPS = [
  ['✋😟', '누군가 내 몸을 만져서 싫은 느낌이 들어요!'],
  ['🕴️🐶', '모르는 어른이 "강아지 보여 줄게, 따라와" 해요!'],
  ['🚗🍬', '모르는 사람이 사탕을 주며 차에 타라고 해요!'],
  ['🕴️📸', '모르는 사람이 몸 사진을 찍자고 해요!'],
];

const SECRETS = [
  ['🎂', '엄마 생일 깜짝 파티 준비', 'ok'],
  ['🎁', '아빠께 드릴 깜짝 선물', 'ok'],
  ['💌', '친구에게 줄 생일 카드', 'ok'],
  ['😨', '누가 내 몸을 만지고 비밀로 하래요', 'tell'],
  ['😢', '친구들이 계속 나를 괴롭혀요', 'tell'],
  ['💬', '게임에서 모르는 사람이 비밀 사진을 보내래요', 'tell'],
];

const PLAY = [
  ['😝', '별명을 부르며 놀려요', true],
  ['🚫', '일부러 놀이에서 빼요', true],
  ['👊', '때리거나 밀어요', true],
  ['📱', '단체 대화방에서 흉봐요', true],
  ['🤝', '함께 놀자고 해요', false],
  ['👏', '잘했다고 칭찬해요', false],
  ['🩹', '넘어진 친구를 일으켜 줘요', false],
  ['🍪', '간식을 나눠 먹어요', false],
];

const CHOICES = [
  {
    scene: '🙈👀',
    title: '친구가 괴롭힘을 당하는 것을 보았어요. 어떻게 할까요?',
    right: '👩‍🏫 선생님이나 어른에게 알려요',
    wrong: ['🙈 모른 척해요', '😆 같이 놀려요'],
    why: '알리는 것은 고자질이 아니라 친구를 지키는 용기예요.',
  },
  {
    scene: '🎮💬',
    title: '게임에서 모르는 사람이 내 사진과 집 주소를 보내 달래요.',
    right: '❌ 보내지 않고 부모님께 말해요',
    wrong: ['📸 사진만 보내요', '🏠 주소만 보내요'],
    why: '인터넷에서 모르는 사람에게 내 정보를 알려 주면 안 돼요.',
  },
  {
    scene: '🤭🙅',
    title: '친구가 싫다고 하는데 계속 간지럼을 태우면?',
    right: '✋ 친구가 싫다고 하면 바로 멈춰요',
    wrong: ['😆 웃으니까 계속해도 돼요', '🤫 재미있으니 더 해요'],
    why: '친구의 "싫어"도 존중해요. 장난도 상대가 싫으면 멈춰요.',
  },
  {
    scene: '🩲💎',
    title: '속옷으로 가리는 곳은 어떤 곳일까요?',
    right: '💎 함부로 보거나 만지면 안 되는 소중한 곳',
    wrong: ['🙆 아무나 만져도 되는 곳', '😆 장난쳐도 되는 곳'],
    why: '내 몸의 소중한 곳은 내가 지켜요. 친구의 몸도 소중히 여겨요.',
  },
  {
    scene: '😣💭',
    title: '힘든 일이 있을 때 도움을 청할 수 있는 사람은?',
    right: '👨‍👩‍👧 부모님과 선생님',
    wrong: ['🕴️ 처음 보는 사람', '🙅 아무도 없어요'],
    why: '부모님, 선생님처럼 믿을 수 있는 어른에게 언제든 말해요.',
  },
];

const PLAN = ['stop', 'secret', 'spot', 'choice', 'secret', 'stop', 'choice', 'secret', 'choice', 'stop'];

function Stop({ scene, onDone, miss }) {
  const order = useMemo(() => shuffle(STEPS), []);
  const [done, setDone] = useState(0);
  const tap = (text, e) => {
    if (text !== STEPS[done][1]) {
      miss(`순서를 기억해요! 싫어요 → 피해요 → 알려요. 지금은 '${STEPS[done][1]}' 차례예요.`);
      return;
    }
    playClick();
    const n = done + 1;
    setDone(n);
    if (n === STEPS.length) onDone(e.currentTarget);
  };
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3">
      <motion.div animate={{ x: done ? 40 * done : [0, -6, 0] }} transition={done ? { type: 'spring' } : { duration: 1, repeat: Infinity }} className="text-7xl">
        {scene[0]}
      </motion.div>
      <div className="flex gap-2 text-sm font-black">
        {STEPS.map(([icon, text], i) => (
          <span key={text} className={`rounded-full border-2 border-slate-900 px-2 py-0.5 ${i < done ? 'bg-lime-300' : 'bg-white/70 text-slate-400'}`}>
            {i + 1}. {icon}
          </span>
        ))}
      </div>
      <div className="grid gap-2 md:grid-cols-3 w-full max-w-3xl">
        {order.map(([icon, text]) => {
          const isDone = STEPS.findIndex((s) => s[1] === text) < done;
          return (
            <button
              key={text}
              type="button"
              disabled={isDone}
              onClick={(e) => tap(text, e)}
              className={`mario-btn min-h-[72px] rounded-2xl flex items-center justify-center gap-2 font-game text-lg md:text-xl cursor-pointer ${isDone ? 'bg-lime-200 opacity-60' : 'bg-white'}`}
            >
              <span className="text-3xl">{isDone ? '✅' : icon}</span> {text}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Spot({ onHit, onDone, miss }) {
  const cards = useMemo(() => shuffle([...sample(PLAY.filter((p) => p[2]), 3), ...sample(PLAY.filter((p) => !p[2]), 3)]), []);
  const [found, setFound] = useState([]);
  const tap = (c, e) => {
    if (found.includes(c[1])) return;
    if (!c[2]) {
      miss(`'${c[1]}'는 친구를 아끼는 좋은 행동이에요!`);
      return;
    }
    const n = [...found, c[1]];
    setFound(n);
    onHit(e.currentTarget, `'${c[1]}'는 괴롭힘이에요. 멈춰!`);
    if (n.length === 3) onDone();
  };
  return (
    <div className="h-full grid grid-cols-2 md:grid-cols-3 gap-2 content-center">
      {cards.map((c) => {
        const got = found.includes(c[1]);
        return (
          <motion.button
            key={c[1]}
            type="button"
            onClick={(e) => tap(c, e)}
            animate={got ? { scale: [1, 1.08, 1] } : {}}
            className={`mario-btn relative min-h-[88px] rounded-2xl p-2 flex flex-col items-center justify-center gap-1 cursor-pointer ${got ? 'bg-red-200' : 'bg-white'}`}
          >
            <span className="text-4xl">{c[0]}</span>
            <span className="text-sm md:text-base font-black leading-tight text-center">{c[1]}</span>
            {got && <span className="absolute top-1 right-2 text-2xl">🚨</span>}
          </motion.button>
        );
      })}
    </div>
  );
}

function SafeGame({ api }) {
  const later = useLater();
  const stops = useMemo(() => shuffle(STOPS), []);
  const secrets = useMemo(() => shuffle(SECRETS), []);
  const choices = useMemo(() => shuffle(CHOICES), []);
  const [step, setStep] = useState(0);
  const [idx, setIdx] = useState({ stop: 0, secret: 0, choice: 0, spot: 0 });
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [shield, setShield] = useState(0);
  const kind = PLAN[step % PLAN.length];
  const stop = stops[idx.stop % stops.length];
  const secret = secrets[idx.secret % secrets.length];
  const choice = choices[idx.choice % choices.length];
  const choiceOpts = useMemo(() => shuffle([choice.right, ...choice.wrong]), [choice]);

  const next = () => {
    setIdx((x) => ({ ...x, [kind]: x[kind] + 1 }));
    setStep((s) => s + 1);
    setBad([]);
    setBusy(false);
  };
  const hitOnce = (el, text) => {
    playUpgrade();
    setShield((s) => s + 1);
    api.hit(el, text);
  };
  const win = (el, text, ms = 1500) => {
    setBusy(true);
    hitOnce(el, text);
    later(next, ms);
  };
  const sortSecret = (side, e) => {
    if (busy) return;
    if (side !== secret[2]) {
      api.miss(secret[2] === 'tell' ? '나를 불편하게 하는 비밀은 꼭 믿는 어른에게 말해요!' : '기분 좋은 깜짝 비밀은 지켜도 괜찮아요.');
      return;
    }
    win(e.currentTarget, secret[2] === 'tell' ? '맞아요! 불편한 비밀은 꼭 말해요.' : `${josa(secret[1], '은/는')} 지켜도 되는 깜짝 비밀이에요.`, 1200);
  };
  const pickChoice = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== choice.right) {
      setBad((b) => [...b, o]);
      api.miss('다시 생각해 봐요. 나와 친구를 지키는 방법은?');
      return;
    }
    win(e.currentTarget, choice.why, 1900);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-indigo-100 to-sky-100">
      <div className="flex items-center gap-2">
        <motion.span key={shield} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="text-3xl">
          🛡️
        </motion.span>
        <div className="flex-1 h-3 rounded-full border-2 border-slate-900 bg-white overflow-hidden">
          <div className="h-full bg-gradient-to-r from-indigo-400 to-sky-400 transition-[width]" style={{ width: `${Math.min(100, (shield / 12) * 100)}%` }} />
        </div>
        <span className="text-sm font-black text-indigo-900">지킴이 방패</span>
      </div>
      <Prompt sub={kind === 'stop' ? '싫어요 → 피해요 → 알려요!' : kind === 'spot' ? '괴롭힘 3개를 찾아 눌러요' : undefined}>
        {kind === 'stop' && stop[1]}
        {kind === 'secret' && '이 비밀은 지켜도 될까요?'}
        {kind === 'spot' && '🎠 놀이터에서 괴롭힘을 찾아요!'}
        {kind === 'choice' && choice.title}
      </Prompt>
      <div className="relative flex-1 min-h-0">
        {kind === 'stop' && <Stop key={step} scene={stop} onDone={(el) => win(el, '싫어요, 피해요, 알려요! 내 몸은 내가 지켜요.')} miss={api.miss} />}
        {kind === 'spot' && (
          <Spot
            key={step}
            onHit={hitOnce}
            onDone={() => {
              setBusy(true);
              later(next, 1500);
            }}
            miss={api.miss}
          />
        )}
        {kind === 'secret' && (
          <div className="h-full flex items-center justify-center">
            <motion.div
              key={idx.secret}
              initial={{ rotateY: 90 }}
              animate={{ rotateY: 0 }}
              className="rounded-3xl border-[4px] border-slate-900 bg-white px-6 py-5 flex flex-col items-center gap-2 shadow-[0_6px_0_#0f172a] max-w-md text-center"
            >
              <span className="text-7xl">{secret[0]}</span>
              <span className="font-game text-xl md:text-2xl text-slate-950">{secret[1]}</span>
            </motion.div>
          </div>
        )}
        {kind === 'choice' && <div className="h-full flex items-center justify-center text-8xl">{choice.scene}</div>}
      </div>
      {kind === 'secret' && (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={(e) => sortSecret('ok', e)} className="mario-btn min-h-[72px] rounded-2xl bg-amber-200 font-game text-xl md:text-2xl cursor-pointer">
            🎁 지켜도 돼요
          </button>
          <button type="button" onClick={(e) => sortSecret('tell', e)} className="mario-btn min-h-[72px] rounded-2xl bg-red-300 font-game text-xl md:text-2xl cursor-pointer">
            📣 꼭 어른에게 말해요
          </button>
        </div>
      )}
      {kind === 'choice' && <OptionGrid opts={choiceOpts} bad={bad} onPick={pickChoice} />}
    </div>
  );
}

export const game = {
  hero: '🛡️',
  story: '내 몸은 내가 지켜요! "싫어요, 피해요, 알려요" 약속을 연습하고, 괴롭힘을 찾아 멈추게 해요.',
  howTo: [
    ['🙅', '싫어요 → 피해요 → 알려요'],
    ['🤫', '말해야 하는 비밀 찾기'],
    ['🚨', '괴롭힘 찾아 멈춰!'],
  ],
  goal: 12,
  Game: SafeGame,
};

export default function SafeMe(props) {
  return <ArcadeShell {...props} game={game} />;
}
