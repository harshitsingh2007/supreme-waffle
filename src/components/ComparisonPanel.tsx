import { getAlgorithmMeta } from '../algorithms';
import type { AlgorithmId, PathfindingResult } from '../types/grid';

export interface ComparisonPanelProps {
  results: PathfindingResult[];
  activeAlgorithmId: AlgorithmId;
  onSelectAlgorithm: (algorithmId: AlgorithmId) => void;
  onClose: () => void;
}

export function ComparisonPanel({
  results,
  activeAlgorithmId,
  onSelectAlgorithm,
  onClose,
}: ComparisonPanelProps) {
  if (results.length === 0) return null;

  const bestCost = Math.min(
    ...results.filter((item) => item.found).map((item) => item.totalCost),
  );
  const fewestVisited = Math.min(...results.map((item) => item.visitedCount));

  return (
    <section className="comparison-card" aria-label="Algorithm benchmark comparison">
      <div className="comparison-header">
        <div>
          <h2 className="section-title">Algorithm Benchmark Snapshot</h2>
          <p className="algo-description">
            All six solvers evaluated on the current grid layout. Click any row to preview its route.
          </p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Close Benchmark
        </button>
      </div>

      <div className="table-scroll">
        <table className="benchmark-table">
          <caption className="sr-only">
            Comparison of visited nodes, path steps, weighted cost, and runtime across pathfinding algorithms
          </caption>
          <thead>
            <tr>
              <th scope="col">Algorithm</th>
              <th scope="col">Type</th>
              <th scope="col">Visited</th>
              <th scope="col">Path Steps</th>
              <th scope="col">Total Cost</th>
              <th scope="col">Solve Time</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {results.map((item) => {
              const meta = getAlgorithmMeta(item.algorithmId);
              const isSelected = item.algorithmId === activeAlgorithmId;
              const isOptimalCost = item.found && item.totalCost === bestCost;
              const isFewest = item.visitedCount === fewestVisited;

              return (
                <tr key={item.algorithmId} className={isSelected ? 'is-selected-row' : undefined}>
                  <th scope="row">
                    <button
                      type="button"
                      className="table-select-btn"
                      onClick={() => onSelectAlgorithm(item.algorithmId)}
                    >
                      <span>{meta.name}</span>
                      {isSelected ? <span className="pill">Active</span> : null}
                    </button>
                  </th>
                  <td>{meta.weighted ? 'Weighted' : 'Unweighted'}</td>
                  <td className="mono">
                    {item.visitedCount}
                    {isFewest ? <span className="badge-tag">Min Explored</span> : null}
                  </td>
                  <td className="mono">{item.found ? item.pathLength : '—'}</td>
                  <td className="mono">
                    {item.found ? item.totalCost : '—'}
                    {isOptimalCost ? <span className="badge-tag is-optimal">Optimal</span> : null}
                  </td>
                  <td className="mono">{item.elapsedMs} ms</td>
                  <td>{item.found ? 'Reached' : 'Blocked'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
