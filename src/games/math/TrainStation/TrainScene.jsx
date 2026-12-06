import { AnimatePresence, motion } from 'framer-motion';
import { existingAssets } from 'virtual:asset-manifest';
import AssetImage from '../../../components/AssetImage';
import { PIECE_STYLES, formatLength } from './trainEngine';

// Scene is drawn in a 1000 x 270 viewBox, anchored to the bottom (track always visible).
const GROUND_Y = 200;
const GAP_X0 = 505;
const GAP_X1 = 845;
const GAP_W = GAP_X1 - GAP_X0;

const CAR_COLORS = [
  ['#049CD8', '#0369A1'],
  ['#22B14C', '#15803D'],
  ['#7C3AED', '#5B21B6'],
  ['#F97316', '#C2410C'],
  ['#0EA5E9', '#0369A1'],
];

const BG_ASSET = 'backgrounds/train_station.png';
const hasBgArt = ['webp', 'png', 'jpg'].some((ext) =>
  existingAssets.has(BG_ASSET.replace(/\.png$/, `.${ext}`)),
);

function Wheel({ cx, cy, r, spinning, speed = 0.5 }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
      <g
        style={{
          transformBox: 'fill-box',
          transformOrigin: 'center',
          animation: spinning ? `train-wheel-spin ${speed}s linear infinite` : 'none',
        }}
      >
        <circle cx={cx} cy={cy} r={r - 4} fill="#475569" />
        {[0, 45, 90, 135].map((a) => (
          <line
            key={a}
            x1={cx - (r - 5) * Math.cos((a * Math.PI) / 180)}
            y1={cy - (r - 5) * Math.sin((a * Math.PI) / 180)}
            x2={cx + (r - 5) * Math.cos((a * Math.PI) / 180)}
            y2={cy + (r - 5) * Math.sin((a * Math.PI) / 180)}
            stroke="#CBD5E1"
            strokeWidth="2.5"
          />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={r * 0.28} fill="#FBD000" stroke="#0f172a" strokeWidth="2" />
    </g>
  );
}

function SteamPuffs({ x, y, intense }) {
  const count = intense ? 6 : 3;
  return (
    <g pointerEvents="none">
      {Array.from({ length: count }).map((_, i) => (
        <motion.circle
          key={`${intense}-${i}`}
          cx={x}
          cy={y}
          r={9}
          fill="white"
          stroke="#cbd5e1"
          strokeWidth="2"
          initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
          animate={{
            opacity: [0, 0.95, 0],
            scale: [0.4, 1.6, 2.6],
            x: [0, -14 - i * 6, -40 - i * 12],
            y: [0, -34, -78],
          }}
          transition={{
            duration: intense ? 1.1 : 2.2,
            repeat: Infinity,
            delay: i * (intense ? 0.18 : 0.7),
            ease: 'easeOut',
          }}
        />
      ))}
    </g>
  );
}

/** Side-view steam train facing right, about 390 x 110 units, wheels on y = 0. */
function Train({ index, spinning, intenseSteam }) {
  const [carA, carADark] = CAR_COLORS[index % CAR_COLORS.length];
  const [carB, carBDark] = CAR_COLORS[(index + 2) % CAR_COLORS.length];
  const wheelSpeed = intenseSteam ? 0.28 : 0.55;

  const Car = ({ x, color, dark, label }) => (
    <g>
      <rect x={x} y={-82} width={118} height={68} rx={12} fill={color} stroke="#0f172a" strokeWidth="4" />
      <rect x={x + 6} y={-78} width={106} height={12} rx={6} fill="white" opacity="0.28" />
      <rect x={x} y={-30} width={118} height={9} fill="#FBD000" stroke="#0f172a" strokeWidth="2.5" />
      {[0, 1, 2].map((w) => (
        <g key={w}>
          <rect x={x + 10 + w * 35} y={-66} width={27} height={24} rx={6} fill="#E0F2FE" stroke="#0f172a" strokeWidth="3" />
          <circle cx={x + 23.5 + w * 35} cy={-50} r={6} fill={dark} opacity="0.75" />
          <rect x={x + 13 + w * 35} y={-63} width={9} height={6} rx={2} fill="white" opacity="0.9" />
        </g>
      ))}
      <rect x={x - 4} y={-92} width={126} height={12} rx={6} fill={dark} stroke="#0f172a" strokeWidth="3" />
      <text x={x + 59} y={-16} textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">
        {label}
      </text>
      <rect x={x + 8} y={-16} width={102} height={6} fill="#1e293b" />
      <Wheel cx={x + 26} cy={-4} r={12} spinning={spinning} speed={wheelSpeed} />
      <Wheel cx={x + 92} cy={-4} r={12} spinning={spinning} speed={wheelSpeed} />
    </g>
  );

  return (
    <g>
      {/* Couplers */}
      <rect x={116} y={-26} width={16} height={7} fill="#0f172a" />
      <rect x={250} y={-26} width={16} height={7} fill="#0f172a" />

      <Car x={0} color={carB} dark={carBDark} label={`${index + 1}호차`} />
      <Car x={134} color={carA} dark={carADark} label="HERO" />

      {/* Locomotive */}
      <g>
        {/* Cab */}
        <rect x={262} y={-104} width={56} height={90} rx={8} fill="#E52521" stroke="#0f172a" strokeWidth="4" />
        <rect x={256} y={-114} width={68} height={14} rx={6} fill="#0f172a" />
        <rect x={273} y={-92} width={34} height={28} rx={6} fill="#E0F2FE" stroke="#0f172a" strokeWidth="3" />
        <rect x={276} y={-89} width={12} height={8} rx={2} fill="white" opacity="0.9" />
        {/* Hero star emblem */}
        <path
          d="M290 -56 l4.7 9.5 10.5 1.5 -7.6 7.4 1.8 10.4 -9.4 -4.9 -9.4 4.9 1.8 -10.4 -7.6 -7.4 10.5 -1.5z"
          fill="#FBD000"
          stroke="#0f172a"
          strokeWidth="2.5"
        />
        {/* Boiler */}
        <rect x={314} y={-70} width={66} height={54} rx={14} fill="#1e293b" stroke="#0f172a" strokeWidth="4" />
        <rect x={320} y={-66} width={56} height={9} rx={4} fill="white" opacity="0.18" />
        {[330, 352].map((bx) => (
          <rect key={bx} x={bx} y={-70} width={7} height={54} fill="#FBD000" stroke="#0f172a" strokeWidth="2" />
        ))}
        {/* Chimney */}
        <rect x={340} y={-100} width={18} height={32} fill="#334155" stroke="#0f172a" strokeWidth="3.5" />
        <rect x={334} y={-108} width={30} height={10} rx={3} fill="#E52521" stroke="#0f172a" strokeWidth="3" />
        {/* Dome */}
        <path d="M318 -70 q10 -18 20 0z" fill="#FBD000" stroke="#0f172a" strokeWidth="3" />
        {/* Headlight */}
        <circle cx={384} cy={-56} r={9} fill="#FEF08A" stroke="#0f172a" strokeWidth="3" />
        <motion.path
          d="M392 -62 L470 -82 L470 -30 L392 -50 Z"
          fill="#FEF9C3"
          animate={{ opacity: [0.25, 0.5, 0.25] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
        {/* Cow-catcher */}
        <path d="M376 -16 L402 0 L370 0 Z" fill="#FBD000" stroke="#0f172a" strokeWidth="3" />
        <rect x={262} y={-16} width={118} height={7} fill="#0f172a" />
        <Wheel cx={288} cy={-8} r={17} spinning={spinning} speed={wheelSpeed} />
        <Wheel cx={330} cy={-8} r={17} spinning={spinning} speed={wheelSpeed} />
        <Wheel cx={366} cy={-4} r={11} spinning={spinning} speed={wheelSpeed} />
        {/* Connecting rod */}
        <motion.line
          x1={288}
          y1={-8}
          x2={330}
          y2={-8}
          stroke="#E2E8F0"
          strokeWidth="5"
          strokeLinecap="round"
          animate={spinning ? { y: [-6, 0, 6, 0, -6] } : { y: 0 }}
          transition={{ duration: wheelSpeed, repeat: spinning ? Infinity : 0, ease: 'linear' }}
        />
        <SteamPuffs x={349} y={-110} intense={intenseSteam} />
      </g>
    </g>
  );
}

/**
 * @param phase 'arriving' | 'clock' | 'bridge' | 'departing' | 'idle'
 */
export default function TrainScene({
  phase,
  trainIndex,
  boardTime,
  boardSub,
  gapCm,
  displayMode,
  placed,
  bridgeDone,
  onRemovePiece,
  removable,
}) {
  const moving = phase === 'arriving' || phase === 'departing';
  const placedTotal = placed.reduce((s, p) => s + p.len, 0);
  const unitPx = gapCm ? GAP_W / gapCm : 0;

  // Ruler ticks every 10cm (5cm for odd gaps)
  const tickStep = gapCm % 10 === 0 ? 10 : 5;
  const ticks = gapCm ? Array.from({ length: Math.floor(gapCm / tickStep) + 1 }, (_, i) => i * tickStep) : [];

  let offset = 0;
  const pieces = placed.map((p) => {
    const piece = { ...p, x: GAP_X0 + offset * unitPx, w: p.len * unitPx };
    offset += p.len;
    return piece;
  });

  return (
    <div className="relative w-full h-full overflow-hidden rounded-3xl border-[4px] border-slate-900 shadow-[0_6px_0_#0f172a] bg-gradient-to-b from-[#38A3FF] via-[#7DD3FC] to-[#E0F2FE]">
      {hasBgArt && (
        <AssetImage
          src={BG_ASSET}
          variant="background"
          label="기차역 배경"
          className="absolute inset-0 w-full h-full object-cover object-bottom"
        />
      )}

      <svg viewBox="0 0 1000 270" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 w-full h-full">
        <defs>
          <linearGradient id="ts-cliff" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B45309" />
            <stop offset="1" stopColor="#78350F" />
          </linearGradient>
          <linearGradient id="ts-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#38BDF8" />
            <stop offset="1" stopColor="#0369A1" />
          </linearGradient>
          <linearGradient id="ts-roof" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FF6A66" />
            <stop offset="1" stopColor="#C81915" />
          </linearGradient>
        </defs>

        {!hasBgArt && (
          <g>
            {/* Sun & drifting clouds */}
            <circle cx="900" cy="38" r="26" fill="#FDE047" stroke="#F59E0B" strokeWidth="4" />
            {[
              { x: 120, y: 34, s: 1, d: 38 },
              { x: 520, y: 22, s: 0.8, d: 46 },
              { x: 760, y: 58, s: 0.65, d: 30 },
            ].map((c, i) => (
              <motion.g
                key={i}
                animate={{ x: [0, 60, 0] }}
                transition={{ duration: c.d, repeat: Infinity, ease: 'easeInOut' }}
              >
                <g transform={`translate(${c.x} ${c.y}) scale(${c.s})`}>
                  <ellipse cx="0" cy="10" rx="48" ry="16" fill="white" />
                  <circle cx="-18" cy="2" r="18" fill="white" />
                  <circle cx="12" cy="-4" r="22" fill="white" />
                </g>
              </motion.g>
            ))}
            {/* Mountains */}
            <path d="M0 200 L90 110 L170 165 L260 90 L380 190 L470 120 L560 200 Z" fill="#86EFAC" opacity="0.9" />
            <path d="M420 200 L540 100 L640 170 L740 85 L860 180 L940 120 L1000 160 L1000 200 Z" fill="#4ADE80" opacity="0.85" />
            <path d="M255 92 L260 90 L282 112 L268 108 L258 118 L246 104 Z" fill="white" opacity="0.9" />
            <path d="M735 88 L740 85 L762 106 L748 103 L738 112 L726 99 Z" fill="white" opacity="0.9" />
          </g>
        )}

        {/* River in the gap */}
        <rect x={GAP_X0 - 5} y="226" width={GAP_W + 10} height="50" fill="url(#ts-water)" />
        {[0, 1, 2].map((i) => (
          <motion.path
            key={i}
            d={`M${GAP_X0} ${238 + i * 11} q 20 -6 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0`}
            fill="none"
            stroke="white"
            strokeOpacity="0.55"
            strokeWidth="3"
            strokeLinecap="round"
            animate={{ x: [0, -40] }}
            transition={{ duration: 2 + i * 0.6, repeat: Infinity, ease: 'linear' }}
          />
        ))}

        {/* Left cliff + platform */}
        <path d={`M0 ${GROUND_Y} H${GAP_X0} V270 H0 Z`} fill="url(#ts-cliff)" stroke="#0f172a" strokeWidth="4" />
        <rect x="0" y={GROUND_Y - 2} width={GAP_X0} height="12" fill="#22C55E" stroke="#0f172a" strokeWidth="3" />
        {/* Right cliff */}
        <path d={`M${GAP_X1} ${GROUND_Y} H1000 V270 H${GAP_X1} Z`} fill="url(#ts-cliff)" stroke="#0f172a" strokeWidth="4" />
        <rect x={GAP_X1} y={GROUND_Y - 2} width={1000 - GAP_X1} height="12" fill="#22C55E" stroke="#0f172a" strokeWidth="3" />

        {/* Station roof & pillars */}
        {[40, 200, 360].map((px) => (
          <rect key={px} x={px} y="70" width="10" height={GROUND_Y - 70} fill="#475569" stroke="#0f172a" strokeWidth="2.5" />
        ))}
        <path d="M18 72 L30 50 H392 L404 72 Z" fill="url(#ts-roof)" stroke="#0f172a" strokeWidth="4" />
        <rect x="18" y="70" width="386" height="8" fill="#FBD000" stroke="#0f172a" strokeWidth="2.5" />

        {/* Track on both cliffs */}
        <rect x="0" y={GROUND_Y - 6} width={GAP_X0} height="6" fill="#64748b" stroke="#0f172a" strokeWidth="2" />
        <rect x={GAP_X1} y={GROUND_Y - 6} width={1000 - GAP_X1} height="6" fill="#64748b" stroke="#0f172a" strokeWidth="2" />

        {/* Bridge pillars */}
        <rect x={GAP_X0 - 4} y={GROUND_Y + 4} width="16" height="70" fill="#94A3B8" stroke="#0f172a" strokeWidth="3" />
        <rect x={GAP_X1 - 12} y={GROUND_Y + 4} width="16" height="70" fill="#94A3B8" stroke="#0f172a" strokeWidth="3" />

        {/* Ruler showing the gap length */}
        {gapCm > 0 && (
          <g>
            <rect x={GAP_X0} y="150" width={GAP_W} height="22" rx="4" fill="#FEF3C7" stroke="#0f172a" strokeWidth="3" />
            {ticks.map((t) => {
              const tx = GAP_X0 + t * unitPx;
              const major = t % 50 === 0;
              return (
                <line
                  key={t}
                  x1={tx}
                  y1="150"
                  x2={tx}
                  y2={major ? 166 : 158}
                  stroke="#0f172a"
                  strokeWidth={major ? 2.5 : 1.5}
                />
              );
            })}
            {ticks
              .filter((t) => t % 50 === 0 && t > 0 && t < gapCm)
              .map((t) => (
                <text key={`l${t}`} x={GAP_X0 + t * unitPx} y="181" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0f172a">
                  {t}
                </text>
              ))}
            <g>
              <rect x={GAP_X0 + GAP_W / 2 - 62} y="118" width="124" height="26" rx="13" fill={bridgeDone ? '#22B14C' : '#E52521'} stroke="#0f172a" strokeWidth="3" />
              <text x={GAP_X0 + GAP_W / 2} y="136" textAnchor="middle" fontSize="15" fontWeight="900" fill="white">
                {bridgeDone ? '다리 완성!' : `↔ ${formatLength(gapCm, displayMode)}`}
              </text>
            </g>
          </g>
        )}

        {/* Rail pieces laid in the gap */}
        <AnimatePresence>
          {pieces.map((p) => {
            const style = PIECE_STYLES[p.len] || PIECE_STYLES[10];
            return (
              <motion.g
                key={p.id}
                initial={{ y: -90, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 60, opacity: 0, rotate: 12 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                onClick={() => removable && onRemovePiece?.(p.id)}
                style={{ cursor: removable ? 'pointer' : 'default' }}
              >
                <rect x={p.x} y={GROUND_Y - 6} width={p.w} height="18" fill={style.color} stroke="#0f172a" strokeWidth="3" />
                <rect x={p.x} y={GROUND_Y - 6} width={p.w} height="5" fill="#64748b" stroke="#0f172a" strokeWidth="1.5" />
                {p.w > 26 && (
                  <text x={p.x + p.w / 2} y={GROUND_Y + 9} textAnchor="middle" fontSize="10" fontWeight="900" fill="#0f172a">
                    {formatLength(p.len, 'mcm')}
                  </text>
                )}
                <path d={`M${p.x + 4} ${GROUND_Y + 12} L${p.x + p.w / 2} ${GROUND_Y + 30} L${p.x + p.w - 4} ${GROUND_Y + 12}`} fill="none" stroke={style.dark} strokeWidth="3" />
              </motion.g>
            );
          })}
        </AnimatePresence>
        {bridgeDone && (
          <motion.rect
            x={GAP_X0}
            y={GROUND_Y - 10}
            width={GAP_W}
            height="26"
            rx="6"
            fill="none"
            stroke="#FDE047"
            strokeWidth="5"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.4, 1] }}
            transition={{ duration: 0.9 }}
          />
        )}
        {gapCm > 0 && placedTotal > 0 && !bridgeDone && (
          <text x={GAP_X0 + placedTotal * unitPx + 6} y={GROUND_Y - 14} fontSize="11" fontWeight="900" fill="#0f172a">
            {formatLength(placedTotal, displayMode)}
          </text>
        )}

        {/* The train */}
        <motion.g
          key={`train-${trainIndex}`}
          initial={{ x: -560 }}
          animate={{ x: phase === 'departing' ? 920 : phase === 'idle' ? -560 : 0 }}
          transition={
            phase === 'departing'
              ? { duration: 2.6, ease: [0.55, 0, 0.85, 0.4] }
              : { duration: 1.7, ease: [0.15, 0.6, 0.3, 1] }
          }
        >
          <g transform={`translate(70 ${GROUND_Y - 6})`}>
            <Train index={trainIndex} spinning={moving} intenseSteam={phase === 'departing'} />
          </g>
        </motion.g>

        {/* Tunnel hill drawn over the train so it disappears inside */}
        <path
          d="M878 202 V110 Q884 52 944 40 Q1000 30 1004 70 V202 Z"
          fill="#16A34A"
          stroke="#0f172a"
          strokeWidth="4"
        />
        <path d="M892 100 Q900 62 944 52" fill="none" stroke="#86EFAC" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
        <path d="M908 200 V150 A42 42 0 0 1 992 150 V200 Z" fill="#0f172a" />
        <path
          d="M898 200 V150 A52 52 0 0 1 1002 150 V200 H992 V150 A42 42 0 0 0 908 150 V200 Z"
          fill="#94A3B8"
          stroke="#0f172a"
          strokeWidth="3.5"
        />
        {[0, 1, 2, 3, 4].map((i) => {
          const a = Math.PI - (i * Math.PI) / 4;
          return (
            <line
              key={i}
              x1={950 + 42 * Math.cos(a)}
              y1={150 - 42 * Math.sin(a)}
              x2={950 + 52 * Math.cos(a)}
              y2={150 - 52 * Math.sin(a)}
              stroke="#0f172a"
              strokeWidth="2.5"
            />
          );
        })}
      </svg>

      {/* Departure board (HTML so it always sits above the train and stays readable) */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 rounded-2xl border-[3px] border-slate-900 bg-[#0f172a] px-4 py-1.5 shadow-[0_4px_0_rgba(15,23,42,0.6)] flex items-center gap-3">
        <div className="leading-tight">
          <div className="text-[10px] font-black text-[#FBD000] whitespace-nowrap">🚉 히어로역 출발</div>
          {boardSub && <div className="text-[10px] font-black text-sky-300 whitespace-nowrap">{boardSub}</div>}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={boardTime}
            initial={{ rotateX: 90, opacity: 0 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={{ rotateX: -90, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="font-game text-2xl xl:text-3xl text-[#FDE047] tabular-nums whitespace-nowrap"
            style={{ textShadow: '0 0 12px rgba(253,224,71,0.6)' }}
          >
            {boardTime}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
