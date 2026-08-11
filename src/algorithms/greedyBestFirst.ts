import type { GridState, PathfindingOptions, PathfindingResult } from '../types/grid';
import { runPrioritySearch } from './prioritySearch';

/**
 * Greedy Best-First Search (`f(n) = h(n)`). Prioritizes heuristic proximity
 * over accumulated path cost, trading optimality for exploratory speed.
 */
export function runGreedyBestFirst(
  grid: GridState,
  options: PathfindingOptions,
): PathfindingResult {
  return runPrioritySearch('greedy', grid, options, (_g, h) => h, false);
}
