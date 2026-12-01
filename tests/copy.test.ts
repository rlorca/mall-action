import { describe, expect, it } from 'vitest';
import { UI_W } from '../src/core/constants';
import * as copy from '../src/data/copy';
import { STOREFRONTS } from '../src/data/mall';
import { POWERUPS } from '../src/data/powerups';
import { hasGlyph, textWidth, wrap } from '../src/ui/font';

const { LIMITS } = copy;

describe('speech bubbles', () => {
  const bubbles = [
    ...Object.values(copy.BUBBLES), ...copy.SPY_LAST_WORDS, ...copy.SPY_ELEVATOR_LINES,
    ...Object.values(copy.STORE_LINES).flat().map((l) => l.text), copy.BANNERS.kioskBusy,
  ];
  it('are at most 28 characters', () => {
    for (const line of bubbles) expect(line.length, line).toBeLessThanOrEqual(LIMITS.bubble);
  });
});

describe('SPYGRAM', () => {
  const posts = [...copy.ARRIVAL_POSTS, ...copy.CLEAR_POSTS];
  it('has ten posts of each kind', () => {
    expect(copy.ARRIVAL_POSTS).toHaveLength(10);
    expect(copy.CLEAR_POSTS).toHaveLength(10);
  });
  it('keeps captions to two lines of 21, and comments to 21', () => {
    for (const post of posts) {
      expect(post.caption.length).toBeLessThanOrEqual(LIMITS.captionLines);
      for (const line of post.caption) expect(line.length, line).toBeLessThanOrEqual(LIMITS.caption);
      expect(post.comment.length, post.comment).toBeLessThanOrEqual(LIMITS.comment);
      // On the card: captions at double size inside 264 pixels.
      for (const line of post.caption) expect(textWidth(line, 2)).toBeLessThanOrEqual(256);
    }
  });
});

describe('headlines and announcements', () => {
  it('keeps headline lines to 26 characters', () => {
    expect(copy.HEADLINES).toHaveLength(5);
    for (const line of copy.HEADLINES.flat()) expect(line.length, line).toBeLessThanOrEqual(LIMITS.headline);
  });
  it('keeps every banner line on screen at double size', () => {
    const banners = [
      ...copy.PA_LINES.flat(), ...copy.FLOOR_BANNERS, copy.BANNERS.alarm, copy.BANNERS.packagesLeft(6), copy.BANNERS.packageFound(6),
      copy.BANNERS.allPackages, copy.BANNERS.trap, copy.BANNERS.nothing, copy.BANNERS.sideB, copy.BANNERS.closed,
      copy.BANNERS.cleared, copy.BANNERS.extraLife, copy.BANNERS.goldCoin, copy.BANNERS.photoSaved, copy.BANNERS.blackFriday,
      ...copy.JOKE_ITEMS.map(copy.BANNERS.gotItem), ...Object.values(POWERUPS).map((p) => p.name),
    ];
    for (const line of banners) {
      expect(line.length, line).toBeLessThanOrEqual(LIMITS.banner);
      expect(textWidth(line, 2) + 24, line).toBeLessThanOrEqual(UI_W);
    }
    expect(copy.PA_LINES).toHaveLength(7);
  });
  it('types the clerk into his box', () => {
    for (const line of copy.CLERK_LINES) expect(line.length).toBeLessThanOrEqual(LIMITS.typewriter);
    expect(copy.CLERK_LINES.join(' ')).toBe("IT'S DANGEROUS TO GO ALONE! TAKE THIS.");
  });
});

describe('every screen', () => {
  const at = (size: number, ...lines: string[]): Array<[string, number]> => lines.map((l) => [l, size]);
  it('fits its text', () => {
    const all: Array<[string, number]> = [
      ...at(8, copy.TITLE_COPY.logoTop, copy.TITLE_COPY.logoBottom),
      ...at(2, copy.TITLE_COPY.subtitle, copy.TITLE_COPY.pressStart, copy.TITLE_COPY.discount, ...copy.GAMEOVER_COPY.typewriter),
      ...at(4, copy.TITLE_COPY.blackFriday, copy.PAPER_COPY.masthead),
      ...at(1, copy.TITLE_COPY.hint, copy.TITLE_COPY.credit, copy.GALLERY_COPY.hint, copy.PAUSE_COPY.resume, copy.PAPER_COPY.dateline),
      ...at(3, copy.MAP_COPY.title, copy.CLEAR_COPY.title),
      ...at(6, copy.PAUSE_COPY.pause, copy.GAMEOVER_COPY.title),
      ...at(5, copy.CONTINUE_COPY.title),
      ...at(2, copy.CONTINUE_COPY.left(3), copy.CONTINUE_COPY.press, copy.PROMPTS.search, copy.PROMPTS.searching),
    ];
    for (const [line, size] of all) expect(textWidth(line, size), line).toBeLessThanOrEqual(UI_W);
    // Store names share the prompt strip with the search prompt.
    for (const s of STOREFRONTS) expect(8 + textWidth(s.name)).toBeLessThan(180);
    for (const s of STOREFRONTS) expect(copy.MAP_SHORT[s.id].length).toBeLessThanOrEqual(7);
    expect(wrap(`${copy.MAP_COPY.items} ${[...copy.JOKE_ITEMS, copy.PHOTO_STRIP_ITEM].join(', ')}`, 70).length).toBeLessThanOrEqual(3);
  });

  it('only uses characters the pixel font can draw', () => {
    const strings: string[] = [];
    const collect = (v: unknown): void => {
      if (typeof v === 'string') strings.push(v);
      else if (typeof v === 'function') collect((v as (n: number) => string)(3));
      else if (v && typeof v === 'object') Object.values(v).forEach(collect);
    };
    for (const [name, value] of Object.entries(copy)) if (name !== 'LIMITS') collect(value);
    const speakers = new Set(['bot']);
    for (const s of strings) {
      if (speakers.has(s)) continue;
      for (const ch of s) expect(hasGlyph(ch), `"${ch}" in "${s}"`).toBe(true);
    }
    for (const s of STOREFRONTS) for (const ch of s.name) expect(hasGlyph(ch)).toBe(true);
  });
});
