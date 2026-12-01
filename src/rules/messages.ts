import type { Banner, BubbleAnchor, Game, Scene, SfxName, FxKind } from './types';

export const emit = (g: Game, name: SfxName): void => {
  g.events.push({ type: 'sfx', name });
};

export const fx = (g: Game, kind: FxKind, x: number, y: number, z = 0, scene: Scene = g.scene): void => {
  g.events.push({ type: 'fx', kind, scene, x, y, z });
};

export const shake = (g: Game, amount: number): void => {
  g.events.push({ type: 'shake', amount });
};

export function banner(
  g: Game,
  lines: string | readonly string[],
  tone: Banner['tone'] = 'info',
  frames = 120,
): void {
  const next: Banner = { lines: typeof lines === 'string' ? [lines] : lines, frames, age: 0, tone };
  // Announcements wait their turn; everything else is immediate feedback.
  if (tone === 'pa' && g.banner) g.bannerQueue.push(next);
  else g.banner = next;
}

export function bubble(g: Game, anchor: BubbleAnchor, text: string, frames = 100, delay = 0): void {
  // One bubble per speaker.
  const key = JSON.stringify(anchor);
  if (delay === 0) {
    g.bubbles = g.bubbles.filter((b) => b.delay > 0 || JSON.stringify(b.anchor) !== key);
  }
  g.bubbles.push({ scene: g.scene, anchor, text, frames, delay });
}

export function popup(g: Game, x: number, y: number, z: number, text: string, scene: Scene = g.scene): void {
  g.popups.push({ scene, x, y, z, text, frames: 60, age: 0 });
}

export function stepMessages(g: Game): void {
  if (g.banner) {
    g.banner.age++;
    if (g.banner.age >= g.banner.frames) g.banner = g.bannerQueue.shift() ?? null;
  } else if (g.bannerQueue.length) {
    g.banner = g.bannerQueue.shift() ?? null;
  }
  for (const b of g.bubbles) {
    if (b.delay > 0) b.delay--;
    else b.frames--;
  }
  g.bubbles = g.bubbles.filter((b) => b.frames > 0);
  for (const p of g.popups) p.age++;
  g.popups = g.popups.filter((p) => p.age < p.frames);
}

export function clearMessages(g: Game): void {
  g.banner = null;
  g.bannerQueue = [];
  g.bubbles = [];
  g.popups = [];
}
