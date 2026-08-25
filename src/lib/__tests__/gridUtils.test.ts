import { describe, expect, it } from 'vitest';
import {
  createEmptyTerrain,
  createInitialGrid,
  getGridPresetDimensions,
  getWalkableNeighbors,
  GRID_PRESETS,
  heuristicDistance,
  WEIGHTED_TERRAIN_COST,
} from '../gridUtils';

describe('gridUtils', () => {
  it('initializes start and target on walkable coordinates within bounds', () => {
    const grid = createInitialGrid({ rows: 11, cols: 15 });
    expect(grid.terrain).toHaveLength(11);
    expect(grid.terrain[0]).toHaveLength(15);
    expect(grid.terrain[grid.start.row][grid.start.col]).toBe('empty');
    expect(grid.terrain[grid.target.row][grid.target.col]).toBe('empty');
  });

  it('prevents diagonal corner cutting when an adjacent cardinal cell is a wall', () => {
    const terrain = createEmptyTerrain(3, 3);
    terrain[0][1] = 'wall';
    const grid = {
      rows: 3,
      cols: 3,
      terrain,
      start: { row: 1, col: 1 },
      target: { row: 0, col: 2 },
    };

    const neighbors = getWalkableNeighbors(grid, { row: 1, col: 1 }, true);
    const coords = neighbors.map((n) => `${n.coord.row},${n.coord.col}`);

    // (0,1) is a wall, so both (0,0) and (0,2) diagonals must be blocked to prevent corner cutting.
    expect(coords).not.toContain('0,1');
    expect(coords).not.toContain('0,0');
    expect(coords).not.toContain('0,2');
    // Lower diagonals (2,0) and (2,2) have clear cardinal flanks and remain valid.
    expect(coords).toContain('2,0');
    expect(coords).toContain('2,2');
  });

  it('assigns weighted mud cost on entry', () => {
    const terrain = createEmptyTerrain(3, 3);
    terrain[1][2] = 'weight';
    const grid = {
      rows: 3,
      cols: 3,
      terrain,
      start: { row: 1, col: 1 },
      target: { row: 1, col: 2 },
    };

    const neighbors = getWalkableNeighbors(grid, { row: 1, col: 1 }, false);
    const right = neighbors.find((n) => n.coord.row === 1 && n.coord.col === 2);
    expect(right?.cost).toBe(WEIGHTED_TERRAIN_COST);
  });

  it('computes Manhattan, Octile, Euclidean, and Chebyshev heuristics accurately', () => {
    const a = { row: 2, col: 3 };
    const b = { row: 6, col: 8 };
    expect(heuristicDistance(a, b, false)).toBe(9);
    expect(heuristicDistance(a, b, true)).toBeCloseTo(5 + (Math.SQRT2 - 1) * 4, 3);
    expect(heuristicDistance(a, b, true, 'manhattan')).toBe(9);
    expect(heuristicDistance(a, b, true, 'euclidean')).toBeCloseTo(Math.hypot(4, 5), 3);
    expect(heuristicDistance(a, b, true, 'chebyshev')).toBe(5);
  });

  it('provides valid bounds and walkable anchors across all grid size presets', () => {
    expect(GRID_PRESETS.length).toBeGreaterThanOrEqual(3);
    for (const preset of GRID_PRESETS) {
      const dims = getGridPresetDimensions(preset.id);
      const grid = createInitialGrid(dims);
      expect(grid.rows).toBe(preset.dimensions.rows);
      expect(grid.cols).toBe(preset.dimensions.cols);
      expect(grid.terrain[grid.start.row][grid.start.col]).toBe('empty');
      expect(grid.terrain[grid.target.row][grid.target.col]).toBe('empty');
    }
  });
});
