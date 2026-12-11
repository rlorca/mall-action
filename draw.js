function skyline(t = 0) {
  for (let i = 0; i < 10; i++)
    rect(0, i * 20, 256, 20, [0, 2, 18, 20, 15, 22, 14, 16, 7, 8][i]);
  for (let i = 0; i < 75; i++) {
    let x = (i * 73) % 256,
      y = (i * i * 29) % 138;
    rect(x, y, 1, 1, ((i + t) >> 4) % 4 ? 4 : 1);
  }
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 24; j++) {
      let x = j * 13 - 5,
        h = ((j * 37) % 37) + (((j + 3) * 47) % 39) + (i ? 0 : 33);
      rect(x, 175 - h, 14, h + 20, i ? 2 : 18);
      for (let v = 0; v < h - 6; v += 6)
        for (let u = 2; u < 12; u += 4)
          if ((v + u * j) % 7 < 3) rect(x + u, 177 - h + v, 2, 3, i ? 8 : 14);
    }
}
function storefront(s, t, sale) {
  let { x, y, id, role, clear } = s,
    y0 = y - 41,
    c = clear ? 4 : role === 1 ? 5 : role ? 12 : 4,
    k = goods[id],
    beat = (t >> 4) & 1;
  box(x - 41, y0, 82, 41, 2, 0);
  rect(x - 40, y0 + 1, 80, 10, c);
  rect(x - 39, y0 + 2, 78, 8, 0);
  small(names[id], x, y0 + 3, clear ? 4 : role === 1 ? 16 : c);
  for (let d of [-1, 1]) {
    let u = x + (d < 0 ? -38 : 11);
    box(u, y - 29, 27, 26, 18, 4);
    rect(u + 1, y - 28, 25, 3, 21);
    rect(u + 1, y - 7, 25, 3, 3);
    rect(u + 1, y - 8, 25, 1, c);
    line(u + 2, y - 18, u + 10, y - 26, 21);
    line(u + 17, y - 10, u + 24, y - 17, 21);
    let a = u + 5,
      b = y - 22;
    if (d < 0) {
      if (id === 11 || id === 1 || id === 7 || id === 3 || id === 4) {
        for (let i = 0; i < 2; i++)
          for (let j = 0; j < 2; j++) {
            icon(id === 7 && !j ? "tape" : k, a + i * 9, b + j * 8, beat * i);
            if (id === 4) rect(a + i * 9, b + j * 8, 8, 2, 0);
          }
      } else if (id === 9) {
        box(a, b + 6, 17, 9, 8);
        rect(a + 8, b + beat * 3, 2, 9, 1);
        rect(a + 5, b + beat * 3, 8, 2, 1);
      } else icon(k, a + (id === 8 ? beat * 3 : 0), b, 0, 2);
    } else
      switch (id) {
        case 0:
          rect(a, b, 16, 1, 1);
          for (let j = 0; j < 3; j++) icon(k, a + j * 5, b + 2, j);
          break;
        case 1:
        case 2:
        case 9:
          for (let j = 0; j < 2; j++) {
            rect(a + j * 10, b + 10, 7, 4, 4);
            icon(id === 9 ? k : "phone", a + j * 10, b + 2, j);
          }
          break;
        case 3:
        case 4:
          icon("rocket", a, b + 7 - beat);
          icon(id === 3 ? "tv" : "bot", a + 9, b + 7, beat);
          if (id === 3) {
            small("TO THE", a + 8, b - 4, 8);
            small("MOON", a + 9, b + 1, 8);
          }
          break;
        case 6:
        case 8:
          icon("disc", a, b, beat, 2);
          rect(a + 6, b + 6, 4, 4, 14);
          break;
        case 7:
          box(a - 2, b + 3, 21, 11, 4, 1);
          icon("disc", a, b + 5, beat);
          icon("disc", a + 9, b + 5, beat);
          break;
        case 11:
          icon("ball", a, b + 6 - beat);
          icon("dress", a + 9, b);
          break;
        default:
          icon(k, a, b, 0, 2);
      }
    if (clear) dim(u, y - 29, 27, 26, 0.7);
  }
  box(x - 10, y - 29, 20, 29, clear ? 3 : role === 1 ? 6 : 13, c);
  rect(x - 7, y - 26, 14, 25, clear ? 2 : role === 1 ? (beat ? 5 : 6) : 21);
  rect(x - 5, y - 24, 10, 9, 2);
  rect(x + 4, y - 13, 2, 3, 8);
  if (!role) {
    for (let i = 0; i < (id === 10 ? 6 : 13); i++) {
      rect(x - 39, y - 30 + i * 2, 78, 2, 3);
      rect(x - 39, y - 30 + i * 2, 78, 1, 4);
    }
    if (id !== 10) {
      rect(x - 29, y - 22, 58, 9, 6);
      small(id === 5 ? labels.for_lease : labels.closing_sale, x, y - 20);
      if (id === 5) icon("tape", x + 25, y - 12);
    }
  }
  if (sale && role && !clear) {
    rect(x - 15, y - 28, 30, 8, 15);
    small(labels.sale_70_off, x, y - 27, 8);
  }
}
function logo(s, y, z, colors) {
  for (let pass of [3, 2, 1, 0])
    for (let j = 0; j < s.length; j++)
      for (let x = 0; x < 5; x++)
        for (let r = 0; r < 7; r++)
          if (
            parseInt(
              columns[alphabet.indexOf(s[j])].slice(x * 2, x * 2 + 2),
              16,
            ) &
            (1 << r)
          ) {
            let u =
                128 - ((s.length * 6 - 1) * z) / 2 + (j * 6 + x) * z + 3 - r,
              v = y + r * z;
            if (pass)
              rect(u - 1, v - 1 + pass * 2, z + 2, z + 2, [0, 0, 15, 14][pass]);
            else {
              rect(u, v, z, z, colors[r]);
              if (!r) rect(u, v, z, 1, 1);
            }
          }
}
function title(g) {
  skyline(g.t);
  for (let i = 0; i < 4; i++) {
    rect(22, 28 + i * 6, 38 - i * 2, 3, 14);
    rect(197, 28 + i * 6, 38 - i * 2, 3, 14);
  }
  logo("MALL", 12, 6, [1, 1, 8, 8, 7, 7, 5]);
  logo("ACTION", 62, 6, [1, 1, 12, 12, 13, 13, 4]);
  rect(48, 113, 160, 11, 2);
  mid("A SHOPPING MALL ESPIONAGE", 115, 1);
  box(23, 132, 210, 35, 0, 14);
  if (g.sale) {
    mid(labels.black_friday, 136, g.t % 20 < 10 ? 8 : 5, 2);
    mid(labels.sale_70_off_everything, 155);
  } else {
    if (g.t % 60 < 44) mid(labels.press_start, 136, 8, 2);
    mid("HI " + digits(g.high) + "   (C) 2026 FLICKERSOFT", 155, 16);
  }
  for (let i = 0; i < 5; i++) {
    let n = Math.floor(g.t / 3) + i * 84;
    let id = Math.floor(n / 84) % 13;
    storefront(
      {
        x: i * 84 + 42 - (Math.floor(g.t / 3) % 84),
        y: 216,
        id,
        role: [0, 1, 4, 7, 9, 11].includes(id)
          ? 1
          : [5, 10, 12].includes(id)
            ? 0
            : 2,
      },
      g.t,
      g.sale,
    );
  }
  rect(0, 216, 256, 3, 12);
  rect(0, 219, 256, 21, 0);
  mid(labels.arrows_move_z_fire_x_jump_search, 226, 1);
}
function car(x, y) {
  rect(x - 33, y - 14, 67, 11, 7);
  box(x - 31, y - 24, 48, 12, 12, 7);
  for (let i = 0; i < 3; i++) rect(x - 30 + i * 16, y - 22, 13, 7, 21);
  rect(x - 31, y - 12, 57, 7, 9);
  rect(x - 30, y - 10, 54, 1, 17);
  rect(x + 29, y - 13, 5, 4, 8);
  for (let i of [-21, 21]) {
    box(x + i - 5, y - 8, 10, 9, 0, 0);
    rect(x + i - 2, y - 6, 4, 4, 19);
  }
}
function person(g, a, who, pose) {
  if (a.dead) {
    let r = 14 - Math.floor(a.dead / 2);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        if (i || j)
          rect(
            a.x + r * i,
            a.y - (g.room ? 0 : 12) + r * j,
            3,
            3,
            a.dead % 4 < 2 ? 8 : 5,
          );
    return;
  }
  let main = a === g.p;
  if (
    main &&
    (g.hidden ||
      (g.inv && g.clock % 6 < 2) ||
      (g.power.food && g.clock % 4 < 2))
  )
    return;
  if (g.room) {
    if (a.bot) {
      icon("bot", a.x - 8, a.y - 8, g.time >> 4, 2);
      return;
    }
    spr(
      who + (a.dy < 0 ? "back" : a.dy ? "front" : "down"),
      a.x - 8,
      a.y - 8,
      a.d < 0,
    );
  } else {
    let walk = main ? /[LR]/.test(g.prev) : !a.aim;
    pose =
      pose ||
      (main && g.hold
        ? "hold"
        : a.kick
          ? "kick"
          : a.duck
            ? a.fire
              ? "low"
              : "duck"
            : a.fire || a.aim
              ? "fire"
              : walk && g.time % 18 < 9
                ? "walk"
                : "idle");
    spr(who + pose, a.x - 8, a.y - 24, a.d < 0);
    if (a.aim) {
      small("!", a.x, a.y - 32, 8);
      rect(a.x + a.d * 10, a.y - (a.low ? 6 : 16), 3, 3, 5);
    }
  }
  if (main && g.hold)
    icon(g.item === 9 ? "box" : "game", a.x - 4, a.y - (g.room ? 18 : 33), 1);
  if (main && g.room && g.search) {
    let x = a.x + a.d * 9,
      y = a.y + a.dy * 9;
    rect(x - 2, y - 2, 4, 4, 17);
  }
  if (a.stun || (main && g.freeze))
    small("***", a.x, a.y - (g.room ? 16 : 31), 8);
}
function plant(x, y) {
  rect(x - 5, y - 8, 10, 8, 9);
  rect(x - 6, y - 9, 12, 2, 17);
  for (let i = -2; i <= 2; i++) {
    line(x, y - 10, x + i * 3, y - 23 + abs(i) * 4, 11);
    rect(x + i * 3 - 1, y - 23 + abs(i) * 4, 3, 5, 10);
  }
}
function mall(g) {
  let p = g.p,
    t = g.time,
    arrival = g.mode === "arrival";
  let cx = clamp(Math.round(p.x) - 128, 0, 512),
    cy = clamp(Math.round(p.y) - 132, -96, 24);
  skyline(t);
  ctx.save();
  ctx.translate(-cx, -cy);
  rect(0, -96, 32, 96, 2);
  for (let y = -90; y < -5; y += 8)
    for (let x = 3; x < 30; x += 6) rect(x, y, 3, 4, (x + y) % 3 ? 8 : 3);
  line(12, -78, 124, -26, 0);
  rect(122, -28, 4, 28, 3);
  for (let y = 0; y <= 240; y += 48) {
    if (y < 240) {
      rect(0, y, 768, 48, [0, 20, 21, 22, 18, 3][1 + y / 48]);
      for (let x = 0; x < 768; x += 16) {
        rect(x, y + 5, 1, 42, 3);
        rect(x, y + 34, 16, 1, 3);
        rect(x, y + 42, 16, 6, 3);
        if (!(x % 64)) rect(x + 5, y + 7, 24, 2, 4);
      }
    }
    rect(0, y, 768, 6, 0);
    rect(0, y, 768, 1, 1);
    rect(0, y + 1, 768, 2, 4);
    rect(0, y + 3, 768, 1, 3);
    if (y && y < 240) {
      plant(15, y);
      plant(754, y);
      rect(118, y - 9, 14, 3, 9);
      rect(118, y - 6, 2, 6, 9);
      rect(130, y - 6, 2, 6, 9);
    }
  }
  for (let x = 40; x < 768; x += 104) {
    rect(x, 198, 15, 42, 4);
    rect(x + 10, 198, 5, 42, 3);
    rect(x, 219, 10, 7, 8);
  }
  car(wagon.x, 240);
  for (let s of g.stores) storefront(s, t, g.sale);
  for (let a of stairs) {
    for (let i = 0; i < 48; i++) {
      rect(a.x + i, a.y + i - 12, 1, 18, 0);
      rect(a.x + i, a.y + i - 12, 1, 2, 12);
      rect(a.x + i, a.y + i, 1, 3, (i + (t >> 2)) % 7 ? 4 : 8);
    }
  }
  for (let c of g.cars) {
    rect(c.x - 14, c.min - 33, 28, c.max - c.min + 34, 0);
    for (let i of [-12, 11])
      rect(c.x + i, c.min - 33, 2, c.max - c.min + 34, 4);
    for (let y = c.min; y <= c.max; y += 48) {
      if (c.y < y) for (let i = -10; i < 11; i += 3) rect(c.x + i, y, 2, 3, 8);
      small(c.auto ? "C" : c.min ? "B" : "A", c.x, y - 40, 8);
    }
    box(c.x - 12, c.y - 32, 24, 33, c.v ? 4 : 21, 8);
    rect(c.x, c.y - 30, 1, 29, 2);
    rect(c.x - 11, c.y - 30, 22, 2, 1);
  }
  for (let a of g.kiosks) {
    box(a.x - 7, a.y - 23, 15, 22, 2, 10);
    small("MAP", a.x, a.y - 20, 10);
    rect(a.x - 4, a.y - 12, 9, 5, 11);
  }
  for (let a of g.fountains) {
    rect(a.x - 13, a.y - 8, 26, 8, 4);
    rect(a.x - 12, a.y - 9, 24, 3, 12);
    for (let i = -8; i <= 8; i++)
      rect(a.x + i, a.y - 21 + (i * i) / 6, 1, 2, (t + i) % 4 ? 12 : 1);
  }
  box(528, 66, 24, 30, 6, 16);
  small("PHOTO", 540, 68);
  for (let i = 530; i < 551; i += 4) rect(i, 75, 2, 20, 5);
  for (let l of g.lamps)
    if (!l.broken) {
      let y = l.y - l.h;
      if (!l.hit) rect(l.x, l.y - 42, 1, 26, 0);
      if (l.ball) icon("disc", l.x - 4, y - 4, t >> 4);
      else {
        rect(l.x - 4, y - 4, 9, 5, 8);
        rect(l.x - 6, y, 13, 2, 7);
        rect(l.x - 2, y + 2, 5, 2, 1);
      }
    } else if (l.dark > t) dim(l.x - 45, l.y - 41, 90, 41, 0.8);
  if (g.patch) {
    let x = g.patch.x;
    rect(x - 24, 190, 48, 2, 12);
    rect(x - 4, 181, 8, 10, 8);
    small("!", x, 183, 0);
  }
  for (let w of g.walkers) person(g, w, "walker");
  person(g, g.jan, "mop");
  line(g.jan.x + 3, 180, g.jan.x + 10, 191, 17);
  person(g, g.cop, "cop");
  rect(g.cop.x - 7, g.cop.y - 5, 15, 5, 0);
  rect(g.cop.x - 2, g.cop.y - 4, 4, 3, 4);
  if (arrival) {
    let n = Math.min(1, g.t / 85);
    person(
      g,
      { x: 12 + 100 * n, y: -54 + 46 * n + clamp(g.t - 85, 0, 8) },
      "hero",
      n < 1 ? "hang" : g.t < 112 ? "duck" : "hold",
    );
    if (g.t >= 112) icon("phone", 119, -24);
  } else person(g, p, "hero");
  effects(g, cx, cy);
  ctx.restore();
  if (g.panel > g.time && g.hint) {
    box(76, 40, 104, 37, 2, 10);
    for (let s of g.stores)
      rect(80 + s.x / 8, 40 + s.y / 6, 5, 3, s === g.hint ? 8 : 4);
  }
  if (g.strip)
    for (let i = 0; i < 4; i++) {
      box(217, 50 + i * 31, 27, 32, 15);
      spr(
        "hero" + ["idle", "hang", "kick", "duck"][i],
        223,
        54 + i * 31,
        i % 2,
      );
    }
}
function bubble(x, y, s) {
  let w = s.length * 6 + 6;
  x = clamp(x - w / 2, 2, 254 - w);
  y = clamp(y, 18, 225);
  box(x, y, w, 13, 1, 0);
  text(s, x + 4, y + 3, 0);
}
function effects(g, cx, cy) {
  for (let a of g.enemies) person(g, a, "spy");
  for (let b of g.bullets)
    if (b.shoe) icon("shoe", b.x, b.y);
    else box(b.x - 2, b.y - 1, 5, 3, 1, b.enemy ? 5 : 8);
  for (let l of g.loot)
    if (l.coin) box(l.x, l.y, 5, 6, l.gold ? 7 : 8);
    else icon("box", l.x, l.y - 6);
  ctx.save();
  ctx.translate(cx, cy);
  for (let f of g.fx) {
    let x = f.x - cx,
      y = f.y - cy - (g.room ? 26 : 40) - Math.max(0, 40 - f.time) / 3;
    if (x < 0 || x > 256 || y > 240 || y < -30) continue;
    if (f.text === "* * *") {
      for (let i = -2; i <= 2; i++)
        rect(x + (i * (42 - f.time)) / 5, y + 15 + i * i, 5, 5, i % 2 ? 19 : 4);
    } else if (/^[+-]/.test(f.text))
      mid(
        f.text,
        clamp(y - 7, 17, 230),
        f.text[0] === "+" ? 8 : 5,
        1,
        clamp(x, 22, 234),
      );
    else bubble(x, y, f.text);
  }
  ctx.restore();
}
function room(g) {
  let s = g.room,
    p = g.p,
    id = s.id,
    beat = (g.time >> 4) & 1;
  let [a, b, c] = [
    [6, 22, 16],
    [18, 3, 12],
    [3, 21, 10],
    [20, 18, 8],
    [13, 21, 8],
    [],
    [0, 2, 14],
    [22, 3, 7],
    [3, 21, 10],
    [9, 6, 8],
    [],
    [11, 21, 1],
  ][id];
  let cx = clamp(Math.round(p.x) - 128, 0, s.w - 256),
    cy = clamp(Math.round(p.y) - 88, 0, s.h - 176) - 32;
  ctx.save();
  ctx.translate(-cx, -cy);
  for (let x = 0; x < s.w; x += 16)
    for (let y = 0; y < s.h; y += 16) {
      let wall =
        !x ||
        !y ||
        x === s.w - 16 ||
        (y === s.h - 16 && abs(x + 8 - s.w / 2) > 16);
      if (wall) {
        box(x, y, 16, 16, 2, c);
        rect(x + 3, y + 3, 10, 10, a);
        rect(x + 4, y + 4, 8, 2, b);
      } else {
        rect(x, y, 16, 16, (x + y) % 32 ? a : b);
        rect(x + 1, y + 1, 2, 1, 4);
        rect(x + 14, y + 14, 1, 1, 4);
      }
    }
  for (let f of s.decor)
    if (f.counter) {
      box(f.x - 8, f.y - 8, 16, 16, a, c);
      icon(goods[id], f.x - 4, f.y - 5);
    } else plant(f.x, f.y + 8);
  if (id === 7) {
    box(117, 61, 22, 22, 0, 14);
    icon("disc", 120, 64, beat, 2);
  }
  for (let f of s.fixtures) {
    let x = f.x - 8,
      y = f.y - 8;
    rect(x + 2, y + 3, 16, 16, 0);
    box(x, y, 16, 16, f.open ? 3 : 2, f.open ? 4 : c);
    if (f.open) {
      rect(x + 2, y + 3, 12, 8, 0);
      rect(x + 6, y + 13, 4, 1, 1);
    } else if (f.fit) {
      for (let i = 2; i < 15; i += 3) rect(x + i, y + 1, 2, 13, 5);
    } else {
      icon(goods[id], x + 4, y + 3, beat);
      rect(x + 1, y + 12, 14, 2, c);
    }
    if (!f.open && g.power.radar && f.item === "package" && beat)
      mid("!", y - 9, 8, 1, f.x);
  }
  if (g.gift) {
    person(g, { x: 128, y: 56, d: 0, dy: 1 }, "clerk");
    for (let x of [96, 144]) icon("tv", x, 48, beat, 2);
    if (!g.intro) {
      box(120, 84, 16, 10, 3, 8);
      icon("box", 124, 78, beat);
    }
  }
  for (let t of g.toys) icon("bear", t.x - 4, t.y - 4, beat);
  person(g, p, "hero");
  effects(g, cx, cy);
  ctx.restore();
  if (g.intro) {
    if (g.gift) {
      box(32, 125, 192, 35, 0, 1);
      wrap(cave.slice(0, Math.floor((151 - g.intro) / 3)), 28).forEach((l, i) =>
        mid(l, 133 + i * 12),
      );
    } else {
      let i = copy.lines[id].length - Math.ceil(g.intro / 60),
        e = g.enemies[i] || g.enemies[0];
      if (e) bubble(e.x - cx, e.y - cy - 26, copy.lines[id][i]);
    }
  }
  mid(s.name, 213, c);
  mid(
    g.search
      ? labels.searching
      : touching(g)
        ? labels.press_x_to_search
        : labels.down_at_door_to_exit,
    225,
    8,
  );
  if (g.search) rect(78, 236, (g.search.n / g.search.total) * 100, 2, 10);
}
function directory(g) {
  rect(0, 0, 256, 240, 2);
  mid(labels.mall_directory, 10, 8, 2);
  for (let i = 0; i < 6; i++) {
    text(floors[i], 5, 45 + i * 21);
    rect(23, 52 + i * 21, 221, 1, 4);
  }
  let X = (x) => 24 + x * 0.28,
    Y = (y) => 52 + (y * 21) / 48;
  for (let c of g.cars) {
    rect(X(c.x) - 3, Y(c.min) - 9, 7, Y(c.max) - Y(c.min) + 9, 3);
    box(X(c.x) - 3, Y(c.y) - 9, 7, 9, 13, 12);
  }
  for (let a of stairs) line(X(a.x), Y(a.y), X(a.x + 48), Y(a.y + 48), 8);
  for (let s of g.stores) {
    let x = X(s.x),
      y = Y(s.y);
    box(
      x - 10,
      y - 10,
      20,
      10,
      s.clear ? 4 : !s.role ? 0 : s.role === 1 ? 5 : 13,
      g.room === s && g.clock % 30 < 15 ? 8 : 3,
    );
    if (g.power.radar && !s.clear && s.role === 1) small("!", x, y - 8);
  }
  small("CAR", X(500), 149, 10);
  if (!g.room && g.clock % 30 < 15) rect(X(g.p.x) - 2, Y(g.p.y) - 13, 5, 7, 10);
  ["PACKAGE", "CLEARED", "POWER-UP", "CLOSED"].forEach((s, i) => {
    box(13 + i * 59, 172, 7, 7, [5, 4, 13, 0][i], 4);
    small(s, 40 + i * 59, 173);
  });
  mid(labels.inventory, 190, 12);
  g.inventory.forEach((s, i) => mid(s, 202 + i * 10));
  small(labels.select_to_return, 128, 231);
}
const digits = (n) => String(n).padStart(6, "0").slice(-6);
function hud(g) {
  rect(0, 0, 256, 16, 0);
  text(digits(g.score), 3, 4, 8);
  text("PKG " + g.packages + "/6", 44, 4, g.packages === 6 ? 10 : 5);
  rect(91, 3, 9, 6, 17);
  rect(90, 2, 11, 3, 4);
  rect(91, 10, 10, 3, 5);
  text(g.lives, 103, 4);
  let p = g.power,
    k = p.food ? "food" : p.weapon ? "weapon" : p.speed ? "speed" : null;
  if (k) {
    small(
      powers[k === "food" ? 6 : k === "weapon" ? p.gun : p.shoe],
      151,
      3,
      10,
    );
    rect(
      119,
      11,
      (64 * p[k]) /
        (k === "food" ? 360 : k === "speed" && p.shoe === 7 ? 720 : 1200),
      2,
      10,
    );
  }
  if (p.armor) small("V", 187, 5, 12);
  if (p.radar) small("!", 193, 5, 8);
  if (g.alarm && g.time % 40 < 24) small("ALARM", 208, 5, 5);
  box(221, 1, 34, 14, 6, 3);
  let s = g.room ? g.room.name + "   " : "";
  mid(
    s
      ? (s + s).slice(
          Math.floor(g.time / 12) % s.length,
          (Math.floor(g.time / 12) % s.length) + 5,
        )
      : floors[clamp(Math.round(g.p.y / 48), 0, 5)],
    4,
    8,
    1,
    238,
  );
  if (g.banner) {
    let lines = wrap(g.msg, 38);
    box(7, 17, 242, 7 + lines.length * 10, 0, 8);
    lines.forEach((l, i) => mid(l, 21 + i * 10));
  }
}
function post(g, t) {
  box(48, 29, 160, 186, 1, 0);
  rect(49, 30, 158, 18, 14);
  mid("SPYGRAM", 32, 1, 2);
  rect(56, 53, 144, 90, 13);
  for (let i = 0; i < 12; i++)
    rect(56 + i * 12, 143 - ((i * 31) % 48), 12, (i * 31) % 48, 18);
  spr("herohang", 96, 57, false, 3);
  icon("phone", 147, 67, 1, 3);
  mid(g.post[0], 150, 0);
  mid(g.post[1], 160, 0);
  mid("♥ " + t * 13 + " LIKES", 177, 6);
  mid(g.post[2], 195, 15);
}
function draw(g) {
  rect(0, 0, 256, 240, 0);
  if (g.mode === "splash") return Flickersoft.draw(g.t, text, rect);
  if (g.mode === "title") return title(g);
  if (g.mode === "clear") {
    rect(0, 135, 256, 80, 3);
    for (let x = 0; x < 256; x += 68) {
      rect(x, 135, 18, 54, 4);
      rect(x, 160, 18, 6, 8);
      small("P", x + 9, 145, 0);
    }
    for (let i = 0; i < 256; i += 40) rect(i, 202, 24, 3, 8);
    let x = g.t * 1.5 - 12;
    car(x, 194);
    person(
      g,
      { x: x - 60, y: 194, d: 1 },
      "spy",
      g.t % 16 < 8 ? "walk" : "hang",
    );
    rect(x - 52, 162 + (g.t % 5), 5, 10, 1);
    mid("LOOP " + g.loop + " CLEAR", 24, 8, 2);
    [
      "PACKAGES   6 X 500",
      "TIME BONUS   " + g.bonus,
      "CLEAR BONUS  1000",
      "SCORE   " + digits(g.score),
    ].forEach((s, i) => {
      if (g.t > i * 24) mid(s, 54 + i * 18);
    });
    return;
  }
  if (g.mode === "news") {
    box(10, 15, 236, 210, 1, 4);
    mid(labels.the_daily_mall, 27, 0, 2);
    rect(20, 48, 216, 3, 0);
    wrap(g.head, 26).forEach((s, i) => mid(s, 62 + i * 12, 0));
    rect(24, 105, 94, 101, 4);
    spr("spyhang", 48, 119, false, 3);
    for (let i = 0; i < 20; i++)
      rect(130, 106 + i * 5, 80 + ((i * 5) % 19), 2, 3);
    return;
  }
  if (g.mode === "post") return post(g, g.t);
  ctx.save();
  if (g.shake) ctx.translate((g.shake % 3) - 1, (g.shake % 4) - 2);
  if (g.room && g.mode !== "over") room(g);
  else mall(g);
  ctx.restore();
  hud(g);
  if (g.fade) dim(0, 0, 256, 240, 1 - abs(10 - g.fade) / 11);
  if (g.dead) {
    dim(0, 0, 256, 240, 0.45);
    mid(labels.agent_down, 110, 5, 2);
  }
  if (g.mode === "arrival") {
    if (g.t >= 120 && g.t < 125) rect(0, 16, 256, 224, 1);
    else if (g.t >= 125) post(g, g.t - 125);
  }
  if (g.mode === "continue") {
    let n = 9 - Math.floor(g.t / 60);
    dim(0, 0, 256, 240, 0.8);
    mid(labels.continue, 60, 1, 2);
    mid(n, 90, n <= 3 ? 5 : 8, 5);
    mid("CONTINUES LEFT: " + g.continues, 150);
    mid(labels.press_start, 175, 10);
  }
  if (g.mode === "over") {
    for (let i = 0; i < Math.min(60, g.t / 2); i++) {
      rect(0, i * 4, 256, 4, 3);
      rect(0, i * 4, 256, 1, 4);
    }
    box(17, 75, 222, 91, 0, 4);
    if (g.t < 150)
      closing
        .slice(0, g.t / 3)
        .split("|")
        .forEach((s, i) => mid(s, 101 + i * 15));
    else {
      mid(labels.game_over, 92, 5, 2);
      mid("SCORE " + digits(g.score), 122);
      mid("HIGH  " + digits(g.high), 139, 8);
    }
  }
  if (g.overlay === "T") {
    dim(0, 0, 256, 240, 0.72);
    if (g.clock % 60 < 45) mid(labels.pause, 108, 8, 3);
  }
  if (g.overlay === "S") directory(g);
}
