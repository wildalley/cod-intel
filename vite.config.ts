import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import phrases from 'opencc-js/dict/STPhrases';
import { MAJOR_POIS } from './src/data/dmz/map';
import facilities from './src/data/dmz/facility-index';
import overviewCounts from './src/data/dmz/overview-counts';
import searchIndex from './src/data/search-index';
import { packPhrases } from './src/lib/phraseCodec';

function compactOpenCC(): Plugin {
  return {
    name: 'compact-opencc',
    apply: 'build',
    load(id) {
      if (!id.endsWith('/opencc-js/dist/esm-lib/dict/STPhrases.js')) return;
      const codec = JSON.stringify(join(__dirname, 'src/lib/phraseCodec.ts'));
      return `import { unpackPhrases } from ${codec}; export default unpackPhrases(${JSON.stringify(packPhrases(phrases))});`;
    },
  };
}

// Every client route gets its own copy of index.html (dist/dmz/map/index.html …),
// so a refresh or a shared link works on any static host even when the SPA
// rewrite in deploy/rewrite.conf isn't set up. 404.html covers the rest.
function routePages(): Plugin {
  return {
    name: 'route-pages',
    apply: 'build',
    closeBundle() {
      const src = (file: string) => readFileSync(join(__dirname, 'src', file), 'utf8');
      const slugs = (block: string) => [...block.matchAll(/slug: '([^']+)'/g)].map(m => m[1]!);
      const catalog = src('data/zombies/catalog.ts');
      const [maps, puzzles] = catalog.split('export const PUZZLES');
      const routes = [
        ...[...src('main.tsx').matchAll(/path: '(\/[^':*]+)'/g)].map(m => m[1]!).filter(path => path !== '/'),
        ...slugs(maps!).filter(s=>!s.startsWith('mwz-')).map(slug => `/zombies/${slug}/map`),
        ...slugs(maps!).map(slug => `/zombies/${slug}`),
        ...slugs(puzzles!).map(slug => `/puzzles/${slug}`),
      ];
      const dist = join(__dirname, 'dist');
      const index = join(dist, 'index.html');
      for (const route of routes) {
        mkdirSync(join(dist, route), { recursive: true });
        copyFileSync(index, join(dist, route, 'index.html'));
      }
      copyFileSync(index, join(dist, '404.html'));
      console.log(`route-pages: ${routes.length} routes + 404.html`);
    },
  };
}

export default defineConfig({
  resolve: { alias: [{ find: /^leaflet$/, replacement: 'leaflet/dist/leaflet-src.esm.js' }] },
  plugins: [react(), compactOpenCC(), routePages(), {
    name: 'compact-site-data',
    apply: 'build',
    load(id) {
      // Major locations have localized summaries. The inspector only uses
      // original paragraphs for other markers. Preserve the source snapshot.
      if (id.endsWith('/src/data/dmz/official-map.json')) {
        const map = JSON.parse(readFileSync(id,'utf8'));
        const names = new Set(MAJOR_POIS.flatMap(p=>[p.name,p.marker]));
        for (const marker of map.markers) {
          if (names.has(marker.name) && map.details[marker.id]) map.details[marker.id].paragraphs = [];
        }
        return JSON.stringify(map);
      }
      if (id.endsWith('/src/data/dmz/facility-index.ts')) return 'export default ' + JSON.stringify(facilities);
      if (id.endsWith('/src/data/dmz/overview-counts.ts')) return 'export default ' + JSON.stringify(overviewCounts);
      if (id.endsWith('/src/data/search-index.ts')) return 'export default ' + JSON.stringify(searchIndex);
    },
  }],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Cache the framework separately and avoid one request per small shared control.
          if (/\/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react-runtime';
          if (/\/src\/components\/(OperationsNav|PageHead)\.tsx$/.test(id)) return 'controls';
          if (/\/src\/data\/dmz\/(bosses|missions|season)\.ts$/.test(id)) return 'field-reports';
          if (['/src/pages/NotFound.tsx', '/src/data/checked.ts', '/src/data/dmz/threat.ts', '/src/components/ui/async-tool.tsx'].some(path=>id.endsWith(path))) return 'controls';
          if (id.endsWith('/src/components/Badges.tsx')) return 'references';
          if (id.endsWith('/src/lib/images.ts')) return 'images';
          if (id.endsWith('/src/data/dmz/field-catalog.ts')) return 'route-catalog';
          if (/\/src\/data\/dmz\/(field-plans|keys|exfils)\.ts$/.test(id)) return 'hajin';
          if (id.endsWith('/opencc-js/dist/esm-lib/dict/STPhrases.js')) return 'hant-phrases';
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
