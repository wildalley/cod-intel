import { CONFIDENCE, SOURCES, type Confidence, type SourceId } from '../data/sources';
import { THREAT, type Threat } from '../data/dmz/threat';
import { useLang } from '../lib/lang';
import { useT } from '../lib/i18n';
import { Badge } from './ui/badge';
import { Kbd } from './ui/kbd';

export function ConfidenceBadge({ level }: { level: Confidence }) {
  const meta = CONFIDENCE[level];
  const tr = useT();
  return <Badge variant={level} title={tr(meta.hint)}>{tr(meta.label)}</Badge>;
}

export function ThreatTag({ level }: { level: Threat }) {
  const { t } = useLang();
  return <span className={`threat threat-${THREAT[level].rank}`} title={level}>{t(level)}</span>;
}

export function GridTag({ square }: { square?: string }) {
  const tr = useT();
  if (!square) return <span className="muted">—</span>;
  return <Kbd grid title={tr('战术地图网格')}>{square}</Kbd>;
}

export function SourceLinks({ ids }: { ids: SourceId[] }) {
  const tr = useT();
  return (
    <span className="note">
      {ids.map((id, i) => (
        <span key={id}>
          {i > 0 && ' · '}
          <a href={SOURCES[id].url} target="_blank" rel="noopener noreferrer">{tr(SOURCES[id].publisher)}</a>
        </span>
      ))}
    </span>
  );
}
