import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';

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
  plugins: [react(), routePages()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 700,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
