import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Flag,
  Flame,
  Gauge,
  Heart,
  Lightbulb,
  Magnet,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import TopHud from '../../../components/TopHud';
import { fxBus } from '../../../components/FxCanvas';
import { useAcademyStore } from '../../../store/useAcademyStore';
import {
  playClick,
  playCoin,
  playFever,
  playGameOver,
  playSoftHint,
  playSuccess,
  playWrong,
} from '../../../utils/sound';
import {
  RACE_CONFIG,
  createRaceGates,
  evaluatePoleChoice,
  getExpectedPole,
} from './raceEngine';
import RaceTutorial from './RaceTutorial';
import { useSpeakOnChange } from '../../../utils/speech';

const MAX_HEARTS = 5;

const DIFFICULTIES = [
  { id: 'easy', label: '쉬움' },
  { id: 'normal', label: '보통' },
  { id: 'challenge', label: '도전' },
];

function drawRaceCar(ctx, x, y, opts) {
  const { bodyColor, accentColor, label, pole, wheelAngle, boostFlame } = opts;

  ctx.save();
  ctx.translate(x, y);

  // Drop shadow on asphalt
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 24, 52, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Turbo exhaust flames behind car
  if (boostFlame > 0.05) {
    const flameLen = 28 + boostFlame * 48 + Math.sin(wheelAngle * 5) * 8;
    ctx.beginPath();
    ctx.moveTo(-50, 2);
    ctx.lineTo(-50 - flameLen, -8);
    ctx.lineTo(-50 - flameLen * 0.72, 2);
    ctx.lineTo(-50 - flameLen * 1.1, 12);
    ctx.lineTo(-50, 14);
    ctx.closePath();
    ctx.fillStyle = '#FACC15';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-50, 4);
    ctx.lineTo(-50 - flameLen * 0.6, 0);
    ctx.lineTo(-50 - flameLen * 0.68, 12);
    ctx.closePath();
    ctx.fillStyle = '#F97316';
    ctx.fill();
  }

  // Main race car body
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.roundRect(-48, -14, 96, 30, 12);
  ctx.fill();
  ctx.stroke();

  // Windshield cabin
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.roundRect(-14, -28, 38, 16, 8);
  ctx.fill();
  ctx.stroke();

  // Racing stripe
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-10, -3, 52, 6);

  // Rear Magnet Bumper with big pole letter (for Hero car)
  if (pole) {
    ctx.fillStyle = pole === 'N' ? '#E52521' : '#049CD8';
    ctx.beginPath();
    ctx.roundRect(-58, -16, 26, 32, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 18px "Jua", "Pretendard", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pole, -45, 1);
  }

  // Wheels
  [-28, 28].forEach((wx) => {
    ctx.save();
    ctx.translate(wx, 18);
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    ctx.rotate(wheelAngle);
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 0);
    ctx.moveTo(0, -5);
    ctx.lineTo(0, 5);
    ctx.stroke();
    ctx.restore();
  });

  // Top floating nametag
  ctx.font = '800 12px "Pretendard", sans-serif';
  const tw = ctx.measureText(label).width + 14;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.beginPath();
  ctx.roundRect(-tw / 2, -52, tw, 19, 7);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, -42);

  ctx.restore();
}

/**
 * Science Stage 2-2: 60fps 2-Lane Scrolling Magnetic Drag Race.
 */
export default function MagnetRace({ onBackHome, onOpenCollection }) {
  const { addReward, resetCombo, completeStage, feverActive } = useAcademyStore();

  const [showTutorial, setShowTutorial] = useState(true);
  const [difficulty, setDifficulty] = useState('easy');
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [heroMeters, setHeroMeters] = useState(0);
  const [rivalMeters, setRivalMeters] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mission, setMission] = useState({ carPole: 'N', action: 'push' });
  const [hintPole, setHintPole] = useState(null);
  const [feedback, setFeedback] = useState({
    ok: true,
    text: '자동차 뒷극(N/S)과 미션(밀기/당기기)을 보고 아래 버튼을 눌러 부스트!',
  });
  const [raceOutcome, setRaceOutcome] = useState(null); // 'win' | 'lose' | 'gameover' | null

  const canvasWrapRef = useRef(null);
  const canvasRef = useRef(null);
  const sizeRef = useRef({ width: 900, height: 340 });

  // 60fps simulation refs
  const simRef = useRef({
    time: 0,
    heroDist: 0,
    heroVel: RACE_CONFIG.baseCruiseSpeed,
    rivalDist: 0,
    wheelAngle: 0,
    boostGlow: 0,
    shakeTimer: 0,
    gates: createRaceGates('easy'),
    shockwaves: [],
    popups: [],
  });

  const pausedRef = useRef(true);
  const difficultyRef = useRef('easy');
  const heartsRef = useRef(MAX_HEARTS);
  const mistakesRef = useRef(0);
  const missionRef = useRef(mission);

  pausedRef.current = showTutorial || raceOutcome !== null;

  // Read aloud: the result of each magnet gate (push/pull explanation).
  useSpeakOnChange(`${feedback.title} ${feedback.text}`, { enabled: !showTutorial, delay: 120 });
  difficultyRef.current = difficulty;
  missionRef.current = mission;

  const generateNextMission = useCallback((diff, stepSeed = 0) => {
    const carPole = Math.random() < 0.5 ? 'N' : 'S';
    let action = 'push';
    if (diff === 'normal') {
      action = stepSeed % 2 === 1 ? 'pull' : 'push';
    } else if (diff === 'challenge') {
      action = Math.random() < 0.5 ? 'push' : 'pull';
    }
    return { carPole, action };
  }, []);

  const resetRace = useCallback(
    (diff) => {
      simRef.current = {
        time: 0,
        heroDist: 0,
        heroVel: RACE_CONFIG.baseCruiseSpeed,
        rivalDist: 0,
        wheelAngle: 0,
        boostGlow: 0,
        shakeTimer: 0,
        gates: createRaceGates(diff),
        shockwaves: [],
        popups: [],
      };
      heartsRef.current = MAX_HEARTS;
      mistakesRef.current = 0;
      const initialMission = { carPole: 'N', action: 'push' };
      setMission(initialMission);
      setHearts(MAX_HEARTS);
      setHeroMeters(0);
      setRivalMeters(0);
      setSpeedKmh(Math.round(RACE_CONFIG.baseCruiseSpeed * 2.2));
      setCombo(0);
      setHintPole(null);
      setRaceOutcome(null);
      setFeedback({
        ok: true,
        text:
          diff === 'easy'
            ? '라이벌보다 먼저 500m에 도착하세요! 같은 극을 쏘면 척력으로 앞으로 튕겨 나갑니다!'
            : '밀기(같은 극)와 당기기(다른 극)가 번갈아 나와요! 정신을 바짝 차리세요!',
      });
    },
    []
  );

  // ResizeObserver for DPR-sharp canvas
  useEffect(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    const updateSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 50 || rect.height < 50) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      sizeRef.current = { width: rect.width, height: rect.height };
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // Main 60fps Scrolling Track Loop
  useEffect(() => {
    let rafId = 0;
    let prevTs = performance.now();
    let uiSyncAccum = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;

      const sim = simRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const { width, height } = sizeRef.current;

      if (!pausedRef.current) {
        sim.time += dt;
        if (sim.shakeTimer > 0) sim.shakeTimer = Math.max(0, sim.shakeTimer - dt);
        if (sim.boostGlow > 0) sim.boostGlow = Math.max(0, sim.boostGlow - dt * 1.4);

        // Apply drag smoothly toward cruise floor
        if (sim.heroVel > RACE_CONFIG.baseCruiseSpeed) {
          sim.heroVel = Math.max(
            RACE_CONFIG.baseCruiseSpeed,
            sim.heroVel - sim.heroVel * RACE_CONFIG.dragPerSec * dt
          );
        } else if (sim.heroVel < RACE_CONFIG.baseCruiseSpeed) {
          sim.heroVel = Math.min(
            RACE_CONFIG.baseCruiseSpeed,
            sim.heroVel + 32 * dt
          );
        }

        sim.heroDist = Math.max(0, sim.heroDist + sim.heroVel * dt);
        const rivalSpd = RACE_CONFIG.rivalSpeed[difficultyRef.current];
        sim.rivalDist = Math.max(0, sim.rivalDist + rivalSpd * dt);
        sim.wheelAngle += (sim.heroVel * 0.38) * dt;

        // Clear gates as hero passes them
        sim.gates.forEach((g) => {
          if (!g.cleared && sim.heroDist >= g.atMeter) {
            g.cleared = true;
          }
        });

        // Update shockwaves & popups
        sim.shockwaves.forEach((s) => {
          s.r += 210 * dt;
          s.life -= dt * 1.6;
        });
        sim.shockwaves = sim.shockwaves.filter((s) => s.life > 0);

        sim.popups.forEach((p) => {
          p.y -= 34 * dt;
          p.life -= dt;
        });
        sim.popups = sim.popups.filter((p) => p.life > 0);

        // Sync React HUD bars ~15fps so UI stays fluid without per-frame React churn
        uiSyncAccum += dt;
        if (uiSyncAccum >= 0.065) {
          uiSyncAccum = 0;
          setHeroMeters(Math.min(RACE_CONFIG.trackLength, Math.round(sim.heroDist)));
          setRivalMeters(Math.min(RACE_CONFIG.trackLength, Math.round(sim.rivalDist)));
          setSpeedKmh(Math.max(0, Math.round(sim.heroVel * 2.1)));
        }

        // Check finish line!
        if (sim.heroDist >= RACE_CONFIG.trackLength) {
          setHeroMeters(RACE_CONFIG.trackLength);
          playSuccess();
          fxBus.confetti();
          const starsEarned = heartsRef.current >= 4 ? 3 : heartsRef.current >= 2 ? 2 : 1;
          completeStage('science-2', { stars: starsEarned, coins: 100 });
          setRaceOutcome('win');
        } else if (sim.rivalDist >= RACE_CONFIG.trackLength) {
          setRivalMeters(RACE_CONFIG.trackLength);
          playGameOver();
          setRaceOutcome('lose');
        }
      }

      // Render 60fps Scrolling Track Scene
      if (ctx && canvas && width > 0 && height > 0) {
        const dpr = canvas.width / width;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        ctx.save();
        if (sim.shakeTimer > 0) {
          ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 6);
        }

        const pxPerMeter = 13;
        const heroScreenX = Math.max(150, width * 0.28);
        const cameraMeter = sim.heroDist;

        // 1. Sky backdrop
        const skyH = height * 0.34;
        const skyGrad = ctx.createLinearGradient(0, 0, 0, skyH);
        skyGrad.addColorStop(0, '#38bdf8');
        skyGrad.addColorStop(1, '#bae6fd');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, skyH);

        // Scrolling fluffy clouds & hills (parallax 0.25x)
        const cloudShift = (cameraMeter * pxPerMeter * 0.25) % 240;
        for (let cx = -cloudShift; cx < width + 240; cx += 240) {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath();
          ctx.arc(cx + 60, 34, 18, 0, Math.PI * 2);
          ctx.arc(cx + 82, 28, 22, 0, Math.PI * 2);
          ctx.arc(cx + 106, 36, 16, 0, Math.PI * 2);
          ctx.fill();
        }

        // Green hillside strip
        ctx.fillStyle = '#22B14C';
        ctx.fillRect(0, skyH - 14, width, 16);
        ctx.fillStyle = '#15803d';
        ctx.fillRect(0, skyH, width, 5);

        // 2. Two-Lane Asphalt Track
        const roadY = skyH + 5;
        const roadH = height - roadY;
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, roadY, width, roadH);

        // Top/Bottom safety curbs (red/white Mario Kart style)
        const curbShift = Math.floor(cameraMeter * pxPerMeter) % 48;
        for (let sx = -48; sx < width + 48; sx += 48) {
          const rx = sx - curbShift;
          ctx.fillStyle = Math.floor((sx + cameraMeter * pxPerMeter) / 48) % 2 === 0 ? '#E52521' : '#ffffff';
          ctx.fillRect(rx, roadY, 26, 7);
          ctx.fillRect(rx, height - 7, 26, 7);
        }

        // Center dashed lane divider
        const midLaneY = roadY + roadH / 2;
        ctx.save();
        ctx.strokeStyle = '#FBD000';
        ctx.lineWidth = 4;
        ctx.setLineDash([28, 22]);
        ctx.lineDashOffset = (cameraMeter * pxPerMeter) % 50;
        ctx.beginPath();
        ctx.moveTo(0, midLaneY);
        ctx.lineTo(width, midLaneY);
        ctx.stroke();
        ctx.restore();

        // 100m distance posts + Finish Line Checkered Arch
        for (let m = 50; m <= RACE_CONFIG.trackLength; m += 50) {
          const mx = heroScreenX + (m - cameraMeter) * pxPerMeter;
          if (mx < -80 || mx > width + 80) continue;

          if (m === RACE_CONFIG.trackLength) {
            // Checkered Finish Line across both lanes
            const cols = 3;
            const rows = 12;
            const sq = roadH / rows;
            for (let r = 0; r < rows; r += 1) {
              for (let c = 0; c < cols; c += 1) {
                ctx.fillStyle = (r + c) % 2 === 0 ? '#0f172a' : '#ffffff';
                ctx.fillRect(mx + c * 10, roadY + r * sq, 10, sq + 0.5);
              }
            }
            ctx.font = '900 18px "Jua", "Pretendard", sans-serif';
            ctx.fillStyle = '#FBD000';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 4;
            ctx.textAlign = 'center';
            ctx.strokeText('🏁 결승선 500m!', mx + 14, roadY - 12);
            ctx.fillText('🏁 결승선 500m!', mx + 14, roadY - 12);
          } else {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(mx - 2, roadY - 26, 4, 26);
            ctx.fillStyle = '#FFFDF5';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(mx - 24, roadY - 46, 48, 22, 6);
            ctx.fill();
            ctx.stroke();
            ctx.font = '800 12px "Pretendard", sans-serif';
            ctx.fillStyle = '#0f172a';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${m}m`, mx, roadY - 35);
          }
        }

        // Draw upcoming active Polarity Gate right ahead of Hero in Lane 2
        const heroLaneY = roadY + roadH * 0.74;
        const rivalLaneY = roadY + roadH * 0.29;
        const gateX = Math.min(width - 70, heroScreenX + 165);
        ctx.save();
        ctx.translate(gateX, heroLaneY - 6);
        const isPush = missionRef.current.action === 'push';
        ctx.fillStyle = isPush ? '#FEF08A' : '#BAE6FD';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-52, -46, 104, 34, 10);
        ctx.fill();
        ctx.stroke();
        ctx.font = '900 14px "Jua", "Pretendard", sans-serif';
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isPush ? '미션: 밀기 🚀' : '미션: 당기기 🧲', 0, -29);
        ctx.restore();

        // Draw Rival Car in Top Lane (clamped subtly if far offscreen with arrow indicator)
        const rivalScreenX = heroScreenX + (sim.rivalDist - cameraMeter) * pxPerMeter;
        if (rivalScreenX >= -80 && rivalScreenX <= width + 80) {
          drawRaceCar(ctx, rivalScreenX, rivalLaneY, {
            bodyColor: '#9333EA',
            accentColor: '#E9D5FF',
            label: '🤖 라이벌 카',
            pole: null,
            wheelAngle: sim.time * 9,
            boostFlame: 0.35,
          });
        } else {
          const isAhead = rivalScreenX > width;
          ctx.save();
          ctx.fillStyle = '#9333EA';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2.5;
          const bx = isAhead ? width - 115 : 18;
          ctx.beginPath();
          ctx.roundRect(bx, rivalLaneY - 18, 96, 30, 10);
          ctx.fill();
          ctx.stroke();
          ctx.font = '800 12px "Pretendard", sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(
            isAhead
              ? `라이벌 +${Math.round(sim.rivalDist - cameraMeter)}m ▶`
              : `◀ 라이벌 -${Math.round(cameraMeter - sim.rivalDist)}m`,
            bx + 48,
            rivalLaneY - 3
          );
          ctx.restore();
        }

        // Magnetic shockwave rings around Hero Car
        sim.shockwaves.forEach((s) => {
          ctx.save();
          ctx.globalAlpha = Math.max(0, s.life);
          ctx.beginPath();
          ctx.arc(heroScreenX - 42, heroLaneY, s.r, 0, Math.PI * 2);
          ctx.lineWidth = 5;
          ctx.strokeStyle = s.color;
          ctx.stroke();
          ctx.restore();
        });

        // Draw Hero Magnet Car in Bottom Lane
        drawRaceCar(ctx, heroScreenX, heroLaneY, {
          bodyColor: '#FBD000',
          accentColor: '#FEF9C3',
          label: '⚡ 서준이 자석 카',
          pole: missionRef.current.carPole,
          wheelAngle: sim.wheelAngle,
          boostFlame: sim.boostGlow,
        });

        // Speed lines overlay when cruising fast
        if (sim.heroVel > 45 && !pausedRef.current) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.lineWidth = 2;
          for (let i = 0; i < 6; i += 1) {
            const ly = roadY + 20 + ((i * 53 + Math.floor(sim.time * 40)) % Math.max(40, roadH - 30));
            const lx = ((i * 197 - sim.time * 680) % width + width) % width;
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx + 46, ly);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Popups on Canvas
        sim.popups.forEach((p) => {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
          ctx.font = '900 20px "Jua", "Pretendard", sans-serif';
          ctx.textAlign = 'center';
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#0f172a';
          ctx.strokeText(p.text, p.x, p.y);
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x, p.y);
          ctx.restore();
        });

        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [completeStage]);

  const handleFirePole = useCallback(
    (chosenPole) => {
      if (pausedRef.current) return;
      const sim = simRef.current;
      const currentMission = missionRef.current;
      const result = evaluatePoleChoice(currentMission, chosenPole);
      setHintPole(null);

      if (result.ok) {
        sim.heroVel = Math.min(RACE_CONFIG.maxSpeed, sim.heroVel + RACE_CONFIG.boostImpulse);
        sim.boostGlow = 1;
        sim.shockwaves.push({
          r: 18,
          color: chosenPole === 'N' ? '#F87171' : '#38BDF8',
          life: 0.75,
        });
        sim.popups.push({
          x: Math.max(150, sizeRef.current.width * 0.28),
          y: sizeRef.current.height * 0.55,
          text: currentMission.action === 'push' ? '밀기 부스트!! 🚀' : '당기기 부스트!! 🧲',
          color: '#22C55E',
          life: 1.0,
        });

        setCombo((c) => {
          const next = c + 1;
          if (next >= 3) {
            playFever();
            fxBus.speedLines();
          } else {
            playCoin();
          }
          return next;
        });

        addReward({
          baseCoins: 12,
          baseStars: 1,
          noMistake: mistakesRef.current === 0,
        });

        const canvasRect = canvasRef.current?.getBoundingClientRect();
        if (canvasRect) {
          fxBus.burst({
            x: canvasRect.left + canvasRect.width * 0.28,
            y: canvasRect.top + canvasRect.height * 0.7,
            color: '#FBD000',
            count: 14,
          });
        }

        setFeedback({ ok: true, text: result.message });
        setMission((prev) => generateNextMission(difficultyRef.current, Math.floor(sim.heroDist) + (prev.carPole === 'N' ? 1 : 2)));
      } else {
        // Wrong pole -> backward pullback + -1 Heart!
        mistakesRef.current += 1;
        sim.heroVel = RACE_CONFIG.pullbackImpulse;
        sim.shakeTimer = 0.35;
        sim.boostGlow = 0;
        sim.shockwaves.push({
          r: 22,
          color: '#E52521',
          life: 0.85,
        });
        sim.popups.push({
          x: Math.max(150, sizeRef.current.width * 0.28),
          y: sizeRef.current.height * 0.55,
          text: '뒤로 밀림! -1❤️',
          color: '#E52521',
          life: 1.15,
        });

        resetCombo();
        setCombo(0);
        playWrong();
        setFeedback({ ok: false, text: result.message });

        const nextHearts = Math.max(0, heartsRef.current - 1);
        heartsRef.current = nextHearts;
        setHearts(nextHearts);
        if (nextHearts <= 0) {
          playGameOver();
          setRaceOutcome('gameover');
        }
      }
    },
    [addReward, generateNextMission, resetCombo]
  );

  // Keyboard shortcuts (ArrowLeft / N for N-pole, ArrowRight / S for S-pole)
  useEffect(() => {
    const onKey = (e) => {
      if (pausedRef.current) return;
      if (e.key === 'n' || e.key === 'N' || e.key === 'ArrowLeft') {
        handleFirePole('N');
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowRight') {
        handleFirePole('S');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleFirePole]);

  const handleHint = () => {
    const expected = getExpectedPole(mission);
    playSoftHint();
    setHintPole(expected);
    setFeedback({
      ok: true,
      text:
        mission.action === 'push'
          ? `💡 힌트: 자동차 뒷극 [${mission.carPole}극]을 밀어내려면 같은 [${expected}극]을 눌러야 해요!`
          : `💡 힌트: 자동차 뒷극 [${mission.carPole}극]을 당기려면 다른 [${expected}극]을 눌러야 해요!`,
    });
  };

  const heroPct = Math.min(100, Math.max(2, (heroMeters / RACE_CONFIG.trackLength) * 100));
  const rivalPct = Math.min(100, Math.max(2, (rivalMeters / RACE_CONFIG.trackLength) * 100));

  return (
    <div className="mario-sky-bg relative h-[100dvh] w-screen overflow-hidden flex flex-col px-3 py-2 gap-1.5 select-none">
      {showTutorial && <RaceTutorial onSkip={() => setShowTutorial(false)} />}

      <TopHud
        backLabel="2-2 자연 월드"
        onBack={onBackHome}
        onOpenCollection={onOpenCollection}
        centerSlot={
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <div className="hud-pill rounded-2xl bg-[#FFFDF5] px-3 py-1 flex items-center gap-1.5">
              <Magnet className="w-4 h-4 text-[#E52521]" />
              <span className="font-game text-sm md:text-base text-slate-950">
                2-2 자석 밀당 레이스
              </span>
            </div>

            <div className="hud-pill rounded-2xl bg-[#FFFDF5] px-3 py-1 flex items-center gap-1">
              {Array.from({ length: MAX_HEARTS }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`w-4 h-4 md:w-5 md:h-5 ${
                    idx < hearts
                      ? 'text-[#E52521] fill-[#E52521]'
                      : 'text-slate-300 fill-slate-200'
                  }`}
                />
              ))}
            </div>

            <div className="hud-pill rounded-2xl bg-[#FBD000] px-3 py-1 flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-slate-950" />
              <span className="font-game text-sm md:text-base text-slate-950">
                {speedKmh} km/h
              </span>
            </div>

            <div className="hud-pill rounded-2xl bg-[#FFFDF5] px-3 py-1 flex items-center gap-1.5">
              <Flag className="w-4 h-4 text-[#22B14C]" />
              <span className="font-game text-sm md:text-base text-slate-950">
                {heroMeters} / {RACE_CONFIG.trackLength}m
              </span>
            </div>

            {(combo >= 2 || feverActive) && (
              <div className="hud-pill rounded-2xl bg-[#FF6B00] text-white px-2.5 py-1 flex items-center gap-1 animate-pulse">
                <Flame className="w-4 h-4 fill-yellow-300 text-yellow-200" />
                <span className="font-game text-xs md:text-sm">{combo}터보!</span>
              </div>
            )}
          </div>
        }
      />

      <main className="flex-1 min-h-0 flex flex-col gap-1.5">
        {/* Top Live Race Mini-Map Progress Bar */}
        <section className="shrink-0 mario-card rounded-2xl bg-[#FFFDF5] px-4 py-1.5 flex items-center gap-3">
          <span className="font-game text-xs md:text-sm text-slate-900 shrink-0">🏁 코스 현황</span>
          <div className="relative flex-1 h-6 rounded-full bg-slate-200 border-2 border-slate-900 overflow-hidden">
            {/* Hero progress */}
            <div
              className="absolute inset-y-0 left-0 bg-[#FBD000]/70 transition-all duration-100"
              style={{ width: `${heroPct}%` }}
            />
            {/* Rival marker */}
            <div
              className="absolute top-0.5 -translate-x-1/2 rounded-full bg-purple-600 text-white border border-slate-900 px-1.5 text-[10px] font-black leading-tight"
              style={{ left: `${rivalPct}%` }}
            >
              🤖 {rivalMeters}m
            </div>
            {/* Hero marker */}
            <div
              className="absolute bottom-0.5 -translate-x-1/2 rounded-full bg-[#E52521] text-white border border-slate-900 px-1.5 text-[10px] font-black leading-tight"
              style={{ left: `${heroPct}%` }}
            >
              ⚡ {heroMeters}m
            </div>
          </div>
          <span className="font-game text-xs md:text-sm text-[#22B14C] shrink-0">500m</span>
        </section>

        {/* 60fps Scrolling 2-Lane Race Canvas */}
        <section
          ref={canvasWrapRef}
          className="relative flex-1 min-h-0 rounded-3xl border-[4px] border-slate-900 overflow-hidden bg-sky-200 shadow-[0_6px_0_#0f172a]"
        >
          <canvas ref={canvasRef} className="block w-full h-full" />
        </section>

        {/* Bottom Arcade Control Deck */}
        <section className="shrink-0 mario-card rounded-3xl bg-[#FFFDF5] px-3 py-2 flex items-center justify-between gap-2.5">
          {/* Mission & Car Rear Pole Indicator */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="shrink-0 flex items-center gap-2 rounded-2xl border-[3px] border-slate-900 bg-sky-50 px-3 py-1.5">
              <div className="text-center">
                <div className="text-[10px] font-black text-slate-500">자동차 뒷극</div>
                <span
                  className={`inline-block rounded-lg border-2 border-slate-900 px-2.5 py-0.5 font-game text-lg text-white ${
                    mission.carPole === 'N' ? 'bg-[#E52521]' : 'bg-[#049CD8]'
                  }`}
                >
                  {mission.carPole}극
                </span>
              </div>

              <div className="h-8 w-[2px] bg-slate-300" />

              <div>
                <div className="text-[10px] font-black text-slate-500">이번 미션</div>
                <div className="font-game text-base xl:text-lg text-slate-950 whitespace-nowrap">
                  {mission.action === 'push' ? '🚀 밀어라! (척력)' : '🧲 당겨라! (인력)'}
                </div>
              </div>
            </div>

            <p
              className={`hidden md:block text-xs xl:text-sm font-extrabold leading-snug line-clamp-2 ${
                feedback.ok ? 'text-slate-700' : 'text-[#E52521]'
              }`}
            >
              {feedback.text}
            </p>
          </div>

          {/* Giant Dual N / S Fire Deck (>= 56px touch targets) */}
          <div className="shrink-0 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleFirePole('N')}
              className={`mario-btn min-w-[130px] xl:min-w-[155px] min-h-[60px] px-4 rounded-2xl bg-[#E52521] hover:bg-red-600 text-white font-game text-xl flex items-center justify-center gap-1.5 cursor-pointer ${
                hintPole === 'N' ? 'ring-4 ring-[#FBD000] animate-bounce' : ''
              }`}
            >
              <span>🔴 N극 발사!</span>
            </button>

            <button
              type="button"
              onClick={() => handleFirePole('S')}
              className={`mario-btn min-w-[130px] xl:min-w-[155px] min-h-[60px] px-4 rounded-2xl bg-[#049CD8] hover:bg-sky-600 text-white font-game text-xl flex items-center justify-center gap-1.5 cursor-pointer ${
                hintPole === 'S' ? 'ring-4 ring-[#FBD000] animate-bounce' : ''
              }`}
            >
              <span>🔵 S극 발사!</span>
            </button>
          </div>

          {/* Difficulty & Hint / Tutorial Buttons */}
          <div className="shrink-0 flex items-center gap-1.5">
            {DIFFICULTIES.map((d) => {
              const active = difficulty === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    playClick();
                    setDifficulty(d.id);
                    resetRace(d.id);
                  }}
                  className={`mario-btn min-w-[56px] min-h-[56px] px-2 rounded-2xl font-game text-sm cursor-pointer ${
                    active ? 'bg-[#FBD000] text-slate-950' : 'bg-white text-slate-700'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleHint}
              aria-label="힌트 보기"
              className="mario-btn min-w-[56px] min-h-[56px] px-3 rounded-2xl bg-[#FBD000] text-slate-950 flex items-center justify-center cursor-pointer"
            >
              <Lightbulb className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setShowTutorial(true);
              }}
              aria-label="원리 보기"
              className="mario-btn min-w-[56px] min-h-[56px] px-3 rounded-2xl bg-white text-[#049CD8] flex items-center justify-center cursor-pointer"
            >
              <BookOpen className="w-5 h-5" />
            </button>
          </div>
        </section>
      </main>

      {/* Win / Lose / Game Over Modal */}
      <AnimatePresence>
        {raceOutcome && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-950/65 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              className="mario-card max-w-lg w-full rounded-3xl bg-[#FFFDF5] p-6 text-center flex flex-col items-center gap-4"
            >
              {raceOutcome === 'win' ? (
                <>
                  <div className="h-16 w-16 rounded-2xl bg-[#FBD000] border-[3px] border-slate-900 flex items-center justify-center">
                    <Trophy className="w-9 h-9 text-slate-950" />
                  </div>
                  <h2 className="font-game text-3xl text-slate-950">
                    1등 결승선 통과! 🏆
                  </h2>
                  <p className="text-base font-extrabold text-slate-700">
                    인력과 척력을 완벽히 다뤄 라이벌 카를 이기고 자연 월드 2-2를 정복했어요!
                  </p>
                  <div className="flex flex-wrap gap-3 justify-center w-full mt-1">
                    {difficulty !== 'challenge' && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextDiff = difficulty === 'easy' ? 'normal' : 'challenge';
                          playClick();
                          setDifficulty(nextDiff);
                          resetRace(nextDiff);
                        }}
                        className="mario-btn min-w-[170px] min-h-[56px] px-5 rounded-2xl bg-[#FBD000] text-slate-950 font-game text-lg cursor-pointer"
                      >
                        더 빠른 라이벌 도전!
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        onBackHome();
                      }}
                      className="mario-btn min-w-[170px] min-h-[56px] px-6 rounded-2xl bg-[#22B14C] text-white font-game text-lg cursor-pointer"
                    >
                      자연 월드로! ▶
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-5xl">{raceOutcome === 'lose' ? '🏎️💨' : '💔'}</div>
                  <h2 className="font-game text-3xl text-[#E52521]">
                    {raceOutcome === 'lose' ? '2등 아차상! 라이벌이 먼저 골인!' : 'GAME OVER'}
                  </h2>
                  <p className="text-base font-extrabold text-slate-700">
                    {raceOutcome === 'lose'
                      ? '조금 더 빠르게 N극·S극 부스트를 연달아 쏴 보세요!'
                      : '하트 5개가 모두 소진되었어요! 같은 극은 밀고(척력), 다른 극은 당긴다는(인력) 걸 기억하세요!'}
                  </p>
                  <div className="flex gap-3 justify-center w-full mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        resetRace(difficulty);
                      }}
                      className="mario-btn min-w-[190px] min-h-[56px] px-6 rounded-2xl bg-[#E52521] text-white font-game text-lg flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-5 h-5" />
                      <span>다시 레이스!</span>
                    </button>
                    <button
                      type="button"
                      onClick={onBackHome}
                      className="mario-btn min-w-[130px] min-h-[56px] px-5 rounded-2xl bg-white text-slate-950 font-game text-lg cursor-pointer"
                    >
                      월드맵
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
