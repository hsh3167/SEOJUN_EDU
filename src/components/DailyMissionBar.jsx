import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Coins, Gift, Star } from 'lucide-react';
import { DEFAULT_DAILY_MISSIONS } from '../data/academyData';
import { useAcademyStore } from '../store/useAcademyStore';
import { fxBus } from './FxCanvas';
import { playClick, playCoin, playSuccess } from '../utils/sound';

// Titles/emoji come from the current data file so missions saved before a
// wording change still show the latest text.
const MISSION_META = Object.fromEntries(DEFAULT_DAILY_MISSIONS.map((m) => [m.id, m]));

export default function DailyMissionBar() {
  const dailyMissions = useAcademyStore((s) => s.dailyMissions);
  const claimMissionReward = useAcademyStore((s) => s.claimMissionReward);
  const checkDailyReset = useAcademyStore((s) => s.checkDailyReset);

  // The tablet app may stay open past midnight, so re-check whenever home is shown.
  useEffect(() => {
    checkDailyReset();
  }, [checkDailyReset]);

  const handleClaim = (mission, event) => {
    if (!claimMissionReward(mission.id)) {
      playClick();
      return;
    }
    playSuccess();
    setTimeout(() => playCoin(), 180);
    const rect = event.currentTarget.getBoundingClientRect();
    fxBus.confetti({ count: 50 });
    fxBus.comicText({
      text: `+${mission.rewardCoins} 코인!`,
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
      color: '#FBD000',
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto shrink-0">
      <div className="hud-pill rounded-3xl bg-[#FFFDF5]/95 px-3 py-2 flex items-center gap-3">
        <div className="shrink-0 rounded-2xl bg-gradient-to-b from-[#FF4642] to-[#E52521] border-[2.5px] border-slate-900 shadow-[0_2px_0_#0f172a] px-3 py-1.5 text-center">
          <div className="font-game text-sm text-white leading-tight">오늘의</div>
          <div className="font-game text-sm text-[#FBD000] leading-tight">미션</div>
        </div>

        <div className="flex-1 min-w-0 grid grid-cols-2 gap-3">
          {dailyMissions.map((mission) => {
            const meta = MISSION_META[mission.id] || mission;
            const done = mission.progress >= mission.target;
            const claimable = done && !mission.claimed;
            const pct = Math.round((Math.min(mission.progress, mission.target) / mission.target) * 100);

            return (
              <div
                key={mission.id}
                className={`min-w-0 rounded-2xl border-[2.5px] border-slate-900 px-3 py-1.5 flex items-center gap-2.5 ${
                  mission.claimed ? 'bg-emerald-50' : claimable ? 'bg-amber-50' : 'bg-white'
                }`}
              >
                <span className="text-2xl shrink-0" aria-hidden="true">
                  {meta.emoji || '⭐'}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="text-sm font-black text-slate-950 truncate">{meta.title}</div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="flex-1 h-3 rounded-full bg-slate-200 border-2 border-slate-900 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${done ? 'bg-[#22B14C]' : 'bg-[#FBD000]'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="shrink-0 text-xs font-black text-slate-700 tabular-nums">
                      {Math.min(mission.progress, mission.target)}/{mission.target}
                    </span>
                  </div>
                </div>

                {mission.claimed ? (
                  <div className="shrink-0 min-h-[48px] px-3 rounded-2xl bg-[#22B14C] border-[2.5px] border-slate-900 text-white font-black text-sm flex items-center gap-1">
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>받았어요</span>
                  </div>
                ) : claimable ? (
                  <motion.button
                    type="button"
                    onClick={(e) => handleClaim(mission, e)}
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 0.9, repeat: Infinity }}
                    className="mario-btn shrink-0 min-w-[56px] min-h-[52px] px-3 rounded-2xl bg-gradient-to-b from-[#FFE14D] to-[#FBD000] text-slate-950 font-black text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Gift className="w-5 h-5 text-[#E52521]" />
                    <span>보상 받기!</span>
                  </motion.button>
                ) : (
                  <div className="shrink-0 flex flex-col items-end gap-0.5 text-[11px] font-black text-slate-600 leading-none">
                    <span className="inline-flex items-center gap-0.5">
                      <Coins className="w-3.5 h-3.5 text-amber-500" />
                      {mission.rewardCoins}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <Star className="w-3.5 h-3.5 fill-[#FBD000] text-amber-500" />
                      {mission.rewardStars}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
