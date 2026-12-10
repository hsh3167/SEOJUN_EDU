import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CHARACTERS,
  DEFAULT_DAILY_MISSIONS,
  WORLDS,
  getTodayKey,
} from '../data/academyData';
import { CASTLE_PIECES_BY_ID, getCurrentEra, getPieceStatus } from '../data/castleData';

// Basic characters are always with you; special (isVip) ones arrive when a castle era is finished.
const INITIAL_UNLOCKED_CHARACTERS = CHARACTERS.filter((c) => !c.isVip).map((c) => c.id);

/** Special characters earned by the castle eras finished so far that are not yet unlocked. */
function castleCharactersToUnlock(castleBuilt = [], unlocked = []) {
  const finished = getCurrentEra(castleBuilt) - 1;
  return CHARACTERS.filter(
    (c) => c.isVip && c.castleEra && c.castleEra <= finished && !unlocked.includes(c.id),
  );
}

function createFreshMissions() {
  return DEFAULT_DAILY_MISSIONS.map((m) => ({ ...m }));
}

export const useAcademyStore = create(
  persist(
    (set, get) => ({
      coins: 0,
      stars: 0,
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

      /** A surprise bonus inside a game (the lucky treasure chest); no combo or mission change. */
      addBonusCoins: (amount) => set((state) => ({ coins: state.coins + amount })),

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

      /**
       * 내 성 짓기: spends coins & stars on one castle piece.
       * Returns { ok, state, missing, piece, eraCompleted, newCharacters } — eraCompleted is
       * the era id this piece just finished (for the big celebration), else null, and
       * newCharacters are the special characters that arrive with it.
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
        const newCharacters = castleCharactersToUnlock(nextBuilt, state.unlockedCharacters);
        set({
          coins: state.coins - piece.coins,
          stars: state.stars - piece.stars,
          castleBuilt: nextBuilt,
          unlockedCharacters: [...state.unlockedCharacters, ...newCharacters.map((c) => c.id)],
        });
        const eraAfter = getCurrentEra(nextBuilt);
        return {
          ok: true,
          piece,
          eraCompleted: eraAfter > eraBefore ? eraBefore : null,
          newCharacters,
        };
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
      version: 4,
      // v3 added the castle (castleBuilt). v4 drops the shop upgrade (shopLevel): special
      // characters now come with finished castle eras, so give any already earned.
      // Older saves keep every coin, star, cleared stage and character.
      migrate: (persistedState) => {
        const prev = persistedState && typeof persistedState === 'object' ? persistedState : {};
        const { shopLevel: _dropped, ...rest } = prev;
        const castleBuilt = Array.isArray(prev.castleBuilt) ? prev.castleBuilt : [];
        const unlocked = Array.isArray(prev.unlockedCharacters)
          ? prev.unlockedCharacters
          : INITIAL_UNLOCKED_CHARACTERS;
        return {
          clearedStages: {},
          seenTutorials: {},
          ...rest,
          castleBuilt,
          unlockedCharacters: [
            ...unlocked,
            ...castleCharactersToUnlock(castleBuilt, unlocked).map((c) => c.id),
          ],
        };
      },
    },
  ),
);
