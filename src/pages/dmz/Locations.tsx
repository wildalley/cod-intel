import { Link } from 'react-router-dom';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge, GridTag, ThreatTag } from '../../components/Badges';
import { MAJOR_POIS, OFFICIAL_MAP, THREAT, gridOf, officialMarker, type Threat } from '../../data/dmz/map';
import { TERMS } from '../../data/dmz/terms';
import { useLang } from '../../lib/lang';
import { useT } from '../../lib/i18n';

export default function Locations() {
  const { lang, t } = useLang();
  const tr = useT();
  const secondary = OFFICIAL_MAP.markers.filter(m => m.category === 'poiLabelSecondary');
  return (
    <>
      <PageHead eyebrow="DMZ · Hajin" title={tr('地点与威胁等级')}>
        {tr('13 个主要地点的方位、原属阵营和战前威胁等级来自官方 Hajin 深度介绍，网格按官方地图坐标换算。威胁等级从低到高：低、中、高、重大、极高；交战会让当前区域威胁上升。')}
      </PageHead>
      <div className="grid grid-2">
        {MAJOR_POIS.map(poi => {
          const marker = officialMarker(poi.marker);
          const top = Math.max(...poi.threats.map(t => THREAT[t.level].rank));
          const detail = marker ? OFFICIAL_MAP.details[String(officialMarker(poi.name)?.id ?? marker.id)] ?? OFFICIAL_MAP.details[String(marker.id)] : undefined;
          const image = detail?.images[0];
          return (
            <article key={poi.slug} id={poi.slug} className="panel" style={{ display: 'grid', gap: 10 }}>
              {image && <img src={image.thumb ?? image.src} alt={image.alt} loading="lazy" style={{ width: '100%', aspectRatio: '16 / 7', objectFit: 'cover', borderRadius: 2, border: '1px solid var(--line)' }} />}
              <div className="spread">
                <div>
                  <h3 style={{ fontSize: 18 }}>{t(poi.name)} {lang !== 'en' && <span className="dim" style={{ fontSize: 13, fontWeight: 500 }}>{poi.name}</span>}</h3>
                  <div className="note">{tr(poi.region)} · {tr(poi.side === 'NK' ? '原属朝鲜' : '原属韩国')}</div>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <GridTag square={marker ? gridOf(marker.x, marker.y) : undefined} />
                  <Link className="btn small" to={`/dmz/map?focus=${poi.slug}`}>{tr('地图')}</Link>
                </div>
              </div>
              <p className="dim" style={{ fontSize: 14 }}>{tr(poi.summary)}</p>
              <div className="table-wrap">
                <table className="data">
                  <tbody>
                    {poi.threats.map(area => (
                      <tr key={area.name}><td>{t(area.name)}{lang !== 'en' && <span className="note"> {area.name}</span>}</td><td style={{ textAlign: 'right' }}><ThreatTag level={area.level} />{area.note && <span className="note"> · {tr(area.note)}</span>}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="spread"><span className="note">{tr('最高威胁')} <span className={`threat threat-${top}`}>{t((Object.keys(THREAT) as Threat[]).find(k => THREAT[k].rank === top)!)}</span></span><ConfidenceBadge level="official" /></div>
            </article>
          );
        })}
      </div>

      <SectionTitle meta={tr('{n} 处 · 官方地图', { n: secondary.length })}>{tr('次要地名')}</SectionTitle>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>{tr('地名')}</th><th>English</th><th>{tr('网格')}</th><th /></tr></thead>
          <tbody>
            {secondary.map(m => (
              <tr key={m.id}>
                <td>{t(m.name)}{lang !== 'en' && TERMS[m.name]?.own && <span className="note"> {tr('（本站译名）')}</span>}</td>
                <td className="dim">{m.name}</td>
                <td><GridTag square={gridOf(m.x, m.y)} /></td>
                <td style={{ textAlign: 'right' }}><Link to={`/dmz/map?marker=${m.id}`}>{tr('在地图上看')}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note" style={{ marginTop: 8 }}>{tr('右上角可切换简体 / 繁体 / 英文。中文名取自官方博客的简体中文版和繁体中文版（两者是各自独立翻译）；官方没有的标“本站译名”。网格由官方坐标换算，靠近格线的地点可能差一格。')}</p>
    </>
  );
}
