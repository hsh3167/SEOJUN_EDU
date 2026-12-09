import { useEffect, useRef, useState } from 'react';
import ArcadeShell from '../ArcadeShell';
import { Prompt, josa, pickOne, rand, useLater } from '../kit';
import AnalogClock from '../../math/TrainStation/AnalogClock';
import { playClick, playTick } from '../../../utils/sound';

/* 1-16 시계탑 수리공 — the clock-tower hands are spinning wildly; stop them on
   the right time, then fine-tune by a minute. */

const STEP_MS = 420;

function hm(total) {
  const t = ((total % 720) + 720) % 720;
  const h = Math.floor(t / 60) || 12;
  return { h, m: t % 60, total: t };
}
const say = ({ h, m }) => (m === 0 ? `${h}시` : `${h}시 ${m}분`);

function makeTarget(k) {
  const h = rand(1, 12);
  const kind = k < 2 ? 'five' : pickOne(['five', 'one', 'before', 'after']);
  if (kind === 'five') {
    const m = rand(1, 11) * 5;
    return { kind, target: h * 60 + m, text: `${h}시 ${m}분으로 맞춰요!` };
  }
  if (kind === 'one') {
    const m = rand(1, 59);
    return { kind, target: h * 60 + m, text: `${h}시 ${m}분으로 맞춰요!`, note: '멈춘 다음 1분 버튼으로 맞춰요' };
  }
  if (kind === 'before') {
    const b = pickOne([5, 10, 15]);
    return { kind, target: h * 60 - b, text: `${h}시 ${b}분 전으로 맞춰요!`, note: `${h}시가 되기 ${b}분 전이에요` };
  }
  const start = h * 60;
  const add = pickOne([30, 60, 90, 120]);
  const label = add === 30 ? '30분' : add === 60 ? '1시간' : add === 90 ? '1시간 30분' : '2시간';
  return { kind, target: start + add, text: `지금 ${h}시! ${label} 뒤의 시각으로 맞춰요!`, note: '1시간 = 60분' };
}

function ClockGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const [round, setRound] = useState(() => makeTarget(0));
  // The hands sweep a two-hour window around the answer, so one loop takes ~10s.
  const windowStart = (r) => Math.floor(r.target / 60) * 60 - 60;
  const baseRef = useRef(windowStart(round));
  const [now, setNow] = useState(() => baseRef.current);
  const [spinning, setSpinning] = useState(true);
  const [state, setState] = useState('spin'); // spin | fine | done
  const nowRef = useRef(now);

  useEffect(() => {
    if (!spinning) return undefined;
    const id = setInterval(() => {
      nowRef.current = baseRef.current + ((((nowRef.current - baseRef.current + 5) % 120) + 120) % 120);
      setNow(nowRef.current);
      if (nowRef.current % 60 === 0) playTick();
    }, STEP_MS);
    return () => clearInterval(id);
  }, [spinning]);

  const next = () => {
    const n = k + 1;
    setK(n);
    const r = makeTarget(n);
    setRound(r);
    baseRef.current = windowStart(r);
    nowRef.current = baseRef.current;
    setNow(baseRef.current);
    setState('spin');
    setSpinning(true);
  };

  const stop = () => {
    playClick();
    setSpinning(false);
    setState('fine');
  };

  const nudge = (d) => {
    playClick();
    nowRef.current += d;
    setNow(nowRef.current);
  };

  const check = (e) => {
    const cur = hm(nowRef.current);
    const want = hm(round.target);
    if (cur.total === want.total) {
      setState('done');
      api.hit(e.currentTarget, `${say(want)}! 긴바늘은 ${want.m === 0 ? '12' : `${want.m}분`}, 짧은바늘은 ${want.m === 0 ? want.h : `${josa(String(want.h), '과/와')} ${want.h % 12 + 1} 사이`}.`);
      later(next, 2000);
    } else {
      // shortest way round the dial, so the hint says which way to turn
      let d = (((want.total - cur.total) % 720) + 720) % 720;
      if (d > 360) d -= 720;
      const way = d > 0 ? `${d}분 앞으로` : `${-d}분 뒤로`;
      api.miss(
        Math.abs(d) < 60
          ? `지금은 ${josa(say(cur), '이에요/예요')}. 아까워요! 긴바늘을 ${way} 돌려요. 1분·5분 버튼을 써요.`
          : `지금은 ${josa(say(cur), '이에요/예요')}. 짧은바늘이 가리키는 '시'부터 다시 봐요!`,
      );
      if (Math.abs(d) >= 60) {
        setState('spin');
        setSpinning(true);
      }
    }
  };

  const cur = hm(now);

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-amber-100 via-orange-100 to-rose-200">
      <Prompt sub={round.note || (state === 'spin' ? '바늘이 돌아요! 알맞을 때 멈춰!' : '1분·5분 버튼으로 맞추고 확인!')}>🕰️ {round.text}</Prompt>

      <div className="flex-1 min-h-0 flex items-center justify-center gap-4 md:gap-8">
        <div className="relative h-full max-h-[300px] aspect-square">
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 text-3xl">🔔</div>
          <AnalogClock hour={cur.h} minute={cur.m} className="w-full h-full" />
        </div>
        <div className="flex flex-col gap-2 w-[42%] max-w-xs">
          {state === 'spin' ? (
            <button
              type="button"
              onClick={stop}
              className="mario-btn min-h-[110px] rounded-3xl bg-[#E52521] text-white font-game text-4xl cursor-pointer"
            >
              멈춰! ✋
            </button>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2">
                {[
                  [-5, '◀ 5분'],
                  [5, '5분 ▶'],
                  [-1, '◀ 1분'],
                  [1, '1분 ▶'],
                ].map(([d, l]) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => nudge(d)}
                    disabled={state === 'done'}
                    className="mario-btn min-h-[56px] rounded-2xl bg-white font-game text-xl text-slate-900 cursor-pointer disabled:opacity-60"
                  >
                    {l}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={check}
                disabled={state === 'done'}
                className="mario-btn min-h-[64px] rounded-2xl bg-[#22B14C] text-white font-game text-2xl cursor-pointer disabled:opacity-60"
              >
                수리 완료! 🔧
              </button>
              <button
                type="button"
                onClick={() => {
                  setState('spin');
                  setSpinning(true);
                }}
                disabled={state === 'done'}
                className="mario-btn min-h-[44px] rounded-2xl bg-sky-100 font-black text-slate-800 cursor-pointer disabled:opacity-60"
              >
                다시 돌리기 🔄
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export const game = {
  hero: '🕰️',
  story: '시계탑 바늘이 고장 나서 빙글빙글 돌아요! 알맞은 시각에 멈추고 1분 단위로 고쳐 주세요.',
  howTo: [
    ['🌀', '바늘이 빙글빙글 돌아요'],
    ['✋', '알맞을 때 멈춰!'],
    ['🔧', '1분 버튼으로 고치고 완료!'],
  ],
  goal: 8,
  Game: ClockGame,
};

export default function StopClock(props) {
  return <ArcadeShell {...props} game={game} />;
}
