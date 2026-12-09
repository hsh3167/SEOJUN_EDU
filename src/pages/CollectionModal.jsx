import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, RotateCcw, X } from 'lucide-react';
import { CHARACTERS } from '../data/academyData';
import { CASTLE_ERAS, getCastleTitle, withObjectJosa } from '../data/castleData';
import { useAcademyStore } from '../store/useAcademyStore';
import AssetImage from '../components/AssetImage';
import HoldToConfirm from '../components/HoldToConfirm';
import { playClick } from '../utils/sound';

export default function CollectionModal({ open, onClose }) {
  const [confirmReset, setConfirmReset] = useState(false);
  const unlockedCharacters = useAcademyStore((s) => s.unlockedCharacters);
  const castleBuilt = useAcademyStore((s) => s.castleBuilt) || [];
  const resetAllStageProgress = useAcademyStore((s) => s.resetAllStageProgress);
  const isOwned = (char) => !char.isVip || unlockedCharacters.includes(char.id);
  const ownedCount = CHARACTERS.filter(isOwned).length;

  // Special characters come when a castle era is finished in '내 성 짓기'.
  const arrivalText = (char) => {
    const era = CASTLE_ERAS[(char.castleEra || 1) - 1];
    return `내 성에서 ${withObjectJosa(era.name)} 완성하면 찾아와요!`;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="mario-card relative w-full max-w-5xl h-[86dvh] rounded-3xl bg-[#FFFDF5] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="shrink-0 px-5 py-3 border-b-[3px] border-slate-900 flex items-center justify-between gap-3 bg-[#38A3FF]">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-[#FBD000] border-[3px] border-slate-900 flex items-center justify-center">
                  <Crown className="w-6 h-6 text-slate-950" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white mario-text-outline leading-tight">
                    히어로 도감
                  </h2>
                  <p className="text-xs font-bold text-slate-950 bg-white/80 rounded-full px-2.5 py-0.5 inline-block mt-0.5">
                    캐릭터 {ownedCount}/{CHARACTERS.length} · 내 성: {getCastleTitle(castleBuilt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setConfirmReset(true);
                  }}
                  title="지도 스테이지 진행 초기화"
                  className="mario-btn min-w-[56px] min-h-[56px] px-3 rounded-2xl bg-white hover:bg-rose-50 text-slate-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-[#E52521]" />
                  <span className="hidden sm:inline">지도 초기화</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setConfirmReset(false);
                    onClose();
                  }}
                  aria-label="도감 닫기"
                  className="mario-btn min-w-[56px] min-h-[56px] rounded-2xl bg-[#E52521] hover:bg-red-500 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-6 h-6 stroke-[3]" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 p-4 overflow-y-auto bg-[#FFFDF5]">
              <div className="grid grid-cols-2 md:grid-cols-4 md:grid-rows-[repeat(2,minmax(0,1fr))] gap-3 h-full">
                  {CHARACTERS.map((char) => {
                    const unlocked = isOwned(char);
                    return (
                      <div
                        key={char.id}
                        className={`min-h-0 rounded-2xl border-[3px] border-slate-900 p-2.5 flex flex-col justify-between gap-2 shadow-[0_4px_0_#0f172a] ${
                          unlocked ? 'bg-white' : 'bg-slate-100 opacity-85'
                        }`}
                      >
                        <AssetImage
                          src={`${char.assetBase}_idle.png`}
                          variant="character"
                          label={char.name}
                          subtitle={char.title}
                          accentColor={char.accentColor}
                          locked={!unlocked}
                          className={`w-full flex-1 min-h-32 md:min-h-0 rounded-xl ${unlocked ? 'bg-white' : 'bg-slate-200/60'}`}
                        />
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-sm font-black text-slate-900 truncate">
                              {char.name}
                            </span>
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full border-2 border-slate-900 ${
                                char.isVip
                                  ? 'bg-[#FBD000] text-slate-950'
                                  : 'bg-[#38A3FF] text-white'
                              }`}
                            >
                              {char.isVip ? '특수' : '기본'}
                            </span>
                          </div>
                          <p className="text-[11px] font-medium text-slate-600 line-clamp-2 leading-snug">
                            {unlocked ? char.description : arrivalText(char)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {confirmReset && (
              <div className="absolute inset-0 z-10 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-6">
                <div className="mario-card w-full max-w-md rounded-3xl bg-[#FFFDF5] p-6 flex flex-col items-center text-center gap-3">
                  <div className="h-14 w-14 rounded-2xl bg-rose-100 border-[3px] border-slate-900 flex items-center justify-center">
                    <RotateCcw className="w-7 h-7 text-[#E52521]" />
                  </div>
                  <h3 className="text-xl font-black text-slate-950">지도 진행을 처음부터 다시 할까요?</h3>
                  <p className="text-sm font-bold text-slate-600 leading-relaxed">
                    모든 월드의 스테이지 클리어 기록과 별 표시가 지워져요.
                    <br />
                    코인·캐릭터·내 성은 그대로 남아요.
                  </p>
                  <p className="text-xs font-black text-rose-600">
                    보호자 확인: 빨간 버튼을 3초 동안 꾹 누르세요
                  </p>
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setConfirmReset(false);
                      }}
                      className="mario-btn min-w-[56px] min-h-[56px] px-5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-black text-base cursor-pointer"
                    >
                      아니요, 그대로 둘래요
                    </button>
                    <HoldToConfirm
                      onConfirm={() => {
                        resetAllStageProgress();
                        setConfirmReset(false);
                        playClick();
                      }}
                      className="mario-btn min-w-[150px] min-h-[56px] px-5 rounded-2xl bg-[#E52521] text-white font-black text-base cursor-pointer touch-none"
                    >
                      꾹 눌러서 초기화
                    </HoldToConfirm>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
