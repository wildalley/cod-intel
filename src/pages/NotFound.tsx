import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="empty" style={{ padding: '80px 20px' }}>
      <div className="eyebrow" style={{ justifyContent: 'center' }}>Signal Lost</div>
      <h1 style={{ fontSize: 34, color: 'var(--text)' }}>404 · 坐标不存在</h1>
      <p style={{ marginTop: 10 }}>这个页面不在情报站里，可能链接已过期。</p>
      <p style={{ marginTop: 18 }}><Link className="btn primary" to="/">回到首页</Link></p>
    </div>
  );
}
