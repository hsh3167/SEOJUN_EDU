// Each mini-game is its own chunk, so the home screen loads fast and a game is
// only downloaded when it is opened (or prefetched while the map is idle).
export const gameLoaders = {
  'block-tycoon': () => import('./math/BlockTycoon'),
  'subtraction-master': () => import('./math/SubtractionMaster'),
  'rocket-fuel': () => import('./math/RocketFuel'),
  'train-station': () => import('./math/TrainStation'),
  'magnet-fishing': () => import('./science/MagnetFishing'),
  'magnet-race': () => import('./science/MagnetRace'),
  // Dedicated arcade games for the math curriculum stages.
  'hundred-truck': () => import('./arcade/math/HundredTruck'),
  'frog-hop': () => import('./arcade/math/FrogHop'),
  'shape-hunt': () => import('./arcade/math/ShapeHunt'),
  'cube-crane': () => import('./arcade/math/CubeCrane'),
  'balloon-pairs': () => import('./arcade/math/BalloonPairs'),
  'unknown-chase': () => import('./arcade/math/UnknownChase'),
  'stretch-worm': () => import('./arcade/math/StretchWorm'),
  'sort-belt': () => import('./arcade/math/SortBelt'),
  'candy-pack': () => import('./arcade/math/CandyPack'),
  'bank-teller': () => import('./arcade/math/BankTeller'),
  'times-shooter': () => import('./arcade/math/TimesShooter'),
  'long-jump': () => import('./arcade/math/LongJump'),
  'stop-clock': () => import('./arcade/math/StopClock'),
  'calendar-hunt': () => import('./arcade/math/CalendarHunt'),
  'vote-count': () => import('./arcade/math/VoteCount'),
  'vote-show': () => import('./arcade/math/VoteShow'),
  'pattern-boss': () => import('./arcade/math/PatternBoss'),
  // Dedicated arcade games for the nature world.
  'garden-grow': () => import('./arcade/nature/GardenGrow'),
  'animal-safari': () => import('./arcade/nature/AnimalSafari'),
  'float-lab': () => import('./arcade/nature/FloatLab'),
  'season-boss': () => import('./arcade/nature/SeasonBoss'),
  // Dedicated arcade games for the me world.
  'xray-body': () => import('./arcade/me/XrayBody'),
  'mood-weather': () => import('./arcade/me/MoodForecast'),
  'habit-day': () => import('./arcade/me/HabitDay'),
  'growth-album': () => import('./arcade/me/GrowthAlbum'),
  'safe-me': () => import('./arcade/me/SafeMe'),
  'me-boss': () => import('./arcade/me/MeBoss'),
  // Dedicated arcade games for the town world.
  'town-map': () => import('./arcade/town/TownMap'),
  'job-day': () => import('./arcade/town/JobDay'),
  'town-fixer': () => import('./arcade/town/TownFixer'),
  'crosswalk': () => import('./arcade/town/CrossWalk'),
  'facility-tour': () => import('./arcade/town/FacilityTour'),
  'lost-boss': () => import('./arcade/town/LostBoss'),
  // Dedicated arcade games for the world-tour world.
  'passport-trip': () => import('./arcade/world/PassportTrip'),
  'hello-relay': () => import('./arcade/world/HelloRelay'),
  'food-festival': () => import('./arcade/world/FoodFestival'),
  'climate-trek': () => import('./arcade/world/ClimateTrek'),
  'treasure-dig': () => import('./arcade/world/TreasureDig'),
  'earth-boss': () => import('./arcade/world/EarthBoss'),
  // Dedicated arcade games for the Korean history world.
  'dangun-cave': () => import('./arcade/history/DangunCave'),
  'three-kingdoms': () => import('./arcade/history/ThreeKingdoms'),
  'goryeo-workshop': () => import('./arcade/history/GoryeoWorkshop'),
  'hangul-lab': () => import('./arcade/history/HangulLab'),
  'turtle-ship': () => import('./arcade/history/TurtleShip'),
  'korea-boss': () => import('./arcade/history/KoreaBoss'),
  // Bonus action games (a 🎮 보너스 map page in each world).
  'season-basket': () => import('./arcade/nature/SeasonBasket'),
  'animal-home': () => import('./arcade/nature/AnimalHome'),
  'healthy-catch': () => import('./arcade/me/HealthyCatch'),
  'body-pairs': () => import('./arcade/me/BodyPairs'),
  'recycle-sort': () => import('./arcade/town/RecycleSort'),
  'helper-runner': () => import('./arcade/town/HelperRunner'),
  'wonder-pairs': () => import('./arcade/world/WonderPairs'),
  'travel-runner': () => import('./arcade/world/TravelRunner'),
  'hero-pairs': () => import('./arcade/history/HeroPairs'),
  'time-runner': () => import('./arcade/history/TimeRunner'),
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
