import { motion } from 'framer-motion';
import { Layers } from 'lucide-react';

/**
 * High-contrast real-time vertical subtraction chalkboard showing crossed-out digits,
 * borrow additions (+10 / 9), active column highlight, and large legible answer digits.
 */
export default function VerticalMathBoard({ round, activeCol }) {
  const { problem, borrowLog, delivered, stock, phase } = round;
  const { digitsA, digitsB } = problem;

  const hDone = phase === 'complete';
  const tDone = phase === 'hundreds' || phase === 'complete';
  const oDone = phase === 'tens' || phase === 'hundreds' || phase === 'complete';

  const colHighlight = (col) =>
    activeCol === col
      ? 'bg-amber-200 ring-2 ring-amber-500 rounded-xl'
      : 'rounded-xl';

  return (
    <div className="mario-card rounded-3xl bg-white border-[3px] border-slate-950 px-3.5 py-2.5 xl:p-4 flex flex-col items-center justify-between gap-1 h-full">
      <div className="w-full flex items-center justify-between gap-2">
        <span className="text-[14px] xl:text-[17px] font-black text-[#0284C7] flex items-center gap-1">
          <Layers className="w-4 h-4 xl:w-5 xl:h-5" />
          실시간 세로셈
        </span>
        <span className="rounded-full bg-slate-950 text-[#FBD000] px-3 py-0.5 text-[14px] xl:text-[17px] font-black">
          {problem.a} - {problem.b}
        </span>
      </div>

      {/* 4-column vertical math grid: [op] [100s] [10s] [1s] */}
      <div className="grid grid-cols-4 gap-x-2 text-center items-end font-mono w-full max-w-[290px]">
        {/* Row 1: Borrow Annotations */}
        <div className="h-7 xl:h-10" />
        <div className="h-7 xl:h-10 flex items-end justify-center">
          {borrowLog.hToT && (
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-[17px] xl:text-[22px] font-black text-[#E52521] bg-rose-100 border-2 border-rose-500 rounded-lg px-2 leading-tight"
            >
              {borrowLog.hAfterBorrow}
            </motion.span>
          )}
        </div>

        <div className="h-7 xl:h-10 flex items-end justify-center gap-1">
          {borrowLog.hToT && !borrowLog.tToO && (
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-[17px] xl:text-[22px] font-black text-[#0284C7] bg-sky-100 border-2 border-sky-500 rounded-lg px-2 leading-tight"
            >
              {borrowLog.tAfterHToT}
            </motion.span>
          )}
          {borrowLog.hToT && borrowLog.tToO && (
            <div className="flex items-center gap-0.5">
              <span className="text-xs xl:text-sm font-black text-slate-400 line-through">
                {borrowLog.tAfterHToT}
              </span>
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-[17px] xl:text-[22px] font-black text-[#E52521] bg-rose-100 border-2 border-rose-500 rounded-lg px-2 leading-tight"
              >
                {borrowLog.tAfterHToT - 1}
              </motion.span>
            </div>
          )}
          {!borrowLog.hToT && borrowLog.tToO && (
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-[17px] xl:text-[22px] font-black text-[#E52521] bg-rose-100 border-2 border-rose-500 rounded-lg px-2 leading-tight"
            >
              {digitsA.t - 1}
            </motion.span>
          )}
        </div>

        <div className="h-7 xl:h-10 flex items-end justify-center">
          {borrowLog.tToO && (
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-[17px] xl:text-[22px] font-black text-[#15803D] bg-emerald-100 border-2 border-emerald-500 rounded-lg px-2 leading-tight"
            >
              {digitsA.o + 10}
            </motion.span>
          )}
        </div>

        {/* Row 2: Minuend A */}
        <div />
        <div
          className={`text-[36px] xl:text-[46px] font-black leading-none py-0.5 ${colHighlight('hundreds')} ${
            borrowLog.hToT ? 'text-slate-400 line-through' : 'text-slate-950'
          }`}
        >
          {digitsA.h}
        </div>
        <div
          className={`text-[36px] xl:text-[46px] font-black leading-none py-0.5 ${colHighlight('tens')} ${
            borrowLog.hToT || borrowLog.tToO ? 'text-slate-400 line-through' : 'text-slate-950'
          }`}
        >
          {digitsA.t}
        </div>
        <div
          className={`text-[36px] xl:text-[46px] font-black leading-none py-0.5 ${colHighlight('ones')} ${
            borrowLog.tToO ? 'text-slate-400 line-through' : 'text-slate-950'
          }`}
        >
          {digitsA.o}
        </div>

        {/* Row 3: Subtrahend B */}
        <div className="text-[36px] xl:text-[46px] font-black leading-none text-slate-900 border-b-[4px] border-slate-950 pb-1">
          -
        </div>
        <div
          className={`text-[36px] xl:text-[46px] font-black leading-none text-slate-950 border-b-[4px] border-slate-950 pb-1 ${colHighlight(
            'hundreds',
          )}`}
        >
          {digitsB.h}
        </div>
        <div
          className={`text-[36px] xl:text-[46px] font-black leading-none text-slate-950 border-b-[4px] border-slate-950 pb-1 ${colHighlight(
            'tens',
          )}`}
        >
          {digitsB.t}
        </div>
        <div
          className={`text-[36px] xl:text-[46px] font-black leading-none text-slate-950 border-b-[4px] border-slate-950 pb-1 ${colHighlight(
            'ones',
          )}`}
        >
          {digitsB.o}
        </div>

        {/* Row 4: Answer / Progress */}
        <div />
        <div className={`pt-1 text-[36px] xl:text-[46px] font-black leading-none ${colHighlight('hundreds')}`}>
          {hDone ? (
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-[#E52521]"
            >
              {stock.h}
            </motion.span>
          ) : (
            <span className="text-slate-300">
              {phase === 'hundreds' && delivered.h > 0 ? `${delivered.h}/${digitsB.h}` : '?'}
            </span>
          )}
        </div>
        <div className={`pt-1 text-[36px] xl:text-[46px] font-black leading-none ${colHighlight('tens')}`}>
          {tDone ? (
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-[#E52521]"
            >
              {stock.t}
            </motion.span>
          ) : (
            <span className="text-slate-300">?</span>
          )}
        </div>
        <div className={`pt-1 text-[36px] xl:text-[46px] font-black leading-none ${colHighlight('ones')}`}>
          {oDone ? (
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-[#E52521]"
            >
              {stock.o}
            </motion.span>
          ) : (
            <span className="text-slate-300">?</span>
          )}
        </div>
      </div>

      {/* High-contrast bottom order progress pills */}
      <div className="w-full flex items-center justify-center gap-1.5 text-[13px] xl:text-[15px] font-black">
        <span className="rounded-lg bg-sky-100 border-2 border-sky-400 px-2.5 py-0.5 text-sky-950">
          100: {delivered.h}/{digitsB.h}
        </span>
        <span className="rounded-lg bg-amber-100 border-2 border-amber-400 px-2.5 py-0.5 text-amber-950">
          10: {delivered.t}/{digitsB.t}
        </span>
        <span className="rounded-lg bg-emerald-100 border-2 border-emerald-400 px-2.5 py-0.5 text-emerald-950">
          1: {delivered.o}/{digitsB.o}
        </span>
      </div>
    </div>
  );
}
