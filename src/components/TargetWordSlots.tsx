import React from 'react';
import { motion } from 'motion/react';

interface TargetWordSlotsProps {
  targetWords: string[];
  foundWordsSet: Set<string>;
  revealedHints: Record<string, Set<number>>; // map of word -> set of revealed letter indices
  onWordClick?: (word: string) => void;
}

export const TargetWordSlots: React.FC<TargetWordSlotsProps> = ({
  targetWords,
  foundWordsSet,
  revealedHints,
  onWordClick
}) => {
  return (
    <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center py-2 px-2 gap-1.5 xs:gap-2 select-none overflow-hidden">
      {targetWords.map((word) => {
        const isFound = foundWordsSet.has(word);
        const hintsForWord = revealedHints[word] || new Set<number>();

        return (
          <motion.div
            key={word}
            layout
            onClick={() => isFound && onWordClick?.(word)}
            className={`flex items-center justify-center gap-1.5 xs:gap-2 transition-all ${
              isFound ? 'cursor-pointer hover:scale-102' : ''
            }`}
          >
            {word.split('').map((char, index) => {
              const isHinted = hintsForWord.has(index);

              if (isFound) {
                return (
                  <motion.div
                    key={`${word}-${index}`}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 400,
                      damping: 25,
                      delay: index * 0.05
                    }}
                    className="w-10 h-10 xs:w-11 xs:h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#FFFDF7] text-slate-900 shadow-[0_3px_0_#d97706] border border-[#fde68a] flex items-center justify-center font-display font-black text-xl sm:text-2xl"
                  >
                    {char}
                  </motion.div>
                );
              }

              return (
                <div
                  key={`${word}-${index}`}
                  className="w-10 h-10 xs:w-11 xs:h-11 sm:w-12 sm:h-12 rounded-2xl bg-slate-950/55 border-2 border-white/45 shadow-lg backdrop-blur-sm flex items-center justify-center transition-all"
                >
                  {isHinted ? (
                    <span className="font-display font-black text-lg xs:text-xl text-amber-300 drop-shadow-sm animate-pulse">
                      {char}
                    </span>
                  ) : null}
                </div>
              );
            })}
          </motion.div>
        );
      })}
    </div>
  );
};
