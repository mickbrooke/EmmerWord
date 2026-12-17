import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Eye,
  BookOpen,
  Sparkles,
  Award,
  Zap,
  Star,
  HelpCircle
} from 'lucide-react';
import { FoundWordEntry, SolvableWord } from '../types.ts';

interface WordListPanelProps {
  foundWords: FoundWordEntry[];
  solvableWords: SolvableWord[];
  onSelectWordForReplay: (path: number[]) => void;
  onOpenDefinition: (word: string, def?: string, breakdown?: FoundWordEntry['scoreBreakdown']) => void;
  activeReplayPath: number[] | null;
  score: number;
}

export const WordListPanel: React.FC<WordListPanelProps> = ({
  foundWords,
  solvableWords,
  onSelectWordForReplay,
  onOpenDefinition,
  activeReplayPath,
  score
}) => {
  const [showScoringGuide, setShowScoringGuide] = useState<boolean>(false);

  // Map of discovered words by word string
  const foundMap = useMemo(() => {
    return new Map(foundWords.map(f => [f.word, f]));
  }, [foundWords]);

  // Unified list of all target words on this board, combining pre-indexed solvableWords with any discovered valid words
  const allTargetWords = useMemo(() => {
    const list = [...solvableWords];
    const existing = new Set(solvableWords.map(w => w.word));
    for (const f of foundWords) {
      if (!existing.has(f.word)) {
        list.push({
          word: f.word,
          paths: [f.path],
          definition: f.definition,
          estimatedPoints: f.points,
        });
      }
    }
    // Keep sorted by word length descending, then alphabetical
    return list.sort((a, b) => b.word.length - a.word.length || a.word.localeCompare(b.word));
  }, [solvableWords, foundWords]);

  const totalPossible = allTargetWords.length;
  const foundCount = foundWords.length;
  const progressPercent = totalPossible > 0 ? Math.round((foundCount / totalPossible) * 100) : 0;



  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl border border-black/10 dark:border-white/10 shadow-sm overflow-hidden">
      {/* Panel Header & Metrics */}
      <div className="px-2.5 py-1.5 sm:px-4 sm:py-3 border-b border-black/10 dark:border-white/10 bg-slate-50/50 dark:bg-slate-850/50 shrink-0">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Award className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-amber-500" />
            <h2 className="font-display font-bold text-xs sm:text-base md:text-lg text-slate-900 dark:text-white">
              Words Discovered
            </h2>
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono-nums">
              ({foundCount}/{totalPossible})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowScoringGuide(prev => !prev)}
              title="View Scoring Rules & Bonus System"
              className="p-0.5 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>
            <div className="flex items-center gap-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono-nums">
              <span className="font-bold text-amber-600 dark:text-amber-400 text-xs sm:text-sm">
                {score}
              </span>
              <span>pts</span>
            </div>
          </div>
        </div>

        {/* Progress Bar & Counter */}
        <div className="w-full h-1 sm:h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${Math.min(100, progressPercent)}%` }}
          />
        </div>

        {/* Scoring Guide Dropdown */}
        <AnimatePresence>
          {showScoringGuide && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-2 pt-2 border-t border-black/5 dark:border-white/5 text-xs"
            >
              <div className="p-2 sm:p-3 bg-amber-500/10 dark:bg-amber-950/30 rounded-lg sm:rounded-xl border border-amber-500/20 space-y-1.5">
                <div className="flex items-center justify-between font-bold text-amber-800 dark:text-amber-300 text-[11px]">
                  <span>QuadraWord Scoring System</span>
                  <span className="text-[9px] uppercase tracking-wide">Common Words (4-16 L)</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[10px] text-slate-600 dark:text-slate-300">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">Word Length:</span>
                    <p>4L = 100 base pts, up to 6,500 pts for 16L swipe!</p>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">Rare Letters:</span>
                    <p>Q, Z (+40) · J, X (+30) · K (+20) · V, W, Y (+15)</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Words List Container with Placeholders */}
      <div className="flex-1 min-h-0 overflow-y-auto p-1.5 sm:p-3 space-y-1 sm:space-y-1.5">
        {allTargetWords.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-6 px-4 text-slate-400">
            <Sparkles className="w-6 h-6 text-amber-400/60 mb-1.5" />
            <p className="font-semibold text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              No words on this board
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {allTargetWords.map((target) => {
              const foundEntry = foundMap.get(target.word);
              const isFound = Boolean(foundEntry);

              // Helper for dynamic responsive tile dimensions so all letters fit
              const getTileSize = (len: number) => {
                if (len <= 4) return 'w-5.5 h-6.5 text-xs sm:w-6.5 sm:h-7.5';
                if (len <= 6) return 'w-4.5 h-5.5 text-[10px] sm:w-5.5 sm:h-6.5';
                if (len <= 8) return 'w-4 h-5 text-[9px] sm:w-5 sm:h-6';
                if (len <= 10) return 'w-3.5 h-4.5 text-[8px] sm:w-4.5 sm:h-5.5';
                return 'w-3 h-4 text-[7px] sm:w-4 sm:h-5';
              };

              const getMysteryTileSize = (len: number) => {
                if (len <= 4) return 'w-5.5 h-6.5 text-[10px] sm:w-6.5 sm:h-7.5 sm:text-xs';
                if (len <= 6) return 'w-4.5 h-5.5 text-[9px] sm:w-5.5 sm:h-6.5 sm:text-[10px]';
                if (len <= 8) return 'w-4 h-5 text-[8px] sm:w-5 sm:h-6 sm:text-[9px]';
                if (len <= 10) return 'w-3.5 h-4.5 text-[7px] sm:w-4.5 sm:h-5.5 sm:text-[8px]';
                return 'w-3 h-4 text-[6px] sm:w-4 sm:h-5 sm:text-[7px]';
              };

              // 1. Discovered / Found Word: Fills into tile-shaped placeholders matching main grid!
              if (isFound && foundEntry) {
                const isSelectedForReplay =
                  activeReplayPath &&
                  activeReplayPath.length === foundEntry.path.length &&
                  activeReplayPath.every((val, i) => val === foundEntry.path[i]);

                const b = foundEntry.scoreBreakdown;

                return (
                  <motion.div
                    key={target.word}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                    className={`flex items-center justify-between p-1.5 sm:p-2 rounded-lg sm:rounded-xl border transition-all gap-1.5 sm:gap-2 ${
                      isSelectedForReplay
                        ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-400 dark:border-blue-500 shadow-xs'
                        : 'bg-emerald-500/[0.04] dark:bg-emerald-500/[0.07] border-emerald-500/25 hover:border-emerald-500/40'
                    }`}
                  >
                    {/* Left: Checkmark + Length badge + Whole Word Letter Tiles */}
                    <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      
                      {/* Length badge */}
                      <span className="text-[9px] sm:text-[10px] font-bold px-1 sm:px-1.5 py-0.2 sm:py-0.5 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded font-mono shrink-0">
                        {foundEntry.word.length}L
                      </span>

                      {/* Letter Tiles matching the main grid characters - WHOLE WORD VISIBLE */}
                      <div className="flex items-center gap-0.5 sm:gap-1 py-0.5 shrink-0">
                        {foundEntry.word.split('').map((char, charIdx) => (
                          <div
                            key={charIdx}
                            className={`${getTileSize(foundEntry.word.length)} rounded font-display font-extrabold flex items-center justify-center shrink-0 select-none border transition-all ${
                              isSelectedForReplay
                                ? 'bg-blue-500 text-white border-blue-600 scale-102 shadow-xs'
                                : 'bg-[#FFFDF7] text-slate-900 shadow-[0_2px_0_#d97706] border-[#fde68a]'
                            }`}
                          >
                            {char}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right: Points badge & bonuses & actions */}
                    <div className="flex items-center gap-1 sm:gap-2 shrink-0 ml-auto">
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-[11px] sm:text-xs font-bold text-amber-600 dark:text-amber-400 font-mono-nums">
                          +{foundEntry.points}
                        </span>

                        {b && b.rareLetterBonus > 0 && (
                          <span className="hidden sm:inline-flex items-center gap-0.5 text-[8px] sm:text-[9px] font-bold px-1 py-0.2 bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 rounded">
                            <Star className="w-2 h-2" />
                            +{b.rareLetterBonus}
                          </span>
                        )}

                        {b && b.speedBonus > 0 && (
                          <span className="hidden sm:inline-flex items-center gap-0.5 text-[8px] sm:text-[9px] font-bold px-1 py-0.2 bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 rounded">
                            <Zap className="w-2 h-2" />
                            +{b.speedBonus}
                          </span>
                        )}
                      </div>

                      {/* Actions: Show Path on Board & View Definition */}
                      <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
                        <button
                          onClick={() => onSelectWordForReplay(foundEntry.path)}
                          title="Highlight word path on the grid"
                          className={`p-1 sm:p-1.5 rounded-md sm:rounded-lg text-xs transition-colors cursor-pointer ${
                            isSelectedForReplay
                              ? 'bg-blue-500 text-white'
                              : 'text-slate-500 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white'
                          }`}
                        >
                          <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        </button>
                        <button
                          onClick={() => onOpenDefinition(foundEntry.word, foundEntry.definition, foundEntry.scoreBreakdown)}
                          title="Word Definition & Point Breakdown"
                          className="p-1 sm:p-1.5 rounded-md sm:rounded-lg text-xs text-slate-500 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          <BookOpen className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              }

              // 2. Unfound Word: Tile-shaped placeholders matching main grid character tiles!
              return (
                <motion.div
                  key={target.word}
                  layout
                  className="flex items-center justify-between p-1.5 sm:p-2 rounded-lg sm:rounded-xl border border-dashed border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] text-slate-400 gap-1.5 sm:gap-2"
                >
                  <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
                    <div className="w-3.5 h-3.5 rounded-full border border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center shrink-0">
                      <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                    </div>

                    <span className="text-[9px] sm:text-[10px] font-bold px-1 sm:px-1.5 py-0.2 sm:py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded font-mono shrink-0">
                      {target.word.length}L
                    </span>

                    {/* Mystery tile placeholders - WHOLE WORD LENGTH VISIBLE */}
                    <div
                      className="flex items-center gap-0.5 sm:gap-1 py-0.5 shrink-0"
                      aria-label={`${target.word.length} letters mystery tiles`}
                    >
                      {Array.from({ length: target.word.length }).map((_, slotIdx) => (
                        <div
                          key={slotIdx}
                          className={`${getMysteryTileSize(target.word.length)} rounded border border-sky-400/40 bg-sky-900/35 shadow-inner backdrop-blur-2xs flex items-center justify-center shrink-0 select-none`}
                        >
                          <span className="font-bold text-sky-300/40 select-none text-[8px] sm:text-[9px]">
                            ·
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <span className="text-[10px] sm:text-xs font-mono font-medium text-slate-400 dark:text-slate-500 shrink-0 ml-auto">
                    ~{target.estimatedPoints || 100} pts
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

    </div>
  );
};
