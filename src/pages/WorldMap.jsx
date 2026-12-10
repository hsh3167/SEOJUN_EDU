import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Castle, Flag, Lock, Play, Star } from 'lucide-react';
import TopHud from '../components/TopHud';
import AssetImage from '../components/AssetImage';
import {
  MAP_NODE_COORDS,
  getMapPages,
  getWorldById,
  isStageUnlocked as isStageUnlockedIn,
} from '../data/academyData';
import { useAcademyStore } from '../store/useAcademyStore';
import { playClick, playSoftHint } from '../utils/sound';
import { prefetchGame } from '../games/loaders';

export default function WorldMap({ worldId, onBackHome, onOpenStage, onOpenCollection }) {
  const world = getWorldById(worldId);
  const clearedStages = useAcademyStore((s) => s.clearedStages);

  const isStageUnlocked = (idx) => isStageUnlockedIn(world, idx, clearedStages);

  // The next thing to do: the first open game not cleared yet, else the first open stage.
  const getFrontierIndex = () => {
    const open = (s, i) => isStageUnlocked(i) && !clearedStages[s.id];
    const nextGame = world.stages.findIndex((s, i) => s.playable && open(s, i));
    if (nextGame !== -1) return nextGame;
    const firstUnclear = world.stages.findIndex(open);
    if (firstUnclear !== -1) return firstUnclear;
    return world.stages.length - 1;
  };

  const [selectedIdx, setSelectedIdx] = useState(getFrontierIndex);
  const [lockNotice, setLockNotice] = useState(null);

  // Long worlds (수학: 1학기 ①② · 2학기 ①②) show one page of up to 6 stages at a time.
  const pages = getMapPages(world);
  const pageCount = pages.length;
  const pageOf = (i) => Math.max(0, pages.findIndex((p) => i >= p.start && i < p.start + p.count));
  const [page, setPage] = useState(() => pageOf(getFrontierIndex()));
  const pageStart = pages[page].start;
  const pageStages = world.stages.slice(pageStart, pageStart + pages[page].count);

  useEffect(() => {
    const frontier = getFrontierIndex();
    setSelectedIdx(frontier);
    setPage(pageOf(frontier));
    setLockNotice(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worldId, clearedStages]);

  const goToPage = (nextPage) => {
    if (nextPage === page) return;
    playClick();
    setLockNotice(null);
    setPage(nextPage);
    const { start, count } = pages[nextPage];
    const inPage = world.stages.slice(start, start + count);
    const pick = inPage.findIndex((s, i) => isStageUnlocked(start + i) && !clearedStages[s.id]);
    setSelectedIdx(start + Math.max(0, pick));
  };

  const clearedCount = world.stages.filter((s) => Boolean(clearedStages[s.id])).length;
  const selectedStage = world.stages[selectedIdx] || world.stages[0];
  const selectedCleared = clearedStages[selectedStage.id];

  // Download the selected stage's game in the background so "출발하기!" opens instantly.
  useEffect(() => {
    prefetchGame(selectedStage.gameId);
  }, [selectedStage.gameId]);

  const handleNodeClick = (idx) => {
    const stage = world.stages[idx];
    if (!isStageUnlocked(idx) && !stage?.playable) {
      playSoftHint();
      // Name the game that is actually blocking the road (stages under construction never block).
      const blocker = world.stages
        .slice(0, idx)
        .reverse()
        .find((s) => s.playable && !clearedStages[s.id]);
      const prevCode = (blocker || world.stages[idx - 1])?.code || '';
      setLockNotice(`${prevCode} 스테이지를 먼저 깨야 열려요!`);
      return;
    }
    playClick();
    setLockNotice(null);
    setSelectedIdx(idx);
  };

  return (
    <div
      className={`h-[100dvh] w-screen overflow-hidden flex flex-col bg-gradient-to-b ${world.mapSky}`}
    >
      <TopHud
        backLabel="월드 선택"
        onBack={onBackHome}
        onOpenCollection={onOpenCollection}
        centerSlot={
          <div className="hud-pill flex items-center gap-2.5 rounded-2xl bg-[#FFFDF5]/95 px-4 py-1.5">
            <span
              className="h-4 w-4 rounded-full border-2 border-slate-900"
              style={{ backgroundColor: world.nodeColor }}
            />
            <span className="font-game text-base md:text-lg text-slate-950">{world.title}</span>
            <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-[#FBD000] border-2 border-slate-900 text-slate-950">
              {clearedCount}/{world.stages.length} 클리어
            </span>
          </div>
        }
      />

      {/* Full-bleed Illustrated Super Mario Overworld Diorama */}
      <div className="relative flex-1 min-h-0 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <AssetImage
            src={world.mapAsset}
            variant="background"
            quiet
            label={world.title}
            accentColor={world.nodeColor}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/15 via-transparent to-slate-950/25" />
        </div>

        {/* Winding Overworld Road (SVG path connecting all 6 stages) */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          {MAP_NODE_COORDS.slice(0, pageStages.length - 1).map((from, idx) => {
            const to = MAP_NODE_COORDS[idx + 1];
            const segmentUnlocked = isStageUnlocked(pageStart + idx + 1);
            const midX = (from.x + to.x) / 2;
            const pathD = `M ${from.x} ${from.y} Q ${midX} ${idx % 2 === 0 ? 48 : 52} ${to.x} ${to.y}`;

            return (
              <g key={idx}>
                {/* Soft drop shadow */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="rgba(15, 23, 42, 0.35)"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  transform="translate(0, 1.2)"
                />
                {/* Outer crisp dark outline */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Inner glowing road fill */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={segmentUnlocked ? '#FBD000' : '#F1F5F9'}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeDasharray={segmentUnlocked ? undefined : '2.2 2.2'}
                />
              </g>
            );
          })}
        </svg>

        {/* Lock Notice Toast Bubble */}
        <AnimatePresence>
          {lockNotice && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="hud-pill absolute top-3 left-1/2 -translate-x-1/2 z-30 rounded-full bg-[#FFFDF5] px-5 py-2 text-sm font-black text-[#E52521] flex items-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>{lockNotice}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Page tabs (수학 월드: 1학기 ①② · 2학기 ①②) */}
        {pageCount > 1 && (
          <div className="absolute top-3 left-3 z-30 flex gap-1.5 rounded-2xl bg-slate-900/80 p-1.5 shadow-[0_4px_0_#0f172a]">
            {Array.from({ length: pageCount }, (_, p) => {
              const stagesInPage = world.stages.slice(pages[p].start, pages[p].start + pages[p].count);
              const done = stagesInPage.filter((s) => clearedStages[s.id]).length;
              const active = p === page;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => goToPage(p)}
                  className={`min-h-[48px] min-w-[96px] rounded-xl border-[3px] border-slate-900 px-3 font-black cursor-pointer flex flex-col items-center justify-center leading-tight ${
                    active ? 'bg-[#FBD000] text-slate-950' : 'bg-[#FFFDF5] text-slate-600'
                  }`}
                >
                  <span className="font-game text-base">{pages[p].label}</span>
                  <span className="text-[10px]">
                    {done}/{stagesInPage.length} 클리어
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* 6 Interactive 3D Stage Nodes (one page) */}
        {pageStages.map((stage, pageIdx) => {
          const idx = pageStart + pageIdx;
          const coord = MAP_NODE_COORDS[pageIdx];
          const unlocked = isStageUnlocked(idx);
          const clearedInfo = clearedStages[stage.id];
          const isCleared = Boolean(clearedInfo);
          const isSelected = selectedIdx === idx;
          const isFrontier = unlocked && !isCleared;

          return (
            <div
              key={stage.id}
              style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center"
            >
              {/* Bouncing Hero Avatar Medallion above selected stage */}
              {isSelected && (
                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{ repeat: Infinity, duration: 1.15 }}
                  className="mb-1.5 flex flex-col items-center"
                >
                  <div className="relative h-12 w-12 rounded-full border-[3px] border-slate-900 bg-[#FBD000] shadow-[0_4px_0_#0f172a] overflow-hidden">
                    {/* The player's badge: Jiho's face (code-drawn until painted art arrives). */}
                    <AssetImage
                      src="characters/jiho_happy.png"
                      fallbackSrc="characters/jiho_idle.png"
                      variant="card"
                      label="히어로"
                      accentColor="#E52521"
                      className="w-full h-full rounded-full object-cover object-top"
                      chibiClassName="absolute left-1/2 top-0 w-[170%] max-w-none h-auto -translate-x-1/2"
                      chibiAlign="center"
                    />
                  </div>
                </motion.div>
              )}

              <button
                type="button"
                onClick={() => handleNodeClick(idx)}
                aria-label={`${stage.code} ${stage.title}`}
                className={`map-node-3d relative min-w-[66px] min-h-[66px] w-[68px] h-[68px] md:w-[74px] md:h-[74px] rounded-full flex flex-col items-center justify-center cursor-pointer overflow-hidden ${
                  isCleared
                    ? 'bg-gradient-to-b from-[#34D058] to-[#22B14C] text-white'
                    : isFrontier
                      ? 'bg-gradient-to-b from-[#FFE44D] to-[#FBD000] text-slate-950 animate-node-pulse'
                      : unlocked
                        ? 'bg-gradient-to-b from-white to-slate-100 text-slate-900'
                        : 'bg-gradient-to-b from-slate-300 to-slate-400 text-slate-700'
                } ${isSelected ? 'ring-4 ring-white scale-105' : ''}`}
              >
                <div className="gloss-shine pointer-events-none absolute inset-0" />
                <div className="relative z-10 flex flex-col items-center">
                  {!unlocked ? (
                    <Lock className="w-6 h-6 text-slate-700" />
                  ) : stage.isBoss ? (
                    <Castle className="w-7 h-7 stroke-[2.5]" />
                  ) : stage.isBonus && !isCleared ? (
                    <span className="text-2xl leading-none">🎮</span>
                  ) : isCleared ? (
                    <Flag className="w-6 h-6 fill-white" />
                  ) : (
                    <span className="font-game text-xl leading-none">{idx + 1}</span>
                  )}

                  <span className="text-[10px] font-black leading-none mt-1">
                    {stage.code}
                  </span>
                </div>
              </button>

              {/* Earned stars + crisp stage nameplate */}
              <div className="mt-1.5 flex flex-col items-center gap-0.5">
                {isCleared && (
                  <div className="flex items-center gap-0.5 rounded-full bg-slate-900/95 border border-white/25 px-2 py-0.5 shadow">
                    {[1, 2, 3].map((starNo) => (
                      <Star
                        key={starNo}
                        className={`w-3 h-3 ${
                          starNo <= (clearedInfo.stars || 0)
                            ? 'text-[#FBD000] fill-[#FBD000]'
                            : 'text-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                )}
                <span className="rounded-xl bg-[#FFFDF5]/95 border-[2.5px] border-slate-900 shadow-[0_3px_0_#0f172a] px-2.5 py-0.5 text-[11px] font-black text-slate-950 whitespace-nowrap max-w-[144px] truncate">
                  {stage.title}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Glossy Mario Stage Launch Dock */}
      <footer className="relative z-20 shrink-0 h-[96px] px-5 bg-[#FFFDF5] border-t-[3px] border-slate-900 shadow-[0_-6px_20px_rgba(15,23,42,0.2)] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className="h-14 w-14 shrink-0 rounded-2xl border-[3px] border-slate-900 shadow-[0_4px_0_#0f172a] flex flex-col items-center justify-center text-white font-black relative overflow-hidden"
            style={{ backgroundColor: world.nodeColor }}
          >
            <div className="gloss-shine pointer-events-none absolute inset-0" />
            <span className="relative z-10 text-[10px] leading-none opacity-90">STAGE</span>
            <span className="relative z-10 font-game text-lg leading-tight">
              {selectedStage.code}
            </span>
          </div>

          <div className="min-w-0">
            {selectedStage.unit && (
              <p className="text-[11px] md:text-xs font-black leading-none mb-1" style={{ color: world.nodeColor }}>
                📘 {selectedStage.unit}
              </p>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-game text-xl md:text-2xl text-slate-950 truncate">
                {selectedStage.title}
              </h2>
              <span className="rounded-full bg-[#FBD000] border-2 border-slate-900 px-3 py-0.5 text-xs font-black text-slate-950">
                {selectedStage.subtitle}
              </span>
              {selectedCleared ? (
                <span className="rounded-full bg-[#22B14C] border-2 border-slate-900 px-3 py-0.5 text-xs font-black text-white">
                  클리어 완료!
                </span>
              ) : !isStageUnlocked(selectedIdx) && selectedStage.playable ? (
                <span className="rounded-full bg-[#049CD8] border-2 border-slate-900 px-3 py-0.5 text-xs font-black text-white">
                  자유 연습 가능
                </span>
              ) : null}
            </div>
            <p className="text-xs md:text-sm font-bold text-slate-600 truncate mt-0.5">
              {selectedStage.description}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playClick();
            onOpenStage(selectedStage);
          }}
          className="mario-btn min-w-[180px] min-h-[56px] px-6 rounded-2xl bg-gradient-to-b from-[#FF4642] to-[#E52521] text-white font-black text-lg flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <Play className="w-6 h-6 fill-white" />
          <span className="font-game text-xl">출발하기!</span>
        </button>
      </footer>
    </div>
  );
}
