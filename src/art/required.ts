/**
 * The sprite contract: every sprite the game draws, with its size and minimum frame count.
 * Tests assert each exists at this size with at most 3 colours (+ transparent).
 * Mall characters face RIGHT (the renderer mirrors for left). Store (16x16) characters are drawn in
 * a 3/4 top-down view because the stores are rendered isometrically.
 */
export interface SpriteSpec {
  name: string;
  w: number;
  h: number;
  frames?: number;
}

const s = (name: string, w: number, h: number, frames = 1): SpriteSpec => ({ name, w, h, frames });

export const REQUIRED_SPRITES: readonly SpriteSpec[] = [
  // --- agent, mall (16x24) ---
  s('agent_stand', 16, 24),
  s('agent_walk', 16, 24, 3),
  s('agent_jump', 16, 24),
  s('agent_kick', 16, 24),
  s('agent_duck', 16, 24),
  s('agent_shoot', 16, 24),
  s('agent_duckshoot', 16, 24),
  s('agent_hang', 16, 24, 2),
  s('agent_crouch', 16, 24),
  s('agent_selfie', 16, 24),
  s('agent_dead', 16, 24, 2),
  s('agent_back', 16, 24),
  // --- spy, mall (16x24) ---
  s('spy_stand', 16, 24),
  s('spy_walk', 16, 24, 2),
  s('spy_aim_high', 16, 24),
  s('spy_aim_low', 16, 24),
  s('spy_duck', 16, 24),
  s('spy_dead', 16, 24, 2),
  s('spy_receipt', 16, 24, 2),
  // --- mall NPCs (16x24) ---
  s('janitor_walk', 16, 24, 2),
  s('janitor_mop', 16, 24, 2),
  s('walker_a', 16, 24, 2),
  s('walker_b', 16, 24, 2),
  s('cop_ride', 16, 24, 2),
  s('cop_whistle', 16, 24),
  // --- store characters (16x16) ---
  s('tagent_down', 16, 16, 2),
  s('tagent_up', 16, 16, 2),
  s('tagent_side', 16, 16, 2),
  s('tagent_hold', 16, 16),
  s('tagent_stun', 16, 16, 2),
  s('tspy_down', 16, 16, 2),
  s('tspy_up', 16, 16, 2),
  s('tspy_side', 16, 16, 2),
  s('tspy_dead', 16, 16),
  s('tspy_undies', 16, 16, 2),
  s('bot', 16, 16, 2),
  s('clerk', 16, 16, 2),
  s('toy', 8, 8, 2),
  s('shoe', 8, 8),
  // --- items (16x16 so they read when held overhead) ---
  s('package', 16, 16),
  s('pu_rapid', 16, 16),
  s('pu_spread', 16, 16),
  s('pu_armor', 16, 16),
  s('pu_sneakers', 16, 16),
  s('pu_radar', 16, 16),
  s('pu_oneup', 16, 16),
  s('pu_cinnabomb', 16, 16),
  s('pu_juli', 16, 16),
  s('pu_pretzel', 16, 16),
  s('joke_coupon', 16, 16),
  s('joke_guide', 16, 16),
  s('joke_rock', 16, 16),
  s('joke_ring', 16, 16),
  s('joke_share', 16, 16),
  // --- small props / fx ---
  s('hud_head', 8, 8),
  s('hud_armor', 8, 8),
  s('hud_radar', 8, 8),
  s('coin', 8, 8, 4),
  s('coin_gold', 8, 8, 4),
  s('bullet', 4, 4),
  s('flash', 8, 8),
  s('exclaim', 8, 8, 2),
  s('lamp', 16, 16),
  s('shards', 16, 8, 2),
  s('discoball', 16, 16, 2),
  s('smoke', 16, 16, 3),
  s('wetsign', 8, 16),
  s('demo_tv', 16, 16, 2),
  // --- storefront window displays (24x20) ---
  s('disp_f12_l', 24, 20), // mannequins in outfits
  s('disp_f12_r', 24, 20), // clothing rack
  s('disp_radioshock_l', 24, 20, 3), // stacked TVs flickering with static
  s('disp_radioshock_r', 24, 20, 2), // walkie-talkies
  s('disp_crookstone_l', 24, 20, 2), // massage chair
  s('disp_crookstone_r', 24, 20), // gadgets on pedestals
  s('disp_gamestonk_l', 24, 20), // console stack and cartridges
  s('disp_gamestonk_r', 24, 20, 2), // TO THE MOON rocket poster and demo TV
  s('disp_kgb_l', 24, 20), // teddy bears in fur hats
  s('disp_kgb_r', 24, 20, 2), // robot and toy rocket
  s('disp_blockbluster_l', 24, 20), // FOR LEASE sign
  s('disp_blockbluster_r', 24, 20), // faded VHS poster
  s('disp_spenders_l', 24, 20, 3), // animated lava lamp
  s('disp_spenders_r', 24, 20, 3), // plasma ball
  s('disp_sambaddy_l', 24, 20), // tapes and vinyl
  s('disp_sambaddy_r', 24, 20, 2), // boombox with bouncing speakers
  s('disp_sharper_l', 24, 20, 2), // robot vacuum
  s('disp_sharper_r', 24, 20, 3), // pulsing glowing orb
  s('disp_hotspy_l', 24, 20, 3), // lemonade tub being pumped
  s('disp_hotspy_r', 24, 20), // corn dogs
  s('disp_circuitpity_l', 24, 20), // dead TVs behind half shutter
  s('disp_circuitpity_r', 24, 20), // dead TVs
  s('disp_footlock_l', 24, 20), // wall of sneakers
  s('disp_footlock_r', 24, 20), // basketballs and a jersey
  s('disp_borderline_l', 24, 20), // CLOSING SALE banner
  s('disp_borderline_r', 24, 20), // stacks of books
];

/** Store room themes; each needs the tile set listed in THEME_TILE_KINDS. */
export const THEMES = ['fashion', 'electronics', 'toys', 'food', 'sports', 'music', 'gadgets', 'novelty', 'games'] as const;
export type Theme = (typeof THEMES)[number];

/** Per theme, 16x16 4-colour background tiles named `${theme}_${kind}`. */
export const THEME_TILE_KINDS = [
  'floor',
  'wall',
  'fixture_side',
  'fixture_side_open',
  'fixture_top',
  'fixture_top_open',
  'counter_side',
  'counter_top',
] as const;

/** Shared mall tiles (16x16, 4 colours). */
export const MALL_TILES = [
  'mall_floor',
  'mall_wall',
  'mall_pillar',
  'shutter',
  'elevator_door',
  'elevator_inside',
  'grate',
  'roof',
  'parking',
  'brick',
  'escalator',
  'carpet',
  'wood_panel',
  'tile_white',
  'water',
  'sky_window',
] as const;
