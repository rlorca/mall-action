const keys = {
  w: "U",
  a: "L",
  s: "D",
  d: "R",
  z: "A",
  j: "A",
  x: "B",
  k: "B",
  c: "C",
  m: "M",
};
function mapped(e) {
  return (
    keys[e.key.toLowerCase()] ||
    keys[e.code.replace("Key", "").toLowerCase()] ||
    {
      ArrowUp: "U",
      ArrowDown: "D",
      ArrowLeft: "L",
      ArrowRight: "R",
      Tab: "S",
      ShiftLeft: "S",
      ShiftRight: "S",
      Space: "B",
      Enter: "T",
    }[e.code]
  );
}
function input() {
  let down = new Map(),
    queue = [],
    prior = "";
  return {
    down(e) {
      let k = mapped(e);
      if (!k || e.repeat || down.has(e.code)) return;
      down.set(e.code, k);
      queue.push(k);
    },
    up(e) {
      down.delete(e.code);
    },
    clear() {
      down.clear();
      queue = [];
      prior = "";
    },
    poll(pad = "") {
      for (let k of pad) if (!prior.includes(k)) queue.push(k);
      prior = pad;
      let edges = "";
      while (queue.length && !edges.includes(queue[0])) edges += queue.shift();
      let h = [...down.values()].join("") + pad + edges;
      return [h, edges];
    },
  };
}
function fixed(step) {
  let debt = 0;
  return (ms) => {
    debt = Math.min(debt + ms * 60, 5000);
    while (debt >= 1000) {
      step();
      debt -= 1000;
    }
  };
}
function boot() {
  let screen = document.querySelector("canvas"),
    out = screen.getContext("2d"),
    buf = document.createElement("canvas");
  if (!out) {
    document.body.textContent = "Canvas 2D graphics support required";
    return;
  }
  buf.width = 256;
  buf.height = 240;
  ctx = buf.getContext("2d");
  let args = new URLSearchParams(location.search),
    g = game(
      +(args.get("seed") ?? Date.now()) >>> 0,
      args.get("debug") === "1",
    ),
    pad = input(),
    crt = true,
    mute = false,
    notice = "",
    ttl = 0,
    z,
    shade;
  try {
    crt = localStorage.mallCRT !== "off";
  } catch {}
  function resize() {
    z = Math.max(1, Math.floor(Math.min(innerWidth / 256, innerHeight / 240)));
    screen.width = z * 256;
    screen.height = z * 240;
    out.imageSmoothingEnabled = false;
    shade = out.createRadialGradient(
      128 * z,
      120 * z,
      63 * z,
      128 * z,
      120 * z,
      182 * z,
    );
    shade.addColorStop(0, "#0000");
    shade.addColorStop(1, "#0009");
  }
  resize();
  onresize = resize;
  onkeydown = (e) => {
    if (!e.metaKey && !e.ctrlKey && mapped(e)) {
      e.preventDefault();
      unlock();
      pad.down(e);
    }
  };
  onkeyup = (e) => pad.up(e);
  onblur = () => pad.clear();
  onpointerdown = unlock;
  function pads() {
    let h = "";
    for (let p of navigator.getGamepads?.() || [])
      if (p) {
        for (let [i, k] of [
          [0, "A"],
          [1, "B"],
          [8, "S"],
          [9, "T"],
          [12, "U"],
          [13, "D"],
          [14, "L"],
          [15, "R"],
        ])
          if (p.buttons[i]?.pressed) h += k;
        let [x, y] = p.axes;
        h += x < -0.45 ? "L" : x > 0.45 ? "R" : "";
        h += y < -0.45 ? "U" : y > 0.45 ? "D" : "";
      }
    if (h && !ac) unlock();
    return h;
  }
  function update() {
    let [h, e] = pad.poll(pads());
    if (ttl) ttl--;
    if (e.includes("C")) {
      crt = !crt;
      try {
        localStorage.mallCRT = crt ? "on" : "off";
      } catch {}
      notice = crt ? labels.crt_on : labels.crt_off;
      ttl = 90;
    }
    if (e.includes("M")) {
      mute = !mute;
      notice = mute ? labels.sound_off : labels.sound_on;
      ttl = 90;
    }
    tick(g, h.replace(/[CM]/g, ""), e.replace(/[CM]/g, ""));
    music(g, mute);
  }
  function render() {
    if (args.get("gallery") === "1") {
      rect(0, 0, 256, 240, 3);
      Object.keys(sprites).forEach((k, i) =>
        spr(
          k,
          4 + (i % 14) * 18,
          8 + Math.floor(i / 14) * 28,
          g.clock % 60 < 30,
        ),
      );
    } else draw(g);
    if (ttl) {
      box(88, 214, 80, 16, 0, 12);
      mid(notice, 218);
    }
    if (!crt) {
      out.drawImage(buf, 0, 0, screen.width, screen.height);
      return;
    }
    out.fillStyle = "#050411";
    out.fillRect(0, 0, screen.width, screen.height);
    for (let y = 0; y < 240; y++) {
      let inset = Math.round(3 * z * ((y - 120) / 120) ** 4);
      out.drawImage(buf, 0, y, 256, 1, inset, y * z, 256 * z - 2 * inset, z);
      out.fillStyle =
        "rgba(0,0,12," +
        ((z > 1 ? 0.22 : 0.02) + ((y * 157 + g.clock * 17) % 31) / 900) +
        ")";
      out.fillRect(0, y * z, screen.width, 1);
    }
    out.fillStyle = shade;
    out.fillRect(0, 0, screen.width, screen.height);
  }
  let last = performance.now(),
    run = fixed(update);
  function frame(t) {
    if (!g.stop) run(t - last);
    last = t;
    render();
    requestAnimationFrame(frame);
  }
  if (args.get("debug") === "1")
    Object.assign(window, {
      gameContext: g,
      step(n, h = "") {
        while (n-- > 0) tick(g, h);
        render();
        return g;
      },
    });
  requestAnimationFrame(frame);
}
if (typeof document !== "undefined") boot();
