import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, FastForward, Play } from 'lucide-react';
import AnalogClock from './AnalogClock';
import { PIECE_STYLES, formatTime } from './trainEngine';
import { playClack, playClick, playCoin, playSuccess } from '../../../utils/sound';
import { useSpeakTutorialStep } from '../../../utils/speech';
import { stageCode } from '../../../data/academyData';

const TOTAL_STEPS = 4;

function Page({ k, badge, badgeColor = '#E52521', title, children }) {
  return (
    <motion.div
      key={k}
      initial={{ opacity: 0, x: 28 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -28 }}
      transition={{ duration: 0.22 }}
      className="mario-card w-full max-w-4xl h-full max-h-[460px] rounded-3xl bg-[#FFFDF5] p-5 flex flex-col gap-3"
    >
      <div className="text-center shrink-0">
        <span
          className="rounded-full text-white border-2 border-slate-900 px-3 py-0.5 text-xs font-black"
          style={{ backgroundColor: badgeColor }}
        >
          {badge}
        </span>
        <h2 className="font-game text-2xl md:text-[28px] text-slate-950 mt-1.5 leading-snug">{title}</h2>
      </div>
      <div className="flex-1 min-h-0 flex items-center justify-center gap-6">{children}</div>
    </motion.div>
  );
}

export default function TrainTutorial({ onSkip }) {
  const [step, setStep] = useState(0);
  useSpeakTutorialStep(step);

  const [clock, setClock] = useState({ hour: 3, minute: 0 });
  const [fives, setFives] = useState(7);
  const [extra, setExtra] = useState(3);
  const [merged, setMerged] = useState(false);

  const next = () => {
    playClick();
    if (step < TOTAL_STEPS - 1) setStep(step + 1);
    else {
      playSuccess();
      onSkip();
    }
  };

  return (
    <div
      data-tutorial
      className="mario-sky-bg fixed inset-0 z-30 h-[100dvh] w-screen overflow-hidden flex flex-col p-3 md:p-4 gap-2.5"
    >
      <header className="shrink-0 flex items-center justify-between gap-3">
        <div className="hud-pill rounded-2xl bg-[#FFFDF5] px-4 py-2 flex items-center gap-2">
          <span className="text-2xl">🚂</span>
          <div className="leading-tight">
            <div className="font-game text-base text-slate-950">{stageCode('math-4')} 기차역 시계 &amp; 길이</div>
            <div className="text-xs font-black text-slate-500">
              {step + 1} / {TOTAL_STEPS}
            </div>
          </div>
        </div>
        <div className="flex gap-1.5">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <span
              key={i}
              className={`h-3 w-8 rounded-full border-2 border-slate-900 ${i <= step ? 'bg-[#FBD000]' : 'bg-white'}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            playClick();
            onSkip();
          }}
          className="mario-btn min-w-[56px] min-h-[56px] px-5 rounded-2xl bg-white hover:bg-amber-50 text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
        >
          <FastForward className="w-5 h-5 text-[#E52521]" />
          <span className="font-game text-base">건너뛰기 SKIP</span>
        </button>
      </header>

      <main className="flex-1 min-h-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <Page
              k="t0"
              badge="시계 원리 1 · 두 바늘의 일"
              title="빨간 짧은 바늘은 '시', 파란 긴 바늘은 '분'! 바늘을 돌려 보세요!"
            >
              <AnalogClock
                hour={clock.hour}
                minute={clock.minute}
                interactive
                onChange={(h, m) => setClock({ hour: h, minute: m })}
                className="h-[280px] w-[280px] shrink-0"
              />
              <div className="flex flex-col gap-3 max-w-[300px]">
                <div className="rounded-2xl border-[3px] border-slate-900 bg-slate-900 px-5 py-3 text-center shadow-[0_4px_0_#334155]">
                  <div className="text-xs font-black text-[#FBD000]">지금 시계</div>
                  <div className="font-game text-4xl text-white tabular-nums">
                    {formatTime(clock.hour, clock.minute)}
                  </div>
                </div>
                <p className="text-sm font-bold text-slate-700 leading-relaxed">
                  👉 <b>시계 가장자리</b>를 끌면 <span className="text-[#049CD8] font-black">긴 바늘</span>이 1분씩 움직여요.
                  <br />
                  👉 <b>가운데</b>를 끌면 <span className="text-[#E52521] font-black">짧은 바늘</span>이 움직여요.
                  <br />
                  긴 바늘이 한 바퀴 돌면 짧은 바늘은 숫자 한 칸(1시간)을 가요!
                </p>
              </div>
            </Page>
          )}

          {step === 1 && (
            <Page
              k="t1"
              badge="시계 원리 2 · 1분 단위로 읽기"
              badgeColor="#049CD8"
              title="숫자 한 칸은 5분, 작은 눈금 한 칸은 1분이에요!"
            >
              <AnalogClock hour={4} minute={fives * 5 + extra} className="h-[270px] w-[270px] shrink-0" />
              <div className="flex flex-col gap-2.5 max-w-[360px]">
                <div className="text-xs font-black text-slate-500">긴 바늘이 가리키는 숫자</div>
                <div className="grid grid-cols-6 gap-1.5">
                  {Array.from({ length: 11 }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        playCoin();
                        setFives(n);
                      }}
                      className={`mario-btn min-h-[44px] rounded-xl font-game text-lg cursor-pointer ${
                        fives === n ? 'bg-[#049CD8] text-white' : 'bg-white text-slate-900'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-slate-500">작은 눈금 더 가기</span>
                  {[0, 1, 2, 3, 4].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        playClick();
                        setExtra(n);
                      }}
                      className={`mario-btn min-h-[44px] min-w-[44px] rounded-xl font-game text-base cursor-pointer ${
                        extra === n ? 'bg-[#FBD000] text-slate-950' : 'bg-white text-slate-900'
                      }`}
                    >
                      +{n}
                    </button>
                  ))}
                </div>
                <div className="rounded-2xl border-[3px] border-slate-900 bg-sky-50 px-4 py-2 font-game text-xl text-slate-950 text-center">
                  5 × {fives} = {fives * 5}분{extra > 0 && ` + ${extra}분`} ={' '}
                  <span className="text-[#E52521]">{fives * 5 + extra}분</span>
                </div>
              </div>
            </Page>
          )}

          {step === 2 && (
            <Page
              k="t2"
              badge="길이 원리 · cm와 m"
              badgeColor="#22B14C"
              title="10cm 막대 10개를 이으면 100cm = 1m 예요!"
            >
              <div className="flex flex-col items-center gap-4 w-full max-w-[640px]">
                <div className="relative w-full h-14">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <motion.div
                      key={i}
                      animate={
                        merged
                          ? { left: `${i * 10}%`, backgroundColor: PIECE_STYLES[100].color, top: 0 }
                          : { left: `${i * 10 + (i % 2 ? 0.5 : 0)}%`, backgroundColor: PIECE_STYLES[10].color, top: i % 2 ? 10 : 0 }
                      }
                      transition={{ type: 'spring', stiffness: 260, damping: 18, delay: merged ? i * 0.04 : 0 }}
                      className="absolute h-10 w-[10%] border-[3px] border-slate-900 flex items-center justify-center text-[11px] font-black text-slate-950"
                    >
                      {!merged && '10cm'}
                    </motion.div>
                  ))}
                  {merged && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="absolute inset-x-0 top-1.5 text-center font-game text-xl text-white mario-text-outline pointer-events-none"
                    >
                      1m = 100cm
                    </motion.div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playClack();
                    setMerged((v) => !v);
                  }}
                  className="mario-btn min-h-[56px] px-6 rounded-2xl bg-[#22B14C] text-white font-game text-lg cursor-pointer"
                >
                  {merged ? '다시 10cm로 나누기' : '10개를 이어 붙이기! 🔗'}
                </button>
                <div className="rounded-2xl border-[3px] border-slate-900 bg-emerald-50 px-5 py-2.5 font-game text-xl text-slate-950 text-center">
                  1m 40cm = 100cm + 40cm = <span className="text-[#E52521]">140cm</span>
                </div>
              </div>
            </Page>
          )}

          {step === 3 && (
            <Page
              k="t3"
              badge="게임 방법"
              badgeColor="#7C3AED"
              title="시계를 맞추고, 다리를 이으면 기차가 출발해요!"
            >
              <div className="grid grid-cols-3 gap-4 w-full">
                {[
                  { n: 1, icon: '⏰', t: '출발 시각 맞추기', d: '손님이 말한 시각으로 시계 바늘을 돌리거나, 시계를 읽고 답을 골라요.' },
                  { n: 2, icon: '🛤️', t: '선로 다리 잇기', d: '끊어진 다리 길이만큼 cm·m 선로 조각을 딱 맞게 놓아요. 길면 안 들어가요!' },
                  { n: 3, icon: '🚂', t: '기차 출발!', d: '뿌우~ 기차가 다리를 건너요. 기차 5대를 출발시키면 스테이지 클리어!' },
                ].map((c, i) => (
                  <motion.div
                    key={c.n}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.15 }}
                    className="rounded-3xl border-[3px] border-slate-900 bg-white p-4 flex flex-col items-center text-center gap-2 shadow-[0_5px_0_#0f172a]"
                  >
                    <span className="h-8 w-8 rounded-full bg-[#FBD000] border-[3px] border-slate-900 font-game text-base flex items-center justify-center">
                      {c.n}
                    </span>
                    <span className="text-5xl">{c.icon}</span>
                    <span className="font-game text-lg text-slate-950">{c.t}</span>
                    <span className="text-xs font-bold text-slate-600 leading-relaxed">{c.d}</span>
                  </motion.div>
                ))}
              </div>
            </Page>
          )}
        </AnimatePresence>
      </main>

      <footer className="shrink-0 flex items-center justify-between">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => {
            playClick();
            setStep(Math.max(0, step - 1));
          }}
          className="mario-btn min-w-[120px] min-h-[56px] px-5 rounded-2xl bg-white text-slate-900 font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
        >
          <ArrowLeft className="w-5 h-5" />
          이전
        </button>
        <button
          type="button"
          onClick={next}
          className="mario-btn min-w-[180px] min-h-[56px] px-6 rounded-2xl bg-gradient-to-b from-[#FF4642] to-[#E52521] text-white font-game text-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          {step === TOTAL_STEPS - 1 ? (
            <>
              <Play className="w-5 h-5 fill-white" /> 출발 준비!
            </>
          ) : (
            <>
              다음 <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </footer>
    </div>
  );
}
