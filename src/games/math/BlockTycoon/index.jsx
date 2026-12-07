import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  Hammer,
  HandHeart,
  Heart,
  HeartCrack,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import TopHud from '../../../components/TopHud';
import { useSpeakOnChange } from '../../../utils/speech';
import AssetImage from '../../../components/AssetImage';
import { fxBus } from '../../../components/FxCanvas';
import { CHARACTERS, SHOP_LEVELS } from '../../../data/academyData';
import { getShopLevel } from '../../../data/castleData';
import { useAcademyStore } from '../../../store/useAcademyStore';
import {
  playBreak,
  playClick,
  playCoin,
  playFever,
  playGameOver,
  playSuccess,
  playWrong,
} from '../../../utils/sound';
import BorrowTutorial from './BorrowTutorial';
import VerticalMathBoard from './VerticalMathBoard';
import {
  createRoundState,
  evaluatePlayerAction,
  generateProblem,
  getPlaceGoalText,
  getRequiredAction,
} from './mathEngine';
import { stageCode } from '../../../data/academyData';

const DIFFICULTIES = [
  { id: 'easy', label: '쉬움', desc: '받아내림 1회' },
  { id: 'normal', label: '보통', desc: '받아내림 2회' },
  { id: 'challenge', label: '도전', desc: '가운데 0!' },
];

const CUSTOMER_LINES = {
  hana: (b) => `깔깔! 블록 ${b}개로 웃음 성을 지을 거예요. 주세요!`,
  jiho: (b) => `와! 로켓 만들게 블록 ${b}개 주세요! 얼른 만들고 싶어요!`,
  teacher: (b) => `칭찬 별 줄게요! 블록 ${b}개를 정확하게 부탁해요.`,
  minhyuk: (b) => `사장님! 멋진 블록 ${b}개만 딱 맞춰서 포장해 주세요!`,
  auntie: (b) => `어머, 사장님! 블록 ${b}개만 주세요. 대파는 덤이에요!`,
  dad: (b) => `흐읍! 블록 ${b}개쯤이야 한 손으로 들고 갈게!`,
  mom: (b) => `우리 아기 히어로! 블록 ${b}개 부탁해요. 고마워요!`,
  spider: (b) => `거미줄 출동 전! 블록 ${b}개 빠르게 보급해 주세요!`,
};

const ROUND_SIZE = 5;
const MAX_HEARTS = 5;

function VisualBlockPile({ count, unit }) {
  const displayCount = Math.min(count, 18);

  if (unit === 100) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-1 max-h-[50px] overflow-hidden">
        {Array.from({ length: displayCount }).map((_, idx) => (
          <div
            key={idx}
            className="h-7 w-7 rounded-md bg-gradient-to-b from-sky-400 to-blue-600 border-2 border-slate-900 shadow-sm flex items-center justify-center text-[9px] font-black text-white"
          >
            100
          </div>
        ))}
      </div>
    );
  }

  if (unit === 10) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-1 max-h-[50px] overflow-hidden">
        {Array.from({ length: displayCount }).map((_, idx) => (
          <div
            key={idx}
            className="h-7 w-3 rounded-sm bg-gradient-to-b from-yellow-300 to-amber-500 border-[1.5px] border-slate-900 shadow-sm"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-1 max-h-[50px] overflow-hidden">
      {Array.from({ length: displayCount }).map((_, idx) => (
        <div
          key={idx}
          className="h-4 w-4 rounded-[4px] bg-gradient-to-b from-emerald-400 to-green-600 border-[1.5px] border-slate-900 shadow-sm"
        />
      ))}
    </div>
  );
}

export default function BlockTycoon({ onBackHome, onOpenCollection, onGoAdvanced, nextLabel }) {
  // The shop background grows with the castle: one step per finished castle era.
  const castleBuilt = useAcademyStore((s) => s.castleBuilt);
  const shopLevel = getShopLevel(castleBuilt || []);
  const unlockedCharacters = useAcademyStore((s) => s.unlockedCharacters);
  const feverActive = useAcademyStore((s) => s.feverActive);
  const markTutorialSeen = useAcademyStore((s) => s.markTutorialSeen);
  const addReward = useAcademyStore((s) => s.addReward);
  const resetCombo = useAcademyStore((s) => s.resetCombo);
  const completeStage = useAcademyStore((s) => s.completeStage);

  // Always show tutorial on entry; player skips or completes to start
  const [showTutorial, setShowTutorial] = useState(true);
  const [difficulty, setDifficulty] = useState('easy');
  const [customerIndex, setCustomerIndex] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [gameOver, setGameOver] = useState(false);
  const [round, setRound] = useState(() => createRoundState(generateProblem('easy')));
  const [mood, setMood] = useState('idle'); // 'idle' | 'surprised' | 'happy'
  const [shaking, setShaking] = useState(false);
  const [flashWhite, setFlashWhite] = useState(false);
  const [flashRed, setFlashRed] = useState(false);
  const [mistakeReason, setMistakeReason] = useState(null);
  const [hintActive, setHintActive] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [clearSummary, setClearSummary] = useState(null);
  const [sessionDone, setSessionDone] = useState(false);

  const customerRef = useRef(null);
  const colRefs = {
    hundreds: useRef(null),
    tens: useRef(null),
    ones: useRef(null),
  };
  const nextTimerRef = useRef(null);
  const hintTimerRef = useRef(null);
  const mistakeTimerRef = useRef(null);
  const phaseGraceUntilRef = useRef(0);

  const currentShop = SHOP_LEVELS.find((s) => s.level === shopLevel) || SHOP_LEVELS[0];

  // Basic characters plus the special ones that came with finished castle eras.
  const customerPool = useMemo(
    () => CHARACTERS.filter((c) => !c.isVip || unlockedCharacters.includes(c.id)),
    [unlockedCharacters],
  );

  const currentCustomer = customerPool[customerIndex % customerPool.length] || CHARACTERS[0];
  const required = getRequiredAction(round);
  const placeGoalText = getPlaceGoalText(round);

  const fullSpeech = useMemo(() => {
    if (round.phase === 'complete') {
      return `우와, 완벽해요! 남은 블록 ${round.problem.answer}개까지 정확해요!`;
    }
    const lineFn = CUSTOMER_LINES[currentCustomer.id] || CUSTOMER_LINES.minhyuk;
    return lineFn(round.problem.b);
  }, [currentCustomer.id, round.phase, round.problem.answer, round.problem.b]);

  useEffect(() => {
    setTypedText('');
    let idx = 0;
    const interval = setInterval(() => {
      idx += 1;
      setTypedText(fullSpeech.slice(0, idx));
      if (idx >= fullSpeech.length) clearInterval(interval);
    }, 18);
    return () => clearInterval(interval);
  }, [fullSpeech]);

  useEffect(() => {
    return () => {
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
      if (mistakeTimerRef.current) clearTimeout(mistakeTimerRef.current);
    };
  }, []);

  const spawnCustomer = (nextDiff, nextIdx) => {
    if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    setMood('idle');
    setClearSummary(null);
    setMistakeReason(null);
    setHintActive(false);
    setRound(createRoundState(generateProblem(nextDiff)));
    setCustomerIndex(nextIdx);
  };

  const restartGame = (targetDiff = difficulty) => {
    resetCombo();
    setHearts(MAX_HEARTS);
    setGameOver(false);
    setSessionDone(false);
    spawnCustomer(targetDiff, 0);
  };

  const handleChangeDifficulty = (nextDiff) => {
    playClick();
    setDifficulty(nextDiff);
    restartGame(nextDiff);
  };

  const triggerHint = () => {
    playClick();
    setMistakeReason(null);
    setHintActive(true);
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = setTimeout(() => {
      setHintActive(false);
    }, 2000);
  };

  const getCenterOf = (ref) => {
    if (!ref?.current) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const rect = ref.current.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  };

  const handlePlayerAction = (actionType, colKey) => {
    if (round.phase === 'complete' || sessionDone || gameOver) return;

    const evalRes = evaluatePlayerAction(round, actionType);

    if (!evalRes.ok) {
      // Brief grace window right after finishing a place value prevents accidental double-tap penalties
      if (Date.now() < phaseGraceUntilRef.current) return;

      playWrong();
      resetCombo();
      setShaking(true);
      setFlashRed(true);
      setMood('surprised');
      setMistakeReason(evalRes.reason);
      setRound((prev) => ({ ...prev, mistakes: prev.mistakes + 1 }));

      const pt = getCenterOf(colRefs[colKey]);
      fxBus.comicText({ text: '앗! 실수 -1❤️', x: pt.x, y: pt.y - 35, color: '#ef4444' });

      setTimeout(() => setShaking(false), 260);
      setTimeout(() => setFlashRed(false), 220);
      setTimeout(() => setMood('idle'), 750);

      if (mistakeTimerRef.current) clearTimeout(mistakeTimerRef.current);
      mistakeTimerRef.current = setTimeout(() => setMistakeReason(null), 2600);

      const nextHearts = Math.max(0, hearts - 1);
      setHearts(nextHearts);
      if (nextHearts <= 0) {
        playGameOver();
        setGameOver(true);
      }
      return;
    }

    // Valid move!
    const prevPhase = round.phase;
    const nextRound = evalRes.nextRound;
    if (nextRound.phase !== prevPhase) {
      phaseGraceUntilRef.current = Date.now() + 340;
    }

    setMistakeReason(null);
    setHintActive(false);
    setRound(nextRound);

    const isSplit = actionType === 'split_100' || actionType === 'split_10';
    if (isSplit) {
      playBreak();
      setMood('surprised');
      setShaking(true);
      setFlashWhite(true);
      setTimeout(() => setShaking(false), 240);
      setTimeout(() => setFlashWhite(false), 110);
      setTimeout(() => setMood('idle'), 800);

      const fromPt = getCenterOf(colRefs[colKey]);
      const targetCol = actionType === 'split_100' ? 'tens' : 'ones';
      const toPt = getCenterOf(colRefs[targetCol]);

      fxBus.speedLines({ duration: 360, color: 'rgba(251, 208, 0, 0.42)' });
      fxBus.shockwave({
        x: fromPt.x,
        y: fromPt.y,
        color: actionType === 'split_100' ? '#38bdf8' : '#FBD000',
      });
      fxBus.flyBlocks({
        fromX: fromPt.x,
        fromY: fromPt.y,
        toX: toPt.x,
        toY: toPt.y,
        count: 10,
        color: actionType === 'split_100' ? '#FBD000' : '#34d399',
        size: 14,
      });
      fxBus.comicText({
        text: actionType === 'split_100' ? '콰광!!' : '번쩍!',
        x: fromPt.x,
        y: fromPt.y - 40,
        color: '#FBD000',
      });
    } else {
      playClick();
      const fromPt = getCenterOf(colRefs[colKey]);
      const toPt = getCenterOf(customerRef);
      const blockColor =
        colKey === 'hundreds' ? '#38bdf8' : colKey === 'tens' ? '#FBD000' : '#34d399';

      fxBus.flyBlocks({
        fromX: fromPt.x,
        fromY: fromPt.y,
        toX: toPt.x,
        toY: toPt.y,
        count: 1,
        color: blockColor,
        size: 20,
      });
    }

    if (nextRound.phase === 'complete') {
      const noMistake = nextRound.mistakes === 0;
      const baseCoins = difficulty === 'challenge' ? 30 : difficulty === 'normal' ? 25 : 20;
      const reward = addReward({ baseCoins, baseStars: 1, noMistake });
      setMood('happy');
      if (reward.feverActive) playFever();
      else playSuccess();
      setTimeout(() => playCoin(), 240);
      fxBus.confetti({ count: 50 });
      fxBus.comicText({
        text: reward.feverActive
          ? `FEVER x2! +${reward.earnedCoins}`
          : `+${reward.earnedCoins} 코인!`,
        color: '#FBD000',
      });
      setClearSummary({
        answer: nextRound.problem.answer,
        earnedCoins: reward.earnedCoins,
        feverActive: reward.feverActive,
      });

      const completedInRound = customerIndex + 1;
      nextTimerRef.current = setTimeout(() => {
        if (completedInRound >= ROUND_SIZE) {
          completeStage('math-1', { stars: 3, coins: 30 });
          setSessionDone(true);
        } else {
          spawnCustomer(difficulty, customerIndex + 1);
        }
      }, 1500);
    }
  };

  // Read aloud: customer's order line, plus mistake reasons and hints when they appear.
  useSpeakOnChange(fullSpeech, { enabled: !showTutorial, delay: 200 });
  useSpeakOnChange(mistakeReason || (hintActive ? required.guideText : ''), { enabled: !showTutorial, delay: 80 });

  const bannerText = mistakeReason
    ? mistakeReason
    : hintActive
      ? `💡 힌트: ${required.guideText}`
      : placeGoalText;

  return (
    <motion.div
      animate={shaking ? { x: [-7, 7, -5, 5, 0], y: [2, -2, 2, 0] } : { x: 0, y: 0 }}
      transition={{ duration: 0.24 }}
      className={`mario-sky-bg relative h-[100dvh] w-screen overflow-hidden flex flex-col ${
        feverActive ? 'ring-4 ring-inset ring-[#FBD000]' : ''
      }`}
    >
      {flashWhite && <div className="pointer-events-none fixed inset-0 z-40 bg-white/45" />}
      {flashRed && (
        <div className="pointer-events-none fixed inset-0 z-40 bg-rose-600/25 ring-8 ring-inset ring-rose-500" />
      )}

      {showTutorial && (
        <BorrowTutorial
          onComplete={() => {
            markTutorialSeen('block-tycoon');
            setShowTutorial(false);
          }}
        />
      )}

      <TopHud
        backLabel="지도로"
        onBack={() => {
          resetCombo();
          onBackHome();
        }}
        onOpenCollection={onOpenCollection}
        centerSlot={
          <div className="flex items-center gap-1.5">
            {DIFFICULTIES.map((diff) => (
              <button
                key={diff.id}
                type="button"
                onClick={() => handleChangeDifficulty(diff.id)}
                className={`mario-btn min-w-[56px] min-h-[56px] px-2.5 rounded-2xl font-black cursor-pointer ${
                  difficulty === diff.id
                    ? 'bg-[#FBD000] text-slate-950'
                    : 'bg-white text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span className="font-game text-sm md:text-base">{diff.label}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={triggerHint}
              className="mario-btn min-w-[56px] min-h-[56px] px-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-slate-950 font-black flex items-center gap-1 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4 text-amber-600" />
              <span className="font-game text-sm md:text-base">힌트</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setShowTutorial(true);
              }}
              className="mario-btn min-w-[56px] min-h-[56px] px-2.5 rounded-2xl bg-white hover:bg-sky-50 text-slate-950 font-black flex items-center gap-1 cursor-pointer"
            >
              <span className="font-game text-sm md:text-base">원리</span>
            </button>

            {/* 5 Hearts Indicator */}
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

      {/* Counter Stage (58%) */}
      <section className="mario-card relative flex-[58] min-h-0 mx-3 mt-1 mb-1.5 rounded-3xl overflow-hidden bg-slate-900 flex flex-col">
        <div className="pointer-events-none absolute inset-0">
          <AssetImage
            src={currentShop.bgAsset}
            variant="background"
            label={`${currentShop.shortName} 카운터 무대`}
            accentColor={currentShop.accent}
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/20 via-transparent to-slate-950/30" />
        </div>

        {/* High-Visibility Status / Mistake / Hint Guide Banner */}
        <div className="relative z-30 shrink-0 pt-2 px-4 flex justify-center">
          <motion.div
            key={bannerText}
            initial={{ y: -5, opacity: 0.75 }}
            animate={{ y: 0, opacity: 1 }}
            className={`hud-pill rounded-full px-5 py-1 text-center max-w-4xl flex items-center gap-2 ${
              mistakeReason
                ? 'bg-[#E52521] text-white'
                : round.phase === 'complete'
                  ? 'bg-[#22B14C] text-white'
                  : hintActive
                    ? 'bg-[#FBD000] text-slate-950'
                    : 'bg-white text-slate-950'
            }`}
          >
            <Sparkles
              className={`w-5 h-5 shrink-0 ${
                mistakeReason || round.phase === 'complete' ? 'text-[#FBD000]' : 'text-[#E52521]'
              }`}
            />
            <span className="font-game text-[16px] xl:text-[20px] leading-tight">{bannerText}</span>
          </motion.div>
        </div>

        {/* Center Oversized Unboxed Standing Customer (anchored to counter, towering behind panels) */}
        <div className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 h-[295px] w-[295px] xl:h-[385px] xl:w-[385px] flex items-end justify-center">
          <motion.div
            ref={customerRef}
            animate={
              mood === 'surprised'
                ? { scale: [1, 1.09, 0.96, 1], rotate: [-2, 2, 0] }
                : mood === 'happy'
                  ? { y: [0, -14, 0, -8, 0] }
                  : { y: [0, -4, 0] }
            }
            transition={
              mood === 'idle'
                ? { repeat: Infinity, duration: 2.8, ease: 'easeInOut' }
                : { duration: 0.45 }
            }
            className="relative w-full h-full flex items-end justify-center"
          >
            <AssetImage
              src={`${currentCustomer.assetBase}_${mood}.png`}
              fallbackSrc={`${currentCustomer.assetBase}_idle.png`}
              variant="character"
              label={currentCustomer.name}
              subtitle={currentCustomer.title}
              accentColor={currentCustomer.accentColor}
              className="w-full h-full object-cover object-top scale-[1.16] origin-bottom [mask-image:radial-gradient(ellipse_74%_86%_at_50%_46%,black_64%,transparent_100%)] drop-shadow-[0_14px_22px_rgba(15,23,42,0.65)]"
            />
            {mood !== 'idle' && (
              <div className="absolute top-6 right-6 rounded-full bg-[#FBD000] border-[3px] border-slate-900 px-4 py-1 font-game text-lg text-slate-950 shadow-lg">
                {mood === 'surprised' ? '헉!!' : '최고!!'}
              </div>
            )}
          </motion.div>
        </div>

        {/* Left & Right High-Visibility Cards flanking the oversized center customer */}
        <div className="relative z-20 flex-1 min-h-0 flex items-center justify-between gap-4 px-4 pt-1 pb-2">
          {/* Left High-Visibility Comic Speech Bubble */}
          <div className="w-[34%] max-w-[400px] h-[242px] xl:h-[285px] max-h-[96%] rounded-3xl border-[3px] border-slate-950 bg-white p-3.5 xl:p-4 shadow-[0_6px_0_#0f172a] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <div className="leading-tight">
                  <span className="font-game text-[21px] xl:text-[26px] text-[#E52521]">
                    {currentCustomer.name}
                  </span>
                  <span className="text-[15px] xl:text-[18px] font-black text-slate-800 ml-1.5">
                    ({currentCustomer.title})
                  </span>
                </div>
                <span className="rounded-full bg-[#FBD000] border-2 border-slate-950 text-slate-950 px-3 py-0.5 font-game text-[16px] xl:text-[20px]">
                  주문 {round.problem.b}개
                </span>
              </div>
              <p className="text-[20px] xl:text-[25px] font-black text-slate-950 leading-snug">
                &ldquo;{typedText}&rdquo;
              </p>
            </div>

            {clearSummary ? (
              <div className="rounded-xl bg-[#22B14C] border-2 border-slate-950 px-3 py-1.5 text-[14px] xl:text-[16px] font-black text-white flex items-center justify-between">
                <span>남은 블록 = {clearSummary.answer}개!</span>
                <span className="text-[#FBD000]">+{clearSummary.earnedCoins} 코인</span>
              </div>
            ) : (
              <div className="rounded-xl bg-slate-100 border-2 border-slate-300 px-3 py-1 text-[14px] xl:text-[16px] font-black text-slate-900">
                손님 {Math.min(customerIndex + 1, ROUND_SIZE)}/{ROUND_SIZE} ·{' '}
                {DIFFICULTIES.find((d) => d.id === difficulty)?.desc}
              </div>
            )}
          </div>

          {/* Right High-Contrast Real-time Vertical Subtraction Board */}
          <div className="w-[34%] max-w-[400px] h-[242px] xl:h-[285px] max-h-[96%]">
            <VerticalMathBoard
              round={round}
              activeCol={round.phase === 'complete' ? null : round.phase}
            />
          </div>
        </div>

        <div className="relative z-20 shrink-0 h-3.5 w-full bg-gradient-to-b from-[#D97706] to-[#78350F] border-t-[3px] border-slate-900" />
      </section>

      {/* Bottom 3-Column Free-Choice Workbench (34%) */}
      <section className="flex-[34] min-h-0 mx-3 mb-2.5 grid grid-cols-3 gap-3">
        {/* 100블록 Column */}
        <div
          ref={colRefs.hundreds}
          className="mario-card relative rounded-3xl bg-sky-50 px-3.5 py-2 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border-2 border-slate-950 bg-[#049CD8] text-white px-3.5 py-0.5 text-[15px] xl:text-[18px] font-black">
              100블록
            </span>
            <span className="font-game text-[32px] xl:text-[40px] text-slate-950 tabular-nums leading-none">
              {round.stock.h}개
            </span>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center py-0.5">
            <VisualBlockPile count={round.stock.h} unit={100} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handlePlayerAction('split_100', 'hundreds')}
              className={`mario-btn relative min-w-[56px] min-h-[56px] rounded-2xl bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white font-game text-[18px] xl:text-[22px] flex items-center justify-center gap-1.5 cursor-pointer ${
                hintActive && required.type === 'split_100' ? 'ring-4 ring-[#FBD000]' : ''
              }`}
            >
              {hintActive && required.type === 'split_100' && (
                <span className="absolute -top-6 text-xl animate-bounce">👇</span>
              )}
              <Hammer className="w-5 h-5 shrink-0" />
              <span>쪼개기</span>
            </button>

            <button
              type="button"
              onClick={() => handlePlayerAction('give_100', 'hundreds')}
              className={`mario-btn relative min-w-[56px] min-h-[56px] rounded-2xl bg-gradient-to-b from-white to-sky-100 text-sky-950 font-game text-[18px] xl:text-[22px] flex items-center justify-center gap-1.5 cursor-pointer ${
                hintActive && required.type === 'give_100' ? 'ring-4 ring-[#FBD000]' : ''
              }`}
            >
              {hintActive && required.type === 'give_100' && (
                <span className="absolute -top-6 text-xl animate-bounce">👇</span>
              )}
              <HandHeart className="w-5 h-5 shrink-0" />
              <span>주기</span>
            </button>
          </div>
        </div>

        {/* 10블록 Column */}
        <div
          ref={colRefs.tens}
          className="mario-card relative rounded-3xl bg-amber-50 px-3.5 py-2 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border-2 border-slate-950 bg-[#F59E0B] text-slate-950 px-3.5 py-0.5 text-[15px] xl:text-[18px] font-black">
              10블록
            </span>
            <span className="font-game text-[32px] xl:text-[40px] text-slate-950 tabular-nums leading-none">
              {round.stock.t}개
            </span>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center py-0.5">
            <VisualBlockPile count={round.stock.t} unit={10} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handlePlayerAction('split_10', 'tens')}
              className={`mario-btn relative min-w-[56px] min-h-[56px] rounded-2xl bg-gradient-to-b from-[#FFE44D] to-[#FBD000] text-slate-950 font-game text-[18px] xl:text-[22px] flex items-center justify-center gap-1.5 cursor-pointer ${
                hintActive && required.type === 'split_10' ? 'ring-4 ring-[#E52521]' : ''
              }`}
            >
              {hintActive && required.type === 'split_10' && (
                <span className="absolute -top-6 text-xl animate-bounce">👇</span>
              )}
              <Hammer className="w-5 h-5 shrink-0" />
              <span>쪼개기</span>
            </button>

            <button
              type="button"
              onClick={() => handlePlayerAction('give_10', 'tens')}
              className={`mario-btn relative min-w-[56px] min-h-[56px] rounded-2xl bg-gradient-to-b from-white to-amber-100 text-amber-950 font-game text-[18px] xl:text-[22px] flex items-center justify-center gap-1.5 cursor-pointer ${
                hintActive && required.type === 'give_10' ? 'ring-4 ring-[#E52521]' : ''
              }`}
            >
              {hintActive && required.type === 'give_10' && (
                <span className="absolute -top-6 text-xl animate-bounce">👇</span>
              )}
              <HandHeart className="w-5 h-5 shrink-0" />
              <span>주기</span>
            </button>
          </div>
        </div>

        {/* 1블록 Column */}
        <div
          ref={colRefs.ones}
          className="mario-card relative rounded-3xl bg-emerald-50 px-3.5 py-2 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border-2 border-slate-950 bg-[#22B14C] text-white px-3.5 py-0.5 text-[15px] xl:text-[18px] font-black">
              1블록
            </span>
            <span className="font-game text-[32px] xl:text-[40px] text-slate-950 tabular-nums leading-none">
              {round.stock.o}개
            </span>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center py-0.5">
            <VisualBlockPile count={round.stock.o} unit={1} />
          </div>

          <button
            type="button"
            onClick={() => handlePlayerAction('give_1', 'ones')}
            className={`mario-btn relative min-w-[56px] min-h-[56px] w-full rounded-2xl bg-gradient-to-b from-[#34D058] to-[#22B14C] text-white font-game text-[19px] xl:text-[23px] flex items-center justify-center gap-1.5 cursor-pointer ${
              hintActive && required.type === 'give_1' ? 'ring-4 ring-[#FBD000]' : ''
            }`}
          >
            {hintActive && required.type === 'give_1' && (
              <span className="absolute -top-6 text-xl animate-bounce">👇</span>
            )}
            <HandHeart className="w-5 h-5 shrink-0" />
            <span>1블록 주기</span>
          </button>
        </div>
      </section>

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
                  모자라면 왼쪽 블록을 먼저 쪼개고, 작은 자리(1 ➔ 10 ➔ 100) 순서대로 건네주세요!
                </p>
              </div>

              <div className="flex items-center gap-3 w-full">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    restartGame(difficulty);
                  }}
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

      {/* 5-Customer Stage Clear Celebration Modal */}
      <AnimatePresence>
        {sessionDone && (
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
                  STAGE {stageCode('math-1')} 클리어!
                </div>
                <h2 className="font-game text-3xl text-slate-950">오늘 장사 대성공!!</h2>
                <p className="text-sm font-bold text-slate-600 mt-1">
                  5명의 손님을 모두 도와주어 수학 월드의 다음 스테이지가 열렸어요!
                </p>
              </div>

              <div className="flex flex-col gap-2.5 w-full">
                {onGoAdvanced && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onGoAdvanced();
                    }}
                    className="mario-btn w-full min-h-[56px] rounded-2xl bg-[#E52521] text-white font-black text-base flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Flame className="w-5 h-5 text-[#FBD000] fill-[#FBD000]" />
                    <span className="font-game text-lg">다음 {nextLabel || '스테이지'} 도전!</span>
                  </button>
                )}

                <div className="flex items-center gap-3 w-full">
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      restartGame(difficulty);
                    }}
                    className="mario-btn flex-1 min-h-[56px] rounded-2xl bg-[#FBD000] text-slate-950 font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span className="font-game text-base">한 판 더!</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onBackHome();
                    }}
                    className="mario-btn flex-1 min-h-[56px] rounded-2xl bg-white text-slate-950 font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="font-game text-base">지도로 가기</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
