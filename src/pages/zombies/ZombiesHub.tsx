import { Checkbox } from '../../components/ui/checkbox';
import { Meter } from '../../components/ui/progress';
import { FilterSwitch } from '../../components/ui/switch';
import { Button } from '../../components/ui/button';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../components/PageHead';
import { IntelTabs } from '../../components/IntelTabs';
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
  const recent = readStored<string>(STORAGE_PREFIX+'last-guide','');
  const last = ZOMBIES_MAPS.find(m=>m.slug === recent);
  const {value: completed, set: mark} = usePersistentState<string[]>(STORAGE_PREFIX+'zombie-clears',()=>[],
    raw=>ZOMBIES_MAPS.filter(m=>Array.isArray(raw) && raw.includes(m.slug)).map(m=>m.slug));
  const [pending, filter] = useState(false);
  const maps = ZOMBIES_MAPS.filter(m=>!pending || !completed.includes(m.slug));
  const resume = (slug: string) => {
    const chapter = readStored<string>(STORAGE_PREFIX+'chapter:'+slug,'');
    return '/zombies/'+slug+(chapter ? '#'+encodeURIComponent(chapter) : '');
  };
  const title = (map: typeof ZOMBIES_MAPS[number]) => lang === 'en' ? map.title : map.docTitle;
  return (
    <>
      <PageHead cover="/img/zombies/cod-totenreich-hero.sm.webp" eyebrow="Black Ops 7 · Zombies" title={tr('僵尸地图攻略')}
        actions={last && <Button asChild><Link to={resume(last.slug)}>{tr('继续阅读')} · {title(last)} →</Link></Button>}/>
      <IntelTabs current={view} label="僵尸" onChange={id=>setParams(id === 'maps' ? {} : {view:id})}
        options={[[ 'maps','全部地图',ZOMBIES_MAPS.length ],['solvers','求解器',PUZZLES.length]]}/>
      {view === 'maps' ? <>
        {lang === 'en' && <p className="note">{tr('攻略正文目前只有中文。')}</p>}
        <div className="outbreak-progress">
          <b>{tr('已通关')}　{completed.length} / {ZOMBIES_MAPS.length}</b>
          <Meter label={tr('已通关')} value={completed.length} max={ZOMBIES_MAPS.length}/>
          <FilterSwitch checked={pending} onChange={filter} label={tr('只看未通关')}/>
        </div>
        {!maps.length && <p className="empty">✓ {tr('全部地图已通关')}</p>}
        <div className="outbreak-grid">
          {maps.map(map => (
            <article className="outbreak-map" key={map.slug}>
              <Link to={resume(map.slug)}>
              <header>
                <img src={'/img/zombies/'+map.file+'-hero.sm.webp'} alt="" loading="lazy" decoding="async"/>
                <span>{tr(map.season)}</span>
                <h2>{title(map)}</h2>
                <b aria-label={tr('难度')+' '+map.difficulty+'/5'}>{'★'.repeat(map.difficulty)}<i>{'★'.repeat(5-map.difficulty)}</i></b>
              </header>
              <p>{tr(map.summary)}</p>
              <small>{map.meta.map(m=>tr(m)).join(' · ')}</small>
              </Link>
              <Checkbox label={title(map)+' · '+tr('已通关')} checked={completed.includes(map.slug)}
                onChange={()=>mark(prev=>prev.includes(map.slug)?prev.filter(id=>id!==map.slug):[...prev,map.slug])}>{tr('已通关')}</Checkbox>
            </article>
          ))}
        </div>
        <p className="callout info">{tr('第 6 赛季的超级彩蛋要求完成所有回合制地图的主线，可解锁守望者特遣队员。')}
          {' '}<Link to="/zombies/rex-infernus">{tr('查看彩蛋攻略')} →</Link>
          {' · '}<a href={SOURCES.bo7SeasonSix.url} target="_blank" rel="noopener noreferrer">{tr('官方补丁说明')} ↗</a>
        </p>
      </> : <div className="grid grid-2 solver-deck">
        {PUZZLES.map(tool => (
          <Link key={tool.slug} className="panel tile" to={'/puzzles/'+tool.slug}>
            <div className="spread"><SymbolIcon name="traits"/><span className="tile-tag mono">{tool.game ?? tr('PUZZLE')}</span></div>
            <h3>{tr(tool.title)} →</h3>
            <p>{tr(tool.summary)}</p>
          </Link>
        ))}
      </div>}
    </>
  );
}
