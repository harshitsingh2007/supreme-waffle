import { useCallback, useEffect, useRef } from 'react';
import { useGridSpatialNav } from '../hooks/useGridSpatialNav';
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

  const { activeCoord, setActiveCoord, handleGridKeyDown } = useGridSpatialNav(grid.start);
  const effectiveActive =
    activeCoord.row < grid.rows && activeCoord.col < grid.cols
      ? activeCoord
      : grid.start;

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

  const toggleCellByBrush = useCallback(
    (row: number, col: number): CellTerrain | null => {
      const currentGrid = gridRef.current;
      const coord = { row, col };
      if (sameCoord(coord, currentGrid.start) || sameCoord(coord, currentGrid.target)) {
        return null;
      }
      const activeBrush = brushRef.current;
      const existing = currentGrid.terrain[row][col];
      return activeBrush === 'erase' ? 'empty' : existing === activeBrush ? 'empty' : activeBrush;
    },
    [],
  );

  const handleCellPointerDown = useCallback(
    (row: number, col: number) => {
      if (disabledRef.current) return;
      setActiveCoord({ row, col });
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

      const nextValue = toggleCellByBrush(row, col);
      if (nextValue === null) return;
      dragModeRef.current = { kind: 'paint', value: nextValue };
      onPaintCell(row, col, nextValue);
    },
    [onPaintCell, setActiveCoord, toggleCellByBrush],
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

  const handleCellKeyboardActivate = useCallback(
    (row: number, col: number) => {
      if (disabledRef.current) return;
      const nextValue = toggleCellByBrush(row, col);
      if (nextValue !== null) {
        onPaintCell(row, col, nextValue);
      }
    },
    [onPaintCell, toggleCellByBrush],
  );

  const handleCellFocus = useCallback(
    (row: number, col: number) => {
      setActiveCoord({ row, col });
    },
    [setActiveCoord],
  );

  return (
    <section className="board-card" aria-label="Pathfinding grid canvas">
      <div
        className="grid-board"
        role="grid"
        aria-label="Interactive pathfinding grid. Use arrow keys to move across cells and Enter or Space to apply the selected brush."
        aria-rowcount={grid.rows}
        aria-colcount={grid.cols}
        onKeyDown={handleGridKeyDown}
      >
        {grid.terrain.map((rowCells, rowIdx) => (
          <div
            key={rowIdx}
            role="row"
            className="grid-row"
            style={{
              gridTemplateColumns: `repeat(${grid.cols}, minmax(18px, 1fr))`,
            }}
          >
            {rowCells.map((terrain, colIdx) => {
              const key = coordKey(rowIdx, colIdx);
              const isStart = grid.start.row === rowIdx && grid.start.col === colIdx;
              const isTarget = grid.target.row === rowIdx && grid.target.col === colIdx;
              const isActiveFocus =
                effectiveActive.row === rowIdx && effectiveActive.col === colIdx;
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
                  isActiveFocus={isActiveFocus}
                  onCellPointerDown={handleCellPointerDown}
                  onCellPointerEnter={handleCellPointerEnter}
                  onCellKeyboardActivate={handleCellKeyboardActivate}
                  onCellFocus={handleCellFocus}
                />
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
