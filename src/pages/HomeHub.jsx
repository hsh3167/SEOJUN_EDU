import { motion } from 'framer-motion';
import { ChevronRight, Sparkles, Star } from 'lucide-react';
import TopHud from '../components/TopHud';
import AssetImage from '../components/AssetImage';
import DailyMissionBar from '../components/DailyMissionBar';
import { WORLDS } from '../data/academyData';
import { useAcademyStore } from '../store/useAcademyStore';
import { playClick } from '../utils/sound';
import CastleHomeButton from '../components/CastleHomeButton';

export default function HomeHub({ onSelectWorld, onOpenCollection, onOpenCastle }) {
  const clearedStages = useAcademyStore((s) => s.clearedStages);

  return (
    <div className="mario-sky-bg relative h-[100dvh] w-screen overflow-hidden flex flex-col">
      {/* Full-bleed Nintendo Sky Kingdom Background */}
      <div className="pointer-events-none absolute inset-0">
        <AssetImage
          src="worlds/home_sky_bg.jpg"
          variant="background"
          label="히어로 아카데미 월드"
          accentColor="#38bdf8"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-sky-900/10 via-transparent to-slate-950/15" />
      </div>

      <TopHud onOpenCollection={onOpenCollection} />

      {/* 6 worlds: 수학 + 통합교과 나·자연·마을·세계 + 보너스 역사 */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col justify-center items-center px-6 py-4 gap-5">
        <div className="text-center shrink-0">
          <div className="hud-pill inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#FFE44D] to-[#FBD000] px-7 py-2">
            <Sparkles className="w-5 h-5 text-[#E52521] fill-[#E52521]" />
            <h1 className="font-game text-xl md:text-2xl text-slate-950 tracking-tight">
              어느 월드로 모험을 떠날까?
            </h1>
            <Sparkles className="w-5 h-5 text-[#E52521] fill-[#E52521]" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 md:gap-4 max-w-6xl w-full mx-auto">
          {WORLDS.map((world, idx) => {
            const clearedCount = world.stages.filter((s) => Boolean(clearedStages[s.id])).length;
            const worldStars = world.stages.reduce(
              (sum, s) => sum + (clearedStages[s.id]?.stars || 0),
              0,
            );
            const progressPct = Math.round((clearedCount / world.stages.length) * 100);

            return (
              <motion.button
                key={world.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -4, scale: 1.015 }}
                onClick={() => {
                  playClick();
                  onSelectWorld(world.id);
                }}
                className={`mario-btn h-[118px] md:h-[136px] w-full rounded-3xl ${world.cardBg} ${world.cardShadow} px-3 md:px-4 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer relative overflow-hidden`}
              >
                {/* Glossy top sheen */}
                <div className="gloss-shine pointer-events-none absolute inset-0" />

                <div className="relative z-10 flex items-center gap-3 min-w-0 flex-1">
                  {/* Framed 3D Toy Icon Emblem */}
                  <div className="relative h-16 w-16 md:h-20 md:w-20 shrink-0 rounded-2xl border-[3px] border-slate-900 bg-white shadow-[0_4px_0_#0f172a] overflow-hidden">
                    <AssetImage
                      src={world.iconAsset}
                      emoji={world.iconEmoji}
                      variant="card"
                      label={world.title}
                      accentColor={world.nodeColor}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-1 left-1 rounded-lg bg-[#FBD000] border-2 border-slate-900 px-1.5 py-0.5 text-[10px] font-black text-slate-950 leading-none shadow-sm">
                      W{world.number}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="font-game text-xl md:text-[22px] text-white mario-text-outline truncate leading-tight">
                      {world.title}
                    </h2>
                    <p className="text-xs md:text-sm font-extrabold text-white/95 mt-0.5 truncate drop-shadow-sm">
                      {world.tagline}
                    </p>

                    {/* Clean Mario progress bar + star badge */}
                    <div className="mt-1.5 flex items-center gap-1.5 max-w-[200px]">
                      <div className="flex-1 h-3.5 rounded-full bg-slate-950/35 border-2 border-slate-900 overflow-hidden p-0.5">
                        <div
                          className="h-full rounded-full bg-[#FBD000] transition-all"
                          style={{ width: `${Math.max(8, progressPct)}%` }}
                        />
                      </div>
                      <span className="shrink-0 rounded-full bg-[#FFFDF5] border-2 border-slate-900 px-2 py-0.5 text-[11px] font-black text-slate-950 inline-flex items-center gap-1">
                        <span>
                          {clearedCount}/{world.stages.length}
                        </span>
                        <Star className="w-3 h-3 fill-[#FBD000] text-amber-500" />
                        <span>{worldStars}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 h-10 w-10 shrink-0 rounded-2xl bg-[#FFFDF5] border-[3px] border-slate-900 hidden xl:flex items-center justify-center shadow-[0_3px_0_#0f172a]">
                  <ChevronRight className="w-6 h-6 text-slate-950 stroke-[3]" />
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="w-full max-w-6xl mx-auto flex items-stretch gap-3 shrink-0">
          <CastleHomeButton onOpen={onOpenCastle} />
          <div className="flex-1 min-w-0 flex items-center">
            <DailyMissionBar />
          </div>
        </div>
      </main>
    </div>
  );
}
