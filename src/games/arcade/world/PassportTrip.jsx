import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, sample, shuffle, useLater } from '../kit';
import { FLAG_COUNTRY, Flag } from '../../quest/visuals';
import { playClack, playWhoosh } from '../../../utils/sound';

/* 5-1 가고 싶은 나라 여행 — fly from country to country; at each airport read
   the flag (or find it) to earn a passport stamp. Travel-know-how quizzes
   come up on the plane. */

const CODES = Object.keys(FLAG_COUNTRY);

const ONBOARD = [
  {
    title: '다른 나라에 갈 때 꼭 챙겨야 하는 신분증은?',
    right: '🛂 여권',
    wrong: ['🎫 영화표', '📒 일기장'],
    why: '여권은 다른 나라에 들어갈 때 내가 누구인지 알려 주는 증명서예요.',
  },
  {
    title: '비행기를 타고 다른 나라로 가려면 어디로 갈까요?',
    right: '✈️ 공항',
    wrong: ['🚉 지하철역', '⛽ 주유소'],
    why: '공항에서 비행기를 타고 세계 여러 나라로 갈 수 있어요.',
  },
  {
    title: '우리나라가 있는 대륙은?',
    right: '🌏 아시아',
    wrong: ['🌍 아프리카', '🌎 남아메리카'],
    why: '대한민국은 아시아 대륙의 동쪽에 있어요. 일본, 중국, 베트남도 아시아예요.',
  },
  {
    title: '창밖으로 보이는 지구! 가장 넓게 보이는 파란색은?',
    right: '🌊 바다',
    wrong: ['🏜️ 사막', '🏔️ 높은 산'],
    why: '지구 겉면은 바다가 땅보다 훨씬 넓어요.',
  },
  {
    title: '태극기 가운데의 빨강·파랑 동그라미 무늬는?',
    right: '☯️ 태극 문양',
    wrong: ['⭐ 별 무늬', '🍁 단풍잎'],
    why: '가운데는 태극 문양, 네 귀퉁이에는 건·곤·감·리 4괘가 있어요.',
  },
  {
    title: '캐나다 국기 가운데에 그려진 것은?',
    right: '🍁 단풍잎',
    wrong: ['⭐ 별', '🌙 달'],
    why: '캐나다 국기에는 빨간 단풍잎이 있어요.',
  },
];

// A = name the flag, F = find the flag, Q = onboard quiz
const PLAN = ['A', 'F', 'Q', 'A', 'F', 'Q', 'A', 'F', 'Q', 'A', 'F', 'Q'];

function makeStop(kind, code) {
  const others = sample(CODES.filter((c) => c !== code), 3);
  return { kind, code, opts: shuffle([code, ...others]) };
}

function TripGame({ api }) {
  const later = useLater();
  const quizzes = useMemo(() => shuffle(ONBOARD), []);
  const [step, setStep] = useState(0);
  const deck = useMemo(() => shuffle(CODES), []);
  const [stop, setStop] = useState(() => makeStop(PLAN[0], deck[0]));
  const [qi, setQi] = useState(0);
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [stamps, setStamps] = useState([]);
  const [flying, setFlying] = useState(false);
  const kind = PLAN[step % PLAN.length];
  const quiz = quizzes[qi % quizzes.length];
  const quizOpts = useMemo(() => shuffle([quiz.right, ...quiz.wrong]), [quiz]);

  const next = () => {
    const ns = step + 1;
    const nk = PLAN[ns % PLAN.length];
    if (kind === 'Q') setQi((x) => x + 1);
    setFlying(true);
    playWhoosh();
    later(() => {
      setStep(ns);
      if (nk !== 'Q') setStop(makeStop(nk, deck[(stamps.length + 1) % deck.length]));
      setBad([]);
      setBusy(false);
      setFlying(false);
    }, 900);
  };

  const stamp = (el, text) => {
    setBusy(true);
    playClack();
    setStamps((s) => [...s, stop.code]);
    api.hit(el, text);
    later(next, 1300);
  };

  const pickName = (code, e) => {
    if (busy || bad.includes(code)) return;
    if (code !== stop.code) {
      setBad((b) => [...b, code]);
      api.miss(`그건 ${FLAG_COUNTRY[code]} 국기가 아니에요. 색깔과 무늬를 잘 봐요!`);
      return;
    }
    stamp(e.currentTarget, `${FLAG_COUNTRY[code]} 도착! 여권에 쾅!`);
  };

  const pickQuiz = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== quiz.right) {
      setBad((b) => [...b, o]);
      api.miss('음… 다시 생각해 봐요!');
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, quiz.why);
    later(next, 1900);
  };

  const country = FLAG_COUNTRY[stop.code];
  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-sky-300 via-sky-100 to-white overflow-hidden">
      {/* passport strip */}
      <div className="flex items-center gap-1.5 rounded-xl border-[3px] border-slate-900 bg-[#1e3a8a] px-2 py-1 overflow-x-auto">
        <span className="text-xs font-black text-amber-200 whitespace-nowrap">🛂 여권 도장</span>
        {stamps.map((c, i) => (
          <motion.div key={i} initial={{ scale: 2.2, rotate: -25 }} animate={{ scale: 1, rotate: -8 }} className="shrink-0 w-10 rounded border-2 border-red-400 bg-white p-0.5">
            <Flag code={c} size="sm" />
          </motion.div>
        ))}
      </div>

      <Prompt sub={kind === 'Q' ? '✈️ 비행기 안 퀴즈' : `🛬 ${stamps.length + 1}번째 공항`}>
        {kind === 'A' && '도착한 나라의 국기예요. 어느 나라일까요?'}
        {kind === 'F' && `${country}의 국기를 찾아 눌러요!`}
        {kind === 'Q' && quiz.title}
      </Prompt>

      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        <AnimatePresence>
          {flying && (
            <motion.div
              initial={{ x: '-60vw', y: 30, rotate: -10 }}
              animate={{ x: '60vw', y: -30, rotate: 5 }}
              transition={{ duration: 0.9, ease: 'easeIn' }}
              className="absolute text-7xl z-10"
            >
              ✈️
            </motion.div>
          )}
        </AnimatePresence>
        {!flying && kind === 'A' && (
          <motion.div key={step} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-sm">
            <Flag code={stop.code} />
          </motion.div>
        )}
        {!flying && kind === 'F' && (
          <div className="grid grid-cols-2 gap-3 w-full max-w-xl">
            {stop.opts.map((c) => (
              <motion.button
                key={c}
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={(e) => pickName(c, e)}
                className={`mario-btn rounded-2xl p-2 bg-white flex items-center justify-center cursor-pointer ${bad.includes(c) ? 'opacity-30' : ''}`}
              >
                <Flag code={c} size="sm" />
              </motion.button>
            ))}
          </div>
        )}
        {!flying && kind === 'Q' && (
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }} className="text-8xl">
            🛫
          </motion.div>
        )}
      </div>

      {kind === 'A' && !flying && (
        <OptionGrid opts={stop.opts.map((c) => FLAG_COUNTRY[c])} bad={bad.map((c) => FLAG_COUNTRY[c])} onPick={(name, e) => pickName(CODES.find((c) => FLAG_COUNTRY[c] === name), e)} cols={4} big />
      )}
      {kind === 'Q' && !flying && <OptionGrid opts={quizOpts} bad={bad} onPick={pickQuiz} />}
    </div>
  );
}

export const game = {
  hero: '🧳',
  story: '여권을 챙겨 세계 여행을 떠나요! 비행기를 타고 나라마다 내려서 국기를 알아맞히고 여권에 도장을 모아요.',
  howTo: [
    ['🛬', '공항에 내려요'],
    ['🏳️', '국기로 나라 맞히기'],
    ['🛂', '여권에 도장 쾅!'],
  ],
  goal: PLAN.length,
  Game: TripGame,
};

export default function PassportTrip(props) {
  return <ArcadeShell {...props} game={game} />;
}
