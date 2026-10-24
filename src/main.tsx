import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './styles/global.css';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { RouteError, reloadForNewBuild } from './components/RouteError';
import { useLang } from './lib/lang';

// Heavy pages load on demand so the dashboard stays light.
const DmzOverview = lazy(() => import('./pages/dmz/Overview'));
const MapPage = lazy(() => import('./pages/dmz/MapPage'));
const Missions = lazy(() => import('./pages/dmz/Missions'));
const Keys = lazy(() => import('./pages/dmz/Keys'));
const Bosses = lazy(() => import('./pages/dmz/Bosses'));
const Locations = lazy(() => import('./pages/dmz/Locations'));
const Progression = lazy(() => import('./pages/dmz/Progression'));
const Crafting = lazy(() => import('./pages/dmz/Crafting'));
const Traits = lazy(() => import('./pages/dmz/Traits'));
const World = lazy(() => import('./pages/dmz/World'));
const CamoTracker = lazy(() => import('./pages/mp/CamoTracker'));
const Weapons = lazy(() => import('./pages/mp/Weapons'));
const Loadouts = lazy(() => import('./pages/mp/Loadouts'));
const ZombiesHub = lazy(() => import('./pages/zombies/ZombiesHub'));
const Guide = lazy(() => import('./pages/zombies/Guide'));
const Puzzle = lazy(() => import('./pages/zombies/Puzzle'));
const Sources = lazy(() => import('./pages/Sources'));

const page = (node: React.ReactNode) => <Suspense fallback={<div className="empty mono">LOADING…</div>}>{node}</Suspense>;

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [{
      // Pathless wrapper so a failing page renders its error inside the layout.
      errorElement: <RouteError />,
      children: [
        { path: '/', element: <Home /> },
        { path: '/dmz', element: page(<DmzOverview />) },
        { path: '/dmz/map', element: page(<MapPage />) },
        { path: '/dmz/missions', element: page(<Missions />) },
        { path: '/dmz/keys', element: page(<Keys />) },
        { path: '/dmz/bosses', element: page(<Bosses />) },
        { path: '/dmz/locations', element: page(<Locations />) },
        { path: '/dmz/progression', element: page(<Progression />) },
        { path: '/dmz/crafting', element: page(<Crafting />) },
        { path: '/dmz/traits', element: page(<Traits />) },
        { path: '/dmz/world', element: page(<World />) },
        { path: '/mp/camo', element: page(<CamoTracker />) },
        { path: '/mp/weapons', element: page(<Weapons />) },
        { path: '/mp/loadouts', element: page(<Loadouts />) },
        { path: '/zombies', element: page(<ZombiesHub />) },
        { path: '/zombies/:slug', element: page(<Guide />) },
        { path: '/puzzles/:slug', element: page(<Puzzle />) },
        { path: '/sources', element: page(<Sources />) },
        { path: '*', element: <NotFound /> },
      ],
    }],
  },
]);

// Vite reports failed chunk preloads here (e.g. CSS of a page from an old build).
window.addEventListener('vite:preloadError', event => { if (reloadForNewBuild()) event.preventDefault(); });

// Leaving Traditional remounts the tree: the OpenCC pass rewrote text nodes in
// place, and React only restores the ones it re-renders.
function App() {
  const { lang } = useLang();
  return <RouterProvider key={lang === 'hant' ? 'hant' : 'zh'} router={router} />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
