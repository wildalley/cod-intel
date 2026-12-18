import type { ReactNode } from 'react';
import { MAJOR_POIS, OFFICIAL_MAP, officialMarker } from '../../data/dmz/map';

export function AreaBanner({poi, x01, children}: {poi?: string; x01?: boolean; children: ReactNode}) {
  const area = MAJOR_POIS.find(p => p.slug === poi);
  const marker = area && (officialMarker(area.name) ?? officialMarker(area.marker));
  const photo = marker && OFFICIAL_MAP.details[String(marker.id)]?.images[0];
  const src = x01 ? '/img/x01/floor-1.sm.webp' : photo?.thumb ?? photo?.src;
  return <header className="area-banner">
    {src && <img src={src} alt="" />}
    {children}
  </header>;
}
