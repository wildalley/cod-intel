import { FilterEmpty } from '../components/ui/filter-empty';
import { useState } from 'react';
import { Check, Star, X } from 'lucide-react';
import { IntelTabs } from '../components/IntelTabs';
import { SearchBox } from '../components/Search';
import { Button } from '../components/ui/button';
import { Modal } from '../components/ui/dialog';
import { FilterSwitch } from '../components/ui/switch';
import { FIELD_PLANS } from '../data/dmz/field-catalog';
import { useT } from '../lib/i18n';

const groups = [...new Set(FIELD_PLANS.map(plan => plan.group))];

type FieldPlan = typeof FIELD_PLANS[number];

type Props = {
  current: FieldPlan;
  favorites: readonly string[];
  choose: (plan: FieldPlan) => void;
  onClose: () => void;
};

export default function RoutePicker({ current, favorites, choose, onClose }: Props) {
  const tr = useT();
  const [group,setGroup] = useState('all');
  const [query,search] = useState('');
  const [starred,onlyStars] = useState(false);
  const isStar = (plan: FieldPlan) => favorites.includes('route:'+plan.id);
  const matches = FIELD_PLANS.filter(plan => (!starred || isStar(plan)) &&
    [plan.label,plan.team,plan.risk,plan.note].some(text => tr(text).toLowerCase().includes(query.trim().toLowerCase())));
  const list = group === 'all' ? matches : matches.filter(plan => plan.group === group);
  const title = tr('切换线路');
  return <Modal title={title} overlay="intel-overlay" className="intel-window" onClose={onClose}>
    <header className="spread">
      <h2>{title} <small className="mono" aria-live="polite">{list.length} / {FIELD_PLANS.length}</small></h2>
      <Button size="icon" aria-label={tr('关闭')} onClick={onClose}><X size={18}/></Button>
    </header>
    <div className="row">
      <SearchBox value={query} onChange={search} placeholder={tr('搜索线路')}/>
      <FilterSwitch checked={starred} onChange={onlyStars} label={tr('只看收藏')}/>
    </div>
    <IntelTabs current={group} onChange={setGroup} label="推荐线路"
      options={[[ 'all', '全部', matches.length ], ...groups.map(id => [id,id,matches.filter(p=>p.group===id).length] as const)]}/>
    <div className="route-options" key={JSON.stringify([group,query,starred])}>
      {list.map(plan => <Button variant="plain" key={plan.id} aria-current={plan.id === current.id}
        onClick={() => { choose(plan); onClose(); }}>
        <span><strong>{tr(plan.label)} {isStar(plan) && <Star size={14} fill="currentColor" aria-label={tr('收藏')}/>}</strong>
          <small>{tr(plan.group)} · {tr(plan.team)} · {tr(plan.risk)}</small></span>
        {plan.id === current.id && <Check size={20} aria-hidden/>}
      </Button>)}
      {!list.length && <FilterEmpty message={tr('没有匹配的线路。')} reset={()=>{
        search(''); setGroup('all'); onlyStars(false);
      }}/>}
    </div>
  </Modal>;
}
