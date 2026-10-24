import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ZOMBIES_MAPS, PUZZLES } from '../data/zombies/catalog';
import { DATA_CHECKED } from '../data/sources';
import { LangSwitch } from './LangSwitch';

interface NavItem { to: string; label: string; meta?: string }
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
      { to: '/dmz/traits', label: '特性', meta: '66' },
      { to: '/dmz/world', label: '载具 · 敌人 · 设施', meta: 'INTEL' },
    ],
  },
  {
    id: 'mp', label: '多人', base: '/mp',
    items: [
      { to: '/mp/camo', label: 'MW4 迷彩解锁追踪', meta: '33' },
      { to: '/mp/weapons', label: '武器一览', meta: 'ARMS' },
    ],
  },
  {
    id: 'zombies', label: '僵尸', base: '/zombies',
    items: [
      { to: '/zombies', label: '全部地图', meta: 'BO7' },
      ...ZOMBIES_MAPS.map(map => ({ to: `/zombies/${map.slug}`, label: `${map.docTitle} ${map.title}`, meta: map.season })),
    ],
  },
  {
    id: 'puzzles', label: '求解器', base: '/puzzles',
    items: PUZZLES.map(tool => ({ to: `/puzzles/${tool.slug}`, label: tool.title })),
  },
];

function Mark() {
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
      <rect x="5" y="5" width="54" height="54" rx="6" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="10 6" />
      <circle cx="32" cy="32" r="12" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M32 12v10M32 42v10M12 32h10M42 32h10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <circle cx="32" cy="32" r="3" fill="var(--amber)" />
    </svg>
  );
}

export function Layout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const fullBleed = location.pathname === '/dmz/map';

  // Close the mobile menu and reset scroll on navigation (hash links keep their target).
  useEffect(() => {
    setMenuOpen(false);
    if (!location.hash) window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return (
    <>
      <header className="topbar">
        <Link className="brand" to="/" style={{ color: 'var(--accent)' }}>
          <Mark />
          <span style={{ color: 'var(--text)' }}>战术情报站</span>
          <small>COD INTEL</small>
        </Link>
        <nav className={`nav${menuOpen ? ' open' : ''}`} aria-label="主导航">
          {SECTIONS.map(section => (
            <div key={section.id} className={`nav-group${location.pathname.startsWith(section.base) ? ' active' : ''}`}>
              <button type="button" aria-haspopup="true">{section.label}</button>
              <div className="nav-menu" data-label={section.label}>
                {section.items.map(item => (
                  <NavLink key={item.to} to={item.to} end>
                    <span>{item.label}</span>
                    {item.meta && <small>{item.meta}</small>}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
          <NavLink to="/sources">资料来源</NavLink>
        </nav>
        <div className="topbar-right">
          <span className="status-chip"><i />DATA {DATA_CHECKED}</span>
          <LangSwitch />
          <button className="btn icon menu-toggle" type="button" aria-label="菜单" aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </header>
      <main className={fullBleed ? 'page wide' : 'page'}>
        <Outlet />
      </main>
      {!fullBleed && (
        <footer className="footer">
          <span>非官方玩家工具，与动视（Activision）无关。地图底图与地点数据 ©/TM/® 2026 Activision Publishing, Inc.</span>
          <span>进度只保存在本浏览器 · <Link to="/sources">资料来源与可信度</Link></span>
        </footer>
      )}
    </>
  );
}
