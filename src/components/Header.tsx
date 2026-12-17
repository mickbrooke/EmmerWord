import React from 'react';
import { Sparkles, Volume2, VolumeX, HelpCircle } from 'lucide-react';

interface HeaderProps {
  boardNumber?: number;
  packName?: string;
  themeName?: string;
  score?: number;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onOpenHowToPlay?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  boardNumber = 1,
  packName = 'REEF',
  themeName = 'Ocean Tide',
  score = 0,
  soundEnabled = true,
  onToggleSound,
  onOpenHowToPlay
}) => {
  return (
    <header className="w-full shrink-0 px-3 sm:px-6 py-1.5 xs:py-2 select-none border-b border-black/10 dark:border-white/10 backdrop-blur-md">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
        {/* Left: Round Badge + Brand + Pill Tag + Subtitle */}
        <div className="flex items-center gap-2 xs:gap-2.5">
          <div className="w-7 h-7 xs:w-8 xs:h-8 rounded-full bg-amber-400 text-slate-950 font-black text-sm xs:text-base flex items-center justify-center shadow-xs shrink-0 font-display">
            {boardNumber}
          </div>

          <div className="flex flex-col justify-center leading-none">
            <div className="flex items-center gap-1.5">
              <span className="text-sm xs:text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white font-display">
                QuadraWord
              </span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#ff3366] text-white text-[9px] font-black tracking-wider uppercase shadow-xs">
                {packName}
              </span>
            </div>
            <span className="text-[10px] xs:text-[11px] text-cyan-600 dark:text-cyan-300 font-semibold mt-0.5">
              {themeName}
            </span>
          </div>
        </div>

        {/* Right: Points Capsule + Sound + Help */}
        <div className="flex items-center gap-1.5 xs:gap-2 shrink-0">
          <div className="flex items-center gap-1 px-2.5 xs:px-3 py-1 rounded-full bg-sky-950/60 dark:bg-[#032a48]/90 border border-sky-500/30 text-amber-500 dark:text-amber-300 font-extrabold text-[11px] xs:text-xs font-mono shadow-xs">
            <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
            <span>{score} PTS</span>
          </div>

          {onToggleSound && (
            <button
              onClick={onToggleSound}
              title={soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
              className="w-7 h-7 xs:w-8 xs:h-8 rounded-full bg-slate-100 dark:bg-[#032a48]/90 border border-black/10 dark:border-sky-400/30 text-slate-700 dark:text-white flex items-center justify-center hover:bg-slate-200 dark:hover:bg-sky-900/60 active:scale-95 transition-all shadow-xs cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-sky-500 dark:text-sky-200" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>
          )}

          {onOpenHowToPlay && (
            <button
              onClick={onOpenHowToPlay}
              title="How to Play Rules"
              className="w-7 h-7 xs:w-8 xs:h-8 rounded-full bg-slate-100 dark:bg-[#032a48]/90 border border-black/10 dark:border-sky-400/30 text-slate-700 dark:text-white flex items-center justify-center hover:bg-slate-200 dark:hover:bg-sky-900/60 active:scale-95 transition-all shadow-xs cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-blue-500 dark:text-blue-300" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
