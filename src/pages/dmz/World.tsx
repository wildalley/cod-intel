import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge } from '../../components/Badges';
import { ENEMIES, LOCATION_TYPES, VEHICLES, VEHICLE_NOTES } from '../../data/dmz/world';
import { useLang } from '../../lib/lang';

export default function World() {
  const { lang, t } = useLang();
  return (
    <>
      <PageHead eyebrow="DMZ · Field Intel" title="载具 · 敌人 · 设施" actions={<ConfidenceBadge level="official" />}>
        官方 Hajin 深度介绍里的载具、敌人种类和战术地图上的设施类型。
      </PageHead>

      <SectionTitle meta={`${VEHICLES.length} 种`}>载具</SectionTitle>
      <div className="table-wrap">
        <table className="data stack-sm">
          <thead><tr><th>载具</th><th>类型</th><th>说明</th><th>玩家驾驶</th></tr></thead>
          <tbody>
            {VEHICLES.map(v => (
              <tr key={v.name}>
                <td><strong>{t(v.name)}</strong>{lang !== 'en' && <div className="note">{v.name}</div>}</td>
                <td className="mono" data-label="类型">{v.type}</td>
                <td className="dim">{v.desc}</td>
                <td className="mono" data-label="玩家驾驶" style={{ color: v.playable ? 'var(--accent)' : 'var(--muted)' }}>{v.playable ? '可以' : '否'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note" style={{ marginTop: 8 }}>{VEHICLE_NOTES.join(' ')}</p>

      <div className="grid grid-2" style={{ marginTop: 10 }}>
        <section>
          <SectionTitle>敌人</SectionTitle>
          <section className="panel">
            <ul className="list">{ENEMIES.map(e => <li key={e.name}><span style={{ color: 'var(--text)' }}>{e.zh}</span> <span className="note">{e.name}</span></li>)}</ul>
            <p className="note" style={{ marginTop: 10 }}>另有军官和三种指挥官，见“军官与指挥官”。击杀敌人计数满了会派出猎杀小队，你会被标记为“死亡目标”。</p>
          </section>
        </section>
        <section>
          <SectionTitle>威胁等级</SectionTitle>
          <section className="panel">
            <ul className="list">
              <li>每个地点有自己的威胁等级，进入时显示在指南针下方：低 → 中 → 高 → 重大 → 极高。</li>
              <li>交战会让威胁上升并触发增援；脱离接触、躲进掩体、转移到乡下能让它降下来。</li>
              <li>威胁指示不包括敌方玩家。</li>
              <li>潜行击杀（近战、飞刀、消音武器）适合穿过高威胁区域。</li>
            </ul>
          </section>
        </section>
      </div>

      <SectionTitle>地图设施</SectionTitle>
      <div className="grid grid-3">
        {LOCATION_TYPES.map(t => (
          <section key={t.name} className="panel">
            <div className="panel-title"><b>{t.zh}</b><span>{t.name}</span></div>
            <p className="dim" style={{ fontSize: 14 }}>{t.desc}</p>
          </section>
        ))}
      </div>
    </>
  );
}
