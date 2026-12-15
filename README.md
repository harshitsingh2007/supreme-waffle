# PathForge

Interactive pathfinding and maze generation studio built with React 19, TypeScript, and Vite.

Explore how classic graph search algorithms behave across open maps, walled labyrinths, and weighted terrain—step through frontier expansion, drag start/target nodes for live re-routing, and benchmark all six solvers side by side.

## Features

- **Six Pathfinding Solvers**
  - **A\* Search** — weighted optimal pathfinding supporting configurable Auto (Manhattan/Octile), Manhattan, Euclidean, and Chebyshev heuristics.
  - **Dijkstra's Algorithm** — uniform-cost weighted shortest-path search.
  - **Breadth-First Search (BFS)** — unweighted shortest-hop search.
  - **Bidirectional BFS** — dual-frontier expansion meeting in the middle.
  - **Greedy Best-First Search** — heuristic-driven fast traversal (`f(n) = h(n)`).
  - **Depth-First Search (DFS)** — corridor-probing exploratory search.
- **Five Maze & Terrain Presets**
  - Recursive Division, Randomized DFS Maze, Weighted Mud Swamp (`5x` entry cost), Random Obstacles, and Concentric Spiral.
- **Interactive Canvas & Playback Controls**
  - Switch board density (`Compact 15×25`, `Standard 21×37`, `Large 27×47`), toggle 8-way diagonal movement, and choose heuristics for A\* and Greedy.
  - Paint walls or weighted mud (`5x` cost), erase cells, or drag Start/Target nodes with pointer or keyboard.
  - Play, pause, resume, adjust playback speed, single-step through expansions, or re-solve instantaneously when dragging anchors after completion.
  - **Compare All** benchmark table evaluating visited nodes, path steps, weighted cost, and runtime across all six algorithms on the current board.
- **Accessibility & Adaptive Theming**
  - Roving `tabindex` directional arrow-key navigation across the `role="grid"` board, native `<dialog>` Guide modal, `prefers-reduced-motion` support, and automatic System / Light / Dark `color-scheme` theming.

## Project Structure

```text
src/
├── algorithms/       # BFS, DFS, Bidirectional BFS, Dijkstra, A*, Greedy, and registry
├── mazes/            # Recursive Division, Randomized DFS, Weighted Swamp, Spiral, Scatter
├── components/       # GridBoard, GridCell, ControlBar, TelemetryBar, ComparisonPanel, GuideModal
├── hooks/            # Playback engine, spatial arrow-key navigation, color-scheme manager
├── lib/              # Generic binary MinHeap, heuristics, board snapshot serializer, neighbor utilities
├── styles/           # CSS design tokens (light-dark + fallbacks) and component styles
└── types/            # Shared domain interfaces
```

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local Vite development server |
| `npm run typecheck` | Run TypeScript strict type checking (`tsc -b --noEmit`) |
| `npm test` | Run Vitest unit tests for heap, grid utilities, solvers, and mazes |
| `npm run build` | Typecheck and build production bundle to `dist/` |
| `npm run preview` | Preview the built production bundle locally |
