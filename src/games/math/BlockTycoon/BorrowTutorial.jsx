import { useState } from 'react';
import { useSpeakTutorialStep } from '../../../utils/speech';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FastForward,
  Flame,
  Gamepad2,
  Hammer,
  HandHeart,
  Play,
  Scale,
  SearchCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import AssetImage from '../../../components/AssetImage';
import { playBreak, playClick, playSuccess } from '../../../utils/sound';

const TOTAL_STEPS = 8; // 0..3: 수학 원리 (4단계), 4..7: 게임 방법 (4단계)

function HundredPlate({ small = false }) {
  return (
    <div
      className={`${
        small ? 'h-10 w-10 p-0.5' : 'h-14 w-14 p-1'
      } rounded-lg bg-gradient-to-b from-sky-400 to-blue-600 border-2 border-slate-900 shadow-[0_3px_0_#0f172a] grid grid-cols-5 gap-[1px]`}
    >
      {Array.from({ length: 25 }).map((_, i) => (
        <span key={i} className="bg-sky-200/70 rounded-[1px]" />
      ))}
    </div>
  );
}

function TenRod({ small = false }) {
  return (
    <div
      className={`${
        small ? 'h-9 w-3' : 'h-12 w-3.5'
      } rounded-sm bg-gradient-to-b from-yellow-300 to-amber-500 border-[1.5px] border-slate-900 shadow-[0_2px_0_#0f172a] flex flex-col justify-evenly px-[1px]`}
    >
      {Array.from({ length: 4 }).map((_, i) => (
        <span key={i} className="h-[1px] w-full bg-amber-900/30" />
      ))}
    </div>
  );
}

function OneCube({ small = false }) {
  return (
    <div
      className={`${
        small ? 'h-4 w-4' : 'h-5 w-5'
      } rounded-[4px] bg-gradient-to-b from-emerald-400 to-green-600 border-[1.5px] border-slate-900 shadow-[0_2px_0_#0f172a]`}
    />
  );
}

/**
 * 2-Part Visual Tutorial for Stage 1-1:
 * Part 1 (Steps 1-4): Genuine Elementary Math Principles
 * Part 2 (Steps 5-8): Detailed Picture & Motion Game Guide (minimal text)
 * Always includes SKIP on every screen.
 */
export default function BorrowTutorial({ onComplete }) {
  const [step, setStep] = useState(0);
  useSpeakTutorialStep(step);
  const [expanded402, setExpanded402] = useState(false);
  const [reshaped232, setReshaped232] = useState(false);
  const [zeroStage, setZeroStage] = useState(0);
  const [checkedSum, setCheckedSum] = useState(false);

  // Part 2 interactive states
  const [demoSplit100, setDemoSplit100] = useState(false);
  const [demoSplit10, setDemoSplit10] = useState(false);
  const [deliveryStep, setDeliveryStep] = useState(0); // 0=ones, 1=tens, 2=hundreds, 3=done

  const isGameSection = step >= 4;

  const handleNext = () => {
    if (step < TOTAL_STEPS - 1) {
      playClick();
      setStep((s) => s + 1);
    } else {
      playSuccess();
      onComplete();
    }
  };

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
              {isGameSection ? '2부 · 게임 방법 익히기' : '1부 · 진짜 수학 원리 교실'}
            </div>
            <div className="text-[11px] font-bold text-slate-600 mt-0.5">
              {step + 1} / {TOTAL_STEPS}
            </div>
          </div>
        </div>

        {/* 2-Part Chapter Jumpers (>= 56px) */}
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
            <span>1부. 수학 원리 (1~4)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              setStep(4);
            }}
            className={`mario-btn min-w-[56px] min-h-[56px] px-4 rounded-2xl font-game text-sm flex items-center gap-1.5 cursor-pointer ${
              isGameSection ? 'bg-[#22B14C] text-white' : 'bg-white text-slate-700'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>2부. 게임 방법 (5~8)</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            playClick();
            onComplete();
          }}
          className="mario-btn min-w-[56px] min-h-[56px] px-5 rounded-2xl bg-white hover:bg-amber-50 text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
        >
          <FastForward className="w-5 h-5 text-[#E52521]" />
          <span className="font-game text-base">건너뛰기 SKIP</span>
        </button>
      </header>

      {/* Main Visual Slide */}
      <main className="flex-1 min-h-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {/* 1. 수학 원리 1 */}
          {step === 0 && (
            <motion.div
              key="bt-1"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-4 md:p-5 flex flex-col justify-between gap-2"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#38A3FF] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  수학 원리 1 · 자릿값의 비밀
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  숫자 &lsquo;402&rsquo; 속에는 이렇게 큰 블록들이 숨어 있어요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex items-center justify-center">
                {!expanded402 ? (
                  <motion.div
                    animate={{ scale: [1, 1.03, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="flex items-center gap-4 rounded-3xl border-[3px] border-slate-900 bg-sky-50 px-12 py-6 shadow-[0_6px_0_#0f172a]"
                  >
                    <span className="font-game text-6xl text-[#049CD8]">4</span>
                    <span className="font-game text-6xl text-[#D97706]">0</span>
                    <span className="font-game text-6xl text-[#16A34A]">2</span>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="grid grid-cols-3 gap-4 w-full max-w-3xl"
                  >
                    <div className="rounded-2xl border-[3px] border-slate-900 bg-sky-100 p-3.5 flex flex-col items-center gap-2 shadow-[0_4px_0_#0f172a]">
                      <span className="font-game text-lg text-[#049CD8]">백의 집 = 400</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {Array.from({ length: 4 }).map((_, i) => (
                          <HundredPlate key={i} small />
                        ))}
                      </div>
                      <span className="text-xs font-black text-slate-700">100짜리 4판!</span>
                    </div>

                    <div className="rounded-2xl border-[3px] border-slate-900 bg-amber-100 p-3.5 flex flex-col items-center justify-between gap-2 shadow-[0_4px_0_#0f172a]">
                      <span className="font-game text-lg text-[#D97706]">십의 집 = 0</span>
                      <div className="h-20 w-24 rounded-xl border-2 border-dashed border-amber-500 flex items-center justify-center text-xs font-black text-amber-700">
                        텅 비었음!
                      </div>
                      <span className="text-xs font-black text-slate-700">10막대 0개!</span>
                    </div>

                    <div className="rounded-2xl border-[3px] border-slate-900 bg-emerald-100 p-3.5 flex flex-col items-center justify-between gap-2 shadow-[0_4px_0_#0f172a]">
                      <span className="font-game text-lg text-[#16A34A]">일의 집 = 2</span>
                      <div className="h-20 flex items-center justify-center gap-2.5">
                        <OneCube />
                        <OneCube />
                      </div>
                      <span className="text-xs font-black text-slate-700">낱개 2개!</span>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    playBreak();
                    setExpanded402((v) => !v);
                  }}
                  className="mario-btn min-w-[230px] min-h-[56px] px-6 rounded-2xl bg-[#FBD000] text-slate-950 font-black cursor-pointer"
                >
                  <span className="font-game text-lg">
                    {expanded402 ? '다시 402로 합치기' : '속을 들여다보기! 🔍'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 2. 수학 원리 2: 천칭 저울 */}
          {step === 1 && (
            <motion.div
              key="bt-2"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-4 md:p-5 flex flex-col justify-between gap-2"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#F59E0B] text-slate-950 border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  수학 원리 2 · 받아내림 = 무게가 똑같은 모양 바꾸기!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  10막대 1개를 낱개 10개로 쪼개도 저울의 무게(232)는 똑같아요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2">
                <div className="grid grid-cols-11 items-center gap-2 w-full max-w-3xl">
                  <div className="col-span-5 rounded-2xl border-[3px] border-slate-900 bg-sky-50 p-3 flex flex-col items-center gap-2 shadow-[0_4px_0_#0f172a]">
                    <span className="font-game text-base text-slate-900">원래 모양 (200 + 30 + 2)</span>
                    <div className="flex items-center justify-center gap-2 min-h-[54px]">
                      <HundredPlate small />
                      <HundredPlate small />
                      <TenRod small />
                      <TenRod small />
                      <TenRod small />
                      <OneCube small />
                      <OneCube small />
                    </div>
                    <span className="rounded-full bg-white border-2 border-slate-900 px-3 py-0.5 font-game text-sm text-[#049CD8]">
                      합계 = 232
                    </span>
                  </div>

                  <div className="col-span-1 flex flex-col items-center justify-center">
                    <motion.div
                      animate={reshaped232 ? { rotate: [0, -8, 6, 0] } : { rotate: 0 }}
                      transition={{ duration: 0.6 }}
                      className="h-12 w-12 rounded-full bg-[#FBD000] border-[3px] border-slate-900 flex items-center justify-center shadow"
                    >
                      <Scale className="w-6 h-6 text-slate-950" />
                    </motion.div>
                    <span className="font-game text-xl text-[#16A34A] mt-1">=</span>
                  </div>

                  <div className="col-span-5 rounded-2xl border-[3px] border-slate-900 bg-emerald-50 p-3 flex flex-col items-center gap-2 shadow-[0_4px_0_#0f172a]">
                    <span className="font-game text-base text-slate-900">
                      {reshaped232 ? '바꾼 모양 (200 + 20 + 12)' : '똑같은 모양 (200 + 30 + 2)'}
                    </span>
                    <div className="flex flex-wrap items-center justify-center gap-1 min-h-[54px]">
                      <HundredPlate small />
                      <HundredPlate small />
                      <TenRod small />
                      <TenRod small />
                      {!reshaped232 && <TenRod small />}
                      {Array.from({ length: reshaped232 ? 12 : 2 }).map((_, i) => (
                        <OneCube key={i} small />
                      ))}
                    </div>
                    <span className="rounded-full bg-[#22B14C] border-2 border-slate-900 px-3 py-0.5 font-game text-sm text-white">
                      여전히 232! ({reshaped232 ? '12 - 7 = 5 가능!' : '2 - 7 불가'})
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    playBreak();
                    setReshaped232((v) => !v);
                  }}
                  className="mario-btn min-w-[230px] min-h-[56px] px-6 rounded-2xl bg-[#FBD000] text-slate-950 font-black cursor-pointer"
                >
                  <span className="font-game text-lg">
                    {reshaped232 ? '원래대로 되돌리기' : '모양 바꿔보기! ⚖️'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 3. 수학 원리 3: 가운데 0이 9가 되는 원리 */}
          {step === 2 && (
            <motion.div
              key="bt-3"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-4 md:p-5 flex flex-col justify-between gap-2"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#E52521] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  수학 원리 3 · 왜 가운데 &lsquo;0&rsquo;이 &lsquo;9&rsquo;가 될까요? (402 - 158)
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  100판에서 10막대 10개를 얻고, 그중 1막대만 쪼개면 9막대가 남아요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 gap-3 items-center">
                <div className="col-span-8 h-full rounded-2xl border-[3px] border-slate-900 bg-sky-50 p-3 flex flex-col justify-between">
                  <div className="grid grid-cols-3 gap-2 flex-1 items-center">
                    <div className="h-full rounded-xl bg-white border-2 border-slate-900 p-2 flex flex-col items-center justify-between">
                      <span className="text-xs font-black text-[#049CD8]">
                        100판: {zeroStage === 0 ? 4 : 3}개
                      </span>
                      <div className="flex flex-wrap justify-center gap-1">
                        {Array.from({ length: zeroStage === 0 ? 4 : 3 }).map((_, i) => (
                          <HundredPlate key={i} small />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-slate-500">100원씩</span>
                    </div>

                    <div className="h-full rounded-xl bg-white border-2 border-slate-900 p-2 flex flex-col items-center justify-between">
                      <span className="text-xs font-black text-[#D97706]">
                        10막대: {zeroStage === 0 ? 0 : zeroStage === 1 ? 10 : 9}개
                      </span>
                      <div className="flex flex-wrap justify-center gap-1">
                        {zeroStage === 0 ? (
                          <span className="text-xs font-bold text-slate-400 py-4">0개 (비어있음)</span>
                        ) : (
                          Array.from({ length: zeroStage === 1 ? 10 : 9 }).map((_, i) => (
                            <TenRod key={i} small />
                          ))
                        )}
                      </div>
                      <span className="text-[10px] font-bold text-amber-800">
                        {zeroStage === 2 ? '1개 빌려줘서 9개!' : '10원씩'}
                      </span>
                    </div>

                    <div className="h-full rounded-xl bg-white border-2 border-slate-900 p-2 flex flex-col items-center justify-between">
                      <span className="text-xs font-black text-[#16A34A]">
                        1큐브: {zeroStage === 2 ? 12 : 2}개
                      </span>
                      <div className="flex flex-wrap justify-center gap-1">
                        {Array.from({ length: zeroStage === 2 ? 12 : 2 }).map((_, i) => (
                          <OneCube key={i} small />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-emerald-800">1원씩</span>
                    </div>
                  </div>

                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        playBreak();
                        setZeroStage((s) => (s === 0 ? 1 : s === 1 ? 2 : 0));
                      }}
                      className="mario-btn min-w-[240px] min-h-[56px] px-5 rounded-2xl bg-[#049CD8] text-white font-black flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Hammer className="w-5 h-5" />
                      <span className="font-game text-base">
                        {zeroStage === 0
                          ? '1단계: 100판 1개 쪼개기! 💥'
                          : zeroStage === 1
                            ? '2단계: 10막대 1개 쪼개기! ✨'
                            : '처음으로 되돌리기'}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="col-span-4 h-full rounded-2xl border-[3px] border-slate-900 bg-white p-3 flex flex-col items-center justify-center">
                  <div className="text-xs font-black text-[#E52521] mb-1">세로셈 변신</div>
                  <div className="font-mono text-3xl font-black grid grid-cols-4 gap-x-1.5 text-center items-end">
                    <div className="h-9" />
                    <div className="h-9 text-base text-[#E52521]">{zeroStage >= 1 ? '3' : ''}</div>
                    <div className="h-9 text-base flex items-end justify-center gap-0.5">
                      {zeroStage === 1 && <span className="text-[#049CD8]">10</span>}
                      {zeroStage === 2 && (
                        <>
                          <span className="text-xs text-slate-400 line-through">10</span>
                          <span className="text-[#E52521]">9</span>
                        </>
                      )}
                    </div>
                    <div className="h-9 text-base text-[#16A34A]">{zeroStage === 2 ? '12' : ''}</div>

                    <div />
                    <div className={zeroStage >= 1 ? 'text-slate-400 line-through' : ''}>4</div>
                    <div className={zeroStage >= 1 ? 'text-slate-400 line-through' : ''}>0</div>
                    <div className={zeroStage === 2 ? 'text-slate-400 line-through' : ''}>2</div>

                    <div className="border-b-[3px] border-slate-900">-</div>
                    <div className="border-b-[3px] border-slate-900">1</div>
                    <div className="border-b-[3px] border-slate-900">5</div>
                    <div className="border-b-[3px] border-slate-900">8</div>

                    <div />
                    <div className="pt-1 text-[#E52521]">{zeroStage === 2 ? '2' : '?'}</div>
                    <div className="pt-1 text-[#E52521]">{zeroStage === 2 ? '4' : '?'}</div>
                    <div className="pt-1 text-[#E52521]">{zeroStage === 2 ? '4' : '?'}</div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 4. 수학 원리 4: 덧셈 검산 */}
          {step === 3 && (
            <motion.div
              key="bt-4"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#22B14C] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  수학 원리 4 · 덧셈과 뺄셈은 쌍둥이!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  뺀 블록(158)과 남은 블록(244)을 합치면 원래 블록(402)과 딱 맞아요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
                <div className="w-full max-w-2xl space-y-3">
                  <div className="h-12 rounded-2xl border-[3px] border-slate-900 bg-sky-200 flex items-center justify-center font-game text-2xl text-slate-950 shadow-[0_4px_0_#0f172a]">
                    원래 전체: 402
                  </div>

                  <motion.div
                    layout
                    className={`flex items-center ${checkedSum ? 'gap-0' : 'gap-6'} transition-all`}
                  >
                    <motion.div
                      animate={checkedSum ? { x: 0 } : { x: -4 }}
                      className="flex-[158] h-14 rounded-2xl border-[3px] border-slate-900 bg-amber-300 flex items-center justify-center font-game text-xl text-slate-950 shadow-[0_4px_0_#0f172a]"
                    >
                      손님 주문: 158
                    </motion.div>
                    <motion.div
                      animate={checkedSum ? { x: 0 } : { x: 4 }}
                      className="flex-[244] h-14 rounded-2xl border-[3px] border-slate-900 bg-emerald-300 flex items-center justify-center font-game text-xl text-slate-950 shadow-[0_4px_0_#0f172a]"
                    >
                      남은 블록: 244
                    </motion.div>
                  </motion.div>
                </div>

                <div className="font-game text-xl text-[#E52521]">
                  {checkedSum
                    ? '딱 맞았다! 158 + 244 = 402 (스스로 검산 성공!)'
                    : '두 조각을 착! 붙여 보면 내 계산이 맞았는지 금방 알 수 있어요.'}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playSuccess();
                    setCheckedSum((v) => !v);
                  }}
                  className="mario-btn min-w-[220px] min-h-[56px] px-6 rounded-2xl bg-[#FBD000] text-slate-950 font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <SearchCheck className="w-5 h-5" />
                  <span className="font-game text-lg">
                    {checkedSum ? '다시 조각 나누기' : '합쳐서 검산! 🚂'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 5. 게임 방법 1: 화면 한눈에 보기 (미니어처 맵) */}
          {step === 4 && (
            <motion.div
              key="bt-5"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-4 md:p-5 flex flex-col justify-between gap-2"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#E52521] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 1 · 상점 화면 한눈에 보기
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  ① 손님 주문 ➔ ② 세로셈 ➔ ③ 아래 블록 버튼! 딱 3곳만 보면 돼요
                </h2>
              </div>

              {/* Miniature Visual Screen Diagram */}
              <div className="relative flex-1 min-h-0 rounded-2xl border-[3px] border-slate-900 overflow-hidden bg-slate-900 p-3 flex flex-col justify-between gap-2">
                <div className="pointer-events-none absolute inset-0">
                  <AssetImage
                    src="backgrounds/shop_lv1.jpg"
                    variant="background"
                    className="w-full h-full object-cover opacity-55"
                  />
                </div>

                {/* Top Stage Mini Row */}
                <div className="relative z-10 grid grid-cols-12 gap-2 items-center flex-1 min-h-0">
                  <div className="col-span-4 rounded-2xl border-2 border-slate-900 bg-[#FFFDF5] p-2.5 shadow">
                    <span className="inline-block rounded-full bg-[#E52521] text-white px-2 py-0.5 text-[10px] font-black mb-1">
                      ① 손님 주문
                    </span>
                    <div className="font-game text-base text-slate-950">&ldquo;158개 주세요!&rdquo;</div>
                  </div>

                  <div className="col-span-4 flex flex-col items-center justify-center">
                    <motion.div
                      animate={{ y: [0, -5, 0] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="h-24 w-24 rounded-full border-[3px] border-white shadow-lg overflow-hidden bg-white"
                    >
                      <AssetImage
                        src="characters/minhyuk_idle.jpg"
                        variant="card"
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  </div>

                  <div className="col-span-4 rounded-2xl border-2 border-slate-900 bg-[#FFFDF5] p-2.5 text-center shadow">
                    <span className="inline-block rounded-full bg-[#049CD8] text-white px-2 py-0.5 text-[10px] font-black mb-1">
                      ② 실시간 세로셈
                    </span>
                    <div className="font-mono text-lg font-black text-slate-900 leading-tight">
                      402 - 158 = ?
                    </div>
                  </div>
                </div>

                {/* Bottom 3 Mini Columns */}
                <div className="relative z-10 grid grid-cols-3 gap-2 shrink-0">
                  {[
                    { label: '100블록', bg: 'bg-sky-100', active: false },
                    { label: '10블록', bg: 'bg-amber-100', active: false },
                    { label: '1블록', bg: 'bg-emerald-100', active: true },
                  ].map((b) => (
                    <div
                      key={b.label}
                      className={`relative rounded-xl border-2 border-slate-900 ${b.bg} px-3 py-2 text-center ${
                        b.active ? 'ring-4 ring-[#FBD000]' : 'opacity-65'
                      }`}
                    >
                      {b.active && (
                        <motion.span
                          animate={{ y: [0, -6, 0] }}
                          transition={{ repeat: Infinity, duration: 0.8 }}
                          className="absolute -top-5 left-1/2 -translate-x-1/2 text-xl"
                        >
                          👇
                        </motion.span>
                      )}
                      <span className="font-game text-sm text-slate-950">
                        {b.active ? `③ ${b.label} 꾹!` : b.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* 6. 게임 방법 2: 모자라면 망치로 쪼개기 모션 */}
          {step === 5 && (
            <motion.div
              key="bt-6"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-4 md:p-5 flex flex-col justify-between gap-2"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#049CD8] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 2 · 모자라면 망치로 쪼개기!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  블록이 부족할 땐 파랑/노랑 망치 버튼을 눌러 10개로 쪼개요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-2 gap-4 items-center">
                {/* 100 -> 10x10 interactive split */}
                <div className="h-full rounded-2xl border-[3px] border-slate-900 bg-sky-50 p-3.5 flex flex-col items-center justify-between">
                  <div className="min-h-[82px] flex items-center justify-center gap-2 flex-wrap">
                    {!demoSplit100 ? (
                      <HundredPlate />
                    ) : (
                      Array.from({ length: 10 }).map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ scale: 0.2, y: -15 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={{ delay: i * 0.03 }}
                        >
                          <TenRod small />
                        </motion.div>
                      ))
                    )}
                  </div>
                  <div className="font-game text-base text-sky-900">
                    {demoSplit100 ? '콰광!! 10블록 10개 탄생!' : '100블록 1개 ➔ 10블록 10개'}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playBreak();
                      setDemoSplit100((v) => !v);
                    }}
                    className="mario-btn min-w-[200px] min-h-[56px] px-4 rounded-2xl bg-[#049CD8] text-white font-game text-base flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Hammer className="w-4 h-4" />
                    <span>{demoSplit100 ? '다시 보기' : '100블록 쪼개기 💥'}</span>
                  </button>
                </div>

                {/* 10 -> 1x10 interactive split */}
                <div className="h-full rounded-2xl border-[3px] border-slate-900 bg-amber-50 p-3.5 flex flex-col items-center justify-between">
                  <div className="min-h-[82px] flex items-center justify-center gap-1.5 flex-wrap">
                    {!demoSplit10 ? (
                      <TenRod />
                    ) : (
                      Array.from({ length: 10 }).map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ scale: 0.2, y: -15 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={{ delay: i * 0.03 }}
                        >
                          <OneCube />
                        </motion.div>
                      ))
                    )}
                  </div>
                  <div className="font-game text-base text-amber-900">
                    {demoSplit10 ? '번쩍! 1블록 10개 탄생!' : '10블록 1개 ➔ 1블록 10개'}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playBreak();
                      setDemoSplit10((v) => !v);
                    }}
                    className="mario-btn min-w-[200px] min-h-[56px] px-4 rounded-2xl bg-[#FBD000] text-slate-950 font-game text-base flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Hammer className="w-4 h-4" />
                    <span>{demoSplit10 ? '다시 보기' : '10블록 쪼개기 ✨'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* 7. 게임 방법 3: 1 -> 10 -> 100 순서대로 손님에게 주기 */}
          {step === 6 && (
            <motion.div
              key="bt-7"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-4 md:p-5 flex flex-col justify-between gap-2"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#22B14C] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 3 · 1 ➔ 10 ➔ 100 순서대로 건네주기!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  화살표 👇 순서대로 눌러 지호에게 블록을 전달해 보세요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
                {/* Smiling Jiho target */}
                <div className="flex items-center justify-center gap-4">
                  <motion.div
                    animate={deliveryStep === 3 ? { y: [0, -10, 0] } : {}}
                    className="h-20 w-20 rounded-full border-[3px] border-slate-900 overflow-hidden bg-white shadow-[0_4px_0_#0f172a]"
                  >
                    <AssetImage
                      src="characters/jiho_idle.jpg"
                      variant="card"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                  <div className="rounded-2xl border-[3px] border-slate-900 bg-sky-50 px-4 py-2 font-game text-base text-slate-950">
                    {deliveryStep === 0 && '1단계: 작은 1블록부터 주세요!'}
                    {deliveryStep === 1 && '2단계: 다음엔 10블록을 주세요!'}
                    {deliveryStep === 2 && '3단계: 마지막 100블록을 주세요!'}
                    {deliveryStep === 3 && '대성공!! 코인 + 별 획득! 🎉'}
                  </div>
                </div>

                {/* 3 Delivery Buttons in 1 -> 10 -> 100 order */}
                <div className="grid grid-cols-3 gap-3 items-center pt-3">
                  {[
                    { idx: 2, label: '100블록 주기', unit: 'plate', bg: 'bg-[#049CD8] text-white' },
                    { idx: 1, label: '10블록 주기', unit: 'rod', bg: 'bg-[#FBD000] text-slate-950' },
                    { idx: 0, label: '1블록 주기', unit: 'cube', bg: 'bg-[#22B14C] text-white' },
                  ].map((btn) => {
                    const isActive = deliveryStep === btn.idx;
                    const isDone = deliveryStep > btn.idx;

                    return (
                      <div key={btn.label} className="relative flex flex-col items-center gap-2">
                        {isActive && (
                          <motion.span
                            animate={{ y: [0, -7, 0] }}
                            transition={{ repeat: Infinity, duration: 0.75 }}
                            className="absolute -top-6 text-2xl z-20"
                          >
                            👇
                          </motion.span>
                        )}

                        <div className="h-12 flex items-center justify-center">
                          {btn.unit === 'plate' && <HundredPlate small />}
                          {btn.unit === 'rod' && <TenRod />}
                          {btn.unit === 'cube' && <OneCube />}
                        </div>

                        <button
                          type="button"
                          disabled={!isActive}
                          onClick={() => {
                            if (btn.idx === 2) playSuccess();
                            else playClick();
                            setDeliveryStep(btn.idx + 1);
                          }}
                          className={`mario-btn min-w-[56px] min-h-[56px] w-full rounded-2xl font-game text-base flex items-center justify-center gap-1.5 ${
                            isActive
                              ? `${btn.bg} ring-4 ring-[#FBD000] cursor-pointer`
                              : isDone
                                ? 'bg-emerald-100 text-emerald-800 cursor-default'
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {isDone ? (
                            <>
                              <CheckCircle2 className="w-5 h-5" />
                              <span>전달 완료!</span>
                            </>
                          ) : (
                            <>
                              <HandHeart className="w-4 h-4" />
                              <span>{btn.label}</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* 8. 게임 방법 4: 난이도 · FEVER x2 · 5손님 클리어 */}
          {step === 7 && (
            <motion.div
              key="bt-8"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#FBD000] text-slate-950 border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 4 · 난이도 &amp; FEVER 보너스!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  이제 준비 완료! 5손님을 도와주고 &lsquo;세로셈 마스터&rsquo;로 넘어가요!
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-4 flex-1 items-center">
                <div className="h-44 rounded-2xl border-[3px] border-slate-900 bg-sky-100 p-4 flex flex-col items-center justify-center text-center gap-2 shadow-[0_4px_0_#0f172a]">
                  <div className="flex gap-1.5">
                    <span className="rounded-xl bg-white border-2 border-slate-900 px-2 py-1 text-xs font-black">
                      쉬움
                    </span>
                    <span className="rounded-xl bg-[#FBD000] border-2 border-slate-900 px-2 py-1 text-xs font-black">
                      보통
                    </span>
                    <span className="rounded-xl bg-[#E52521] text-white border-2 border-slate-900 px-2 py-1 text-xs font-black">
                      도전(0)
                    </span>
                  </div>
                  <div className="font-game text-xl text-slate-950">난이도 선택!</div>
                  <p className="text-xs font-bold text-slate-700">
                    위 버튼으로 언제든 난이도를 바꿀 수 있어요.
                  </p>
                </div>

                <div className="h-44 rounded-2xl border-[3px] border-slate-900 bg-rose-100 p-4 flex flex-col items-center justify-center text-center gap-2 shadow-[0_4px_0_#0f172a]">
                  <motion.div animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 1.3 }}>
                    <span className="text-2xl">❤️❤️❤️❤️❤️</span>
                  </motion.div>
                  <div className="font-game text-xl text-slate-950">하트 5개 도전!</div>
                  <p className="text-xs font-bold text-slate-700">
                    잘못 누르면 하트가 깎여요! 막힐 땐 위쪽 [💡 힌트]를 누르세요.
                  </p>
                </div>

                <div className="h-44 rounded-2xl border-[3px] border-slate-900 bg-amber-100 p-4 flex flex-col items-center justify-center text-center gap-2 shadow-[0_4px_0_#0f172a]">
                  <Flame className="w-10 h-10 text-[#E52521] fill-[#FBD000]" />
                  <div className="font-game text-xl text-slate-950">3연속 FEVER x2!</div>
                  <p className="text-xs font-bold text-slate-700">
                    실수 없이 3번 연속 성공하면 코인이 2배 &amp; 5손님 클리어!
                  </p>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleNext}
                  className="mario-btn min-w-[250px] min-h-[56px] px-8 rounded-2xl bg-[#22B14C] text-white font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-5 h-5 text-[#FBD000]" />
                  <span className="font-game text-xl">블록 타이쿤 시작! ▶</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Prev / Next */}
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
              <span className="font-game text-base">게임 시작!</span>
            </>
          ) : (
            <>
              <span className="font-game text-base">
                {step === 3 ? '게임 방법 보기 ▶' : '다음 단계 ▶'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </footer>
    </div>
  );
}
