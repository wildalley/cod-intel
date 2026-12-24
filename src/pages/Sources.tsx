import { Link } from 'react-router-dom';
import dates from '../data/sync-dates.json';
import { PageHead, SectionTitle } from '../components/PageHead';
import { ConfidenceBadge } from '../components/Badges';
import { CONFIDENCE, DATA_CHECKED, SOURCES, type Confidence } from '../data/sources';
import { HAJIN_EXFILS_CHECKED } from '../data/dmz/exfils';
import { HAJIN_KEYS_CHECKED } from '../data/dmz/keys';
import { OFFICIAL_MAP } from '../data/dmz/map';
import { useT } from '../lib/i18n';

export default function Sources() {
  const tr = useT();
  return (
    <>
      <PageHead eyebrow="Verification" title={tr('资料来源与可信度')}>
        {tr('赛季资料于 {date} 核对。地图、配装和早期社区条目各有来源日期。', { date: DATA_CHECKED })}
      </PageHead>
      <SectionTitle>{tr('自动同步数据')}</SectionTitle>
      <section className="panel stack">
        <p className="note">{tr('日期为站内数据最近一次更新。检查无变化时保留原日期，来源异常时沿用上次通过校验的版本。')}</p>
        <div className="grid grid-3">
          {([
            ['events','DMZ 赛季活动','/dmz/deployments#events'],
            ['builds','武器配装','/mp/loadouts?mode=dmz'],
            ['recipes','3D 打印','/dmz/crafting'],
            ['map','河津地图','/dmz/map'],
            ['exfils','撤离点','/dmz/map?focus=exfils'],
            ['arsenal','武器一览','/mp/weapons'],
          ] as const).map(([key,label,path])=>
            <Link className="spread" key={key} to={path}>
              <strong>{tr(label)} ↗</strong><span className="mono dim">{dates[key]}</span>
            </Link>
          )}
        </div>
      </section>
      <SectionTitle>{tr('可信度标签')}</SectionTitle>
      <div className="grid grid-3">
        {(Object.keys(CONFIDENCE) as Confidence[]).map(level => (
          <section key={level} className="panel"><ConfidenceBadge level={level} /><p className="dim" style={{ marginTop: 8, fontSize: 14 }}>{tr(CONFIDENCE[level].hint)}</p></section>
        ))}
      </div>
      <SectionTitle>{tr('来源')}</SectionTitle>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>{tr('标题')}</th><th>{tr('发布方')}</th><th>{tr('日期')}</th></tr></thead>
          <tbody>
            {Object.values(SOURCES).map(source => (
              <tr key={source.url}><td><a href={source.url} target="_blank" rel="noopener noreferrer">{tr(source.title)}</a></td><td className="dim">{tr(source.publisher)}</td><td className="mono">{source.date}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <SectionTitle>{tr('说明')}</SectionTitle>
      <section className="panel">
        <ul className="list">
          <li>{tr('Hajin 地图保存在本站。官方地图接口于 {date} 返回 {n} 个标点，部分新增点位的官方配图暂未开放。', { n: OFFICIAL_MAP.markers.length, date: OFFICIAL_MAP.fetched })}</li>
          <li>{tr('官方地图攻略没有画网格。本站的网格量自官方 Hajin 深度解析里的游戏内战术地图截图（列标 C/D/E、行标 6/7），格子 267.4 像素、A–J 列 × 1–9 行；官方“D7 = 临津农场”示例、AllThingsHow 的钥匙门网格与社区地图的共用地标可用于交叉核对。')}</li>
          <li>{tr('撤离点于 {date} 复核，坐标来自 DMZ Codex，点位名称和赛季规则参照 DMZ Map。常规点、最终撤离和大致区域均以局内战术地图确认。', { date: HAJIN_EXFILS_CHECKED })}</li>
          <li>{tr('简 / 繁 / EN 切换整个网站。官方名称（地名、武器、迷彩、特长、装备等）用官方博客的简体、繁体和英文版，简繁是独立翻译（例如 Deadtown：鬼村 / 死寂鎮）；其余界面和资料的繁体由简体自动转换（台湾用语），英文由本站翻译。官方没有的标“本站译名”。')}</li>
          <li>{tr('河津钥匙于 {date} 复核。掉落、门的位置与卡面网格来自社区记录。门口实拍和路线视频由攻略作者提供。', { date: HAJIN_KEYS_CHECKED })}</li>
          <li>{tr('X01 两层底图和基础点位来自 DMZ Codex。钥匙门位置、实拍与视频参考 COD Central。')}</li>
          <li>MWZ · <a target="_blank" rel="noreferrer" href="https://margwa.net/mwz.html">MargwaNetwork ↗</a>　BO6 / BO7 · <a target="_blank" rel="noreferrer" href="https://www.codzombiesguides.com/">COD Zombies Guides ↗</a></li>
          <li>{tr('BO7 攻略和求解器来自原博客工具箱。BO6、MW3 攻略根据官方指南和社区流程整理，文末附参考链接。攻略正文为中文。')}</li>
          <li>{tr('本站是非官方玩家工具，与动视无关。Call of Duty、Modern Warfare 及相关素材 ©/TM/® Activision Publishing, Inc.')}</li>
        </ul>
      </section>
    </>
  );
}
