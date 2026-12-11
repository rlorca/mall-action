const palette =
  "080716 fff8db 111432 303763 888cc5 ff374d 881f4b ff873b ffdf58 89412e 57f29b 098485 54e4ff 2456c4 ff54aa 782c9e ff9ed6 ffb47e 21215a bbbdd6 42338c 195789 653367 eeeaff"
    .split(" ")
    .map((c) => "#" + c);
let ctx;
function rect(x, y, w, h, c) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = palette[c];
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function box(x, y, w, h, c, b = 1) {
  rect(x, y, w, h, b);
  rect(x + 1, y + 1, w - 2, h - 2, c);
}
function line(x, y, u, v, c) {
  let n = Math.max(abs(u - x), abs(v - y), 1);
  for (let i = 0; i <= n; i++)
    rect(x + ((u - x) * i) / n, y + ((v - y) * i) / n, 1, 1, c);
}
function dim(x, y, w, h, a = 0.5) {
  ctx.globalAlpha = a;
  rect(x, y, w, h, 0);
  ctx.globalAlpha = 1;
}
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?.,-+/:()'#%&*♥$;>";
const columns =
  "7e0909097e 7f49494936 3e41414122 7f4141221c 7f49494941 7f09090901 3e4149497a 7f0808087f 00417f4100 2040413f01 7f08142241 7f40404040 7f020c027f 7f0408107f 3e4141413e 7f09090906 3e4151215e 7f09192946 2649494932 01017f0101 3f4040403f 1f2040201f 7f2018207f 6314081463 0304780403 6151494543 3e5149453e 00427f4000 6251494946 2241494936 1814127f10 2745454539 3e49494932 0171090503 3649494936 264949493e 00005f0000 0201510906 0000600000 0040300000 0808080808 08083e0808 6010080403 0000360000 001c224100 0041221c00 0000030000 147f147f14 2313086462 3649552250 14083e0814 0e1f3e1f0e 244a7f2912 0040360000 0041221408".split(
    " ",
  );
const mini =
  "75755 65656 74447 65556 74647 74644 74557 55755 72227 11157 55655 44447 57755 57775 75557 75744 75573 75655 74717 72222 55557 55552 55775 55255 55222 71247 75557 26227 71747 71717 55711 74717 74757 71111 75757 75717 22202 71202 00002 00024 00700 02720 11244 02020 12421 42124 22000 57575 51245 25753 05250 57772 36726 02024 42124".split(
    " ",
  );
function text(str, x, y, c = 1, z = 1, tiny = false) {
  for (let k of String(str)) {
    let j = alphabet.indexOf(k);
    if (j >= 0)
      for (let i = 0; i < (tiny ? 3 : 5); i++)
        for (let r = 0; r < (tiny ? 5 : 7); r++)
          if (
            tiny
              ? mini[j][r] & (4 >> i)
              : parseInt(columns[j].slice(i * 2, i * 2 + 2), 16) & (1 << r)
          )
            rect(x + i * z, y + r * z, z, z, c);
    x += (tiny ? 4 : 6) * z;
  }
}
function mid(s, y, c = 1, z = 1, x = 128, t = false) {
  text(
    s,
    x - Math.floor(((String(s).length * (t ? 4 : 6) - 1) * z) / 2),
    y,
    c,
    z,
    t,
  );
}
const small = (s, x, y, c = 1) => mid(s, y, c, 1, x, true);
// Indexed sprites. Zero is transparent, every frame has a private three-ink palette.
const sprites = {};
function make(name, w, h, inks, paint) {
  let pixels = new Uint8Array(w * h);
  function fill(x, y, a, b, i) {
    for (let v = y; v < y + b; v++)
      for (let u = x; u < x + a; u++)
        if (u >= 0 && u < w && v >= 0 && v < h) pixels[v * w + u] = i;
  }
  paint(fill);
  sprites[name] = { w, h, inks, pixels };
}
function spr(name, x, y, flip = false, z = 1) {
  let { w, h, inks, pixels } = sprites[name];
  for (let i = 0; i < pixels.length; i++)
    if (pixels[i])
      rect(
        x + (flip ? w - 1 - (i % w) : i % w) * z,
        y + Math.floor(i / w) * z,
        z,
        z,
        inks[pixels[i] - 1],
      );
}
for (let [who, inks] of Object.entries({
  hero: [0, 5, 17],
  spy: [0, 3, 1],
  cop: [0, 13, 17],
  mop: [0, 11, 19],
  walker: [0, 14, 1],
  clerk: [0, 15, 1],
})) {
  for (let pose of [
    "idle",
    "walk",
    "fire",
    "duck",
    "kick",
    "hang",
    "hold",
    "back",
    "front",
    "down",
    "low",
  ]) {
    let top = ["back", "front", "down"].includes(pose),
      h = top ? 16 : 24;
    make(who + pose, 16, h, inks, (f) => {
      let y = pose === "duck" || pose === "low" ? 9 : 0,
        b = h - 7;
      f(4, b - 1, 8, 7, 1);
      f(7, b + 2, 2, 5, 0);
      if (pose === "walk" || pose === "kick") {
        f(3, b, 10, 8, 0);
        f(2, b, 5, 5, 1);
        f(0, b + 3, 4, 2, 1);
        f(9, b, 4, 7, 1);
        f(10, b + 5, 5, 2, 1);
      } else {
        f(4, h - 2, 4, 2, 1);
        f(9, h - 2, 5, 2, 1);
      }
      if (pose === "kick") {
        f(9, b, 7, 7, 0);
        f(8, b - 3, 8, 4, 1);
        f(14, b - 5, 2, 3, 1);
      }
      f(3, y + 8, 10, b - y - 6, 1);
      f(4, y + 8, 8, b - y - 7, 2);
      f(2, b - 2, 11, 3, 2);
      f(3, b - 3, 9, 1, 1);
      f(7, y + 9, 3, 3, 3);
      f(8, y + 10, 1, 3, 1);
      f(4, y + 2, 9, 7, 1);
      f(7, y + 3, 6, 5, 3);
      f(5, y + 5, 2, 2, 3);
      f(11, y + 4, 1, 2, 1);
      f(12, y + 5, 2, 1, 3);
      f(4, y + 1, 10, 3, 1);
      f(3, y + 2, 4, 5, 1);
      f(6, y, 6, 2, 1);
      if (who === "spy" || who === "cop") {
        f(2, y + 3, 13, 1, 1);
        f(5, y + 2, 7, 1, 2);
        f(8, y + 4, 6, 2, 1);
        f(9, y + 4, 1, 1, 3);
      }
      if (who === "walker" || who === "clerk") {
        f(4, y + 1, 8, 3, 3);
        f(3, y + 3, 3, 3, 3);
        f(3, y + 3, 10, 1, 2);
      }
      if (pose === "back") f(4, 2, 9, 6, 1);
      if (pose === "front") {
        f(5, 4, 7, 4, 3);
        f(6, 4, 1, 2, 1);
        f(10, 4, 1, 2, 1);
      }
      if (["low", "fire", "kick"].includes(pose)) {
        f(7, y + 9, 9, 2, 1);
        f(5, y + 10, 6, 2, 2);
        f(10, y + 10, 3, 2, 3);
      } else if (["hang", "hold"].includes(pose))
        for (let i of [1, 13]) {
          f(i, 1, 2, 10, 2);
          f(i, 0, 2, 3, 3);
        }
      else {
        f(3, y + 10, 3, 4, 2);
        f(3, y + 14, 3, 2, 3);
      }
    });
  }
}
const icons = {
  tv: "11111111/12222221/12333221/12222221/11111111/00333300",
  dress: "00300300/02222220/00222200/00233200/02222220/22222222/00300300",
  chair: "02220000/02320000/02222220/33333333/22222222/01100110",
  game: "00033000/22222222/23111132/23222232/22222222/11000011",
  bear: "22000022/22222222/22322322/02233220/22222222/02222220/22200222",
  tape: "22222222/23333332/21111112/21311312/22222222",
  lava: "00330000/00220000/02332000/02222000/02322000/22222200/03333000",
  disc: "00222200/02233220/22311322/22311322/02233220/00222200",
  bot: "00033000/22222222/21311312/22222222/03333330/22000022",
  dog: "00222000/02232200/02232200/02232200/00222000/00030000/00030000",
  shoe: "22000000/22200000/23222000/22222220/33333333",
  book: "22233222/23233232/23233232/22233222/11111111",
  rocket: "00020000/00222000/00232000/02222200/02222200/02030200/00030000",
  ball: "00222200/02323220/22322322/33333333/22322322/02323220/00222200",
  box: "22233222/33333333/22333322/22233222/22233222/11111111",
  phone: "00300000/00300000/02222200/02333200/02222200/02323200/02222200",
};
for (let [k, v] of Object.entries(icons))
  for (let i = 0; i < 2; i++)
    make(
      k + i,
      8,
      8,
      [
        0,
        [7, 12, 14, 10, 16, 8, 19][(Object.keys(icons).indexOf(k) + i) % 7],
        1,
      ],
      (f) =>
        v
          .split("/")
          .forEach((row, y) => [...row].forEach((c, x) => f(x, y, 1, 1, +c))),
    );
const goods = [
  "dress",
  "tv",
  "chair",
  "game",
  "bear",
  "tape",
  "lava",
  "disc",
  "bot",
  "dog",
  "tv",
  "shoe",
  "book",
];
function icon(k, x, y, i = 0, z = 1) {
  spr(k + (i & 1), x, y, false, z);
}
