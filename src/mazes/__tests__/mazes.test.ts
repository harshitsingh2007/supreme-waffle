import { describe, expect, it } from 'vitest';
import { runBfs } from '../../algorithms/bfs';
import { createInitialGrid } from '../../lib/gridUtils';
import { generateMazeTerrain, MAZE_CATALOG } from '../index';

describe('maze generators', () => {
  it('generate valid dimensions and keep start and target walkable for every preset', () => {
    const baseGrid = createInitialGrid({ rows: 15, cols: 25 });

    for (const preset of MAZE_CATALOG) {
      const terrain = generateMazeTerrain(preset.id, baseGrid);
      expect(terrain).toHaveLength(baseGrid.rows);
      expect(terrain[0]).toHaveLength(baseGrid.cols);
      expect(terrain[baseGrid.start.row][baseGrid.start.col]).toBe('empty');
      expect(terrain[baseGrid.target.row][baseGrid.target.col]).toBe('empty');

      const nonEmptyCount = terrain
        .flat()
        .filter((cell) => cell !== 'empty').length;
      expect(nonEmptyCount).toBeGreaterThan(0);
    }
  });

  it('produce solvable mazes for Recursive Division and Randomized DFS', () => {
    const baseGrid = createInitialGrid({ rows: 15, cols: 25 });

    for (const mazeId of ['recursive-division', 'randomized-dfs'] as const) {
      const terrain = generateMazeTerrain(mazeId, baseGrid);
      const solvable = runBfs(
        {
          ...baseGrid,
          terrain,
        },
        { allowDiagonal: false },
      );

      expect(solvable.found).toBe(true);
      expect(solvable.pathLength).toBeGreaterThan(0);
    }
  });
});
