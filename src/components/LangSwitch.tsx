import { useLang } from '../lib/lang';
import { LANG_LABEL, LANG_NAME, type Lang } from '../data/dmz/terms';

/** Switches the whole site between Simplified, Traditional and English. */
export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-switch" role="group" translate="no" aria-label="语言 / Language">
      {(['hans', 'hant', 'en'] as Lang[]).map(option => (
        <button key={option} type="button" aria-pressed={lang === option} title={LANG_NAME[option]} onClick={() => setLang(option)}>
          {LANG_LABEL[option]}
        </button>
      ))}
    </div>
  );
}
