import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, TimerBar, josa, sample, shuffle, useCountdown, useLater } from '../kit';
import { Flag } from '../../quest/visuals';
import { playClick } from '../../../utils/sound';

/* 5-2 세계 인사 대회 — friends from around the world walk up: greet each in
   their own language before they pass, guess countries from a greeting, and
   learn special ways of saying hello. */

const HELLO = [
  ['미국', '헬로 (Hello)', 'us'],
  ['중국', '니하오', 'cn'],
  ['일본', '곤니치와', 'jp'],
  ['프랑스', '봉주르', 'fr'],
  ['베트남', '신짜오', 'vn'],
  ['독일', '구텐 탁', 'de'],
  ['이탈리아', '차오', 'it'],
];

const SPECIALS = [
  { scene: '🙏', title: '인도에서 두 손을 가슴 앞에 모으며 하는 인사말은?', right: '🙏 나마스테', wrong: ['👋 봉주르', '👋 니하오'], why: '인도에서는 두 손을 모으고 "나마스테" 하고 인사해요.' },
  { scene: '👃🤝', title: '뉴질랜드 마오리족의 전통 인사 "홍이"는 어떻게 할까요?', right: '👃 서로 코와 이마를 맞대요', wrong: ['🙇 허리를 깊이 숙여요', '👏 손뼉을 세 번 쳐요'], why: '마오리족은 서로 코와 이마를 맞대며 반갑게 인사해요.' },
  { scene: '🙇', title: '우리나라에서 웃어른께 하는 인사는?', right: '🙇 허리를 숙여 공손하게 인사해요', wrong: ['✌️ 손가락으로 브이 해요', '👉 손가락으로 가리켜요'], why: '우리나라는 웃어른께 허리를 숙여 인사해요.' },
  { scene: '🧧', title: '설날에 웃어른께 큰절을 올리는 우리나라 인사는?', right: '🙇 세배', wrong: ['🎃 핼러윈', '🎄 캐럴'], why: '설날에는 웃어른께 세배를 하고 덕담을 들어요.' },
  { scene: '🤝🌏', title: '나라마다 인사하는 방법이 달라요. 어떻게 생각할까요?', right: '🤝 서로 다른 문화를 존중해요', wrong: ['😆 이상하다고 놀려요', '🙅 우리 방법만 맞아요'], why: '문화는 다를 뿐 틀린 게 아니에요. 서로 존중해요.' },
  { scene: '🎁😊', title: '"고맙습니다"를 영어로 하면?', right: '🙏 땡큐 (Thank you)', wrong: ['👋 굿바이 (Goodbye)', '🌙 굿나잇 (Good night)'], why: '영어로 고마울 때는 "땡큐!"라고 해요.' },
];

const PLAN = ['greet', 'guess', 'greet', 'special', 'guess', 'greet', 'special', 'guess', 'greet', 'special', 'guess', 'special'];
const WALK = 12;
const KIDS = ['🧒', '👧', '👦', '🧑'];

function makeRound(kind, a) {
  const rest = sample(HELLO.filter((h) => h !== a), kind === 'greet' ? 3 : 2);
  return { a, opts: shuffle([a, ...rest]), kid: KIDS[Math.floor(Math.random() * KIDS.length)] };
}

function HelloGame({ api }) {
  const later = useLater();
  const specials = useMemo(() => shuffle(SPECIALS), []);
  const [step, setStep] = useState(0);
  const deck = useMemo(() => shuffle(HELLO), []);
  const [round, setRound] = useState(() => makeRound(PLAN[0], deck[0]));
  const [si, setSi] = useState(0);
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [waved, setWaved] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const kind = PLAN[step % PLAN.length];
  const sp = specials[si % specials.length];
  const spOpts = useMemo(() => shuffle([sp.right, ...sp.wrong]), [sp]);

  const next = () => {
    const ns = step + 1;
    if (kind === 'special') setSi((x) => x + 1);
    setStep(ns);
    setRound(makeRound(PLAN[ns % PLAN.length], deck[ns % deck.length]));
    setBad([]);
    setBusy(false);
    setWaved(false);
  };

  const left = useCountdown(WALK, {
    roundKey: `${step}-${attempt}`,
    running: kind === 'greet' && !busy,
    onExpire: () => {
      api.miss(`친구가 지나가 버렸어요! ${round.a[0]}에서는 "${round.a[1]}" 하고 인사해요.`);
      setAttempt((a) => a + 1);
    },
  });

  const greet = (g, e) => {
    if (busy || bad.includes(g)) return;
    playClick();
    if (g !== round.a[1]) {
      setBad((b) => [...b, g]);
      api.miss(`그건 ${HELLO.find((h) => h[1] === g)[0]}의 인사말이에요!`);
      return;
    }
    setBusy(true);
    setWaved(true);
    api.hit(e.currentTarget, `"${g}!" ${round.a[0]} 친구가 활짝 웃어요.`);
    later(next, 1500);
  };

  const guess = (code, e) => {
    if (busy || bad.includes(code)) return;
    playClick();
    if (code !== round.a[2]) {
      setBad((b) => [...b, code]);
      api.miss(`그 나라에서는 "${round.a[1]}" 하고 인사하지 않아요.`);
      return;
    }
    setBusy(true);
    setWaved(true);
    api.hit(e.currentTarget, `"${round.a[1]}" 하고 인사하는 나라는 ${josa(round.a[0], '이에요/예요')}!`);
    later(next, 1500);
  };

  const pickSpecial = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== sp.right) {
      setBad((b) => [...b, o]);
      api.miss('다시 생각해 봐요!');
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, sp.why);
    later(next, 1900);
  };

  const walkPct = kind === 'greet' ? (left / WALK) * 70 + 10 : 45;
  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-violet-200 via-pink-100 to-amber-50">
      <Prompt sub={kind === 'greet' ? '지나가기 전에 인사해요!' : kind === 'guess' ? '어느 나라 친구일까요? 국기를 눌러요' : '🌏 세계의 인사 문화'}>
        {kind === 'greet' && `${round.a[0]} 친구에게 그 나라 말로 인사해요!`}
        {kind === 'guess' && `"${round.a[1]}!" 하고 인사한 친구는?`}
        {kind === 'special' && sp.title}
      </Prompt>
      {kind === 'greet' && <TimerBar left={left} total={WALK} />}

      <div className="relative flex-1 min-h-0 overflow-hidden rounded-2xl border-[3px] border-slate-900 bg-gradient-to-b from-sky-100 to-lime-100">
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-[repeating-linear-gradient(90deg,#fde68a_0_40px,#fcd34d_40px_80px)] border-t-[3px] border-slate-900" />
        {kind !== 'special' ? (
          <motion.div
            key={`${step}-${attempt}`}
            className="absolute bottom-[18%] flex flex-col items-center"
            style={{ left: `${walkPct}%` }}
            animate={waved ? { y: [0, -24, 0] } : { y: [0, -4, 0] }}
            transition={waved ? { duration: 0.5 } : { duration: 0.5, repeat: Infinity }}
          >
            {kind === 'guess' && (
              <div className="mb-1 rounded-2xl border-[3px] border-slate-900 bg-white px-3 py-1 font-game text-xl">{round.a[1]}!</div>
            )}
            {kind === 'greet' && <div className="w-16 mb-1"><Flag code={round.a[2]} size="sm" /></div>}
            <span className="text-7xl">{waved ? '😄' : round.kid}</span>
          </motion.div>
        ) : (
          <div className="h-full flex items-center justify-center text-8xl">{sp.scene}</div>
        )}
        <span className="absolute left-3 bottom-[18%] text-6xl">{waved ? '🙋' : '🧒'}</span>
      </div>

      {kind === 'greet' && <OptionGrid opts={round.opts.map((h) => h[1])} bad={bad} onPick={greet} cols={4} big />}
      {kind === 'guess' && (
        <div className="grid grid-cols-3 gap-3">
          {round.opts.map((h) => (
            <button
              key={h[2]}
              type="button"
              onClick={(e) => guess(h[2], e)}
              className={`mario-btn rounded-2xl bg-white p-2 flex flex-col items-center gap-1 cursor-pointer ${bad.includes(h[2]) ? 'opacity-30' : ''}`}
            >
              <Flag code={h[2]} size="sm" />
              <span className="font-black">{h[0]}</span>
            </button>
          ))}
        </div>
      )}
      {kind === 'special' && <OptionGrid opts={spOpts} bad={bad} onPick={pickSpecial} />}
    </div>
  );
}

export const game = {
  hero: '👋',
  story: '세계 인사 대회가 열렸어요! 세계 친구들이 지나가기 전에 그 나라 말로 인사하고, 나라마다 다른 인사 문화도 알아봐요.',
  howTo: [
    ['🏳️', '친구의 국기를 봐요'],
    ['👋', '그 나라 말로 인사!'],
    ['🙏', '여러 인사 문화 알기'],
  ],
  goal: PLAN.length,
  Game: HelloGame,
};

export default function HelloRelay(props) {
  return <ArcadeShell {...props} game={game} />;
}
