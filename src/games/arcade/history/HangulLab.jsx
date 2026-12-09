import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, sample, shuffle, useLater } from '../kit';
import { playClack, playClick, playUpgrade } from '../../../utils/sound';

/* 6-4 세종대왕 한글 연구소 — put consonants and vowels together to write the
   name of a picture, sort the three basic vowel shapes, use Sejong-era
   inventions for the right job, and answer the Hall of Worthies quiz. */

const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
const join = (c, v) => String.fromCharCode(0xac00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28);
const split = (s) => {
  const n = s.charCodeAt(0) - 0xac00;
  return [CHO[Math.floor(n / 588)], JUNG[Math.floor((n % 588) / 28)]];
};

// two-syllable words with no final consonant, so each block is consonant + vowel
const WORDS = [
  ['🦋', '나비'],
  ['🦛', '하마'],
  ['🌊', '바다'],
  ['🦁', '사자'],
  ['👒', '모자'],
  ['🦆', '오리'],
  ['🚂', '기차'],
  ['🥛', '우유'],
  ['🌳', '나무'],
  ['🍇', '포도'],
];
const CONS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅍ', 'ㅎ'];
const VOWS = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ'];

const VOWEL_SORT = [
  ['·', '☀️ 하늘', '둥근 하늘'],
  ['ㅡ', '🌏 땅', '평평한 땅'],
  ['ㅣ', '🧍 사람', '서 있는 사람'],
];

const INVENT = [
  { scene: '🌧️🌾', title: '농사를 지으려면 비가 얼마나 왔는지 알아야 해요!', right: '🌧️ 측우기', why: '측우기로 비의 양을 재서 농사에 도움을 주었어요.' },
  { scene: '☀️⏰', title: '해가 떴어요. 그림자로 지금이 몇 시인지 알고 싶어요!', right: '☀️ 앙부일구', why: '앙부일구는 솥 모양의 해시계예요.' },
  { scene: '🌙🔔', title: '해가 없는 밤에도 시각을 알려 주는 물시계가 필요해요!', right: '🔔 자격루', why: '자격루는 스스로 종을 쳐서 시각을 알려 주는 물시계예요.' },
];
const INVENT_ALL = ['🌧️ 측우기', '☀️ 앙부일구', '🔔 자격루'];

const QUIZ = [
  { scene: '📖', title: '"훈민정음"은 무슨 뜻일까요?', right: '📖 백성을 가르치는 바른 소리', wrong: ['🎵 즐거운 노래', '⚔️ 싸움의 기술'], why: '세종대왕은 백성을 가르치는 바른 소리, 훈민정음을 만들었어요.' },
  { scene: '👑', title: '세종대왕이 한글을 만든 까닭은?', right: '👨‍🌾 백성들이 한자를 어려워해서', wrong: ['👑 임금만 쓰려고', '🎨 그림을 그리려고'], why: '누구나 쉽게 배워 쓸 수 있도록 한글을 만들었어요.' },
  { scene: '📅', title: '한글을 기념하는 한글날은 언제일까요?', right: '📅 10월 9일', wrong: ['📅 3월 1일', '📅 8월 15일'], why: '10월 9일 한글날에는 한글의 소중함을 생각해요.' },
  { scene: '🔧', title: '자격루와 앙부일구를 만든 조선의 과학자는?', right: '🔧 장영실', wrong: ['🗡️ 김유신', '🏹 주몽'], why: '장영실은 자격루, 앙부일구 등을 만든 조선의 과학자예요.' },
  { scene: '🏛️', title: '세종대왕과 함께 연구한 학자들이 모인 곳은?', right: '🏛️ 집현전', wrong: ['🏫 초등학교', '🏥 병원'], why: '집현전 학자들과 함께 여러 책과 발명품을 만들었어요.' },
  { scene: '💵', title: '세종대왕의 얼굴이 그려진 돈은?', right: '💵 만 원 지폐', wrong: ['💰 백 원 동전', '💴 천 원 지폐'], why: '만 원 지폐에 세종대왕이 그려져 있어요.' },
  { scene: '👅', title: '한글 자음 "ㄱ"은 무엇을 본떠 만들었을까요?', right: '👅 소리 낼 때 혀의 모양', wrong: ['🦢 새의 모양', '🌙 달의 모양'], why: '자음은 소리를 낼 때 입과 혀, 목구멍의 모양을 본떠 만들었어요.' },
];

const PLAN = ['build', 'invent', 'quiz', 'build', 'vowel', 'invent', 'quiz', 'build', 'invent', 'quiz', 'build', 'quiz'];

function LabGame({ api }) {
  const later = useLater();
  const words = useMemo(() => sample(WORDS, 4), []);
  const invents = useMemo(() => shuffle(INVENT), []);
  const quizzes = useMemo(() => sample(QUIZ, 4), []);
  const [step, setStep] = useState(0);
  const [idx, setIdx] = useState({ build: 0, invent: 0, quiz: 0 });
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState([]); // finished syllables of the current word
  const [cons, setCons] = useState(null); // consonant waiting for a vowel
  const [sorted, setSorted] = useState([]);
  const [held, setHeld] = useState(null);
  const kind = PLAN[step % PLAN.length];
  const word = words[idx.build % words.length];
  const inv = invents[idx.invent % invents.length];
  const quiz = quizzes[idx.quiz % quizzes.length];
  const quizOpts = useMemo(() => shuffle([quiz.right, ...quiz.wrong]), [quiz]);
  const invOpts = useMemo(() => shuffle(INVENT_ALL), [inv]); // eslint-disable-line react-hooks/exhaustive-deps
  const vowelTiles = useMemo(() => shuffle(VOWEL_SORT), []);

  const target = word ? Array.from(word[1]) : [];
  const want = target[made.length] ? split(target[made.length]) : null;

  const next = () => {
    if (kind !== 'vowel') setIdx((x) => ({ ...x, [kind]: x[kind] + 1 }));
    setStep((s) => s + 1);
    setBad([]);
    setBusy(false);
    setMade([]);
    setCons(null);
    setHeld(null);
  };

  const tapCons = (c) => {
    if (busy) return;
    if (c !== want[0]) {
      api.miss(`"${target[made.length]}"의 첫소리는 ${want[0]}이에요. 소리 내어 읽어 봐요!`);
      return;
    }
    playClick();
    setCons(c);
  };

  const tapVow = (v, e) => {
    if (busy) return;
    if (!cons) {
      api.miss('자음(첫소리)부터 골라요!');
      return;
    }
    if (v !== want[1]) {
      api.miss(`${cons}에 ${v}를 더하면 "${join(cons, v)}"예요. "${target[made.length]}"를 만들어요!`);
      return;
    }
    playClack();
    const m = [...made, join(cons, v)];
    setMade(m);
    setCons(null);
    if (m.length === target.length) {
      setBusy(true);
      playUpgrade();
      api.hit(e.currentTarget, `${word[0]} "${word[1]}" 완성! 자음과 모음을 모으면 글자가 돼요.`);
      later(next, 1900);
    }
  };

  const tapVowelShape = (t) => {
    if (busy || sorted.includes(t[0])) return;
    playClick();
    setHeld(t[0]);
  };
  const dropShape = (t, e) => {
    if (busy || !held) return;
    if (held !== t[0]) {
      api.miss(`${held === '·' ? '둥근 점(·)은 하늘' : held === 'ㅡ' ? '평평한 선(ㅡ)은 땅' : '서 있는 선(ㅣ)은 사람'}을 본떴어요.`);
      setHeld(null);
      return;
    }
    playClack();
    const s = [...sorted, held];
    setSorted(s);
    setHeld(null);
    if (s.length === 3) {
      setBusy(true);
      api.hit(e.currentTarget, '하늘(·), 땅(ㅡ), 사람(ㅣ)을 본떠 모음을 만들었어요!');
      later(next, 2000);
    }
  };

  const pick = (o, e) => {
    const right = kind === 'invent' ? inv.right : quiz.right;
    if (busy || bad.includes(o)) return;
    if (o !== right) {
      setBad((b) => [...b, o]);
      api.miss(kind === 'invent' ? '그 발명품이 하는 일이 아니에요!' : '집현전 책을 다시 떠올려 봐요!');
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, kind === 'invent' ? inv.why : quiz.why);
    later(next, 2000);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-rose-100 via-amber-50 to-sky-100">
      <Prompt sub={kind === 'build' ? '자음을 누르고 모음을 눌러 글자를 모아요' : kind === 'vowel' ? '모양을 누르고, 본뜬 것을 눌러요' : kind === 'invent' ? '🔧 장영실의 발명품 창고' : '🏛️ 집현전 퀴즈'}>
        {kind === 'build' && `${word[0]} 그림의 이름을 한글로 써요!`}
        {kind === 'vowel' && '한글 모음의 기본 글자는 무엇을 본떴을까요?'}
        {kind === 'invent' && inv.title}
        {kind === 'quiz' && quiz.title}
      </Prompt>

      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {kind === 'build' && (
            <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-2">
              <span className="text-7xl">{word[0]}</span>
              <div className="flex gap-2">
                {target.map((ch, i) => (
                  <motion.div
                    key={i}
                    animate={i === made.length ? { scale: [1, 1.06, 1] } : {}}
                    transition={{ duration: 1, repeat: Infinity }}
                    className={`w-20 h-20 md:w-24 md:h-24 rounded-xl border-[3px] border-slate-900 flex items-center justify-center font-game text-5xl ${i < made.length ? 'bg-lime-200' : i === made.length ? 'bg-white' : 'bg-slate-100'}`}
                  >
                    {i < made.length ? made[i] : i === made.length && cons ? <span className="text-slate-400">{cons}</span> : ''}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
          {kind === 'vowel' && (
            <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-xl flex flex-col gap-3">
              <div className="flex justify-center gap-3">
                {vowelTiles.map((t) => (
                  <button
                    key={t[0]}
                    type="button"
                    onClick={() => tapVowelShape(t)}
                    className={`mario-btn w-20 h-20 rounded-2xl font-game text-5xl cursor-pointer ${sorted.includes(t[0]) ? 'opacity-20' : held === t[0] ? 'bg-yellow-200 ring-4 ring-yellow-400' : 'bg-white'}`}
                  >
                    {t[0]}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {VOWEL_SORT.map((t) => (
                  <button
                    key={t[1]}
                    type="button"
                    onClick={(e) => dropShape(t, e)}
                    className={`mario-btn min-h-[96px] rounded-2xl flex flex-col items-center justify-center cursor-pointer ${sorted.includes(t[0]) ? 'bg-lime-200' : 'bg-sky-50'}`}
                  >
                    <span className="text-3xl">{t[1].split(' ')[0]}</span>
                    <span className="font-black">{t[2]}</span>
                    {sorted.includes(t[0]) && <span className="font-game text-3xl">{t[0]}</span>}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
          {(kind === 'invent' || kind === 'quiz') && (
            <motion.div key={step} initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="text-8xl">
              {kind === 'invent' ? inv.scene : quiz.scene}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {kind === 'build' && (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-6 md:grid-cols-12 gap-1.5">
            {CONS.map((c) => (
              <button key={c} type="button" onClick={() => tapCons(c)} className={`mario-btn h-12 rounded-xl font-game text-2xl cursor-pointer ${cons === c ? 'bg-sky-300' : 'bg-sky-100'}`}>
                {c}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {VOWS.map((v) => (
              <button key={v} type="button" onClick={(e) => tapVow(v, e)} className="mario-btn h-12 rounded-xl font-game text-2xl bg-rose-100 cursor-pointer">
                {v}
              </button>
            ))}
          </div>
        </div>
      )}
      {kind === 'invent' && <OptionGrid opts={invOpts} bad={bad} onPick={pick} big />}
      {kind === 'quiz' && <OptionGrid opts={quizOpts} bad={bad} onPick={pick} />}
    </div>
  );
}

export const game = {
  hero: '📜',
  story: '세종대왕 한글 연구소에 오신 걸 환영해요! 자음과 모음을 모아 글자를 만들고, 측우기와 해시계의 쓰임새도 알아봐요.',
  howTo: [
    ['ㄱ', '자음을 누르고'],
    ['ㅏ', '모음을 더하면 글자!'],
    ['🌧️', '발명품 쓰임새 맞히기'],
  ],
  goal: PLAN.length,
  Game: LabGame,
};

export default function HangulLab(props) {
  return <ArcadeShell {...props} game={game} />;
}
