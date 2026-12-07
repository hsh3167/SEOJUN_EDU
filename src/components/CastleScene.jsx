import { createContext, forwardRef, useContext, useId } from 'react';
import { motion } from 'framer-motion';

/**
 * Painted medieval castle for "내 성 짓기" (SVG, viewBox 960x540).
 * Storybook-illustration style: warm limestone, slate/tiled roofs, light from the
 * upper left, soft ground shadows, no thick cartoon outlines.
 * Later pieces replace earlier ones (나무 울타리 → 돌 성벽, 나무 망루 → 돌 탑,
 * 나무 성문 → 쇠창살 성문).
 *
 * props
 * - built: array of piece ids
 * - hiddenId: piece that is bought but still under scaffolding (not drawn yet)
 * - dropId: piece that just finished and drops in with a bounce
 * - scaffold: { x, y } anchor of the scaffolding animation, or null
 * - mini: small thumbnail for the home button (no scaffolding, no sign text)
 * - viewBox / align: crop to one piece for the build-list icons
 */

const LINE = { stroke: 'rgba(58,42,28,0.55)', strokeWidth: 1.2, strokeLinejoin: 'round' };
const THIN = { stroke: 'rgba(58,42,28,0.45)', strokeWidth: 1, strokeLinejoin: 'round' };

// Deterministic "random" so the scene never jumps between renders.
const rnd = (i) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const IdCtx = createContext('cs');
const useU = () => {
  const pid = useContext(IdCtx);
  return (name) => `url(#${pid}-${name})`;
};

const STYLE = `
.cs-cloud { animation: cs-drift 26s ease-in-out infinite alternate; }
.cs-cloud.b { animation-duration: 34s; animation-delay: -12s; }
@keyframes cs-drift { from { transform: translateX(-30px); } to { transform: translateX(36px); } }
.cs-flag { transform-box: fill-box; transform-origin: left center; animation: cs-wave 1.6s ease-in-out infinite alternate; }
@keyframes cs-wave { from { transform: skewY(-5deg) scaleX(1); } to { transform: skewY(5deg) scaleX(0.92); } }
.cs-flame { transform-box: fill-box; transform-origin: 50% 100%; animation: cs-flick 0.38s ease-in-out infinite alternate; }
@keyframes cs-flick { from { transform: scale(1, 1) skewX(-2deg); } to { transform: scale(0.9, 1.12) skewX(3deg); } }
.cs-spark { animation: cs-spark 1.6s ease-out infinite; }
@keyframes cs-spark { 0% { transform: translate(0, 0); opacity: 1; } 100% { transform: translate(6px, -38px); opacity: 0; } }
.cs-smoke { transform-box: fill-box; transform-origin: center; animation: cs-smoke 3.4s ease-out infinite; }
.cs-smoke.b { animation-delay: -1.7s; }
@keyframes cs-smoke { 0% { transform: translate(0, 0) scale(0.6); opacity: 0.55; } 100% { transform: translate(16px, -60px) scale(1.8); opacity: 0; } }
.cs-ripple { animation: cs-ripple 3s linear infinite; }
@keyframes cs-ripple { to { stroke-dashoffset: -60; } }
.cs-jet { transform-box: fill-box; transform-origin: 50% 100%; animation: cs-jet 1.1s ease-in-out infinite alternate; }
@keyframes cs-jet { from { transform: scaleY(0.92); } to { transform: scaleY(1.06); } }
.cs-firework { transform-box: fill-box; transform-origin: center; animation: cs-boom 2.8s ease-out infinite; opacity: 0; }
@keyframes cs-boom { 0% { transform: scale(0.15); opacity: 0; } 8% { opacity: 1; } 55% { transform: scale(1); opacity: 0.95; } 100% { transform: scale(1.12) translateY(6px); opacity: 0; } }
.cs-hammer { transform-box: fill-box; transform-origin: 90% 90%; animation: cs-hammer 0.26s ease-in-out infinite alternate; }
@keyframes cs-hammer { from { transform: rotate(-40deg); } to { transform: rotate(18deg); } }
.cs-dust { transform-box: fill-box; transform-origin: center; animation: cs-dust 0.7s ease-out infinite; }
@keyframes cs-dust { 0% { transform: scale(0.4); opacity: 0.8; } 100% { transform: scale(1.6); opacity: 0; } }
.cs-bob { transform-box: fill-box; transform-origin: 50% 100%; animation: cs-bob 2.2s ease-in-out infinite alternate; }
@keyframes cs-bob { from { transform: translateY(0); } to { transform: translateY(-2px); } }
.cs-twinkle { animation: cs-twinkle 2s ease-in-out infinite alternate; }
@keyframes cs-twinkle { from { opacity: 0.25; } to { opacity: 1; } }
`;

/* ───────────────────────── defs ───────────────────────── */

function Defs({ pid, dusk }) {
  const id = (n) => `${pid}-${n}`;
  return (
    <defs>
      {/* sky & land */}
      <linearGradient id={id('sky')} gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="380">
        {dusk ? (
          <>
            <stop offset="0" stopColor="#1f2350" />
            <stop offset="0.5" stopColor="#5a3f7c" />
            <stop offset="0.85" stopColor="#d9876a" />
            <stop offset="1" stopColor="#f4c08a" />
          </>
        ) : (
          <>
            <stop offset="0" stopColor="#3a78bb" />
            <stop offset="0.55" stopColor="#8ec0e6" />
            <stop offset="0.9" stopColor="#e9e4cf" />
            <stop offset="1" stopColor="#f6e6c4" />
          </>
        )}
      </linearGradient>
      <radialGradient id={id('sun')}>
        <stop offset="0" stopColor="#fffdf0" />
        <stop offset="0.18" stopColor="#fff3c8" />
        <stop offset="0.45" stopColor="rgba(255,226,160,0.35)" />
        <stop offset="1" stopColor="rgba(255,220,150,0)" />
      </radialGradient>
      <linearGradient id={id('mtn')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={dusk ? '#6b5a86' : '#9db2c9'} />
        <stop offset="1" stopColor={dusk ? '#b48a8f' : '#cdd9e0'} />
      </linearGradient>
      <linearGradient id={id('grass')} gradientUnits="userSpaceOnUse" x1="0" y1="300" x2="0" y2="545">
        <stop offset="0" stopColor={dusk ? '#7f9a5c' : '#a3c86e'} />
        <stop offset="0.35" stopColor={dusk ? '#6d8a4c' : '#8ab85b'} />
        <stop offset="1" stopColor={dusk ? '#41633a' : '#558c3e'} />
      </linearGradient>
      <radialGradient id={id('plot')}>
        <stop offset="0" stopColor="#d7bb8c" />
        <stop offset="0.7" stopColor="#c9a877" stopOpacity="0.85" />
        <stop offset="1" stopColor="#b8976a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={id('cloud')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor={dusk ? '#c9a3b8' : '#dbe6ef'} />
      </linearGradient>

      {/* stone */}
      <linearGradient id={id('cyl')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#f5ecdb" />
        <stop offset="0.28" stopColor="#e3d5bb" />
        <stop offset="0.7" stopColor="#bba98b" />
        <stop offset="1" stopColor="#8d7c60" />
      </linearGradient>
      <linearGradient id={id('wall')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ece0c9" />
        <stop offset="1" stopColor="#c9b796" />
      </linearGradient>
      <linearGradient id={id('grime')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.55" stopColor="rgba(70,55,35,0)" />
        <stop offset="1" stopColor="rgba(70,55,35,0.28)" />
      </linearGradient>
      <linearGradient id={id('sideShade')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="rgba(255,250,235,0.18)" />
        <stop offset="0.6" stopColor="rgba(60,40,20,0)" />
        <stop offset="1" stopColor="rgba(60,40,20,0.22)" />
      </linearGradient>
      <pattern id={id('ashlar')} width="40" height="20" patternUnits="userSpaceOnUse">
        <path d="M0 0.5 H40 M0 10.5 H40 M0.5 0 V10 M20.5 10 V20" stroke="rgba(110,88,60,0.32)" strokeWidth="1" fill="none" />
      </pattern>
      <pattern id={id('ashlarS')} width="24" height="12" patternUnits="userSpaceOnUse">
        <path d="M0 0.5 H24 M0 6.5 H24 M0.5 0 V6 M12.5 6 V12" stroke="rgba(110,88,60,0.3)" strokeWidth="0.8" fill="none" />
      </pattern>
      <linearGradient id={id('dark')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#120d09" />
        <stop offset="1" stopColor="#3b2d1f" />
      </linearGradient>
      <radialGradient id={id('window')}>
        <stop offset="0" stopColor="#fff3c0" />
        <stop offset="0.6" stopColor="#ffc861" />
        <stop offset="1" stopColor="#d98a2b" />
      </radialGradient>

      {/* roofs */}
      <linearGradient id={id('roof-slate')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7d93ae" />
        <stop offset="0.42" stopColor="#4f6787" />
        <stop offset="1" stopColor="#2b3a56" />
      </linearGradient>
      <linearGradient id={id('roof-red')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#cf7454" />
        <stop offset="0.45" stopColor="#a14b33" />
        <stop offset="1" stopColor="#6a2d1e" />
      </linearGradient>
      <linearGradient id={id('roof-gold')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff0b0" />
        <stop offset="0.35" stopColor="#e9bd52" />
        <stop offset="0.75" stopColor="#b98a24" />
        <stop offset="1" stopColor="#7d5a12" />
      </linearGradient>
      <linearGradient id={id('roof-wood')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#9a6a42" />
        <stop offset="0.5" stopColor="#6b4428" />
        <stop offset="1" stopColor="#432a17" />
      </linearGradient>
      <linearGradient id={id('thatch')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e1c27a" />
        <stop offset="1" stopColor="#a47e3c" />
      </linearGradient>
      <pattern id={id('shingle')} width="10" height="7" patternUnits="userSpaceOnUse">
        <path d="M0 7 Q5 1.5 10 7" stroke="rgba(20,15,10,0.28)" strokeWidth="0.9" fill="none" />
      </pattern>
      <pattern id={id('thatchTex')} width="5" height="9" patternUnits="userSpaceOnUse">
        <path d="M1 0 L3 9" stroke="rgba(90,60,20,0.35)" strokeWidth="0.8" />
      </pattern>

      {/* wood */}
      <linearGradient id={id('log')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#c09062" />
        <stop offset="0.45" stopColor="#8f643c" />
        <stop offset="1" stopColor="#583a20" />
      </linearGradient>
      <linearGradient id={id('plank')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ab7b4c" />
        <stop offset="1" stopColor="#7a5232" />
      </linearGradient>
      <linearGradient id={id('plaster')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f4ead4" />
        <stop offset="1" stopColor="#d9c8a6" />
      </linearGradient>

      {/* water, fire, metal, cloth */}
      <linearGradient id={id('water')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={dusk ? '#6c6f9a' : '#77aac6'} />
        <stop offset="0.55" stopColor={dusk ? '#47507a' : '#437594'} />
        <stop offset="1" stopColor={dusk ? '#2d3558' : '#2b5570'} />
      </linearGradient>
      <radialGradient id={id('fireGlow')}>
        <stop offset="0" stopColor="rgba(255,190,90,0.75)" />
        <stop offset="1" stopColor="rgba(255,150,60,0)" />
      </radialGradient>
      <linearGradient id={id('flame')} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#e24a1c" />
        <stop offset="0.55" stopColor="#f99a2a" />
        <stop offset="1" stopColor="#ffe48a" />
      </linearGradient>
      <linearGradient id={id('steel')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#eef1f5" />
        <stop offset="0.5" stopColor="#aeb6c2" />
        <stop offset="1" stopColor="#6b7480" />
      </linearGradient>
      <linearGradient id={id('iron')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5b554e" />
        <stop offset="1" stopColor="#2a2622" />
      </linearGradient>
      <linearGradient id={id('cloth')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="rgba(255,255,255,0.18)" />
        <stop offset="0.3" stopColor="rgba(0,0,0,0)" />
        <stop offset="0.55" stopColor="rgba(0,0,0,0.18)" />
        <stop offset="0.8" stopColor="rgba(255,255,255,0.08)" />
        <stop offset="1" stopColor="rgba(0,0,0,0.22)" />
      </linearGradient>
      <linearGradient id={id('leaf')} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#9cc865" />
        <stop offset="0.5" stopColor="#5f9443" />
        <stop offset="1" stopColor="#355f2a" />
      </linearGradient>
      <linearGradient id={id('hedge')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6fa24c" />
        <stop offset="1" stopColor="#365f2a" />
      </linearGradient>

      <filter id={id('blur')} x="-30%" y="-80%" width="160%" height="260%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
      <filter id={id('blurS')} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="1.6" />
      </filter>
      <filter id={id('glow')} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="3" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

/* ───────────────────────── small parts ───────────────────────── */

function Shadow({ cx, y, rx, ry = 7, o = 0.3 }) {
  const U = useU();
  return <ellipse cx={cx} cy={y} rx={rx} ry={ry} fill={`rgba(45,35,20,${o})`} filter={U('blur')} />;
}

function Merlons({ x, w, y, count, h = 11, small = false }) {
  const U = useU();
  const step = w / count;
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const mx = x + i * step + step * 0.18;
        const mw = step * 0.64;
        return (
          <g key={i}>
            <rect x={mx} y={y - h} width={mw} height={h + 1} fill={U('wall')} {...(small ? THIN : LINE)} />
            <rect x={mx} y={y - h} width={mw} height={2} fill="rgba(255,250,235,0.7)" />
            <rect x={mx + mw * 0.72} y={y - h + 2} width={mw * 0.28} height={h - 1} fill="rgba(60,40,20,0.16)" />
          </g>
        );
      })}
    </g>
  );
}

function Pennant({ x, y, color = '#b3332a', h = 40, w = 40 }) {
  const U = useU();
  const fy = y - h;
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={fy - 4} stroke="#3d2c1c" strokeWidth={1.8} strokeLinecap="round" />
      <circle cx={x} cy={fy - 5} r={2.2} fill="#e8c35a" />
      <g className="cs-flag">
        <path d={`M${x} ${fy} L${x + w} ${fy + 4} L${x + w * 0.78} ${fy + 10} L${x + w} ${fy + 16} L${x} ${fy + 19} Z`} fill={color} {...THIN} />
        <path d={`M${x} ${fy} L${x + w} ${fy + 4} L${x + w * 0.78} ${fy + 10} L${x + w} ${fy + 16} L${x} ${fy + 19} Z`} fill={U('cloth')} />
        <path d={`M${x + 6} ${fy + 9.5} H${x + w * 0.5}`} stroke="#f1cf6a" strokeWidth={2} strokeLinecap="round" />
      </g>
    </g>
  );
}

function ArchWindow({ x, y, w = 10, h = 18, lit = true }) {
  const U = useU();
  const d = `M${x} ${y + h} V${y + w / 2} Q${x} ${y} ${x + w / 2} ${y - 2} Q${x + w} ${y} ${x + w} ${y + w / 2} V${y + h} Z`;
  return (
    <g>
      <path d={d} fill={lit ? U('window') : U('dark')} stroke="rgba(70,50,30,0.7)" strokeWidth={1.4} />
      <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h * 0.55} H${x + w}`} stroke="rgba(70,45,20,0.6)" strokeWidth={0.9} />
    </g>
  );
}

function Slit({ x, y, h = 18 }) {
  return (
    <g>
      <rect x={x - 1.6} y={y} width={3.2} height={h} rx={1.2} fill="#2a2018" />
      <rect x={x - 4} y={y + h * 0.4} width={8} height={2.6} rx={1} fill="#2a2018" />
    </g>
  );
}

function RoundTower({ cx, r = 34, top = 232, roof = 'slate', roofH = 100, flag = false, flagColor, bottom = 402, shadow = true }) {
  const U = useU();
  const pTop = top - 16;
  const apex = pTop - roofH;
  const roofD = `M${cx - r + 3} ${pTop + 4} L${cx} ${apex} L${cx + r - 3} ${pTop + 4} Z`;
  return (
    <g>
      {shadow && <Shadow cx={cx + 14} y={bottom + 2} rx={r + 22} />}
      {/* roof sits inside the parapet */}
      <path d={roofD} fill={U(`roof-${roof}`)} {...LINE} />
      <path d={roofD} fill={U('shingle')} />
      <path d={`M${cx - 2} ${apex + 10} L${cx - r + 10} ${pTop - 2}`} stroke="rgba(255,255,255,0.35)" strokeWidth={2.5} strokeLinecap="round" />
      <path d={`M${cx} ${apex} V${apex - 8}`} stroke="#c99a35" strokeWidth={2} />
      {flag && <Pennant x={cx} y={apex - 6} color={flagColor} />}

      {/* body + batter */}
      <rect x={cx - r} y={top} width={r * 2} height={bottom - top} fill={U('cyl')} />
      <rect x={cx - r} y={top} width={r * 2} height={bottom - top} fill={U('ashlarS')} />
      <path d={`M${cx - r} ${bottom - 34} L${cx - r - 6} ${bottom} H${cx + r + 6} L${cx + r} ${bottom - 34} Z`} fill={U('cyl')} {...LINE} />
      <rect x={cx - r} y={top} width={r * 2} height={bottom - top} fill={U('grime')} />
      <rect x={cx - r} y={top} width={r * 2} height={bottom - top - 34} fill="none" {...LINE} />
      <rect x={cx - r} y={top + (bottom - top) * 0.45} width={r * 2} height={3} fill="rgba(90,70,45,0.25)" />

      {/* corbelled parapet */}
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${cx - r + 2 + i * ((r * 2 - 8) / 5)} ${top} h6 l-1 8 h-4 z`} fill="#b7a586" {...THIN} />
      ))}
      <rect x={cx - r - 6} y={pTop} width={r * 2 + 12} height={16} fill={U('cyl')} {...LINE} />
      <rect x={cx - r - 6} y={pTop + 13} width={r * 2 + 12} height={3} fill="rgba(60,40,20,0.2)" />
      <Merlons x={cx - r - 6} w={r * 2 + 12} y={pTop + 1} count={5} h={10} />

      <Slit x={cx - r * 0.35} y={top + 30} />
      <ArchWindow x={cx - 6} y={top + 70} w={12} h={20} />
      <Slit x={cx + r * 0.3} y={top + 112} h={14} />
    </g>
  );
}

function Knight({ x, y, flip = false, tabard = '#2c4a8a' }) {
  const U = useU();
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <Shadow cx={0} y={1} rx={16} ry={4} o={0.35} />
      <g className="cs-bob">
        {/* spear */}
        <line x1={15} y1={-86} x2={15} y2={0} stroke="#6b4a2c" strokeWidth={2.4} strokeLinecap="round" />
        <path d="M12 -86 L15 -98 L18 -86 Z" fill={U('steel')} {...THIN} />
        <path className="cs-flag" d="M15 -84 L30 -80 L15 -75 Z" fill="#b3332a" />
        {/* legs */}
        <rect x={-7} y={-20} width={6} height={20} rx={2} fill={U('steel')} {...THIN} />
        <rect x={1} y={-20} width={6} height={20} rx={2} fill={U('steel')} {...THIN} />
        {/* mail + tabard */}
        <path d="M-10 -44 Q0 -48 10 -44 L11 -18 H-11 Z" fill={U('steel')} {...THIN} />
        <path d="M-8 -44 H8 L9 -16 L0 -12 L-9 -16 Z" fill={tabard} {...THIN} />
        <path d="M-8 -44 H8 L9 -16 L0 -12 L-9 -16 Z" fill={U('cloth')} />
        <path d="M0 -40 V-20 M-5 -33 H5" stroke="#e6c25a" strokeWidth={2} strokeLinecap="round" />
        <rect x={-10} y={-24} width={20} height={3} rx={1} fill="#5a3b22" />
        {/* arm holding spear */}
        <path d="M8 -42 Q16 -38 15 -30" stroke="#9aa3ae" strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* great helm */}
        <path d="M-7 -60 Q0 -64 7 -60 V-46 Q0 -44 -7 -46 Z" fill={U('steel')} {...THIN} />
        <rect x={-6} y={-55} width={12} height={2} fill="#1d1a17" />
        <path d="M0 -63 V-46" stroke="rgba(60,60,70,0.5)" strokeWidth={0.8} />
        <path d="M-1 -64 Q-7 -74 -13 -68" stroke="#e6c25a" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        {/* kite shield */}
        <path d="M-21 -42 H-7 V-30 Q-7 -20 -14 -14 Q-21 -20 -21 -30 Z" fill="#efe6d2" {...THIN} />
        <path d="M-14 -42 H-7 V-30 Q-7 -20 -14 -14 Z" fill={tabard} />
        <path d="M-17 -34 L-14 -38 L-11 -34 L-14 -30 Z" fill="#e6c25a" />
      </g>
    </g>
  );
}

function Villager({ x, y, tunic = '#7a4b8f', hair = '#4a3020', basket = false }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={1} rx={10} ry={3} fill="rgba(45,35,20,0.3)" />
      <g className="cs-bob">
        <line x1={-3} y1={-12} x2={-4} y2={0} stroke="#3d2c1c" strokeWidth={3} strokeLinecap="round" />
        <line x1={3} y1={-12} x2={4} y2={0} stroke="#3d2c1c" strokeWidth={3} strokeLinecap="round" />
        <path d="M-7 -28 Q0 -31 7 -28 L9 -10 H-9 Z" fill={tunic} {...THIN} />
        <rect x={-8} y={-18} width={16} height={2.5} fill="rgba(60,40,20,0.5)" />
        <circle cx={0} cy={-34} r={5.5} fill="#e9c6a0" {...THIN} />
        <path d="M-5.5 -35 Q0 -42 5.5 -35 Q3 -38 0 -38 Q-3 -38 -5.5 -35 Z" fill={hair} />
        {basket && (
          <g>
            <path d="M8 -20 h10 l-2 8 h-6 z" fill="#b8863f" {...THIN} />
            <circle cx={11} cy={-21} r={2} fill="#d9473a" />
            <circle cx={15} cy={-21} r={2} fill="#e8b33a" />
          </g>
        )}
      </g>
    </g>
  );
}

function House({ x, y, w = 56, roof = 'red' }) {
  const U = useU();
  return (
    <g>
      <Shadow cx={x + w / 2 + 6} y={y + 34} rx={w * 0.62} ry={5} />
      <rect x={x} y={y + 22} width={w} height={12} fill="#b9a688" {...THIN} />
      <rect x={x} y={y} width={w} height={22} fill={U('plaster')} {...THIN} />
      <path d={`M${x} ${y} V${y + 22} M${x + w / 2} ${y} V${y + 22} M${x + w} ${y} V${y + 22} M${x} ${y} L${x + w / 2} ${y + 22} M${x + w / 2} ${y} L${x + w} ${y + 22}`} stroke="#5a3d24" strokeWidth={2} />
      <path d={`M${x - 6} ${y + 2} L${x + w / 2} ${y - 22} L${x + w + 6} ${y + 2} Z`} fill={U(`roof-${roof}`)} {...LINE} />
      <path d={`M${x - 6} ${y + 2} L${x + w / 2} ${y - 22} L${x + w + 6} ${y + 2} Z`} fill={U('shingle')} />
      <rect x={x + w / 2 - 5} y={y + 22} width={10} height={12} fill={U('dark')} />
      <rect x={x + 6} y={y + 6} width={8} height={8} fill={U('window')} stroke="#5a3d24" strokeWidth={1} />
    </g>
  );
}

function Tree({ x, y, s = 1 }) {
  const U = useU();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow cx={10} y={2} rx={30} ry={6} o={0.32} />
      <path d="M-5 0 L-3 -30 H3 L5 0 Z" fill="#6b4a2c" {...THIN} />
      <circle cx={0} cy={-46} r={24} fill={U('leaf')} {...THIN} />
      <circle cx={-14} cy={-36} r={14} fill={U('leaf')} />
      <circle cx={14} cy={-34} r={13} fill={U('leaf')} />
      <circle cx={-7} cy={-56} r={9} fill="rgba(200,230,150,0.35)" />
    </g>
  );
}

function Firework({ x, y, color, delay, r = 42 }) {
  const U = useU();
  return (
    <g className="cs-firework" style={{ animationDelay: `${delay}s` }} filter={U('glow')}>
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return (
          <g key={i}>
            <line x1={x + Math.cos(a) * r * 0.3} y1={y + Math.sin(a) * r * 0.3} x2={x + Math.cos(a) * r * 0.85} y2={y + Math.sin(a) * r * 0.85} stroke={color} strokeWidth={1.4} strokeOpacity={0.6} />
            <circle cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r} r={2.4} fill={color} />
          </g>
        );
      })}
      <circle cx={x} cy={y} r={3} fill="#fffbe8" />
    </g>
  );
}

// Newly finished piece drops from above and settles into place.
function P({ id, drop, children }) {
  if (id !== drop) return <g>{children}</g>;
  return (
    <motion.g
      initial={{ opacity: 0, y: -60, scale: 0.85 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 15 }}
      style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
    >
      {children}
    </motion.g>
  );
}

/* ───────────────────────── scene ───────────────────────── */

function Scene({ built, hiddenId, dropId, scaffold, mini, pid }) {
  const U = useU();
  const set = new Set(built);
  const has = (id) => set.has(id) && id !== hiddenId;
  const nothing = built.length === 0;
  const dusk = has('fireworks');

  const roof = has('goldroof') ? 'gold' : 'red';
  const keepRoof = has('goldroof') ? 'gold' : 'slate';
  const towerFlags = has('flag');
  const royal = has('banners');
  const flagColor = royal ? '#5b3f9e' : '#b3332a';
  const showWatchtower = has('watchtower') && !has('tower-r');
  const showPalisade = has('palisade') && !has('stonewall');
  const showWoodGate = has('woodgate') && !has('biggate');
  const hasGatePath = has('woodgate') || has('biggate') || has('drawbridge');

  return (
    <>
      <Defs pid={pid} dusk={dusk} />

      {/* ── Sky ── */}
      <rect x={-600} y={-900} width={2160} height={1300} fill={U('sky')} />
      {dusk ? (
        <g>
          {Array.from({ length: 26 }, (_, i) => (
            <circle key={i} className="cs-twinkle" cx={-100 + rnd(i) * 1160} cy={-60 + rnd(i + 50) * 200} r={0.8 + rnd(i + 9) * 1.2} fill="#fff8e0" style={{ animationDelay: `${rnd(i + 3) * 2}s` }} />
          ))}
          <circle cx={150} cy={70} r={18} fill="#fff6dc" />
          <circle cx={158} cy={64} r={16} fill="#3b2f66" />
        </g>
      ) : (
        <g>
          <circle cx={150} cy={96} r={120} fill={U('sun')} />
          <circle cx={150} cy={96} r={24} fill="#fffbea" />
        </g>
      )}
      <g className="cs-cloud" opacity={0.92}>
        <path d="M60 128 Q62 104 90 106 Q100 84 130 92 Q152 76 176 96 Q206 92 208 116 Q226 120 220 132 Z" fill={U('cloud')} />
      </g>
      <g className="cs-cloud b" opacity={0.85}>
        <path d="M600 76 Q604 58 628 60 Q640 44 664 52 Q684 44 696 62 Q720 62 718 80 Z" fill={U('cloud')} />
        <path d="M790 132 Q794 118 812 120 Q822 108 840 114 Q856 110 862 124 Q878 126 874 138 Z" fill={U('cloud')} opacity={0.8} />
      </g>

      {dusk && (
        <g>
          <Firework x={190} y={170} color="#ff8fb8" delay={0} />
          <Firework x={330} y={70} color="#ffd86b" delay={0.7} r={50} />
          <Firework x={650} y={110} color="#8ef0c4" delay={1.4} />
          <Firework x={800} y={190} color="#c4a8ff" delay={2.1} r={36} />
        </g>
      )}

      {/* ── Land ── */}
      <path d="M-600 330 L-420 262 L-300 292 L-160 226 L-20 296 L110 248 L250 300 L380 262 L520 298 L660 232 L800 288 L910 250 L1050 300 L1210 244 L1560 312 V420 H-600 Z" fill={U('mtn')} opacity={0.9} />
      <path
        d={`M-620 352 ${Array.from({ length: 76 }, (_, i) => `a ${10 + rnd(i) * 6} ${10 + rnd(i) * 6} 0 0 1 ${28} 0`).join(' ')} V420 H-620 Z`}
        fill={dusk ? '#4f6248' : '#6f9160'}
        opacity={0.85}
        transform="translate(0 -14)"
      />
      <path d="M-600 372 Q-300 304 0 342 Q140 306 300 334 Q420 308 560 330 Q720 298 880 334 Q1100 306 1560 352 V560 H-600 Z" fill={U('grass')} />
      {Array.from({ length: 70 }, (_, i) => {
        const gx = -80 + rnd(i + 200) * 1120;
        const gy = 372 + rnd(i + 400) * 165;
        return (
          <path key={i} d={`M${gx} ${gy} q-2 -5 -4 -8 M${gx} ${gy} q0 -6 1 -10 M${gx} ${gy} q2 -4 5 -7`} stroke={dusk ? 'rgba(40,70,35,0.5)' : 'rgba(60,110,40,0.55)'} strokeWidth={1.2} fill="none" strokeLinecap="round" />
        );
      })}
      <ellipse cx={480} cy={404} rx={350} ry={44} fill={U('plot')} />

      {/* ── Village houses on the back hill ── */}
      {has('villagers') && (
        <P id="villagers" drop={dropId}>
          <House x={18} y={300} roof="red" />
          <House x={96} y={318} w={46} roof="slate" />
          <House x={884} y={300} roof="slate" />
          <House x={818} y={318} w={46} roof="red" />
        </P>
      )}

      {/* ── Great keep (behind the wall) ── */}
      {has('keep') && (
        <P id="keep" drop={dropId}>
          <rect x={392} y={188} width={176} height={214} fill={U('wall')} {...LINE} />
          <rect x={392} y={188} width={176} height={214} fill={U('ashlar')} />
          <rect x={392} y={188} width={176} height={214} fill={U('sideShade')} />
          {[432, 522].map((bx) => (
            <rect key={bx} x={bx} y={196} width={6} height={206} fill="rgba(255,248,230,0.35)" />
          ))}
          <rect x={386} y={176} width={188} height={14} fill={U('wall')} {...LINE} />
          <Merlons x={386} w={188} y={177} count={9} />
          {[408, 448, 500, 540].map((wx) => (
            <ArchWindow key={wx} x={wx} y={214} w={12} h={26} />
          ))}
          {/* central tower */}
          <path d="M440 98 L480 16 L520 98 Z" fill={U(`roof-${keepRoof}`)} {...LINE} />
          <path d="M440 98 L480 16 L520 98 Z" fill={U('shingle')} />
          <path d="M477 30 L452 90" stroke="rgba(255,255,255,0.35)" strokeWidth={3} strokeLinecap="round" />
          <path d="M480 16 V6" stroke="#c99a35" strokeWidth={2.2} />
          {royal && <Pennant x={480} y={6} color={flagColor} h={44} w={48} />}
          <rect x={446} y={104} width={68} height={80} fill={U('cyl')} {...LINE} />
          <rect x={446} y={104} width={68} height={80} fill={U('ashlarS')} />
          <rect x={440} y={94} width={80} height={12} fill={U('cyl')} {...LINE} />
          <Merlons x={440} w={80} y={95} count={4} h={9} small />
          <circle cx={480} cy={140} r={14} fill={U('window')} stroke="rgba(70,50,30,0.7)" strokeWidth={2.5} />
          <path d="M480 126 V154 M466 140 H494 M470 130 L490 150 M490 130 L470 150" stroke="rgba(80,50,20,0.55)" strokeWidth={1} />
          {/* corner turrets */}
          <RoundTower cx={392} r={17} top={150} roof={keepRoof} roofH={64} bottom={300} shadow={false} />
          <RoundTower cx={568} r={17} top={150} roof={keepRoof} roofH={64} bottom={300} shadow={false} />
        </P>
      )}

      {/* ── Wooden watchtower (era 1) ── */}
      {showWatchtower && (
        <P id="watchtower" drop={dropId}>
          <Shadow cx={644} y={404} rx={46} />
          <path d="M598 402 L606 266 H613 L606 402 Z" fill={U('log')} {...THIN} />
          <path d="M654 402 L647 266 H654 L662 402 Z" fill={U('log')} {...THIN} />
          <path d="M604 386 L652 300 M656 386 L608 300 M606 330 H654" stroke="#6b4428" strokeWidth={4} strokeLinecap="round" />
          {/* ladder */}
          <path d="M618 402 L624 270 M632 402 L636 270" stroke="#7a5232" strokeWidth={2.2} />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={618.5 + i * 0.66} y1={390 - i * 14} x2={632.4 + i * 0.44} y2={390 - i * 14} stroke="#7a5232" strokeWidth={2} />
          ))}
          <rect x={586} y={254} width={88} height={14} fill={U('plank')} {...LINE} />
          <path d="M590 254 V236 M606 254 V236 M654 254 V236 M670 254 V236 M588 240 H672" stroke="#6b4428" strokeWidth={2.5} strokeLinecap="round" />
          <rect x={600} y={208} width={60} height={46} fill={U('plank')} {...LINE} />
          {[612, 624, 636, 648].map((px) => (
            <line key={px} x1={px} y1={210} x2={px} y2={252} stroke="rgba(70,45,25,0.45)" strokeWidth={1} />
          ))}
          <rect x={620} y={220} width={20} height={14} fill={U('dark')} />
          <path d="M588 212 L630 172 L672 212 Z" fill={U('roof-wood')} {...LINE} />
          <path d="M588 212 L630 172 L672 212 Z" fill={U('shingle')} />
          {towerFlags && <Pennant x={630} y={172} color={flagColor} />}
        </P>
      )}

      {/* ── Stone curtain wall (era 2) ── */}
      {has('stonewall') && (
        <P id="stonewall" drop={dropId}>
          <Shadow cx={490} y={406} rx={230} ry={9} />
          <rect x={282} y={300} width={396} height={102} fill={U('wall')} />
          <rect x={282} y={300} width={396} height={102} fill={U('ashlar')} />
          <rect x={282} y={300} width={396} height={102} fill={U('grime')} />
          <rect x={282} y={300} width={396} height={102} fill="none" {...LINE} />
          <rect x={276} y={392} width={408} height={10} fill="#b4a283" {...LINE} />
          <rect x={278} y={290} width={404} height={12} fill={U('wall')} {...LINE} />
          <rect x={278} y={302} width={404} height={4} fill="rgba(60,40,20,0.2)" />
          <Merlons x={278} w={404} y={291} count={17} />
          {[330, 390, 570, 630].map((sx) => (
            <Slit key={sx} x={sx} y={326} />
          ))}
        </P>
      )}

      {/* ── Wooden palisade (era 1) ── */}
      {showPalisade && (
        <P id="palisade" drop={dropId}>
          <Shadow cx={490} y={406} rx={210} ry={8} />
          {Array.from({ length: 19 }, (_, i) => {
            const lx = 290 + i * 20;
            const top = 316 + Math.round(rnd(i + 70) * 12);
            return (
              <g key={i}>
                <path d={`M${lx} 402 V${top + 12} L${lx + 10} ${top} L${lx + 20} ${top + 12} V402 Z`} fill={U('log')} {...LINE} />
                <path d={`M${lx + 4} ${top + 16} V398`} stroke="rgba(255,235,200,0.25)" strokeWidth={2} />
                <path d={`M${lx + 13} ${top + 24} v10 M${lx + 15} ${top + 50} v14`} stroke="rgba(50,30,15,0.35)" strokeWidth={1} />
              </g>
            );
          })}
          <rect x={286} y={340} width={388} height={5} fill="#5b3a20" opacity={0.85} />
          <rect x={286} y={378} width={388} height={5} fill="#5b3a20" opacity={0.85} />
        </P>
      )}

      {/* ── Stone towers (era 2) ── */}
      {has('tower-l') && (
        <P id="tower-l" drop={dropId}>
          <RoundTower cx={265} r={36} top={232} roof={roof} flag={towerFlags} flagColor={flagColor} />
        </P>
      )}
      {has('tower-r') && (
        <P id="tower-r" drop={dropId}>
          <RoundTower cx={695} r={36} top={232} roof={roof} flag={towerFlags} flagColor={flagColor} />
        </P>
      )}

      {/* ── Gatehouse (era 2) ── */}
      {has('biggate') && (
        <P id="biggate" drop={dropId}>
          <Shadow cx={492} y={406} rx={80} ry={8} />
          <rect x={428} y={244} width={104} height={158} fill={U('wall')} />
          <rect x={428} y={244} width={104} height={158} fill={U('ashlar')} />
          <rect x={428} y={244} width={104} height={158} fill={U('grime')} />
          <rect x={428} y={244} width={104} height={158} fill="none" {...LINE} />
          <rect x={424} y={234} width={112} height={12} fill={U('wall')} {...LINE} />
          <Merlons x={424} w={112} y={235} count={5} />
          {/* voussoirs + opening */}
          <path d="M448 402 V350 Q448 314 480 298 Q512 314 512 350 V402" fill="#d8c8a8" {...LINE} />
          <path d="M456 402 V352 Q456 322 480 308 Q504 322 504 352 V402 Z" fill={U('dark')} />
          {/* portcullis, half raised */}
          <g stroke={U('iron')} strokeWidth={2.6}>
            {[462, 470, 478, 486, 494, 500].map((gx) => (
              <line key={gx} x1={gx} y1={314} x2={gx} y2={368} stroke="#3a342e" />
            ))}
            {[326, 342, 358].map((gy) => (
              <line key={gy} x1={458} y1={gy} x2={502} y2={gy} stroke="#3a342e" />
            ))}
          </g>
          {[462, 470, 478, 486, 494, 500].map((gx) => (
            <path key={gx} d={`M${gx - 2} 368 L${gx} 375 L${gx + 2} 368 Z`} fill="#3a342e" />
          ))}
          {/* coat of arms */}
          <path d="M468 260 H492 V274 Q492 286 480 292 Q468 286 468 274 Z" fill="#efe6d2" {...LINE} />
          <path d="M480 260 H492 V274 Q492 286 480 292 Z" fill={royal ? '#5b3f9e' : '#2c4a8a'} />
          <path d="M468 260 H480 V292 Q468 286 468 274 Z" fill={royal ? '#e6c25a' : '#b3332a'} />
          <path d="M474 270 L477 265 L480 269 L483 265 L486 270 L485 274 H475 Z" fill="#fff4cc" {...THIN} />
          {/* flanking turrets */}
          <RoundTower cx={428} r={14} top={262} roof={roof} roofH={48} shadow={false} />
          <RoundTower cx={532} r={14} top={262} roof={roof} roofH={48} shadow={false} />
        </P>
      )}

      {/* ── Wooden gate (era 1) ── */}
      {showWoodGate && (
        <P id="woodgate" drop={dropId}>
          <rect x={446} y={326} width={10} height={76} fill={U('log')} {...LINE} />
          <rect x={504} y={326} width={10} height={76} fill={U('log')} {...LINE} />
          <path d="M436 330 L480 306 L524 330 Z" fill={U('roof-wood')} {...LINE} />
          <path d="M436 330 L480 306 L524 330 Z" fill={U('shingle')} />
          <rect x={440} y={328} width={80} height={8} fill="#6b4428" {...LINE} />
          <rect x={456} y={338} width={48} height={64} fill={U('plank')} {...LINE} />
          {[464, 472, 480, 488, 496].map((px) => (
            <line key={px} x1={px} y1={339} x2={px} y2={401} stroke="rgba(60,38,20,0.5)" strokeWidth={1} />
          ))}
          <rect x={456} y={350} width={48} height={4} fill="#3a342e" />
          <rect x={456} y={384} width={48} height={4} fill="#3a342e" />
          <circle cx={485} cy={370} r={3} fill="none" stroke="#c99a35" strokeWidth={1.6} />
          <circle cx={475} cy={370} r={3} fill="none" stroke="#c99a35" strokeWidth={1.6} />
        </P>
      )}

      {/* ── Royal banners on the wall ── */}
      {royal && (
        <P id="banners" drop={dropId}>
          {[314, 374, 564, 624].map((bx) => (
            <g key={bx}>
              <rect x={bx - 3} y={300} width={32} height={3} rx={1.5} fill="#5a3b22" />
              <path d={`M${bx} 302 H${bx + 26} V356 L${bx + 13} 346 L${bx} 356 Z`} fill="#5b3f9e" {...LINE} />
              <path d={`M${bx} 302 H${bx + 26} V356 L${bx + 13} 346 L${bx} 356 Z`} fill={U('cloth')} />
              <path d={`M${bx + 3} 305 H${bx + 23} V352 L${bx + 13} 343 L${bx + 3} 352 Z`} fill="none" stroke="#e6c25a" strokeWidth={1.2} />
              <path d={`M${bx + 6} 326 L${bx + 7} 315 L${bx + 10} 321 L${bx + 13} 312 L${bx + 16} 321 L${bx + 19} 315 L${bx + 20} 326 Z`} fill="#e6c25a" />
              <circle cx={bx + 13} cy={334} r={2.4} fill="#e6c25a" />
            </g>
          ))}
        </P>
      )}

      {/* ── Smithy ── */}
      {has('smithy') && (
        <P id="smithy" drop={dropId}>
          <Shadow cx={140} y={406} rx={86} ry={7} />
          <rect x={164} y={284} width={22} height={44} fill={U('cyl')} {...LINE} />
          <rect x={164} y={284} width={22} height={44} fill={U('ashlarS')} />
          <rect x={161} y={280} width={28} height={6} fill="#b7a586" {...THIN} />
          <circle className="cs-smoke" cx={175} cy={272} r={9} fill="#d9d6d0" />
          <circle className="cs-smoke b" cx={175} cy={272} r={9} fill="#d9d6d0" />
          <rect x={64} y={380} width={132} height={22} fill={U('wall')} {...LINE} />
          <rect x={64} y={380} width={132} height={22} fill={U('ashlarS')} />
          <rect x={64} y={346} width={132} height={34} fill={U('plaster')} {...LINE} />
          <path d="M64 346 V380 M98 346 V380 M162 346 V380 M196 346 V380 M64 346 L98 380 M162 346 L196 380 M64 363 H98 M162 363 H196" stroke="#5a3d24" strokeWidth={2.4} />
          <path d="M52 350 L130 300 L208 350 Z" fill={U('roof-red')} {...LINE} />
          <path d="M52 350 L130 300 L208 350 Z" fill={U('shingle')} />
          <path d="M106 402 V372 Q106 360 122 358 H138 Q154 360 154 372 V402 Z" fill={U('dark')} {...LINE} />
          <ellipse cx={130} cy={392} rx={20} ry={10} fill="#ff9a3c" filter={U('glow')} opacity={0.9} />
          <ellipse cx={130} cy={392} rx={9} ry={5} fill="#ffe08a" />
          {/* anvil */}
          <path d="M204 402 h12 v-8 h8 q-2 -6 -10 -6 h-22 q2 6 12 6 z" fill="#3a3632" {...THIN} />
          <circle cx={80} cy={336} r={0} />
          <path d="M84 356 a6 6 0 1 1 12 0" stroke="#3a3632" strokeWidth={2.5} fill="none" />
        </P>
      )}

      {/* ── Stable ── */}
      {has('stable') && (
        <P id="stable" drop={dropId}>
          <Shadow cx={840} y={406} rx={88} ry={7} />
          <rect x={766} y={348} width={132} height={54} fill={U('plank')} {...LINE} />
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1={778 + i * 11} y1={350} x2={778 + i * 11} y2={401} stroke="rgba(60,38,20,0.4)" strokeWidth={1} />
          ))}
          <path d="M752 354 L832 300 L912 354 Q832 348 752 354 Z" fill={U('thatch')} {...LINE} />
          <path d="M752 354 L832 300 L912 354 Q832 348 752 354 Z" fill={U('thatchTex')} />
          <rect x={800} y={362} width={50} height={40} fill={U('dark')} {...LINE} />
          {/* horse looking out */}
          <path d="M812 402 V384 Q812 366 828 362 Q838 358 846 366 L850 376 Q846 380 840 376 L834 374 Q830 386 832 402 Z" fill="#8b5a33" {...THIN} />
          <path d="M828 362 Q822 368 818 380 Q814 388 814 398 L812 398 Q812 378 822 364 Z" fill="#3b2617" />
          <circle cx={838} cy={368} r={1.6} fill="#1a120c" />
          <path d="M832 362 L834 354 L838 362" fill="#8b5a33" {...THIN} />
          <rect x={798} y={376} width={54} height={4} fill="#6b4428" />
          <rect x={864} y={384} width={30} height={18} rx={6} fill="#d8b25e" {...THIN} />
          <path d="M870 388 h18 M868 394 h22 M870 399 h18" stroke="rgba(120,85,30,0.6)" strokeWidth={1} />
        </P>
      )}

      {/* ── Moat ── */}
      {has('moat') && (
        <P id="moat" drop={dropId}>
          <path d="M206 408 H754 Q792 427 754 448 H206 Q168 427 206 408 Z" fill="#a8977a" />
          <path d="M212 411 H748 Q780 427 748 445 H212 Q180 427 212 411 Z" fill={U('water')} />
          {/* soft reflections of the towers and wall */}
          {has('tower-l') && <rect x={240} y={413} width={50} height={28} fill="rgba(240,230,210,0.18)" />}
          {has('tower-r') && <rect x={670} y={413} width={50} height={28} fill="rgba(240,230,210,0.18)" />}
          {has('stonewall') && <rect x={290} y={413} width={380} height={14} fill="rgba(240,230,210,0.12)" />}
          <path className="cs-ripple" d="M230 424 H730" stroke="rgba(255,255,255,0.45)" strokeWidth={1.6} strokeDasharray="18 42" strokeLinecap="round" />
          <path className="cs-ripple" d="M250 436 H712" stroke="rgba(255,255,255,0.3)" strokeWidth={1.2} strokeDasharray="10 50" strokeLinecap="round" style={{ animationDuration: '4.2s' }} />
        </P>
      )}

      {/* ── Path to the gate ── */}
      {hasGatePath && (
        <g>
          <path d="M458 448 H502 L540 560 H420 Z" fill="#cfb48a" />
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse key={i} cx={452 + rnd(i + 900) * 56} cy={460 + i * 8} rx={3 + rnd(i + 30) * 2} ry={1.6} fill="rgba(140,110,70,0.45)" />
          ))}
        </g>
      )}

      {/* ── Drawbridge ── */}
      {has('drawbridge') && (
        <P id="drawbridge" drop={dropId}>
          <path d="M454 400 H506 L512 452 H448 Z" fill={U('plank')} {...LINE} />
          {[410, 420, 430, 440].map((py, i) => (
            <line key={py} x1={453 - i * 1.2} y1={py} x2={507 + i * 1.2} y2={py} stroke="rgba(60,38,20,0.55)" strokeWidth={1} />
          ))}
          <path d="M458 402 L455 450 M502 402 L505 450" stroke="#3a342e" strokeWidth={2.5} />
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i}>
              <circle cx={451 - i * 0.2} cy={446 - i * 9.4} r={2} fill="none" stroke="#4a443d" strokeWidth={1.3} />
              <circle cx={509 + i * 0.2} cy={446 - i * 9.4} r={2} fill="none" stroke="#4a443d" strokeWidth={1.3} />
            </g>
          ))}
        </P>
      )}

      {/* ── Campfire ── */}
      {has('campfire') && (
        <P id="campfire" drop={dropId}>
          <ellipse cx={170} cy={456} rx={60} ry={18} fill={U('fireGlow')} />
          {Array.from({ length: 9 }, (_, i) => {
            const a = (i / 9) * Math.PI * 2;
            return <ellipse key={i} cx={170 + Math.cos(a) * 24} cy={456 + Math.sin(a) * 8} rx={6} ry={4} fill="#9d958a" {...THIN} />;
          })}
          <path d="M150 460 L190 446 M150 446 L190 460" stroke="#5a3b22" strokeWidth={7} strokeLinecap="round" />
          <g filter={U('glow')}>
            <path className="cs-flame" d="M170 452 C154 444 158 426 166 414 C168 426 175 425 174 412 C188 424 189 444 170 452 Z" fill={U('flame')} />
            <path className="cs-flame" d="M170 450 C164 445 165 436 170 428 C175 437 177 444 170 450 Z" fill="#fff0a6" style={{ animationDelay: '-0.15s' }} />
          </g>
          {[0, 0.5, 1.1].map((d, i) => (
            <circle key={d} className="cs-spark" cx={166 + i * 4} cy={420} r={1.3} fill="#ffd27a" style={{ animationDelay: `${d}s` }} />
          ))}
        </P>
      )}

      {/* ── Garden ── */}
      {has('garden') && (
        <P id="garden" drop={dropId}>
          {[
            [30, 386],
            [574, 932],
          ].map(([x0, x1]) => (
            <g key={x0}>
              <path d={`M${x0} 534 Q${x0} 506 ${x0 + 20} 506 H${x1 - 20} Q${x1} 506 ${x1} 534 Z`} fill={U('hedge')} {...THIN} />
              {Array.from({ length: Math.floor((x1 - x0) / 14) }, (_, i) => (
                <circle key={i} cx={x0 + 10 + i * 14 + rnd(i + x0) * 6} cy={512 + rnd(i + x0 + 5) * 12} r={2.6} fill={['#f2a7c3', '#fff3d6', '#f4cf5c', '#d9534f'][i % 4]} />
              ))}
            </g>
          ))}
          <Tree x={256} y={494} />
          <Tree x={706} y={494} s={0.95} />
        </P>
      )}

      {/* ── Fountain ── */}
      {has('fountain') && (
        <P id="fountain" drop={dropId}>
          <Shadow cx={486} y={516} rx={56} ry={7} />
          <path d="M428 504 Q428 520 480 522 Q532 520 532 504 Z" fill={U('cyl')} {...LINE} />
          <ellipse cx={480} cy={504} rx={52} ry={10} fill="#d8c8a8" {...LINE} />
          <ellipse cx={480} cy={504} rx={44} ry={7} fill={U('water')} />
          <path d="M474 504 V478 H486 V504 Z" fill={U('cyl')} {...THIN} />
          <path d="M462 478 Q480 486 498 478 Q498 472 480 472 Q462 472 462 478 Z" fill={U('cyl')} {...THIN} />
          <g className="cs-jet">
            <path d="M480 472 C480 452 466 448 458 470 M480 472 C480 452 494 448 502 470 M480 472 V446" fill="none" stroke="rgba(190,230,250,0.9)" strokeWidth={2.4} strokeLinecap="round" />
            <circle cx={480} cy={444} r={2.4} fill="rgba(220,245,255,0.95)" />
          </g>
        </P>
      )}

      {/* ── Knights & villagers ── */}
      {has('knights') && (
        <P id="knights" drop={dropId}>
          <Knight x={414} y={478} />
          <Knight x={546} y={478} flip />
        </P>
      )}
      {has('villagers') && (
        <g>
          <Villager x={70} y={482} tunic="#7a4b8f" basket />
          <Villager x={900} y={480} tunic="#3f7a6a" hair="#2a1d14" />
          <Villager x={872} y={496} tunic="#b0573a" hair="#8a5a2a" />
        </g>
      )}

      {/* ── Empty land: survey stakes and a sign ── */}
      {nothing && (
        <g>
          <path d="M300 392 L660 392 L700 420 L260 420 Z" fill="none" stroke="rgba(250,245,230,0.85)" strokeWidth={1.4} strokeDasharray="6 5" />
          {[
            [300, 392],
            [660, 392],
            [700, 420],
            [260, 420],
          ].map(([sx, sy]) => (
            <g key={sx}>
              <rect x={sx - 2} y={sy - 18} width={4} height={20} fill="#8f643c" />
              <path d={`M${sx + 2} ${sy - 18} l8 3 l-8 3 z`} fill="#c8432f" />
            </g>
          ))}
          {!mini && (
            <g>
              <Shadow cx={490} y={404} rx={40} ry={5} />
              <rect x={476} y={350} width={8} height={54} fill={U('log')} {...THIN} />
              <rect x={384} y={318} width={192} height={42} rx={4} fill={U('plank')} {...LINE} />
              <path d="M388 330 H572 M388 346 H572" stroke="rgba(60,38,20,0.25)" strokeWidth={1} />
              <text x={480} y={346} fontSize={20} textAnchor="middle" fill="#fff4dc" stroke="#4a2e16" strokeWidth={0.6} style={{ fontFamily: 'Jua, Pretendard, sans-serif' }}>
                여기에 성을 지어요
              </text>
            </g>
          )}
        </g>
      )}

      {/* ── Scaffolding while a piece is being built ── */}
      {scaffold && !mini && (
        <g>
          {[-34, 0, 34].map((dx, i) => (
            <circle key={dx} className="cs-dust" cx={scaffold.x + dx} cy={scaffold.y + 36} r={16} fill="#e9e1d2" filter={U('blurS')} style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
          <g strokeLinecap="round">
            <line x1={scaffold.x - 54} y1={scaffold.y + 44} x2={scaffold.x - 54} y2={scaffold.y - 72} stroke="#8f643c" strokeWidth={5} />
            <line x1={scaffold.x + 54} y1={scaffold.y + 44} x2={scaffold.x + 54} y2={scaffold.y - 72} stroke="#8f643c" strokeWidth={5} />
            <line x1={scaffold.x - 64} y1={scaffold.y - 50} x2={scaffold.x + 64} y2={scaffold.y - 50} stroke="#a9784a" strokeWidth={6} />
            <line x1={scaffold.x - 64} y1={scaffold.y + 2} x2={scaffold.x + 64} y2={scaffold.y + 2} stroke="#a9784a" strokeWidth={6} />
            <line x1={scaffold.x - 54} y1={scaffold.y + 2} x2={scaffold.x + 54} y2={scaffold.y - 50} stroke="#6b4428" strokeWidth={3} />
            {[-54, 54].map((dx) => (
              <g key={dx} stroke="#d9c08a" strokeWidth={1.6}>
                <line x1={scaffold.x + dx - 4} y1={scaffold.y - 54} x2={scaffold.x + dx + 4} y2={scaffold.y - 46} />
                <line x1={scaffold.x + dx - 4} y1={scaffold.y - 2} x2={scaffold.x + dx + 4} y2={scaffold.y + 6} />
              </g>
            ))}
          </g>
          <g className="cs-hammer">
            <line x1={scaffold.x - 4} y1={scaffold.y - 60} x2={scaffold.x + 22} y2={scaffold.y - 86} stroke="#8f643c" strokeWidth={4} strokeLinecap="round" />
            <rect x={scaffold.x - 14} y={scaffold.y - 72} width={20} height={11} rx={2} fill={U('steel')} {...THIN} transform={`rotate(-45 ${scaffold.x - 4} ${scaffold.y - 66})`} />
          </g>
        </g>
      )}
    </>
  );
}

const CastleScene = forwardRef(function CastleScene(
  {
    built = [],
    hiddenId = null,
    dropId = null,
    scaffold = null,
    mini = false,
    className = '',
    viewBox = '0 0 960 540',
    align = 'xMidYMax meet',
  },
  ref,
) {
  const pid = `cs${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      preserveAspectRatio={align}
      className={className}
      style={{ overflow: 'visible' }}
      role="img"
      aria-label="내 성"
    >
      <style>{STYLE}</style>
      <IdCtx.Provider value={pid}>
        <Scene built={built} hiddenId={hiddenId} dropId={dropId} scaffold={scaffold} mini={mini} pid={pid} />
      </IdCtx.Provider>
    </svg>
  );
});

export default CastleScene;
