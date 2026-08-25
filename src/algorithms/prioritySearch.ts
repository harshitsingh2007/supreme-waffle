import { coordKey, getWalkableNeighbors, heuristicDistance, sameCoord } from '../lib/gridUtils';
import { MinHeap } from '../lib/priorityQueue';
import type { AlgorithmId, Coord, GridState, PathfindingOptions, PathfindingResult, StepEvent } from '../types/grid';
import { buildResult, reconstructPath } from './shared';

interface QueueEntry {
  coord: Coord;
  g: number;
  h: number;
  f: number;
  seq: number;
}

export type ScoreFn = (g: number, h: number) => number;

/**
 * Shared priority-queue graph traversal used by Dijkstra, A*, and Greedy Best-First.
 * When `relaxDistances` is true, nodes may be re-queued with strictly lower `g` costs
 * to guarantee optimal weighted paths (given an admissible heuristic).
 */
export function runPrioritySearch(
  algorithmId: AlgorithmId,
  grid: GridState,
  options: PathfindingOptions,
  scoreFn: ScoreFn,
  relaxDistances: boolean,
): PathfindingResult {
  const startedAt = performance.now();
  const steps: StepEvent[] = [];

  if (sameCoord(grid.start, grid.target)) {
    return buildResult(algorithmId, grid, steps, [grid.start], 1, startedAt);
  }

  let seq = 0;
  const heap = new MinHeap<QueueEntry>((a, b) => {
    if (a.f !== b.f) return a.f - b.f;
    if (a.h !== b.h) return a.h - b.h;
    return a.seq - b.seq;
  });

  const startKey = coordKey(grid.start.row, grid.start.col);
  const startH = heuristicDistance(
    grid.start,
    grid.target,
    options.allowDiagonal,
    options.heuristic,
  );

  heap.push({
    coord: grid.start,
    g: 0,
    h: startH,
    f: scoreFn(0, startH),
    seq: seq++,
  });

  const bestG = new Map<string, number>([[startKey, 0]]);
  const settled = new Set<string>();
  const parents = new Map<string, Coord>();
  let visitedCount = 0;

  while (!heap.isEmpty()) {
    const current = heap.pop() as QueueEntry;
    const key = coordKey(current.coord.row, current.coord.col);

    if (settled.has(key)) continue;
    settled.add(key);
    visitedCount += 1;
    steps.push({ kind: 'visit', row: current.coord.row, col: current.coord.col });

    if (sameCoord(current.coord, grid.target)) {
      const path = reconstructPath(parents, grid.start, grid.target);
      return buildResult(algorithmId, grid, steps, path, visitedCount, startedAt);
    }

    const neighbors = getWalkableNeighbors(grid, current.coord, options.allowDiagonal);
    for (const { coord, cost } of neighbors) {
      const nKey = coordKey(coord.row, coord.col);
      if (settled.has(nKey)) continue;

      const tentativeG = current.g + cost;
      const previousG = bestG.get(nKey);

      if (relaxDistances) {
        if (previousG !== undefined && tentativeG >= previousG) {
          continue;
        }
      } else if (previousG !== undefined) {
        continue;
      }

      bestG.set(nKey, tentativeG);
      parents.set(nKey, current.coord);
      const h = heuristicDistance(
        coord,
        grid.target,
        options.allowDiagonal,
        options.heuristic,
      );
      steps.push({ kind: 'frontier', row: coord.row, col: coord.col });

      heap.push({
        coord,
        g: tentativeG,
        h,
        f: scoreFn(tentativeG, h),
        seq: seq++,
      });
    }
  }

  return buildResult(algorithmId, grid, steps, [], visitedCount, startedAt);
}
