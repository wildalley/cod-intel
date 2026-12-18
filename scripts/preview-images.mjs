// Generate lightweight previews. Keep the originals for zooming and guide pages.
import sharp from 'sharp';
import { readdir } from 'node:fs/promises';

const root = 'public/img/';
const covers = (await readdir(root+'zombies')).filter(file => file.endsWith('-hero.webp'));
for (const name of ['x01/floor-1.webp', ...covers.map(file => 'zombies/'+file)]) {
  await sharp(root+name).resize({ width:640, withoutEnlargement:true })
    .webp({ quality:78 }).toFile(root+name.replace('.webp','.sm.webp'));
}

// Guide content is at most 820 CSS pixels wide. Keep the 1672px artwork for HiDPI.
for (const file of covers) {
  await sharp(root+'zombies/'+file).resize({ width:840 })
    .webp({ quality:82 }).toFile(root+'zombies/'+file.replace('.webp','.md.webp'));
}
