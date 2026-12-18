import { PageHead, SectionTitle } from '../../components/PageHead';
import { Link } from 'react-router-dom';
import { BOSSES } from '../../data/dmz/bosses';
import { INFILS } from '../../data/dmz/progression';
import facilities from '../../data/dmz/facility-index';
import { Disclosure } from '../../components/ui/disclosure';
import { SourceLinks } from '../../components/Badges';
import { ENEMIES, VEHICLES, VEHICLE_NOTES } from '../../data/dmz/world';
import { useLang } from '../../lib/lang';
import { useT } from '../../lib/i18n';

export default function World() {
  const { lang } = useLang();
  const tr = useT();
  return (
    <>
      <PageHead cover="/img/official/DMZ_Hajin_POI_Citadel.sm.webp" eyebrow="DMZ · Field Intel" title={tr('载具 · 敌人 · 设施')} actions={<Link to="/dmz/map">{tr('战术地图')} →</Link>}>
        {tr('河津载具、敌人与设施。点位数量与战术地图同步，包含社区补充位置，实际开放情况以对局为准。')}
      </PageHead>

      <SectionTitle meta={tr('{n} 种', { n: VEHICLES.length })}>{tr('载具')}</SectionTitle>
      <div className="table-wrap">
        <table className="data stack-sm">
          <thead><tr><th>{tr('载具')}</th><th>{tr('类型')}</th><th>{tr('说明')}</th><th>{tr('玩家驾驶')}</th></tr></thead>
          <tbody>
            {VEHICLES.map(v => {
              const infil = INFILS.find(i=>i.name===(v.name==='Heli'?'Helicopter':v.name));
              return (
              <tr key={v.name}>
                <td><strong>{lang === 'en' ? v.name : v.zh}</strong></td>
                <td className="mono" data-label={tr('类型')}>{tr(v.type)}</td>
                <td className="dim">{tr(v.desc)} {infil && <Link to="/dmz/progression#infil">{tr('渗透费用 {cash}',{cash:infil.cost.toLocaleString('en-US')})} ↗</Link>}</td>
                <td className="mono" data-label={tr('玩家驾驶')} style={{ color: v.playable ? 'var(--accent)' : 'var(--muted)' }}>{tr(v.playable===null?'少见':v.playable?'可以':'否')}</td>
              </tr>
            );})}
          </tbody>
        </table>
      </div>
      <p className="note" style={{ marginTop: 8 }}>{VEHICLE_NOTES.map(n => tr(n)).join(' ')}</p>

      <div className="grid grid-2" style={{ marginTop: 10 }}>
        <section>
          <SectionTitle meta={tr('{n} 种',{n:ENEMIES.length})}>{tr('敌人')}</SectionTitle>
          <section className="panel">
            <ul className="list">{ENEMIES.map(e => <li key={e.name}><span style={{ color: 'var(--text)' }}>{lang === 'en' ? e.name : e.zh}</span></li>)}</ul>
            {(['hajin','x01'] as const).map(zone=>{
              const list = BOSSES.filter(b=>(b.zone??'hajin')===zone);
              const officers = list.filter(b=>b.kind==='lieutenant').length;
              return <p key={zone} style={{marginTop:10}}><Link to={zone==='x01'?'/dmz/bosses?group=x01':'/dmz/bosses?group=hajin'}>
                {zone==='x01'?'X01':tr('河津')} · {tr('收录 {officers} 名军官、{commanders} 种指挥官',{officers,commanders:list.length-officers})} ↗
              </Link></p>;
            })}
            <p className="note">{tr('连续击杀敌人可能引来猎杀小队，并触发死亡目标标记。')}</p>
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

      <SectionTitle meta={tr('{n} 种',{n:facilities.length})}>{tr('地图设施')}</SectionTitle>
      <div className="grid grid-3">
        {facilities.map(type => (
          <section key={type.name} className="panel">
            <div className="panel-title"><b>{lang === 'en' ? type.name : type.zh}</b></div>
            <p className="dim" style={{ fontSize: 14 }}>{tr(type.desc)}</p>
            {type.pins.length>0 && <Disclosure title={tr('查看 {n} 处标记',{n:type.pins.length})}>
              <div className="row">{type.pins.map((pin,i)=>
                <Link key={pin.url} className="btn small mono" to={pin.url}>{pin.square} · {i+1}</Link>
              )}</div>
            </Disclosure>}
          </section>
        ))}
      </div>
      <SourceLinks ids={['codHajin','codMap','codcentralMap','codSeasonPatch']}/>
    </>
  );
}
