import { useId } from 'react';

/**
 * Code-drawn chibi characters in a cute sticker style (big head, thick brown outline,
 * cel shading, glossy eyes, soft pink cheeks) so every character shows up before its
 * painted art exists. AssetImage falls back to these for `characters/<id>_<pose>`
 * paths; real art in public/assets always wins.
 */

const OL = '#4b2a1c'; // outline
const SKIN = '#ffe4d0';
const SKIN_SHADE = '#f7c9ad';
const MOUTH = '#d93a4a';
const TONGUE = '#ff8a9c';
const EYE = '#2a160d';

const LOOKS = {
  hana: {
    hair: '#b0703f', hairStyle: 'braids', top: '#ffffff', sleeves: 'short', body: 'normal',
    bottom: { kind: 'skirt', color: '#2f6fd6' }, sock: '#ffffff', shoe: '#3b2a20',
    glasses: true, bow: '#1e3a8a', straps: '#f5b82e', ribbon: '#f472b6', shirtCollar: true,
  },
  jiho: {
    hair: '#4a3226', hairStyle: 'spiky', top: '#2bb3a3', hood: '#fcd34d', sleeves: 'long', body: 'normal',
    bottom: { kind: 'shorts', color: '#3b82f6' }, sock: '#ffffff', shoe: '#ef4444',
    bandaid: true, missingTooth: true, pocket: true,
  },
  teacher: {
    hair: '#7a3b2a', hairStyle: 'long', top: '#ffffff', sleeves: 'short', body: 'normal', buttons: true,
    bottom: { kind: 'pencil', color: '#3f3f46' }, shoe: '#27272a',
    starSticker: true, pointer: true, lashes: true,
  },
  minhyuk: {
    hair: '#2b2b33', hairStyle: 'slick', top: '#9ca3af', jacket: '#1e3a8a', sleeves: 'long', sleeveColor: '#1e3a8a',
    body: 'belly', bottom: { kind: 'pants', color: '#334155' }, shoe: '#1f2937',
    mustache: true, sunglasses: true,
  },
  auntie: {
    hair: '#4a2e22', hairStyle: 'perm', top: '#c084fc', dots: '#fdf4ff', sleeves: 'short', body: 'round',
    bottom: { kind: 'skirt', color: '#9a3412' }, sock: SKIN, shoe: '#7c2d12',
    leekBag: true, earrings: true, bigCheeks: true,
  },
  dad: {
    hair: '#1f2937', hairStyle: 'buzz', top: '#ef4444', sleeves: 'none', body: 'muscle',
    bottom: { kind: 'pants', color: '#1d4ed8' }, shoe: '#111827',
    thickBrows: true, stubble: true, pose: 'flex',
  },
  mom: {
    hair: '#8b4a2b', hairStyle: 'wavy', top: '#f472b6', sleeves: 'short', body: 'normal',
    bottom: { kind: 'dress', color: '#f472b6' }, sock: SKIN, shoe: '#be185d',
    flower: true, lashes: true, lips: '#e11d48', necklace: true, earrings: true, collar: '#ffffff', sash: '#fdf2f8',
  },
  spider: {
    hairStyle: 'spider', top: '#e11d48', sleeves: 'long', sleeveColor: '#e11d48', body: 'normal',
    bottom: { kind: 'pants', color: '#1d4ed8' }, shoe: '#e11d48', spiderSuit: true,
  },
};

export const CHIBI_IDS = new Set(Object.keys(LOOKS));

/** 'characters/jiho_happy.png' -> { id: 'jiho', pose: 'happy' } when we can draw it. */
export function chibiFromSrc(src) {
  const m = /characters\/([a-z]+)_(idle|happy|surprised)\b/.exec(src || '');
  if (!m || !CHIBI_IDS.has(m[1])) return null;
  return { id: m[1], pose: m[2] };
}

/** Mix a #rrggbb color toward black (amt < 0) or white (amt > 0). */
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const target = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  const mix = (c) => Math.round(c + (target - c) * p);
  const r = mix(n >> 16);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const HEAD_D = 'M40 92 C38 50 68 32 100 32 C132 32 162 50 160 92 C160 128 134 148 100 148 C66 148 40 128 40 92 Z';
const RIGHT_SHADOW = 'M120 0 Q142 120 124 260 L220 260 L220 0 Z'; // light comes from the top left

const ARM_POSES = {
  // [shoulder, elbow, hand] for viewer-left and viewer-right arms
  idle: [[[75, 152], [62, 170], [60, 190]], [[125, 152], [146, 140], [158, 114]]],
  happy: [[[75, 152], [56, 132], [46, 106]], [[125, 152], [144, 132], [154, 106]]],
  surprised: [[[75, 152], [54, 162], [38, 150]], [[125, 152], [146, 162], [162, 150]]],
  flex: [[[64, 152], [30, 150], [26, 114]], [[136, 152], [170, 150], [174, 114]]],
};

/** A filled shape with a cel-shaded shadow side and a crisp outline on top. */
function Shaded({ d, fill, uid, name, shadow = RIGHT_SHADOW, shadowAmt = -0.16, children, sw = 4 }) {
  const id = `${uid}${name}`;
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${id})`}>
        {shadow && <path d={shadow} fill={shade(fill, shadowAmt)} />}
        {children}
      </g>
      <path d={d} fill="none" stroke={OL} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
}

function Limb({ pts, width, sleeve, sleeveColor }) {
  const d = `M${pts[0][0]} ${pts[0][1]} L${pts[1][0]} ${pts[1][1]} L${pts[2][0]} ${pts[2][1]}`;
  const mid = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2];
  const upper = `M${pts[0][0]} ${pts[0][1]} L${mid[0]} ${mid[1]}`;
  const hand = pts[2];
  const r = width * 0.64;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={OL} strokeWidth={width + 7} />
      <path d={d} stroke={SKIN} strokeWidth={width} />
      {sleeve === 'long' && <path d={d} stroke={sleeveColor} strokeWidth={width + 2} />}
      {sleeve === 'long' && <path d={d} stroke={shade(sleeveColor, 0.25)} strokeWidth={3} strokeOpacity={0.6} transform="translate(-2 -2)" />}
      {sleeve === 'short' && <path d={upper} stroke={sleeveColor} strokeWidth={width + 3} />}
      {sleeve === 'short' && <path d={upper} stroke={OL} strokeWidth={2} strokeOpacity={0.35} transform="translate(2 2)" />}
      <circle cx={hand[0]} cy={hand[1]} r={r} fill={SKIN} stroke={OL} strokeWidth={3.5} />
      <path d={`M${hand[0] - r * 0.5} ${hand[1] + r * 0.2} Q${hand[0]} ${hand[1] + r * 0.6} ${hand[0] + r * 0.5} ${hand[1] + r * 0.2}`} stroke={OL} strokeWidth={1.8} strokeOpacity={0.6} />
      <circle cx={hand[0] - r * 0.35} cy={hand[1] - r * 0.35} r={r * 0.22} fill="#fff" opacity={0.6} />
    </g>
  );
}

function Star({ x, y, r = 8, fill = '#facc15' }) {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  return (
    <g>
      <polygon points={p} fill={fill} stroke={OL} strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={x - r * 0.18} cy={y - r * 0.15} r={r * 0.16} fill="#fff" opacity={0.8} />
    </g>
  );
}

/** Light shine streaks and darker strands drawn inside a hair shape. */
function HairGloss({ hair, strands = true }) {
  const light = shade(hair, 0.38);
  const dark = shade(hair, -0.3);
  return (
    <g fill="none" strokeLinecap="round">
      <path d="M54 70 Q60 44 88 34" stroke={light} strokeWidth={7} opacity={0.85} />
      <path d="M96 31 Q104 30 110 31" stroke={light} strokeWidth={5} opacity={0.7} />
      <path d="M124 36 Q140 42 148 56" stroke={light} strokeWidth={4} opacity={0.45} />
      {strands && (
        <g stroke={dark} strokeWidth={2.2} opacity={0.7}>
          <path d="M72 40 Q80 54 76 74" />
          <path d="M104 34 Q110 50 106 70" />
          <path d="M130 42 Q138 56 136 74" />
        </g>
      )}
    </g>
  );
}

function BackHair({ look, uid }) {
  if (look.hairStyle === 'long') {
    return (
      <Shaded uid={uid} name="bh" fill={look.hair} d="M38 92 C30 40 70 22 100 22 C130 22 170 40 162 92 L168 196 Q150 204 134 192 L130 150 L70 150 L66 192 Q50 204 32 196 Z">
        <path d="M46 110 L44 186 M58 120 L58 190 M150 112 L154 188" stroke={shade(look.hair, -0.3)} strokeWidth={2.2} opacity={0.6} fill="none" strokeLinecap="round" />
      </Shaded>
    );
  }
  if (look.hairStyle === 'wavy') {
    return (
      <Shaded
        uid={uid}
        name="bh"
        fill={look.hair}
        d="M38 92 C30 40 70 22 100 22 C130 22 170 40 162 92 C176 110 160 124 172 140 C182 156 164 170 174 186 Q156 206 136 192 L130 150 L70 150 L64 192 Q44 206 26 186 C36 170 18 156 28 140 C40 124 24 110 38 92 Z"
      >
        <path d="M40 120 Q34 140 44 156 Q52 172 42 188 M160 120 Q166 140 156 156 Q148 172 158 188" stroke={shade(look.hair, 0.35)} strokeWidth={4} opacity={0.7} fill="none" strokeLinecap="round" />
      </Shaded>
    );
  }
  if (look.hairStyle === 'perm') {
    const curls = [];
    for (let deg = 150; deg <= 390; deg += 20) {
      const a = (deg * Math.PI) / 180;
      curls.push([100 + 62 * Math.cos(a), 86 + 56 * Math.sin(a)]);
    }
    return (
      <g>
        <ellipse cx={100} cy={74} rx={58} ry={44} fill={look.hair} />
        {curls.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r={17} fill={x > 112 ? shade(look.hair, -0.12) : look.hair} stroke={OL} strokeWidth={4} />
            <path d={`M${x - 8} ${y - 4} Q${x - 4} ${y - 11} ${x + 4} ${y - 10}`} stroke={shade(look.hair, 0.4)} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        ))}
      </g>
    );
  }
  return null;
}

function Braids({ look }) {
  const light = shade(look.hair, 0.38);
  const side = (x, dir) => (
    <g key={dir}>
      {[0, 1, 2, 3].map((i) => {
        const cx = x - dir * i * 1.5;
        const cy = 114 + i * 15;
        return (
          <g key={i}>
            <ellipse cx={cx} cy={cy} rx={11} ry={9.5} fill={look.hair} stroke={OL} strokeWidth={3.5} />
            <path d={`M${cx - 6} ${cy - 2} Q${cx} ${cy - 7} ${cx + 6} ${cy - 2}`} stroke={light} strokeWidth={2.5} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      <path d={`M${x - dir * 6 - 7} 172 L${x - dir * 6} 190 L${x - dir * 6 + 7} 172 Z`} fill={look.hair} stroke={OL} strokeWidth={3.5} strokeLinejoin="round" />
      <path d={`M${x - dir * 6} 170 l-8 -6 l0 12 Z M${x - dir * 6} 170 l8 -6 l0 12 Z`} fill={look.ribbon} stroke={OL} strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx={x - dir * 6} cy={170} r={3.2} fill={look.ribbon} stroke={OL} strokeWidth={2} />
    </g>
  );
  return <>{[side(42, 1), side(158, -1)]}</>;
}

function FrontHair({ look, uid }) {
  const gloss = <HairGloss hair={look.hair} />;
  const H = (name, d) => (
    <Shaded uid={uid} name={name} fill={look.hair} d={d} shadowAmt={-0.22}>
      {gloss}
    </Shaded>
  );
  switch (look.hairStyle) {
    case 'braids':
      return H('fh', 'M40 98 C36 44 66 26 100 26 C134 26 164 44 160 98 L152 98 C150 80 142 72 134 82 C126 70 114 68 106 82 C98 68 86 68 78 82 C70 70 56 74 50 98 Z');
    case 'spiky':
      return (
        <g>
          <Shaded uid={uid} name="ck" fill={look.hair} d="M100 30 C94 8 114 2 120 12 C110 12 108 20 106 30 Z" shadow={null} />
          {H('fh', 'M40 96 C34 46 66 26 100 26 C136 26 166 46 160 96 L152 86 L146 96 L140 76 L128 86 L118 68 L106 82 L96 66 L86 82 L74 70 L66 88 L56 78 L50 96 Z')}
        </g>
      );
    case 'slick':
      return (
        <g>
          <Shaded uid={uid} name="ck" fill={look.hair} d="M108 30 Q100 8 116 4 Q108 14 116 30 Z" shadow={null} />
          {H('fh', 'M40 94 C36 44 68 26 104 26 C140 28 166 48 160 94 L154 86 C150 66 138 56 122 54 C110 66 80 68 60 64 C50 70 46 80 46 94 Z')}
        </g>
      );
    case 'buzz':
      return H('fh', 'M42 92 C38 44 66 26 100 26 C134 26 162 44 158 92 L152 80 L144 72 L132 76 L120 66 L108 74 L96 66 L84 74 L72 68 L62 78 L50 80 Z');
    case 'long':
      return H('fh', 'M100 34 C70 40 50 62 44 110 L38 110 C34 50 64 26 100 26 C136 26 166 50 162 110 L156 110 C150 62 130 40 100 34 Z');
    case 'wavy':
      return (
        <g>
          {H('fh', 'M100 36 C80 36 62 44 56 60 C48 66 46 84 44 110 L38 110 C34 50 64 26 100 26 C136 26 166 50 162 110 L156 110 C152 80 146 60 130 54 C120 42 110 38 100 36 Z')}
          <path d="M100 36 C108 46 116 52 130 54" fill="none" stroke={OL} strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    case 'perm':
      return (
        <g>
          {[[60, 64], [78, 54], [100, 50], [122, 54], [140, 64]].map(([x, y]) => (
            <g key={x}>
              <circle cx={x} cy={y} r={12} fill={x > 112 ? shade(look.hair, -0.12) : look.hair} stroke={OL} strokeWidth={4} />
              <path d={`M${x - 6} ${y - 3} Q${x - 2} ${y - 8} ${x + 4} ${y - 7}`} stroke={shade(look.hair, 0.4)} strokeWidth={2.5} fill="none" strokeLinecap="round" />
            </g>
          ))}
        </g>
      );
    default:
      return null;
  }
}

// Where the bangs end, so a soft shadow can peek out under them.
const BANG_SHADOW_Y = { braids: 86, spiky: 86, slick: 70, buzz: 80, perm: 66 };

function Head({ look, uid }) {
  const bangY = BANG_SHADOW_Y[look.hairStyle];
  return (
    <g>
      {[40, 160].map((x) => (
        <g key={x}>
          <circle cx={x} cy={104} r={10} fill={SKIN} stroke={OL} strokeWidth={3.5} />
          <path d={`M${x + (x < 100 ? 2 : -2)} 99 Q${x + (x < 100 ? -4 : 4)} 104 ${x + (x < 100 ? 2 : -2)} 109`} stroke={OL} strokeWidth={2} fill="none" strokeOpacity={0.6} strokeLinecap="round" />
        </g>
      ))}
      <Shaded uid={uid} name="hd" fill={SKIN} d={HEAD_D} shadow="M150 50 Q170 108 128 154 L220 154 L220 40 Z" shadowAmt={-0.06}>
        {bangY && <ellipse cx={100} cy={bangY} rx={62} ry={13} fill={SKIN_SHADE} />}
        <ellipse cx={100} cy={150} rx={40} ry={10} fill={SKIN_SHADE} opacity={0.6} />
      </Shaded>
    </g>
  );
}

function Face({ look, pose, uid }) {
  const eyes = [77, 123];
  const browY = pose === 'surprised' ? 68 : 75;
  const brow = look.thickBrows ? 6 : 3.5;
  const iris = `url(#${uid}iris)`;
  const blush = `url(#${uid}blush)`;
  return (
    <g>
      {/* cheeks with tiny sparkle strokes */}
      {[61, 139].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={119} rx={look.bigCheeks ? 16 : 13} ry={look.bigCheeks ? 10 : 8} fill={blush} />
          <path d={`M${x - 5} 117 l3 -4 M${x} 118 l3 -4 M${x + 5} 117 l3 -4`} stroke="#fff" strokeWidth={1.6} strokeLinecap="round" opacity={0.85} />
        </g>
      ))}
      {/* brows */}
      {eyes.map((x) => (
        <path key={`b${x}`} d={`M${x - 9} ${browY + 2} Q${x} ${browY - 3} ${x + 9} ${browY + 2}`} fill="none" stroke={OL} strokeWidth={brow} strokeLinecap="round" />
      ))}
      {/* eyes */}
      {pose === 'happy'
        ? eyes.map((x) => (
            <path key={`e${x}`} d={`M${x - 11} 104 Q${x} 88 ${x + 11} 104`} fill="none" stroke={EYE} strokeWidth={5.5} strokeLinecap="round" />
          ))
        : pose === 'surprised'
          ? eyes.map((x) => (
              <g key={`e${x}`}>
                <circle cx={x} cy={100} r={13} fill="#fff" stroke={OL} strokeWidth={3} />
                <circle cx={x} cy={101} r={6} fill={iris} />
                <circle cx={x + 2} cy={98.5} r={2} fill="#fff" />
              </g>
            ))
          : eyes.map((x) => (
              <g key={`e${x}`}>
                <ellipse cx={x} cy={100} rx={12.5} ry={15} fill={iris} />
                <path d={`M${x - 9} 107 Q${x} 116 ${x + 9} 107 Q${x} 111 ${x - 9} 107 Z`} fill="#d99a68" opacity={0.75} />
                <ellipse cx={x + 4} cy={93.5} rx={5} ry={6} fill="#fff" />
                <circle cx={x - 4.5} cy={106} r={2.6} fill="#fff" />
                <path d={`M${x - 14} 96 Q${x} 80 ${x + 14} 96`} stroke={OL} strokeWidth={look.lashes ? 5 : 3.5} fill="none" strokeLinecap="round" />
              </g>
            ))}
      {look.lashes &&
        pose !== 'happy' &&
        [
          [-1, 63],
          [1, 137],
        ].map(([dir, x]) => (
          <path key={`l${x}`} d={`M${x} 95 L${x + dir * 6} 89 M${x + dir * 1} 99 L${x + dir * 7} 96`} stroke={OL} strokeWidth={3} strokeLinecap="round" />
        ))}
      {/* nose */}
      <path d="M97.5 112 Q100 114.5 102.5 112" stroke={OL} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.55} />
      {/* mouth */}
      {pose === 'surprised' ? (
        <g>
          <ellipse cx={100} cy={127} rx={7} ry={9} fill={MOUTH} stroke={OL} strokeWidth={3} />
          <ellipse cx={100} cy={131} rx={4} ry={3} fill={TONGUE} />
        </g>
      ) : (
        <g>
          <path
            d={pose === 'happy' ? 'M83 118 Q100 146 117 118 Z' : 'M87 118 Q100 141 113 118 Z'}
            fill={look.lips || MOUTH}
            stroke={OL}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <ellipse cx={100} cy={pose === 'happy' ? 133 : 131} rx={pose === 'happy' ? 7 : 6} ry={3.2} fill={TONGUE} />
          {look.missingTooth && (
            <g fill="#fff">
              <rect x={pose === 'happy' ? 88 : 92} y={119} width={6} height={4.5} rx={1} />
              <rect x={pose === 'happy' ? 106 : 102} y={119} width={6} height={4.5} rx={1} />
            </g>
          )}
        </g>
      )}
      {look.stubble &&
        [[84, 134], [92, 139], [100, 141], [108, 139], [116, 134], [88, 128], [112, 128]].map(([x, y]) => (
          <circle key={`s${x}${y}`} cx={x} cy={y} r={1.3} fill={OL} opacity={0.5} />
        ))}
      {look.mustache && (
        <g>
          <path d="M81 118 Q89 107 100 114 Q111 107 119 118 Q108 124 100 118.5 Q92 124 81 118 Z" fill={look.hair} stroke={OL} strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M86 115 Q91 111 96 113" stroke={shade(look.hair, 0.45)} strokeWidth={2} fill="none" strokeLinecap="round" />
        </g>
      )}
      {look.bandaid && (
        <g transform="rotate(-18 100 110)">
          <rect x={89} y={106} width={22} height={8.5} rx={3.5} fill="#f6c58f" stroke={OL} strokeWidth={2} />
          <rect x={96} y={107.5} width={8} height={5.5} rx={1.5} fill="#fde7c8" />
          <circle cx={92.5} cy={110} r={0.9} fill={OL} />
          <circle cx={107.5} cy={110} r={0.9} fill={OL} />
        </g>
      )}
    </g>
  );
}

function SpiderHead({ pose, uid }) {
  const lens = { fill: '#fff', stroke: '#111', strokeWidth: 5, strokeLinejoin: 'round' };
  return (
    <g>
      <Shaded uid={uid} name="sp" fill="#e11d48" d={HEAD_D} shadowAmt={-0.2}>
        <g stroke="#3b0710" strokeWidth={1.6} fill="none" opacity={0.75}>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (Math.PI * 2 * i) / 12;
            return <line key={i} x1={100} y1={100} x2={100 + 90 * Math.cos(a)} y2={100 + 90 * Math.sin(a)} />;
          })}
          {[16, 32, 50, 70].map((r) => (
            <ellipse key={r} cx={100} cy={100} rx={r} ry={r * 0.9} />
          ))}
        </g>
        <path d="M54 72 Q62 46 90 38" stroke="#fff" strokeWidth={7} opacity={0.35} fill="none" strokeLinecap="round" />
      </Shaded>
      {pose === 'happy' ? (
        <g fill="none" strokeLinecap="round">
          <path d="M60 102 Q76 82 94 100 M140 102 Q124 82 106 100" stroke="#111" strokeWidth={10} />
          <path d="M60 102 Q76 82 94 100 M140 102 Q124 82 106 100" stroke="#fff" strokeWidth={4} />
        </g>
      ) : pose === 'surprised' ? (
        <g {...lens}>
          <circle cx={76} cy={98} r={17} />
          <circle cx={124} cy={98} r={17} />
        </g>
      ) : (
        <g {...lens}>
          <path d="M58 94 Q66 74 93 89 Q91 110 72 112 Q56 108 58 94 Z" />
          <path d="M142 94 Q134 74 107 89 Q109 110 128 112 Q144 108 142 94 Z" />
          <path d="M66 92 Q72 84 82 88 M118 88 Q128 84 134 92" stroke="#cbd5e1" strokeWidth={2.5} fill="none" />
        </g>
      )}
    </g>
  );
}

const TORSO_D = {
  normal: 'M74 144 Q100 138 126 144 L130 202 Q100 208 70 202 Z',
  belly: 'M72 144 Q100 138 128 144 Q154 176 130 204 L70 204 Q46 176 72 144 Z',
  round: 'M70 144 Q100 138 130 144 Q144 176 132 204 L68 204 Q56 176 70 144 Z',
};

function Torso({ look, uid }) {
  const neck = <ellipse cx={100} cy={146} rx={28} ry={10} fill={shade(look.top, -0.25)} />;
  if (look.body === 'belly') {
    return (
      <g>
        <Shaded uid={uid} name="to" fill={look.top} d={TORSO_D.belly}>
          {neck}
          <path d="M84 186 Q100 196 116 186" stroke={OL} strokeWidth={2} fill="none" opacity={0.4} strokeLinecap="round" />
        </Shaded>
        {/* open jacket */}
        <Shaded uid={uid} name="jl" fill={look.jacket} d="M72 144 Q60 150 56 172 Q54 196 70 204 L84 204 Q80 170 92 142 Z" shadow={null}>
          <path d="M70 150 Q62 170 66 196" stroke={shade(look.jacket, 0.3)} strokeWidth={3} fill="none" strokeLinecap="round" />
        </Shaded>
        <Shaded uid={uid} name="jr" fill={look.jacket} d="M128 144 Q140 150 144 172 Q146 196 130 204 L116 204 Q120 170 108 142 Z" shadowAmt={-0.2} />
        <path d="M86 150 L82 200 M114 150 L118 200" stroke="#cbd5e1" strokeWidth={1.6} strokeDasharray="2 2.5" />
      </g>
    );
  }
  if (look.body === 'muscle') {
    return (
      <g>
        <Shaded uid={uid} name="ch" fill={SKIN} d="M56 150 Q100 134 144 150 L130 204 L70 204 Z" shadowAmt={-0.06} />
        <Shaded uid={uid} name="to" fill={look.top} d="M76 146 Q100 156 124 146 L130 150 L126 204 L74 204 L70 150 Z">
          <path d="M84 172 Q92 178 100 172 Q108 178 116 172 M100 162 L100 198 M86 188 L114 188" fill="none" stroke={OL} strokeWidth={2.2} opacity={0.45} strokeLinecap="round" />
        </Shaded>
      </g>
    );
  }
  return (
    <Shaded uid={uid} name="to" fill={look.top} d={TORSO_D[look.body] || TORSO_D.normal}>
      {neck}
    </Shaded>
  );
}

function Bottom({ look, uid }) {
  const b = look.bottom;
  const fold = shade(b.color, -0.3);
  const S = (d, children) => (
    <Shaded uid={uid} name="bt" fill={b.color} d={d}>
      {children}
    </Shaded>
  );
  if (b.kind === 'skirt') {
    return S(
      'M70 194 L130 194 L144 226 Q100 236 56 226 Z',
      <path d="M84 196 L76 230 M100 196 L100 232 M116 196 L124 230" stroke={fold} strokeWidth={2.4} fill="none" strokeLinecap="round" />,
    );
  }
  if (b.kind === 'dress') {
    return S(
      'M72 180 L128 180 L150 228 Q100 240 50 228 Z',
      <path d="M86 186 L74 232 M100 186 L100 236 M114 186 L126 232" stroke={fold} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.7} />,
    );
  }
  if (b.kind === 'pencil') {
    return S('M70 192 L130 192 L128 228 Q100 232 72 228 Z', <path d="M116 214 L116 230" stroke={fold} strokeWidth={2.4} strokeLinecap="round" />);
  }
  if (b.kind === 'shorts') {
    return S('M70 196 L130 196 L132 220 L104 222 L100 210 L96 222 L68 220 Z');
  }
  return null; // pants are drawn as legs
}

function Legs({ look }) {
  const pants = look.bottom.kind === 'pants';
  const legColor = pants ? look.bottom.color : SKIN;
  const legs = [88, 112];
  return (
    <g>
      {legs.map((x) => (
        <g key={x} fill="none" strokeLinecap="round">
          <path d={`M${x} 200 L${x} 236`} stroke={OL} strokeWidth={pants ? 25 : 19} />
          <path d={`M${x} 200 L${x} 236`} stroke={x > 100 ? shade(legColor, -0.1) : legColor} strokeWidth={pants ? 18 : 12} />
          {!pants && look.sock && <path d={`M${x} 229 L${x} 236`} stroke={look.sock} strokeWidth={12} />}
        </g>
      ))}
      {legs.map((x) => {
        const cx = x < 100 ? x - 3 : x + 3;
        return (
          <g key={`s${x}`}>
            <ellipse cx={cx} cy={241} rx={13} ry={7.5} fill={look.shoe} stroke={OL} strokeWidth={3.5} />
            <ellipse cx={cx - 4} cy={238.5} rx={4} ry={1.8} fill="#fff" opacity={0.55} />
          </g>
        );
      })}
    </g>
  );
}

function OutfitDetails({ look }) {
  return (
    <g>
      {look.shirtCollar && (
        <path d="M80 144 L94 158 L100 148 L106 158 L120 144" fill="#fff" stroke={OL} strokeWidth={3} strokeLinejoin="round" />
      )}
      {look.straps && (
        <g fill="none" strokeLinecap="round">
          <path d="M80 148 L78 188 M120 148 L122 188" stroke={OL} strokeWidth={10} />
          <path d="M80 148 L78 188 M120 148 L122 188" stroke={look.straps} strokeWidth={6} />
        </g>
      )}
      {look.bow && (
        <g fill={look.bow} stroke={OL} strokeWidth={2.5} strokeLinejoin="round">
          <path d="M98 155 L92 172 M102 155 L108 172" stroke={OL} strokeWidth={6.5} strokeLinecap="round" />
          <path d="M98 155 L92 172 M102 155 L108 172" stroke={look.bow} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M100 154 L86 146 L86 162 Z" />
          <path d="M100 154 L114 146 L114 162 Z" />
          <circle cx={100} cy={154} r={4} />
        </g>
      )}
      {look.hood && (
        <g fill="none" strokeLinecap="round">
          <path d="M76 146 Q100 168 124 146" stroke={OL} strokeWidth={13} />
          <path d="M76 146 Q100 168 124 146" stroke={look.hood} strokeWidth={8} />
          <path d="M92 156 L91 174 M108 156 L109 174" stroke={OL} strokeWidth={5} />
          <path d="M92 156 L91 174 M108 156 L109 174" stroke="#fff" strokeWidth={2.5} />
        </g>
      )}
      {look.pocket && <path d="M82 182 L118 182 L114 198 L86 198 Z" fill={shade(look.top, -0.1)} stroke={OL} strokeWidth={2.5} strokeLinejoin="round" />}
      {look.buttons && <path d="M86 144 L100 157 L114 144" fill="#fff" stroke={OL} strokeWidth={3} strokeLinejoin="round" />}
      {look.buttons && [164, 177, 190].map((y) => <circle key={y} cx={100} cy={y} r={2.6} fill={OL} />)}
      {look.dots &&
        [[84, 160], [110, 156], [96, 176], [120, 184], [80, 190], [106, 196]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={3.5} fill={look.dots} stroke={OL} strokeWidth={1} strokeOpacity={0.4} />
        ))}
      {look.collar && <path d="M82 144 Q90 160 100 151 Q110 160 118 144" fill={look.collar} stroke={OL} strokeWidth={3} strokeLinejoin="round" />}
      {look.sash && (
        <g stroke={OL} strokeWidth={2.5} strokeLinejoin="round">
          <rect x={71} y={176} width={58} height={8} rx={3} fill={look.sash} />
          <path d="M116 180 l-9 -7 l0 14 Z M116 180 l9 -7 l0 14 Z" fill={look.sash} />
        </g>
      )}
      {look.necklace &&
        [86, 93, 100, 107, 114].map((x, i) => (
          <circle key={x} cx={x} cy={156 + (i === 2 ? 5 : i % 4 === 0 ? 0 : 3.5)} r={2.6} fill="#fff" stroke={OL} strokeWidth={1.2} />
        ))}
      {look.spiderSuit && (
        <g>
          <path d="M75 152 L71 200 L84 200 Z M125 152 L129 200 L116 200 Z" fill="#1d4ed8" />
          <g stroke="#111" strokeWidth={2.4} strokeLinecap="round">
            <ellipse cx={100} cy={170} rx={4} ry={7} fill="#111" />
            <path d="M96 166 L86 158 M96 170 L86 170 M96 174 L86 182 M104 166 L114 158 M104 170 L114 170 M104 174 L114 182" />
          </g>
          <path d="M84 150 L84 196 M116 150 L116 196 M74 172 L126 172" stroke="#3b0710" strokeWidth={1.2} opacity={0.5} />
          <path d="M71 197 L129 197" stroke="#111" strokeWidth={3} />
        </g>
      )}
    </g>
  );
}

function Accessories({ look }) {
  return (
    <g>
      {look.glasses && (
        <g>
          <g fill="#fff" fillOpacity={0.15} stroke={OL} strokeWidth={3.5}>
            <circle cx={77} cy={101} r={18} />
            <circle cx={123} cy={101} r={18} />
            <path d="M95 99 Q100 95 105 99" fill="none" />
          </g>
          <path d="M66 94 L72 88 M112 94 L118 88" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" opacity={0.85} />
        </g>
      )}
      {look.sunglasses && (
        <g stroke={OL} strokeWidth={3}>
          <rect x={58} y={103} width={36} height={18} rx={8} fill="#111827" />
          <rect x={106} y={103} width={36} height={18} rx={8} fill="#111827" />
          <path d="M94 109 L106 109" />
          <path d="M64 108 L74 105 M112 108 L122 105" stroke="#fff" strokeOpacity={0.65} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      )}
      {look.starSticker && <Star x={78} y={60} r={8} />}
      {look.flower && (
        <g stroke={OL} strokeWidth={2.5}>
          {[0, 72, 144, 216, 288].map((d) => {
            const a = (d * Math.PI) / 180;
            return <circle key={d} cx={146 + 7 * Math.cos(a)} cy={52 + 7 * Math.sin(a)} r={6} fill="#fda4af" />;
          })}
          <circle cx={146} cy={52} r={4} fill="#fde047" />
        </g>
      )}
      {look.earrings && (
        <g fill="#facc15" stroke={OL} strokeWidth={2}>
          <circle cx={40} cy={117} r={4} />
          <circle cx={160} cy={117} r={4} />
        </g>
      )}
    </g>
  );
}

function HeldItems({ look, arms }) {
  const [left, right] = arms;
  const lh = left[2];
  const rh = right[2];
  return (
    <g>
      {look.pointer && (
        <g>
          <path d={`M${rh[0] - 2} ${rh[1] + 6} L${rh[0] + 20} ${rh[1] - 40}`} stroke={OL} strokeWidth={6} strokeLinecap="round" />
          <path d={`M${rh[0] - 2} ${rh[1] + 6} L${rh[0] + 20} ${rh[1] - 40}`} stroke="#c08457" strokeWidth={3} strokeLinecap="round" />
          <Star x={rh[0] + 22} y={rh[1] - 46} r={9} />
          <path d={`M${rh[0] + 36} ${rh[1] - 56} l4 -4 M${rh[0] + 38} ${rh[1] - 44} l6 0`} stroke="#facc15" strokeWidth={2.5} strokeLinecap="round" />
        </g>
      )}
      {look.leekBag && (
        <g stroke={OL} strokeWidth={3} strokeLinejoin="round">
          <path d={`M${lh[0] - 6} ${lh[1] + 12} L${lh[0] - 18} ${lh[1] - 46}`} stroke={OL} strokeWidth={13} strokeLinecap="round" />
          <path d={`M${lh[0] - 6} ${lh[1] + 12} L${lh[0] - 12} ${lh[1] - 16}`} stroke="#f8fafc" strokeWidth={8} strokeLinecap="round" />
          <path d={`M${lh[0] - 12} ${lh[1] - 16} L${lh[0] - 18} ${lh[1] - 46}`} stroke="#22c55e" strokeWidth={8} strokeLinecap="round" />
          <path d={`M${lh[0] - 18} ${lh[1] - 46} L${lh[0] - 26} ${lh[1] - 62} M${lh[0] - 18} ${lh[1] - 46} L${lh[0] - 12} ${lh[1] - 64}`} stroke="#16a34a" strokeWidth={6} strokeLinecap="round" />
          <rect x={lh[0] - 22} y={lh[1] + 2} width={34} height={30} rx={6} fill="#fbbf24" />
          <rect x={lh[0] + 2} y={lh[1] + 4} width={8} height={26} rx={3} fill="#f59e0b" stroke="none" />
          <path d={`M${lh[0] - 14} ${lh[1] + 4} Q${lh[0] - 5} ${lh[1] - 12} ${lh[0] + 4} ${lh[1] + 4}`} fill="none" />
        </g>
      )}
    </g>
  );
}

export default function ChibiCharacter({ id, pose = 'idle', className = '', silhouette = false, title, align = 'bottom' }) {
  const rawId = useId();
  const look = LOOKS[id];
  if (!look) return null;
  const uid = `chibi${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const armKey = pose === 'idle' && look.pose ? look.pose : pose;
  const arms = ARM_POSES[armKey] || ARM_POSES.idle;
  const armWidth = look.body === 'muscle' ? 19 : 13;
  const sleeveColor = look.sleeveColor || look.top;

  return (
    <svg
      viewBox="0 0 200 256"
      preserveAspectRatio={align === 'center' ? 'xMidYMid meet' : 'xMidYMax meet'}
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id={`${uid}iris`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a0d06" />
          <stop offset="0.55" stopColor="#3b2012" />
          <stop offset="1" stopColor="#8a5330" />
        </linearGradient>
        <radialGradient id={`${uid}blush`}>
          <stop offset="0" stopColor="#ff7b93" stopOpacity="0.8" />
          <stop offset="0.6" stopColor="#ff8fa3" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ff8fa3" stopOpacity="0" />
        </radialGradient>
        {silhouette && (
          <filter id={`${uid}sil`}>
            <feColorMatrix type="matrix" values="0 0 0 0 0.06  0 0 0 0 0.09  0 0 0 0 0.16  0 0 0 0.35 0" />
          </filter>
        )}
      </defs>
      <g filter={silhouette ? `url(#${uid}sil)` : undefined}>
        <ellipse cx={100} cy={248} rx={54} ry={7} fill="#0f172a" opacity={0.12} />
        <BackHair look={look} uid={uid} />
        <Legs look={look} />
        <Torso look={look} uid={uid} />
        <Bottom look={look} uid={uid} />
        <OutfitDetails look={look} />
        {look.hairStyle === 'braids' && <Braids look={look} />}
        {look.hairStyle === 'spider' ? (
          <SpiderHead pose={pose} uid={uid} />
        ) : (
          <g>
            <Head look={look} uid={uid} />
            <Face look={look} pose={pose} uid={uid} />
            <FrontHair look={look} uid={uid} />
            <Accessories look={look} />
          </g>
        )}
        {arms.map((pts, i) => (
          <Limb key={i} pts={pts} width={armWidth} sleeve={look.sleeves} sleeveColor={sleeveColor} />
        ))}
        {look.body === 'muscle' &&
          arms.map((pts, i) => {
            // bicep bump on top of the upper arm, plus a little shine star
            const cx = pts[0][0] * 0.4 + pts[1][0] * 0.6;
            const cy = (pts[0][1] + pts[1][1]) / 2 - 9;
            const dir = pts[1][0] < pts[0][0] ? -1 : 1;
            return (
              <g key={`m${i}`}>
                <path d={`M${cx - 16} ${cy + 9} Q${cx} ${cy - 24} ${cx + 16} ${cy + 9}`} fill={SKIN} stroke={OL} strokeWidth={3.5} strokeLinecap="round" />
                <path d={`M${cx - 8} ${cy - 2} Q${cx - 2} ${cy - 9} ${cx + 5} ${cy - 5}`} stroke="#fff" strokeWidth={2.5} opacity={0.7} fill="none" strokeLinecap="round" />
                <Star x={cx + dir * 4} y={cy - 18} r={6} fill="#fff59d" />
              </g>
            );
          })}
        <HeldItems look={look} arms={arms} />
      </g>
    </svg>
  );
}
