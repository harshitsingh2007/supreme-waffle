import type {
  AlgorithmId,
  AlgorithmMetadata,
  GridState,
  PathfindingOptions,
  PathfindingResult,
} from '../types/grid';
import { runAStar } from './astar';
import { runBfs } from './bfs';
import { runBidirectionalBfs } from './bidirectionalBfs';
import { runDfs } from './dfs';
import { runDijkstra } from './dijkstra';
import { runGreedyBestFirst } from './greedyBestFirst';

type SolverFn = (grid: GridState, options: PathfindingOptions) => PathfindingResult;

export const ALGORITHM_CATALOG: ReadonlyArray<AlgorithmMetadata> = [
  {
    id: 'astar',
    name: 'A* Search',
    shortName: 'A*',
    weighted: true,
    guaranteedShortest: true,
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    summary: 'Uses path cost g(n) plus admissible heuristic h(n) to find optimal weighted paths rapidly.',
  },
  {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    shortName: 'Dijkstra',
    weighted: true,
    guaranteedShortest: true,
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    summary: 'Uniform-cost search guaranteeing minimum-weight paths across uneven terrain.',
  },
  {
    id: 'bfs',
    name: 'Breadth-First Search',
    shortName: 'BFS',
    weighted: false,
    guaranteedShortest: true,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    summary: 'Explores layer by layer; guarantees fewest-step paths on unweighted grids.',
  },
  {
    id: 'bidirectional-bfs',
    name: 'Bidirectional BFS',
    shortName: 'Bi-BFS',
    weighted: false,
    guaranteedShortest: true,
    timeComplexity: 'O(b^(d/2))',
    spaceComplexity: 'O(V)',
    summary: 'Expands simultaneously from start and target until frontiers meet in the middle.',
  },
  {
    id: 'greedy',
    name: 'Greedy Best-First',
    shortName: 'Greedy',
    weighted: false,
    guaranteedShortest: false,
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    summary: 'Chases the target heuristic h(n) directly; fast on open maps but ignores terrain cost.',
  },
  {
    id: 'dfs',
    name: 'Depth-First Search',
    shortName: 'DFS',
    weighted: false,
    guaranteedShortest: false,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    summary: 'Follows corridors deeply before backtracking; useful for maze probing, not shortest paths.',
  },
];

const SOLVER_MAP: Record<AlgorithmId, SolverFn> = {
  astar: runAStar,
  dijkstra: runDijkstra,
  bfs: runBfs,
  'bidirectional-bfs': runBidirectionalBfs,
  greedy: runGreedyBestFirst,
  dfs: runDfs,
};

export function getAlgorithmMeta(algorithmId: AlgorithmId): AlgorithmMetadata {
  const match = ALGORITHM_CATALOG.find((item) => item.id === algorithmId);
  if (!match) {
    throw new Error(`Unknown algorithm id: ${algorithmId}`);
  }
  return match;
}

export function runAlgorithm(
  algorithmId: AlgorithmId,
  grid: GridState,
  options: PathfindingOptions,
): PathfindingResult {
  return SOLVER_MAP[algorithmId](grid, options);
}

export function compareAllAlgorithms(
  grid: GridState,
  options: PathfindingOptions,
): PathfindingResult[] {
  return ALGORITHM_CATALOG.map((meta) => SOLVER_MAP[meta.id](grid, options));
}
