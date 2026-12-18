import { Link, useParams } from 'react-router-dom';
import { PageHead } from '../../components/PageHead';
import { PUZZLES, ZOMBIES_MAPS } from '../../data/zombies/catalog';
import { NotFound } from '../NotFound';
import { LegacyHtml } from './LegacyHtml';
import { FlipSolver } from './FlipSolver';
import { useGuide } from './Guide';
import PillarSolver from './solvers/PillarSolver';
import ClawSolver from './solvers/ClawSolver';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

export default function Puzzle() {
  const tr = useT();
  const { lang } = useLang();
  const { slug } = useParams();
  const tool = PUZZLES.find(t => t.slug === slug);
  const flipGuide = useGuide(slug === 'flip-guide' ? slug : undefined);

  if (!tool) return <NotFound />;
  const map = ZOMBIES_MAPS.find(m=>m.title===tool.game);
  const crumbs = <nav className="solver-links">
    <Link to="/zombies?view=solvers">← {tr('求解器')}</Link>
    <span>{tr(tool.title)}</span>
    {map && <Link to={'/zombies/'+map.slug}>{tr('查看彩蛋攻略')} ↗</Link>}
  </nav>;

  const zhOnly = tr('（这个工具目前只有中文界面）');
  const note = lang === 'en' ? <p className="callout info" style={{ marginBottom: 14 }}>{zhOnly}</p> : null;
  if (slug === 'rex-infernus-pillar-solver') return <>{crumbs}{note}<PillarSolver/></>;
  if (slug === 'totenreich-claw-solver') return <>{crumbs}{note}<ClawSolver/></>;
  if (slug === 'flip-guide') return <>{crumbs}{note}{flipGuide ? <LegacyHtml html={flipGuide} className="legacy-flip" /> : <div className="empty mono">{tr('LOADING…')}</div>}</>;
  return (
    <>
      {crumbs}
      <PageHead eyebrow="Puzzle Solver" title={tr(tool.title)}>{tr(tool.summary)} {tr('规则与解法见')} <Link to="/puzzles/flip-guide">{tr('九宫格翻转攻略')}</Link>{tr('。')}</PageHead>
      <FlipSolver />
    </>
  );
}
