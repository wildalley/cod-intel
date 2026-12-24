import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { Lightbox, type LightboxState } from '../../components/Lightbox';
import { Button } from '../../components/ui/button';
import { FilterMenu } from '../../components/ui/filter-menu';
import { useT } from '../../lib/i18n';
import { useGuide } from './Guide';
import type { Point } from './RoundMap';
import credits from '../../data/zombies/photoCredits.json';

const scopes: Record<string, string> = {
  example: '步骤示例，非该点实拍',
  nearby: '周边实景，参照地标',
  closeup: '机器特写',
  parallel: '同位置，另一时间线',
};

export function MapDetail({
  group, visible, locate, file, url, close, plan,
}: {
  plan: string;
  group: Point[];
  visible: Point[];
  locate: (p: Point) => void;
  file: string;
  url: (p: Point) => string;
  close: () => void;
}) {
  const tr = useT();
  const [index, choose] = useState(0);
  const [frame, show] = useState(0);
  const [box, setBox] = useState<LightboxState>(null);
  const p = group[index]!;
  const html = useGuide(file);

  const instructions = useMemo(() => {
    if (!html) return null;
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return tpl.content;
  }, [html]);

  const target = instructions?.getElementById(p.anchor);
  const paragraph = target?.querySelector('p') ?? target;
  const description = paragraph?.textContent?.replace(/^\s*\d{2}\s+/, '').split('　')[0]?.replace(/\s+/g, ' ').trim();
  const photo = p.photos[frame];
  const related = p.series ? visible.filter(q => q.series === p.series) : [];
  const caption = p.scope ? tr(scopes[p.scope] ?? '') : '';
  const origin = photo && (credits as Record<string, string>)[photo];
  const credit = '© Activision · ' + (origin || (photo?.startsWith('field/') && !/^field\/[be]/.test(photo) ? 'Margwa' : 'COD Zombies Guides'));
  const src = '/img/zombies/' + photo + '.webp';
  const switchPoint = (n: number) => { choose(n); show(0); };

  const groupOptions = group.map((item, i) => [String(i), `${i + 1}/${group.length} · ${tr(item.title)} · ${item.room}`] as const);

  return (
    <div className="round-choice" data-kind={p.kind} aria-live="polite">
      <div className="pin-head">
        {group.length > 1 ? (
          <FilterMenu
            className="pin-select"
            label={tr('切换点位')}
            value={String(index)}
            options={groupOptions}
            onChange={val => switchPoint(Number(val))}
          />
        ) : (
          <strong>{tr(p.title)}</strong>
        )}
        <Button variant="ghost" size="icon" aria-label={tr('关闭')} onClick={close}>
          <X size={17} aria-hidden />
        </Button>
      </div>
      <small>{p.landmark ? tr('参照地标') : p.area ? tr('搜索区域') : tr('固定点位')} / {p.room}</small>
      {related.length > 1 && (
        <nav className="pin-series" aria-label={tr('同组位置')}>
          <span>{tr('同组位置')}</span>
          {related.map((q, i) => (
            <Button
              key={i}
              variant="plain"
              aria-pressed={q === p}
              title={q.room + ' · ' + tr(q.hint || q.title)}
              aria-label={tr(q.title) + ' ' + (i + 1) + ' · ' + q.room}
              onClick={() => locate(q)}
            >
              {i + 1}
            </Button>
          ))}
        </nav>
      )}
      {photo && (
        <div className="pin-shot">
          <Button variant="plain" onClick={() => setBox({ src, credit, caption: [tr(p.title), p.room, caption].filter(Boolean).join(' · ') })}>
            <img src={src} alt={caption || tr(p.title)} key={src} />
            <Expand size={16} aria-hidden />
          </Button>
          {p.photos.length > 1 && (
            <div>
              <Button variant="plain" aria-label={tr('上一张')} onClick={() => show((frame + p.photos.length - 1) % p.photos.length)}>
                <ChevronLeft size={16} aria-hidden />
              </Button>
              {frame + 1} / {p.photos.length}
              <Button variant="plain" aria-label={tr('下一张')} onClick={() => show((frame + 1) % p.photos.length)}>
                <ChevronRight size={16} aria-hidden />
              </Button>
            </div>
          )}
        </div>
      )}
      {caption && <small className="pin-scope">{caption}</small>}
      {p.scope && !p.area && (
        <svg className="pin-inset" role="img" aria-label={tr('局部地图') + ' · ' + p.room} viewBox={[p.x - 10, p.y - 3.5, 20, 7].join(' ')}>
          <image href={plan} width="100" height="100" preserveAspectRatio="none" />
          <circle cx={p.x} cy={p.y} r=".56" fill="none" stroke="#111" strokeWidth=".28" />
          <circle cx={p.x} cy={p.y} r=".56" fill="none" stroke="currentColor" strokeWidth=".15" />
          <circle cx={p.x} cy={p.y} r=".17" fill="currentColor" />
        </svg>
      )}
      {p.hint && <b>{tr(p.hint)}</b>}
      <p>{!html ? tr('LOADING…') : description && description.length > 205 ? description.slice(0, 205) + '…' : description}</p>
      <Link to={url(p)}>{tr('查看完整步骤')} ↗</Link>
      {box && <Lightbox box={box} onClose={() => setBox(null)} />}
    </div>
  );
}
