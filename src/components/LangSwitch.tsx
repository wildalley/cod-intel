import { SegmentedControl } from './ui/segmented-control';
import { useLang } from '../lib/lang';
import { LANG_LABEL, LANG_NAME, type Lang } from '../data/dmz/terms';

const OPTIONS = (['hans', 'hant', 'en'] as Lang[]).map(option => ({
  value: option,
  label: LANG_LABEL[option],
  title: LANG_NAME[option],
}));

/** Switches the whole site between Simplified, Traditional and English. */
export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <SegmentedControl
      label="Language"
      translate="no"
      className="lang-switch"
      value={lang}
      options={OPTIONS}
      onChange={setLang}
    />
  );
}
