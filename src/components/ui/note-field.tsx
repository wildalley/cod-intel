import { TextArea } from './fields';
import { useState } from 'react';

type Props = {
  initialText: string;
  label: string;
  save?: (text: string) => void;
};

export function NoteField({initialText, label, save}: Props) {
  const [text, edit] = useState(initialText);
  return <label className="field note-field">
    <span>{label}<small className="mono" aria-hidden>{text.length}/200</small></span>
    <TextArea name="note" maxLength={200} value={text} onChange={e=>edit(e.target.value)}
      onBlur={()=>{ if (text.trim() !== initialText) save?.(text.trim()); }}
      onKeyDown={e=>{
        if (e.nativeEvent.isComposing) return;
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          if (save) e.currentTarget.blur();
          else e.currentTarget.form?.requestSubmit();
        }
        if (save && e.key === 'Escape') { e.stopPropagation(); edit(initialText); }
      }}/>
  </label>;
}
