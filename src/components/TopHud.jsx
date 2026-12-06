import {
  ArrowLeft,
  BookOpen,
  Coins,
  MessageCircleMore,
  Shield,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAcademyStore } from '../store/useAcademyStore';
import { playClick } from '../utils/sound';
import { isSpeechSupported, speak, stopSpeaking } from '../utils/speech';

const speechOk = isSpeechSupported();

export default function TopHud({
  backLabel = null,
  onBack,
  onOpenCollection,
  centerSlot = null,
}) {
  const coins = useAcademyStore((s) => s.coins);
  const stars = useAcademyStore((s) => s.stars);
  const soundEnabled = useAcademyStore((s) => s.soundEnabled);
  const toggleSound = useAcademyStore((s) => s.toggleSound);
  const voiceEnabled = useAcademyStore((s) => s.voiceEnabled);
  const toggleVoice = useAcademyStore((s) => s.toggleVoice);

  return (
    <header className="relative z-20 h-[76px] shrink-0 w-full px-4 md:px-6 flex items-center justify-between gap-3 bg-gradient-to-b from-slate-950/35 to-transparent">
      {/* Left: Back button or Hero Academy glossy badge */}
      <div className="flex items-center gap-2.5 min-w-0">
        {backLabel ? (
          <button
            type="button"
            onClick={() => {
              playClick();
              onBack?.();
            }}
            className="mario-btn min-w-[56px] min-h-[56px] px-4 rounded-2xl bg-[#FFFDF5] hover:bg-amber-50 flex items-center gap-2 text-slate-900 font-black cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-[#E52521] stroke-[3]" />
            <span className="font-game text-base">{backLabel}</span>
          </button>
        ) : (
          <div className="hud-pill rounded-2xl bg-[#FFFDF5]/95 px-3.5 py-1.5 flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-b from-[#FF4642] to-[#E52521] border-[2.5px] border-slate-900 shadow-[0_2px_0_#0f172a] flex items-center justify-center">
              <Shield className="w-5 h-5 text-[#FBD000] fill-[#FBD000]" />
            </div>
            <div className="leading-tight pr-1">
              <div className="font-game text-lg md:text-xl text-slate-950">
                히어로 아카데미
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Center: Optional slot */}
      {centerSlot ? (
        <div className="flex items-center justify-center min-w-0">{centerSlot}</div>
      ) : (
        <div />
      )}

      {/* Right: Coins, Stars, Collection, Sound */}
      <div className="flex items-center gap-2.5">
        <div className="hud-pill h-12 px-3.5 rounded-2xl bg-[#FFFDF5]/95 flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-gradient-to-b from-yellow-300 to-amber-500 border-2 border-slate-900 flex items-center justify-center">
            <Coins className="w-4 h-4 text-slate-950" />
          </div>
          <span className="font-game text-lg text-slate-950 tabular-nums">{coins}</span>
        </div>

        <div className="hud-pill h-12 px-3.5 rounded-2xl bg-[#FFFDF5]/95 flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-gradient-to-b from-sky-300 to-blue-500 border-2 border-slate-900 flex items-center justify-center">
            <Star className="w-4 h-4 text-[#FBD000] fill-[#FBD000]" />
          </div>
          <span className="font-game text-lg text-slate-950 tabular-nums">{stars}</span>
        </div>

        {onOpenCollection && (
          <button
            type="button"
            onClick={() => {
              playClick();
              onOpenCollection();
            }}
            className="mario-btn min-w-[56px] min-h-[56px] px-4 rounded-2xl bg-gradient-to-b from-[#FFE14D] to-[#FBD000] flex items-center gap-2 text-slate-950 font-black cursor-pointer"
          >
            <BookOpen className="w-5 h-5 stroke-[2.5]" />
            <span className="font-game text-base">도감</span>
          </button>
        )}

        {speechOk && (
          <button
            type="button"
            onClick={() => {
              playClick();
              const turningOn = !voiceEnabled;
              toggleVoice();
              if (turningOn) speak('읽어주기를 켰어요!', { force: true });
              else stopSpeaking();
            }}
            aria-label={voiceEnabled ? '읽어주기 끄기' : '읽어주기 켜기'}
            className={`mario-btn min-w-[56px] min-h-[56px] px-3 rounded-2xl flex flex-col items-center justify-center leading-none cursor-pointer ${
              voiceEnabled
                ? 'bg-gradient-to-b from-[#38BDF8] to-[#049CD8] text-white'
                : 'bg-slate-200 text-slate-600'
            }`}
          >
            <MessageCircleMore className="w-5 h-5" />
            <span className="text-[10px] font-black mt-0.5">읽어주기</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            toggleSound();
            setTimeout(() => playClick(), 10);
          }}
          aria-label={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
          className={`mario-btn min-w-[56px] min-h-[56px] rounded-2xl flex items-center justify-center cursor-pointer ${
            soundEnabled
              ? 'bg-gradient-to-b from-[#34D058] to-[#22B14C] text-white'
              : 'bg-slate-200 text-slate-600'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
}
