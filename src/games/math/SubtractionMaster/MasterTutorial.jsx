import { useState } from 'react';
import { useSpeakTutorialStep } from '../../../utils/speech';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FastForward,
  Gamepad2,
  Lightbulb,
  Play,
  SearchCheck,
  ShieldAlert,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import { playBreak, playClick, playSuccess } from '../../../utils/sound';

const TOTAL_STEPS = 7; // 0..2: 수학 비법, 3..6: 게임 방법 (4단계)

/**
 * 2-Part Visual Tutorial for Stage 1-2 (세로셈 마스터):
 * Part 1 (Steps 1-3): Genuine Math Secrets (Right-to-left, 10-Frame 14-8, Reverse Check)
 * Part 2 (Steps 4-7): Detailed Visual & Motion Game Guide (minimal text)
 */
export default function MasterTutorial({ onSkip }) {
  const [step, setStep] = useState(0);
  useSpeakTutorialStep(step);
  const [compareRight, setCompareRight] = useState(false);
  const [tenFrameStep, setTenFrameStep] = useState(0);
  const [checkedReverse, setCheckedReverse] = useState(false);

  // Part 2 interactive states
  const [miniBorrow, setMiniBorrow] = useState(false);
  const [seqAnswers, setSeqAnswers] = useState({ o: null, t: null, h: null });

  const isGameSection = step >= 3;

  const handleNext = () => {
    if (step < TOTAL_STEPS - 1) {
      playClick();
      setStep((s) => s + 1);
    } else {
      playSuccess();
      onSkip();
    }
  };

  const nextSeqCol =
    seqAnswers.o === null
      ? 'ones'
      : seqAnswers.t === null
        ? 'tens'
        : seqAnswers.h === null
          ? 'hundreds'
          : 'done';

  return (
    <div data-tutorial className="mario-sky-bg fixed inset-0 z-30 h-[100dvh] w-screen overflow-hidden flex flex-col p-3 md:p-4 gap-2.5">
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between gap-2">
        <div className="hud-pill rounded-2xl bg-[#FFFDF5] px-4 py-1.5 flex items-center gap-2.5">
          <div
            className={`h-9 w-9 rounded-xl border-2 border-slate-900 flex items-center justify-center ${
              isGameSection ? 'bg-[#E52521] text-white' : 'bg-[#FBD000] text-slate-950'
            }`}
          >
            {isGameSection ? <Gamepad2 className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
          </div>
          <div>
            <div className="font-game text-base md:text-lg text-slate-950 leading-none">
              {isGameSection ? '2부 · 세로셈 게임 방법' : '1부 · 세로셈 수학 비법'}
            </div>
            <div className="text-[11px] font-bold text-slate-600 mt-0.5">
              {step + 1} / {TOTAL_STEPS}
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              setStep(0);
            }}
            className={`mario-btn min-w-[56px] min-h-[56px] px-4 rounded-2xl font-game text-sm flex items-center gap-1.5 cursor-pointer ${
              !isGameSection ? 'bg-[#FBD000] text-slate-950' : 'bg-white text-slate-700'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>1부. 수학 비법 (1~3)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              setStep(3);
            }}
            className={`mario-btn min-w-[56px] min-h-[56px] px-4 rounded-2xl font-game text-sm flex items-center gap-1.5 cursor-pointer ${
              isGameSection ? 'bg-[#22B14C] text-white' : 'bg-white text-slate-700'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>2부. 게임 방법 (4~7)</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            playClick();
            onSkip();
          }}
          className="mario-btn min-w-[56px] min-h-[56px] px-5 rounded-2xl bg-white hover:bg-amber-50 text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
        >
          <FastForward className="w-5 h-5 text-[#E52521]" />
          <span className="font-game text-base">건너뛰기 SKIP</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-h-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {/* 1. 수학 비법 1 */}
          {step === 0 && (
            <motion.div
              key="mt-1"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#38A3FF] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  수학 비법 1 · 계산 방향의 비밀 (352 - 178)
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  왜 꼭 1의 자리(오른쪽)부터 거꾸로 계산할까요?
                </h2>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-2 gap-4 items-center">
                <div
                  className={`h-full rounded-2xl border-[3px] border-slate-900 p-4 flex flex-col items-center justify-between ${
                    !compareRight ? 'bg-rose-50 ring-4 ring-rose-300' : 'bg-slate-50 opacity-75'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-game text-lg text-[#E52521]">
                    <XCircle className="w-5 h-5" />
                    <span>왼쪽(백의 자리)부터 하면?</span>
                  </div>
                  <div className="font-mono text-2xl font-black text-slate-800 text-center space-y-1">
                    <div>352 - 178</div>
                    <div className="text-rose-600 text-lg">
                      백: 3-1=<span className="line-through">2</span> ➔ 앗! 지우고 1로 고쳐야 해요!
                    </div>
                  </div>
                  <p className="text-xs font-bold text-rose-800 text-center">
                    뒤에서 빌려갈 때마다 앞 답을 계속 고쳐 써야 해요.
                  </p>
                </div>

                <div
                  className={`h-full rounded-2xl border-[3px] border-slate-900 p-4 flex flex-col items-center justify-between ${
                    compareRight ? 'bg-emerald-50 ring-4 ring-emerald-300' : 'bg-white'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-game text-lg text-[#16A34A]">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>오른쪽(1의 자리)부터 하면?</span>
                  </div>
                  <div className="font-mono text-lg font-black text-slate-900 text-center space-y-1">
                    <div>① 일: 12 - 8 = 4</div>
                    <div>② 십: 14 - 7 = 7</div>
                    <div className="text-[#16A34A]">③ 백: 2 - 1 = 1 ➔ 174 깔끔!</div>
                  </div>
                  <p className="text-xs font-bold text-emerald-900 text-center">
                    빌려온 뒤 한 번만 적으면 끝이라 실수가 줄어들어요!
                  </p>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setCompareRight((v) => !v);
                  }}
                  className="mario-btn min-w-[240px] min-h-[56px] px-6 rounded-2xl bg-[#FBD000] text-slate-950 font-black cursor-pointer"
                >
                  <span className="font-game text-lg">
                    {compareRight ? '왼쪽부터 했을 때 비교' : '오른쪽부터 계산해 보기! ✨'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 2. 수학 비법 2: 10상자 점판 */}
          {step === 1 && (
            <motion.div
              key="mt-2"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-4 md:p-5 flex flex-col justify-between gap-2"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#F59E0B] text-slate-950 border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  수학 비법 2 · 10상자(Ten-Frame) 그림 암산 (14 - 8)
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  10상자에서 8개를 먼저 빼고, 남은 2개 + 4개를 합치면 바로 6!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3">
                <div className="flex items-center gap-5">
                  <div className="rounded-2xl border-[3px] border-slate-900 bg-sky-100 p-3 shadow-[0_4px_0_#0f172a]">
                    <div className="text-center text-xs font-black text-sky-900 mb-1.5">
                      10상자 ({tenFrameStep === 0 ? '10개' : '8개 빼면 2개 남음!'})
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {Array.from({ length: 10 }).map((_, idx) => {
                        const crossedOut = tenFrameStep >= 1 && idx < 8;
                        return (
                          <motion.div
                            key={idx}
                            animate={crossedOut ? { scale: 0.78, opacity: 0.3 } : { scale: 1, opacity: 1 }}
                            className={`h-8 w-8 rounded-full border-2 border-slate-900 flex items-center justify-center text-xs font-black ${
                              crossedOut
                                ? 'bg-slate-300 text-slate-600'
                                : 'bg-[#FBD000] text-slate-950 shadow-sm'
                            }`}
                          >
                            {crossedOut ? '✕' : '●'}
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                  <span className="font-game text-3xl text-slate-950">+</span>

                  <div className="rounded-2xl border-[3px] border-slate-900 bg-emerald-100 p-3 shadow-[0_4px_0_#0f172a]">
                    <div className="text-center text-xs font-black text-emerald-900 mb-1.5">
                      남아 있던 4개
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {Array.from({ length: 4 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="h-8 w-8 rounded-full border-2 border-slate-900 bg-[#22B14C] text-white flex items-center justify-center text-xs font-black shadow-sm"
                        >
                          ●
                        </div>
                      ))}
                    </div>
                  </div>

                  {tenFrameStep === 2 && (
                    <motion.div
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="rounded-2xl border-[3px] border-slate-900 bg-[#E52521] text-white px-5 py-4 font-game text-3xl shadow-[0_4px_0_#0f172a]"
                    >
                      = 6!
                    </motion.div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap justify-center">
                  <span className="text-xs font-black text-slate-600">10의 짝꿍:</span>
                  {['9↔1', '8↔2', '7↔3', '6↔4', '5↔5'].map((pair) => (
                    <span
                      key={pair}
                      className="rounded-full bg-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black text-slate-900"
                    >
                      {pair}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playBreak();
                    setTenFrameStep((s) => (s === 0 ? 1 : s === 1 ? 2 : 0));
                  }}
                  className="mario-btn min-w-[240px] min-h-[56px] px-6 rounded-2xl bg-[#049CD8] text-white font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap className="w-5 h-5 text-[#FBD000] fill-[#FBD000]" />
                  <span className="font-game text-lg">
                    {tenFrameStep === 0
                      ? '1단계: 10상자에서 8개 빼기!'
                      : tenFrameStep === 1
                        ? '2단계: 남은 2개 + 4개 합치기!'
                        : '처음부터 다시 보기'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 3. 수학 비법 3: 거꾸로 덧셈 검산 */}
          {step === 2 && (
            <motion.div
              key="mt-3"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#22B14C] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  수학 비법 3 · 거꾸로 덧셈 검산 (354 - 168 = 186)
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  구한 답(186) + 뺀 수(168) = 원래 수(354)면 100점 확정!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
                <div className="grid grid-cols-3 gap-3 w-full max-w-2xl text-center">
                  <div className="rounded-2xl border-[3px] border-slate-900 bg-sky-100 p-3.5">
                    <div className="text-xs font-black text-sky-900">100의 자리 합</div>
                    <div className="font-game text-2xl text-slate-950 mt-1">
                      {checkedReverse ? '100 + 100 = 200' : '100 + 100'}
                    </div>
                  </div>
                  <div className="rounded-2xl border-[3px] border-slate-900 bg-amber-100 p-3.5">
                    <div className="text-xs font-black text-amber-900">10의 자리 합</div>
                    <div className="font-game text-2xl text-slate-950 mt-1">
                      {checkedReverse ? '80 + 60 = 140' : '80 + 60'}
                    </div>
                  </div>
                  <div className="rounded-2xl border-[3px] border-slate-900 bg-emerald-100 p-3.5">
                    <div className="text-xs font-black text-emerald-900">1의 자리 합</div>
                    <div className="font-game text-2xl text-slate-950 mt-1">
                      {checkedReverse ? '6 + 8 = 14' : '6 + 8'}
                    </div>
                  </div>
                </div>

                <div className="font-game text-2xl text-[#E52521]">
                  {checkedReverse
                    ? '200 + 140 + 14 = 354! 완벽한 100점 정답이에요!'
                    : '각 자리를 거꾸로 더해 보면 내가 맞았는지 스스로 확인할 수 있어요.'}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playSuccess();
                    setCheckedReverse((v) => !v);
                  }}
                  className="mario-btn min-w-[200px] min-h-[56px] px-5 rounded-2xl bg-[#FBD000] text-slate-950 font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <SearchCheck className="w-5 h-5" />
                  <span className="font-game text-lg">
                    {checkedReverse ? '다시 보기' : '검산 확인! 🔍'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 4. 게임 방법 1: 화면 구조 한눈에 보기 */}
          {step === 3 && (
            <motion.div
              key="mt-4"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-4 md:p-5 flex flex-col justify-between gap-2"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#E52521] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 1 · 세로셈 마스터 화면 보기
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  왼쪽 ① 반짝이는 칸을 보고, 오른쪽 ② 숫자 패드에서 정답을 꾹!
                </h2>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-2 gap-4 items-center">
                {/* Left Mini Chalkboard */}
                <div className="h-full rounded-2xl border-[3px] border-slate-900 bg-sky-50 p-4 flex flex-col items-center justify-between">
                  <span className="rounded-full bg-[#049CD8] text-white px-3 py-0.5 text-xs font-black">
                    ① 문제 칠판 (반짝이는 ? 칸!)
                  </span>
                  <div className="font-mono text-3xl font-black grid grid-cols-4 gap-x-2 text-center items-end">
                    <div />
                    <div>4</div>
                    <div>0</div>
                    <div className="bg-amber-200 rounded-lg px-1">2</div>
                    <div className="border-b-[3px] border-slate-900">-</div>
                    <div className="border-b-[3px] border-slate-900">1</div>
                    <div className="border-b-[3px] border-slate-900">5</div>
                    <div className="border-b-[3px] border-slate-900 bg-amber-200 rounded-t-lg px-1">
                      8
                    </div>
                    <div />
                    <div className="pt-1 text-slate-300">?</div>
                    <div className="pt-1 text-slate-300">?</div>
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className="mt-1 rounded-lg bg-[#FBD000] border-2 border-slate-900 text-[#E52521]"
                    >
                      ?
                    </motion.div>
                  </div>
                  <span className="text-xs font-black text-sky-900">오른쪽 1의 자리부터 시작!</span>
                </div>

                {/* Right Mini Keypad */}
                <div className="h-full rounded-2xl border-[3px] border-slate-900 bg-amber-50 p-4 flex flex-col items-center justify-between">
                  <span className="rounded-full bg-[#E52521] text-white px-3 py-0.5 text-xs font-black">
                    ② 대형 숫자 패드
                  </span>
                  <div className="grid grid-cols-3 gap-2 w-48">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                      <div
                        key={n}
                        className={`h-9 rounded-lg border-2 border-slate-900 flex items-center justify-center font-game text-lg ${
                          n === 4 ? 'bg-[#FBD000] ring-2 ring-[#E52521]' : 'bg-white'
                        }`}
                      >
                        {n}
                      </div>
                    ))}
                    <div className="h-9 rounded-lg border-2 border-slate-900 bg-[#049CD8] text-white flex items-center justify-center text-[10px] font-black">
                      받아내림
                    </div>
                    <div className="h-9 rounded-lg border-2 border-slate-900 bg-white flex items-center justify-center font-game text-lg">
                      0
                    </div>
                    <div className="h-9 rounded-lg border-2 border-slate-900 bg-[#FBD000] flex items-center justify-center text-[10px] font-black">
                      힌트
                    </div>
                  </div>
                  <span className="text-xs font-black text-amber-900">큰 버튼을 꾹 눌러 입력!</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* 5. 게임 방법 2: [받아내림 ↙] 연필 표시 모션 */}
          {step === 4 && (
            <motion.div
              key="mt-5"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-4 md:p-5 flex flex-col justify-between gap-2"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#049CD8] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 2 · [받아내림 ↙] 버튼으로 연필 표시하기
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  위 숫자가 작을 땐 먼저 [받아내림 ↙]을 눌러 빌려온 수를 적어요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 items-center">
                <div className="col-span-6 h-full rounded-2xl border-[3px] border-slate-900 bg-white p-4 flex flex-col items-center justify-center">
                  <div className="font-mono text-3xl font-black grid grid-cols-4 gap-x-2 text-center items-end">
                    <div className="h-9" />
                    <div className="h-9 text-base text-[#E52521]">{miniBorrow ? '3' : ''}</div>
                    <div className="h-9 text-base flex items-end justify-center gap-0.5">
                      {miniBorrow && (
                        <>
                          <span className="text-xs text-slate-400 line-through">10</span>
                          <span className="text-[#E52521]">9</span>
                        </>
                      )}
                    </div>
                    <div className="h-9 text-base text-[#16A34A]">{miniBorrow ? '12' : ''}</div>

                    <div />
                    <div className={miniBorrow ? 'text-slate-400 line-through' : ''}>4</div>
                    <div className={miniBorrow ? 'text-slate-400 line-through' : ''}>0</div>
                    <div className={miniBorrow ? 'text-slate-400 line-through' : ''}>2</div>

                    <div className="border-b-[3px] border-slate-900">-</div>
                    <div className="border-b-[3px] border-slate-900">1</div>
                    <div className="border-b-[3px] border-slate-900">5</div>
                    <div className="border-b-[3px] border-slate-900">8</div>
                  </div>
                </div>

                <div className="col-span-6 h-full rounded-2xl border-[3px] border-slate-900 bg-sky-50 p-4 flex flex-col items-center justify-center gap-3 relative">
                  {!miniBorrow && (
                    <motion.span
                      animate={{ y: [0, -6, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8 }}
                      className="text-2xl"
                    >
                      👇
                    </motion.span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      playBreak();
                      setMiniBorrow((v) => !v);
                    }}
                    className="mario-btn min-w-[210px] min-h-[56px] px-5 rounded-2xl bg-[#049CD8] text-white font-game text-lg cursor-pointer"
                  >
                    {miniBorrow ? '다시 원래대로 보기' : '받아내림 ↙ 눌러보기!'}
                  </button>
                  <span className="rounded-full bg-[#FBD000] border-2 border-slate-900 px-3 py-1 text-xs font-black text-slate-950">
                    ⚡ 암산이 빠르면 바로 정답 숫자만 눌러도 OK!
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* 6. 게임 방법 3: 1 -> 10 -> 100 자리별 숫자 입력 체험 */}
          {step === 5 && (
            <motion.div
              key="mt-6"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-4 md:p-5 flex flex-col justify-between gap-2"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#22B14C] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 3 · 1 ➔ 10 ➔ 100 순서대로 정답 입력하기!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  반짝이는 칸 순서대로 [6] ➔ [8] ➔ [1] 을 직접 눌러 완성해 보세요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 items-center">
                {/* Pre-borrowed 354 - 168 */}
                <div className="col-span-6 h-full rounded-2xl border-[3px] border-slate-900 bg-white p-4 flex flex-col items-center justify-center">
                  <div className="font-mono text-3xl font-black grid grid-cols-4 gap-x-2 text-center items-end">
                    <div className="h-8" />
                    <div className="h-8 text-base text-[#E52521]">2</div>
                    <div className="h-8 text-base text-[#049CD8]">14</div>
                    <div className="h-8 text-base text-[#16A34A]">14</div>

                    <div />
                    <div className="text-slate-400 line-through">3</div>
                    <div className="text-slate-400 line-through">5</div>
                    <div className="text-slate-400 line-through">4</div>

                    <div className="border-b-[3px] border-slate-900">-</div>
                    <div className="border-b-[3px] border-slate-900">1</div>
                    <div className="border-b-[3px] border-slate-900">6</div>
                    <div className="border-b-[3px] border-slate-900">8</div>

                    <div />
                    {[
                      { key: 'h', active: nextSeqCol === 'hundreds', val: seqAnswers.h },
                      { key: 't', active: nextSeqCol === 'tens', val: seqAnswers.t },
                      { key: 'o', active: nextSeqCol === 'ones', val: seqAnswers.o },
                    ].map((cell) => (
                      <div
                        key={cell.key}
                        className={`mt-1 h-11 flex items-center justify-center rounded-xl border-2 text-2xl ${
                          cell.val !== null
                            ? 'border-emerald-500 bg-emerald-100 text-[#16A34A]'
                            : cell.active
                              ? 'border-[#E52521] bg-[#FBD000]/60 text-[#E52521] animate-pulse'
                              : 'border-slate-200 text-slate-300'
                        }`}
                      >
                        {cell.val !== null ? cell.val : '?'}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Guided 3-key buttons */}
                <div className="col-span-6 h-full rounded-2xl border-[3px] border-slate-900 bg-emerald-50 p-4 flex flex-col items-center justify-center gap-3">
                  <div className="grid grid-cols-3 gap-3 w-full">
                    {[
                      { col: 'hundreds', key: 'h', num: 1, hint: '2-1' },
                      { col: 'tens', key: 't', num: 8, hint: '14-6' },
                      { col: 'ones', key: 'o', num: 6, hint: '14-8' },
                    ].map((k) => {
                      const isTarget = nextSeqCol === k.col;
                      const isDone = seqAnswers[k.key] !== null;

                      return (
                        <div key={k.col} className="relative flex flex-col items-center gap-1">
                          {isTarget && (
                            <motion.span
                              animate={{ y: [0, -6, 0] }}
                              transition={{ repeat: Infinity, duration: 0.75 }}
                              className="text-xl"
                            >
                              👇
                            </motion.span>
                          )}
                          <button
                            type="button"
                            disabled={!isTarget}
                            onClick={() => {
                              if (k.col === 'hundreds') playSuccess();
                              else playClick();
                              setSeqAnswers((prev) => ({ ...prev, [k.key]: k.num }));
                            }}
                            className={`mario-btn min-w-[56px] min-h-[56px] w-full rounded-2xl font-game text-2xl flex flex-col items-center justify-center py-2 ${
                              isTarget
                                ? 'bg-[#FBD000] text-slate-950 ring-4 ring-[#22B14C] cursor-pointer'
                                : isDone
                                  ? 'bg-[#22B14C] text-white'
                                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            <span>{k.num}</span>
                            <span className="text-[10px] font-sans font-black opacity-80">
                              {k.hint}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-xs font-black text-slate-800 text-center">
                    {nextSeqCol === 'ones' && '먼저 1의 자리: 14 - 8 = [6] 을 눌러보세요!'}
                    {nextSeqCol === 'tens' && '좋아요! 이제 10의 자리: 14 - 6 = [8] 을 눌러보세요!'}
                    {nextSeqCol === 'hundreds' && '마지막 100의 자리: 2 - 1 = [1] 을 눌러보세요!'}
                    {nextSeqCol === 'done' && '완성! 354 - 168 = 186 정답!! 🎉'}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* 7. 게임 방법 4: 힌트 · 보스전 · 5문제 클리어 */}
          {step === 6 && (
            <motion.div
              key="mt-7"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#FBD000] text-slate-950 border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 4 · 힌트 · 보스전 · 클리어!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  연습 ➔ 실전 ➔ 숫자 보스전 5문제를 풀면 스테이지 클리어!
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-4 flex-1 items-center">
                <div className="h-44 rounded-2xl border-[3px] border-slate-900 bg-amber-100 p-4 flex flex-col items-center justify-center text-center gap-2 shadow-[0_4px_0_#0f172a]">
                  <Lightbulb className="w-10 h-10 text-[#D97706]" />
                  <div className="font-game text-xl text-slate-950">[💡 힌트] 버튼!</div>
                  <p className="text-xs font-bold text-slate-700">
                    막히면 힌트를 눌러 빌려온 뺄셈식을 바로 봐요!
                  </p>
                </div>

                <div className="h-44 rounded-2xl border-[3px] border-slate-900 bg-rose-100 p-4 flex flex-col items-center justify-center text-center gap-2 shadow-[0_4px_0_#0f172a]">
                  <ShieldAlert className="w-10 h-10 text-[#E52521]" />
                  <div className="font-game text-xl text-slate-950">보스 HP 5 ➔ 0!</div>
                  <p className="text-xs font-bold text-slate-700">
                    맞힐 때마다 보스 체력이 깎이고 코인이 쑥쑥!
                  </p>
                </div>

                <div className="h-44 rounded-2xl border-[3px] border-slate-900 bg-sky-100 p-4 flex flex-col items-center justify-center text-center gap-2 shadow-[0_4px_0_#0f172a]">
                  <Trophy className="w-10 h-10 text-[#049CD8]" />
                  <div className="font-game text-xl text-slate-950">틀린 문제 복습!</div>
                  <p className="text-xs font-bold text-slate-700">
                    5문제 후 헷갈렸던 문제만 콕 집어 다시 보여줘요!
                  </p>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleNext}
                  className="mario-btn min-w-[240px] min-h-[56px] px-7 rounded-2xl bg-[#22B14C] text-white font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-white" />
                  <span className="font-game text-xl">세로셈 마스터 시작! ▶</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="shrink-0 flex items-center justify-between max-w-4xl w-full mx-auto">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => {
            playClick();
            setStep((s) => Math.max(0, s - 1));
          }}
          className={`mario-btn min-w-[120px] min-h-[56px] px-5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 ${
            step === 0
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed opacity-70'
              : 'bg-white text-slate-950 cursor-pointer'
          }`}
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-game text-base">이전</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="mario-btn min-w-[190px] min-h-[56px] px-6 rounded-2xl bg-[#E52521] text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          {step === TOTAL_STEPS - 1 ? (
            <>
              <Play className="w-5 h-5 fill-white" />
              <span className="font-game text-base">도전 시작!</span>
            </>
          ) : (
            <>
              <span className="font-game text-base">
                {step === 2 ? '게임 방법 보기 ▶' : '다음 단계 ▶'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </footer>
    </div>
  );
}
