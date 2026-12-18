import { useT } from '../../lib/i18n';
import { Button } from './button';

export function FilterEmpty({ message, reset }: { message: string; reset: () => void }) {
  const tr = useT();
  return <div className="empty filter-empty">
    <p role="status">{message}</p>
    <Button size="sm" onClick={reset}>{tr('清空筛选')}</Button>
  </div>;
}
