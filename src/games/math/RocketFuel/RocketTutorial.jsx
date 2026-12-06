import { useState } from 'react';
import { useSpeakTutorialStep } from '../../../utils/speech';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FastForward,
  Gamepad2,
  Play,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { playClick, playCoin, playSuccess } from '../../../utils/sound';

const TOTAL_STEPS = 5; // 0..2: 1부 수학 원리, 3..4: 2부 게임 방법

/**
 * 2-Part Visual Tutorial for Math Stage 1-3 (우주선 연료 채우기):
 * Part 1 (Steps 1-3): Grouping concept, 9x = 10x - x trick, Commutative & Missing-factor
 * Part 2 (Steps 4-5): Arcade Shooter Controls & Boss/Mission Overview
 */
export default function RocketTutorial({ onSkip }) {
  const [step, setStep] = useState(0);
  useSpeakTutorialStep(step);
  const [packs, setPacks] = useState(2);
  const [trickN, setTrickN] = useState(4);
  const [flipped, setFlipped] = useState(false);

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
    <div data-tutorial className="mario-sky-bg fixed inset-0 z-30 h-[100dvh] w-screen overflow-hidden flex flex-col p-3 md:p-4 gap-2">
      <header className="shrink-0 flex items-center justify-between gap-2">
        <div className="hud-pill rounded-2xl bg-[#FFFDF5] px-4 py-1.5 flex items-center gap-2.5">
          <div
            className={`h-9 w-9 rounded-xl border-2 border-slate-900 flex items-center justify-center ${
              isGameSection ? 'bg-[#E52521] text-white' : 'bg-[#7C3AED] text-white'
            }`}
          >
            {isGameSection ? <Gamepad2 className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
          </div>
          <div>
            <div className="font-game text-base md:text-lg text-slate-950 leading-none">
              {isGameSection ? '2부 · 우주선 게임 방법' : '1부 · 9단 & 묶어 세기 수학 교실'}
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
            <span>1부. 수학 원리 (1~3)</span>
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
          {/* 1부-1: 곱셈은 묶어 세기! */}
          {step === 0 && (
            <motion.div
              key="rt-1"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[430px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-2.5"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#7C3AED] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  수학 원리 1 · 곱셈 = 똑같은 묶음으로 더하기!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  9칸짜리 연료팩을 1팩씩 추가하며 묶어 세어 보세요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3">
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  {Array.from({ length: packs }).map((_, pIdx) => (
                    <motion.div
                      key={pIdx}
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="rounded-2xl border-[3px] border-slate-900 bg-slate-900 p-2 grid grid-cols-3 gap-1 shadow-[0_4px_0_#334155]"
                    >
                      {Array.from({ length: 9 }).map((__, cIdx) => (
                        <span
                          key={cIdx}
                          className="h-5 w-5 rounded-md bg-[#FBD000] border border-amber-700"
                        />
                      ))}
                    </motion.div>
                  ))}
                </div>

                <div className="rounded-2xl border-[3px] border-slate-900 bg-sky-50 px-5 py-2 font-game text-xl md:text-2xl text-slate-950">
                  {Array.from({ length: packs })
                    .map(() => '9')
                    .join(' + ')}{' '}
                  = <span className="text-[#E52521]">9 × {packs}</span> ={' '}
                  <span className="text-[#22B14C]">{9 * packs}개</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playCoin();
                    setPacks((p) => (p >= 4 ? 1 : p + 1));
                  }}
                  className="mario-btn min-w-[230px] min-h-[56px] px-6 rounded-2xl bg-[#049CD8] text-white font-game text-lg cursor-pointer"
                >
                  + 9개 연료팩 {packs >= 4 ? '처음(1팩)으로' : '1팩 더 추가!'} 🔋
                </button>
              </div>
            </motion.div>
          )}

          {/* 1부-2: 9단의 10-1 마법! */}
          {step === 1 && (
            <motion.div
              key="rt-2"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[430px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-2.5"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#FBD000] text-slate-950 border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  수학 원리 2 · 9단의 비밀 (10에서 1 빼기 & 합이 9 마법!)
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  9는 10보다 1 작아요! 숫자를 눌러 9단 마법을 확인해 보세요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3">
                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  {[2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        playCoin();
                        setTrickN(n);
                      }}
                      className={`mario-btn min-w-[56px] min-h-[56px] px-3 rounded-2xl font-game text-lg cursor-pointer ${
                        trickN === n ? 'bg-[#E52521] text-white' : 'bg-white text-slate-900'
                      }`}
                    >
                      9×{n}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-3xl">
                  <div className="rounded-2xl border-[3px] border-slate-900 bg-amber-50 p-3.5 text-center">
                    <div className="text-xs font-black text-amber-800">비법 ① 10묶음에서 빼기!</div>
                    <div className="font-game text-xl md:text-2xl text-slate-950 mt-1">
                      10 × {trickN} (<span className="text-[#049CD8]">{10 * trickN}</span>) −{' '}
                      {trickN} = <span className="text-[#E52521]">{9 * trickN}</span>
                    </div>
                  </div>
                  <div className="rounded-2xl border-[3px] border-slate-900 bg-emerald-50 p-3.5 text-center">
                    <div className="text-xs font-black text-emerald-800">비법 ② 두 자리의 합 = 9!</div>
                    <div className="font-game text-xl md:text-2xl text-slate-950 mt-1">
                      <span className="text-[#7C3AED]">{Math.floor((9 * trickN) / 10)}</span> +{' '}
                      <span className="text-[#22B14C]">{(9 * trickN) % 10}</span> ={' '}
                      <span className="text-[#E52521]">9!</span> (앞자리는 {trickN}보다 1 작음!)
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 1부-3: 거꾸로 묶기 & 빈칸 찾기 */}
          {step === 2 && (
            <motion.div
              key="rt-3"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[430px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-2.5"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#22B14C] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  수학 원리 3 · 순서를 바꿔도 결과는 똑같고, 빈칸도 찾아요!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  9 × 4 와 4 × 9는 둘 다 36! 거꾸로 문제도 찰칵!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-3xl">
                  <div className="rounded-2xl border-[3px] border-slate-900 bg-sky-50 p-4 flex flex-col items-center justify-center gap-2">
                    <motion.div
                      animate={{ rotate: flipped ? 180 : 0 }}
                      className="font-game text-2xl md:text-3xl text-slate-950"
                    >
                      {flipped ? '4 × 9 = 36' : '9 × 4 = 36'}
                    </motion.div>
                    <button
                      type="button"
                      onClick={() => {
                        playCoin();
                        setFlipped((v) => !v);
                      }}
                      className="mario-btn min-w-[180px] min-h-[56px] px-4 rounded-2xl bg-[#FBD000] text-slate-950 font-game text-base cursor-pointer"
                    >
                      앞뒤 뒤집어 보기 🔄
                    </button>
                  </div>

                  <div className="rounded-2xl border-[3px] border-slate-900 bg-rose-50 p-4 flex flex-col items-center justify-center text-center gap-1.5">
                    <div className="text-xs font-black text-rose-700">은하 보스전 비밀 문제!</div>
                    <div className="font-game text-2xl md:text-3xl text-slate-950">
                      9 × <span className="text-[#E52521]">□</span> = 54
                    </div>
                    <p className="text-sm font-extrabold text-slate-700">
                      9가 몇 묶음이면 54일까요? 앞자리 <strong>5 + 1 = 6묶음!</strong>
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 2부-1: 게임 방법 1 */}
          {step === 3 && (
            <motion.div
              key="rt-4"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[430px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-2.5"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#E52521] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 1 · 60fps 우주선 메테오 레이저 슈팅!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  날아오는 소행성 중 정답 번호를 터치해 레이저로 명중시키세요!
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-4 flex-1 items-center">
                {[
                  {
                    emoji: '☄️',
                    title: '1. 터치 또는 버튼 발사!',
                    desc: '우주 화면의 소행성을 직접 터치하거나 오른쪽 숫자 버튼으로 레이저를 쏘세요!',
                    bg: 'bg-sky-100',
                  },
                  {
                    emoji: '🛰️🔥',
                    title: '2. 보너스 위성 & 피버!',
                    desc: '황금 위성(⭐)을 맞히면 보너스 코인! 3연속 명중하면 무지개 메가 레이저 발동!',
                    bg: 'bg-amber-100',
                  },
                  {
                    emoji: '🛡️❤️',
                    title: '3. 방어막 & 하트 5개',
                    desc: '틀린 답을 쏘거나 소행성이 아래 방어막에 닿으면 하트가 1개 줄어들어요!',
                    bg: 'bg-rose-100',
                  },
                ].map((c) => (
                  <div
                    key={c.title}
                    className={`h-44 rounded-2xl border-[3px] border-slate-900 ${c.bg} p-4 flex flex-col items-center justify-center text-center gap-2 shadow-[0_4px_0_#0f172a]`}
                  >
                    <span className="text-3xl">{c.emoji}</span>
                    <div className="font-game text-lg md:text-xl text-slate-950">{c.title}</div>
                    <p className="text-xs font-bold text-slate-700 leading-relaxed">{c.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 2부-2: 게임 방법 2 */}
          {step === 4 && (
            <motion.div
              key="rt-5"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[430px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-2.5"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#22B14C] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 2 · 연료를 100% 채우고 로켓 발사!! 🚀
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  달 탐사 ➔ 화성 탐사 ➔ 은하 보스전까지 모두 정복해 보세요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
                <div className="flex items-center gap-3 flex-wrap justify-center">
                  <span className="rounded-2xl border-[3px] border-slate-900 bg-white px-4 py-2 font-game text-lg">
                    🌙 달 · 9단 (6칸)
                  </span>
                  <span className="rounded-2xl border-[3px] border-slate-900 bg-[#FBD000] px-4 py-2 font-game text-lg">
                    🪐 화성 · 6~9단 (8칸)
                  </span>
                  <span className="rounded-2xl border-[3px] border-slate-900 bg-[#7C3AED] text-white px-4 py-2 font-game text-lg">
                    👾 보스 · 빈칸 곱셈 (HP 8)
                  </span>
                </div>

                <p className="text-base font-extrabold text-slate-700 text-center max-w-xl">
                  어려울 땐 <strong>[💡 힌트]</strong> 버튼을 누르면 묶음 비법 설명과 함께 정답 소행성에 황금 조준경이 켜져요!
                </p>

                <button
                  type="button"
                  onClick={handleNext}
                  className="mario-btn min-w-[250px] min-h-[56px] px-8 rounded-2xl bg-[#22B14C] text-white font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Rocket className="w-5 h-5 text-[#FBD000]" />
                  <span className="font-game text-xl">우주선 출격하기! ▶</span>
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
              <span className="font-game text-base">출격 시작!</span>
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
