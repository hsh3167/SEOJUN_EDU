import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { josa, sample, shuffle, useLater } from '../kit';
import { playClick, playWhoosh } from '../../../utils/sound';

/**
 * Bonus action engine: memory pairs. All cards show for a few seconds, then
 * flip face down; find each card's partner. A wrong pair counts as a mistake
 * only when both cards had already been seen (a real slip, not a first guess).
 *
 * pairs: [[aEmoji, aText, bEmoji, bText, fact]]
 */

export function makeMemoryGame({ pairs, boards = 2, perBoard = 6, peek = 3, prompt }) {
  const goal = boards * perBoard;

  // later boards use pairs not shown yet first, then fill from the rest
  const makeBoard = (used = new Set()) => {
    const fresh = pairs.filter((p) => !used.has(p[1]));
    const pick = fresh.length >= perBoard ? sample(fresh, perBoard) : [...fresh, ...sample(pairs.filter((p) => used.has(p[1])), perBoard - fresh.length)];
    pick.forEach((p) => used.add(p[1]));
    return shuffle(
      pick.flatMap((p, i) => [
        { id: `${i}a`, pair: i, emoji: p[0], text: p[1], other: p[3], fact: p[4] },
        { id: `${i}b`, pair: i, emoji: p[2], text: p[3], other: p[1], fact: p[4] },
      ]),
    );
  };

  function MemoryGame({ api }) {
    const later = useLater();
    const [board, setBoard] = useState(1);
    const used = useRef(new Set());
    const [cards, setCards] = useState(() => makeBoard(used.current));
    const [open, setOpen] = useState([]);
    const [matched, setMatched] = useState([]);
    const [peeking, setPeeking] = useState(peek);
    const seen = useRef(new Set());
    const lock = useRef(true);

    useEffect(() => {
      if (peeking <= 0) {
        lock.current = false;
        return undefined;
      }
      lock.current = true;
      const t = setTimeout(() => setPeeking((p) => p - 1), 1000);
      return () => clearTimeout(t);
    }, [peeking]);

    useEffect(() => {
      api.say(`${prompt} 카드 자리를 잘 봐 두세요!`, 'info');
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [board]);

    const flip = (card, el) => {
      if (lock.current || open.includes(card.id) || matched.includes(card.pair) || api.done) return;
      playClick();
      if (open.length === 0) {
        setOpen([card.id]);
        return;
      }
      const first = cards.find((c) => c.id === open[0]);
      setOpen([first.id, card.id]);
      lock.current = true;
      if (first.pair === card.pair) {
        later(() => {
          setMatched((m) => [...m, card.pair]);
          setOpen([]);
          lock.current = false;
          api.hit(el, `${first.text} ↔ ${card.text}! ${card.fact || ''}`.trim());
          const done = matched.length + 1 >= perBoard;
          if (done && board < boards) {
            lock.current = true;
            later(() => {
              playWhoosh();
              seen.current = new Set();
              setCards(makeBoard(used.current));
              setMatched([]);
              setBoard((b) => b + 1);
              setPeeking(peek);
            }, 1300);
          }
        }, 350);
      } else {
        const slip = seen.current.has(first.id) && seen.current.has(card.id);
        if (slip) api.miss(`아까 본 카드예요! ${first.text}의 짝꿍은 ${josa(first.other, '이에요/예요')}.`);
        else api.say('짝이 아니에요. 자리를 기억해 둬요!', 'info', { voice: false });
        later(() => {
          setOpen([]);
          lock.current = false;
        }, 1000);
      }
      seen.current.add(first.id);
      seen.current.add(card.id);
    };

    return (
      <div className="absolute inset-0 flex flex-col bg-gradient-to-b from-violet-100 to-sky-100 p-2 md:p-3 gap-2">
        <div className="shrink-0 flex items-center justify-center gap-2">
          <span className="rounded-2xl border-[3px] border-slate-900 bg-[#FBD000] px-3 py-1 font-game text-lg text-slate-950 shadow-[0_3px_0_#0f172a]">
            {board} / {boards}판
          </span>
          <span className="rounded-2xl border-[3px] border-slate-900 bg-white px-3 py-1 font-black text-sm md:text-base text-slate-900 shadow-[0_3px_0_#0f172a]">
            {peeking > 0 ? `👀 외우는 시간 ${peeking}초!` : `짝꿍 ${matched.length} / ${perBoard}`}
          </span>
        </div>
        <div className="flex-1 min-h-0 grid grid-cols-3 md:grid-cols-4 gap-2 md:gap-3 content-center max-w-3xl w-full mx-auto">
          {cards.map((c) => {
            const up = peeking > 0 || open.includes(c.id) || matched.includes(c.pair);
            const done = matched.includes(c.pair);
            return (
              <motion.button
                key={c.id}
                type="button"
                aria-label={up ? c.text : '뒤집힌 카드'}
                onClick={(e) => flip(c, e.currentTarget)}
                animate={{ rotateY: up ? 0 : 180, scale: done ? 0.94 : 1 }}
                transition={{ duration: 0.3 }}
                className={`relative min-h-[72px] md:min-h-[96px] rounded-2xl border-[3px] border-slate-900 shadow-[0_4px_0_#0f172a] cursor-pointer [transform-style:preserve-3d] ${
                  done ? 'bg-[#DCFCE7]' : up ? 'bg-white' : 'bg-gradient-to-br from-[#E52521] to-[#F97316]'
                }`}
              >
                {up ? (
                  <span className="flex flex-col items-center justify-center px-1">
                    <span className="text-3xl md:text-4xl leading-none">{c.emoji}</span>
                    <span className="mt-1 text-xs md:text-sm font-black text-slate-900 leading-tight text-center">{c.text}</span>
                  </span>
                ) : (
                  <span className="font-game text-3xl text-white/90 [transform:rotateY(180deg)] inline-block">?</span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  return { goal, Game: MemoryGame };
}
