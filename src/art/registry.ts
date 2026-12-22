/** Every sprite by name, for the gallery and for the art tests. */
import * as ch from './characters';
import * as it from './items';
import * as pr from './props';
import { WINDOWS } from './windows';
import type { Sprite } from './sprite';

export const SPRITES: Record<string, Sprite> = {
  agent: ch.agent,
  spy: ch.spy,
  receiptSpy: ch.receiptSpy,
  janitor: ch.janitor,
  walkerPurple: ch.walkerPurple,
  walkerTeal: ch.walkerTeal,
  cop: ch.cop,
  topAgent: ch.topAgent,
  topSpy: ch.topSpy,
  changingSpy: ch.changingSpy,
  bot: pr.bot,
  toy: it.toy,
  clerk: pr.clerk,
  demoTv: pr.demoTv,
  pedestal: pr.pedestal,
  puff: pr.puff,
  shoe: it.shoe,
  coin: it.coin,
  goldCoin: it.goldCoin,
  package: it.pkg,
  rapid: it.rapid,
  spread: it.spread,
  armor: it.armor,
  sneakers: it.sneakers,
  radar: it.radar,
  oneup: it.oneup,
  cinnabomb: it.cinnabomb,
  juice: it.juice,
  pretzel: it.pretzel,
  coupon: it.coupon,
  guide: it.guide,
  petrock: it.petrock,
  moodring: it.moodring,
  share: it.share,
  photoStrip: it.photoStrip,
  headIcon: it.headIcon,
  armorIcon: it.armorIcon,
  radarIcon: it.radarIcon,
  lamp: pr.lamp,
  disco: pr.disco,
  fountain: pr.fountain,
  kiosk: pr.kiosk,
  booth: pr.booth,
  plant: pr.plant,
  bench: pr.bench,
  pillar: pr.pillar,
  vent: pr.vent,
  anchorPost: pr.anchorPost,
  wagon: pr.wagon,
  wetSign: pr.wetSign,
  ...Object.fromEntries(Object.entries(WINDOWS).map(([k, v]) => ['window:' + k, v])),
};

/** Sprites the game cannot do without, with their required size. */
export const REQUIRED_SIZES: Record<string, readonly [number, number]> = {
  agent: [16, 24], spy: [16, 24], janitor: [16, 24], walkerPurple: [16, 24], walkerTeal: [16, 24],
  cop: [16, 24], receiptSpy: [16, 24],
  topAgent: [16, 16], topSpy: [16, 16], bot: [16, 16], clerk: [16, 16], changingSpy: [16, 16],
  toy: [12, 12],
  package: [16, 16], rapid: [16, 16], spread: [16, 16], armor: [16, 16], sneakers: [16, 16],
  radar: [16, 16], oneup: [16, 16], cinnabomb: [16, 16], juice: [16, 16], pretzel: [16, 16],
  coupon: [16, 16], guide: [16, 16], petrock: [16, 16], moodring: [16, 16], share: [16, 16],
  photoStrip: [16, 16], headIcon: [8, 8], armorIcon: [8, 8], radarIcon: [8, 8],
  lamp: [14, 14], disco: [14, 14], wagon: [68, 30], fountain: [44, 22], booth: [26, 40],
};

/** Item sprite for each joke-shop prize. */
export const JOKE_ICONS: Record<string, string> = {
  'EXPIRED COUPON': 'coupon',
  'PRE-OWNED STRATEGY GUIDE': 'guide',
  'PET ROCK': 'petrock',
  'MOOD RING': 'moodring',
  '1 SHARE (DOWN 99%)': 'share',
  'PHOTO STRIP': 'photoStrip',
};
