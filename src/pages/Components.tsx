import { useState } from 'react';
import { ArrowUpRight, CircleHelp, ListFilter, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IntelTabs } from '../components/IntelTabs';
import { PageHead } from '../components/PageHead';
import { SearchBox } from '../components/Search';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Callout } from '../components/ui/callout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Checkbox } from '../components/ui/checkbox';
import { Counter } from '../components/ui/counter';
import { Disclosure } from '../components/ui/disclosure';
import { FilterEmpty } from '../components/ui/filter-empty';
import { FilterMenu } from '../components/ui/filter-menu';
import { Kbd } from '../components/ui/kbd';
import { Meter } from '../components/ui/progress';
import { SegmentedControl } from '../components/ui/segmented-control';
import { FilterSwitch } from '../components/ui/switch';
import { Tooltip, TooltipProvider } from '../components/ui/tooltip';
import { FIELD_PLANS } from '../data/dmz/field-catalog';
import { useT } from '../lib/i18n';
import RoutePicker from './RoutePicker';
import '../styles/preview.css';

export default function Components() {
  const tr = useT();
  const [selected, choose] = useState(FIELD_PLANS[0]!);
  const [open, show] = useState(false);
  const [done, setDone] = useState(4);
  const [group, change] = useState('all');
  const [risk, setRisk] = useState('');
  const [saved, setSaved] = useState(false);
  const [checkedDemo, setCheckedDemo] = useState(true);
  const [segDemo, setSegDemo] = useState<'dmz' | 'mp' | 'zombies'>('dmz');
  const [stars, setStars] = useState([FIELD_PLANS[0]!.id, FIELD_PLANS[1]!.id]);
  const [search, find] = useState('');
  const groups = [...new Set(FIELD_PLANS.map(p => p.group))];
  const risks = [...new Set(FIELD_PLANS.map(p => p.risk))];
  const rows = FIELD_PLANS.filter(
    p => (!saved || stars.includes(p.id))
      && (!risk || p.risk === risk)
      && (group === 'all' || p.group === group)
      && tr(p.label).toLowerCase().includes(search.trim().toLowerCase()),
  );
  function clear() { change('all'); setRisk(''); setSaved(false); find(''); }

  return (
    <>
      <PageHead eyebrow="COD INTEL · DESIGN SYSTEM" title={tr('组件预览')} cover="/img/official/DMZ_Hajin_POI_Citadel.sm.webp">
        {tr('这里的操作只影响示例，不会修改你的收藏或游戏进度。')}
      </PageHead>

      <div className="preview-grid">
        <Card variant="elevated">
          <CardHeader>
            <div>
              <CardTitle>{tr('按钮与标签')}</CardTitle>
              <CardDescription>Button · Badge · Kbd · SegmentedControl</CardDescription>
            </div>
            <Badge variant="accent">Radix UI</Badge>
          </CardHeader>
          <CardContent>
            <div className="row">
              <Button variant="primary" onClick={() => show(true)} aria-haspopup="dialog">
                <ListFilter size={15} />
                {tr('切换线路')}
              </Button>
              <Button variant="secondary">{tr('推荐线路')}</Button>
              <Button variant="outline">{tr('重置')}</Button>
              <Button variant="ghost" asChild>
                <Link to="/">{tr('战术中心')} <ArrowUpRight size={15} /></Link>
              </Button>
            </div>
            <div className="row">
              <Badge variant="official">{tr('官方')}</Badge>
              <Badge variant="confirmed">{tr('已确认')}</Badge>
              <Badge variant="reported">{tr('社区回报')}</Badge>
              <Badge variant="conflict">{tr('待核对')}</Badge>
              <Kbd>Ctrl K</Kbd>
              <Kbd grid>F5</Kbd>
            </div>
            <div className="row">
              <SegmentedControl
                label={tr('模式')}
                value={segDemo}
                onChange={setSegDemo}
                options={[
                  { value: 'dmz', label: 'DMZ' },
                  { value: 'mp', label: tr('多人') },
                  { value: 'zombies', label: tr('僵尸') },
                ]}
              />
              <Checkbox checked={checkedDemo} onChange={setCheckedDemo}>{tr('已通关')}</Checkbox>
            </div>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <div>
              <CardTitle>{tr('任务进度')}</CardTitle>
              <CardDescription>Progress · Counter · Tooltip · Callout</CardDescription>
            </div>
            <Badge variant="confirmed">{done} / 6</Badge>
          </CardHeader>
          <CardContent>
            <strong>{tr(selected.label)}</strong>
            <Meter label={tr('剧情任务')} value={done} max={6} />
            <div className="row">
              <Counter value={done} max={6} minus={tr('减少')} plus={tr('增加')} change={delta => setDone(done + delta)} />
              <Button variant="ghost" onClick={() => setDone(0)}>{tr('重置')}</Button>
              <TooltipProvider delayDuration={150}>
                <Tooltip content={tr('这里的操作只影响示例，不会修改你的收藏或游戏进度。')}>
                  <Button size="icon" variant="ghost" aria-label={tr('说明')}><CircleHelp size={18} /></Button>
                </Tooltip>
              </TooltipProvider>
            </div>
            <Callout variant="info">
              {tr('所有界面组件共享同一套圆角层级、主题色板与动效曲线。')}
            </Callout>
          </CardContent>
        </Card>

        <Card className="preview-list">
          <CardHeader>
            <div>
              <CardTitle>{tr('线路筛选')}</CardTitle>
              <CardDescription>Toggle Group · Dropdown Menu · Switch</CardDescription>
            </div>
            <span className="mono muted" aria-live="polite">{rows.length} / {FIELD_PLANS.length}</span>
          </CardHeader>
          <CardContent>
            <IntelTabs
              current={group}
              label="推荐线路"
              onChange={change}
              options={[['all', '全部'], ...groups.map(id => [id, id] as const)]}
            />
            <div className="row">
              <SearchBox placeholder={tr('搜索线路')} value={search} onChange={find} />
              <FilterMenu
                label={tr('风险')}
                value={risk}
                onChange={setRisk}
                options={[['', tr('全部风险')], ...risks.map(r => [r, tr(r)] as const)]}
              />
              <FilterSwitch checked={saved} onChange={setSaved} label={tr('只看收藏')} />
            </div>
            <div className="sample-rows">
              {rows.map(p => (
                <div key={p.id}>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={tr('收藏') + ' ' + tr(p.label)}
                    aria-pressed={stars.includes(p.id)}
                    onClick={() => setStars(prev => prev.includes(p.id) ? prev.filter(id => id !== p.id) : [...prev, p.id])}
                  >
                    <Star size={16} fill={stars.includes(p.id) ? 'currentColor' : 'none'} />
                  </Button>
                  <strong>{tr(p.label)}</strong>
                  <Badge variant="outline">{tr(p.risk)}</Badge>
                </div>
              ))}
              {!rows.length && <FilterEmpty message={tr('没有匹配的线路。')} reset={clear} />}
            </div>
          </CardContent>
        </Card>
      </div>

      <Disclosure className="preview-links" title={tr('战术中心')}>
        <div className="row">
          <Button asChild variant="secondary"><Link to="/dmz/map?routes=all">{tr('推荐线路')}</Link></Button>
          <Button asChild variant="secondary"><Link to="/dmz/x01">{tr('X01 分层地图')}</Link></Button>
          <Button asChild variant="secondary"><Link to="/dmz/traits">{tr('特性与加点')}</Link></Button>
          <Button asChild variant="secondary"><Link to="/dmz/bosses">{tr('军官与指挥官')}</Link></Button>
        </div>
      </Disclosure>
      {open && <RoutePicker favorites={stars.map(id => 'route:' + id)} current={selected} choose={choose} onClose={() => show(false)} />}
    </>
  );
}
