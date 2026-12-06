function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function splitDigits(n) {
  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const o = n % 10;
  return { h, t, o };
}

/**
 * Generates a 3-digit borrowing subtraction problem (A - B) matching PRD 7.3:
 * - easy: 1 borrow (ones OR tens only, no middle zero)
 * - normal: 2 borrows (ones AND tens, no middle zero)
 * - challenge: middle zero in A (tens === 0) + ones borrow + tens borrow (e.g. 402 - 158)
 */
export function generateProblem(difficulty = 'easy', forcedPair = null) {
  if (forcedPair) {
    const { a, b } = forcedPair;
    return {
      a,
      b,
      answer: a - b,
      digitsA: splitDigits(a),
      digitsB: splitDigits(b),
      difficulty,
    };
  }

  for (let attempt = 0; attempt < 500; attempt += 1) {
    let aH = randInt(3, 8);
    let aT = 0;
    let aO = 0;
    let bH = randInt(1, aH - 1);
    let bT = 0;
    let bO = 0;

    if (difficulty === 'easy') {
      const onesBorrow = attempt % 2 === 0;
      if (onesBorrow) {
        aO = randInt(1, 6);
        bO = randInt(aO + 1, 9);
        aT = randInt(2, 8);
        bT = randInt(1, aT - 1); // after -1 borrow, tens >= bT
      } else {
        aO = randInt(4, 9);
        bO = randInt(1, aO); // no ones borrow
        aT = randInt(1, 5);
        bT = randInt(aT + 1, 9); // tens borrow
        bH = randInt(1, aH - 1);
      }
    } else if (difficulty === 'normal') {
      aO = randInt(1, 6);
      bO = randInt(aO + 1, 9); // ones borrow
      aT = randInt(1, 6);
      bT = randInt(aT, 9); // (aT - 1) < bT -> tens borrow
      bH = randInt(1, aH - 1);
    } else {
      // challenge: middle zero!
      aH = randInt(3, 9);
      aT = 0;
      aO = randInt(1, 6);
      bO = randInt(aO + 1, 9); // ones borrow triggers 100 -> 10x10 -> 10 -> 10x1
      bT = randInt(2, 8); // ensures tens borrow is clearly visible (9 - bT)
      bH = randInt(1, aH - 1);
    }

    const a = aH * 100 + aT * 10 + aO;
    const b = bH * 100 + bT * 10 + bO;
    if (a > b && a - b >= 10) {
      return {
        a,
        b,
        answer: a - b,
        digitsA: { h: aH, t: aT, o: aO },
        digitsB: { h: bH, t: bT, o: bO },
        difficulty,
      };
    }
  }

  // Deterministic safe fallback
  const fallback =
    difficulty === 'challenge'
      ? { a: 402, b: 158 }
      : difficulty === 'normal'
        ? { a: 523, b: 168 }
        : { a: 352, b: 127 };

  return {
    ...fallback,
    answer: fallback.a - fallback.b,
    digitsA: splitDigits(fallback.a),
    digitsB: splitDigits(fallback.b),
    difficulty,
  };
}

function advancePhaseIfSatisfied(round) {
  const { digitsB } = round.problem;
  const { delivered } = round;
  let phase = round.phase;

  if (phase === 'ones' && delivered.o >= digitsB.o) {
    phase = 'tens';
  }
  if (phase === 'tens' && delivered.t >= digitsB.t) {
    phase = 'hundreds';
  }
  if (phase === 'hundreds' && delivered.h >= digitsB.h) {
    phase = 'complete';
  }

  return phase;
}

export function createRoundState(problem) {
  const initial = {
    problem,
    stock: { ...problem.digitsA },
    delivered: { h: 0, t: 0, o: 0 },
    phase: 'ones',
    borrowLog: {
      hToT: false,
      tToO: false,
      hAfterBorrow: null,
      tAfterHToT: null,
      tAfterTToO: null,
      oAfterTToO: null,
    },
    mistakes: 0,
  };

  return {
    ...initial,
    phase: advancePhaseIfSatisfied(initial),
  };
}

export function getRequiredAction(round) {
  const { stock, delivered, phase, problem } = round;
  const { digitsB } = problem;

  if (phase === 'complete') {
    return {
      type: 'complete',
      activeCol: null,
      guideText: `대성공! 남은 블록은 정확히 ${problem.answer}개예요!`,
      buttonLabel: '거래 완료!',
      progressText: '',
    };
  }

  if (phase === 'ones') {
    const remaining = digitsB.o - delivered.o;
    if (stock.o < remaining) {
      if (stock.t === 0) {
        return {
          type: 'split_100',
          activeCol: 'hundreds',
          guideText:
            '1블록이 모자란데 10블록도 0개예요! 파란색 [100블록 쪼개기]를 누르세요!',
          buttonLabel: '100블록 쪼개기',
          progressText: '100 → 10 × 10',
        };
      }
      return {
        type: 'split_10',
        activeCol: 'tens',
        guideText: '1블록이 모자라요! 노란색 [10블록 쪼개기]를 누르세요!',
        buttonLabel: '10블록 쪼개기',
        progressText: '10 → 1 × 10',
      };
    }
    return {
      type: 'give_1',
      activeCol: 'ones',
      guideText: `1블록을 손님에게 건네주세요! (${delivered.o} / ${digitsB.o})`,
      buttonLabel: '1블록 주기',
      progressText: `${delivered.o} / ${digitsB.o}`,
    };
  }

  if (phase === 'tens') {
    const remaining = digitsB.t - delivered.t;
    if (stock.t < remaining) {
      return {
        type: 'split_100',
        activeCol: 'hundreds',
        guideText: '10블록이 모자라요! 파란색 [100블록 쪼개기]를 누르세요!',
        buttonLabel: '100블록 쪼개기',
        progressText: '100 → 10 × 10',
      };
    }
    return {
      type: 'give_10',
      activeCol: 'tens',
      guideText: `10블록을 손님에게 건네주세요! (${delivered.t} / ${digitsB.t})`,
      buttonLabel: '10블록 주기',
      progressText: `${delivered.t} / ${digitsB.t}`,
    };
  }

  return {
    type: 'give_100',
    activeCol: 'hundreds',
    guideText: `100블록을 손님에게 건네주세요! (${delivered.h} / ${digitsB.h})`,
    buttonLabel: '100블록 주기',
    progressText: `${delivered.h} / ${digitsB.h}`,
  };
}

export function applyAction(round, actionType) {
  const stock = { ...round.stock };
  const delivered = { ...round.delivered };
  const borrowLog = { ...round.borrowLog };

  if (actionType === 'split_100' && stock.h > 0) {
    stock.h -= 1;
    stock.t += 10;
    borrowLog.hToT = true;
    borrowLog.hAfterBorrow = stock.h;
    borrowLog.tAfterHToT = round.problem.digitsA.t + 10;
  } else if (actionType === 'split_10' && stock.t > 0) {
    stock.t -= 1;
    stock.o += 10;
    borrowLog.tToO = true;
    borrowLog.tAfterTToO = stock.t;
    borrowLog.oAfterTToO = stock.o;
  } else if (actionType === 'give_1' && stock.o > 0) {
    stock.o -= 1;
    delivered.o += 1;
  } else if (actionType === 'give_10' && stock.t > 0) {
    stock.t -= 1;
    delivered.t += 1;
  } else if (actionType === 'give_100' && stock.h > 0) {
    stock.h -= 1;
    delivered.h += 1;
  }

  const next = {
    ...round,
    stock,
    delivered,
    borrowLog,
  };

  return {
    ...next,
    phase: advancePhaseIfSatisfied(next),
  };
}

export function getStockValue(stock) {
  return stock.h * 100 + stock.t * 10 + stock.o;
}

export function getPlaceGoalText(round) {
  const { phase, delivered, problem } = round;
  const { digitsB } = problem;
  if (phase === 'complete') {
    return `대성공! 남은 블록은 정확히 ${problem.answer}개예요!`;
  }
  if (phase === 'ones') {
    return `주문 ${problem.b}개 · 1의 자리: ${digitsB.o}개 주기 (${delivered.o}/${digitsB.o}) · 쪼갤지 줄지 직접 선택!`;
  }
  if (phase === 'tens') {
    return `주문 ${problem.b}개 · 10의 자리: ${digitsB.t}개 주기 (${delivered.t}/${digitsB.t}) · 쪼갤지 줄지 직접 선택!`;
  }
  return `주문 ${problem.b}개 · 100의 자리: ${digitsB.h}개 주기 (${delivered.h}/${digitsB.h})`;
}

/**
 * Evaluates any free-choice action clicked by the player against the current round state.
 * Returns { ok: true, nextRound } on a valid move, or { ok: false, reason } on a mistake.
 */
export function evaluatePlayerAction(round, actionType) {
  const required = getRequiredAction(round);
  if (round.phase === 'complete') {
    return { ok: false, reason: '이미 거래가 끝났어요!' };
  }

  if (actionType === required.type) {
    return { ok: true, nextRound: applyAction(round, actionType) };
  }

  const { phase, stock, delivered, problem } = round;
  const { digitsB } = problem;

  if (actionType === 'give_1' && phase === 'ones' && stock.o < digitsB.o - delivered.o) {
    return {
      ok: false,
      reason: '1블록이 모자라요! 먼저 왼쪽 큰 블록을 쪼개서 빌려와야 해요!',
    };
  }
  if (actionType === 'give_10' && phase === 'tens' && stock.t < digitsB.t - delivered.t) {
    return {
      ok: false,
      reason: '10블록이 모자라요! 먼저 100블록을 쪼개서 빌려와야 해요!',
    };
  }

  if (actionType === 'split_10' && stock.t === 0) {
    return {
      ok: false,
      reason: '10블록이 0개라서 쪼갤 수 없어요! 100블록부터 쪼개야 해요!',
    };
  }
  if (actionType === 'split_100' && stock.h === 0) {
    return { ok: false, reason: '100블록이 0개라서 쪼갤 수 없어요!' };
  }

  if (actionType === 'split_100' || actionType === 'split_10') {
    if (required.type === 'split_10') {
      return {
        ok: false,
        reason: '지금은 100블록이 아니라 10블록을 쪼개서 1블록을 만들어야 해요!',
      };
    }
    if (required.type === 'split_100') {
      return {
        ok: false,
        reason: '지금은 10블록이 0개라서 100블록을 먼저 쪼개야 해요!',
      };
    }
    return {
      ok: false,
      reason: '블록이 충분해서 쪼개지 않아도 바로 건네줄 수 있어요!',
    };
  }

  if (
    (phase === 'ones' && (actionType === 'give_10' || actionType === 'give_100')) ||
    (phase === 'tens' && actionType === 'give_100')
  ) {
    return {
      ok: false,
      reason: '앗! 작은 블록(1의 자리 ➔ 10의 자리 ➔ 100의 자리) 순서대로 주어야 해요!',
    };
  }

  return {
    ok: false,
    reason: '그 자리는 이미 다 주었어요! 다음 자리 블록을 확인해 보세요!',
  };
}
