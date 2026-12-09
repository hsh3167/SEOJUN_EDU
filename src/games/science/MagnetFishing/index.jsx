import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Flame,
  Heart,
  Lightbulb,
  Magnet,
  RotateCcw,
  Sparkles,
  Timer,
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
  FISHING_TARGETS,
  FISHING_TIME_LIMIT,
  createPondEntities,
  evaluateFishingPick,
} from './fishingData';
import FishingTutorial from './FishingTutorial';
import { josa } from '../../quest/q';
import { useSpeakOnChange } from '../../../utils/speech';

const MAX_HEARTS = 5;

const DIFFICULTIES = [
  { id: 'easy', label: '쉬움', badge: '6점' },
  { id: 'normal', label: '보통', badge: '8점' },
  { id: 'challenge', label: '도전', badge: '10점' },
];

function drawHorseshoeMagnet(ctx, x, y, angle, auraActive, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-angle);

  // Magnetic field rings
  if (auraActive) {
    const pulse = 36 + Math.sin(time * 10) * 6;
    ctx.beginPath();
    ctx.arc(0, 8, pulse, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // U-shaped magnet body pointing downward in local space
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0f172a';

  // Top arch (red)
  ctx.beginPath();
  ctx.arc(0, 0, 16, Math.PI, 0, false);
  ctx.lineTo(16, 14);
  ctx.lineTo(7, 14);
  ctx.lineTo(7, 0);
  ctx.arc(0, 0, 7, 0, Math.PI, true);
  ctx.lineTo(-7, 14);
  ctx.lineTo(-16, 14);
  ctx.closePath();
  ctx.fillStyle = '#E52521';
  ctx.fill();
  ctx.stroke();

  // Blue S-pole right tip
  ctx.fillStyle = '#049CD8';
  ctx.fillRect(7, 8, 9, 10);
  ctx.strokeRect(7, 8, 9, 10);

  // Silver N-pole tip accent + left tip
  ctx.fillStyle = '#FBD000';
  ctx.fillRect(-16, 8, 9, 10);
  ctx.strokeRect(-16, 8, 9, 10);

  ctx.restore();
}

/**
 * Science Stage 2-1: 60fps Canvas Underwater Magnet Grapple Arcade.
 */
export default function MagnetFishing({ onBackHome, onGoNextStage, onOpenCollection }) {
  const { addReward, resetCombo, completeStage, feverActive } = useAcademyStore();

  const [showTutorial, setShowTutorial] = useState(true);
  const [difficulty, setDifficulty] = useState('easy');
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(FISHING_TIME_LIMIT);
  const [comboCount, setComboCount] = useState(0);
  const [caughtNames, setCaughtNames] = useState([]);
  const [feedback, setFeedback] = useState({
    ok: true,
    title: '자석 크레인 준비 완료!',
    text: '연못을 터치하거나 [🧲 자석 발사!] 버튼을 눌러 철 보물을 끌어올리세요!',
  });
  const [stageResult, setStageResult] = useState(null); // 'win' | 'gameover' | null
  const [hintUid, setHintUid] = useState(null);
  const [hookBusy, setHookBusy] = useState(false);

  const canvasWrapRef = useRef(null);
  const canvasRef = useRef(null);
  const sizeRef = useRef({ width: 760, height: 440 });

  // Mutable 60fps simulation state
  const simRef = useRef({
    time: 0,
    angle: 0,
    swingDir: 1,
    hookState: 'swing', // 'swing' | 'shoot' | 'retract'
    hookDist: 42,
    hookX: 380,
    hookY: 90,
    attached: [],
    entities: [],
    bubbles: [],
    popups: [],
    shakeTimer: 0,
    lastHitUid: null,
  });

  // React state mirrors for inside rAF
  const pausedRef = useRef(true);
  const scoreRef = useRef(0);
  const heartsRef = useRef(MAX_HEARTS);
  const difficultyRef = useRef('easy');
  const mistakesRef = useRef(0);
  const targetPoints = FISHING_TARGETS[difficulty];

  pausedRef.current = showTutorial || stageResult !== null;

  // Read aloud: what was caught and why it does / does not stick to the magnet.
  useSpeakOnChange(`${feedback.title} ${feedback.text}`, { enabled: !showTutorial, delay: 120 });
  difficultyRef.current = difficulty;

  const initRound = useCallback((diff) => {
    const { width, height } = sizeRef.current;
    const entities = createPondEntities(diff, width, height);
    const bubbles = Array.from({ length: 18 }, () => ({
      x: Math.random() * width,
      y: 70 + Math.random() * (height - 80),
      r: 3 + Math.random() * 6,
      speed: 22 + Math.random() * 34,
    }));

    simRef.current = {
      time: 0,
      angle: 0,
      swingDir: 1,
      hookState: 'swing',
      hookDist: 44,
      hookX: width / 2,
      hookY: 88,
      attached: [],
      entities,
      bubbles,
      popups: [],
      shakeTimer: 0,
      lastHitUid: null,
    };

    scoreRef.current = 0;
    heartsRef.current = MAX_HEARTS;
    mistakesRef.current = 0;
    setScore(0);
    setHearts(MAX_HEARTS);
    setTimeLeft(FISHING_TIME_LIMIT);
    setComboCount(0);
    setCaughtNames([]);
    setHintUid(null);
    setHookBusy(false);
    setStageResult(null);
    setFeedback({
      ok: true,
      title: `목표: 철 보물 ${FISHING_TARGETS[diff]}점 모으기!`,
      text:
        diff === 'easy'
          ? '쇠열쇠·철 못 같은 철 보물만 낚으세요! 가까이 붙으면 여러 개를 한꺼번에 낚아요!'
          : '반짝이는 금반지·알루미늄 캔과 헤엄치는 복어(🐡)를 조심하세요!',
    });
  }, []);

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
      const prevH = sizeRef.current.height;
      sizeRef.current = { width: rect.width, height: rect.height };

      if (simRef.current.entities.length === 0) {
        initRound(difficultyRef.current);
      } else if (Math.abs(prevW - rect.width) > 4 || Math.abs(prevH - rect.height) > 4) {
        // Rescale existing entity positions proportionally so resize never loses items off-screen
        const sx = rect.width / prevW;
        const sy = rect.height / prevH;
        simRef.current.entities.forEach((ent) => {
          ent.x = Math.min(rect.width - 48, Math.max(48, ent.x * sx));
          ent.y = Math.min(rect.height * 0.88, Math.max(rect.height * 0.28, ent.y * sy));
        });
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [initRound]);

  // 1-second Countdown Timer
  useEffect(() => {
    if (showTutorial || stageResult) return undefined;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          playGameOver();
          setStageResult('gameover');
          setFeedback({
            ok: false,
            title: '시간 초과! ⏱️',
            text: '60초가 다 지나갔어요! 다시 도전해 볼까요?',
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [showTutorial, stageResult]);

  // Shoot Magnet Hook along current or tapped angle
  const fireHook = useCallback((customAngle = null) => {
    if (pausedRef.current) return;
    const sim = simRef.current;
    if (sim.hookState !== 'swing') return;

    playClick();
    if (typeof customAngle === 'number') {
      sim.angle = Math.max(-1.24, Math.min(1.24, customAngle));
    }
    sim.hookState = 'shoot';
    sim.lastHitUid = null;
    setHintUid(null);
    setHookBusy(true);
  }, []);

  const handleCanvasTap = (e) => {
    const canvas = canvasRef.current;
    if (!canvas || pausedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const tapX = e.clientX - rect.left;
    const tapY = e.clientY - rect.top;
    const pivotX = rect.width / 2;
    const pivotY = 42;
    const dx = tapX - pivotX;
    const dy = Math.max(24, tapY - pivotY);
    const angle = Math.atan2(dx, dy);
    fireHook(angle);
  };

  // Main 60fps Game Loop
  useEffect(() => {
    let rafId = 0;
    let prevTs = performance.now();

    const triggerMistake = (item, px, py) => {
      const sim = simRef.current;
      mistakesRef.current += 1;
      resetCombo();
      setComboCount(0);
      playWrong();
      sim.shakeTimer = 0.32;
      sim.popups.push({
        x: px,
        y: py - 10,
        text: item.isHazard ? '앗! 복어 -1❤️' : '철이 아님 -1❤️',
        color: '#E52521',
        life: 1.15,
      });

      const ev = evaluateFishingPick(item);
      setFeedback({
        ok: false,
        title: `${item.emoji} ${item.name} — 낚시 실패!`,
        text: ev.message,
      });

      const nextHearts = Math.max(0, heartsRef.current - 1);
      heartsRef.current = nextHearts;
      setHearts(nextHearts);
      if (nextHearts <= 0) {
        playGameOver();
        setStageResult('gameover');
      }
    };

    const completeCatch = (caughtList) => {
      const sim = simRef.current;
      let gained = 0;
      caughtList.forEach((it) => {
        gained += it.bonusPoints || 1;
        it.caught = true;
      });

      const nextScore = scoreRef.current + gained;
      scoreRef.current = nextScore;
      setScore(nextScore);
      setCaughtNames((prev) => [...caughtList.map((i) => `${i.emoji} ${i.name}`), ...prev].slice(0, 6));

      setComboCount((c) => {
        const nextC = c + 1;
        if (caughtList.length >= 2) {
          playFever();
          fxBus.comicText({
            text: caughtList.length >= 3 ? '트리플 자석! 🔥' : '더블 캐치! ⚡',
            x: window.innerWidth * 0.42,
            y: window.innerHeight * 0.42,
            color: '#FBD000',
          });
        } else {
          playCoin();
        }
        return nextC;
      });

      addReward({
        baseCoins: gained * 15,
        baseStars: caughtList.length >= 2 ? 2 : 1,
        noMistake: mistakesRef.current === 0,
      });

      const canvasRect = canvasRef.current?.getBoundingClientRect();
      if (canvasRect) {
        fxBus.burst({
          x: canvasRect.left + canvasRect.width / 2,
          y: canvasRect.top + 54,
          color: '#FBD000',
          count: 18,
        });
      }

      const first = caughtList[0];
      setFeedback({
        ok: true,
        title:
          caughtList.length >= 2
            ? `✨ 자기장 연속 낚시 성공! (+${gained}점)`
            : `🧲 ${first.name} 낚시 성공! (+${gained}점)`,
        text: first.fact,
      });

      sim.popups.push({
        x: sizeRef.current.width / 2,
        y: 88,
        text: `+${gained}점!`,
        color: '#22B14C',
        life: 1.2,
      });

      const goal = FISHING_TARGETS[difficultyRef.current];
      if (nextScore >= goal) {
        playSuccess();
        fxBus.confetti();
        const starsEarned = heartsRef.current >= 4 ? 3 : heartsRef.current >= 2 ? 2 : 1;
        completeStage('science-1', {
          stars: starsEarned,
          coins: 50 + gained * 10,
        });
        setStageResult('win');
      }
    };

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const { width, height } = sizeRef.current;
      const sim = simRef.current;
      const pivotX = width / 2;
      const pivotY = 42;

      if (!pausedRef.current) {
        sim.time += dt;
        if (sim.shakeTimer > 0) sim.shakeTimer = Math.max(0, sim.shakeTimer - dt);

        // Update rising bubbles
        sim.bubbles.forEach((b) => {
          b.y -= b.speed * dt;
          if (b.y < 60) {
            b.y = height - 10;
            b.x = Math.random() * width;
          }
        });

        // Drift pond entities gently
        const minY = height * 0.28;
        const maxY = height * 0.89;
        sim.entities.forEach((ent) => {
          if (ent.caught || ent.snapped) return;
          ent.x += ent.vx * dt;
          ent.y += ent.vy * dt + Math.sin(sim.time * 2 + ent.phase) * 10 * dt;
          if (ent.x < 42) {
            ent.x = 42;
            ent.vx = Math.abs(ent.vx);
          } else if (ent.x > width - 42) {
            ent.x = width - 42;
            ent.vx = -Math.abs(ent.vx);
          }
          if (ent.y < minY) {
            ent.y = minY;
            ent.vy = Math.abs(ent.vy);
          } else if (ent.y > maxY) {
            ent.y = maxY;
            ent.vy = -Math.abs(ent.vy);
          }
        });

        // Update floating popups
        sim.popups.forEach((p) => {
          p.y -= 38 * dt;
          p.life -= dt;
        });
        sim.popups = sim.popups.filter((p) => p.life > 0);

        // Update hook state machine
        if (sim.hookState === 'swing') {
          sim.hookDist = 44;
          sim.angle = Math.sin(sim.time * 2.1) * 1.12;
        } else if (sim.hookState === 'shoot') {
          sim.hookDist += 510 * dt;
          const hx = pivotX + Math.sin(sim.angle) * sim.hookDist;
          const hy = pivotY + Math.cos(sim.angle) * sim.hookDist;

          // Bounds collision
          if (hx < 20 || hx > width - 20 || hy > height - 20) {
            sim.hookState = 'retract';
          } else {
            // Check entity collisions
            for (let i = 0; i < sim.entities.length; i += 1) {
              const ent = sim.entities[i];
              if (ent.caught || ent.snapped) continue;
              const dist = Math.hypot(ent.x - hx, ent.y - hy);
              if (dist <= ent.radius + 20) {
                if (ent.isMagnetic) {
                  // Primary iron catch + Magnetic Aura pull for nearby iron!
                  ent.snapped = true;
                  sim.attached.push(ent);

                  sim.entities.forEach((other) => {
                    if (
                      other !== ent &&
                      !other.caught &&
                      !other.snapped &&
                      other.isMagnetic &&
                      Math.hypot(other.x - hx, other.y - hy) <= 95
                    ) {
                      other.snapped = true;
                      sim.attached.push(other);
                    }
                  });

                  sim.popups.push({
                    x: hx,
                    y: hy - 18,
                    text: sim.attached.length >= 2 ? `자기장 x${sim.attached.length}!` : '찰싹!',
                    color: '#FBD000',
                    life: 0.9,
                  });
                  sim.hookState = 'retract';
                } else {
                  // Non-magnetic trap or Pufferfish!
                  triggerMistake(ent, hx, hy);
                  if (!ent.isHazard) {
                    // Push non-hazard decoy slightly away
                    ent.vx = -ent.vx;
                  }
                  sim.hookState = 'retract';
                }
                break;
              }
            }
          }
        } else if (sim.hookState === 'retract') {
          const carryPenalty = sim.attached.some((a) => a.bonusPoints > 1) ? 280 : sim.attached.length > 0 ? 350 : 560;
          sim.hookDist -= carryPenalty * dt;
          if (sim.hookDist <= 44) {
            sim.hookDist = 44;
            sim.hookState = 'swing';
            setHookBusy(false);
            if (sim.attached.length > 0) {
              const batch = [...sim.attached];
              sim.attached = [];
              completeCatch(batch);
            }
          }
        }

        sim.hookX = pivotX + Math.sin(sim.angle) * sim.hookDist;
        sim.hookY = pivotY + Math.cos(sim.angle) * sim.hookDist;
      }

      // Render 60fps Scene
      if (ctx && canvas && width > 0 && height > 0) {
        const dpr = canvas.width / width;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        ctx.save();
        if (sim.shakeTimer > 0) {
          ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8);
        }

        // 1. Sky header strip
        const skyGrad = ctx.createLinearGradient(0, 0, 0, 56);
        skyGrad.addColorStop(0, '#7dd3fc');
        skyGrad.addColorStop(1, '#bae6fd');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, 56);

        // 2. Underwater gradient
        const waterGrad = ctx.createLinearGradient(0, 52, 0, height);
        waterGrad.addColorStop(0, '#0284c7');
        waterGrad.addColorStop(0.55, '#0369a1');
        waterGrad.addColorStop(1, '#0c4a6e');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(0, 52, width, height - 52);

        // Sunbeams
        ctx.save();
        ctx.globalAlpha = 0.08;
        ctx.fillStyle = '#ffffff';
        for (let b = 0; b < 4; b += 1) {
          const bx = width * (0.15 + b * 0.24) + Math.sin(sim.time * 0.5 + b) * 18;
          ctx.beginPath();
          ctx.moveTo(bx, 52);
          ctx.lineTo(bx + 54, 52);
          ctx.lineTo(bx + 125, height);
          ctx.lineTo(bx + 20, height);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Water surface waves
        ctx.beginPath();
        ctx.moveTo(0, 52);
        for (let wx = 0; wx <= width; wx += 24) {
          ctx.lineTo(wx, 52 + Math.sin(wx * 0.04 + sim.time * 3) * 4);
        }
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#e0f2fe';
        ctx.stroke();

        // Seaweed silhouettes along sandy floor
        ctx.fillStyle = '#075985';
        ctx.fillRect(0, height - 18, width, 18);
        for (let s = 30; s < width; s += 85) {
          const sway = Math.sin(sim.time * 2 + s) * 8;
          ctx.beginPath();
          ctx.moveTo(s, height - 14);
          ctx.quadraticCurveTo(s + sway, height - 48, s + sway * 1.4, height - 74);
          ctx.quadraticCurveTo(s + 14 + sway, height - 44, s + 14, height - 14);
          ctx.fillStyle = 'rgba(34, 197, 94, 0.35)';
          ctx.fill();
        }

        // Bubbles
        sim.bubbles.forEach((b) => {
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(224, 242, 254, 0.28)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        // Dotted laser aim line while swinging
        if (sim.hookState === 'swing') {
          ctx.save();
          ctx.beginPath();
          ctx.setLineDash([7, 8]);
          ctx.moveTo(sim.hookX, sim.hookY);
          ctx.lineTo(
            pivotX + Math.sin(sim.angle) * (height * 0.85),
            pivotY + Math.cos(sim.angle) * (height * 0.85)
          );
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = 'rgba(251, 208, 0, 0.55)';
          ctx.stroke();
          ctx.restore();
        }

        // Boat hull at top center
        ctx.save();
        ctx.translate(pivotX, 34);
        ctx.beginPath();
        ctx.moveTo(-48, -6);
        ctx.lineTo(48, -6);
        ctx.lineTo(34, 16);
        ctx.lineTo(-34, 16);
        ctx.closePath();
        ctx.fillStyle = '#FBD000';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();
        // Cute cabin
        ctx.fillStyle = '#E52521';
        ctx.fillRect(-18, -22, 36, 16);
        ctx.strokeRect(-18, -22, 36, 16);
        ctx.restore();

        // Pond entities
        sim.entities.forEach((ent) => {
          if (ent.caught || ent.snapped) return;
          const isHinted = hintUid === ent.uid;

          ctx.save();
          ctx.translate(ent.x, ent.y);

          if (isHinted) {
            ctx.beginPath();
            ctx.arc(0, 0, ent.radius + 10 + Math.sin(sim.time * 9) * 3, 0, Math.PI * 2);
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 4;
            ctx.stroke();
          }

          // Entity capsule bubble
          ctx.beginPath();
          ctx.arc(0, 0, ent.radius, 0, Math.PI * 2);
          ctx.fillStyle = ent.isHazard
            ? 'rgba(254, 226, 226, 0.94)'
            : ent.bonusPoints > 1
              ? 'rgba(254, 240, 138, 0.96)'
              : 'rgba(255, 253, 245, 0.92)';
          ctx.fill();
          ctx.lineWidth = ent.isHazard || ent.bonusPoints > 1 ? 3 : 2.5;
          ctx.strokeStyle = ent.isHazard
            ? '#E52521'
            : ent.bonusPoints > 1
              ? '#ca8a04'
              : '#0f172a';
          ctx.stroke();

          // Emoji
          ctx.font = `${ent.bonusPoints > 1 ? 30 : 25}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ent.emoji, 0, 1);

          // Crisp Korean label pill below
          ctx.font = '800 12px "Pretendard", sans-serif';
          const tw = ctx.measureText(ent.name).width + 12;
          ctx.fillStyle = ent.isHazard ? '#991b1b' : 'rgba(15, 23, 42, 0.82)';
          ctx.beginPath();
          ctx.roundRect(-tw / 2, ent.radius + 3, tw, 17, 7);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillText(ent.name, 0, ent.radius + 12);

          ctx.restore();
        });

        // Crane rope
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(sim.hookX, sim.hookY);
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#f8fafc';
        ctx.stroke();

        // Horseshoe magnet
        drawHorseshoeMagnet(
          ctx,
          sim.hookX,
          sim.hookY,
          sim.angle,
          sim.hookState !== 'swing' || sim.attached.length > 0,
          sim.time
        );

        // Attached iron items clumped under magnet
        sim.attached.forEach((att, idx) => {
          const ox = (idx - (sim.attached.length - 1) / 2) * 24;
          const oy = 24 + (idx % 2) * 8;
          ctx.save();
          ctx.translate(sim.hookX + ox, sim.hookY + oy);
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fillStyle = '#fef08a';
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#0f172a';
          ctx.stroke();
          ctx.font = '22px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(att.emoji, 0, 1);
          ctx.restore();
        });

        // Floating canvas popups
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
  }, [addReward, completeStage, hintUid, resetCombo]);

  const handleSelectDifficulty = (diffId) => {
    playClick();
    setDifficulty(diffId);
    initRound(diffId);
  };

  const handleHint = () => {
    const candidate = simRef.current.entities.find(
      (e) => e.isMagnetic && !e.caught && !e.snapped
    );
    if (!candidate) return;
    playSoftHint();
    setHintUid(candidate.uid);
    setFeedback({
      ok: true,
      title: '💡 자석 탐지기 힌트!',
      text: `물속에서 노랗게 반짝이는 ${josa(candidate.name, '은/는')} 철로 되어 있어 자석에 붙어요!`,
    });
  };

  const handleNextDifficulty = () => {
    playClick();
    if (difficulty === 'easy') {
      setDifficulty('normal');
      initRound('normal');
    } else if (difficulty === 'normal') {
      setDifficulty('challenge');
      initRound('challenge');
    } else {
      initRound('challenge');
    }
  };

  return (
    <div className="mario-sky-bg relative h-[100dvh] w-screen overflow-hidden flex flex-col px-3 py-2 gap-1.5 select-none">
      {showTutorial && <FishingTutorial onSkip={() => setShowTutorial(false)} />}

      <TopHud
        backLabel="2-1 자연 월드"
        onBack={onBackHome}
        onOpenCollection={onOpenCollection}
        centerSlot={
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <div className="hud-pill rounded-2xl bg-[#FFFDF5] px-3 py-1 flex items-center gap-1.5">
              <Magnet className="w-4 h-4 text-[#E52521]" />
              <span className="font-game text-sm md:text-base text-slate-950">
                2-1 자석 보물 낚시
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

            <div
              className={`hud-pill rounded-2xl px-3 py-1 flex items-center gap-1 ${
                timeLeft <= 12 ? 'bg-[#E52521] text-white' : 'bg-[#FFFDF5] text-slate-950'
              }`}
            >
              <Timer className="w-4 h-4" />
              <span className="font-game text-sm md:text-base">{timeLeft}초</span>
            </div>

            <div className="hud-pill rounded-2xl bg-[#FBD000] px-3 py-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span className="font-game text-sm md:text-base text-slate-950">
                {score} / {targetPoints}점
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

      {/* Main Split: 60fps Underwater Canvas + Right Arcade Control Deck */}
      <main className="flex-1 min-h-0 flex gap-2.5">
        <section
          ref={canvasWrapRef}
          className="relative flex-1 min-w-0 h-full rounded-3xl border-[4px] border-slate-900 overflow-hidden bg-[#0369a1] shadow-[0_6px_0_#0f172a]"
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasTap}
            className="block w-full h-full cursor-crosshair touch-none"
          />

          <div className="pointer-events-none absolute top-2 left-3 rounded-xl bg-slate-950/75 text-white px-3 py-1 text-xs font-extrabold border border-white/25">
            연못 원하는 곳을 터치하거나 [🧲 자석 발사!]를 누르세요!
          </div>
        </section>

        {/* Compact Right Arcade Deck */}
        <aside className="w-[260px] xl:w-[300px] shrink-0 h-full mario-card rounded-3xl bg-[#FFFDF5] p-3 flex flex-col justify-between gap-2">
          {/* Difficulty Selector (3x >=56px touch targets) */}
          <div className="shrink-0">
            <div className="text-[11px] font-black text-slate-500 mb-1 px-1">난이도 선택</div>
            <div className="grid grid-cols-3 gap-1.5">
              {DIFFICULTIES.map((d) => {
                const active = difficulty === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => handleSelectDifficulty(d.id)}
                    className={`mario-btn min-w-[56px] min-h-[56px] px-1.5 rounded-2xl flex flex-col items-center justify-center cursor-pointer ${
                      active
                        ? 'bg-[#FBD000] text-slate-950'
                        : 'bg-white text-slate-700 hover:bg-amber-50'
                    }`}
                  >
                    <span className="font-game text-sm leading-none">{d.label}</span>
                    <span className="text-[11px] font-black opacity-80 mt-0.5">{d.badge}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Science Feedback & Caught Showcase */}
          <div
            className={`flex-1 min-h-0 rounded-2xl border-[3px] border-slate-900 p-2.5 flex flex-col justify-between gap-1.5 overflow-hidden ${
              feedback.ok ? 'bg-sky-50' : 'bg-rose-50'
            }`}
          >
            <div>
              <div
                className={`font-game text-sm md:text-base leading-snug ${
                  feedback.ok ? 'text-sky-950' : 'text-[#E52521]'
                }`}
              >
                {feedback.title}
              </div>
              <p className="text-xs md:text-sm font-bold text-slate-700 leading-snug mt-1">
                {feedback.text}
              </p>
            </div>

            <div className="border-t border-slate-300 pt-1.5">
              <div className="text-[11px] font-black text-slate-500 mb-1">
                방금 낚은 철 보물
              </div>
              <div className="flex flex-wrap gap-1 min-h-[26px]">
                {caughtNames.length === 0 ? (
                  <span className="text-xs font-bold text-slate-400">아직 없음 · 낚시를 시작해요!</span>
                ) : (
                  caughtNames.slice(0, 4).map((name, idx) => (
                    <span
                      key={`${name}-${idx}`}
                      className="rounded-lg bg-white border border-slate-900 px-2 py-0.5 text-[11px] font-black text-slate-900"
                    >
                      {name}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Utility Row: Hint & Tutorial (56px min height) */}
          <div className="shrink-0 grid grid-cols-2 gap-2">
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

          {/* Giant Fire Magnet Button */}
          <button
            type="button"
            disabled={hookBusy}
            onClick={() => fireHook(null)}
            className={`mario-btn min-w-[56px] min-h-[62px] w-full rounded-2xl font-black flex items-center justify-center gap-2 ${
              hookBusy
                ? 'bg-slate-300 text-slate-600 cursor-not-allowed'
                : 'bg-[#E52521] hover:bg-red-600 text-white cursor-pointer'
            }`}
          >
            <Magnet className="w-6 h-6" />
            <span className="font-game text-xl">
              {hookBusy ? '끌어올리는 중...' : '🧲 자석 발사!'}
            </span>
          </button>
        </aside>
      </main>

      {/* Win / Game Over Overlay */}
      <AnimatePresence>
        {stageResult && (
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
              {stageResult === 'win' ? (
                <>
                  <div className="h-16 w-16 rounded-2xl bg-[#FBD000] border-[3px] border-slate-900 flex items-center justify-center">
                    <Trophy className="w-9 h-9 text-slate-950" />
                  </div>
                  <h2 className="font-game text-3xl text-slate-950">
                    철 보물 낚시 대성공! 🎉
                  </h2>
                  <p className="text-base font-extrabold text-slate-700">
                    {DIFFICULTIES.find((d) => d.id === difficulty)?.label} 난이도 목표{' '}
                    {targetPoints}점을 달성했어요! 2-2 자석 레이스도 열렸습니다!
                  </p>
                  <div className="flex flex-wrap gap-3 justify-center w-full mt-1">
                    {difficulty !== 'challenge' && (
                      <button
                        type="button"
                        onClick={handleNextDifficulty}
                        className="mario-btn min-w-[160px] min-h-[56px] px-5 rounded-2xl bg-[#FBD000] text-slate-950 font-game text-lg cursor-pointer"
                      >
                        다음 난이도 도전!
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        onGoNextStage?.();
                      }}
                      className="mario-btn min-w-[190px] min-h-[56px] px-6 rounded-2xl bg-[#22B14C] text-white font-game text-lg cursor-pointer"
                    >
                      2-2 자석 레이스! ▶
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-5xl">💔</div>
                  <h2 className="font-game text-3xl text-[#E52521]">GAME OVER</h2>
                  <p className="text-base font-extrabold text-slate-700">
                    {hearts <= 0
                      ? '하트 5개가 모두 소진되었어요! 철이 붙는 물건만 골라 다시 도전해요!'
                      : '시간이 다 되었어요! 철 보물 상자(+2점)와 더블 낚시를 노려 보세요!'}
                  </p>
                  <div className="flex gap-3 justify-center w-full mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        initRound(difficulty);
                      }}
                      className="mario-btn min-w-[190px] min-h-[56px] px-6 rounded-2xl bg-[#E52521] text-white font-game text-lg flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-5 h-5" />
                      <span>다시 도전하기!</span>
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
