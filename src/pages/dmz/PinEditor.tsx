import { Button } from '../../components/ui/button';
import { Modal } from '../../components/ui/dialog';
import { NoteField } from '../../components/ui/note-field';
import { useT } from '../../lib/i18n';

export default function PinEditor({label, grid, initialText, close, save}: {
  label: string; grid: string; initialText: string; close: () => void; save: (value: string) => void;
}) {
  const tr = useT();
  return <Modal overlay="intel-overlay" className="intel-window pin-editor" title={tr('我的标记')} onClose={close}>
    <h2>{tr('我的标记')} · {grid}</h2>
    <form className="stack" onSubmit={e=>{
      e.preventDefault();
      save(String(new FormData(e.currentTarget).get('note') ?? '').trim());
    }}>
      <NoteField initialText={initialText} label={label}/>
      <div className="row">
        <Button variant="primary" type="submit">{tr('保存')}</Button>
        <Button onClick={close}>{tr('取消')}</Button>
        <small className="note">{tr('只保存在本浏览器')}</small>
      </div>
    </form>
  </Modal>;
}
