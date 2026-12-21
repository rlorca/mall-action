import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const files = (dir: string): string[] => readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts')).map((f) => dir + '/' + f);
describe('architecture', () => {
  it('the rules touch no browser, no clock and no unseeded randomness', () => {
    for (const f of files('src/game')) {
      const s = readFileSync(f, 'utf8');
      expect(s, f).not.toMatch(/from '\.\.\/(render|audio|platform|art)/);
      expect(s, f).not.toMatch(/Math\.random|Date\.now|new Date|performance\.|\bdocument\b|\bwindow\b|localStorage|setTimeout/);
    }
  });
  it('the renderer draws without unseeded randomness', () => {
    for (const f of [...files('src/render'), ...files('src/art')]) expect(readFileSync(f, 'utf8'), f).not.toMatch(/Math\.random/);
  });
  it('the splash module depends on nothing', () => {
    expect(readFileSync('src/flickersoft-splash/index.ts', 'utf8')).not.toMatch(/^import/m);
  });
});
