import { useEffect, useRef } from 'react';

const listeners = new Set();

export const fxBus = {
  emit(event) {
    listeners.forEach((fn) => fn(event));
  },
  burst({ x, y, color = '#facc15', count = 18 } = {}) {
    this.emit({ type: 'burst', x, y, color, count });
  },
  shockwave({ x, y, color = '#38bdf8' } = {}) {
    this.emit({ type: 'shockwave', x, y, color });
  },
  speedLines({ duration = 420, color = 'rgba(250, 204, 21, 0.35)' } = {}) {
    this.emit({ type: 'speedLines', duration, color });
  },
  confetti({ count = 48 } = {}) {
    this.emit({ type: 'confetti', count });
  },
  comicText({ text = '번쩍!', x, y, color = '#facc15' } = {}) {
    this.emit({ type: 'comicText', text, x, y, color });
  },
  flyBlocks({ fromX, fromY, toX, toY, count = 10, color = '#FBD000', size = 14 } = {}) {
    this.emit({ type: 'flyBlocks', fromX, fromY, toX, toY, count, color, size });
  },
};

/**
 * Shared 60fps HTML5 Canvas overlay for speed lines, shockwaves,
 * parabolic block flight, particles, confetti, and Korean webtoon SFX popups.
 */
export default function FxCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = null;
    const particles = [];
    const shockwaves = [];
    const texts = [];
    const flyers = [];
    let speedLineUntil = 0;
    let speedLineColor = 'rgba(250, 204, 21, 0.35)';

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const startLoop = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(tick);
    };

    const tick = (now) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Speed lines
      if (now < speedLineUntil) {
        const cx = w / 2;
        const cy = h / 2;
        ctx.save();
        ctx.strokeStyle = speedLineColor;
        ctx.lineWidth = 3;
        for (let i = 0; i < 28; i += 1) {
          const angle = (i / 28) * Math.PI * 2 + (now * 0.002) % 0.4;
          const inner = Math.min(w, h) * (0.28 + (i % 3) * 0.05);
          const outer = Math.max(w, h) * 0.8;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
          ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = shockwaves[i];
        sw.radius += sw.speed;
        sw.alpha *= 0.9;
        if (sw.alpha < 0.03) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.alpha;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }

      // Parabolic flying blocks
      for (let i = flyers.length - 1; i >= 0; i -= 1) {
        const f = flyers[i];
        if (now < f.startTime) continue;
        const rawT = (now - f.startTime) / f.duration;
        if (rawT >= 1) {
          flyers.splice(i, 1);
          continue;
        }
        const t = 1 - (1 - rawT) * (1 - rawT); // easeOutQuad
        const ctrlX = (f.fromX + f.toX) / 2 + f.arcSide;
        const ctrlY = Math.min(f.fromY, f.toY) - f.arcLift;
        const oneMinusT = 1 - t;
        const x = oneMinusT * oneMinusT * f.fromX + 2 * oneMinusT * t * ctrlX + t * t * f.toX;
        const y = oneMinusT * oneMinusT * f.fromY + 2 * oneMinusT * t * ctrlY + t * t * f.toY;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rawT * Math.PI * 1.5);
        ctx.fillStyle = f.color;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        const s = f.size;
        ctx.beginPath();
        ctx.roundRect(-s / 2, -s / 2, s, s, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Particles & confetti
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.life -= 1;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        if (p.confetti) {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.life * 0.15);
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Comic SFX texts
      for (let i = texts.length - 1; i >= 0; i -= 1) {
        const t = texts[i];
        t.y -= 1.2;
        t.life -= 1;
        if (t.life <= 0) {
          texts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.min(1, t.life / 15);
        ctx.font = '900 34px Jua, Pretendard, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#0f172a';
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();
      }

      const active =
        now < speedLineUntil ||
        shockwaves.length > 0 ||
        particles.length > 0 ||
        texts.length > 0 ||
        flyers.length > 0;

      if (active) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const handleEvent = (ev) => {
      const cx = ev.x ?? window.innerWidth / 2;
      const cy = ev.y ?? window.innerHeight / 2;
      const now = performance.now();

      if (ev.type === 'burst') {
        for (let i = 0; i < (ev.count || 18); i += 1) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.5 + Math.random() * 6.5;
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2,
            gravity: 0.22,
            size: 3 + Math.random() * 4,
            color: ev.color || '#facc15',
            life: 36,
            maxLife: 36,
          });
        }
      } else if (ev.type === 'shockwave') {
        shockwaves.push({
          x: cx,
          y: cy,
          radius: 16,
          speed: 14,
          alpha: 0.9,
          color: ev.color || '#38bdf8',
        });
      } else if (ev.type === 'speedLines') {
        speedLineUntil = now + (ev.duration || 420);
        speedLineColor = ev.color || 'rgba(250, 204, 21, 0.35)';
      } else if (ev.type === 'confetti') {
        const palette = ['#facc15', '#38bdf8', '#f43f5e', '#34d399', '#a78bfa'];
        for (let i = 0; i < (ev.count || 48); i += 1) {
          particles.push({
            x: window.innerWidth * (0.2 + Math.random() * 0.6),
            y: window.innerHeight * 0.25,
            vx: (Math.random() - 0.5) * 10,
            vy: -4 - Math.random() * 7,
            gravity: 0.18,
            size: 8 + Math.random() * 6,
            color: palette[i % palette.length],
            life: 80,
            maxLife: 80,
            confetti: true,
          });
        }
      } else if (ev.type === 'comicText') {
        texts.push({
          text: ev.text || '번쩍!',
          x: cx,
          y: cy,
          color: ev.color || '#facc15',
          life: 40,
        });
      } else if (ev.type === 'flyBlocks') {
        const count = ev.count || 10;
        for (let i = 0; i < count; i += 1) {
          flyers.push({
            fromX: ev.fromX ?? cx - 100,
            fromY: ev.fromY ?? cy,
            toX: (ev.toX ?? cx + 100) + (Math.random() - 0.5) * 28,
            toY: (ev.toY ?? cy) + (Math.random() - 0.5) * 24,
            startTime: now + i * 24,
            duration: 380 + Math.random() * 80,
            arcLift: 90 + Math.random() * 55,
            arcSide: (Math.random() - 0.5) * 32,
            color: ev.color || '#FBD000',
            size: ev.size || 15,
          });
        }
      }

      startLoop();
    };

    listeners.add(handleEvent);
    return () => {
      listeners.delete(handleEvent);
      window.removeEventListener('resize', resize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
