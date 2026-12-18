import React, { useState, useEffect } from 'react';
import { Sparkles, Volume2, VolumeX, Lightbulb } from 'lucide-react';
import pkg from '../../package.json';

const APP_VERSION = `v${pkg.version}`;

interface ReefHeaderProps {
  levelNumber: number;
  packName?: string;
  subtitle?: string;
  score: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenLevelSelect?: () => void;
  onHint?: () => void;
}

export const ReefHeader: React.FC<ReefHeaderProps> = ({
  levelNumber,
  packName = 'LIVE',
  subtitle = '192,960 Words Loaded',
  score,
  soundEnabled,
  onToggleSound,
  onOpenLevelSelect,
  onHint
}) => {
  const [showVersion, setShowVersion] = useState(false);

  useEffect(() => {
    if (!showVersion) return;
    const timer = setTimeout(() => setShowVersion(false), 3500);
    return () => clearTimeout(timer);
  }, [showVersion]);

  return (
    <header className="w-full shrink-0 px-3 xs:px-4 pt-2.5 pb-1 flex items-center justify-between select-none">
      {/* Left: Round Level Number Badge + Title & Subtitle */}
      <div className="flex items-center gap-2 xs:gap-2.5 relative">
        <button
          onClick={onOpenLevelSelect}
          title="Endless Run & New Game"
          className={`w-9 h-9 xs:w-10 xs:h-10 rounded-full bg-[#fbb01b] hover:brightness-105 text-slate-950 font-black flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer shrink-0 font-display ${
            levelNumber >= 100 ? 'text-xs xs:text-sm' : 'text-lg xs:text-xl'
          }`}
        >
          {levelNumber}
        </button>

        <div className="flex flex-col justify-center leading-none min-w-0 relative">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowVersion((prev) => !prev)}
              title="Show EmmerWord version"
              className="text-sm xs:text-lg sm:text-xl font-black tracking-tight text-white font-display hover:text-amber-300 active:scale-95 transition-all cursor-pointer text-left"
            >
              EmmerWord
            </button>
            <span className="px-1.5 xs:px-2 py-0.5 rounded-full bg-[#ff0055] text-white text-[9px] xs:text-[10px] font-black tracking-wider uppercase shadow-xs shrink-0">
              {packName}
            </span>
          </div>
          <span className="text-cyan-200 text-[10px] xs:text-xs font-semibold mt-1 truncate">
            {subtitle}
          </span>

          {showVersion && (
            <button
              type="button"
              onClick={() => setShowVersion(false)}
              className="absolute top-full left-0 mt-1.5 z-50 px-2.5 py-1 rounded-lg bg-[#032a48]/95 border border-amber-400/50 text-amber-200 text-[11px] font-bold shadow-xl backdrop-blur-md whitespace-nowrap cursor-pointer"
            >
              EmmerWord <span className="font-mono text-white">{APP_VERSION}</span>
            </button>
          )}
        </div>
      </div>

      {/* Right: Points Capsule + Hint Button + Circular Sound Button */}
      <div className="flex items-center gap-1 xs:gap-2 shrink-0">
        <div className="flex items-center gap-1 px-2 xs:px-3 py-1.5 rounded-full bg-[#032a48]/90 border border-sky-400/30 text-amber-300 font-extrabold text-[11px] xs:text-xs shadow-xs font-mono">
          <Sparkles className="w-3 h-3 xs:w-3.5 xs:h-3.5 text-amber-400 animate-pulse" />
          <span>{score} PTS</span>
        </div>

        {onHint && (
          <button
            onClick={onHint}
            title="Reveal Clue / Hint"
            className="w-8 h-8 xs:w-9 xs:h-9 rounded-full bg-[#f59e0b] hover:bg-amber-400 text-slate-950 flex items-center justify-center hover:brightness-110 active:scale-95 transition-all shadow-xs cursor-pointer"
          >
            <Lightbulb className="w-4 h-4 text-slate-950" />
          </button>
        )}

        <button
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
          className="w-8 h-8 xs:w-9 xs:h-9 rounded-full bg-[#032a48]/90 border border-sky-400/30 text-white flex items-center justify-center hover:bg-sky-900/60 active:scale-95 transition-all shadow-xs cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-sky-200" />
          ) : (
            <VolumeX className="w-4 h-4 text-slate-400" />
          )}
        </button>
      </div>
    </header>
  );
};
