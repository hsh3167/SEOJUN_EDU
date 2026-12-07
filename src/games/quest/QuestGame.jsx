import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Delete, Minus, Plus, RotateCcw, Star, Volume2 } from 'lucide-react';
import TopHud from '../../components/TopHud';
import { fxBus } from '../../components/FxCanvas';
import { getWorldById } from '../../data/academyData';
import { useAcademyStore } from '../../store/useAcademyStore';
import {
  playClick,
  playCoin,
  playFanfare,
  playSuccess,
  playWrong,
} from '../../utils/sound';
import { speak, stopSpeaking } from '../../utils/speech';
import AnalogClock from '../math/TrainStation/AnalogClock';
import { Blocks } from './visuals';

/**
 * Shared engine for the curriculum stages: an intro briefing, a run of
 * questions (choice / multi / num / sort / order / free) with hints and
 * explanations, then a star result that records the clear.
 *
 * Stars: 3 when at most 1 question needed a retry, 2 for up to 3, else 1.
 */

const EMOJI_HEAD =
  /^((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:[\u{FE0F}\u{200D}\u{20E3}\u{1F3FB}-\u{1F3FF}]|\p{Extended_Pictographic}|\p{Regional_Indicator})*)\s+(.+)$/u;

function splitEmoji(label) {
  const m = String(label).match(EMOJI_HEAD);
  return m ? { icon: m[1], text: m[2] } : { icon: null, text: String(label) };
}

function Label({ label, big = false, iconOnly = false }) {
  const { icon, text } = splitEmoji(label);
  if (!icon) return <span className={big ? 'text-2xl md:text-3xl' : ''}>{text}</span>;
  return (
    <span className="flex flex-col items-center justify-center leading-tight gap-1">
      <span className={big ? 'text-5xl md:text-6xl' : 'text-3xl md:text-4xl'}>{icon}</span>
      {!iconOnly && <span>{text}</span>}
    </span>
  );
}

const shakeAnim = { x: [0, -10, 10, -7, 7, 0], transition: { duration: 0.35 } };

function rectCenter(el) {
  const r = el?.getBoundingClientRect?.();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
}

/* ------------------------------------------------------------------ */
/* Answer widgets                                                      */
/* ------------------------------------------------------------------ */

function ChoiceAnswer({ q, status, onCorrect, onWrong, free = false }) {
  const [wrongPicked, setWrongPicked] = useState([]);
  const [picked, setPicked] = useState(null);
  const done = status !== 'ask';
  const n = q.options.length;
  const cols = q.cols || (n <= 2 ? 2 : n === 3 ? 3 : n === 4 ? 2 : 3);
  const hasIcons = q.options.some((o) => splitEmoji(o.label).icon || o.visual);

  return (
    <div
      className="grid gap-3 w-full"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {q.options.map((o, i) => {
        const isWrong = wrongPicked.includes(i);
        const showRight = done && o.correct && !free;
        const isPicked = picked === i;
        return (
          <motion.button
            key={o.label + i}
            type="button"
            disabled={done || isWrong}
            animate={isWrong ? shakeAnim : {}}
            onClick={(e) => {
              if (free || o.correct) {
                setPicked(i);
                onCorrect(e.currentTarget, free ? o.label : undefined);
              } else {
                setWrongPicked((w) => [...w, i]);
                onWrong();
              }
            }}
            className={`mario-btn rounded-2xl px-3 font-black text-slate-950 flex items-center justify-center text-center cursor-pointer
              ${hasIcons ? 'min-h-[96px] py-2 text-base md:text-lg' : 'min-h-[64px] py-2 text-xl md:text-2xl'}
              ${isWrong ? 'bg-slate-300 opacity-60' : showRight || (free && isPicked) ? 'bg-[#4ADE80]' : 'bg-white hover:bg-amber-50'}`}
          >
            {o.visual ? (
              <span className="flex flex-col items-center gap-1">
                <span className="h-16 md:h-20 flex items-center">{o.visual}</span>
                {o.label && !o.hideLabel && <span className="text-sm md:text-base">{o.label}</span>}
              </span>
            ) : (
              <Label label={o.label} />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

function MultiAnswer({ q, status, onCorrect, onWrong }) {
  const [sel, setSel] = useState([]);
  const [badPicked, setBadPicked] = useState([]);
  const done = status !== 'ask';
  const need = q.options.filter((o) => o.correct).length;

  const submit = (e) => {
    const ok =
      sel.length === need && sel.every((i) => q.options[i].correct);
    if (ok) onCorrect(e.currentTarget);
    else {
      setBadPicked((b) => [...new Set([...b, ...sel.filter((i) => !q.options[i].correct)])]);
      setSel((s) => s.filter((i) => q.options[i].correct));
      onWrong(`골라야 할 것은 모두 ${need}개예요. 줄 그은 것은 빼고 다시 골라 봐요!`);
    }
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      <div className="grid gap-2.5 w-full" style={{ gridTemplateColumns: `repeat(${q.cols || 2}, minmax(0,1fr))` }}>
        {q.options.map((o, i) => {
          const on = sel.includes(i);
          const showRight = done && o.correct;
          const showBad = badPicked.includes(i) && !done;
          return (
            <button
              key={o.label + i}
              type="button"
              disabled={done}
              onClick={() => {
                playClick();
                setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));
              }}
              className={`mario-btn min-h-[60px] rounded-2xl px-3 py-2 font-black text-base md:text-lg text-slate-950 flex items-center gap-2 text-left cursor-pointer
                ${showRight ? 'bg-[#4ADE80]' : on ? 'bg-[#FDE68A]' : showBad ? 'bg-rose-100' : 'bg-white'}`}
            >
              <span
                className={`shrink-0 h-7 w-7 rounded-lg border-[3px] border-slate-900 flex items-center justify-center ${on || showRight ? 'bg-[#22B14C]' : 'bg-white'}`}
              >
                {(on || showRight) && <Check className="w-4 h-4 text-white stroke-[4]" />}
              </span>
              <span className={showBad ? 'line-through decoration-rose-500 decoration-[3px]' : ''}>{o.label}</span>
            </button>
          );
        })}
      </div>
      {!done && (
        <button
          type="button"
          disabled={sel.length === 0}
          onClick={submit}
          className="mario-btn self-center min-h-[56px] px-10 rounded-2xl bg-[#22B14C] disabled:opacity-50 text-white font-game text-xl cursor-pointer"
        >
          다 골랐어요! ({sel.length}개)
        </button>
      )}
    </div>
  );
}

function NumAnswer({ q, status, onCorrect, onWrong }) {
  const [value, setValue] = useState('');
  const done = status !== 'ask';
  const [shake, setShake] = useState(0);

  const press = (k) => {
    if (done) return;
    playClick();
    if (k === 'del') setValue((v) => v.slice(0, -1));
    else setValue((v) => (v.length >= 5 ? v : (v === '0' ? '' : v) + k));
  };

  const submit = (e) => {
    if (!value) return;
    if (Number(value) === q.answer) onCorrect(e.currentTarget);
    else {
      setShake((s) => s + 1);
      setValue('');
      onWrong();
    }
  };

  const shown = done ? String(q.answer) : value;

  return (
    <div className="flex flex-col items-center gap-2.5 w-full max-w-[340px] mx-auto">
      <motion.div
        key={shake}
        animate={shake ? shakeAnim : {}}
        className={`w-full h-[68px] rounded-2xl border-[3px] border-slate-900 flex items-center justify-center gap-2 font-game text-4xl tabular-nums
          ${done ? 'bg-[#4ADE80]' : 'bg-white'}`}
      >
        <span className={shown ? 'text-slate-950' : 'text-slate-300'}>{shown || '?'}</span>
        {q.unit && <span className="text-2xl text-slate-600">{q.unit}</span>}
      </motion.div>
      <div className="grid grid-cols-3 gap-2 w-full">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map((k) =>
          k === 'ok' ? (
            <button
              key={k}
              type="button"
              disabled={done || !value}
              onClick={submit}
              className="mario-btn h-[54px] rounded-2xl bg-[#22B14C] disabled:opacity-50 text-white font-game text-xl flex items-center justify-center cursor-pointer"
            >
              확인
            </button>
          ) : (
            <button
              key={k}
              type="button"
              disabled={done}
              onClick={() => press(k)}
              className="mario-btn h-[54px] rounded-2xl bg-white hover:bg-amber-50 font-game text-2xl text-slate-950 flex items-center justify-center cursor-pointer"
            >
              {k === 'del' ? <Delete className="w-6 h-6" /> : k}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

const BIN_COLORS = ['#FDE68A', '#BAE6FD', '#BBF7D0', '#FBCFE8'];

function SortAnswer({ q, status, onCorrect, onWrong, onStep }) {
  const [placed, setPlaced] = useState({}); // itemId -> binId
  const [sel, setSel] = useState(null);
  const [shakeBin, setShakeBin] = useState(null);
  const left = q.items.filter((it) => !placed[it.id]);
  const done = status !== 'ask';

  const dropInto = (bin, el) => {
    if (!sel || done) return;
    const item = q.items.find((it) => it.id === sel);
    if (item.bin === bin.id) {
      const next = { ...placed, [item.id]: bin.id };
      setPlaced(next);
      setSel(null);
      if (Object.keys(next).length === q.items.length) onCorrect(el);
      else onStep();
    } else {
      setShakeBin((sb) => ({ id: bin.id, n: (sb?.n || 0) + 1 }));
      const { text } = splitEmoji(item.label);
      onWrong(item.why || `${josa(text)} ${splitEmoji(bin.label).text} 쪽이 아니에요. 다시 생각해 봐요!`, true);
    }
  };

  return (
    <div className="flex flex-col gap-3 w-full h-full min-h-0">
      <div className="flex flex-wrap justify-center gap-2.5 min-h-[86px]">
        {left.map((it) => (
          <motion.button
            layout
            key={it.id}
            type="button"
            onClick={() => {
              playClick();
              setSel(it.id === sel ? null : it.id);
            }}
            className={`mario-btn min-w-[92px] min-h-[80px] px-3 py-1.5 rounded-2xl font-black text-sm md:text-base text-slate-950 cursor-pointer
              ${sel === it.id ? 'bg-[#FBD000] -translate-y-1.5 ring-4 ring-sky-400' : 'bg-white'}`}
          >
            <Label label={it.label} />
          </motion.button>
        ))}
        {left.length === 0 && (
          <div className="self-center font-game text-2xl text-[#22B14C]">모두 정리했어요! 🎉</div>
        )}
      </div>
      <p className="text-center text-sm font-black text-slate-600 -mt-1">
        {sel ? '👇 이제 알맞은 상자를 눌러요!' : left.length ? '👆 먼저 하나를 골라요' : ''}
      </p>
      <div
        className="grid gap-3 flex-1 min-h-[150px]"
        style={{ gridTemplateColumns: `repeat(${q.bins.length}, minmax(0,1fr))` }}
      >
        {q.bins.map((bin, bi) => (
          <motion.button
            key={shakeBin?.id === bin.id ? `${bin.id}-${shakeBin.n}` : bin.id}
            type="button"
            animate={shakeBin?.id === bin.id ? shakeAnim : {}}
            onClick={(e) => dropInto(bin, e.currentTarget)}
            className={`mario-card rounded-3xl p-2.5 flex flex-col items-center gap-1.5 cursor-pointer ${sel ? 'ring-4 ring-sky-300' : ''}`}
            style={{ backgroundColor: BIN_COLORS[bi % BIN_COLORS.length] }}
          >
            <span className="font-game text-lg md:text-xl text-slate-950">
              <Label label={bin.label} />
            </span>
            <span className="flex flex-wrap justify-center gap-1">
              {q.items
                .filter((it) => placed[it.id] === bin.id)
                .map((it) => (
                  <motion.span
                    key={it.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="rounded-xl bg-white/90 border-2 border-slate-900 px-1.5 py-0.5 text-xs font-black"
                  >
                    {splitEmoji(it.label).icon || ''} {splitEmoji(it.label).text}
                  </motion.span>
                ))}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function OrderAnswer({ q, status, onCorrect, onWrong, onStep }) {
  const [done, setDone] = useState([]); // ids in placed order
  const [shake, setShake] = useState({ id: null, n: 0 });
  const finished = status !== 'ask';

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex flex-wrap justify-center gap-2">
        {q.items.map((_, i) => {
          const it = q.items.find((x) => x.id === done[i]);
          return (
            <div key={i} className="flex items-center gap-1">
              <div
                className={`min-w-[96px] min-h-[84px] px-2 rounded-2xl border-[3px] border-dashed border-slate-900 flex flex-col items-center justify-center text-sm font-black
                  ${it ? 'bg-[#BBF7D0] border-solid' : 'bg-white/60 text-slate-400'}`}
              >
                {it ? <Label label={it.label} /> : <span className="font-game text-2xl">{i + 1}</span>}
              </div>
              {i < q.items.length - 1 && <span className="font-game text-xl text-slate-700">→</span>}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-2.5">
        {q.shown
          .filter((it) => !done.includes(it.id))
          .map((it) => (
            <motion.button
              key={`${it.id}-${shake.id === it.id ? shake.n : 0}`}
              type="button"
              disabled={finished}
              animate={shake.id === it.id ? shakeAnim : {}}
              onClick={(e) => {
                if (it.rank === done.length) {
                  const next = [...done, it.id];
                  setDone(next);
                  if (next.length === q.items.length) onCorrect(e.currentTarget);
                  else onStep();
                } else {
                  setShake((sh) => ({ id: it.id, n: sh.n + 1 }));
                  onWrong(q.hint || `${done.length + 1}번째에 올 것을 다시 생각해 봐요!`, true);
                }
              }}
              className="mario-btn min-w-[104px] min-h-[84px] px-3 py-1.5 rounded-2xl bg-white hover:bg-amber-50 font-black text-sm md:text-base text-slate-950 cursor-pointer"
            >
              <Label label={it.label} />
            </motion.button>
          ))}
      </div>
    </div>
  );
}

/* ---------- hands-on: build a number from blocks ---------- */

const PLACES = {
  th: { v: 1000, name: '1000', color: '#FB923C' },
  h: { v: 100, name: '100', color: '#60A5FA' },
  t: { v: 10, name: '10', color: '#34D399' },
  o: { v: 1, name: '1', color: '#FBD000' },
};

function splitPlaces(n) {
  return { th: Math.floor(n / 1000), h: Math.floor(n / 100) % 10, t: Math.floor(n / 10) % 10, o: n % 10 };
}

function BuildAnswer({ q, status, onCorrect, onWrong }) {
  const places = q.places || ['h', 't', 'o'];
  const [cnt, setCnt] = useState({ th: 0, h: 0, t: 0, o: 0 });
  const done = status !== 'ask';
  const shown = done ? splitPlaces(q.target) : cnt;
  const value = places.reduce((a, k) => a + shown[k] * PLACES[k].v, 0);

  const change = (k, d) => {
    playClick();
    setCnt((c) => ({ ...c, [k]: Math.max(0, Math.min(9, c[k] + d)) }));
  };

  return (
    <div className="flex flex-col md:flex-row items-center gap-4 w-full">
      <div className="flex-1 min-w-0 w-full rounded-2xl bg-white/70 border-[3px] border-slate-200 p-2 flex flex-col items-center gap-1">
        <div className="w-full max-w-[460px]">
          <Blocks th={shown.th} h={shown.h} t={shown.t} o={shown.o} />
        </div>
        <div className={`font-game text-4xl tabular-nums ${done ? 'text-[#22B14C]' : 'text-slate-900'}`}>{value}</div>
      </div>
      <div className="flex flex-col gap-2 shrink-0">
        {places.map((k) => (
          <div key={k} className="flex items-center gap-2">
            <button
              type="button"
              disabled={done || cnt[k] === 0}
              onClick={() => change(k, -1)}
              className="mario-btn h-12 w-12 rounded-xl bg-white disabled:opacity-40 flex items-center justify-center cursor-pointer"
              aria-label={`${PLACES[k].name} 블록 빼기`}
            >
              <Minus className="w-5 h-5" />
            </button>
            <div
              className="min-w-[124px] h-12 rounded-xl border-[3px] border-slate-900 flex items-center justify-center gap-1.5 font-game text-lg"
              style={{ backgroundColor: PLACES[k].color }}
            >
              {PLACES[k].name} × {shown[k]}
            </div>
            <button
              type="button"
              disabled={done || cnt[k] === 9}
              onClick={() => change(k, 1)}
              className="mario-btn h-12 w-12 rounded-xl bg-white disabled:opacity-40 flex items-center justify-center cursor-pointer"
              aria-label={`${PLACES[k].name} 블록 더하기`}
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        ))}
        {!done && (
          <button
            type="button"
            onClick={(e) => (value === q.target ? onCorrect(e.currentTarget) : onWrong())}
            className="mario-btn mt-1 min-h-[54px] rounded-2xl bg-[#22B14C] text-white font-game text-xl cursor-pointer"
          >
            다 만들었어요!
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- hands-on: set the clock ---------- */

function ClockAnswer({ q, status, onCorrect, onWrong }) {
  const [t, setT] = useState({ h: q.startHour || 12, m: 0 });
  const done = status !== 'ask';
  const shown = done ? { h: q.hour, m: q.minute } : t;

  const nudge = (d) => {
    playClick();
    setT((c) => {
      const total = ((((c.h % 12) * 60 + c.m + d) % 720) + 720) % 720;
      return { h: Math.floor(total / 60) || 12, m: total % 60 };
    });
  };

  const btn = 'mario-btn h-12 min-w-[86px] px-2 rounded-xl bg-white font-black text-sm text-slate-900 cursor-pointer disabled:opacity-40';

  return (
    <div className="flex items-center justify-center gap-5 w-full">
      <div className="w-[250px] h-[250px] md:w-[290px] md:h-[290px] shrink-0">
        <AnalogClock
          hour={shown.h}
          minute={shown.m}
          interactive={!done}
          onChange={(h, m) => setT({ h, m })}
          className="w-full h-full"
        />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-black text-slate-600">바늘을 손가락으로 돌리거나 버튼을 눌러요</p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={done} onClick={() => nudge(-60)} className={btn}>짧은바늘 ◀</button>
          <button type="button" disabled={done} onClick={() => nudge(60)} className={btn}>짧은바늘 ▶</button>
          <button type="button" disabled={done} onClick={() => nudge(-5)} className={btn}>긴바늘 -5분</button>
          <button type="button" disabled={done} onClick={() => nudge(5)} className={btn}>긴바늘 +5분</button>
          <button type="button" disabled={done} onClick={() => nudge(-1)} className={btn}>긴바늘 -1분</button>
          <button type="button" disabled={done} onClick={() => nudge(1)} className={btn}>긴바늘 +1분</button>
        </div>
        {!done && (
          <button
            type="button"
            onClick={(e) =>
              t.h % 12 === q.hour % 12 && t.m === q.minute ? onCorrect(e.currentTarget) : onWrong()
            }
            className="mario-btn min-h-[54px] rounded-2xl bg-[#22B14C] text-white font-game text-xl cursor-pointer"
          >
            다 맞췄어요!
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- hands-on: draw a ○ graph ---------- */

function GraphAnswer({ q, status, onCorrect, onWrong }) {
  const max = q.max || 6;
  const [vals, setVals] = useState(() => q.rows.map(() => 0));
  const done = status !== 'ask';
  const shown = done ? q.rows.map((r) => r[1]) : vals;

  const tap = (col, level) => {
    if (done) return;
    playClick();
    setVals((v) => v.map((x, i) => (i === col ? (x === level ? level - 1 : level) : x)));
  };

  const submit = (e) => {
    const wrong = q.rows.findIndex((r, i) => r[1] !== vals[i]);
    if (wrong === -1) onCorrect(e.currentTarget);
    else onWrong(`${splitEmoji(q.rows[wrong][0]).text || q.rows[wrong][0]} 줄의 ○ 개수를 표와 다시 비교해 봐요!`);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-end gap-1 bg-white rounded-2xl border-[3px] border-slate-900 p-2">
        <div className="flex flex-col-reverse items-end pr-1 text-xs font-black text-slate-500">
          <span className="h-10" />
          {Array.from({ length: max }, (_, i) => (
            <span key={i} className="h-9 flex items-center">{i + 1}</span>
          ))}
        </div>
        {q.rows.map(([label], col) => (
          <div key={label} className="flex flex-col-reverse items-center w-14">
            <span className="h-10 w-full flex items-center justify-center border-t-[3px] border-slate-900 text-2xl">
              {splitEmoji(label).icon || label}
            </span>
            {Array.from({ length: max }, (_, lv) => (
              <button
                key={lv}
                type="button"
                disabled={done}
                onClick={() => tap(col, lv + 1)}
                className={`h-9 w-full border border-slate-200 text-2xl font-black cursor-pointer ${lv < shown[col] ? 'text-[#E52521]' : 'text-slate-200 hover:text-slate-300'}`}
              >
                ○
              </button>
            ))}
          </div>
        ))}
      </div>
      {!done && (
        <button
          type="button"
          onClick={submit}
          className="mario-btn min-h-[54px] px-8 rounded-2xl bg-[#22B14C] text-white font-game text-xl cursor-pointer"
        >
          그래프 완성!
        </button>
      )}
    </div>
  );
}

function josa(word) {
  const ch = String(word).trim().slice(-1);
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) return `${word}${(code - 0xac00) % 28 ? '은' : '는'}`;
  return `${word}은(는)`;
}

/* ------------------------------------------------------------------ */
/* Engine                                                              */
/* ------------------------------------------------------------------ */

const PRAISE = ['딩동댕! ', '정답! ', '최고예요! ', '맞았어요! ', '멋져요! '];

export default function QuestGame({
  banks,
  stageId,
  worldId,
  onBackHome,
  onOpenCollection,
  onGoNextStage,
  nextLabel,
}) {
  const world = getWorldById(worldId);
  const stage = world.stages.find((s) => s.id === stageId) || world.stages[0];
  const bank = banks[stage.id];

  const addReward = useAcademyStore((s) => s.addReward);
  const resetCombo = useAcademyStore((s) => s.resetCombo);
  const completeStage = useAcademyStore((s) => s.completeStage);

  const [phase, setPhase] = useState('intro');
  const [questions, setQuestions] = useState(() => bank.build());
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState('ask'); // ask | correct | revealed
  const [message, setMessage] = useState(null);
  const [flawed, setFlawed] = useState(() => new Set());
  const [picks, setPicks] = useState([]);
  const [result, setResult] = useState(null);
  const triesRef = useRef(0);

  const q = questions[idx];
  const hero = bank.hero || world.iconEmoji || '🦸';

  useEffect(() => {
    if (phase === 'intro') {
      const t = setTimeout(() => speak(`${stage.title}! ${bank.story}`), 300);
      return () => clearTimeout(t);
    }
    if (phase === 'play' && q) {
      const t = setTimeout(() => speak(q.say || q.prompt), 250);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [phase, idx, q, stage.title, bank.story]);

  useEffect(() => () => stopSpeaking(), []);

  const say = useCallback((tone, text) => {
    setMessage({ tone, text, key: Date.now() });
    speak(text);
  }, []);

  const handleCorrect = useCallback(
    (el, freePick) => {
      const clean = triesRef.current === 0;
      setStatus('correct');
      if (freePick) {
        setPicks((p) => [...p, { prompt: q.cardLabel || q.prompt, value: freePick }]);
        playSuccess();
        say('good', q.explain || '멋진 선택이에요!');
        return;
      }
      playSuccess();
      setTimeout(playCoin, 160);
      addReward({ baseCoins: 5, baseStars: 0, noMistake: clean });
      const c = rectCenter(el);
      if (c) fxBus.burst({ ...c, color: '#FBD000', count: 16 });
      const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
      say('good', praise + (q.explain || ''));
    },
    [q, addReward, say],
  );

  const handleWrong = useCallback(
    (customHint, keepGoing = false) => {
      triesRef.current += 1;
      setFlawed((f) => new Set(f).add(idx));
      playWrong();
      resetCombo();
      const maxTries = q.maxTries || 2;
      if (!keepGoing && triesRef.current >= maxTries) {
        setStatus('revealed');
        say('info', `정답을 알려 줄게요. ${q.explain || ''}`);
      } else {
        say('bad', customHint || (q.hint ? `힌트! ${q.hint}` : '아쉬워요! 한 번 더 생각해 봐요.'));
      }
    },
    [q, idx, resetCombo, say],
  );

  const handleStep = useCallback(() => {
    playCoin();
    setMessage(null);
  }, []);

  const finish = () => {
    const mistakes = flawed.size;
    const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
    const info = completeStage(stage.id, { stars, coins: stage.isBoss ? 80 : 50 });
    playFanfare();
    fxBus.confetti({ count: 70 });
    setResult({ stars, mistakes, ...info });
    setPhase('result');
    speak(
      stars === 3
        ? `${stage.title} 클리어! 별 세 개! 정말 대단해요!`
        : `${stage.title} 클리어! 별 ${stars}개를 받았어요!`,
    );
  };

  const next = () => {
    playClick();
    if (idx + 1 >= questions.length) {
      finish();
      return;
    }
    triesRef.current = 0;
    setIdx((i) => i + 1);
    setStatus('ask');
    setMessage(null);
  };

  const restart = () => {
    playClick();
    setQuestions(bank.build());
    setIdx(0);
    setStatus('ask');
    setMessage(null);
    setFlawed(new Set());
    setPicks([]);
    setResult(null);
    triesRef.current = 0;
    setPhase('play');
  };

  const wide = q && (['sort', 'order', 'build', 'clock'].includes(q.type) || !q.visual);

  const answer = useMemo(() => {
    if (!q) return null;
    const props = { q, status, onCorrect: handleCorrect, onWrong: handleWrong, onStep: handleStep };
    switch (q.type) {
      case 'choice':
        return <ChoiceAnswer key={idx} {...props} />;
      case 'free':
        return <ChoiceAnswer key={idx} {...props} free />;
      case 'multi':
        return <MultiAnswer key={idx} {...props} />;
      case 'num':
        return <NumAnswer key={idx} {...props} />;
      case 'sort':
        return <SortAnswer key={idx} {...props} />;
      case 'order':
        return <OrderAnswer key={idx} {...props} />;
      case 'build':
        return <BuildAnswer key={idx} {...props} />;
      case 'clock':
        return <ClockAnswer key={idx} {...props} />;
      case 'graph':
        return <GraphAnswer key={idx} {...props} />;
      default:
        return null;
    }
  }, [q, idx, status, handleCorrect, handleWrong, handleStep]);

  return (
    <div className={`h-[100dvh] w-screen overflow-hidden flex flex-col bg-gradient-to-b ${world.mapSky}`}>
      <TopHud
        backLabel="지도로"
        onBack={onBackHome}
        onOpenCollection={onOpenCollection}
        centerSlot={
          <div className="hidden md:flex rounded-2xl bg-[#FFFDF5] border-[3px] border-slate-900 shadow-[0_3px_0_#0f172a] px-4 py-1.5 text-sm font-black text-slate-950 whitespace-nowrap">
            {stage.code} · {stage.title}
          </div>
        }
      />

      {phase === 'intro' && (
        <main className="flex-1 min-h-0 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mario-card w-full max-w-2xl rounded-3xl bg-[#FFFDF5] p-6 md:p-8 flex flex-col items-center text-center gap-3"
          >
            <span
              className="rounded-full border-[3px] border-slate-900 px-4 py-1 text-xs font-black text-white shadow-[0_3px_0_#0f172a]"
              style={{ backgroundColor: world.nodeColor }}
            >
              STAGE {stage.code}
              {stage.isBoss ? ' · 보스 성' : ''}
            </span>
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="text-7xl"
            >
              {hero}
            </motion.div>
            <h1 className="font-game text-3xl md:text-4xl text-slate-950">{stage.title}</h1>
            {stage.unit && (
              <span className="text-sm font-black" style={{ color: world.nodeColor }}>
                📘 {stage.unit}
              </span>
            )}
            <p className="text-lg font-bold text-slate-700 max-w-lg leading-relaxed">{bank.story}</p>
            <p className="text-sm font-black text-slate-500">
              문제 {questions.length}개 · 틀려도 힌트를 보고 다시 도전할 수 있어요!
            </p>
            <button
              type="button"
              onClick={() => {
                playClick();
                setPhase('play');
              }}
              className="mario-btn mt-1 min-h-[64px] px-14 rounded-2xl bg-[#E52521] text-white font-game text-2xl cursor-pointer"
            >
              시작! ▶
            </button>
          </motion.div>
        </main>
      )}

      {phase === 'play' && q && (
        <main className="flex-1 min-h-0 px-3 md:px-6 pb-3 flex flex-col gap-2">
          {/* progress */}
          <div className="flex items-center justify-center gap-1.5">
            {questions.map((_, i) => (
              <span
                key={i}
                className={`h-3.5 rounded-full border-2 border-slate-900 transition-all ${
                  i < idx || (i === idx && status !== 'ask')
                    ? flawed.has(i)
                      ? 'w-3.5 bg-amber-400'
                      : 'w-3.5 bg-[#22B14C]'
                    : i === idx
                      ? 'w-8 bg-white'
                      : 'w-3.5 bg-white/50'
                }`}
              />
            ))}
            <span className="ml-2 font-game text-base text-slate-900">
              {idx + 1} / {questions.length}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.section
              key={idx}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="mario-card flex-1 min-h-0 rounded-3xl bg-[#FFFDF5] p-3 md:p-5 flex flex-col gap-3"
            >
              <div className="flex items-start gap-2">
                <button
                  type="button"
                  aria-label="문제 다시 듣기"
                  onClick={() => speak(q.say || q.prompt, { force: true })}
                  className="mario-btn shrink-0 h-11 w-11 rounded-xl bg-sky-100 flex items-center justify-center cursor-pointer"
                >
                  <Volume2 className="w-5 h-5 text-sky-700" />
                </button>
                <h2 className="text-xl md:text-2xl font-black text-slate-950 leading-snug pt-1.5 whitespace-pre-line">
                  {q.prompt}
                </h2>
              </div>

              {wide ? (
                <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 overflow-y-auto">
                  {q.visual && <div className="max-w-full">{q.visual}</div>}
                  <div className="w-full max-w-4xl">{answer}</div>
                </div>
              ) : (
                <div className="flex-1 min-h-0 grid grid-cols-[1.15fr_1fr] gap-4 items-center">
                  <div className="min-h-0 h-full flex items-center justify-center rounded-2xl bg-white/70 border-[3px] border-slate-200 p-2 overflow-hidden">
                    {q.visual}
                  </div>
                  <div className="min-h-0 flex items-center justify-center">{answer}</div>
                </div>
              )}
            </motion.section>
          </AnimatePresence>

          {/* feedback */}
          <div className="h-[76px] shrink-0 flex items-center gap-3">
            <div className="text-5xl shrink-0">{hero}</div>
            <AnimatePresence mode="wait">
              {message ? (
                <motion.div
                  key={message.key}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex-1 min-w-0 rounded-2xl border-[3px] border-slate-900 px-4 py-2 text-base md:text-lg font-black leading-snug line-clamp-2
                    ${message.tone === 'good' ? 'bg-[#DCFCE7] text-green-900' : message.tone === 'bad' ? 'bg-[#FEF3C7] text-amber-900' : 'bg-sky-100 text-sky-900'}`}
                >
                  {message.text}
                </motion.div>
              ) : (
                <div className="flex-1 rounded-2xl border-[3px] border-dashed border-slate-900/30 px-4 py-2 text-base font-black text-slate-700/70">
                  {{
                    sort: '하나씩 골라서 알맞은 상자에 넣어요!',
                    order: '순서대로 하나씩 눌러요!',
                    build: '+ 와 - 버튼으로 블록을 모아 수를 만들어요!',
                    clock: '긴바늘은 분, 짧은바늘은 시를 가리켜요!',
                    graph: '칸을 눌러 아래부터 ○를 그려요!',
                    num: '숫자를 누르고 확인을 눌러요!',
                  }[q.type] || '잘 보고 골라 봐요!'}
                </div>
              )}
            </AnimatePresence>
            {status !== 'ask' && (
              <motion.button
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                type="button"
                onClick={next}
                className="mario-btn shrink-0 min-h-[60px] px-7 rounded-2xl bg-[#E52521] text-white font-game text-xl cursor-pointer"
              >
                {idx + 1 >= questions.length ? '결과 보기 🏁' : '다음 ▶'}
              </motion.button>
            )}
          </div>
        </main>
      )}

      {phase === 'result' && result && (
        <main className="flex-1 min-h-0 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mario-card w-full max-w-xl rounded-3xl bg-[#FFFDF5] p-6 flex flex-col items-center text-center gap-3"
          >
            <div className="font-game text-3xl text-slate-950">STAGE {stage.code} 클리어! 🎉</div>
            <div className="flex gap-2">
              {[1, 2, 3].map((s) => (
                <motion.div
                  key={s}
                  initial={{ scale: 0, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2 + s * 0.18, type: 'spring' }}
                >
                  <Star
                    className={`w-14 h-14 ${s <= result.stars ? 'fill-[#FBD000] text-slate-900' : 'fill-slate-200 text-slate-300'}`}
                    strokeWidth={2.5}
                  />
                </motion.div>
              ))}
            </div>
            <p className="text-base font-bold text-slate-700">
              {result.mistakes === 0
                ? '한 번도 틀리지 않았어요! 완벽해요!'
                : `다시 도전한 문제 ${result.mistakes}개 · 힌트를 보고 끝까지 해냈어요!`}
            </p>
            <p className="text-sm font-black text-amber-700">
              🪙 +{result.earnedCoins}
              {result.earnedStars > 0 ? ` · ⭐ +${result.earnedStars}` : ''}
              {result.isFirstClear ? ' (첫 클리어 보너스!)' : ''}
            </p>

            {picks.length > 0 && (
              <div className="w-full rounded-2xl border-[3px] border-slate-900 bg-gradient-to-br from-amber-100 to-pink-100 p-3 text-left">
                <div className="font-game text-lg text-slate-950 mb-1">🦸 나만의 히어로 카드</div>
                {picks.map((p) => (
                  <div key={p.prompt} className="text-sm font-black text-slate-800">
                    {p.prompt} <span className="text-[#E52521]">{p.value}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={restart}
                className="mario-btn min-h-[56px] px-5 rounded-2xl bg-white text-slate-900 font-black flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" /> 다시 하기
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onBackHome();
                }}
                className="mario-btn min-h-[56px] px-5 rounded-2xl bg-sky-100 text-slate-900 font-black cursor-pointer"
              >
                지도로
              </button>
              {onGoNextStage && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onGoNextStage();
                  }}
                  className="mario-btn min-h-[56px] px-6 rounded-2xl bg-[#22B14C] text-white font-game text-lg cursor-pointer"
                >
                  {nextLabel || '다음 스테이지'} ▶
                </button>
              )}
            </div>
          </motion.div>
        </main>
      )}
    </div>
  );
}


// Exported for render checks.
export { BuildAnswer, ChoiceAnswer, ClockAnswer, GraphAnswer, MultiAnswer, NumAnswer, OrderAnswer, SortAnswer };
