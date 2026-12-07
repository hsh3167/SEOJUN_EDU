import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Flame,
  Fuel,
  Heart,
  Lightbulb,
  Rocket,
  RotateCcw,
  Skull,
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
  ROCKET_MISSIONS,
  evaluateAsteroidShot,
  generateRocketWave,
} from './rocketEngine';
import RocketTutorial from './RocketTutorial';
import { useSpeakOnChange } from '../../../utils/speech';
import { stageCode } from '../../../data/academyData';

const MAX_HEARTS = 5;

function spawnAsteroidsForWave(wave, width, mission) {
  const safeW = Math.max(420, width);
  const startY = mission.hasBoss ? 112 : 76;
  const laneW = (safeW - 88) / 4;
  return wave.choices.map((val, idx) => ({
    value: val,
    x: 44 + laneW * (idx + 0.5),
    y: startY + (idx % 2) * 20,
    radius: 33,
    phase: idx * 1.4,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (idx % 2 === 0 ? 1 : -1) * (0.45 + idx * 0.12),
    speed: mission.asteroidSpeed * (0.94 + (idx % 2) * 0.12),
    destroyed: false,
  }));
}

function drawHeroRocket(ctx, x, y, fuelRatio, turretAngle, liftoffOffsetY, time) {
  ctx.save();
  ctx.translate(x, y - liftoffOffsetY);

  // Exhaust thruster flame
  const flameScale = liftoffOffsetY > 0 ? 2.4 : 0.9 + Math.sin(time * 24) * 0.2;
  ctx.beginPath();
  ctx.moveTo(-12, 26);
  ctx.lineTo(0, 26 + 24 * flameScale);
  ctx.lineTo(12, 26);
  ctx.closePath();
  ctx.fillStyle = '#FACC15';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-6, 26);
  ctx.lineTo(0, 26 + 15 * flameScale);
  ctx.lineTo(6, 26);
  ctx.closePath();
  ctx.fillStyle = '#F97316';
  ctx.fill();

  // Left & Right red fins
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = '#E52521';

  ctx.beginPath();
  ctx.moveTo(-18, 6);
  ctx.lineTo(-32, 26);
  ctx.lineTo(-16, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(18, 6);
  ctx.lineTo(32, 26);
  ctx.lineTo(16, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main Rocket Fuselage
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.quadraticCurveTo(22, -16, 20, 26);
  ctx.lineTo(-20, 26);
  ctx.quadraticCurveTo(-22, -16, 0, -40);
  ctx.closePath();
  ctx.fillStyle = '#FFFDF5';
  ctx.fill();
  ctx.stroke();

  // Nose Cone
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.quadraticCurveTo(13, -27, 14, -18);
  ctx.lineTo(-14, -18);
  ctx.quadraticCurveTo(-13, -27, 0, -40);
  ctx.closePath();
  ctx.fillStyle = '#E52521';
  ctx.fill();
  ctx.stroke();

  // Fuel Tank Window (fills dynamically!)
  const tankH = 28;
  const tankW = 16;
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(-tankW / 2, -12, tankW, tankH, 6);
  ctx.fill();
  ctx.stroke();

  if (fuelRatio > 0) {
    const fillH = Math.max(4, (tankH - 4) * Math.min(1, fuelRatio));
    ctx.fillStyle = '#22D3EE';
    ctx.beginPath();
    ctx.roundRect(-tankW / 2 + 2, -12 + tankH - 2 - fillH, tankW - 4, fillH, 4);
    ctx.fill();
  }

  // Swivel turret indicator
  ctx.save();
  ctx.translate(0, -34);
  ctx.rotate(turretAngle);
  ctx.fillStyle = '#FBD000';
  ctx.fillRect(-3, -12, 6, 12);
  ctx.strokeRect(-3, -12, 6, 12);
  ctx.restore();

  ctx.restore();
}

function drawSpaceBoss(ctx, x, y, hp, maxHp, flashTimer, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 3) * 4);

  // Saucer dome
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = flashTimer > 0 ? '#FCA5A5' : '#7C3AED';
  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cockpit glass
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(0, -10, 20, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glow lights
  [-32, -12, 12, 32].forEach((lx, idx) => {
    ctx.beginPath();
    ctx.arc(lx, 3, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = (Math.floor(time * 6) + idx) % 2 === 0 ? '#FACC15' : '#F43F5E';
    ctx.fill();
  });

  // HP Bar above boss
  const bw = 96;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-bw / 2 - 2, -39, bw + 4, 11);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(-bw / 2, -37, bw * Math.max(0, hp / maxHp), 7);

  ctx.restore();
}

/**
 * Math stage 'math-3': 60fps Space Meteor Blaster (9x Table & Grouping Mastery).
 */
export default function RocketFuel({ onBackHome, onOpenCollection }) {
  const { addReward, resetCombo, completeStage, feverActive } = useAcademyStore();

  const [showTutorial, setShowTutorial] = useState(true);
  const [difficulty, setDifficulty] = useState('easy');
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [fuel, setFuel] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [wave, setWave] = useState(() => generateRocketWave('easy', 0, ''));
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState({
    ok: true,
    title: '🚀 우주선 연료 보급 시작!',
    text: '문제와 같은 정답 소행성을 터치하거나 아래 숫자 버튼으로 레이저를 쏘세요!',
  });
  const [outcome, setOutcome] = useState(null); // null | 'liftoff' | 'win' | 'gameover'

  const canvasWrapRef = useRef(null);
  const canvasRef = useRef(null);
  const sizeRef = useRef({ width: 720, height: 480 });

  const simRef = useRef({
    time: 0,
    turretAngle: 0,
    shakeTimer: 0,
    shieldFlash: 0,
    bossFlash: 0,
    liftoffY: 0,
    stars: Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2,
      spd: 0.04 + Math.random() * 0.14,
    })),
    asteroids: [],
    lasers: [],
    orbs: [],
    smoke: [],
    popups: [],
    satellite: { active: false, x: -60, y: 84, vx: 115, cooldown: 5.5 },
  });

  const pausedRef = useRef(true);
  const difficultyRef = useRef('easy');
  const waveRef = useRef(wave);
  const waveIndexRef = useRef(0);
  const fuelRef = useRef(0);
  const heartsRef = useRef(MAX_HEARTS);
  const mistakesRef = useRef(0);
  const comboRef = useRef(0);
  const showHintRef = useRef(false);
  const outcomeRef = useRef(null);

  pausedRef.current = showTutorial || outcome === 'win' || outcome === 'gameover';

  // Read aloud: each new multiplication wave, and the explanation after a miss.
  useSpeakOnChange(`${wave.groupingText} ${wave.promptText}`, { enabled: !showTutorial && !outcome, delay: 250 });
  useSpeakOnChange(feedback.ok ? '' : `${feedback.title} ${feedback.text}`, { enabled: !showTutorial, delay: 60 });
  difficultyRef.current = difficulty;
  waveRef.current = wave;
  showHintRef.current = showHint;
  outcomeRef.current = outcome;

  const mission = ROCKET_MISSIONS[difficulty];

  const loadNextWave = useCallback((diff, nextIdx, prevKey) => {
    const nextWave = generateRocketWave(diff, nextIdx, prevKey);
    waveRef.current = nextWave;
    waveIndexRef.current = nextIdx;
    setWave(nextWave);
    setShowHint(false);
    simRef.current.asteroids = spawnAsteroidsForWave(
      nextWave,
      sizeRef.current.width,
      ROCKET_MISSIONS[diff]
    );
  }, []);

  const resetGame = useCallback(
    (diff) => {
      const m = ROCKET_MISSIONS[diff];
      fuelRef.current = 0;
      heartsRef.current = MAX_HEARTS;
      mistakesRef.current = 0;
      comboRef.current = 0;
      setFuel(0);
      setHearts(MAX_HEARTS);
      setComboCount(0);
      setOutcome(null);
      outcomeRef.current = null;
      simRef.current.lasers = [];
      simRef.current.orbs = [];
      simRef.current.smoke = [];
      simRef.current.popups = [];
      simRef.current.liftoffY = 0;
      simRef.current.shieldFlash = 0;
      simRef.current.bossFlash = 0;
      simRef.current.satellite = { active: false, x: -60, y: 84, vx: 115, cooldown: 5.5 };
      loadNextWave(diff, 0, '');
      setFeedback({
        ok: true,
        title: `${m.icon} ${m.label} 출격!`,
        text: m.desc,
      });
    },
    [loadNextWave]
  );

  // ResizeObserver for crisp DPR-aware canvas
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
      const prevW = sizeRef.current.width;
      sizeRef.current = { width: rect.width, height: rect.height };

      if (simRef.current.asteroids.length === 0) {
        simRef.current.asteroids = spawnAsteroidsForWave(
          waveRef.current,
          rect.width,
          ROCKET_MISSIONS[difficultyRef.current]
        );
      } else if (Math.abs(prevW - rect.width) > 6) {
        const laneW = (rect.width - 88) / 4;
        simRef.current.asteroids.forEach((a, idx) => {
          a.x = 44 + laneW * (idx + 0.5);
        });
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  const triggerLiftoffVictory = useCallback(() => {
    setOutcome('liftoff');
    outcomeRef.current = 'liftoff';
    playSuccess();
    setFeedback({
      ok: true,
      title: '연료 100% 충전 완료! 🚀',
      text: '3! 2! 1! 히어로 로켓이 힘차게 우주로 발사됩니다!!',
    });

    setTimeout(() => {
      fxBus.confetti({ count: 64 });
      const starsEarned = heartsRef.current >= 4 ? 3 : heartsRef.current >= 2 ? 2 : 1;
      completeStage('math-3', {
        stars: starsEarned,
        coins: 60 + fuelRef.current * 8,
      });
      setOutcome('win');
      outcomeRef.current = 'win';
    }, 1650);
  }, [completeStage]);

  const applyDamage = useCallback(
    (msgTitle, msgText) => {
      const sim = simRef.current;
      mistakesRef.current += 1;
      comboRef.current = 0;
      setComboCount(0);
      resetCombo();
      playWrong();
      sim.shakeTimer = 0.34;
      sim.shieldFlash = 0.45;
      setFeedback({ ok: false, title: msgTitle, text: msgText });

      const nextH = Math.max(0, heartsRef.current - 1);
      heartsRef.current = nextH;
      setHearts(nextH);
      if (nextH <= 0) {
        playGameOver();
        setOutcome('gameover');
        outcomeRef.current = 'gameover';
      }
    },
    [resetCombo]
  );

  const fireAtValue = useCallback(
    (chosenValue) => {
      if (pausedRef.current || outcomeRef.current === 'liftoff') return;
      const sim = simRef.current;
      const currentWave = waveRef.current;
      const { width, height } = sizeRef.current;
      const rocketX = width / 2;
      const rocketY = height - 48;

      const targetAst =
        sim.asteroids.find((a) => !a.destroyed && a.value === Number(chosenValue)) ||
        sim.asteroids[0];
      const tx = targetAst ? targetAst.x : width / 2;
      const ty = targetAst ? targetAst.y : height * 0.35;

      sim.turretAngle = Math.atan2(tx - rocketX, Math.max(20, rocketY - 34 - ty));
      const res = evaluateAsteroidShot(currentWave, chosenValue);

      if (res.ok) {
        if (targetAst) targetAst.destroyed = true;
        const isMega = comboRef.current >= 2;
        sim.lasers.push({
          x1: rocketX,
          y1: rocketY - 34,
          x2: tx,
          y2: ty,
          color: isMega ? '#FACC15' : '#22D3EE',
          width: isMega ? 10 : 6,
          life: 0.28,
        });

        // Fuel orbs flying from destroyed asteroid into rocket tank
        for (let k = 0; k < 6; k += 1) {
          sim.orbs.push({
            x: tx + (Math.random() - 0.5) * 24,
            y: ty + (Math.random() - 0.5) * 24,
            tx: rocketX,
            ty: rocketY - 8,
            t: 0,
          });
        }

        if (ROCKET_MISSIONS[difficultyRef.current].hasBoss) {
          sim.bossFlash = 0.25;
          sim.lasers.push({
            x1: tx,
            y1: ty,
            x2: width / 2,
            y2: 52,
            color: '#C084FC',
            width: 5,
            life: 0.26,
          });
        }

        const nextCombo = comboRef.current + 1;
        comboRef.current = nextCombo;
        setComboCount(nextCombo);

        if (nextCombo >= 3) {
          playFever();
          fxBus.speedLines();
          fxBus.comicText({
            text: `${nextCombo}연속 메가 레이저! 🔥`,
            x: width * 0.38,
            y: ty,
            color: '#FBD000',
          });
        } else {
          playCoin();
          fxBus.comicText({
            text: `명중! +1 연료 ⚡`,
            x: tx,
            y: ty - 14,
            color: '#38BDF8',
          });
        }

        const rect = canvasRef.current?.getBoundingClientRect();
        if (rect) {
          fxBus.burst({ x: rect.left + tx, y: rect.top + ty, color: '#FBD000', count: 16 });
        }

        addReward({
          baseCoins: difficultyRef.current === 'challenge' ? 24 : 18,
          baseStars: nextCombo >= 3 ? 2 : 1,
          noMistake: mistakesRef.current === 0,
        });

        const nextFuel = fuelRef.current + 1;
        fuelRef.current = nextFuel;
        setFuel(nextFuel);

        sim.popups.push({
          x: tx,
          y: ty - 22,
          text: `${currentWave.a}×${currentWave.b}=${currentWave.answer}!`,
          color: '#4ADE80',
          life: 1.0,
        });

        setFeedback({
          ok: true,
          title: res.message,
          text: res.explanation,
        });

        if (nextFuel >= ROCKET_MISSIONS[difficultyRef.current].targetFuel) {
          triggerLiftoffVictory();
        } else {
          loadNextWave(difficultyRef.current, waveIndexRef.current + 1, currentWave.key);
        }
      } else {
        // Wrong asteroid shot
        sim.lasers.push({
          x1: rocketX,
          y1: rocketY - 34,
          x2: tx,
          y2: ty,
          color: '#EF4444',
          width: 4,
          life: 0.22,
        });
        sim.popups.push({
          x: tx,
          y: ty - 16,
          text: '오답! -1❤️',
          color: '#EF4444',
          life: 1.0,
        });
        applyDamage(res.message, res.explanation);
      }
    },
    [addReward, applyDamage, loadNextWave, triggerLiftoffVictory]
  );

  const handleCanvasPointerDown = (e) => {
    if (pausedRef.current || outcomeRef.current === 'liftoff') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const sim = simRef.current;

    // 1. Check golden bonus satellite first!
    if (sim.satellite.active && Math.hypot(px - sim.satellite.x, py - sim.satellite.y) <= 40) {
      sim.satellite.active = false;
      sim.satellite.cooldown = 7.5;
      playFever();
      addReward({ baseCoins: 25, baseStars: 1, noMistake: true });
      sim.lasers.push({
        x1: rect.width / 2,
        y1: rect.height - 82,
        x2: sim.satellite.x,
        y2: sim.satellite.y,
        color: '#FACC15',
        width: 7,
        life: 0.3,
      });
      sim.popups.push({
        x: sim.satellite.x,
        y: sim.satellite.y,
        text: '보너스 위성 +25코인! ⭐',
        color: '#FACC15',
        life: 1.2,
      });
      fxBus.burst({ x: rect.left + sim.satellite.x, y: rect.top + sim.satellite.y, color: '#FACC15', count: 20 });
      return;
    }

    // 2. Check asteroid hit (generous touch radius)
    for (let i = 0; i < sim.asteroids.length; i += 1) {
      const ast = sim.asteroids[i];
      if (!ast.destroyed && Math.hypot(px - ast.x, py - ast.y) <= ast.radius + 18) {
        fireAtValue(ast.value);
        return;
      }
    }
  };

  // Main 60fps Space Loop
  useEffect(() => {
    let rafId = 0;
    let prevTs = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;

      const sim = simRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const { width, height } = sizeRef.current;
      const rocketX = width / 2;
      const rocketY = height - 48;
      const shieldY = height - 92;

      if (!pausedRef.current) {
        sim.time += dt;
        if (sim.shakeTimer > 0) sim.shakeTimer = Math.max(0, sim.shakeTimer - dt);
        if (sim.shieldFlash > 0) sim.shieldFlash = Math.max(0, sim.shieldFlash - dt);
        if (sim.bossFlash > 0) sim.bossFlash = Math.max(0, sim.bossFlash - dt);

        // Starfield drift
        sim.stars.forEach((s) => {
          s.y += s.spd * (outcomeRef.current === 'liftoff' ? 4.5 : 1) * dt;
          if (s.y > 1) {
            s.y = 0;
            s.x = Math.random();
          }
        });

        // Liftoff flight animation
        if (outcomeRef.current === 'liftoff') {
          sim.liftoffY += 320 * dt;
          for (let i = 0; i < 2; i += 1) {
            sim.smoke.push({
              x: rocketX + (Math.random() - 0.5) * 28,
              y: rocketY - sim.liftoffY + 28,
              r: 10 + Math.random() * 14,
              life: 0.7,
            });
          }
        } else {
          // Bonus satellite patrol
          if (!sim.satellite.active) {
            sim.satellite.cooldown -= dt;
            if (sim.satellite.cooldown <= 0) {
              sim.satellite.active = true;
              sim.satellite.x = -36;
              sim.satellite.y = ROCKET_MISSIONS[difficultyRef.current].hasBoss ? 92 : 58;
            }
          } else {
            sim.satellite.x += sim.satellite.vx * dt;
            if (sim.satellite.x > width + 50) {
              sim.satellite.active = false;
              sim.satellite.cooldown = 7.0;
            }
          }

          // Asteroid descent + shield impact check
          let hitShield = false;
          sim.asteroids.forEach((ast) => {
            if (ast.destroyed) return;
            ast.y += ast.speed * dt;
            ast.x += Math.sin(sim.time * 1.8 + ast.phase) * 14 * dt;
            ast.rot += ast.rotSpeed * dt;
            if (ast.y + ast.radius >= shieldY) {
              hitShield = true;
            }
          });

          if (hitShield) {
            const cw = waveRef.current;
            sim.popups.push({
              x: rocketX,
              y: shieldY - 16,
              text: '방어막 충돌! -1❤️',
              color: '#EF4444',
              life: 1.2,
            });
            applyDamage(
              '방어막에 소행성이 부딪혔어요!',
              cw.trickExplanation
            );
            if (heartsRef.current > 0) {
              loadNextWave(difficultyRef.current, waveIndexRef.current + 1, cw.key);
            }
          }
        }

        // Lasers, orbs, smoke, popups
        sim.lasers.forEach((l) => {
          l.life -= dt;
        });
        sim.lasers = sim.lasers.filter((l) => l.life > 0);

        sim.orbs.forEach((o) => {
          o.t += dt * 3.4;
        });
        sim.orbs = sim.orbs.filter((o) => o.t < 1);

        sim.smoke.forEach((p) => {
          p.r += 24 * dt;
          p.life -= dt;
        });
        sim.smoke = sim.smoke.filter((p) => p.life > 0);

        sim.popups.forEach((p) => {
          p.y -= 32 * dt;
          p.life -= dt;
        });
        sim.popups = sim.popups.filter((p) => p.life > 0);
      }

      // Render 60fps Space Scene
      if (ctx && canvas && width > 0 && height > 0) {
        const dpr = canvas.width / width;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        ctx.save();
        if (sim.shakeTimer > 0) {
          ctx.translate((Math.random() - 0.5) * 11, (Math.random() - 0.5) * 8);
        }

        // 1. Deep space gradient per mission
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        if (difficultyRef.current === 'challenge') {
          grad.addColorStop(0, '#1e1b4b');
          grad.addColorStop(0.6, '#312e81');
          grad.addColorStop(1, '#0f172a');
        } else if (difficultyRef.current === 'normal') {
          grad.addColorStop(0, '#0f172a');
          grad.addColorStop(0.6, '#431407');
          grad.addColorStop(1, '#1e293b');
        } else {
          grad.addColorStop(0, '#020617');
          grad.addColorStop(0.65, '#0f172a');
          grad.addColorStop(1, '#1e3a8a');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Background planet silhouette
        ctx.save();
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.arc(width * 0.82, height * 0.24, 58, 0, Math.PI * 2);
        ctx.fillStyle =
          difficultyRef.current === 'normal'
            ? '#f97316'
            : difficultyRef.current === 'challenge'
              ? '#c084fc'
              : '#e2e8f0';
        ctx.fill();
        ctx.restore();

        // Twinkling starfield
        sim.stars.forEach((s) => {
          ctx.beginPath();
          ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
          ctx.fill();
        });

        // Space Boss in Challenge Mode
        const mInfo = ROCKET_MISSIONS[difficultyRef.current];
        if (mInfo.hasBoss && outcomeRef.current !== 'liftoff') {
          drawSpaceBoss(
            ctx,
            width / 2,
            48,
            Math.max(0, mInfo.targetFuel - fuelRef.current),
            mInfo.targetFuel,
            sim.bossFlash,
            sim.time
          );
        }

        // Golden Bonus Satellite
        if (sim.satellite.active) {
          ctx.save();
          ctx.translate(sim.satellite.x, sim.satellite.y);
          ctx.beginPath();
          ctx.arc(0, 0, 26, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
          ctx.fill();
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.font = '24px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🛰️', 0, 0);
          ctx.font = '800 11px "Pretendard", sans-serif';
          ctx.fillStyle = '#FACC15';
          ctx.fillText('⭐ +25', 0, 32);
          ctx.restore();
        }

        // Energy Shield Barrier
        ctx.beginPath();
        ctx.moveTo(16, shieldY + 12);
        ctx.quadraticCurveTo(width / 2, shieldY - 12, width - 16, shieldY + 12);
        ctx.lineWidth = sim.shieldFlash > 0 ? 7 : 4;
        ctx.strokeStyle =
          sim.shieldFlash > 0 ? '#EF4444' : 'rgba(56, 189, 248, 0.65)';
        ctx.stroke();

        // Falling Numbered Fuel Asteroids
        if (outcomeRef.current !== 'liftoff') {
          const targetVal = waveRef.current.correctValue;
          sim.asteroids.forEach((ast) => {
            if (ast.destroyed) return;
            const isHinted = showHintRef.current && ast.value === targetVal;

            ctx.save();
            ctx.translate(ast.x, ast.y);

            if (isHinted) {
              ctx.beginPath();
              ctx.arc(0, 0, ast.radius + 11 + Math.sin(sim.time * 10) * 3, 0, Math.PI * 2);
              ctx.strokeStyle = '#FACC15';
              ctx.lineWidth = 4;
              ctx.setLineDash([7, 5]);
              ctx.stroke();
              ctx.setLineDash([]);
            }

            // Craggy glowing asteroid body
            ctx.save();
            ctx.rotate(ast.rot);
            ctx.beginPath();
            const pts = 8;
            for (let i = 0; i < pts; i += 1) {
              const ang = (i / pts) * Math.PI * 2;
              const rad = ast.radius * (i % 2 === 0 ? 1.04 : 0.88);
              const px = Math.cos(ang) * rad;
              const py = Math.sin(ang) * rad;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fillStyle = isHinted ? '#FEF08A' : '#334155';
            ctx.fill();
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = isHinted ? '#FACC15' : '#38BDF8';
            ctx.stroke();
            ctx.restore();

            // Bold numeric label
            ctx.font = '900 28px "Jua", "Pretendard", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 4;
            ctx.strokeStyle = '#0f172a';
            ctx.strokeText(String(ast.value), 0, 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(String(ast.value), 0, 2);

            ctx.restore();
          });
        }

        // Laser Beams
        sim.lasers.forEach((l) => {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, l.life * 4));
          ctx.beginPath();
          ctx.moveTo(l.x1, l.y1);
          ctx.lineTo(l.x2, l.y2);
          ctx.lineWidth = l.width + 6;
          ctx.strokeStyle = l.color;
          ctx.lineCap = 'round';
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(l.x1, l.y1);
          ctx.lineTo(l.x2, l.y2);
          ctx.lineWidth = l.width;
          ctx.strokeStyle = '#FFFFFF';
          ctx.stroke();
          ctx.restore();
        });

        // Fuel Orbs flying to rocket
        sim.orbs.forEach((o) => {
          const ox = o.x + (o.tx - o.x) * o.t;
          const oy = o.y + (o.ty - o.y) * o.t;
          ctx.beginPath();
          ctx.arc(ox, oy, 7, 0, Math.PI * 2);
          ctx.fillStyle = '#22D3EE';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.stroke();
        });

        // Liftoff smoke plumes
        sim.smoke.forEach((p) => {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = '#E2E8F0';
          ctx.fill();
          ctx.restore();
        });

        // Hero Rocket
        drawHeroRocket(
          ctx,
          rocketX,
          rocketY,
          fuelRef.current / Math.max(1, mInfo.targetFuel),
          sim.turretAngle,
          sim.liftoffY,
          sim.time
        );

        // Liftoff text banner
        if (outcomeRef.current === 'liftoff') {
          ctx.save();
          ctx.font = '900 36px "Jua", "Pretendard", sans-serif';
          ctx.textAlign = 'center';
          ctx.lineWidth = 6;
          ctx.strokeStyle = '#0f172a';
          ctx.strokeText('🚀 3! 2! 1! 우주선 발사!!', width / 2, height * 0.44);
          ctx.fillStyle = '#FBD000';
          ctx.fillText('🚀 3! 2! 1! 우주선 발사!!', width / 2, height * 0.44);
          ctx.restore();
        }

        // Popups
        sim.popups.forEach((p) => {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
          ctx.font = '900 18px "Jua", "Pretendard", sans-serif';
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
  }, [addReward, applyDamage, loadNextWave]);

  const handleSelectDifficulty = (diffId) => {
    playClick();
    setDifficulty(diffId);
    resetGame(diffId);
  };

  const handleHint = () => {
    playSoftHint();
    setShowHint(true);
    setFeedback({
      ok: true,
      title: '💡 묶어 세기 힌트 발동!',
      text: wave.trickExplanation,
    });
  };

  return (
    <div
      className={`mario-sky-bg relative h-[100dvh] w-screen overflow-hidden flex flex-col px-3 py-2 gap-1.5 select-none ${
        feverActive ? 'ring-4 ring-inset ring-[#FBD000]' : ''
      }`}
    >
      {showTutorial && <RocketTutorial onSkip={() => setShowTutorial(false)} />}

      <TopHud
        backLabel={`${stageCode('math-3')} 수학 월드`}
        onBack={() => {
          resetCombo();
          onBackHome();
        }}
        onOpenCollection={onOpenCollection}
        centerSlot={
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <div className="hud-pill rounded-2xl bg-[#FFFDF5] px-3 py-1 flex items-center gap-1.5">
              <Rocket className="w-4 h-4 text-[#E52521]" />
              <span className="font-game text-sm md:text-base text-slate-950">
                {stageCode('math-3')} 우주선 연료 채우기
              </span>
            </div>

            <div
              aria-label={`남은 하트 ${hearts}개`}
              className="hud-pill rounded-2xl bg-[#FFFDF5] px-3 py-1 flex items-center gap-1"
            >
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
              {mission.hasBoss ? (
                <Skull className="w-4 h-4 text-[#7C3AED]" />
              ) : (
                <Fuel className="w-4 h-4 text-slate-950" />
              )}
              <span className="font-game text-sm md:text-base text-slate-950">
                {mission.hasBoss
                  ? `👾 보스 HP ${Math.max(0, mission.targetFuel - fuel)} / ${mission.targetFuel}`
                  : `⛽ 연료 ${fuel} / ${mission.targetFuel}`}
              </span>
            </div>

            {(comboCount >= 2 || feverActive) && (
              <div className="hud-pill rounded-2xl bg-[#FF6B00] text-white px-2.5 py-1 flex items-center gap-1 animate-pulse">
                <Flame className="w-4 h-4 fill-yellow-300 text-yellow-200" />
                <span className="font-game text-xs md:text-sm">{comboCount}콤보!</span>
              </div>
            )}
          </div>
        }
      />

      {/* Main Split: 60fps Space Canvas + Right Command Deck */}
      <main className="flex-1 min-h-0 flex gap-2.5">
        <section
          ref={canvasWrapRef}
          className="relative flex-1 min-w-0 h-full rounded-3xl border-[4px] border-slate-900 overflow-hidden bg-slate-950 shadow-[0_6px_0_#0f172a]"
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            className="block w-full h-full cursor-crosshair touch-none"
          />

          <div className="pointer-events-none absolute top-2 left-3 rounded-xl bg-slate-950/75 text-white px-3 py-1 text-xs font-extrabold border border-white/25">
            정답 소행성을 직접 터치하거나 오른쪽 숫자를 눌러 발사하세요!
          </div>
        </section>

        {/* Compact Right Command Deck */}
        <aside className="w-[270px] xl:w-[310px] shrink-0 h-full mario-card rounded-3xl bg-[#FFFDF5] p-3 flex flex-col justify-between gap-2">
          {/* 3 Mission Modes (>= 56x56px buttons) */}
          <div className="shrink-0">
            <div className="text-[11px] font-black text-slate-500 mb-1 px-1">미션 선택</div>
            <div className="grid grid-cols-3 gap-1.5">
              {Object.values(ROCKET_MISSIONS).map((m) => {
                const active = difficulty === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectDifficulty(m.id)}
                    className={`mario-btn min-w-[56px] min-h-[56px] px-1 rounded-2xl flex flex-col items-center justify-center cursor-pointer ${
                      active
                        ? 'bg-[#FBD000] text-slate-950'
                        : 'bg-white text-slate-700 hover:bg-amber-50'
                    }`}
                  >
                    <span className="font-game text-sm leading-none">
                      {m.icon} {m.shortLabel}
                    </span>
                    <span className="text-[10px] font-black opacity-80 mt-0.5">
                      {m.id === 'easy' ? '9단' : m.id === 'normal' ? '6~9단' : '보스전'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Giant Target Equation Radar Card */}
          <div className="shrink-0 rounded-2xl border-[3px] border-slate-900 bg-gradient-to-b from-slate-900 to-slate-800 text-white p-2.5 text-center shadow-[0_4px_0_#334155]">
            <div className="text-[11px] font-black text-[#FBD000]">{wave.groupingText}</div>
            <div className="font-game text-3xl xl:text-4xl tracking-wide mt-0.5">
              {wave.promptText}
            </div>
          </div>

          {/* Feedback & Hint Explanation Panel */}
          <div
            className={`flex-1 min-h-0 rounded-2xl border-[3px] border-slate-900 p-2.5 flex flex-col justify-center overflow-hidden ${
              feedback.ok ? 'bg-sky-50' : 'bg-rose-50'
            }`}
          >
            <div
              className={`font-game text-sm leading-snug ${
                feedback.ok ? 'text-sky-950' : 'text-[#E52521]'
              }`}
            >
              {feedback.title}
            </div>
            <p className="text-xs font-bold text-slate-700 leading-snug mt-1">
              {feedback.text}
            </p>
          </div>

          {/* 2x2 Quick-Fire Turbo Cannon Deck */}
          <div className="shrink-0 grid grid-cols-2 gap-1.5">
            {wave.choices.map((val) => {
              const isHinted = showHint && val === wave.correctValue;
              return (
                <button
                  key={`${wave.key}-${val}`}
                  type="button"
                  onClick={() => fireAtValue(val)}
                  className={`mario-btn min-w-[56px] min-h-[56px] rounded-2xl font-game text-2xl flex items-center justify-center cursor-pointer ${
                    isHinted
                      ? 'bg-[#FBD000] text-slate-950 ring-4 ring-[#22B14C] animate-pulse'
                      : 'bg-[#E52521] hover:bg-red-600 text-white'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>

          {/* Utility Row: Hint & Tutorial */}
          <div className="shrink-0 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleHint}
              className="mario-btn min-w-[56px] min-h-[56px] rounded-2xl bg-[#FBD000] text-slate-950 font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-5 h-5" />
              <span className="font-game text-base">💡 힌트</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setShowTutorial(true);
              }}
              className="mario-btn min-w-[56px] min-h-[56px] rounded-2xl bg-white text-slate-950 font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-5 h-5 text-[#049CD8]" />
              <span className="font-game text-base">원리 보기</span>
            </button>
          </div>
        </aside>
      </main>

      {/* Win / Game Over Modal */}
      <AnimatePresence>
        {(outcome === 'win' || outcome === 'gameover') && (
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
              {outcome === 'win' ? (
                <>
                  <div className="h-16 w-16 rounded-2xl bg-[#FBD000] border-[3px] border-slate-900 flex items-center justify-center">
                    <Trophy className="w-9 h-9 text-slate-950" />
                  </div>
                  <h2 className="font-game text-3xl text-slate-950">
                    {mission.label} 클리어!! 🚀
                  </h2>
                  <p className="text-base font-extrabold text-slate-700">
                    9단과 곱셈 묶어 세기를 완벽히 마스터해서 우주로 힘차게 날아올랐어요!
                  </p>
                  <div className="flex flex-wrap gap-3 justify-center w-full mt-1">
                    {difficulty !== 'challenge' && (
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectDifficulty(difficulty === 'easy' ? 'normal' : 'challenge')
                        }
                        className="mario-btn min-w-[175px] min-h-[56px] px-5 rounded-2xl bg-[#FBD000] text-slate-950 font-game text-lg cursor-pointer"
                      >
                        다음 미션 도전! ▶
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        onBackHome();
                      }}
                      className="mario-btn min-w-[165px] min-h-[56px] px-6 rounded-2xl bg-[#22B14C] text-white font-game text-lg cursor-pointer"
                    >
                      수학 월드로!
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-5xl">💔</div>
                  <h2 className="font-game text-3xl text-[#E52521]">GAME OVER</h2>
                  <p className="text-base font-extrabold text-slate-700">
                    방어막 에너지가 모두 떨어졌어요! [💡 힌트]의 10×N - N 비법으로 다시 출격해 보세요!
                  </p>
                  <div className="flex gap-3 justify-center w-full mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        resetGame(difficulty);
                      }}
                      className="mario-btn min-w-[190px] min-h-[56px] px-6 rounded-2xl bg-[#E52521] text-white font-game text-lg flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-5 h-5" />
                      <span>다시 출격!</span>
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
