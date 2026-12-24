import { DMZ_LOADOUTS, navigationTarget } from '../lib/loadoutMode';
import { AsyncTool } from './ui/async-tool';
import { Button } from './ui/button';
import { Kbd } from './ui/kbd';
import { Moon, Sun, Search } from 'lucide-react';
import '../styles/daylight.css';
import { STORAGE_PREFIX } from '../lib/storage';
import { OperationsNav } from './OperationsNav';
import '../styles/operations.css';
import '../styles/intel.css';
import '../styles/interface.css';
import '../styles/atlas.css';
import { lazy, useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import '../styles/dispatch.css';
import { DATA_CHECKED } from '../data/checked';
import { LangSwitch } from './LangSwitch';
import { useT } from '../lib/i18n';

function ThemeSwitch() {
  const tr = useT();
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light');
  const label = tr(light ? '切换到深色模式' : '切换到浅色模式');
  function toggle() {
    const theme = light ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#0c0d10' : '#f6f5f2');
    try { localStorage.setItem(STORAGE_PREFIX + 'theme', theme); } catch { /* session only */ }
    setLight(!light);
  }
  return (
    <Button variant="plain" className="theme-switch" title={label} aria-label={label} onClick={toggle}>
      {light ? <Moon size={17} aria-hidden /> : <Sun size={17} aria-hidden />}
    </Button>
  );
}

const QuickSearch = lazy(() => import('./QuickSearch').then(m => ({ default: m.QuickSearch })));

function Mark() {
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="var(--signal)" />
      <path d="M16 41 32 27l16 14M16 29l16-14 16 14" fill="none" stroke="var(--accent-ink)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Layout() {
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const cleanPath = location.pathname.replace(/\/$/, '') || '/';
  const fullBleed = ['/dmz/map', '/dmz/x01'].includes(cleanPath);
  const current = navigationTarget(cleanPath, location.search);
  const mode = cleanPath === '/'
    ? new URLSearchParams(location.search).get('mode')
    : current === DMZ_LOADOUTS ? 'dmz' : cleanPath.split('/')[1];
  const section = mode === 'puzzles' ? 'zombies' : mode;
  const isLanding = cleanPath === '/' && !mode;
  const tr = useT();

  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
  }, [current, location.hash, location.search]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.isComposing || event.defaultPrevented) return;
      if (event.key === 'Escape' && searchOpen && !document.querySelector('.qsearch-modal')) setSearchOpen(false);
      if (!searchOpen && document.querySelector('dialog[open], [role="dialog"], [role="menu"]')) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(open => !open);
        return;
      }
      if (
        event.key === '/'
        && !searchOpen
        && !(event.target instanceof HTMLElement && event.target.isContentEditable)
        && !(event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement)
      ) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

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
        <nav className="mode-nav" aria-label={tr('主导航')}>
          {([
            ['zombies', '僵尸', '/zombies'],
            ['dmz', 'DMZ', '/?mode=dmz'],
            ['mp', '多人', '/?mode=mp'],
          ] as const).map(([id, label, to]) => (
            <Link key={id} to={to} aria-current={section === id ? 'page' : undefined}>
              {tr(label)}
            </Link>
          ))}
        </nav>
        <div className="topbar-right">
          <Button
            variant="plain"
            className="qsearch-trigger"
            aria-haspopup="dialog"
            onClick={() => setSearchOpen(true)}
            aria-label={tr('快捷搜索')}
          >
            <Search size={15} aria-hidden />
            <span>{tr('搜索情报…')}</span>
            <Kbd>Ctrl K</Kbd>
          </Button>
          <ThemeSwitch />
          <LangSwitch />
        </div>
      </header>

      {section && <OperationsNav section={section} current={current} />}
      <main className={fullBleed ? 'page wide' : isLanding ? 'page landing' : 'page'}>
        <Outlet />
      </main>
      {!fullBleed && (
        <footer className="footer">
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
