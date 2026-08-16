import { describe, expect, it } from 'vitest';
import { runBfs } from '../bfs';
import { runBidirectionalBfs } from '../bidirectionalBfs';
import { runDfs } from '../dfs';
import { createEmptyTerrain } from '../../lib/gridUtils';
import type { Coord, GridState } from '../../types/grid';

function assertContiguousWalkablePath(grid: GridState, path: Coord[], allowDiagonal: boolean): void {
  expect(path.length).toBeGreaterThanOrEqual(1);
  expect(path[0]).toEqual(grid.start);
  expect(path[path.length - 1]).toEqual(grid.target);

  for (let i = 0; i < path.length; i += 1) {
    const cell = path[i];
    expect(grid.terrain[cell.row][cell.col]).not.toBe('wall');
    if (i > 0) {
      const dr = Math.abs(cell.row - path[i - 1].row);
      const dc = Math.abs(cell.col - path[i - 1].col);
      expect(Math.max(dr, dc)).toBe(1);
      if (!allowDiagonal) {
        expect(dr + dc).toBe(1);
      }
    }
  }
}

describe('unweighted pathfinding solvers', () => {
  it('finds identical minimum step counts on a walled corridor for BFS and Bi-BFS', () => {
    const terrain = createEmptyTerrain(7, 9);
    for (let r = 0; r < 6; r += 1) {
      terrain[r][4] = 'wall';
    }

    const grid: GridState = {
      rows: 7,
      cols: 9,
      terrain,
      start: { row: 1, col: 1 },
      target: { row: 1, col: 7 },
    };

    const bfs = runBfs(grid, { allowDiagonal: false });
    const biBfs = runBidirectionalBfs(grid, { allowDiagonal: false });
    const dfs = runDfs(grid, { allowDiagonal: false });

    expect(bfs.found).toBe(true);
    expect(biBfs.found).toBe(true);
    expect(dfs.found).toBe(true);

    expect(bfs.pathLength).toBe(16);
    expect(biBfs.pathLength).toBe(16);
    assertContiguousWalkablePath(grid, bfs.path, false);
    assertContiguousWalkablePath(grid, biBfs.path, false);
    assertContiguousWalkablePath(grid, dfs.path, false);
  });

  it('reports found=false when target is sealed behind walls', () => {
    const terrain = createEmptyTerrain(5, 5);
    for (let r = 0; r < 5; r += 1) {
      terrain[r][2] = 'wall';
    }

    const grid: GridState = {
      rows: 5,
      cols: 5,
      terrain,
      start: { row: 2, col: 0 },
      target: { row: 2, col: 4 },
    };

    for (const solver of [runBfs, runBidirectionalBfs, runDfs]) {
      const result = solver(grid, { allowDiagonal: true });
      expect(result.found).toBe(false);
      expect(result.path).toEqual([]);
      expect(result.pathLength).toBe(0);
      expect(result.totalCost).toBe(0);
    }
  });

  it('handles start equal to target cleanly', () => {
    const grid: GridState = {
      rows: 5,
      cols: 5,
      terrain: createEmptyTerrain(5, 5),
      start: { row: 2, col: 2 },
      target: { row: 2, col: 2 },
    };

    for (const solver of [runBfs, runBidirectionalBfs, runDfs]) {
      const result = solver(grid, { allowDiagonal: false });
      expect(result.found).toBe(true);
      expect(result.path).toEqual([{ row: 2, col: 2 }]);
      expect(result.pathLength).toBe(0);
      expect(result.totalCost).toBe(0);
    }
  });

  it('finds exact 1-step path when start and target are adjacent', () => {
    const grid: GridState = {
      rows: 5,
      cols: 5,
      terrain: createEmptyTerrain(5, 5),
      start: { row: 2, col: 2 },
      target: { row: 2, col: 3 },
    };

    for (const solver of [runBfs, runBidirectionalBfs]) {
      const result = solver(grid, { allowDiagonal: false });
      expect(result.found).toBe(true);
      expect(result.path).toEqual([
        { row: 2, col: 2 },
        { row: 2, col: 3 },
      ]);
      expect(result.pathLength).toBe(1);
      expect(result.totalCost).toBe(1);
    }
  });
});
