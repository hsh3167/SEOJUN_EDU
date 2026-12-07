import { ArrowLeft, Hammer, Star } from 'lucide-react';
import TopHud from '../components/TopHud';
import { getWorldById } from '../data/academyData';
import { useAcademyStore } from '../store/useAcademyStore';
import { playClick } from '../utils/sound';

/**
 * Placeholder for stages whose mini-game is not built yet.
 * Intentionally grants no coins/stars and does not mark the stage cleared,
 * so rewards can only be earned by actually playing.
 */
export default function StagePreview({ worldId, stageId, onBackToMap, onOpenCollection }) {
  const world = getWorldById(worldId);
  const stage = world.stages.find((s) => s.id === stageId) || world.stages[0];
  const clearedInfo = useAcademyStore((s) => s.clearedStages[stage.id]);

  return (
    <div
      className={`h-[100dvh] w-screen overflow-hidden flex flex-col bg-gradient-to-b ${world.mapSky}`}
    >
      <TopHud
        backLabel="지도로"
        onBack={onBackToMap}
        onOpenCollection={onOpenCollection}
        centerSlot={
          <div className="rounded-2xl bg-[#FFFDF5] border-[3px] border-slate-900 shadow-[0_3px_0_#0f172a] px-4 py-1.5 text-sm font-black text-slate-950">
            {world.title} · {stage.code}
          </div>
        }
      />

      <main className="flex-1 min-h-0 flex items-center justify-center p-6">
        <div className="mario-card w-full max-w-2xl rounded-3xl bg-[#FFFDF5] p-6 md:p-8 flex flex-col items-center text-center gap-4">
          <span
            className="rounded-full border-[3px] border-slate-900 px-4 py-1 text-xs font-black text-white shadow-[0_3px_0_#0f172a]"
            style={{ backgroundColor: world.nodeColor }}
          >
            STAGE {stage.code} · {stage.subtitle}
          </span>

          {stage.unit && (
            <span className="text-sm font-black" style={{ color: world.nodeColor }}>
              📘 {stage.unit}
            </span>
          )}

          <h1 className="text-2xl md:text-3xl font-black text-slate-950 tracking-tight">
            {stage.title}
          </h1>

          <p className="text-base font-bold text-slate-700 max-w-lg leading-relaxed">
            {stage.description}
          </p>

          <div className="w-full rounded-2xl border-[3px] border-slate-900 bg-sky-50 p-4 flex flex-col items-center gap-2">
            <div className="inline-flex items-center gap-1.5 text-sm font-black text-sky-900">
              <Hammer className="w-4 h-4 text-amber-500" />
              <span>이 스테이지는 지금 열심히 만드는 중이에요!</span>
            </div>
            <p className="text-xs font-bold text-slate-600">
              조금만 기다려 주세요. 완성되면 여기서 바로 플레이할 수 있어요!
            </p>
            {clearedInfo && (
              <div className="inline-flex items-center gap-1 rounded-full bg-[#22B14C] text-white px-3 py-1 text-xs font-black">
                <Star className="w-3.5 h-3.5 fill-[#FBD000] text-[#FBD000]" />
                <span>이미 클리어한 스테이지입니다 (★ {clearedInfo.stars})</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-3 w-full pt-1">
            <button
              type="button"
              onClick={() => {
                playClick();
                onBackToMap();
              }}
              className="mario-btn min-w-[56px] min-h-[56px] px-5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-black text-sm flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>지도로 돌아가기</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
