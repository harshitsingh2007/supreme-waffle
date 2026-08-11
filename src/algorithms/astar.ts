import type { GridState, PathfindingOptions, PathfindingResult } from '../types/grid';
import { runPrioritySearch } from './prioritySearch';

/**
 * A* Search solver using an admissible heuristic (`f(n) = g(n) + h(n)`).
 */
export function runAStar(grid: GridState, options: PathfindingOptions): PathfindingResult {
  return runPrioritySearch('astar', grid, options, (g, h) => g + h, true);
}
