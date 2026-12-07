import { motion } from 'framer-motion';
import CastleScene from './CastleScene';
import { CASTLE_PIECES, getCastleTitle, getPieceStatus } from '../data/castleData';
import { useAcademyStore } from '../store/useAcademyStore';
import { playClick } from '../utils/sound';

/** Home entry to "내 성 짓기": a live thumbnail of the castle + "지을 수 있어요!" badge. */
export default function CastleHomeButton({ onOpen }) {
  const coins = useAcademyStore((s) => s.coins);
  const stars = useAcademyStore((s) => s.stars);
  const castleBuilt = useAcademyStore((s) => s.castleBuilt) || [];
  const canBuild = CASTLE_PIECES.some(
    (p) => getPieceStatus(p, { coins, stars, castleBuilt }).state === 'ready',
  );

  return (
    <motion.button
      type="button"
      whileHover={{ y: -3 }}
      onClick={() => {
        playClick();
        onOpen?.();
      }}
      className="mario-btn relative shrink-0 w-[270px] rounded-3xl bg-gradient-to-b from-[#A78BFA] to-[#7C3AED] px-2.5 py-2 flex items-center gap-2.5 text-left cursor-pointer"
    >
      <div className="gloss-shine pointer-events-none absolute inset-0 rounded-3xl" />
      <div className="relative h-[60px] w-[96px] shrink-0 rounded-2xl border-[3px] border-slate-900 overflow-hidden bg-gradient-to-b from-[#5fb8ff] to-[#c9efff]">
        <CastleScene built={castleBuilt} mini className="absolute inset-0 w-full h-full" />
      </div>
      <div className="relative min-w-0 flex-1 leading-tight">
        <div className="font-game text-xl text-white mario-text-outline">🏰 내 성 짓기</div>
        <div className="text-xs font-extrabold text-white/95 truncate">
          {getCastleTitle(castleBuilt)} · {castleBuilt.length}/{CASTLE_PIECES.length}
        </div>
      </div>
      {canBuild && (
        <motion.span
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
          className="absolute -top-3 -right-2 rounded-full bg-[#FBD000] border-2 border-slate-900 px-2 py-0.5 text-[11px] font-black text-slate-950 shadow-[0_2px_0_#0f172a]"
        >
          지을 수 있어요!
        </motion.span>
      )}
    </motion.button>
  );
}
