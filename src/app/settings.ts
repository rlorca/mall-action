// Preferences that survive a reload. Storage may be unavailable (private
// windows, blocked cookies): then they simply last for the visit.

const CRT_KEY = 'mallaction.crt';

export function loadCrt(storage: () => Pick<Storage, 'getItem'> = () => window.localStorage): boolean {
  try {
    return storage().getItem(CRT_KEY) !== '0';
  } catch {
    return true;
  }
}

export function saveCrt(on: boolean, storage: () => Pick<Storage, 'setItem'> = () => window.localStorage): void {
  try {
    storage().setItem(CRT_KEY, on ? '1' : '0');
  } catch {
    // Not remembered, still applied.
  }
}

export interface Params {
  seed: number;
  debug: boolean;
  gallery: boolean;
}

export function readParams(search: string, now: number): Params {
  const q = new URLSearchParams(search);
  const raw = q.get('seed');
  const seed = raw !== null && /^\d+$/.test(raw) ? Number(raw) >>> 0 : now >>> 0;
  return { seed, debug: q.get('debug') === '1', gallery: q.get('gallery') === '1' };
}
