const stairs = [
    { x: 280, y: 48 },
    { x: 280, y: 144 },
  ],
  wagon = { x: 500, y: 240 },
  booth = { x: 540, y: 96 };
function setupMall(g) {
  g.cars = [
    [144, 0, 3],
    [384, 1, 5],
    [644, 0, 4],
  ].map(([x, a, b], i) => ({
    x,
    min: a * 48,
    max: b * 48,
    y: a * 48,
    auto: i === 2,
    timer: 120,
    v: 0,
  }));
  g.lamps = [];
  g.kiosks = [];
  for (let y = 48; y <= 192; y += 48) {
    g.kiosks.push({ x: 410, y });
    for (let x of [174, 350, 610])
      g.lamps.push({ x, y, h: 16, ball: y === 144 });
  }
  g.fountains = [
    { x: 580, y: 96 },
    { x: 580, y: 192 },
  ];
  g.walkers = [
    { x: 220, y: 144, a: 175, b: 345, d: 1 },
    { x: 580, y: 144, a: 430, b: 612, d: -1 },
  ];
  g.jan = { x: 190, y: 192, a: 188, b: 330, d: 1 };
  g.cop = { x: 500, y: pick(g, [48, 96, 144, 192]), a: 20, b: 748, d: -1 };
  g.spawn = difficulty(g).spawn;
}
const serves = (c, y) => y >= c.min && y <= c.max;
function shaft(g, x, y, r = 10) {
  return g.cars.find((c) => serves(c, y) && abs(x - c.x) <= r);
}
function spawn(g, a, car = false) {
  if (g.enemies.length >= difficulty(g).cap) return;
  let e = {
    x: a.x,
    y: a.y,
    d: 1,
    dy: 0,
    hp: 1,
    delay: 120,
    target:
      rand(g) < 0.38
        ? pick(
            g,
            g.cars.filter((c) => serves(c, a.y)),
          )
        : null,
  };
  g.enemies.push(e);
  if (car) pop(g, e, pick(g, copy.lift), 80);
}
function elevators(g, dx, dy, edge) {
  let p = g.p,
    c = shaft(g, p.x, p.y, 22);
  if (c && !p.ride && !p.roof && !p.air && !p.stairs && !p.slide) {
    if (!dx) g.wait++;
    else g.wait = 0;
    if (c.y === p.y && !c.v && dy && abs(p.x - c.x) <= 16) {
      p.ride = c;
      p.x = c.x;
      g.wait = 0;
    } else if (c.y !== p.y && (/[UD]/.test(edge) || g.wait === 30)) {
      c.to = p.y;
      c.called = true;
      sound(g, "tick");
    }
  } else g.wait = 0;
  for (let l of g.cars) {
    let riding = p.ride === l;
    if (riding && !l.v && dx) {
      p.ride = null;
      p.x = l.x + dx * 13;
      continue;
    }
    if (
      l.auto &&
      !l.v &&
      l.to == null &&
      !riding &&
      ![p, ...g.enemies].some(
        (a) => !a.dead && a.y === l.y && abs(a.x - l.x) <= 10,
      ) &&
      !--l.timer
    )
      l.to = pick(
        g,
        [0, 48, 96, 144, 192].filter((y) => y !== l.y),
      );
    if (!l.v && riding && dy && serves(l, l.y + dy * 48)) {
      l.to = l.y + dy * 48;
      l.called = false;
    }
    if (l.to == null) continue;
    l.v = sign(l.to - l.y);
    l.y += l.v;
    if (riding) p.y = l.y;
    if (p.roof === l) {
      p.y = l.y - 32;
      if (p.y < l.min) {
        hurt(g, true);
        g.shake = 12;
      }
    }
    if (l.v > 0) {
      for (let e of g.enemies)
        if (!e.dead && e.y === l.y && abs(e.x - l.x) <= 10) {
          kill(g, e, 300);
          g.shake = 10;
        }
      if (
        !riding &&
        p.y === l.y &&
        abs(p.x - l.x) <= 10 &&
        !p.stairs &&
        !p.air &&
        !(l.called && l.to === p.y)
      ) {
        hurt(g, true);
        g.shake = 12;
      }
    }
    if (l.y === l.to) {
      if (near(p, l, 145)) {
        sound(g, "ding");
        if (g.time > 300 && !near(p, l, 45) && rand(g) < 0.22)
          spawn(g, l, true);
      }
      if (l.called && near(p, l, 22) && p.y === l.y && !p.air) {
        p.ride = l;
        p.x = l.x;
      }
      if (p.ride === l) say(g, announcements[l.y / 48], "door", 70);
      l.to = null;
      l.v = 0;
      l.called = false;
      l.timer = 120;
    }
  }
}
function interact(g, dy) {
  let p = g.p,
    s = g.stores.find((s) => near(s, p) && s.role && !s.clear);
  if (s) {
    g.next = s;
    g.fade = 20;
    sound(g, "door");
    return true;
  }
  for (let a of stairs)
    if (near(p, dy > 0 ? a : { x: a.x + 48, y: a.y + 48 })) {
      p.stairs = { a, d: dy, n: dy > 0 ? 0 : 48 };
      return true;
    }
  if (near(p, wagon, 32)) {
    if (g.packages < 6) say(g, "PACKAGES LEFT: " + (6 - g.packages), "buzz");
    else {
      g.bonus = Math.max(0, 300 - Math.floor(g.time / 60)) * 10;
      score(g, 1000 + g.bonus);
      scene(g, "clear");
      sound(g, "clear");
    }
    return true;
  }
  if (dy < 0 && near(p, booth)) {
    g.hidden = 300;
    p.x = booth.x;
    sound(g, "door");
    return true;
  }
  let k = g.kiosks.find((k) => near(p, k));
  if (k && !(k.until > g.time)) {
    k.until = g.time + 1200;
    g.hint = g.stores
      .filter((s) => s.role === 1 && !s.clear)
      .sort(
        (a, b) =>
          Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y),
      )[0];
    say(
      g,
      g.hint
        ? names[g.hint.id] + " / " + floors[g.hint.y / 48]
        : labels.go_to_p,
      "ding",
      200,
    );
    g.panel = g.time + 200;
    return true;
  }
}
function walkMall(g, h, e, dx, dy, speed) {
  let p = g.p;
  if (g.hidden) {
    if (!--g.hidden || e) {
      g.hidden = 0;
      g.inv = 60;
      if (!g.inventory.includes(labels.photo_strip)) {
        g.inventory.push(labels.photo_strip);
        g.strip = 150;
        sound(g, "get");
      }
    }
    return;
  }
  if (p.stairs) {
    let s = p.stairs;
    s.n += s.d;
    p.x = s.a.x + s.n;
    p.y = s.a.y + s.n;
    if (!s.n || s.n === 48) p.stairs = null;
    return;
  }
  if (p.ride) {
    p.duck = false;
    return;
  }
  if (p.roof) {
    let car = p.roof;
    p.x += dx;
    if (abs(p.x - car.x) > 10) {
      p.y = clamp(Math.round((car.y - 32) / 48) * 48, car.min, car.max);
      p.roof = null;
    }
    return;
  }
  if (!p.air && p.slide && /[UD]/.test(e) && interact(g, dy)) return;
  if (!p.air && !p.slide) {
    p.duck = dy > 0 && !dx;
    if (/[UD]/.test(e) && interact(g, dy)) return;
    if (e.includes("B")) {
      p.air = true;
      p.v = -4 * (g.power.speed && g.power.shoe === 3 ? 1.25 : 1);
      p.base = p.y;
      p.kick = dx;
      p.duck = false;
      sound(g, "jump");
    }
  }
  if (p.fall) dx = 0;
  if (p.slide) dx = p.slide;
  if (p.kick) dx = p.kick;
  if (dx) p.d = dx;
  p.x = clamp(p.x + dx * (p.slide ? 1 : speed), 8, 760);
  if (h.includes("A")) fire(g, p);
  if (p.air) {
    p.v += 0.38;
    p.y += p.v;
    if (p.y >= p.base && !shaft(g, p.x, p.base)) {
      p.air = false;
      p.y = p.base;
    }
  }
  let l = shaft(g, p.x, p.air ? p.base : p.y);
  if (p.air && p.y >= p.base && l && (l.y <= p.base || l.called)) {
    p.air = false;
    p.y = p.base;
  }
  if (l && l.y > (p.air ? p.base : p.y) && !l.called) {
    if (!p.air) {
      p.base = p.y;
      p.air = true;
      p.v = 0;
      p.fall = true;
    }
    if (p.y >= l.y - 32) {
      if (l.y - p.base > 48) hurt(g, true);
      else {
        p.roof = l;
        p.y = l.y - 32;
        p.air = p.fall = false;
        p.kick = 0;
      }
    }
  }
  if (!p.air && !p.roof) {
    p.fall = false;
    p.slide = wet(g, p) ? p.slide || p.d : 0;
    if (!p.slide) p.kick = 0;
    if (!l && !p.slide) g.safe = { x: p.x, y: p.y };
  }
}
function wet(g, a) {
  return g.patch && a.y === 192 && abs(a.x - g.patch.x) <= 24;
}
function patrol(a) {
  a.x += a.d;
  if (a.x >= a.b || a.x <= a.a) a.d *= -1;
}
function people(g, h) {
  let p = g.p,
    j = g.jan,
    c = g.cop;
  if (g.time % 480 < 420) {
    if (g.time % 2) patrol(j);
  } else if (g.time % 480 === 420) g.patch = { x: j.x, y: 192, ttl: 600 };
  if (g.patch && !--g.patch.ttl) g.patch = null;
  for (let w of g.walkers) {
    patrol(w);
    if (near(p, w, 9) && !p.air) p.x += w.d;
  }
  if (
    !g.hidden &&
    !p.ride &&
    !p.stairs &&
    !c.chase &&
    h.includes("A") &&
    !g.cd &&
    p.y === c.y &&
    abs(p.x - c.x) < 128 &&
    sign(p.x - c.x) === c.d
  ) {
    c.chase = 600;
    pop(g, c, labels.hey_stop_right_there, 110);
    sound(g, "whistle");
  }
  if (c.chase) {
    c.chase--;
    c.d = sign(p.x - c.x) || 1;
    c.x = clamp(c.x + c.d * 1.5, 10, 758);
    if (near(p, c) && !g.hidden) {
      c.chase = 0;
      c.d = c.x > 384 ? -1 : 1;
      g.freeze = 180;
      score(g, -500);
      say(g, labels.detained_500, "buzz", 180);
    }
  } else if (g.time % 2) patrol(c);
}
function mallBlock(g, b) {
  for (let w of [...g.walkers, g.cop])
    if (abs(w.x - b.x) < 8 && w.y - b.y >= 0 && w.y - b.y <= 23) {
      if (w === g.cop) sound(g, "ping");
      else if (!b.enemy) {
        score(g, -200, w);
        pop(g, w, labels.hey, 60);
      }
      return true;
    }
  if (b.enemy) return false;
  for (let f of g.fountains)
    if (near(f, b, 16) && !(f.until > g.time)) {
      f.until = g.time + 900;
      let n = pick(g, [3, 4, 5]),
        gold = rand(g) < 0.05;
      for (let i = 0; i < n; i++)
        g.loot.push({
          x: f.x,
          y: f.y - 12,
          base: f.y - 4,
          v: (i - 2) * 0.36,
          vy: -2 - rand(g),
          coin: true,
          gold: gold && !i,
          ttl: 420,
        });
      sound(g, "coin");
      return true;
    }
  for (let l of g.lamps)
    if (!l.hit && abs(l.x - b.x) <= 5 && l.y - b.y >= 13 && l.y - b.y <= 40) {
      l.hit = sign(b.vx);
      sound(g, "fall");
      return true;
    }
  return false;
}
function lights(g) {
  for (let l of g.lamps)
    if (l.hit && !l.broken) {
      if (l.h > 0) l.h -= 1;
      else if (l.ball) l.x += l.hit * 2;
      for (let a of [g.p, ...g.enemies])
        if (!a.dead && near(a, { x: l.x, y: l.y - l.h }, 10) && !g.hidden) {
          if (a === g.p) hurt(g);
          else kill(g, a, 300);
        }
      let c = shaft(g, l.x, l.y);
      if (!l.h && (!l.ball || l.x < 5 || l.x > 763 || (c && c.y > l.y))) {
        l.broken = true;
        l.dark = g.time + 120;
        g.shake = 9;
        sound(g, "glass");
        pop(g, l, "* * *");
      }
    }
}
function spies(g) {
  let p = g.p,
    d = difficulty(g);
  if (--g.spawn <= 0) {
    let a = g.stores.filter(
      (s) =>
        s.role &&
        !s.clear &&
        abs(p.y - s.y) <= 48 &&
        abs(p.x - s.x) >= 64 &&
        abs(p.x - s.x) <= 200,
    );
    if (a.length) spawn(g, pick(g, a));
    g.spawn = a.length ? d.spawn : 30;
  }
  for (let s of g.enemies) {
    if (s.dead) continue;
    let dx = p.x - s.x,
      see = !g.hidden && !p.stairs && abs(s.y - p.y) <= 22 && abs(dx) < 160;
    if (s.delay > 0) s.delay--;
    if (s.duck) {
      s.duck--;
      continue;
    }
    let danger = g.bullets.some(
      (b) =>
        !b.enemy &&
        abs(b.y - s.y + 15) < 3 &&
        (s.x - b.x) * b.vx > 0 &&
        abs(s.x - b.x) < 64,
    );
    if (danger && !s.volley && rand(g) < 0.1) s.duck = 24;
    s.volley = danger;
    if (see) {
      s.d = sign(dx) || 1;
      if (s.delay <= 30 && !s.slide) {
        if (!s.aim) {
          s.aim = 30;
          s.low = rand(g) < 0.5;
        } else if (!--s.aim) {
          fire(g, s, true);
          s.delay = d.shot;
        }
        continue;
      }
    } else {
      s.aim = 0;
      if (s.target) s.d = sign(s.target.x - s.x) || 1;
    }
    if (
      !s.slide &&
      (see ? abs(dx) <= 40 : s.target && abs(s.x - s.target.x) < 1)
    )
      continue;
    s.slide = wet(g, s) ? s.slide || s.d : 0;
    let x = s.x + (s.slide || s.d * 0.55 * d.speed),
      c = shaft(g, x, s.y);
    if (x < 8 || x > 760 || (c && c.y > s.y)) {
      s.d *= -1;
      s.target = null;
    } else s.x = x;
  }
}
function outside(g, h, e, dx, dy, speed) {
  elevators(g, dx, dy, e);
  people(g, h);
  walkMall(g, h, e, dx, dy, speed);
  if (g.mode === "play" && !g.fade) {
    spies(g);
    lights(g);
  }
}
