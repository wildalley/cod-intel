import { Button } from '../components/ui/button';
import { Link } from 'react-router-dom';
import { useT } from '../lib/i18n';

export function NotFound() {
  const tr = useT();
  return (
    <div className="empty" style={{ padding: '80px 20px' }}>
      <div className="eyebrow" style={{ justifyContent: 'center' }}>{tr('Signal Lost')}</div>
      <h1 style={{ fontSize: 34, color: 'var(--text)' }}>404 · {tr('坐标不存在')}</h1>
      <p style={{ marginTop: 10 }}>{tr('这个页面不在情报站里，可能链接已过期。')}</p>
      <p style={{ marginTop: 18 }}><Button asChild variant="primary"><Link to="/">{tr('回到首页')}</Link></Button></p>
    </div>
  );
}
