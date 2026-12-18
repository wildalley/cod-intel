import * as L from 'leaflet';

/**
 * Custom map icons crafted to match the visual grammar of the official MW4 DMZ
 * map icons (`DMZ_*_Icon.webp`): bold angular geometric silhouettes, crisp
 * high-contrast `#070a0b` outer contour (`paint-order: stroke fill`), and zero
 * boxy background pills.
 */
export const hudSvg = (body: string) =>
  `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true">${body}</svg>`;

// Keep `svg` export for any callers expecting a helper.
export const svg = hudSvg;

const OUTLINE = 'fill="currentColor" stroke="#070a0b" stroke-width="3.2" stroke-linejoin="miter" paint-order="stroke fill"';
const CUTOUT = 'fill="#070a0b"';

export const OVERLAY_GLYPHS = {
  // Angular tactical key: chamfered bow + diagonal blade + square teeth.
  keys: hudSvg(
    `<path ${OUTLINE} d="M4.2 15.8 7 13h3.4l8.8-8.8 3.6 3.6-1.8 1.8 2.2 2.2-2.6 2.6-2.2-2.2-1.6 1.6 1.8 1.8-2.4 2.4-1.8-1.8-2.4 2.4v2.6L9.2 24H4.2v-8.2Z"/>`
    + `<rect ${CUTOUT} x="7.1" y="17.3" width="2.8" height="2.8" transform="rotate(45 8.5 18.7)"/>`
  ),
  // Faceted angular tactical skull (echoing DMZ_LT_Hunt_Icon's sharp geometry).
  bosses: hudSvg(
    `<path ${OUTLINE} d="M9.5 3.5h9l4.5 4.5v7.5L20 19v4.5h-3V21h-1.8v2.5h-2.4V21H11v2.5H8V19l-3-3.5V8l4.5-4.5Z"/>`
    + `<polygon ${CUTOUT} points="8.2,11 12.2,11.8 11.4,14.8 8.4,14.2"/>`
    + `<polygon ${CUTOUT} points="19.8,11 15.8,11.8 16.6,14.8 19.6,14.2"/>`
    + `<polygon ${CUTOUT} points="14,15.2 12.5,18 15.5,18"/>`
  ),
  // Armored chamfered vault safe with tactical lock dial.
  safes: hudSvg(
    `<path ${OUTLINE} d="M6 4.5h16l2.5 2.5v14L22 23.5H6L3.5 21V7L6 4.5Z"/>`
    + `<rect ${CUTOUT} x="5.5" y="8" width="2" height="3.2"/>`
    + `<rect ${CUTOUT} x="5.5" y="16.8" width="2" height="3.2"/>`
    + `<polygon ${CUTOUT} points="15,8.5 19.8,11.3 19.8,16.7 15,19.5 10.2,16.7 10.2,11.3"/>`
    + `<polygon fill="currentColor" points="15,10.8 17.8,12.4 17.8,15.6 15,17.2 12.2,15.6 12.2,12.4"/>`
    + `<rect ${CUTOUT} x="14.2" y="12.2" width="1.6" height="3.6"/>`
    + `<rect ${CUTOUT} x="13.2" y="13.2" width="3.6" height="1.6"/>`
  ),
  // Heavy angular commander shield with double chevron & tactical star.
  commanders: hudSvg(
    `<path ${OUTLINE} d="M14 2.8 23.5 6.8v7.6c0 5-3.9 8.7-9.5 10.8-5.6-2.1-9.5-5.8-9.5-10.8V6.8L14 2.8Z"/>`
    + `<polygon ${CUTOUT} points="14,6.4 15.1,8.7 17.6,9 15.8,10.7 16.3,13.1 14,11.9 11.7,13.1 12.2,10.7 10.4,9 12.9,8.7"/>`
    + `<path ${CUTOUT} d="M8.5 15.3 14 12.5l5.5 2.8v2.4L14 14.9l-5.5 2.8v-2.4Z"/>`
    + `<path ${CUTOUT} d="M9.8 18.8 14 16.6l4.2 2.2v2.1L14 18.8l-4.2 2.1v-2.1Z"/>`
  ),
  // Angular tactical diamond contract / story mission emblem.
  missions: hudSvg(
    `<polygon ${OUTLINE} points="14,2.8 25.2,14 14,25.2 2.8,14"/>`
    + `<polygon ${CUTOUT} points="14,7.5 15.8,11.4 20,12 17,14.9 17.7,19.1 14,17.1 10.3,19.1 11,14.9 8,12 12.2,11.4"/>`
  ),
  // Completed tactical checkmark badge.
  done: hudSvg(
    `<polygon ${OUTLINE} points="14,2.8 25.2,14 14,25.2 2.8,14"/>`
    + `<path ${CUTOUT} d="M12.3 18.8 8 14.5l2.1-2.1 2.2 2.2 5.6-5.6 2.1 2.1-7.7 7.7Z"/>`
  ),
  // X01 & utility tactical glyphs in the exact same style.
  services: hudSvg(
    `<path ${OUTLINE} d="M5 6h18l1.5 1.5v13L23 22H5l-1.5-1.5v-13L5 6Z"/>`
    + `<rect ${CUTOUT} x="7.5" y="9.5" width="13" height="3.2"/>`
    + `<rect ${CUTOUT} x="7.5" y="15" width="6.5" height="3"/>`
    + `<rect ${CUTOUT} x="16.5" y="15" width="4" height="3"/>`
  ),
  connections: hudSvg(
    `<path ${OUTLINE} d="M4 22v-5h5v-5h5V7h10v4h-6v5h-5v5H4v1Z"/>`
  ),
  supplies: hudSvg(
    `<path ${OUTLINE} d="M9 4.5h10l1.5 3H24v15H4v-15h3.5l1.5-3Z"/>`
    + `<rect ${CUTOUT} x="10.2" y="6.8" width="7.6" height="1.8"/>`
    + `<rect ${CUTOUT} x="6" y="12.5" width="16" height="2.4"/>`
    + `<rect ${CUTOUT} x="12.2" y="10.8" width="3.6" height="5.8"/>`
  ),
  spawns: hudSvg(
    `<polygon ${OUTLINE} points="14,3.5 24.5,14 14,24.5 3.5,14"/>`
    + `<polygon ${CUTOUT} points="14,8.2 19.8,14 14,19.8 8.2,14"/>`
    + `<rect fill="currentColor" x="12.4" y="12.4" width="3.2" height="3.2"/>`
  ),
  exits: hudSvg(
    `<path ${OUTLINE} d="M14 3.5 23 12.5h-5.2v12h-7.6v-12H5L14 3.5Z"/>`
  ),
  notePin: hudSvg(
    `<path ${OUTLINE} d="M14 2.8 23.5 9.2v8.8L14 25.4 4.5 18V9.2L14 2.8Z"/>`
  ),
} as const;

/**
 * Frameless tactical HUD emblem marker — sits directly on the map canvas just
 * like official MW4 icons, with optional corner badge (e.g. mission tier).
 */
export function tacticalIcon(glyph: string, color: string, size = 26, extra = '', badge?: string) {
  const badgeHtml = badge ? `<b>${badge}</b>` : '';
  return L.divIcon({
    className: `hud-tactical ${extra}`.trim(),
    html: `<span style="--c:${color}">${glyph}${badgeHtml}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

/**
 * Compact geometric badge marker (used for route step numbers and personal notes).
 */
export function pinIcon(glyph: string, color: string, extra = '') {
  return L.divIcon({
    className: `hud-pin ${extra}`.trim(),
    html: `<span style="--c:${color}">${glyph}</span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

/**
 * Official image icon marker (`DMZ_*_Icon.webp`), with optional subtle badge
 * (e.g. 'F' for Final Exfil) instead of jarring rectangular CSS outlines.
 */
export function officialPin(src: string, width: number, extra = '', badge?: string) {
  const wrap = document.createElement('div');
  wrap.className = 'hud-icon-wrap';
  const picture = document.createElement('img');
  picture.loading = 'lazy';
  picture.decoding = 'async';
  picture.src = src;
  picture.alt = '';
  picture.draggable = false;
  wrap.append(picture);
  if (badge) {
    const tag = document.createElement('b');
    tag.textContent = badge;
    wrap.append(tag);
  }
  return L.divIcon({
    className: `hud-icon ${extra}`.trim(),
    html: wrap,
    iconSize: [width, width],
    iconAnchor: [width / 2, width / 2],
  });
}
