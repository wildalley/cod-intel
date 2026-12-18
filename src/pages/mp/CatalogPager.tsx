import { Button } from '../../components/ui/button';
import { useState } from 'react';
import { useT } from '../../lib/i18n';

const PAGE_SIZE = 6;

// Derive the page from the filtered list, including direct links from other tools.
export function useCatalogPage(count: number, filter: string, target = -1) {
  const [selection, select] = useState({filter: '', page: 0});
  if (selection.filter !== filter) select({filter, page:Math.max(0, Math.floor(target / PAGE_SIZE))});
  const pages = Math.ceil(count / PAGE_SIZE);
  const page = Math.max(0,Math.min(pages-1, selection.page));
  const offset = page * PAGE_SIZE;
  return {
    offset, end:offset+PAGE_SIZE,
    controls: pages > 1 ? <CatalogPager page={page} pages={pages} change={index=>select({filter,page:index})}/> : null,
  };
}

function CatalogPager({page,pages,change}:{page:number;pages:number;change:(page:number)=>void}) {
  const tr = useT();
  function move(index: number) {
    change(index);
    document.querySelector('.catalog-start')?.scrollIntoView({block:'start'});
  }
  return <div className="catalog-pager">
    <Button size="sm" disabled={!page} onClick={()=>move(page-1)}>‹ {tr('上一页')}</Button>
    <b className="mono" aria-live="polite">{page+1} / {pages}</b>
    <Button size="sm" disabled={page===pages-1} onClick={()=>move(page+1)}>{tr('下一页')} ›</Button>
  </div>;
}
