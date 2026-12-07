/**
 * "내 성 짓기" — the place where coins 🪙 and stars ⭐ from stages are spent.
 *
 * The castle grows in three eras: 나무 요새 → 돌 성 → 큰 왕성.
 * All pieces of an era must be built before the next era opens.
 * Costs are tuned so one piece needs roughly 2~3 cleared stages
 * (a quest stage gives ~50~80 clear coins + ~10 coins per right answer + 1~3 stars).
 */

export const CASTLE_ERAS = [
  {
    id: 1,
    name: '나무 요새',
    objName: '나무 요새를',
    emoji: '🌲',
    color: '#B45309',
    doneTitle: '나무 요새 완성!',
    doneLine: '나무 요새 완성! 이제 돌 성을 지을 수 있어요!',
  },
  {
    id: 2,
    name: '돌 성',
    objName: '돌 성을',
    emoji: '🧱',
    color: '#475569',
    doneTitle: '돌 성 완성!',
    doneLine: '튼튼한 돌 성 완성! 이제 큰 왕성을 지을 수 있어요!',
  },
  {
    id: 3,
    name: '큰 왕성',
    objName: '큰 왕성을',
    emoji: '👑',
    color: '#CA8A04',
    doneTitle: '큰 왕성 완성!',
    doneLine: '큰 왕성 완성! 우리 왕국 최고의 성이에요!',
  },
];

/**
 * `anchor` is where the piece sits in the castle scene (SVG viewBox 960x540),
 * used for the scaffolding animation and the sparkle burst.
 */
export const CASTLE_PIECES = [
  // ── 1단계 나무 요새 ──
  { id: 'palisade', era: 1, name: '나무 울타리', emoji: '🌲', desc: '뾰족한 통나무 울타리', coins: 80, stars: 0, line: '나무 울타리를 세웠어요!', anchor: { x: 480, y: 360 } },
  { id: 'watchtower', era: 1, name: '나무 망루', emoji: '🔭', desc: '멀리 보는 높은 망루', coins: 120, stars: 0, line: '높은 나무 망루를 지었어요!', anchor: { x: 630, y: 260 } },
  { id: 'woodgate', era: 1, name: '나무 성문', emoji: '🚪', desc: '쾅! 닫히는 나무 문', coins: 120, stars: 1, line: '나무 성문을 달았어요!', anchor: { x: 480, y: 370 } },
  { id: 'campfire', era: 1, name: '모닥불', emoji: '🔥', desc: '따뜻한 모닥불', coins: 100, stars: 1, line: '따뜻한 모닥불을 피웠어요!', anchor: { x: 170, y: 445 } },
  { id: 'flag', era: 1, name: '깃발', emoji: '🚩', desc: '우리 성의 깃발', coins: 150, stars: 2, line: '펄럭펄럭 깃발을 달았어요!', anchor: { x: 640, y: 180 } },

  // ── 2단계 돌 성 ──
  { id: 'stonewall', era: 2, name: '돌 성벽', emoji: '🧱', desc: '튼튼한 돌로 쌓은 벽', coins: 200, stars: 2, line: '튼튼한 돌 성벽을 쌓았어요!', anchor: { x: 480, y: 330 } },
  { id: 'tower-l', era: 2, name: '왼쪽 돌 탑', emoji: '🗼', desc: '왼쪽을 지키는 탑', coins: 220, stars: 2, line: '왼쪽 돌 탑을 올렸어요!', anchor: { x: 265, y: 270 } },
  { id: 'tower-r', era: 2, name: '오른쪽 돌 탑', emoji: '🗼', desc: '오른쪽을 지키는 탑', coins: 220, stars: 2, line: '오른쪽 돌 탑을 올렸어요!', anchor: { x: 695, y: 270 } },
  { id: 'biggate', era: 2, name: '쇠창살 성문', emoji: '⛓️', desc: '드르륵 올라가는 창살 문', coins: 250, stars: 3, line: '쇠창살 성문을 만들었어요!', anchor: { x: 480, y: 320 } },
  { id: 'moat', era: 2, name: '해자', emoji: '🌊', desc: '성을 둘러싼 물길', coins: 250, stars: 3, line: '성 앞에 물길, 해자를 팠어요!', anchor: { x: 330, y: 425 } },
  { id: 'drawbridge', era: 2, name: '도개교', emoji: '🌉', desc: '물 위를 건너는 다리', coins: 220, stars: 2, line: '물 위에 도개교를 놓았어요!', anchor: { x: 480, y: 425 } },
  { id: 'smithy', era: 2, name: '대장간', emoji: '⚒️', desc: '땅땅! 칼과 방패를 만들어요', coins: 250, stars: 3, line: '땅땅! 대장간을 열었어요!', anchor: { x: 130, y: 370 } },
  { id: 'stable', era: 2, name: '마구간', emoji: '🐴', desc: '말들이 쉬는 집', coins: 250, stars: 3, line: '히힝! 마구간을 지었어요!', anchor: { x: 835, y: 370 } },

  // ── 3단계 큰 왕성 ──
  { id: 'keep', era: 3, name: '큰 성채', emoji: '🏰', desc: '왕이 사는 높은 성', coins: 400, stars: 5, line: '하늘까지 닿는 큰 성채를 지었어요!', anchor: { x: 480, y: 180 } },
  { id: 'goldroof', era: 3, name: '금빛 지붕', emoji: '✨', desc: '반짝반짝 금 지붕', coins: 350, stars: 4, line: '지붕이 금빛으로 반짝여요!', anchor: { x: 480, y: 90 } },
  { id: 'knights', era: 3, name: '기사', emoji: '🛡️', desc: '성을 지키는 용감한 기사', coins: 300, stars: 3, line: '용감한 기사들이 왔어요!', anchor: { x: 480, y: 460 } },
  { id: 'villagers', era: 3, name: '마을 백성', emoji: '🏘️', desc: '성 옆 마을과 사람들', coins: 300, stars: 3, line: '마을에 백성들이 이사 왔어요!', anchor: { x: 90, y: 320 } },
  { id: 'garden', era: 3, name: '꽃밭과 나무', emoji: '🌷', desc: '알록달록 꽃밭', coins: 250, stars: 2, line: '알록달록 꽃밭을 만들었어요!', anchor: { x: 300, y: 505 } },
  { id: 'banners', era: 3, name: '왕관 깃발', emoji: '👑', desc: '성벽에 거는 왕의 깃발', coins: 300, stars: 3, line: '왕관 깃발을 걸었어요!', anchor: { x: 400, y: 320 } },
  { id: 'fountain', era: 3, name: '분수', emoji: '⛲', desc: '시원한 물이 솟는 분수', coins: 320, stars: 3, line: '시원한 분수를 만들었어요!', anchor: { x: 480, y: 495 } },
  { id: 'fireworks', era: 3, name: '불꽃놀이', emoji: '🎆', desc: '성 완성 축하 잔치', coins: 500, stars: 6, line: '펑펑! 성 완성 불꽃놀이예요!', anchor: { x: 480, y: 120 } },
];

export const CASTLE_PIECES_BY_ID = Object.fromEntries(CASTLE_PIECES.map((p) => [p.id, p]));

/** The first era that still has an unbuilt piece (4 when everything is built). */
export function getCurrentEra(built = []) {
  const set = new Set(built);
  const open = CASTLE_ERAS.find((era) =>
    CASTLE_PIECES.some((p) => p.era === era.id && !set.has(p.id)),
  );
  return open ? open.id : CASTLE_ERAS.length + 1;
}

/** How many eras are finished (0~3). */
export function getCompletedEras(built = []) {
  return getCurrentEra(built) - 1;
}

/** Block Tycoon shop background level (1~4): one step up per finished castle era. */
export function getShopLevel(built = []) {
  return Math.min(4, 1 + getCompletedEras(built));
}

/** What the castle is called right now, e.g. "나무 요새" while era 1 is being built. */
export function getCastleTitle(built = []) {
  if (!built.length) return '빈 땅';
  const era = getCurrentEra(built);
  if (era > CASTLE_ERAS.length) return '전설의 왕성';
  return CASTLE_ERAS[era - 1].name;
}

/** "나무 망루" -> "나무 망루를", "해자" -> "해자를", "돌 성벽" -> "돌 성벽을" */
export function withObjectJosa(word) {
  const code = word.charCodeAt(word.length - 1);
  const batchim = code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 !== 0;
  return `${word}${batchim ? '을' : '를'}`;
}

/** The next piece to build: pieces are built one by one in CASTLE_PIECES order. */
export function getNextPiece(built = []) {
  const set = new Set(built);
  return CASTLE_PIECES.find((p) => !set.has(p.id)) || null;
}

/**
 * How many pieces from the start of the build order are built.
 * The painted castle picture for that step is `castle/step_NN` (00 = empty land).
 */
export function getCastleStep(built = []) {
  const set = new Set(built);
  const idx = CASTLE_PIECES.findIndex((p) => !set.has(p.id));
  return idx === -1 ? CASTLE_PIECES.length : idx;
}

/**
 * Can this piece be built now? Pieces go one at a time, in order, so every
 * step matches one painted castle picture.
 * state: 'built' | 'locked' | 'needs' | 'noCoins' | 'noStars' | 'ready'
 */
export function getPieceStatus(piece, { coins = 0, stars = 0, castleBuilt = [] } = {}) {
  const set = new Set(castleBuilt);
  if (set.has(piece.id)) return { state: 'built' };
  const currentEra = getCurrentEra(castleBuilt);
  if (piece.era > currentEra) {
    return { state: 'locked', era: CASTLE_ERAS[currentEra - 1] };
  }
  const next = getNextPiece(castleBuilt);
  if (next && next.id !== piece.id) {
    return { state: 'needs', next, line: `먼저 ${withObjectJosa(next.name)} 지어요!` };
  }
  if (coins < piece.coins) return { state: 'noCoins', missing: piece.coins - coins };
  if (stars < piece.stars) return { state: 'noStars', missing: piece.stars - stars };
  return { state: 'ready' };
}
