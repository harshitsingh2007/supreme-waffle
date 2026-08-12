import { createEmptyTerrain, sameCoord } from '../lib/gridUtils';
import type { CellTerrain, Coord, GridState } from '../types/grid';

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomEven(min: number, max: number): number | null {
  const first = min % 2 === 0 ? min : min + 1;
  if (first > max) return null;
  const count = Math.floor((max - first) / 2) + 1;
  return first + Math.floor(Math.random() * count) * 2;
}

function randomOdd(min: number, max: number): number {
  const first = min % 2 !== 0 ? min : min + 1;
  if (first > max) return min;
  const count = Math.floor((max - first) / 2) + 1;
  return first + Math.floor(Math.random() * count) * 2;
}

function divide(
  terrain: CellTerrain[][],
  rowStart: number,
  rowEnd: number,
  colStart: number,
  colEnd: number,
  start: Coord,
  target: Coord,
): void {
  const height = rowEnd - rowStart + 1;
  const width = colEnd - colStart + 1;
  if (height < 3 || width < 3) return;

  const horizontal = height > width ? true : width > height ? false : randomInt(0, 1) === 0;

  if (horizontal) {
    const wallRow = randomEven(rowStart + 1, rowEnd - 1);
    if (wallRow === null) return;
    const passageCol = randomOdd(colStart, colEnd);

    for (let c = colStart; c <= colEnd; c += 1) {
      if (c === passageCol) continue;
      const cell = { row: wallRow, col: c };
      if (!sameCoord(cell, start) && !sameCoord(cell, target)) {
        terrain[wallRow][c] = 'wall';
      }
    }

    divide(terrain, rowStart, wallRow - 1, colStart, colEnd, start, target);
    divide(terrain, wallRow + 1, rowEnd, colStart, colEnd, start, target);
  } else {
    const wallCol = randomEven(colStart + 1, colEnd - 1);
    if (wallCol === null) return;
    const passageRow = randomOdd(rowStart, rowEnd);

    for (let r = rowStart; r <= rowEnd; r += 1) {
      if (r === passageRow) continue;
      const cell = { row: r, col: wallCol };
      if (!sameCoord(cell, start) && !sameCoord(cell, target)) {
        terrain[r][wallCol] = 'wall';
      }
    }

    divide(terrain, rowStart, rowEnd, colStart, wallCol - 1, start, target);
    divide(terrain, rowStart, rowEnd, wallCol + 1, colEnd, start, target);
  }
}

/**
 * Generates a chambered maze using Recursive Division with guaranteed corridor gaps.
 */
export function generateRecursiveDivisionMaze(grid: GridState): CellTerrain[][] {
  const { rows, cols, start, target } = grid;
  const terrain = createEmptyTerrain(rows, cols);

  for (let r = 0; r < rows; r += 1) {
    if (!sameCoord({ row: r, col: 0 }, start) && !sameCoord({ row: r, col: 0 }, target)) {
      terrain[r][0] = 'wall';
    }
    if (!sameCoord({ row: r, col: cols - 1 }, start) && !sameCoord({ row: r, col: cols - 1 }, target)) {
      terrain[r][cols - 1] = 'wall';
    }
  }

  for (let c = 0; c < cols; c += 1) {
    if (!sameCoord({ row: 0, col: c }, start) && !sameCoord({ row: 0, col: c }, target)) {
      terrain[0][c] = 'wall';
    }
    if (!sameCoord({ row: rows - 1, col: c }, start) && !sameCoord({ row: rows - 1, col: c }, target)) {
      terrain[rows - 1][c] = 'wall';
    }
  }

  divide(terrain, 1, rows - 2, 1, cols - 2, start, target);
  terrain[start.row][start.col] = 'empty';
  terrain[target.row][target.col] = 'empty';
  return terrain;
}
