// Encoded tile centres, hex column then row. Lower rows leave a clear central aisle.
const layouts = [
  "32 c2 45 b5 28 d8 87",
  "23 53 a3 d3 47 b7 85",
  "32 82 c2 55 a5 38 c8",
  "23 d3 36 c6 58 a8",
  "32 62 92 c2 46 86 c6",
  "",
  "23 83 d3 55 b5 38 c8",
  "22 52 a2 d2 36 76 b6",
  "42 b2 25 85 d5 48 b8",
  "33 63 93 c3 27 57 a7 d7",
  "",
  "22 82 d2 45 b5 28 68 c8",
  "",
];
function setupRooms(g) {
  g.stores = names.map((name, id) => {
    let role = [5, 10, 12].includes(id) ? 0 : [2, 3, 6, 8].includes(id) ? 2 : 1;
    let s = {
      name,
      id,
      role,
      x: [68, 224, 470, 712, 68, 224, 470, 68, 224, 470, 712, 224, 470][id],
      y: id < 4 ? 48 : id < 7 ? 96 : id < 11 ? 144 : 192,
      w: 256,
      h: 176,
      fixtures: [],
    };
    if (role) {
      for (let key of layouts[id].split(" ")) {
        let roll = rand(g),
          item =
            g.sale || roll < 0.32
              ? pick(g, id === 9 ? [6, 7, 8] : [0, 1, 2, 3, 4, 5])
              : role === 1 && roll < 0.55
                ? "trap"
                : "empty";
        s.fixtures.push({
          x: parseInt(key[0], 16) * 16 + 8,
          y: +key[1] * 16 + 8,
          item,
          fit: !id && key[1] === "2",
        });
      }
      if (role === 1) pick(g, s.fixtures).item = "package";
      s.decor = [
        { x: 24, y: 72 },
        { x: 232, y: 72 },
        { x: 120, y: 24, counter: true },
        { x: 136, y: 24, counter: true },
      ];
    }
    return s;
  });
}
function transition(g) {
  let s = g.next;
  g.room = s;
  g.next = null;
  g.fx = [];
  g.bullets = [];
  g.loot = [];
  g.enemies = [];
  g.toys = [];
  g.search = null;
  g.side = false;
  g.banner = 0;
  g.gift = null;
  g.inv = 100;
  if (!s) {
    g.intro = 0;
    g.p = { ...g.door, d: 1, dy: 0 };
    g.spawn = 180;
  } else {
    g.door = { x: s.x, y: s.y };
    g.p = { x: s.w / 2, y: s.h - 24, d: 0, dy: -1 };
    let first = !g.visits.includes(s.id);
    if (first) g.visits.push(s.id);
    g.intro = first ? copy.lines[s.id].length * 60 : 0;
    if (s.id === 3 && first) {
      g.gift = pick(g, jokes);
      g.intro = 150;
    }
    for (let i = 0; i < ([0, 1, 4, 9, 11].includes(s.id) ? 2 : 1); i++) {
      let bot = s.id === 8 || (i === 1 && s.id === 1);
      g.enemies.push({
        x: i ? 200 : 56,
        y: 72,
        d: i ? -1 : 1,
        dy: 0,
        hp: bot ? 3 : 1,
        bot,
        delay: 155,
        steps: 0,
      });
    }
  }
  g.safe = { x: g.p.x, y: g.p.y };
}
function solid(s, x, y, r = 6) {
  return (
    x < 16 + r ||
    x > s.w - 16 - r ||
    y < 16 + r ||
    y > s.h - r ||
    (y > s.h - 16 - r && abs(x - s.w / 2) > 10) ||
    [...s.fixtures, ...s.decor].find(
      (f) => abs(x - f.x) < 8 + r && abs(y - f.y) < 8 + r,
    )
  );
}
function moveRoom(s, a, x, y, assist = false) {
  if (!solid(s, a.x + x, a.y + y)) {
    a.x += x;
    a.y += y;
    return true;
  }
  if (assist)
    for (let i = 1; i <= 4; i++)
      for (let n of [-1, 1]) {
        let u = y ? n : 0,
          v = x ? n : 0;
        if (
          !solid(s, a.x + u * i + x, a.y + v * i + y) &&
          !solid(s, a.x + u, a.y + v)
        ) {
          a.x += u;
          a.y += v;
          return true;
        }
      }
  return false;
}
function touching(g) {
  return g.room.fixtures.find((f) => !f.open && near(f, g.p, 18));
}
function resolveSearch(g, f) {
  let p = g.p;
  g.search = null;
  if (f.fit && !f.peek && rand(g) < 0.25) {
    f.peek = true;
    pop(g, f, labels.occupied, 80);
    sound(g, "shriek");
    let a = {
      x: f.x,
      y: f.y + 16,
      d: sign(p.x - f.x),
      dy: 0,
      delay: 120,
      hp: 1,
      steps: 0,
      stun: 50,
    };
    if (!a.d) a.dy = 1;
    g.enemies.push(a);
    g.bullets.push({
      x: a.x,
      y: a.y,
      vx: a.d * 2,
      vy: a.dy * 2,
      enemy: true,
      age: 0,
      shoe: true,
    });
    g.inv = 60;
    return;
  }
  f.open = true;
  if (f.item === "package") {
    g.room.clear = true;
    g.packages++;
    score(g, 500, p);
    say(g, "PACKAGE " + g.packages + "/6", "package", 120);
    g.hold = 42;
    g.item = 9;
    g.inv = 90;
  } else if (typeof f.item === "number") grant(g, f.item);
  else {
    pop(g, f, "* * *");
    if (f.item === "trap") {
      g.freeze = 60;
      say(g, labels.it_s_a_trap, "smoke");
    } else say(g, labels.nothing_here, "smoke");
  }
}
function roomBlock(g, b) {
  let f = solid(g.room, b.x, b.y, 0);
  if (f && !b.enemy && g.room.id === 4 && f.item != null && !f.shot) {
    f.shot = true;
    sound(g, "get");
    for (let i = 0; i < 3; i++)
      g.toys.push({
        x: b.x - b.vx * 4,
        y: b.y - b.vy * 4,
        d: [1, 0, -1][i],
        dy: +(i === 1),
        ttl: 480,
      });
  }
  return !!f;
}
function toys(g) {
  g.toys = g.toys.filter((t) => {
    let f = solid(g.room, t.x + t.d, t.y + t.dy, 3);
    if (f) {
      if (!f.open && f.item === "trap") {
        f.open = true;
        pop(g, f, "* * *");
        sound(g, "smoke");
        for (let a of g.enemies) if (near(a, f, 50)) a.stun = 120;
      }
      [t.d, t.dy] = [-t.dy, t.d];
    } else {
      t.x += t.d;
      t.y += t.dy;
    }
    for (let a of g.enemies) if (near(a, t)) a.stun = 90;
    return --t.ttl > 0;
  });
}
function guards(g) {
  let s = g.room,
    p = g.p;
  for (let a of g.enemies) {
    if (a.dead) continue;
    if (a.stun) {
      a.stun--;
      continue;
    }
    a.delay--;
    let x = p.x - a.x,
      y = p.y - a.y;
    if (!a.bot && a.delay <= 0 && (abs(x) < 7 || abs(y) < 7)) {
      let d = abs(y) < 7 ? sign(x) : 0,
        v = d ? 0 : sign(y),
        clear = true;
      for (let i = 8; i < Math.max(abs(x), abs(y)); i += 4)
        if (solid(s, a.x + d * i, a.y + v * i, 0)) clear = false;
      if (clear) {
        a.d = d;
        a.dy = v;
        fire(g, a, true);
        a.delay = difficulty(g).shot;
        continue;
      }
    }
    a.phase = (a.phase || 0) + difficulty(g).speed;
    if (a.phase < (a.bot ? 2 : 3)) continue;
    a.phase -= a.bot ? 2 : 3;
    if (!a.steps && !a.bot) {
      let dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].filter(
        ([u, v]) =>
          !solid(s, a.x + 16 * u, a.y + 16 * v) && a.y + 16 * v < s.h - 16,
      );
      if (!dirs.length) continue;
      let cost = ([u, v]) => abs(x - u * 16) + abs(y - v * 16);
      dirs.sort((a, b) => cost(a) - cost(b));
      [a.d, a.dy] = rand(g) < 0.72 ? dirs[0] : pick(g, dirs);
      a.steps = 16;
    }
    if (!moveRoom(s, a, a.d, a.dy)) {
      a.d *= -1;
      a.steps = 0;
    } else if (a.steps) a.steps--;
  }
}
function inside(g, h, e, dx, dy, speed) {
  let p = g.p,
    s = g.room;
  if (g.intro) {
    if (g.gift && g.intro % 3 === 0) sound(g, "text");
    g.intro--;
    if (g.gift) return;
  }
  if (
    g.search &&
    ([...e].some((k) => "UDLR".includes(k) && !g.search.held.includes(k)) ||
      h.includes("A"))
  )
    g.search = null;
  if (!g.search) {
    if (dy) dx = 0;
    if (dx || dy) {
      p.d = dx;
      p.dy = dy;
      for (let i = 0; i < speed; i++) moveRoom(s, p, dx, dy, true);
    }
    if (p.y >= s.h - 7) {
      g.fade = 20;
      sound(g, "door");
      return;
    }
    if (h.includes("A")) fire(g, p);
    let f = touching(g);
    if (f && e.includes("B") && !h.includes("A")) {
      let x = f.x - p.x,
        y = f.y - p.y;
      p.d = abs(x) >= abs(y) ? sign(x) : 0;
      p.dy = p.d ? 0 : sign(y);
      g.search = {
        f,
        n: 0,
        total: g.power.speed && g.power.shoe === 3 ? 24 : 45,
        held: h,
      };
    }
  }
  if (g.search) {
    if (++g.search.n % 10 === 1) sound(g, "tick");
    if (g.search.n >= g.search.total) resolveSearch(g, g.search.f);
  }
  if (s.id === 7 && !g.side && near(p, { x: 128, y: 72 })) {
    g.side = true;
    say(g, labels.now_playing_side_b, "get");
  }
  if (g.gift && !g.intro && near(p, { x: 128, y: 88 })) {
    g.inventory.push(g.gift);
    say(g, "YOU GOT: " + g.gift, "get");
    score(g, 1, p);
    g.hold = 45;
    g.item = 10;
    pop(g, { x: 128, y: 56 }, "* * *");
    g.gift = null;
  }
  toys(g);
  if (!g.intro) guards(g);
}
