import { DMZ_LOADOUTS, MP_LOADOUTS, navigationTarget } from '../lib/loadoutMode';
import { AsyncTool } from './ui/async-tool';
import { Button } from './ui/button';
import { Moon, Sun, Menu, X, Search } from 'lucide-react';
import '../styles/daylight.css';
import { STORAGE_PREFIX } from '../lib/storage';
import { dmzMenu, OperationsNav } from './OperationsNav';
import '../styles/operations.css';
import '../styles/intel.css';
import '../styles/interface.css';
import { lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ZOMBIES_MAPS, PUZZLES } from '../data/zombies/catalog';
import { DATA_CHECKED } from '../data/checked';
import { LangSwitch } from './LangSwitch';
import { useT } from '../lib/i18n';
import { useLang } from '../lib/lang';

function ThemeSwitch() {
  const tr = useT();
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light');
  const label = tr(light ? '切换到深色模式' : '切换到浅色模式');
  function toggle() {
    const theme = light ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#0a0d0f' : '#edf1f2');
    try { localStorage.setItem(STORAGE_PREFIX + 'theme', theme); } catch { /* session only */ }
    setLight(!light);
  }
  return <Button variant="plain" className="theme-switch" title={label} aria-label={label} onClick={toggle}>
    {light ? <Moon size={18} aria-hidden/> : <Sun size={18} aria-hidden/>}
  </Button>;
}

const QuickSearch = lazy(() => import('./QuickSearch').then(m => ({ default: m.QuickSearch })));

interface NavItem { to: string; label: string; short?: string; meta?: string; /** Shown instead of label in English. */ en?: string }
interface NavSection { id: string; label: string; base: string; defaultTo: string; items: NavItem[] }

const SECTIONS: NavSection[] = [
  {
    id: 'dmz', label: 'DMZ', base: '/dmz', defaultTo: '/dmz',
    items: dmzMenu,
  },
  {
    id: 'mp', label: '多人', base: '/mp', defaultTo: '/mp/camo',
    items: [
      { to: '/mp/camo', label: 'MW4 迷彩解锁追踪', short: '迷彩追踪' },
      { to: MP_LOADOUTS, label: '配装推荐', short: '配装推荐', meta: 'META' },
      { to: '/mp/weapons', label: '武器一览', short: '武器一览', meta: 'ARMS' },
    ],
  },
  {
    id: 'zombies', label: '僵尸', base: '/zombies', defaultTo: '/zombies',
    items: [
      { to: '/zombies', label: '全部地图', short: '全部地图', meta: 'BO7' },
      ...ZOMBIES_MAPS.map(map => ({ to: `/zombies/${map.slug}`, label: map.docTitle, short: map.docTitle, en: map.title, meta: map.season })),
    ],
  },
  {
    id: 'puzzles', label: '求解器', base: '/puzzles', defaultTo: `/puzzles/${PUZZLES[0]?.slug ?? 'flip'}`,
    items: PUZZLES.map(tool => ({ to: `/puzzles/${tool.slug}`, label: tool.title, short: tool.title })),
  },
];

// Rank chevron mark shared with the site favicon.
function Mark() {
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="8" fill="#f5cd23" />
      <path d="M16 41 32 27l16 14M16 29l16-14 16 14" fill="none" stroke="var(--accent-ink)" strokeWidth="6" strokeLinejoin="miter" />
    </svg>
  );
}

export function Layout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [dropdown, setDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia('(min-width:861px)');
    const close = () => { setMenuOpen(false); setDropdown(null); };
    desktop.addEventListener('change', close);
    navRef.current?.querySelector<HTMLButtonElement>('.nav-group.open > button')?.focus({preventScroll:true});
    return () => desktop.removeEventListener('change', close);
  }, [menuOpen]);
  const timer = useRef(0);
  const cleanPath = location.pathname.replace(/\/$/, '') || '/';
  const fullBleed = ['/dmz/map', '/dmz/x01'].includes(cleanPath);
  const current = navigationTarget(cleanPath,location.search);
  const activeSection = SECTIONS.find(s => current===DMZ_LOADOUTS
    ? s.id==='dmz' : cleanPath===s.base || cleanPath.startsWith(`${s.base}/`));
  const operations = !fullBleed && (cleanPath === '/' || activeSection);
  const tr = useT();
  const { lang } = useLang();

  // Close the mobile menu and reset scroll on navigation (hash links keep their target).
  useEffect(() => {
    setMenuOpen(false);
    setDropdown(null);
    if (document.activeElement instanceof HTMLElement && document.activeElement.closest('.nav')) document.activeElement.blur();
    if (!location.hash) window.scrollTo(0, 0);
  }, [current, location.hash]);

  useEffect(() => { setMenuOpen(false); setDropdown(null); }, [location.search]);

  // Global Cmd/Ctrl+K or '/' shortcut to open quick search.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.isComposing || event.defaultPrevented) return;
      if (event.key === 'Escape' && searchOpen && !document.querySelector('.qsearch-modal')) setSearchOpen(false);
      if (event.key === 'Escape' && !searchOpen) {
        if (menuOpen) toggleRef.current?.focus();
        setMenuOpen(false);
        setDropdown(null);
      }
      if (!searchOpen && document.querySelector('dialog[open], [role="dialog"], [role="menu"]')) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setMenuOpen(false); setDropdown(null);
        setSearchOpen(open => !open);
        return;
      }
      if (event.key === '/' && !searchOpen && !(event.target instanceof HTMLElement && event.target.isContentEditable) && !(event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement)) {
        event.preventDefault();
        setMenuOpen(false); setDropdown(null); setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, menuOpen]);

  // Keep the panel aligned to its trigger unless the viewport would clip it.
  useLayoutEffect(() => {
    if (!dropdown || menuOpen) return;
    const panel = navRef.current?.querySelector<HTMLElement>('.nav-group.open .nav-menu');
    if (!panel) return;
    const place = () => {
      const anchor = panel.parentElement!.getBoundingClientRect().left;
      const available = document.documentElement.clientWidth - 12 - panel.offsetWidth;
      panel.style.left = Math.min(0, available - anchor) + 'px';
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(panel);
    observer.observe(navRef.current!);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
      panel.style.removeProperty('left');
    };
  }, [dropdown, menuOpen, lang]);

  // Desktop dropdowns: open on hover, close after a short grace period.
  const later = (fn: () => void, ms: number) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(fn, ms); };
  const enter = (id: string) => (dropdown && dropdown !== id ? later(() => setDropdown(id), 100) : (window.clearTimeout(timer.current), setDropdown(id)));
  const leave = () => later(() => setDropdown(null), 260);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!dropdown) return;
    const close = (event: PointerEvent) => { if (!navRef.current?.contains(event.target as Node)) setDropdown(null); };
    const esc = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      window.clearTimeout(timer.current);
      navRef.current?.querySelector<HTMLButtonElement>('.nav-group.open > button')?.focus();
      setDropdown(null);
    };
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
        <nav ref={navRef} id="main-nav" onClick={event => {
          if ((event.target as Element).closest('a')) { setMenuOpen(false); setDropdown(null); }
        }} className={`nav${menuOpen ? ' open' : ''}`} aria-label={tr('主导航')}>
          <NavLink className={() => `nav-primary-map${fullBleed ? ' active' : ''}`} to="/dmz/map">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3 7v13l6-3 6 3 6-3V4l-6 3-6-3Zm0 0v13m6-10v13" /></svg>
            {tr('战术地图')}
          </NavLink>
          {SECTIONS.map(section => (
            <div key={section.id} className={`nav-group${!fullBleed && activeSection?.id === section.id ? ' active' : ''}${dropdown === section.id ? ' open' : ''}`}
              onPointerEnter={event => { if (!menuOpen && event.pointerType === 'mouse') enter(section.id); }}
              onPointerLeave={event => {
                if (event.pointerType === 'mouse' && !menuOpen && !event.currentTarget.querySelector('.nav-menu :focus-visible')) leave();
              }}
              onBlur={event => {
                if (!menuOpen && !event.currentTarget.contains(event.relatedTarget)) {
                  setDropdown(open => open === section.id ? null : open);
                }
              }}>
              <Button variant="plain" aria-controls={section.id+"-links"} aria-expanded={dropdown === section.id}
                onKeyDown={event => {
                  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
                  event.preventDefault();
                  window.clearTimeout(timer.current);
                  setDropdown(section.id);
                  const links = event.currentTarget.nextElementSibling?.querySelectorAll('a');
                  const target = event.key === 'ArrowDown' ? links?.[0] : links?.[links.length-1];
                  requestAnimationFrame(()=>target?.focus());
                }}
                onClick={() => { window.clearTimeout(timer.current); setDropdown(open => (open === section.id ? null : section.id)); }}>{tr(section.label)}</Button>
              <div id={section.id+"-links"} className={`nav-menu${section.items.length > 6 ? ' wide' : ''}`} data-label={tr(section.label)}>
                {section.items.map(item => (
                  <Link key={item.to} to={item.to} className={current===item.to?'active':undefined}
                    aria-current={current===item.to?'page':undefined}>
                    <span>{lang === 'en' && item.en ? item.en : tr(item.label)}
                      {item.en && lang !== 'en' && <span className="nav-original" lang="en">{item.en}</span>}
                    </span>
                    {item.meta && <small>{tr(item.meta)}</small>}
                  </Link>
                ))}
              </div>
            </div>
          ))}
          <NavLink to="/sources">{tr('资料来源')}</NavLink>
        </nav>
        <div className="topbar-right">
          <Button variant="plain" className="qsearch-trigger" aria-haspopup="dialog" onClick={() => {setMenuOpen(false); setDropdown(null); setSearchOpen(true);}} aria-label={tr('快捷搜索')}>
            <Search size={16} aria-hidden/>
            <span>{tr('搜索情报…')}</span>
            <kbd className="mono">Ctrl K</kbd>
          </Button>
          <ThemeSwitch />
          <LangSwitch />
          <Button ref={toggleRef} aria-controls="main-nav" size="icon" className="menu-toggle" aria-label={tr('菜单')} aria-expanded={menuOpen} onClick={() => {
              window.clearTimeout(timer.current);
              setDropdown(menuOpen ? null : activeSection?.id ?? 'dmz');
              setMenuOpen(!menuOpen);
            }}>
            {menuOpen ? <X size={18} aria-hidden/> : <Menu size={18} aria-hidden/>}
          </Button>
        </div>
      </header>

      {operations && <OperationsNav section={activeSection?.id} current={current}/>}
      <main inert={menuOpen} className={fullBleed ? 'page wide' : 'page'}>
        <Outlet />
      </main>
      {!fullBleed && (
        <footer inert={menuOpen} className="footer">
          <span>{tr('非官方玩家工具，与动视（Activision）无关。地图底图与地点数据 ©/TM/® 2026 Activision Publishing, Inc.')}</span>
          <span className="footer-meta">
            <Link className="status-chip" to="/sources" title={tr('赛季资料核对日期')}><i />{DATA_CHECKED}</Link>
            <span>{tr('进度只保存在本浏览器')} · <Link to="/sources">{tr('资料来源与可信度')}</Link> · <Link to="/components">{tr('组件预览')}</Link></span>
          </span>
        </footer>
      )}
      {searchOpen && (
        <AsyncTool onClose={() => setSearchOpen(false)}>
          <QuickSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
        </AsyncTool>
      )}
    </>
  );
}
