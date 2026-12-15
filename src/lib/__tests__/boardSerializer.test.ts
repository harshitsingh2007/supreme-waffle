import { describe, expect, it } from 'vitest';
import { createInitialGrid } from '../gridUtils';
import { parseGridSnapshot, serializeGridSnapshot } from '../boardSerializer';

describe('boardSerializer', () => {
  it('round-trips a grid state with walls and weighted terrain intact', () => {
    const grid = createInitialGrid({ rows: 5, cols: 7 });
    grid.terrain[1][2] = 'wall';
    grid.terrain[3][4] = 'weight';

    const raw = serializeGridSnapshot(grid);
    const restored = parseGridSnapshot(raw);

    expect(restored).not.toBeNull();
    expect(restored?.rows).toBe(5);
    expect(restored?.cols).toBe(7);
    expect(restored?.terrain[1][2]).toBe('wall');
    expect(restored?.terrain[3][4]).toBe('weight');
  });

  it('rejects malformed JSON, overlapping anchors, and invalid terrain entries', () => {
    expect(parseGridSnapshot('not json')).toBeNull();

    const grid = createInitialGrid({ rows: 5, cols: 7 });
    const overlapping = JSON.stringify({
      version: 1,
      rows: 5,
      cols: 7,
      start: { row: 1, col: 1 },
      target: { row: 1, col: 1 },
      terrain: grid.terrain,
    });
    expect(parseGridSnapshot(overlapping)).toBeNull();

    const badCell = JSON.stringify({
      version: 1,
      rows: 5,
      cols: 7,
      start: grid.start,
      target: grid.target,
      terrain: grid.terrain.map((row, r) => (r === 0 ? ['lava', ...row.slice(1)] : row)),
    });
    expect(parseGridSnapshot(badCell)).toBeNull();
  });
});
