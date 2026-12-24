import { Checkbox } from '../../components/ui/checkbox';
import { FilterSwitch } from '../../components/ui/switch';
import { Button } from '../../components/ui/button';
import { Callout } from '../../components/ui/callout';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { GameIcon, type GameId } from '../../components/GameIcon';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SymbolIcon } from '../../components/OperationsNav';
import { SOURCES } from '../../data/sources';
import { PUZZLES, ZOMBIES_MAPS } from '../../data/zombies/catalog';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';
import { readStored, STORAGE_PREFIX, usePersistentState } from '../../lib/storage';

export default function ZombiesHub() {
  const tr = useT();
  const { lang } = useLang();
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'solvers' ? 'solvers' : 'maps';
  const recent = readStored<string>(STORAGE_PREFIX + 'last-guide', '');
  const last = ZOMBIES_MAPS.find(m => m.slug === recent);
  const { value: completed, set: mark } = usePersistentState<string[]>(
    STORAGE_PREFIX + 'zombie-clears',
    () => [],
    raw => ZOMBIES_MAPS.filter(m => Array.isArray(raw) && raw.includes(m.slug)).map(m => m.slug),
  );
  const [pending, filter] = useState(false);
  const games: GameId[] = ['BO7', 'BO6', 'MW3'];
  const game = games.find(id => id === params.get('game')) ?? 'BO7';
  const selection = ZOMBIES_MAPS.filter(m => !game || m.game === game);
  const cleared = selection.filter(m => completed.includes(m.slug)).length;
  const maps = selection.filter(m => !pending || !completed.includes(m.slug));
  const selected = maps.find(m => m.slug === params.get('map')) ?? maps[0];
  const resume = (slug: string) => {
    const chapter = readStored<string>(STORAGE_PREFIX + 'chapter:' + slug, '');
    return '/zombies/' + slug + (chapter ? '#' + encodeURIComponent(chapter) : '');
  };
  const title = (map: typeof ZOMBIES_MAPS[number]) => lang === 'en' ? map.title : map.docTitle;

  return (
    <>
      {view === 'maps' ? (
        <>
          <header className="folio-top">
            <nav aria-label={tr('按作品筛选')}>
              {games.map(id => (
                <Link key={id} aria-current={game === id ? 'page' : undefined} to={'/zombies?game=' + id} aria-label={id}>
                  <GameIcon game={id} size={17} />
                </Link>
              ))}
            </nav>
            {last && (
              <Button asChild variant="outline" size="sm">
                <Link to={resume(last.slug)}>
                  {tr('继续阅读')} · {title(last)}
                  <ArrowRight size={15} aria-hidden />
                </Link>
              </Button>
            )}
          </header>

          <div className="folio">
            <div className="folio-list">
              <div className="spread">
                <b>{tr('已通关')} {cleared} / {selection.length}</b>
                <FilterSwitch checked={pending} onChange={filter} label={tr('只看未通关')} />
              </div>
              {maps.map(m => (
                <button
                  key={m.slug}
                  type="button"
                  aria-pressed={selected === m}
                  onClick={() => setParams({ game, map: m.slug }, { replace: true })}
                >
                  <em>{String(selection.indexOf(m) + 1).padStart(2, '0')}</em>
                  <img src={'/img/zombies/' + m.file + '-hero.sm.webp'} alt="" />
                  <strong>{title(m)}</strong>
                  <span>{completed.includes(m.slug) ? '✓' : '↗'}</span>
                </button>
              ))}
            </div>

            {selected ? (
              <article key={selected.slug}>
                <img src={'/img/zombies/' + selected.file + '-hero.webp'} alt="" />
                <div>
                  <small>{selected.game} · {tr(selected.season)} · {'★'.repeat(selected.difficulty)}</small>
                  <h1>{title(selected)}</h1>
                  {lang !== 'en' && <b>{selected.title}</b>}
                  <p>{tr(selected.summary)}</p>
                  <div className="folio-actions">
                    <Button asChild variant="primary" size="lg">
                      <Link to={game === 'MW3' ? '/zombies/mwz-map' : '/zombies/' + selected.slug + '/map'}>
                        {tr('交互地图')}
                        <ArrowUpRight size={16} aria-hidden />
                      </Link>
                    </Button>
                    <Button asChild variant="secondary" size="lg">
                      <Link to={resume(selected.slug)}>
                        {tr('图文攻略')}
                        <ArrowRight size={16} aria-hidden />
                      </Link>
                    </Button>
                    <Checkbox
                      label={title(selected) + ' · ' + tr('已通关')}
                      checked={completed.includes(selected.slug)}
                      onChange={() => mark(prev => prev.includes(selected.slug) ? prev.filter(id => id !== selected.slug) : [...prev, selected.slug])}
                    >
                      {tr('已通关')}
                    </Checkbox>
                  </div>
                </div>
              </article>
            ) : (
              <p className="empty">✓ {tr('全部地图已通关')}</p>
            )}
          </div>

          {lang === 'en' && <p className="note">{tr('攻略正文目前只有中文。')}</p>}
          {(!game || game === 'BO7') && (
            <Callout variant="info">
              BO7 · {tr('第 6 赛季的超级彩蛋要求完成所有回合制地图的主线，可解锁守望者特遣队员。')}
              {' '}<Link to="/zombies/rex-infernus">{tr('查看彩蛋攻略')} →</Link>
              {' · '}<a href={SOURCES.bo7SeasonSix.url} target="_blank" rel="noopener noreferrer">{tr('官方补丁说明')} ↗</a>
            </Callout>
          )}
        </>
      ) : (
        <div className="grid grid-2 solver-deck">
          {PUZZLES.map(tool => (
            <Card key={tool.slug} asChild variant="interactive" className="tile">
              <Link to={'/puzzles/' + tool.slug}>
                <div className="spread">
                  <SymbolIcon name="traits" />
                  <Badge variant="accent">{tool.game ?? tr('PUZZLE')}</Badge>
                </div>
                <h3>{tr(tool.title)} →</h3>
                <p>{tr(tool.summary)}</p>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
