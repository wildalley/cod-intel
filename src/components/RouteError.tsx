import { useEffect } from 'react';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { useT } from '../lib/i18n';

const RELOAD_KEY = 'cod-intel:chunk-reload';

// After a redeploy, a tab still running the old build asks for page chunks
// whose hashed names no longer exist. Reload once to pick up the new build.
export const isStaleChunk = (error: unknown) =>
  /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i
    .test(error instanceof Error ? error.message : String(error));

export function reloadForNewBuild(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < 10_000) return false; // already tried; don't loop
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // Storage blocked: reload anyway, the browser cache makes a loop unlikely.
  }
  window.location.reload();
  return true;
}

export function RouteError() {
  const error = useRouteError();
  const tr = useT();
  const stale = isStaleChunk(error);
  useEffect(() => { if (stale) reloadForNewBuild(); }, [stale]);

  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : String(error);
  return (
    <section className="panel route-error">
      <div className="eyebrow">{tr(stale ? '网站已更新' : '页面出错')}</div>
      <h1>{tr(stale ? '正在加载新版本…' : '这个页面没能打开')}</h1>
      <p className="dim">{tr(stale ? '网站在你打开页面后更新过，旧版本的文件已经不在了。如果没有自动刷新，点下面的按钮。' : '可以刷新重试；如果一直出现，把下面的错误信息发给维护者。')}</p>
      {!stale && <pre className="route-error-detail">{message}</pre>}
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn primary" type="button" onClick={() => window.location.reload()}>{tr('刷新页面')}</button>
        <a className="btn" href="/">{tr('回到首页')}</a>
      </div>
    </section>
  );
}
