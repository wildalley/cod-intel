import { PageHead, SectionTitle } from '../components/PageHead';
import { ConfidenceBadge } from '../components/Badges';
import { CONFIDENCE, DATA_CHECKED, SOURCES, type Confidence } from '../data/sources';
import { OFFICIAL_MAP } from '../data/dmz/map';

export default function Sources() {
  return (
    <>
      <PageHead eyebrow="Verification" title="资料来源与可信度">
        数据最后核对：{DATA_CHECKED}。DMZ 在 2026-10-23 正式发售，社区资料变化很快，与游戏内不一致时以游戏为准。
      </PageHead>
      <SectionTitle>可信度标签</SectionTitle>
      <div className="grid grid-3">
        {(Object.keys(CONFIDENCE) as Confidence[]).map(level => (
          <section key={level} className="panel"><ConfidenceBadge level={level} /><p className="dim" style={{ marginTop: 8, fontSize: 14 }}>{CONFIDENCE[level].hint}</p></section>
        ))}
      </div>
      <SectionTitle>来源</SectionTitle>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>标题</th><th>发布方</th><th>日期</th></tr></thead>
          <tbody>
            {Object.values(SOURCES).map(source => (
              <tr key={source.url}><td><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a></td><td className="dim">{source.publisher}</td><td className="mono">{source.date}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <SectionTitle>说明</SectionTitle>
      <section className="panel">
        <ul className="list">
          <li>Hajin 地图底图直接加载官方地图攻略的瓦片；{OFFICIAL_MAP.markers.length} 个标点与地点介绍在 {OFFICIAL_MAP.fetched} 从官方地图接口同步到本站，不在访问时请求官方接口。</li>
          <li>官方没有公布网格在地图上的位置。本站根据社区报告的网格（碾米厂 D7、赌场 F4、医院 F5、监狱 B3、空军基地 B5、反应堆 H4 等）反推为 9×8（A–I、1–8）、每格 300 像素，靠近格线的地点可能差一格。作为独立校验，codcentral 列出的 5 座军官猎杀塔网格里，有 4 座与官方坐标换算结果完全一致，另 1 座在格线边上。</li>
          <li>撤离点：官方只说明撤离点从一组固定位置中每局随机开放，官方地图没有给出位置。本站的撤离点图层是 DMZ Codex 地图上 24 个撤离点所在的网格，图钉放在格子中心，不是精确位置。</li>
          <li>简 / 繁 / EN 切换的是地名、威胁等级、设施类型、载具等官方名称。简体、繁体分别取自官方博客的简体中文版和繁体中文版，两者是独立翻译（例如 Deadtown：鬼村 / 死寂鎮）；官方地图攻略只有英文。官方没有的标“本站译名”，官方简体中明显的机翻错误（如“DBN指挥部争夺”）已修正。</li>
          <li>僵尸攻略与求解器迁移自原博客工具箱，攻略内的来源说明保留在各页面里。</li>
          <li>本站是非官方玩家工具，与动视无关。Call of Duty、Modern Warfare 及相关素材 ©/TM/® Activision Publishing, Inc.</li>
        </ul>
      </section>
    </>
  );
}
