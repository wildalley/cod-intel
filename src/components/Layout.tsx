import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ZOMBIES_MAPS, PUZZLES } from '../data/zombies/catalog';
import { DATA_CHECKED } from '../data/sources';
import { LangSwitch } from './LangSwitch';
import { useT } from '../lib/i18n';
import { useLang } from '../lib/lang';

interface NavItem { to: string; label: string; meta?: string; /** Shown instead of label in English. */ en?: string }
interface NavSection { id: string; label: string; base: string; items: NavItem[] }

const SECTIONS: NavSection[] = [
  {
    id: 'dmz', label: 'DMZ', base: '/dmz',
    items: [
      { to: '/dmz', label: '总览 · 我的进度', meta: 'HQ' },
      { to: '/dmz/map', label: 'Hajin 交互地图', meta: 'MAP' },
      { to: '/dmz/missions', label: '剧情任务与行动', meta: '6' },
      { to: '/dmz/keys', label: '钥匙与密室', meta: 'KEYS' },
      { to: '/dmz/bosses', label: '军官与指挥官', meta: 'BOSS' },
      { to: '/dmz/locations', label: '地点与威胁等级', meta: '13' },
      { to: '/dmz/progression', label: '等级 · 兵牌 · 巅峰', meta: '1–70' },
      { to: '/dmz/crafting', label: '3D 打印计算器', meta: 'CRAFT' },
      { to: '/dmz/traits', label: '特性与加点', meta: '66' },
      { to: '/dmz/world', label: '载具 · 敌人 · 设施', meta: 'INTEL' },
    ],
  },
  {
    id: 'mp', label: '多人', base: '/mp',
    items: [
      { to: '/mp/camo', label: 'MW4 迷彩解锁追踪', meta: '33' },
      { to: '/mp/loadouts', label: '配装推荐', meta: 'META' },
      { to: '/mp/weapons', label: '武器一览', meta: 'ARMS' },
    ],
  },
  {
    id: 'zombies', label: '僵尸', base: '/zombies',
    items: [
      { to: '/zombies', label: '全部地图', meta: 'BO7' },
      ...ZOMBIES_MAPS.map(map => ({ to: `/zombies/${map.slug}`, label: `${map.docTitle} ${map.title}`, en: map.title, meta: map.season })),
    ],
  },
  {
    id: 'puzzles', label: '求解器', base: '/puzzles',
    items: PUZZLES.map(tool => ({ to: `/puzzles/${tool.slug}`, label: tool.title })),
  },
];

// A rank chevron on a signal-orange plate; same drawing as public/favicon.svg.
function Mark() {
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="var(--accent)" />
      <path d="M16 40 32 26l16 14M16 28l16-14 16 14" fill="none" stroke="#1a0b04" strokeWidth="6" strokeLinejoin="miter" />
    </svg>
  );
}

export function Layout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdown, setDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const timer = useRef(0);
  const fullBleed = location.pathname.replace(/\/$/, '') === '/dmz/map';
  const tr = useT();
  const { lang } = useLang();

  // Close the mobile menu and reset scroll on navigation (hash links keep their target).
  useEffect(() => {
    setMenuOpen(false);
    setDropdown(null);
    // A clicked menu link keeps focus; drop it so its dropdown closes.
    if (document.activeElement instanceof HTMLElement && document.activeElement.closest('.nav')) document.activeElement.blur();
    if (!location.hash) window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  // Desktop dropdowns: open on hover, close after a short grace period so the
  // pointer can cross the gap or graze a neighbouring item; switching to another
  // group while one is open waits a beat for the same reason. Click toggles (touch).
  const later = (fn: () => void, ms: number) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(fn, ms); };
  const enter = (id: string) => (dropdown && dropdown !== id ? later(() => setDropdown(id), 120) : (window.clearTimeout(timer.current), setDropdown(id)));
  const leave = () => later(() => setDropdown(null), 300);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!dropdown) return;
    const close = (event: PointerEvent) => { if (!navRef.current?.contains(event.target as Node)) setDropdown(null); };
    const esc = (event: KeyboardEvent) => { if (event.key === 'Escape') setDropdown(null); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, [dropdown]);

  // Static hosts serve the per-route copies as /dmz/map/; drop the trailing slash.
  if (location.pathname.length > 1 && location.pathname.endsWith('/')) {
    return <Navigate replace to={{ ...location, pathname: location.pathname.replace(/\/+$/, '') }} />;
  }

  return (
    <>
      <header className="topbar">
        <Link className="brand" to="/">
          <Mark />
          <span>{tr('战术情报站')}</span>
          <small>COD INTEL</small>
        </Link>
        <nav ref={navRef} className={`nav${menuOpen ? ' open' : ''}`} aria-label={tr('主导航')}>
          {SECTIONS.map(section => (
            <div key={section.id} className={`nav-group${location.pathname.startsWith(section.base) ? ' active' : ''}${dropdown === section.id ? ' open' : ''}`}
              onMouseEnter={() => enter(section.id)} onMouseLeave={leave}>
              <button type="button" aria-haspopup="true" aria-expanded={dropdown === section.id}
                onClick={() => { window.clearTimeout(timer.current); setDropdown(open => (open === section.id ? null : section.id)); }}>{tr(section.label)}</button>
              <div className="nav-menu" data-label={tr(section.label)}>
                {section.items.map(item => (
                  <NavLink key={item.to} to={item.to} end>
                    <span>{lang === 'en' && item.en ? item.en : tr(item.label)}</span>
                    {item.meta && <small>{tr(item.meta)}</small>}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
          <NavLink to="/sources">{tr('资料来源')}</NavLink>
        </nav>
        <div className="topbar-right">
          <span className="status-chip" title={tr('资料核对日期')}><i />{tr('数据')} {DATA_CHECKED}</span>
          <LangSwitch />
          <button className="btn icon menu-toggle" type="button" aria-label={tr('菜单')} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </header>
      <main className={fullBleed ? 'page wide' : 'page'}>
        <Outlet />
      </main>
      {!fullBleed && (
        <footer className="footer">
          <span>{tr('非官方玩家工具，与动视（Activision）无关。地图底图与地点数据 ©/TM/® 2026 Activision Publishing, Inc.')}</span>
          <span>{tr('进度只保存在本浏览器')} · <Link to="/sources">{tr('资料来源与可信度')}</Link></span>
        </footer>
      )}
    </>
  );
}
