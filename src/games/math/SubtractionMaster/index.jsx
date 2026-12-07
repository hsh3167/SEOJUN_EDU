import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  HeartCrack,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
} from 'lucide-react';
import TopHud from '../../../components/TopHud';
import { fxBus } from '../../../components/FxCanvas';
import { useAcademyStore } from '../../../store/useAcademyStore';
import {
  playBreak,
  playClick,
  playCoin,
  playFever,
  playGameOver,
  playSoftHint,
  playSuccess,
  playWrong,
} from '../../../utils/sound';
import MasterTutorial from './MasterTutorial';
import { useSpeakOnChange } from '../../../utils/speech';
import {
  applyBorrowMark,
  createMasterState,
  generateMasterProblem,
  getColumnExpectation,
  submitDigit,
} from './masterEngine';
import { stageCode } from '../../../data/academyData';

const MODES = [
  { id: 'practice', label: '연습', desc: '차근차근 필산' },
  { id: 'real', label: '실전', desc: '혼합 받아내림' },
  { id: 'boss', label: '보스전', desc: '숫자 보스 대결!' },
];

const ROUND_TOTAL = 5;
const MAX_HEARTS = 5;

export default function SubtractionMaster({ onBackHome, onGoNextStage, onOpenCollection, nextLabel }) {
  const feverActive = useAcademyStore((s) => s.feverActive);
  const addReward = useAcademyStore((s) => s.addReward);
  const resetCombo = useAcademyStore((s) => s.resetCombo);
  const completeStage = useAcademyStore((s) => s.completeStage);

  const [showIntro, setShowIntro] = useState(true);
  const [mode, setMode] = useState('real');
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [gameOver, setGameOver] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [state, setState] = useState(() =>
    createMasterState(generateMasterProblem('real', 0), 'real'),
  );
  const [showHint, setShowHint] = useState(false);
  const [wrongShake, setWrongShake] = useState(false);
  const [flashRed, setFlashRed] = useState(false);
  const [bossHit, setBossHit] = useState(false);
  const [missedList, setMissedList] = useState([]);
  const [roundDone, setRoundDone] = useState(false);

  const expectation = getColumnExpectation(state);

  // Read aloud: each new problem, and the hint when it is opened.
  useSpeakOnChange(`${state.problem.a} - ${state.problem.b} = ?`, { enabled: !showIntro && !gameOver, delay: 300 });
  useSpeakOnChange(showHint ? expectation.hintText : '', { enabled: !showIntro, delay: 80 });

  const startMode = (nextMode) => {
    playClick();
    resetCombo();
    setMode(nextMode);
    setHearts(MAX_HEARTS);
    setGameOver(false);
    setQuestionIndex(0);
    setMissedList([]);
    setRoundDone(false);
    setShowHint(false);
    setState(createMasterState(generateMasterProblem(nextMode, 0), nextMode));
  };

  const handleBorrowTap = () => {
    if (state.activeCol === 'complete' || roundDone || gameOver) return;
    const res = applyBorrowMark(state);
    if (res.changed) {
      playBreak();
      setState(res.state);
      fxBus.shockwave({ color: '#FBD000' });
      fxBus.comicText({ text: '받아내림!', color: '#FBD000' });
    } else {
      playSoftHint();
      setShowHint(true);
    }
  };

  const handleDigitTap = (digit) => {
    if (state.activeCol === 'complete' || roundDone || gameOver) return;
    const res = submitDigit(state, digit);

    if (!res.correct) {
      playWrong();
      resetCombo();
      setWrongShake(true);
      setFlashRed(true);
      setShowHint(true);
      setState(res.state);
      fxBus.comicText({ text: '오답! -1❤️', color: '#ef4444' });
      setTimeout(() => setWrongShake(false), 300);
      setTimeout(() => setFlashRed(false), 220);

      const nextHearts = Math.max(0, hearts - 1);
      setHearts(nextHearts);
      if (nextHearts <= 0) {
        playGameOver();
        setGameOver(true);
      }
      return;
    }

    setState(res.state);
    setShowHint(false);

    if (res.state.activeCol !== 'complete') {
      playClick();
      fxBus.burst({ color: '#38bdf8', count: 10 });
      return;
    }

    const noMistake = res.state.mistakes === 0;
    if (!noMistake) {
      setMissedList((prev) => [...prev, res.state.problem]);
    }
    const baseCoins = mode === 'boss' ? 35 : mode === 'real' ? 28 : 22;
    const reward = addReward({ baseCoins, baseStars: 1, noMistake });

    if (reward.feverActive) playFever();
    else playSuccess();
    setTimeout(() => playCoin(), 200);
    setBossHit(true);
    setTimeout(() => setBossHit(false), 450);

    fxBus.confetti({ count: 48 });
    fxBus.comicText({
      text: reward.feverActive
        ? `FEVER x2! +${reward.earnedCoins}`
        : `정답! +${reward.earnedCoins}`,
      color: '#FBD000',
    });

    const nextIdx = questionIndex + 1;
    setTimeout(() => {
      if (nextIdx >= ROUND_TOTAL) {
        completeStage('math-2', { stars: 3, coins: 40 });
        setRoundDone(true);
      } else {
        setQuestionIndex(nextIdx);
        setShowHint(false);
        setState(createMasterState(generateMasterProblem(mode, nextIdx), mode));
      }
    }, 1150);
  };

  const { problem, borrowLog, answerDigits, activeCol } = state;
  const { digitsA, digitsB } = problem;

  const colStyle = (col) =>
    activeCol === col
      ? 'bg-amber-200/90 ring-2 ring-amber-500 rounded-2xl'
      : 'rounded-2xl';

  return (
    <div
      className={`mario-sky-bg relative h-[100dvh] w-screen overflow-hidden flex flex-col ${
        feverActive ? 'ring-4 ring-inset ring-[#FBD000]' : ''
      }`}
    >
      {flashRed && (
        <div className="pointer-events-none fixed inset-0 z-40 bg-rose-600/25 ring-8 ring-inset ring-rose-500" />
      )}

      {showIntro && <MasterTutorial onSkip={() => setShowIntro(false)} />}

      <TopHud
        backLabel="지도로"
        onBack={() => {
          resetCombo();
          onBackHome();
        }}
        onOpenCollection={onOpenCollection}
        centerSlot={
          <div className="flex items-center gap-1.5">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => startMode(m.id)}
                className={`mario-btn min-w-[56px] min-h-[56px] px-3 rounded-2xl font-black cursor-pointer ${
                  mode === m.id
                    ? 'bg-[#FBD000] text-slate-950'
                    : 'bg-white text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span className="font-game text-sm md:text-base">{m.label}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                playClick();
                setShowIntro(true);
              }}
              className="mario-btn min-w-[56px] min-h-[56px] px-3 rounded-2xl bg-white hover:bg-sky-50 text-slate-950 font-black flex items-center gap-1 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span className="font-game text-sm md:text-base">원리</span>
            </button>

            <div
              aria-label={`남은 하트 ${hearts}개`}
              className="hud-pill h-12 px-3 rounded-2xl bg-white flex items-center gap-1"
            >
              {Array.from({ length: MAX_HEARTS }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`w-4 h-4 transition ${
                    idx < hearts ? 'text-[#E52521] fill-[#E52521]' : 'text-slate-300 fill-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>
        }
      />

      {/* Main 2-Column Mastery Arena */}
      <main className="flex-1 min-h-0 p-3 md:p-4 grid grid-cols-12 gap-4">
        {/* Left: Giant Vertical Subtraction Chalkboard */}
        <section className="col-span-6 mario-card rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#049CD8] text-white border-2 border-slate-900 px-3.5 py-1 text-xs font-black">
              STAGE {stageCode('math-2')} · 세로셈 마스터 ({MODES.find((m) => m.id === mode)?.desc}) ·{' '}
              {Math.min(questionIndex + 1, ROUND_TOTAL)}/{ROUND_TOTAL}
            </span>
            {mode === 'boss' && (
              <motion.div
                animate={bossHit ? { x: [-5, 5, -4, 4, 0] } : {}}
                className="flex items-center gap-1.5 rounded-full bg-rose-100 border-2 border-slate-900 px-3 py-1 text-xs font-black text-[#E52521]"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>보스 HP {ROUND_TOTAL - questionIndex}/{ROUND_TOTAL}</span>
              </motion.div>
            )}
          </div>

          <motion.div
            animate={wrongShake ? { x: [-8, 8, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.25 }}
            className="flex-1 min-h-0 flex items-center justify-center"
          >
            <div className="grid grid-cols-4 gap-x-3 gap-y-1 text-center items-end font-mono w-full max-w-[360px]">
              {/* Borrow Row */}
              <div className="h-12" />
              <div className="h-12 flex items-end justify-center">
                {borrowLog.hToT && (
                  <motion.span
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    className="text-xl font-black text-[#E52521] bg-rose-100 border-2 border-rose-400 rounded-xl px-2.5 py-0.5"
                  >
                    {borrowLog.hAfter}
                  </motion.span>
                )}
              </div>
              <div className="h-12 flex items-end justify-center gap-1">
                {borrowLog.hToT && !borrowLog.tToO && (
                  <motion.span
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    className="text-xl font-black text-[#049CD8] bg-sky-100 border-2 border-sky-400 rounded-xl px-2 py-0.5"
                  >
                    {borrowLog.tFirst}
                  </motion.span>
                )}
                {borrowLog.hToT && borrowLog.tToO && (
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-bold text-slate-400 line-through">
                      {borrowLog.tFirst}
                    </span>
                    <motion.span
                      initial={{ scale: 0.4 }}
                      animate={{ scale: 1 }}
                      className="text-xl font-black text-[#E52521] bg-rose-100 border-2 border-rose-400 rounded-xl px-2 py-0.5"
                    >
                      {borrowLog.tAfter}
                    </motion.span>
                  </div>
                )}
                {!borrowLog.hToT && borrowLog.tToO && (
                  <motion.span
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    className="text-xl font-black text-[#E52521] bg-rose-100 border-2 border-rose-400 rounded-xl px-2 py-0.5"
                  >
                    {borrowLog.tAfter}
                  </motion.span>
                )}
              </div>
              <div className="h-12 flex items-end justify-center">
                {borrowLog.tToO && (
                  <motion.span
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    className="text-xl font-black text-[#16A34A] bg-emerald-100 border-2 border-emerald-400 rounded-xl px-2 py-0.5"
                  >
                    {borrowLog.oAfter}
                  </motion.span>
                )}
              </div>

              {/* Minuend A */}
              <div />
              <div
                className={`py-1 text-5xl xl:text-6xl font-black ${colStyle('hundreds')} ${
                  borrowLog.hToT ? 'text-slate-400 line-through' : 'text-slate-950'
                }`}
              >
                {digitsA.h}
              </div>
              <div
                className={`py-1 text-5xl xl:text-6xl font-black ${colStyle('tens')} ${
                  borrowLog.hToT || borrowLog.tToO
                    ? 'text-slate-400 line-through'
                    : 'text-slate-950'
                }`}
              >
                {digitsA.t}
              </div>
              <div
                className={`py-1 text-5xl xl:text-6xl font-black ${colStyle('ones')} ${
                  borrowLog.tToO ? 'text-slate-400 line-through' : 'text-slate-950'
                }`}
              >
                {digitsA.o}
              </div>

              {/* Subtrahend B */}
              <div className="text-5xl xl:text-6xl font-black text-slate-700 border-b-[4px] border-slate-950 pb-2">
                -
              </div>
              <div
                className={`text-5xl xl:text-6xl font-black text-slate-950 border-b-[4px] border-slate-950 pb-2 ${colStyle(
                  'hundreds',
                )}`}
              >
                {digitsB.h}
              </div>
              <div
                className={`text-5xl xl:text-6xl font-black text-slate-950 border-b-[4px] border-slate-950 pb-2 ${colStyle(
                  'tens',
                )}`}
              >
                {digitsB.t}
              </div>
              <div
                className={`text-5xl xl:text-6xl font-black text-slate-950 border-b-[4px] border-slate-950 pb-2 ${colStyle(
                  'ones',
                )}`}
              >
                {digitsB.o}
              </div>

              {/* Answer Input Row */}
              <div />
              {['hundreds', 'tens', 'ones'].map((col) => {
                const val =
                  col === 'hundreds'
                    ? answerDigits.h
                    : col === 'tens'
                      ? answerDigits.t
                      : answerDigits.o;
                const isActive = activeCol === col;
                return (
                  <div
                    key={col}
                    className={`mt-2 h-16 flex items-center justify-center rounded-2xl border-[3px] text-5xl font-black ${
                      val !== null
                        ? 'border-emerald-500 bg-emerald-50 text-[#16A34A]'
                        : isActive
                          ? 'border-[#E52521] bg-[#FBD000]/45 text-[#E52521] animate-pulse'
                          : 'border-slate-200 bg-slate-50 text-slate-300'
                    }`}
                  >
                    {val !== null ? val : isActive ? '?' : ''}
                  </div>
                );
              })}
            </div>
          </motion.div>

          <div
            className={`rounded-2xl border-[2.5px] border-slate-900 px-4 py-2.5 flex items-center gap-2 ${
              showHint || activeCol === 'complete'
                ? 'bg-[#FBD000] text-slate-950'
                : 'bg-sky-50 text-sky-950'
            }`}
          >
            <Sparkles className="w-5 h-5 shrink-0 text-[#E52521]" />
            <span className="font-game text-base xl:text-xl">
              {showHint || activeCol === 'complete'
                ? expectation.hintText
                : `${
                    activeCol === 'ones'
                      ? '1의 자리'
                      : activeCol === 'tens'
                        ? '10의 자리'
                        : '100의 자리'
                  } 차례예요! 틀리면 하트가 1개 줄어들어요.`}
            </span>
          </div>
        </section>

        {/* Right: Chunky Mario Arcade Keypad */}
        <section className="col-span-6 mario-card rounded-3xl bg-[#FFFDF5] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="font-game text-xl text-slate-950">정답 숫자 패드</span>
            <button
              type="button"
              onClick={handleBorrowTap}
              disabled={!expectation.needsBorrow}
              className={`mario-btn min-w-[56px] min-h-[56px] px-4 rounded-2xl font-black text-sm flex items-center gap-1.5 ${
                expectation.needsBorrow
                  ? 'bg-[#FBD000] text-slate-950 cursor-pointer animate-pulse'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span className="font-game text-base">받아내림 ↙ 표시하기</span>
            </button>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-3 grid-rows-4 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleDigitTap(num)}
                className="mario-btn min-w-[56px] min-h-[56px] rounded-2xl bg-gradient-to-b from-white to-slate-100 hover:from-amber-50 hover:to-amber-100 font-game text-3xl text-slate-950 flex items-center justify-center cursor-pointer"
              >
                {num}
              </button>
            ))}

            <button
              type="button"
              onClick={handleBorrowTap}
              className={`mario-btn min-w-[56px] min-h-[56px] rounded-2xl font-game text-base flex items-center justify-center cursor-pointer ${
                expectation.needsBorrow ? 'bg-[#049CD8] text-white' : 'bg-sky-100 text-sky-900'
              }`}
            >
              받아내림 ↙
            </button>

            <button
              type="button"
              onClick={() => handleDigitTap(0)}
              className="mario-btn min-w-[56px] min-h-[56px] rounded-2xl bg-gradient-to-b from-white to-slate-100 hover:from-amber-50 hover:to-amber-100 font-game text-3xl text-slate-950 flex items-center justify-center cursor-pointer"
            >
              0
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setShowHint((v) => !v);
              }}
              className="mario-btn min-w-[56px] min-h-[56px] rounded-2xl bg-[#FBD000] text-slate-950 font-game text-base flex items-center justify-center gap-1 cursor-pointer"
            >
              <Lightbulb className="w-5 h-5" />
              <span>힌트</span>
            </button>
          </div>
        </section>
      </main>

      {/* Game Over Modal (3 Mistakes) */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mario-card max-w-md w-full rounded-3xl bg-[#FFFDF5] p-6 text-center flex flex-col items-center gap-4"
            >
              <div className="h-16 w-16 rounded-2xl bg-[#E52521] border-[3px] border-slate-900 shadow-[0_4px_0_#0f172a] flex items-center justify-center">
                <HeartCrack className="w-9 h-9 text-white" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1 rounded-full bg-rose-100 border-2 border-rose-400 text-[#E52521] px-3 py-0.5 text-xs font-black mb-1.5">
                  GAME OVER · 하트를 모두 잃었어요!
                </div>
                <h2 className="font-game text-3xl text-slate-950">아쉬워요! 다시 도전할까요?</h2>
                <p className="text-sm font-bold text-slate-600 mt-1">
                  모자라면 [받아내림 ↙]을 먼저 누르고, 막히면 [💡 힌트]를 활용해 보세요!
                </p>
              </div>

              <div className="flex items-center gap-3 w-full">
                <button
                  type="button"
                  onClick={() => startMode(mode)}
                  className="mario-btn flex-1 min-h-[56px] rounded-2xl bg-[#22B14C] text-white font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span className="font-game text-lg">다시 도전하기!</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    resetCombo();
                    onBackHome();
                  }}
                  className="mario-btn flex-1 min-h-[56px] rounded-2xl bg-white text-slate-950 font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="font-game text-base">지도로 가기</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Round Clear Modal */}
      <AnimatePresence>
        {roundDone && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mario-card max-w-md w-full rounded-3xl bg-[#FFFDF5] p-6 text-center flex flex-col items-center gap-4"
            >
              <div className="h-16 w-16 rounded-2xl bg-[#FBD000] border-[3px] border-slate-900 shadow-[0_4px_0_#0f172a] flex items-center justify-center">
                <Trophy className="w-9 h-9 text-[#E52521]" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1 rounded-full bg-[#22B14C] text-white px-3 py-0.5 text-xs font-black mb-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  STAGE {stageCode('math-2')} 클리어!
                </div>
                <h2 className="font-game text-3xl text-slate-950">세로셈 마스터 등극!!</h2>
                <p className="text-sm font-bold text-slate-600 mt-1">
                  3자리 받아내림 뺄셈 {ROUND_TOTAL}문제를 멋지게 정복했어요!
                </p>
              </div>

              {missedList.length > 0 && (
                <div className="w-full rounded-2xl border-2 border-slate-900 bg-amber-50 p-3 text-left">
                  <div className="text-xs font-black text-amber-900 mb-1">
                    한 번 더 확인해 볼 문제
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {missedList.map((m, i) => (
                      <span
                        key={i}
                        className="rounded-lg bg-white border border-slate-300 px-2 py-0.5 text-xs font-bold text-slate-800"
                      >
                        {m.a} - {m.b} = {m.answer}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 w-full">
                <button
                  type="button"
                  onClick={() => startMode(mode)}
                  className="mario-btn flex-1 min-h-[56px] rounded-2xl bg-[#FBD000] text-slate-950 font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="font-game text-base">다시 도전!</span>
                </button>
                {onGoNextStage && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onGoNextStage();
                    }}
                    className="mario-btn flex-1 min-h-[56px] rounded-2xl bg-[#22B14C] text-white font-black flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#FBD000]" />
                    <span className="font-game text-base">{nextLabel || '다음 스테이지'} ▶</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onBackHome();
                  }}
                  className="mario-btn flex-1 min-h-[56px] rounded-2xl bg-[#E52521] text-white font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="font-game text-base">지도로 가기</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
