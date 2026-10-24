import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge } from '../../components/Badges';
import { ENEMIES, LOCATION_TYPES, VEHICLES, VEHICLE_NOTES } from '../../data/dmz/world';
import { useLang } from '../../lib/lang';
import { useT } from '../../lib/i18n';

export default function World() {
  const { lang, t } = useLang();
  const tr = useT();
  return (
    <>
      <PageHead eyebrow="DMZ · Field Intel" title={tr('载具 · 敌人 · 设施')} actions={<ConfidenceBadge level="official" />}>
        {tr('官方 Hajin 深度介绍里的载具、敌人种类和战术地图上的设施类型。')}
      </PageHead>

      <SectionTitle meta={tr('{n} 种', { n: VEHICLES.length })}>{tr('载具')}</SectionTitle>
      <div className="table-wrap">
        <table className="data stack-sm">
          <thead><tr><th>{tr('载具')}</th><th>{tr('类型')}</th><th>{tr('说明')}</th><th>{tr('玩家驾驶')}</th></tr></thead>
          <tbody>
            {VEHICLES.map(v => (
              <tr key={v.name}>
                <td><strong>{t(v.name)}</strong>{lang !== 'en' && <div className="note">{v.name}</div>}</td>
                <td className="mono" data-label={tr('类型')}>{tr(v.type)}</td>
                <td className="dim">{tr(v.desc)}</td>
                <td className="mono" data-label={tr('玩家驾驶')} style={{ color: v.playable ? 'var(--accent)' : 'var(--muted)' }}>{tr(v.playable ? '可以' : '否')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note" style={{ marginTop: 8 }}>{VEHICLE_NOTES.map(n => tr(n)).join(' ')}</p>

      <div className="grid grid-2" style={{ marginTop: 10 }}>
        <section>
          <SectionTitle>{tr('敌人')}</SectionTitle>
          <section className="panel">
            <ul className="list">{ENEMIES.map(e => <li key={e.name}><span style={{ color: 'var(--text)' }}>{lang === 'en' ? e.name : e.zh}</span>{lang !== 'en' && <> <span className="note">{e.name}</span></>}</li>)}</ul>
            <p className="note" style={{ marginTop: 10 }}>{tr('另有军官和三种指挥官，见“军官与指挥官”。击杀敌人计数满了会派出猎杀小队，你会被标记为“死亡目标”。')}</p>
          </section>
        </section>
        <section>
          <SectionTitle>{tr('威胁等级')}</SectionTitle>
          <section className="panel">
            <ul className="list">
              <li>{tr('每个地点有自己的威胁等级，进入时显示在指南针下方：低 → 中 → 高 → 重大 → 极高。')}</li>
              <li>{tr('交战会让威胁上升并触发增援；脱离接触、躲进掩体、转移到乡下能让它降下来。')}</li>
              <li>{tr('威胁指示不包括敌方玩家。')}</li>
              <li>{tr('潜行击杀（近战、飞刀、消音武器）适合穿过高威胁区域。')}</li>
            </ul>
          </section>
        </section>
      </div>

      <SectionTitle>{tr('地图设施')}</SectionTitle>
      <div className="grid grid-3">
        {LOCATION_TYPES.map(type => (
          <section key={type.name} className="panel">
            <div className="panel-title"><b>{lang === 'en' ? type.name : type.zh}</b>{lang !== 'en' && <span>{type.name}</span>}</div>
            <p className="dim" style={{ fontSize: 14 }}>{tr(type.desc)}</p>
          </section>
        ))}
      </div>
    </>
  );
}
