/**
 * Question builders for the shared quest engine (QuestGame).
 *
 * A stage bank is { hero, story, count, build() } where build() returns a fresh,
 * shuffled list of questions every time the stage is (re)started.
 *
 * Question types:
 *  - choice : pick one option              choice(prompt, answer, wrongs, extra)
 *  - multi  : pick every right option       multi(prompt, rights, wrongs, extra)
 *  - num    : type a number on a keypad     num(prompt, answer, extra)
 *  - sort   : put each item in its bin      sort(prompt, bins, items, extra)
 *  - order  : tap items in the right order  order(prompt, items, extra)
 *  - free   : any answer is fine (my card)  free(prompt, options, extra)
 *
 * Options and items are strings; a leading emoji ("🚒 소방서") is drawn big.
 * `extra` may carry: visual (React node), hint (after a wrong try),
 * explain (after the answer), unit (num), keepOrder (choice), cols.
 */

export const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
export const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const sample = (arr, n) => shuffle(arr).slice(0, n);

const toOption = (o) => (typeof o === 'string' || typeof o === 'number' ? { label: String(o) } : o);

export function choice(prompt, answer, wrongs, extra = {}) {
  const options = [
    { ...toOption(answer), correct: true },
    ...wrongs.map((w) => ({ ...toOption(w), correct: false })),
  ];
  return { type: 'choice', prompt, options: extra.keepOrder ? options : shuffle(options), ...extra };
}

/** Same as choice but the options keep the given order (numbers, <,>,=, ...). */
export function choiceInOrder(prompt, options, answer, extra = {}) {
  return {
    type: 'choice',
    prompt,
    options: options.map((o) => ({ ...toOption(o), correct: toOption(o).label === String(answer) })),
    keepOrder: true,
    ...extra,
  };
}

export function multi(prompt, rights, wrongs, extra = {}) {
  const options = shuffle([
    ...rights.map((r) => ({ ...toOption(r), correct: true })),
    ...wrongs.map((w) => ({ ...toOption(w), correct: false })),
  ]);
  return { type: 'multi', prompt, options, ...extra };
}

export function num(prompt, answer, extra = {}) {
  return { type: 'num', prompt, answer: Number(answer), ...extra };
}

/** bins: [['ground', '🚗 땅'], ...]  items: [['🚌 버스', 'ground'], ...] */
export function sort(prompt, bins, items, extra = {}) {
  return {
    type: 'sort',
    prompt,
    bins: bins.map(([id, label]) => ({ id, label })),
    items: shuffle(items.map(([label, bin, why], i) => ({ id: `i${i}`, label, bin, why }))),
    ...extra,
  };
}

/** items are given in the right order; they are shown shuffled. */
export function order(prompt, items, extra = {}) {
  const list = items.map((label, i) => ({ id: `o${i}`, label, rank: i }));
  let shown = shuffle(list);
  if (shown.every((it, i) => it.rank === i)) shown = [...shown.slice(1), shown[0]];
  return { type: 'order', prompt, items: list, shown, ...extra };
}

export function free(prompt, options, extra = {}) {
  return { type: 'free', prompt, options: options.map((o) => ({ ...toOption(o), correct: true })), ...extra };
}

/** Make `target` from 1000 / 100 / 10 / 1 blocks. places: ['h','t','o'] or with 'th'. */
export function build(prompt, target, extra = {}) {
  return { type: 'build', prompt, target, places: target >= 1000 ? ['th', 'h', 't', 'o'] : ['h', 't', 'o'], maxTries: 3, ...extra };
}

/** Set the analog clock to hour:minute. */
export function clock(prompt, hour, minute, extra = {}) {
  return { type: 'clock', prompt, hour, minute, maxTries: 3, ...extra };
}

/** Draw a ○ graph for rows [['🕷️ 거미', 3], ...]. */
export function graph(prompt, rows, extra = {}) {
  return { type: 'graph', prompt, rows, max: Math.max(5, ...rows.map((r) => r[1])), maxTries: 3, ...extra };
}

/** Distinct wrong numbers near `answer` (never equal, never negative). */
export function nearNumbers(answer, count = 3, spread = [1, 2, 10, -1, -2, -10]) {
  const out = new Set();
  const pool = shuffle(spread);
  for (const d of pool) {
    const v = answer + d;
    if (v >= 0 && v !== answer) out.add(v);
    if (out.size >= count) break;
  }
  let k = 3;
  while (out.size < count) {
    if (answer + k !== answer) out.add(answer + k);
    k += 1;
  }
  return [...out];
}

/** A copy of a question with its options / items shuffled again (for replays). */
export function refresh(q) {
  if (q.type === 'choice' && !q.keepOrder) return { ...q, options: shuffle(q.options) };
  if (q.type === 'multi' || q.type === 'free') return { ...q, options: q.type === 'multi' ? shuffle(q.options) : q.options };
  if (q.type === 'sort') return { ...q, items: shuffle(q.items) };
  if (q.type === 'order') {
    let shown = shuffle(q.items);
    if (shown.every((it, i) => it.rank === i)) shown = [...shown.slice(1), shown[0]];
    return { ...q, shown };
  }
  return q;
}

/**
 * Picks `count` questions from a pool. Pool entries may be question objects or
 * functions that make one (so random numbers are fresh each play).
 * `first` entries are always included and come first.
 */
export function fromPool(pool, count, first = []) {
  const make = (e) => refresh(typeof e === 'function' ? e() : e);
  const rest = sample(pool, Math.max(0, count - first.length));
  return [...first, ...rest].map(make);
}

/** Josa helper: 은/는, 이/가, 을/를 by 받침 of the last Hangul syllable. */
export function josa(word, pair) {
  const [withBatchim, without] = pair.split('/');
  const ch = String(word).trim().slice(-1);
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return `${word}${(code - 0xac00) % 28 !== 0 ? withBatchim : without}`;
  }
  if (/\d/.test(ch)) {
    return `${word}${[0, 1, 3, 6, 7, 8].includes(Number(ch)) ? withBatchim : without}`;
  }
  return `${word}${withBatchim}`;
}
