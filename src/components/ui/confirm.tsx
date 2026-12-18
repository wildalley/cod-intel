import { Modal } from './lazy-dialog';
import { useState } from 'react';
import { useT } from '../../lib/i18n';
import { Button } from './button';

type Request = {message: string; action: string; run: () => void};

export function useConfirm() {
  const tr = useT();
  const [request,setRequest] = useState<Request | null>(null);
  const close = () => setRequest(null);
  const dialog = request &&
    <Modal overlay="intel-overlay" className="intel-window confirm-window" title={request.message} onClose={close}>
      <h2>{request.message}</h2>
      <div className="dialog-actions">
        <Button onClick={close}>{tr('取消')}</Button>
        <Button variant="danger" onClick={()=>{ close(); request.run(); }}>{request.action}</Button>
      </div>
    </Modal>;
  return {ask: setRequest, dialog};
}
