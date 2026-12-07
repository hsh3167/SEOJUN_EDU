import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Lock, RotateCcw, Sparkles, Star, Store, Users, X } from 'lucide-react';
import { CHARACTERS, SHOP_LEVELS } from '../data/academyData';
import { useAcademyStore } from '../store/useAcademyStore';
import AssetImage from '../components/AssetImage';
import HoldToConfirm from '../components/HoldToConfirm';
import { playClick, playUpgrade } from '../utils/sound';
import { fxBus } from '../components/FxCanvas';

export default function CollectionModal({ open, onClose }) {
  const [tab, setTab] = useState('characters');
  const [confirmReset, setConfirmReset] = useState(false);
  const coins = useAcademyStore((s) => s.coins);
  const shopLevel = useAcademyStore((s) => s.shopLevel);
  const unlockedCharacters = useAcademyStore((s) => s.unlockedCharacters);
  const stars = useAcademyStore((s) => s.stars);
  const upgradeShop = useAcademyStore((s) => s.upgradeShop);
  const buyCharacter = useAcademyStore((s) => s.buyCharacter);
  const isOwned = (char) => !char.isVip || unlockedCharacters.includes(char.id);
  const ownedCount = CHARACTERS.filter(isOwned).length;

  const handleBuy = (char) => {
    const res = buyCharacter(char.id);
    if (res.ok) {
      playUpgrade();
      fxBus.confetti({ count: 70 });
      fxBus.comicText({ text: `${char.name} 합류!`, color: char.accentColor });
    } else {
      playClick();
    }
  };
  const resetAllStageProgress = useAcademyStore((s) => s.resetAllStageProgress);

  const handleUpgrade = () => {
    const res = upgradeShop();
    if (res.upgraded) {
      playUpgrade();
      fxBus.confetti({ count: 55 });
      fxBus.comicText({ text: `Lv.${res.newLevel} 업그레이드!`, color: '#facc15' });
    } else {
      playClick();
    }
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
                    히어로 도감 &amp; 상점
                  </h2>
                  <p className="text-xs font-bold text-slate-950 bg-white/80 rounded-full px-2.5 py-0.5 inline-block mt-0.5">
                    캐릭터 {ownedCount}/{CHARACTERS.length} · 상점 Lv.{shopLevel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setTab('characters');
                  }}
                  className={`mario-btn min-w-[56px] min-h-[56px] px-4 rounded-2xl font-black text-sm flex items-center gap-2 cursor-pointer ${
                    tab === 'characters'
                      ? 'bg-[#FBD000] text-slate-950'
                      : 'bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>캐릭터 ({ownedCount}/{CHARACTERS.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setTab('shops');
                  }}
                  className={`mario-btn min-w-[56px] min-h-[56px] px-4 rounded-2xl font-black text-sm flex items-center gap-2 cursor-pointer ${
                    tab === 'shops'
                      ? 'bg-[#22B14C] text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Store className="w-4 h-4" />
                  <span>상점 (Lv.1~4)</span>
                </button>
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
              {tab === 'characters' ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 h-full">
                  {CHARACTERS.map((char) => {
                    const unlocked = isOwned(char);
                    const canBuy = char.price && coins >= char.price.coins && stars >= char.price.stars;
                    return (
                      <div
                        key={char.id}
                        className={`rounded-2xl border-[3px] border-slate-900 p-2.5 flex flex-col justify-between gap-2 shadow-[0_4px_0_#0f172a] ${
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
                          className="w-full h-32 rounded-xl bg-gradient-to-b from-sky-50 to-white"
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
                            {unlocked ? char.description : '코인과 별을 모아 데려올 수 있어요!'}
                          </p>
                          {!unlocked && char.price && (
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => handleBuy(char)}
                              className={`mario-btn w-full min-h-[48px] rounded-xl font-black text-xs flex items-center justify-center gap-1.5 ${
                                canBuy
                                  ? 'bg-[#FBD000] hover:bg-yellow-300 text-slate-950 cursor-pointer'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>{char.price.coins} 코인</span>
                              <Star className="w-3.5 h-3.5 fill-current" />
                              <span>{char.price.stars}</span>
                              <span>데려오기</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 h-full">
                  {SHOP_LEVELS.map((shop) => {
                    const isOwned = shopLevel >= shop.level;
                    const isNext = shopLevel + 1 === shop.level;
                    const canAfford = coins >= shop.cost;

                    return (
                      <div
                        key={shop.level}
                        className={`rounded-2xl border-[3px] border-slate-900 p-3 flex flex-col justify-between gap-2.5 shadow-[0_4px_0_#0f172a] ${
                          isOwned ? 'bg-amber-50' : 'bg-white'
                        }`}
                      >
                        <AssetImage
                          src={shop.bgAsset}
                          variant="background"
                          label={shop.shortName}
                          subtitle={shop.unlockText}
                          accentColor={shop.accent}
                          locked={!isOwned}
                          className="w-full h-36 rounded-xl"
                        />

                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                              <span>{shop.shortName}</span>
                              {shopLevel === shop.level && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#22B14C] text-white font-black">
                                  운영 중
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-medium text-slate-600">{shop.unlockText}</div>
                          </div>

                          {isNext ? (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={handleUpgrade}
                              className={`mario-btn min-w-[56px] min-h-[56px] px-4 rounded-xl font-black text-xs flex items-center gap-1.5 cursor-pointer ${
                                canAfford
                                  ? 'bg-[#FBD000] hover:bg-yellow-300 text-slate-950'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <Sparkles className="w-4 h-4" />
                              <span>{shop.cost} 코인 업그레이드</span>
                            </button>
                          ) : isOwned ? (
                            <span className="text-xs font-black text-amber-800 px-3 py-2 rounded-xl bg-amber-200 border-2 border-slate-900">
                              보유 완료
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                              <Lock className="w-3.5 h-3.5" />
                              {shop.cost} 코인
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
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
                    코인·캐릭터·상점 레벨은 그대로 남아요.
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
