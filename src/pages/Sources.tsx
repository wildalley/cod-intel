import { PageHead, SectionTitle } from '../components/PageHead';
import { ConfidenceBadge } from '../components/Badges';
import { CONFIDENCE, DATA_CHECKED, SOURCES, type Confidence } from '../data/sources';
import { OFFICIAL_MAP } from '../data/dmz/map';
import { useT } from '../lib/i18n';

export default function Sources() {
  const tr = useT();
  return (
    <>
      <PageHead eyebrow="Verification" title={tr('资料来源与可信度')}>
        {tr('数据最后核对：{date}。DMZ 在 2026-10-23 正式发售，社区资料变化很快，与游戏内不一致时以游戏为准。', { date: DATA_CHECKED })}
      </PageHead>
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
          <li>{tr('Hajin 底图瓦片、官方图片和 {n} 个标点与地点介绍都已保存在本站（标点 {date} 从官方地图接口同步），访问时不请求官方服务器。', { n: OFFICIAL_MAP.markers.length, date: OFFICIAL_MAP.fetched })}</li>
          <li>{tr('官方地图攻略没有画网格。本站的网格量自官方 Hajin 深度解析里的游戏内战术地图截图（列标 C/D/E、行标 6/7），格子 267.4 像素、A–J 列 × 1–9 行；官方“D7 = 临津农场”示例、AllThingsHow 的钥匙门网格和 codcentral 的 5 座军官猎杀塔网格都与之吻合。')}</li>
          <li>{tr('撤离点：官方只说明撤离点从一组固定位置中每局随机开放。本站使用 DMZ Codex 地图上 24 个撤离点的精确坐标（与官方地图同一坐标系），松岛栈桥撤离点按玩家实地确认修正过。地图上可以修正任何撤离点和钥匙门的位置并导出。')}</li>
          <li>{tr('简 / 繁 / EN 切换整个网站。官方名称（地名、武器、迷彩、特长、装备等）用官方博客的简体、繁体和英文版，简繁是独立翻译（例如 Deadtown：鬼村 / 死寂鎮）；其余界面和资料的繁体由简体自动转换（台湾用语），英文由本站翻译。官方没有的标“本站译名”。')}</li>
          <li>{tr('僵尸攻略与求解器迁移自原博客工具箱，攻略正文只有中文，攻略内的来源说明保留在各页面里。')}</li>
          <li>{tr('本站是非官方玩家工具，与动视无关。Call of Duty、Modern Warfare 及相关素材 ©/TM/® Activision Publishing, Inc.')}</li>
        </ul>
      </section>
    </>
  );
}
