/** Renders scenes headlessly to PNG sheets: npm run shots [outDir]. The game core needs no browser. */
import { mkdirSync } from 'node:fs';
import { BTN, NO_PAD } from '../src/core/input';
import { Surface } from '../src/core/surface';
import { Game } from '../src/game/game';
import { floorY, type StoreId } from '../src/game/layout';
import { ROOMS } from '../src/game/rooms';
import { Store } from '../src/game/store';
import { GALLERY_PAGES, drawGallery } from '../src/render/gallery';
import { render } from '../src/render';
import { writeSheet } from './png';

const out = process.argv[2] ?? 'shots';
mkdirSync(out, { recursive: true });
const snap = (game: Game): Surface => {
  const g = new Surface(256, 240);
  render(g, game, 0);
  return g;
};
const run = (game: Game, n: number, held = 0): void => {
  for (let i = 0; i < n; i++) game.step({ held, pressed: i === 0 ? held : 0 });
};
const started = (seed = 1): Game => {
  const game = new Game(seed);
  game.newGame();
  return game;
};
const playing = (seed = 1): Game => {
  const game = started(seed);
  run(game, 190);
  run(game, 1, BTN.START);
  run(game, 30);
  return game;
};
const placed = (x: number, floor: number, seed = 1): Game => {
  const game = playing(seed);
  Object.assign(game.mall.p, { x, y: floorY(floor), footing: floorY(floor), mode: 'play' });
  run(game, 200);
  return game;
};

const gallery: Surface[] = [];
for (let i = 0; i < GALLERY_PAGES; i++) {
  const g = new Surface(256, 240);
  drawGallery(g, i, 0);
  gallery.push(g);
}
writeSheet(out + '/gallery.png', gallery, 3, 2);

const title = new Game(1);
run(title, 200);
const zip = started();
run(zip, 50);
const selfie = started();
run(selfie, 230);
const roof = playing();
writeSheet(out + '/intro.png', [title, zip, selfie, roof].map(snap), 2, 2);

writeSheet(out + '/floors.png', [[72, 1], [250, 1], [400, 1], [560, 1], [90, 2], [250, 2], [400, 2], [600, 2], [90, 3], [270, 3], [420, 3], [600, 3], [90, 4], [230, 4], [420, 4], [600, 4], [130, 5], [650, 5]].map(([x, f], i) => snap(placed(x!, f!, i + 1))), 3, 2);

const stores = (Object.keys(ROOMS) as StoreId[]).map((id) => {
  const game = playing(3);
  game.store = new Store(game.ctx, id);
  game.scene = 'store';
  game.run.power.radar = true;
  run(game, 70, 0);
  return snap(game);
});
writeSheet(out + '/stores.png', stores, 3, 2);

const map = playing(4);
map.run.power.radar = true;
map.run.stores.get('kgb')!.cleared = true;
run(map, 1, BTN.SELECT);
const pause = playing(4);
run(pause, 1, BTN.START);
const cont = playing(5);
cont.run.lives = 1;
cont.mall.p.mode = 'dying';
cont.mall.p.t = 0;
run(cont, 330);
const over = playing(5);
over.run.lives = 1;
over.run.continues = 0;
over.mall.p.mode = 'dying';
over.mall.p.t = 0;
run(over, 330);
const over2 = playing(6);
over2.scene = 'gameover';
over2.t = 500;
const clears = [120, 380, 640, 900].map((n) => {
  const game = placed(120, 5, 7);
  game.run.packages = 6;
  game.step({ held: BTN.UP, pressed: BTN.UP });
  run(game, n);
  return snap(game);
});
void NO_PAD;
writeSheet(out + '/screens.png', [...[map, pause, cont, over, over2].map(snap), ...clears], 3, 2);
console.log('wrote sheets to ' + out);
