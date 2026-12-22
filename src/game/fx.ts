/** Timed on-screen feedback owned by the rules: banners, bubbles, popups, puffs, shake. */
export type BannerKind = 'info' | 'alarm' | 'pa' | 'item';

export interface Banner {
  lines: readonly string[];
  t: number;
  kind: BannerKind;
}

/** What a speech bubble sticks to. */
export type Follow =
  | { type: 'spy'; id: number }
  | { type: 'guard'; id: number }
  | { type: 'walker'; i: number }
  | { type: 'cop' }
  | { type: 'player' }
  | null;

export interface Bubble {
  text: string;
  /** Frames left once visible. */
  t: number;
  delay: number;
  x: number;
  y: number;
  follow: Follow;
}

export interface Popup {
  text: string;
  x: number;
  y: number;
  t: number;
}

export interface Puff {
  x: number;
  y: number;
  t: number;
}

export interface Fx {
  banner: Banner | null;
  bubbles: Bubble[];
  popups: Popup[];
  puffs: Puff[];
  shake: number;
  flash: number;
}

export const POPUP_FRAMES = 45;
export const PUFF_FRAMES = 20;

export function createFx(): Fx {
  return { banner: null, bubbles: [], popups: [], puffs: [], shake: 0, flash: 0 };
}

export function showBanner(fx: Fx, lines: readonly string[], frames: number, kind: BannerKind = 'info'): void {
  fx.banner = { lines, t: frames, kind };
}

export function addBubble(
  fx: Fx,
  text: string,
  x: number,
  y: number,
  follow: Follow = null,
  frames = 110,
  delay = 0,
): void {
  // One bubble per speaker.
  if (follow) fx.bubbles = fx.bubbles.filter((b) => !sameFollow(b.follow, follow) || b.delay > 0);
  fx.bubbles.push({ text, t: frames, delay, x, y, follow });
}

function sameFollow(a: Follow, b: Follow): boolean {
  if (!a || !b || a.type !== b.type) return false;
  if (a.type === 'spy' || a.type === 'guard') return a.id === (b as { id: number }).id;
  if (a.type === 'walker') return a.i === (b as { i: number }).i;
  return true;
}

export function addPopup(fx: Fx, text: string, x: number, y: number): void {
  fx.popups.push({ text, x, y, t: 0 });
}

export function addPuff(fx: Fx, x: number, y: number): void {
  fx.puffs.push({ x, y, t: 0 });
}

export function shake(fx: Fx, frames: number): void {
  fx.shake = Math.max(fx.shake, frames);
}

export function tickFx(fx: Fx): void {
  if (fx.banner && --fx.banner.t <= 0) fx.banner = null;
  for (const b of fx.bubbles) {
    if (b.delay > 0) b.delay--;
    else b.t--;
  }
  fx.bubbles = fx.bubbles.filter((b) => b.t > 0);
  for (const p of fx.popups) p.t++;
  fx.popups = fx.popups.filter((p) => p.t < POPUP_FRAMES);
  for (const p of fx.puffs) p.t++;
  fx.puffs = fx.puffs.filter((p) => p.t < PUFF_FRAMES);
  if (fx.shake > 0) fx.shake--;
  if (fx.flash > 0) fx.flash--;
}
