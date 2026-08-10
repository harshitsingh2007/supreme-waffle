import { coordKey, getWalkableNeighbors, sameCoord } from '../lib/gridUtils';
import type { Coord, GridState, PathfindingOptions, PathfindingResult, StepEvent } from '../types/grid';
import { buildResult, reconstructPath } from './shared';

/**
 * Depth-First Search exploratory solver. Finds a valid path when reachable,
 * without guaranteeing shortest distance.
 */
export function runDfs(grid: GridState, options: PathfindingOptions): PathfindingResult {
  const startedAt = performance.now();
  const steps: StepEvent[] = [];
  const stack: Coord[] = [grid.start];
  const visited = new Set<string>();
  const parents = new Map<string, Coord>();
  let visitedCount = 0;

  if (sameCoord(grid.start, grid.target)) {
    return buildResult('dfs', grid, steps, [grid.start], 1, startedAt);
  }

  while (stack.length > 0) {
    const current = stack.pop() as Coord;
    const key = coordKey(current.row, current.col);
    if (visited.has(key)) continue;

    visited.add(key);
    visitedCount += 1;
    steps.push({ kind: 'visit', row: current.row, col: current.col });

    if (sameCoord(current, grid.target)) {
      const path = reconstructPath(parents, grid.start, grid.target);
      return buildResult('dfs', grid, steps, path, visitedCount, startedAt);
    }

    const neighbors = getWalkableNeighbors(grid, current, options.allowDiagonal);
    for (let i = neighbors.length - 1; i >= 0; i -= 1) {
      const next = neighbors[i].coord;
      const nKey = coordKey(next.row, next.col);
      if (visited.has(nKey)) continue;

      parents.set(nKey, current);
      steps.push({ kind: 'frontier', row: next.row, col: next.col });
      stack.push(next);
    }
  }

  return buildResult('dfs', grid, steps, [], visitedCount, startedAt);
}
