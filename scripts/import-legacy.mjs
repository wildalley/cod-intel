#!/usr/bin/env node
// One-off migration of the blog's zombies guides into this site.
//   node scripts/import-legacy.mjs ../blog
// Reads the blog's *generated* tool pages (quest-flow overviews already
// expanded), keeps only the guide body, rewrites asset and cross-links, and
// copies the referenced images into public/img/zombies/.
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, basename } from 'node:path';

const blog = process.argv[2];
if (!blog) {
  console.error('usage: node scripts/import-legacy.mjs <path-to-blog-repo>');
  process.exit(1);
}

const GUIDES = ['cod-ashes', 'cod-astra', 'cod-paradox', 'cod-totenreich', 'cod-kowakujo', 'cod-rex-infernus', 'flip-guide'];
// Blog tool slugs → routes on this site.
const ROUTES = {
  'ashes-of-the-damned': '/zombies/ashes-of-the-damned',
  'astra-malorum': '/zombies/astra-malorum',
  'paradox-junction': '/zombies/paradox-junction',
  totenreich: '/zombies/totenreich',
  kowakujo: '/zombies/kowakujo',
  'rex-infernus': '/zombies/rex-infernus',
  'mw4-camo-tracker': '/mp/camo',
  'flip-solver': '/puzzles/flip-solver',
  'flip-guide': '/puzzles/flip-guide',
  'totenreich-claw-solver': '/puzzles/totenreich-claw-solver',
  'rex-infernus-pillar-solver': '/puzzles/rex-infernus-pillar-solver',
};

const outDir = new URL('../src/data/zombies/guides/', import.meta.url);
const imgDir = new URL('../public/img/zombies/', import.meta.url);
await mkdir(outDir, { recursive: true });
await mkdir(imgDir, { recursive: true });

const images = new Set();
for (const file of GUIDES) {
  const html = await readFile(join(blog, 'static/tools', `${file}.html`), 'utf8');
  let body = html.slice(html.indexOf('<body>') + 6, html.lastIndexOf('</body>'));
  body = body
    .replace(/<nav class="tool-topbar"[\s\S]*?<\/nav>/, '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
    // The site header already offers navigation back.
    .replace(/<a[^>]*class="back(?:-link)?"[^>]*>[\s\S]*?<\/a>/g, '')
    .replace(/\/static\/img\/diagrams\/([\w.-]+)/g, (_, name) => { images.add(name); return `/img/zombies/${name}`; })
    .replace(/href="\/tools\/([\w-]+)"/g, (match, slug) => (ROUTES[slug] ? `href="${ROUTES[slug]}"` : match))
    .replace(/href="\/tools"/g, 'href="/zombies"')
    .trim();
  await writeFile(new URL(`${file}.html`, outDir), body + '\n');
  console.log(`guide ${file}: ${body.length} chars`);
}

// Puzzle controls are maintained as React components in src/pages/zombies/solvers.
for (const name of images) {
  await copyFile(join(blog, 'static/img/diagrams', name), new URL(basename(name), imgDir));
}
console.log(`${images.size} images -> public/img/zombies/`);
