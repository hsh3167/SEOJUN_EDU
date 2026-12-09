import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, josa, shuffle, useFrame, useLater } from '../kit';
import { playClick, playUpgrade } from '../../../utils/sound';

/* 3-2 마음 날씨 방송국 — read faces and situations as mood weather, calm an
   angry storm with deep breaths, and say feelings with kind words. */

const MOODS = [
  ['기뻐요', '☀️', '#FDE047'],
  ['슬퍼요', '🌧️', '#93C5FD'],
  ['화나요', '⛈️', '#FCA5A5'],
  ['걱정돼요', '🌫️', '#CBD5E1'],
  ['설레요', '🌈', '#F9A8D4'],
];

const FACES = [
  ['😄', '기뻐요', '입꼬리가 올라가고 눈이 웃고 있어요'],
  ['😆', '기뻐요', '활짝 웃고 있어요'],
  ['😭', '슬퍼요', '눈물이 흐르고 있어요'],
  ['😢', '슬퍼요', '눈물 한 방울이 맺혔어요'],
  ['😡', '화나요', '얼굴이 빨개지고 눈썹을 찡그렸어요'],
  ['😠', '화나요', '눈썹이 뾰족하게 올라갔어요'],
  ['😟', '걱정돼요', '눈썹이 내려가고 입을 꾹 다물었어요'],
  ['😰', '걱정돼요', '식은땀이 나고 눈썹이 처졌어요'],
  ['🤩', '설레요', '눈이 별처럼 반짝여요'],
];

const SITUATIONS = [
  ['🎒', '내일 기다리던 소풍을 가요!', '설레요'],
  ['🎁', '생일에 갖고 싶던 선물을 받았어요!', '기뻐요'],
  ['🧸💔', '아끼던 인형이 찢어졌어요.', '슬퍼요'],
  ['🧍‍♂️🧍', '줄을 서 있는데 친구가 새치기를 했어요.', '화나요'],
  ['🐶🤒', '우리 강아지가 아파서 밥을 안 먹어요.', '걱정돼요'],
  ['📝', '내일 처음 보는 받아쓰기 시험이 있어요.', '걱정돼요'],
  ['👵🚚', '할머니가 먼 곳으로 이사 가셨어요.', '슬퍼요'],
  ['🏅', '달리기 대회에서 1등을 했어요!', '기뻐요'],
  ['🎢', '내일 처음으로 놀이공원에 가요!', '설레요'],
  ['🏰💥', '친구가 내 블록 성을 일부러 무너뜨렸어요.', '화나요'],
];

const TALKS = [
  {
    scene: '🧒💥🧒',
    title: '친구가 나를 밀었어요. 내 마음을 바르게 말해요!',
    right: '"네가 밀어서 나는 속상했어."',
    wrong: ['"너 바보야!"', '(말없이 같이 밀어요)'],
    why: '"나는 ~해서 ~한 마음이야" 하고 말하면 친구도 내 마음을 알 수 있어요.',
  },
  {
    scene: '🧒😢',
    title: '친구가 혼자 울고 있어요. 뭐라고 할까요?',
    right: '"괜찮아? 무슨 일 있어?"',
    wrong: ['(못 본 척 지나가요)', '"울보래요~"'],
    why: '다른 사람의 마음을 살피고 다정하게 물어봐 주는 게 히어로예요.',
  },
  {
    scene: '😔💭',
    title: '슬픈 마음이 들 때는 어떻게 하면 좋을까요?',
    right: '믿는 어른이나 친구에게 이야기해요',
    wrong: ['꾹 참고 아무에게도 말하지 않아요', '다른 친구에게 화풀이해요'],
    why: '마음을 이야기하면 슬픔이 줄어들고 도움을 받을 수 있어요.',
  },
  {
    scene: '🎨👏',
    title: '친구가 내 그림을 칭찬해 줬어요. 뭐라고 할까요?',
    right: '"고마워! 네 그림도 멋져."',
    wrong: ['"당연하지, 흥!"', '(대답하지 않아요)'],
    why: '고마운 마음도 말로 표현하면 둘 다 기분이 좋아져요.',
  },
];

const PLAN = ['face', 'situation', 'face', 'talk', 'breath', 'situation', 'face', 'talk', 'situation', 'breath', 'face', 'situation', 'talk', 'face'];
const BREATHS = 3;
const FILL_SECS = 2.4;

function Breather({ onDone, say }) {
  const [fill, setFill] = useState(0);
  const [count, setCount] = useState(0);
  const holdRef = useRef(null); // start time while holding
  const releaseRef = useRef(null); // { at, from } while breathing out
  const doneRef = useRef(false);

  useFrame(() => {
    const now = performance.now();
    if (holdRef.current !== null) {
      setFill(Math.min(1, (now - holdRef.current) / 1000 / FILL_SECS));
    } else if (releaseRef.current) {
      const { at, from } = releaseRef.current;
      const f = Math.max(0, from - (now - at) / 1000 / 1.6);
      setFill(f);
      if (f === 0) releaseRef.current = null;
    }
  });

  const down = () => {
    if (doneRef.current || releaseRef.current) return;
    holdRef.current = performance.now() - fill * FILL_SECS * 1000;
  };
  const up = (e) => {
    if (holdRef.current === null) return;
    const f = Math.min(1, (performance.now() - holdRef.current) / 1000 / FILL_SECS);
    holdRef.current = null;
    releaseRef.current = { at: performance.now(), from: f };
    if (f < 0.85) {
      say('조금 더 길~게 숨을 들이마셔 봐요!', 'info');
      return;
    }
    playUpgrade();
    const n = count + 1;
    setCount(n);
    if (n >= BREATHS) {
      doneRef.current = true;
      onDone(e.currentTarget);
    } else {
      say(`후~ ${n}번! 마음 날씨가 조금씩 맑아져요.`, 'info', { voice: false });
    }
  };

  const sky = ['⛈️', '🌧️', '⛅', '☀️'][count];
  return (
    <div className="h-full flex flex-col items-center justify-center gap-2">
      <div className="text-6xl">{sky}</div>
      <motion.div
        className="rounded-full border-[4px] border-slate-900 bg-gradient-to-b from-sky-200 to-sky-400 flex items-center justify-center font-game text-slate-900"
        style={{ width: `${90 + fill * 110}px`, height: `${90 + fill * 110}px` }}
      >
        {holdRef.current !== null ? '스읍~' : fill > 0 ? '후~' : '🎈'}
      </motion.div>
      <div className="flex gap-1">
        {Array.from({ length: BREATHS }, (_, i) => (
          <span key={i} className={`text-2xl ${i < count ? '' : 'opacity-30'}`}>
            🌬️
          </span>
        ))}
      </div>
      <button
        type="button"
        onPointerDown={down}
        onPointerUp={up}
        onPointerLeave={up}
        onContextMenu={(e) => e.preventDefault()}
        className="mario-btn select-none touch-none min-h-[72px] px-8 rounded-2xl bg-sky-300 font-game text-xl text-slate-950 cursor-pointer"
      >
        꾹 누르면 들이마시기 · 떼면 후~
      </button>
    </div>
  );
}

function MoodGame({ api }) {
  const later = useLater();
  const faces = useMemo(() => shuffle(FACES), []);
  const sits = useMemo(() => shuffle(SITUATIONS), []);
  const talks = useMemo(() => shuffle(TALKS), []);
  const [step, setStep] = useState(0);
  const [idx, setIdx] = useState({ face: 0, situation: 0, talk: 0, breath: 0 });
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [board, setBoard] = useState(null);

  const kind = PLAN[step % PLAN.length];
  const face = faces[idx.face % faces.length];
  const sit = sits[idx.situation % sits.length];
  const talk = talks[idx.talk % talks.length];
  const talkOpts = useMemo(() => shuffle([talk.right, ...talk.wrong]), [talk]);

  const next = () => {
    setIdx((x) => ({ ...x, [kind]: x[kind] + 1 }));
    setStep((s) => s + 1);
    setBad([]);
    setBusy(false);
    setBoard(null);
  };

  const pickMood = (mood, e) => {
    if (busy || bad.includes(mood)) return;
    playClick();
    const want = kind === 'face' ? face[1] : sit[2];
    if (mood !== want) {
      setBad((b) => [...b, mood]);
      api.miss(kind === 'face' ? `얼굴을 자세히 봐요. ${face[2]}.` : '내가 그 일을 겪는다면 어떤 마음일지 떠올려 봐요.');
      return;
    }
    setBusy(true);
    setBoard(MOODS.find((m) => m[0] === mood));
    api.hit(e.currentTarget, kind === 'face' ? `${face[2]}. ${mood}!` : `그럴 땐 ${mood}. 모든 마음은 소중해요.`);
    later(next, 1500);
  };

  const pickTalk = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== talk.right) {
      setBad((b) => [...b, o]);
      api.miss('그 말을 들으면 친구 마음은 어떨까요? 다시 골라요.');
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, talk.why);
    later(next, 1900);
  };

  const breathed = (el) => {
    setBusy(true);
    api.hit(el, '숨을 깊게 쉬었더니 화난 마음이 가라앉았어요!');
    later(next, 1500);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-pink-100 to-violet-100">
      <Prompt sub={kind === 'breath' ? '화가 날 땐 잠깐 멈추고 숨을 깊게!' : kind === 'talk' ? '마음을 말로 표현해요' : '📺 오늘의 마음 날씨는?'}>
        {kind === 'face' && '이 얼굴의 마음 날씨는?'}
        {kind === 'situation' && sit[1]}
        {kind === 'talk' && talk.title}
        {kind === 'breath' && '⛈️ 화가 많이 났어요! 숨 세 번으로 맑게!'}
      </Prompt>

      {/* TV */}
      <div className="relative flex-1 min-h-0 mx-auto w-full max-w-2xl rounded-3xl border-[5px] border-slate-900 bg-gradient-to-b from-sky-100 to-white overflow-hidden">
        <div className="absolute left-3 top-2 rounded-full bg-red-500 border-2 border-slate-900 px-2 text-xs font-black text-white">● ON AIR</div>
        {kind === 'breath' ? (
          <Breather key={step} onDone={breathed} say={api.say} />
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-2">
            <motion.div key={step} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="text-8xl md:text-9xl">
              {kind === 'face' ? face[0] : kind === 'situation' ? sit[0] : talk.scene}
            </motion.div>
            {board && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="rounded-2xl border-[3px] border-slate-900 px-4 py-1 font-game text-2xl"
                style={{ backgroundColor: board[2] }}
              >
                {board[1]} 마음 날씨: {board[0]}
              </motion.div>
            )}
          </div>
        )}
      </div>

      {(kind === 'face' || kind === 'situation') && (
        <div className="grid grid-cols-5 gap-2">
          {MOODS.map(([name, icon, color]) => (
            <button
              key={name}
              type="button"
              onClick={(e) => pickMood(name, e)}
              className={`mario-btn min-h-[76px] rounded-2xl flex flex-col items-center justify-center cursor-pointer ${bad.includes(name) ? 'opacity-40' : ''}`}
              style={{ backgroundColor: color }}
            >
              <span className="text-3xl">{icon}</span>
              <span className="text-sm md:text-base font-black text-slate-900">{name}</span>
            </button>
          ))}
        </div>
      )}
      {kind === 'talk' && <OptionGrid opts={talkOpts} bad={bad} onPick={pickTalk} />}
    </div>
  );
}

export const game = {
  hero: '🌦️',
  story: `마음 날씨 방송국이에요! 표정과 일을 보고 마음 날씨를 알려 주고, ${josa('화난 마음', '은/는')} 숨쉬기로 맑게 바꿔요.`,
  howTo: [
    ['📺', '마음 날씨 맞히기'],
    ['🌬️', '숨 깊게 쉬기'],
    ['💬', '마음을 말로 표현'],
  ],
  goal: 12,
  Game: MoodGame,
};

export default function MoodForecast(props) {
  return <ArcadeShell {...props} game={game} />;
}
