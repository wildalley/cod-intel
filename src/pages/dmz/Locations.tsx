import { LANDMARKS, markerByName } from '../../data/dmz/landmarks';
import { Button } from '../../components/ui/button';
import { Link } from 'react-router-dom';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge, GridTag, ThreatTag } from '../../components/Badges';
import { MAJOR_POIS, OFFICIAL_MAP, RUSSIAN_ZONE, THREAT, gridOf, officialMarker, type Threat } from '../../data/dmz/map';
import { TERMS } from '../../data/dmz/terms';
import { useLang } from '../../lib/lang';
import { useT } from '../../lib/i18n';

export default function Locations() {
  const { lang, t } = useLang();
  const tr = useT();
  const sections = [
    { title: tr('俄罗斯边境区 · 主要地点'), markers: RUSSIAN_ZONE.filter(m => m.category === 'poiLabel') },
    { title: tr('俄罗斯边境区 · 次要地点'), markers: RUSSIAN_ZONE.filter(m => m.category === 'poiLabelSecondary') },
    { title: tr('俄罗斯边境区 · 要塞与设施'), markers: RUSSIAN_ZONE.filter(m => !m.category.startsWith('poiLabel')) },
    { title: tr('补充地标'), markers: LANDMARKS, estimated: true },
    { title: tr('次要地点'), markers: OFFICIAL_MAP.markers.filter(m => m.category === 'poiLabelSecondary' && !RUSSIAN_ZONE.includes(m)) },
  ];
  return (
    <>
      <PageHead
        cover="/img/official/DMZ_Hajin_POI_Songdo_Wharf.sm.webp"
        eyebrow="DMZ · Hajin"
        title={tr('地点与威胁等级')}
        actions={
          <>
            <Button asChild size="sm"><Link to="/dmz/map?region=ru">{tr('查看俄区地图')} ↗</Link></Button>
            <Button asChild variant="outline" size="sm"><a href="#russia">{tr('俄区地点与设施')} ↓</a></Button>
          </>
        }
      >
        {tr('下列 {n} 个主要地点的方位、原属阵营和战前威胁等级来自官方河津攻略，网格按官方地图坐标换算。威胁等级从低到高：低、中、高、重大、极高；交战会让当前区域威胁上升。', { n: MAJOR_POIS.length })}
      </PageHead>
      <SectionTitle meta={tr('{n} 处 · 官方地图', { n: MAJOR_POIS.length })}>{tr('河津 · 原有主要地点')}</SectionTitle>
      <div className="grid grid-2">
        {MAJOR_POIS.map(poi => {
          const marker = officialMarker(poi.marker);
          const top = Math.max(...poi.threats.map(t => THREAT[t.level].rank));
          const detail = marker ? OFFICIAL_MAP.details[String(officialMarker(poi.name)?.id ?? marker.id)] ?? OFFICIAL_MAP.details[String(marker.id)] : undefined;
          const image = detail?.images[0];
          return (
            <article key={poi.slug} id={poi.slug} className="panel" style={{ display: 'grid', gap: 10 }}>
              {image && <img src={image.thumb ?? image.src} alt={image.alt} loading="lazy" style={{ width: '100%', aspectRatio: '16 / 7', objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid var(--line)' }} />}
              <div className="spread">
                <div>
                  <h3 title={poi.name} style={{ fontSize: 18 }}>{t(poi.name)}</h3>
                  <div className="note">{tr(poi.region)} · {tr(poi.side === 'NK' ? '原属朝鲜' : '原属韩国')}</div>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <GridTag square={marker ? gridOf(marker.x, marker.y) : undefined} />
                  <Button asChild size="sm"><Link to={`/dmz/map?focus=${poi.slug}`}>{tr('地图')}</Link></Button>
                </div>
              </div>
              <p className="dim" style={{ fontSize: 14 }}>{tr(poi.summary)}</p>
              <div className="table-wrap">
                <table className="data">
                  <tbody>
                    {poi.threats.map(area => {
                      const location = markerByName(area.name);
                      return <tr key={area.name}>
                        <td title={area.name}>{location ? <Link to={'/dmz/map?marker='+location.id}>{t(area.name)} ↗</Link> : <Link to={'/dmz/map?focus='+poi.slug}>{t(area.name)} <small>{tr('仅定位到区域')}</small></Link>}</td>
                        <td style={{ textAlign:'right' }}><ThreatTag level={area.level} />{area.note && <span className="note"> · {tr(area.note)}</span>}</td>
                      </tr>;
                    })}
                  </tbody>
                </table>
              </div>
              <div className="spread"><span className="note">{tr('最高威胁')} <span className={`threat threat-${top}`}>{t((Object.keys(THREAT) as Threat[]).find(k => THREAT[k].rank === top)!)}</span></span><ConfidenceBadge level="official" /></div>
            </article>
          );
        })}
      </div>

      {sections.map(({ title, markers, estimated }, i) => <section key={title} id={i === 0 ? 'russia' : undefined} style={{ scrollMarginTop: 110 }}>
      <SectionTitle meta={estimated ? tr('大致位置') : tr('{n} 处 · 官方地图', { n: markers.length })}>{title}</SectionTitle>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>{tr('地名')}</th><th>{tr('网格')}</th><th /></tr></thead>
          <tbody>
            {markers.map(m => (
              <tr key={m.id}>
                <td title={m.name}>{t(m.name)}{lang !== 'en' && TERMS[m.name]?.own && <span className="note"> {tr('（本站译名）')}</span>}</td>
                <td><GridTag square={gridOf(m.x, m.y)} /></td>
                <td style={{ textAlign: 'right' }}><Link to={`/dmz/map?marker=${m.id}`}>{tr('在地图上看')}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </section>)}
      <p className="note" style={{ marginTop: 8 }}>{tr('右上角可切换简体 / 繁体 / 英文。中文名取自官方博客的简体中文版和繁体中文版（两者是各自独立翻译）；官方没有的标“本站译名”。网格由官方坐标换算，靠近格线的地点可能差一格。')}</p>
    </>
  );
}
