import { josa } from '../../quest/q';
import { generateProblem, splitDigits } from '../BlockTycoon/mathEngine.js';

/**
 * Picks problem difficulty for SubtractionMaster modes:
 * - practice: alternating easy/normal
 * - real: alternating normal/challenge
 * - boss: mostly challenge (middle zero) + normal 2-borrow
 */
export function generateMasterProblem(mode = 'practice', index = 0) {
  let diff = 'easy';
  if (mode === 'practice') {
    diff = index % 2 === 0 ? 'easy' : 'normal';
  } else if (mode === 'real') {
    diff = index % 2 === 0 ? 'normal' : 'challenge';
  } else {
    diff = index % 3 === 1 ? 'normal' : 'challenge';
  }
  return generateProblem(diff);
}

export function createMasterState(problem, mode = 'practice') {
  return {
    mode,
    problem,
    activeCol: 'ones', // 'ones' | 'tens' | 'hundreds' | 'complete'
    answerDigits: { h: null, t: null, o: null },
    // Effective working minuend digits as paper borrows happen
    workA: { ...problem.digitsA },
    borrowLog: {
      hToT: false,
      tToO: false,
      hAfter: null,
      tFirst: null,
      tAfter: null,
      oAfter: null,
    },
    mistakes: 0,
    hadWrongAttempt: false,
  };
}

export function getColumnExpectation(state) {
  const { activeCol, workA, problem } = state;
  const { digitsB, answer } = problem;
  const ansDigits = splitDigits(answer);

  if (activeCol === 'complete') {
    return {
      expectedDigit: null,
      needsBorrow: false,
      needsDoubleBorrow: false,
      hintText: `정답 ${answer}! 정말 대단해요!`,
    };
  }

  if (activeCol === 'ones') {
    const needsBorrow = workA.o < digitsB.o;
    const needsDoubleBorrow = needsBorrow && workA.t === 0;
    const effectiveO = needsBorrow ? workA.o + 10 : workA.o;
    return {
      expectedDigit: ansDigits.o,
      needsBorrow,
      needsDoubleBorrow,
      hintText: needsDoubleBorrow
        ? `1의 자리: ${workA.o}에서 ${josa(digitsB.o, '을/를')} 뺄 수 없고 10의 자리가 0이에요! [받아내림 ↙]으로 100에서 빌려오세요!`
        : needsBorrow
          ? `1의 자리: ${workA.o}에서 ${josa(digitsB.o, '을/를')} 뺄 수 없어요! 10을 빌려오면 ${effectiveO} - ${digitsB.o} = ?`
          : `1의 자리: ${workA.o} - ${josa(digitsB.o, '은/는')} 얼마일까요?`,
    };
  }

  if (activeCol === 'tens') {
    const needsBorrow = workA.t < digitsB.t;
    const effectiveT = needsBorrow ? workA.t + 10 : workA.t;
    return {
      expectedDigit: ansDigits.t,
      needsBorrow,
      needsDoubleBorrow: false,
      hintText: needsBorrow
        ? `10의 자리: ${workA.t}에서 ${josa(digitsB.t, '을/를')} 뺄 수 없어요! 100에서 빌려오면 ${effectiveT} - ${digitsB.t} = ?`
        : `10의 자리: ${workA.t} - ${josa(digitsB.t, '은/는')} 얼마일까요?`,
    };
  }

  return {
    expectedDigit: ansDigits.h,
    needsBorrow: false,
    needsDoubleBorrow: false,
    hintText: `100의 자리: ${workA.h} - ${josa(digitsB.h, '은/는')} 얼마일까요?`,
  };
}

/**
 * Applies paper-style borrow markings on the vertical chalkboard.
 * Handles normal single borrow and middle-zero double borrow cleanly.
 */
export function applyBorrowMark(state) {
  const { activeCol, workA, borrowLog } = state;
  const nextWork = { ...workA };
  const nextLog = { ...borrowLog };

  if (activeCol === 'ones' && nextWork.o < state.problem.digitsB.o) {
    if (nextWork.t === 0) {
      // Middle-zero step 1: 100 -> 10 tens; or if already hToT, tens -> 10 ones
      nextWork.h -= 1;
      nextWork.t += 10;
      nextLog.hToT = true;
      nextLog.hAfter = nextWork.h;
      nextLog.tFirst = nextWork.t;
      // Immediately complete step 2 so 0 -> 10 -> 9 and ones -> +10 is crystal clear
      nextWork.t -= 1;
      nextWork.o += 10;
      nextLog.tToO = true;
      nextLog.tAfter = nextWork.t;
      nextLog.oAfter = nextWork.o;
    } else {
      nextWork.t -= 1;
      nextWork.o += 10;
      nextLog.tToO = true;
      nextLog.tAfter = nextWork.t;
      nextLog.oAfter = nextWork.o;
    }
    return { changed: true, state: { ...state, workA: nextWork, borrowLog: nextLog } };
  }

  if (activeCol === 'tens' && nextWork.t < state.problem.digitsB.t) {
    nextWork.h -= 1;
    nextWork.t += 10;
    nextLog.hToT = true;
    nextLog.hAfter = nextWork.h;
    if (nextLog.tToO) {
      nextLog.tAfter = nextWork.t;
    } else {
      nextLog.tFirst = nextWork.t;
    }
    return { changed: true, state: { ...state, workA: nextWork, borrowLog: nextLog } };
  }

  return { changed: false, state };
}

/**
 * Validates and submits a digit (0-9) for the active column.
 * In real/boss modes, mental calculators can enter the right digit directly
 * without pressing borrow first, and borrow annotations auto-sync cleanly.
 */
export function submitDigit(state, digit) {
  if (state.activeCol === 'complete') {
    return { correct: false, state };
  }

  const exp = getColumnExpectation(state);
  if (digit !== exp.expectedDigit) {
    return {
      correct: false,
      state: {
        ...state,
        mistakes: state.mistakes + 1,
        hadWrongAttempt: true,
      },
    };
  }

  // Sync borrow mark if user computed mentally without tapping borrow
  let synced = state;
  if (exp.needsBorrow) {
    synced = applyBorrowMark(synced).state;
  }

  const nextAnswer = { ...synced.answerDigits };
  let nextCol = synced.activeCol;

  if (synced.activeCol === 'ones') {
    nextAnswer.o = digit;
    nextCol = synced.problem.answer < 10 ? 'complete' : 'tens';
  } else if (synced.activeCol === 'tens') {
    nextAnswer.t = digit;
    // a two-digit answer is written without a leading 0 (343 − 257 = 86)
    nextCol = synced.problem.answer < 100 ? 'complete' : 'hundreds';
  } else if (synced.activeCol === 'hundreds') {
    nextAnswer.h = digit;
    nextCol = 'complete';
  }

  return {
    correct: true,
    state: {
      ...synced,
      answerDigits: nextAnswer,
      activeCol: nextCol,
      hadWrongAttempt: false,
    },
  };
}
