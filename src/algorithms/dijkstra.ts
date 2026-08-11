import type { GridState, PathfindingOptions, PathfindingResult } from '../types/grid';
import { runPrioritySearch } from './prioritySearch';

/**
 * Dijkstra's shortest-path solver for weighted grids (`f(n) = g(n)`).
 */
export function runDijkstra(grid: GridState, options: PathfindingOptions): PathfindingResult {
  return runPrioritySearch('dijkstra', grid, options, (g) => g, true);
}
