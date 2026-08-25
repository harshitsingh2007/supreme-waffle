export type AlgorithmId =
  | 'astar'
  | 'dijkstra'
  | 'bfs'
  | 'bidirectional-bfs'
  | 'greedy'
  | 'dfs';

export type MazeId =
  | 'recursive-division'
  | 'randomized-dfs'
  | 'weighted-swamp'
  | 'random-scatter'
  | 'spiral';

export type BrushTool = 'wall' | 'weight' | 'erase';

export type HeuristicId = 'auto' | 'manhattan' | 'euclidean' | 'chebyshev';

export interface HeuristicOption {
  id: HeuristicId;
  label: string;
}

export type GridSizeId = 'compact' | 'standard' | 'large';

export interface GridPreset {
  id: GridSizeId;
  label: string;
  dimensions: GridDimensions;
}

export type PlaybackStatus = 'idle' | 'running' | 'paused' | 'completed';

export type CellTerrain = 'empty' | 'wall' | 'weight';

export interface Coord {
  row: number;
  col: number;
}

export interface GridDimensions {
  rows: number;
  cols: number;
}

export interface GridState {
  rows: number;
  cols: number;
  terrain: CellTerrain[][];
  start: Coord;
  target: Coord;
}

export interface StepEvent {
  kind: 'frontier' | 'visit';
  row: number;
  col: number;
}

export interface PathfindingOptions {
  allowDiagonal: boolean;
  heuristic?: HeuristicId;
}

export interface PathfindingResult {
  algorithmId: AlgorithmId;
  steps: StepEvent[];
  path: Coord[];
  visitedCount: number;
  pathLength: number;
  totalCost: number;
  elapsedMs: number;
  found: boolean;
}

export interface AlgorithmMetadata {
  id: AlgorithmId;
  name: string;
  shortName: string;
  weighted: boolean;
  guaranteedShortest: boolean;
  timeComplexity: string;
  spaceComplexity: string;
  summary: string;
}

export interface MazeMetadata {
  id: MazeId;
  name: string;
  description: string;
}
