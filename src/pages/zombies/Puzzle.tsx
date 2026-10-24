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
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

export default function Puzzle() {
  const tr = useT();
  const { lang } = useLang();
  const { slug } = useParams();
  const tool = PUZZLES.find(t => t.slug === slug);
  const [flipGuide, setFlipGuide] = useState<string | null>(null);

  useEffect(() => {
    if (slug === 'flip-guide') loadGuide('flip-guide')?.then(setFlipGuide);
  }, [slug]);

  if (!tool) return <NotFound />;
  const crumbs = <div className="row note" style={{ marginBottom: 14 }}><Link to="/zombies">{tr('僵尸')}</Link><span>/</span><span>{tr('求解器')}</span><span>/</span><span>{tr(tool.title)}</span></div>;

  const zhOnly = tr('（这个工具目前只有中文界面）');
  const note = lang === 'en' ? <p className="callout info" style={{ marginBottom: 14 }}>{zhOnly}</p> : null;
  if (slug === 'rex-infernus-pillar-solver') return <>{crumbs}{note}<LegacyHtml html={pillarHtml} mount={mountPillar} /></>;
  if (slug === 'totenreich-claw-solver') return <>{crumbs}{note}<LegacyHtml html={clawHtml} mount={mountClaw} /></>;
  if (slug === 'flip-guide') return <>{crumbs}{note}{flipGuide ? <LegacyHtml html={flipGuide} className="legacy-flip" /> : <div className="empty mono">LOADING…</div>}</>;
  return (
    <>
      {crumbs}
      <PageHead eyebrow="Puzzle Solver" title={tr(tool.title)}>{tr(tool.summary)} {tr('规则与解法见')} <Link to="/puzzles/flip-guide">{tr('九宫格翻转攻略')}</Link>{tr('。')}</PageHead>
      <FlipSolver />
    </>
  );
}
