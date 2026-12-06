import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CHARACTERS,
  DEFAULT_DAILY_MISSIONS,
  SHOP_LEVELS,
  WORLDS,
  getTodayKey,
} from '../data/academyData';

const INITIAL_UNLOCKED_CHARACTERS = CHARACTERS.filter((c) => c.unlockLevel <= 1).map((c) => c.id);

function createFreshMissions() {
  return DEFAULT_DAILY_MISSIONS.map((m) => ({ ...m }));
}

export const useAcademyStore = create(
  persist(
    (set, get) => ({
      coins: 0,
      stars: 0,
      shopLevel: 1,
      combo: 0,
      maxCombo: 0,
      feverActive: false,
      soundEnabled: true,
      voiceEnabled: true,
      unlockedCharacters: INITIAL_UNLOCKED_CHARACTERS,
      unlockedBadges: ['first-visit'],
      clearedStages: {},
      seenTutorials: {},
      dailyDate: getTodayKey(),
      dailyMissions: createFreshMissions(),
      todayCompletedCount: 0,
      totalServed: 0,

      checkDailyReset: () => {
        const today = getTodayKey();
        if (get().dailyDate !== today) {
          set({
            dailyDate: today,
            dailyMissions: createFreshMissions(),
            todayCompletedCount: 0,
          });
        }
      },

      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),

      toggleVoice: () => set((state) => ({ voiceEnabled: !state.voiceEnabled })),

      resetCombo: () => set({ combo: 0, feverActive: false }),

      /**
       * Records a cleared stage on the Super Mario world map,
       * unlocking the next stage sequentially and granting coins & stars.
       */
      completeStage: (stageId, { stars = 3, coins = 30 } = {}) => {
        const state = get();
        const prev = state.clearedStages[stageId];
        const bestStars = Math.max(prev?.stars || 0, stars);
        const isFirstClear = !prev;
        const earnedCoins = isFirstClear ? coins : Math.max(10, Math.round(coins / 3));
        const earnedStars = isFirstClear ? stars : Math.max(0, bestStars - (prev?.stars || 0));

        set({
          coins: state.coins + earnedCoins,
          stars: state.stars + earnedStars,
          clearedStages: {
            ...state.clearedStages,
            [stageId]: {
              stars: bestStars,
              clearedAt: new Date().toISOString(),
            },
          },
        });

        return { isFirstClear, earnedCoins, earnedStars, bestStars };
      },

      resetAllStageProgress: () => set({ clearedStages: {} }),

      resetWorldProgress: (worldId) => {
        const world = WORLDS.find((w) => w.id === worldId);
        if (!world) return;
        const stageIds = new Set(world.stages.map((s) => s.id));
        const next = { ...get().clearedStages };
        stageIds.forEach((id) => delete next[id]);
        set({ clearedStages: next });
      },

      markTutorialSeen: (gameId) =>
        set((state) => ({
          seenTutorials: { ...state.seenTutorials, [gameId]: true },
        })),

      /**
       * Adds transaction reward, advances combo/FEVER (x2 on 3+ streak),
       * and updates today's mission progress automatically.
       */
      addReward: ({ baseCoins = 20, baseStars = 1, noMistake = true } = {}) => {
        const state = get();
        const nextCombo = noMistake ? state.combo + 1 : 0;
        const feverActive = nextCombo >= 3;
        const multiplier = feverActive ? 2 : 1;
        const noMistakeTip = noMistake ? 5 : 0;
        const earnedCoins = (baseCoins + noMistakeTip) * multiplier;
        const earnedStars = baseStars;

        const nextTodayCount = state.todayCompletedCount + 1;
        const nextMaxCombo = Math.max(state.maxCombo, nextCombo);

        const nextMissions = state.dailyMissions.map((mission) => {
          if (mission.id === 'serve-5') {
            return {
              ...mission,
              progress: Math.min(mission.target, mission.progress + 1),
            };
          }
          if (mission.id === 'combo-3') {
            return {
              ...mission,
              progress: Math.min(mission.target, Math.max(mission.progress, nextCombo)),
            };
          }
          return mission;
        });

        set({
          coins: state.coins + earnedCoins,
          stars: state.stars + earnedStars,
          combo: nextCombo,
          maxCombo: nextMaxCombo,
          feverActive,
          todayCompletedCount: nextTodayCount,
          totalServed: state.totalServed + 1,
          dailyMissions: nextMissions,
        });

        return { earnedCoins, earnedStars, feverActive, nextCombo };
      },

      claimMissionReward: (missionId) => {
        const state = get();
        const targetMission = state.dailyMissions.find((m) => m.id === missionId);
        if (!targetMission || targetMission.claimed || targetMission.progress < targetMission.target) {
          return false;
        }
        set({
          coins: state.coins + targetMission.rewardCoins,
          stars: state.stars + targetMission.rewardStars,
          dailyMissions: state.dailyMissions.map((m) =>
            m.id === missionId ? { ...m, claimed: true } : m,
          ),
        });
        return true;
      },

      upgradeShop: () => {
        const state = get();
        const nextLevelInfo = SHOP_LEVELS.find((s) => s.level === state.shopLevel + 1);
        if (!nextLevelInfo || state.coins < nextLevelInfo.cost) {
          return { upgraded: false, newLevel: state.shopLevel, newlyUnlocked: [] };
        }

        const newLevel = nextLevelInfo.level;
        const newlyUnlocked = CHARACTERS.filter(
          (c) => c.unlockLevel <= newLevel && !state.unlockedCharacters.includes(c.id),
        ).map((c) => c.id);

        set({
          coins: state.coins - nextLevelInfo.cost,
          shopLevel: newLevel,
          unlockedCharacters: [...state.unlockedCharacters, ...newlyUnlocked],
        });

        return { upgraded: true, newLevel, newlyUnlocked };
      },

      unlockCharacter: (characterId) => {
        const state = get();
        if (state.unlockedCharacters.includes(characterId)) return;
        set({ unlockedCharacters: [...state.unlockedCharacters, characterId] });
      },

      unlockBadge: (badgeId) => {
        const state = get();
        if (state.unlockedBadges.includes(badgeId)) return;
        set({ unlockedBadges: [...state.unlockedBadges, badgeId] });
      },
    }),
    {
      name: 'hero-academy-v1',
      version: 2,
      migrate: (persistedState) => ({
        clearedStages: {},
        seenTutorials: {},
        ...(persistedState && typeof persistedState === 'object' ? persistedState : {}),
      }),
    },
  ),
);
