import { useCallback, useEffect, useRef, useState } from 'react';
import { runAlgorithm } from '../algorithms';
import { coordKey } from '../lib/gridUtils';
import type {
  AlgorithmId,
  GridState,
  HeuristicId,
  PathfindingResult,
  PlaybackStatus,
} from '../types/grid';

interface PlaybackSnapshot {
  status: PlaybackStatus;
  visitedSet: ReadonlySet<string>;
  frontierSet: ReadonlySet<string>;
  pathSet: ReadonlySet<string>;
  result: PathfindingResult | null;
  visitedSoFar: number;
  pathStepsSoFar: number;
}

const EMPTY_SET: ReadonlySet<string> = new Set();

const INITIAL_SNAPSHOT: PlaybackSnapshot = {
  status: 'idle',
  visitedSet: EMPTY_SET,
  frontierSet: EMPTY_SET,
  pathSet: EMPTY_SET,
  result: null,
  visitedSoFar: 0,
  pathStepsSoFar: 0,
};

function computeBatchAndDelay(speed: number): { batchSize: number; delayMs: number } {
  if (speed >= 85) {
    return { batchSize: Math.round((speed - 75) / 2), delayMs: 12 };
  }
  if (speed >= 45) {
    return { batchSize: 2, delayMs: Math.round(90 - speed) };
  }
  return { batchSize: 1, delayMs: Math.round(210 - speed * 3.2) };
}

export function usePathfindingRunner(
  algorithmId: AlgorithmId,
  allowDiagonal: boolean,
  speed: number,
  heuristic: HeuristicId = 'auto',
) {
  const [snapshot, setSnapshot] = useState<PlaybackSnapshot>(INITIAL_SNAPSHOT);

  const timerRef = useRef<number | null>(null);
  const speedRef = useRef(speed);
  speedRef.current = speed;

  const activeResultRef = useRef<PathfindingResult | null>(null);
  const stepCursorRef = useRef(0);
  const pathCursorRef = useRef(0);
  const visitedRef = useRef<Set<string>>(new Set());
  const frontierRef = useRef<Set<string>>(new Set());
  const pathRef = useRef<Set<string>>(new Set());

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const applyStepsRange = useCallback((result: PathfindingResult, count: number): boolean => {
    let changed = false;
    for (let i = 0; i < count && stepCursorRef.current < result.steps.length; i += 1) {
      const step = result.steps[stepCursorRef.current];
      stepCursorRef.current += 1;
      const key = coordKey(step.row, step.col);
      if (step.kind === 'frontier') {
        if (!visitedRef.current.has(key)) {
          frontierRef.current.add(key);
        }
      } else {
        frontierRef.current.delete(key);
        visitedRef.current.add(key);
      }
      changed = true;
    }

    if (stepCursorRef.current >= result.steps.length) {
      for (let i = 0; i < Math.max(1, Math.min(count, 3)) && pathCursorRef.current < result.path.length; i += 1) {
        const node = result.path[pathCursorRef.current];
        pathCursorRef.current += 1;
        pathRef.current.add(coordKey(node.row, node.col));
        changed = true;
      }
    }

    return changed;
  }, []);

  const syncSnapshot = useCallback((status: PlaybackStatus) => {
    const result = activeResultRef.current;
    setSnapshot({
      status,
      visitedSet: new Set(visitedRef.current),
      frontierSet: new Set(frontierRef.current),
      pathSet: new Set(pathRef.current),
      result,
      visitedSoFar: visitedRef.current.size,
      pathStepsSoFar: Math.max(0, pathRef.current.size - 1),
    });
  }, []);

  const scheduleTick = useCallback(() => {
    clearTimer();
    const result = activeResultRef.current;
    if (!result) return;

    const isDone =
      stepCursorRef.current >= result.steps.length &&
      pathCursorRef.current >= result.path.length;

    if (isDone) {
      syncSnapshot('completed');
      return;
    }

    const { batchSize, delayMs } = computeBatchAndDelay(speedRef.current);
    applyStepsRange(result, batchSize);

    const finishedNow =
      stepCursorRef.current >= result.steps.length &&
      pathCursorRef.current >= result.path.length;

    if (finishedNow) {
      syncSnapshot('completed');
      return;
    }

    syncSnapshot('running');
    timerRef.current = window.setTimeout(scheduleTick, delayMs);
  }, [applyStepsRange, clearTimer, syncSnapshot]);

  const resetVisualization = useCallback(() => {
    clearTimer();
    activeResultRef.current = null;
    stepCursorRef.current = 0;
    pathCursorRef.current = 0;
    visitedRef.current = new Set();
    frontierRef.current = new Set();
    pathRef.current = new Set();
    setSnapshot(INITIAL_SNAPSHOT);
  }, [clearTimer]);

  const startVisualization = useCallback(
    (grid: GridState) => {
      clearTimer();
      const result = runAlgorithm(algorithmId, grid, { allowDiagonal, heuristic });
      activeResultRef.current = result;
      stepCursorRef.current = 0;
      pathCursorRef.current = 0;
      visitedRef.current = new Set();
      frontierRef.current = new Set();
      pathRef.current = new Set();
      scheduleTick();
    },
    [algorithmId, allowDiagonal, clearTimer, heuristic, scheduleTick],
  );

  const pauseVisualization = useCallback(() => {
    clearTimer();
    if (activeResultRef.current) {
      syncSnapshot('paused');
    }
  }, [clearTimer, syncSnapshot]);

  const resumeVisualization = useCallback(() => {
    if (activeResultRef.current) {
      scheduleTick();
    }
  }, [scheduleTick]);

  const stepForward = useCallback(
    (grid: GridState) => {
      clearTimer();
      if (!activeResultRef.current || snapshot.status === 'completed') {
        const result = runAlgorithm(algorithmId, grid, { allowDiagonal, heuristic });
        activeResultRef.current = result;
        stepCursorRef.current = 0;
        pathCursorRef.current = 0;
        visitedRef.current = new Set();
        frontierRef.current = new Set();
        pathRef.current = new Set();
      }

      const result = activeResultRef.current;
      if (!result) return;

      applyStepsRange(result, 1);
      const finished =
        stepCursorRef.current >= result.steps.length &&
        pathCursorRef.current >= result.path.length;
      syncSnapshot(finished ? 'completed' : 'paused');
    },
    [algorithmId, allowDiagonal, applyStepsRange, clearTimer, heuristic, snapshot.status, syncSnapshot],
  );

  const instantSolve = useCallback(
    (
      grid: GridState,
      nextAlgoId: AlgorithmId = algorithmId,
      nextDiagonal = allowDiagonal,
      nextHeuristic: HeuristicId = heuristic,
    ) => {
      clearTimer();
      const result = runAlgorithm(nextAlgoId, grid, {
        allowDiagonal: nextDiagonal,
        heuristic: nextHeuristic,
      });
      activeResultRef.current = result;
      stepCursorRef.current = result.steps.length;
      pathCursorRef.current = result.path.length;
      visitedRef.current = new Set(
        result.steps.filter((step) => step.kind === 'visit').map((step) => coordKey(step.row, step.col)),
      );
      frontierRef.current = new Set();
      pathRef.current = new Set(result.path.map((node) => coordKey(node.row, node.col)));
      syncSnapshot('completed');
    },
    [algorithmId, allowDiagonal, clearTimer, heuristic, syncSnapshot],
  );

  return {
    ...snapshot,
    startVisualization,
    pauseVisualization,
    resumeVisualization,
    stepForward,
    resetVisualization,
    instantSolve,
  };
}
