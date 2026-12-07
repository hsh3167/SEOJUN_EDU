import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Coins, Lock, Star } from 'lucide-react';
import TopHud from '../components/TopHud';
import CastleScene from '../components/CastleScene';
import CastleView from '../components/CastleView';
import AssetImage from '../components/AssetImage';
import { fxBus } from '../components/FxCanvas';
import {
  CASTLE_ERAS,
  CASTLE_PIECES,
  getCastleTitle,
  getCurrentEra,
  getPieceStatus,
} from '../data/castleData';
import { useAcademyStore } from '../store/useAcademyStore';
import {
  playBuildDone,
  playClick,
  playFanfare,
  playHammer,
  playSoftHint,
} from '../utils/sound';
import { speak, stopSpeaking } from '../utils/speech';

const BUILD_MS = 950;

/** Build-list icons are crops of the real castle art: [viewBox, pieces drawn]. */
const ICON_VIEW = {
  palisade: ['292 296 110 110'],
  watchtower: ['540 168 180 240'],
  woodgate: ['424 290 112 112'],
  campfire: ['118 392 104 84'],
  flag: ['566 112 130 130', ['watchtower', 'flag']],
  stonewall: ['282 256 150 150'],
  'tower-l': ['205 100 120 310'],
  'tower-r': ['635 100 120 310'],
  biggate: ['404 196 152 210'],
  moat: ['196 380 200 80'],
  drawbridge: ['432 386 96 76'],
  smithy: ['44 262 190 150'],
  stable: ['748 290 170 118'],
  keep: ['370 2 220 300'],
  goldroof: ['428 2 104 108', ['keep', 'goldroof']],
  knights: ['384 384 64 100'],
  villagers: ['6 270 150 150'],
  garden: ['212 424 100 82'],
  banners: ['302 290 76 76', ['stonewall', 'banners']],
  fountain: ['420 432 120 96'],
  fireworks: ['270 10 130 120'],
};

function PieceIcon({ piece, locked }) {
  const [view, with_] = ICON_VIEW[piece.id] || ['0 0 960 540'];
  return (
    <span
      className={`relative h-14 w-14 shrink-0 rounded-xl border-2 border-slate-900 overflow-hidden bg-gradient-to-b from-[#8ec0e6] to-[#e9e4cf] ${
        locked ? 'grayscale opacity-60' : ''
      }`}
    >
      <CastleScene built={with_ || [piece.id]} mini viewBox={view} align="xMidYMid meet" className="absolute inset-0 w-full h-full" />
      {locked && (
        <span className="absolute inset-0 flex items-center justify-center bg-slate-900/35">
          <Lock className="w-6 h-6 text-white drop-shadow" />
        </span>
      )}
    </span>
  );
}

function hasBatchim(word) {
  const code = word.charCodeAt(word.length - 1);
  return code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 !== 0;
}

function CostChip({ icon, value, short }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border-2 px-2 py-0.5 text-sm font-black tabular-nums ${
        short ? 'border-rose-500 bg-rose-50 text-rose-600' : 'border-slate-900 bg-white text-slate-900'
      }`}
    >
      {icon}
      {value}
    </span>
  );
}

export default function CastleBuilder({ onBackHome }) {
  const coins = useAcademyStore((s) => s.coins);
  const stars = useAcademyStore((s) => s.stars);
  const castleBuilt = useAcademyStore((s) => s.castleBuilt) || [];
  const buildCastlePiece = useAcademyStore((s) => s.buildCastlePiece);

  const [hiddenId, setHiddenId] = useState(null);
  const [dropId, setDropId] = useState(null);
  const [scaffold, setScaffold] = useState(null);
  const [toast, setToast] = useState(null);
  const [celebrate, setCelebrate] = useState(null);
  const busyRef = useRef(false);
  const svgRef = useRef(null);
  const sceneRef = useRef(null);
  const listRef = useRef(null);
  const timersRef = useRef([]);

  const currentEra = getCurrentEra(castleBuilt);
  const title = getCastleTitle(castleBuilt);
  const builtCount = castleBuilt.length;

  const statuses = useMemo(
    () =>
      Object.fromEntries(
        CASTLE_PIECES.map((p) => [p.id, getPieceStatus(p, { coins, stars, castleBuilt })]),
      ),
    [coins, stars, castleBuilt],
  );

  const later = (fn, ms) => {
    const t = setTimeout(fn, ms);
    timersRef.current.push(t);
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if (!castleBuilt.length) speak('코인과 별로 나만의 성을 지어 봐요!');
      else if (currentEra > CASTLE_ERAS.length) speak('전설의 왕성이 완성됐어요! 정말 멋져요!');
      else speak(`우리 성은 ${title}${hasBatchim(title) ? '이에요' : '예요'}. 무엇을 지을까요?`);
    }, 400);
    // Show the next thing to build in the list.
    const first = listRef.current?.querySelector('[data-next="true"]');
    first?.scrollIntoView({ block: 'center' });
    return () => {
      clearTimeout(t);
      timersRef.current.forEach(clearTimeout);
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = (text, tone = 'info') => {
    setToast({ text, tone, key: Date.now() });
    later(() => setToast((cur) => (cur && cur.text === text ? null : cur)), 3200);
  };

  /** Screen position of a point in the castle scene (for canvas FX). */
  const toScreen = (anchor) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM?.();
    if (!svg || !ctm) {
      // Painted picture: the anchor maps proportionally onto the scene box.
      const box = sceneRef.current?.getBoundingClientRect();
      if (!box) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      return { x: box.left + (anchor.x / 960) * box.width, y: box.top + (anchor.y / 540) * box.height };
    }
    const pt = svg.createSVGPoint();
    pt.x = anchor.x;
    pt.y = anchor.y;
    const p = pt.matrixTransform(ctm);
    return { x: p.x, y: p.y };
  };

  const handleTap = (piece, event) => {
    if (busyRef.current) return;
    const status = statuses[piece.id];

    if (status.state === 'built') {
      playClick();
      showToast(`${piece.emoji} ${piece.name}${hasBatchim(piece.name) ? '은' : '는'} 벌써 지었어요!`);
      return;
    }
    if (status.state === 'locked') {
      playSoftHint();
      const msg = `먼저 ${status.era.objName} 다 지어요!`;
      showToast(`🔒 ${msg}`);
      speak(msg);
      return;
    }
    if (status.state === 'needs') {
      playSoftHint();
      showToast(`👉 ${status.line}`);
      speak(status.line);
      return;
    }
    if (status.state === 'noCoins' || status.state === 'noStars') {
      playSoftHint();
      const what = status.state === 'noCoins' ? '코인' : '별';
      const icon = status.state === 'noCoins' ? '🪙' : '⭐';
      showToast(`${icon} ${what}이 ${status.missing}개 모자라요. 스테이지를 깨서 ${what}을 모아 와요!`, 'warn');
      speak(`${what}이 모자라요. 스테이지를 깨서 ${what}을 모아 와요!`);
      return;
    }

    const res = buildCastlePiece(piece.id);
    if (!res.ok) {
      playSoftHint();
      return;
    }

    // Phase 1: scaffolding + hammering, coins fly from the card to the site.
    busyRef.current = true;
    stopSpeaking();
    setHiddenId(piece.id);
    setScaffold(piece.anchor);
    const site = toScreen(piece.anchor);
    const card = event.currentTarget.getBoundingClientRect();
    fxBus.flyBlocks({
      fromX: card.left + card.width / 2,
      fromY: card.top + card.height / 2,
      toX: site.x,
      toY: site.y,
      count: 10,
      color: '#FBD000',
      size: 14,
    });
    [0, 0.26, 0.52, 0.78].forEach((d) => playHammer(d));
    fxBus.comicText({ text: '뚝딱뚝딱!', x: site.x, y: site.y - 70, color: '#FBD000' });

    // Phase 2: the piece drops into place.
    later(() => {
      setScaffold(null);
      setHiddenId(null);
      setDropId(piece.id);
      playBuildDone();
      fxBus.burst({ x: site.x, y: site.y, color: '#FBD000', count: 28 });
      fxBus.shockwave({ x: site.x, y: site.y, color: '#FDE68A' });
      showToast(`${piece.emoji} ${piece.line}`, 'good');
      speak(piece.line);
    }, BUILD_MS);

    later(() => {
      busyRef.current = false;
      if (res.eraCompleted) {
        const era = CASTLE_ERAS[res.eraCompleted - 1];
        // Special characters arrive with a finished era (they used to be bought in a shop).
        const arrivals = (res.newCharacters || []).map(
          (c) => `${c.name}${hasBatchim(c.name) ? '이' : '가'} 우리 성에 찾아왔어요!`,
        );
        setCelebrate({ ...era, chars: res.newCharacters || [], arrivals });
        playFanfare();
        fxBus.confetti({ count: 90 });
        later(() => speak([era.doneLine, ...arrivals].join(' ')), 600);
      }
    }, BUILD_MS + 700);
  };

  const nextId = CASTLE_PIECES.find((p) => statuses[p.id].state === 'ready')?.id
    || CASTLE_PIECES.find((p) => statuses[p.id].state !== 'built' && statuses[p.id].state !== 'locked')?.id;

  const eraLabel = currentEra > CASTLE_ERAS.length ? '완성!' : `${currentEra}단계`;

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden flex flex-col bg-gradient-to-b from-[#3f8fe0] to-[#9ed8ff]">
      <TopHud
        backLabel="홈"
        onBack={onBackHome}
        centerSlot={
          <div className="hud-pill rounded-2xl bg-gradient-to-b from-[#FFE44D] to-[#FBD000] px-5 py-1.5 font-game text-xl text-slate-950 whitespace-nowrap">
            🏰 내 성 짓기
          </div>
        }
      />

      <main className="relative z-10 flex-1 min-h-0 flex gap-3 px-4 pb-4">
        {/* ── Castle scene ── */}
        <section
          ref={sceneRef}
          className="mario-card relative flex-1 min-w-0 rounded-3xl overflow-hidden bg-gradient-to-b from-[#3a78bb] to-[#e9e4cf]"
        >
          <CastleView
            svgRef={svgRef}
            built={castleBuilt}
            hiddenId={hiddenId}
            dropId={dropId}
            scaffold={scaffold}
            className="absolute inset-0 w-full h-full"
          />

          <div className="absolute top-3 left-3 hud-pill rounded-2xl bg-[#FFFDF5]/95 px-3 py-2 flex items-center gap-3">
            <span className="rounded-xl bg-gradient-to-b from-[#FF4642] to-[#E52521] border-2 border-slate-900 px-2 py-0.5 font-game text-sm text-white">
              {eraLabel}
            </span>
            <div className="leading-tight">
              <div className="font-game text-xl text-slate-950">{title}</div>
              <div className="mt-1 flex items-center gap-2">
                <div className="w-32 h-3 rounded-full bg-slate-200 border-2 border-slate-900 overflow-hidden">
                  <div
                    className="h-full bg-[#FBD000] transition-all duration-500"
                    style={{ width: `${(builtCount / CASTLE_PIECES.length) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-black text-slate-700 tabular-nums">
                  {builtCount}/{CASTLE_PIECES.length}
                </span>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.key}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={`absolute bottom-3 left-1/2 -translate-x-1/2 max-w-[92%] hud-pill rounded-2xl px-4 py-2.5 font-game text-lg text-center ${
                  toast.tone === 'good'
                    ? 'bg-[#FFFDF5] text-emerald-700'
                    : toast.tone === 'warn'
                      ? 'bg-amber-50 text-rose-600'
                      : 'bg-[#FFFDF5] text-slate-800'
                }`}
              >
                {toast.text}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* ── Build list ── */}
        <aside className="mario-card w-[330px] lg:w-[360px] shrink-0 rounded-3xl bg-[#FFFDF5] flex flex-col overflow-hidden">
          <div className="shrink-0 px-4 py-2.5 border-b-[3px] border-slate-900 bg-[#38A3FF]">
            <h2 className="font-game text-xl text-white mario-text-outline">무엇을 지을까?</h2>
          </div>
          <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-4">
            {CASTLE_ERAS.map((era) => {
              const pieces = CASTLE_PIECES.filter((p) => p.era === era.id);
              const doneCount = pieces.filter((p) => castleBuilt.includes(p.id)).length;
              const eraLocked = era.id > currentEra;
              return (
                <div key={era.id}>
                  <div className="flex items-center gap-2 mb-2 px-1">
                    <span className="text-xl">{era.emoji}</span>
                    <span className="font-game text-lg" style={{ color: era.color }}>
                      {era.id}단계 {era.name}
                    </span>
                    <span className="ml-auto text-xs font-black text-slate-500 tabular-nums">
                      {eraLocked ? <Lock className="w-4 h-4" /> : `${doneCount}/${pieces.length}`}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {pieces.map((piece) => {
                      const st = statuses[piece.id].state;
                      const built = st === 'built';
                      const ready = st === 'ready';
                      const locked = st === 'locked';
                      return (
                        <motion.button
                          key={piece.id}
                          type="button"
                          data-next={piece.id === nextId ? 'true' : undefined}
                          whileTap={{ scale: 0.97 }}
                          onClick={(e) => handleTap(piece, e)}
                          className={`w-full min-h-[68px] rounded-2xl border-[3px] border-slate-900 px-2.5 py-2 flex items-center gap-2.5 text-left cursor-pointer shadow-[0_4px_0_#0f172a] ${
                            built
                              ? 'bg-emerald-100'
                              : ready
                                ? 'bg-gradient-to-b from-[#FFF3A3] to-[#FFD84D]'
                                : locked
                                  ? 'bg-slate-200 opacity-70'
                                  : 'bg-white'
                          }`}
                        >
                          <PieceIcon piece={piece} locked={locked} />
                          <span className="min-w-0 flex-1">
                            <span className="block font-game text-lg text-slate-950 leading-tight truncate">
                              {piece.name}
                            </span>
                            {built ? (
                              <span className="mt-0.5 inline-flex items-center gap-1 text-sm font-black text-emerald-700">
                                <Check className="w-4 h-4 stroke-[3]" /> 지었어요
                              </span>
                            ) : st === 'needs' ? (
                              <span className="block text-xs font-bold text-slate-500 truncate">{statuses[piece.id].line}</span>
                            ) : (
                              <span className="mt-0.5 flex items-center gap-1.5">
                                <CostChip
                                  icon={<Coins className="w-3.5 h-3.5 text-amber-500" />}
                                  value={piece.coins}
                                  short={!locked && coins < piece.coins}
                                />
                                {piece.stars > 0 && (
                                  <CostChip
                                    icon={<Star className="w-3.5 h-3.5 fill-[#FBD000] text-amber-500" />}
                                    value={piece.stars}
                                    short={!locked && stars < piece.stars}
                                  />
                                )}
                              </span>
                            )}
                          </span>
                          {ready && (
                            <motion.span
                              animate={{ scale: [1, 1.08, 1] }}
                              transition={{ repeat: Infinity, duration: 1.1 }}
                              className="shrink-0 rounded-xl bg-gradient-to-b from-[#34D058] to-[#22B14C] border-2 border-slate-900 px-3 py-2 font-game text-base text-white"
                            >
                              짓기!
                            </motion.span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </main>

      {/* ── Era complete celebration ── */}
      <AnimatePresence>
        {celebrate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 p-6"
          >
            <motion.div
              initial={{ scale: 0.6, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              className="mario-card rounded-3xl bg-[#FFFDF5] px-10 py-7 flex flex-col items-center gap-3 text-center max-w-md"
            >
              <div className="text-7xl">{celebrate.id === CASTLE_ERAS.length ? '👑' : '🎉'}</div>
              <h2 className="font-game text-3xl" style={{ color: celebrate.color }}>
                {celebrate.doneTitle}
              </h2>
              <p className="font-game text-lg text-slate-700">{celebrate.doneLine}</p>
              {celebrate.chars?.map((char, i) => (
                <motion.div
                  key={char.id}
                  initial={{ opacity: 0, scale: 0.7, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: 0.5, type: 'spring', stiffness: 240, damping: 14 }}
                  className="w-full rounded-2xl border-[3px] border-slate-900 bg-gradient-to-b from-[#FFF3A3] to-[#FFD84D] p-2.5 flex items-center gap-3 shadow-[0_4px_0_#0f172a]"
                >
                  <AssetImage
                    src={`${char.assetBase}_idle.png`}
                    variant="character"
                    label={char.name}
                    accentColor={char.accentColor}
                    className="h-24 w-24 shrink-0 rounded-xl bg-white"
                  />
                  <div className="text-left leading-tight">
                    <div className="text-xs font-black text-rose-600">특수 캐릭터 도착!</div>
                    <div className="font-game text-xl text-slate-950">{char.name}</div>
                    <div className="font-game text-sm text-slate-700">{celebrate.arrivals[i]}</div>
                  </div>
                </motion.div>
              ))}
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setCelebrate(null);
                }}
                className="mario-btn mt-2 min-h-[56px] px-8 rounded-2xl bg-gradient-to-b from-[#34D058] to-[#22B14C] font-game text-xl text-white cursor-pointer"
              >
                와! 좋아요
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
