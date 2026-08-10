import { coordKey, getWalkableNeighbors, sameCoord } from '../lib/gridUtils';
import type { Coord, GridState, PathfindingOptions, PathfindingResult, StepEvent } from '../types/grid';
import { buildResult, reconstructPath } from './shared';

/**
 * Unweighted shortest-path solver using Breadth-First Search.
 * Note: BFS ignores terrain weights when ordering expansion, though final path
 * cost still reflects terrain weights crossed.
 */
export function runBfs(grid: GridState, options: PathfindingOptions): PathfindingResult {
  const startedAt = performance.now();
  const steps: StepEvent[] = [];
  const queue: Coord[] = [grid.start];
  let head = 0;

  const startKey = coordKey(grid.start.row, grid.start.col);
  const visited = new Set<string>([startKey]);
  const parents = new Map<string, Coord>();
  let visitedCount = 0;

  if (sameCoord(grid.start, grid.target)) {
    return buildResult('bfs', grid, steps, [grid.start], 1, startedAt);
  }

  while (head < queue.length) {
    const current = queue[head];
    head += 1;
    visitedCount += 1;
    steps.push({ kind: 'visit', row: current.row, col: current.col });

    if (sameCoord(current, grid.target)) {
      const path = reconstructPath(parents, grid.start, grid.target);
      return buildResult('bfs', grid, steps, path, visitedCount, startedAt);
    }

    const neighbors = getWalkableNeighbors(grid, current, options.allowDiagonal);
    for (const { coord } of neighbors) {
      const nKey = coordKey(coord.row, coord.col);
      if (visited.has(nKey)) continue;

      visited.add(nKey);
      parents.set(nKey, current);
      steps.push({ kind: 'frontier', row: coord.row, col: coord.col });
      queue.push(coord);
    }
  }

  return buildResult('bfs', grid, steps, [], visitedCount, startedAt);
}
