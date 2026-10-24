import '../../styles/loadouts.css';
import { useState, type ReactNode } from 'react';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge } from '../../components/Badges';
import { TRAITS, TREES, TREE_RULES, TRAIT_BUILDS, TRAIT_BUILD_NOTES, type TraitTree, type Trait } from '../../data/dmz/traits';

const TREE_IDS = Object.keys(TREES) as TraitTree[];
const ROWS = [3, 6, 9] as const;
const byName = new Map(TRAITS.map(t => [t.name, t]));

export default function Traits() {
  const [build, setBuild] = useState(TRAIT_BUILDS[0]!.id);
  const active = TRAIT_BUILDS.find(b => b.id === build)!;
  const picked = new Set(Object.values(active.picks).flat().filter(Boolean) as string[]);

  return (
    <>
      <PageHead eyebrow="DMZ · Traits" title="特性与加点" actions={<ConfidenceBadge level="official" />}>
        每个特遣队员 18 点，三棵树各 9 层，最多点满两棵。特性效果与中文名来自官方简体中文博客；主要特性的分层和加点流派来自社区，已标出处。
      </PageHead>

      <SectionTitle meta={`${TRAIT_BUILDS.length} 套 · 社区推荐`}>加点流派</SectionTitle>
      <div className="trait-builds" role="tablist" aria-label="加点流派">
        {TRAIT_BUILDS.map(b => (
          <button key={b.id} type="button" role="tab" aria-selected={b.id === build} className="trait-build-tab" onClick={() => setBuild(b.id)}>
            <strong>{b.name}</strong>
            <small>{b.forWho}</small>
          </button>
        ))}
      </div>
      <article className="panel trait-build">
        <div className="trait-build-head">
          <div>
            <h3>{active.name}</h3>
            <p className="dim">{active.why}</p>
            {active.minors && <p className="note" style={{ marginTop: 6 }}>{active.minors}</p>}
          </div>
          <div className="trait-points" aria-label="点数分配">
            {TREE_IDS.map(tree => (
              <div key={tree} className={active.picks[tree] ? 'on' : ''}>
                <span>{TREES[tree].zh}</span><b className="mono">{active.picks[tree] ? 9 : 0}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="trait-build-trees">
          {TREE_IDS.filter(tree => active.picks[tree]).map(tree => (
            <div key={tree}>
              <div className="panel-title"><span>{TREES[tree].zh} · {tree}</span></div>
              <ol className="trait-picks">
                {active.picks[tree]!.map((name, i) => {
                  const trait = name ? byName.get(name) : undefined;
                  return (
                    <li key={ROWS[i]}>
                      <span className="mono">第 {ROWS[i]} 层</span>
                      {trait ? <><strong>{trait.zh}</strong><small>{trait.name}</small></> : <strong className="muted">二选一均可</strong>}
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
        <p className="note">来源：{active.sources.map((s, i) => <span key={s.url}>{i ? '、' : ''}<a href={s.url} target="_blank" rel="noopener">{s.name}</a></span>)} · <ConfidenceBadge level="reported" /></p>
      </article>
      <ul className="list" style={{ marginTop: 12 }}>{TRAIT_BUILD_NOTES.map(note => <li key={note}>{note}</li>)}</ul>

      <SectionTitle meta="高亮 = 当前流派选择">特性树</SectionTitle>
      <section className="panel"><ul className="list">{TREE_RULES.map(rule => <li key={rule}>{rule}</li>)}</ul></section>
      <div className="trait-trees">
        {TREE_IDS.map(tree => {
          const traits = TRAITS.filter(t => t.tree === tree);
          const starter = traits.find(t => t.kind === 'minor');
          return (
            <section key={tree} className="panel trait-tree">
              <header><h3>{TREES[tree].zh}</h3><span className="note">{tree} · {TREES[tree].desc}</span></header>
              {starter && <TreeRow label="第 1 层" hint="随机起始次要特性，官方示例"><TraitCell trait={starter} on={false} /></TreeRow>}
              {ROWS.map(row => (
                <TreeRow key={row} label={`第 ${row} 层`} hint="主要特性 · 二选一">
                  {traits.filter(t => t.row === row).map(t => <TraitCell key={t.name} trait={t} on={picked.has(t.name)} />)}
                </TreeRow>
              ))}
              <p className="note">其余 5 层为次要特性三选一，每个特遣队员随机。</p>
            </section>
          );
        })}
      </div>
    </>
  );
}

function TreeRow({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
  return (
    <div className="trait-row">
      <div className="trait-row-label"><span className="mono">{label}</span><small>{hint}</small></div>
      <div className="trait-row-cells">{children}</div>
    </div>
  );
}

function TraitCell({ trait, on }: { trait: Trait; on: boolean }) {
  return (
    <div className={`trait-cell${on ? ' on' : ''}`}>
      <strong>{trait.zh}</strong>
      <small>{trait.name}</small>
      <p>{trait.desc}</p>
    </div>
  );
}
