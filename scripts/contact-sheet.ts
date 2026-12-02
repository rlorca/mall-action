/**
 * Render every sprite (all frames) and tile into a PNG contact sheet, scaled up, for visual review.
 * Usage: npx tsx scripts/contact-sheet.ts out.png [filter-substring] [scale]
 */
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { SPRITES, TILES } from '../src/art/index';
import { spriteToRGBA, tileToRGBA } from '../src/art/pixel';

const out = process.argv[2] ?? 'sheet.png';
const filter = process.argv[3] ?? '';
const scale = Number(process.argv[4] ?? 4);

type Img = { w: number; h: number; rgba: Uint8ClampedArray };
const imgs: Img[] = [];
for (const [name, s] of Object.entries(SPRITES)) {
  if (filter && !name.includes(filter)) continue;
  for (let f = 0; f < s.frames.length; f++) imgs.push({ w: s.w, h: s.h, rgba: spriteToRGBA(s, f) });
}
for (const [name, t] of Object.entries(TILES)) {
  if (filter && !name.includes(filter)) continue;
  imgs.push({ w: t.w, h: t.h, rgba: tileToRGBA(t) });
}
const W = 640;
let x = 2, y = 2, rowH = 0;
const placed: { img: Img; x: number; y: number }[] = [];
for (const img of imgs) {
  if (x + img.w + 2 > W) { x = 2; y += rowH + 2; rowH = 0; }
  placed.push({ img, x, y });
  x += img.w + 2;
  rowH = Math.max(rowH, img.h);
}
const H = y + rowH + 2;
const SW = W * scale, SH = H * scale;
const px = new Uint8Array(SW * SH * 4);
for (let i = 0; i < SW * SH; i++) { px[i * 4] = 40; px[i * 4 + 1] = 90; px[i * 4 + 2] = 90; px[i * 4 + 3] = 255; }
for (const p of placed) {
  for (let j = 0; j < p.img.h; j++) for (let i = 0; i < p.img.w; i++) {
    const k = (j * p.img.w + i) * 4;
    if (p.img.rgba[k + 3] === 0) continue;
    for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) {
      const o = (((p.y + j) * scale + sy) * SW + (p.x + i) * scale + sx) * 4;
      px[o] = p.img.rgba[k]; px[o + 1] = p.img.rgba[k + 1]; px[o + 2] = p.img.rgba[k + 2]; px[o + 3] = 255;
    }
  }
}
// PNG encode
const crcTable = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf: Uint8Array) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type: string, data: Uint8Array) => {
  const b = Buffer.alloc(12 + data.length);
  b.writeUInt32BE(data.length, 0); b.write(type, 4, 'ascii'); Buffer.from(data).copy(b, 8);
  b.writeUInt32BE(crc(b.subarray(4, 8 + data.length)), 8 + data.length);
  return b;
};
const raw = Buffer.alloc((SW * 4 + 1) * SH);
for (let j = 0; j < SH; j++) { raw[j * (SW * 4 + 1)] = 0; Buffer.from(px.buffer, j * SW * 4, SW * 4).copy(raw, j * (SW * 4 + 1) + 1); }
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(SW, 0); ihdr.writeUInt32BE(SH, 4); ihdr[8] = 8; ihdr[9] = 6;
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', new Uint8Array())]));
console.log(`wrote ${out} (${SW}x${SH}, ${imgs.length} images)`);
