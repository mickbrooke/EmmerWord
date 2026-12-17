import React, { useRef, useState, useCallback, useEffect } from 'react';
import { soundEffects } from '../utils/audio.ts';

export interface DockTile {
  id: number;
  letter: string;
  score: number;
  badge?: number;
  isRemoved?: boolean;
}

interface Point {
  x: number;
  y: number;
}

interface ReefDockProps {
  tiles: DockTile[];
  selectedTileIds: number[];
  onSwipeChange: (ids: number[]) => void;
  onSwipeComplete: (ids: number[]) => void;
}

export const ReefDock: React.FC<ReefDockProps> = ({
  tiles,
  selectedTileIds,
  onSwipeChange,
  onSwipeComplete
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tileMetricsRef = useRef<{ x: number; y: number; size: number }[]>([]);
  const isDraggingRef = useRef<boolean>(false);
  const pathRef = useRef<number[]>(selectedTileIds);

  const [pointerPos, setPointerPos] = useState<Point | null>(null);
  const [tileCenters, setTileCenters] = useState<Point[]>([]);

  // Keep pathRef in sync with selectedTileIds
  useEffect(() => {
    pathRef.current = selectedTileIds;
  }, [selectedTileIds]);

  // Recalculate tile centers and sizes for accurate hit testing & SVG trail
  const updateTileCenters = useCallback(() => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();

    const metrics: { x: number; y: number; size: number }[] = tileRefs.current.map((tileEl) => {
      if (!tileEl) return { x: 0, y: 0, size: 64 };
      const tileRect = tileEl.getBoundingClientRect();
      return {
        x: tileRect.left + tileRect.width / 2 - containerRect.left,
        y: tileRect.top + tileRect.height / 2 - containerRect.top,
        size: Math.min(tileRect.width, tileRect.height) || 64
      };
    });

    tileMetricsRef.current = metrics;
    setTileCenters(metrics.map(({ x, y }) => ({ x, y })));
  }, []);

  useEffect(() => {
    updateTileCenters();
    window.addEventListener('resize', updateTileCenters);
    return () => window.removeEventListener('resize', updateTileCenters);
  }, [updateTileCenters, tiles]);

  // Check if two tile indices in the 2x5 grid are orthogonally adjacent (horizontal or vertical ONLY — no diagonal)
  const isAdjacent = (id1: number, id2: number): boolean => {
    const r1 = Math.floor(id1 / 5);
    const c1 = id1 % 5;
    const r2 = Math.floor(id2 / 5);
    const c2 = id2 % 5;
    return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
  };

  // Pointer Down on a tile starts the swipe gesture
  const handlePointerDown = (id: number, e: React.PointerEvent) => {
    if (tiles[id]?.isRemoved) return;
    e.preventDefault();
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore
    }

    // Refresh tile positions immediately so mobile address-bar shifts never cause stale coordinates
    updateTileCenters();

    isDraggingRef.current = true;
    const newPath = [id];
    pathRef.current = newPath;
    onSwipeChange(newPath);

    soundEffects.playSwipeStep(0);
    try {
      navigator.vibrate?.(10);
    } catch {
      // Ignore
    }

    if (containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      setPointerPos({
        x: e.clientX - containerRect.left,
        y: e.clientY - containerRect.top
      });
    }
  };

  // Pointer Move during active dragging across tiles
  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!isDraggingRef.current || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const px = e.clientX - containerRect.left;
      const py = e.clientY - containerRect.top;

      setPointerPos({ x: px, y: py });

      const metrics = tileMetricsRef.current;
      if (metrics.length !== tiles.length) return;

      // Find the closest active (non-removed) tile center for responsive horizontal & vertical swiping
      let closestId: number | null = null;
      let minDistance = Infinity;

      for (let i = 0; i < metrics.length; i++) {
        if (tiles[i]?.isRemoved) continue;
        const m = metrics[i];
        const dist = Math.hypot(px - m.x, py - m.y);
        if (dist < minDistance) {
          minDistance = dist;
          closestId = i;
        }
      }

      if (closestId === null) return;

      const tileSize = metrics[closestId].size;
      const selectRadius = tileSize * 0.45;
      const backtrackRadius = tileSize * 0.34;

      if (minDistance > selectRadius) return;

      const currentPath = pathRef.current;
      if (currentPath.length === 0) {
        const fresh = [closestId];
        pathRef.current = fresh;
        onSwipeChange(fresh);
        return;
      }

      const lastId = currentPath[currentPath.length - 1];
      if (lastId === closestId) return;

      // Backtrack / Undo only if user intentionally enters the center of the previous tile
      if (currentPath.length >= 2 && currentPath[currentPath.length - 2] === closestId) {
        if (minDistance <= backtrackRadius) {
          const backPath = currentPath.slice(0, -1);
          pathRef.current = backPath;
          onSwipeChange(backPath);
          soundEffects.playClear();
          try {
            navigator.vibrate?.(6);
          } catch {
            // Ignore
          }
        }
        return;
      }

      // Skip tiles already earlier in the path
      if (currentPath.includes(closestId)) return;

      // Only add new tile if it is adjacent (horizontal, vertical, or diagonal) to the previous tile
      if (isAdjacent(lastId, closestId)) {
        const nextPath = [...currentPath, closestId];
        pathRef.current = nextPath;
        onSwipeChange(nextPath);
        soundEffects.playSwipeStep(nextPath.length - 1);
        try {
          navigator.vibrate?.(12);
        } catch {
          // Ignore
        }
      }
    },
    [tiles, onSwipeChange]
  );

  // Letting Go (Pointer Up) immediately evaluates the word!
  const handlePointerUp = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setPointerPos(null);

    const finalPath = pathRef.current;
    if (finalPath.length >= 3) {
      // Evaluate immediately on release!
      onSwipeComplete(finalPath);
    } else if (finalPath.length > 0) {
      soundEffects.playClear();
      onSwipeChange([]);
    }
  }, [onSwipeComplete, onSwipeChange]);

  useEffect(() => {
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  const selectedSet = new Set(selectedTileIds);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-md mx-auto bg-[#021d33]/95 border-t border-[#0284c7]/30 pt-3 pb-4 px-3.5 rounded-t-3xl shadow-2xl backdrop-blur-md shrink-0 flex flex-col select-none touch-none"
    >
      {/* SVG Connecting Trail Lines overlay between swiped tiles */}
      <svg
        className="absolute inset-0 pointer-events-none w-full h-full z-30"
        style={{ overflow: 'visible' }}
      >
        {/* Glow & core connecting lines between tiles in path */}
        {selectedTileIds.length > 1 && tileCenters.length === tiles.length && (
          <>
            {/* Soft outer glow */}
            <polyline
              points={selectedTileIds
                .map(i => `${tileCenters[i]?.x || 0},${tileCenters[i]?.y || 0}`)
                .join(' ')}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.32"
            />
            {/* Crisp core stroke */}
            <polyline
              points={selectedTileIds
                .map(i => `${tileCenters[i]?.x || 0},${tileCenters[i]?.y || 0}`)
                .join(' ')}
              fill="none"
              stroke="#0284c7"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.7"
            />
          </>
        )}

        {/* Laser line to active pointer position while dragging */}
        {pointerPos && selectedTileIds.length > 0 && tileCenters[selectedTileIds[selectedTileIds.length - 1]] && (
          <line
            x1={tileCenters[selectedTileIds[selectedTileIds.length - 1]].x}
            y1={tileCenters[selectedTileIds[selectedTileIds.length - 1]].y}
            x2={pointerPos.x}
            y2={pointerPos.y}
            stroke="#38bdf8"
            strokeWidth="4"
            strokeDasharray="4 4"
            strokeLinecap="round"
            opacity="0.7"
          />
        )}
      </svg>

      {/* Letter Tiles Grid: 2 rows of 5 tiles matching screenshot */}
      <div className="grid grid-cols-5 gap-1.5 xs:gap-2 w-full relative z-20">
        {tiles.map((tile, index) => {
          const isSelected = !tile.isRemoved && selectedSet.has(tile.id);
          const selectionOrder = selectedTileIds.indexOf(tile.id);

          return (
            <div
              key={tile.id}
              ref={el => { tileRefs.current[index] = el; }}
              data-dock-tile-id={tile.id}
              aria-hidden={tile.isRemoved ? 'true' : undefined}
              onPointerDown={(e) => !tile.isRemoved && handlePointerDown(tile.id, e)}
              className={`aspect-square rounded-2xl flex flex-col items-center justify-center relative select-none touch-none transition-all duration-300 ${
                tile.isRemoved
                  ? 'opacity-0 scale-50 pointer-events-none'
                  : isSelected
                  ? 'cursor-pointer bg-amber-100 text-slate-900 translate-y-1 shadow-[0_1px_0_#d97706] border-2 border-amber-500 ring-2 ring-amber-400/40'
                  : 'cursor-pointer bg-[#FFFDF7] text-slate-900 shadow-[0_5px_0_#d97706] border border-[#fde68a] hover:brightness-105 active:translate-y-1 active:shadow-[0_1px_0_#d97706]'
              }`}
            >
              {/* Step number when selected OR blue remaining-word count badge when unselected */}
              {isSelected ? (
                <span className="absolute top-1 left-1.5 text-[9px] font-black text-amber-700">
                  {selectionOrder + 1}
                </span>
              ) : !tile.isRemoved && tile.badge !== undefined && tile.badge > 0 ? (
                <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#0284c7] text-white font-black text-[11px] flex items-center justify-center shadow-xs">
                  {tile.badge}
                </span>
              ) : null}

              {/* Bold Letter */}
              <span className="font-display font-black text-2xl xs:text-3xl text-slate-900 leading-none">
                {tile.letter}
              </span>

              {/* Score Subscript */}
              <span className="absolute bottom-1 right-1.5 text-[9px] xs:text-[10px] font-bold text-amber-600 font-mono">
                +{tile.score}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
