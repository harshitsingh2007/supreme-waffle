import type { CellTerrain, Coord, GridState } from '../types/grid';

function shuffleInPlace<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}

function connectAnchorToOddLattice(terrain: CellTerrain[][], anchor: Coord, rows: number, cols: number): void {
  terrain[anchor.row][anchor.col] = 'empty';
  const targetRow = anchor.row % 2 === 1 ? anchor.row : anchor.row + 1 < rows - 1 ? anchor.row + 1 : Math.max(1, anchor.row - 1);
  const targetCol = anchor.col % 2 === 1 ? anchor.col : anchor.col + 1 < cols - 1 ? anchor.col + 1 : Math.max(1, anchor.col - 1);

  terrain[targetRow][anchor.col] = 'empty';
  terrain[targetRow][targetCol] = 'empty';
}

/**
 * Generates a spanning-tree corridor maze using Randomized Depth-First Search
 * (recursive backtracker) with a couple of extra loop openings for alternate paths.
 */
export function generateRandomizedDfsMaze(grid: GridState): CellTerrain[][] {
  const { rows, cols, start, target } = grid;
  const terrain: CellTerrain[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, (): CellTerrain => 'wall'),
  );

  const stack: Coord[] = [{ row: 1, col: 1 }];
  terrain[1][1] = 'empty';

  const directions: ReadonlyArray<readonly [number, number]> = [
    [-2, 0],
    [0, 2],
    [2, 0],
    [0, -2],
  ];

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const shuffled = shuffleInPlace([...directions]);
    let carved = false;

    for (const [dr, dc] of shuffled) {
      const nr = current.row + dr;
      const nc = current.col + dc;
      if (nr <= 0 || nr >= rows - 1 || nc <= 0 || nc >= cols - 1) continue;
      if (terrain[nr][nc] !== 'wall') continue;

      terrain[current.row + dr / 2][current.col + dc / 2] = 'empty';
      terrain[nr][nc] = 'empty';
      stack.push({ row: nr, col: nc });
      carved = true;
      break;
    }

    if (!carved) {
      stack.pop();
    }
  }

  // Braid ~6% of inner dead-end walls so weighted/heuristic comparisons show branching routes.
  for (let r = 2; r < rows - 2; r += 2) {
    for (let c = 1; c < cols - 1; c += 2) {
      if (terrain[r][c] === 'wall' && Math.random() < 0.06) {
        terrain[r][c] = 'empty';
      }
    }
  }

  connectAnchorToOddLattice(terrain, start, rows, cols);
  connectAnchorToOddLattice(terrain, target, rows, cols);

  return terrain;
}
