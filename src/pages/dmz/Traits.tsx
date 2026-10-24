import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge } from '../../components/Badges';
import { TRAITS, TREES, TREE_RULES, type TraitTree } from '../../data/dmz/traits';

export default function Traits() {
  return (
    <>
      <PageHead eyebrow="DMZ · Traits" title="特性" actions={<ConfidenceBadge level="official" />}>
        66 个特性平均分在三棵树里。官方目前只公开了每棵树的 6 个主要特性，以及示例特遣队员随机到的 1 个次要特性，共 21 个；其余要进游戏才能看到。中文名为官方简体中文博客的译名。
      </PageHead>
      <section className="panel"><ul className="list">{TREE_RULES.map(rule => <li key={rule}>{rule}</li>)}</ul></section>
      {(Object.keys(TREES) as TraitTree[]).map(tree => (
        <section key={tree}>
          <SectionTitle meta={`${tree} · ${TREES[tree].desc}`}>{TREES[tree].zh}</SectionTitle>
          <div className="grid grid-3">
            {TRAITS.filter(t => t.tree === tree).map(trait => (
              <article key={trait.name} className="panel">
                <div className="spread">
                  <h3 style={{ fontSize: 16 }}>{trait.zh}</h3>
                  <span className={`badge ${trait.kind === 'major' ? 'confirmed' : 'plain'}`}>{trait.kind === 'major' ? '主要' : '次要'}</span>
                </div>
                <div className="note">{trait.name}</div>
                <p className="dim" style={{ marginTop: 8, fontSize: 14 }}>{trait.desc}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
