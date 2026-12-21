import { describe, expect, it } from 'vitest';
import { hasGlyph, textWidth, tinyWidth } from '../src/core/font';
import * as copy from '../src/game/copy';
import { STORES, STORE_W } from '../src/game/layout';
import { bubbleBox, layoutBubbles } from '../src/render/common';
import { wrapText } from '../src/game/text';

const { LIMITS } = copy;
/** Every string in the copy module, however deeply nested. */
function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v);
  else if (typeof v === 'function') out.push(String((v as (a: number, b: number) => string)(6, 6)));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'who') strings(x, out);
  return out;
}
describe('copy', () => {
  it('only uses characters the fonts have', () => {
    const { LIMITS: _l, ...rest } = copy;
    for (const s of [...strings(rest), ...STORES.map((d) => d.name)]) for (const ch of s) expect(hasGlyph(ch) || ch === '©', s + ' -> ' + ch).toBe(true);
  });
  it('speech bubbles fit', () => {
    const all = [...copy.LAST_WORDS, ...copy.ELEVATOR_LINES, ...Object.values(copy.STORE_LINES).flat().map((l) => l!.text), copy.T.hey, copy.T.copStop, copy.T.occupied, copy.T.receipt];
    for (const s of all) expect(s.length, s).toBeLessThanOrEqual(LIMITS.bubble);
  });
  it('SPYGRAM posts fit, ten of each', () => {
    expect(copy.ARRIVAL_POSTS).toHaveLength(10);
    expect(copy.COMPLETE_POSTS).toHaveLength(10);
    for (const p of [...copy.ARRIVAL_POSTS, ...copy.COMPLETE_POSTS]) {
      expect(p.caption.length).toBeLessThanOrEqual(LIMITS.captionLines);
      for (const l of p.caption) expect(l.length, l).toBeLessThanOrEqual(LIMITS.caption);
      expect(p.comment.length, p.comment).toBeLessThanOrEqual(LIMITS.comment);
    }
  });
  it('headlines wrap into the front page', () => {
    for (const h of copy.HEADLINES) {
      const lines = wrapText(h, LIMITS.headline);
      expect(lines.length, h).toBeLessThanOrEqual(LIMITS.headlineLines);
      for (const l of lines) expect(l.length, l).toBeLessThanOrEqual(LIMITS.headline);
    }
  });
  it('banners and PA lines fit the screen', () => {
    for (const s of copy.PA_LINES) {
      const lines = wrapText(s, LIMITS.paLine);
      expect(lines.length, s).toBeLessThanOrEqual(LIMITS.bannerLines);
      for (const l of lines) expect(l.length, l).toBeLessThanOrEqual(LIMITS.paLine);
    }
    const { noGraphics: _n, ...labels } = copy.T;
    for (const s of [...strings(labels), ...copy.FLOOR_BANNERS, ...copy.JOKE_ITEMS, ...Object.values(copy.POWER_NAMES)]) expect(s.length, s).toBeLessThanOrEqual(LIMITS.banner);
    expect(textWidth('X'.repeat(LIMITS.banner)) + 13).toBeLessThanOrEqual(256);
  });
  it('store signs fit their storefront', () => {
    for (const s of STORES) expect(tinyWidth(s.name), s.name).toBeLessThanOrEqual(STORE_W - 4);
  });
  it('title lines and the bag fit', () => {
    for (const s of Object.values(copy.TITLE)) expect(textWidth(s), s).toBeLessThanOrEqual(250);
    for (const j of copy.JOKE_ITEMS) expect(32 + tinyWidth([copy.PHOTO_STRIP, j].join(', ')), j).toBeLessThanOrEqual(246);
  });
  it('clerk line wraps into his box', () => {
    const lines = wrapText(copy.CLERK_LINE, 21);
    expect(lines.length).toBeLessThanOrEqual(3);
    for (const l of lines) expect(l.length).toBeLessThanOrEqual(21);
  });
  it('neighbouring bubbles do not cover each other', () => {
    const say = (x: number, y: number, text: string) => ({ x, y, text, t: 0, dur: 1 });
    for (const y of [4, 60, 150]) {
      const b = layoutBubbles([say(90, y, "DIMITRI, HE'S HERE!"), say(130, y, 'DA! HIDE THE TEDDIES!'), say(110, y, 'I HAD A COUPON!')], 0, 0, 176);
      for (let i = 0; i < 3; i++) for (let j = 0; j < i; j++) expect(b[i]!.y >= b[j]!.y + b[j]!.h || b[j]!.y >= b[i]!.y + b[i]!.h).toBe(true);
      for (const q of b) expect(q.y >= 0 && q.y + q.h <= 176).toBe(true);
    }
  });
  it('bubbles stay on screen wherever the speaker is', () => {
    for (const text of ['HEY!', 'X'.repeat(28), 'M'.repeat(28)]) for (const x of [-40, 0, 128, 255, 300]) for (const y of [-30, 0, 100, 260]) {
      const b = bubbleBox({ x, y, text, t: 0, dur: 1 }, 0, 0, 176);
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w).toBeLessThanOrEqual(256);
      expect(b.y).toBeGreaterThanOrEqual(0);
      expect(b.y + b.h + 2).toBeLessThanOrEqual(176);
      expect(b.tail).toBeGreaterThan(b.x);
      expect(b.tail + 3).toBeLessThan(b.x + b.w + 1);
    }
  });
});
