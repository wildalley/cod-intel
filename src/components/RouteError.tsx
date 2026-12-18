import { Button } from './ui/button';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { useT } from '../lib/i18n';

export const isResourceError = (error: unknown) =>
  /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i
    .test(error instanceof Error ? error.message : String(error));

export function RouteError() {
  const error = useRouteError();
  const tr = useT();
  const resourceError = isResourceError(error);

  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : String(error);
  return (
    <section className="panel route-error">
      <div className="eyebrow">{tr(resourceError ? '资源加载失败' : '页面出错')}</div>
      <h1>{tr('这个页面没能打开')}</h1>
      <p className="dim">{tr(resourceError ? '请检查网络后刷新页面，或通过导航打开其他页面。' : '可以刷新重试；如果一直出现，把下面的错误信息发给维护者。')}</p>
      {!resourceError && <pre className="route-error-detail">{message}</pre>}
      <div className="row" style={{ marginTop: 14 }}>
        <Button variant="primary" onClick={() => window.location.reload()}>{tr('刷新页面')}</Button>
        <Button asChild><a href="/">{tr('回到首页')}</a></Button>
      </div>
    </section>
  );
}
