import { Button } from './ui/button';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useT } from '../lib/i18n';

export interface ToastState {
  message: string;
  undo?: () => void;
}

/** One transient message with an optional undo action, auto-dismissed. */
export function useToast(timeout = 5000) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const tr = useT();
  const timer = useRef<number>(0);
  const show = useCallback((next: ToastState) => {
    setToast(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), timeout);
  }, [timeout]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const view = toast ? (
    <div className="toast" role="status">
      <span>{toast.message}</span>
      {toast.undo && <Button variant="plain" onClick={() => { toast.undo?.(); setToast(null); }}>{tr('撤销')}</Button>}
    </div>
  ) : null;
  return { show, view };
}
