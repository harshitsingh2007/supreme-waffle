import { memo } from 'react';
import type { CellTerrain } from '../types/grid';
import { StartAnchorIcon, TargetAnchorIcon, WeightIcon } from './Icons';

export type CellOverlay = 'none' | 'frontier' | 'visited' | 'path';

export interface GridCellProps {
  row: number;
  col: number;
  terrain: CellTerrain;
  overlay: CellOverlay;
  isStart: boolean;
  isTarget: boolean;
  onCellPointerDown: (row: number, col: number) => void;
  onCellPointerEnter: (row: number, col: number) => void;
}

function buildCellLabel(
  row: number,
  col: number,
  terrain: CellTerrain,
  overlay: CellOverlay,
  isStart: boolean,
  isTarget: boolean,
): string {
  const parts = [`Row ${row + 1}, Column ${col + 1}`];
  if (isStart) {
    parts.push('Start node');
  } else if (isTarget) {
    parts.push('Target node');
  } else if (terrain === 'wall') {
    parts.push('Wall');
  } else if (terrain === 'weight') {
    parts.push('Mud weight cost 5');
  } else {
    parts.push('Open cell');
  }

  if (overlay !== 'none' && !isStart && !isTarget) {
    parts.push(overlay);
  }
  return parts.join(', ');
}

export const GridCell = memo(function GridCell({
  row,
  col,
  terrain,
  overlay,
  isStart,
  isTarget,
  onCellPointerDown,
  onCellPointerEnter,
}: GridCellProps) {
  const stateClass = isStart
    ? 'is-start'
    : isTarget
      ? 'is-target'
      : terrain === 'wall'
        ? 'is-wall'
        : overlay === 'path'
          ? 'is-path'
          : overlay === 'visited'
            ? 'is-visited'
            : overlay === 'frontier'
              ? 'is-frontier'
              : terrain === 'weight'
                ? 'is-weight'
                : 'is-empty';

  const weightModifier = terrain === 'weight' && !isStart && !isTarget ? ' has-weight' : '';

  return (
    <button
      type="button"
      className={`grid-cell ${stateClass}${weightModifier}`}
      data-row={row}
      data-col={col}
      aria-label={buildCellLabel(row, col, terrain, overlay, isStart, isTarget)}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        onCellPointerDown(row, col);
      }}
      onPointerEnter={() => onCellPointerEnter(row, col)}
    >
      {isStart ? (
        <StartAnchorIcon />
      ) : isTarget ? (
        <TargetAnchorIcon />
      ) : terrain === 'weight' ? (
        <WeightIcon />
      ) : null}
    </button>
  );
});
