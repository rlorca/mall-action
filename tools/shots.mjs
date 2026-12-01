// Developer helper: screenshots of chosen game states via the debug hooks.
// usage: node tools/shots.mjs <outDir> [name ...] [--jpeg]
import { mkdirSync } from 'node:fs';
import { serve } from './serve.mjs';
import { launch } from './browser.mjs';

const out = process.argv[2] ?? 'playtest-output';
const jpeg = process.argv.includes('--jpeg');
const only = process.argv.slice(3).filter((a) => a !== '--jpeg');
mkdirSync(out, { recursive: true });
const server = await serve();
const { browser, page, problems } = await launch({ width: 960, height: 720 });

const scenes = {
  splash: { url: '', run: async () => page.waitForTimeout(1500) },
  title: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.step(200); }) },
  blackfriday: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { for (const b of ['up','up','down','down','left','right','left','right','b','a']) { __mall.step(1,[b]); __mall.step(2); } __mall.step(40); }) },
  zip: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.step(80); }) },
  selfie: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.step(290); }) },
  roof: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.step(30); __mall.skipArrival(); __mall.step(60); }) },
  floor4: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(4, 8); __mall.step(60); __mall.spawnSpy(11.6, 4); __mall.step(130); }) },
  floor4b: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(4, 33); __mall.step(60); }) },
  floor3: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(3, 8); __mall.step(60); }) },
  floor3b: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(3, 33); __mall.step(60); __mall.step(2,['a']); __mall.step(10); }) },
  floor2: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(2, 8); __mall.step(60); }) },
  floor2b: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(2, 19); __mall.step(60); }) },
  floor2c: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(2, 42); __mall.step(60); }) },
  floor1: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(1, 9); __mall.step(60); }) },
  floor1b: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(1, 34); __mall.game.mall.patch = {x:33, frames:500}; __mall.step(60); }) },
  parking: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(0, 11); __mall.step(60); __mall.step(2,['up']); __mall.step(10); }) },
  lift: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.car('A', 4); __mall.teleport(4, 14); __mall.step(30); __mall.step(20, ['down']); }) },
  map: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(2, 19); __mall.give('radar'); __mall.collectPackages(2); __mall.step(60); __mall.step(1,['select']); __mall.step(2); }) },
  pause: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(2, 19); __mall.step(60); __mall.step(1,['start']); __mall.step(2); }) },
  continue: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(2, 19); __mall.game.player.lives = 1; __mall.kill(); __mall.step(130); }) },
  gameover: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.teleport(2, 19); __mall.game.player.lives = 1; __mall.game.player.continues = 0; __mall.kill(); __mall.step(92); __mall.step(200); }) },
  gameover2: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.game.player.lives = 1; __mall.game.player.continues = 0; __mall.kill(); __mall.step(92); __mall.step(420); }) },
  drive: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.collectPackages(); __mall.teleport(0, 8); __mall.step(5); __mall.step(1,['up']); __mall.step(160); }) },
  tally: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.collectPackages(); __mall.teleport(0, 8); __mall.step(5); __mall.step(1,['up']); __mall.step(270+200); }) },
  paper: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.collectPackages(); __mall.teleport(0, 8); __mall.step(5); __mall.step(1,['up']); __mall.step(270+300+100); }) },
  post: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.collectPackages(); __mall.teleport(0, 8); __mall.step(5); __mall.step(1,['up']); __mall.step(270+300+270+100); }) },
};
const play = (body) => ({ url: '?debug=1&seed=7', run: async () => page.evaluate(`(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); const g = __mall.game; g.mall.spawnIn = 1e9; ${body} })()`) });
Object.assign(scenes, {
  duel: play("__mall.teleport(4, 29.8); g.mall.agent.facing = 1; g.player.powers.armor = 'vest'; __mall.step(40); __mall.spawnSpy(34.8, 4); for (let i = 0; i < 300 && !g.mall.spies.some(s => s.state === 'aim' && s.aimHigh); i++) { g.mall.agent.invuln = 20; __mall.step(1); } g.mall.agent.invuln = 0; __mall.step(14);"),
  behind: play("g.visited.kgb = true; __mall.enterStore('kgb'); const s = g.store; s.guards = []; Object.assign(s.agent,{x:2.5, z:1.55, dir:'down'}); __mall.step(30); __mall.step(1,['b']); __mall.step(24);"),
  escalator: play("__mall.teleport(3, 17.6); __mall.step(30); __mall.step(1,['up']); __mall.step(60);"),
  kiosk: play("__mall.teleport(4, 43.6); __mall.step(30); __mall.step(1,['up']); __mall.step(40);"),
  photo: play("__mall.teleport(3, 23.6); __mall.step(30); __mall.step(1,['up']); __mall.step(390);"),
  cop: play("__mall.teleport(4, 20); Object.assign(g.mall.cop,{floor:4,x:24,dir:-1,lo:17,hi:25,chase:0,calm:0}); __mall.step(5); __mall.step(1,['a']); __mall.step(40);"),
  detained: play("__mall.teleport(4, 20); Object.assign(g.mall.cop,{floor:4,x:23,dir:-1,lo:17,hi:25,chase:0,calm:0}); g.player.score = 2000; __mall.step(5); __mall.step(1,['a']); __mall.step(75);"),
  edgebubble: play("__mall.teleport(4, 2); __mall.step(30); const id = __mall.spawnSpy(0.5, 4); g.bubbles.push({scene:'mall', anchor:{kind:'spy',id}, text:\"WHAT'S YOUR RETURN POLICY?!\", frames:100, delay:0}); g.bubbles.push({scene:'mall', anchor:{kind:'agent'}, text:'THIS IS MY FLOOR, ACTUALLY', frames:100, delay:0}); __mall.step(2);"),
  alarm: play("__mall.teleport(2, 33); g.levelFrames = 150*60 - 2; __mall.step(40); __mall.give('rapid'); __mall.give('sneakers'); __mall.give('cinnabomb'); __mall.give('radar'); __mall.give('vest'); __mall.step(30);"),
  blackfridaymall: { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(true); __mall.skipArrival(); __mall.teleport(4, 8); __mall.step(420); }) },
  disco: play("__mall.teleport(2, 18); __mall.step(30); __mall.step(1,['a']); __mall.step(34);"),
  dark: play("__mall.teleport(4, 19); __mall.car('C', 4); __mall.step(30); __mall.step(1,['a']); __mall.step(48);"),
  roofride: play("__mall.car('A', 3); __mall.teleport(4, 12.9); for (let i=0;i<20;i++) __mall.step(1,['right']); __mall.step(20);"),
  holding: play("g.visited.hotspy = true; __mall.enterStore('hotspy'); const s = g.store; s.guards = []; const f = g.stores.hotspy.fixtures.findIndex(v=>v.content.kind==='package'); const c = g.stores.hotspy.fixtures[f].cell; Object.assign(s.agent,{x:c[0]+0.5, z:c[1]+1.35, dir:'up'}); if (c[1] === 0) s.agent.z = 1.35; __mall.step(20); __mall.step(1,['b']); __mall.step(70);"),
  toys: play("g.visited.kgb = true; __mall.enterStore('kgb'); const s = g.store; Object.assign(s.agent,{x:2.5, z:5.5, dir:'up'}); __mall.step(20); __mall.step(1,['a']); __mall.step(50);"),
  fitting: play("g.visited.forever = true; __mall.enterStore('forever'); const s = g.store; Object.assign(s.agent,{x:1.5, z:1.35, dir:'up'}); g.rng.s = 3; g.player.powers.radar = true; __mall.step(5); for (let seed = 1; seed < 400; seed++) { const p = g.stores.forever.fixtures[1]; p.fittingRolled = false; p.opened = false; g.rng.s = seed; const n = s.guards.length; s.agent.search = {fixture:1, frames: 44, total:45, dir:'up'}; __mall.step(1); if (s.guards.length > n) break; } __mall.step(30);"),
  booth: play("g.visited.sambaddy = true; __mall.enterStore('sambaddy'); const s = g.store; s.guards = []; Object.assign(s.agent,{x:14.5, z:1.5, dir:'up'}); __mall.step(20); for (let i=0;i<14;i++) __mall.step(1,['up']); __mall.step(30);"),
  caveitem: play("__mall.enterStore('gamestonk'); __mall.step(240); for (let i=0;i<100;i++) __mall.step(1,['up']); __mall.step(30);"),
});
for (const id of ['forever','radio','crook','gamestonk','kgb','spenders','sambaddy','sharper','hotspy','footlock']) {
  scenes[`store-${id}`] = { url: '?debug=1&seed=7', run: async () => page.evaluate((s) => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.enterStore(s); __mall.step(40); __mall.step(30,['up']); }, id) };
}
scenes.search = { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.enterStore('forever'); __mall.game.visited.forever = true; const s = __mall.game.store; s.guards = []; Object.assign(s.agent, {x:1.5, z:0.9+0.4, dir:'up'}); __mall.step(20); __mall.step(1,['b']); __mall.step(24); }) };
scenes.cave = { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.enterStore('gamestonk'); __mall.step(110); }) };
scenes.caveoffer = { url: '?debug=1&seed=7', run: async () => page.evaluate(() => { __mall.realtime(false); __mall.start(); __mall.skipArrival(); __mall.enterStore('gamestonk'); __mall.step(230); }) };
for (let i = 0; i < 18; i++) scenes[`gallery-${i}`] = { url: '?gallery=1', run: async () => { await page.waitForTimeout(150); await page.evaluate((n) => { __gallery.show(n); __gallery.spinning = false; __gallery.yaw = 0.45; }, i); await page.waitForTimeout(500); } };

for (const [name, scene] of Object.entries(scenes)) {
  if (only.length && !only.some((o) => name === o || (o.endsWith('*') && name.startsWith(o.slice(0, -1))))) continue;
  const before = problems.length;
  await page.goto(server.url + scene.url, { waitUntil: 'load' });
  await page.waitForTimeout(120);
  await scene.run();
  await page.waitForTimeout(250);
  await page.screenshot(jpeg ? { path: `${out}/${name}.jpg`, type: 'jpeg', quality: 84 } : { path: `${out}/${name}.png` });
  for (const p of problems.slice(before)) console.log(name, p);
  console.log('shot', name);
}
await browser.close();
server.close();
