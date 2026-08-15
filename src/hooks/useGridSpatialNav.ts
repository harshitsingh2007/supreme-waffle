import { useCallback, useState } from 'react';
import type { Coord } from '../types/grid';

type Direction = 'ArrowUp' | 'ArrowRight' | 'ArrowDown' | 'ArrowLeft';

const EDGE_TOLERANCE_PX = 2;
const FALLBACK_AXIS_WEIGHT = 2;

function isElementVisible(el: HTMLElement): boolean {
  if (typeof el.checkVisibility === 'function') {
    return el.checkVisibility();
  }
  return el.getClientRects().length > 0;
}

function getOverlapLength(aStart: number, aEnd: number, bStart: number, bEnd: number): number {
  return Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart));
}

function selectSpatialCandidate(
  container: HTMLElement,
  currentEl: HTMLElement,
  direction: Direction,
): HTMLElement | null {
  const currentRect = currentEl.getBoundingClientRect();
  const currentCenterX = (currentRect.left + currentRect.right) / 2;
  const currentCenterY = (currentRect.top + currentRect.bottom) / 2;

  const candidates = Array.from(
    container.querySelectorAll<HTMLElement>('[role="gridcell"][data-row][data-col]'),
  ).filter((el) => el !== currentEl && isElementVisible(el));

  let bestAligned: { el: HTMLElement; gap: number; perpOffset: number } | null = null;
  let bestFallback: { el: HTMLElement; score: number } | null = null;

  for (const candidate of candidates) {
    const rect = candidate.getBoundingClientRect();
    let gap = -1;
    let overlaps = false;
    let perpOffset = 0;

    if (direction === 'ArrowRight') {
      if (rect.left < currentRect.right - EDGE_TOLERANCE_PX) continue;
      gap = Math.max(0, rect.left - currentRect.right);
      overlaps = getOverlapLength(currentRect.top, currentRect.bottom, rect.top, rect.bottom) > 0;
      perpOffset = Math.abs((rect.top + rect.bottom) / 2 - currentCenterY);
    } else if (direction === 'ArrowLeft') {
      if (rect.right > currentRect.left + EDGE_TOLERANCE_PX) continue;
      gap = Math.max(0, currentRect.left - rect.right);
      overlaps = getOverlapLength(currentRect.top, currentRect.bottom, rect.top, rect.bottom) > 0;
      perpOffset = Math.abs((rect.top + rect.bottom) / 2 - currentCenterY);
    } else if (direction === 'ArrowDown') {
      if (rect.top < currentRect.bottom - EDGE_TOLERANCE_PX) continue;
      gap = Math.max(0, rect.top - currentRect.bottom);
      overlaps = getOverlapLength(currentRect.left, currentRect.right, rect.left, rect.right) > 0;
      perpOffset = Math.abs((rect.left + rect.right) / 2 - currentCenterX);
    } else {
      if (rect.bottom > currentRect.top + EDGE_TOLERANCE_PX) continue;
      gap = Math.max(0, currentRect.top - rect.bottom);
      overlaps = getOverlapLength(currentRect.left, currentRect.right, rect.left, rect.right) > 0;
      perpOffset = Math.abs((rect.left + rect.right) / 2 - currentCenterX);
    }

    if (overlaps) {
      if (
        !bestAligned ||
        gap < bestAligned.gap ||
        (gap === bestAligned.gap && perpOffset < bestAligned.perpOffset)
      ) {
        bestAligned = { el: candidate, gap, perpOffset };
      }
    } else {
      const score = gap + FALLBACK_AXIS_WEIGHT * perpOffset;
      if (!bestFallback || score < bestFallback.score) {
        bestFallback = { el: candidate, score };
      }
    }
  }

  return bestAligned?.el ?? bestFallback?.el ?? null;
}

export function useGridSpatialNav(initialCoord: Coord) {
  const [activeCoord, setActiveCoord] = useState<Coord>(initialCoord);

  const handleGridKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    const key = event.key;
    if (
      key !== 'ArrowUp' &&
      key !== 'ArrowRight' &&
      key !== 'ArrowDown' &&
      key !== 'ArrowLeft'
    ) {
      return;
    }

    const composedTarget = event.nativeEvent.composedPath()[0];
    if (!(composedTarget instanceof HTMLElement)) return;
    if (
      composedTarget.matches(':read-write, select, input[type="range"], [role="slider"]') ||
      !composedTarget.matches('[role="gridcell"][data-row][data-col]')
    ) {
      return;
    }

    const candidate = selectSpatialCandidate(event.currentTarget, composedTarget, key);
    if (!candidate) {
      // Preserve native boundary scrolling when no cell exists in this direction.
      return;
    }

    const nextRow = Number(candidate.dataset.row);
    const nextCol = Number(candidate.dataset.col);
    if (Number.isNaN(nextRow) || Number.isNaN(nextCol)) return;

    event.preventDefault();
    setActiveCoord({ row: nextRow, col: nextCol });
    candidate.focus();
    candidate.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, []);

  return {
    activeCoord,
    setActiveCoord,
    handleGridKeyDown,
  };
}
