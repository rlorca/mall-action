import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { PALETTE } from '../src/core/palette';
import type { Surface } from '../src/core/surface';

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  let c = 0xffffffff;
  for (const b of body) c = crcTable[(c ^ b) & 255]! ^ (c >>> 8);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE((c ^ 0xffffffff) >>> 0, body.length + 4);
  return out;
}
/** Tiles surfaces into one sheet (cols across) and writes it as a PNG. */
export function writeSheet(path: string, list: Surface[], cols: number, scale: number): void {
  const [w, h] = [list[0]!.w, list[0]!.h];
  const rows = Math.ceil(list.length / cols);
  const gap = 4;
  const W = (w * cols + gap * (cols - 1)) * scale;
  const H = (h * rows + gap * (rows - 1)) * scale;
  const raw = Buffer.alloc((W * 3 + 1) * H, 90);
  for (let y = 0; y < H; y++) {
    raw[y * (W * 3 + 1)] = 0;
    for (let x = 0; x < W; x++) {
      const px = Math.floor(x / scale);
      const py = Math.floor(y / scale);
      const s = list[Math.floor(py / (h + gap)) * cols + Math.floor(px / (w + gap))];
      const [lx, ly] = [px % (w + gap), py % (h + gap)];
      if (!s || lx >= w || ly >= h) continue;
      const c = PALETTE[s.pix[ly * w + lx]!]!;
      raw.writeUIntBE(c, y * (W * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr.set([8, 2, 0, 0, 0], 8);
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
