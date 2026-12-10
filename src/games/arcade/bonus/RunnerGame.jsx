import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { JihoFace, josa, pointEl, sample, shuffle, useFrame, useLater } from '../kit';
import { playClick, playWhoosh } from '../../../utils/sound';

/**
 * Bonus action engine: Jiho runs up a three-lane road. A gate with three
 * answers comes down the road; move into the lane with the right answer
 * before the gate reaches Jiho. Tap a lane, use ◀ ▶, or the arrow keys.
 * The road speeds up with every right gate.
 *
 * questions: [{ q, a, wrong: [..], tip }]
 */

const PLAYER_Y = 0.8;
const LANES = 3;

export function makeRunnerGame({ questions, goal = 10, startTime = 5.2, endTime = 3.3, prompt = '정답 문으로 달려요!', road = 'from-slate-500 to-slate-600', side = ['🌳', '🌷', '🏠'] }) {
  function RunnerGame({ api }) {
    const later = useLater();
    const fieldRef = useRef(null);
    const sim = useRef({ y: -0.15, run: false, dist: 0, deck: shuffle(questions) });
    const [lane, setLane] = useState(1);
    const laneRef = useRef(1);
    const [gate, setGate] = useState(null);
    const [result, setResult] = useState(null);
    const [mood, setMood] = useState('idle');
    const [, setFrame] = useState(0);

    const nextGate = () => {
      const s = sim.current;
      if (!s.deck.length) s.deck = shuffle(questions);
      const qn = s.deck.shift();
      setGate({ ...qn, opts: shuffle([qn.a, ...sample(qn.wrong, LANES - 1)]), key: Date.now() });
      setResult(null);
      s.y = -0.15;
      s.run = true;
      api.say(qn.q, 'info');
    };

    useEffect(() => {
      later(nextGate, 600);
      const key = (e) => {
        if (e.key === 'ArrowLeft') move(laneRef.current - 1);
        if (e.key === 'ArrowRight') move(laneRef.current + 1);
      };
      window.addEventListener('keydown', key);
      return () => window.removeEventListener('keydown', key);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const move = (to) => {
      const l = Math.max(0, Math.min(LANES - 1, to));
      if (l === laneRef.current) return;
      laneRef.current = l;
      setLane(l);
      playClick();
    };

    const travel = () => startTime + (endTime - startTime) * Math.min(1, api.hits / Math.max(1, goal - 1));

    useFrame((dt) => {
      const s = sim.current;
      s.dist += dt * (1 / travel()) * 2.2;
      if (s.run && gate) {
        s.y += dt * ((PLAYER_Y + 0.15) / travel());
        if (s.y >= PLAYER_Y) {
          s.run = false;
          const pick = gate.opts[laneRef.current];
          const rect = fieldRef.current?.getBoundingClientRect();
          const pt = rect ? pointEl(rect.left + ((laneRef.current + 0.5) / LANES) * rect.width, rect.top + PLAYER_Y * rect.height) : null;
          if (pick === gate.a) {
            setResult({ lane: laneRef.current, good: true });
            setMood('happy');
            api.hit(pt, gate.tip || `${josa(gate.a, '이/가')} 정답!`);
            playWhoosh();
            // time to hear the praise and the tip before the next question
            later(nextGate, 1500);
          } else {
            setResult({ lane: laneRef.current, good: false });
            setMood('surprised');
            api.miss(`쿵! 정답은 ${josa(gate.a, '이에요/예요')}. ${gate.tip || ''}`.trim());
            s.deck.push(gate);
            later(nextGate, 2400);
          }
          later(() => setMood('idle'), 900);
        }
      }
      setFrame((f) => (f + 1) % 1000000);
    }, !api.done);

    const s = sim.current;
    const stripe = (s.dist % 1) * 100;

    return (
      <div className="absolute inset-0 flex flex-col bg-gradient-to-b from-sky-200 to-sky-100">
        <div className="shrink-0 px-3 pt-2">
          <AnimatePresence mode="wait">
            {gate && (
              <motion.div
                key={gate.key}
                initial={{ y: -16, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                className="rounded-2xl border-[3px] border-slate-900 bg-white px-3 py-1.5 text-center shadow-[0_4px_0_#0f172a]"
              >
                <div className="font-game text-xl md:text-2xl text-slate-950 leading-tight">{gate.q}</div>
                <div className="text-xs md:text-sm font-black text-slate-500">{prompt}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div ref={fieldRef} className={`relative flex-1 min-h-0 mx-2 mt-2 rounded-2xl border-[3px] border-slate-900 overflow-hidden bg-gradient-to-b ${road}`}>
          {/* side decorations scroll by */}
          {[0, 1, 2, 3].map((i) => {
            const top = ((((s.dist * 0.5 + i / 4) % 1) * 1.2 - 0.1) * 100).toFixed(1);
            return (
              <span key={i} className="absolute left-0.5 text-2xl md:text-3xl pointer-events-none" style={{ top: `${top}%` }}>
                {side[i % side.length]}
              </span>
            );
          })}
          {[0, 1, 2, 3].map((i) => {
            const top = ((((s.dist * 0.5 + i / 4 + 0.12) % 1) * 1.2 - 0.1) * 100).toFixed(1);
            return (
              <span key={`r${i}`} className="absolute right-0.5 text-2xl md:text-3xl pointer-events-none" style={{ top: `${top}%` }}>
                {side[(i + 1) % side.length]}
              </span>
            );
          })}
          {/* lane lines */}
          {[1, 2].map((l) => (
            <div
              key={l}
              className="absolute top-0 bottom-0 w-1.5 pointer-events-none"
              style={{
                left: `calc(${(l / LANES) * 100}% - 3px)`,
                backgroundImage: 'repeating-linear-gradient(to bottom, rgba(255,255,255,0.85) 0 26px, transparent 26px 56px)',
                backgroundPositionY: `${stripe * 0.56 * 10}px`,
              }}
            />
          ))}
          {/* tap a lane to move there */}
          <div className="absolute inset-0 grid grid-cols-3">
            {Array.from({ length: LANES }, (_, l) => (
              <button
                key={l}
                type="button"
                aria-label={`${l + 1}번 길로`}
                onPointerDown={() => move(l)}
                className="h-full w-full cursor-pointer bg-transparent"
              />
            ))}
          </div>

          {/* the gate */}
          {gate && (
            <div className="absolute inset-x-0 grid grid-cols-3 gap-1.5 px-1.5 pointer-events-none" style={{ top: `${s.y * 100}%`, transform: 'translateY(-50%)' }}>
              {gate.opts.map((o, l) => {
                const r = result && result.lane === l ? result : null;
                return (
                  <motion.div
                    key={`${gate.key}-${o}`}
                    animate={r ? (r.good ? { scale: [1, 1.3, 0], opacity: [1, 1, 0] } : { rotate: [0, -8, 8, 0] }) : {}}
                    transition={{ duration: 0.5 }}
                    className={`min-h-[56px] rounded-xl border-[3px] border-slate-900 px-1 py-1 flex items-center justify-center text-center font-black text-sm md:text-lg leading-tight shadow-[0_4px_0_#0f172a] ${
                      result && o === gate.a ? 'bg-[#DCFCE7] text-green-900' : 'bg-[#FFFDF5] text-slate-900'
                    }`}
                  >
                    {o}
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Jiho */}
          <motion.div
            className="absolute pointer-events-none flex flex-col items-center"
            animate={{ left: `${((lane + 0.5) / LANES) * 100}%` }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            style={{ top: `${PLAYER_Y * 100}%`, x: '-50%', y: '-62%' }}
          >
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 0.35, repeat: Infinity }}>
              <JihoFace mood={mood} className="w-14 h-14 md:w-16 md:h-16" />
            </motion.div>
            <span className="-mt-1 text-3xl leading-none">👟</span>
          </motion.div>
        </div>

        <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-2">
          <button type="button" aria-label="왼쪽 길로" onClick={() => move(laneRef.current - 1)} className="mario-btn min-h-[52px] w-24 rounded-2xl bg-white font-game text-2xl text-slate-900 cursor-pointer">
            ◀
          </button>
          <span className="text-xs md:text-sm font-black text-slate-600 text-center">길을 눌러도 옮겨 가요</span>
          <button type="button" aria-label="오른쪽 길로" onClick={() => move(laneRef.current + 1)} className="mario-btn min-h-[52px] w-24 rounded-2xl bg-white font-game text-2xl text-slate-900 cursor-pointer">
            ▶
          </button>
        </div>
      </div>
    );
  }

  return { goal, Game: RunnerGame };
}
