import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import HomeHub from './pages/HomeHub';
import WorldMap from './pages/WorldMap';
import StagePreview from './pages/StagePreview';
import CollectionModal from './pages/CollectionModal';
import FxCanvas from './components/FxCanvas';
import BlockTycoon from './games/math/BlockTycoon';
import SubtractionMaster from './games/math/SubtractionMaster';
import RocketFuel from './games/math/RocketFuel';
import MagnetFishing from './games/science/MagnetFishing';
import MagnetRace from './games/science/MagnetRace';
import { useAcademyStore } from './store/useAcademyStore';

export default function App() {
  const [route, setRoute] = useState({ view: 'home', worldId: 'math', stageId: null });
  const [collectionOpen, setCollectionOpen] = useState(false);
  const checkDailyReset = useAcademyStore((s) => s.checkDailyReset);

  useEffect(() => {
    checkDailyReset();
  }, [checkDailyReset]);

  const handleOpenStage = (stage) => {
    setRoute((prev) => ({
      view: 'stage',
      worldId: prev.worldId,
      stageId: stage.id,
      gameId: stage.gameId || null,
    }));
  };

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#38a3ff]">
      <AnimatePresence mode="wait">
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
              onOpenCollection={() => setCollectionOpen(true)}
            />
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
              onOpenCollection={() => setCollectionOpen(true)}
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
            {route.gameId === 'block-tycoon' ? (
              <BlockTycoon
                onBackHome={() =>
                  setRoute({ view: 'world', worldId: route.worldId, stageId: null })
                }
                onGoAdvanced={() =>
                  setRoute({
                    view: 'stage',
                    worldId: 'math',
                    stageId: 'math-2',
                    gameId: 'subtraction-master',
                  })
                }
                onOpenCollection={() => setCollectionOpen(true)}
              />
            ) : route.gameId === 'subtraction-master' ? (
              <SubtractionMaster
                onBackHome={() =>
                  setRoute({ view: 'world', worldId: route.worldId, stageId: null })
                }
                onGoNextStage={() =>
                  setRoute({
                    view: 'stage',
                    worldId: 'math',
                    stageId: 'math-3',
                    gameId: 'rocket-fuel',
                  })
                }
                onOpenCollection={() => setCollectionOpen(true)}
              />
            ) : route.gameId === 'rocket-fuel' ? (
              <RocketFuel
                onBackHome={() =>
                  setRoute({ view: 'world', worldId: route.worldId, stageId: null })
                }
                onOpenCollection={() => setCollectionOpen(true)}
              />
            ) : route.gameId === 'magnet-fishing' ? (
              <MagnetFishing
                onBackHome={() =>
                  setRoute({ view: 'world', worldId: route.worldId, stageId: null })
                }
                onGoNextStage={() =>
                  setRoute({
                    view: 'stage',
                    worldId: 'science',
                    stageId: 'science-2',
                    gameId: 'magnet-race',
                  })
                }
                onOpenCollection={() => setCollectionOpen(true)}
              />
            ) : route.gameId === 'magnet-race' ? (
              <MagnetRace
                onBackHome={() =>
                  setRoute({ view: 'world', worldId: route.worldId, stageId: null })
                }
                onOpenCollection={() => setCollectionOpen(true)}
              />
            ) : (
              <StagePreview
                worldId={route.worldId}
                stageId={route.stageId}
                onBackToMap={() =>
                  setRoute({ view: 'world', worldId: route.worldId, stageId: null })
                }
                onOpenCollection={() => setCollectionOpen(true)}
              />
            )}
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
