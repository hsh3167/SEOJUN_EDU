import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, josa, shuffle, useLater } from '../kit';
import { playClick } from '../../../utils/sound';

/* 3-1 내 몸 탐험대 — X-ray camera: read what a body part does and tap where it
   is on the body (organs) or on the face (senses). */

const PARTS = {
  brain: { name: '뇌', icon: '🧠', does: '생각하고 기억하고, 몸에 명령을 내려요' },
  heart: { name: '심장', icon: '❤️', does: '쿵쿵 뛰면서 피를 온몸으로 보내요' },
  lungs: { name: '폐', icon: '💨', does: '숨을 들이마시면 공기가 들어가요' },
  stomach: { name: '위', icon: '🍽️', does: '먹은 음식을 잘게 부수어 소화시켜요' },
  muscle: { name: '근육', icon: '💪', does: '늘어나고 줄어들며 팔다리를 움직여요' },
  bone: { name: '뼈', icon: '🦴', does: '몸을 받쳐 주고 소중한 기관을 지켜 줘요' },
  eye: { name: '눈', icon: '👀', does: '🌈 무지개 색깔을 봐요' },
  ear: { name: '귀', icon: '👂', does: '🎵 노랫소리를 들어요' },
  nose: { name: '코', icon: '👃', does: '🌸 꽃향기를 맡아요' },
  tongue: { name: '혀', icon: '👅', does: '🍋 새콤한 맛을 느껴요' },
  skin: { name: '피부', icon: '✋', does: '🧊 차갑고 뜨거운 것을 느껴요' },
};

const ORGANS = ['brain', 'heart', 'lungs', 'stomach', 'muscle', 'bone'];
const SENSES = ['eye', 'ear', 'nose', 'tongue', 'skin'];

const SPECIAL = {
  special: true,
  title: '🏃 신나게 달리기를 했어요! 심장은 어떻게 뛸까요?',
  right: '💓 더 빨리 뛰어요',
  wrong: ['🐢 더 천천히 뛰어요', '⏸️ 잠깐 멈춰요'],
  why: '운동을 하면 몸에 피가 더 많이 필요해서 심장이 빨리 뛰어요.',
};

function makeRounds() {
  const organs = shuffle(ORGANS).map((id) => ({ id, view: 'body' }));
  const senses = shuffle(SENSES).map((id) => ({ id, view: 'face' }));
  const out = [];
  while (organs.length || senses.length) {
    if (organs.length) out.push(organs.shift());
    if (organs.length) out.push(organs.shift());
    if (senses.length) out.push(senses.shift());
  }
  out.splice(5, 0, SPECIAL);
  return out;
}

/* Hit areas are drawn generously so small fingers can tap them. */
function BodyView({ found, onTap, glow }) {
  const hot = (id) => ({
    'data-part': id,
    onClick: (e) => onTap(id, e),
    className: 'cursor-pointer',
    style: { fill: found.includes(id) ? 'rgba(251,208,0,0.55)' : glow === id ? 'rgba(248,113,113,0.6)' : 'rgba(255,255,255,0.08)', stroke: 'rgba(255,255,255,0.35)', strokeWidth: 1.5, strokeDasharray: '4 3' },
  });
  return (
    <svg viewBox="0 0 220 330" className="h-full max-h-full w-auto mx-auto">
      {/* silhouette */}
      <g fill="#1e3a5f" stroke="#7dd3fc" strokeWidth="3">
        <circle cx="110" cy="48" r="40" />
        <rect x="64" y="92" width="92" height="118" rx="26" />
        <rect x="26" y="98" width="34" height="112" rx="16" />
        <rect x="160" y="98" width="34" height="112" rx="16" />
        <rect x="70" y="200" width="36" height="120" rx="16" />
        <rect x="114" y="200" width="36" height="120" rx="16" />
      </g>
      {/* hot spots */}
      <ellipse cx="110" cy="38" rx="30" ry="22" {...hot('brain')} />
      <ellipse cx="88" cy="132" rx="18" ry="28" {...hot('lungs')} />
      <ellipse cx="132" cy="132" rx="18" ry="28" {...hot('lungs')} />
      <circle cx="110" cy="142" r="13" {...hot('heart')} />
      <ellipse cx="118" cy="186" rx="22" ry="15" {...hot('stomach')} />
      <ellipse cx="43" cy="138" rx="16" ry="34" {...hot('muscle')} />
      <ellipse cx="177" cy="138" rx="16" ry="34" {...hot('muscle')} />
      <rect x="74" y="230" width="28" height="80" rx="12" {...hot('bone')} />
      <rect x="118" y="230" width="28" height="80" rx="12" {...hot('bone')} />
      {/* stickers */}
      {found.map((id) => {
        const pos = { brain: [110, 40], lungs: [88, 120], heart: [110, 146], stomach: [118, 190], muscle: [43, 140], bone: [88, 272] }[id];
        return pos ? (
          <text key={id} x={pos[0]} y={pos[1]} fontSize="26" textAnchor="middle" dominantBaseline="middle" pointerEvents="none">
            {PARTS[id].icon}
          </text>
        ) : null;
      })}
    </svg>
  );
}

function FaceView({ found, onTap, glow }) {
  const fill = (id) => (found.includes(id) ? '#FBD000' : glow === id ? '#F87171' : undefined);
  return (
    <div className="h-full flex items-center justify-center gap-4">
      <svg viewBox="0 0 220 200" className="h-full max-h-full w-auto">
        <circle cx="26" cy="100" r="22" fill={fill('ear') || '#FBCFA6'} stroke="#0f172a" strokeWidth="3" className="cursor-pointer" data-part="ear" onClick={(e) => onTap('ear', e)} />
        <circle cx="194" cy="100" r="22" fill={fill('ear') || '#FBCFA6'} stroke="#0f172a" strokeWidth="3" className="cursor-pointer" data-part="ear" onClick={(e) => onTap('ear', e)} />
        <circle cx="110" cy="100" r="86" fill="#FDDCB5" stroke="#0f172a" strokeWidth="3" />
        <path d="M40 70 Q110 -10 180 70 Q150 40 110 40 Q70 40 40 70Z" fill="#3b2414" />
        {[78, 142].map((x) => (
          <g key={x} className="cursor-pointer" data-part="eye" onClick={(e) => onTap('eye', e)}>
            <ellipse cx={x} cy="92" rx="20" ry="16" fill={fill('eye') || 'white'} stroke="#0f172a" strokeWidth="3" />
            <circle cx={x} cy="94" r="7" fill="#0f172a" />
          </g>
        ))}
        <ellipse cx="110" cy="124" rx="16" ry="18" fill={fill('nose') || '#F8B98C'} stroke="#0f172a" strokeWidth="3" className="cursor-pointer" data-part="nose" onClick={(e) => onTap('nose', e)} />
        <g className="cursor-pointer" data-part="tongue" onClick={(e) => onTap('tongue', e)}>
          <path d="M76 150 Q110 190 144 150 Z" fill="#7f1d1d" stroke="#0f172a" strokeWidth="3" />
          <ellipse cx="110" cy="163" rx="16" ry="9" fill={fill('tongue') || '#F87171'} />
        </g>
      </svg>
      <motion.button
        type="button"
        whileTap={{ scale: 0.9 }}
        data-part="skin" onClick={(e) => onTap('skin', e)}
        className={`shrink-0 h-28 w-28 md:h-32 md:w-32 rounded-full border-[3px] border-slate-900 text-6xl flex items-center justify-center cursor-pointer ${found.includes('skin') ? 'bg-[#FBD000]' : glow === 'skin' ? 'bg-red-300' : 'bg-[#FDDCB5]'}`}
      >
        🖐️
      </motion.button>
    </div>
  );
}

function XrayGame({ api }) {
  const later = useLater();
  const rounds = useMemo(makeRounds, []);
  const [i, setI] = useState(0);
  const [found, setFound] = useState([]);
  const [glow, setGlow] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState([]);
  const r = rounds[i % rounds.length];
  const spOpts = useMemo(() => shuffle([SPECIAL.right, ...SPECIAL.wrong]), []);

  const next = () => {
    setGlow(null);
    setBusy(false);
    setBad([]);
    setI((x) => x + 1);
  };

  const tap = (id, e) => {
    if (busy || r.special) return;
    playClick();
    if (id !== r.id) {
      setGlow(id);
      const p = PARTS[id];
      api.miss(`그곳은 ${josa(p.name, '이에요/예요')}. ${josa(p.name, '은/는')} ${p.does}.`);
      later(() => setGlow(null), 700);
      return;
    }
    setBusy(true);
    setFound((f) => (f.includes(id) ? f : [...f, id]));
    const p = PARTS[id];
    api.hit(e.currentTarget, `${p.icon} ${p.name}! ${p.does}.`);
    later(next, 1300);
  };

  const pickSpecial = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== SPECIAL.right) {
      setBad((b) => [...b, o]);
      api.miss('달리고 나서 가슴에 손을 얹어 보면 알 수 있어요!');
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, SPECIAL.why);
    later(next, 1800);
  };

  const p = r.special ? null : PARTS[r.id];

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-slate-900 via-sky-950 to-slate-900">
      <Prompt sub={r.special ? '심장 탐구 보너스' : r.view === 'body' ? '🔦 몸속 어디에 있을까요? 눌러요!' : '😀 얼굴의 어디로 느낄까요? 눌러요!'}>
        {r.special ? SPECIAL.title : r.view === 'body' ? `"${p.does}" — 어디일까요?` : `${p.does} — 어디로?`}
      </Prompt>
      <div className="relative flex-1 min-h-0 py-1">
        <motion.div
          className="absolute inset-x-0 h-1 bg-cyan-300/60 shadow-[0_0_12px_#67e8f9] pointer-events-none z-10"
          animate={{ top: ['0%', '100%', '0%'] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />
        {r.special ? (
          <div className="h-full flex items-center justify-center">
            <motion.span animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 0.45, repeat: Infinity }} className="text-8xl">
              ❤️
            </motion.span>
          </div>
        ) : r.view === 'body' ? (
          <BodyView found={found} onTap={tap} glow={glow} />
        ) : (
          <FaceView found={found} onTap={tap} glow={glow} />
        )}
      </div>
      {r.special && <OptionGrid opts={spOpts} bad={bad} onPick={pickSpecial} />}
    </div>
  );
}

export const game = {
  hero: '🔦',
  story: '엑스레이 카메라를 켜요! 설명을 듣고 그 일을 하는 몸의 기관과 감각 기관이 어디 있는지 찾아 눌러요.',
  howTo: [
    ['📋', '하는 일을 읽어요'],
    ['🔦', '몸에서 그곳을 눌러요'],
    ['😀', '얼굴의 감각 기관도!'],
  ],
  goal: 12,
  Game: XrayGame,
};

export default function XrayBody(props) {
  return <ArcadeShell {...props} game={game} />;
}
