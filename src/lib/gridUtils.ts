import type {
  CellTerrain,
  Coord,
  GridDimensions,
  GridPreset,
  GridSizeId,
  GridState,
  HeuristicId,
  HeuristicOption,
} from '../types/grid';

export const HEURISTIC_OPTIONS: ReadonlyArray<HeuristicOption> = [
  { id: 'auto', label: 'Auto (Manhattan / Octile)' },
  { id: 'manhattan', label: 'Manhattan (L1)' },
  { id: 'euclidean', label: 'Euclidean (L2)' },
  { id: 'chebyshev', label: 'Chebyshev (L∞)' },
];

export const DEFAULT_GRID_DIMENSIONS: GridDimensions = {
  rows: 21,
  cols: 37,
};

export const GRID_PRESETS: ReadonlyArray<GridPreset> = [
  { id: 'compact', label: 'Compact (15×25)', dimensions: { rows: 15, cols: 25 } },
  { id: 'standard', label: 'Standard (21×37)', dimensions: DEFAULT_GRID_DIMENSIONS },
  { id: 'large', label: 'Large (27×47)', dimensions: { rows: 27, cols: 47 } },
];

export function getGridPresetDimensions(sizeId: GridSizeId): GridDimensions {
  return (
    GRID_PRESETS.find((preset) => preset.id === sizeId)?.dimensions ??
    DEFAULT_GRID_DIMENSIONS
  );
}

export const WEIGHTED_TERRAIN_COST = 5;

const CARDINAL_DIRS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

const DIAGONAL_DIRS: ReadonlyArray<readonly [number, number]> = [
  [-1, 1],
  [1, 1],
  [1, -1],
  [-1, -1],
];

export function coordKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function sameCoord(a: Coord, b: Coord): boolean {
  return a.row === b.row && a.col === b.col;
}

export function isInBounds(row: number, col: number, rows: number, cols: number): boolean {
  return row >= 0 && row < rows && col >= 0 && col < cols;
}

export function createEmptyTerrain(rows: number, cols: number): CellTerrain[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, (): CellTerrain => 'empty'),
  );
}

export function createInitialGrid(dimensions: GridDimensions = DEFAULT_GRID_DIMENSIONS): GridState {
  const { rows, cols } = dimensions;
  const centerRow = Math.floor(rows / 2);
  const startCol = Math.max(1, Math.floor(cols * 0.2));
  const targetCol = Math.min(cols - 2, Math.floor(cols * 0.8));

  return {
    rows,
    cols,
    terrain: createEmptyTerrain(rows, cols),
    start: { row: centerRow, col: startCol },
    target: { row: centerRow, col: targetCol },
  };
}

export function cloneTerrain(terrain: CellTerrain[][]): CellTerrain[][] {
  return terrain.map((row) => [...row]);
}

export function getCellWeight(terrain: CellTerrain): number {
  return terrain === 'weight' ? WEIGHTED_TERRAIN_COST : 1;
}

export interface NeighborStep {
  coord: Coord;
  cost: number;
}

/**
 * Returns walkable neighbors for a given cell. Diagonal moves prevent cutting
 * across corners where either adjacent cardinal cell is a wall.
 */
export function getWalkableNeighbors(
  grid: GridState,
  coord: Coord,
  allowDiagonal: boolean,
): NeighborStep[] {
  const { rows, cols, terrain } = grid;
  const neighbors: NeighborStep[] = [];

  for (const [dr, dc] of CARDINAL_DIRS) {
    const nr = coord.row + dr;
    const nc = coord.col + dc;
    if (!isInBounds(nr, nc, rows, cols)) continue;
    const cell = terrain[nr][nc];
    if (cell === 'wall') continue;

    neighbors.push({
      coord: { row: nr, col: nc },
      cost: getCellWeight(cell),
    });
  }

  if (allowDiagonal) {
    for (const [dr, dc] of DIAGONAL_DIRS) {
      const nr = coord.row + dr;
      const nc = coord.col + dc;
      if (!isInBounds(nr, nc, rows, cols)) continue;
      const cell = terrain[nr][nc];
      if (cell === 'wall') continue;

      // Disallow diagonal corner-cutting when either adjacent cardinal cell is blocked.
      if (terrain[coord.row + dr][coord.col] === 'wall' || terrain[coord.row][coord.col + dc] === 'wall') {
        continue;
      }

      neighbors.push({
        coord: { row: nr, col: nc },
        cost: Number((getCellWeight(cell) * Math.SQRT2).toFixed(4)),
      });
    }
  }

  return neighbors;
}

/**
 * Computes distance heuristic between two grid coordinates.
 * 'auto' picks Manhattan for 4-way movement and Octile for 8-way diagonals.
 */
export function heuristicDistance(
  a: Coord,
  b: Coord,
  allowDiagonal: boolean,
  heuristic: HeuristicId = 'auto',
): number {
  const dr = Math.abs(a.row - b.row);
  const dc = Math.abs(a.col - b.col);

  if (heuristic === 'manhattan' || (heuristic === 'auto' && !allowDiagonal)) {
    return dr + dc;
  }

  if (heuristic === 'euclidean') {
    return Number(Math.hypot(dr, dc).toFixed(4));
  }

  if (heuristic === 'chebyshev') {
    return Math.max(dr, dc);
  }

  const minDelta = Math.min(dr, dc);
  const maxDelta = Math.max(dr, dc);
  return Number((maxDelta + (Math.SQRT2 - 1) * minDelta).toFixed(4));
}
