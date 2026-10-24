import { CONFIDENCE, SOURCES, type Confidence, type SourceId } from '../data/sources';
import { THREAT, type Threat } from '../data/dmz/map';

export function ConfidenceBadge({ level }: { level: Confidence }) {
  const meta = CONFIDENCE[level];
  return <span className={`badge ${level}`} title={meta.hint}>{meta.label}</span>;
}

export function ThreatTag({ level }: { level: Threat }) {
  const meta = THREAT[level];
  return <span className={`threat threat-${meta.rank}`} title={level}>{meta.zh}</span>;
}

export function GridTag({ square }: { square?: string }) {
  if (!square) return <span className="muted">—</span>;
  return <span className="kbd-grid" title="战术地图网格">{square}</span>;
}

export function SourceLinks({ ids }: { ids: SourceId[] }) {
  return (
    <span className="note">
      {ids.map((id, i) => (
        <span key={id}>
          {i > 0 && ' · '}
          <a href={SOURCES[id].url} target="_blank" rel="noopener noreferrer">{SOURCES[id].publisher}</a>
        </span>
      ))}
    </span>
  );
}
