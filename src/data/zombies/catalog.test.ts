import atlas from './atlas.json';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { locations, pinGuide, regions, layers } from './mwz';
import { ZOMBIES_MAPS } from './catalog';

const hasLocalZombiesMedia = existsSync('public/img/zombies/field');

describe('Zombies guide catalog', () => {
  it('uses distinct first shots within each photographed series', () => {
    for (const floors of Object.values(atlas)) {
      for (const floor of floors) {
        const seen = new Set<string>();
        for (const p of floor.points) {
          if (!('series' in p) || ('scope' in p && p.scope === 'example')) continue;
          const key = [floor.key, p.series, p.photos[0]].join('/');
          expect(seen.has(key), key).toBe(false);
          seen.add(key);
        }
      }
    }
  });

  it('links each round-based marker to one real guide step', () => {
    for (const map of ZOMBIES_MAPS.filter(m=>m.game!=='MW3')) {
      const html=readFileSync(new URL('./guides/'+map.file+'.html',import.meta.url),'utf8');
      const categories = new Set<string>();
      const linked = new Set<string>();
      for (const floor of atlas[map.slug as keyof typeof atlas]) {
        if (hasLocalZombiesMedia) expect(existsSync('public/img/zombies/atlas/atlas-'+floor.key+'.webp')).toBe(true);
        for(const p of floor.points) {
          categories.add(p.kind);
          linked.add(p.anchor);
          expect(p.photos.length,p.title).toBeGreaterThan(0);
          if (hasLocalZombiesMedia) {
            for (const image of p.photos) {
              expect(existsSync('public/img/zombies/'+image+'.webp'),image).toBe(true);
            }
          }
          expect(p.x>=0 && p.x<=100 && p.y>=0 && p.y<=100).toBe(true);
          expect(html.split('id="'+p.anchor+'"'),map.slug+' '+p.title).toHaveLength(2);
        }
      }
      expect(categories).toEqual(new Set(['m','s','w','p']));
      const secrets = Array.from(html.matchAll(/<article id="(secret-\d+)"/g), match=>match[1]!);
      expect(secrets.length).toBeGreaterThan(0);
      for (const id of secrets) expect(linked.has(id),map.slug+' '+id).toBe(true);
    }
  });

  it('keeps each MWZ layer on its matching local map', () => {
    for (const [zone] of regions) {
      if (hasLocalZombiesMedia) expect(existsSync('public/img/zombies/mwz/'+zone+'.webp')).toBe(true);
      for (const [key,points] of Object.entries(locations[zone])) {
        expect(layers[key]).toBeDefined();
        const targets = new Set(points.map((_,i)=>pinGuide(zone,key,i)));
        for (const target of targets) {
          const [file,chapter]=target.slice('/zombies/'.length).split('#');
          const html=readFileSync(new URL('./guides/'+file+'.html',import.meta.url),'utf8');
          expect(html).toContain('id="'+chapter+'"');
        }
        expect(points.every(([x,y])=>x>=0 && x<=100 && y>=0 && y<=100)).toBe(true);
      }
    }
  });

  it('keeps progress keys unique and all guide bodies available', () => {
    expect(new Set(ZOMBIES_MAPS.map(map => map.slug)).size).toBe(ZOMBIES_MAPS.length);
    for (const map of ZOMBIES_MAPS) {
      const body = readFileSync(new URL('./guides/' + map.file + '.html', import.meta.url), 'utf8');
      expect(body).toContain('guide-body');
      if (map.game === 'BO7') continue;
      expect(body).toContain('data-shot');
      if (hasLocalZombiesMedia) {
        for (const [,src] of body.matchAll(/<img [^>]*src="([^"]+)"/g)) {
          expect(existsSync('public'+src),src).toBe(true);
        }
        expect(existsSync('public/img/zombies/'+map.file+'-hero.sm.webp')).toBe(true);
      }
      const sections = [...body.matchAll(/class="gsection" id="([^"]+)"/g)].map(match => match[1]);
      const links = [...body.matchAll(/href="#([^"]+)"/g)].map(match => match[1]);
      expect(sections.length).toBeGreaterThan(0);
      expect(links).toEqual(sections);
      expect(new Set(sections).size).toBe(sections.length);
      expect(body).toContain('href="https://');
    }
  });
});
