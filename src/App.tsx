import { useCallback, useRef, useState } from 'react';
import { compareAllAlgorithms } from './algorithms';
import { ComparisonPanel } from './components/ComparisonPanel';
import { ControlBar } from './components/ControlBar';
import { GridBoard } from './components/GridBoard';
import { GuideModal } from './components/GuideModal';
import { CompareIcon, HelpIcon } from './components/Icons';
import { TelemetryBar } from './components/TelemetryBar';
import { useColorScheme } from './hooks/useColorScheme';
import { usePathfindingRunner } from './hooks/usePathfindingRunner';
import {
  cloneTerrain,
  createEmptyTerrain,
  createInitialGrid,
  getGridPresetDimensions,
} from './lib/gridUtils';
import { generateMazeTerrain } from './mazes';
import type {
  AlgorithmId,
  BrushTool,
  CellTerrain,
  Coord,
  GridSizeId,
  GridState,
  HeuristicId,
  MazeId,
  PathfindingResult,
} from './types/grid';

export function App() {
  const [grid, setGrid] = useState<GridState>(() => createInitialGrid());
  const gridRef = useRef(grid);
  gridRef.current = grid;
  const [algorithmId, setAlgorithmId] = useState<AlgorithmId>('astar');
  const [heuristic, setHeuristic] = useState<HeuristicId>('auto');
  const [mazeId, setMazeId] = useState<MazeId>('recursive-division');
  const [gridSize, setGridSize] = useState<GridSizeId>('standard');
  const [brush, setBrush] = useState<BrushTool>('wall');
  const [allowDiagonal, setAllowDiagonal] = useState(false);
  const [speed, setSpeed] = useState(75);
  const [benchmarkResults, setBenchmarkResults] = useState<PathfindingResult[]>([]);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const colorScheme = useColorScheme();
  const runner = usePathfindingRunner(algorithmId, allowDiagonal, speed, heuristic);

  const handlePaintCell = useCallback(
    (row: number, col: number, nextTerrain: CellTerrain) => {
      const current = gridRef.current;
      if (current.terrain[row][col] === nextTerrain) return;

      const next = cloneTerrain(current.terrain);
      next[row][col] = nextTerrain;
      const updated = { ...current, terrain: next };
      gridRef.current = updated;

      setBenchmarkResults([]);
      setGrid(updated);

      if (runner.status === 'completed') {
        runner.instantSolve(updated);
      } else if (runner.status === 'paused') {
        runner.resetVisualization();
      }
    },
    [runner],
  );

  const handleMoveAnchor = useCallback(
    (anchor: 'start' | 'target', coord: Coord) => {
      const current = gridRef.current;
      if (current[anchor].row === coord.row && current[anchor].col === coord.col) return;

      const updated = { ...current, [anchor]: coord };
      gridRef.current = updated;

      setBenchmarkResults([]);
      setGrid(updated);

      if (runner.status === 'completed') {
        runner.instantSolve(updated);
      } else if (runner.status === 'paused') {
        runner.resetVisualization();
      }
    },
    [runner],
  );

  const handleAlgorithmChange = useCallback(
    (nextId: AlgorithmId) => {
      setAlgorithmId(nextId);
      if (runner.status === 'completed') {
        runner.instantSolve(grid, nextId, allowDiagonal, heuristic);
      } else {
        runner.resetVisualization();
      }
    },
    [allowDiagonal, grid, heuristic, runner],
  );

  const handleHeuristicChange = useCallback(
    (nextHeuristic: HeuristicId) => {
      setHeuristic(nextHeuristic);
      setBenchmarkResults([]);
      if (runner.status === 'completed') {
        runner.instantSolve(grid, algorithmId, allowDiagonal, nextHeuristic);
      } else {
        runner.resetVisualization();
      }
    },
    [algorithmId, allowDiagonal, grid, runner],
  );

  const handleToggleDiagonal = useCallback(
    (nextDiagonal: boolean) => {
      setAllowDiagonal(nextDiagonal);
      setBenchmarkResults([]);
      if (runner.status === 'completed') {
        runner.instantSolve(grid, algorithmId, nextDiagonal, heuristic);
      } else {
        runner.resetVisualization();
      }
    },
    [algorithmId, grid, heuristic, runner],
  );

  const handleGenerateMaze = useCallback(() => {
    setBenchmarkResults([]);
    runner.resetVisualization();
    setGrid((prev) => ({
      ...prev,
      terrain: generateMazeTerrain(mazeId, prev),
    }));
  }, [mazeId, runner]);

  const handleResetGrid = useCallback(() => {
    setBenchmarkResults([]);
    runner.resetVisualization();
    setGrid((prev) => ({
      ...prev,
      terrain: createEmptyTerrain(prev.rows, prev.cols),
    }));
  }, [runner]);

  const handleGridSizeChange = useCallback(
    (nextSize: GridSizeId) => {
      setGridSize(nextSize);
      setBenchmarkResults([]);
      runner.resetVisualization();
      const nextGrid = createInitialGrid(getGridPresetDimensions(nextSize));
      gridRef.current = nextGrid;
      setGrid(nextGrid);
    },
    [runner],
  );

  const handlePlayPause = useCallback(() => {
    if (runner.status === 'running') {
      runner.pauseVisualization();
    } else if (runner.status === 'paused') {
      runner.resumeVisualization();
    } else {
      runner.startVisualization(grid);
    }
  }, [grid, runner]);

  const handleRunBenchmark = useCallback(() => {
    const results = compareAllAlgorithms(grid, { allowDiagonal, heuristic });
    setBenchmarkResults(results);
    runner.instantSolve(grid, algorithmId, allowDiagonal, heuristic);
  }, [algorithmId, allowDiagonal, grid, heuristic, runner]);

  const handleSelectBenchmarkedAlgorithm = useCallback(
    (selectedId: AlgorithmId) => {
      setAlgorithmId(selectedId);
      runner.instantSolve(grid, selectedId, allowDiagonal, heuristic);
    },
    [allowDiagonal, grid, heuristic, runner],
  );

  return (
    <div className="app-shell">
      <a href="#main-workspace" className="skip-link">
        Skip to pathfinding workspace
      </a>
      <header className="app-header">
        <div>
          <h1 className="brand-title">PathForge</h1>
          <p className="brand-subtitle">Interactive pathfinding and maze generation studio</p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={runner.status === 'running'}
            onClick={handleRunBenchmark}
          >
            <CompareIcon />
            <span>Compare All</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setIsGuideOpen(true)}
          >
            <HelpIcon />
            <span>Guide &amp; Theme</span>
          </button>
        </div>
      </header>
      <main id="main-workspace" tabIndex={-1} className="workspace-stack">
        <ControlBar
          algorithmId={algorithmId}
          heuristic={heuristic}
          mazeId={mazeId}
          gridSize={gridSize}
          brush={brush}
          allowDiagonal={allowDiagonal}
          speed={speed}
          status={runner.status}
          canStep={runner.status !== 'running'}
          onAlgorithmChange={handleAlgorithmChange}
          onHeuristicChange={handleHeuristicChange}
          onMazeChange={setMazeId}
          onGridSizeChange={handleGridSizeChange}
          onGenerateMaze={handleGenerateMaze}
          onBrushChange={setBrush}
          onToggleDiagonal={handleToggleDiagonal}
          onSpeedChange={setSpeed}
          onPlayPause={handlePlayPause}
          onStep={() => runner.stepForward(grid)}
          onClearPath={runner.resetVisualization}
          onResetGrid={handleResetGrid}
        />
        <TelemetryBar
          algorithmId={algorithmId}
          status={runner.status}
          visitedSoFar={runner.visitedSoFar}
          pathStepsSoFar={runner.pathStepsSoFar}
          result={runner.result}
        />
        <ComparisonPanel
          results={benchmarkResults}
          activeAlgorithmId={algorithmId}
          onSelectAlgorithm={handleSelectBenchmarkedAlgorithm}
          onClose={() => setBenchmarkResults([])}
        />
        <GridBoard
          grid={grid}
          brush={brush}
          visitedSet={runner.visitedSet}
          frontierSet={runner.frontierSet}
          pathSet={runner.pathSet}
          disabled={runner.status === 'running'}
          onPaintCell={handlePaintCell}
          onMoveAnchor={handleMoveAnchor}
        />
      </main>
      <GuideModal
        open={isGuideOpen}
        preference={colorScheme.preference}
        systemScheme={colorScheme.systemScheme}
        onChangePreference={colorScheme.updatePreference}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}
