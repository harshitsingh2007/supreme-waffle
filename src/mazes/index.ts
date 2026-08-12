import type { CellTerrain, GridState, MazeId, MazeMetadata } from '../types/grid';
import { generateRandomScatter, generateSpiralPreset, generateWeightedSwamp } from './presets';
import { generateRandomizedDfsMaze } from './randomizedDfs';
import { generateRecursiveDivisionMaze } from './recursiveDivision';

export const MAZE_CATALOG: ReadonlyArray<MazeMetadata> = [
  {
    id: 'recursive-division',
    name: 'Recursive Division',
    description: 'Chambered walls with guaranteed passage openings.',
  },
  {
    id: 'randomized-dfs',
    name: 'Randomized DFS Maze',
    description: 'Winding spanning-tree corridors with subtle loop openings.',
  },
  {
    id: 'weighted-swamp',
    name: 'Weighted Mud Swamp',
    description: 'High-cost mud clusters (5x weight) ideal for A* vs BFS comparison.',
  },
  {
    id: 'random-scatter',
    name: 'Random Obstacles',
    description: 'Uniform random wall scatter across open grid space.',
  },
  {
    id: 'spiral',
    name: 'Concentric Spiral',
    description: 'Nested rectangular ring barriers testing long detours.',
  },
];

const MAZE_GENERATORS: Record<MazeId, (grid: GridState) => CellTerrain[][]> = {
  'recursive-division': generateRecursiveDivisionMaze,
  'randomized-dfs': generateRandomizedDfsMaze,
  'weighted-swamp': generateWeightedSwamp,
  'random-scatter': generateRandomScatter,
  spiral: generateSpiralPreset,
};

export function generateMazeTerrain(mazeId: MazeId, grid: GridState): CellTerrain[][] {
  return MAZE_GENERATORS[mazeId](grid);
}
