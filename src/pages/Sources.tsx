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
          <li>官方没有公布网格在地图上的位置。本站根据社区报告的网格（碾米厂 D7、赌场 F4、医院 F5、监狱 B3、空军基地 B5、反应堆 H4 等）反推为 9×8（A–I、1–8）、每格 300 像素，靠近格线的地点可能差一格。</li>
          <li>中文译名优先采用官方简体中文博客；官方没有或明显机翻错误的，用本站译名并注明。</li>
          <li>僵尸攻略与求解器迁移自原博客工具箱，攻略内的来源说明保留在各页面里。</li>
          <li>本站是非官方玩家工具，与动视无关。Call of Duty、Modern Warfare 及相关素材 ©/TM/® Activision Publishing, Inc.</li>
        </ul>
      </section>
    </>
  );
}
