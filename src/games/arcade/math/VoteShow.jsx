import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { TimerBar, josa, rand, sample, shuffle, useCountdown, useLater } from '../kit';
import { playClick } from '../../../utils/sound';

/* 1-20 히어로 인기투표 — a live quiz show: read the table and the graph and hit
   the buzzer answer before time runs out. */

const HEROES = [
  ['🦸', '번쩍맨'],
  ['🦹', '그림자맨'],
  ['🧙', '마법사'],
  ['🐯', '호랑이맨'],
  ['🧚', '요정'],
  ['🤖', '로봇'],
];
const TIME = 20;

function makeBoard() {
  const hs = sample(HEROES, 4);
  let counts;
  do {
    counts = hs.map(() => rand(1, 7));
  } while (new Set(counts).size < 4);
  return { hs, counts, total: counts.reduce((a, b) => a + b, 0) };
}

const KINDS = ['most', 'least', 'many', 'diff', 'total', 'blank'];

function makeQ(b, k, deck) {
  // two warm-ups, then every kind once before any repeats
  const kind = k < 2 ? ['most', 'many'][k] : deck[(k - 2) % deck.length];
  const i = rand(0, 3);
  let j = rand(0, 3);
  while (j === i) j = rand(0, 3);
  const [n1, n2] = [b.hs[i][1], b.hs[j][1]];
  const mk = (q, ans, why, tapBar = false) => ({ kind, q, ans, why, tapBar, blank: kind === 'blank' ? i : null });
  switch (kind) {
    case 'most': {
      const m = b.counts.indexOf(Math.max(...b.counts));
      return mk('가장 인기 많은 히어로는?', m, `${josa(b.hs[m][1], '이/가')} ${b.counts[m]}표로 1등!`, true);
    }
    case 'least': {
      const m = b.counts.indexOf(Math.min(...b.counts));
      return mk('표를 가장 적게 받은 히어로는?', m, `${josa(b.hs[m][1], '은/는')} ${b.counts[m]}표!`, true);
    }
    case 'many':
      return mk(`${josa(n1, '은/는')} 몇 표?`, b.counts[i], `그래프에서 ${n1} ○를 세면 ${b.counts[i]}개!`);
    case 'diff': {
      const [a, c] = b.counts[i] > b.counts[j] ? [i, j] : [j, i];
      return mk(
        `${josa(b.hs[a][1], '은/는')} ${b.hs[c][1]}보다 몇 표 더 많아요?`,
        b.counts[a] - b.counts[c],
        `${b.counts[a]} − ${b.counts[c]} = ${b.counts[a] - b.counts[c]}표!`,
      );
    }
    case 'total':
      return mk('투표한 친구는 모두 몇 명?', b.total, `표의 합계 칸을 봐요. ${b.counts.join(' + ')} = ${b.total}!`);
    default:
      return mk(`표의 ? 칸(${n1})에 들어갈 수는?`, b.counts[i], `그래프에서 ${n1}의 ○가 ${b.counts[i]}개예요.`);
  }
}

function ShowGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const boardIdx = Math.floor(k / 4);
  const board = useMemo(() => makeBoard(boardIdx), [boardIdx]);
  const [deck] = useState(() => shuffle(KINDS));
  const q = useMemo(() => makeQ(board, k, deck), [board, k, deck]);
  const [state, setState] = useState('ask');
  const [bad, setBad] = useState([]);

  const bubbles = useMemo(() => {
    if (q.tapBar) return [];
    const s = new Set([q.ans]);
    for (const d of shuffle([1, -1, 2, -2, 3])) if (s.size < 3 && q.ans + d >= 0) s.add(q.ans + d);
    return shuffle([...s]);
  }, [q]);

  const next = () => {
    setK((x) => x + 1);
    setState('ask');
    setBad([]);
  };

  const left = useCountdown(TIME, {
    roundKey: k,
    running: state === 'ask',
    onExpire: () => {
      setState('done');
      api.miss(`땡! 시간 끝. ${q.why}`);
      later(next, 2600);
    },
  });

  const answer = (v, e) => {
    if (state !== 'ask' || bad.includes(v)) return;
    playClick();
    if (v === q.ans) {
      setState('done');
      api.hit(e.currentTarget, q.why);
      later(next, 1900);
    } else {
      setBad((b) => [...b, v]);
      const tips = {
        many: '그래프에서 그 히어로의 ○를 하나씩 세어 봐요!',
        blank: '그래프에서 ? 칸 히어로의 ○를 세어 봐요!',
        diff: '두 히어로의 표 수를 찾아서 큰 수에서 작은 수를 빼요!',
        total: `표의 수를 모두 더해요: ${board.counts.join(' + ')}`,
      };
      api.miss(q.tapBar ? '그래프의 ○ 높이를 비교해 봐요!' : tips[q.kind] || '표와 그래프를 다시 봐요!');
    }
  };

  const max = 7;

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-purple-900 via-fuchsia-800 to-pink-700">
      <div className="flex items-center gap-3">
        <span className="text-4xl">🎤</span>
        <motion.div
          key={k}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex-1 rounded-2xl border-[3px] border-slate-900 bg-yellow-300 px-4 py-2 font-game text-2xl md:text-3xl text-slate-950 shadow-[0_4px_0_#0f172a]"
        >
          Q. {q.q}
        </motion.div>
        <div className="w-24 md:w-32 shrink-0">
          <div className="text-xs font-black text-white text-center">⏰ 버저 시간</div>
          <TimerBar left={left} total={TIME} />
        </div>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-[0.9fr_1.4fr] gap-3">
        {/* table */}
        <div className="rounded-2xl border-[3px] border-slate-900 bg-white p-2 flex flex-col justify-center">
          <div className="text-center font-black text-slate-700 mb-1">📋 히어로 인기투표 표</div>
          <table className="w-full text-center border-collapse">
            <tbody>
              {board.hs.map(([icon, name], i) => (
                <tr key={name}>
                  <td className="border-2 border-slate-900 py-1 font-black text-slate-800">
                    {icon} {name}
                  </td>
                  <td className="border-2 border-slate-900 py-1 font-game text-xl w-14">{q.blank === i ? '?' : board.counts[i]}</td>
                </tr>
              ))}
              <tr>
                <td className="border-2 border-slate-900 py-1 font-black bg-amber-100">합계</td>
                <td className="border-2 border-slate-900 py-1 font-game text-xl bg-amber-100">{q.kind === 'total' ? '?' : board.total}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* graph (bars are buzzers for the who-questions) */}
        <div className="rounded-2xl border-[3px] border-slate-900 bg-white p-2 flex flex-col">
          <div className="text-center font-black text-slate-700">📊 ○ 그래프 {q.tapBar ? '— 정답 히어로를 눌러요!' : ''}</div>
          <div className="flex-1 min-h-0 grid grid-cols-4 gap-2">
            {board.hs.map(([icon, name], i) => (
              <motion.button
                type="button"
                key={name}
                disabled={!q.tapBar}
                onClick={(e) => answer(i, e)}
                animate={bad.includes(i) ? { x: [0, -6, 6, 0], opacity: 0.5 } : {}}
                className={`rounded-xl border-2 flex flex-col ${q.tapBar ? 'border-yellow-400 hover:bg-yellow-50 cursor-pointer' : 'border-slate-200 cursor-default'}`}
              >
                <div className="flex-1 min-h-0 flex flex-col-reverse items-center gap-0.5 p-1">
                  {Array.from({ length: max }, (_, j) => (
                    <span
                      key={j}
                      className={`flex-1 max-h-9 aspect-square rounded-full border-[3px] ${j < board.counts[i] ? 'border-fuchsia-600 bg-fuchsia-50' : 'border-transparent'}`}
                    />
                  ))}
                </div>
                <div className="border-t-[3px] border-slate-900 py-1 text-center">
                  <div className="text-2xl leading-none">{icon}</div>
                  <div className="text-xs font-black">{name}</div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {!q.tapBar && (
        <div className="grid grid-cols-3 gap-3">
          {bubbles.map((v) => (
            <button
              key={v}
              type="button"
              onClick={(e) => answer(v, e)}
              className={`mario-btn min-h-[68px] rounded-full font-game text-3xl cursor-pointer ${bad.includes(v) ? 'bg-slate-300 text-slate-500' : 'bg-[#E52521] text-white'}`}
            >
              🔴 {v}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '🎤',
  story: '히어로 인기투표 생방송 퀴즈쇼! 표와 ○ 그래프를 보고 시간 안에 버저를 눌러 답해요.',
  howTo: [
    ['🎤', '사회자의 문제를 들어요'],
    ['📊', '표와 그래프를 읽어요'],
    ['🔴', '버저를 눌러 답해요'],
  ],
  goal: 10,
  Game: ShowGame,
};

export default function VoteShow(props) {
  return <ArcadeShell {...props} game={game} />;
}
