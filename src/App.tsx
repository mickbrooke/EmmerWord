/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useMemo, useRef } from 'react';
import { ReefHeader } from './components/ReefHeader.tsx';
import { TargetWordSlots } from './components/TargetWordSlots.tsx';
import { ReefDock, DockTile } from './components/ReefDock.tsx';
import { BonusWordsModal } from './components/BonusWordsModal.tsx';
import { LevelCompleteModal } from './components/LevelCompleteModal.tsx';
import { LevelSelectModal } from './components/LevelSelectModal.tsx';
import { HowToPlayModal } from './components/HowToPlayModal.tsx';
import { WordDetailModal } from './components/WordDetailModal.tsx';
import { generateEndlessLevel, getRemainingTileUsage, ReefLevel } from './data/reefLevels.ts';
import { validateWordSubmission, getWordDefinition, DICTIONARY_WORD_COUNT } from './data/dictionary.ts';
import { calculateWordScore } from './utils/scoring.ts';
import { soundEffects } from './utils/audio.ts';
import { fireWordConfetti, fireMilestoneConfetti } from './utils/confetti.ts';
import { FoundWordEntry, ScoreBreakdown } from './types.ts';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Endless randomized run: generates a brand-new randomized puzzle on every run & level
  const [runNumber, setRunNumber] = useState<number>(1);
  const [runLevels, setRunLevels] = useState<ReefLevel[]>(() => [generateEndlessLevel(1)]);
  const [levelId, setLevelId] = useState<number>(1);
  const [completedLevelIds, setCompletedLevelIds] = useState<Set<number>>(() => new Set());

  // Track recently used Emmerdale target words so each run explores the entire dictionary before cycling
  const recentWordsRef = useRef<Set<string>>(new Set(runLevels[0]?.targetWords ?? []));

  const currentLevel: ReefLevel = useMemo(
    () => runLevels.find((l) => l.id === levelId) ?? runLevels[0],
    [runLevels, levelId]
  );

  // Selected tile IDs forming the current word in the preview tray
  const [selectedTileIds, setSelectedTileIds] = useState<number[]>([]);

  // Discovered target words for this level
  const [foundTargetWords, setFoundTargetWords] = useState<Set<string>>(new Set());

  // Letters currently on the dock — automatically removes any letter not needed by remaining unfound words
  const dockTiles: DockTile[] = useMemo(() => {
    const remainingWords = currentLevel.targetWords.filter(w => !foundTargetWords.has(w));
    const remainingCounts = getRemainingTileUsage(currentLevel.tiles, remainingWords);

    return currentLevel.tiles.map((letter, index) => {
      const remainingCount = remainingCounts[index] ?? 0;
      return {
        id: index,
        letter,
        badge: remainingCount,
        score: currentLevel.tileScores[index] ?? 1,
        isRemoved: remainingCount === 0,
      };
    });
  }, [currentLevel, foundTargetWords]);

  // Discovered bonus words for this level
  const [bonusWords, setBonusWords] = useState<FoundWordEntry[]>([]);

  // Total player score
  const [score, setScore] = useState<number>(0);

  // Hints revealed: map of target word -> set of revealed letter indices
  const [revealedHints, setRevealedHints] = useState<Record<string, Set<number>>>({});

  // Audio preference
  const [soundEnabled, setSoundEnabled] = useState<boolean>(soundEffects.isEnabled());

  // UI Modals
  const [isBonusModalOpen, setIsBonusModalOpen] = useState<boolean>(false);
  const [isLevelCompleteOpen, setIsLevelCompleteOpen] = useState<boolean>(false);
  const [isLevelSelectOpen, setIsLevelSelectOpen] = useState<boolean>(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState<boolean>(false);
  const [activeWordDetail, setActiveWordDetail] = useState<{
    word: string;
    definition?: string;
    scoreBreakdown?: ScoreBreakdown;
  } | null>(null);

  // Toast / feedback message banner
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'bonus' | 'error' } | null>(null);

  // Shake trigger for the preview tray
  const [shakeTray, setShakeTray] = useState<number>(0);

  const showToast = useCallback((text: string, type: 'success' | 'bonus' | 'error') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(prev => (prev?.text === text ? null : prev));
    }, 1800);
  }, []);

  const resetBoardState = useCallback(() => {
    setSelectedTileIds([]);
    setFoundTargetWords(new Set());
    setBonusWords([]);
    setRevealedHints({});
    setIsLevelCompleteOpen(false);
  }, []);

  // Switch to a level already generated in this run
  const loadLevel = useCallback((lvlId: number) => {
    setLevelId(lvlId);
    resetBoardState();
  }, [resetBoardState]);

  // Generate and append a brand-new randomized Emmerdale puzzle for the next level
  const appendAndLoadFreshLevel = useCallback(() => {
    const latest = runLevels[runLevels.length - 1];
    const nextId = (latest?.id ?? 0) + 1;

    if (recentWordsRef.current.size > 260) {
      recentWordsRef.current.clear();
    }

    const freshLevel = generateEndlessLevel(nextId, {
      previousTargetCount: latest?.targetWords.length,
      previousBgImage: latest?.backgroundImage,
      recentWords: recentWordsRef.current,
    });

    for (const w of freshLevel.targetWords) {
      recentWordsRef.current.add(w);
    }

    setRunLevels((prev) => [...prev, freshLevel]);
    setLevelId(nextId);
    resetBoardState();
  }, [runLevels, resetBoardState]);

  // Start a completely fresh randomized run from Level 1
  const handleStartNewRun = useCallback(() => {
    recentWordsRef.current.clear();
    const firstLevel = generateEndlessLevel(1, {
      previousBgImage: currentLevel.backgroundImage,
      recentWords: recentWordsRef.current,
    });
    for (const w of firstLevel.targetWords) {
      recentWordsRef.current.add(w);
    }

    setRunNumber((prev) => prev + 1);
    setRunLevels([firstLevel]);
    setCompletedLevelIds(new Set());
    setLevelId(1);
    setScore(0);
    resetBoardState();
    showToast('New randomized Emmerdale run started!', 'success');
  }, [currentLevel.backgroundImage, resetBoardState, showToast]);

  // The active word currently in the preview tray
  const currentWord = useMemo(() => {
    const tileMap = new Map(dockTiles.map(t => [t.id, t.letter]));
    return selectedTileIds.map(id => tileMap.get(id) || '').join('');
  }, [dockTiles, selectedTileIds]);

  // Swipe & Let Go Action: Evaluates the swiped word immediately on release
  const handleSwipeComplete = useCallback((ids: number[]) => {
    if (ids.length < 3) {
      setSelectedTileIds([]);
      return;
    }

    const tileMap = new Map(dockTiles.map(t => [t.id, t.letter]));
    const word = ids.map(id => tileMap.get(id) || '').join('').toUpperCase().trim();

    // Check if it is a Target Word
    const isTarget = currentLevel.targetWords.includes(word);

    if (isTarget) {
      if (foundTargetWords.has(word)) {
        soundEffects.playAlreadyFound();
        setShakeTray(prev => prev + 1);
        showToast(`"${word}" is already found!`, 'error');
        setSelectedTileIds([]);
        return;
      }

      // Target word discovered!
      const scoreBreakdown = calculateWordScore(word, 0, 1);
      const points = scoreBreakdown.totalPoints;

      const nextFound = new Set(foundTargetWords);
      nextFound.add(word);
      setFoundTargetWords(nextFound);
      setScore(prev => prev + points);
      setSelectedTileIds([]);

      soundEffects.playWordSuccess();
      fireWordConfetti();
      showToast(`+${points} PTS! "${word}" found!`, 'success');

      // Check if all target words are found!
      if (nextFound.size === currentLevel.targetWords.length) {
        setCompletedLevelIds((prev) => new Set(prev).add(currentLevel.id));
        soundEffects.playLevelComplete();
        setTimeout(() => {
          fireMilestoneConfetti();
          setIsLevelCompleteOpen(true);
        }, 500);
      }
      return;
    }

    // Check if it is a Bonus Word (valid Emmerdale full-history word made of current tiles)
    const allFoundWords = new Set([
      ...Array.from(foundTargetWords),
      ...bonusWords.map(b => b.word)
    ]);

    const validation = validateWordSubmission(word, allFoundWords);

    if (validation.isValid) {
      // Bonus word discovered!
      const bonusPoints = 50;
      const scoreBreakdown = calculateWordScore(word, 0, 1);
      const entry: FoundWordEntry = {
        word,
        timestamp: Date.now(),
        points: bonusPoints,
        scoreBreakdown,
        definition: validation.definition || getWordDefinition(word),
        path: [...ids]
      };

      setBonusWords(prev => [entry, ...prev]);
      setScore(prev => prev + bonusPoints);
      setSelectedTileIds([]);

      soundEffects.playBonus();
      showToast(`+50 BONUS PTS! "${word}" added!`, 'bonus');
    } else {
      if (validation.status === 'ALREADY_FOUND') {
        soundEffects.playAlreadyFound();
        showToast(`"${word}" is already in your word list!`, 'error');
      } else {
        soundEffects.playInvalidWord();
        showToast(`"${word}" is not an Emmerdale word`, 'error');
      }
      setShakeTray(prev => prev + 1);
      setSelectedTileIds([]);
    }
  }, [dockTiles, currentLevel.id, currentLevel.targetWords, foundTargetWords, bonusWords, showToast]);

  // Sound toggle
  const handleToggleSound = useCallback(() => {
    const enabled = soundEffects.toggleSound();
    setSoundEnabled(enabled);
  }, []);

  // Reveal a hint letter for an unfound target word
  const handleHint = useCallback(() => {
    const unfoundWords = currentLevel.targetWords.filter(w => !foundTargetWords.has(w));
    if (unfoundWords.length === 0) {
      showToast('All target words found!', 'success');
      return;
    }

    for (const word of unfoundWords) {
      const currentHints = revealedHints[word] || new Set<number>();
      const unrevealedIndices: number[] = [];
      for (let i = 0; i < word.length; i++) {
        if (!currentHints.has(i)) unrevealedIndices.push(i);
      }

      if (unrevealedIndices.length > 0) {
        const randomIdx = unrevealedIndices[Math.floor(Math.random() * unrevealedIndices.length)];
        soundEffects.playHint();
        setRevealedHints(prev => ({
          ...prev,
          [word]: new Set([...(prev[word] || []), randomIdx]),
        }));
        showToast(`Hint revealed for ${word.length}L word!`, 'success');
        return;
      }
    }

    showToast('All hints revealed for remaining words!', 'bonus');
  }, [currentLevel.targetWords, foundTargetWords, revealedHints, showToast]);

  // Click on a found target word to inspect definition
  const handleWordClick = useCallback((word: string) => {
    setActiveWordDetail({
      word,
      definition: getWordDefinition(word),
      scoreBreakdown: calculateWordScore(word, 0, 1)
    });
  }, []);

  // Advance to next level (generates a fresh randomized puzzle whenever reaching a new frontier)
  const handleNextLevel = useCallback(() => {
    const nextId = levelId + 1;
    const existingNext = runLevels.find((l) => l.id === nextId);
    if (existingNext) {
      loadLevel(nextId);
    } else {
      appendAndLoadFreshLevel();
    }
  }, [levelId, runLevels, loadLevel, appendAndLoadFreshLevel]);

  // Replay current level
  const handleReplayLevel = useCallback(() => {
    loadLevel(levelId);
  }, [levelId, loadLevel]);

  return (
    <div className="h-[100dvh] max-h-[100dvh] w-full flex flex-col justify-between overflow-hidden bg-[#01355e] text-white relative font-body select-none">
      {/* Dynamic Per-Level Emmerdale Scenic Background with Smooth Crossfade */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={`bg-run-${runNumber}-level-${currentLevel.id}`}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <img
              src={currentLevel.backgroundImage}
              alt={currentLevel.backgroundAlt}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover object-center ${currentLevel.backgroundImageClass || ''}`}
            />
            {/* Readability Scrim preserving Emmerdale scenery while keeping HUD & slots crisp */}
            <div
              className={`absolute inset-0 bg-gradient-to-b ${currentLevel.backgroundOverlayClass}`}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Top Header: Round Level Badge | EmmerWord DALES | Emmerdale Words Loaded | PTS | Hint | Sound */}
      <div className="relative z-10 w-full shrink-0">
        <ReefHeader
          levelNumber={currentLevel.id}
          packName="DALES"
          subtitle={`${DICTIONARY_WORD_COUNT} Emmerdale Words`}
          score={score}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onOpenLevelSelect={() => setIsLevelSelectOpen(true)}
          onHint={handleHint}
        />

        {/* Sub-header Bar: WORDS TO FIND: 0/5 · Level Name | Bonus: 0 */}
        <div className="w-full max-w-md mx-auto px-4 py-1 flex items-center justify-between gap-2 text-xs font-bold shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="tracking-wider uppercase text-white font-display text-[11px] xs:text-xs shrink-0">
              WORDS TO FIND: {foundTargetWords.size}/{currentLevel.targetWords.length}
            </span>
            <span className="text-sky-300/60 shrink-0">·</span>
            <span className="text-cyan-200 text-[11px] xs:text-xs font-semibold truncate">
              {currentLevel.name}
            </span>
          </div>
          <button
            onClick={() => setIsBonusModalOpen(true)}
            className="px-3 py-0.5 rounded-full bg-[#f59e0b] hover:bg-amber-400 text-slate-950 font-black text-[11px] xs:text-xs shadow-xs active:scale-95 transition-all cursor-pointer flex items-center gap-1 shrink-0"
            title="View discovered Emmerdale bonus words"
          >
            <span>Bonus:</span>
            <span>{bonusWords.length}</span>
          </button>
        </div>
      </div>

      {/* Toast Feedback Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className={`fixed top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full shadow-xl text-xs font-bold border backdrop-blur-md pointer-events-none whitespace-nowrap ${
              toastMessage.type === 'success'
                ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/40'
                : toastMessage.type === 'bonus'
                ? 'bg-amber-950/90 text-amber-200 border-amber-500/40'
                : 'bg-rose-950/90 text-rose-200 border-rose-500/40'
            }`}
          >
            {toastMessage.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Middle Section: Frosted Target Word Slots (3L, 3L, 3L, 3L, 4L) */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center overflow-hidden">
        <TargetWordSlots
          targetWords={currentLevel.targetWords}
          foundWordsSet={foundTargetWords}
          revealedHints={revealedHints}
          onWordClick={handleWordClick}
        />

        {/* Current Word Preview Tray (dark pill capsule above dock) */}
        <motion.div
          key={shakeTray}
          animate={shakeTray > 0 ? { x: [-8, 8, -6, 6, -3, 3, 0] } : {}}
          transition={{ duration: 0.3 }}
          className="w-52 xs:w-60 h-10 px-4 rounded-full bg-[#0a1e36]/90 border border-[#38bdf8]/35 flex items-center justify-center text-white font-extrabold tracking-widest text-lg shadow-xl backdrop-blur-sm mx-auto my-1 shrink-0"
        >
          {currentWord ? (
            <span className="font-display font-black text-xl text-white tracking-widest animate-scaleIn">
              {currentWord}
            </span>
          ) : (
            <div className="w-4 h-4 rounded-full bg-sky-400/20" />
          )}
        </motion.div>
      </div>

      {/* Bottom Dock: Swipe & Release Letter Grid (2 rows of 5 letter tiles, NO send/clear/shuffle buttons) */}
      <div className="relative z-10 w-full shrink-0">
        <ReefDock
          tiles={dockTiles}
          selectedTileIds={selectedTileIds}
          onSwipeChange={setSelectedTileIds}
          onSwipeComplete={handleSwipeComplete}
        />
      </div>

      {/* Modals */}
      <BonusWordsModal
        isOpen={isBonusModalOpen}
        onClose={() => setIsBonusModalOpen(false)}
        bonusWords={bonusWords}
      />

      <LevelCompleteModal
        isOpen={isLevelCompleteOpen}
        levelNumber={currentLevel.id}
        levelName={currentLevel.name}
        score={score}
        bonusCount={bonusWords.length}
        onNextLevel={handleNextLevel}
        onReplayLevel={handleReplayLevel}
      />

      <LevelSelectModal
        isOpen={isLevelSelectOpen}
        onClose={() => setIsLevelSelectOpen(false)}
        levels={runLevels}
        completedLevelIds={completedLevelIds}
        currentLevelId={currentLevel.id}
        onSelectLevel={loadLevel}
        onGenerateNextPuzzle={appendAndLoadFreshLevel}
        onStartNewRun={handleStartNewRun}
        onOpenHowToPlay={() => setIsHowToPlayOpen(true)}
      />

      <HowToPlayModal
        isOpen={isHowToPlayOpen}
        onClose={() => setIsHowToPlayOpen(false)}
      />

      <WordDetailModal
        word={activeWordDetail?.word || null}
        definition={activeWordDetail?.definition}
        scoreBreakdown={activeWordDetail?.scoreBreakdown}
        onClose={() => setActiveWordDetail(null)}
      />
    </div>
  );
}
