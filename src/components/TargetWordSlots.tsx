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
  const count = targetWords.length;
  const maxWordLength = targetWords.reduce((max, w) => Math.max(max, w.length), 3);

  const containerGap =
    count >= 7 ? 'gap-1' : count === 6 ? 'gap-1 xs:gap-1.5' : count <= 4 ? 'gap-2 xs:gap-2.5' : 'gap-1.5 xs:gap-2';

  const rowGap = maxWordLength >= 8 ? 'gap-1 xs:gap-1.5' : 'gap-1.5 xs:gap-2';

  const slotSize =
    maxWordLength >= 9
      ? 'w-7 h-8 xs:w-8 xs:h-9 sm:w-9 sm:h-10 rounded-lg text-sm sm:text-base'
      : maxWordLength === 8 || count >= 7
      ? 'w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10 rounded-xl text-base sm:text-lg'
      : maxWordLength === 7 || count === 6
      ? 'w-9 h-9 xs:w-10 xs:h-10 sm:w-11 sm:h-11 rounded-xl text-lg sm:text-xl'
      : count <= 4
      ? 'w-11 h-11 xs:w-12 xs:h-12 sm:w-13 sm:h-13 rounded-2xl text-xl sm:text-2xl'
      : 'w-10 h-10 xs:w-11 xs:h-11 sm:w-12 sm:h-12 rounded-2xl text-xl sm:text-2xl';

  const hintTextSize =
    maxWordLength >= 9
      ? 'text-xs xs:text-sm'
      : maxWordLength === 8 || count >= 7
      ? 'text-sm xs:text-base'
      : maxWordLength === 7 || count === 6
      ? 'text-base xs:text-lg'
      : 'text-lg xs:text-xl';

  return (
    <div className={`flex-1 min-h-0 w-full flex flex-col items-center justify-center py-1.5 px-2 ${containerGap} select-none overflow-hidden`}>
      {targetWords.map((word) => {
        const isFound = foundWordsSet.has(word);
        const hintsForWord = revealedHints[word] || new Set<number>();

        return (
          <motion.div
            key={word}
            layout
            onClick={() => isFound && onWordClick?.(word)}
            className={`flex items-center justify-center ${rowGap} transition-all ${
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
                    className={`${slotSize} bg-[#FFFDF7] text-slate-900 shadow-[0_3px_0_#d97706] border border-[#fde68a] flex items-center justify-center font-display font-black`}
                  >
                    {char}
                  </motion.div>
                );
              }

              return (
                <div
                  key={`${word}-${index}`}
                  className={`${slotSize} bg-slate-950/55 border-2 border-white/45 shadow-lg backdrop-blur-sm flex items-center justify-center transition-all`}
                >
                  {isHinted ? (
                    <span className={`font-display font-black ${hintTextSize} text-amber-300 drop-shadow-sm animate-pulse`}>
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
