const eq = assert.equal,
  ok = assert.ok;
function fresh(seed = 5, sale = false) {
  let g = game(seed, true);
  g.sale = sale;
  start(g);
  scene(g, "play");
  return g;
}
function frames(g, n, h = "") {
  for (let i = 0; i < n; i++) tick(g, h);
}
function enter(g, id) {
  g.next = g.stores[id];
  transition(g);
  return g.room;
}

test("60Hz cap, printed letters, fallback, release identity, repeated taps", () => {
  let n = 0,
    run = fixed(() => n++);
  run(10);
  eq(n, 0);
  run(7);
  eq(n, 1);
  run(900);
  eq(n, 6);
  let p = input(),
    e = { code: "KeyY", key: "z" };
  eq(mapped(e), "A");
  eq(mapped({ code: "KeyZ", key: "y" }), "A");
  eq(mapped({ code: "KeyZ", key: "w" }), "U");
  for (let i = 0; i < 2; i++) {
    p.down(e);
    p.up({ ...e, key: "y" });
  }
  eq(p.poll()[1], "A");
  eq(p.poll()[1], "A");
  eq(p.poll()[0], "");
  eq(p.poll("B")[1], "B");
  eq(p.poll()[0], "");
});
test("palette and frames", () => {
  for (let [k, s] of Object.entries(sprites)) {
    eq(s.w, icons[k.slice(0, -1)] ? 8 : 16);
    eq(s.h, s.w === 8 ? 8 : /front|back|down/.test(k) ? 16 : 24);
    eq(s.pixels.length, s.w * s.h);
    ok(Math.max(...s.pixels) <= 3);
    ok(s.pixels.some(Boolean));
    ok(s.inks.every((i) => palette[i]));
  }
  for (let a of ["hero", "spy"])
    for (let pose of ["idle", "duck", "fire", "walk", "front", "back", "down"])
      ok(sprites[a + pose]);
  for (let k of goods) ok(sprites[k + "0"]);
  eq(alphabet.length, columns.length);
  eq(alphabet.length, mini.length);
});
test("seeded layouts, roles, Black Friday", () => {
  for (let n = 1; n < 100; n++) {
    let g = fresh(n, n % 2 === 0);
    eq(rand(g), rand(fresh(n, g.sale)));
    eq(g.stores.filter((s) => s.role === 1).length, 6);
    for (let s of g.stores.filter((s) => s.role)) {
      eq(
        s.fixtures.filter((f) => f.item === "package").length,
        +(s.role === 1),
      );
      ok(!solid(s, 128, 152));
      for (let f of s.fixtures) {
        ok(f.x >= 24 && f.x <= 232 && f.y >= 24 && f.y <= 152);
        eq([...s.decor, ...s.fixtures].filter((a) => near(a, f, 15)).length, 1);
        if (s.role === 2) ok(f.item !== "trap");
        if (g.sale) ok(typeof f.item === "number" || f.item === "package");
      }
    }
  }
});
test("splash and title secret", () => {
  let g = game();
  frames(g, 59);
  eq(Flickersoft.visible(59, 1), true);
  eq(Flickersoft.visible(59, 0), false);
  tick(g);
  ok(g.events.includes("jingle"));
  ok(Flickersoft.visible(60, 0));
  frames(g, 120);
  eq(g.mode, "title");
  for (let k of "UUUUDDLRLRBA") {
    tick(g, k);
    tick(g);
  }
  ok(g.sale);
  tick(g, "T");
  eq(g.mode, "arrival");
  frames(g, 270);
  eq(g.mode, "play");
});
test("jump, duck, glide, single ding and reachability", () => {
  let g = fresh();
  tick(g, "B");
  frames(g, 9);
  ok(g.p.y < -18 && g.p.y > -22);
  frames(g, 14);
  eq(g.p.y, 0);
  tick(g, "D");
  ok(g.p.duck);
  frames(g, 32, "R");
  tick(g, "D");
  frames(g, 46);
  eq(g.p.y, 47);
  tick(g);
  eq(g.p.y, 48);
  eq(g.events.filter((s) => s === "ding").length, 1);
  frames(g, 96, "D");
  eq(g.p.y, 144);
  tick(g, "D");
  ok(!g.events.includes("ding"));
  frames(g, 48, "U");
  eq(g.p.y, 96);
  frames(g, 48, "U");
  eq(g.p.y, 48);
  g.spawn = 999;
  g.enemies = [];
  g.bullets = [];
  frames(g, 227, "R");
  eq(g.p.x, 384);
  frames(g, 192, "D");
  eq(g.p.y, 240);
});
test("falls, roof, crushing, call pickup and occupancy", () => {
  for (let y of [48, 96]) {
    let g = fresh();
    g.cars[0].y = y;
    g.p.x = 144;
    frames(g, 20);
    if (y === 48) ok(g.p.roof);
    else ok(g.dead);
  }
  let g = fresh(),
    a = g.cars[0];
  g.p = { x: 144, y: 48, d: 1 };
  a.y = 30;
  a.to = 48;
  frames(g, 18, "A");
  ok(g.dead);
  g = fresh();
  g.p = { x: 144, y: 48, d: 1 };
  frames(g, 80);
  eq(g.p.ride, g.cars[0]);
  eq(g.dead, 0);
  g = fresh();
  g.p.x = 644;
  frames(g, 160);
  eq(g.cars[2].y, 0);
});
test("scoring, difficulty, armour and timed slots", () => {
  let g = fresh();
  score(g, 19999);
  score(g, 1);
  score(g, -1);
  score(g, 2);
  eq(g.lives, 4);
  let d = difficulty(g);
  g.loop = 20;
  ok(difficulty(g).speed > d.speed);
  eq(difficulty(g).shot, 60);
  for (let i of [0, 1, 2, 3, 4]) grant(g, i);
  eq(g.power.gun, 1);
  enter(g, 0);
  tick(g);
  eq(g.power.weapon, 1199);
  tick(g, "S");
  frames(g, 50);
  eq(g.power.speed, 1199);
  tick(g, "S");
  g.inv = 0;
  hurt(g);
  ok(!g.power.armor);
  g.inv = 0;
  hurt(g);
  ok(g.power.radar && !g.power.speed);
});
test("wet floor, walkers, cop and kiosk", () => {
  let g = fresh();
  g.time = 419;
  tick(g);
  ok(g.patch.x > 178);
  g.p = { x: g.patch.x, y: 192, d: 1 };
  tick(g);
  let x = g.p.x;
  tick(g, "L");
  eq(g.p.x, x + 1);
  g.score = 900;
  mallBlock(g, { x: g.walkers[0].x, y: 134 });
  eq(g.score, 700);
  g.p = { x: 410, y: 48, d: 1 };
  tick(g, "U");
  ok(g.hint);
  ok(g.kiosks[0].until > g.time);
  Object.assign(g.cop, { x: 415, y: 48, d: -1 });
  tick(g, "A");
  eq(g.score, 200);
  eq(g.freeze, 180);
});
test("spy delay, aim and seeded volley decisions", () => {
  let g = fresh();
  g.p = { x: 55, y: 48, d: 1 };
  spawn(g, { x: 99, y: 48 });
  let s = g.enemies[0];
  frames(g, 89);
  ok(!s.aim);
  tick(g);
  eq(s.aim, 30);
  frames(g, 29);
  eq(g.bullets.length, 0);
  tick(g);
  ok(g.bullets[0].enemy);
  let ducks = 0;
  for (let i = 0; i < 2000; i++) {
    s.duck = 0;
    s.delay = 150;
    s.volley = false;
    g.bullets = [{ x: 60, y: 33, vx: 4 }];
    spies(g);
    if (s.duck) ducks++;
  }
  ok(ducks > 150 && ducks < 250);
});
test("touch, auto face, single tap, cancellation, persistence", () => {
  let g = fresh(),
    s = enter(g, 0),
    f = s.fixtures.at(-1);
  g.p.x = f.x - 16;
  g.p.y = f.y + 9;
  tick(g, "B");
  eq(g.p.d, 1);
  tick(g, "L");
  eq(g.search, null);
  tick(g, "B");
  frames(g, 44);
  ok(f.open);
  transition(g);
  enter(g, 0);
  ok(g.room.fixtures.at(-1).open);
});
test("gift, spy, toys and music booth", () => {
  let g = fresh();
  enter(g, 3);
  ok(g.gift);
  frames(g, 151);
  g.p.y = 88;
  tick(g);
  eq(g.score, 1);
  eq(g.inventory.length, 1);
  enter(g, 3);
  ok(!g.gift);
  let f = enter(g, 0).fixtures[0];
  g.seed = 1;
  resolveSearch(g, f);
  ok(f.peek && !f.open);
  eq(g.enemies.length, 3);
  f = enter(g, 4).fixtures[0];
  roomBlock(g, { x: f.x, y: f.y, vx: 4, vy: 0 });
  eq(g.toys.length, 3);
  enter(g, 7);
  g.p.y = 72;
  tick(g);
  ok(g.side);
});
test("exit once, next loop and continues", () => {
  let g = fresh();
  Object.assign(g.p, wagon);
  tick(g, "U");
  eq(g.mode, "play");
  tick(g);
  g.packages = 6;
  tick(g, "U");
  eq(g.mode, "clear");
  let x = g.score;
  frames(g, 50, "U");
  eq(g.score, x);
  for (let i = 0; i < 3; i++) {
    tick(g, "T");
    tick(g);
  }
  eq(g.loop, 2);
  frames(g, 270);
  for (let i = 3; i >= 0; i--) {
    g.lives = 1;
    hurt(g, true);
    frames(g, 50);
    eq(g.mode, i ? "continue" : "over");
    if (i) {
      tick(g, "T");
      eq(g.lives, 3);
      eq(g.continues, i - 1);
      eq(g.score, x);
    }
  }
});
test("all copy fits", () => {
  for (let s of [...copy.lines.flat(), ...copy.last, ...copy.lift])
    ok(s.length <= 28, s);
  for (let a of copy.posts) {
    eq(a.length, 3);
    for (let s of a) ok(s.length <= 21, s);
  }
  for (let s of copy.news) ok(wrap(s, 26).every((l) => l.length <= 26));
  for (let s of copy.pa) ok(wrap(s, 38).length <= 3);
  for (let s of names) ok(s.length * 4 <= 78);
});
test("seed 818, full keyboard route from title to loop two", () => {
  let g = game(818, true);
  function go(k, until, n = 850) {
    for (let i = 0; i < n; i++) {
      if (until()) return;
      tick(g, k);
    }
    assert.fail(
      JSON.stringify({
        k,
        until: String(until),
        p: g.p,
        store: g.room?.id,
        mode: g.mode,
        lives: g.lives,
        time: g.time,
        msg: g.msg,
        packages: g.packages,
      }),
    );
  }
  function walk(x) {
    go(g.p.x < x ? "R" : "L", () => abs(g.p.x - x) < 2 && !g.p.slide);
  }
  function lift(y) {
    walk(144);
    go("D", () => g.p.y === y);
  }
  function shop(id) {
    if (id === 11) go("LA", () => abs(g.p.x - 224) < 5);
    else if (id === 9) go("RA", () => abs(g.p.x - 470) < 5);
    else walk(g.stores[id].x);
    tick(g);
    tick(g, "U");
    go("", () => g.room?.id === id && !g.fade);
    let f = g.room.fixtures.find((f) => f.item === "package");
    if (abs(f.x - g.p.x) > 16) walk(f.x);
    go("U", () => touching(g) === f);
    tick(g, "B");
    go("", () => f.open && !g.hold);
    go("D", () => g.p.y >= 152);
    walk(128);
    go("D", () => !!g.fade);
    go("", () => !g.room && !g.fade);
  }
  tick(g, "T");
  go("", () => g.mode === "play");
  lift(48);
  shop(0);
  shop(1);
  lift(96);
  shop(4);
  lift(144);
  shop(7);
  shop(9);
  walk(280);
  tick(g, "D");
  go("", () => g.p.y === 192);
  shop(11);
  walk(384);
  go("D", () => g.p.y === 240);
  walk(500);
  tick(g, "U");
  eq(g.mode, "clear");
  go("", () => g.loop === 2);
  eq(g.lives, 3);
});
test("alarm, PA, booth, fountain cooldown, lamp and disco", () => {
  let g = fresh();
  g.time = 3599;
  tick(g);
  let prior = g.pa;
  g.time = 7199;
  tick(g);
  ok(g.pa !== prior);
  g.time = 8999;
  tick(g);
  ok(g.alarm);
  Object.assign(g.p, booth);
  tick(g, "U");
  ok(g.hidden);
  tick(g, "R");
  ok(!g.hidden);
  eq(g.inventory[0], "PHOTO STRIP");
  let b = { x: 580, y: 85, vx: 4 };
  ok(mallBlock(g, b));
  ok(g.loot.length >= 3 && g.loot.length <= 5);
  eq(mallBlock(g, b), false);
  for (let y of [48, 144]) {
    ok(mallBlock(g, { x: 174, y: y - 15, vx: 4 }));
    let l = g.lamps.find((l) => l.x === 174 && l.y === y);
    for (let i = 0; i < 18; i++) lights(g);
    if (y === 48) ok(l.broken && l.dark > g.time);
    else ok(l.x > 174 && !l.broken);
  }
});
test("bot damage, trap, food, spread and rapid caps", () => {
  let g = fresh(),
    s = enter(g, 8),
    bot = g.enemies[0];
  for (let i = 0; i < 3; i++) {
    g.bullets = [{ x: bot.x - 4, y: bot.y, vx: 4, vy: 0, age: 0 }];
    combat(g);
    eq(bot.hp, 2 - i);
  }
  ok(bot.dead);
  let f = s.fixtures[0];
  f.item = "trap";
  resolveSearch(g, f);
  eq(g.freeze, 60);
  grant(g, 6);
  eq(g.power.food, 360);
  grant(g, 7);
  eq(g.power.speed, 720);
  grant(g, 8);
  ok(g.power.armor);
  grant(g, 1);
  fire(g, g.p);
  eq(g.bullets.length, 3);
  grant(g, 0);
  for (let i = 0; i < 5; i++) {
    g.cd = 0;
    fire(g, g.p);
  }
  eq(g.bullets.length, 4);
});
test("escalator return, roof crush, spy crush, auto call and timeout", () => {
  let g = fresh();
  Object.assign(g.p, { x: 328, y: 96 });
  tick(g, "U");
  frames(g, 48);
  eq(g.p.y, 48);
  eq(g.p.x, 280);
  g = fresh();
  let c = g.cars[2];
  c.y = 48;
  c.to = 0;
  g.p.roof = c;
  g.p.x = c.x;
  frames(g, 18);
  ok(g.dead);
  g = fresh();
  c = g.cars[0];
  c.y = 47;
  c.to = 48;
  spawn(g, { x: 144, y: 48 });
  tick(g);
  eq(g.score, 300);
  g = fresh();
  g.p.x = 124;
  c = g.cars[0];
  c.y = 48;
  tick(g, "D");
  frames(g, 47);
  eq(g.p.ride, c);
  g.lives = 1;
  hurt(g, true);
  frames(g, 590);
  eq(g.mode, "over");
});
test("status text and glyph coverage", () => {
  for (let s of Object.values(labels)) ok(s.length <= 40);
  for (let line of [
    ...Object.values(labels),
    ...copy.posts.flat(),
    ...copy.lines.flat(),
    ...copy.last,
    ...copy.pa,
    ...copy.news,
    ...copy.lift,
    ...names,
    ...jokes,
    ...powers,
  ])
    for (let c of line) ok(c === " " || alphabet.includes(c), c);
});
