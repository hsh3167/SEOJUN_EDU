import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, TimerBar, pickOne, rand, useCountdown, useLater } from '../kit';
import { playClick } from '../../../utils/sound';

/* 1-17 달력 탐험대 — follow the clue and tap the treasure day on the calendar. */

const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const ORD = ['첫째', '둘째', '셋째', '넷째'];
const TIME = 25;

function makeMonth() {
  const month = rand(1, 12);
  const first = rand(0, 6);
  return { month, first, days: MONTH_DAYS[month - 1] };
}

function dow(m, d) {
  return (m.first + d - 1) % 7;
}

function makeClue(m, k) {
  const kinds = ['after', 'before', 'week', 'nth', 'last', 'twoWeeks'];
  const kind = k < 2 ? pickOne(['after', 'week']) : pickOne(kinds);
  if (kind === 'after') {
    const today = rand(1, m.days - 6);
    const n = rand(2, 5);
    return { today, answer: today + n, steps: n, text: `오늘은 ${m.month}월 ${today}일. ${n}일 뒤에 보물이 나와요!`, why: `${today}일에서 하루씩 ${n}칸 앞으로` };
  }
  if (kind === 'before') {
    const today = rand(8, m.days);
    const n = rand(2, 5);
    return { today, answer: today - n, steps: -n, text: `오늘은 ${m.month}월 ${today}일. ${n}일 전에 보물을 숨겼어요!`, why: `${today}일에서 하루씩 ${n}칸 거꾸로` };
  }
  if (kind === 'week') {
    const today = rand(1, m.days - 7);
    return { today, answer: today + 7, steps: 7, text: `오늘은 ${today}일. 꼭 1주일 뒤가 보물 날!`, why: '1주일은 7일, 같은 요일 바로 아래 칸이에요' };
  }
  if (kind === 'twoWeeks') {
    const today = rand(1, m.days - 14);
    return { today, answer: today + 14, steps: 14, text: `오늘은 ${today}일. 2주일 뒤가 보물 날!`, why: '2주일은 14일, 같은 요일 두 칸 아래예요' };
  }
  if (kind === 'last') {
    return { answer: m.days, text: `${m.month}월의 마지막 날을 찾아요!`, why: `${m.month}월은 ${m.days}일까지 있어요` };
  }
  const wd = rand(0, 6);
  const nth = rand(0, 3);
  const firstOf = ((wd - m.first + 7) % 7) + 1;
  const answer = firstOf + nth * 7;
  return { answer, col: wd, text: `${m.month}월 ${ORD[nth]} ${DAYS[wd]}요일을 찾아요!`, why: `${DAYS[wd]}요일 줄에서 위에서부터 ${nth + 1}번째` };
}

function CalendarGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const monthIdx = Math.floor(k / 3);
  const month = useMemo(() => makeMonth(monthIdx), [monthIdx]);
  const clue = useMemo(() => makeClue(month, k), [month, k]);
  const [state, setState] = useState('hunt');
  const [wrong, setWrong] = useState([]);
  const [found, setFound] = useState(null);

  const next = () => {
    setK((x) => x + 1);
    setState('hunt');
    setWrong([]);
    setFound(null);
  };

  const left = useCountdown(TIME, {
    roundKey: k,
    running: state === 'hunt',
    onExpire: () => {
      setState('done');
      setFound(clue.answer);
      api.miss(`시간 끝! 보물은 ${clue.answer}일에 있었어요. ${clue.why || ''}`);
      later(next, 2600);
    },
  });

  const tap = (d, e) => {
    if (state !== 'hunt' || wrong.includes(d)) return;
    playClick();
    if (d === clue.answer) {
      setState('done');
      setFound(d);
      api.hit(e.currentTarget, `${month.month}월 ${d}일 ${DAYS[dow(month, d)]}요일에서 보물 발견! ${clue.why || ''}`);
      later(next, 1900);
    } else {
      setWrong((w) => [...w, d]);
      api.miss(wrong.length >= 1 ? `발자국을 따라가 봐요! ${clue.why}.` : `힌트! ${clue.why}.`);
    }
  };

  // after two wrong taps, number the days to count (or light the weekday column)
  const helper = wrong.length >= 2 && state === 'hunt';
  const stepNo = (d) => {
    if (!helper || !clue.steps) return 0;
    const n = (d - clue.today) * Math.sign(clue.steps);
    return n >= 1 && n <= Math.abs(clue.steps) ? n : 0;
  };
  const cells = [...Array(month.first).fill(null), ...Array.from({ length: month.days }, (_, i) => i + 1)];

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-teal-100 to-cyan-200">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <Prompt sub="보물이 있는 날짜를 눌러요">🗺️ {clue.text}</Prompt>
        </div>
        <div className="w-24 md:w-36 shrink-0">
          <div className="text-xs font-black text-slate-600 text-center">⏰ 남은 시간</div>
          <TimerBar left={left} total={TIME} />
        </div>
      </div>

      <div className="flex-1 min-h-0 rounded-2xl border-[3px] border-slate-900 bg-white p-2 flex flex-col">
        <div className="text-center font-game text-2xl text-slate-950">{month.month}월</div>
        <div className="grid grid-cols-7 gap-1">
          {DAYS.map((d, i) => (
            <div key={d} className={`text-center font-black text-sm md:text-base ${i === 0 ? 'text-red-600' : i === 6 ? 'text-blue-600' : 'text-slate-700'}`}>
              {d}
            </div>
          ))}
        </div>
        <div className="flex-1 min-h-0 grid grid-cols-7 auto-rows-fr gap-1 mt-1">
          {cells.map((d, i) =>
            d === null ? (
              <div key={`e${i}`} />
            ) : (
              <motion.button
                type="button"
                key={d}
                onClick={(e) => tap(d, e)}
                animate={wrong.includes(d) ? { x: [0, -6, 6, 0] } : found === d ? { scale: [1, 1.2, 1] } : {}}
                className={`relative rounded-lg border-2 flex items-center justify-center font-game text-lg md:text-2xl cursor-pointer
                  ${found === d ? 'bg-[#FBD000] border-slate-900' : helper && clue.col !== undefined && dow(month, d) === clue.col ? 'bg-amber-100 border-amber-500' : wrong.includes(d) ? 'bg-slate-200 border-slate-300 text-slate-400' : clue.today === d ? 'bg-sky-200 border-sky-600' : 'bg-slate-50 border-slate-200 hover:bg-amber-50'}
                  ${i % 7 === 0 ? 'text-red-600' : i % 7 === 6 ? 'text-blue-600' : 'text-slate-900'}`}
              >
                {found === d ? '💎' : d}
                {stepNo(d) > 0 && (
                  <span className="absolute -top-1.5 -right-1 rounded-full bg-[#F97316] px-1 text-[10px] font-black leading-4 text-white">👣{stepNo(d)}</span>
                )}
                {clue.today === d && found !== d && <span className="absolute -top-2 -right-1 text-base">📍</span>}
              </motion.button>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

export const game = {
  hero: '🧭',
  story: '달력 섬에 보물이 숨겨져 있어요! 단서를 읽고 보물이 있는 날짜를 찾아요.',
  howTo: [
    ['🗺️', '단서를 읽어요'],
    ['📅', '달력에서 날짜를 세어요'],
    ['💎', '보물 날짜를 눌러요'],
  ],
  goal: 8,
  Game: CalendarGame,
};

export default function CalendarHunt(props) {
  return <ArcadeShell {...props} game={game} />;
}
