import { useEffect, useRef, useState } from 'react';

/**
 * Button that fires onConfirm only after being held down for `holdMs`.
 * Used as a light grown-up gate so a quick accidental tap cannot wipe progress.
 */
export default function HoldToConfirm({ holdMs = 3000, onConfirm, children, className = '' }) {
  const [progress, setProgress] = useState(0);
  const startRef = useRef(null);
  const rafRef = useRef(null);

  const stop = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    startRef.current = null;
    setProgress(0);
  };

  const tick = () => {
    if (startRef.current == null) return;
    const ratio = Math.min(1, (performance.now() - startRef.current) / holdMs);
    setProgress(ratio);
    if (ratio >= 1) {
      stop();
      onConfirm?.();
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  };

  const start = (e) => {
    e.preventDefault();
    if (startRef.current != null) return;
    startRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => stop, []);

  const secondsLeft = Math.ceil(((1 - progress) * holdMs) / 1000);

  return (
    <button
      type="button"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative overflow-hidden ${className}`}
    >
      <span
        className="pointer-events-none absolute inset-y-0 left-0 bg-white/35"
        style={{ width: `${progress * 100}%` }}
      />
      <span className="relative">
        {progress > 0 ? `계속 누르세요… ${secondsLeft}` : children}
      </span>
    </button>
  );
}
