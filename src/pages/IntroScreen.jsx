import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, Shield } from 'lucide-react';
import AssetImage from '../components/AssetImage';
import { fxBus } from '../components/FxCanvas';
import { CHARACTERS, WORLDS } from '../data/academyData';
import { playClick, playFanfare, playImpact, playSuccess, playWhoosh } from '../utils/sound';
import { speak } from '../utils/speech';

// The five basic characters star in the intro (special ones are bought later).
// Until painted art arrives, AssetImage draws them in code.
const CAST = CHARACTERS.filter((c) => !c.isVip).map((c) => ({
  id: c.id,
  name: c.name,
  title: c.title,
  idle: `${c.assetBase}_idle.png`,
  happy: `${c.assetBase}_happy.png`,
  color: c.accentColor,
}));

const TITLE = ['H', 'E', 'R', 'O'];

/**
 * Short flash-style opening (~4.5s): comic burst -> "HERO" slam -> character panels
 * -> worlds burst -> logo + start button. Any tap skips straight to the start button.
 */
export default function IntroScreen({ onFinish }) {
  const [stage, setStage] = useState(0); // 0 black, 1 HERO, 2 panels, 3 worlds, 4 logo
  const timers = useRef([]);
  const finishedRef = useRef(false);

  const panels = useMemo(() => CAST, []);

  useEffect(() => {
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
    at(180, () => {
      setStage(1);
      playImpact();
    });
    [1, 2, 3].forEach((i) => at(260 + i * 130, playClick)); // H-E-R-O letters landing
    at(1250, () => {
      setStage(2);
      playWhoosh();
      fxBus.speedLines({ duration: 900, color: 'rgba(255,255,255,0.4)' });
    });
    CAST.slice(1).forEach((_, i) => at(1250 + (i + 1) * 180, () => playWhoosh()));
    at(2850, () => {
      setStage(3);
      playWhoosh();
    });
    at(3650, () => setStage(4));
    return () => timers.current.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (stage !== 4) return;
    playFanfare();
    fxBus.confetti({ count: 80 });
  }, [stage]);

  const skip = () => {
    if (stage >= 4) return;
    timers.current.forEach(clearTimeout);
    setStage(4);
  };

  const start = (e) => {
    e.stopPropagation();
    if (finishedRef.current) return;
    finishedRef.current = true;
    playClick();
    playSuccess();
    speak('히어로 아카데미에 온 걸 환영해요! 어느 월드로 모험을 떠날까요?');
    onFinish();
  };

  return (
    <div
      onPointerDown={skip}
      className="relative h-[100dvh] w-screen overflow-hidden bg-[#0B1026] select-none cursor-pointer"
    >
      {/* Sky art fades in behind the finale */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: stage >= 4 ? 1 : 0 }}
        transition={{ duration: 0.6 }}
      >
        <AssetImage src="worlds/home_sky_bg.jpg" variant="background" label="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-sky-900/10 via-transparent to-slate-950/30" />
      </motion.div>

      {/* Comic burst background */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: stage >= 1 && stage < 4 ? 1 : stage >= 4 ? 0.35 : 0 }}
        transition={{ duration: 0.25 }}
        style={{
          background:
            stage === 2
              ? 'radial-gradient(circle at 50% 50%, #38BDF8 0%, #1D4ED8 55%, #0B1026 100%)'
              : 'radial-gradient(circle at 50% 50%, #FFE44D 0%, #FBD000 22%, #E52521 62%, #7F1D1D 100%)',
        }}
      >
        <div className="intro-rays absolute left-1/2 top-1/2 h-[220vmax] w-[220vmax]" />
      </motion.div>

      {/* Opening flash */}
      <AnimatePresence>
        {stage === 1 && (
          <motion.div
            key="flash"
            className="absolute inset-0 bg-white pointer-events-none"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          />
        )}
      </AnimatePresence>

      {/* Stage 1: HERO slam */}
      <AnimatePresence>
        {stage === 1 && (
          <motion.div
            key="hero-word"
            className="absolute inset-0 flex items-center justify-center gap-2 md:gap-4"
            exit={{ scale: 2.4, opacity: 0, filter: 'blur(6px)' }}
            transition={{ duration: 0.3 }}
          >
            {TITLE.map((ch, i) => (
              <motion.span
                key={ch}
                initial={{ scale: 4, opacity: 0, rotate: i % 2 ? 18 : -18, y: -40 }}
                animate={{ scale: 1, opacity: 1, rotate: i % 2 ? 4 : -4, y: 0 }}
                transition={{ delay: 0.08 + i * 0.13, type: 'spring', stiffness: 520, damping: 17 }}
                className="font-game text-[120px] md:text-[170px] leading-none text-[#FFFDF5] mario-text-outline"
                style={{ WebkitTextStroke: '4px #0f172a', textShadow: '0 10px 0 #0f172a, 0 0 40px rgba(255,255,255,0.6)' }}
              >
                {ch}
              </motion.span>
            ))}
            <motion.div
              className="absolute bottom-[18%] rounded-full bg-[#0f172a] px-6 py-2 font-game text-2xl text-[#FBD000]"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.7, duration: 0.25 }}
            >
              ACADEMY
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stage 2: manga-style character panels */}
      <AnimatePresence>
        {stage === 2 && (
          <motion.div key="panels" className="absolute inset-0" exit={{ opacity: 0, scale: 1.08 }} transition={{ duration: 0.25 }}>
            {panels.map((c, i) => {
              const n = panels.length;
              const w = 88 / n;
              const fromTop = i % 2 === 0;
              return (
                <motion.div
                  key={c.id}
                  className="absolute top-[14%] h-[72%]"
                  style={{ left: `${6 + i * w}%`, width: `${w - 1.2}%` }}
                  initial={{ y: fromTop ? '-130%' : '130%', rotate: fromTop ? -6 : 6 }}
                  animate={{ y: 0, rotate: 0 }}
                  transition={{ delay: i * 0.18, type: 'spring', stiffness: 260, damping: 20 }}
                >
                  <div
                    className="relative h-full w-full overflow-hidden border-[5px] border-[#0f172a] shadow-[0_10px_0_#0f172a]"
                    style={{ transform: 'skewX(-7deg)', backgroundColor: c.color }}
                  >
                    <motion.div
                      className="absolute inset-[-8%]"
                      style={{ transform: 'skewX(7deg)' }}
                      initial={{ scale: 1.25 }}
                      animate={{ scale: 1.05 }}
                      transition={{ duration: 1.6, ease: 'easeOut' }}
                    >
                      <AssetImage
                        src={c.happy}
                        fallbackSrc={c.idle}
                        variant="character"
                        label={c.name}
                        className="h-full w-full object-cover object-top"
                        chibiAlign="center"
                        chibiClassName="h-full w-full scale-[1.35]"
                      />
                    </motion.div>
                    {/* light sweep */}
                    <motion.div
                      className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/60 to-transparent"
                      initial={{ left: '-40%' }}
                      animate={{ left: '140%' }}
                      transition={{ delay: 0.35 + i * 0.18, duration: 0.6 }}
                    />
                  </div>
                  <motion.div
                    className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-2xl border-[3px] border-[#0f172a] bg-[#FBD000] px-4 py-1 text-center shadow-[0_4px_0_#0f172a]"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.18, type: 'spring', stiffness: 500, damping: 15 }}
                  >
                    <div className="font-game text-xl leading-tight text-slate-950">{c.name}</div>
                    <div className="text-[11px] font-black leading-tight text-slate-700">{c.title}</div>
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stage 3: worlds burst out */}
      <AnimatePresence>
        {stage === 3 && (
          <motion.div key="worlds" className="absolute inset-0 flex items-center justify-center" exit={{ opacity: 0 }}>
            {WORLDS.map((w, i) => {
              const angle = (i / WORLDS.length) * Math.PI * 2; // 6 worlds: left/right + 4 corners
              return (
                <motion.div
                  key={w.id}
                  className="absolute h-24 w-24 md:h-32 md:w-32 rounded-3xl border-[5px] border-[#0f172a] bg-white overflow-hidden shadow-[0_8px_0_#0f172a]"
                  initial={{ x: 0, y: 0, scale: 0, rotate: -180 }}
                  animate={{ x: Math.cos(angle) * 330, y: Math.sin(angle) * 175, scale: 1, rotate: 0 }}
                  transition={{ delay: i * 0.08, type: 'spring', stiffness: 300, damping: 16 }}
                >
                  <AssetImage src={w.iconAsset} emoji={w.iconEmoji} accentColor={w.nodeColor} variant="card" label={w.title} className="h-full w-full object-cover" />
                </motion.div>
              );
            })}
            <motion.div
              className="font-game text-3xl md:text-4xl text-white mario-text-outline whitespace-nowrap"
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.3, 1] }}
              transition={{ duration: 0.4 }}
            >
              수학 · 나 · 자연 · 마을 · 세계!
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stage 4: logo + cast + start */}
      {stage >= 4 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 pb-24">
          <motion.div
            initial={{ scale: 0, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 13 }}
            className="relative flex items-center gap-4 rounded-[32px] border-[5px] border-[#0f172a] bg-gradient-to-b from-[#FFE44D] to-[#FBD000] px-8 py-4 shadow-[0_10px_0_#0f172a]"
          >
            <div className="gloss-shine pointer-events-none absolute inset-0 rounded-[28px]" />
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-b from-[#FF4642] to-[#E52521] border-[4px] border-[#0f172a] shadow-[0_4px_0_#0f172a] flex items-center justify-center">
              <Shield className="w-11 h-11 text-[#FBD000] fill-[#FBD000]" />
            </div>
            <div className="leading-none">
              <div className="font-game text-5xl md:text-6xl text-slate-950">히어로 아카데미</div>
              <div className="mt-2 font-game text-lg md:text-xl text-[#E52521]">2학년 수학 · 통합 대모험!</div>
            </div>
          </motion.div>

          <motion.button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={start}
            initial={{ scale: 0, y: 30 }}
            animate={{ scale: [1, 1.07, 1], y: 0 }}
            transition={{
              scale: { delay: 0.5, duration: 1.1, repeat: Infinity },
              y: { delay: 0.35, type: 'spring' },
            }}
            className="mario-btn min-h-[72px] px-10 rounded-3xl bg-gradient-to-b from-[#FF4642] to-[#E52521] text-white font-game text-3xl flex items-center gap-3 cursor-pointer"
          >
            <Play className="w-8 h-8 fill-white" />
            모험 시작!
          </motion.button>

          {/* Cast peeking up from the bottom */}
          <div className="absolute bottom-0 inset-x-0 flex items-end justify-center gap-3 pointer-events-none">
            {panels.map((c, i) => {
              const center = i === Math.floor(panels.length / 2);
              return (
                <motion.div
                  key={c.id}
                  initial={{ y: 180 }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.25 + i * 0.09, type: 'spring', stiffness: 260, damping: 18 }}
                >
                  <motion.div
                    animate={{ y: [0, -10, 0], rotate: [0, i % 2 ? 3 : -3, 0] }}
                    transition={{ delay: 1 + i * 0.15, duration: 1.6 + (i % 3) * 0.3, repeat: Infinity, ease: 'easeInOut' }}
                    className={`${center ? 'h-40 w-36' : 'h-32 w-28'} rounded-t-[36px] overflow-hidden border-[4px] border-b-0 border-[#0f172a]`}
                    style={{ background: `radial-gradient(circle at 50% 40%, #ffffff 0%, ${c.color}66 75%)` }}
                  >
                    <AssetImage src={c.idle} variant="character" label={c.name} className="h-full w-full object-cover object-top" />
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {stage < 4 && (
        <div className="absolute bottom-4 right-5 rounded-full bg-black/40 px-4 py-1.5 text-xs font-black text-white/90">
          화면을 누르면 건너뛰어요 ▶▶
        </div>
      )}
    </div>
  );
}
