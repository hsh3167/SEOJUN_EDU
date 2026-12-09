export const IRON_TREASURES = [
  {
    id: 'iron-key',
    name: '쇠열쇠',
    material: '철',
    isMagnetic: true,
    emoji: '🗝️',
    fact: '쇠열쇠는 철로 만들어져서 자석에 찰싹 붙어요!',
  },
  {
    id: 'iron-nail',
    name: '철 못',
    material: '철',
    isMagnetic: true,
    emoji: '🔩',
    fact: '철 못과 나사는 철이 들어 있어서 자석이 쏙 끌어당겨요!',
  },
  {
    id: 'iron-clip',
    name: '철 클립',
    material: '철',
    isMagnetic: true,
    emoji: '📎',
    fact: '종이를 집는 철 클립은 자석에 아주 잘 붙는 친구예요!',
  },
  {
    id: 'iron-scissors',
    name: '쇠가위',
    material: '철',
    isMagnetic: true,
    emoji: '✂️',
    fact: '가위 날은 단단한 철이라서 자석에 찰싹 붙어요!',
  },
  {
    id: 'iron-hammer',
    name: '쇠망치',
    material: '철',
    isMagnetic: true,
    emoji: '🔨',
    fact: '망치 머리는 튼튼한 철! 자석의 힘으로 번쩍 올라와요!',
  },
  {
    id: 'iron-lock',
    name: '쇠자물쇠',
    material: '철',
    isMagnetic: true,
    emoji: '🔒',
    fact: '단단한 쇠자물쇠 안에도 철이 들어 있어 자석에 붙어요!',
  },
  {
    // Note: household stainless spoons are usually NOT magnetic, so a spoon is
    // deliberately not used here (kids may test it at home and get confused).
    id: 'iron-pushpin',
    name: '철 압정',
    material: '철',
    isMagnetic: true,
    emoji: '📌',
    fact: '게시판에 꽂는 압정의 뾰족한 침은 철이라서 자석에 쏙 붙어요!',
  },
  {
    id: 'iron-gear',
    name: '철 톱니바퀴',
    material: '철',
    isMagnetic: true,
    emoji: '⚙️',
    fact: '기계의 튼튼한 철 톱니바퀴는 자석에 착 달라붙어요!',
  },
];

export const EVERYDAY_DECOYS = [
  {
    id: 'wood-block',
    name: '나무 블록',
    material: '나무',
    isMagnetic: false,
    emoji: '🟫',
    fact: '나무 블록은 철이 아니라서 자석에 붙지 않아요!',
  },
  {
    id: 'rubber-duck',
    name: '고무 오리',
    material: '고무',
    isMagnetic: false,
    emoji: '🦆',
    fact: '고무로 만든 장난감은 자석에 끌려오지 않아요!',
  },
  {
    id: 'plastic-cup',
    name: '플라스틱 컵',
    material: '플라스틱',
    isMagnetic: false,
    emoji: '🥤',
    fact: '가벼운 플라스틱은 자석과 친구가 아니에요!',
  },
  {
    id: 'glass-marble',
    name: '유리 구슬',
    material: '유리',
    isMagnetic: false,
    emoji: '🔮',
    fact: '반짝이는 유리 구슬도 철이 없어서 붙지 않아요!',
  },
  {
    id: 'paper-boat',
    name: '종이배',
    material: '종이',
    isMagnetic: false,
    emoji: '⛵',
    fact: '종이는 자석의 힘을 느끼지 못해요!',
  },
  {
    id: 'wood-pencil',
    name: '나무 연필',
    material: '나무',
    isMagnetic: false,
    emoji: '✏️',
    fact: '연필 몸통은 나무라서 자석에 안 붙어요!',
  },
];

export const NON_MAGNETIC_METALS = [
  {
    id: 'alu-can',
    name: '알루미늄 캔',
    material: '알루미늄(금속)',
    isMagnetic: false,
    emoji: '🥫',
    fact: '함정! 알루미늄은 반짝이는 금속이지만 철이 아니라서 자석에 안 붙어요!',
  },
  {
    id: 'gold-ring',
    name: '금반지',
    material: '금(금속)',
    isMagnetic: false,
    emoji: '💍',
    fact: '함정! 금은 반짝이지만 철이 아니기 때문에 자석에 안 붙어요!',
  },
  {
    id: 'copper-coin',
    name: '구리 동전',
    material: '구리(금속)',
    isMagnetic: false,
    emoji: '🟤',
    fact: '함정! 구리도 금속이지만 자석에 붙지 않아요!',
  },
  {
    id: 'silver-trophy',
    name: '은 트로피',
    material: '은(금속)',
    isMagnetic: false,
    emoji: '🏆',
    fact: '함정! 은도 철이 아니므로 자석에 끌려오지 않아요!',
  },
];

export const GOLDEN_CHEST = {
  id: 'golden-iron-chest',
  name: '철 보물 상자',
  material: '철 + 보물',
  isMagnetic: true,
  isHazard: false,
  bonusPoints: 2,
  emoji: '🧰',
  fact: '튼튼한 철로 만든 보물 상자라 자석에 붙어요! 한 번에 +2점 보너스예요!',
};

export const PUFFERFISH_HAZARD = {
  id: 'pufferfish',
  name: '가시 복어',
  material: '바다 생물',
  isMagnetic: false,
  isHazard: true,
  bonusPoints: 0,
  emoji: '🐡',
  fact: '앗 따가워! 헤엄치는 가시 복어에 닿으면 하트가 1개 줄어들어요!',
};

export const FISHING_TARGETS = {
  easy: 6,
  normal: 8,
  challenge: 10,
};

export const FISHING_TIME_LIMIT = 60;

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates drifting pond entities for the 60fps Canvas Magnet Arcade.
 */
export function createPondEntities(difficulty = 'easy', width = 800, height = 420) {
  const safeW = Math.max(420, width);
  const safeH = Math.max(260, height);
  const minX = 56;
  const maxX = safeW - 56;
  const minY = safeH * 0.30;
  const maxY = safeH * 0.86;

  let pool = [];
  if (difficulty === 'challenge') {
    pool = [
      ...shuffle(IRON_TREASURES).slice(0, 8).map((i) => ({ ...i, isHazard: false, bonusPoints: 1 })),
      { ...GOLDEN_CHEST },
      { ...GOLDEN_CHEST, id: 'golden-iron-chest-2' },
      ...shuffle(NON_MAGNETIC_METALS).slice(0, 4).map((i) => ({ ...i, isHazard: false, bonusPoints: 0 })),
      ...shuffle(EVERYDAY_DECOYS).slice(0, 1).map((i) => ({ ...i, isHazard: false, bonusPoints: 0 })),
      { ...PUFFERFISH_HAZARD, id: 'pufferfish-1' },
      { ...PUFFERFISH_HAZARD, id: 'pufferfish-2' },
    ];
  } else if (difficulty === 'normal') {
    pool = [
      ...shuffle(IRON_TREASURES).slice(0, 7).map((i) => ({ ...i, isHazard: false, bonusPoints: 1 })),
      { ...GOLDEN_CHEST },
      ...shuffle(NON_MAGNETIC_METALS).slice(0, 2).map((i) => ({ ...i, isHazard: false, bonusPoints: 0 })),
      ...shuffle(EVERYDAY_DECOYS).slice(0, 3).map((i) => ({ ...i, isHazard: false, bonusPoints: 0 })),
      { ...PUFFERFISH_HAZARD, id: 'pufferfish-1' },
    ];
  } else {
    pool = [
      ...shuffle(IRON_TREASURES).slice(0, 6).map((i) => ({ ...i, isHazard: false, bonusPoints: 1 })),
      { ...GOLDEN_CHEST },
      ...shuffle(EVERYDAY_DECOYS).slice(0, 4).map((i) => ({ ...i, isHazard: false, bonusPoints: 0 })),
    ];
  }

  const placed = [];
  const shuffled = shuffle(pool);
  const cols = Math.min(5, Math.max(3, Math.ceil(Math.sqrt(shuffled.length * 1.4))));
  const rows = Math.ceil(shuffled.length / cols);
  const cellW = (maxX - minX) / cols;
  const cellH = (maxY - minY) / rows;

  shuffled.forEach((item, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const jitterX = (Math.random() - 0.5) * cellW * 0.45;
    const jitterY = (Math.random() - 0.5) * cellH * 0.4;
    const x = Math.min(maxX, Math.max(minX, minX + (col + 0.5) * cellW + jitterX));
    const y = Math.min(maxY, Math.max(minY, minY + (row + 0.5) * cellH + jitterY));

    const speedBase = item.isHazard
      ? difficulty === 'challenge'
        ? 86
        : 64
      : item.bonusPoints > 1
        ? 24
        : difficulty === 'challenge'
          ? 34
          : 20;

    const dirX = Math.random() < 0.5 ? -1 : 1;
    const dirY = (Math.random() - 0.5) * 0.55;

    placed.push({
      ...item,
      uid: `${item.id}-${idx}`,
      x,
      y,
      vx: dirX * (speedBase * (0.75 + Math.random() * 0.5)),
      vy: dirY * speedBase,
      radius: item.isHazard ? 27 : item.bonusPoints > 1 ? 30 : 25,
      caught: false,
      snapped: false,
      phase: Math.random() * Math.PI * 2,
    });
  });

  return placed;
}

/**
 * Legacy helper preserved for backward compatibility.
 */
export function generateFishingRound(difficulty = 'easy') {
  const treasures = shuffle(IRON_TREASURES).slice(0, 4);
  let decoys = [];

  if (difficulty === 'challenge') {
    decoys = [
      ...shuffle(NON_MAGNETIC_METALS).slice(0, 3),
      ...shuffle(EVERYDAY_DECOYS).slice(0, 1),
    ];
  } else if (difficulty === 'normal') {
    decoys = [
      ...shuffle(NON_MAGNETIC_METALS).slice(0, 1),
      ...shuffle(EVERYDAY_DECOYS).slice(0, 3),
    ];
  } else {
    decoys = shuffle(EVERYDAY_DECOYS).slice(0, 4);
  }

  return shuffle([...treasures, ...decoys]).map((item) => ({
    ...item,
    caught: false,
  }));
}

export function evaluateFishingPick(item) {
  if (item.isHazard) {
    return {
      ok: false,
      message: item.fact,
    };
  }
  if (item.isMagnetic) {
    return {
      ok: true,
      message: `철 보물 [${item.name}] 낚시 성공! ${item.fact}`,
    };
  }
  return {
    ok: false,
    message: `앗! ${item.fact}`,
  };
}
