#!/usr/bin/env node
// Snapshot official MW4 weapon and camo data from the Call of Duty blog's
// launch posts (English, zh-CN, zh-TW) into src/data/mp/official-arsenal.json.
//   npm run arsenal:sync
// The weapons post lists every launch weapon with stats, unlock level, Apex
// attachment and a render; the progression post has a showcase image for each
// Completionist, Mastery and Weapon Prestige camo.
import { existsSync } from 'node:fs';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import sharp from 'sharp';

const BLOG = 'https://www.callofduty.com';
const WEAPONS = '/blog/2026/10/call-of-duty-modern-warfare-4-launch-multiplayer-operators-weapons-equipment-create-a-class';
const PROGRESSION = '/blog/2026/10/call-of-duty-modern-warfare-4-ready-for-launch-progression-prestige';
const LOCALES = { en: '', hans: '/cn/zh', hant: '/tw/zh' };
const OUT = new URL('../src/data/mp/official-arsenal.json', import.meta.url);
const previous = JSON.parse(await readFile(OUT, 'utf8'));
const cached = new Map([
  ...previous.weapons.map(w => [w.image, w.thumb]),
  ...Object.entries(previous.camoImages).map(([name, src]) => [src, previous.camoThumbs[name]]),
]);
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36';

async function get(path) {
  const response = await fetch(BLOG + path, { signal: AbortSignal.timeout(20000), headers: { 'User-Agent': UA } });
  if (!response.ok) throw new Error(`${response.status} ${path}`);
  return response.text();
}

const decode = text => text.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
function lines(html) {
  const text = html
    .replace(/<(script|style|noscript|svg)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(br|\/p|\/h\d|\/li|\/tr|\/div|h\d[^>]*)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  return decode(text).split('\n').map(l => l.replace(/[ \t ]+/g, ' ').trim()).filter(Boolean);
}

const FIELD = {
  levels: /^(Levels|等级|等級)\s*[:：]\s*(\d+)/,
  rounds: /^(Rounds|弹匣容量|彈藥量)\s*[:：]\s*(\d+)/,
  reserve: /^(Reserve|后备|儲備彈藥)\s*[:：]\s*(\d+)/,
  rpm: /^(Fire Rate|射速)\s*[:：]\s*(\d+)/,
  unlock: /^(Available Criteria|可用条件|可用條件)\s*[:：].*?(\d+)/,
  attachments: /^(Attachment Types|配件类型|配件類型)\s*[:：]\s*(.+)$/,
  apex: /^(Apex Attachment|超限配件|Apex配件)\s*[:：]\s*(.*)$/,
};
const NONE = /^(N\/A|无|無)$/;

function parseWeapons(html) {
  const ls = lines(html);
  const out = [];
  for (let i = 0; i < ls.length; i += 1) {
    const levels = FIELD.levels.exec(ls[i]);
    if (!levels) continue;
    const weapon = { name: ls[i - 1], levels: Number(levels[2]) };
    let j = i + 1;
    let afterAttachments = false;
    for (; j < ls.length && j < i + 12; j += 1) {
      const line = ls[j];
      if (FIELD.levels.test(line)) break;
      let m;
      if ((m = FIELD.rounds.exec(line))) weapon.rounds = Number(m[2]);
      else if ((m = FIELD.reserve.exec(line))) weapon.reserve = Number(m[2]);
      else if ((m = FIELD.rpm.exec(line))) weapon.rpm = Number(m[2]);
      else if ((m = FIELD.unlock.exec(line))) weapon.unlock = Number(m[2]);
      else if ((m = FIELD.attachments.exec(line))) {
        weapon.attachments = NONE.test(m[2].trim()) ? [] : m[2].split(/[,、，]\s*/).map(s => s.trim()).filter(Boolean);
        afterAttachments = true;
      } else if ((m = FIELD.apex.exec(line))) {
        let name = m[2].trim();
        if (!name) { j += 1; name = ls[j]; }
        if (NONE.test(name)) weapon.apex = null;
        else { weapon.apex = name; weapon.apexDesc = ls[j + 1]; }
        break;
      } else if (afterAttachments && !weapon.desc) weapon.desc = line;
    }
    out.push(weapon);
  }
  return out;
}

/** Map each body image to its alt text. */
function images(html, folder) {
  const found = [];
  const re = new RegExp(`(?:data-src|src)="(https://imgs\\.callofduty\\.com[^"]+/${folder}/[^"]+\\.webp)"`, 'g');
  for (const m of html.matchAll(re)) {
    if (found.some(f => f.src === m[1])) continue;
    const around = html.slice(Math.max(0, m.index - 800), m.index + 800);
    const alt = /alt="([^"]*)"/.exec(around)?.[1] ?? '';
    found.push({ src: m[1], alt: decode(alt) });
  }
  return found;
}

const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');

const pages = {};
for (const [lang, prefix] of Object.entries(LOCALES)) pages[lang] = await get(prefix + WEAPONS);
const parsed = Object.fromEntries(Object.entries(pages).map(([lang, html]) => [lang, parseWeapons(html)]));
const counts = Object.values(parsed).map(list => list.length);
if (new Set(counts).size !== 1) throw new Error(`weapon counts differ between locales: ${counts}`);

const weaponImages = images(pages.en, 'rfl-ops-and-weapons');
const weapons = parsed.en.map((w, i) => {
  const hans = parsed.hans[i];
  const hant = parsed.hant[i];
  // The render's alt text starts with the weapon's name ("VEL 46 submachine gun and Snap Apex …",
  // "FSS Carbon Edge combat knife …"); try the full name, then shorter prefixes.
  const words = w.name.split(' ');
  let image;
  for (let n = words.length; n >= 1 && !image; n -= 1) {
    const prefix = norm(words.slice(0, n).join(' '));
    image = weaponImages.find(img => norm(img.alt).startsWith(prefix));
  }
  return {
    name: { en: w.name, hans: hans.name, hant: hant.name },
    levels: w.levels, rounds: w.rounds ?? null, reserve: w.reserve ?? null, rpm: w.rpm ?? null, unlock: w.unlock ?? null,
    attachments: { en: w.attachments ?? [], hans: hans.attachments ?? [], hant: hant.attachments ?? [] },
    desc: { en: w.desc ?? '', hans: hans.desc ?? '', hant: hant.desc ?? '' },
    apex: w.apex ? { name: { en: w.apex, hans: hans.apex ?? w.apex, hant: hant.apex ?? w.apex }, desc: { en: w.apexDesc ?? '', hans: hans.apexDesc ?? '', hant: hant.apexDesc ?? '' } } : null,
    image: image?.src ?? null,
  };
});

// Camo showcase images, keyed by the camo name in their alt text.
const progression = await get(PROGRESSION);
const camoImages = {};
const galleries = [];
for (const img of images(progression, 'rfl-progression')) {
  if (/^(Eight|Six|Four) /.test(img.alt)) {
    // Multi-camo galleries, e.g. "Eight special weapon camos for the HAN 86 AR include …".
    galleries.push(img);
    continue;
  }
  const name = img.alt.replace(/^Animated /, '').split(/ (?:completionist|Multiplayer mastery|DMZ mastery|Warzone mastery|rapidly animated weapon camo|animated weapon camo|weapon camo|camo)\b/)[0].trim();
  if (name && name !== img.alt) camoImages[name] = img.src;
}

// Small crops for list views; the page links the full official image for detail.
// Weapon renders: the gun sits in the upper middle of the 1920×1080 card.
// Camo showcases: the top-left panel is the full-weapon shot.
const thumbDir = new URL('../public/img/arsenal/', import.meta.url);
await mkdir(thumbDir, { recursive: true });
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
async function thumb(src, file, region, width) {
  if (new URL(src).origin !== 'https://imgs.callofduty.com') throw new Error('Unexpected image host');
  if (cached.get(src) === '/img/arsenal/' + file && existsSync(new URL(file, thumbDir))) {
    return cached.get(src);
  }
  const response = await fetch(src, { signal: AbortSignal.timeout(20000), headers: { 'User-Agent': UA } });
  if (!response.ok) throw new Error(`${response.status} ${src}`);
  const input = Buffer.from(await response.arrayBuffer());
  await sharp(input).extract(region).resize(width).webp({ quality: 78 }).toFile(new URL(file, thumbDir).pathname);
  return `/img/arsenal/${file}`;
}
for (const weapon of weapons) {
  if (!weapon.image) { weapon.thumb = null; continue; }
  weapon.thumb = await thumb(weapon.image, `weapon-${slug(weapon.name.en)}.webp`, { left: 180, top: 110, width: 1560, height: 520 }, 480);
}
const camoThumbs = {};
for (const [name, src] of Object.entries(camoImages)) {
  camoThumbs[name] = await thumb(src, `camo-${slug(name)}.webp`, { left: 72, top: 108, width: 884, height: 392 }, 360);
}

const snapshot = { source: BLOG + WEAPONS, progression: BLOG + PROGRESSION, fetched: new Date().toISOString().slice(0, 10), weapons, camoImages, camoThumbs, galleries };
await writeFile(OUT, JSON.stringify(snapshot, null, 1) + '\n');
console.log(`${weapons.length} weapons (${weapons.filter(w => w.image).length} with images), ${Object.keys(camoImages).length} camo images, ${galleries.length} galleries -> ${OUT.pathname}`);
