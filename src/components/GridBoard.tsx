import { useCallback, useEffect, useRef } from 'react';
import { coordKey, sameCoord } from '../lib/gridUtils';
import type { BrushTool, CellTerrain, Coord, GridState } from '../types/grid';
import { GridCell, type CellOverlay } from './GridCell';

export interface GridBoardProps {
  grid: GridState;
  brush: BrushTool;
  visitedSet: ReadonlySet<string>;
  frontierSet: ReadonlySet<string>;
  pathSet: ReadonlySet<string>;
  disabled?: boolean;
  onPaintCell: (row: number, col: number, nextTerrain: CellTerrain) => void;
  onMoveAnchor: (anchor: 'start' | 'target', coord: Coord) => void;
}

type DragMode =
  | { kind: 'none' }
  | { kind: 'anchor'; anchor: 'start' | 'target' }
  | { kind: 'paint'; value: CellTerrain };

export function GridBoard({
  grid,
  brush,
  visitedSet,
  frontierSet,
  pathSet,
  disabled = false,
  onPaintCell,
  onMoveAnchor,
}: GridBoardProps) {
  const dragModeRef = useRef<DragMode>({ kind: 'none' });
  const gridRef = useRef(grid);
  gridRef.current = grid;
  const brushRef = useRef(brush);
  brushRef.current = brush;
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;

  useEffect(() => {
    const endDrag = () => {
      dragModeRef.current = { kind: 'none' };
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    return () => {
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, []);

  const handleCellPointerDown = useCallback(
    (row: number, col: number) => {
      if (disabledRef.current) return;
      const currentGrid = gridRef.current;
      const coord = { row, col };

      if (sameCoord(coord, currentGrid.start)) {
        dragModeRef.current = { kind: 'anchor', anchor: 'start' };
        return;
      }
      if (sameCoord(coord, currentGrid.target)) {
        dragModeRef.current = { kind: 'anchor', anchor: 'target' };
        return;
      }

      const activeBrush = brushRef.current;
      const existing = currentGrid.terrain[row][col];
      const nextValue: CellTerrain =
        activeBrush === 'erase'
          ? 'empty'
          : existing === activeBrush
            ? 'empty'
            : activeBrush;

      dragModeRef.current = { kind: 'paint', value: nextValue };
      onPaintCell(row, col, nextValue);
    },
    [onPaintCell],
  );

  const handleCellPointerEnter = useCallback(
    (row: number, col: number) => {
      if (disabledRef.current) return;
      const mode = dragModeRef.current;
      if (mode.kind === 'none') return;

      const currentGrid = gridRef.current;
      const coord = { row, col };

      if (mode.kind === 'anchor') {
        const other = mode.anchor === 'start' ? currentGrid.target : currentGrid.start;
        if (!sameCoord(coord, other) && currentGrid.terrain[row][col] !== 'wall') {
          onMoveAnchor(mode.anchor, coord);
        }
        return;
      }

      if (!sameCoord(coord, currentGrid.start) && !sameCoord(coord, currentGrid.target)) {
        onPaintCell(row, col, mode.value);
      }
    },
    [onMoveAnchor, onPaintCell],
  );

  return (
    <section className="board-card" aria-label="Pathfinding grid canvas">
      <div
        className="grid-board"
        style={{
          gridTemplateColumns: `repeat(${grid.cols}, minmax(18px, 1fr))`,
        }}
      >
        {grid.terrain.map((rowCells, rowIdx) =>
          rowCells.map((terrain, colIdx) => {
            const key = coordKey(rowIdx, colIdx);
            const isStart = grid.start.row === rowIdx && grid.start.col === colIdx;
            const isTarget = grid.target.row === rowIdx && grid.target.col === colIdx;
            const overlay: CellOverlay = pathSet.has(key)
              ? 'path'
              : visitedSet.has(key)
                ? 'visited'
                : frontierSet.has(key)
                  ? 'frontier'
                  : 'none';

            return (
              <GridCell
                key={key}
                row={rowIdx}
                col={colIdx}
                terrain={terrain}
                overlay={overlay}
                isStart={isStart}
                isTarget={isTarget}
                onCellPointerDown={handleCellPointerDown}
                onCellPointerEnter={handleCellPointerEnter}
              />
            );
          }),
        )}
      </div>
    </section>
  );
}
