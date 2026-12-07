// Each mini-game is its own chunk, so the home screen loads fast and a game is
// only downloaded when it is opened (or prefetched while the map is idle).
export const gameLoaders = {
  'block-tycoon': () => import('./math/BlockTycoon'),
  'subtraction-master': () => import('./math/SubtractionMaster'),
  'rocket-fuel': () => import('./math/RocketFuel'),
  'train-station': () => import('./math/TrainStation'),
  'magnet-fishing': () => import('./science/MagnetFishing'),
  'magnet-race': () => import('./science/MagnetRace'),
  // Curriculum stages share one quiz engine; one chunk per world.
  'quest-math': () => import('./quest/banks/math'),
  'quest-nature': () => import('./quest/banks/nature'),
  'quest-me': () => import('./quest/banks/me'),
  'quest-town': () => import('./quest/banks/town'),
  'quest-world': () => import('./quest/banks/world'),
  'quest-history': () => import('./quest/banks/history'),
};

const prefetched = new Set();

export function prefetchGame(gameId) {
  if (!gameId || prefetched.has(gameId) || !gameLoaders[gameId]) return;
  prefetched.add(gameId);
  gameLoaders[gameId]().catch(() => prefetched.delete(gameId));
}
