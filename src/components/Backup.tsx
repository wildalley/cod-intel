import { downloadBlob, pickFile, today } from '../lib/storage';

/** Export / import / reset buttons for one persisted store. */
export function BackupControls<T>({ name, value, onImport, onReset, normalize, saved }: {
  name: string;
  value: T;
  onImport: (next: T) => void;
  onReset: () => void;
  normalize: (raw: unknown) => T;
  saved: boolean;
}) {
  const exportJson = () => downloadBlob(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }), `${name}-${today()}.json`);
  const importJson = async () => {
    const file = await pickFile('application/json,.json');
    if (!file) return;
    try {
      const next = normalize(JSON.parse(await file.text()));
      if (window.confirm('导入会覆盖当前浏览器里的这部分进度，继续？')) onImport(next);
    } catch (error) {
      window.alert(`导入失败：${error instanceof Error ? error.message : String(error)}`);
    }
  };
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row">
        <button className="btn small" type="button" onClick={exportJson}>备份进度（JSON）</button>
        <button className="btn small" type="button" onClick={importJson}>导入</button>
        <button className="btn small danger" type="button" onClick={() => { if (window.confirm('清空这部分进度？建议先导出备份。')) onReset(); }}>重置</button>
      </div>
      <p className="note" style={saved ? undefined : { color: 'var(--red)' }}>
        {saved ? '进度自动保存在本浏览器，换设备请用备份文件导入。' : '浏览器拒绝了本地存储（隐私模式或已禁用站点数据），关闭页面会丢失进度，请及时导出。'}
      </p>
    </div>
  );
}
