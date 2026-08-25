import { useId } from 'react';
import { ALGORITHM_CATALOG } from '../algorithms';
import { GRID_PRESETS, HEURISTIC_OPTIONS } from '../lib/gridUtils';
import { MAZE_CATALOG } from '../mazes';
import type {
  AlgorithmId,
  BrushTool,
  GridSizeId,
  HeuristicId,
  MazeId,
  PlaybackStatus,
} from '../types/grid';
import { PauseIcon, PlayIcon, StepIcon } from './Icons';

export interface ControlBarProps {
  algorithmId: AlgorithmId;
  heuristic: HeuristicId;
  mazeId: MazeId;
  gridSize: GridSizeId;
  brush: BrushTool;
  allowDiagonal: boolean;
  speed: number;
  status: PlaybackStatus;
  canStep: boolean;
  onAlgorithmChange: (id: AlgorithmId) => void;
  onHeuristicChange: (heuristic: HeuristicId) => void;
  onMazeChange: (id: MazeId) => void;
  onGridSizeChange: (size: GridSizeId) => void;
  onGenerateMaze: () => void;
  onBrushChange: (brush: BrushTool) => void;
  onToggleDiagonal: (next: boolean) => void;
  onSpeedChange: (speed: number) => void;
  onPlayPause: () => void;
  onStep: () => void;
  onClearPath: () => void;
  onResetGrid: () => void;
}

export function ControlBar({
  algorithmId,
  heuristic,
  mazeId,
  gridSize,
  brush,
  allowDiagonal,
  speed,
  status,
  canStep,
  onAlgorithmChange,
  onHeuristicChange,
  onMazeChange,
  onGridSizeChange,
  onGenerateMaze,
  onBrushChange,
  onToggleDiagonal,
  onSpeedChange,
  onPlayPause,
  onStep,
  onClearPath,
  onResetGrid,
}: ControlBarProps) {
  const algoSelectId = useId();
  const heuristicSelectId = useId();
  const mazeSelectId = useId();
  const gridSizeSelectId = useId();
  const diagonalId = useId();
  const speedId = useId();

  const isRunning = status === 'running';
  const usesHeuristic = algorithmId === 'astar' || algorithmId === 'greedy';
  const playLabel =
    status === 'running' ? 'Pause' : status === 'paused' ? 'Resume' : 'Visualize';

  return (
    <section className="control-bar" aria-label="Simulation controls">
      <div className="control-group">
        <div className="field">
          <label htmlFor={algoSelectId} className="field-label">
            Algorithm
          </label>
          <select
            id={algoSelectId}
            className="select-input"
            value={algorithmId}
            disabled={isRunning}
            onChange={(event) => onAlgorithmChange(event.target.value as AlgorithmId)}
          >
            {ALGORITHM_CATALOG.map((algo) => (
              <option key={algo.id} value={algo.id}>
                {algo.name} {algo.weighted ? '(Weighted)' : '(Unweighted)'}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor={heuristicSelectId} className="field-label">
            Heuristic
          </label>
          <select
            id={heuristicSelectId}
            className="select-input"
            value={heuristic}
            disabled={isRunning || !usesHeuristic}
            onChange={(event) => onHeuristicChange(event.target.value as HeuristicId)}
          >
            {HEURISTIC_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor={mazeSelectId} className="field-label">
            Maze Preset
          </label>
          <div className="inline-row">
            <select
              id={mazeSelectId}
              className="select-input"
              value={mazeId}
              disabled={isRunning}
              onChange={(event) => onMazeChange(event.target.value as MazeId)}
            >
              {MAZE_CATALOG.map((maze) => (
                <option key={maze.id} value={maze.id}>
                  {maze.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={isRunning}
              onClick={onGenerateMaze}
            >
              Generate
            </button>
          </div>
        </div>

        <div className="field">
          <label htmlFor={gridSizeSelectId} className="field-label">
            Grid Size
          </label>
          <select
            id={gridSizeSelectId}
            className="select-input"
            value={gridSize}
            disabled={isRunning}
            onChange={(event) => onGridSizeChange(event.target.value as GridSizeId)}
          >
            {GRID_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="control-group">
        <div className="field">
          <span className="field-label" id={`${algoSelectId}-brush`}>
            Terrain Brush
          </span>
          <div className="segmented" role="group" aria-labelledby={`${algoSelectId}-brush`}>
            <button
              type="button"
              className={`seg-btn${brush === 'wall' ? ' is-active' : ''}`}
              aria-pressed={brush === 'wall'}
              disabled={isRunning}
              onClick={() => onBrushChange('wall')}
            >
              Wall
            </button>
            <button
              type="button"
              className={`seg-btn${brush === 'weight' ? ' is-active' : ''}`}
              aria-pressed={brush === 'weight'}
              disabled={isRunning}
              onClick={() => onBrushChange('weight')}
            >
              Mud (5x)
            </button>
            <button
              type="button"
              className={`seg-btn${brush === 'erase' ? ' is-active' : ''}`}
              aria-pressed={brush === 'erase'}
              disabled={isRunning}
              onClick={() => onBrushChange('erase')}
            >
              Erase
            </button>
          </div>
        </div>

        <label htmlFor={diagonalId} className="checkbox-field">
          <input
            id={diagonalId}
            type="checkbox"
            checked={allowDiagonal}
            disabled={isRunning}
            onChange={(event) => onToggleDiagonal(event.target.checked)}
          />
          <span>8-way diagonal</span>
        </label>

        <div className="field speed-field">
          <label htmlFor={speedId} className="field-label">
            Speed <span>({speed}%)</span>
          </label>
          <input
            id={speedId}
            type="range"
            min={5}
            max={100}
            step={5}
            value={speed}
            style={{ '--range-progress': `${speed}%` } as React.CSSProperties}
            onChange={(event) => onSpeedChange(Number(event.target.value))}
          />
        </div>
      </div>

      <div className="control-actions">
        <button type="button" className="btn btn-primary" onClick={onPlayPause}>
          {isRunning ? <PauseIcon /> : <PlayIcon />}
          <span>{playLabel}</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={isRunning || !canStep}
          onClick={onStep}
        >
          <StepIcon />
          <span>Step</span>
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={isRunning}
          onClick={onClearPath}
        >
          Clear Path
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={isRunning}
          onClick={onResetGrid}
        >
          Reset Board
        </button>
      </div>
    </section>
  );
}
