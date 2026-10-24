import { useCallback, useEffect, useRef, useState } from 'react';

// Everything a visitor tracks lives in this browser's localStorage. Keys are
// namespaced and versioned; bump the version and migrate in `normalize` when a
// shape changes. The camo tracker keeps the blog's original key so backups made
// there import unchanged.
export const STORAGE_PREFIX = 'cod-intel:';

export function readStored<T>(key: string, fallback: T, normalize?: (raw: unknown) => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return normalize ? normalize(parsed) : (parsed as T);
  } catch {
    // Blocked storage (private mode) or corrupt JSON: start fresh rather than crash.
    return fallback;
  }
}

/** Returns false when the browser refused the write (quota or disabled storage). */
export function writeStored(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export interface Persisted<T> {
  value: T;
  set: (next: T | ((prev: T) => T)) => void;
  /** False after a write the browser rejected; the UI should warn and offer export. */
  saved: boolean;
}

export function usePersistentState<T>(key: string, fallback: () => T, normalize?: (raw: unknown) => T): Persisted<T> {
  const [value, setValue] = useState<T>(() => readStored(key, fallback(), normalize));
  const [saved, setSaved] = useState(true);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSaved(writeStored(key, value));
  }, [key, value]);

  // Keep several open tabs in step.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key || event.newValue === null) return;
      setValue(readStored(key, fallback(), normalize));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
    // fallback/normalize are stable module-level functions in practice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback((next: T | ((prev: T) => T)) => setValue(next), []);
  return { value, set, saved };
}

export function downloadBlob(blob: Blob, name: string): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export const today = (): string => new Date().toISOString().slice(0, 10);

export function pickFile(accept: string): Promise<File | null> {
  return new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.addEventListener('change', () => resolve(input.files?.[0] ?? null), { once: true });
    input.click();
  });
}
