import { coordKey, getCellWeight, sameCoord } from '../lib/gridUtils';
import type { AlgorithmId, Coord, GridState, PathfindingResult, StepEvent } from '../types/grid';

export function reconstructPath(
  parents: Map<string, Coord>,
  start: Coord,
  target: Coord,
): Coord[] {
  const path: Coord[] = [];
  let current: Coord | undefined = target;
  const startKey = coordKey(start.row, start.col);

  while (current) {
    path.push(current);
    const key = coordKey(current.row, current.col);
    if (key === startKey) {
      path.reverse();
      return path;
    }
    current = parents.get(key);
  }

  return [];
}

export function calculatePathCost(grid: GridState, path: Coord[]): number {
  if (path.length <= 1) return 0;

  let total = 0;
  for (let i = 1; i < path.length; i += 1) {
    const prev = path[i - 1];
    const curr = path[i];
    const isDiagonal = prev.row !== curr.row && prev.col !== curr.col;
    const baseWeight = getCellWeight(grid.terrain[curr.row][curr.col]);
    total += isDiagonal ? baseWeight * Math.SQRT2 : baseWeight;
  }

  return Number(total.toFixed(2));
}

export function buildResult(
  algorithmId: AlgorithmId,
  grid: GridState,
  steps: StepEvent[],
  path: Coord[],
  visitedCount: number,
  startedAt: number,
): PathfindingResult {
  const found = path.length > 0 && sameCoord(path[0], grid.start) && sameCoord(path[path.length - 1], grid.target);

  return {
    algorithmId,
    steps,
    path: found ? path : [],
    visitedCount,
    pathLength: found ? Math.max(0, path.length - 1) : 0,
    totalCost: found ? calculatePathCost(grid, path) : 0,
    elapsedMs: Number((performance.now() - startedAt).toFixed(2)),
    found,
  };
}
