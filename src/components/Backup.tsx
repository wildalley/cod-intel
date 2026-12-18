import { useConfirm } from './ui/confirm';
import { useToast } from './Toast';
import { Button } from './ui/button';
import { downloadBlob, pickFile, today } from '../lib/storage';
import { useT } from '../lib/i18n';

/** Export / import / reset buttons for one persisted store. */
export function BackupControls<T>({ name, value, onImport, onReset, normalize, saved }: {
  name: string;
  value: T;
  onImport: (next: T) => void;
  onReset: () => void;
  normalize: (raw: unknown) => T;
  saved: boolean;
}) {
  const tr = useT();
  const confirm = useConfirm();
  const toast = useToast();
  const exportJson = () => downloadBlob(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }), `${name}-${today()}.json`);
  const importJson = async () => {
    const file = await pickFile('application/json,.json');
    if (!file) return;
    try {
      const next = normalize(JSON.parse(await file.text()));
      confirm.ask({ message:tr('导入会覆盖当前浏览器里的这部分进度，继续？'), action:tr('导入'), run:()=>onImport(next) });
    } catch (error) {
      toast.show({message:tr('导入失败：{error}', { error: error instanceof Error ? error.message : String(error) })});
    }
  };
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row">
        <Button size="sm" onClick={exportJson}>{tr('备份进度（JSON）')}</Button>
        <Button size="sm" onClick={importJson}>{tr('导入')}</Button>
        <Button variant="danger" size="sm" onClick={()=>confirm.ask({message:tr('清空这部分进度？建议先导出备份。'), action:tr('重置'), run:onReset})}>{tr('重置')}</Button>
      </div>
      <p className="note" style={saved ? undefined : { color: 'var(--red)' }}>
        {tr(saved ? '进度自动保存在本浏览器，换设备请用备份文件导入。' : '浏览器拒绝了本地存储（隐私模式或已禁用站点数据），关闭页面会丢失进度，请及时导出。')}
      </p>
      {confirm.dialog}
      {toast.view}
    </div>
  );
}
