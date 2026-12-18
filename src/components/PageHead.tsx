import { useT } from '../lib/i18n';
import type { ReactNode } from 'react';

export function PageHead({ eyebrow, title, children, actions, cover }: { cover?: string; eyebrow: string; title: string; children?: ReactNode; actions?: ReactNode }) {
  const tr = useT();
  return (
    <header className="page-head">
      {cover && <span aria-hidden className="section-art" data-weapon={cover.startsWith('/img/arsenal/') || undefined} style={{ backgroundImage: `url("${cover}")` }}/>}
      <div>
        <div className="eyebrow">{tr(eyebrow)}</div>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </header>
  );
}

export function SectionTitle({ children, meta }: { children: ReactNode; meta?: ReactNode }) {
  const tr = useT();
  return <h2 className="section-title">{children}{meta !== undefined && <small>{typeof meta === 'string' ? tr(meta) : meta}</small>}</h2>;
}
