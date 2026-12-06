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
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { playBreak, playClick, playCoin, playSuccess } from '../../../utils/sound';

const TOTAL_STEPS = 5; // 0..2: 과학 원리 (3단계), 3..4: 게임 방법 (2단계)

/**
 * 2-Part Visual Tutorial for Science Stage 2-2 (자석 밀당 레이스):
 * Part 1 (Steps 1-3): N/S Poles, Repulsion (척력), Attraction (인력)
 * Part 2 (Steps 4-5): Game Controls & 5-Heart Rules
 */
export default function RaceTutorial({ onSkip }) {
  const [step, setStep] = useState(0);
  useSpeakTutorialStep(step);
  const [flipped, setFlipped] = useState(false);
  const [repelAnim, setRepelAnim] = useState(false);
  const [attractAnim, setAttractAnim] = useState(false);
  const [miniGoal, setMiniGoal] = useState(false);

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
              isGameSection ? 'bg-[#E52521] text-white' : 'bg-[#049CD8] text-white'
            }`}
          >
            {isGameSection ? <Gamepad2 className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
          </div>
          <div>
            <div className="font-game text-base md:text-lg text-slate-950 leading-none">
              {isGameSection ? '2부 · 밀당 레이스 게임 방법' : '1부 · 자석 N극·S극 과학 교실'}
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
          {/* 1. N극과 S극 */}
          {step === 0 && (
            <motion.div
              key="rt-1"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#049CD8] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  과학 원리 1 · 자석의 두 극
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  모든 자석은 빨간 &lsquo;N극&rsquo;과 파란 &lsquo;S극&rsquo; 두 얼굴을 갖고 있어요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5">
                <motion.div
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex h-24 w-72 rounded-3xl border-[4px] border-slate-950 shadow-[0_6px_0_#0f172a] overflow-hidden"
                >
                  <div
                    className={`flex-1 flex items-center justify-center font-game text-4xl text-white ${
                      flipped ? 'bg-[#049CD8]' : 'bg-[#E52521]'
                    }`}
                  >
                    {flipped ? 'S극' : 'N극'}
                  </div>
                  <div
                    className={`flex-1 flex items-center justify-center font-game text-4xl text-white ${
                      flipped ? 'bg-[#E52521]' : 'bg-[#049CD8]'
                    }`}
                  >
                    {flipped ? 'N극' : 'S극'}
                  </div>
                </motion.div>

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setFlipped((v) => !v);
                  }}
                  className="mario-btn min-w-[210px] min-h-[56px] px-6 rounded-2xl bg-[#FBD000] text-slate-950 font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-5 h-5" />
                  <span className="font-game text-lg">자석 뒤집어 보기!</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 2. 척력 (밀어내기) */}
          {step === 1 && (
            <motion.div
              key="rt-2"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#E52521] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  과학 원리 2 · 같은 극끼리는 밀어내요! (척력)
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  N극 + N극, S극 + S극처럼 같은 극이 만나면 서로 슝~! 밀어내요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
                <div className="w-full max-w-2xl h-32 rounded-3xl border-[3px] border-slate-900 bg-sky-50 px-6 flex items-center gap-4">
                  <div className="h-16 px-5 rounded-2xl bg-[#E52521] border-[3px] border-slate-900 text-white font-game text-2xl flex items-center">
                    N극
                  </div>
                  <span className="font-game text-2xl text-[#E52521]">⚡ ➔</span>
                  <motion.div
                    animate={repelAnim ? { x: 260 } : { x: 0 }}
                    transition={{ type: 'spring', stiffness: 180 }}
                    className="h-16 px-5 rounded-2xl bg-white border-[3px] border-slate-900 flex items-center gap-2 shadow-[0_4px_0_#0f172a]"
                  >
                    <span className="rounded-lg bg-[#E52521] text-white px-2.5 py-0.5 font-game text-xl">
                      N
                    </span>
                    <span className="text-3xl">🏎️</span>
                  </motion.div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playBreak();
                    setRepelAnim((v) => !v);
                  }}
                  className="mario-btn min-w-[230px] min-h-[56px] px-6 rounded-2xl bg-[#E52521] text-white font-black cursor-pointer"
                >
                  <span className="font-game text-lg">
                    {repelAnim ? '자동차 되돌리기' : '같은 극(N+N) 밀어보기! 💥'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 3. 인력 (끌어당기기) */}
          {step === 2 && (
            <motion.div
              key="rt-3"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#049CD8] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  과학 원리 3 · 다른 극끼리는 끌어당겨요! (인력)
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  N극 + S극처럼 서로 다른 극이 만나면 찰싹! 끌어당겨요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
                <div className="w-full max-w-2xl h-32 rounded-3xl border-[3px] border-slate-900 bg-amber-50 px-6 flex items-center justify-between">
                  <div className="h-16 px-5 rounded-2xl bg-[#049CD8] border-[3px] border-slate-900 text-white font-game text-2xl flex items-center">
                    S극
                  </div>
                  <motion.div
                    animate={attractAnim ? { x: -250 } : { x: 0 }}
                    transition={{ type: 'spring', stiffness: 180 }}
                    className="h-16 px-5 rounded-2xl bg-white border-[3px] border-slate-900 flex items-center gap-2 shadow-[0_4px_0_#0f172a]"
                  >
                    <span className="rounded-lg bg-[#E52521] text-white px-2.5 py-0.5 font-game text-xl">
                      N
                    </span>
                    <span className="text-3xl">🏎️</span>
                  </motion.div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playCoin();
                    setAttractAnim((v) => !v);
                  }}
                  className="mario-btn min-w-[230px] min-h-[56px] px-6 rounded-2xl bg-[#049CD8] text-white font-black cursor-pointer"
                >
                  <span className="font-game text-lg">
                    {attractAnim ? '다시 떼어놓기' : '다른 극(S+N) 당겨보기! 🧲'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 4. 게임 방법 1 */}
          {step === 3 && (
            <motion.div
              key="rt-4"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#E52521] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 1 · 500m 자석 부스터 대결!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  게이트가 요구하는 [밀기/당기기]에 맞춰 N극·S극을 쏴서 추월하세요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
                <div className="rounded-2xl border-[3px] border-slate-900 bg-sky-50 px-6 py-4 flex items-center gap-4 flex-wrap justify-center">
                  <span className="rounded-full bg-[#FBD000] border-2 border-slate-900 px-3 py-1 font-game text-base">
                    미션: 밀어라! (척력) 🚀
                  </span>
                  <span className="font-game text-xl text-slate-950">내 자동차 뒷극:</span>
                  <span className="rounded-xl bg-[#049CD8] border-2 border-slate-900 text-white px-4 py-1 font-game text-2xl">
                    S극
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      playSuccess();
                      setMiniGoal(true);
                    }}
                    className="mario-btn min-w-[170px] min-h-[56px] px-6 rounded-2xl bg-[#049CD8] text-white font-game text-xl ring-4 ring-[#FBD000] cursor-pointer"
                  >
                    🔵 S극 발사!
                  </button>
                  <span className="font-game text-lg text-[#16A34A]">
                    {miniGoal
                      ? '부스트 폭발! S + S = 같은 극이 밀어내서 최고 속도로 달려요! 🔥'
                      : '무슨 극을 발사해야 앞으로 튕겨 나갈까요?'}
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* 5. 게임 방법 2 */}
          {step === 4 && (
            <motion.div
              key="rt-5"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="mario-card w-full max-w-4xl h-full max-h-[450px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3"
            >
              <div className="text-center">
                <span className="rounded-full bg-[#22B14C] text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black">
                  게임 방법 2 · 라이벌 카를 이기고 1등 우승!
                </span>
                <h2 className="font-game text-2xl md:text-3xl text-slate-950 mt-1">
                  위쪽 레인의 라이벌 카보다 먼저 500m 🏁 결승선을 통과하세요!
                </h2>
              </div>

              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
                <div className="grid grid-cols-3 gap-3 w-full max-w-3xl text-center">
                  <div className="rounded-2xl border-[3px] border-slate-900 bg-sky-100 p-3.5">
                    <div className="text-2xl mb-1">🏎️💨</div>
                    <div className="font-game text-lg text-slate-950">실시간 속도 대결!</div>
                    <p className="text-xs font-bold text-slate-700 mt-1">
                      맞출 때마다 터보 불꽃과 함께 시속(km/h)이 쑥 올라가요!
                    </p>
                  </div>
                  <div className="rounded-2xl border-[3px] border-slate-900 bg-rose-100 p-3.5">
                    <div className="text-2xl mb-1">💔⬅️</div>
                    <div className="font-game text-lg text-slate-950">틀리면 뒤로 밀림!</div>
                    <p className="text-xs font-bold text-slate-700 mt-1">
                      잘못된 극을 쏘면 차가 뒤로 밀리고 하트가 1개 줄어요!
                    </p>
                  </div>
                  <div className="rounded-2xl border-[3px] border-slate-900 bg-amber-100 p-3.5">
                    <div className="text-2xl mb-1">🏁🏆</div>
                    <div className="font-game text-lg text-slate-950">1등 우승 도전!</div>
                    <p className="text-xs font-bold text-slate-700 mt-1">
                      우승하면 다음 과학 스테이지(2-3)가 열려요!
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="mario-btn min-w-[250px] min-h-[56px] px-8 rounded-2xl bg-[#22B14C] text-white font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-5 h-5 text-[#FBD000]" />
                  <span className="font-game text-xl">자석 밀당 레이스 시작! ▶</span>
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
              <span className="font-game text-base">레이스 시작!</span>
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
