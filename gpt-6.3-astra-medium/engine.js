// Coordinates are feet in mall space, centres in rooms. One tick = 1/60 second.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  abs = Math.abs,
  sign = Math.sign;
function rand(g) {
  g.seed = (Math.imul(g.seed, 1664525) + 1013904223) >>> 0;
  return g.seed / 4294967296;
}
const pick = (g, a) => a[Math.floor(rand(g) * a.length)],
  near = (a, b, r = 10) => abs(a.x - b.x) <= r && abs(a.y - b.y) <= r;
const sound = (g, s) => g.events.push(s);
function say(g, msg, s = "tick", time = 95) {
  Object.assign(g, { msg, banner: time });
  sound(g, s);
}
function pop(g, a, text, time = 40) {
  g.fx.push({ x: a.x, y: a.y, text, time });
}
function score(g, n, a) {
  g.score = Math.max(0, g.score + n);
  if (a) pop(g, a, (n > 0 ? "+" : "") + n);
  if (g.score >= 20000 && !g.extra) {
    g.extra = true;
    g.lives++;
    sound(g, "get");
  }
  g.high = Math.max(g.high, g.score);
}
function grant(g, i) {
  let p = g.power;
  if (i < 2) Object.assign(p, { gun: i, weapon: 1200 });
  if (i === 2 || i === 8) p.armor = true;
  if (i === 3 || i === 7)
    Object.assign(p, { shoe: i, speed: i === 3 ? 1200 : 720 });
  if (i === 4) p.radar = true;
  if (i === 5) g.lives++;
  if (i === 6) p.food = 360;
  score(g, 50, g.p);
  say(g, powers[i], "get");
  g.hold = 32;
  g.inv = Math.max(g.inv || 0, 40);
  g.item = i;
}
function difficulty(g) {
  let n = g.loop - 1;
  return {
    cap: g.sale ? 8 : 4,
    speed: Math.min(1.85, 1 + n * 0.1) * (g.alarm ? 1.25 : 1),
    shot: Math.max(60, Math.round(150 * 0.85 ** n)),
    spawn: Math.round(
      Math.max(90, 300 * 0.85 ** n) / (g.sale ? 2 : 1) / (g.alarm ? 1.4 : 1),
    ),
    alarm: Math.max(3600, 9000 - n * 1200),
  };
}
function scene(g, mode) {
  g.mode = mode;
  g.t = 0;
}
function game(seed = 1, debug = false) {
  return {
    seed,
    mode: debug ? "title" : "splash",
    events: [],
    high: 0,
    t: 0,
    clock: 0,
    prev: "",
    code: "",
  };
}
function start(g, next = false) {
  if (!next)
    Object.assign(g, {
      score: 0,
      lives: 3,
      continues: 3,
      extra: false,
      loop: 0,
      visits: [],
      inventory: [],
    });
  g.loop++;
  Object.assign(g, {
    mode: "arrival",
    inv: 0,
    panel: 0,
    t: 0,
    time: 0,
    alarm: false,
    overlay: null,
    p: { x: 112, y: 0, d: 1, dy: 0 },
    safe: { x: 112, y: 0 },
    power: {},
    bullets: [],
    enemies: [],
    fx: [],
    loot: [],
    room: null,
    packages: 0,
    banner: 0,
    freeze: 0,
    hidden: 0,
    dead: 0,
    hold: 0,
    shake: 0,
    strip: 0,
    fade: 0,
    cd: 0,
    post: pick(g, copy.posts.slice(0, 10)),
    wait: 0,
    patch: null,
    search: null,
    side: false,
  });
  setupRooms(g);
  setupMall(g);
}
function hurt(g, fatal = false) {
  if (g.dead || g.mode !== "play") return;
  if (!fatal) {
    if (g.inv || g.power.food) return;
    if (g.power.armor) {
      g.power.armor = false;
      g.inv = 80;
      sound(g, "hurt");
      return;
    }
  }
  g.dead = 50;
  g.hidden = 0;
  g.lives--;
  g.power = { radar: g.power.radar };
  g.freeze = g.hold = 0;
  g.search = null;
  sound(g, "death");
}
function revive(g) {
  g.p = { ...g.safe, d: 1, dy: 0 };
  g.inv = 120;
  g.bullets = [];
  g.enemies = [];
  g.spawn = 180;
  g.dead = g.freeze = g.hidden = 0;
  scene(g, "play");
}
function kill(g, e, n = 100) {
  if (e.dead) return;
  e.dead = 24;
  score(g, n, e);
  sound(g, "crush");
  if (!e.bot && rand(g) < 0.35) pop(g, e, pick(g, copy.last), 65);
  if (rand(g) < 0.05)
    g.loot.push({
      ...e,
      item: pick(g, rand(g) < 0.5 ? [6, 7, 8] : [0, 1, 2, 3, 4, 5]),
      ttl: 540,
    });
}
function fire(g, a, enemy = false) {
  let room = g.room,
    p = g.power,
    rapid = p.weapon && p.gun === 0,
    spread = p.weapon && p.gun === 1;
  if (!enemy) {
    if (
      g.cd ||
      g.bullets.filter((b) => !b.enemy).length >= (rapid ? 4 : spread ? 3 : 2)
    )
      return;
    g.cd = rapid ? 6 : 15;
    g.search = null;
    a.fire = 10;
  }
  let speed = enemy ? 2 : 4;
  for (let angle of !enemy && spread ? [-1, 0, 1] : [0])
    g.bullets.push({
      enemy,
      x: a.x,
      y: a.y - (room ? 0 : a.duck || a.low ? 5 : 15),
      vx: a.d * speed + (a.dy ? angle : 0),
      vy: (a.dy || 0) * speed + (a.d ? angle : 0),
      age: 0,
    });
  sound(g, enemy ? "enemy" : "shot");
}
function combat(g) {
  let p = g.p;
  for (let e of g.enemies) {
    if (e.dead) {
      e.dead--;
      if (!e.dead) e.gone = true;
      continue;
    }
    if (!g.hidden && !p.stairs && near(p, e, 11) && !e.stun) {
      if (g.power.food || p.kick) kill(g, e, p.slide ? 300 : 100);
      else hurt(g);
    }
  }
  g.enemies = g.enemies.filter((e) => !e.gone);
  g.bullets = g.bullets.filter((b) => {
    b.x += b.vx;
    b.y += b.vy;
    if (++b.age > 100 || abs(p.x - b.x) > 260) return false;
    if (g.room ? roomBlock(g, b) : mallBlock(g, b)) return false;
    for (let a of b.enemy ? [p] : g.enemies) {
      if (a.dead || a.stairs || (a.ride && a.ride.v) || (a === p && g.hidden))
        continue;
      if (
        abs(a.x - b.x) > 7 ||
        (g.room
          ? abs(a.y - b.y) > 7
          : b.y > a.y || b.y < a.y - (a.duck ? 11 : 22))
      )
        continue;
      if (b.enemy) hurt(g);
      else if (--a.hp <= 0) kill(g, a);
      else sound(g, "ping");
      return false;
    }
    return true;
  });
  g.loot = g.loot.filter((l) => {
    if (l.coin) {
      l.x += l.v;
      l.y += l.vy;
      l.vy += 0.2;
      if (l.y >= l.base) {
        l.y = l.base;
        l.vy = -abs(l.vy) * 0.62;
      }
    }
    if (!near(l, p, 13)) return --l.ttl > 0;
    if (l.coin) {
      score(g, 50, l);
      if (l.gold) g.lives++;
      sound(g, "coin");
    } else grant(g, l.item);
    return false;
  });
}
function advance(g) {
  if (g.mode === "clear") {
    scene(g, "news");
    g.head = pick(g, copy.news);
  } else if (g.mode === "news") {
    scene(g, "post");
    g.post = pick(g, copy.posts.slice(10));
  } else start(g, true);
}
function tick(g, held = "", edges) {
  let press = edges ?? [...held].filter((k) => !g.prev.includes(k)).join("");
  g.events = [];
  g.prev = held;
  g.clock++;
  if (g.overlay) {
    if (press.includes(g.overlay)) g.overlay = null;
    return;
  }
  g.t++;
  switch (g.mode) {
    case "splash":
      if (Flickersoft.step(g.t, !!press, (s) => sound(g, s))) scene(g, "title");
      return;
    case "title":
      g.code = (g.code + press).slice(-10);
      if (g.code === "UUDDLRLRBA") {
        g.sale = true;
        sound(g, "get");
      }
      if (press.includes("T")) {
        start(g);
        sound(g, "zip");
      }
      return;
    case "arrival":
      if (g.t === 96) sound(g, "crush");
      if (g.t === 120) sound(g, "coin");
      if (g.t >= 270 || (g.t > 120 && press)) {
        scene(g, "play");
        g.inv = 100;
      }
      return;
    case "clear":
    case "news":
    case "post":
      if (g.t >= 210 || press.includes("T")) advance(g);
      return;
    case "continue":
      if (press.includes("T")) {
        g.continues--;
        g.lives = 3;
        g.power = {};
        revive(g);
      } else if (g.t >= 540) {
        scene(g, "over");
        sound(g, "pa");
      } else if (g.t % 60 === 0) sound(g, "tick");
      return;
    case "over":
      if (g.t < 145 && g.t % 3 === 0) sound(g, "text");
      if (g.t === 150) sound(g, "over");
      if (g.t > 360 || (g.t > 155 && press)) {
        Object.assign(g, game(g.seed, true), {
          high: g.high,
          sale: false,
          prev: held,
        });
      }
      return;
  }
  if (/[ST]/.test(press)) {
    g.overlay = press.includes("S") ? "S" : "T";
    sound(g, "pause");
    return;
  }
  if (g.dead) {
    if (!--g.dead) {
      if (g.lives) revive(g);
      else {
        scene(g, g.continues ? "continue" : "over");
        sound(g, g.continues ? "tick" : "pa");
      }
    }
    return;
  }
  for (let k of ["inv", "cd", "shake", "banner", "strip", "freeze", "hold"])
    if (g[k]) g[k]--;
  for (let k of ["weapon", "food", "speed"]) if (g.power[k]) g.power[k]--;
  g.time++;
  g.fx = g.fx.filter((f) => --f.time > 0);
  if (g.time === difficulty(g).alarm) {
    g.alarm = true;
    say(g, labels.alarm_security_alerted, "pa", 160);
  }
  if (g.time % 3600 === 0) {
    g.pa = pick(
      g,
      copy.pa.filter((x) => x !== g.pa),
    );
    say(g, g.pa, "pa", 210);
  }
  if (g.fade) {
    if (--g.fade === 10) transition(g);
    return;
  }
  let input = g.freeze || g.hold ? "" : held,
    edge = g.freeze || g.hold ? "" : press;
  let dx = +input.includes("R") - input.includes("L"),
    dy = +input.includes("D") - input.includes("U");
  if (g.p.fire) g.p.fire--;
  let speed = g.power.speed ? 1 + (g.time % 2) : 1;
  if (g.room) inside(g, input, edge, dx, dy, speed);
  else outside(g, input, edge, dx, dy, speed);
  if (!g.fade && g.mode === "play" && !(g.room && g.gift && g.intro)) combat(g);
}
