import { useLang } from '../lib/lang';
import { LANG_LABEL, LANG_NAME, type Lang } from '../data/dmz/terms';

/** Switches the language of official game names; the interface itself stays in Chinese. */
export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-switch" role="group" aria-label="游戏名称语言">
      {(['hans', 'hant', 'en'] as Lang[]).map(option => (
        <button key={option} type="button" aria-pressed={lang === option} title={`地名等官方名称显示为${LANG_NAME[option]}`} onClick={() => setLang(option)}>
          {LANG_LABEL[option]}
        </button>
      ))}
    </div>
  );
}
