import { createEmptyTerrain, isInBounds, sameCoord } from '../lib/gridUtils';
import type { CellTerrain, GridState } from '../types/grid';

/**
 * Generates random obstacle walls at ~26% density, preserving start and target.
 */
export function generateRandomScatter(grid: GridState): CellTerrain[][] {
  const { rows, cols, start, target } = grid;
  const terrain = createEmptyTerrain(rows, cols);

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (sameCoord({ row: r, col: c }, start) || sameCoord({ row: r, col: c }, target)) {
        continue;
      }
      if (Math.random() < 0.26) {
        terrain[r][c] = 'wall';
      }
    }
  }

  return terrain;
}

/**
 * Generates clustered weighted terrain ("mud" cost = 5) with sparse boulders,
 * highlighting the difference between weighted (A*, Dijkstra) and unweighted (BFS, Greedy) solvers.
 */
export function generateWeightedSwamp(grid: GridState): CellTerrain[][] {
  const { rows, cols, start, target } = grid;
  const terrain = createEmptyTerrain(rows, cols);

  const clusterCount = Math.max(4, Math.floor((rows * cols) / 140));
  for (let i = 0; i < clusterCount; i += 1) {
    const cr = Math.floor(Math.random() * rows);
    const cc = Math.floor(cols * 0.2 + Math.random() * cols * 0.6);
    const radius = 2 + Math.floor(Math.random() * 2);

    for (let dr = -radius; dr <= radius; dr += 1) {
      for (let dc = -radius; dc <= radius; dc += 1) {
        if (dr * dr + dc * dc > radius * radius) continue;
        const nr = cr + dr;
        const nc = cc + dc;
        if (!isInBounds(nr, nc, rows, cols)) continue;
        if (sameCoord({ row: nr, col: nc }, start) || sameCoord({ row: nr, col: nc }, target)) {
          continue;
        }
        terrain[nr][nc] = 'weight';
      }
    }
  }

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (sameCoord({ row: r, col: c }, start) || sameCoord({ row: r, col: c }, target)) {
        continue;
      }
      if (terrain[r][c] === 'empty' && Math.random() < 0.08) {
        terrain[r][c] = 'wall';
      }
    }
  }

  return terrain;
}

/**
 * Generates a concentric rectangular spiral maze with openings on alternating sides.
 */
export function generateSpiralPreset(grid: GridState): CellTerrain[][] {
  const { rows, cols, start, target } = grid;
  const terrain = createEmptyTerrain(rows, cols);

  let top = 1;
  let bottom = rows - 2;
  let left = 1;
  let right = cols - 2;
  let step = 0;

  while (top < bottom - 1 && left < right - 1) {
    for (let c = left; c <= right; c += 1) {
      if (!(step % 4 === 0 && c === left + 1)) terrain[top][c] = 'wall';
    }
    for (let r = top; r <= bottom; r += 1) {
      if (!(step % 4 === 1 && r === top + 1)) terrain[r][right] = 'wall';
    }
    for (let c = right; c >= left; c -= 1) {
      if (!(step % 4 === 2 && c === right - 1)) terrain[bottom][c] = 'wall';
    }
    for (let r = bottom; r >= top; r -= 1) {
      if (!(step % 4 === 3 && r === bottom - 1)) terrain[r][left] = 'wall';
    }

    top += 2;
    bottom -= 2;
    left += 2;
    right -= 2;
    step += 1;
  }

  terrain[start.row][start.col] = 'empty';
  terrain[target.row][target.col] = 'empty';

  return terrain;
}
