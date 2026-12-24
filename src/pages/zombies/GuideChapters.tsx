import { FilterMenu } from '../../components/ui/filter-menu';
import { Button } from '../../components/ui/button';
import { STORAGE_PREFIX, writeStored } from '../../lib/storage';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useT } from '../../lib/i18n';
import { PUZZLES, type ZombiesMap } from '../../data/zombies/catalog';

// Read the rendered guide so chapter names and anchors stay in sync with the source.
export function GuideChapters({map}: {map: ZombiesMap}) {
  const tr = useT();
  const [params]=useSearchParams();
  const floor=params.get('floor');
  const layer=floor && /^\d+-\d+$/.test(floor)?'?floor='+floor:'';
  const [chapters, setChapters] = useState<{id: string; title: string}[]>([]);
  const [active, setActive] = useState('');
  const solver = PUZZLES.find(p => p.game === map.title);
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.guide-body .gsection[id]'));
    setChapters(nodes.map(node=>({id: node.id, title: node.querySelector('.gsection-title')?.textContent?.trim().replace(/^\d+\s*·\s*/, '') || node.id})));
    let previous: string | undefined;
    let cutoff = 160;
    const sync = () => {
      // Chapters are in reading order. Probe only the boundaries we need.
      let low = 0, high = nodes.length;
      while (low < high) {
        const mid = (low + high) >>> 1;
        if (nodes[mid]!.getBoundingClientRect().top <= cutoff) low = mid + 1;
        else high = mid;
      }
      const current = nodes[low - 1]?.id ?? '';
      if (previous === current) return;
      if (current) writeStored(STORAGE_PREFIX+'chapter:'+map.slug,current);
      previous = current;
      setActive(current);
    };
    const measure = () => {
      const margin = nodes[0] ? parseFloat(getComputedStyle(nodes[0]).scrollMarginTop) : 0;
      cutoff = Math.max(160, margin + 2);
      sync();
    };
    measure();
    window.addEventListener('resize',measure);
    window.addEventListener('scroll',sync,{passive:true});
    return ()=>{
      window.removeEventListener('scroll',sync);
      window.removeEventListener('resize',measure);
    };
  }, [map]);
  const index = chapters.findIndex(chapter=>chapter.id===active);
  function jump(id: string) {
    if (id) document.getElementById(id)?.scrollIntoView();
    else window.scrollTo(0,0);
    window.history.replaceState(window.history.state,'',id ? '#'+id : window.location.pathname);
  }
  return <nav className="guide-jump" aria-label={tr('章节导航')}>
    <span className="chapter-progress" aria-hidden style={{width: ((index+1) / Math.max(1,chapters.length))*100+'%'}}/>
    <Link to={'/zombies?game='+map.game}>← {map.game}</Link>
    <Button size="sm" aria-label={tr('上一章')} disabled={index<=0} onClick={()=>jump(chapters[index-1]!.id)}>‹</Button>
    <FilterMenu label={tr('章节导航')} value={active} onChange={jump}
      options={[[ '',tr('章节导航') ],...chapters.map((c,i)=>[c.id,(i+1)+' / '+chapters.length+'　'+c.title] as const)]}/>
    <Button size="sm" aria-label={tr('下一章')} disabled={index+1>=chapters.length} onClick={()=>jump(chapters[index+1]!.id)}>›</Button>
    <Link className="jump-map" to={map.game==='MW3'?'/zombies/mwz-map':'/zombies/'+map.slug+'/map'+layer}>{tr('查看地图')} ↗</Link>
    {solver && <Link to={'/puzzles/'+solver.slug}>{tr('求解器')} ↗</Link>}
    <Button size="sm" aria-label={tr('回到顶部')} onClick={()=>window.scrollTo(0,0)}>↑</Button>
  </nav>;
}
