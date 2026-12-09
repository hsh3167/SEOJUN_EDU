import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, TimerBar, rand, shuffle, useCountdown, useLater } from '../kit';
import { CubeStack } from '../../quest/visuals';
import { playClick, playImpact } from '../../../utils/sound';

/* 1-5 쌓기나무 건축가 — drop cubes with the crane to copy the order. */

const COLS = 4;
const MAX_H = 3;
const TIME = 40;

// Staircase shapes from easy to hard; each game deals them in a fresh order
// (two easy ones first) so the same building never comes twice in a row.
const SHAPES = {
  easy: [[1, 1], [2, 1], [1, 1, 1], [3, 1], [2, 2]],
  mid: [[2, 1, 1], [2, 2, 1], [3, 2, 1], [3, 1, 1], [1, 2, 1], [3, 2]],
  hard: [[3, 2, 2], [2, 2, 1, 1], [3, 2, 1, 1], [3, 3, 2, 1], [1, 3, 1], [1, 2, 2, 1], [2, 2, 2, 1]],
};
function makeTarget(k, deck) {
  let hs = deck[k % deck.length];
  // mirror half of the stairs so the tall side changes
  if (Math.random() < 0.5) hs = [...hs].reverse();
  const width = hs.length;
  const up = hs.every((h, i) => i === 0 || h >= hs[i - 1]);
  const down = hs.every((h, i) => i === 0 || h <= hs[i - 1]);
  const side = down && !up ? 'left' : up && !down ? 'right' : up && down ? 'flat' : 'middle';
  const offset = rand(0, COLS - width);
  const heights = Array.from({ length: COLS }, (_, i) => (i >= offset && i < offset + width ? hs[i - offset] : 0));
  return { heights, mode: k % 2 === 0 ? 'picture' : 'words', side, offset, width };
}

function describe(t) {
  const floors = [1, 2, 3].map((f) => t.heights.filter((h) => h >= f).length).filter(Boolean);
  const parts = floors.map((n, i) => `${i + 1}층에 ${n}개`);
  const where =
    floors.length > 1
      ? { left: ' (위층은 왼쪽부터)', right: ' (위층은 오른쪽부터)', middle: ' (위층은 가운데)', flat: '' }[t.side]
      : '';
  return `${parts.join(', ')}${where}`;
}

function same(a, b) {
  // the same shape anywhere on the floor counts
  const strip = (x) => x.join(',').replace(/^(0,)+|(,0)+$/g, '');
  return strip(a) === strip(b);
}

function CraneGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const [deck] = useState(() => [...shuffle(SHAPES.easy).slice(0, 2), ...shuffle([...SHAPES.mid, ...SHAPES.hard])]);
  const [target, setTarget] = useState(() => makeTarget(0, deck));
  const [hs, setHs] = useState(() => Array(COLS).fill(0));
  const [state, setState] = useState('build');
  const [crane, setCrane] = useState(0);
  const [tries, setTries] = useState(0);

  const next = () => {
    const n = k + 1;
    setK(n);
    setTarget(makeTarget(n, deck));
    setHs(Array(COLS).fill(0));
    setState('build');
    setTries(0);
  };

  const left = useCountdown(TIME, {
    roundKey: k,
    running: state === 'build',
    onExpire: () => {
      setState('done');
      setHs(target.heights);
      api.miss(`시간 끝! 이렇게 쌓으면 돼요: ${describe(target)}.`);
      later(next, 2800);
    },
  });

  const drop = (c) => {
    if (state !== 'build') return;
    setCrane(c);
    if (hs[c] >= MAX_H) {
      api.say('3층까지만 쌓을 수 있어요!', 'info', { voice: false });
      return;
    }
    playImpact();
    setHs((h) => h.map((v, i) => (i === c ? Math.min(MAX_H, v + 1) : v)));
  };

  const lift = (c) => {
    if (state !== 'build' || !hs[c]) return;
    playClick();
    setHs((h) => h.map((v, i) => (i === c ? Math.max(0, v - 1) : v)));
  };

  const check = (e) => {
    if (state !== 'build') return;
    const total = hs.reduce((a, b) => a + b, 0);
    const need = target.heights.reduce((a, b) => a + b, 0);
    if (same(hs, target.heights)) {
      setState('done');
      api.hit(e.currentTarget, `완성! 쌓기나무 ${need}개로 똑같이 쌓았어요.`);
      later(next, 1600);
    } else {
      setTries((t) => t + 1);
      if (tries >= 1) api.miss(`점선 자리를 봐요! 그 모양대로 쌓으면 ${need}개예요.`);
      else api.miss(total !== need ? `지금 ${total}개예요. 모두 ${need}개가 필요해요!` : '개수는 맞아요! 층마다 놓인 자리를 다시 봐요.');
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-amber-100 to-orange-100">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <Prompt sub={target.mode === 'picture' ? '그림과 똑같이 쌓아요' : '설명을 듣고 쌓아요'}>
            🏗️ {target.mode === 'picture' ? '이 모양을 만들어요!' : describe(target)}
          </Prompt>
        </div>
        <div className="w-28 md:w-40 shrink-0">
          <div className="text-xs font-black text-slate-600 text-center">⏰ 남은 시간</div>
          <TimerBar left={left} total={TIME} />
        </div>
      </div>

      <div className="flex-1 min-h-0 flex gap-3">
        {target.mode === 'picture' && (
          <div className="w-[34%] rounded-2xl border-[3px] border-slate-900 bg-white flex flex-col items-center justify-center p-2">
            <span className="text-sm font-black text-slate-500">📋 설계도</span>
            <div className="flex-1 min-h-0 w-full flex items-center justify-center">
              <CubeStack heights={target.heights.filter(Boolean)} />
            </div>
          </div>
        )}

        <div className="relative flex-1 min-h-0 max-w-[440px] mx-auto w-full rounded-2xl border-[3px] border-slate-900 bg-sky-100 flex flex-col overflow-hidden">
          {/* crane rail */}
          <div className="relative h-10 bg-yellow-300 border-b-[3px] border-slate-900">
            <motion.div
              animate={{ left: `${(crane + 0.5) * (100 / COLS)}%` }}
              className="absolute top-1 -translate-x-1/2 text-3xl"
            >
              🏗️
            </motion.div>
          </div>
          <div className="flex-1 min-h-0 grid" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
            {hs.map((h, c) => (
              <div key={c} className="relative flex flex-col justify-end items-center">
                <button
                  type="button"
                  onClick={() => drop(c)}
                  aria-label={`${c + 1}번째 줄에 쌓기`}
                  className="absolute inset-0 cursor-pointer hover:bg-white/30"
                />
                {tries >= 2 && target.heights[c] > 0 && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col-reverse">
                    {Array.from({ length: target.heights[c] }, (_, j) => (
                      <div key={j} className="w-full aspect-square border-[3px] border-dashed border-[#F97316] bg-orange-200/40" />
                    ))}
                  </div>
                )}
                <AnimatePresence>
                  {Array.from({ length: h }, (_, j) => (
                    <motion.button
                      type="button"
                      key={j}
                      initial={{ y: -260, opacity: 0.4 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -60, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        if (j === h - 1) lift(c);
                        else drop(c);
                      }}
                      style={{ order: -j }}
                      className="relative z-10 w-full aspect-square border-[3px] border-slate-900 bg-amber-400 shadow-[inset_-8px_-8px_0_rgba(180,83,9,.45),inset_6px_6px_0_rgba(255,255,255,.35)] cursor-pointer"
                    />
                  ))}
                </AnimatePresence>
                <div className="relative z-10 w-full h-3 bg-emerald-600 border-t-[3px] border-slate-900" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="rounded-2xl border-[3px] border-slate-900 bg-white px-3 py-1 text-center">
          <div className="text-xs font-black text-slate-500">쌓은 개수</div>
          <div className="font-game text-2xl text-slate-900">{hs.reduce((a, b) => a + b, 0)}개</div>
        </div>
        <p className="flex-1 text-sm font-black text-slate-600">빈 곳을 누르면 쌓기나무가 떨어지고, 맨 위 쌓기나무를 누르면 빼요.</p>
        <button
          type="button"
          onClick={check}
          disabled={state !== 'build'}
          className="mario-btn min-h-[64px] px-8 rounded-2xl bg-[#22B14C] text-white font-game text-2xl cursor-pointer disabled:opacity-60"
        >
          완성! 🏁
        </button>
      </div>
    </div>
  );
}

export const game = {
  hero: '🏗️',
  story: '쌓기나무 건축가가 되었어요! 설계도와 설명을 잘 보고 크레인으로 똑같이 쌓아요.',
  howTo: [
    ['📋', '설계도나 설명을 봐요'],
    ['🏗️', '줄을 눌러 쌓기나무를 떨어뜨려요'],
    ['🏁', '완성! 버튼으로 확인'],
  ],
  goal: 6,
  Game: CraneGame,
};

export default function CubeCrane(props) {
  return <ArcadeShell {...props} game={game} />;
}
