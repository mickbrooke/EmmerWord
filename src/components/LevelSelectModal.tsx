import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, HelpCircle, Trophy } from 'lucide-react';
import { REEF_LEVELS, ReefLevel } from '../data/reefLevels.ts';

interface LevelSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLevelId: number;
  onSelectLevel: (levelId: number) => void;
  onOpenHowToPlay: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  isOpen,
  onClose,
  currentLevelId,
  onSelectLevel,
  onOpenHowToPlay
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-sm bg-[#032a48] border border-sky-500/40 text-white rounded-2xl shadow-2xl p-5 flex flex-col max-h-[85vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-sky-600/30 shrink-0">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-black font-display text-white">Select Level</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-sky-200 hover:text-white hover:bg-sky-800/40 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Levels Grid */}
          <div className="flex-1 min-h-0 overflow-y-auto py-3 space-y-2 pr-1">
            {REEF_LEVELS.map((lvl: ReefLevel) => {
              const isCurrent = lvl.id === currentLevelId;
              return (
                <button
                  key={lvl.id}
                  onClick={() => {
                    onSelectLevel(lvl.id);
                    onClose();
                  }}
                  className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-amber-500/20 border-amber-400 text-white ring-2 ring-amber-400/30'
                      : 'bg-sky-900/40 border-sky-500/20 text-sky-100 hover:bg-sky-800/40 hover:border-sky-400/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-white/25 shadow-sm">
                      <img
                        src={lvl.backgroundImage}
                        alt={lvl.backgroundAlt}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover ${lvl.backgroundImageClass || ''}`}
                      />
                      <span
                        className={`absolute inset-0 flex items-center justify-center font-black text-sm ${
                          isCurrent
                            ? 'bg-amber-500/45 text-white drop-shadow'
                            : 'bg-slate-950/45 text-white drop-shadow'
                        }`}
                      >
                        {lvl.id}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm leading-tight truncate">{lvl.name}</div>
                      <div className="text-[11px] text-sky-300/80 mt-0.5">
                        {lvl.targetWords.length} words to find
                      </div>
                    </div>
                  </div>
                  {isCurrent && (
                    <span className="text-[10px] uppercase tracking-wider font-extrabold text-amber-400 bg-amber-400/20 px-2 py-0.5 rounded">
                      Current
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer with How To Play */}
          <div className="pt-3 border-t border-sky-600/30 shrink-0 flex items-center justify-between">
            <button
              onClick={() => {
                onClose();
                onOpenHowToPlay();
              }}
              className="flex items-center gap-1.5 text-xs text-sky-200 hover:text-white transition-colors cursor-pointer py-1"
            >
              <HelpCircle className="w-4 h-4 text-amber-400" />
              <span>How To Play Rules</span>
            </button>
            <span className="text-[10px] text-sky-400">EmmerWord · Full History</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
