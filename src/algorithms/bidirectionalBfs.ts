import { coordKey, getWalkableNeighbors, sameCoord } from '../lib/gridUtils';
import type { Coord, GridState, PathfindingOptions, PathfindingResult, StepEvent } from '../types/grid';
import { buildResult, reconstructPath } from './shared';

function joinBidirectionalPath(
  parentsStart: Map<string, Coord>,
  parentsTarget: Map<string, Coord>,
  start: Coord,
  target: Coord,
  leftNode: Coord,
  rightNode: Coord,
): Coord[] {
  const fromStart = reconstructPath(parentsStart, start, leftNode);
  const toTarget: Coord[] = [];
  let cursor: Coord | undefined = rightNode;
  const targetKey = coordKey(target.row, target.col);

  while (cursor) {
    toTarget.push(cursor);
    const key = coordKey(cursor.row, cursor.col);
    if (key === targetKey) break;
    cursor = parentsTarget.get(key);
  }

  return [...fromStart, ...toTarget];
}

/**
 * Bidirectional Breadth-First Search alternating frontier layers from start
 * and target until both frontiers meet.
 */
export function runBidirectionalBfs(
  grid: GridState,
  options: PathfindingOptions,
): PathfindingResult {
  const startedAt = performance.now();
  const steps: StepEvent[] = [];

  if (sameCoord(grid.start, grid.target)) {
    return buildResult('bidirectional-bfs', grid, steps, [grid.start], 1, startedAt);
  }

  const startKey = coordKey(grid.start.row, grid.start.col);
  const targetKey = coordKey(grid.target.row, grid.target.col);

  let frontierA: Coord[] = [grid.start];
  let frontierB: Coord[] = [grid.target];
  const visitedA = new Set<string>([startKey]);
  const visitedB = new Set<string>([targetKey]);
  const parentsA = new Map<string, Coord>();
  const parentsB = new Map<string, Coord>();
  let visitedCount = 0;

  while (frontierA.length > 0 && frontierB.length > 0) {
    // Expand one full BFS layer from start
    const nextFrontierA: Coord[] = [];
    for (const current of frontierA) {
      visitedCount += 1;
      steps.push({ kind: 'visit', row: current.row, col: current.col });

      for (const { coord } of getWalkableNeighbors(grid, current, options.allowDiagonal)) {
        const nKey = coordKey(coord.row, coord.col);
        if (visitedB.has(nKey)) {
          const path = joinBidirectionalPath(
            parentsA,
            parentsB,
            grid.start,
            grid.target,
            current,
            coord,
          );
          return buildResult('bidirectional-bfs', grid, steps, path, visitedCount, startedAt);
        }
        if (visitedA.has(nKey)) continue;

        visitedA.add(nKey);
        parentsA.set(nKey, current);
        steps.push({ kind: 'frontier', row: coord.row, col: coord.col });
        nextFrontierA.push(coord);
      }
    }
    frontierA = nextFrontierA;
    if (frontierA.length === 0) break;

    // Expand one full BFS layer from target
    const nextFrontierB: Coord[] = [];
    for (const current of frontierB) {
      visitedCount += 1;
      steps.push({ kind: 'visit', row: current.row, col: current.col });

      for (const { coord } of getWalkableNeighbors(grid, current, options.allowDiagonal)) {
        const nKey = coordKey(coord.row, coord.col);
        if (visitedA.has(nKey)) {
          const path = joinBidirectionalPath(
            parentsA,
            parentsB,
            grid.start,
            grid.target,
            coord,
            current,
          );
          return buildResult('bidirectional-bfs', grid, steps, path, visitedCount, startedAt);
        }
        if (visitedB.has(nKey)) continue;

        visitedB.add(nKey);
        parentsB.set(nKey, current);
        steps.push({ kind: 'frontier', row: coord.row, col: coord.col });
        nextFrontierB.push(coord);
      }
    }
    frontierB = nextFrontierB;
  }

  return buildResult('bidirectional-bfs', grid, steps, [], visitedCount, startedAt);
}
