import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, josa, sample, shuffle, useLater } from '../kit';
import { playClick, playWhoosh } from '../../../utils/sound';

/* 5-4 세계 자연 탐험 — the rescue helicopter brings animals home to the desert,
   the rainforest, the Arctic or the Antarctic; read weather clues; answer the
   explorer's notebook questions. */

const ZONES = [
  ['desert', '🏜️', '사막', 'from-amber-200 to-orange-300'],
  ['jungle', '🌴', '열대 우림', 'from-green-300 to-emerald-500'],
  ['arctic', '🧊', '북극', 'from-sky-100 to-cyan-200'],
  ['antarctic', '🐧', '남극', 'from-slate-100 to-blue-200'],
];

const ANIMALS = [
  ['🐪', '낙타', 'desert', '낙타는 모래 위를 걷기 좋은 넓은 발이 있어요.'],
  ['🦂', '전갈', 'desert', '전갈은 뜨거운 사막의 모래와 바위 밑에 살아요.'],
  ['🦎', '도마뱀', 'desert', '도마뱀은 뜨거운 햇볕으로 몸을 데워요.'],
  ['🐒', '원숭이', 'jungle', '원숭이는 키 큰 나무 사이를 오가며 살아요.'],
  ['🦜', '앵무새', 'jungle', '앵무새는 열매가 많은 열대 우림에 살아요.'],
  ['🐆', '표범', 'jungle', '표범은 우거진 숲속 나무 위에서 쉬어요.'],
  ['🐻', '북극곰', 'arctic', '북극곰은 북극의 얼음 위에서 바다표범을 사냥해요.'],
  ['🦊', '북극여우', 'arctic', '북극여우는 겨울이 되면 털이 하얗게 변해요.'],
  ['🦌', '순록', 'arctic', '순록은 추운 북쪽 땅에서 무리 지어 살아요.'],
  ['🐧', '펭귄', 'antarctic', '펭귄은 남극처럼 추운 남쪽 바다에 많이 살아요.'],
];

const WEATHER = [
  ['☀️🌵', '낮에는 아주 덥고 비가 거의 오지 않아요. 모래와 바위가 많아요.', ['desert']],
  ['🌧️🌳', '덥고 비가 많이 와서 키 큰 나무가 빽빽해요.', ['jungle']],
  ['❄️🧊', '일 년 내내 얼음과 눈으로 덮여 있어요.', ['arctic', 'antarctic']],
];

const NOTES = [
  { scene: '🐪', title: '낙타 등의 혹에는 무엇이 저장되어 있을까요?', right: '지방(에너지)', wrong: ['물', '모래'], why: '혹 속의 지방을 먹이가 없을 때 에너지로 써요. 물이 들어 있는 게 아니에요!' },
  { scene: '🌵', title: '사막 선인장의 가시는 원래 무엇이었을까요?', right: '잎', wrong: ['꽃', '뿌리'], why: '잎이 가시로 바뀌어서 물이 덜 날아가요.' },
  { scene: '🌡️🧊', title: '북극과 남극의 얼음이 점점 녹고 있어요. 왜 그럴까요?', right: '🌡️ 지구가 점점 더워져서', wrong: ['🐧 펭귄이 얼음을 먹어서', '🌙 달이 가까워져서'], why: '지구가 더워지면 얼음이 녹아요. 전기와 물을 아껴 지구를 지켜요.' },
  { scene: '🐻❄️', title: '추운 곳의 동물이 추위를 견디는 방법은?', right: '두꺼운 털과 지방', wrong: ['얇은 날개 펼치기', '혀를 내밀어 열 식히기'], why: '두꺼운 털과 지방, 모여서 서로 데우기로 추위를 견뎌요.' },
  { scene: '🏔️', title: '세계에서 가장 높은 산은?', right: '🏔️ 에베레스트산', wrong: ['⛰️ 한라산', '🗻 후지산'], why: '히말라야산맥의 에베레스트산이 세계에서 가장 높아요.' },
  { scene: '🐧🐻', title: '펭귄과 북극곰은 자연에서 만날 수 있을까요?', right: '아니요, 서로 반대쪽 끝에 살아요', wrong: ['네, 같은 얼음 위에 살아요', '네, 사막에서 만나요'], why: '펭귄은 남극, 북극곰은 북극! 지구 반대편에 살아요.' },
];

const PLAN = ['animal', 'animal', 'weather', 'note', 'animal', 'animal', 'note', 'weather', 'animal', 'note', 'animal', 'note'];

function TrekGame({ api }) {
  const later = useLater();
  const animals = useMemo(() => [...sample(ANIMALS.filter((a) => a[2] !== 'antarctic'), 5), ANIMALS.find((a) => a[2] === 'antarctic')], []);
  const order = useMemo(() => shuffle(animals), [animals]);
  const weather = useMemo(() => shuffle(WEATHER), []);
  const notes = useMemo(() => shuffle(NOTES), []);
  const [step, setStep] = useState(0);
  const [idx, setIdx] = useState({ animal: 0, weather: 0, note: 0 });
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [drop, setDrop] = useState(null);
  const [homes, setHomes] = useState({});
  const kind = PLAN[step % PLAN.length];
  const animal = order[idx.animal % order.length];
  const w = weather[idx.weather % weather.length];
  const note = notes[idx.note % notes.length];
  const noteOpts = useMemo(() => shuffle([note.right, ...note.wrong]), [note]);

  const next = () => {
    setIdx((x) => ({ ...x, [kind]: x[kind] + 1 }));
    setStep((s) => s + 1);
    setBad([]);
    setBusy(false);
    setDrop(null);
  };

  const pickZone = (z, e) => {
    if (busy || bad.includes(z[0]) || kind === 'note') return;
    playClick();
    const ok = kind === 'animal' ? z[0] === animal[2] : w[2].includes(z[0]);
    if (!ok) {
      setBad((b) => [...b, z[0]]);
      api.miss(kind === 'animal' ? `${josa(animal[1], '은/는')} ${z[2]}에 살지 않아요. 털과 몸을 잘 봐요!` : `${z[2]}의 날씨가 아니에요.`);
      return;
    }
    setBusy(true);
    playWhoosh();
    if (kind === 'animal') {
      setDrop(z[0]);
      setHomes((h) => ({ ...h, [z[0]]: [...(h[z[0]] || []), animal[0]] }));
      api.hit(e.currentTarget, `${animal[1]} 집에 도착! ${animal[3]}`);
    } else {
      api.hit(e.currentTarget, `맞아요! ${z[2]}의 날씨예요.`);
    }
    later(next, 1700);
  };

  const pickNote = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== note.right) {
      setBad((b) => [...b, o]);
      api.miss('탐험 수첩을 다시 떠올려 봐요!');
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, note.why);
    later(next, 2000);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-sky-300 to-sky-100">
      <Prompt sub={kind === 'animal' ? '🚁 구조 헬리콥터' : kind === 'weather' ? '🌦️ 날씨 단서' : '📓 탐험 수첩'}>
        {kind === 'animal' && `${animal[0]} ${josa(animal[1], '을/를')} 사는 곳에 데려다줘요!`}
        {kind === 'weather' && '이런 날씨는 어디일까요?'}
        {kind === 'note' && note.title}
      </Prompt>

      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        {kind === 'animal' && (
          <motion.div
            key={step}
            initial={{ y: -40, x: 0 }}
            animate={drop ? { y: 140, opacity: 0 } : { y: [0, -10, 0] }}
            transition={drop ? { duration: 0.8 } : { duration: 1.4, repeat: Infinity }}
            className="flex flex-col items-center"
          >
            <span className="text-6xl">🚁</span>
            <span className="text-xl">┃</span>
            <span className="rounded-2xl border-[3px] border-slate-900 bg-white px-3 py-1 text-6xl">
              {animal[0]}
              {animal[1] === '북극곰' && <span className="text-3xl">❄️</span>}
            </span>
            <span className="mt-1 rounded-full bg-white border-2 border-slate-900 px-2 text-sm font-black">{animal[1]}</span>
          </motion.div>
        )}
        {kind === 'weather' && (
          <div className="flex flex-col items-center gap-2 max-w-xl text-center">
            <span className="text-7xl">{w[0]}</span>
            <span className="rounded-2xl border-[3px] border-slate-900 bg-white px-4 py-2 font-game text-xl md:text-2xl">{w[1]}</span>
          </div>
        )}
        {kind === 'note' && <div className="text-8xl">{note.scene}</div>}
      </div>

      {kind !== 'note' ? (
        <div className="grid grid-cols-4 gap-2">
          {ZONES.map((z) => (
            <button
              key={z[0]}
              type="button"
              onClick={(e) => pickZone(z, e)}
              className={`mario-btn relative min-h-[96px] rounded-2xl bg-gradient-to-b ${z[3]} flex flex-col items-center justify-center cursor-pointer ${bad.includes(z[0]) ? 'opacity-30' : ''}`}
            >
              <span className="text-4xl">{z[1]}</span>
              <span className="font-game text-base md:text-xl text-slate-900">{z[2]}</span>
              <span className="absolute bottom-1 text-lg">{(homes[z[0]] || []).join('')}</span>
            </button>
          ))}
        </div>
      ) : (
        <OptionGrid opts={noteOpts} bad={bad} onPick={pickNote} />
      )}
    </div>
  );
}

export const game = {
  hero: '🧭',
  story: '세계 자연 탐험대 출발! 구조 헬리콥터로 동물을 사막, 열대 우림, 북극, 남극의 집에 데려다주고 날씨도 비교해요.',
  howTo: [
    ['🚁', '동물을 태우고'],
    ['🏜️', '사는 곳에 내려 줘요'],
    ['📓', '탐험 수첩 퀴즈'],
  ],
  goal: PLAN.length,
  Game: TrekGame,
};

export default function ClimateTrek(props) {
  return <ArcadeShell {...props} game={game} />;
}
