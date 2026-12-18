import emmerdaleFarmImg from '../assets/images/emmerdale_farm_1797525300260.jpg';
import woolpackPubImg from '../assets/images/woolpack_pub_1797525300649.jpg';
import dingleCottageImg from '../assets/images/dingle_cottage_1797525301614.jpg';
import homeFarmManorImg from '../assets/images/home_farm_manor_1797525301528.jpg';
import villageMainStreetImg from '../assets/images/village_main_street_1797525301522.jpg';
import yorkshireDalesStormImg from '../assets/images/yorkshire_dales_storm_1797525302229.jpg';
import { EMMERDALE_WORDS } from './emmerdaleWords.ts';

export interface ReefLevel {
  id: number;
  name: string;
  pack: string;
  tiles: string[];
  tileBadges: number[];
  tileScores: number[];
  targetWords: string[];
  backgroundImage: string;
  backgroundAlt: string;
  backgroundOverlayClass: string;
  backgroundImageClass?: string;
}

export interface GenerateLevelOptions {
  previousTargetCount?: number;
  previousBgImage?: string;
  recentWords?: Set<string>;
}

const RARE_SCORE_MAP: Record<string, number> = {
  A: 1, E: 1, I: 1, O: 1, U: 1, N: 1, R: 1, T: 1, L: 1, S: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5, J: 5, X: 5, Q: 5, Z: 5,
};

const TARGET_COUNT_OPTIONS = [3, 4, 5, 6, 7] as const;

// Strictly horizontal & vertical (orthogonal) neighbor lookup for the 2x5 tile dock (indices 0..9)
const ORTHO_NEIGHBORS: readonly (readonly number[])[] = Array.from({ length: 10 }, (_, i) => {
  const r = Math.floor(i / 5);
  const c = i % 5;
  const neighbors: number[] = [];
  if (r > 0) neighbors.push(i - 5);
  if (r < 1) neighbors.push(i + 5);
  if (c > 0) neighbors.push(i - 1);
  if (c < 4) neighbors.push(i + 1);
  return neighbors;
});

const PLAYABLE_WORDS: readonly string[] = EMMERDALE_WORDS.filter(
  (w) => w.length >= 3 && w.length <= 10
);

const HOT_FILL_LETTERS = ['A', 'E', 'R', 'T', 'N', 'S', 'L', 'O', 'I', 'D', 'P', 'M'] as const;

type SceneKey = 'farm' | 'woolpack' | 'dingle' | 'homeFarm' | 'village' | 'storm';

interface ScenePreset {
  key: SceneKey;
  backgroundImage: string;
  variants: {
    alt: string;
    overlayClass: string;
    imageClass?: string;
  }[];
  titles: string[];
  keywords: Set<string>;
}

const SCENE_PRESETS: Record<SceneKey, ScenePreset> = {
  farm: {
    key: 'farm',
    backgroundImage: emmerdaleFarmImg,
    variants: [
      {
        alt: 'Emmerdale Farm stone farmhouse in the Yorkshire Dales at golden morning light',
        overlayClass: 'from-slate-950/65 via-emerald-950/25 to-slate-950/70',
      },
      {
        alt: 'Butlers Farm pastures in cool misty Yorkshire dawn',
        overlayClass: 'from-teal-950/70 via-cyan-950/35 to-slate-950/80',
        imageClass: 'scale-x-[-1] saturate-90 brightness-90',
      },
    ],
    titles: [
      'Emmerdale Farm',
      'Butlers Pastures',
      'Sugden Heartland',
      'Yorkshire Harvest',
      'Dawn Over the Fields',
    ],
    keywords: new Set([
      'FARM', 'SUGDEN', 'ANNIE', 'JACK', 'JOE', 'PEGGY', 'MATT', 'SKILBECK', 'DOLLY',
      'ANDY', 'VICTORIA', 'ROBERT', 'SARAH', 'BUTLERS', 'BARTON', 'MOIRA', 'PETE', 'ROSS',
      'FINN', 'ADAM', 'HOLLY', 'MATTY', 'BARN', 'SHEEP', 'LAMB', 'FLOCK', 'HERD', 'COW',
      'COWS', 'BULL', 'CALF', 'HAY', 'BALE', 'CROP', 'PLOW', 'OAT', 'OATS', 'CORN', 'RYE',
      'TRACTOR', 'MILK', 'FIELD', 'GATE', 'YARD', 'GLOVER', 'NED', 'DAVE', 'WYCHWOOD',
    ]),
  },
  woolpack: {
    key: 'woolpack',
    backgroundImage: woolpackPubImg,
    variants: [
      {
        alt: 'The Woolpack stone village pub glowing warmly at dusk',
        overlayClass: 'from-slate-950/65 via-amber-950/20 to-slate-950/75',
      },
      {
        alt: 'Cosy evening lanterns glowing outside The Woolpack',
        overlayClass: 'from-amber-950/70 via-rose-950/25 to-slate-950/80',
        imageClass: 'scale-x-[-1] saturate-125 brightness-95',
      },
    ],
    titles: [
      'The Woolpack',
      'Last Orders',
      'Woolpack Regulars',
      'Pints & Village Gossip',
      'Behind the Bar',
    ],
    keywords: new Set([
      'WOOLPACK', 'PUB', 'BAR', 'TAP', 'INN', 'PINT', 'ALE', 'BREW', 'KEG', 'PIE', 'STEW',
      'AMOS', 'BREARLY', 'HENRY', 'WILKS', 'SETH', 'BETTY', 'ALAN', 'TURNER', 'DIANE',
      'CHAS', 'CHARITY', 'MARLON', 'TERRY', 'BOB', 'RYAN', 'GAIL', 'WOOL', 'PACK', 'SIEGE',
    ]),
  },
  dingle: {
    key: 'dingle',
    backgroundImage: dingleCottageImg,
    variants: [
      {
        alt: 'Wishing Well stone cottage nestled by Yorkshire woodland at sunset',
        overlayClass: 'from-slate-950/65 via-stone-950/25 to-slate-950/75',
      },
      {
        alt: 'Wishing Well Cottage under deep blue twilight skies',
        overlayClass: 'from-indigo-950/70 via-blue-950/35 to-slate-950/80',
        imageClass: 'scale-x-[-1] hue-rotate-15 brightness-90',
      },
    ],
    titles: [
      'The Dingle Clan',
      'Wishing Well Cottage',
      'The Dingle Code',
      'Dingle Family Court',
      'Scrapyard Shenanigans',
    ],
    keywords: new Set([
      'DINGLE', 'WISHING', 'WELL', 'COTTAGE', 'ZAK', 'LISA', 'NELLIE', 'BUTCH', 'BEN',
      'TINA', 'SAM', 'SAMSON', 'LYDIA', 'CAIN', 'SHADRACH', 'FAITH', 'MANDY', 'DEBBIE',
      'BELLE', 'AARON', 'NOAH', 'ELI', 'GENNIE', 'VINNY', 'NATE', 'CALEB', 'RUBY', 'DEL',
      'MOSES', 'EVE', 'LIV', 'CLAN', 'CODE', 'COURT', 'SCRAP', 'PIG', 'STY', 'COOP', 'ALFIE',
      'PIPER', 'CHIP', 'SCAM', 'HEIST', 'VAN',
    ]),
  },
  homeFarm: {
    key: 'homeFarm',
    backgroundImage: homeFarmManorImg,
    variants: [
      {
        alt: 'Home Farm Georgian stone manor estate in misty blue twilight',
        overlayClass: 'from-slate-950/60 via-sky-950/25 to-slate-950/75',
      },
      {
        alt: 'Golden dusk over Home Farm parkland and the distant Yorkshire Dales',
        overlayClass: 'from-amber-950/65 via-slate-900/30 to-slate-950/80',
        imageClass: 'scale-x-[-1] sepia-[0.2] saturate-125 brightness-95',
      },
    ],
    titles: [
      'Home Farm Estate',
      'The Tate Dynasty',
      'Manor Secrets',
      'High Stakes at Home Farm',
      'Heirs & Rivals',
    ],
    keywords: new Set([
      'HOME', 'MANOR', 'ESTATE', 'TATE', 'FRANK', 'KIM', 'CHRIS', 'ZOE', 'JAMIE', 'JEAN',
      'ANDREA', 'MILLIE', 'GRAHAM', 'FOSTER', 'WHITE', 'CHRISSIE', 'REBECCA', 'LACHLAN',
      'DECLAN', 'MEGAN', 'MACEY', 'WILL', 'DAWN', 'TAYLOR', 'STABLE', 'HORSE', 'PONY',
      'RACE', 'HUNT', 'HEIR', 'WILLS', 'DEED', 'WOOD', 'WOODS', 'HIDE', 'HOP', 'BISTRO',
    ]),
  },
  village: {
    key: 'village',
    backgroundImage: villageMainStreetImg,
    variants: [
      {
        alt: 'Emmerdale village main street with stone bridge and parish church tower',
        overlayClass: 'from-slate-950/70 via-slate-900/30 to-slate-950/75',
      },
      {
        alt: 'Emmerdale Main Street cottages in crisp morning light',
        overlayClass: 'from-sky-950/70 via-blue-950/35 to-slate-950/80',
        imageClass: 'scale-x-[-1] brightness-90 contrast-105',
      },
    ],
    titles: [
      'Main Street',
      'Village Legends',
      'Beckindale Echoes',
      'Emmerdale Vets & Cafe',
      'Parish & Post Office',
    ],
    keywords: new Set([
      'VILLAGE', 'PARISH', 'CHURCH', 'VICAR', 'CAFE', 'SHOP', 'POST', 'VET', 'VETS',
      'SALON', 'GARAGE', 'GRANGE', 'HALL', 'BRIDGE', 'LANE', 'STONE', 'WALL', 'ERIC',
      'POLLARD', 'VAL', 'DAVID', 'EDNA', 'BIRCH', 'PEARL', 'LEN', 'PADDY', 'KIRK', 'RHONA',
      'VANESSA', 'LAUREL', 'ASHLEY', 'THOMAS', 'GABBY', 'ARTHUR', 'VIV', 'VIC', 'WINDSOR',
      'HOPE', 'BRENDA', 'NICOLA', 'RODNEY', 'BERNICE', 'SHARMA', 'JAI', 'PRIYA', 'RISHI',
      'LIAM', 'CHARLES', 'HARRIET', 'TEA', 'CAKE', 'FETE', 'FAIR', 'SHOW', 'VOW', 'WED',
      'TOOTSIE', 'PET', 'DOG', 'HOTTEN', 'OTLEY', 'ESHOLT', 'LEEDS', 'BECKINDALE',
    ]),
  },
  storm: {
    key: 'storm',
    backgroundImage: yorkshireDalesStormImg,
    variants: [
      {
        alt: 'Dramatic Yorkshire Dales moorland hills and dry-stone wall under breaking storm clouds',
        overlayClass: 'from-slate-950/60 via-slate-900/20 to-slate-950/75',
      },
      {
        alt: 'Electric storm gathering over the Yorkshire Dales moors',
        overlayClass: 'from-slate-950/75 via-sky-950/35 to-slate-950/85',
        imageClass: 'scale-x-[-1] contrast-125 saturate-90',
      },
    ],
    titles: [
      'Yorkshire Dales',
      'Super Soap Week',
      'Storm Over the Moors',
      'Dales Drama',
      'Beckindale Cliffhanger',
    ],
    keywords: new Set([
      'STORM', 'CRASH', 'PLANE', 'FIRE', 'FLOOD', 'STUNT', 'FEUD', 'DRAMA', 'SOAP',
      'MOOR', 'MOORS', 'DALE', 'DALES', 'VALE', 'CRAG', 'BECK', 'YORKSHIRE', 'EMMERDALE',
      'KING', 'TOM', 'JIMMY', 'CARL', 'MATTHEW', 'MAX', 'SADIE', 'MEENA', 'CAMERON',
      'PIERCE', 'JAIL', 'COP', 'LAW', 'PLOT', 'LORE', 'ERA', 'AIRE', 'WHARFE', 'ARNCLIFFE',
    ]),
  },
};

const ALL_SCENE_KEYS: readonly SceneKey[] = ['farm', 'woolpack', 'dingle', 'homeFarm', 'village', 'storm'];

function computeTileScores(tiles: string[]): number[] {
  return tiles.map((ch) => RARE_SCORE_MAP[ch.toUpperCase()] ?? 1);
}

function isOrthoAdjacent(i: number, j: number): boolean {
  const r1 = Math.floor(i / 5);
  const c1 = i % 5;
  const r2 = Math.floor(j / 5);
  const c2 = j % 5;
  return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
}

/**
 * Counts how many of the given words have at least one valid horizontal/vertical
 * path passing through each tile index (0..9). Tiles with 0 are not needed for any remaining word.
 */
export function getRemainingTileUsage(tiles: string[], words: string[]): number[] {
  const counts = new Array<number>(tiles.length).fill(0);

  for (const word of words) {
    const usedByWord = new Set<number>();

    const dfs = (pos: number, idx: number, visited: Set<number>, path: number[]) => {
      if (pos === word.length) {
        for (const tileId of path) usedByWord.add(tileId);
        return;
      }
      for (let next = 0; next < tiles.length; next++) {
        if (!visited.has(next) && tiles[next] === word[pos] && isOrthoAdjacent(idx, next)) {
          visited.add(next);
          path.push(next);
          dfs(pos + 1, next, visited, path);
          path.pop();
          visited.delete(next);
        }
      }
    };

    for (let start = 0; start < tiles.length; start++) {
      if (tiles[start] === word[0]) {
        dfs(1, start, new Set([start]), [start]);
      }
    }

    for (const tileId of usedByWord) {
      counts[tileId] += 1;
    }
  }

  return counts;
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function popcount(mask: number): number {
  let count = 0;
  let m = mask;
  while (m > 0) {
    count += m & 1;
    m >>= 1;
  }
  return count;
}

/**
 * Finds a randomized valid strictly-orthogonal path for `word` onto a partially filled 2x5 grid.
 */
function findRandomPlacement(
  grid: (string | null)[],
  word: string,
  requireNewCell: boolean,
  preferOverlap: boolean
): number[] | null {
  const starts = shuffleArray([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const hasExistingLetters = grid.some((c) => c !== null);

  if (hasExistingLetters) {
    starts.sort((a, b) => (grid[b] === word[0] ? 1 : 0) - (grid[a] === word[0] ? 1 : 0));
  }

  let bestPath: number[] | null = null;
  let bestOverlap = -1;
  let visits = 0;

  const dfs = (
    pos: number,
    idx: number,
    visitedMask: number,
    path: number[],
    newCells: number,
    overlapCells: number
  ) => {
    if (++visits > 90) return;
    if (pos === word.length) {
      if ((!requireNewCell || newCells > 0) && overlapCells > bestOverlap) {
        bestOverlap = overlapCells;
        bestPath = [...path];
      }
      return;
    }

    const ch = word[pos];
    const nexts = shuffleArray(ORTHO_NEIGHBORS[idx]);
    if (preferOverlap) {
      nexts.sort((a, b) => (grid[b] === ch ? 1 : 0) - (grid[a] === ch ? 1 : 0));
    }

    for (let k = 0; k < nexts.length; k++) {
      const next = nexts[k];
      if (visitedMask & (1 << next)) continue;
      if (grid[next] !== null && grid[next] !== ch) continue;

      const isNew = grid[next] === null ? 1 : 0;
      const isOverlap = grid[next] === ch ? 1 : 0;
      path.push(next);
      dfs(pos + 1, next, visitedMask | (1 << next), path, newCells + isNew, overlapCells + isOverlap);
      path.pop();

      if (bestPath && (!preferOverlap || bestOverlap >= 2)) return;
    }
  };

  for (let i = 0; i < starts.length; i++) {
    const start = starts[i];
    if (grid[start] !== null && grid[start] !== word[0]) continue;
    const isNew = grid[start] === null ? 1 : 0;
    const isOverlap = grid[start] === word[0] ? 1 : 0;
    dfs(1, start, 1 << start, [start], isNew, isOverlap);
    if (bestPath && (!preferOverlap || bestOverlap >= 2)) return bestPath;
  }

  return bestPath;
}

/**
 * Computes a 10-bit mask of all tiles used by at least one valid strict-orthogonal path for `word`.
 */
function getWordCellMask(tiles: string[], word: string): number {
  let mask = 0;

  const dfs = (pos: number, idx: number, visitedMask: number) => {
    if (pos === word.length) {
      mask |= visitedMask;
      return;
    }
    const ch = word[pos];
    const neighbors = ORTHO_NEIGHBORS[idx];
    for (let k = 0; k < neighbors.length; k++) {
      const next = neighbors[k];
      if (!(visitedMask & (1 << next)) && tiles[next] === ch) {
        dfs(pos + 1, next, visitedMask | (1 << next));
      }
    }
  };

  for (let start = 0; start < 10; start++) {
    if (tiles[start] === word[0]) {
      dfs(1, start, 1 << start);
    }
  }

  return mask;
}

function pickSceneAndTitle(targetWords: string[], previousBgImage?: string) {
  // Score each Emmerdale scene by keyword matches in this puzzle's target words
  const scores = ALL_SCENE_KEYS.map((key) => {
    const preset = SCENE_PRESETS[key];
    let matches = 0;
    for (const word of targetWords) {
      if (preset.keywords.has(word)) matches++;
    }
    const repeatPenalty = preset.backgroundImage === previousBgImage ? -10 : 0;
    return {
      key,
      score: matches * 5 + repeatPenalty + Math.random() * 2,
    };
  });

  scores.sort((a, b) => b.score - a.score);
  const chosenPreset = SCENE_PRESETS[scores[0].key];
  const variant = chosenPreset.variants[Math.floor(Math.random() * chosenPreset.variants.length)];
  const title = chosenPreset.titles[Math.floor(Math.random() * chosenPreset.titles.length)];

  return {
    title,
    backgroundImage: chosenPreset.backgroundImage,
    backgroundAlt: variant.alt,
    backgroundOverlayClass: variant.overlayClass,
    backgroundImageClass: variant.imageClass || '',
  };
}

interface CandidateBoard {
  tiles: string[];
  targetWords: string[];
  coverage: number;
  score: number;
}

function buildPuzzleCandidate(desiredCount: number, recentWords: Set<string>): CandidateBoard | null {
  const highDensity = desiredCount >= 6;
  const maxAttempts = highDensity ? 95 : 50;
  let bestExact: CandidateBoard | null = null;
  let bestFallback: CandidateBoard | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const grid: (string | null)[] = new Array(10).fill(null);

    // Pick an anchor word length suited to the target word count
    const minAnchorLen = highDensity ? 3 : desiredCount <= 4 ? 5 : 4;
    const maxAnchorLen = highDensity ? 5 : desiredCount === 3 ? 9 : 7;

    let anchorPool = PLAYABLE_WORDS.filter(
      (w) => w.length >= minAnchorLen && w.length <= maxAnchorLen && !recentWords.has(w)
    );
    if (anchorPool.length < 10) {
      anchorPool = PLAYABLE_WORDS.filter((w) => w.length >= minAnchorLen && w.length <= maxAnchorLen);
    }

    const anchor = anchorPool[Math.floor(Math.random() * anchorPool.length)];
    const anchorPath = findRandomPlacement(grid, anchor, false, false);
    if (!anchorPath) continue;
    anchorPath.forEach((cell, i) => {
      grid[cell] = anchor[i];
    });

    // Pack additional intersecting Emmerdale words until the 2x5 grid is full
    const maxPackLen = highDensity ? 5 : 7;
    const candidatePool = shuffleArray(
      PLAYABLE_WORDS.filter((w) => w !== anchor && w.length >= 3 && w.length <= maxPackLen)
    );

    for (let p = 0; p < candidatePool.length; p++) {
      const emptyCount = grid.filter((c) => c === null).length;
      if (emptyCount === 0) break;

      const word = candidatePool[p];
      if (word.length > emptyCount + 3) continue;

      let sharedLetters = 0;
      for (let i = 0; i < 10; i++) {
        if (grid[i] && word.includes(grid[i]!)) sharedLetters++;
      }
      if (highDensity && sharedLetters < 1) continue;
      if (sharedLetters === 0 && emptyCount < word.length) continue;

      const path = findRandomPlacement(grid, word, true, highDensity);
      if (path) {
        path.forEach((cell, i) => {
          grid[cell] = word[i];
        });
      }
    }

    // Fill any stray empty cell with a high-connectivity Emmerdale letter
    const completedTiles: string[] = grid.map(
      (cell) => cell ?? HOT_FILL_LETTERS[Math.floor(Math.random() * HOT_FILL_LETTERS.length)]
    );

    // Solve ALL valid Emmerdale words reachable via strict horizontal/vertical swipes
    const validEntries: { word: string; mask: number; freshness: number }[] = [];
    for (let i = 0; i < PLAYABLE_WORDS.length; i++) {
      const word = PLAYABLE_WORDS[i];
      const mask = getWordCellMask(completedTiles, word);
      if (mask !== 0) {
        validEntries.push({
          word,
          mask,
          freshness: recentWords.has(word) ? 0 : 1,
        });
      }
    }

    if (validEntries.length < 3) continue;

    const pickCount = Math.min(desiredCount, validEntries.length);
    const chosen: { word: string; mask: number; freshness: number }[] = [];
    const chosenSet = new Set<string>();
    let coveredMask = 0;

    // Always try to keep our fresh anchor word
    const anchorEntry = validEntries.find((v) => v.word === anchor);
    if (anchorEntry) {
      chosen.push(anchorEntry);
      chosenSet.add(anchorEntry.word);
      coveredMask |= anchorEntry.mask;
    }

    while (chosen.length < pickCount) {
      let bestItem: { word: string; mask: number; freshness: number } | null = null;
      let bestItemScore = -1e9;

      for (let i = 0; i < validEntries.length; i++) {
        const item = validEntries[i];
        if (chosenSet.has(item.word)) continue;
        const newBits = popcount(item.mask & ~coveredMask);
        const itemScore =
          newBits * 25 +
          item.freshness * 14 +
          Math.min(item.word.length, 6) * 2 +
          Math.random() * 3;
        if (itemScore > bestItemScore) {
          bestItemScore = itemScore;
          bestItem = item;
        }
      }

      if (!bestItem) break;
      chosen.push(bestItem);
      chosenSet.add(bestItem.word);
      coveredMask |= bestItem.mask;
    }

    const coverage = popcount(coveredMask);
    const freshCount = chosen.reduce((acc, c) => acc + c.freshness, 0);
    const bonusPotential = validEntries.length - chosen.length;
    const candidate: CandidateBoard = {
      tiles: completedTiles,
      targetWords: chosen
        .map((c) => c.word)
        .sort((a, b) => a.length - b.length || a.localeCompare(b)),
      coverage,
      score: coverage * 100 + chosen.length * 40 + freshCount * 15 + Math.min(bonusPotential, 6) * 4,
    };

    if (chosen.length === desiredCount) {
      if (!bestExact || candidate.score > bestExact.score) {
        bestExact = candidate;
      }
      if (coverage === 10 && freshCount >= Math.max(2, desiredCount - 1)) {
        return bestExact;
      }
    } else if (!bestFallback || candidate.score > bestFallback.score) {
      bestFallback = candidate;
    }
  }

  return bestExact ?? bestFallback;
}

/**
 * Generates a fresh, randomized, 100% valid orthogonal Emmerdale puzzle from the full dictionary.
 * Never repeats a fixed loop — supports endless levels with varied word counts (3 to 7).
 */
export function generateEndlessLevel(
  levelId: number,
  options: GenerateLevelOptions = {}
): ReefLevel {
  const { previousTargetCount, previousBgImage, recentWords = new Set<string>() } = options;

  const countChoices = TARGET_COUNT_OPTIONS.filter((c) => c !== previousTargetCount);
  const desiredCount = countChoices[Math.floor(Math.random() * countChoices.length)];

  const generated =
    buildPuzzleCandidate(desiredCount, recentWords) ??
    buildPuzzleCandidate(4, new Set<string>()) ?? {
      tiles: ['J', 'O', 'E', 'L', 'A', 'F', 'A', 'R', 'M', 'V'],
      targetWords: ['JOE', 'VAL', 'FARM', 'VALE'],
      coverage: 10,
      score: 1000,
    };

  const scene = pickSceneAndTitle(generated.targetWords, previousBgImage);

  return {
    id: levelId,
    name: scene.title,
    pack: 'EMMERDALE',
    tiles: generated.tiles,
    tileBadges: getRemainingTileUsage(generated.tiles, generated.targetWords),
    tileScores: computeTileScores(generated.tiles),
    targetWords: generated.targetWords,
    backgroundImage: scene.backgroundImage,
    backgroundAlt: scene.backgroundAlt,
    backgroundOverlayClass: scene.backgroundOverlayClass,
    backgroundImageClass: scene.backgroundImageClass,
  };
}
