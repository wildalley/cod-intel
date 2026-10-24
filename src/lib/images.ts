import local from '../data/local-images.json';

const LOCAL = local as Record<string, string>;

/** Self-hosted copy of an official image (npm run images:sync), else the original URL. */
export const localImage = <T extends string | null | undefined>(url: T): T => (url && LOCAL[url]) as T || url;

/** 640px card-size copy of a self-hosted official image. */
export const smallImage = (url: string): string => (LOCAL[url] ? LOCAL[url].replace(/\.webp$/, '.sm.webp') : url);
