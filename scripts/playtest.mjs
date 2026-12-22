// End-to-end playtest of the production build in a real browser.
//
//   npm run build && npm run playtest
//
// Serves dist/ under a sub-path (as GitHub Pages does), plays through every screen
// with real key presses in Google Chrome, saves screenshots to playtest-output/
// and fails on any console error. The ?debug=1 context is only used to set up
// situations (e.g. standing next to a fixture) and to read the state back.
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const out = join(root, 'playtest-output');
const BASE = '/mall-action/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  if (!path.startsWith(BASE)) return res.writeHead(404).end('outside the sub-path');
  const file = normalize(join(dist, path.slice(BASE.length) || 'index.html'));
  try {
    if (!file.startsWith(dist)) throw new Error('escape');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((resolve) => server.listen(0, resolve));
const url = `http://localhost:${server.address().port}${BASE}`;

await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-angle=default', '--enable-webgl', '--ignore-gpu-blocklist'],
});
const context = await browser.newContext({ viewport: { width: 768, height: 720 } });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
page.on('requestfailed', (r) => errors.push('request failed: ' + r.url()));
page.on('response', (r) => r.status() >= 400 && errors.push(r.status() + ' ' + r.url()));

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (name) => page.screenshot({ path: join(out, name + '.png') });
async function tap(key, ms = 50) {
  await page.keyboard.down(key);
  await wait(ms);
  await page.keyboard.up(key);
  await wait(50);
}
const game = (fn, arg) => page.evaluate(fn, arg);
async function until(what, predicate, ms = 15000) {
  const end = Date.now() + ms;
  while (!(await game(predicate))) {
    if (Date.now() > end) throw new Error('timed out waiting for ' + what);
    await wait(50);
  }
  console.log('  ok  ' + what);
}
function check(what, ok) {
  if (!ok) throw new Error('failed: ' + what);
  console.log('  ok  ' + what);
}
/** Stand the agent somewhere in the mall. */
const teleport = (x, floor) => game(([x, floor]) => {
  const L = window.__mall.game.level;
  const y = [80, 128, 176, 224, 272, 320][floor];
  Object.assign(L.player, { x, floor, y, state: 'ground', car: null, roof: null, vx: 0, vy: 0, invuln: 90, safe: { floor, x } });
  L.cam.x = Math.max(0, Math.min(512, x - 128));
  L.cam.y = Math.max(0, Math.min(112, y - 140));
}, [x, floor]);

let failed = false;
try {
  // The real start: studio splash, then the title, by itself.
  await page.goto(url);
  await wait(400);
  await shot('01-splash');
  await wait(3600);
  await shot('02-title');

  await page.goto(url + '?seed=7&debug=1');
  await wait(400);
  await tap('Enter');
  await until('zip-line arrival', () => window.__mall.game.level?.arrival?.phase === 'zip');
  await wait(600);
  await shot('03-zipline');
  await until('selfie', () => window.__mall.game.level.arrival?.phase === 'selfie');
  await wait(900);
  await shot('04-selfie');
  await tap('x');
  await until('control after the selfie', () => window.__mall.game.level.arrival === null);

  // Elevator: walk to shaft A, ride down to 4F.
  await page.keyboard.down('ArrowRight');
  await until('aboard car A', () => window.__mall.game.level.player.car === 'A');
  await page.keyboard.up('ArrowRight');
  await page.keyboard.down('ArrowDown');
  await until('car moving', () => window.__mall.game.level.cars.A.moving);
  await wait(200);
  await shot('05-elevator');
  await page.keyboard.up('ArrowDown');
  await until('car stopped on a floor', () => !window.__mall.game.level.cars.A.moving);
  check('the car is level with a floor', await game(() => [128, 176, 224].includes(window.__mall.game.level.cars.A.y)));

  // Escalator 4F -> 3F.
  await teleport(152, 1);
  await tap('ArrowDown');
  await wait(400);
  await shot('06-escalator');
  await until('off the escalator on 3F', () => window.__mall.game.level.player.floor === 2 && window.__mall.game.level.player.state === 'ground');

  // Shoot a spy and a lamp.
  await game(() => window.__mall.game.level.spies.push({ id: 900, x: 180, floor: 4, dir: -1, state: 'walk', t: 0, age: 0, cool: 999, aimHigh: true, volleySeen: 0, goal: null, goalT: 0, slide: 0 }));
  await teleport(100, 4);
  await tap('ArrowRight', 20);
  await page.keyboard.down('ArrowDown');
  await tap('z');
  await page.keyboard.up('ArrowDown');
  await until('spy shot', () => window.__mall.game.run.score >= 100);
  await shot('07-spy');
  await teleport(300, 1);
  await tap('ArrowRight', 20);
  await tap('z');
  await until('lamp brought down', () => window.__mall.game.level.lamps.some((l) => l.floor === 1 && l.x === 340 && l.state !== 'hang'));
  await shot('08-lamp');

  // Into FOREVER 12, search, find the package, walk out.
  await teleport(48, 1);
  await tap('ArrowUp');
  await until('inside the store', () => window.__mall.game.scene === 'store' && !window.__mall.game.fade);
  await wait(400);
  await shot('09-store');
  await game(() => {
    const g = window.__mall.game;
    const f = g.level.rooms.forever12.fixtures.find((x) => x.content.type === 'package');
    Object.assign(g.store, { x: f.tx * 16 + 8, y: f.ty * 16 + 23, dir: 'up', invuln: 600, intro: 0 });
    f.type = 'primary';
    g.store.guards.forEach((guard) => (guard.stun = 900));
  });
  await tap('x');
  await wait(250);
  await shot('10-searching');
  await until('package found', () => window.__mall.game.level.packages === 1);
  await wait(300);
  await shot('11-package');
  await until('hands free', () => !window.__mall.game.store.hold);
  await game(() => Object.assign(window.__mall.game.store, { x: 128, y: 140 }));
  await page.keyboard.down('ArrowDown');
  await until('back in the mall', () => window.__mall.game.scene === 'mall' && !window.__mall.game.fade);
  await page.keyboard.up('ArrowDown');

  // Map and pause.
  await tap('Shift');
  check('map opens', await game(() => window.__mall.game.overlay === 'map'));
  await shot('12-map');
  await tap('Shift');
  await tap('Enter');
  check('pause opens', await game(() => window.__mall.game.overlay === 'pause'));
  await shot('13-pause');
  await tap('Enter');
  check('and closes', await game(() => window.__mall.game.overlay === null));

  // Level clear.
  await game(() => {
    const L = window.__mall.game.level;
    L.packages = 6;
    for (const id of ['forever12', 'radioshock', 'kgbtoys', 'sambaddy', 'hotspy', 'footlockpicker']) L.cleared[id] = true;
  });
  await teleport(96, 5);
  await tap('ArrowUp');
  await until('level clear', () => window.__mall.game.scene === 'clear' && !window.__mall.game.fade);
  await wait(3500);
  await shot('14-tally');
  await tap('Enter');
  await wait(800);
  await shot('15-newspaper');
  await tap('Enter');
  await wait(1500);
  await shot('16-post');
  await tap('Enter');
  await until('loop 2', () => window.__mall.game.scene === 'mall' && window.__mall.game.run.loop === 2);
  await until('loop 2 arrival over', () => window.__mall.game.level.arrival?.phase === 'selfie');
  await wait(400);
  await tap('x');
  await until('control again', () => window.__mall.game.level.arrival === null);

  // Lose the last life, continue, then run out of continues.
  const shoot = () => game(() => {
    const g = window.__mall.game;
    const p = g.level.player;
    p.invuln = 0;
    g.level.bullets.push({ x: p.x - 3, y: p.y - 13, vx: 2, vy: 0, owner: 'spy', volley: 0 });
  });
  await game(() => (window.__mall.game.run.lives = 1));
  await shoot();
  await until('continue screen', () => window.__mall.game.scene === 'continue');
  await wait(700);
  await shot('17-continue');
  await tap('Enter');
  await until('continued with 3 lives', () => window.__mall.game.scene === 'mall' && window.__mall.game.run.lives === 3);
  await game(() => Object.assign(window.__mall.game.run, { lives: 1, continues: 0 }));
  await shoot();
  await until('game over', () => window.__mall.game.scene === 'gameover');
  await wait(3200);
  await shot('18-closing');
  await until('final card', () => window.__mall.game.over?.phase === 'final');
  await wait(400);
  await shot('19-gameover');
  await until('back at the title', () => window.__mall.game.scene === 'title', 20000);

  // CRT toggle persists across visits.
  await tap('c');
  check('CRT off', await game(() => window.__mall.crt === false));
  await page.reload();
  await wait(400);
  check('CRT stays off after a reload', await game(() => window.__mall.crt === false));
  await tap('c');
  check('audio started after input', await game(() => window.__mall.audio === true));

  // Every sprite.
  await page.goto(url + '?gallery=1');
  await wait(600);
  await shot('20-gallery');

  check('no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''), errors.length === 0);
  console.log('\nPlaytest passed. Screenshots are in playtest-output/.');
} catch (error) {
  failed = true;
  console.error('\n' + error.message);
  if (errors.length) console.error('console:', errors);
  await shot('failure').catch(() => {});
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
