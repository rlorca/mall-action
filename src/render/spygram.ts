import { spr } from '../art/registry';
import { centerText, drawText, drawTiny } from '../core/font';
import { C } from '../core/palette';
import type { Surface } from '../core/surface';
import { SPYGRAM, type Post } from '../game/copy';
import { SCREEN_W } from '../game/layout';
import { nightSky } from './common';

/** The parody photo app. Coordinates are view coordinates (224 lines high). */
export function drawSpygram(g: Surface, post: Post, t: number, place: 'roof' | 'garage'): void {
  if (t < 6) return g.rect(0, 0, SCREEN_W, 224, t < 3 ? C.white : C.lsky);
  const w = 186;
  const h = 172;
  const x = (SCREEN_W - w) / 2;
  const y = Math.round(26 + Math.max(0, 14 - t) ** 2 * 1.2);
  g.box(x - 2, y - 2, w + 4, h + 4, C.black, C.black);
  g.rect(x, y, w, h, C.white);
  g.rect(x, y, w, 14, C.magenta);
  g.box(x + 5, y + 3, 9, 8, C.magenta, C.white);
  g.rect(x + 8, y + 5, 3, 3, C.white);
  drawText(g, SPYGRAM, x + 19, y + 4, C.white);
  drawTiny(g, 'AGENT.RED', x + w - 42, y + 5, C.lpink);
  // The photo.
  const [px, py, pw, ph] = [x + 8, y + 18, w - 16, 84];
  g.within(px, py, pw, ph, () => {
    if (place === 'roof') {
      // nightSky fills from x = 0, which the clip trims to the photo.
      nightSky(g, py, 70, SCREEN_W, 0);
      for (let i = 0; i < 9; i++) g.rect(px + i * 21, py + 50 - ((i * 37) % 23), 15, 40, C.ink);
      for (let i = 0; i < 14; i++) g.rect(px + 4 + ((i * 31) % 160), py + 44 + ((i * 17) % 22), 2, 2, C.yellow);
      g.rect(px, py + 70, pw, 14, C.grey);
      g.rect(px, py + 70, pw, 1, C.white);
    } else {
      g.rect(px, py, pw, ph, C.dgrey);
      g.rect(px, py + 66, pw, 18, C.dark);
      g.rect(px, py + 58, pw, 2, C.yellow);
      g.sprite(spr('wagon'), px + 98, py + 50);
      for (let i = 0; i < 6; i++) g.sprite(spr('package'), px + 6 + (i % 3) * 15, py + 54 - Math.floor(i / 3) * 12);
    }
    big(g, px + 62, py + 10);
  });
  g.frame(px - 1, py - 1, pw + 2, ph + 2, C.light);
  // Likes climb fast, then faster.
  const likes = Math.min(99999, Math.floor((Math.max(0, t - 14) / 10) ** 3 * 7));
  drawText(g, '♥', x + 8, y + 107, C.red);
  drawText(g, String(likes) + ' LIKES', x + 18, y + 107, C.black);
  post.caption.forEach((l, i) => drawText(g, l, x + 8, y + 120 + i * 10, C.black));
  g.rect(x + 6, y + 142, w - 12, 1, C.light);
  if (t > 55) {
    g.rect(x + 4, y + 148, w - 8, 14, C.lpink);
    centerText(g, post.comment, x + w / 2, y + 152, C.crimson);
  }
}
/** The agent, three times life size, phone arm out. */
function big(g: Surface, x: number, y: number): void {
  const s = spr('agentSelfie');
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const v = s.data[j * s.w + i]!;
    if (v) g.rect(x + i * 3, y + j * 3, 3, 3, s.colors[v - 1]!);
  }
}
