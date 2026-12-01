// A browser soak test: tens of thousands of rendered frames of random play
// across every screen and store, watching for exceptions and resource leaks.
//
//   npm run build && node tools/soak.mjs [rounds]
import { serve } from './serve.mjs';
import { launch } from './browser.mjs';

const rounds = Number(process.argv[2] ?? 12);
const server = await serve();
const { browser, page, problems } = await launch({ width: 800, height: 600 });
await page.goto(`${server.url}?debug=1&seed=3`, { waitUntil: 'load' });
const memory = [];
for (let round = 0; round < rounds; round++) {
  const report = await page.evaluate((r) => {
    const stores = ['forever', 'radio', 'crook', 'gamestonk', 'kgb', 'spenders', 'sambaddy', 'sharper', 'hotspy', 'footlock'];
    const buttons = ['up', 'down', 'left', 'right', 'a', 'b'];
    let seed = r * 7919 + 13;
    const rand = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
    __mall.realtime(false);
    __mall.start(r % 4 === 3);
    __mall.skipArrival();
    const g = __mall.game;
    const seen = new Set();
    let held = [];
    for (let i = 0; i < 700; i++) {
      if (i % 9 === 0) {
        held = buttons.filter(() => rand() < 0.2);
        if (rand() < 0.01) held.push('start');
        if (rand() < 0.01) held.push('select');
      }
      if (g.screen === 'play' && !g.overlay) {
        if (i % 70 === 35) {
          if (g.scene === 'store') __mall.leaveStore();
          if (rand() < 0.5) __mall.teleport(Math.floor(rand() * 6), 1 + rand() * 46);
          else {
            const id = stores[Math.floor(rand() * stores.length)];
            if (!g.stores[id].cleared) __mall.enterStore(id);
          }
        }
        if (i % 110 === 50) __mall.give(['rapid', 'spread', 'vest', 'sneakers', 'radar', 'cinnabomb', 'juice', 'pretzel'][Math.floor(rand() * 8)]);
        if (i % 90 === 20 && g.scene === 'mall') __mall.spawnSpy(Math.max(1, Math.min(47, g.mall.agent.x + 4)), Math.max(1, Math.min(4, Math.round(g.mall.agent.y / 3))));
        if (i === 520 && r % 3 === 0) { __mall.collectPackages(); if (g.scene === 'store') __mall.leaveStore(); __mall.teleport(0, 8); held = []; __mall.step(1, []); held = ['up']; }
        if (i === 520 && r % 3 === 1) { g.player.lives = 1; if (r % 6 === 4) g.player.continues = 0; __mall.kill(); }
      }
      if (g.screen !== 'play' && i % 60 === 0) held = ['start'];
      __mall.step(1 + Math.floor(rand() * 4), held);
      seen.add(g.screen + (g.screen === 'play' ? ':' + g.scene + (g.overlay ?? '') : ''));
    }
    const info = __mall.app.screen.renderer.info.memory;
    return { screens: [...seen], geometries: info.geometries, textures: info.textures, loop: g.loop };
  }, round);
  memory.push([report.geometries, report.textures]);
  console.log(`round ${round + 1}: ${report.screens.join(' ')} | geometries ${report.geometries}, textures ${report.textures}`);
}
await browser.close();
server.close();
console.log(problems.length ? problems.slice(0, 10).join('\n') : 'no console errors or warnings');
process.exit(problems.length ? 1 : 0);
