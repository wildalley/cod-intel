import { NavLink } from 'react-router-dom';
import { useT } from '../../lib/i18n';

export function MapSwitcher() {
  const tr = useT();
  return (
    <nav className="map-switcher" aria-label={tr('切换战术地图')}>
      <NavLink className="map-switch-btn" to="/dmz/map" end>
        <b>{tr('HAJIN')}</b>
        <small>{tr('主战场')}</small>
      </NavLink>
      <NavLink className="map-switch-btn" to="/dmz/x01" end>
        <b>X01</b>
        <small>{tr('地下设施')}</small>
      </NavLink>
    </nav>
  );
}
