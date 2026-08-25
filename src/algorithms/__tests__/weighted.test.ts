import { describe, expect, it } from 'vitest';
import { compareAllAlgorithms } from '../index';
import { runAStar } from '../astar';
import { runBfs } from '../bfs';
import { runDijkstra } from '../dijkstra';
import { runGreedyBestFirst } from '../greedyBestFirst';
import { createEmptyTerrain } from '../../lib/gridUtils';
import type { GridState } from '../../types/grid';

describe('weighted pathfinding solvers', () => {
  it('routes around high-cost mud zones in A* and Dijkstra while BFS crosses straight through', () => {
    const terrain = createEmptyTerrain(5, 7);
    // Place mud barrier across the direct horizontal corridor at row 2, cols 2..4.
    // Going straight through costs 5 + 5 + 5 + 1 = 16; detouring above via row 1 costs 6.
    terrain[2][2] = 'weight';
    terrain[2][3] = 'weight';
    terrain[2][4] = 'weight';

    const grid: GridState = {
      rows: 5,
      cols: 7,
      terrain,
      start: { row: 2, col: 1 },
      target: { row: 2, col: 5 },
    };

    const astar = runAStar(grid, { allowDiagonal: false });
    const dijkstra = runDijkstra(grid, { allowDiagonal: false });
    const bfs = runBfs(grid, { allowDiagonal: false });
    const greedy = runGreedyBestFirst(grid, { allowDiagonal: false });

    expect(astar.found).toBe(true);
    expect(dijkstra.found).toBe(true);
    expect(astar.totalCost).toBe(dijkstra.totalCost);
    expect(astar.totalCost).toBe(6);
    expect(bfs.totalCost).toBe(16);
    expect(greedy.totalCost).toBe(16);
    expect(astar.visitedCount).toBeLessThanOrEqual(dijkstra.visitedCount);
  });

  it('produces identical optimal cost for A* and Dijkstra when 8-way diagonals are enabled', () => {
    const terrain = createEmptyTerrain(9, 11);
    terrain[4][5] = 'wall';
    terrain[3][5] = 'wall';
    terrain[5][5] = 'weight';
    terrain[6][5] = 'weight';

    const grid: GridState = {
      rows: 9,
      cols: 11,
      terrain,
      start: { row: 4, col: 1 },
      target: { row: 4, col: 9 },
    };

    const astar = runAStar(grid, { allowDiagonal: true });
    const dijkstra = runDijkstra(grid, { allowDiagonal: true });

    expect(astar.found).toBe(true);
    expect(dijkstra.found).toBe(true);
    expect(astar.totalCost).toBeCloseTo(dijkstra.totalCost, 2);
  });

  it('compares all six registered solvers cleanly', () => {
    const grid: GridState = {
      rows: 7,
      cols: 9,
      terrain: createEmptyTerrain(7, 9),
      start: { row: 3, col: 1 },
      target: { row: 3, col: 7 },
    };

    const results = compareAllAlgorithms(grid, { allowDiagonal: false });
    expect(results).toHaveLength(6);
    for (const res of results) {
      expect(res.found).toBe(true);
      expect(res.path.length).toBeGreaterThan(0);
    }
  });

  it('preserves optimal weighted path cost across admissible heuristics in A*', () => {
    const terrain = createEmptyTerrain(7, 9);
    terrain[3][4] = 'weight';
    terrain[2][4] = 'weight';
    terrain[4][4] = 'wall';

    const grid: GridState = {
      rows: 7,
      cols: 9,
      terrain,
      start: { row: 3, col: 1 },
      target: { row: 3, col: 7 },
    };

    const baseline = runDijkstra(grid, { allowDiagonal: true });
    for (const heuristic of ['auto', 'euclidean', 'chebyshev'] as const) {
      const astar = runAStar(grid, { allowDiagonal: true, heuristic });
      expect(astar.found).toBe(true);
      expect(astar.totalCost).toBeCloseTo(baseline.totalCost, 2);
    }
  });
});
