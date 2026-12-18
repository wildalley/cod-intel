import { useEffect, useState } from 'react';

let lookup: typeof import('../i18n/english').lookup | undefined;
let loading: Promise<void> | undefined;

export function loadEnglish() {
  return loading ??= import('../i18n/english').then(module => {
    lookup = module.lookup;
  }).catch(error => {
    loading = undefined;
    throw error;
  });
}

export const english = (text: string) => lookup?.(text);

// Latin searches can also match English translations in a Chinese session.
export function useEnglishSearch(query: string) {
  const [ready, setReady] = useState(!!lookup);
  const needed = /[a-z]/i.test(query) && !/^[a-j]\d$/i.test(query);
  useEffect(() => {
    if (needed && !ready) void loadEnglish().then(()=>setReady(true),()=>{});
  }, [needed, ready]);
  return ready;
}
