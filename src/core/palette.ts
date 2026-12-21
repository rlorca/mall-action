/**
 * The fixed 64-entry master palette, laid out like the NES PPU's (row, column). The slots that are all
 * black on real hardware hold a few extra dark tones (night, wood, slate) for interiors.
 */
const HEX =
  '7C7C7C 0000BC 0000FC 4428BC 940084 A80020 A81000 881400 503000 007800 006800 005800 004058 181820 101030 000000 ' +
  'BCBCBC 0078F8 0058F8 6844FC D800CC E40058 F83800 E45C10 AC7C00 00B800 00A800 00A844 008888 383840 201040 301808 ' +
  'F8F8F8 3CBCFC 6888FC 9878F8 F878F8 F85898 F87858 FCA044 F8B800 B8F818 58D854 58F898 00E8D8 787880 585860 283858 ' +
  'FCFCFC A4E4FC B8B8F8 D8B8F8 F8B8F8 F8A4C0 F0D0B0 FCE0A8 F8D878 D8F878 B8F8B8 B8F8D8 00FCFC F8D8F8 A0A0A8 683818';
export const PALETTE: readonly number[] = HEX.split(' ').map((h) => parseInt(h, 16));

export const C = {
  black: 0x0f, white: 0x30, light: 0x10, mid: 0x00, grey: 0x2d, dgrey: 0x2e, dark: 0x1d, ink: 0x0d,
  night: 0x0e, purpleNight: 0x1e, slate: 0x2f, brown: 0x08, darkBrown: 0x1f, wood: 0x3f, tan: 0x18,
  red: 0x16, crimson: 0x05, maroon: 0x06, hotpink: 0x15, magenta: 0x14, pink: 0x25, lpink: 0x35,
  orange: 0x17, lorange: 0x27, salmon: 0x26, yellow: 0x28, lyellow: 0x38, cream: 0x37, skin: 0x36,
  green: 0x1a, dgreen: 0x0a, lgreen: 0x2a, lime: 0x29, mint: 0x3a, teal: 0x1c, dteal: 0x0c, aqua: 0x2c,
  blue: 0x12, dblue: 0x01, navy: 0x02, sky: 0x21, lsky: 0x31, azure: 0x11, peri: 0x22, lperi: 0x32,
  violet: 0x13, dviolet: 0x03, lviolet: 0x23, plum: 0x04, orchid: 0x24, lilac: 0x33, silver: 0x3e,
} as const;

const lum = (c: number): number => 0.3 * (c >> 16) + 0.59 * ((c >> 8) & 255) + 0.11 * (c & 255);
function nearest(r: number, g: number, b: number): number {
  let best: number = C.black;
  let bd = Infinity;
  PALETTE.forEach((p, i) => {
    const d = ((p >> 16) - r) ** 2 * 0.3 + (((p >> 8) & 255) - g) ** 2 * 0.59 + ((p & 255) - b) ** 2 * 0.11;
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  return best;
}
/** DARKEN[level][colour]: palette-stepped fades, as on the NES. Level 0 is unchanged, 4 is black. */
export const DARKEN: readonly Uint8Array[] = [1, 0.7, 0.42, 0.2, 0].map((k) =>
  Uint8Array.from(PALETTE, (p, i) =>
    k === 1 ? i : k === 0 || lum(p) * k < 6 ? C.black : nearest((p >> 16) * k, ((p >> 8) & 255) * k, (p & 255) * k),
  ),
);
