import { useCallback, useState } from 'react';
import { GridBoard } from './components/GridBoard';
import { cloneTerrain, createInitialGrid } from './lib/gridUtils';
import type { BrushTool, CellTerrain, Coord, GridState } from './types/grid';

const EMPTY_SET: ReadonlySet<string> = new Set();

export function App() {
  const [grid, setGrid] = useState<GridState>(() => createInitialGrid());
  const [brush] = useState<BrushTool>('wall');

  const handlePaintCell = useCallback((row: number, col: number, nextTerrain: CellTerrain) => {
    setGrid((prev) => {
      if (prev.terrain[row][col] === nextTerrain) return prev;
      const next = cloneTerrain(prev.terrain);
      next[row][col] = nextTerrain;
      return { ...prev, terrain: next };
    });
  }, []);

  const handleMoveAnchor = useCallback((anchor: 'start' | 'target', coord: Coord) => {
    setGrid((prev) => ({ ...prev, [anchor]: coord }));
  }, []);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1 className="brand-title">PathForge</h1>
          <p className="brand-subtitle">Interactive pathfinding and maze generation studio</p>
        </div>
      </header>
      <main>
        <GridBoard
          grid={grid}
          brush={brush}
          visitedSet={EMPTY_SET}
          frontierSet={EMPTY_SET}
          pathSet={EMPTY_SET}
          onPaintCell={handlePaintCell}
          onMoveAnchor={handleMoveAnchor}
        />
      </main>
    </div>
  );
}
