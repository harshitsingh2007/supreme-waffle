import { useCallback, useState } from 'react';
import { ControlBar } from './components/ControlBar';
import { GridBoard } from './components/GridBoard';
import { cloneTerrain, createEmptyTerrain, createInitialGrid } from './lib/gridUtils';
import { generateMazeTerrain } from './mazes';
import type { AlgorithmId, BrushTool, CellTerrain, Coord, GridState, MazeId } from './types/grid';

const EMPTY_SET: ReadonlySet<string> = new Set();

export function App() {
  const [grid, setGrid] = useState<GridState>(() => createInitialGrid());
  const [algorithmId, setAlgorithmId] = useState<AlgorithmId>('astar');
  const [mazeId, setMazeId] = useState<MazeId>('recursive-division');
  const [brush, setBrush] = useState<BrushTool>('wall');
  const [allowDiagonal, setAllowDiagonal] = useState(false);
  const [speed, setSpeed] = useState(70);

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

  const handleGenerateMaze = useCallback(() => {
    setGrid((prev) => ({
      ...prev,
      terrain: generateMazeTerrain(mazeId, prev),
    }));
  }, [mazeId]);

  const handleResetGrid = useCallback(() => {
    setGrid((prev) => ({
      ...prev,
      terrain: createEmptyTerrain(prev.rows, prev.cols),
    }));
  }, []);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1 className="brand-title">PathForge</h1>
          <p className="brand-subtitle">Interactive pathfinding and maze generation studio</p>
        </div>
      </header>
      <main className="workspace-stack">
        <ControlBar
          algorithmId={algorithmId}
          mazeId={mazeId}
          brush={brush}
          allowDiagonal={allowDiagonal}
          speed={speed}
          status="idle"
          canStep={false}
          onAlgorithmChange={setAlgorithmId}
          onMazeChange={setMazeId}
          onGenerateMaze={handleGenerateMaze}
          onBrushChange={setBrush}
          onToggleDiagonal={setAllowDiagonal}
          onSpeedChange={setSpeed}
          onPlayPause={() => {}}
          onStep={() => {}}
          onClearPath={() => {}}
          onResetGrid={handleResetGrid}
        />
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
