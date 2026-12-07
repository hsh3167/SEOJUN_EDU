/**
 * SVG pictures used by the quest question banks. Everything is drawn in code
 * so the stages work without extra image files.
 */

const INK = '#1e293b';
const svgCls = 'w-full h-auto';
const fit = (maxH = 300) => ({ maxHeight: maxH });

/* ---------------- shapes ---------------- */

function polygonPoints(n, cx, cy, r, rot = -90) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((rot + (360 / n) * i) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

export const SHAPE_NAMES = {
  circle: '원',
  triangle: '삼각형',
  square: '사각형',
  rectangle: '사각형',
  pentagon: '오각형',
  hexagon: '육각형',
};

export function ShapeEl({ kind, cx, cy, r, color, rot }) {
  const common = { fill: color, stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' };
  switch (kind) {
    case 'circle':
      return <circle cx={cx} cy={cy} r={r} {...common} />;
    case 'triangle':
      return <polygon points={polygonPoints(3, cx, cy + r * 0.15, r, rot ?? -90)} {...common} />;
    case 'square':
      return <rect x={cx - r * 0.8} y={cy - r * 0.8} width={r * 1.6} height={r * 1.6} {...common} />;
    case 'rectangle':
      return <rect x={cx - r} y={cy - r * 0.6} width={r * 2} height={r * 1.2} {...common} />;
    case 'pentagon':
      return <polygon points={polygonPoints(5, cx, cy + r * 0.05, r, rot ?? -90)} {...common} />;
    case 'hexagon':
      return <polygon points={polygonPoints(6, cx, cy, r, rot ?? 0)} {...common} />;
    default:
      return null;
  }
}

export function Shape({ kind, color = '#60A5FA', size = 72 }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size}>
      <ShapeEl kind={kind} cx={50} cy={50} r={40} color={color} />
    </svg>
  );
}

/** A big single shape, optionally with its corners (꼭짓점) marked. */
export function BigShape({ kind, color = '#93C5FD', dots = false }) {
  const pts =
    kind === 'triangle'
      ? polygonPoints(3, 100, 108, 80, -90)
      : kind === 'pentagon'
        ? polygonPoints(5, 100, 104, 80, -90)
        : kind === 'hexagon'
          ? polygonPoints(6, 100, 100, 80, 0)
          : kind === 'square'
            ? '36,36 164,36 164,164 36,164'
            : null;
  return (
    <svg viewBox="0 0 200 200" className={svgCls} style={fit(260)}>
      <ShapeEl kind={kind} cx={100} cy={100} r={80} color={color} />
      {dots &&
        pts &&
        pts.split(' ').map((p) => {
          const [x, y] = p.split(',');
          return <circle key={p} cx={x} cy={y} r={7} fill="#E52521" stroke={INK} strokeWidth={2} />;
        })}
    </svg>
  );
}

/** Mixed shapes scattered on a board (counting questions). */
export function ShapeScene({ shapes }) {
  return (
    <svg viewBox="0 0 400 240" className={svgCls} style={fit(280)}>
      <rect x="2" y="2" width="396" height="236" rx="18" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
      {shapes.map((s, i) => (
        <ShapeEl key={i} {...s} />
      ))}
    </svg>
  );
}

const SCENE_COLORS = ['#F87171', '#60A5FA', '#FBBF24', '#34D399', '#C084FC', '#FB923C'];
/** Lays out kinds on a 5x3 grid with a little jitter. */
export function makeShapeScene(kinds) {
  const slots = [];
  for (let r = 0; r < 3; r += 1) for (let c = 0; c < 5; c += 1) slots.push([c, r]);
  const order = slots.sort(() => Math.random() - 0.5);
  return kinds.map((kind, i) => {
    const [c, r] = order[i];
    return {
      kind,
      cx: 48 + c * 76 + (Math.random() * 12 - 6),
      cy: 46 + r * 74 + (Math.random() * 10 - 5),
      r: 26,
      color: SCENE_COLORS[i % SCENE_COLORS.length],
      rot: kind === 'triangle' ? -90 + Math.round(Math.random() * 2) * 30 : undefined,
    };
  });
}

/** 칠교판 (tangram) square made of its 7 pieces. */
export function Tangram() {
  const pieces = [
    ['0,0 200,0 100,100', '#F87171'],
    ['0,0 100,100 0,200', '#60A5FA'],
    ['200,0 200,100 150,50', '#FBBF24'],
    ['150,50 200,100 150,150 100,100', '#34D399'],
    ['100,100 150,150 50,150', '#C084FC'],
    ['0,200 50,150 150,150 100,200', '#FB923C'],
    ['100,200 200,100 200,200', '#2DD4BF'],
  ];
  return (
    <svg viewBox="-10 -10 220 220" className={svgCls} style={fit(260)}>
      {pieces.map(([p, c]) => (
        <polygon key={p} points={p} fill={c} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

/* ---------------- 쌓기나무 ---------------- */

/** Columns of cubes in one row; every cube is visible. heights: [2,1,3] */
export function CubeStack({ heights, small = false }) {
  const s = 40;
  const dx = s * 0.5;
  const dy = s * 0.35;
  const maxH = Math.max(...heights);
  const w = heights.length * s + dx + 20;
  const h = maxH * s + dy + 20;
  const cubes = [];
  heights.forEach((ht, c) => {
    for (let k = 0; k < ht; k += 1) {
      const x = 10 + c * s;
      const y = h - 10 - (k + 1) * s;
      cubes.push(
        <g key={`${c}-${k}`} stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
          <polygon points={`${x},${y} ${x + dx},${y - dy} ${x + s + dx},${y - dy} ${x + s},${y}`} fill="#FDE68A" />
          <polygon points={`${x + s},${y} ${x + s + dx},${y - dy} ${x + s + dx},${y + s - dy} ${x + s},${y + s}`} fill="#D97706" />
          <rect x={x} y={y} width={s} height={s} fill="#FBBF24" />
        </g>,
      );
    }
  });
  // draw back-to-front: left columns first, bottom first
  return (
    <svg
      viewBox={`0 ${-dy} ${w} ${h + dy}`}
      className={small ? 'h-20 md:h-28 w-auto' : svgCls}
      style={small ? undefined : fit(260)}
    >
      {cubes}
    </svg>
  );
}

/* ---------------- ruler (cm) ---------------- */

/**
 * A crayon over a ruler. start/end in cm (end may be a decimal for 어림).
 */
export function Ruler({ start = 0, end, maxCm = 12, color = '#F87171', item = 'crayon' }) {
  const u = 34;
  const left = 20;
  const w = left * 2 + maxCm * u;
  const x1 = left + start * u;
  const x2 = left + end * u;
  return (
    <svg viewBox={`0 0 ${w} 150`} className={svgCls} style={fit(220)}>
      {item === 'crayon' ? (
        <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
          <rect x={x1} y="30" width={Math.max(4, x2 - x1 - 20)} height="30" rx="4" fill={color} />
          <polygon points={`${x2 - 20},30 ${x2},45 ${x2 - 20},60`} fill="#FDE68A" />
        </g>
      ) : (
        <rect x={x1} y="32" width={x2 - x1} height="26" rx="6" fill={color} stroke={INK} strokeWidth="2.5" />
      )}
      <line x1={x1} y1="62" x2={x1} y2="80" stroke="#E52521" strokeWidth="2" strokeDasharray="3 3" />
      <line x1={x2} y1="62" x2={x2} y2="80" stroke="#E52521" strokeWidth="2" strokeDasharray="3 3" />
      <rect x="4" y="80" width={w - 8} height="62" rx="6" fill="#FEF3C7" stroke={INK} strokeWidth="2.5" />
      {Array.from({ length: maxCm * 2 + 1 }, (_, i) => {
        const x = left + (i * u) / 2;
        const major = i % 2 === 0;
        return (
          <g key={i}>
            <line x1={x} y1="80" x2={x} y2={major ? 102 : 92} stroke={INK} strokeWidth={major ? 2 : 1.5} />
            {major && (
              <text x={x} y="124" textAnchor="middle" fontSize="17" fontWeight="800" fill={INK}>
                {i / 2}
              </text>
            )}
          </g>
        );
      })}
      <text x={w - 14} y="138" textAnchor="end" fontSize="12" fontWeight="800" fill="#64748B">
        cm
      </text>
    </svg>
  );
}

/* ---------------- base-10 blocks ---------------- */

function Thousand({ x, y }) {
  const s = 54;
  const d = 16;
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <polygon points={`${x},${y} ${x + d},${y - d} ${x + s + d},${y - d} ${x + s},${y}`} fill="#FDBA74" />
      <polygon points={`${x + s},${y} ${x + s + d},${y - d} ${x + s + d},${y + s - d} ${x + s},${y + s}`} fill="#EA580C" />
      <rect x={x} y={y} width={s} height={s} fill="#FB923C" />
      {[1, 2, 3, 4].map((k) => (
        <g key={k} strokeWidth="0.8" opacity="0.5">
          <line x1={x + (s * k) / 5} y1={y} x2={x + (s * k) / 5} y2={y + s} />
          <line x1={x} y1={y + (s * k) / 5} x2={x + s} y2={y + (s * k) / 5} />
        </g>
      ))}
    </g>
  );
}
function Hundred({ x, y }) {
  return (
    <g>
      <rect x={x} y={y} width="44" height="44" fill="#60A5FA" stroke={INK} strokeWidth="2" />
      {[1, 2, 3, 4].map((k) => (
        <g key={k} stroke={INK} strokeWidth="0.7" opacity="0.45">
          <line x1={x + k * 8.8} y1={y} x2={x + k * 8.8} y2={y + 44} />
          <line x1={x} y1={y + k * 8.8} x2={x + 44} y2={y + k * 8.8} />
        </g>
      ))}
    </g>
  );
}

/** Blocks for a number up to 9999: big cubes, flats, rods, units. */
export function Blocks({ th = 0, h = 0, t = 0, o = 0 }) {
  const items = [];
  let x = 14;
  for (let i = 0; i < th; i += 1) {
    items.push(<Thousand key={`k${i}`} x={x} y={40} />);
    x += 76;
  }
  if (th) x += 8;
  for (let i = 0; i < h; i += 1) {
    items.push(<Hundred key={`h${i}`} x={x + (i % 5) * 50} y={i < 5 ? 26 : 76} />);
  }
  if (h) x += Math.min(h, 5) * 50 + 8;
  for (let i = 0; i < t; i += 1) {
    items.push(
      <rect key={`t${i}`} x={x + i * 13} y="26" width="10" height="88" fill="#34D399" stroke={INK} strokeWidth="2" />,
    );
  }
  if (t) x += t * 13 + 10;
  for (let i = 0; i < o; i += 1) {
    items.push(
      <rect
        key={`o${i}`}
        x={x + (i % 3) * 14}
        y={60 + Math.floor(i / 3) * 14}
        width="11"
        height="11"
        fill="#FBD000"
        stroke={INK}
        strokeWidth="2"
      />,
    );
  }
  if (o) x += 46;
  return (
    <svg viewBox={`0 0 ${Math.max(x + 10, 120)} 130`} className={svgCls} style={fit(220)}>
      {items}
    </svg>
  );
}

/* ---------------- grouped things (곱셈) ---------------- */

export function Groups({ groups, per, emoji = '🍎' }) {
  return (
    <div className="flex flex-wrap justify-center gap-2.5 p-1">
      {Array.from({ length: groups }, (_, g) => (
        <div
          key={g}
          className="rounded-2xl border-[3px] border-slate-900 bg-white px-1.5 py-1 grid gap-0.5"
          style={{ gridTemplateColumns: `repeat(${per > 4 ? 3 : per > 2 ? 2 : per}, minmax(0,1fr))` }}
        >
          {Array.from({ length: per }, (_, k) => (
            <span key={k} className="text-xl md:text-2xl leading-none">
              {emoji}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------------- tape track (m, cm) ---------------- */

/** A long-jump track 0..maxM metres; marker lands at `cm` centimetres. */
export function JumpTrack({ cm, maxM = 4, emoji = '🦘' }) {
  const u = 110; // px per m
  const left = 24;
  const w = left * 2 + maxM * u;
  const x = left + (cm / 100) * u;
  return (
    <svg viewBox={`0 0 ${w} 150`} className={svgCls} style={fit(230)}>
      <rect x="0" y="60" width={w} height="40" fill="#FDE68A" stroke={INK} strokeWidth="2.5" />
      <line x1={left} y1="52" x2={left} y2="104" stroke="#E52521" strokeWidth="4" />
      <rect x={left} y="104" width={maxM * u} height="30" fill="#fff" stroke={INK} strokeWidth="2" />
      {Array.from({ length: maxM * 10 + 1 }, (_, i) => {
        const tx = left + (i * u) / 10;
        const major = i % 10 === 0;
        return (
          <g key={i}>
            <line x1={tx} y1="104" x2={tx} y2={major ? 134 : i % 5 === 0 ? 120 : 114} stroke={INK} strokeWidth={major ? 2.5 : 1.2} />
            {major && (
              <text x={tx + 4} y="130" fontSize="14" fontWeight="800" fill="#B91C1C">
                {i / 10}m
              </text>
            )}
          </g>
        );
      })}
      <line x1={x} y1="34" x2={x} y2="104" stroke="#2563EB" strokeWidth="3" />
      <text x={x} y="40" textAnchor="middle" fontSize="34">
        {emoji}
      </text>
    </svg>
  );
}

/* ---------------- tables & graphs ---------------- */

/** Scattered vote cards. votes: [['🕷️', 3], ['🦇', 5]] */
export function VoteBoard({ votes }) {
  const cards = votes.flatMap(([e, n]) => Array.from({ length: n }, () => e));
  const mixed = [...cards].sort(() => Math.random() - 0.5);
  return (
    <div className="flex flex-wrap justify-center gap-1.5 max-w-[380px] rounded-2xl bg-white border-[3px] border-slate-900 p-2.5">
      {mixed.map((e, i) => (
        <span key={i} className="text-3xl leading-none" style={{ transform: `rotate(${(i * 37) % 17 - 8}deg)` }}>
          {e}
        </span>
      ))}
    </div>
  );
}

/** rows: [['🕷️ 스파이더', 3], ...]; blank: index of a hidden count; total: show 합계 */
export function TallyTable({ rows, blank = -1, total = true, hideTotal = false }) {
  const sum = rows.reduce((a, [, n]) => a + n, 0);
  const cell = 'border-[3px] border-slate-900 px-2.5 py-1.5 text-center font-black';
  return (
    <table className="bg-white text-base md:text-lg">
      <tbody>
        <tr className="bg-amber-100">
          <th className={cell}>이름</th>
          {rows.map(([label]) => (
            <th key={label} className={cell}>
              {label}
            </th>
          ))}
          {total && <th className={cell}>합계</th>}
        </tr>
        <tr>
          <th className={`${cell} bg-amber-100`}>수(명)</th>
          {rows.map(([label, n], i) => (
            <td key={label} className={cell}>
              {i === blank ? <span className="text-[#E52521]">?</span> : n}
            </td>
          ))}
          {total && <td className={cell}>{hideTotal ? <span className="text-[#E52521]">?</span> : sum}</td>}
        </tr>
      </tbody>
    </table>
  );
}

/** ○ graph, bars going up. rows: [['🕷️', 3], ...] */
export function CircleGraph({ rows, max = 6 }) {
  return (
    <div className="flex items-end gap-1 bg-white rounded-2xl border-[3px] border-slate-900 p-2.5">
      <div className="flex flex-col-reverse items-end pr-1 text-xs font-black text-slate-500">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className="h-7 flex items-center">
            {i + 1}
          </span>
        ))}
        <span className="h-9" />
      </div>
      {rows.map(([label, n]) => (
        <div key={label} className="flex flex-col-reverse items-center w-12">
          <span className="h-9 flex items-center text-2xl border-t-[3px] border-slate-900 w-full justify-center">{label}</span>
          {Array.from({ length: max }, (_, i) => (
            <span
              key={i}
              className={`h-7 w-full flex items-center justify-center border-l border-r border-slate-200 text-xl font-black ${i < n ? 'text-[#E52521]' : 'text-transparent'}`}
            >
              ○
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------------- patterns ---------------- */

/** items: strings (emoji or text); the last slot shows '?' */
export function PatternRow({ items, showQuestion = true }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 md:gap-2 p-2">
      {items.map((it, i) => (
        <span
          key={i}
          className="min-w-[50px] h-[56px] px-1.5 rounded-xl bg-white border-[3px] border-slate-900 flex items-center justify-center text-3xl font-game"
        >
          {it}
        </span>
      ))}
      {showQuestion && (
        <span className="min-w-[50px] h-[56px] px-1.5 rounded-xl bg-[#FBD000] border-[3px] border-dashed border-slate-900 flex items-center justify-center text-3xl font-game">
          ?
        </span>
      )}
    </div>
  );
}

/** 덧셈표/곱셈표 piece. op '+' or '×'; rows/cols are header numbers; blank [r,c] */
export function NumberGrid({ op, rows, cols, blank, shade = [] }) {
  const cell = 'h-11 w-11 md:h-12 md:w-12 border-2 border-slate-900 text-center font-black text-lg';
  return (
    <table className="bg-white">
      <tbody>
        <tr>
          <th className={`${cell} bg-slate-800 text-white`}>{op}</th>
          {cols.map((c) => (
            <th key={c} className={`${cell} bg-sky-200`}>
              {c}
            </th>
          ))}
        </tr>
        {rows.map((r, ri) => (
          <tr key={r}>
            <th className={`${cell} bg-sky-200`}>{r}</th>
            {cols.map((c, ci) => {
              const v = op === '+' ? r + c : r * c;
              const isBlank = blank && blank[0] === ri && blank[1] === ci;
              const isShade = shade.some(([a, b]) => a === ri && b === ci);
              return (
                <td key={c} className={`${cell} ${isBlank ? 'bg-[#FBD000] text-[#E52521]' : isShade ? 'bg-pink-100' : ''}`}>
                  {isBlank ? '?' : v}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A small calendar month starting on `startDay` (0=일). marks: {date: '⭐'} */
export function Calendar({ startDay = 2, days = 30, marks = {}, hide = [] }) {
  const cells = [...Array(startDay).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div className="bg-white rounded-2xl border-[3px] border-slate-900 p-2">
      <div className="grid grid-cols-7 gap-0.5 text-center text-sm font-black">
        {['일', '월', '화', '수', '목', '금', '토'].map((d, i) => (
          <span key={d} className={i === 0 ? 'text-red-500' : i === 6 ? 'text-blue-500' : ''}>
            {d}
          </span>
        ))}
        {cells.map((d, i) => (
          <span
            key={i}
            className={`h-8 w-9 flex items-center justify-center rounded-md text-sm font-black ${marks[d] ? 'bg-[#FBD000]' : ''}`}
          >
            {d == null ? '' : hide.includes(d) ? '?' : marks[d] || d}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------- body map ---------------- */

const BODY_SPOTS = {
  brain: [100, 38],
  lungs: [100, 112],
  heart: [110, 116],
  stomach: [112, 156],
  bones: [72, 250],
  muscle: [52, 140],
};

/** A friendly body outline with a pulsing marker at `mark`. */
export function BodyMap({ mark }) {
  const [mx, my] = BODY_SPOTS[mark] || [100, 100];
  return (
    <svg viewBox="0 0 200 320" className={svgCls} style={fit(300)}>
      <g fill="#FDE2C8" stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <circle cx="100" cy="44" r="34" />
        <rect x="64" y="84" width="72" height="110" rx="26" />
        <rect x="34" y="90" width="26" height="92" rx="13" />
        <rect x="140" y="90" width="26" height="92" rx="13" />
        <rect x="68" y="186" width="28" height="112" rx="14" />
        <rect x="104" y="186" width="28" height="112" rx="14" />
      </g>
      <circle cx="88" cy="42" r="4" fill={INK} />
      <circle cx="112" cy="42" r="4" fill={INK} />
      <path d="M88 58 Q100 66 112 58" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx={mx} cy={my} r="16" fill="none" stroke="#E52521" strokeWidth="4">
        <animate attributeName="r" values="12;19;12" dur="1.2s" repeatCount="indefinite" />
      </circle>
      <circle cx={mx} cy={my} r="6" fill="#E52521" />
    </svg>
  );
}

/* ---------------- traffic light ---------------- */

/** on: 'red' | 'green' | 'blink' (green blinking) — a pedestrian light. */
export function TrafficLight({ on }) {
  const redOn = on === 'red';
  const greenOn = on === 'green' || on === 'blink';
  return (
    <svg viewBox="0 0 120 240" className={svgCls} style={fit(260)}>
      <rect x="54" y="190" width="12" height="50" fill="#475569" />
      <rect x="20" y="10" width="80" height="184" rx="16" fill="#1E293B" stroke={INK} strokeWidth="3" />
      <circle cx="60" cy="56" r="32" fill={redOn ? '#EF4444' : '#450A0A'} />
      <text x="60" y="68" textAnchor="middle" fontSize="34" opacity={redOn ? 1 : 0.25}>
        🧍
      </text>
      <circle cx="60" cy="140" r="32" fill={greenOn ? '#22C55E' : '#052E16'}>
        {on === 'blink' && <animate attributeName="opacity" values="1;0.15;1" dur="0.8s" repeatCount="indefinite" />}
      </circle>
      <text x="60" y="152" textAnchor="middle" fontSize="34" opacity={greenOn ? 1 : 0.25}>
        🚶
      </text>
    </svg>
  );
}

/* ---------------- flags ---------------- */

function Trigram({ bars, cx, cy, angle }) {
  // bars: top->bottom (outer->inner), true = solid
  const w = 38;
  const h = 6;
  const gap = 4.5;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${angle})`} fill="#111">
      {bars.map((solid, i) => {
        const y = -((h + gap) * 3 - gap) / 2 + i * (h + gap);
        return solid ? (
          <rect key={i} x={-w / 2} y={y} width={w} height={h} />
        ) : (
          <g key={i}>
            <rect x={-w / 2} y={y} width={w / 2 - 2.5} height={h} />
            <rect x={2.5} y={y} width={w / 2 - 2.5} height={h} />
          </g>
        );
      })}
    </g>
  );
}

function Taegukgi() {
  const r = 40;
  return (
    <g>
      <rect width="240" height="160" fill="#fff" />
      <g transform="translate(120 80) rotate(33.7)">
        <path d={`M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0 A ${r / 2} ${r / 2} 0 0 0 0 0 A ${r / 2} ${r / 2} 0 0 1 ${-r} 0 Z`} fill="#CD2E3A" />
        <path d={`M ${-r} 0 A ${r} ${r} 0 0 0 ${r} 0 A ${r / 2} ${r / 2} 0 0 0 0 0 A ${r / 2} ${r / 2} 0 0 1 ${-r} 0 Z`} fill="#0047A0" />
      </g>
      <Trigram bars={[true, true, true]} cx={50} cy={33} angle={-56.3} />
      <Trigram bars={[false, false, false]} cx={190} cy={127} angle={-56.3} />
      <Trigram bars={[false, true, false]} cx={190} cy={33} angle={56.3} />
      <Trigram bars={[true, false, true]} cx={50} cy={127} angle={56.3} />
    </g>
  );
}

function star5(cx, cy, r) {
  return Array.from({ length: 10 }, (_, i) => {
    const rr = i % 2 === 0 ? r : r * 0.4;
    const a = ((-90 + i * 36) * Math.PI) / 180;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

const FLAG_DRAW = {
  kr: () => <Taegukgi />,
  jp: () => (
    <g>
      <rect width="240" height="160" fill="#fff" />
      <circle cx="120" cy="80" r="48" fill="#BC002D" />
    </g>
  ),
  fr: () => (
    <g>
      <rect width="80" height="160" fill="#002395" />
      <rect x="80" width="80" height="160" fill="#fff" />
      <rect x="160" width="80" height="160" fill="#ED2939" />
    </g>
  ),
  it: () => (
    <g>
      <rect width="80" height="160" fill="#009246" />
      <rect x="80" width="80" height="160" fill="#fff" />
      <rect x="160" width="80" height="160" fill="#CE2B37" />
    </g>
  ),
  de: () => (
    <g>
      <rect width="240" height="54" fill="#000" />
      <rect y="53" width="240" height="54" fill="#DD0000" />
      <rect y="106" width="240" height="54" fill="#FFCE00" />
    </g>
  ),
  vn: () => (
    <g>
      <rect width="240" height="160" fill="#DA251D" />
      <polygon points={star5(120, 82, 46)} fill="#FFFF00" />
    </g>
  ),
  cn: () => (
    <g>
      <rect width="240" height="160" fill="#DE2910" />
      <polygon points={star5(40, 40, 24)} fill="#FFDE00" />
      {[
        [80, 16],
        [96, 32],
        [96, 56],
        [80, 72],
      ].map(([x, y]) => (
        <polygon key={x + y} points={star5(x, y, 8)} fill="#FFDE00" />
      ))}
    </g>
  ),
  us: () => (
    <g>
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} y={(i * 160) / 13} width="240" height={160 / 13 + 0.5} fill={i % 2 ? '#fff' : '#B22234'} />
      ))}
      <rect width="104" height={(160 / 13) * 7} fill="#3C3B6E" />
      {Array.from({ length: 20 }, (_, i) => (
        <circle key={i} cx={10 + (i % 5) * 21} cy={10 + Math.floor(i / 5) * 21} r="3.5" fill="#fff" />
      ))}
    </g>
  ),
  gb: () => (
    <g>
      <rect width="240" height="160" fill="#012169" />
      <path d="M0 0 L240 160 M240 0 L0 160" stroke="#fff" strokeWidth="30" />
      <path d="M0 0 L240 160 M240 0 L0 160" stroke="#C8102E" strokeWidth="10" />
      <path d="M120 0 V160 M0 80 H240" stroke="#fff" strokeWidth="44" />
      <path d="M120 0 V160 M0 80 H240" stroke="#C8102E" strokeWidth="26" />
    </g>
  ),
  br: () => (
    <g>
      <rect width="240" height="160" fill="#009C3B" />
      <polygon points="120,16 224,80 120,144 16,80" fill="#FFDF00" />
      <circle cx="120" cy="80" r="34" fill="#002776" />
      <path d="M88 74 Q120 64 152 86" stroke="#fff" strokeWidth="6" fill="none" />
    </g>
  ),
  ca: () => (
    <g>
      <rect width="240" height="160" fill="#fff" />
      <rect width="60" height="160" fill="#D52B1E" />
      <rect x="180" width="60" height="160" fill="#D52B1E" />
      <text x="120" y="104" textAnchor="middle" fontSize="70">
        🍁
      </text>
    </g>
  ),
};

export const FLAG_COUNTRY = {
  kr: '대한민국',
  jp: '일본',
  fr: '프랑스',
  it: '이탈리아',
  de: '독일',
  vn: '베트남',
  cn: '중국',
  us: '미국',
  gb: '영국',
  br: '브라질',
  ca: '캐나다',
};

export function Flag({ code, size = 'lg' }) {
  return (
    <svg
      viewBox="0 0 240 160"
      className={size === 'lg' ? 'w-full h-auto rounded-md' : 'h-16 w-auto rounded'}
      style={size === 'lg' ? { maxHeight: 220, filter: 'drop-shadow(0 4px 0 #1e293b)' } : { outline: '2px solid #1e293b' }}
    >
      {FLAG_DRAW[code]?.()}
      <rect width="240" height="160" fill="none" stroke={INK} strokeWidth="4" />
    </svg>
  );
}

/* ---------------- landmarks ---------------- */

const LANDMARK_DRAW = {
  pyramid: (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <rect x="0" y="150" width="240" height="30" fill="#FDE68A" stroke="none" />
      <polygon points="30,150 100,50 170,150" fill="#FBBF24" />
      <polygon points="100,50 170,150 130,150" fill="#D97706" />
      <polygon points="140,150 185,90 230,150" fill="#FBBF24" />
      <circle cx="210" cy="36" r="16" fill="#FDE047" />
    </g>
  ),
  eiffel: (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round" fill="#A16207">
      <polygon points="120,14 128,70 112,70" />
      <polygon points="110,70 130,70 146,118 94,118" />
      <polygon points="92,118 148,118 180,172 156,172 120,132 84,172 60,172" />
      <rect x="86" y="112" width="68" height="8" />
      <rect x="104" y="66" width="32" height="6" />
    </g>
  ),
  wall: (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d="M0 170 Q60 90 120 120 T240 80 V180 H0 Z" fill="#86EFAC" />
      <path d="M0 150 Q60 70 120 100 T240 60" stroke="#A8A29E" strokeWidth="20" fill="none" />
      {[20, 70, 130, 190].map((x, i) => (
        <rect key={x} x={x} y={[110, 74, 86, 56][i]} width="22" height="26" fill="#D6D3D1" />
      ))}
    </g>
  ),
  colosseum: (
    <g stroke={INK} strokeWidth="3">
      <path d="M20 160 V70 Q120 30 220 70 V160 Z" fill="#E7C9A0" />
      {[0, 1, 2].map((row) =>
        Array.from({ length: 7 }, (_, i) => (
          <path
            key={`${row}-${i}`}
            d={`M${34 + i * 27} ${150 - row * 28} v-14 a8 8 0 0 1 16 0 v14 z`}
            fill="#78350F"
            strokeWidth="1.5"
          />
        )),
      )}
    </g>
  ),
  taj: (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round" fill="#F8FAFC">
      <rect x="60" y="100" width="120" height="66" />
      <path d="M80 100 Q80 40 120 30 Q160 40 160 100 Z" />
      <rect x="116" y="18" width="8" height="14" />
      <rect x="30" y="60" width="12" height="106" />
      <rect x="198" y="60" width="12" height="106" />
      <path d="M106 166 V130 a14 14 0 0 1 28 0 V166" fill="#BAE6FD" />
    </g>
  ),
  opera: (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <rect x="0" y="150" width="240" height="30" fill="#38BDF8" stroke="none" />
      <rect x="30" y="134" width="190" height="18" fill="#E7E5E4" />
      {[
        [40, 134, 90, 60],
        [80, 134, 140, 40],
        [130, 134, 180, 66],
        [170, 134, 214, 90],
      ].map(([x1, y1, x2, y2]) => (
        <path key={x1} d={`M${x1} ${y1} Q${x2 - 10} ${y2 + 10} ${x2} ${y2} L${x2 + 12} ${y1} Z`} fill="#F8FAFC" />
      ))}
    </g>
  ),
  liberty: (
    <text x="120" y="150" textAnchor="middle" fontSize="130">
      🗽
    </text>
  ),
  bulguksa: (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <rect x="20" y="120" width="200" height="50" fill="#D6D3D1" />
      <path d="M20 170 L60 130 H180 L220 170" fill="none" />
      <rect x="60" y="80" width="120" height="40" fill="#B91C1C" />
      <path d="M40 84 Q120 50 200 84 L180 60 Q120 40 60 60 Z" fill="#334155" />
      <rect x="104" y="96" width="32" height="24" fill="#065F46" />
    </g>
  ),
};

export const LANDMARK_INFO = {
  pyramid: ['피라미드', '이집트'],
  eiffel: ['에펠탑', '프랑스'],
  wall: ['만리장성', '중국'],
  colosseum: ['콜로세움', '이탈리아'],
  taj: ['타지마할', '인도'],
  opera: ['오페라 하우스', '호주'],
  liberty: ['자유의 여신상', '미국'],
  bulguksa: ['불국사', '대한민국'],
};

export function Landmark({ kind }) {
  return (
    <svg viewBox="0 0 240 180" className={svgCls} style={fit(250)}>
      <rect width="240" height="180" rx="16" fill="#E0F2FE" />
      {LANDMARK_DRAW[kind]}
    </svg>
  );
}

/* ---------------- town grid ---------------- */

/** cells: 2D array of emoji ('' for road). Shows a small town map. */
export function TownGrid({ cells, labels = {} }) {
  return (
    <div
      className="grid gap-1.5 rounded-2xl bg-[#86EFAC] border-[3px] border-slate-900 p-2"
      style={{ gridTemplateColumns: `repeat(${cells[0].length}, minmax(0,1fr))` }}
    >
      {cells.flat().map((c, i) => (
        <div
          key={i}
          className={`h-[62px] w-[62px] md:h-[70px] md:w-[70px] rounded-xl flex flex-col items-center justify-center ${c ? 'bg-white border-2 border-slate-900' : 'bg-slate-300/70'}`}
        >
          <span className="text-3xl leading-none">{c}</span>
          {labels[c] && <span className="text-[11px] font-black text-slate-700">{labels[c]}</span>}
        </div>
      ))}
    </div>
  );
}

/* ---------------- 세로셈 ---------------- */

/** Two numbers written in columns (세로셈) with an empty answer row. */
export function Vertical({ a, b, op = '+', carry = false }) {
  const width = Math.max(String(a).length, String(b).length) + 1;
  const pad = (n) => String(n).padStart(width, ' ').split('');
  const cell = 'h-12 w-11 flex items-center justify-center font-game text-4xl';
  return (
    <div className="inline-flex flex-col items-end rounded-2xl bg-white border-[3px] border-slate-900 px-4 py-2">
      {carry && (
        <div className="flex">
          {pad('').map((_, i) => (
            <span key={i} className="h-6 w-11 text-center text-sm font-black text-[#E52521]">{i === width - 2 ? '□' : ''}</span>
          ))}
        </div>
      )}
      <div className="flex">{pad(a).map((d, i) => <span key={i} className={cell}>{d.trim()}</span>)}</div>
      <div className="flex border-b-4 border-slate-900">
        {pad(b).map((d, i) => (
          <span key={i} className={cell}>{i === 0 ? op : d.trim()}</span>
        ))}
      </div>
      <div className="flex">{pad('').map((_, i) => <span key={i} className={`${cell} text-[#E52521]`}>{i === 0 ? '' : '?'}</span>)}</div>
    </div>
  );
}

/* ---------------- generic ---------------- */

export function BigEmoji({ children, sub }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-7xl md:text-8xl leading-none">{children}</span>
      {sub && <span className="text-base font-black text-slate-700 text-center">{sub}</span>}
    </div>
  );
}

/** A short scene card: emoji row plus a caption. */
export function Scene({ emojis, caption }) {
  return (
    <div className="flex flex-col items-center gap-3 px-2">
      <div className="flex gap-2 text-6xl leading-none">{emojis}</div>
      {caption && (
        <p className="rounded-2xl bg-white border-[3px] border-slate-900 px-4 py-2 text-base md:text-lg font-black text-slate-800 text-center">
          {caption}
        </p>
      )}
    </div>
  );
}
