import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Heart, Lightbulb, RotateCcw, Star, TrainFront, Trophy, Undo2 } from 'lucide-react';
import { existingAssets } from 'virtual:asset-manifest';
import TopHud from '../../../components/TopHud';
import AssetImage from '../../../components/AssetImage';
import { fxBus } from '../../../components/FxCanvas';
import { CHARACTERS } from '../../../data/academyData';
import { useAcademyStore } from '../../../store/useAcademyStore';
import {
  playChug,
  playClack,
  playClick,
  playCoin,
  playGameOver,
  playSoftHint,
  playSuccess,
  playWhistle,
  playWrong,
} from '../../../utils/sound';
import { speak, useSpeakOnChange } from '../../../utils/speech';
import AnalogClock from './AnalogClock';
import TrainScene from './TrainScene';
import TrainTutorial from './TrainTutorial';
import {
  PIECE_STYLES,
  TRAINS_PER_SESSION,
  TRAIN_DIFFICULTIES,
  addMinutes,
  canMake,
  explainClock,
  formatLength,
  formatTime,
  generateBridgeTask,
  generateClockTask,
  suggestPiece,
} from './trainEngine';
import { stageCode } from '../../../data/academyData';

const MAX_HEARTS = 5;
const GAME_ID = 'train-station';

// Passengers: only characters whose art exists, so no placeholder cards show up.
const PASSENGERS = CHARACTERS.filter((c) =>
  ['webp', 'jpg', 'png'].some((ext) => existingAssets.has(`${c.assetBase}_idle.${ext}`)),
);

function passengerFor(index) {
  return PASSENGERS.length ? PASSENGERS[index % PASSENGERS.length] : null;
}

function newTrain(difficulty, index, prev = {}) {
  const clockTask = generateClockTask(difficulty, index, prev.clockKey);
  const bridgeTask = generateBridgeTask(difficulty, prev.gap);
  const startClock =
    clockTask.type === 'later'
      ? { hour: clockTask.startHour, minute: clockTask.startMinute }
      : { hour: 12, minute: 0 };
  return { clockTask, bridgeTask, startClock };
}

export default function TrainStation({ onBackHome, onOpenCollection }) {
  const feverActive = useAcademyStore((s) => s.feverActive);
  const addReward = useAcademyStore((s) => s.addReward);
  const resetCombo = useAcademyStore((s) => s.resetCombo);
  const completeStage = useAcademyStore((s) => s.completeStage);
  const seenTutorial = useAcademyStore((s) => Boolean(s.seenTutorials?.[GAME_ID]));
  const markTutorialSeen = useAcademyStore((s) => s.markTutorialSeen);

  const [showTutorial, setShowTutorial] = useState(!seenTutorial);
  const [difficulty, setDifficulty] = useState('easy');
  const [trainIndex, setTrainIndex] = useState(0);
  const [phase, setPhase] = useState('arriving'); // arriving | clock | bridge | departing
  const [train, setTrain] = useState(() => newTrain('easy', 0));
  const [clock, setClock] = useState(train.startClock);
  const [readPick, setReadPick] = useState(null);
  const [placed, setPlaced] = useState([]);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [hint, setHint] = useState(false);
  const [message, setMessage] = useState(null); // { tone: 'bad' | 'hint' | 'good', text }
  const [result, setResult] = useState(null); // null | { kind: 'win' | 'gameover', stars, coins }
  const [shake, setShake] = useState(false);

  const timersRef = useRef([]);
  const cleanRef = useRef(true); // no mistakes / hints on the current train
  const heartsRef = useRef(MAX_HEARTS);

  const later = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => () => timersRef.current.forEach(clearTimeout), []);

  const { clockTask, bridgeTask } = train;
  const passenger = passengerFor(trainIndex);
  const placedTotal = placed.reduce((s, p) => s + p.len, 0);
  const remaining = bridgeTask.gapCm - placedTotal;
  const available = bridgeTask.pieces.filter((p) => !placed.some((q) => q.id === p.id));
  const bridgeDone = remaining === 0;
  const suggestion = phase === 'bridge' && hint ? suggestPiece(remaining, available) : null;

  /* ------------------------------- Train flow ------------------------------ */

  const beginTrain = useCallback(
    (diff, index, prevTrain) => {
      const next = newTrain(diff, index, {
        clockKey: prevTrain?.clockTask.key,
        gap: prevTrain?.bridgeTask.gapCm,
      });
      setTrain(next);
      setClock(next.startClock);
      setReadPick(null);
      setPlaced([]);
      setHint(false);
      setMessage(null);
      cleanRef.current = true;
      setTrainIndex(index);
      setPhase('arriving');
      playChug(5);
      later(() => setPhase('clock'), 1750);
    },
    [later],
  );

  const startSession = useCallback(
    (diff) => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      resetCombo();
      setDifficulty(diff);
      setHearts(MAX_HEARTS);
      heartsRef.current = MAX_HEARTS;
      setResult(null);
      beginTrain(diff, 0, null);
    },
    [beginTrain, resetCombo],
  );

  // First train rolls in when the game (or the tutorial) opens.
  const startedRef = useRef(false);
  useEffect(() => {
    if (showTutorial || startedRef.current) return;
    startedRef.current = true;
    startSession('easy');
  }, [showTutorial, startSession]);

  const loseHeart = () => {
    cleanRef.current = false;
    resetCombo();
    playWrong();
    setShake(true);
    later(() => setShake(false), 300);
    const nextHearts = Math.max(0, heartsRef.current - 1);
    heartsRef.current = nextHearts;
    setHearts(nextHearts);
    if (nextHearts <= 0) {
      later(() => {
        playGameOver();
        setResult({ kind: 'gameover', stars: 0, coins: 0 });
      }, 700);
    }
  };

  const depart = () => {
    setPhase('departing');
    setMessage({ tone: 'good', text: '뿌우~! 기차가 출발해요!' });
    playWhistle();
    later(() => playChug(9), 500);
    later(() => {
      const reward = addReward({ baseCoins: 20, baseStars: 1, noMistake: cleanRef.current });
      playCoin();
      fxBus.comicText({ text: `+${reward.earnedCoins} 코인!`, color: '#FBD000' });
      const nextIndex = trainIndex + 1;
      if (nextIndex >= TRAINS_PER_SESSION) {
        const stars = heartsRef.current >= 4 ? 3 : heartsRef.current >= 2 ? 2 : 1;
        const res = completeStage('math-4', { stars, coins: 80 });
        playSuccess();
        fxBus.confetti({ count: 70 });
        setResult({ kind: 'win', stars, coins: res.earnedCoins });
      } else {
        beginTrain(difficulty, nextIndex, train);
      }
    }, 2900);
  };

  /* ------------------------------ Clock answers ----------------------------- */

  const clockCorrect = () => {
    playSuccess();
    fxBus.burst({ count: 24, color: '#FBD000' });
    fxBus.comicText({ text: '딩동댕!', color: '#22B14C' });
    setHint(false);
    setMessage({
      tone: 'good',
      text: `${formatTime(clockTask.hour, clockTask.minute)} 정답! 이제 끊어진 다리를 이어요!`,
    });
    later(() => {
      setMessage(null);
      setPhase('bridge');
    }, 1300);
  };

  const checkSetClock = () => {
    if (phase !== 'clock') return;
    const okHour = clock.hour === clockTask.hour;
    const okMin = clock.minute === clockTask.minute;
    if (okHour && okMin) {
      clockCorrect();
      return;
    }
    loseHeart();
    const now = formatTime(clock.hour, clock.minute);
    let why;
    if (!okMin && !okHour) why = '긴 바늘(분)과 짧은 바늘(시)을 둘 다 다시 확인해요.';
    else if (!okMin) why = `짧은 바늘은 맞았어요! 긴 바늘을 ${clockTask.minute}분에 맞춰요.`;
    else why = `긴 바늘은 맞았어요! 짧은 바늘을 ${clockTask.hour}시 쪽으로 옮겨요.`;
    setMessage({ tone: 'bad', text: `지금 시계는 ${now}예요. ${why}` });
    if (!cleanRef.current && heartsRef.current <= 3) setHint(true);
  };

  const pickRead = (opt) => {
    if (phase !== 'clock' || readPick) return;
    if (opt.hour === clockTask.hour && opt.minute === clockTask.minute) {
      setReadPick(`${opt.hour}:${opt.minute}`);
      clockCorrect();
      return;
    }
    loseHeart();
    setMessage({ tone: 'bad', text: `${formatTime(opt.hour, opt.minute)}이 아니에요! ${clockTask.explain}` });
  };

  const nudge = (deltaMin) => {
    playClick();
    setClock((c) => addMinutes(c.hour, c.minute, deltaMin));
  };

  /* ------------------------------ Bridge pieces ----------------------------- */

  const placePiece = (piece) => {
    if (phase !== 'bridge' || bridgeDone) return;
    if (piece.len > remaining) {
      playSoftHint();
      setMessage({
        tone: 'hint',
        text: `${formatLength(piece.len)}는 너무 길어요! 남은 길이는 ${formatLength(remaining)}예요.`,
      });
      return;
    }
    playClack();
    const nextPlaced = [...placed, piece];
    setPlaced(nextPlaced);
    const nextRemaining = remaining - piece.len;
    if (nextRemaining === 0) {
      playSuccess();
      fxBus.comicText({ text: '철커덕! 완성!', color: '#FBD000' });
      fxBus.confetti({ count: 30 });
      setHint(false);
      setMessage({
        tone: 'good',
        text: `${nextPlaced.map((p) => formatLength(p.len)).join(' + ')} = ${formatLength(bridgeTask.gapCm, 'mcm')}${
          bridgeTask.gapCm >= 100 ? ` = ${bridgeTask.gapCm}cm` : ''
        }! 다리 완성!`,
      });
      later(depart, 1400);
      return;
    }
    const left = bridgeTask.pieces.filter((p) => !nextPlaced.some((q) => q.id === p.id)).map((p) => p.len);
    if (!canMake(nextRemaining, left)) {
      setMessage({
        tone: 'hint',
        text: `남은 ${formatLength(nextRemaining)}는 남은 조각으로 딱 맞출 수 없어요. 놓은 조각을 눌러서 빼 보세요!`,
      });
    } else {
      setMessage(null);
    }
  };

  const removePiece = (id) => {
    if (phase !== 'bridge' || bridgeDone) return;
    playClick();
    setPlaced((prev) => prev.filter((p) => p.id !== id));
    setMessage(null);
  };

  const undoPiece = () => {
    if (!placed.length) return;
    removePiece(placed[placed.length - 1].id);
  };

  /* ---------------------------------- Hints --------------------------------- */

  const showHintNow = () => {
    playSoftHint();
    cleanRef.current = false;
    setHint(true);
    if (phase === 'clock') {
      setMessage({ tone: 'hint', text: `💡 ${clockTask.explain}` });
    } else if (phase === 'bridge') {
      const s = suggestPiece(remaining, available);
      setMessage({
        tone: 'hint',
        text: s
          ? `💡 남은 길이 ${formatLength(remaining)}! 반짝이는 ${formatLength(s.len)} 조각을 놓아 보세요.`
          : '💡 놓은 조각을 하나 빼고 다시 해 보세요!',
      });
    }
  };

  /* ------------------------------ Spoken lines ------------------------------ */

  const passengerName = passenger?.name || '역장님';
  const instruction = useMemo(() => {
    if (phase === 'clock') {
      if (clockTask.type === 'read') return '역 시계를 보고, 기차가 몇 시 몇 분에 출발하는지 골라 주세요!';
      if (clockTask.type === 'later')
        return `지금은 ${formatTime(clockTask.startHour, clockTask.startMinute)}예요. 기차는 ${clockTask.later}분 뒤에 출발해요! 출발 시각으로 시계를 맞춰 주세요!`;
      return `${formatTime(clockTask.hour, clockTask.minute)} 기차를 타야 해요! 시계를 ${formatTime(clockTask.hour, clockTask.minute)}으로 맞춰 주세요!`;
    }
    if (phase === 'bridge') {
      return `앗, 다리가 끊어졌어요! ${formatLength(bridgeTask.gapCm, bridgeTask.displayMode)}만큼 선로 조각을 딱 맞게 이어 주세요!`;
    }
    if (phase === 'arriving') return `${trainIndex + 1}번째 기차가 들어와요!`;
    return '';
  }, [phase, clockTask, bridgeTask, trainIndex]);

  useSpeakOnChange(phase === 'clock' || phase === 'bridge' ? instruction : '', {
    enabled: !showTutorial && !result,
    delay: 250,
  });
  useSpeakOnChange(message && message.tone !== 'good' ? message.text : '', { enabled: !showTutorial, delay: 60 });

  const boardTime =
    clockTask.type === 'set' || phase === 'bridge' || phase === 'departing' || readPick
      ? formatTime(clockTask.hour, clockTask.minute)
      : clockTask.type === 'later'
        ? `${clockTask.later}분 뒤`
        : '?시 ?분';
  const boardSub =
    clockTask.type === 'later' && phase === 'clock'
      ? `지금 ${clockTask.startHour}:${String(clockTask.startMinute).padStart(2, '0')}`
      : `${trainIndex + 1}번 기차`;

  /* --------------------------------- Render --------------------------------- */

  const toneClass =
    message?.tone === 'bad'
      ? 'bg-rose-50 text-[#E52521]'
      : message?.tone === 'good'
        ? 'bg-emerald-50 text-emerald-800'
        : message?.tone === 'hint'
          ? 'bg-amber-50 text-amber-900'
          : 'bg-sky-50 text-sky-950';

  return (
    <motion.div
      animate={shake ? { x: [-7, 7, -5, 5, 0] } : { x: 0 }}
      transition={{ duration: 0.26 }}
      className={`mario-sky-bg relative h-[100dvh] w-screen overflow-hidden flex flex-col select-none ${
        feverActive ? 'ring-4 ring-inset ring-[#FBD000]' : ''
      }`}
    >
      {showTutorial && (
        <TrainTutorial
          onSkip={() => {
            markTutorialSeen(GAME_ID);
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
          <div className="flex items-center gap-2">
            <div className="hud-pill rounded-2xl bg-[#FFFDF5] px-3 py-1 flex items-center gap-1.5">
              <TrainFront className="w-4 h-4 text-[#E52521]" />
              <span className="font-game text-sm md:text-base text-slate-950">{stageCode('math-4')} 기차역</span>
            </div>
            <div className="hud-pill rounded-2xl bg-[#FFFDF5] px-2.5 py-1 flex items-center gap-0.5" aria-label={`남은 하트 ${hearts}개`}>
              {Array.from({ length: MAX_HEARTS }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 ${i < hearts ? 'text-[#E52521] fill-[#E52521]' : 'text-slate-300 fill-slate-200'}`}
                />
              ))}
            </div>
            <div className="hud-pill rounded-2xl bg-[#FBD000] px-3 py-1 font-game text-sm text-slate-950 tabular-nums">
              🚂 {Math.min(trainIndex + 1, TRAINS_PER_SESSION)} / {TRAINS_PER_SESSION}
            </div>
          </div>
        }
      />

      <main className="flex-1 min-h-0 flex flex-col gap-2 px-3 pb-3">
        {/* Scene */}
        <section className="relative flex-1 min-h-[180px]">
          <TrainScene
            phase={phase}
            trainIndex={trainIndex}
            boardTime={boardTime}
            boardSub={boardSub}
            gapCm={phase === 'bridge' || phase === 'departing' ? bridgeTask.gapCm : 0}
            displayMode={bridgeTask.displayMode}
            placed={placed}
            bridgeDone={bridgeDone}
            removable={phase === 'bridge' && !bridgeDone}
            onRemovePiece={removePiece}
          />

          {/* Difficulty selector */}
          <div className="absolute top-2 left-2 flex gap-1.5 z-10">
            {Object.values(TRAIN_DIFFICULTIES).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  playClick();
                  startSession(d.id);
                }}
                title={d.desc}
                className={`mario-btn min-w-[56px] min-h-[48px] px-2.5 rounded-2xl font-game text-sm cursor-pointer ${
                  difficulty === d.id ? 'bg-[#FBD000] text-slate-950' : 'bg-white/90 text-slate-700'
                }`}
              >
                {d.icon} {d.label}
              </button>
            ))}
          </div>
        </section>

        {/* Control panel */}
        <section className="shrink-0 h-[290px] flex gap-2.5">
          {/* Passenger + instruction */}
          <div className="mario-card w-[300px] xl:w-[340px] shrink-0 rounded-3xl bg-[#FFFDF5] p-3 flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <motion.div
                key={passenger?.id || 'station'}
                initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                className="h-[74px] w-[74px] shrink-0 rounded-2xl border-[3px] border-slate-900 overflow-hidden bg-sky-100 shadow-[0_3px_0_#0f172a]"
              >
                {passenger ? (
                  <AssetImage
                    src={`${passenger.assetBase}_idle.png`}
                    variant="card"
                    label={passenger.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">🧑‍✈️</div>
                )}
              </motion.div>
              <div className="min-w-0">
                <div className="font-game text-base text-slate-950 truncate">{passengerName}</div>
                <div className="text-[11px] font-black text-slate-500">
                  {phase === 'bridge' ? '🛤️ 선로 다리 잇기' : phase === 'clock' ? '⏰ 출발 시각 맞추기' : '🚉 기차역'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => speak(instruction, { force: true })}
                aria-label="다시 듣기"
                className="mario-btn ml-auto min-w-[48px] min-h-[48px] rounded-2xl bg-white text-xl flex items-center justify-center cursor-pointer"
              >
                🔊
              </button>
            </div>

            <div className="relative flex-1 min-h-0 rounded-2xl border-[3px] border-slate-900 bg-white px-3 py-2 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={instruction}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="text-[15px] font-black text-slate-900 leading-snug"
                >
                  “{instruction || '잠시만요, 기차가 움직이고 있어요!'}”
                </motion.p>
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {message && (
                <motion.div
                  key={message.text}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={`rounded-2xl border-[2.5px] border-slate-900 px-3 py-1.5 text-xs font-black leading-snug ${toneClass}`}
                >
                  {message.text}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Clock or bridge workspace */}
          <div className="mario-card flex-1 min-w-0 rounded-3xl bg-[#FFFDF5] p-3 flex items-center gap-4 overflow-hidden">
            <AnimatePresence mode="wait">
              {phase === 'bridge' || (phase === 'departing' && placed.length) ? (
                <motion.div
                  key="bridge"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  className="w-full h-full flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="rounded-full bg-[#E52521] text-white border-2 border-slate-900 px-3 py-1 font-game text-base">
                      필요한 길이 {formatLength(bridgeTask.gapCm, bridgeTask.displayMode)}
                    </span>
                    <span className="rounded-full bg-white border-2 border-slate-900 px-3 py-1 font-game text-base text-slate-950">
                      놓은 길이 {formatLength(placedTotal, bridgeTask.displayMode)}
                    </span>
                    {(difficulty === 'easy' || hint) && !bridgeDone && (
                      <span className="rounded-full bg-[#FBD000] border-2 border-slate-900 px-3 py-1 font-game text-base text-slate-950">
                        남은 길이 {formatLength(remaining, bridgeTask.displayMode)}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-black text-slate-500">
                    선로 조각을 눌러 다리에 놓아요 · 다리 위 조각을 누르면 빠져요
                  </div>
                  <div className="flex-1 min-h-0 flex flex-wrap content-center items-center gap-2.5">
                    {bridgeTask.pieces.map((p) => {
                      const used = placed.some((q) => q.id === p.id);
                      const style = PIECE_STYLES[p.len] || PIECE_STYLES[10];
                      const glow = suggestion?.id === p.id;
                      return (
                        <motion.button
                          key={p.id}
                          type="button"
                          disabled={used || bridgeDone || phase !== 'bridge'}
                          onClick={() => placePiece(p)}
                          animate={glow ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                          transition={glow ? { repeat: Infinity, duration: 0.8 } : {}}
                          className={`mario-btn min-h-[64px] rounded-2xl px-2 flex flex-col items-start justify-center gap-1 cursor-pointer disabled:opacity-30 disabled:cursor-default ${
                            glow ? 'ring-4 ring-[#22B14C]' : ''
                          } bg-white`}
                          style={{ width: `${Math.round(56 + p.len * 1.55)}px` }}
                        >
                          <span
                            className="block h-5 w-full rounded-md border-[2.5px] border-slate-900"
                            style={{
                              background: `repeating-linear-gradient(90deg, ${style.color} 0 12px, ${style.dark}33 12px 14px)`,
                            }}
                          />
                          <span className="font-game text-base text-slate-950 leading-none">{formatLength(p.len)}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={undoPiece}
                      disabled={!placed.length || bridgeDone}
                      className="mario-btn min-h-[52px] px-4 rounded-2xl bg-white text-slate-900 font-black text-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <Undo2 className="w-4 h-4" /> 하나 빼기
                    </button>
                    <button
                      type="button"
                      onClick={showHintNow}
                      disabled={bridgeDone}
                      className="mario-btn min-h-[52px] px-4 rounded-2xl bg-[#FBD000] text-slate-950 font-black text-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <Lightbulb className="w-4 h-4" /> 힌트
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="clock"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  className="w-full h-full flex items-center gap-4"
                >
                  <AnalogClock
                    hour={clockTask.type === 'read' ? clockTask.hour : clock.hour}
                    minute={clockTask.type === 'read' ? clockTask.minute : clock.minute}
                    interactive={clockTask.type !== 'read' && phase === 'clock'}
                    onChange={(h, m) => setClock({ hour: h, minute: m })}
                    ghost={hint && clockTask.type !== 'read' ? { hour: clockTask.hour, minute: clockTask.minute } : null}
                    className="h-full max-h-[262px] aspect-square shrink-0"
                  />

                  {clockTask.type === 'read' ? (
                    <div className="flex-1 min-w-0 grid grid-cols-2 gap-2.5">
                      {clockTask.options.map((opt) => {
                        const key = `${opt.hour}:${opt.minute}`;
                        const correct = opt.hour === clockTask.hour && opt.minute === clockTask.minute;
                        const lit = (hint || readPick) && correct;
                        return (
                          <button
                            key={key}
                            type="button"
                            disabled={phase !== 'clock' || Boolean(readPick)}
                            onClick={() => pickRead(opt)}
                            className={`mario-btn min-h-[76px] rounded-2xl font-game text-2xl xl:text-3xl cursor-pointer ${
                              lit ? 'bg-[#22B14C] text-white ring-4 ring-[#FBD000]' : 'bg-white text-slate-950 hover:bg-sky-50'
                            }`}
                          >
                            {formatTime(opt.hour, opt.minute)}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={showHintNow}
                        disabled={phase !== 'clock'}
                        className="col-span-2 mario-btn min-h-[52px] rounded-2xl bg-[#FBD000] text-slate-950 font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                      >
                        <Lightbulb className="w-4 h-4" /> 읽는 방법 힌트
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1 min-w-0 flex flex-col gap-2">
                      <div className="text-[11px] font-black text-slate-500">
                        시계를 직접 돌리거나 버튼으로 맞춰요 (가장자리 = 긴 바늘, 가운데 = 짧은 바늘)
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[
                          [-60, '-1시간'],
                          [60, '+1시간'],
                          [-5, '-5분'],
                          [5, '+5분'],
                        ].map(([d, label]) => (
                          <button
                            key={label}
                            type="button"
                            disabled={phase !== 'clock'}
                            onClick={() => nudge(d)}
                            className={`mario-btn min-h-[52px] rounded-2xl font-game text-base cursor-pointer disabled:opacity-40 ${
                              Math.abs(d) === 60 ? 'bg-rose-50 text-[#E52521]' : 'bg-sky-50 text-[#049CD8]'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          [-1, '-1분'],
                          [1, '+1분'],
                        ].map(([d, label]) => (
                          <button
                            key={label}
                            type="button"
                            disabled={phase !== 'clock'}
                            onClick={() => nudge(d)}
                            className="mario-btn min-h-[52px] rounded-2xl bg-sky-50 text-[#049CD8] font-game text-base cursor-pointer disabled:opacity-40"
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-1.5 mt-auto">
                        <button
                          type="button"
                          onClick={showHintNow}
                          disabled={phase !== 'clock'}
                          className="mario-btn min-h-[60px] px-4 rounded-2xl bg-[#FBD000] text-slate-950 font-black text-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                        >
                          <Lightbulb className="w-4 h-4" /> 힌트
                        </button>
                        <motion.button
                          type="button"
                          onClick={checkSetClock}
                          disabled={phase !== 'clock'}
                          whileTap={{ scale: 0.95 }}
                          className="flex-1 mario-btn min-h-[60px] rounded-2xl bg-gradient-to-b from-[#FF4642] to-[#E52521] text-white font-game text-xl cursor-pointer disabled:opacity-40"
                        >
                          ⏰ 이 시각으로 출발!
                        </motion.button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* Tutorial reopen */}
      <button
        type="button"
        onClick={() => {
          playClick();
          setShowTutorial(true);
        }}
        className="absolute bottom-[300px] right-5 z-10 mario-btn min-h-[48px] px-3 rounded-2xl bg-white/90 text-slate-900 font-black text-xs flex items-center gap-1 cursor-pointer"
      >
        <BookOpen className="w-4 h-4" /> 원리 보기
      </button>

      {/* Session result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="mario-card w-full max-w-md rounded-3xl bg-[#FFFDF5] p-6 flex flex-col items-center gap-3 text-center"
            >
              {result.kind === 'win' ? (
                <>
                  <Trophy className="w-14 h-14 text-[#FBD000] fill-[#FBD000] drop-shadow" />
                  <h2 className="font-game text-3xl text-slate-950">기차 5대 출발 완료!</h2>
                  <div className="flex gap-1">
                    {[1, 2, 3].map((n) => (
                      <motion.div
                        key={n}
                        initial={{ scale: 0, rotate: -40 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 0.2 + n * 0.18, type: 'spring' }}
                      >
                        <Star
                          className={`w-12 h-12 ${n <= result.stars ? 'text-amber-500 fill-[#FBD000]' : 'text-slate-300 fill-slate-200'}`}
                        />
                      </motion.div>
                    ))}
                  </div>
                  <p className="text-sm font-bold text-slate-600">
                    시계 읽기와 cm·m 길이 재기를 멋지게 해냈어요! 스테이지 보상 +{result.coins} 코인
                  </p>
                </>
              ) : (
                <>
                  <div className="text-5xl">🚧</div>
                  <h2 className="font-game text-3xl text-slate-950">하트를 다 썼어요!</h2>
                  <p className="text-sm font-bold text-slate-600">
                    괜찮아요! &lsquo;원리 보기&rsquo;로 시계 읽는 법을 다시 보고 도전해 봐요.
                  </p>
                </>
              )}
              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onBackHome();
                  }}
                  className="mario-btn min-h-[56px] px-5 rounded-2xl bg-white text-slate-900 font-black cursor-pointer"
                >
                  지도로
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    startSession(difficulty);
                  }}
                  className="mario-btn min-h-[56px] px-5 rounded-2xl bg-gradient-to-b from-[#FF4642] to-[#E52521] text-white font-game text-lg flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" /> 한 번 더!
                </button>
                {result.kind === 'win' && difficulty !== 'challenge' && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      startSession(difficulty === 'easy' ? 'normal' : 'challenge');
                    }}
                    className="mario-btn min-h-[56px] px-5 rounded-2xl bg-[#FBD000] text-slate-950 font-game text-lg cursor-pointer"
                  >
                    다음 난이도 ▶
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
