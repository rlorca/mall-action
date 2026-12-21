/** The pixel-art pipeline: text rows in, validated 3-colour sprites out. */
export interface Sprite {
  w: number;
  h: number;
  /** Row-major values: 0 transparent, 1 to 3 an index into colors. */
  data: Uint8Array;
  colors: readonly number[];
}

/** Rows use '.' or ' ' for transparent and '1' to '3' for the sprite's colours. */
export function makeSprite(rows: readonly string[], colors: readonly number[]): Sprite {
  if (colors.length < 1 || colors.length > 3) throw new Error('a sprite has 1 to 3 colours, got ' + colors.length);
  const h = rows.length;
  const w = rows[0]?.length ?? 0;
  if (!w || !h) throw new Error('empty sprite');
  const data = new Uint8Array(w * h);
  rows.forEach((row, y) => {
    if (row.length !== w) throw new Error(`sprite row ${y} is ${row.length} wide, expected ${w}: "${row}"`);
    for (let x = 0; x < w; x++) {
      const ch = row[x]!;
      if (ch === '.' || ch === ' ') continue;
      const v = ch.charCodeAt(0) - 48;
      if (v < 1 || v > colors.length) throw new Error(`bad pixel "${ch}" in sprite row ${y}`);
      data[y * w + x] = v;
    }
  });
  return { w, h, data, colors };
}
export function recolor(s: Sprite, colors: readonly number[]): Sprite {
  if (colors.length !== s.colors.length) throw new Error('recolor needs the same number of colours');
  return { ...s, colors };
}
/** Rewrites symbolic letters (H hair, C coat...) to colour numbers, so one body serves several characters. */
export function translate(rows: readonly string[], map: Record<string, string>): string[] {
  return rows.map((r) => [...r].map((ch) => (ch === '.' ? '.' : (map[ch] ?? ch))).join(''));
}
/** Pads every row to the same width, so art can be typed without trailing dots. */
export function pad(rows: readonly string[], width = Math.max(...rows.map((r) => r.length))): string[] {
  return rows.map((r) => r.padEnd(width, '.'));
}
/** EPX / Scale2x: doubles 1-bit art with smooth diagonals. Used for the big logo. */
export function scale2x(src: Uint8Array, w: number, h: number): Uint8Array {
  const at = (x: number, y: number): number => (x < 0 || y < 0 || x >= w || y >= h ? 0 : src[y * w + x]!);
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const p = at(x, y);
      const a = at(x, y - 1);
      const b = at(x + 1, y);
      const c = at(x - 1, y);
      const d = at(x, y + 1);
      const o = y * 2 * w * 2 + x * 2;
      out[o] = c === a && c !== d && a !== b ? a : p;
      out[o + 1] = a === b && a !== c && b !== d ? b : p;
      out[o + w * 2] = d === c && d !== b && c !== a ? c : p;
      out[o + w * 2 + 1] = b === d && b !== a && d !== c ? d : p;
    }
  return out;
}
