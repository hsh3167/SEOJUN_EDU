/**
 * Stage 1-10 「기차역 시계 & 길이」 pure logic.
 * Each train = a clock task (set or read the departure time, 1-minute precision)
 * + a bridge task (lay cm/m rail pieces so they add up exactly to the gap).
 */

export const TRAINS_PER_SESSION = 5;

export const TRAIN_DIFFICULTIES = {
  easy: {
    id: 'easy',
    label: '쉬움',
    icon: '🚃',
    desc: '5분 단위 시계 · 1m 안쪽 다리',
  },
  normal: {
    id: 'normal',
    label: '보통',
    icon: '🚄',
    desc: '1분 단위 시계 · 1m 넘는 다리',
  },
  challenge: {
    id: 'challenge',
    label: '도전',
    icon: '🚀',
    desc: '몇 분 뒤 출발? · cm로만 쓴 다리',
  },
};

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* ------------------------------- Time helpers ------------------------------ */

export function normHour(h) {
  const r = ((h - 1) % 12 + 12) % 12;
  return r + 1; // 1..12
}

export function addMinutes(hour, minute, delta) {
  const total = ((hour % 12) * 60 + minute + delta + 720 * 10) % 720;
  return { hour: normHour(Math.floor(total / 60) || 12), minute: total % 60 };
}

export function formatTime(hour, minute) {
  return minute === 0 ? `${hour}시` : `${hour}시 ${minute}분`;
}

/** Child-friendly explanation of how to read a clock showing hour:minute. */
export function explainClock(hour, minute) {
  const next = normHour(hour + 1);
  const hourPart =
    minute === 0
      ? `짧은 바늘이 ${hour}을(를) 딱 가리키니까 ${hour}시`
      : `짧은 바늘이 ${hour}와(과) ${next} 사이에 있으니까 ${hour}시`;
  const five = Math.floor(minute / 5);
  const rest = minute % 5;
  let minutePart;
  if (minute === 0) {
    minutePart = '긴 바늘이 12에 있으니까 0분(정각)';
  } else if (rest === 0) {
    minutePart = `긴 바늘이 ${five}을(를) 가리키니까 5씩 ${five}번 = ${minute}분`;
  } else if (five === 0) {
    minutePart = `긴 바늘이 12에서 작은 눈금 ${rest}칸 → ${minute}분`;
  } else {
    minutePart = `긴 바늘이 ${five}에서 작은 눈금 ${rest}칸 더 → ${five * 5} + ${rest} = ${minute}분`;
  }
  return `${hourPart}, ${minutePart}!`;
}

function makeReadOptions(hour, minute) {
  const correct = `${hour}:${minute}`;
  const pool = new Map([[correct, { hour, minute }]]);
  const add = (h, m) => {
    if (m < 0 || m > 59) return;
    const key = `${normHour(h)}:${m}`;
    if (!pool.has(key) && pool.size < 4) pool.set(key, { hour: normHour(h), minute: m });
  };
  // Classic mix-ups: reading the number the minute hand is near as minutes,
  // taking the next hour when the hour hand is past the middle, off-by-one/five.
  const nearNumber = Math.round(minute / 5) % 12 || 12;
  if (nearNumber !== minute) add(hour, nearNumber);
  if (minute >= 25) add(hour + 1, minute);
  else add(hour - 1, minute);
  add(hour, minute + (minute % 5 === 0 ? 5 : 1));
  add(hour, minute - (minute % 5 === 0 ? 5 : 1));
  add(hour, (minute + 10) % 60);
  add(hour + 1, minute);
  return shuffle([...pool.values()]);
}

/**
 * Clock task for train #index.
 * - easy: 5-minute times, alternating "set the clock" and "read the clock".
 * - normal: any minute, alternating set/read.
 * - challenge: "now X, departs N minutes later" (set) alternating with 1-minute reads.
 */
export function generateClockTask(difficulty = 'easy', index = 0, prevKey = '') {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const hour = randInt(1, 12);
    const minute = difficulty === 'easy' ? randInt(1, 11) * 5 : randInt(1, 58);
    const key = `${hour}:${minute}`;
    if (key === prevKey) continue;

    const isRead = index % 2 === 1;
    if (isRead) {
      return {
        key,
        type: 'read',
        hour,
        minute,
        options: makeReadOptions(hour, minute),
        explain: explainClock(hour, minute),
      };
    }

    if (difficulty === 'challenge') {
      const later = [5, 10, 15, 20, 25, 30][randInt(0, 5)] + (Math.random() < 0.5 ? 0 : randInt(1, 4));
      const start = addMinutes(hour, minute, -later);
      return {
        key,
        type: 'later',
        hour,
        minute,
        later,
        startHour: start.hour,
        startMinute: start.minute,
        explain: `${formatTime(start.hour, start.minute)}에서 ${later}분 뒤는 ${formatTime(hour, minute)}! ${explainClock(hour, minute)}`,
      };
    }

    return {
      key,
      type: 'set',
      hour,
      minute,
      startHour: 12,
      startMinute: 0,
      explain: explainClock(hour, minute),
    };
  }
  return generateClockTask(difficulty, index, '');
}

/* ------------------------------ Length helpers ----------------------------- */

export const PIECE_STYLES = {
  5: { color: '#F472B6', dark: '#9D174D' },
  10: { color: '#FBD000', dark: '#A16207' },
  20: { color: '#34D058', dark: '#166534' },
  30: { color: '#22D3EE', dark: '#0E7490' },
  50: { color: '#38A3FF', dark: '#1D4ED8' },
  100: { color: '#E52521', dark: '#7F1D1D' },
};

/** 140 -> "1m 40cm", 100 -> "1m", 60 -> "60cm" (mode 'mcm'); always "140cm" in mode 'cm'. */
export function formatLength(cm, mode = 'mcm') {
  if (mode === 'cm' || cm < 100) return `${cm}cm`;
  const m = Math.floor(cm / 100);
  const rest = cm % 100;
  return rest === 0 ? `${m}m` : `${m}m ${rest}cm`;
}

const INVENTORIES = {
  easy: [50, 20, 20, 10, 10, 10],
  normal: [100, 50, 20, 20, 10, 10],
  challenge: [100, 50, 30, 20, 10, 5, 5],
};

/** Can `target` be made from a sub-multiset of `pieces`? (tiny subset-sum) */
export function canMake(target, pieces) {
  if (target === 0) return true;
  if (target < 0) return false;
  let reachable = new Set([0]);
  for (const p of pieces) {
    const next = new Set(reachable);
    reachable.forEach((r) => {
      if (r + p <= target) next.add(r + p);
    });
    reachable = next;
    if (reachable.has(target)) return true;
  }
  return reachable.has(target);
}

/**
 * Bridge task: the gap is built from a random subset of the inventory so it is
 * always solvable. Pieces get ids so the tray can track which are used.
 */
export function generateBridgeTask(difficulty = 'easy', prevGap = 0) {
  const inventory = INVENTORIES[difficulty] || INVENTORIES.easy;
  const [minGap, maxGap] =
    difficulty === 'easy' ? [40, 100] : difficulty === 'normal' ? [110, 190] : [105, 195];

  for (let attempt = 0; attempt < 400; attempt += 1) {
    const picks = shuffle(inventory).slice(0, randInt(2, Math.min(5, inventory.length)));
    const gap = picks.reduce((a, b) => a + b, 0);
    if (gap < minGap || gap > maxGap || gap === prevGap) continue;
    if (inventory.includes(gap)) continue; // never solvable with a single piece
    return {
      gapCm: gap,
      displayMode: difficulty === 'challenge' ? 'cm' : 'mcm',
      pieces: inventory
        .slice()
        .sort((a, b) => b - a)
        .map((len, i) => ({ id: `p${i}-${len}`, len })),
    };
  }
  return { gapCm: 70, displayMode: 'mcm', pieces: [50, 20, 10].map((len, i) => ({ id: `p${i}`, len })) };
}

/** Best next piece for the hint: one that fits and still leaves the rest solvable. */
export function suggestPiece(remaining, available) {
  const sorted = [...available].sort((a, b) => b.len - a.len);
  for (const piece of sorted) {
    if (piece.len > remaining) continue;
    const others = sorted.filter((p) => p.id !== piece.id).map((p) => p.len);
    if (canMake(remaining - piece.len, others)) return piece;
  }
  return null;
}
