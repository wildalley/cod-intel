import { Component, Suspense, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useT } from '../../lib/i18n';
import { Button } from './button';

type Props = {children: ReactNode; onClose: () => void; fallback?: ReactNode};

function ToolFailure({onClose}: Pick<Props,'onClose'>) {
  const tr = useT();
  return createPortal(<div className="toast tool-failure" role="alert">
    <span>{tr('功能加载失败，请检查网络或刷新页面。')}</span>
    <Button variant="plain" onClick={()=>window.location.reload()}>{tr('刷新页面')}</Button>
    <Button variant="plain" onClick={onClose}>{tr('关闭')}</Button>
  </div>, document.body);
}

function LoadingTool() {
  const tr = useT();
  return <div className="toast tool-loading" role="status">{tr('LOADING…')}</div>;
}

// Keep the current route and any unsaved work mounted if an optional chunk fails.
export class AsyncTool extends Component<Props> {
  state = { failed: false };
  static getDerivedStateFromError() { return {failed:true}; }
  render() {
    if (this.state.failed) return <ToolFailure onClose={this.props.onClose}/>;
    return <Suspense fallback={this.props.fallback ?? <LoadingTool/>}>{this.props.children}</Suspense>;
  }
}
