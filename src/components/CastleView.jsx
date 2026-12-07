import { AnimatePresence, motion } from 'framer-motion';
import { existingAssets } from 'virtual:asset-manifest';
import CastleScene from './CastleScene';
import { getCastleStep } from '../data/castleData';

/**
 * The castle picture. Each build step has a painted image
 * `public/assets/castle/step_NN.webp` (00 = empty land … 21 = finished castle),
 * made from the prompts in art/CASTLE_PROMPTS.md. Until a step's image exists,
 * the code-drawn CastleScene is shown instead.
 */
export function castleStepImage(step) {
  const name = `castle/step_${String(step).padStart(2, '0')}`;
  const found = ['webp', 'png', 'jpg'].map((ext) => `${name}.${ext}`).find((rel) => existingAssets.has(rel));
  return found ? `${import.meta.env.BASE_URL || './'}assets/${found}` : null;
}

function ScaffoldOverlay({ anchor }) {
  return (
    <div
      className="pointer-events-none absolute w-[22%] max-w-[220px] -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${(anchor.x / 960) * 100}%`, top: `${(anchor.y / 540) * 100}%` }}
    >
      <svg viewBox="-80 -110 160 170" className="w-full h-auto overflow-visible">
        {[-34, 0, 34].map((dx, i) => (
          <motion.circle
            key={dx}
            cx={dx}
            cy={40}
            r={18}
            fill="#ece4d4"
            initial={{ scale: 0.4, opacity: 0.85 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.2 }}
          />
        ))}
        <g strokeLinecap="round">
          <line x1={-54} y1={48} x2={-54} y2={-72} stroke="#8f643c" strokeWidth={6} />
          <line x1={54} y1={48} x2={54} y2={-72} stroke="#8f643c" strokeWidth={6} />
          <line x1={-66} y1={-50} x2={66} y2={-50} stroke="#a9784a" strokeWidth={7} />
          <line x1={-66} y1={2} x2={66} y2={2} stroke="#a9784a" strokeWidth={7} />
          <line x1={-54} y1={2} x2={54} y2={-50} stroke="#6b4428" strokeWidth={3.5} />
        </g>
        <motion.g
          style={{ originX: '10%', originY: '90%' }}
          animate={{ rotate: [-38, 18] }}
          transition={{ repeat: Infinity, repeatType: 'reverse', duration: 0.26 }}
        >
          <line x1={-4} y1={-60} x2={24} y2={-88} stroke="#8f643c" strokeWidth={5} strokeLinecap="round" />
          <rect x={14} y={-104} width={24} height={13} rx={2} fill="#9aa3ae" stroke="#4b5260" strokeWidth={1.5} transform="rotate(-45 26 -97)" />
        </motion.g>
      </svg>
    </div>
  );
}

export default function CastleView({
  built = [],
  hiddenId = null,
  dropId = null,
  scaffold = null,
  mini = false,
  className = '',
  svgRef,
}) {
  // While a piece is under scaffolding, keep showing the picture from before it.
  const visible = hiddenId ? built.filter((id) => id !== hiddenId) : built;
  const step = getCastleStep(visible);
  // Older saves built out of order have no matching picture: use the drawing.
  const src = step === visible.length ? castleStepImage(step) : null;

  if (!src) {
    return (
      <CastleScene
        ref={svgRef}
        built={built}
        hiddenId={hiddenId}
        dropId={dropId}
        scaffold={scaffold}
        mini={mini}
        className={className}
      />
    );
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <AnimatePresence initial={false}>
        <motion.img
          key={src}
          src={src}
          alt="내 성"
          draggable={false}
          initial={{ opacity: 0, scale: 1.04, filter: 'brightness(1.6)' }}
          animate={{ opacity: 1, scale: 1, filter: 'brightness(1)' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="absolute inset-0 w-full h-full object-cover object-bottom select-none"
        />
      </AnimatePresence>
      {scaffold && !mini && <ScaffoldOverlay anchor={scaffold} />}
    </div>
  );
}
