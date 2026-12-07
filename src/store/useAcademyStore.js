import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CHARACTERS,
  DEFAULT_DAILY_MISSIONS,
  SHOP_LEVELS,
  WORLDS,
  getTodayKey,
} from '../data/academyData';
import { CASTLE_PIECES_BY_ID, getCurrentEra, getPieceStatus } from '../data/castleData';

// Basic characters are always with you; special (isVip) ones are bought with coins and stars.
const INITIAL_UNLOCKED_CHARACTERS = CHARACTERS.filter((c) => !c.isVip).map((c) => c.id);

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
      castleBuilt: [],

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
        set({
          coins: state.coins - nextLevelInfo.cost,
          shopLevel: newLevel,
        });

        return { upgraded: true, newLevel, newlyUnlocked: [] };
      },

      /**
       * 내 성 짓기: spends coins & stars on one castle piece.
       * Returns { ok, state, missing, piece, eraCompleted } — eraCompleted is the
       * era id this piece just finished (for the big celebration), else null.
       */
      buildCastlePiece: (pieceId) => {
        const state = get();
        const piece = CASTLE_PIECES_BY_ID[pieceId];
        if (!piece) return { ok: false, state: 'missing' };
        const castleBuilt = Array.isArray(state.castleBuilt) ? state.castleBuilt : [];
        const status = getPieceStatus(piece, { coins: state.coins, stars: state.stars, castleBuilt });
        if (status.state !== 'ready') return { ok: false, piece, ...status };

        const eraBefore = getCurrentEra(castleBuilt);
        const nextBuilt = [...castleBuilt, piece.id];
        set({
          coins: state.coins - piece.coins,
          stars: state.stars - piece.stars,
          castleBuilt: nextBuilt,
        });
        const eraAfter = getCurrentEra(nextBuilt);
        return { ok: true, piece, eraCompleted: eraAfter > eraBefore ? eraBefore : null };
      },

      /**
       * 특수 캐릭터 사기: spends the character's price in coins and stars.
       * Returns { ok, missingCoins, missingStars }.
       */
      buyCharacter: (characterId) => {
        const state = get();
        const char = CHARACTERS.find((c) => c.id === characterId);
        if (!char?.price) return { ok: false, missingCoins: 0, missingStars: 0 };
        if (state.unlockedCharacters.includes(characterId)) return { ok: true, missingCoins: 0, missingStars: 0 };
        const missingCoins = Math.max(0, char.price.coins - state.coins);
        const missingStars = Math.max(0, char.price.stars - state.stars);
        if (missingCoins || missingStars) return { ok: false, missingCoins, missingStars };
        set({
          coins: state.coins - char.price.coins,
          stars: state.stars - char.price.stars,
          unlockedCharacters: [...state.unlockedCharacters, characterId],
        });
        return { ok: true, missingCoins: 0, missingStars: 0 };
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
      version: 3,
      // v3 adds the castle (castleBuilt). Older saves keep every coin, star and cleared stage.
      migrate: (persistedState) => {
        const prev = persistedState && typeof persistedState === 'object' ? persistedState : {};
        return {
          clearedStages: {},
          seenTutorials: {},
          ...prev,
          castleBuilt: Array.isArray(prev.castleBuilt) ? prev.castleBuilt : [],
        };
      },
    },
  ),
);
