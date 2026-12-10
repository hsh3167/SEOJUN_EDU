import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { JihoFace, josa, shuffle, useFrame, useLater } from '../kit';
import { playClick, playWhoosh } from '../../../utils/sound';

/**
 * Bonus action engine: cards slide down a chute and Jiho sorts them into bins
 * before they reach the bottom. Drag a card onto a bin, or tap a bin to send
 * the card there. A card that reaches the bottom comes back later (no penalty).
 *
 * bins: [{ id, label, emoji, color }]
 * items: [[emoji, name, binId, tip]]
 */

export function makeSortGame({ bins, items, goal = 12, startTime = 7, endTime = 4.2, prompt }) {
  const binOf = (id) => bins.find((b) => b.id === id);

  function SortGame({ api }) {
    const later = useLater();
    const [deck, setDeck] = useState(() => shuffle(items));
    const [card, setCard] = useState(null);
    const [counts, setCounts] = useState(() => Object.fromEntries(bins.map((b) => [b.id, 0])));
    const [pop, setPop] = useState(null);
    const [drag, setDrag] = useState(null);
    const [mood, setMood] = useState('idle');
    const fall = useRef({ y: 0, busy: true });
    const [, setFrame] = useState(0);
    const binRefs = useRef({});
    const chuteRef = useRef(null);

    const deal = (from) => {
      const pool = from && from.length ? from : shuffle(items);
      const [next, ...rest] = pool;
      setDeck(rest);
      setCard({ item: next, key: Date.now() + Math.random() });
      fall.current = { y: 0, busy: false };
    };

    useEffect(() => {
      later(() => deal(deck), 500);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const timeFor = () => startTime + (endTime - startTime) * Math.min(1, api.hits / Math.max(1, goal - 1));

    useFrame((dt) => {
      const f = fall.current;
      if (f.busy || !card || drag) return;
      f.y += dt / timeFor();
      if (f.y >= 1) {
        f.busy = true;
        api.say(`${josa(card.item[1], '이/가')} 바닥에 닿았어요! 이따 다시 올게요.`, 'info', { voice: false });
        playWhoosh();
        const back = [...deck, card.item];
        setCard(null);
        later(() => deal(back), 500);
      }
      setFrame((n) => (n + 1) % 1000000);
    }, !api.done);

    const send = (binId, el) => {
      if (!card || fall.current.busy) return;
      const [, name, right, tip] = card.item;
      if (binId === right) {
        fall.current.busy = true;
        setCounts((c) => ({ ...c, [binId]: c[binId] + 1 }));
        setPop({ bin: binId, key: Date.now() });
        setMood('happy');
        api.hit(el, tip ? `${josa(name, '은/는')} ${binOf(right).label}! ${tip}` : `${josa(name, '은/는')} ${binOf(right).label}!`);
        setCard(null);
        later(() => deal(deck), 450);
      } else {
        setMood('surprised');
        api.miss(`${josa(name, '은/는')} ${binOf(right).label}에 넣어요! ${tip || ''}`.trim());
        // bounce back up a little so there is time to fix it
        fall.current.y = Math.max(0, fall.current.y - 0.25);
        setCard((c) => (c ? { ...c, wrong: Date.now() } : c));
      }
      later(() => setMood('idle'), 800);
    };

    const binAt = (x, y) =>
      bins.find((b) => {
        const r = binRefs.current[b.id]?.getBoundingClientRect();
        return r && x >= r.left && x <= r.right && y >= r.top - 30 && y <= r.bottom;
      });

    const onDown = (e) => {
      if (!card || fall.current.busy) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      playClick();
      setDrag({ sx: e.clientX, sy: e.clientY, dx: 0, dy: 0 });
    };
    const onMove = (e) => {
      if (!drag) return;
      setDrag((d) => d && { ...d, dx: e.clientX - d.sx, dy: e.clientY - d.sy });
    };
    const onUp = (e) => {
      if (!drag) return;
      const b = binAt(e.clientX, e.clientY);
      setDrag(null);
      if (b) send(b.id, binRefs.current[b.id]);
    };

    const y = fall.current.y;
    const hot = drag ? binAt(drag.sx + drag.dx, drag.sy + drag.dy)?.id : null;

    return (
      <div className="absolute inset-0 flex flex-col bg-gradient-to-b from-sky-100 to-amber-50">
        <div className="shrink-0 px-3 pt-2 flex items-center gap-2">
          <JihoFace mood={mood} className="w-11 h-11" />
          <div className="flex-1 rounded-2xl border-[3px] border-slate-900 bg-white px-3 py-1 font-black text-sm md:text-base text-slate-900 shadow-[0_3px_0_#0f172a]">
            {prompt}
          </div>
        </div>

        <div ref={chuteRef} className="relative flex-1 min-h-0 mx-auto w-full max-w-md">
          <div className="absolute inset-y-1 left-1/2 -translate-x-1/2 w-40 rounded-3xl border-[3px] border-dashed border-slate-900/30 bg-white/40" />
          <AnimatePresence>
            {card && (
              <motion.div
                key={card.key}
                initial={{ scale: 0.3, opacity: 0 }}
                animate={card.wrong ? { scale: 1, opacity: 1, x: [0, -12, 12, -6, 0] } : { scale: 1, opacity: 1 }}
                exit={{ scale: 0.2, opacity: 0, transition: { duration: 0.25 } }}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={() => setDrag(null)}
                className={`absolute left-1/2 z-20 w-36 touch-none select-none cursor-grab rounded-2xl border-[3px] border-slate-900 bg-white px-2 py-2 flex flex-col items-center shadow-[0_5px_0_#0f172a] ${drag ? 'cursor-grabbing' : ''}`}
                style={{
                  top: `calc(${y * 100}% * 0.78)`,
                  marginLeft: -72,
                  translate: drag ? `${drag.dx}px ${drag.dy}px` : undefined,
                }}
              >
                <span className="text-5xl leading-none">{card.item[0]}</span>
                <span className="mt-1 text-center text-sm md:text-base font-black text-slate-900 leading-tight">{card.item[1]}</span>
                <span className="text-[10px] font-black text-slate-400">끌어서 넣기</span>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="absolute bottom-0 inset-x-0 h-1.5 rounded-full bg-[#E52521]/40" />
        </div>

        <div className="shrink-0 grid gap-2 px-3 pb-2 pt-2" style={{ gridTemplateColumns: `repeat(${bins.length}, minmax(0, 1fr))` }}>
          {bins.map((b) => (
            <motion.button
              key={b.id}
              ref={(el) => (binRefs.current[b.id] = el)}
              type="button"
              onClick={(e) => send(b.id, e.currentTarget)}
              animate={{ scale: hot === b.id ? 1.08 : 1 }}
              className={`mario-btn relative min-h-[86px] rounded-2xl px-1 py-1 flex flex-col items-center justify-center cursor-pointer ${hot === b.id ? 'ring-4 ring-[#FBD000]' : ''}`}
              style={{ backgroundColor: b.color }}
            >
              <motion.span
                key={pop?.bin === b.id ? pop.key : 'still'}
                initial={pop?.bin === b.id ? { scale: 1.6, rotate: -15 } : false}
                animate={{ scale: 1, rotate: 0 }}
                className="text-3xl md:text-4xl leading-none"
              >
                {b.emoji}
              </motion.span>
              <span className="mt-0.5 font-game text-base md:text-lg text-slate-950 leading-tight">{b.label}</span>
              <span className="absolute top-1 right-1.5 rounded-full border-2 border-slate-900 bg-white px-1.5 text-xs font-black text-slate-900">{counts[b.id]}</span>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  return { goal, Game: SortGame };
}
