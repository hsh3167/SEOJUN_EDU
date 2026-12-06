import { motion } from 'framer-motion';

/** Shown while a game chunk downloads (usually a fraction of a second). */
export default function LoadingScreen({ label = '모험 준비 중…' }) {
  return (
    <div className="mario-sky-bg h-[100dvh] w-screen flex flex-col items-center justify-center gap-4">
      <div className="flex items-end gap-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -18, 0] }}
            transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.12, ease: 'easeInOut' }}
            className="h-10 w-10 rounded-xl border-[3px] border-slate-900 shadow-[0_4px_0_#0f172a]"
            style={{ backgroundColor: ['#E52521', '#FBD000', '#22B14C'][i] }}
          />
        ))}
      </div>
      <div className="hud-pill rounded-full bg-[#FFFDF5] px-5 py-1.5 font-game text-lg text-slate-950">
        {label}
      </div>
    </div>
  );
}
