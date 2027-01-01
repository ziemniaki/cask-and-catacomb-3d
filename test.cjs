const els = {};
const fs = require("fs"),
  vm = require("vm"),
  THREE = require("./three.min.js");
let ctx = {
  atob,
  THREE: {
    ...THREE,
    WebGLRenderer: class {
      setPixelRatio() {}
      setSize() {}
      render(scene) {
        scene.traverse((o) => {
          if (o.isMesh && !o.material) throw Error("Missing material");
        });
      }
    },
  },
  document: {
    addEventListener(name, callback) {
      this["on" + name] = callback;
    },
    body: { prepend() {}, classList: { toggle() {} } },
    getElementById(id) {
      return (els[id] ??= { style: {}, dataset: {}, blur() {} });
    },
  },
  performance,
  innerWidth: 1000,
  innerHeight: 650,
  devicePixelRatio: 1,
  navigator: {},
  window: {},
  requestAnimationFrame() {},
  onresize: null,
  onkeydown: null,
  onkeyup: null,
  onblur: null,
  oncontextmenu: null,
  console,
};
vm.runInNewContext(
  "'use strict';" +
    fs.readFileSync("actors.js", "utf8") +
    fs.readFileSync("props.js", "utf8") +
    fs.readFileSync("flood.js", "utf8") +
    fs.readFileSync("flensing.js", "utf8") +
    fs.readFileSync("cinema.js", "utf8") +
    fs.readFileSync("cast.js", "utf8") +
    fs.readFileSync("opening.js", "utf8") +
    fs.readFileSync("keepsakes.js", "utf8") +
    fs.readFileSync("registrar.js", "utf8") +
    fs.readFileSync("bindery.js", "utf8") +
    fs.readFileSync("cellar.js", "utf8") +
    fs.readFileSync("swordplay.js", "utf8") +
    fs.readFileSync("boneworks.js", "utf8") +
    fs.readFileSync("gallery.js", "utf8") +
    fs.readFileSync("warrants.js", "utf8") +
    fs.readFileSync("astral.js", "utf8") +
    fs.readFileSync("pages.js", "utf8") +
    fs.readFileSync("library.js", "utf8") +
    fs.readFileSync("controls.js", "utf8") +
    fs.readFileSync("game.js", "utf8") +
    fs.readFileSync("route.test.js", "utf8"),
  ctx,
);
