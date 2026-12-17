import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Trophy, ArrowRight, RotateCcw } from 'lucide-react';

interface LevelCompleteModalProps {
  isOpen: boolean;
  levelNumber: number;
  levelName: string;
  score: number;
  bonusCount: number;
  onNextLevel: () => void;
  onReplayLevel: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  isOpen,
  levelNumber,
  levelName,
  score,
  bonusCount,
  onNextLevel,
  onReplayLevel
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 20 }}
          className="w-full max-w-sm bg-gradient-to-b from-[#03365c] to-[#022038] border border-sky-400/40 text-white rounded-3xl shadow-2xl p-6 text-center flex flex-col items-center"
        >
          {/* Animated Stars */}
          <div className="flex items-center gap-2 mb-3">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2 + i * 0.15, type: 'spring', stiffness: 350 }}
              >
                <Star
                  className={`w-9 h-9 fill-amber-400 text-amber-500 drop-shadow-[0_2px_8px_rgba(251,191,36,0.6)] ${
                    i === 1 ? 'w-11 h-11 -translate-y-1' : ''
                  }`}
                />
              </motion.div>
            ))}
          </div>

          <span className="text-cyan-300 font-bold uppercase tracking-widest text-xs mb-1">
            Level {levelNumber} Cleared!
          </span>

          <h2 className="text-2xl font-black font-display text-white mb-4">
            {levelName}
          </h2>

          {/* Stats Box */}
          <div className="w-full bg-sky-950/60 border border-sky-500/30 rounded-2xl p-4 mb-5 flex items-center justify-around">
            <div className="flex flex-col items-center">
              <span className="text-xs text-sky-200">Total Score</span>
              <span className="text-xl font-black text-amber-400 font-mono">
                {score}
              </span>
            </div>
            <div className="h-8 w-px bg-sky-600/30" />
            <div className="flex flex-col items-center">
              <span className="text-xs text-sky-200">Bonus Words</span>
              <span className="text-xl font-black text-emerald-400 font-mono">
                +{bonusCount}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2.5 w-full">
            <button
              onClick={onNextLevel}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black text-sm shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Next Level</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>

            <button
              onClick={onReplayLevel}
              className="w-full py-2.5 px-4 rounded-xl bg-sky-900/40 hover:bg-sky-800/50 text-sky-200 hover:text-white font-semibold text-xs border border-sky-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay Level</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
