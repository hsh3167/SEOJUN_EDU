import { useRef, useState } from 'react';
import { normHour } from './trainEngine';
import { playTick } from '../../../utils/sound';

const C = 150; // centre of the 300x300 viewBox

function polar(r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: C + r * Math.cos(rad), y: C + r * Math.sin(rad) };
}

/**
 * Keeps hand rotation continuous across 12 o'clock so the CSS transition never
 * spins the long way round (59 -> 0 minutes moves forward one tick, not back 354°).
 */
function useUnwrappedMinutes(total) {
  const ref = useRef({ prev: total, acc: total });
  if (total !== ref.current.prev) {
    let delta = total - ref.current.prev;
    if (delta > 360) delta -= 720;
    if (delta < -360) delta += 720;
    ref.current.acc += delta;
    ref.current.prev = total;
  }
  return ref.current.acc;
}

function Hand({ angle, length, width, color, tail = 18, dragging, ghost = false }) {
  return (
    <g
      style={{
        transform: `rotate(${angle}deg)`,
        transformOrigin: `${C}px ${C}px`,
        transformBox: 'view-box',
        transition: dragging ? 'transform 70ms linear' : 'transform 420ms cubic-bezier(.34,1.56,.64,1)',
      }}
    >
      {ghost ? (
        <line
          x1={C}
          y1={C + tail}
          x2={C}
          y2={C - length}
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeDasharray="6 7"
          opacity="0.55"
        />
      ) : (
        <>
          <line x1={C} y1={C + tail} x2={C} y2={C - length} stroke="#0f172a" strokeWidth={width + 5} strokeLinecap="round" />
          <line x1={C} y1={C + tail} x2={C} y2={C - length} stroke={color} strokeWidth={width} strokeLinecap="round" />
          <line
            x1={C - width * 0.18}
            y1={C - 6}
            x2={C - width * 0.18}
            y2={C - length + width * 0.6}
            stroke="white"
            strokeOpacity="0.45"
            strokeWidth={Math.max(1.5, width * 0.22)}
            strokeLinecap="round"
          />
        </>
      )}
    </g>
  );
}

/**
 * Big station clock. Interactive mode: drag near the rim to move the long (minute) hand
 * one minute at a time; drag near the centre to move the short (hour) hand.
 */
export default function AnalogClock({
  hour,
  minute,
  interactive = false,
  onChange,
  ghost = null,
  pulse = false,
  className = '',
}) {
  const svgRef = useRef(null);
  const dragRef = useRef(null); // { part: 'minute' | 'hour' }
  const [dragging, setDragging] = useState(false);

  const total = (hour % 12) * 60 + minute;
  const unwrapped = useUnwrappedMinutes(total);
  const minuteAngle = unwrapped * 6;
  const hourAngle = unwrapped * 0.5;

  const pointerInfo = (e) => {
    const rect = svgRef.current.getBoundingClientRect();
    const scale = 300 / rect.width;
    const dx = (e.clientX - rect.left) * scale - C;
    const dy = (e.clientY - rect.top) * scale - C;
    const deg = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    return { deg, dist: Math.hypot(dx, dy) };
  };

  const applyPointer = (e) => {
    const { deg } = pointerInfo(e);
    if (dragRef.current?.part === 'hour') {
      const h = normHour(Math.round((deg - minute * 0.5) / 30) || 12);
      if (h !== hour) {
        playTick();
        onChange?.(h, minute);
      }
      return;
    }
    const m = Math.round(deg / 6) % 60;
    if (m === minute) return;
    let h = hour;
    // Minute hand passing 12 moves the hour hand on (or back), like a real clock.
    if (minute >= 45 && m <= 15) h = normHour(hour + 1);
    else if (minute <= 15 && m >= 45) h = normHour(hour - 1);
    playTick();
    onChange?.(h, m);
  };

  const handleDown = (e) => {
    if (!interactive) return;
    e.preventDefault();
    const { dist } = pointerInfo(e);
    dragRef.current = { part: dist < 62 ? 'hour' : 'minute' };
    setDragging(true);
    svgRef.current.setPointerCapture?.(e.pointerId);
    applyPointer(e);
  };

  const handleMove = (e) => {
    if (!dragRef.current) return;
    applyPointer(e);
  };

  const handleUp = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const ghostTotal = ghost ? (ghost.hour % 12) * 60 + ghost.minute : 0;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 300 300"
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      className={`select-none ${interactive ? 'cursor-grab touch-none' : ''} ${pulse ? 'animate-pulse' : ''} ${className}`}
      role="img"
      aria-label={interactive ? '바늘을 돌려 시계를 맞추세요' : '역 시계'}
    >
      <defs>
        <linearGradient id="clk-bezel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF6A66" />
          <stop offset="0.55" stopColor="#E52521" />
          <stop offset="1" stopColor="#9F1239" />
        </linearGradient>
        <radialGradient id="clk-face" cx="0.45" cy="0.38" r="0.75">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.7" stopColor="#FFFDF5" />
          <stop offset="1" stopColor="#F1E9D2" />
        </radialGradient>
        <radialGradient id="clk-cap" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFF3A3" />
          <stop offset="1" stopColor="#D69E00" />
        </radialGradient>
      </defs>

      {/* Bezel */}
      <circle cx={C} cy={C + 5} r="146" fill="#0f172a" />
      <circle cx={C} cy={C} r="146" fill="url(#clk-bezel)" stroke="#0f172a" strokeWidth="5" />
      <circle cx={C} cy={C} r="131" fill="url(#clk-face)" stroke="#0f172a" strokeWidth="4" />

      {/* Minute ticks: every minute is one small step */}
      {Array.from({ length: 60 }).map((_, i) => {
        const major = i % 5 === 0;
        const a = polar(major ? 112 : 118, i * 6);
        const b = polar(126, i * 6);
        return (
          <line
            key={i}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={major ? '#0f172a' : '#64748b'}
            strokeWidth={major ? 4 : 2}
            strokeLinecap="round"
          />
        );
      })}

      {/* Small blue minute labels (5, 10, ... 55) help 1-minute reading */}
      {Array.from({ length: 12 }).map((_, i) => {
        const p = polar(102, i * 30);
        return (
          <text
            key={`m${i}`}
            x={p.x}
            y={p.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="11"
            fontWeight="900"
            fill="#049CD8"
          >
            {i === 0 ? '0' : i * 5}
          </text>
        );
      })}

      {/* Hour numbers */}
      {Array.from({ length: 12 }).map((_, i) => {
        const n = i + 1;
        const p = polar(80, n * 30);
        return (
          <text
            key={`h${n}`}
            x={p.x}
            y={p.y + 1}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="27"
            fontWeight="900"
            fill="#0f172a"
            style={{ fontFamily: 'inherit' }}
          >
            {n}
          </text>
        );
      })}

      {/* Hint: dashed target hands */}
      {ghost && (
        <>
          <Hand angle={ghostTotal * 0.5} length={60} width={10} color="#E52521" ghost />
          <Hand angle={ghostTotal * 6} length={104} width={7} color="#049CD8" ghost />
        </>
      )}

      <Hand angle={hourAngle} length={62} width={11} color="#E52521" tail={14} dragging={dragging} />
      <Hand angle={minuteAngle} length={106} width={7} color="#049CD8" tail={22} dragging={dragging} />

      <circle cx={C} cy={C} r="12" fill="url(#clk-cap)" stroke="#0f172a" strokeWidth="3.5" />
      <circle cx={C - 3} cy={C - 3} r="3" fill="white" opacity="0.8" />

      {/* Glass shine */}
      <path d="M 60 95 A 105 105 0 0 1 175 42 A 120 120 0 0 0 72 120 Z" fill="white" opacity="0.28" pointerEvents="none" />
    </svg>
  );
}
