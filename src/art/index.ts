import type { Sprite, Tile } from './pixel';
import { CHAR_SPRITES } from './chars';
import { PROP_SPRITES } from './props';
import { TILES as TILE_SET } from './tiles';

export const SPRITES: Readonly<Record<string, Sprite>> = { ...CHAR_SPRITES, ...PROP_SPRITES };
export const TILES: Readonly<Record<string, Tile>> = TILE_SET;
export { REQUIRED_SPRITES, THEMES, THEME_TILE_KINDS, MALL_TILES } from './required';
export type { Sprite, Tile } from './pixel';
