import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Award } from 'lucide-react';
import { FoundWordEntry } from '../types.ts';

interface BonusWordsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bonusWords: FoundWordEntry[];
}

export const BonusWordsModal: React.FC<BonusWordsModalProps> = ({
  isOpen,
  onClose,
  bonusWords
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="w-full max-w-sm bg-[#032a48] border border-sky-500/40 text-white rounded-2xl shadow-2xl p-5 flex flex-col max-h-[80vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-sky-600/30 shrink-0">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-black font-display text-white">Bonus Words</h2>
              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-bold text-xs">
                {bonusWords.length}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-sky-200 hover:text-white hover:bg-sky-800/40 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-xs text-sky-200/80 my-2.5 shrink-0">
            Extra valid Emmerdale words swiped from your letter tiles earn +50 bonus points each!
          </p>

          {/* List of Bonus Words */}
          <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
            {bonusWords.length === 0 ? (
              <div className="text-center py-8 text-sky-300/60 text-xs flex flex-col items-center">
                <Sparkles className="w-6 h-6 text-amber-400/50 mb-2" />
                <span>No bonus words found yet.</span>
                <span className="mt-1">Swipe any extra Emmerdale word on the grid to earn bonus points!</span>
              </div>
            ) : (
              bonusWords.map((entry) => (
                <div
                  key={entry.word}
                  className="p-2.5 rounded-xl bg-sky-900/50 border border-sky-500/20 flex items-center justify-between"
                >
                  <div className="min-w-0">
                    <span className="font-display font-black text-sm tracking-wide text-white">
                      {entry.word}
                    </span>
                    {entry.definition && (
                      <p className="text-[10px] text-sky-200/70 truncate max-w-[200px]">
                        {entry.definition}
                      </p>
                    )}
                  </div>
                  <span className="text-xs font-bold text-amber-400 font-mono shrink-0 ml-2">
                    +{entry.points} pts
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
