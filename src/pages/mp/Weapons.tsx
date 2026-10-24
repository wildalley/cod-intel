import { Link } from 'react-router-dom';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { CLASSES, ladder, slug } from '../../data/mp/camo';

export default function Weapons() {
  return (
    <>
      <PageHead eyebrow="Modern Warfare 4 · Arsenal" title="武器一览">
        迷彩追踪里的 33 把武器（32 把发售武器 + 近战），附三个特殊迷彩的开放等级与条件。官方 DMZ 介绍确认发售时共 32 把：突击步枪 8、冲锋枪 5、霰弹枪 2、轻机枪 3、射手步枪 3、狙击步枪 3、手枪 4、发射器 4。
      </PageHead>
      {CLASSES.map(cls => (
        <section key={cls.id}>
          <SectionTitle meta={`${cls.weapons.length} 把`}>{cls.name}</SectionTitle>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>武器</th><th>特殊迷彩 1</th><th>特殊迷彩 2</th><th>特殊迷彩 3</th></tr></thead>
              <tbody>
                {cls.weapons.map(name => {
                  const specials = ladder(slug(name), cls.id).filter(item => /^s\d$/.test(item.id));
                  return (
                    <tr key={name}>
                      <td style={{ minWidth: 140 }}><strong>{name}</strong></td>
                      {specials.map(item => (
                        <td key={item.id} className="dim" style={{ minWidth: 160 }}>
                          {item.level ? <span className="kbd-grid" style={{ marginRight: 6 }}>Lv {item.level}</span> : null}
                          {item.req}
                          {!/^特殊 \d$/.test(item.name) && <div className="note">{item.name}</div>}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      <p className="note" style={{ marginTop: 12 }}>条件来自玩家整理的武器表格，发售后以游戏内为准。到 <Link to="/mp/camo">迷彩追踪</Link> 记录进度、修改条件。</p>
    </>
  );
}
