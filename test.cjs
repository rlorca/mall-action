const fs = require("node:fs"),
  vm = require("node:vm");
const source = fs
  .readFileSync("index.html", "utf8")
  .matchAll(/src="(.+?\.js)"/g);
vm.runInNewContext(
  [...source].map((m) => fs.readFileSync(m[1], "utf8")).join("\n") +
    "\n" +
    fs.readFileSync("rules.spec", "utf8"),
  {
    test: require("node:test"),
    assert: require("node:assert/strict"),
    console,
  },
);
