import { useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { josa, pickOne, shuffle, useCountdown, useLater } from '../kit';
import { playClick, playImpact, playWrong } from '../../../utils/sound';

/* 2-6 자연 탐구 보스 성 — the Weather Wizard throws seasons, water changes
   and wild weather at you. Answer before his spell charges. */

const HP = 12;
const CHARGE = 18;

const SEASONS = [
  ['봄', '🌸', '#F9A8D4'],
  ['여름', '☀️', '#FDE047'],
  ['가을', '🍁', '#FDBA74'],
  ['겨울', '❄️', '#BAE6FD'],
];

const SEASON_CARDS = [
  ['🌱', '새싹이 돋아요', '봄'],
  ['🦋', '나비가 꽃 위를 날아요', '봄'],
  ['🌸', '벚꽃이 활짝 피어요', '봄'],
  ['🍉', '시원한 수박을 먹어요', '여름'],
  ['🌧️', '장마로 비가 많이 와요', '여름'],
  ['🏖️', '바다에서 물놀이해요', '여름'],
  ['🍂', '낙엽이 떨어져요', '가을'],
  ['🍁', '단풍이 빨갛게 들어요', '가을'],
  ['🌾', '누렇게 익은 벼를 거두어요', '가을'],
  ['⛄', '눈사람을 만들어요', '겨울'],
  ['🧤', '장갑과 목도리를 해요', '겨울'],
  ['🐻', '곰이 겨울잠을 자요', '겨울'],
];

const STATES = [
  ['🧊', '얼음'],
  ['💧', '물'],
  ['♨️', '수증기'],
];

const WATER_TASKS = [
  [0, 1, '얼음이 녹으면 물이 돼요.'],
  [0, 2, '얼음 → 물 → 수증기! 데울수록 변해요.'],
  [1, 0, '물이 아주 차가워지면 얼음이 돼요.'],
  [1, 2, '물이 끓으면 눈에 보이지 않는 수증기가 돼요.'],
  [2, 1, '수증기가 식으면 다시 물방울이 돼요.'],
];

const SAFETY = [
  {
    icon: '⛈️',
    text: '밖에서 놀다가 천둥 번개가 쳐요!',
    right: '🏠 얼른 건물 안으로 들어가요',
    wrong: ['🌳 큰 나무 아래에 서 있어요', '☂️ 우산을 높이 들고 뛰어요'],
    why: '번개가 칠 때 큰 나무 아래는 위험해요. 건물 안으로 피해요.',
  },
  {
    icon: '🌫️',
    text: '오늘 미세먼지가 "나쁨"이에요!',
    right: '😷 마스크를 쓰고 바깥 놀이를 줄여요',
    wrong: ['🏃 운동장에서 오래 뛰어놀아요', '🚪 창문을 하루 종일 열어 둬요'],
    why: '미세먼지가 나쁜 날은 마스크를 쓰고 바깥 활동을 줄여요.',
  },
  {
    icon: '🥵',
    text: '아주 더운 여름날 밖에서 놀아요!',
    right: '🧢 모자 쓰고 물 마시고 그늘에서 쉬어요',
    wrong: ['🌞 한낮 햇볕 아래에서 오래 놀아요', '🥤 목이 말라도 물을 참아요'],
    why: '더운 날은 모자, 물, 그늘! 더위 먹지 않게 조심해요.',
  },
  {
    icon: '🧊',
    text: '눈이 와서 길이 꽁꽁 얼었어요!',
    right: '🚶 주머니에서 손을 빼고 천천히 걸어요',
    wrong: ['🏃 주머니에 손 넣고 뛰어가요', '🛷 미끄럼 타듯 달려요'],
    why: '넘어질 때 손으로 짚을 수 있게 손을 빼고 천천히 걸어요.',
  },
  {
    icon: '🌊',
    text: '계곡에서 물놀이를 해요!',
    right: '🦺 준비 운동 하고 구명조끼 입고 어른과 함께',
    wrong: ['🤿 깊은 곳에 혼자 들어가요', '🍔 배불리 먹고 바로 뛰어들어요'],
    why: '준비 운동, 구명조끼, 어른과 함께! 물놀이 3대 약속이에요.',
  },
];

const TO_KO = ['얼음으로', '물로', '수증기로'];

const KINDS = ['season', 'water', 'safety'];

function makeAttack(k) {
  const kind = KINDS[k % KINDS.length];
  if (kind === 'season') {
    const [icon, text, ans] = pickOne(SEASON_CARDS);
    return { kind, icon, text, ans, why: `${text} — ${ans}의 모습이에요` };
  }
  if (kind === 'water') {
    const [from, to, why] = pickOne(WATER_TASKS);
    return { kind, from, to, why };
  }
  const s = pickOne(SAFETY);
  return { kind, ...s, opts: shuffle([s.right, ...s.wrong]) };
}

function BossGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const [atk, setAtk] = useState(() => makeAttack(0));
  const [hp, setHp] = useState(HP);
  const [anim, setAnim] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState([]);
  const [state, setState] = useState(atk.kind === 'water' ? atk.from : 0);

  const next = () => {
    const nk = k + 1;
    const na = makeAttack(nk);
    setK(nk);
    setAtk(na);
    setState(na.kind === 'water' ? na.from : 0);
    setBad([]);
    setBusy(false);
    setAnim(null);
  };
  const cur = atk.kind === 'water' ? state : null;

  const strike = (el, text) => {
    setBusy(true);
    setAnim('hit');
    playImpact();
    setHp((h) => h - 1);
    api.hit(el, `${text} 보스에게 한 방!`);
    later(next, 1500);
  };

  const charge = useCountdown(CHARGE, {
    roundKey: k,
    running: !busy && hp > 0,
    onExpire: () => {
      setBusy(true);
      setAnim('hurt');
      playWrong();
      api.miss(`날씨 마법 공격! ${atk.why}${atk.kind === 'season' ? '.' : ''}`);
      later(next, 2200);
    },
  });

  const pickSeason = (name, e) => {
    if (busy || bad.includes(name)) return;
    if (name !== atk.ans) {
      setBad((b) => [...b, name]);
      api.miss(`${name}이 아니에요! 언제 볼 수 있는 모습일까요?`);
      return;
    }
    strike(e.currentTarget, `${atk.why}!`);
  };

  const pickSafety = (opt, e) => {
    if (busy || bad.includes(opt)) return;
    if (opt !== atk.right) {
      setBad((b) => [...b, opt]);
      api.miss('위험해요! 안전한 방법을 골라요.');
      return;
    }
    strike(e.currentTarget, atk.why);
  };

  const change = (dir, e) => {
    if (busy) return;
    playClick();
    const n = cur + dir;
    if (n < 0 || n > 2) {
      api.miss(dir > 0 ? '수증기를 더 데워도 수증기예요!' : '얼음을 더 식혀도 얼음이에요!');
      return;
    }
    setState(n);
    if (n === atk.to) {
      strike(e.currentTarget, atk.why);
    } else if ((atk.to - cur) * dir < 0) {
      api.miss(`반대로 갔어요! ${josa(STATES[n][1], '이/가')} 되었어요. ${TO_KO[atk.to]} 만들어야 해요.`);
    } else {
      api.say(`${josa(STATES[n][1], '이/가')} 되었어요! 조금 더!`, 'info', { voice: false });
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-indigo-900 via-slate-800 to-teal-900">
      <div className="flex items-center gap-3">
        <motion.div
          animate={anim === 'hit' ? { x: [0, 14, -14, 8, 0], filter: ['brightness(1)', 'brightness(2.5)', 'brightness(1)'] } : anim === 'hurt' ? { scale: [1, 1.3, 1] } : { y: [0, -6, 0] }}
          transition={anim ? { duration: 0.5 } : { duration: 2, repeat: Infinity }}
          className="text-6xl md:text-7xl"
        >
          🧙‍♂️🌪️
        </motion.div>
        <div className="flex-1">
          <div className="flex items-center justify-between text-white font-black text-sm">
            <span>변덕 날씨 마법사</span>
            <span>
              HP {hp} / {HP}
            </span>
          </div>
          <div className="h-5 rounded-full border-[3px] border-slate-900 bg-slate-700 overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-red-500 to-orange-400" animate={{ width: `${(hp / HP) * 100}%` }} />
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs font-black text-amber-200">
            ⚡ 마법 준비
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
        className="flex-1 min-h-0 rounded-3xl border-[3px] border-slate-900 bg-[#FFFDF5] p-3 flex flex-col items-center justify-center gap-2 text-center"
      >
        {atk.kind === 'season' && (
          <>
            <div className="text-sm font-black text-slate-500">🗓️ 어느 계절일까요?</div>
            <div className="text-7xl md:text-8xl">{atk.icon}</div>
            <div className="font-game text-2xl md:text-3xl text-slate-950">{atk.text}</div>
          </>
        )}
        {atk.kind === 'water' && (
          <>
            <div className="text-sm font-black text-slate-500">🧪 물의 변신 마법!</div>
            <div className="font-game text-2xl md:text-3xl text-slate-950">
              {STATES[atk.from][0]} {josa(STATES[atk.from][1], '을/를')} {STATES[atk.to][0]} {TO_KO[atk.to]} 바꿔요!
            </div>
            <div className="flex items-center gap-3">
              {STATES.map(([icon, name], i) => (
                <div key={name} className="flex flex-col items-center gap-1">
                  <motion.div
                    animate={i === cur ? { scale: [1, 1.15, 1] } : { scale: 0.8 }}
                    transition={i === cur ? { duration: 1, repeat: Infinity } : {}}
                    className={`w-20 h-20 md:w-24 md:h-24 rounded-2xl border-[3px] flex items-center justify-center text-5xl
                      ${i === cur ? 'border-slate-900 bg-sky-100' : 'border-slate-300 bg-white opacity-40'} ${i === atk.to ? 'ring-4 ring-amber-400' : ''}`}
                  >
                    {icon}
                  </motion.div>
                  <span className="text-sm font-black text-slate-700">{name}</span>
                </div>
              ))}
            </div>
            <div className="text-xs font-black text-amber-700">🟡 노란 테두리가 목표예요</div>
          </>
        )}
        {atk.kind === 'safety' && (
          <>
            <div className="text-sm font-black text-slate-500">🛡️ 안전 방패를 골라요!</div>
            <div className="text-7xl">{atk.icon}</div>
            <div className="font-game text-2xl md:text-3xl text-slate-950">{atk.text}</div>
          </>
        )}
      </motion.div>

      {atk.kind === 'season' && (
        <div className="grid grid-cols-4 gap-2">
          {SEASONS.map(([name, icon, color]) => (
            <button
              key={name}
              type="button"
              onClick={(e) => pickSeason(name, e)}
              className={`mario-btn min-h-[72px] rounded-2xl font-game text-2xl cursor-pointer ${bad.includes(name) ? 'opacity-40' : ''}`}
              style={{ backgroundColor: color }}
            >
              {icon} {name}
            </button>
          ))}
        </div>
      )}
      {atk.kind === 'water' && (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={(e) => change(1, e)} className="mario-btn min-h-[72px] rounded-2xl bg-orange-300 font-game text-2xl cursor-pointer">
            🔥 데우기
          </button>
          <button type="button" onClick={(e) => change(-1, e)} className="mario-btn min-h-[72px] rounded-2xl bg-sky-300 font-game text-2xl cursor-pointer">
            ❄️ 차갑게 식히기
          </button>
        </div>
      )}
      {atk.kind === 'safety' && (
        <div className="grid gap-2 md:grid-cols-3">
          {atk.opts.map((o) => (
            <button
              key={o}
              type="button"
              onClick={(e) => pickSafety(o, e)}
              className={`mario-btn min-h-[64px] rounded-2xl px-3 text-base md:text-lg font-black cursor-pointer ${bad.includes(o) ? 'bg-slate-300 text-slate-500' : 'bg-white text-slate-900'}`}
            >
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '🌈',
  story: '변덕 날씨 마법사가 자연 성을 지키고 있어요! 계절, 물의 변신, 날씨 안전 약속으로 마법을 막고 공격해요.',
  howTo: [
    ['🗓️', '계절 맞히기'],
    ['🧪', '물의 변신 만들기'],
    ['🛡️', '날씨 안전 지키기'],
  ],
  goal: HP,
  Game: BossGame,
};

export default function SeasonBoss(props) {
  return <ArcadeShell {...props} game={game} />;
}
