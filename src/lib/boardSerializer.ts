import { isInBounds, sameCoord } from './gridUtils';
import type { CellTerrain, Coord, GridState } from '../types/grid';

const VALID_TERRAIN = new Set<CellTerrain>(['empty', 'wall', 'weight']);

export function serializeGridSnapshot(grid: GridState): string {
  return JSON.stringify({
    version: 1,
    rows: grid.rows,
    cols: grid.cols,
    start: grid.start,
    target: grid.target,
    terrain: grid.terrain,
  });
}

function isValidCoord(value: unknown, rows: number, cols: number): value is Coord {
  if (!value || typeof value !== 'object') return false;
  const { row, col } = value as { row?: unknown; col?: unknown };
  return (
    Number.isInteger(row) &&
    Number.isInteger(col) &&
    isInBounds(row as number, col as number, rows, cols)
  );
}

export function parseGridSnapshot(rawJson: string): GridState | null {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || parsed.version !== 1) return null;

    const { rows, cols, start, target, terrain } = parsed;
    if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 3 || cols < 3) {
      return null;
    }
    if (!isValidCoord(start, rows, cols) || !isValidCoord(target, rows, cols)) {
      return null;
    }
    if (sameCoord(start, target)) {
      return null;
    }
    if (!Array.isArray(terrain) || terrain.length !== rows) {
      return null;
    }

    const sanitizedTerrain: CellTerrain[][] = [];
    for (let r = 0; r < rows; r += 1) {
      const row = terrain[r];
      if (!Array.isArray(row) || row.length !== cols) return null;
      const cleanRow: CellTerrain[] = [];
      for (let c = 0; c < cols; c += 1) {
        const cell = row[c] as CellTerrain;
        if (!VALID_TERRAIN.has(cell)) return null;
        cleanRow.push(cell);
      }
      sanitizedTerrain.push(cleanRow);
    }

    return {
      rows,
      cols,
      start: { row: start.row, col: start.col },
      target: { row: target.row, col: target.col },
      terrain: sanitizedTerrain,
    };
  } catch {
    return null;
  }
}
