import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, josa, shuffle, useLater } from '../kit';
import { playClack, playClick, playUpgrade } from '../../../utils/sound';

/* 6-3 고려의 빛나는 보물 — a Goryeo treasure workshop: choose the mirror-image
   metal type so the page prints the right way, make an inlaid celadon step by
   step, and answer the curator's questions. */

const WORDS = ['직지', '고려', '청자', '활자', '보물', '나라'];

const CELADON = [
  ['🟫', '흙으로 그릇 모양 빚기'],
  ['🔪', '그릇에 학과 구름 무늬 파기'],
  ['⚪', '파낸 자리에 흰 흙·검은 흙 메우기'],
  ['🔥', '유약을 바르고 가마에 굽기'],
];

const QUIZ = [
  { scene: '👑', title: '고려를 세운 사람은?', right: '👑 왕건', wrong: ['👑 이성계', '🏹 주몽'], why: '왕건이 고려를 세웠어요.' },
  { scene: '🌏', title: '세계가 부르는 우리나라 이름 "코리아"는 어느 나라 이름에서 왔을까요?', right: '🏺 고려', wrong: ['🏹 고구려', '🐢 조선'], why: '고려 때 활발히 무역을 하면서 "코리아"라는 이름이 널리 알려졌어요.' },
  { scene: '🏺', title: '비취빛(맑은 푸른빛)으로 빛나는 고려의 도자기는?', right: '🏺 고려청자', wrong: ['🧴 플라스틱 병', '🥣 플라스틱 그릇'], why: '고려청자는 맑은 푸른빛이 아름다운 세계적인 보물이에요.' },
  { scene: '📜', title: '부처님 말씀을 나무판 8만여 장에 새긴 것은?', right: '📜 팔만대장경', wrong: ['📕 동의보감', '📘 훈민정음'], why: '팔만대장경은 해인사에 지금도 잘 보관되어 있어요.' },
  { scene: '🙏', title: '고려 사람들은 왜 팔만대장경을 만들었을까요?', right: '🙏 부처님의 힘으로 나라를 지키려고', wrong: ['🎮 놀이를 하려고', '🔥 땔감으로 쓰려고'], why: '몽골이 쳐들어왔을 때 나라를 지키려는 마음을 모아 만들었어요.' },
  { scene: '📗', title: '지금 남아 있는 금속 활자 책 가운데 가장 오래된 고려의 책은?', right: '📗 직지', wrong: ['📘 훈민정음 해례본', '📕 난중일기'], why: '직지는 지금 남아 있는 가장 오래된 금속 활자 책이에요.' },
  { scene: '🔩', title: '나무 대신 금속으로 활자를 만들면 무엇이 좋을까요?', right: '🔁 튼튼해서 여러 번 다시 쓸 수 있어요', wrong: ['🍫 먹을 수 있어요', '🎈 하늘을 날아요'], why: '금속 활자는 닳지 않아 여러 책을 찍는 데 다시 쓸 수 있어요.' },
];

const ERAS = ['🏔️ 고조선', '🏹 삼국 시대', '🏺 고려', '📜 조선'];

const PLAN = ['print', 'quiz', 'celadon', 'quiz', 'print', 'quiz', 'era', 'print', 'quiz', 'quiz', 'quiz', 'quiz'];

// particle only, so the word can sit inside quotes
const pp = (w, p) => josa(w, p).slice(w.length);

// the three ways a type block can be carved
const FLIPS = {
  mirror: { transform: 'scaleX(-1)' },
  plain: {},
  upside: { transform: 'scaleY(-1)' },
};

function TypeBlock({ word, flip, size = 'text-4xl' }) {
  return (
    <div className="rounded-xl border-[3px] border-slate-900 bg-gradient-to-b from-stone-400 to-stone-600 px-3 py-2 shadow-[inset_0_-4px_0_#44403c]">
      <span className={`block font-game ${size} text-stone-900`} style={FLIPS[flip]}>
        {word}
      </span>
    </div>
  );
}

function WorkshopGame({ api }) {
  const later = useLater();
  const words = useMemo(() => shuffle(WORDS), []);
  const quizzes = useMemo(() => shuffle(QUIZ), []);
  const [step, setStep] = useState(0);
  const [idx, setIdx] = useState({ print: 0, quiz: 0 });
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [printed, setPrinted] = useState(false);
  const [done, setDone] = useState(0);
  const kind = PLAN[step % PLAN.length];
  const word = words[idx.print % words.length];
  const quiz = quizzes[idx.quiz % quizzes.length];
  const flips = useMemo(() => shuffle(Object.keys(FLIPS)), [step]); // eslint-disable-line react-hooks/exhaustive-deps
  const opts = useMemo(() => shuffle([quiz.right, ...quiz.wrong]), [quiz]);
  const celTiles = useMemo(() => shuffle(CELADON), []);
  const eraTiles = useMemo(() => shuffle(ERAS), []);

  const next = () => {
    if (kind === 'print' || kind === 'quiz') setIdx((x) => ({ ...x, [kind]: x[kind] + 1 }));
    setStep((s) => s + 1);
    setBad([]);
    setBusy(false);
    setPrinted(false);
    setDone(0);
  };

  const press = (flip, e) => {
    if (busy || bad.includes(flip)) return;
    playClack();
    if (flip !== 'mirror') {
      setBad((b) => [...b, flip]);
      api.miss(flip === 'plain' ? '바르게 새기면 종이에는 거꾸로 찍혀요! 거울처럼 뒤집어 새겨요.' : '위아래가 뒤집혔어요. 좌우만 거울처럼 뒤집어요.');
      return;
    }
    setBusy(true);
    setPrinted(true);
    api.hit(e.currentTarget, `쾅! "${word}"${pp(word, '이/가')} 바르게 찍혔어요. 활자는 거울처럼 뒤집어 새겨요.`);
    later(next, 2000);
  };

  const orderTap = (list, t, e, finish) => {
    if (busy) return;
    if (t !== list[done]) {
      api.miss(`순서가 달라요. 다음은 '${list[done].slice(list[done].indexOf(' ') + 1)}'.`);
      return;
    }
    playClick();
    const n = done + 1;
    setDone(n);
    if (n === list.length) {
      setBusy(true);
      playUpgrade();
      api.hit(e.currentTarget, finish);
      later(next, 2100);
    }
  };

  const pick = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== quiz.right) {
      setBad((b) => [...b, o]);
      api.miss('보물 설명판을 다시 떠올려 봐요!');
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, quiz.why);
    later(next, 2000);
  };

  const steps = kind === 'celadon' ? CELADON.map((c) => `${c[0]} ${c[1]}`) : ERAS;
  const tiles = kind === 'celadon' ? celTiles.map((c) => `${c[0]} ${c[1]}`) : eraTiles;

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-teal-200 via-emerald-50 to-stone-100">
      <Prompt
        sub={kind === 'print' ? '🔩 금속 활자 인쇄소' : kind === 'celadon' ? '🏺 상감 청자 공방' : kind === 'era' ? '⏳ 역사 연표' : '🏛️ 보물 설명판'}
      >
        {kind === 'print' && `종이에 "${word}"${pp(word, '을/를')} 바르게 찍으려면 어떤 활자를 쓸까요?`}
        {kind === 'celadon' && '상감 청자를 만드는 순서대로 눌러요!'}
        {kind === 'era' && '나라가 생긴 순서대로 눌러요!'}
        {kind === 'quiz' && quiz.title}
      </Prompt>

      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {kind === 'print' && (
            <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-3">
              <motion.div
                animate={printed ? { scale: [0.8, 1.1, 1] } : {}}
                className="w-56 h-32 rounded-md border-[3px] border-slate-900 bg-[#fdf6e3] flex items-center justify-center shadow-[0_6px_0_#0f172a]"
              >
                <span className={`font-game text-6xl ${printed ? 'text-slate-900' : 'text-slate-200'}`}>{word}</span>
              </motion.div>
              <span className="text-sm font-black text-slate-600">📄 종이에 찍힐 모양</span>
            </motion.div>
          )}
          {(kind === 'celadon' || kind === 'era') && (
            <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl flex flex-col items-center gap-3">
              {kind === 'celadon' && (
                <motion.span
                  animate={{ filter: done >= 4 ? 'hue-rotate(0deg) saturate(1.4)' : `grayscale(${1 - done / 4})` }}
                  className="text-7xl"
                >
                  🏺
                </motion.span>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full">
                {tiles.map((t) => {
                  const n = steps.indexOf(t);
                  const ok = n < done;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={(e) =>
                        orderTap(steps, t, e, kind === 'celadon' ? '비취빛 상감 청자 완성! 무늬를 파고 다른 색 흙을 메우는 게 상감 기법이에요.' : '고조선 → 삼국 → 고려 → 조선 → 대한민국 순서예요.')
                      }
                      className={`mario-btn min-h-[56px] rounded-2xl px-3 text-left font-black cursor-pointer ${ok ? 'bg-lime-200' : 'bg-white'}`}
                    >
                      {ok ? `${n + 1}. ` : ''}
                      {t}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
          {kind === 'quiz' && (
            <motion.div key={step} initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="text-8xl">
              {quiz.scene}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {kind === 'print' && (
        <div className="grid grid-cols-3 gap-2">
          {flips.map((f) => (
            <button
              key={f}
              type="button"
              onClick={(e) => press(f, e)}
              className={`mario-btn rounded-2xl bg-white p-2 flex flex-col items-center gap-1 cursor-pointer ${bad.includes(f) ? 'opacity-30' : ''}`}
            >
              <TypeBlock word={word} flip={f} />
              <span className="text-xs font-black text-slate-500">활자 {['가', '나', '다'][flips.indexOf(f)]}</span>
            </button>
          ))}
        </div>
      )}
      {kind === 'quiz' && <OptionGrid opts={opts} bad={bad} onPick={pick} />}
    </div>
  );
}

export const game = {
  hero: '🏺',
  story: '고려의 보물 공방에 왔어요! 금속 활자로 책을 찍고, 상감 청자를 빚고, 팔만대장경과 직지의 비밀을 풀어요.',
  howTo: [
    ['🔩', '거울처럼 뒤집힌 활자 고르기'],
    ['🏺', '상감 청자 만들기'],
    ['📜', '고려의 보물 퀴즈'],
  ],
  goal: PLAN.length,
  Game: WorkshopGame,
};

export default function GoryeoWorkshop(props) {
  return <ArcadeShell {...props} game={game} />;
}
