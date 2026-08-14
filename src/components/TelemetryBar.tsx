import { getAlgorithmMeta } from '../algorithms';
import type { AlgorithmId, PathfindingResult, PlaybackStatus } from '../types/grid';

export interface TelemetryBarProps {
  algorithmId: AlgorithmId;
  status: PlaybackStatus;
  visitedSoFar: number;
  pathStepsSoFar: number;
  result: PathfindingResult | null;
}

export function TelemetryBar({
  algorithmId,
  status,
  visitedSoFar,
  pathStepsSoFar,
  result,
}: TelemetryBarProps) {
  const meta = getAlgorithmMeta(algorithmId);

  const statusAnnouncement =
    status === 'completed' && result
      ? result.found
        ? `${meta.name} found a path of ${result.pathLength} steps with total cost ${result.totalCost} after visiting ${result.visitedCount} nodes.`
        : `${meta.name} explored ${result.visitedCount} nodes and found no reachable path to the target.`
      : '';

  return (
    <section className="telemetry-bar" aria-label="Algorithm metrics and status">
      <div className="telemetry-summary">
        <div className="algo-headline">
          <strong>{meta.name}</strong>
          <span className="pill">{meta.weighted ? 'Weighted' : 'Unweighted'}</span>
          <span className="pill">
            {meta.guaranteedShortest ? 'Guaranteed Shortest' : 'Non-Optimal'}
          </span>
          <span className="pill mono">{meta.timeComplexity}</span>
        </div>
        <p className="algo-description">{meta.summary}</p>
      </div>

      <dl className="metrics-grid">
        <div className="metric-card">
          <dt>Visited Nodes</dt>
          <dd className="mono">{status === 'completed' && result ? result.visitedCount : visitedSoFar}</dd>
        </div>
        <div className="metric-card">
          <dt>Path Steps</dt>
          <dd className="mono">{status === 'completed' && result ? result.pathLength : pathStepsSoFar}</dd>
        </div>
        <div className="metric-card">
          <dt>Path Cost</dt>
          <dd className="mono">{status === 'completed' && result ? result.totalCost : '—'}</dd>
        </div>
        <div className="metric-card">
          <dt>Solve Time</dt>
          <dd className="mono">{result ? `${result.elapsedMs} ms` : '—'}</dd>
        </div>
      </dl>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusAnnouncement}
      </div>
    </section>
  );
}
