// Optional real-time regression run against npm run dev. Requires Playwright.
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
(async () => {
  let b = await chromium.launch({ executablePath: process.env.CHROME }),
    p = await b.newPage({ viewport: { width: 768, height: 720 } }),
    errors = [];
  try {
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    let wait = (n) => p.waitForTimeout(n),
      snap = async (s) => {
        await wait(50);
        await p.screenshot({ path: s + ".png" });
      },
      key = (k) => p.keyboard.press(k),
      run = (s) => p.evaluate(s);
    let url = "http://127.0.0.1:8076/dist/?seed=5";
    await p.goto(url);
    await wait(5100);
    await snap("title");
    await key("Enter");
    await wait(950);
    await snap("arrival");
    await p.goto(url + "&debug=1");
    await run("window.g=gameContext");
    let until = async (s) => {
      console.log(s);
      await p.waitForFunction(s, null, { timeout: 6500 });
    };
    let hold = async (k, s) => {
      await p.keyboard.down(k);
      await until(s);
      await p.keyboard.up(k);
    };
    await key("Enter");
    await until('g.t>=130&&g.mode==="arrival"');
    await key("x");
    await until('g.mode==="play"');
    await hold("ArrowRight", "g.p.x>=138");
    await hold("ArrowDown", "g.p.y>=18");
    await until("g.p.y===48");
    await snap("mall");
    await hold("ArrowLeft", "g.p.x<=73");
    await key("ArrowUp");
    await until("g.room?.id===0&&!g.fade");
    await snap("store");
    for (let id of [0, 1, 4, 7, 9, 11]) {
      if (id) {
        await run(
          "Object.assign(g.p,{x:g.stores[" +
            id +
            "].x,y:g.stores[" +
            id +
            "].y})",
        );
        await key("ArrowUp");
        await until("g.room?.id===" + id + "&&!g.fade");
      }
      await run(
        "(()=>{let f=g.room.fixtures.find(f=>f.item==='package');Object.assign(g.p,{x:f.x,y:f.y+15});g.inv=240})()",
      );
      await key("x");
      await until("g.search||g.room.clear");
      await until("!g.search");
      if (!(await run("g.room.clear"))) await key("x");
      await until("g.room.clear&&!g.hold");
      await run("Object.assign(g.p,{x:128,y:152})");
      await hold("ArrowDown", "!!g.fade");
      await until("!g.room&&!g.fade");
    }
    await key("Tab");
    await until('g.overlay==="S"');
    await snap("map");
    await key("Tab");
    await until("!g.overlay");
    await key("Enter");
    await until('g.overlay==="T"');
    await key("Enter");
    await until("!g.overlay");
    await run("Object.assign(g.p,{x:280,y:48})");
    await key("ArrowDown");
    await until("g.p.y===96");
    await run(
      "g.p.x=185;g.p.d=1;g.seed=999;spawn(g,{x:237,y:96});g.enemies[0].volley=true",
    );
    await key("z");
    await until("g.score>=3100");
    await run("g.p.d=-1;g.p.x=204");
    await wait(420);
    await key("z");
    await until("g.lamps.some(l=>l.broken)");
    await run("Object.assign(g.p,{x:500,y:240})");
    await key("ArrowUp");
    await until('g.mode==="clear"');
    for (let m of ["news", "post", "arrival"]) {
      await wait(150);
      await key("Enter");
      await until('g.mode==="' + m + '"');
    }
    await until("g.t>=130");
    await key("x");
    await until('g.mode==="play"&&g.loop===2');
    for (let i = 0; i < 2; i++) {
      await run("g.lives=1;g.continues=" + (i ? 0 : 3) + ";hurt(g,true)");
      await until(i ? 'g.mode==="over"&&g.t>=160' : 'g.mode==="continue"');
      if (!i) {
        await key("Enter");
        await until("g.lives===3");
      }
    }
  } finally {
    console.log("Browser errors", errors);
    await b.close();
    if (errors.length) process.exitCode = 1;
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
