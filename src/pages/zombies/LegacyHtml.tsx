import { Lightbox, type LightboxState } from '../../components/Lightbox';
import { createPortal } from 'react-dom';
import { Disclosure } from '../../components/ui/disclosure';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/legacy.css';

// Only static, repository-owned guide markup is rendered here.
export function LegacyHtml({ html, className = 'legacy' }: { html: string; className?: string }) {
  const [box,setBox] = useState<LightboxState>(null);
  const [host,setHost] = useState<HTMLElement | null>(null);
  const flow = /<details class="quest-flow"><summary>(.*?)<\/summary>([\s\S]*?)<\/details>/.exec(html);
  const body = flow ? html.replace(flow[0],'<div data-guide-flow></div>') : html;
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    setHost(root.querySelector<HTMLElement>('[data-guide-flow]'));
    // Honour a #step anchor in the URL once the guide is rendered.
    if (window.location.hash) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target && root.contains(target)) {
        target.scrollIntoView();
        target.classList.add('guide-arrival');
      }
    }
    const onClick = (event: MouseEvent) => {
      const photo = (event.target as HTMLElement).closest('button[data-shot]')?.querySelector('img');
      if (photo) {
        setBox({src:photo.src, caption:photo.alt, credit:photo.dataset.credit});
        return;
      }
      const link = (event.target as HTMLElement).closest('a');
      const href = link?.getAttribute('href');
      if (!link || !href || link.target === '_blank' || event.metaKey || event.ctrlKey) return;
      if (href.startsWith('#')) {
        event.preventDefault();
        document.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView({ behavior: 'smooth' });
        window.history.replaceState(window.history.state, '', href);
      } else if (href.startsWith('/') && !href.startsWith('/img/')) {
        event.preventDefault();
        navigate(href);
      }
    };
    root.addEventListener('click', onClick);
    return () => root.removeEventListener('click', onClick);
  }, [html, navigate]);

  return <>
    <div ref={ref} className={className} dangerouslySetInnerHTML={{ __html: body }}/>
    {box && <Lightbox box={box} onClose={()=>setBox(null)}/>}
    {host && flow && createPortal(
      <Disclosure className="quest-flow" title={<span dangerouslySetInnerHTML={{__html:flow[1]!}}/>}>
        <div dangerouslySetInnerHTML={{__html:flow[2]!}}/>
      </Disclosure>,host)}
  </>;
}
