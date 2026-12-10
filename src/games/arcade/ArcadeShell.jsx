import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import { RotateCcw, Star, Volume2 } from 'lucide-react';
import TopHud from '../../components/TopHud';
import { fxBus } from '../../components/FxCanvas';
import { getWorldById } from '../../data/academyData';
import { useAcademyStore } from '../../store/useAcademyStore';
import { playClick, playCoin, playFanfare, playFever, playSuccess, playWrong } from '../../utils/sound';
import { speak, stopSpeaking } from '../../utils/speech';
import { JihoFace } from './kit';

/**
 * Shared frame for the dedicated arcade games: a how-to-play briefing, the
 * game itself, and a star result that records the clear.
 *
 * A game gets `api` and reports what happens:
 *   api.hit(el, text)   one success (coins, sparkles, progress +1)
 *   api.miss(text)      one mistake (counts against stars, never game over)
 *   api.say(text, tone) a line in the speech bubble without scoring
 * When hits reach `goal` the stage is cleared.
 *
 * Stars: 3 for at most 1 mistake, 2 for up to 3, else 1.
 *
 * The frame adds the shared game feel: coins fly to the wallet, a streak
 * badge with a fanfare at 3 / 5 / 8 in a row, a gentle shake on a mistake,
 * a halfway cheer, and the best streak on the result card.
 *
 * Fever: from 3 in a row the store pays double coins; the card glows and the
 * coin text shows the real amount. Once a run a lucky treasure chest pops up
 * for a few seconds; tapping it gives bonus coins. Jiho (the player) reacts
 * in the speech bar: happy on a hit, surprised on a miss.
 */

const CHEST_COINS = 15;

export function rectCenter(el) {
  const r = el?.getBoundingClientRect?.();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
}

const PRAISE = ['딩동댕! ', '좋아요! ', '최고예요! ', '멋져요! ', '대단해요! '];
const STREAK_CHEER = { 3: '3연속!', 5: '5연속! 불꽃!', 8: '8연속! 전설!' };

export default function ArcadeShell({
  stageId,
  worldId,
  onBackHome,
  onOpenCollection,
  onGoNextStage,
  nextLabel,
  game,
}) {
  const world = getWorldById(worldId);
  const stage = world.stages.find((s) => s.id === stageId) || world.stages[0];
  const { hero, story, howTo, goal, Game, bg = world.mapSky } = game;

  const addReward = useAcademyStore((s) => s.addReward);
  const resetCombo = useAcademyStore((s) => s.resetCombo);
  const addBonusCoins = useAcademyStore((s) => s.addBonusCoins);
  const completeStage = useAcademyStore((s) => s.completeStage);

  const [phase, setPhase] = useState('intro');
  const [run, setRun] = useState(0);
  const [hits, setHits] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState(null);
  const [result, setResult] = useState(null);
  const [streak, setStreak] = useState(0);
  const shakeCtl = useAnimationControls();
  const [banner, setBanner] = useState(null);
  const [fever, setFever] = useState(false);
  const [chest, setChest] = useState(null);
  const luckyAtRef = useRef(0);
  const chestTimer = useRef(null);
  const chestOpenedRef = useRef(false);
  const hitsRef = useRef(0);
  const streakRef = useRef(0);
  const bestRef = useRef(0);
  const mistakesRef = useRef(0);
  const doneRef = useRef(false);

  useEffect(() => {
    if (phase !== 'intro') return undefined;
    const t = setTimeout(() => speak(`${stage.title}! ${story}`), 300);
    return () => clearTimeout(t);
  }, [phase, stage.title, story]);

  useEffect(() => () => stopSpeaking(), []);

  const say = useCallback((text, tone = 'info', { voice = true, force = false } = {}) => {
    // once the stage is cleared, keep the last cheer on screen
    if (doneRef.current && !force) return;
    setMessage({ tone, text, key: Date.now() + Math.random() });
    if (voice) speak(text);
  }, []);

  const finish = useCallback(() => {
    const m = mistakesRef.current;
    const stars = m <= 1 ? 3 : m <= 3 ? 2 : 1;
    const info = completeStage(stage.id, { stars, coins: stage.isBoss ? 80 : 50 });
    playFanfare();
    fxBus.confetti({ count: 70 });
    setResult({ stars, mistakes: m, best: bestRef.current, ...info });
    setPhase('result');
    speak(stars === 3 ? `${stage.title} 클리어! 별 세 개! 정말 대단해요!` : `${stage.title} 클리어! 별 ${stars}개를 받았어요!`);
  }, [completeStage, stage]);

  const hit = useCallback(
    (el, text = '') => {
      if (doneRef.current) return;
      playSuccess();
      setTimeout(playCoin, 150);
      const reward = addReward({ baseCoins: 5, baseStars: 0, noMistake: true }) || {};
      setFever(Boolean(reward.feverActive));
      hitsRef.current += 1;
      setHits(hitsRef.current);
      streakRef.current += 1;
      bestRef.current = Math.max(bestRef.current, streakRef.current);
      setStreak(streakRef.current);
      const n = streakRef.current;
      const c = rectCenter(el) || { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      fxBus.burst({ ...c, color: '#FBD000', count: 16 });
      fxBus.flyBlocks({ fromX: c.x, fromY: c.y, toX: window.innerWidth - 70, toY: 28, count: 4, color: '#FBD000', size: 11 });
      const coinText = reward.earnedCoins ? `+${reward.earnedCoins}${reward.feverActive ? ' x2' : ''}` : '+5';
      fxBus.comicText({ text: STREAK_CHEER[n] || coinText, x: c.x, y: c.y - 30, color: STREAK_CHEER[n] || reward.feverActive ? '#F97316' : '#FBD000' });
      if (STREAK_CHEER[n]) {
        setTimeout(playFever, 260);
        fxBus.shockwave({ ...c, color: '#F97316' });
      }
      const half = Math.ceil(goal / 2);
      if (goal >= 6 && hitsRef.current === half) {
        setBanner({ text: '절반 왔어요! 💪', key: Date.now() });
        setTimeout(() => setBanner(null), 1400);
      } else if (goal - hitsRef.current === 1) {
        setBanner({ text: '마지막 하나! 🏁', key: Date.now() });
        setTimeout(() => setBanner(null), 1400);
      }
      if (hitsRef.current === luckyAtRef.current && hitsRef.current < goal) {
        clearTimeout(chestTimer.current);
        chestOpenedRef.current = false;
        setChest({ x: 12 + Math.random() * 70, key: Date.now() });
        chestTimer.current = setTimeout(() => setChest(null), 5000);
      }
      const praise = n >= 3 ? `${n}연속! ` : PRAISE[Math.floor(Math.random() * PRAISE.length)];
      say(praise + text, 'good', { force: true });
      if (hitsRef.current >= goal) {
        doneRef.current = true;
        setTimeout(finish, 1200);
      }
    },
    [addReward, finish, goal, say],
  );

  const miss = useCallback(
    (text = '아쉬워요! 다시 해 봐요.') => {
      if (doneRef.current) return;
      playWrong();
      resetCombo();
      mistakesRef.current += 1;
      setMistakes(mistakesRef.current);
      streakRef.current = 0;
      setStreak(0);
      setFever(false);
      shakeCtl.start({ x: [0, -7, 7, -4, 4, 0], transition: { duration: 0.35 } });
      say(text, 'bad');
    },
    [resetCombo, say, shakeCtl],
  );

  const openChest = (e) => {
    // the chest pays once, even on a fast double tap or while it fades out
    if (!chest || chestOpenedRef.current) return;
    chestOpenedRef.current = true;
    clearTimeout(chestTimer.current);
    setChest(null);
    addBonusCoins(CHEST_COINS);
    playCoin();
    setTimeout(playFever, 120);
    const c = rectCenter(e.currentTarget) || { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    fxBus.burst({ ...c, color: '#FBD000', count: 30 });
    fxBus.flyBlocks({ fromX: c.x, fromY: c.y, toX: window.innerWidth - 70, toY: 28, count: 10, color: '#FBD000', size: 12 });
    fxBus.comicText({ text: `보물상자! +${CHEST_COINS}`, x: c.x, y: c.y - 40, color: '#F97316' });
    say(`보물상자를 열었어요! 코인 ${CHEST_COINS}개 보너스!`, 'good', { force: true });
  };

  useEffect(() => () => clearTimeout(chestTimer.current), []);

  const start = () => {
    playClick();
    clearTimeout(chestTimer.current);
    setChest(null);
    setFever(false);
    // one lucky chest per run, somewhere between 30% and 80% of the goal
    luckyAtRef.current = goal >= 5 ? Math.max(2, Math.round(goal * (0.3 + Math.random() * 0.5))) : 0;
    hitsRef.current = 0;
    mistakesRef.current = 0;
    doneRef.current = false;
    streakRef.current = 0;
    bestRef.current = 0;
    setStreak(0);
    setBanner(null);
    setHits(0);
    setMistakes(0);
    setMessage(null);
    setResult(null);
    setRun((r) => r + 1);
    setPhase('play');
  };

  const api = { hit, miss, say, hits, goal, mistakes, done: phase !== 'play' };

  return (
    <div className={`h-[100dvh] w-screen overflow-hidden flex flex-col bg-gradient-to-b ${bg}`}>
      <TopHud
        backLabel="지도로"
        onBack={onBackHome}
        onOpenCollection={onOpenCollection}
        centerSlot={
          <div className="hidden md:flex rounded-2xl bg-[#FFFDF5] border-[3px] border-slate-900 shadow-[0_3px_0_#0f172a] px-4 py-1.5 text-sm font-black text-slate-950 whitespace-nowrap">
            {stage.code} · {stage.title}
          </div>
        }
      />

      {phase === 'intro' && (
        <main className="flex-1 min-h-0 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mario-card w-full max-w-2xl rounded-3xl bg-[#FFFDF5] p-5 md:p-7 flex flex-col items-center text-center gap-3"
          >
            <span
              className="rounded-full border-[3px] border-slate-900 px-4 py-1 text-xs font-black text-white shadow-[0_3px_0_#0f172a]"
              style={{ backgroundColor: world.nodeColor }}
            >
              STAGE {stage.code} · {stage.isBonus ? '🎮 보너스 액션 게임' : '🎮 전용 게임'}{stage.isBoss ? ' · 보스 성' : ''}
            </span>
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 1.8, repeat: Infinity }} className="text-6xl">
              {hero}
            </motion.div>
            <h1 className="font-game text-3xl md:text-4xl text-slate-950">{stage.title}</h1>
            {stage.unit && (
              <span className="text-sm font-black" style={{ color: world.nodeColor }}>
                📘 {stage.unit}
              </span>
            )}
            <p className="text-base md:text-lg font-bold text-slate-700 max-w-lg leading-relaxed">{story}</p>
            <div className="w-full grid gap-2" style={{ gridTemplateColumns: `repeat(${howTo.length}, minmax(0, 1fr))` }}>
              {howTo.map(([icon, text], i) => (
                <div key={text} className="rounded-2xl border-[3px] border-slate-900 bg-sky-50 p-2 flex flex-col items-center gap-1">
                  <span className="text-xs font-black text-sky-700">{i + 1}단계</span>
                  <span className="text-3xl">{icon}</span>
                  <span className="text-sm font-black text-slate-800 leading-snug">{text}</span>
                </div>
              ))}
            </div>
            <p className="text-sm font-black text-slate-500">🎯 {goal}번 성공하면 클리어! 틀려도 끝나지 않아요.</p>
            <button
              type="button"
              onClick={start}
              className="mario-btn min-h-[64px] px-14 rounded-2xl bg-[#E52521] text-white font-game text-2xl cursor-pointer"
            >
              게임 시작! ▶
            </button>
          </motion.div>
        </main>
      )}

      {phase === 'play' && (
        <main className="flex-1 min-h-0 px-3 md:px-6 pb-3 flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <div className="flex-1 h-5 rounded-full border-[3px] border-slate-900 bg-white/70 overflow-hidden">
              <motion.div
                initial={false}
                className="h-full bg-gradient-to-r from-[#22B14C] to-[#7AE582]"
                animate={{ width: `${(hits / goal) * 100}%` }}
                transition={{ type: 'spring', stiffness: 160, damping: 20 }}
              />
            </div>
            <AnimatePresence>
              {streak >= 2 && (
                <motion.span
                  key={streak}
                  initial={{ scale: 1.6, rotate: -8 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className={`rounded-full border-[3px] border-slate-900 px-2.5 py-0.5 font-game text-sm whitespace-nowrap shadow-[0_2px_0_#0f172a] ${streak >= 5 ? 'bg-[#F97316] text-white' : 'bg-[#FBD000] text-slate-900'}`}
                >
                  🔥 {streak}연속
                </motion.span>
              )}
              {fever && (
                <motion.span
                  key="fever"
                  initial={{ scale: 0 }}
                  animate={{ scale: [1, 1.12, 1] }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="hidden sm:inline rounded-full border-[3px] border-slate-900 bg-gradient-to-r from-[#F97316] to-[#E52521] px-2.5 py-0.5 font-game text-sm text-white whitespace-nowrap shadow-[0_2px_0_#0f172a]"
                >
                  피버! 코인 x2
                </motion.span>
              )}
            </AnimatePresence>
            <span className="font-game text-lg text-slate-900 whitespace-nowrap">
              🎯 {hits} / {goal}
            </span>
          </div>

          <motion.section
            animate={shakeCtl}
            className={`mario-card relative flex-1 min-h-0 rounded-3xl bg-[#FFFDF5] overflow-hidden ${fever ? 'outline outline-[5px] outline-[#F97316] outline-offset-2' : ''}`}
          >
            <Game key={run} api={api} />
            <AnimatePresence>
              {chest && (
                <motion.button
                  key={chest.key}
                  type="button"
                  aria-label="보물상자 열기"
                  onClick={openChest}
                  initial={{ y: -80, scale: 0.4, opacity: 0 }}
                  animate={{ y: [0, -10, 0], scale: 1, opacity: 1, rotate: [0, -6, 6, 0] }}
                  exit={{ scale: 0, opacity: 0, pointerEvents: 'none' }}
                  transition={{ y: { duration: 0.7, repeat: Infinity }, rotate: { duration: 0.7, repeat: Infinity } }}
                  style={{ left: `calc(${chest.x}% - 44px)` }}
                  className="absolute top-14 z-50 w-[88px] flex flex-col items-center cursor-pointer"
                >
                  <span className="text-6xl drop-shadow-[0_4px_0_rgba(15,23,42,0.6)]">🎁</span>
                  <span className="rounded-full border-2 border-slate-900 bg-[#FBD000] px-2 text-xs font-black text-slate-900">눌러서 열기!</span>
                </motion.button>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {banner && (
                <motion.div
                  key={banner.key}
                  initial={{ y: -40, opacity: 0, scale: 0.8 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -30, opacity: 0 }}
                  className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-40 rounded-full border-[3px] border-slate-900 bg-[#FBD000] px-5 py-1.5 font-game text-xl text-slate-950 shadow-[0_4px_0_#0f172a] whitespace-nowrap"
                >
                  {banner.text}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>

          <div className="h-[64px] shrink-0 flex items-center gap-3">
            <JihoFace mood={message?.tone === 'good' ? 'happy' : message?.tone === 'bad' ? 'surprised' : 'idle'} className="w-14 h-14" />
            <AnimatePresence mode="wait">
              {message ? (
                <motion.div
                  key={message.key}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex-1 min-w-0 rounded-2xl border-[3px] border-slate-900 px-4 py-2 text-base md:text-lg font-black leading-snug line-clamp-2
                    ${message.tone === 'good' ? 'bg-[#DCFCE7] text-green-900' : message.tone === 'bad' ? 'bg-[#FEF3C7] text-amber-900' : 'bg-sky-100 text-sky-900'}`}
                >
                  {message.text}
                </motion.div>
              ) : (
                <div className="flex-1 rounded-2xl border-[3px] border-dashed border-slate-900/30 px-4 py-2 text-base font-black text-slate-700/70">
                  {howTo.map(([, t]) => t).join(' → ')}
                </div>
              )}
            </AnimatePresence>
            {message && (
              <button
                type="button"
                aria-label="다시 듣기"
                onClick={() => speak(message.text, { force: true })}
                className="mario-btn shrink-0 h-11 w-11 rounded-xl bg-sky-100 flex items-center justify-center cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-sky-700" />
              </button>
            )}
          </div>
        </main>
      )}

      {phase === 'result' && result && (
        <main className="flex-1 min-h-0 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mario-card w-full max-w-xl rounded-3xl bg-[#FFFDF5] p-6 flex flex-col items-center text-center gap-3"
          >
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
              <JihoFace mood="happy" className="w-20 h-20" />
            </motion.div>
            <div className="font-game text-3xl text-slate-950">STAGE {stage.code} 클리어! 🎉</div>
            <div className="flex gap-2">
              {[1, 2, 3].map((s) => (
                <motion.div
                  key={s}
                  initial={{ scale: 0, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2 + s * 0.18, type: 'spring' }}
                >
                  <Star
                    className={`w-14 h-14 ${s <= result.stars ? 'fill-[#FBD000] text-slate-900' : 'fill-slate-200 text-slate-300'}`}
                    strokeWidth={2.5}
                  />
                </motion.div>
              ))}
            </div>
            <p className="text-base font-bold text-slate-700">
              {result.mistakes === 0 ? '한 번도 실수하지 않았어요! 완벽해요!' : `실수 ${result.mistakes}번 · 끝까지 해냈어요!`}
            </p>
            {result.best >= 3 && (
              <p className="rounded-full border-[3px] border-slate-900 bg-[#FFF3C4] px-4 py-1 text-sm font-black text-orange-700">
                🔥 최고 {result.best}연속 성공!
              </p>
            )}
            {result.stars < 3 && (
              <p className="text-xs font-black text-slate-500">
                ⭐ 실수 1번 이하면 별 3개, 3번 이하면 별 2개예요. 다시 도전해 봐요!
              </p>
            )}
            <p className="text-sm font-black text-amber-700">
              💰 +{result.earnedCoins}
              {result.earnedStars > 0 ? ` · ⭐ +${result.earnedStars}` : ''}
              {result.isFirstClear ? ' (첫 클리어 보너스!)' : ''}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={start}
                className="mario-btn min-h-[56px] px-5 rounded-2xl bg-white text-slate-900 font-black flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" /> 다시 하기
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onBackHome();
                }}
                className="mario-btn min-h-[56px] px-5 rounded-2xl bg-sky-100 text-slate-900 font-black cursor-pointer"
              >
                지도로
              </button>
              {onGoNextStage && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onGoNextStage();
                  }}
                  className="mario-btn min-h-[56px] px-6 rounded-2xl bg-[#22B14C] text-white font-game text-lg cursor-pointer"
                >
                  {nextLabel || '다음 스테이지'} ▶
                </button>
              )}
            </div>
          </motion.div>
        </main>
      )}
    </div>
  );
}
