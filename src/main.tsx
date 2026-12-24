import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './styles/global.css';
import { Layout } from './components/Layout';
import { NotFound } from './pages/NotFound';
import { RouteError } from './components/RouteError';
import { initialLanguage, useLang } from './lib/lang';

// Let the router resolve the matched module before the first render.
// This avoids mounting the shell and then waiting on a second Suspense boundary.
function route(load: () => Promise<{default: ComponentType}>) {
  return async () => ({ Component: (await load()).default });
}

function Loading() {
  const { lang } = useLang();
  return <div className="empty mono">{lang === 'en' ? 'Loading…' : lang === 'hant' ? '載入中…' : '加载中…'}</div>;
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    hydrateFallbackElement: <Loading />,
    errorElement: <RouteError />,
    children: [{
      // Pathless wrapper so a failing page renders its error inside the layout.
      errorElement: <RouteError />,
      children: [
        { path: '/', lazy: route(() => import('./pages/Home')) },
        { path: '/dmz', lazy: route(() => import('./pages/dmz/Overview')) },
        { path: '/dmz/deployments', lazy: route(() => import('./pages/dmz/Deployments')) },
        { path: '/dmz/map', lazy: route(() => import('./pages/dmz/MapPage')) },
        { path: '/dmz/x01', lazy: route(() => import('./pages/dmz/X01Map')) },
        { path: '/dmz/missions', lazy: route(() => import('./pages/dmz/Missions')) },
        { path: '/dmz/keys', lazy: route(() => import('./pages/dmz/Keys')) },
        { path: '/dmz/bosses', lazy: route(() => import('./pages/dmz/Bosses')) },
        { path: '/dmz/locations', lazy: route(() => import('./pages/dmz/Locations')) },
        { path: '/dmz/progression', lazy: route(() => import('./pages/dmz/Progression')) },
        { path: '/dmz/crafting', lazy: route(() => import('./pages/dmz/Crafting')) },
        { path: '/dmz/traits', lazy: route(() => import('./pages/dmz/Traits')) },
        { path: '/dmz/world', lazy: route(() => import('./pages/dmz/World')) },
        { path: '/mp/camo', lazy: route(() => import('./pages/mp/CamoTracker')) },
        { path: '/mp/weapons', lazy: route(() => import('./pages/mp/Weapons')) },
        { path: '/mp/loadouts', lazy: route(() => import('./pages/mp/Loadouts')) },
        { path: '/zombies', lazy: route(() => import('./pages/zombies/ZombiesHub')) },
        { path: '/zombies/mwz-map', lazy: route(() => import('./pages/zombies/MwzMap')) },
        { path: '/zombies/:slug/map', lazy: route(() => import('./pages/zombies/RoundMap')) },
        { path: '/zombies/:slug', lazy: route(() => import('./pages/zombies/Guide')) },
        { path: '/puzzles/:slug', lazy: route(() => import('./pages/zombies/Puzzle')) },
        { path: '/components', lazy: route(() => import('./pages/Components')) },
        { path: '/sources', lazy: route(() => import('./pages/Sources')) },
        { path: '*', element: <NotFound /> },
      ],
    }],
  },
]);

// Leaving Traditional remounts the tree: the OpenCC pass rewrote text nodes in
// place, and React only restores the ones it re-renders.
function App() {
  const { lang } = useLang();
  return <RouterProvider key={lang === 'hant' ? 'hant' : 'zh'} router={router} />;
}

if (initialLanguage) await initialLanguage;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
