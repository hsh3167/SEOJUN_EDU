import { forwardRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Hand-drawn medieval castle for "내 성 짓기" (SVG, viewBox 960x540).
 * Every bought piece appears in the scene; later pieces replace earlier ones
 * (나무 울타리 → 돌 성벽, 나무 망루 → 돌 탑, 나무 성문 → 쇠창살 성문).
 *
 * props
 * - built: array of piece ids
 * - hiddenId: piece that is bought but still under scaffolding (not drawn yet)
 * - dropId: piece that just finished and drops in with a bounce
 * - scaffold: { x, y } anchor of the scaffolding/hammer animation, or null
 * - mini: small thumbnail for the home button (no scaffolding, no text sign)
 */

const INK = '#1e293b';
const OL = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };
const STONE = '#cbd5e1';
const STONE_DARK = '#94a3b8';
const WOOD = '#b7791f';
const WOOD_DARK = '#8a5a14';
const RED_ROOF = '#e0483e';
const BLUE_ROOF = '#3b82f6';
const GOLD = '#facc15';

const STYLE = `
.cs-cloud { animation: cs-drift 14s ease-in-out infinite alternate; }
.cs-cloud.b { animation-duration: 19s; animation-delay: -6s; }
@keyframes cs-drift { from { transform: translateX(-24px); } to { transform: translateX(28px); } }
.cs-sun { transform-box: fill-box; transform-origin: center; animation: cs-spin 30s linear infinite; }
@keyframes cs-spin { to { transform: rotate(360deg); } }
.cs-flag { transform-box: fill-box; transform-origin: left center; animation: cs-wave 1.4s ease-in-out infinite alternate; }
@keyframes cs-wave { from { transform: skewY(-6deg) scaleX(1); } to { transform: skewY(6deg) scaleX(0.9); } }
.cs-flame { transform-box: fill-box; transform-origin: 50% 100%; animation: cs-flick 0.45s ease-in-out infinite alternate; }
@keyframes cs-flick { from { transform: scale(1, 1); } to { transform: scale(0.88, 1.15); } }
.cs-smoke { transform-box: fill-box; transform-origin: center; animation: cs-smoke 2.6s ease-out infinite; }
.cs-smoke.b { animation-delay: -1.3s; }
@keyframes cs-smoke { 0% { transform: translate(0, 0) scale(0.6); opacity: 0.8; } 100% { transform: translate(12px, -46px) scale(1.5); opacity: 0; } }
.cs-wave { animation: cs-water 2.2s linear infinite; }
@keyframes cs-water { to { stroke-dashoffset: -40; } }
.cs-jet { transform-box: fill-box; transform-origin: 50% 100%; animation: cs-jet 0.9s ease-in-out infinite alternate; }
@keyframes cs-jet { from { transform: scaleY(0.85); } to { transform: scaleY(1.1); } }
.cs-firework { transform-box: fill-box; transform-origin: center; animation: cs-boom 2.4s ease-out infinite; opacity: 0; }
@keyframes cs-boom { 0% { transform: scale(0.1); opacity: 0; } 10% { opacity: 1; } 60% { transform: scale(1); opacity: 0.9; } 100% { transform: scale(1.15); opacity: 0; } }
.cs-hammer { transform-box: fill-box; transform-origin: 80% 80%; animation: cs-hammer 0.28s ease-in-out infinite alternate; }
@keyframes cs-hammer { from { transform: rotate(-35deg); } to { transform: rotate(20deg); } }
.cs-dust { transform-box: fill-box; transform-origin: center; animation: cs-dust 0.6s ease-out infinite; }
@keyframes cs-dust { 0% { transform: scale(0.4); opacity: 0.9; } 100% { transform: scale(1.5); opacity: 0; } }
.cs-bob { transform-box: fill-box; transform-origin: 50% 100%; animation: cs-bob 1.6s ease-in-out infinite alternate; }
@keyframes cs-bob { from { transform: translateY(0); } to { transform: translateY(-4px); } }
`;

function Merlons({ x, w, y, count, h = 14, fill = STONE }) {
  const step = w / count;
  return (
    <g>
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} x={x + i * step + step * 0.15} y={y - h} width={step * 0.7} height={h + 3} fill={fill} {...OL} />
      ))}
    </g>
  );
}

function Flag({ x, y, color = '#ef4444', h = 46 }) {
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y - h} {...OL} />
      <path className="cs-flag" d={`M${x} ${y - h} L${x + 34} ${y - h + 10} L${x} ${y - h + 22} Z`} fill={color} {...OL} strokeWidth={2.5} />
    </g>
  );
}

function StoneTower({ x, w = 74, top = 230, roof, flag }) {
  const cx = x + w / 2;
  const peak = top - 100;
  return (
    <g>
      <rect x={x} y={top} width={w} height={400 - top} fill={STONE} {...OL} />
      {/* brick hints */}
      {[top + 40, top + 85, top + 130].map((yy, i) => (
        <g key={yy} stroke={STONE_DARK} strokeWidth={2}>
          <line x1={x + 8 + (i % 2) * 14} y1={yy} x2={x + 28 + (i % 2) * 14} y2={yy} />
          <line x1={x + 40 - (i % 2) * 10} y1={yy + 18} x2={x + 62 - (i % 2) * 10} y2={yy + 18} />
        </g>
      ))}
      <path d={`M${cx - 9} ${top + 70} V${top + 56} Q${cx} ${top + 44} ${cx + 9} ${top + 56} V${top + 70} Z`} fill="#0f172a" {...OL} strokeWidth={2.5} />
      <path d={`M${x - 10} ${top + 2} L${cx} ${peak} L${x + w + 10} ${top + 2} Z`} fill={roof} {...OL} />
      <path d={`M${cx - 4} ${peak + 18} L${cx - 22} ${top - 4}`} stroke="rgba(255,255,255,0.55)" strokeWidth={4} strokeLinecap="round" />
      {flag && <Flag x={cx} y={peak} />}
    </g>
  );
}

function Knight({ x, y, flip = false }) {
  const s = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s} 1)`}>
      <g className="cs-bob">
        <line x1={20} y1={-70} x2={20} y2={4} {...OL} strokeWidth={3} />
        <path d="M14 -70 L20 -84 L26 -70 Z" fill="#e2e8f0" {...OL} strokeWidth={2.5} />
        <rect x={-14} y={-22} width={10} height={22} rx={3} fill="#475569" {...OL} strokeWidth={2.5} />
        <rect x={2} y={-22} width={10} height={22} rx={3} fill="#475569" {...OL} strokeWidth={2.5} />
        <path d="M-18 -50 Q-2 -58 16 -50 L14 -18 L-16 -18 Z" fill="#2563eb" {...OL} strokeWidth={2.5} />
        <path d="M-1 -48 V-24 M-9 -38 H7" stroke={GOLD} strokeWidth={4} strokeLinecap="round" />
        <circle cx={-1} cy={-64} r={13} fill="#e2e8f0" {...OL} strokeWidth={2.5} />
        <rect x={-6} y={-67} width={16} height={4} rx={2} fill={INK} />
        <path d="M-6 -77 Q-18 -92 -26 -80" fill="none" stroke="#ef4444" strokeWidth={6} strokeLinecap="round" />
        <path d="M-30 -46 H-12 V-30 Q-21 -18 -30 -30 Z" fill="#facc15" {...OL} strokeWidth={2.5} />
        <circle cx={-21} cy={-36} r={3} fill="#ef4444" />
      </g>
    </g>
  );
}

function House({ x, y, w = 60, roof = '#c2410c', wall = '#fde68a' }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={36} fill={wall} {...OL} strokeWidth={2.5} />
      <path d={`M${x - 6} ${y + 2} L${x + w / 2} ${y - 26} L${x + w + 6} ${y + 2} Z`} fill={roof} {...OL} strokeWidth={2.5} />
      <rect x={x + w / 2 - 7} y={y + 14} width={14} height={22} fill="#92400e" {...OL} strokeWidth={2} />
      <rect x={x + 6} y={y + 10} width={11} height={10} fill="#7dd3fc" {...OL} strokeWidth={2} />
    </g>
  );
}

function Flower({ x, y, color }) {
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y + 14} stroke="#15803d" strokeWidth={3} strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle
          key={a}
          cx={x + Math.cos((a * Math.PI) / 180) * 5}
          cy={y + Math.sin((a * Math.PI) / 180) * 5}
          r={4}
          fill={color}
        />
      ))}
      <circle cx={x} cy={y} r={3} fill="#fde047" />
    </g>
  );
}

function Tree({ x, y }) {
  return (
    <g>
      <rect x={x - 7} y={y - 30} width={14} height={32} fill={WOOD_DARK} {...OL} strokeWidth={2.5} />
      <circle cx={x} cy={y - 50} r={28} fill="#22c55e" {...OL} />
      <circle cx={x - 10} cy={y - 58} r={8} fill="#4ade80" />
      <circle cx={x + 12} cy={y - 44} r={4} fill="#ef4444" />
      <circle cx={x - 14} cy={y - 40} r={4} fill="#ef4444" />
    </g>
  );
}

function Firework({ x, y, color, delay }) {
  return (
    <g className="cs-firework" style={{ animationDelay: `${delay}s` }}>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <line
            key={i}
            x1={x + Math.cos(a) * 10}
            y1={y + Math.sin(a) * 10}
            x2={x + Math.cos(a) * 38}
            y2={y + Math.sin(a) * 38}
            stroke={color}
            strokeWidth={5}
            strokeLinecap="round"
          />
        );
      })}
      <circle cx={x} cy={y} r={6} fill="#fff" />
    </g>
  );
}

// Newly finished piece drops from above and bounces into place.
function P({ id, drop, children }) {
  if (id !== drop) return <g>{children}</g>;
  return (
    <motion.g
      initial={{ opacity: 0, y: -70, scale: 0.75 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 13 }}
      style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
    >
      {children}
    </motion.g>
  );
}

const CastleScene = forwardRef(function CastleScene(
  { built = [], hiddenId = null, dropId = null, scaffold = null, mini = false, className = '' },
  ref,
) {
  const set = new Set(built);
  const has = (id) => set.has(id) && id !== hiddenId;
  const nothing = built.length === 0;

  const roof = has('goldroof') ? GOLD : RED_ROOF;
  const keepRoof = has('goldroof') ? GOLD : BLUE_ROOF;
  const towerFlags = has('flag');
  const showWatchtower = has('watchtower') && !has('tower-r');
  const showPalisade = has('palisade') && !has('stonewall');
  const showWoodGate = has('woodgate') && !has('biggate');
  const hasGatePath = has('woodgate') || has('biggate') || has('drawbridge');

  return (
    <svg
      ref={ref}
      viewBox="0 0 960 540"
      preserveAspectRatio="xMidYMax meet"
      className={className}
      style={{ overflow: 'visible' }}
      role="img"
      aria-label="내 성"
    >
      <style>{STYLE}</style>
      <defs>
        <linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5fb8ff" />
          <stop offset="100%" stopColor="#c9efff" />
        </linearGradient>
        <linearGradient id="cs-grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6fd86b" />
          <stop offset="100%" stopColor="#3fb34f" />
        </linearGradient>
        <linearGradient id="cs-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>

      {/* ── Sky (extends above the viewBox so tall screens stay blue) ── */}
      <rect x={-600} y={-900} width={2160} height={1300} fill="url(#cs-sky)" />
      <g className="cs-sun">
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <line key={i} x1={860 + Math.cos(a) * 50} y1={70 + Math.sin(a) * 50} x2={860 + Math.cos(a) * 66} y2={70 + Math.sin(a) * 66} stroke="#fde047" strokeWidth={6} strokeLinecap="round" />
          );
        })}
        <circle cx={860} cy={70} r={40} fill="#fde047" {...OL} />
      </g>
      <g className="cs-cloud" fill="#fff" opacity={0.95}>
        <ellipse cx={150} cy={90} rx={52} ry={22} />
        <ellipse cx={186} cy={76} rx={34} ry={24} />
        <ellipse cx={118} cy={80} rx={26} ry={18} />
      </g>
      <g className="cs-cloud b" fill="#fff" opacity={0.9}>
        <ellipse cx={640} cy={60} rx={44} ry={18} />
        <ellipse cx={668} cy={48} rx={28} ry={20} />
      </g>

      {has('fireworks') && (
        <g>
          <Firework x={170} y={170} color="#f472b6" delay={0} />
          <Firework x={330} y={80} color="#facc15" delay={0.6} />
          <Firework x={640} y={120} color="#34d399" delay={1.2} />
          <Firework x={790} y={190} color="#a78bfa" delay={1.8} />
        </g>
      )}

      {/* ── Hills & ground ── */}
      <path d="M-600 360 Q-200 250 120 330 Q300 270 480 330 Q700 260 860 320 Q1200 260 1560 340 V560 H-600 Z" fill="#86d97a" />
      <rect x={-600} y={370} width={2160} height={400} fill="url(#cs-grass)" />
      <ellipse cx={480} cy={402} rx={330} ry={36} fill="#d9b57c" opacity={0.85} />

      {/* ── Village houses on the back hill ── */}
      {has('villagers') && (
        <P id="villagers" drop={dropId}>
          <House x={20} y={300} />
          <House x={96} y={318} w={52} roof="#7c3aed" wall="#fef3c7" />
          <House x={880} y={300} roof="#0891b2" />
          <House x={812} y={318} w={52} roof="#be123c" wall="#fef3c7" />
        </P>
      )}

      {/* ── Great keep (behind the wall) ── */}
      {has('keep') && (
        <P id="keep" drop={dropId}>
          <rect x={380} y={190} width={200} height={210} fill={STONE} {...OL} />
          <Merlons x={380} w={200} y={190} count={8} />
          <rect x={440} y={110} width={80} height={80} fill={STONE} {...OL} />
          <path d={`M430 112 L480 26 L530 112 Z`} fill={keepRoof} {...OL} />
          <path d="M476 50 L452 104" stroke="rgba(255,255,255,0.55)" strokeWidth={5} strokeLinecap="round" />
          {[372, 556].map((tx) => (
            <g key={tx}>
              <rect x={tx} y={150} width={32} height={70} fill={STONE} {...OL} />
              <path d={`M${tx - 6} 152 L${tx + 16} 104 L${tx + 38} 152 Z`} fill={keepRoof} {...OL} />
            </g>
          ))}
          {[420, 470, 520].map((wx) => (
            <path key={wx} d={`M${wx} 260 V240 Q${wx + 10} 226 ${wx + 20} 240 V260 Z`} fill="#fde68a" {...OL} strokeWidth={2.5} />
          ))}
          <circle cx={480} cy={146} r={14} fill="#fde68a" {...OL} strokeWidth={2.5} />
          {has('banners') && <Flag x={480} y={26} color="#8b5cf6" h={52} />}
        </P>
      )}

      {/* ── Wooden watchtower (era 1) ── */}
      {showWatchtower && (
        <P id="watchtower" drop={dropId}>
          <line x1={600} y1={402} x2={610} y2={268} stroke={WOOD_DARK} strokeWidth={9} strokeLinecap="round" />
          <line x1={660} y1={402} x2={650} y2={268} stroke={WOOD_DARK} strokeWidth={9} strokeLinecap="round" />
          <path d="M604 380 L654 300 M656 380 L606 300" stroke={WOOD} strokeWidth={6} strokeLinecap="round" />
          <rect x={588} y={256} width={84} height={16} rx={3} fill={WOOD} {...OL} />
          <rect x={600} y={214} width={60} height={42} fill="#e8b56a" {...OL} />
          <rect x={620} y={226} width={20} height={16} fill="#0f172a" {...OL} strokeWidth={2} />
          <path d="M590 218 L630 178 L670 218 Z" fill={WOOD_DARK} {...OL} />
          {towerFlags && <Flag x={630} y={178} />}
        </P>
      )}

      {/* ── Stone wall (era 2) or wooden palisade (era 1) ── */}
      {has('stonewall') && (
        <P id="stonewall" drop={dropId}>
          <rect x={282} y={290} width={396} height={112} fill={STONE} {...OL} />
          <Merlons x={282} w={396} y={290} count={14} />
          <g stroke={STONE_DARK} strokeWidth={2.5} strokeLinecap="round">
            {[318, 350, 382].map((yy, r) =>
              [0, 1, 2, 3, 4, 5].map((c) => {
                const bx = 300 + c * 64 + (r % 2) * 30;
                return <line key={`${yy}-${c}`} x1={bx} y1={yy} x2={bx + 30} y2={yy} />;
              }),
            )}
          </g>
        </P>
      )}
      {showPalisade && (
        <P id="palisade" drop={dropId}>
          {Array.from({ length: 19 }, (_, i) => {
            const lx = 290 + i * 20;
            return (
              <path
                key={i}
                d={`M${lx} 402 V330 L${lx + 10} 314 L${lx + 20} 330 V402 Z`}
                fill={i % 2 ? WOOD : '#c98b2b'}
                {...OL}
                strokeWidth={2.5}
              />
            );
          })}
          <rect x={286} y={356} width={388} height={10} rx={4} fill={WOOD_DARK} {...OL} strokeWidth={2.5} />
        </P>
      )}

      {/* ── Stone towers (era 2) ── */}
      {has('tower-l') && (
        <P id="tower-l" drop={dropId}>
          <StoneTower x={228} roof={roof} flag={towerFlags} />
        </P>
      )}
      {has('tower-r') && (
        <P id="tower-r" drop={dropId}>
          <StoneTower x={658} roof={roof} flag={towerFlags} />
        </P>
      )}

      {/* ── Gates ── */}
      {has('biggate') && (
        <P id="biggate" drop={dropId}>
          <rect x={424} y={250} width={112} height={152} fill={STONE} {...OL} />
          <Merlons x={424} w={112} y={250} count={4} />
          <path d="M452 402 V340 Q480 302 508 340 V402 Z" fill="#0f172a" {...OL} />
          <g stroke="#64748b" strokeWidth={4} strokeLinecap="round">
            {[462, 474, 486, 498].map((gx) => (
              <line key={gx} x1={gx} y1={326} x2={gx} y2={360} />
            ))}
            <line x1={454} y1={336} x2={506} y2={336} />
            <line x1={454} y1={352} x2={506} y2={352} />
          </g>
          <circle cx={480} cy={278} r={13} fill={has('banners') ? '#8b5cf6' : '#e0483e'} {...OL} strokeWidth={2.5} />
          <path d="M473 280 L480 270 L487 280 Z" fill={GOLD} />
        </P>
      )}
      {showWoodGate && (
        <P id="woodgate" drop={dropId}>
          <path d="M452 402 V356 Q480 326 508 356 V402 Z" fill="#c98b2b" {...OL} />
          <g stroke={WOOD_DARK} strokeWidth={2.5}>
            <line x1={466} y1={344} x2={466} y2={402} />
            <line x1={480} y1={338} x2={480} y2={402} />
            <line x1={494} y1={344} x2={494} y2={402} />
          </g>
          <rect x={452} y={366} width={56} height={7} fill="#475569" {...OL} strokeWidth={2} />
          <circle cx={496} cy={384} r={4} fill={GOLD} {...OL} strokeWidth={1.5} />
        </P>
      )}

      {/* ── Royal banners on the wall ── */}
      {has('banners') && (
        <P id="banners" drop={dropId}>
          {[316, 376, 572, 632].map((bx) => (
            <g key={bx}>
              <path d={`M${bx} 298 H${bx + 28} V352 L${bx + 14} 342 L${bx} 352 Z`} fill="#8b5cf6" {...OL} strokeWidth={2.5} />
              <path d={`M${bx + 5} 322 L${bx + 7} 308 L${bx + 11} 316 L${bx + 14} 306 L${bx + 17} 316 L${bx + 21} 308 L${bx + 23} 322 Z`} fill={GOLD} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
            </g>
          ))}
        </P>
      )}

      {/* ── Smithy & stable ── */}
      {has('smithy') && (
        <P id="smithy" drop={dropId}>
          <rect x={168} y={282} width={20} height={40} fill="#64748b" {...OL} strokeWidth={2.5} />
          <circle className="cs-smoke" cx={178} cy={276} r={9} fill="#e2e8f0" />
          <circle className="cs-smoke b" cx={178} cy={276} r={9} fill="#e2e8f0" />
          <rect x={64} y={344} width={132} height={60} fill="#e7d3b0" {...OL} />
          <path d="M54 348 L130 296 L206 348 Z" fill="#57534e" {...OL} />
          <rect x={110} y={364} width={40} height={40} fill="#f97316" {...OL} />
          <rect x={116} y={370} width={28} height={30} fill="#fde047" opacity={0.85} />
          <text x={88} y={392} fontSize={24} textAnchor="middle">⚒️</text>
        </P>
      )}
      {has('stable') && (
        <P id="stable" drop={dropId}>
          <rect x={764} y={344} width={136} height={60} fill="#c2410c" {...OL} />
          <path d="M754 348 L832 300 L910 348 Z" fill="#7c2d12" {...OL} />
          <rect x={806} y={362} width={52} height={42} fill="#fef3c7" {...OL} strokeWidth={2.5} />
          <path d="M806 362 L858 404 M858 362 L806 404" stroke="#c2410c" strokeWidth={4} />
          <rect x={868} y={384} width={30} height={20} rx={4} fill="#fbbf24" {...OL} strokeWidth={2} />
          <text className="cs-bob" x={784} y={400} fontSize={34} textAnchor="middle">🐴</text>
        </P>
      )}

      {/* ── Moat & drawbridge ── */}
      {has('moat') && (
        <P id="moat" drop={dropId}>
          <path d="M210 410 H750 Q786 427 750 446 H210 Q174 427 210 410 Z" fill="url(#cs-water)" {...OL} />
          <path className="cs-wave" d="M226 426 H734" stroke="#bae6fd" strokeWidth={3} strokeDasharray="14 26" strokeLinecap="round" />
          <path className="cs-wave" d="M250 437 H710" stroke="#e0f2fe" strokeWidth={2.5} strokeDasharray="8 32" strokeLinecap="round" style={{ animationDuration: '3s' }} />
        </P>
      )}
      {hasGatePath && <path d="M456 446 H504 L534 560 H426 Z" fill="#d9b57c" />}
      {has('drawbridge') && (
        <P id="drawbridge" drop={dropId}>
          <rect x={448} y={400} width={64} height={50} fill="#c98b2b" {...OL} />
          {[412, 424, 436].map((py) => (
            <line key={py} x1={450} y1={py} x2={510} y2={py} stroke={WOOD_DARK} strokeWidth={2.5} />
          ))}
          <line x1={452} y1={448} x2={446} y2={346} stroke="#475569" strokeWidth={3} strokeDasharray="5 3" />
          <line x1={508} y1={448} x2={514} y2={346} stroke="#475569" strokeWidth={3} strokeDasharray="5 3" />
        </P>
      )}

      {/* ── Campfire ── */}
      {has('campfire') && (
        <P id="campfire" drop={dropId}>
          <path d="M146 466 L194 448 M146 448 L194 466" stroke={WOOD_DARK} strokeWidth={9} strokeLinecap="round" />
          <path className="cs-flame" d="M170 456 C154 446 160 428 168 418 C170 430 178 428 176 416 C190 428 190 448 170 456 Z" fill="#f97316" {...OL} strokeWidth={2.5} />
          <path className="cs-flame" d="M170 452 C164 446 166 438 170 432 C174 440 178 444 170 452 Z" fill="#fde047" style={{ animationDelay: '-0.2s' }} />
          {[130, 210].map((sx) => (
            <ellipse key={sx} cx={sx} cy={462} rx={9} ry={6} fill="#a8a29e" {...OL} strokeWidth={2} />
          ))}
        </P>
      )}

      {/* ── Garden ── */}
      {has('garden') && (
        <P id="garden" drop={dropId}>
          <Tree x={262} y={492} />
          <Tree x={700} y={492} />
          {Array.from({ length: 16 }, (_, i) => {
            const left = i < 8;
            const fx = left ? 40 + i * 46 : 560 + (i - 8) * 46;
            const colors = ['#f472b6', '#facc15', '#f87171', '#a78bfa'];
            return <Flower key={i} x={fx} y={514 + (i % 2) * 8} color={colors[i % 4]} />;
          })}
        </P>
      )}

      {/* ── Fountain ── */}
      {has('fountain') && (
        <P id="fountain" drop={dropId}>
          <ellipse cx={480} cy={508} rx={50} ry={14} fill="#94a3b8" {...OL} />
          <ellipse cx={480} cy={504} rx={40} ry={8} fill="#7dd3fc" />
          <rect x={472} y={478} width={16} height={26} fill={STONE} {...OL} strokeWidth={2.5} />
          <path className="cs-jet" d="M480 480 C470 456 462 450 456 470 M480 480 C490 456 498 450 504 470 M480 480 V448" fill="none" stroke="#38bdf8" strokeWidth={5} strokeLinecap="round" />
        </P>
      )}

      {/* ── Knights & villagers ── */}
      {has('knights') && (
        <P id="knights" drop={dropId}>
          <Knight x={404} y={478} />
          <Knight x={556} y={478} flip />
        </P>
      )}
      {has('villagers') && (
        <g fontSize={30} textAnchor="middle">
          <text className="cs-bob" x={60} y={478}>🧑‍🌾</text>
          <text className="cs-bob" x={900} y={478} style={{ animationDelay: '-0.8s' }}>👩‍🍳</text>
          <text className="cs-bob" x={850} y={500} fontSize={24} style={{ animationDelay: '-0.4s' }}>🧒</text>
        </g>
      )}

      {/* ── Empty land sign ── */}
      {nothing && !mini && (
        <g>
          <rect x={472} y={350} width={16} height={56} fill={WOOD_DARK} {...OL} strokeWidth={2.5} />
          <rect x={366} y={312} width={228} height={50} rx={10} fill="#fde68a" {...OL} />
          <text x={480} y={346} fontSize={24} fontWeight={900} textAnchor="middle" fill={INK} style={{ fontFamily: 'Jua, Pretendard, sans-serif' }}>
            여기에 성을 지어요!
          </text>
        </g>
      )}
      {nothing && mini && <text x={480} y={420} fontSize={120} textAnchor="middle">🏗️</text>}

      {/* ── Scaffolding while a piece is being built ── */}
      {scaffold && !mini && (
        <g>
          <g stroke={WOOD} strokeWidth={6} strokeLinecap="round">
            <line x1={scaffold.x - 56} y1={scaffold.y + 40} x2={scaffold.x - 56} y2={scaffold.y - 70} />
            <line x1={scaffold.x + 56} y1={scaffold.y + 40} x2={scaffold.x + 56} y2={scaffold.y - 70} />
            <line x1={scaffold.x - 66} y1={scaffold.y - 50} x2={scaffold.x + 66} y2={scaffold.y - 50} />
            <line x1={scaffold.x - 66} y1={scaffold.y} x2={scaffold.x + 66} y2={scaffold.y} />
            <line x1={scaffold.x - 56} y1={scaffold.y} x2={scaffold.x + 56} y2={scaffold.y - 50} stroke={WOOD_DARK} strokeWidth={4} />
          </g>
          {[-34, 0, 34].map((dx, i) => (
            <circle key={dx} className="cs-dust" cx={scaffold.x + dx} cy={scaffold.y + 34} r={16} fill="#e7e5e4" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
          <text className="cs-hammer" x={scaffold.x + 6} y={scaffold.y - 58} fontSize={46} textAnchor="middle">🔨</text>
        </g>
      )}
    </svg>
  );
});

export default CastleScene;
