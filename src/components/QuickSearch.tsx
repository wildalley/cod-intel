import { DMZ_LOADOUTS, MP_LOADOUTS } from '../lib/loadoutMode';
import { MATERIALS } from '../data/dmz/materials';
import search from '../data/search-index';
import { Search, X } from 'lucide-react';
import { Input } from './ui/fields';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Kbd } from './ui/kbd';
import { Modal } from './ui/dialog';
import { useEnglishSearch } from '../lib/english';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TERMS } from '../data/dmz/terms';
import { DMZ_STORE, blankDmz, normalizeDmz } from '../data/dmz/state';
import { readStored } from '../lib/storage';
import { ZOMBIES_MAPS, PUZZLES } from '../data/zombies/catalog';
import { nameFor, translate, useT } from '../lib/i18n';
import { useLang } from '../lib/lang';
import { toHant } from '../lib/hant';

interface QuickResult {
  id: string;
  group: string;
  label: string;
  sub: string;
  to: string;
}

const PAGES: { to: string; label: string; group: string; keywords: string }[] = [
  { to: '/dmz/map', label: 'Hajin 交互地图', group: '地图', keywords: "hajin map tac-map 河津 地图 撤离点" },
  { to: '/dmz/map?routes=all', label: '推荐线路', group: '地图', keywords: "路线 线路 routes 跑刀" },
  { to: '/dmz/x01', label: 'X01 分层地图', group: '地图', keywords: "x01 black site floor map 分层 地图" },
  { to: '/dmz', label: 'DMZ 总览', group: 'DMZ', keywords: "dmz overview hq 进度 总览 等级 兵牌" },
  { to: '/dmz/deployments', label: '部署模式与赛季情报', group: 'DMZ', keywords: "deployment pve pvpve season event 部署 活动" },
  { to: '/dmz/keys', label: '钥匙与密室', group: 'DMZ', keywords: "keys doors 钥匙 密室" },
  { to: '/dmz/bosses', label: '军官与指挥官', group: 'DMZ', keywords: "boss lieutenant commander 军官 指挥官" },
  { to: '/dmz/missions', label: '剧情任务与行动', group: 'DMZ', keywords: "story missions orders 剧情 任务 指令" },
  { to: '/dmz/crafting', label: '3D 打印计算器', group: 'DMZ', keywords: "craft printer fob 3d 打印 配方 材料" },
  { to: '/dmz/traits', label: '特性与加点', group: 'DMZ', keywords: "traits build prestige 特性 加点 流派" },
  { to: '/dmz/locations', label: '地点与威胁等级', group: 'DMZ', keywords: "locations poi threat 地点 威胁" },
  { to: '/dmz/progression', label: '等级 · 兵牌 · 巅峰', group: 'DMZ', keywords: "level dog tag prestige 等级 兵牌 巅峰" },
  { to: '/dmz/world', label: '载具 · 敌人 · 设施', group: 'DMZ', keywords: "vehicles enemies facilities 载具 敌人 设施" },
  { to: '/mp/camo', label: 'MW4 迷彩解锁追踪', group: '多人', keywords: "camo tracker gold 迷彩 追踪" },
  { to: DMZ_LOADOUTS, label: 'DMZ 配装', group: 'DMZ', keywords: "dmz loadout 配装 配件" },
  { to: MP_LOADOUTS, label: '配装推荐', group: '多人', keywords: "loadout meta 配装 配件" },
  { to: '/mp/weapons', label: '武器一览', group: '多人', keywords: "weapons arsenal 武器 枪械" },
  { to: '/zombies/mwz-map', label: 'MW3 僵尸地图', group: '僵尸', keywords: "mwz mw3 urzikstan map dark aether" },
  { to: '/zombies', label: '僵尸地图攻略', group: '僵尸', keywords: "zombies bo7 bo6 mw3 mwz 僵尸 彩蛋" },
  { to: '/sources', label: '资料来源', group: '关于', keywords: "sources credit 来源 可信度" },
];

export function QuickSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const tr = useT();
  const { lang, t } = useLang();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDivElement>(null);
  const keyboard = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const [stars] = useState(() => readStored(DMZ_STORE, blankDmz(), normalizeDmz).favorites);

  const englishReady = useEnglishSearch(query);
  const results = useMemo<QuickResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const favorites: QuickResult[] = [];
      for (const id of stars) {
        const plan = search.routes.find(p => 'route:' + p.id === id);
        const key = search.keys.find(k => k.id === id);
        if (plan) favorites.push({ id, group: tr('收藏线路'), label: tr(plan.label), sub: tr(plan.risk), to: '/dmz/map?route=' + plan.id });
        if (key) favorites.push({ id, group: tr('收藏钥匙'), label: tr(key.name), sub: key.grid ?? '', to: '/dmz/keys?item=' + key.id });
      }
      return [
        ...favorites.reverse().slice(0, 5),
        ...PAGES.map(p => ({ id: 'p:' + p.to, group: tr(p.group), label: tr(p.label), sub: '', to: p.to })),
      ];
    }
    const hit = (...texts: (string | undefined)[]) =>
      texts.some(text => text && (text.toLowerCase().includes(q) || tr(text).toLowerCase().includes(q)
        || translate(text, 'en').toLowerCase().includes(q) || toHant(text).toLowerCase().includes(q)));

    const out: QuickResult[] = [];

    if (/^[a-j]\d$/i.test(q) && Number(q[1]) > 0 && Number(q[1]) <= search.rows) {
      const sq = q.toUpperCase();
      out.push({ id: `g:${sq}`, group: tr('网格'), label: `${tr('网格')} ${sq}`, sub: tr('在 Hajin 地图定位'), to: `/dmz/map?grid=${sq}` });
    }

    for (const p of PAGES) {
      if (hit(p.label) || p.keywords.toLowerCase().includes(q)) {
        out.push({ id: `p:${p.to}`, group: tr(p.group), label: tr(p.label), sub: p.to, to: p.to });
      }
    }
    for (const map of ZOMBIES_MAPS) {
      if (map.game !== 'MW3' && hit(map.docTitle, map.title, map.slug, map.game, tr('交互地图'))) {
        out.push({ id: 'atlas:' + map.slug, group: tr('僵尸'), label: (lang === 'en' ? map.title : map.docTitle) + ' · ' + tr('交互地图'), sub: map.game, to: '/zombies/' + map.slug + '/map' });
      }
      if (hit(map.docTitle, map.title, map.slug, map.game, map.summary, ...map.meta)) {
        out.push({ id: `z:${map.slug}`, group: tr('僵尸'), label: lang === 'en' ? map.title : map.docTitle, sub: map.game + ' · ' + tr(map.season), to: `/zombies/${map.slug}` });
      }
    }
    for (const tool of PUZZLES) {
      if (hit(tool.title, tool.summary, tool.slug)) {
        out.push({ id: `pz:${tool.slug}`, group: tr('求解器'), label: tr(tool.title), sub: tr(tool.summary), to: `/puzzles/${tool.slug}` });
      }
    }

    for (const mission of search.missions) {
      if (hit(mission.name, mission.id, mission.place)) {
        out.push({ id: 'story:' + mission.id, group: tr('剧情任务'), label: tr(mission.name), sub: tr(mission.place), to: '/dmz/missions#' + mission.id });
      }
    }
    for (const weapon of search.weapons) {
      if (Object.values(weapon).some(n => n.toLowerCase().includes(q))) {
        out.push({ id: 'weapon:' + weapon.en, group: tr('武器一览'), label: weapon[lang] || weapon.en, sub: tr('多人'), to: '/mp/weapons?q=' + encodeURIComponent(weapon.en) });
      }
    }

    for (const plan of search.routes) {
      if (hit(plan.label, plan.group, plan.team)) out.push({ id: 'route:' + plan.id, group: tr('推荐线路'), label: tr(plan.label), sub: tr(plan.risk), to: '/dmz/map?route=' + plan.id });
    }
    for (const build of search.builds) {
      if (hit(build.name, build.forWho)) out.push({ id: 'build:' + build.id, group: tr('特性加点'), label: tr(build.name), sub: tr(build.forWho), to: '/dmz/traits?build=' + build.id });
    }
    for (const m of MATERIALS) {
      if (hit(m.name, m.zh)) {
        out.push({
          id: 'loot:' + m.id,
          group: tr('物资图鉴'),
          label: lang === 'en' ? m.name : tr(m.zh),
          sub: tr('查找搜刮地点'),
          to: '/dmz/map?loot=' + m.id,
        });
      }
    }
    for (const [station, recipes] of [['fob', search.fob], ['x01', search.x01]] as const) {
      for (const recipe of recipes) {
        if ([recipe.name, recipe.zh].some(n => n.toLowerCase().includes(q))) {
          out.push({
            id: station + ':' + recipe.id,
            group: tr('3D 打印'),
            label: lang === 'en' ? recipe.name : recipe.zh,
            sub: station === 'x01' ? 'X01' : tr('基地打印机'),
            to: '/dmz/crafting?station=' + station + '&q=' + encodeURIComponent(recipe.name),
          });
        }
      }
    }

    for (const k of search.keys) {
      if (k.located && hit(k.name, k.room, k.place, k.grid)) {
        out.push({
          id: `k:${k.id}`,
          group: tr('钥匙'),
          label: tr(k.name),
          sub: `${tr(k.room)}${k.grid ? ` · ${k.grid}` : ''}`,
          to: `/dmz/map?key=${k.id}`,
        });
      }
    }

    for (const s of search.safes) {
      if (hit(s.name, t(s.name.split(' · ')[0]!), s.grid, s.hint, '保险箱')) {
        out.push({
          id: `s:${s.id}`,
          group: tr('保险箱'),
          label: tr(s.name),
          sub: `${s.grid} · ${tr(s.hint)}`,
          to: `/dmz/map?safe=${s.id}`,
        });
      }
    }

    for (const b of search.bosses) {
      if (hit(b.name, nameFor(lang, b.zh, b.name), b.zh, b.alias, b.place, b.grid)) {
        const to = b.zone === 'x01' ? `/dmz/x01?target=${b.id}` : b.grid ? `/dmz/map?boss=${b.id}` : '/dmz/bosses?target=' + b.id;
        out.push({
          id: `b:${b.id}`,
          group: tr(b.kind === 'commander' ? '指挥官' : '军官'),
          label: nameFor(lang, b.zh, b.name),
          sub: `${tr(b.place)}${b.grid ? ` · ${b.grid}` : ''}`,
          to,
        });
      }
    }

    for (const a of search.areas) {
      if (hit(a.name, ...(TERMS[a.name]?.aliases ?? []), TERMS[a.name]?.hans, TERMS[a.name]?.hant)) {
        out.push({
          id: 'zone:' + a.slug + ':' + a.name,
          group: tr('地点'),
          label: t(a.name),
          sub: tr('仅定位到区域') + ' · ' + t(a.area),
          to: '/dmz/map?focus=' + a.slug,
        });
      }
    }

    for (const m of search.places) {
      if (hit(m.name, ...(TERMS[m.name]?.aliases ?? []), TERMS[m.name]?.hans, TERMS[m.name]?.hant)) {
        out.push({
          id: `m:${m.id}`,
          group: tr(m.category.startsWith('dmz_fortress') ? '要塞' : '地点'),
          label: t(m.name),
          sub: tr('地图'),
          to: `/dmz/map?marker=${m.id}`,
        });
      }
    }

    const rank = (item: QuickResult) => {
      const label = item.label.toLowerCase();
      return item.id.startsWith('g:') || label === q ? 0 : label.startsWith(q) ? 1 : label.includes(q) ? 2 : 3;
    };
    return out.sort((a, b) => rank(a) - rank(b));
  }, [englishReady, query, tr, t, lang, stars]);

  useEffect(() => {
    setIndex(0);
    dialog.current?.querySelector('.qsearch-list')?.scrollTo(0, 0);
  }, [query]);
  useEffect(() => {
    if (keyboard.current) dialog.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  if (!open) return null;

  const choose = (item: QuickResult) => {
    onClose();
    navigate(item.to);
  };

  return (
    <Modal ref={dialog} title={tr('快捷搜索')} overlay="qsearch-backdrop" className="qsearch-modal" onClose={onClose}>
      <div className="qsearch-head">
        <Search size={18} aria-hidden />
        <Input
          ref={input}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls="intel-results"
          aria-label={tr('快捷搜索')}
          aria-activedescendant={results[index] ? 'result-' + index : undefined}
          bare
          className="qsearch-input"
          type="search"
          value={query}
          placeholder={tr('搜索网格、钥匙、路线、配方、武器或流派…')}
          onChange={event => { keyboard.current = false; setQuery(event.target.value); }}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing || !results.length) return;
            keyboard.current = true;
            if (event.key === 'ArrowDown') { event.preventDefault(); setIndex(i => Math.min(results.length - 1, i + 1)); }
            else if (event.key === 'ArrowUp') { event.preventDefault(); setIndex(i => Math.max(0, i - 1)); }
            else if (event.key === 'Enter' && results[index]) { event.preventDefault(); choose(results[index]!); }
          }}
        />
        {query && (
          <Button variant="plain" aria-label={tr('清空')} className="qsearch-clear" onClick={() => { setQuery(''); input.current?.focus(); }}>
            <X size={16} aria-hidden />
          </Button>
        )}
        <Button variant="plain" aria-label={tr('关闭')} className="qsearch-esc mono" onClick={onClose}>ESC</Button>
      </div>
      <ul className="qsearch-list" id="intel-results" role="listbox" aria-label={tr('搜索结果')}>
        {results.map((item, i) => (
          <li key={item.id} role="presentation">
            <Button
              variant="plain"
              role="option"
              tabIndex={-1}
              id={'result-' + i}
              aria-selected={i === index}
              className={i === index ? 'active' : undefined}
              onMouseMove={() => { keyboard.current = false; setIndex(i); }}
              onClick={() => choose(item)}
            >
              <Badge variant="accent" className="qsearch-tag">{item.group}</Badge>
              <span className="qsearch-label">{item.label}</span>
              {item.sub && <small className="qsearch-sub">{item.sub}</small>}
            </Button>
          </li>
        ))}
        {results.length === 0 && <li className="qsearch-empty">{tr('没有匹配的结果。试试输入网格号（如 G6）、钥匙或地点名。')}</li>}
      </ul>
      <div className="qsearch-foot">
        <b role="status">{tr('搜索结果')} · {results.length}</b>
        <span><Kbd>↑</Kbd><Kbd>↓</Kbd> {tr('选择')}</span>
        <span><Kbd>Enter</Kbd> {tr('跳转')}</span>
        <span><Kbd>Esc</Kbd> {tr('关闭')}</span>
      </div>
    </Modal>
  );
}
