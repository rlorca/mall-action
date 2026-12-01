// Everything that floats over the 3D views: banners, speech bubbles, popups,
// progress bars, the store prompt and the little pop-up panels.
import { HUD_H, PROMPT_H, UI_H, UI_W, secs } from '../core/constants';
import { CLERK_LINES, MAP_COPY, PROMPTS, SPYGRAM_COPY, type SpygramPost } from '../data/copy';
import { storefront } from '../data/mall';
import { FLOOR_NAMES } from '../core/constants';
import { SELFIE_FRAMES } from '../rules/mall/arrival';
import { TYPE_RATE } from '../rules/store/extras';
import { searchTarget } from '../rules/store/agent';
import { project, type View3D } from '../render/view';
import type { Banner, Bubble, Game } from '../rules/types';
import { portrait, type Mood } from './art';
import { textWidth } from './font';
import { drawSchematic } from './map';
import type { Painter } from './painter';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Keep a box of the given size inside the play area. */
export function clampBox(x: number, y: number, w: number, h: number, bottom = UI_H - 3): Box {
  return {
    x: Math.round(Math.max(4, Math.min(UI_W - 4 - w, x))),
    y: Math.round(Math.max(HUD_H + 3, Math.min(bottom - h, y))),
    w,
    h,
  };
}

/** The speech bubble for a line anchored at a screen point. */
export function bubbleBox(anchorX: number, anchorY: number, text: string, bottom?: number): Box {
  const w = textWidth(text) + 12;
  return clampBox(anchorX - w / 2, anchorY - 23, w, 17, bottom);
}

/** Where a bubble's speaker is, in world space. */
export function anchorPosition(g: Game, b: Bubble): { x: number; y: number; z: number } | null {
  const anchor = b.anchor;
  const m = g.mall;
  switch (anchor.kind) {
    case 'point': return anchor;
    case 'agent':
      return g.scene === 'store' && g.store
        ? { x: g.store.agent.x, y: 1.75, z: g.store.agent.z }
        : { x: m.agent.x, y: m.agent.y + 1.75, z: 0 };
    case 'spy': {
      const s = m.spies.find((v) => v.id === anchor.id);
      return s ? { x: s.x, y: s.y + 1.8, z: 0 } : null;
    }
    case 'walker': {
      const w = m.walkers[anchor.index];
      return { x: w.x, y: w.floor * 3 + 1.75, z: -0.12 };
    }
    case 'cop': return { x: m.cop.x, y: m.cop.floor * 3 + 2, z: -0.15 };
    case 'guard': {
      const guard = g.store?.guards.find((v) => v.id === anchor.id);
      return guard ? { x: guard.x, y: guard.type === 'bot' ? 1.55 : 1.75, z: guard.z } : null;
    }
  }
}

function drawBubble(p: Painter, box: Box, anchorX: number, text: string): void {
  p.panel(box.x, box.y, box.w, box.h, '#fffdf4', '#120c24', 2);
  const tail = Math.round(Math.max(box.x + 6, Math.min(box.x + box.w - 8, anchorX)));
  p.rect(tail - 3, box.y + box.h, 7, 2, '#120c24');
  p.rect(tail - 1, box.y + box.h - 2, 3, 4, '#fffdf4');
  p.rect(tail - 1, box.y + box.h + 2, 3, 2, '#120c24');
  p.text(text, box.x + 6, box.y + 5, { color: '#120c24', shadow: false });
}

export function drawBubbles(p: Painter, g: Game, view: View3D): void {
  const bottom = g.scene === 'store' ? UI_H - PROMPT_H - 2 : UI_H - 3;
  const placed: Box[] = [];
  for (const b of g.bubbles) {
    if (b.delay > 0 || b.scene !== g.scene) continue;
    const at = anchorPosition(g, b);
    if (!at) continue;
    const screen = project(view, at.x, at.y, at.z);
    // Off-screen speakers say nothing the player can see.
    if (screen.x < -30 || screen.x > UI_W + 30 || screen.y < HUD_H - 40 || screen.y > UI_H + 40) continue;
    const box = bubbleBox(screen.x, screen.y, b.text, bottom);
    // Stack bubbles that would overlap.
    for (const other of placed) {
      if (box.x < other.x + other.w && box.x + box.w > other.x && box.y < other.y + other.h + 3 && box.y + box.h + 3 > other.y) {
        box.y = other.y - box.h - 4 >= HUD_H + 3 ? other.y - box.h - 4 : other.y + other.h + 4;
      }
    }
    placed.push(box);
    drawBubble(p, box, screen.x, b.text);
  }
}

export function drawPopups(p: Painter, g: Game, view: View3D): void {
  for (const pop of g.popups) {
    if (pop.scene !== g.scene) continue;
    const at = project(view, pop.x, pop.y, pop.z);
    const w = textWidth(pop.text);
    const box = clampBox(at.x - w / 2, at.y - pop.age * 0.45, w, 9);
    if (pop.age > 45 && pop.age % 6 < 3) continue;
    p.text(pop.text, box.x, box.y, { color: pop.text.startsWith('-') ? '#ff4d6d' : '#ffd23f' });
  }
}

const TONES: Record<Banner['tone'], { fill: string; border: string; text: string }> = {
  info: { fill: '#1b1446', border: '#4fe0e8', text: '#f6f1e4' },
  good: { fill: '#14432f', border: '#9be15d', text: '#ffd23f' },
  bad: { fill: '#4a0f24', border: '#ff4d6d', text: '#f6f1e4' },
  alarm: { fill: '#8f1230', border: '#ffd23f', text: '#ffffff' },
  pa: { fill: '#120c24', border: '#e23fa8', text: '#ffd9f0' },
};

export function bannerBox(banner: Banner, low = false): Box {
  const w = Math.max(...banner.lines.map((l) => textWidth(l, 2))) + 24;
  const h = banner.lines.length * 18 + 8;
  const y = low ? UI_H - PROMPT_H - h - 4 : HUD_H + 8;
  return { x: Math.round((UI_W - w) / 2), y, w, h };
}

export function drawBanner(p: Painter, g: Game): void {
  const banner = g.banner;
  if (!banner) return;
  const tone = TONES[banner.tone];
  // Slide in; stay clear of the back wall inside stores.
  const box = bannerBox(banner, g.scene === 'store' && g.store !== null && g.store.agent.z < 5);
  const slide = Math.max(0, 6 - banner.age) * 4;
  if (banner.frames - banner.age < 12 && banner.age % 4 < 2) return;
  const flash = banner.tone === 'alarm' && banner.age % 24 < 12;
  p.panel(box.x, box.y - slide, box.w, box.h, flash ? '#e0243a' : tone.fill, tone.border, 2, 0.94);
  banner.lines.forEach((line, i) => p.text(line, UI_W / 2, box.y - slide + 6 + i * 18, { size: 2, color: tone.text, align: 'center' }));
}

/** The progress bar over the searching agent, and the bottom strip. */
export function drawStoreOverlay(p: Painter, g: Game, view: View3D): void {
  const store = g.store!;
  const a = store.agent;
  const stripY = UI_H - PROMPT_H;
  p.rect(0, stripY, UI_W, PROMPT_H, '#0d0820');
  p.rect(0, stripY, UI_W, 1, '#4fe0e8');
  const name = storefront(store.id).name;
  p.text(name, 8, stripY + 11, { color: '#ffd23f' });
  const target = a.mode === 'normal' && !a.search ? searchTarget(g, store) : null;
  if (a.search) {
    const progress = a.search.frames / a.search.total;
    p.text(PROMPTS.searching, 190, stripY + 7, { size: 2, color: '#f6f1e4' });
    p.panel(330, stripY + 7, 140, 14, '#3c3a4a', '#f6f1e4', 2);
    p.rect(332, stripY + 9, Math.round(136 * progress), 10, '#9be15d');
    const at = project(view, a.x, 2.05, a.z);
    const box = clampBox(at.x - 25, at.y - 8, 50, 9, stripY - 2);
    p.panel(box.x, box.y, box.w, box.h, '#120c24', '#fff', 2);
    p.rect(box.x + 2, box.y + 2, Math.round((box.w - 4) * progress), box.h - 4, '#9be15d');
  } else if (target) {
    if (g.frame % 50 < 38) p.text(PROMPTS.search, 300, stripY + 7, { size: 2, color: '#9be15d', align: 'center' });
  } else if (store.age < secs(6)) {
    p.text(PROMPTS.exit, 300, stripY + 11, { color: '#a4a2b4', align: 'center' });
  }

  const cave = store.cave;
  if (cave && cave.phase === 'talk') {
    const typed = Math.floor(cave.timer / TYPE_RATE);
    p.panel(70, UI_H - PROMPT_H - 64, 340, 56, '#000', '#f6f1e4', 3);
    let left = typed;
    CLERK_LINES.forEach((line, i) => {
      p.text(line.slice(0, Math.max(0, left)), UI_W / 2 - textWidth(line, 2) / 2, UI_H - PROMPT_H - 52 + i * 20, { size: 2 });
      left -= line.length;
    });
  }
}

/** A SPYGRAM card. `age` drives the climbing like counter. */
export function drawSpygram(p: Painter, post: SpygramPost, age: number, box: Box, hint = true): void {
  const { x, y, w, h } = box;
  p.panel(x - 2, y - 2, w + 4, h + 4, '#f6f1e4', '#120c24', 2);
  p.rect(x, y, w, 24, '#e23fa8');
  p.text(SPYGRAM_COPY.app, x + 10, y + 5, { size: 2, color: '#fff' });
  p.text(SPYGRAM_COPY.handle, x + w - 8, y + 9, { align: 'right', color: '#ffe0f2' });
  const photoH = h - 104;
  portrait(p, x + 8, y + 30, w - 16, photoH, 'peace', post.comment.length);
  const base = y + 36 + photoH;
  post.caption.forEach((line, i) => p.text(line, x + w / 2, base + i * 17, { size: 2, color: '#120c24', align: 'center', shadow: false }));
  const likes = Math.floor(Math.pow(age, 1.75) * 1.9);
  p.text(`♥ ${likes.toLocaleString('en-US')} ${SPYGRAM_COPY.likes}`, x + 10, base + 38, { color: '#e0243a', shadow: false });
  p.rect(x + 8, base + 49, w - 16, 1, '#cdae7e');
  if (age > 30) p.text(post.comment, x + 10, base + 54, { color: '#3b2a78', shadow: false });
  if (hint && age > 40 && age % 40 < 28) p.text(SPYGRAM_COPY.skip, x + w - 10, base + 38, { align: 'right', color: '#6d6b80', shadow: false });
}

export function drawSelfie(p: Painter, g: Game): void {
  if (!g.selfie) return;
  const age = Math.min(g.mall.agent.timer, SELFIE_FRAMES);
  const slide = Math.max(0, 10 - age) * 22;
  // On the right, clear of the agent posing on the roof.
  drawSpygram(p, g.selfie, age, { x: 218 + slide, y: 44, w: 256, h: 268 });
}

/** Whether the agent stands in the right half of the screen. */
const agentOnRight = (g: Game, view: View3D): boolean =>
  project(view, g.mall.agent.x, g.mall.agent.y + 1, 0).x > UI_W / 2;

export function drawKioskPanel(p: Painter, g: Game, view: View3D): void {
  const panel = g.mall.kioskPanel;
  if (!panel || g.scene !== 'mall') return;
  // On whichever side keeps the agent in view.
  const box: Box = { x: agentOnRight(g, view) ? 8 : UI_W - 234, y: HUD_H + 5, w: 226, h: 138 };
  p.panel(box.x, box.y, box.w, box.h, '#10303a', '#a8dcc4', 3, 0.95);
  p.text(MAP_COPY.kioskTitle, box.x + box.w / 2, box.y + 8, { align: 'center', color: '#a8dcc4' });
  drawSchematic(p, g, { x: box.x + 18, y: box.y + 20, w: box.w - 28, h: 82 }, { names: false, highlight: panel.store });
  if (panel.store) {
    const def = storefront(panel.store);
    p.text(MAP_COPY.kioskNext, box.x + box.w / 2, box.y + 109, { align: 'center', color: '#f6f1e4' });
    p.text(`${def.name} ${FLOOR_NAMES[def.floor]}`, box.x + box.w / 2, box.y + 122, { align: 'center', color: '#ffd23f' });
  } else {
    p.text(MAP_COPY.kioskDone, box.x + box.w / 2, box.y + 115, { align: 'center', color: '#ffd23f' });
  }
}

/** The four-frame strip that comes out of the photo booth. */
export function drawPhotoStrip(p: Painter, g: Game, view: View3D): void {
  const frames = g.mall.photo;
  if (frames <= 0) return;
  const total = secs(3.5);
  const age = total - frames;
  const slide = Math.max(0, 14 - age) * 12 + Math.max(0, 14 - frames) * 12;
  const x = agentOnRight(g, view) ? 10 - slide : UI_W - 66 + slide;
  p.panel(x, HUD_H + 8, 56, 192, '#f6f1e4', '#120c24', 2);
  const moods: Mood[] = ['smile', 'wink', 'cool', 'peace'];
  moods.forEach((mood, i) => {
    if (age > 8 + i * 12) portrait(p, x + 5, HUD_H + 13 + i * 46, 46, 43, mood, i);
    else p.rect(x + 5, HUD_H + 13 + i * 46, 46, 43, '#3c3a4a');
  });
}

export function drawFade(p: Painter, g: Game): void {
  if (!g.fade) return;
  const alpha = Math.max(0, 1 - g.fade.t / 22);
  // Fade the play area in; the HUD stays readable.
  p.rect(0, HUD_H, UI_W, UI_H - HUD_H, '#000', alpha);
}

export function drawToast(p: Painter, text: string, frames: number): void {
  if (frames <= 0) return;
  const w = textWidth(text, 2) + 20;
  const y = HUD_H + 56;
  p.panel(UI_W - w - 10, y, w, 24, '#000', '#9be15d', 2, 0.92);
  p.text(text, UI_W - w, y + 5, { size: 2, color: '#9be15d' });
}

