/** ?gallery=1 — every sprite (and tile) animated, with names, on a plain 2D canvas. */
import { SPRITES, TILES } from './art/index';
import { C, paletteCss } from './core/palette';
import { animFrame, drawSprite, drawText, tileCanvas } from './render/gfx';
import { TINY } from './art/font';

export function runGallery(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d')!;
  const names = Object.keys(SPRITES);
  const tiles = Object.keys(TILES);
  let t = 0;
  let scroll = 0;
  const scale = 3;
  window.addEventListener('wheel', (e) => (scroll = Math.max(0, Math.min(1100, scroll + e.deltaY / scale))), { passive: true });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowDown') scroll = Math.min(1100, scroll + 40);
    if (e.code === 'ArrowUp') scroll = Math.max(0, scroll - 40);
  });
  function frame(): void {
    const W = Math.floor(window.innerWidth / scale), H = Math.floor(window.innerHeight / scale);
    if (canvas.width !== W * scale) {
      canvas.width = W * scale;
      canvas.height = H * scale;
      canvas.style.width = W * scale + 'px';
      canvas.style.height = H * scale + 'px';
    }
    const off = document.createElement('canvas');
    off.width = W;
    off.height = 1400;
    const o = off.getContext('2d')!;
    o.imageSmoothingEnabled = false;
    o.fillStyle = paletteCss(C.slate);
    o.fillRect(0, 0, W, off.height);
    drawText(o, 'MALL ACTION SPRITE GALLERY (' + names.length + ' SPRITES, ' + tiles.length + ' TILES) - SCROLL', 4, 4, { color: C.white });
    let x = 4, y = 18, rowH = 0;
    for (const n of names) {
      const s = SPRITES[n];
      const cw = Math.max(s.w, n.length * 4) + 6;
      if (x + cw > W) { x = 4; y += rowH + 4; rowH = 0; }
      drawSprite(o, n, animFrame(n, t), x, y);
      drawText(o, n.toUpperCase(), x, y + s.h + 1, { font: TINY, color: C.lightGrey, shadow: null });
      x += cw;
      rowH = Math.max(rowH, s.h + 8);
    }
    y += rowH + 8;
    x = 4;
    for (const n of tiles) {
      if (x + 20 > W) { x = 4; y += 20; }
      o.drawImage(tileCanvas(n), x, y);
      x += 20;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const sy = Math.min(scroll, Math.max(0, y + 40 - H));
    ctx.drawImage(off, 0, sy, W, H, 0, 0, W * scale, H * scale);
    t++;
    requestAnimationFrame(frame);
  }
  frame();
}
