import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { BossBar, OptionGrid, shuffle, useCountdown, useLater } from '../kit';
import { playImpact, playUpgrade, playWrong } from '../../../utils/sound';

/* 3-6 자랑스러운 나 보스 성 — beat the Gloomy King with everything learned in
   the Me world, then design your own hero card. */

const HP = 10;
const CHARGE = 18;

const QS = [
  ['❤️', '쿵쿵 뛰며 피를 온몸으로 보내는 기관은?', '❤️ 심장', ['💨 폐', '🍽️ 위'], '심장은 펌프처럼 피를 보내요'],
  ['💨', '숨을 쉴 때 공기가 들어가는 기관은?', '💨 폐', ['❤️ 심장', '🦴 뼈'], '숨을 들이마시면 폐로 공기가 들어가요'],
  ['🧠', '생각하고 기억하는 기관은?', '🧠 뇌', ['🍽️ 위', '💪 근육'], '뇌는 생각하고 몸에 명령을 내려요'],
  ['🍽️', '먹은 음식을 잘게 부수어 소화시키는 기관은?', '🍽️ 위', ['🧠 뇌', '💨 폐'], '위는 음식을 소화시켜요'],
  ['🌸', '꽃향기는 어디로 맡을까요?', '👃 코', ['👂 귀', '👅 혀'], '코로 냄새를 맡아요'],
  ['😭', '눈물이 흐르는 얼굴은 어떤 마음일까요?', '😢 슬퍼요', ['😄 기뻐요', '🤩 설레요'], '눈물이 흐르면 슬픈 마음이에요'],
  ['⛈️', '화가 많이 날 때 좋은 방법은?', '🌬️ 숨을 깊게 쉬어요', ['🧱 물건을 던져요', '📢 소리를 질러요'], '잠깐 멈추고 숨을 깊게 쉬어요'],
  ['💬', '친구가 나를 밀었을 때 내 마음을 바르게 말한 것은?', '"네가 밀어서 나는 속상했어."', ['"너 바보야!"', '(말없이 같이 밀어요)'], '"나는 ~해서 ~한 마음이야" 하고 말해요'],
  ['🦷', '이는 언제 닦으면 좋을까요?', '밥 먹고 나서 하루 3번', ['일주일에 1번', '생각날 때만'], '밥 먹고 3분, 하루 3번 닦아요'],
  ['🤧', '기침이 나올 때 바른 방법은?', '💪 옷소매로 입과 코를 가려요', ['✋ 맨손으로 가리고 친구와 손잡아요', '😮 그냥 크게 해요'], '옷소매로 가려야 세균이 퍼지지 않아요'],
  ['🏠', '밖에서 놀고 집에 오면 가장 먼저 할 일은?', '🧼 손 씻기', ['🍪 간식 먹기', '🛌 바로 눕기'], '손에 묻은 세균부터 씻어요'],
  ['🎂', '아기의 첫 번째 생일 잔치는?', '🎎 돌잔치', ['🎂 백일', '🎒 입학식'], '첫 생일에는 돌잔치를 해요'],
  ['👶', '사람이 자라는 순서는?', '아기 → 어린이 → 어른 → 노인', ['어른 → 아기 → 노인 → 어린이', '어린이 → 아기 → 노인 → 어른'], '아기 → 어린이 → 어른 → 노인으로 자라요'],
  ['🙅', '싫은 일을 당했을 때 할 일의 순서는?', '싫어요 → 피해요 → 알려요', ['참아요 → 비밀로 해요', '웃어요 → 따라가요'], '싫어요, 피해요, 알려요'],
  ['🕴️', '모르는 사람이 "따라와" 하면?', '🙅 "싫어요!" 하고 따라가지 않아요', ['🐶 궁금하니 따라가요', '🍬 사탕을 받으면 따라가요'], '모르는 사람은 절대 따라가지 않아요'],
  ['🤫', '나를 불편하게 하는 비밀은 어떻게 할까요?', '📣 믿는 어른에게 꼭 말해요', ['🤐 끝까지 지켜요', '🙈 잊어버려요'], '불편한 비밀은 꼭 어른에게 말해요'],
];

const CARD = [
  ['💪', '내가 잘하는 것', ['🏃 달리기', '🎨 그림 그리기', '🔢 수학', '📖 책 읽기', '🎵 노래', '🧱 만들기']],
  ['😄', '가장 즐거웠던 일', ['🎒 소풍', '🎂 생일', '⚽ 운동회', '🏖️ 가족 여행', '🧸 친구와 놀기', '🏅 상 받은 날']],
  ['🌟', '나의 꿈', ['🚀 우주 비행사', '👩‍🔬 과학자', '👨‍🚒 소방관', '👩‍⚕️ 의사', '👩‍🏫 선생님', '🎮 게임 개발자']],
];

function HeroCard({ picks }) {
  return (
    <motion.div
      initial={{ rotateY: 90 }}
      animate={{ rotateY: 0 }}
      className="w-full max-w-sm rounded-3xl border-[4px] border-slate-900 bg-gradient-to-br from-yellow-200 via-amber-100 to-pink-200 p-4 shadow-[0_6px_0_#0f172a] flex flex-col items-center gap-2"
    >
      <div className="font-game text-2xl text-slate-950">🦸 나의 히어로 카드</div>
      <div className="text-6xl">🦸</div>
      {CARD.map(([icon, label], i) => (
        <div key={label} className="w-full rounded-xl border-2 border-slate-900 bg-white/80 px-3 py-1 flex items-center justify-between text-sm md:text-base font-black">
          <span>
            {icon} {label}
          </span>
          <span className="text-indigo-700">{picks[i] || '?'}</span>
        </div>
      ))}
    </motion.div>
  );
}

function BossGame({ api }) {
  const later = useLater();
  const deck = useMemo(() => shuffle(QS), []);
  const [k, setK] = useState(0);
  const [hp, setHp] = useState(HP);
  const [anim, setAnim] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState([]);
  const [picks, setPicks] = useState([]);
  const q = deck[k % deck.length];
  const opts = useMemo(() => shuffle([q[2], ...q[3]]), [q]);
  const cardPhase = hp <= 0;

  const next = () => {
    setK((x) => x + 1);
    setBad([]);
    setBusy(false);
    setAnim(null);
  };

  const charge = useCountdown(CHARGE, {
    roundKey: k,
    running: !busy && !cardPhase,
    onExpire: () => {
      setBusy(true);
      setAnim('hurt');
      playWrong();
      api.miss(`시무룩 공격! ${q[4]}. 정답은 ${q[2]}!`);
      later(next, 2300);
    },
  });

  const answer = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== q[2]) {
      setBad((b) => [...b, o]);
      api.miss('앗! 다시 떠올려 봐요.');
      return;
    }
    setBusy(true);
    setAnim('hit');
    playImpact();
    const h = hp - 1;
    setHp(h);
    api.hit(e.currentTarget, h <= 0 ? '시무룩 대마왕을 물리쳤어요! 이제 나만의 히어로 카드를 만들어요!' : `${q[4]}! 한 방!`);
    later(next, h <= 0 ? 2200 : 1400);
  };

  const pick = (o, e) => {
    if (busy) return;
    playUpgrade();
    const p = [...picks, o];
    setPicks(p);
    setBusy(true);
    const lines = ['잘하는 것은 더 키우고 친구에게도 알려 줘요.', '좋았던 기억은 나를 힘나게 해요!', '멋진 꿈이에요! 꿈을 향해 오늘도 한 걸음!'];
    api.hit(e.currentTarget, lines[p.length - 1]);
    later(() => setBusy(false), 900);
  };

  if (cardPhase) {
    const step = Math.min(picks.length, CARD.length - 1);
    const [, label, choices] = CARD[step];
    return (
      <div className="absolute inset-0 flex flex-col md:flex-row items-center justify-center p-3 md:p-4 gap-3 bg-gradient-to-b from-amber-100 to-pink-100 overflow-y-auto">
        <HeroCard picks={picks} />
        {picks.length < CARD.length && (
          <div className="flex flex-col gap-2 w-full max-w-md">
            <div className="font-game text-xl md:text-2xl text-center text-slate-950">
              🦸 {label}은?
            </div>
            <OptionGrid opts={choices} onPick={pick} cols={2} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-slate-800 via-indigo-900 to-slate-900">
      <BossBar face="😞👑" name="시무룩 대마왕" hp={hp} max={HP} charge={charge} chargeMax={CHARGE} anim={anim} />
      <motion.div
        key={k}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={anim === 'hurt' ? { x: [0, -10, 10, 0], opacity: 1, scale: 1 } : { scale: 1, opacity: 1 }}
        className="flex-1 min-h-0 rounded-3xl border-[3px] border-slate-900 bg-[#FFFDF5] p-3 flex flex-col items-center justify-center gap-2 text-center"
      >
        <div className="text-7xl">{q[0]}</div>
        <div className="font-game text-2xl md:text-3xl text-slate-950">{q[1]}</div>
      </motion.div>
      <OptionGrid opts={opts} bad={bad} onPick={answer} />
    </div>
  );
}

export const game = {
  hero: '🌟',
  story: '시무룩 대마왕이 나 월드 성을 지키고 있어요! 몸, 마음, 습관, 성장, 안전 약속으로 물리치고 나만의 히어로 카드를 완성해요.',
  howTo: [
    ['⚔️', '배운 것으로 공격!'],
    ['⚡', '공격받기 전에 빨리'],
    ['🦸', '나만의 히어로 카드'],
  ],
  goal: HP + CARD.length,
  Game: BossGame,
};

export default function MeBoss(props) {
  return <ArcadeShell {...props} game={game} />;
}
