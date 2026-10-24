import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/legacy.css';

/**
 * Renders a migrated guide or solver. The markup is our own repo content (not
 * user input), so injecting it is safe. Internal links go through the router;
 * `mount` runs a migrated solver script once the markup is in the DOM.
 */
export function LegacyHtml({ html, className = 'legacy', mount }: { html: string; className?: string; mount?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (mount) {
      // Solver scripts append their own nodes; start from clean markup so a
      // re-run (StrictMode, remount) never duplicates them.
      root.innerHTML = html;
      mount();
    }
    // Honour a #step anchor in the URL once the guide is rendered.
    if (window.location.hash) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      target?.scrollIntoView();
    }
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest('a');
      const href = link?.getAttribute('href');
      if (!link || !href || link.target === '_blank' || event.metaKey || event.ctrlKey) return;
      if (href.startsWith('#')) {
        event.preventDefault();
        document.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView({ behavior: 'smooth' });
        window.history.replaceState(null, '', href);
      } else if (href.startsWith('/') && !href.startsWith('/img/')) {
        event.preventDefault();
        navigate(href);
      }
    };
    root.addEventListener('click', onClick);
    return () => root.removeEventListener('click', onClick);
  }, [html, mount, navigate]);

  return <div ref={ref} className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
