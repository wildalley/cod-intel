/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional self-hosted tile URL template, e.g. /tiles/{z}/{x}/{y}.png */
  readonly VITE_MAP_TILES?: string;
}

declare module 'opencc-js/dict/*' {
  const dictionary: string;
  export default dictionary;
}
