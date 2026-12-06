export const RACE_CONFIG = {
  trackLength: 500,
  rivalSpeed: { easy: 14, normal: 18, challenge: 23 },
  baseCruiseSpeed: 6,
  dragPerSec: 0.45,
  boostImpulse: 60,
  pullbackImpulse: -34,
  maxSpeed: 120,
};

/**
 * Generates polarity gates along the 500m scrolling race track.
 */
export function createRaceGates(difficulty = 'easy') {
  const distances = [45, 110, 175, 240, 305, 370, 435];
  return distances.map((atMeter, i) => {
    const carPole = (i + Math.floor(Math.random() * 2)) % 2 === 0 ? 'N' : 'S';
    let action = 'push';
    if (difficulty === 'normal') {
      action = i % 2 === 1 ? 'pull' : 'push';
    } else if (difficulty === 'challenge') {
      action = Math.random() < 0.5 ? 'push' : 'pull';
    }
    return {
      id: `gate-${i}`,
      atMeter,
      carPole,
      action,
      cleared: false,
    };
  });
}

/**
 * Pure physics/polarity logic for Stage 2-2 「자석 밀당 레이스」:
 * - Repulsion (척력 / push): same pole (N+N or S+S) pushes car forward!
 * - Attraction (인력 / pull): opposite pole (N+S or S+N) pulls car toward the magnet!
 */
export function generateRaceCheckpoints(difficulty = 'easy', count = 5) {
  const checkpoints = [];
  for (let i = 0; i < count; i += 1) {
    const carPole = (i + Math.floor(Math.random() * 2)) % 2 === 0 ? 'N' : 'S';
    let action = 'push';
    if (difficulty === 'normal') {
      action = i % 2 === 1 ? 'pull' : 'push';
    } else if (difficulty === 'challenge') {
      action = Math.random() < 0.5 ? 'push' : 'pull';
    }
    checkpoints.push({ carPole, action });
  }
  return checkpoints;
}

export function getExpectedPole(checkpoint) {
  if (checkpoint.action === 'push') {
    return checkpoint.carPole;
  }
  return checkpoint.carPole === 'N' ? 'S' : 'N';
}

export function evaluatePoleChoice(checkpoint, chosenPole) {
  const samePole = chosenPole === checkpoint.carPole;
  const forceType = samePole ? 'repel' : 'attract';

  if (checkpoint.action === 'push') {
    if (samePole) {
      return {
        ok: true,
        forceType,
        message: `${chosenPole}극 + ${checkpoint.carPole}극 = 같은 극! 밀어내는 척력으로 부스트!!`,
      };
    }
    return {
      ok: false,
      forceType,
      message: `앗! ${chosenPole}극과 ${checkpoint.carPole}극은 다른 극이라 밀지 않고 끌어당겨 버렸어요!`,
    };
  }

  // action === 'pull'
  if (!samePole) {
    return {
      ok: true,
      forceType,
      message: `${chosenPole}극 + ${checkpoint.carPole}극 = 다른 극! 당기는 인력으로 정밀 도킹 성공!!`,
    };
  }
  return {
    ok: false,
    forceType,
    message: `앗! ${chosenPole}극과 ${checkpoint.carPole}극은 같은 극이라 당기지 않고 튕겨 나갔어요!`,
  };
}
