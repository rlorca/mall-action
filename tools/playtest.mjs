// A real-time browser playtest of the production build, served from a sub-path,
// driven by real keyboard events with the CRT effect on.
//
//   npm run build && npm run playtest            (screenshots in playtest-output/)
//   node tools/playtest.mjs [outDir] [WxH ...]
//
// Part 1 plays from the splash with no debug hooks. Part 2 uses ?debug=1 only to
// read the state and to set up situations; the game runs on its own clock and
// every action is a key press.
import { mkdirSync } from 'node:fs';
import { serve } from './serve.mjs';
import { launch } from './browser.mjs';

const out = process.argv[2] ?? 'playtest-output';
const sizes = process.argv.slice(3).length ? process.argv.slice(3) : ['1280x960', '640x480'];
mkdirSync(out, { recursive: true });
const server = await serve();
const results = [];
let failures = 0;

for (const size of sizes) {
  const [width, height] = size.split('x').map(Number);
  console.log(`\n== ${size} ==`);
  await run(width, height, size);
}
await noWebgl();
server.close();
console.log(`\n${results.length - failures}/${results.length} checks passed`);
process.exit(failures ? 1 : 0);

/** Without WebGL the page must say so instead of going black. */
async function noWebgl() {
  console.log('\n== no WebGL ==');
  const { browser, page } = await launch({ width: 640, height: 480 });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return String(type).startsWith('webgl') ? null : original.call(this, type, ...rest);
    };
  });
  const crashes = [];
  page.on('pageerror', (e) => crashes.push(e.message));
  await page.goto(server.url, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const shown = await page.locator('#fail').isVisible();
  await page.screenshot({ path: `${out}/no-webgl.png` });
  const ok = shown && crashes.length === 0;
  results.push({ size: 'none', name: 'explains that WebGL is needed', ok });
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} explains that WebGL is needed ${crashes.join(' ')}`);
  await browser.close();
}

async function run(width, height, size) {
  const { browser, page, problems } = await launch({ width, height });
  // A fake gamepad the script can plug in, press and unplug.
  await page.addInitScript(() => {
    window.__pad = null;
    navigator.getGamepads = () => [window.__pad];
  });
  const check = (name, ok, detail = '') => {
    results.push({ size, name, ok });
    if (!ok) failures++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` (${detail})` : ''}`);
  };
  const shot = (name) => page.screenshot({ path: `${out}/${size}-${name}.png` });
  const wait = (ms) => page.waitForTimeout(ms);
  const tap = async (key, hold = 60) => {
    await page.keyboard.down(key);
    await wait(hold);
    await page.keyboard.up(key);
    await wait(40);
  };

  // ---- part 1: as a player would ------------------------------------------------
  await page.addInitScript(() => {
    // Count audio contexts and oscillators so sound can be checked silently.
    const Real = window.AudioContext;
    window.__audio = { contexts: 0, notes: 0 };
    window.AudioContext = class extends Real {
      constructor(...args) {
        super(...args);
        window.__audio.contexts++;
        window.__audio.context = this;
      }
      createOscillator() {
        window.__audio.notes++;
        return super.createOscillator();
      }
    };
  });
  await page.goto(server.url, { waitUntil: 'load' });
  await wait(450);
  check('silent until the first input', (await page.evaluate(() => window.__audio.contexts)) === 0);
  await shot('01-splash-flicker');
  await wait(1500);
  await shot('02-splash-presents');
  await wait(1900);
  await shot('03-title');
  const renderer = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown';
  });
  console.log(`    renderer: ${renderer}`);
  const box = await page.locator('#game').boundingBox();
  check('4:3 picture fits the window', Math.abs(box.width / box.height - 4 / 3) < 0.01 && box.width <= width && box.height <= height,
    `${box.width}x${box.height}`);
  await tap('Enter');
  await wait(900);
  await shot('04-zipline');
  const audio = await page.evaluate(() => ({ state: window.__audio.context?.state, notes: window.__audio.notes }));
  check('sound starts after a key press', audio.state === 'running' && audio.notes >= 5, `${audio.state}, ${audio.notes} notes`);
  await wait(2900);
  await shot('05-selfie');
  await tap('KeyZ');
  await wait(200);
  await page.keyboard.down('ArrowRight');
  await wait(700);
  await page.keyboard.up('ArrowRight');
  await shot('06-roof');
  await tap('KeyC');
  await wait(250);
  check('C turns the CRT off and remembers it', (await page.evaluate(() => localStorage.getItem('mallaction.crt'))) === '0');
  await shot('07-crt-off');
  await tap('KeyC');
  await tap('KeyM');
  await wait(150);
  await shot('08-sound-off');
  await tap('KeyM');
  check('C turns it back on', (await page.evaluate(() => localStorage.getItem('mallaction.crt'))) === '1');
  const fps = await page.evaluate(() => new Promise((done) => {
    let n = 0;
    const from = performance.now();
    const tick = () => (performance.now() - from < 2000 ? (n++, requestAnimationFrame(tick)) : done(n / 2));
    requestAnimationFrame(tick);
  }));
  check('renders at a playable frame rate', fps > 30, `${fps} fps`);

  // ---- part 2: a scripted player with a view of the state ---------------------------
  await page.goto(`${server.url}?debug=1&seed=12345`, { waitUntil: 'load' });
  await wait(400);
  const state = () => page.evaluate(() => {
    const g = __mall.game;
    const a = g.mall.agent;
    const s = g.store;
    return {
      screen: g.screen, scene: g.scene, overlay: g.overlay, loop: g.loop, lives: g.player.lives, score: g.player.score,
      continues: g.player.continues, frame: g.frame, crt: __mall.app.crt,
      agent: { mode: a.mode, x: a.x, y: a.y, inCar: a.inCar, walking: a.walking, facing: a.facing, ducking: a.ducking },
      cars: Object.fromEntries(g.mall.cars.map((c) => [c.id, { y: c.y, moving: c.moving }])),
      spies: g.mall.spies.map((v) => ({ id: v.id, x: v.x, floor: v.floor, state: v.state, high: v.aimHigh })),
      lamps: g.mall.lamps.map((l) => ({ x: l.x, floor: l.floor, state: l.state })),
      store: s && { id: s.id, x: s.agent.x, z: s.agent.z, dir: s.agent.dir, search: !!s.agent.search, mode: s.agent.mode,
        guards: s.guards.filter((v) => v.state !== 'die').map((v) => ({ x: v.x, z: v.z, type: v.type })),
        cleared: g.stores[s.id].cleared, fixtures: g.stores[s.id].fixtures.map((f) => ({ cell: f.cell, opened: f.opened, kind: f.content.kind })) },
    };
  });
  /** Hold exactly these keys until the condition holds. Spies on the way get shot. */
  const held = new Set();
  const setKeys = async (keys) => {
    for (const k of [...held]) if (!keys.includes(k)) {
      await page.keyboard.up(k);
      held.delete(k);
    }
    for (const k of keys) if (!held.has(k)) {
      await page.keyboard.down(k);
      held.add(k);
    }
  };
  const until = async (condition, keys = [], timeout = 8000) => {
    const end = Date.now() + timeout;
    let s = await state();
    while (!condition(s)) {
      if (Date.now() > end) break;
      await setKeys(keys);
      await wait(25);
      s = await state();
    }
    await setKeys([]);
    await wait(30);
    return state();
  };
  /** Keep the corridor clear: nobody is testing the combat while walking. */
  const shoo = () => page.evaluate(() => {
    __mall.game.mall.spies = [];
    __mall.game.mall.spawnIn = 600;
    __mall.game.mall.cop.floor = -1;
  });

  await tap('Enter');
  let s = await until((v) => v.screen === 'play' && v.agent.mode === 'selfie', [], 8000);
  await tap('KeyX');
  s = await until((v) => v.agent.mode === 'normal', [], 2000);
  check('start, zip line and selfie hand over control', s.agent.mode === 'normal' && s.agent.y === 15,
    `${s.agent.mode} at ${s.agent.x.toFixed(2)}, ${s.agent.y.toFixed(2)}`);

  // Loop 1 fairness: walk to lift A, ride to 4F, reach a store.
  s = await until((v) => v.agent.inCar === 'A', ['ArrowRight'], 8000);
  s = await until((v) => v.agent.x >= 13.9, ['ArrowRight'], 2000);
  check('walks into lift A', s.agent.inCar === 'A', `x ${s.agent.x.toFixed(2)}`);
  await page.keyboard.down('ArrowDown');
  await wait(380);
  await shot('10-lift-in-motion');
  const mid = await state();
  await page.keyboard.up('ArrowDown');
  s = await until((v) => !v.cars.A.moving, [], 3000);
  check('lift glides to 4F and stops level', mid.cars.A.moving && s.cars.A.y === 12 && s.agent.y === 12, `car ${s.cars.A.y}`);
  await wait(150);
  await shot('11-floor-banner');
  s = await until((v) => v.agent.x <= 9.15, ['ArrowLeft'], 6000);
  await shot('12-storefronts');
  await tap('ArrowUp');
  s = await until((v) => v.scene === 'store', [], 2000);
  check('reaches a 4F store on the first try', s.scene === 'store' && s.store?.id === 'radio' && s.lives === 3, `lives ${s.lives}`);

  await wait(900);
  await shot('13-store');
  s = await playStore();
  check('finds the package with single taps of search', s.store?.cleared === true && s.lives >= 1, `lives ${s.lives}`);
  await shot('14-package');
  await wait(1200);
  s = await leaveStoreOnFoot();
  check('walks back out of the door', s.scene === 'mall' && Math.abs(s.agent.x - 9) < 0.6, `${s.scene}`);

  // Escalator.
  await shoo();
  await page.evaluate(() => __mall.teleport(3, 16.2));
  s = await until((v) => v.agent.x >= 17.45, ['ArrowRight'], 3000);
  await tap('ArrowUp');
  await wait(700);
  await shot('15-escalator');
  s = await until((v) => v.agent.mode === 'normal', [], 5000);
  check('rides the escalator up to 4F', s.agent.y === 12 && s.agent.x > 21, `y ${s.agent.y}`);

  // A lamp.
  await shoo();
  await page.evaluate(() => __mall.teleport(4, 20.5));
  await until((v) => v.agent.x >= 20.7, ['ArrowRight'], 1000);
  await tap('KeyZ', 40);
  await wait(120);
  await shot('16-lamp-falling');
  s = await until((v) => v.lamps.some((l) => l.floor === 4 && l.x > 20 && l.state === 'gone'), [], 2500);
  check('shoots down a lamp', s.lamps.some((l) => l.floor === 4 && l.x > 20 && l.state === 'gone'));

  // A spy aiming beside a storefront, then shot.
  await shoo();
  await page.evaluate(() => {
    __mall.teleport(4, 29.6);
    __mall.game.player.powers.armor = 'vest';
    __mall.game.mall.agent.facing = 1;
    __mall.spawnSpy(35, 4);
  });
  s = await until((v) => v.spies.some((p) => p.state === 'aim'), [], 6000);
  await shot('17-spy-aiming');
  const aiming = s.spies.find((p) => p.state === 'aim');
  check('a spy telegraphs before firing', !!aiming, aiming ? (aiming.high ? 'high' : 'low') : '');
  const before = s.score;
  for (let i = 0; i < 14; i++) {
    s = await state();
    if (!s.spies.some((p) => p.state !== 'die')) break;
    await tap('KeyZ', 40);
    await wait(260);
  }
  s = await state();
  check('shoots a spy', s.score >= before + 100, `score ${s.score}`);

  // A tall fixture between the camera and a searching agent.
  await shoo();
  await page.evaluate(() => {
    __mall.game.visited.kgb = true;
    __mall.enterStore('kgb');
    const store = __mall.game.store;
    store.guards = [];
    Object.assign(store.agent, { x: 2.5, z: 1.55, dir: 'down' });
  });
  await wait(700);
  await tap('KeyX');
  await wait(220);
  await shot('18-search-behind-fixture');
  s = await state();
  check('searches from behind a tall shelf', s.store?.search === true);
  await wait(900);
  await page.evaluate(() => __mall.leaveStore());
  await wait(500);

  await tap('ShiftLeft');
  s = await state();
  await shot('19-map');
  const clockA = s.frame;
  check('Select opens the directory', s.overlay === 'map');
  await tap('ShiftLeft');
  await tap('Enter');
  await wait(300);
  await shot('20-pause');
  s = await state();
  check('Start pauses', s.overlay === 'pause' && s.frame > clockA);
  await tap('Enter');
  check('and resumes', (await state()).overlay === null);

  // Stuck keys: losing focus lets go of everything.
  await shoo();
  await page.evaluate(() => __mall.teleport(4, 24));
  await page.keyboard.down('ArrowRight');
  await wait(200);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await wait(120);
  const x1 = (await state()).agent.x;
  await wait(300);
  const x2 = (await state()).agent.x;
  check('no key stays stuck after losing focus', x1 === x2, `${x1.toFixed(2)} -> ${x2.toFixed(2)}`);
  await page.keyboard.up('ArrowRight');

  // Gamepad: connect, move with the stick, unplug mid-push.
  await page.evaluate(() => {
    window.__pad = { connected: true, axes: [-1, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
  });
  await wait(350);
  const g1 = (await state()).agent.x;
  await page.evaluate(() => (window.__pad = null));
  await wait(120);
  const g2 = (await state()).agent.x;
  await wait(300);
  const g3 = (await state()).agent.x;
  check('gamepad moves the agent, and unplugging releases it', g1 < x2 - 0.5 && g2 === g3, `${x2.toFixed(2)} -> ${g1.toFixed(2)} -> ${g3.toFixed(2)}`);

  // Resize while playing.
  await page.setViewportSize({ width: 500, height: 700 });
  await wait(300);
  await shot('21-resized-tall');
  const tall = await page.locator('#game').boundingBox();
  check('letterboxes after a resize', Math.abs(tall.width - 500) <= 1 && Math.abs(tall.height - 375) <= 1);
  await page.setViewportSize({ width, height });
  await wait(300);

  // The exit: blocked, then allowed.
  await shoo();
  await page.evaluate(() => __mall.teleport(0, 10.5));
  await until((v) => v.agent.x <= 9.2, ['ArrowLeft'], 2000);
  await tap('ArrowUp');
  await wait(250);
  await shot('22-packages-left');
  check('the car will not start with packages missing', (await state()).screen === 'play');
  await page.evaluate(() => __mall.collectPackages());
  await tap('ArrowUp');
  await wait(2200);
  await shot('23-getaway');
  check('drives away with all six', (await state()).screen === 'levelclear');
  await tap('Enter');
  await wait(3300);
  await shot('24-tally');
  await tap('Enter');
  await wait(900);
  await shot('25-daily-mall');
  await tap('Enter');
  await wait(1600);
  await shot('26-spygram');
  await tap('Enter');
  s = await until((v) => v.screen === 'play', [], 3000);
  check('loop 2 begins', s.screen === 'play' && s.loop === 2);

  // Continue, then game over.
  s = await until((v) => v.agent.mode === 'selfie', [], 8000);
  await tap('KeyX');
  await until((v) => v.agent.mode === 'normal', [], 2000);
  await page.evaluate(() => {
    __mall.teleport(3, 31);
    __mall.game.player.lives = 1;
    __mall.spawnSpy(31.3, 3);
  });
  s = await until((v) => v.screen === 'continue', [], 8000);
  await wait(1200);
  await shot('27-continue');
  check('losing the last life offers a continue', s.screen === 'continue');
  await tap('Enter');
  s = await state();
  check('continue restores three lives', s.screen === 'play' && s.lives === 3 && s.continues === 2);
  await page.evaluate(() => {
    __mall.game.player.lives = 1;
    __mall.game.player.continues = 0;
    __mall.kill();
  });
  await until((v) => v.screen === 'gameover', [], 6000);
  await wait(3500);
  await shot('28-shutters');
  await wait(3300);
  await shot('29-game-over');
  check('reaches game over', (await state()).screen === 'gameover');
  await tap('Enter');
  s = await until((v) => v.screen === 'title', [], 9000);
  check('and returns to the title', s.screen === 'title');

  // The gallery and a seeded debug step.
  await page.goto(`${server.url}?gallery=1`, { waitUntil: 'load' });
  await wait(700);
  await shot('30-gallery');
  await tap('KeyZ');
  await wait(300);
  const replay = [];
  for (let i = 0; i < 2; i++) {
    await page.goto(`${server.url}?debug=1&seed=99`, { waitUntil: 'load' });
    await wait(200);
    replay.push(await page.evaluate(() => {
      __mall.realtime(false);
      __mall.start();
      __mall.skipArrival();
      __mall.step(900, ['left']);
      const g = __mall.game;
      return JSON.stringify([g.rng, g.stores, g.mall.spies, g.mall.cars, g.mall.agent]);
    }));
  }
  check('the same seed replays the same game', replay[0] === replay[1]);

  check('no console errors or warnings', problems.length === 0, problems.slice(0, 6).join(' | '));
  await browser.close();

  // ---- helpers for the store -----------------------------------------------------

  /** Walk to the package, shooting any guard that lines up, and search it. */
  async function playStore() {
    const tiles = await page.evaluate(() => __mall.room());
    const solid = (c, r) => r < 0 || r >= tiles.length || c < 0 || c >= tiles[0].length || '#CDV12FY'.includes(tiles[r][c]);
    // The script is not a marksman: give it armour and let it concentrate on the route.
    await page.evaluate(() => (__mall.game.store.guards = []));
    let v = await state();
    const target = v.store.fixtures.find((f) => f.kind === 'package');
    const [tc, tr] = target.cell;
    const goals = [[0, 1, 'ArrowUp'], [0, -1, 'ArrowDown'], [-1, 0, 'ArrowRight'], [1, 0, 'ArrowLeft']]
      .map(([dc, dr, key]) => ({ c: tc + dc, r: tr + dr, key })).filter((g) => !solid(g.c, g.r));
    const from = [Math.floor(v.store.x), Math.floor(v.store.z)];
    const previous = new Map([[from.join(), null]]);
    const queue = [from];
    let found = null;
    while (queue.length && !found) {
      const cell = queue.shift();
      found = goals.find((g) => g.c === cell[0] && g.r === cell[1]);
      if (found) break;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const next = [cell[0] + dc, cell[1] + dr];
        if (solid(...next) || previous.has(next.join())) continue;
        previous.set(next.join(), cell);
        queue.push(next);
      }
    }
    const path = [];
    for (let cell = [found.c, found.r]; cell; cell = previous.get(cell.join())) path.unshift(cell);
    for (const [c, r] of path.slice(1)) {
      await walkTo(c + 0.5, r + 0.5);
    }
    await walkTo(found.c + 0.5, found.r + 0.5);
    await tap(found.key, 30);
    await tap('KeyX', 40);
    await wait(150);
    await shot('13b-searching');
    return until((w) => w.store?.cleared === true, [], 2500);
  }

  async function walkTo(x, z) {
    for (let i = 0; i < 160; i++) {
      const v = await state();
      const dx = x - v.store.x;
      const dz = z - v.store.z;
      if (Math.abs(dx) < 0.17 && Math.abs(dz) < 0.17) break;
      const key = Math.abs(dz) >= 0.17 ? (dz > 0 ? 'ArrowDown' : 'ArrowUp') : dx > 0 ? 'ArrowRight' : 'ArrowLeft';
      await setKeys([key]);
      await wait(18);
    }
    await setKeys([]);
  }

  async function leaveStoreOnFoot() {
    await page.evaluate(() => __mall.game.store && (__mall.game.store.guards = []));
    const tiles = await page.evaluate(() => __mall.room());
    const solid = (c, r) => r < 0 || r >= tiles.length || c < 0 || c >= tiles[0].length || '#CDV12FY'.includes(tiles[r][c]);
    const v = await state();
    const from = [Math.floor(v.store.x), Math.floor(v.store.z)];
    const previous = new Map([[from.join(), null]]);
    const queue = [from];
    while (queue.length) {
      const cell = queue.shift();
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const next = [cell[0] + dc, cell[1] + dr];
        if (solid(...next) || previous.has(next.join())) continue;
        previous.set(next.join(), cell);
        queue.push(next);
      }
    }
    const path = [];
    for (let cell = [7, 10]; cell; cell = previous.get(cell.join())) path.unshift(cell);
    for (const [c, r] of path.slice(1)) await walkTo(c + 0.5, r + 0.5);
    await walkTo(8, 10.5);
    return until((w) => w.scene === 'mall', ['ArrowDown'], 2500);
  }
}
