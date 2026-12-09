import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, TimerBar, josa, rand, sample, shuffle, useCountdown, useLater } from '../kit';
import { playClick } from '../../../utils/sound';

/* 1-19 ○ 그래프 화가 — friends vote one by one; draw each vote as ○ in the
   right column, then read the finished graph. */

const TOPICS = [
  ['좋아하는 과일', [['🍎', '사과'], ['🍌', '바나나'], ['🍇', '포도'], ['🍓', '딸기']]],
  ['좋아하는 동물', [['🐶', '강아지'], ['🐱', '고양이'], ['🐰', '토끼'], ['🐼', '판다']]],
  ['좋아하는 계절', [['🌸', '봄'], ['☀️', '여름'], ['🍁', '가을'], ['⛄', '겨울']]],
  ['타고 싶은 것', [['🚀', '로켓'], ['🚂', '기차'], ['⛵', '배'], ['🚁', '헬리콥터']]],
];
const KIDS = ['👦', '👧', '🧒', '👶', '🧑', '👱', '👩‍🦱', '🧑‍🦰'];
const VOTE_TIME = 6;
const MAX = 6;

function makeSurvey(r) {
  const [topic, all] = TOPICS[r % TOPICS.length];
  const opts = sample(all, 3 + (r % 2));
  const counts = opts.map(() => 1);
  const total = rand(9, 11);
  for (let i = counts.reduce((a, b) => a + b, 0); i < total; i += 1) {
    const c = rand(0, opts.length - 1);
    if (counts[c] < MAX) counts[c] += 1;
  }
  // make the winner unique
  const top = Math.max(...counts);
  if (counts.filter((c) => c === top).length > 1) counts[counts.indexOf(top)] = Math.min(MAX, top + 1);
  const votes = shuffle(counts.flatMap((c, i) => Array(c).fill(i)));
  return { topic, opts, votes, counts };
}

function VoteGame({ api }) {
  const later = useLater();
  const [r, setR] = useState(0);
  const survey = useMemo(() => makeSurvey(r), [r]);
  const [vi, setVi] = useState(0);
  const [drawn, setDrawn] = useState(() => survey.opts.map(() => 0));
  const [phase, setPhase] = useState('vote'); // vote | ask | done
  const [askKind, setAskKind] = useState('most');
  const [wrongCol, setWrongCol] = useState(null);

  const voter = survey.votes[vi];
  const maxC = Math.max(...survey.counts);
  const minC = Math.min(...survey.counts);

  const afterVote = (nextVi) => {
    if (nextVi >= survey.votes.length) {
      setPhase('ask');
      const kind = survey.counts.filter((c) => c === minC).length === 1 && Math.random() < 0.5 ? 'least' : 'most';
      setAskKind(kind);
      api.say(`투표 끝! 그래프를 보고 ${kind === 'most' ? '가장 많은' : '가장 적은'} 것을 눌러요.`, 'info');
    } else {
      setVi(nextVi);
    }
  };

  const left = useCountdown(VOTE_TIME, {
    roundKey: `${r}-${vi}`,
    running: phase === 'vote',
    onExpire: () => {
      api.miss(`친구가 기다리다 직접 그렸어요. ${survey.opts[voter][1]} 칸에 ○ 하나!`);
      setDrawn((d) => d.map((v, i) => (i === voter ? v + 1 : v)));
      later(() => afterVote(vi + 1), 600);
    },
  });

  const tapCol = (i, e) => {
    playClick();
    if (phase === 'vote') {
      if (i === voter) {
        setDrawn((d) => d.map((v, j) => (j === i ? v + 1 : v)));
        api.hit(e.currentTarget, `${survey.opts[i][1]}에 ○!`);
        afterVote(vi + 1);
      } else {
        setWrongCol(i);
        later(() => setWrongCol(null), 400);
        api.miss(`친구는 ${josa(survey.opts[voter][1], '을/를')} 골랐어요!`);
      }
      return;
    }
    if (phase === 'ask') {
      const want = askKind === 'most' ? maxC : minC;
      if (survey.counts[i] === want) {
        setPhase('done');
        api.hit(e.currentTarget, `${josa(survey.opts[i][1], '이/가')} ${want}명으로 ${askKind === 'most' ? '가장 많아요' : '가장 적어요'}! ○ 그래프는 높이를 비교하면 한눈에 보여요.`);
        later(() => {
          setPhase('total');
          api.say('이번엔 표를 봐요. 모두 몇 명이 투표했을까요?', 'info');
        }, 2400);
      } else {
        setWrongCol(i);
        later(() => setWrongCol(null), 400);
        api.miss('○가 쌓인 높이를 비교해 봐요!');
      }
    }
  };

  const total = survey.votes.length;
  const totalOpts = useMemo(() => shuffle([total, total - 1, total + 1]), [total, r]);
  const [badTotal, setBadTotal] = useState([]);
  const pickTotal = (v, e) => {
    if (phase !== 'total' || badTotal.includes(v)) return;
    playClick();
    if (v === total) {
      setPhase('done');
      api.hit(e.currentTarget, `${survey.counts.join(' + ')} = ${total}! 표의 합계를 보면 모두 몇 명인지 알 수 있어요.`);
      later(() => {
        setR((x) => x + 1);
        setVi(0);
        setDrawn(Array(3 + ((r + 1) % 2)).fill(0));
        setBadTotal([]);
        setPhase('vote');
      }, 2400);
    } else {
      setBadTotal((b) => [...b, v]);
      api.miss(`표의 수를 모두 더해요: ${survey.counts.join(' + ')}`);
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-rose-100 to-orange-100">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <Prompt sub={phase === 'vote' ? `${survey.votes.length}명 중 ${vi + 1}번째 친구` : '완성된 그래프를 봐요'}>
            📊 {survey.topic}{' '}
            {phase === 'vote' ? '조사 중!' : phase === 'total' ? '— 모두 몇 명?' : askKind === 'most' ? '— 가장 많은 것은?' : '— 가장 적은 것은?'}
          </Prompt>
        </div>
        {phase === 'vote' && (
          <div className="w-24 md:w-32 shrink-0">
            <TimerBar left={left} total={VOTE_TIME} />
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 flex gap-3">
        {/* voter */}
        <div className="w-[28%] rounded-2xl border-[3px] border-slate-900 bg-white flex flex-col items-center justify-center p-2">
          <AnimatePresence mode="wait">
            {phase === 'vote' && voter !== undefined ? (
              <motion.div
                key={`${r}-${vi}`}
                initial={{ x: -80, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 80, opacity: 0 }}
                className="flex flex-col items-center"
              >
                <span className="text-6xl">{KIDS[vi % KIDS.length]}</span>
                <div className="relative mt-1 rounded-2xl border-[3px] border-slate-900 bg-sky-50 px-3 py-2 text-center">
                  <span className="text-5xl">{survey.opts[voter][0]}</span>
                  <div className="font-black text-slate-800">{survey.opts[voter][1]}!</div>
                </div>
              </motion.div>
            ) : (
              <span className="text-5xl">🎉</span>
            )}
          </AnimatePresence>
        </div>

        {/* graph */}
        <div className="flex-1 rounded-2xl border-[3px] border-slate-900 bg-white p-2 flex">
          <div className="w-6 flex flex-col">
            <div className="flex-1 min-h-0 flex flex-col-reverse items-center gap-0.5 p-1 pt-[5px] pb-[5px]">
              {Array.from({ length: MAX }, (_, i) => (
                <span key={i} className="flex-1 max-h-12 flex items-center text-sm font-black text-slate-500">
                  {i + 1}
                </span>
              ))}
            </div>
            <div className="h-14" />
          </div>
          <div className="flex-1 grid gap-2" style={{ gridTemplateColumns: `repeat(${survey.opts.length}, minmax(0, 1fr))` }}>
            {survey.opts.map(([icon, name], i) => (
              <motion.button
                type="button"
                key={name}
                onClick={(e) => tapCol(i, e)}
                animate={wrongCol === i ? { x: [0, -8, 8, 0] } : {}}
                className="rounded-xl border-2 border-slate-200 hover:bg-amber-50 flex flex-col cursor-pointer"
              >
                <div className="flex-1 min-h-0 flex flex-col-reverse items-center justify-start gap-0.5 p-1">
                  {Array.from({ length: MAX }, (_, j) => (
                    <span
                      key={j}
                      className={`flex-1 max-h-12 aspect-square rounded-full border-[3px] ${j < drawn[i] ? 'border-[#E52521] bg-red-50' : 'border-slate-200 border-dashed'}`}
                    />
                  ))}
                </div>
                <div className="h-14 border-t-[3px] border-slate-900 flex flex-col items-center justify-center">
                  <span className="text-2xl leading-none">{icon}</span>
                  <span className="text-xs md:text-sm font-black text-slate-800">{name}</span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {phase === 'total' && (
        <div className="flex flex-col md:flex-row gap-2 items-stretch">
          <table className="flex-1 border-[3px] border-slate-900 bg-white text-center font-black text-slate-900">
            <tbody>
              <tr className="bg-amber-100">
                {survey.opts.map(([icon, name]) => (
                  <td key={name} className="border-2 border-slate-900 px-1 py-0.5 text-sm">{icon} {name}</td>
                ))}
                <td className="border-2 border-slate-900 px-1 py-0.5 text-sm">합계</td>
              </tr>
              <tr>
                {survey.counts.map((c, i) => (
                  <td key={i} className="border-2 border-slate-900 font-game text-xl">{c}</td>
                ))}
                <td className="border-2 border-slate-900 font-game text-xl text-[#E52521]">?</td>
              </tr>
            </tbody>
          </table>
          <div className="grid grid-cols-3 gap-2 md:w-[45%]">
            {totalOpts.map((v) => (
              <button
                key={v}
                type="button"
                onClick={(e) => pickTotal(v, e)}
                className={`mario-btn min-h-[60px] rounded-2xl font-game text-2xl cursor-pointer ${badTotal.includes(v) ? 'bg-slate-200 text-slate-400 line-through' : 'bg-white text-slate-950'}`}
              >
                {v}명
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '🎨',
  story: '친구들이 한 명씩 투표하러 와요! 친구가 고른 것의 칸에 ○를 그려서 그래프를 완성해요.',
  howTo: [
    ['🙋', '친구의 대답을 봐요'],
    ['⭕', '그 칸을 눌러 ○를 그려요'],
    ['📊', '완성된 그래프를 읽어요'],
  ],
  goal: 22,
  Game: VoteGame,
};

export default function VoteCount(props) {
  return <ArcadeShell {...props} game={game} />;
}
