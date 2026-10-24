import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHead } from '../../components/PageHead';
import { PUZZLES } from '../../data/zombies/catalog';
import { NotFound } from '../NotFound';
import { LegacyHtml } from './LegacyHtml';
import { FlipSolver } from './FlipSolver';
import { loadGuide } from './Guide';
import pillarHtml from './solvers/pillar.html?raw';
import clawHtml from './solvers/claw.html?raw';
import { mount as mountPillar } from './solvers/pillar.js';
import { mount as mountClaw } from './solvers/claw.js';

export default function Puzzle() {
  const { slug } = useParams();
  const tool = PUZZLES.find(t => t.slug === slug);
  const [flipGuide, setFlipGuide] = useState<string | null>(null);

  useEffect(() => {
    if (slug === 'flip-guide') loadGuide('flip-guide')?.then(setFlipGuide);
  }, [slug]);

  if (!tool) return <NotFound />;
  const crumbs = <div className="row note" style={{ marginBottom: 14 }}><Link to="/zombies">僵尸</Link><span>/</span><span>求解器</span><span>/</span><span>{tool.title}</span></div>;

  if (slug === 'rex-infernus-pillar-solver') return <>{crumbs}<LegacyHtml html={pillarHtml} mount={mountPillar} /></>;
  if (slug === 'totenreich-claw-solver') return <>{crumbs}<LegacyHtml html={clawHtml} mount={mountClaw} /></>;
  if (slug === 'flip-guide') return <>{crumbs}{flipGuide ? <LegacyHtml html={flipGuide} className="legacy-flip" /> : <div className="empty mono">LOADING…</div>}</>;
  return (
    <>
      {crumbs}
      <PageHead eyebrow="Puzzle Solver" title={tool.title}>{tool.summary} 规则与解法见 <Link to="/puzzles/flip-guide">九宫格翻转攻略</Link>。</PageHead>
      <FlipSolver />
    </>
  );
}
