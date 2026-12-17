import emmerdaleFarmImg from '../assets/images/emmerdale_farm_1797525300260.jpg';
import woolpackPubImg from '../assets/images/woolpack_pub_1797525300649.jpg';
import dingleCottageImg from '../assets/images/dingle_cottage_1797525301614.jpg';
import homeFarmManorImg from '../assets/images/home_farm_manor_1797525301528.jpg';
import villageMainStreetImg from '../assets/images/village_main_street_1797525301522.jpg';
import yorkshireDalesStormImg from '../assets/images/yorkshire_dales_storm_1797525302229.jpg';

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

const RARE_SCORE_MAP: Record<string, number> = {
  A: 1, E: 1, I: 1, O: 1, U: 1, N: 1, R: 1, T: 1, L: 1, S: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5, J: 5, X: 5, Q: 5, Z: 5,
};

function computeTileScores(tiles: string[]): number[] {
  return tiles.map(ch => RARE_SCORE_MAP[ch.toUpperCase()] ?? 1);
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

function computeTileBadges(tiles: string[], targetWords: string[]): number[] {
  return getRemainingTileUsage(tiles, targetWords);
}

function makeLevel(
  id: number,
  name: string,
  tiles: string[],
  targetWords: string[],
  backgroundImage: string,
  backgroundAlt: string,
  backgroundOverlayClass: string,
  backgroundImageClass = ''
): ReefLevel {
  return {
    id,
    name,
    pack: "EMMERDALE",
    tiles,
    tileBadges: computeTileBadges(tiles, targetWords),
    tileScores: computeTileScores(tiles),
    targetWords,
    backgroundImage,
    backgroundAlt,
    backgroundOverlayClass,
    backgroundImageClass,
  };
}

/**
 * 12 Full-History Emmerdale & Emmerdale Farm Levels (1972–Present)
 * Every target word is 100% present in the Emmerdale dictionary AND
 * 100% swipeable using STRICTLY horizontal & vertical moves (NO diagonals).
 * Each level features its own Emmerdale Yorkshire Dales scenery and lighting atmosphere.
 */
export const REEF_LEVELS: ReefLevel[] = [
  makeLevel(
    1,
    "Emmerdale Farm (1972)",
    ["J", "O", "E", "L", "A", "F", "A", "R", "M", "V"],
    ["JOE", "LEO", "VAL", "FARM", "VALE"],
    emmerdaleFarmImg,
    "Emmerdale Farm stone farmhouse in the Yorkshire Dales at golden morning light",
    "from-slate-950/65 via-emerald-950/25 to-slate-950/70"
  ),
  makeLevel(
    2,
    "The Woolpack",
    ["P", "U", "B", "A", "L", "A", "C", "K", "R", "E"],
    ["PUB", "BAR", "ALE", "BALE", "PACK"],
    woolpackPubImg,
    "The Woolpack stone village pub glowing warmly at dusk",
    "from-slate-950/65 via-amber-950/20 to-slate-950/75"
  ),
  makeLevel(
    3,
    "The Dingle Clan",
    ["C", "A", "I", "N", "A", "H", "A", "S", "E", "L"],
    ["ALE", "LEN", "CAIN", "CHAS", "LANE"],
    dingleCottageImg,
    "Wishing Well stone cottage nestled by Yorkshire woodland at sunset",
    "from-slate-950/65 via-stone-950/25 to-slate-950/75"
  ),
  makeLevel(
    4,
    "Home Farm & The Tates",
    ["H", "O", "M", "E", "P", "T", "T", "A", "T", "A"],
    ["PET", "TOM", "HOME", "MATT", "TATE"],
    homeFarmManorImg,
    "Home Farm Georgian stone manor estate in misty blue twilight",
    "from-slate-950/60 via-sky-950/25 to-slate-950/75"
  ),
  makeLevel(
    5,
    "Village Legends",
    ["E", "D", "N", "A", "L", "R", "I", "C", "V", "A"],
    ["VAL", "VAN", "ALAN", "EDNA", "ERIC"],
    villageMainStreetImg,
    "Emmerdale village main street with stone bridge and parish church tower",
    "from-slate-950/70 via-slate-900/30 to-slate-950/75"
  ),
  makeLevel(
    6,
    "The King Dynasty",
    ["B", "K", "I", "N", "G", "E", "C", "A", "R", "L"],
    ["BECK", "CAIN", "CARL", "KING", "RACE"],
    yorkshireDalesStormImg,
    "Dramatic Yorkshire Dales moorland hills and dry-stone wall under breaking storm clouds",
    "from-slate-950/60 via-slate-900/20 to-slate-950/75"
  ),
  makeLevel(
    7,
    "Butlers & The Bartons",
    ["M", "O", "I", "R", "A", "P", "E", "T", "E", "S"],
    ["ERA", "PET", "SET", "PETE", "MOIRA"],
    emmerdaleFarmImg,
    "Butlers Farm pastures in cool misty Yorkshire dawn",
    "from-teal-950/70 via-cyan-950/35 to-slate-950/80",
    "scale-x-[-1] saturate-90 brightness-90"
  ),
  makeLevel(
    8,
    "Emmerdale Vets",
    ["P", "A", "D", "D", "Y", "T", "E", "V", "A", "L"],
    ["TEA", "VAL", "VET", "DAVE", "PADDY"],
    villageMainStreetImg,
    "Emmerdale Main Street cottages in crisp morning light",
    "from-sky-950/70 via-blue-950/35 to-slate-950/80",
    "scale-x-[-1] brightness-90 contrast-105"
  ),
  makeLevel(
    9,
    "Main Street Cafe",
    ["C", "A", "F", "E", "P", "P", "I", "E", "T", "A"],
    ["PIE", "PET", "CAFE", "FETE", "PETE"],
    woolpackPubImg,
    "Cosy evening lanterns glowing along Emmerdale village lane",
    "from-amber-950/70 via-rose-950/25 to-slate-950/80",
    "scale-x-[-1] saturate-125 brightness-95"
  ),
  makeLevel(
    10,
    "Modern Dingles",
    ["C", "A", "L", "E", "B", "M", "A", "I", "V", "N"],
    ["ALE", "ELI", "LIV", "LIAM", "CALEB"],
    dingleCottageImg,
    "Wishing Well Cottage under deep blue twilight skies",
    "from-indigo-950/70 via-blue-950/35 to-slate-950/80",
    "scale-x-[-1] hue-rotate-15 brightness-90"
  ),
  makeLevel(
    11,
    "Super Soap Storm",
    ["S", "T", "O", "R", "M", "D", "A", "L", "E", "S"],
    ["ALE", "DALE", "LORE", "DALES", "STORM"],
    yorkshireDalesStormImg,
    "Electric storm gathering over the Yorkshire Dales moors",
    "from-slate-950/75 via-sky-950/35 to-slate-950/85",
    "scale-x-[-1] contrast-125 saturate-90"
  ),
  makeLevel(
    12,
    "Yorkshire Dales",
    ["M", "O", "O", "R", "S", "D", "A", "L", "E", "T"],
    ["ALE", "DALE", "LORE", "MOOR", "MOORS"],
    homeFarmManorImg,
    "Golden dusk over Home Farm parkland and the distant Yorkshire Dales",
    "from-amber-950/65 via-slate-900/30 to-slate-950/80",
    "scale-x-[-1] sepia-[0.2] saturate-125 brightness-95"
  ),
];

export function getLevel(levelId: number): ReefLevel {
  const index = (levelId - 1) % REEF_LEVELS.length;
  const base = REEF_LEVELS[index];
  return {
    ...base,
    id: levelId,
  };
}
