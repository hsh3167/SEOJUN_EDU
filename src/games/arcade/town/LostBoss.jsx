import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { BossBar, OptionGrid, shuffle, useCountdown, useLater } from '../kit';
import { playClick, playImpact, playWrong } from '../../../utils/sound';

/* 4-6 길 잃은 친구 구출 보스 성 — every right answer clears the Lost Fog and
   walks the lost friend one block closer to home. */

const HP = 12;
const CHARGE = 20;

const STEPS3 = [
  ['🛑', '멈추기'],
  ['🤔', '생각하기'],
  ['🙋', '도와주세요'],
];

const HELPERS = {
  title: '도움을 요청하기에 알맞은 사람을 골라요!',
  right: ['👮 경찰관', '🏪 가게 직원', '👩‍👧 아이와 함께 있는 어른'],
  wrong: ['🕴️ 혼자 서 있는 모르는 어른', '🚗 차에 탄 모르는 사람', '🌙 어두운 골목의 사람'],
};

const MEMO = {
  title: '길을 잃었을 때를 위해 꼭 외워 둘 것 3가지!',
  right: ['🧒 내 이름', '📞 부모님 전화번호', '👩 부모님 이름'],
  wrong: ['📺 좋아하는 만화 이름', '🎮 게임 점수', '🍦 좋아하는 아이스크림'],
};

const CALLS = [
  ['🔥', '집에 불이 났어요!', '119'],
  ['🤕', '친구가 넘어져서 크게 다쳤어요!', '119'],
  ['🕴️', '모르는 사람이 계속 따라와요!', '112'],
  ['🧒', '길을 잃어서 집을 못 찾겠어요!', '112'],
];

const CHOICES = [
  ['🎡', '놀이공원에서 엄마를 잃어버렸어요. 가장 먼저 할 일은?', '🛑 그 자리에 멈춰서 기다려요', ['🏃 이리저리 뛰어다녀요', '🚪 혼자 집으로 가요'], '움직이면 더 찾기 어려워요. 그 자리에 멈춰요.'],
  ['🚗', '모르는 사람이 "엄마 찾아 줄게, 차에 타" 해요.', '🙅 "싫어요!" 하고 타지 않아요', ['🚗 고마워서 타요', '🍭 사탕을 받으면 타요'], '모르는 사람의 차에는 절대 타지 않아요.'],
  ['🚪', '혼자 집에 있는데 모르는 사람이 문을 열어 달래요.', '📞 문을 열지 않고 부모님께 전화해요', ['🔓 바로 문을 열어요', '🗣️ 혼자 있다고 말해요'], '모르는 사람에게는 문을 열지 않고, 혼자 있다는 것도 알리지 않아요.'],
  ['🏪', '주변에 경찰서가 안 보여요. 어디서 도움을 받을까요?', '🏪 편의점이나 가게', ['🌲 어두운 골목', '🚧 공사장'], '사람이 많은 가게에 들어가 직원에게 도움을 요청해요.'],
  ['🚦', '집에 가는 길, 초록불이 깜빡깜빡해요. 아직 건너기 전이라면?', '✋ 다음 신호를 기다려요', ['🏃 서둘러 뛰어요', '🚶 천천히 건너기 시작해요'], '깜빡이면 곧 빨간불! 다음 신호를 기다려요.'],
  ['🏢', '불이 난 건물에서 빠져나가는 방법은?', '🚶 계단으로 대피해요', ['🏢 엘리베이터를 타요', '🛏️ 침대 밑에 숨어요'], '불이 나면 엘리베이터가 멈출 수 있어요. 계단으로!'],
];

const KINDS = ['steps', 'choice', 'call', 'helpers', 'choice', 'call', 'memo', 'choice', 'call', 'choice', 'helpers', 'choice', 'call', 'choice'];

// how many earlier rounds had the same kind, so each deck is dealt in order without repeats
function nth(k) {
  const kind = KINDS[k % KINDS.length];
  const per = KINDS.filter((x) => x === kind).length;
  return Math.floor(k / KINDS.length) * per + KINDS.slice(0, k % KINDS.length).filter((x) => x === kind).length;
}

function makeAttack(k, decks) {
  const kind = KINDS[k % KINDS.length];
  if (kind === 'call') return { kind, c: decks.calls[nth(k) % decks.calls.length] };
  if (kind === 'choice') {
    const c = decks.choices[nth(k) % decks.choices.length];
    return { kind, c, opts: shuffle([c[2], ...c[3]]) };
  }
  if (kind === 'helpers' || kind === 'memo') {
    const src = kind === 'helpers' ? HELPERS : MEMO;
    return { kind, src, tiles: shuffle([...src.right, ...src.wrong]) };
  }
  return { kind, tiles: shuffle(STEPS3) };
}

function BossGame({ api }) {
  const later = useLater();
  const decks = useMemo(() => ({ calls: shuffle(CALLS), choices: shuffle(CHOICES) }), []);
  const [k, setK] = useState(0);
  const [atk, setAtk] = useState(() => makeAttack(0, decks));
  const [hp, setHp] = useState(HP);
  const [anim, setAnim] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState([]);
  const [got, setGot] = useState([]);
  const walked = HP - hp;

  const next = () => {
    const nk = k + 1;
    setK(nk);
    setAtk(makeAttack(nk, decks));
    setBad([]);
    setGot([]);
    setBusy(false);
    setAnim(null);
  };

  const strike = (el, text) => {
    setBusy(true);
    setAnim('hit');
    playImpact();
    setHp((h) => h - 1);
    api.hit(el, text);
    later(next, 1500);
  };

  const why = atk.kind === 'call' ? `${atk.c[1]} → ${atk.c[2]}` : atk.kind === 'choice' ? atk.c[4] : atk.kind === 'steps' ? '멈추기 → 생각하기 → 도와주세요' : `${atk.src.right.join(', ')}`;
  const charge = useCountdown(CHARGE, {
    roundKey: k,
    running: !busy && hp > 0,
    onExpire: () => {
      setBusy(true);
      setAnim('hurt');
      playWrong();
      api.miss(`안개 공격! 정답은 ${why}`);
      later(next, 2400);
    },
  });

  const tapStep = (name, e) => {
    if (busy) return;
    const want = STEPS3[got.length][1];
    if (name !== want) {
      api.miss(`길을 잃으면 멈추기 → 생각하기 → 도와주세요! 지금은 '${want}'.`);
      return;
    }
    playClick();
    const g = [...got, name];
    setGot(g);
    if (g.length === STEPS3.length) strike(e.currentTarget, '멈추고, 부모님 이름과 번호를 생각하고, 도움을 요청해요!');
  };

  const tapTile = (t, e) => {
    if (busy || got.includes(t) || bad.includes(t)) return;
    if (!atk.src.right.includes(t)) {
      setBad((b) => [...b, t]);
      api.miss(atk.kind === 'helpers' ? `${t}에게는 도움을 청하지 않아요!` : `${t}보다 더 중요한 걸 외워요!`);
      return;
    }
    playClick();
    const g = [...got, t];
    setGot(g);
    if (g.length === atk.src.right.length) strike(e.currentTarget, atk.kind === 'helpers' ? '경찰관, 가게 직원, 아이와 함께 있는 어른에게 도움을 청해요!' : '내 이름, 부모님 이름과 전화번호를 꼭 외워 둬요!');
  };

  const dial = (num, e) => {
    if (busy || bad.includes(num)) return;
    if (num !== atk.c[2]) {
      setBad((b) => [...b, num]);
      api.miss(num === '112' ? '112는 경찰이에요. 불이 나거나 다치면?' : '119는 불·다침이에요. 위험한 사람이나 길을 잃으면?');
      return;
    }
    strike(e.currentTarget, num === '119' ? '불이 나거나 다치면 119! 장난 전화는 절대 안 돼요.' : '위험한 일이나 길을 잃으면 112!');
  };

  const pick = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== atk.c[2]) {
      setBad((b) => [...b, o]);
      api.miss('위험해요! 다시 골라요.');
      return;
    }
    strike(e.currentTarget, atk.c[4]);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-slate-700 via-slate-800 to-indigo-950">
      <BossBar face="👹🌫️" name="길잃음 안개 도깨비" hp={hp} max={HP} charge={charge} chargeMax={CHARGE} anim={anim} chargeLabel="🌫️ 안개 공격 준비" />

      {/* road home */}
      <div className="relative h-14 rounded-2xl border-[3px] border-slate-900 bg-stone-300 flex items-center px-2">
        <span className="text-2xl">🎡</span>
        <div className="relative flex-1 mx-2 h-2 rounded bg-stone-500">
          <motion.span className="absolute -top-6 text-3xl" animate={{ left: `${(walked / HP) * 92}%` }} transition={{ type: 'spring', stiffness: 120 }}>
            🧒
          </motion.span>
        </div>
        <span className="text-3xl">🏠</span>
      </div>

      <motion.div
        key={k}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={anim === 'hurt' ? { x: [0, -10, 10, 0], opacity: 1, scale: 1 } : { scale: 1, opacity: 1 }}
        className="flex-1 min-h-0 rounded-3xl border-[3px] border-slate-900 bg-[#FFFDF5] p-3 flex flex-col items-center justify-center gap-2 text-center overflow-y-auto"
      >
        {atk.kind === 'steps' && (
          <>
            <div className="font-game text-2xl md:text-3xl">길을 잃었을 때 3단계! 순서대로</div>
            <div className="grid grid-cols-3 gap-2 w-full max-w-xl">
              {atk.tiles.map(([icon, name]) => (
                <button
                  key={name}
                  type="button"
                  onClick={(e) => tapStep(name, e)}
                  className={`mario-btn min-h-[88px] rounded-2xl flex flex-col items-center justify-center cursor-pointer ${got.includes(name) ? 'bg-lime-200' : 'bg-white'}`}
                >
                  <span className="text-4xl">{got.includes(name) ? '✅' : icon}</span>
                  <span className="font-game text-lg">{name}</span>
                </button>
              ))}
            </div>
          </>
        )}
        {(atk.kind === 'helpers' || atk.kind === 'memo') && (
          <>
            <div className="font-game text-xl md:text-2xl">{atk.src.title}</div>
            <div className="text-sm font-black text-slate-500">{got.length} / {atk.src.right.length}</div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 w-full">
              {atk.tiles.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={(e) => tapTile(t, e)}
                  className={`mario-btn min-h-[64px] rounded-2xl px-2 text-base font-black cursor-pointer ${got.includes(t) ? 'bg-lime-200' : bad.includes(t) ? 'bg-slate-300 text-slate-500' : 'bg-white'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </>
        )}
        {atk.kind === 'call' && (
          <>
            <div className="text-7xl">{atk.c[0]}</div>
            <div className="font-game text-2xl md:text-3xl">{atk.c[1]}</div>
            <div className="text-sm font-black text-slate-500">어느 번호에 전화할까요?</div>
          </>
        )}
        {atk.kind === 'choice' && (
          <>
            <div className="text-7xl">{atk.c[0]}</div>
            <div className="font-game text-xl md:text-2xl">{atk.c[1]}</div>
          </>
        )}
      </motion.div>

      {atk.kind === 'call' && (
        <div className="grid grid-cols-2 gap-3">
          {[
            ['112', '👮 경찰', 'bg-sky-300'],
            ['119', '🚒 소방·구급', 'bg-red-300'],
          ].map(([num, label, cls]) => (
            <button
              key={num}
              type="button"
              onClick={(e) => dial(num, e)}
              className={`mario-btn min-h-[80px] rounded-2xl font-game text-3xl cursor-pointer ${bad.includes(num) ? 'opacity-40' : ''} ${cls}`}
            >
              📞 {num} <span className="text-lg">{label}</span>
            </button>
          ))}
        </div>
      )}
      {atk.kind === 'choice' && <OptionGrid opts={atk.opts} bad={bad} onPick={pick} />}
    </div>
  );
}

export const game = {
  hero: '🧭',
  story: '길잃음 안개 도깨비가 친구를 헤매게 해요! "멈추기, 생각하기, 도와주세요"와 112·119를 기억해서 친구를 집까지 데려다줘요.',
  howTo: [
    ['🛑', '멈추기 · 생각하기 · 도와주세요'],
    ['📞', '112? 119?'],
    ['🏠', '친구를 집까지!'],
  ],
  goal: HP,
  Game: BossGame,
};

export default function LostBoss(props) {
  return <ArcadeShell {...props} game={game} />;
}
