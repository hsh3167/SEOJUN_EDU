import { useState } from 'react';
import { useSpeakTutorialStep } from '../../../utils/speech';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FastForward,
  Gamepad2,
  Magnet,
  Play,
  Sparkles,
  Waves,
} from 'lucide-react';
import { playBreak, playClick, playCoin, playSuccess } from '../../../utils/sound';

const TOTAL_STEPS = 5; // 0..2: 과학 원리 (3단계), 3..4: 게임 방법 (2단계)

/**
 * 2-Part Visual Tutorial for Science Stage 2-1 (자석 보물 낚시):
 * Part 1 (Steps 1-3): Real Science Principles (Iron attraction, Non-magnetic metals, Through-water force)
 * Part 2 (Steps 4-5): Game Controls & 5-Heart Rules
 */
export default function FishingTutorial({ onSkip }) {
  const [step, setStep] = useState(0);
  useSpeakTutorialStep(step);
  const [step1Pull, setStep1Pull] = useState(false);
  const [step2Test, setStep2Test] = useState(false);
  const [step3Wave, setStep3Wave] = useState(false);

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

  return (
    <div data-tutorial className="mario-sky-bg fixed inset-0 z-30 h-[100dvh] w-screen overflow-hidden flex flex-col p-3 md:p-4 gap-2.5">
      <header className="shrink-0 flex items-center justify-between gap-2">
        <div className="hud-pill rounded-2xl bg-[#FFFDF5] px-4 py-1.5 flex items-center gap-2.5">
          <div
            className={`h-9 w-9 rounded-xl border-2 border-slate-900 flex items-center justify-center ${
              isGameSection ? 'bg-[#E52521] text-white' : 'bg-[#22B14C] text-white'
            }`}
          >
            {isGameSection ? <Gamepad2 className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
          </div>
          <div>
            <div className="font-game text-base md:text-lg text-slate-950 leading-none">
              {isGameSection ? '2부 · 보물 낚시 게임 방법' : '1부 · 자석의 비밀 과학 교실'}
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
            <span>1부. 과학 원리 (1~3)</span>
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
            <span>2부. 게임 방법 (4~5)</span>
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

      <main className="flex-1 min-h-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {/* 1. 과학 원리 1: 철만 좋아해요 */}
          {step === 0 && (
            <motion.div
              key="ft-1"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#22B14C] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  과학 원리 1 · 자석의 친구 찾기
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  자석은 &lsquo;철(쇠)&rsquo;로 만든 물건만 찰싹 끌어당겨요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
                <div className="flex items-center justify-center gap-6 w-full max-w-2xl">
                  <motion.div
                    animate={step1Pull ? { scale: [1, 1.12, 1] } : {}}
                    className="h-24 w-24 rounded-3xl bg-[#E52521] border-[3px] border-slate-900 shadow-[0_5px_0_#0f172a] flex flex-col items-center justify-center text-white"
                  >
                    <Magnet className="w-11 h-11" />
                    <span className="font-game text-sm">자석</span>
                  </motion.div>

                  <div className="grid grid-cols-4 gap-3 flex-1">
                    {[
                      { emoji: '🗝️', name: '쇠열쇠', iron: true },
                      { emoji: '📎', name: '철 클립', iron: true },
                      { emoji: '🥢', name: '나무', iron: false },
                      { emoji: '🥤', name: '플라스틱', iron: false },
                    ].map((it) => (
                      <motion.div
                        key={it.name}
                        animate={
                          step1Pull && it.iron
                            ? { x: -34, scale: 1.08 }
                            : { x: 0, scale: 1 }
                        }
                        className={`rounded-2xl border-[3px] border-slate-900 p-3 flex flex-col items-center gap-1 ${
                          step1Pull && it.iron
                            ? 'bg-emerald-200 ring-4 ring-[#22B14C]'
                            : 'bg-white'
                        }`}
                      >
                        <span className="text-3xl">{it.emoji}</span>
                        <span className="font-game text-sm text-slate-950">{it.name}</span>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            step1Pull
                              ? it.iron
                                ? 'bg-[#22B14C] text-white'
                                : 'bg-slate-200 text-slate-600'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {step1Pull ? (it.iron ? '찰싹! 붙음' : '안 붙음') : '?'}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playCoin();
                    setStep1Pull((v) => !v);
                  }}
                  className="mario-btn min-w-[230px] min-h-[56px] px-6 rounded-2xl bg-[#FBD000] text-slate-950 font-black cursor-pointer"
                >
                  <span className="font-game text-lg">
                    {step1Pull ? '원래 자리로 놓기' : '자석 대보기! 🧲'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 2. 과학 원리 2: 반짝인다고 다 붙는 건 아니에요 */}
          {step === 1 && (
            <motion.div
              key="ft-2"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#E52521] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  과학 원리 2 · 반짝이는 금속 함정 조심!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  금·은·구리·알루미늄은 금속이지만 &lsquo;철&rsquo;이 아니라서 안 붙어요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-3 gap-4 items-center">
                {[
                  { emoji: '🔨', name: '쇠망치 (철)', stick: true, bg: 'bg-emerald-100' },
                  { emoji: '💍', name: '금반지 (금)', stick: false, bg: 'bg-amber-100' },
                  { emoji: '🥫', name: '음료수 캔 (알루미늄)', stick: false, bg: 'bg-sky-100' },
                ].map((c) => (
                  <motion.div
                    key={c.name}
                    animate={step2Test && c.stick ? { y: -12, scale: 1.05 } : { y: 0, scale: 1 }}
                    className={`h-44 rounded-2xl border-[3px] border-slate-900 ${c.bg} p-4 flex flex-col items-center justify-center gap-2 shadow-[0_4px_0_#0f172a]`}
                  >
                    <span className="text-4xl">{c.emoji}</span>
                    <div className="font-game text-lg text-slate-950">{c.name}</div>
                    <span
                      className={`rounded-full border-2 border-slate-900 px-3 py-0.5 text-xs font-black ${
                        !step2Test
                          ? 'bg-white text-slate-700'
                          : c.stick
                            ? 'bg-[#22B14C] text-white'
                            : 'bg-[#E52521] text-white'
                      }`}
                    >
                      {!step2Test ? '붙을까?' : c.stick ? 'O 철이라서 붙음!' : 'X 안 붙음!'}
                    </span>
                  </motion.div>
                ))}
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    playBreak();
                    setStep2Test((v) => !v);
                  }}
                  className="mario-btn min-w-[230px] min-h-[56px] px-6 rounded-2xl bg-[#049CD8] text-white font-black cursor-pointer"
                >
                  <span className="font-game text-lg">
                    {step2Test ? '다시 실험하기' : '실험해 보기! ⚡'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 3. 과학 원리 3: 물도 통과하는 자석의 힘 */}
          {step === 2 && (
            <motion.div
              key="ft-3"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#049CD8] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  과학 원리 3 · 떨어져 있어도, 물속에서도!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  자석의 힘(자기장)은 공기·물·종이를 통과해 철을 끌어당겨요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3">
                <div className="relative w-full max-w-xl h-44 rounded-3xl border-[3px] border-slate-900 bg-gradient-to-b from-sky-100 via-cyan-200 to-blue-400 overflow-hidden flex flex-col items-center justify-between p-3">
                  <div className="flex items-center gap-2 rounded-full bg-white border-2 border-slate-900 px-4 py-1 font-game text-base text-[#E52521]">
                    <Magnet className="w-5 h-5" />
                    <span>물 위 자석</span>
                  </div>

                  {step3Wave && (
                    <motion.div
                      animate={{ opacity: [0.3, 1, 0.3], scale: [0.95, 1.05, 0.95] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className="flex items-center gap-2 text-blue-900 font-black text-sm"
                    >
                      <Waves className="w-5 h-5" />
                      <span>자기장이 물속을 통과 중!</span>
                      <Waves className="w-5 h-5" />
                    </motion.div>
                  )}

                  <motion.div
                    animate={step3Wave ? { y: -74 } : { y: 0 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                    className="rounded-2xl bg-white border-2 border-slate-900 px-4 py-1.5 font-game text-base text-slate-950"
                  >
                    📎 물속 철 클립
                  </motion.div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playCoin();
                    setStep3Wave((v) => !v);
                  }}
                  className="mario-btn min-w-[230px] min-h-[56px] px-6 rounded-2xl bg-[#22B14C] text-white font-black cursor-pointer"
                >
                  <span className="font-game text-lg">
                    {step3Wave ? '물속으로 내려놓기' : '물속에서 끌어올리기! 🌊'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 4. 게임 방법 1 */}
          {step === 3 && (
            <motion.div
              key="ft-4"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#E52521] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 1 · 실시간 자석 크레인 낚시!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  흔들리는 자석을 조준해서 발사하고 철 보물을 끌어올리세요!
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-4 flex-1 items-center">
                {[
                  {
                    emoji: '🧲',
                    title: '1. 터치해서 자석 발사!',
                    desc: '연못을 터치하거나 아래 발사 버튼을 누르면 그 방향으로 말굽자석이 슈웅~ 날아가요!',
                    bg: 'bg-sky-100',
                  },
                  {
                    emoji: '🧰',
                    title: '2. 자기장 더블 낚시!',
                    desc: '철 보물 근처에 닿으면 빛나는 자기장이 주변 철 보물까지 한꺼번에 끌어당겨요! (🧰 +2점)',
                    bg: 'bg-amber-100',
                  },
                  {
                    emoji: '🐡',
                    title: '3. 함정·복어 피하기!',
                    desc: '금반지·알루미늄 캔과 헤엄치는 가시 복어(🐡)에 부딪히면 하트가 1개 줄어들어요!',
                    bg: 'bg-rose-100',
                  },
                ].map((c) => (
                  <div
                    key={c.title}
                    className={`h-48 rounded-2xl border-[3px] border-slate-900 ${c.bg} p-4 flex flex-col items-center justify-center text-center gap-2 shadow-[0_4px_0_#0f172a]`}
                  >
                    <span className="text-3xl">{c.emoji}</span>
                    <div className="font-game text-xl text-slate-950">{c.title}</div>
                    <p className="text-xs font-bold text-slate-700 leading-relaxed">{c.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 5. 게임 방법 2 */}
          {step === 4 && (
            <motion.div
              key="ft-5"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#22B14C] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 2 · 60초 타임어택 준비 완료!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  하트 5개와 60초 안에 목표 철 보물을 모두 낚아보세요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
                <div className="flex items-center gap-3 flex-wrap justify-center">
                  <span className="rounded-2xl border-[3px] border-slate-900 bg-white px-4 py-2 font-game text-lg">
                    쉬움 · 목표 6점
                  </span>
                  <span className="rounded-2xl border-[3px] border-slate-900 bg-[#FBD000] px-4 py-2 font-game text-lg">
                    보통 · 목표 8점 + 복어 🐡
                  </span>
                  <span className="rounded-2xl border-[3px] border-slate-900 bg-[#E52521] text-white px-4 py-2 font-game text-lg">
                    도전 · 목표 10점 + 복어 2마리!
                  </span>
                </div>

                <p className="text-base font-extrabold text-slate-700 text-center max-w-lg">
                  헷갈릴 땐 위쪽 <strong>[💡 힌트]</strong> 버튼을 누르면 물속 철 보물에 반짝이 고리가 생겨요!
                </p>

                <button
                  type="button"
                  onClick={handleNext}
                  className="mario-btn min-w-[250px] min-h-[56px] px-8 rounded-2xl bg-[#22B14C] text-white font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-5 h-5 text-[#FBD000]" />
                  <span className="font-game text-xl">자석 보물 낚시 시작! ▶</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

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
          className="mario-btn min-w-[180px] min-h-[56px] px-6 rounded-2xl bg-[#E52521] text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          {step === TOTAL_STEPS - 1 ? (
            <>
              <Play className="w-5 h-5 fill-white" />
              <span className="font-game text-base">낚시 시작!</span>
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
