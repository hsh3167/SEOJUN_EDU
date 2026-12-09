import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { pickOne, rand, shuffle, useCountdown, useLater } from '../kit';
import { playImpact, playWrong } from '../../../utils/sound';

/* 1-21 규칙 탐정 보스 성 — every pattern you crack is a hit on the Pattern King. */

const HP = 10;
const CHARGE = 16;
const ICONS = ['🔴', '🔵', '🟡', '🟢', '⭐', '🔺', '🟪', '❤️'];

function repeatPattern() {
  const unit = pickOne([[0, 1], [0, 1, 2], [0, 0, 1], [0, 1, 1], [0, 1, 2, 1]]);
  const pal = shuffle(ICONS).slice(0, 3);
  const seq = Array.from({ length: 8 }, (_, i) => pal[unit[i % unit.length]]);
  const hide = rand(5, 7);
  const ans = seq[hide];
  const opts = shuffle([...new Set([ans, ...pal])]).slice(0, 3);
  if (!opts.includes(ans)) opts[0] = ans;
  return { kind: 'row', items: seq.map((x, i) => (i === hide ? '?' : x)).slice(0, Math.max(hide + 1, 7)), ans, opts: shuffle(opts), why: `${unit.length}개씩 되풀이되는 규칙이에요` };
}

function numberPattern() {
  const step = pickOne([2, 3, 5, 10, 4, -2, -5, -10]);
  const start = step > 0 ? rand(1, 20) : rand(60, 90);
  const seq = Array.from({ length: 6 }, (_, i) => start + step * i);
  const ans = seq[5];
  const opts = shuffle([ans, ans + step, ans - (step > 0 ? 1 : -1)]);
  return { kind: 'row', step, items: [...seq.slice(0, 5), '?'], ans, opts, why: `${Math.abs(step)}씩 ${step > 0 ? '커지는' : '작아지는'} 규칙이에요` };
}

function addTable() {
  const r0 = rand(1, 5);
  const c0 = rand(1, 5);
  const rows = [0, 1, 2].map((i) => [0, 1, 2].map((j) => r0 + i + c0 + j));
  const hi = rand(1, 2);
  const hj = rand(1, 2);
  const ans = rows[hi][hj];
  return {
    kind: 'table',
    op: '+',
    heads: [[r0, r0 + 1, r0 + 2], [c0, c0 + 1, c0 + 2]],
    rows,
    hole: [hi, hj],
    ans,
    opts: shuffle([ans, ans + 1, ans - 1]),
    why: '덧셈표는 오른쪽으로, 아래로 갈수록 1씩 커져요',
  };
}

function mulTable() {
  const r0 = rand(2, 7);
  const c0 = rand(2, 7);
  const rows = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (r0 + i) * (c0 + j)));
  const hi = rand(1, 2);
  const hj = rand(1, 2);
  const ans = rows[hi][hj];
  return {
    kind: 'table',
    op: '×',
    heads: [[r0, r0 + 1, r0 + 2], [c0, c0 + 1, c0 + 2]],
    rows,
    hole: [hi, hj],
    ans,
    opts: shuffle([ans, ans + (r0 + hi), ans - (c0 + hj)]),
    why: `곱셈표에서 ${r0 + hi}단은 ${r0 + hi}씩 커져요`,
  };
}

function growPattern() {
  const add = rand(1, 3);
  const start = rand(1, 3);
  const counts = [0, 1, 2].map((i) => start + add * i);
  const ans = start + add * 3;
  return { kind: 'grow', counts, ans, opts: shuffle([ans, ans + 1, ans - 1]), why: `쌓기나무가 ${add}개씩 늘어나요` };
}

const GENS = [repeatPattern, numberPattern, growPattern, addTable, mulTable];
let order = GENS;

// the first three teach each kind; after that every kind comes once per five puzzles
function makePuzzle(k) {
  if (k === 0) order = shuffle(GENS);
  return k < 3 ? GENS[k]() : order[(k - 3) % order.length]();
}

function Puzzle({ p, hint }) {
  if (p.kind === 'row') {
    return (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {p.items.map((x, i) => (
          <span key={i} className="relative flex items-center gap-1.5">
          {hint && p.step && i > 0 && (
            <span className="rounded-full bg-[#FBD000] px-1.5 text-xs font-black text-slate-900">{p.step > 0 ? `+${p.step}` : `−${-p.step}`}</span>
          )}
          <span
            className={`min-w-12 h-12 md:min-w-14 md:h-14 px-1 rounded-xl border-[3px] flex items-center justify-center font-game text-2xl md:text-3xl
              ${x === '?' ? 'border-[#E52521] bg-red-50 text-[#E52521]' : 'border-slate-900 bg-white text-slate-950'}`}
          >
            {x}
          </span>
          </span>
        ))}
      </div>
    );
  }
  if (p.kind === 'grow') {
    return (
      <div className="flex items-end justify-center gap-5">
        {[...p.counts, '?'].map((c, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className="flex flex-wrap-reverse w-20 justify-center gap-0.5">
              {c === '?' ? (
                <span className="font-game text-4xl text-[#E52521]">?</span>
              ) : (
                Array.from({ length: c }, (_, j) => <span key={j} className="w-5 h-5 border-2 border-slate-900 bg-amber-400" />)
              )}
            </div>
            <span className="text-sm font-black text-slate-600">{i + 1}째</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <table className="mx-auto border-collapse text-center font-game text-2xl">
      <tbody>
        <tr>
          <td className="w-14 h-11 border-2 border-slate-900 bg-slate-700 text-white">{p.op}</td>
          {p.heads[1].map((h) => (
            <td key={h} className="w-14 h-11 border-2 border-slate-900 bg-amber-200">{h}</td>
          ))}
        </tr>
        {p.rows.map((row, i) => (
          <tr key={i}>
            <td className="h-11 border-2 border-slate-900 bg-amber-200">{p.heads[0][i]}</td>
            {row.map((v, j) => (
              <td key={j} className={`h-11 border-2 border-slate-900 ${p.hole[0] === i && p.hole[1] === j ? 'bg-red-50 text-[#E52521]' : 'bg-white'}`}>
                {p.hole[0] === i && p.hole[1] === j ? '?' : v}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function BossGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const p = useMemo(() => makePuzzle(k), [k]);
  const [hp, setHp] = useState(HP);
  const [anim, setAnim] = useState(null); // hit | hurt
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);

  const next = () => {
    setK((x) => x + 1);
    setBad([]);
    setBusy(false);
    setAnim(null);
  };

  const charge = useCountdown(CHARGE, {
    roundKey: k,
    running: !busy && hp > 0,
    onExpire: () => {
      setBusy(true);
      setAnim('hurt');
      playWrong();
      api.miss(`보스의 공격! ${p.why}. 정답은 ${p.ans}!`);
      later(next, 2200);
    },
  });

  const answer = (v, e) => {
    if (busy || bad.includes(v)) return;
    if (v === p.ans) {
      setBusy(true);
      setAnim('hit');
      playImpact();
      setHp((h) => h - 1);
      api.hit(e.currentTarget, `${p.why}! 보스에게 한 방!`);
      later(next, 1300);
    } else {
      setBad((b) => [...b, v]);
      api.miss(bad.length ? `힌트! ${p.why}.` : '규칙이 아니에요! 앞에서부터 어떻게 바뀌는지 다시 봐요.');
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-slate-800 via-purple-900 to-slate-900">
      {/* boss */}
      <div className="flex items-center gap-3">
        <motion.div
          animate={anim === 'hit' ? { x: [0, 14, -14, 8, 0], filter: ['brightness(1)', 'brightness(2.5)', 'brightness(1)'] } : anim === 'hurt' ? { scale: [1, 1.3, 1] } : { y: [0, -6, 0] }}
          transition={anim ? { duration: 0.5 } : { duration: 2, repeat: Infinity }}
          className="text-6xl md:text-7xl"
        >
          {hp <= HP / 2 ? '👑😡' : '👑👹'}
        </motion.div>
        <div className="flex-1">
          <div className="flex items-center justify-between text-white font-black text-sm">
            <span>규칙 대마왕</span>
            <span>HP {hp} / {HP}</span>
          </div>
          <div className="h-5 rounded-full border-[3px] border-slate-900 bg-slate-700 overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-red-500 to-orange-400" animate={{ width: `${(hp / HP) * 100}%` }} />
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs font-black text-amber-200">
            ⚡ 보스 공격 준비
            <div className="flex-1 h-2.5 rounded-full bg-slate-700 overflow-hidden">
              <div className="h-full bg-amber-400 transition-[width] duration-100" style={{ width: `${(1 - charge / CHARGE) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      <motion.div
        key={k}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={anim === 'hurt' ? { x: [0, -10, 10, 0], opacity: 1, scale: 1 } : { scale: 1, opacity: 1 }}
        className="flex-1 min-h-0 rounded-3xl border-[3px] border-slate-900 bg-[#FFFDF5] p-3 flex flex-col items-center justify-center gap-3"
      >
        <div className="font-game text-xl md:text-2xl text-slate-950">🔍 규칙을 찾아 ? 를 깨뜨려요!</div>
        <Puzzle p={p} hint={bad.length > 0} />
      </motion.div>

      <div className="grid grid-cols-3 gap-3">
        {p.opts.map((v) => (
          <button
            key={String(v)}
            type="button"
            onClick={(e) => answer(v, e)}
            className={`mario-btn min-h-[72px] rounded-2xl font-game text-3xl cursor-pointer ${bad.includes(v) ? 'bg-slate-400 text-slate-600' : 'bg-[#FBD000] text-slate-950'}`}
          >
            ⚔️ {v}
          </button>
        ))}
      </div>
    </div>
  );
}

export const game = {
  hero: '⚔️',
  story: '규칙 대마왕이 성을 지키고 있어요! 무늬, 수, 덧셈표, 곱셈표의 규칙을 찾아 공격해요. 보스가 공격하기 전에 빨리!',
  howTo: [
    ['🔍', '규칙을 찾아요'],
    ['⚔️', '? 에 들어갈 답으로 공격!'],
    ['⚡', '보스 공격 전에 빨리!'],
  ],
  goal: HP,
  Game: BossGame,
};

export default function PatternBoss(props) {
  return <ArcadeShell {...props} game={game} />;
}
