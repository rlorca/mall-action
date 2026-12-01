import { describe, expect, it } from 'vitest';
import { loadCrt, readParams, saveCrt } from '../src/app/settings';

describe('settings', () => {
  const memory = () => {
    const map = new Map<string, string>();
    return () => ({ getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) });
  };

  it('turns the CRT on by default and remembers the choice', () => {
    const storage = memory();
    expect(loadCrt(storage)).toBe(true);
    saveCrt(false, storage);
    expect(loadCrt(storage)).toBe(false);
    saveCrt(true, storage);
    expect(loadCrt(storage)).toBe(true);
  });

  it('copes without storage', () => {
    const broken = (): never => {
      throw new Error('blocked');
    };
    expect(loadCrt(broken)).toBe(true);
    expect(() => saveCrt(false, broken)).not.toThrow();
  });

  it('reads the debug URL options', () => {
    expect(readParams('?seed=42&debug=1', 5)).toEqual({ seed: 42, debug: true, gallery: false });
    expect(readParams('?gallery=1', 5)).toEqual({ seed: 5, debug: false, gallery: true });
    expect(readParams('?seed=abc&debug=0', 9)).toEqual({ seed: 9, debug: false, gallery: false });
  });
});
