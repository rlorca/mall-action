import { GROUPS } from '../art/registry';
import { drawText, drawTiny, tinyWidth } from '../core/font';
import { C } from '../core/palette';
import type { Surface } from '../core/surface';
import { SCREEN_H, SCREEN_W, STORES } from '../game/layout';
import { drawStorefront } from './storefronts';

interface Cell { name: string; x: number; y: number }
interface Page { title: string; cells: Cell[]; group: string }
function layout(): Page[] {
  const pages: Page[] = [];
  for (const [title, group] of Object.entries(GROUPS)) {
    let page: Page = { title, cells: [], group: title };
    pages.push(page);
    let x = 6;
    let y = 18;
    let rowH = 0;
    for (const [name, frames] of Object.entries(group)) {
      const w = Math.max(...frames.map((f) => f.w), tinyWidth(name.toUpperCase())) + 6;
      const h = Math.max(...frames.map((f) => f.h)) + 10;
      if (x + w > SCREEN_W - 4) {
        x = 6;
        y += rowH;
        rowH = 0;
      }
      if (y + h > SCREEN_H - 12) {
        page = { title, cells: [], group: title };
        pages.push(page);
        x = 6;
        y = 18;
        rowH = 0;
      }
      page.cells.push({ name, x, y });
      x += w;
      rowH = Math.max(rowH, h);
    }
  }
  return pages;
}
const PAGES = layout();
/** One extra page at the end for the complete storefronts. */
export const GALLERY_PAGES = PAGES.length + 1;

/** ?gallery=1: every sprite, animated. Left and Right turn pages. */
export function drawGallery(g: Surface, pageNo: number, t: number): void {
  g.clear(C.dgrey);
  const n = ((pageNo % GALLERY_PAGES) + GALLERY_PAGES) % GALLERY_PAGES;
  g.rect(0, 0, SCREEN_W, 12, C.black);
  drawText(g, n + 1 + '/' + GALLERY_PAGES, 214, 2, C.yellow);
  drawTiny(g, 'LEFT / RIGHT: TURN PAGE', 6, SCREEN_H - 8, C.light);
  const p = PAGES[n];
  if (!p) {
    drawText(g, 'STOREFRONTS', 4, 2, C.white);
    STORES.forEach((s, i) => drawStorefront(g, s, 4 + (i % 3) * 84, 58 + Math.floor(i / 3) * 44, t, { cleared: false, doorOpen: 0, sale: false, radar: false }));
    return;
  }
  drawText(g, p.title, 4, 2, C.white);
  for (const c of p.cells) {
    const frames = GROUPS[p.group]![c.name]!;
    g.sprite(frames[Math.floor(t / 12) % frames.length]!, c.x, c.y);
    drawTiny(g, c.name.toUpperCase(), c.x, c.y + Math.max(...frames.map((f) => f.h)) + 2, C.white);
  }
}
