import { josa } from '../../quest/q';
export const ROCKET_MISSIONS = {
  easy: {
    id: 'easy',
    label: '달 탐사',
    shortLabel: '달',
    icon: '🌙',
    targetFuel: 6,
    asteroidSpeed: 28,
    tables: [9],
    allowMissing: false,
    hasBoss: false,
    desc: '9단 묶어 세기 집중!',
  },
  normal: {
    id: 'normal',
    label: '화성 탐사',
    shortLabel: '화성',
    icon: '🪐',
    targetFuel: 8,
    asteroidSpeed: 36,
    tables: [6, 7, 8, 9],
    allowMissing: false,
    hasBoss: false,
    desc: '6~9단 혼합 + 보너스 위성!',
  },
  challenge: {
    id: 'challenge',
    label: '은하 보스전',
    shortLabel: '보스',
    icon: '👾',
    targetFuel: 8,
    asteroidSpeed: 42,
    tables: [7, 8, 9],
    allowMissing: true,
    hasBoss: true,
    desc: '빈칸 곱셈으로 우주 보스 격파!',
  },
};

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildTrickExplanation(a, b, answer, mode) {
  if (mode === 'missingB') {
    if (a === 9) {
      const tens = Math.floor(answer / 10);
      return `${answer}의 앞자리 ${tens}보다 1 큰 수 = ${tens + 1}! 실제로 9 × ${b} = 10×${b}(${10 * b}) - ${b} = ${josa(answer, '이에요/예요')}!`;
    }
    return `${a}씩 ${b}번 묶으면 ${josa(answer, '이/가')} 되어요! (${a} × ${b} = ${answer})`;
  }

  if (a === 9) {
    if (b === 1) {
      return '9 × 1은 9가 1묶음! 그대로 9예요!';
    }
    const tens = Math.floor(answer / 10);
    const ones = answer % 10;
    return `9 × ${josa(b, '은/는')} 10×${b}(${10 * b})에서 ${josa(b, '을/를')} 뺀 ${josa(answer, '이에요/예요')}! (${tens}+${ones}=9)`;
  }

  return `${a} × ${b} = ${josa(a, '을/를')} ${b}묶음 모은 ${answer}! (${a}×${b - 1}(${a * (b - 1)}) + ${a} = ${answer})`;
}

function buildChoices(a, b, answer, mode) {
  const correctValue = mode === 'missingB' ? b : answer;
  const pool = new Set([correctValue]);

  if (mode === 'missingB') {
    const candidates = [b - 1, b + 1, b - 2, b + 2, b + 3, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (const c of candidates) {
      if (pool.size >= 4) break;
      if (c >= 1 && c <= 9 && c !== correctValue) {
        pool.add(c);
      }
    }
  } else {
    const swapped =
      answer >= 10 && answer % 10 !== Math.floor(answer / 10)
        ? (answer % 10) * 10 + Math.floor(answer / 10)
        : answer + 3;

    const candidates = shuffle([
      answer - a,
      answer + a,
      answer - 2,
      answer + 2,
      answer - 10,
      answer + 10,
      swapped,
      a * Math.max(1, b - 1) + 1,
    ]);

    for (const c of candidates) {
      if (pool.size >= 4) break;
      if (Number.isInteger(c) && c > 0 && c <= 99 && c !== correctValue) {
        pool.add(c);
      }
    }

    let fallback = Math.max(1, correctValue - 3);
    while (pool.size < 4) {
      if (fallback > 0 && fallback !== correctValue) pool.add(fallback);
      fallback += 1;
    }
  }

  return shuffle([...pool]);
}

/**
 * Generates a multiplication / grouping asteroid wave for Stage 1-3.
 */
// the last few facts asked, so a short mission does not repeat one
const recentKeys = [];

export function generateRocketWave(difficulty = 'easy', waveIndex = 0, prevKey = '') {
  const mission = ROCKET_MISSIONS[difficulty] || ROCKET_MISSIONS.easy;
  let a = 9;
  let b = 2;
  let mode = 'product';
  let key = '';

  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (difficulty === 'easy') {
      a = 9;
      b = 1 + Math.floor(Math.random() * 9);
      mode = 'product';
    } else if (difficulty === 'normal') {
      a = Math.random() < 0.5 ? 9 : [6, 7, 8][Math.floor(Math.random() * 3)];
      b = 2 + Math.floor(Math.random() * 8);
      mode = 'product';
    } else {
      a = mission.tables[Math.floor(Math.random() * mission.tables.length)];
      b = 2 + Math.floor(Math.random() * 8);
      mode = waveIndex % 2 === 1 ? 'missingB' : 'product';
    }
    key = `${mode}-${a}x${b}`;
    if (key !== prevKey && !recentKeys.includes(key)) break;
  }
  recentKeys.push(key);
  if (recentKeys.length > 5) recentKeys.shift();

  const answer = a * b;
  const correctValue = mode === 'missingB' ? b : answer;
  const promptText = mode === 'missingB' ? `${a} × □ = ${answer}` : `${a} × ${b} = ?`;
  const groupingText =
    mode === 'missingB'
      ? `${a}개씩 몇 묶음이면 ${josa(answer, '이/가')} 될까요?`
      : `${a}개씩 ${b}묶음!`;
  const trickExplanation = buildTrickExplanation(a, b, answer, mode);
  const choices = buildChoices(a, b, answer, mode);

  return {
    key,
    a,
    b,
    answer,
    mode,
    promptText,
    groupingText,
    trickExplanation,
    choices,
    correctValue,
  };
}

export function evaluateAsteroidShot(wave, chosenValue) {
  const ok = Number(chosenValue) === wave.correctValue;
  if (ok) {
    return {
      ok: true,
      message: `명중! ${wave.a} × ${wave.b} = ${wave.answer}! 연료 +1 채웠어요!`,
      explanation: wave.trickExplanation,
    };
  }
  return {
    ok: false,
    message: `빗나갔어요! (${chosenValue}은(는) 정답이 아니에요)`,
    explanation: wave.trickExplanation,
  };
}
