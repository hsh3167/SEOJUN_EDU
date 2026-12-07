import { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import HomeHub from './pages/HomeHub';
import WorldMap from './pages/WorldMap';
import StagePreview from './pages/StagePreview';
import CollectionModal from './pages/CollectionModal';
import IntroScreen from './pages/IntroScreen';
import CastleBuilder from './pages/CastleBuilder';
import FxCanvas from './components/FxCanvas';
import LoadingScreen from './components/LoadingScreen';
import { WORLDS } from './data/academyData';
import { useAcademyStore } from './store/useAcademyStore';
import { preloadAssets } from './utils/preload';
import { gameLoaders } from './games/loaders';

const GAME_COMPONENTS = Object.fromEntries(
  Object.entries(gameLoaders).map(([id, load]) => [id, lazy(load)]),
);

// "Next stage" buttons inside games lead to the next stage of the same world.
function getNextStage(worldId, stageId) {
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world) return null;
  const idx = world.stages.findIndex((s) => s.id === stageId);
  const next = idx >= 0 ? world.stages[idx + 1] : null;
  if (!next) return null;
  return {
    route: { view: 'stage', worldId, stageId: next.id, gameId: next.gameId || null },
    label: `${next.code} ${next.title}`,
  };
}

export default function App() {
  const [route, setRoute] = useState({ view: 'intro', worldId: 'math', stageId: null });
  const [collectionOpen, setCollectionOpen] = useState(false);
  const checkDailyReset = useAcademyStore((s) => s.checkDailyReset);

  useEffect(() => {
    checkDailyReset();
    // Home + world art warms up while the intro plays.
    preloadAssets([
      'worlds/home_sky_bg.jpg',
      ...WORLDS.map((w) => w.iconAsset),
      ...WORLDS.map((w) => w.mapAsset),
      'characters/hero_avatar.jpg',
    ]);
  }, [checkDailyReset]);

  const openCollection = () => setCollectionOpen(true);
  const backToMap = () => setRoute((prev) => ({ view: 'world', worldId: prev.worldId, stageId: null }));

  const handleOpenStage = (stage) => {
    setRoute((prev) => ({
      view: 'stage',
      worldId: prev.worldId,
      stageId: stage.id,
      gameId: stage.gameId || null,
    }));
  };

  const renderStage = () => {
    const Game = GAME_COMPONENTS[route.gameId];
    if (!Game) {
      return (
        <StagePreview
          worldId={route.worldId}
          stageId={route.stageId}
          onBackToMap={backToMap}
          onOpenCollection={openCollection}
        />
      );
    }
    const next = getNextStage(route.worldId, route.stageId);
    const goNext = next ? () => setRoute(next.route) : undefined;
    return (
      <Suspense fallback={<LoadingScreen />}>
        <Game
          key={route.stageId}
          worldId={route.worldId}
          stageId={route.stageId}
          nextLabel={next?.label}
          onBackHome={backToMap}
          onOpenCollection={openCollection}
          onGoNextStage={goNext}
          onGoAdvanced={goNext}
        />
      </Suspense>
    );
  };

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#38a3ff]">
      <AnimatePresence mode="wait">
        {route.view === 'intro' && (
          <motion.div
            key="intro"
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.3 }}
            className="h-full w-full"
          >
            <IntroScreen onFinish={() => setRoute({ view: 'home', worldId: 'math', stageId: null })} />
          </motion.div>
        )}

        {route.view === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="h-full w-full"
          >
            <HomeHub
              onSelectWorld={(worldId) => setRoute({ view: 'world', worldId, stageId: null })}
              onOpenCollection={openCollection}
              onOpenCastle={() => setRoute({ view: 'castle', worldId: route.worldId, stageId: null })}
            />
          </motion.div>
        )}

        {route.view === 'castle' && (
          <motion.div
            key="castle"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2 }}
            className="h-full w-full"
          >
            <CastleBuilder onBackHome={() => setRoute({ view: 'home', worldId: route.worldId, stageId: null })} />
          </motion.div>
        )}

        {route.view === 'world' && (
          <motion.div
            key={`world-${route.worldId}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.18 }}
            className="h-full w-full"
          >
            <WorldMap
              worldId={route.worldId}
              onBackHome={() => setRoute({ view: 'home', worldId: route.worldId, stageId: null })}
              onOpenStage={handleOpenStage}
              onOpenCollection={openCollection}
            />
          </motion.div>
        )}

        {route.view === 'stage' && (
          <motion.div
            key={`stage-${route.stageId}`}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="h-full w-full"
          >
            {renderStage()}
          </motion.div>
        )}
      </AnimatePresence>

      <CollectionModal open={collectionOpen} onClose={() => setCollectionOpen(false)} />
      <FxCanvas />

      {/* Galaxy Tab Portrait Orientation Guard */}
      <div className="portrait-guard fixed inset-0 z-50 bg-[#1D4ED8]/95 backdrop-blur-md flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="h-16 w-16 rounded-2xl bg-[#FBD000] border-[3px] border-slate-900 flex items-center justify-center">
          <RotateCw
            className="w-8 h-8 text-slate-950 animate-spin"
            style={{ animationDuration: '5s' }}
          />
        </div>
        <h2 className="text-xl font-black text-white mario-text-outline">가로 모드로 돌려주세요!</h2>
        <p className="text-sm font-bold text-white/95 max-w-xs">
          Hero Academy는 갤럭시 탭 가로 화면에 맞춰 설계되었습니다. 태블릿을 가로로 눕혀 주세요.
        </p>
      </div>
    </div>
  );
}
