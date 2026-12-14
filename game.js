"use strict";
const T = THREE,
  $ = (s) => document.getElementById(s),
  pi = Math.PI,
  { sin, cos, abs, hypot, min, max } = Math,
  clamp = (n, a, b) => max(a, min(b, n));
const renderer = createRenderer(),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(54, 1, 0.08, 180);
document.body.prepend(renderer.domElement);
let portrait;
function resize() {
  portrait = innerWidth / innerHeight < 0.8;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(
    min(
      devicePixelRatio,
      1.65,
      Math.sqrt(2350000 / (innerHeight * innerWidth)),
    ),
  );
  renderer.setSize(innerWidth, innerHeight);
}
onresize = resize;
resize();
const sun = new T.DirectionalLight(0xffe6be, 2.1);
sun.position.set(-6, 10, 5);
scene.add(sun, new T.HemisphereLight(0xfff4ff, 0xd1a2ed, 1.72));
const rim = new T.DirectionalLight(0xffb255, 2.2);
rim.position.set(3, 3, -7);
scene.add(rim);
const gold = 0xf5ab39,
  light = 0xffe69f,
  ink = 0x211c39,
  red = 0xc51c38,
  steel = 0x839bb6,
  oak = 0x834125;
const cube = new T.BoxGeometry(),
  round = new T.DodecahedronGeometry(0.55),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  cone = new T.CylinderGeometry(0.01, 0.5, 1, 9),
  gem = new T.OctahedronGeometry(0.5),
  hoop = new T.TorusGeometry(0.5, 0.045, 6, 36),
  mats = new Map();
function group(parent, x = 0, y = 0, z = 0) {
  let a = new T.Group();
  parent.add(a);
  a.position.set(x, y, z);
  return a;
}
function mesh(g, shape, c, x, y, z, w = 1, h = w, d = w, lit = true) {
  let key = c + "_" + lit;
  if (!mats.has(key))
    mats.set(
      key,
      lit
        ? new T.MeshLambertMaterial({ color: c, flatShading: true })
        : new T.MeshBasicMaterial({ color: c }),
    );
  let a = new T.Mesh(shape, mats.get(key));
  a.position.set(x, y, z);
  a.scale.set(w, h, d);
  g.add(a);
  return a;
}
const box = (g, ...p) => mesh(g, cube, ...p),
  ball = (g, ...p) => mesh(g, round, ...p),
  cyl = (g, ...p) => mesh(g, tube, ...p),
  tip = (g, ...p) => mesh(g, cone, ...p);
// Batch stationary props by geometry and surface.
function batch(g) {
  let bins = new Map();
  g.updateWorldMatrix(true, true);
  let inv = g.matrixWorld.clone().invert();
  g.traverse((o) => {
    if (!o.isMesh) return;
    let k = o.geometry.id + ":" + o.material.id;
    if (!bins.has(k)) bins.set(k, []);
    bins.get(k).push(o);
  });
  g.clear();
  for (let items of bins.values()) {
    let a = new T.InstancedMesh(
      items[0].geometry,
      items[0].material,
      items.length,
    );
    items.forEach((v, i) =>
      a.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, v.matrixWorld)),
    );
    g.add(a);
  }
}
function knight(parent, color = red, metal = steel) {
  let a = group(parent),
    body = group(a),
    head = group(body, 0, 1.28),
    feet = [],
    arm = group(body, -0.45, 0.84);
  for (let s of [-1, 1]) {
    let f = group(a, s * 0.195, 0.42);
    feet.push(f);
    cyl(f, ink, 0, -0.13, 0, 0.26, 0.34);
    box(f, 0x462536, 0, -0.3, 0.05, 0.32, 0.24, 0.46);
    box(f, gold, 0, -0.2, 0, 0.34, 0.06, 0.36);
    ball(body, metal, s * 0.41, 0.88, 0, 0.42, 0.4, 0.49);
    ball(body, 0x492134, s * 0.48, 0.6, 0.11, 0.29, 0.32, 0.32);
    cyl(head, gold, s * 0.464, 0, 0, 0.24, 0.11).rotation.z = pi / 2;
    box(head, 0xffdb73, s * 0.155, 0.012, 0.462, 0.071, 0.122, 0.035, false);
  }
  cyl(body, metal, 0, 0.69, 0, 0.73, 0.62, 0.56);
  cyl(body, 0x4c2634, 0, 0.53, 0, 0.78, 0.14, 0.6);
  box(body, gold, 0, 0.53, 0.307, 0.19, 0.15, 0.06);
  ball(head, metal, 0, 0.05, 0, 1.02, 1.04, 1);
  cyl(head, ink, 0, 0, 0, 1, 0.32, 0.91);
  for (let s of [-1, 1]) cyl(head, gold, 0, s * 0.164, 0, 1.035, 0.056, 0.96);
  box(head, light, 0, 0.09, 0.46, 0.075, 0.4, 0.08);
  cyl(head, gold, 0, 0.52, 0, 0.22, 0.21);
  for (let i = 0; i < 8; i++)
    ball(
      head,
      i < 4 ? color : 0x9c1233,
      0,
      0.68 + 0.13 * sin(i * 0.65) - i * 0.041,
      -i * 0.12,
      0.31 - i * 0.02,
      0.38 - i * 0.025,
      0.33,
    );
  cyl(body, color, 0, 1.01, 0, 0.96, 0.2, 0.91);
  let cape = group(body, 0, 1, -0.38);
  box(cape, color, 0, -0.394, 0, 0.84, 0.83, 0.09);
  box(cape, gold, 0, -0.73, -0.052, 0.83, 0.052, 0.025);
  mesh(cape, gem, light, 0, -0.38, -0.068, 0.3, 0.44, 0.049);
  cyl(arm, oak, 0, -0.09, 0.26, 0.107, 0.52).rotation.x = pi / 2;
  box(arm, gold, 0, -0.09, 0.51, 0.52, 0.13, 0.115);
  box(arm, 0xe1ffff, 0, -0.09, 1, 0.206, 0.078, 0.96);
  mesh(arm, gem, 0xc3eeff, 0, -0.09, 1.45, 0.21, 0.08, 0.42);
  arm.rotation.y = -0.49;
  arm.rotation.x = -0.48;
  if (parent === scene) batch(head);
  return { a, feet, arm, cape, body };
}
function cat(g, x, z, dark) {
  let a = group(g, x, 0, z),
    c = dark ? ink : 0xe6781d;
  ball(a, c, 0, 0.36, 0, 0.66, 0.68, 0.85);
  ball(a, c, 0, 0.72, 0.24, 0.84, 0.74, 0.72);
  ball(a, 0xffefcc, 0, 0.54, 0.49, 0.5, 0.38, 0.28);
  for (let s of [-1, 1]) {
    tip(a, c, s * 0.25, 1.05, 0.24, 0.35, 0.47);
    box(a, ink, s * 0.164, 0.76, 0.58, 0.075, 0.13, 0.06);
    ball(a, 0xffefcc, s * 0.18, 0.12, 0.19, 0.23, 0.25, 0.32);
  }
  box(a, 0xf1818d, 0, 0.64, 0.65, 0.1, 0.07, 0.07);
  cyl(a, c, 0.27, 0.54, -0.43, 0.13, 0.87).rotation.z = -0.42;
  a.rotation.y = x < 0 ? 0.65 : -0.65;
}
function cask(g, x, z) {
  let a = group(g, x, 0.59, z);
  cyl(a, oak, 0, 0, 0, 1.01, 1.18);
  cyl(a, 0xb36a2d, 0, 0.59, 0, 0.85, 0.025);
  for (let y of [-0.47, 0, 0.47]) cyl(a, 0x38334a, 0, y, 0, 1.06, 0.105);
  for (let i = 0; i < 10; i++) {
    let b = group(a);
    b.rotation.y = (i * pi) / 5;
    box(b, 0x5a281d, 0, 0, 0.49, 0.025, 1.16, 0.025);
  }
}
let seed = 1;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function tower(g, x, y, z, r, h, roof = true) {
  let a = group(g, x, y, z);
  cyl(a, 0x5b5479, 0, -h / 2, 0, r, h);
  for (let v of [0, -0.45, -h * 0.5]) cyl(a, 0x393559, 0, v, 0, r * 1.14, 0.28);
  for (let i = 0; i < 8; i++) {
    let b = group(a);
    b.rotation.y = (i * pi) / 4;
    box(b, 0x726589, 0, 0.38, r * 0.46, r * 0.23, 1, r * 0.14);
    for (let j = 0; j < 2; j++)
      box(b, 0xffce68, 0, -1.7 - j * 3, r * 0.496, 0.28, 1, 0.09, false);
  }
  if (roof) {
    tip(a, 0x293262, 0, r * 0.75, 0, r * 1.36, r * 1.65);
    cyl(a, gold, 0, r * 1.63, 0, 0.11, 1.8);
    ball(a, gold, 0, r * 1.85, 0, 0.34);
    box(a, red, 0.92, r * 1.71, 0, 1.84, 0.63, 0.1);
  }
}
function lamp(g, x, z) {
  cyl(g, ink, x, 0.74, z, 0.14, 1.5);
  for (let y of [1, 1.52]) cyl(g, gold, x, y, z, 0.35, 0.16);
  ball(g, 0xff8a15, x, 1.94, z, 0.52, 0.83, 0.52, false);
  tip(g, 0xffdf62, x, 2.23, z, 0.41, 0.8, 0.41, false);
}
function pine(g, x, z, h) {
  cyl(g, oak, x, h * 0.26, z, 0.29, h * 0.52);
  for (let i = 0; i < 3; i++)
    tip(
      g,
      [0x174352, 0x156062, 0x2d836e][i],
      x,
      h * (0.45 + i * 0.19),
      z,
      h * (0.62 - 0.12 * i),
      h * 0.58,
    );
}
const backdrop = group(scene);
const sky = new T.Mesh(
  new T.SphereGeometry(130, 40, 28),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new T.Vector3() },
      edge: { value: new T.Vector3() },
    },
    vertexShader:
      "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 v;uniform vec3 top,edge;
 void main(){vec3 n=normalize(v);float t=n.y;
 vec3 c=mix(edge,top,smoothstep(-.1,.55,t));
 c=mix(c,vec3(.29,.16,.41),smoothstep(.0,.68,-t));
 float d=distance(n,normalize(vec3(.32,.23,-1.)));
 c+=vec3(.5,.3,.11)*exp(-d*5.)+vec3(.62,.85,.72)*(1.-smoothstep(.093,.095,d));
 gl_FragColor=vec4(c,1.);}`,
  }),
);
scene.add(sky);
for (let i = 0; i < 50; i++) {
  let x = rand() * 180 - 90,
    z = -55 - rand() * 29;
  tip(backdrop, 0x483768, x, -14, z, 12 + rand() * 20, 19 + rand() * 34);
  ball(
    backdrop,
    0xffce9e,
    x,
    rand() * 25 - 4,
    z,
    6 + rand() * 21,
    0.4 + rand() * 1.25,
    4,
  );
}
for (let s of [-1, 1])
  for (let i = 0; i < 11; i++) {
    let x = s * (15 + rand() * 32),
      z = -i * 6 + 10;
    tower(backdrop, x, rand() * 17 - 5, z, 3 + rand() * 5, 32, rand() > 0.26);
  }
batch(backdrop);
const sparks = new T.BufferGeometry();
sparks.setAttribute(
  "position",
  new T.Float32BufferAttribute(
    Array.from({ length: 1350 }, () => rand() * 58 - 29),
    3,
  ),
);
const dust = new T.Points(
  sparks,
  new T.PointsMaterial({ color: 0xffe19a, size: 0.075 }),
);
scene.add(dust);
const hero = knight(scene),
  shadow = cyl(scene, 0x291e39, 0, 0, 0, 1, 0.016, 0.78, false);
shadow.material = new T.MeshBasicMaterial({
  color: 0x190f31,
  transparent: true,
  opacity: 0.45,
});
const arc = mesh(
  hero.a,
  new T.TorusGeometry(1.43, 0.062, 5, 28, 3.8),
  0xffec94,
  0,
  0.77,
  0,
  1,
  1,
  1,
  false,
);
arc.visible = false;
arc.rotation.x = pi / 2;
arc.rotation.z = -0.33;
let traps = [],
  world,
  stat,
  platforms,
  loot,
  enemies,
  door,
  goal,
  level = 0,
  mode = "menu",
  time = 0,
  run = 0,
  goldCount = 0,
  health = 12,
  relics = 0,
  checkpoint,
  notice = 0;
const names = [
  "The Tavern",
  "The Sunlit Clearing",
  "The Smuggler’s Vault",
  "The Last Belfry",
  "Barrel Rot",
  "The Crown Vaults",
  "The Red Gallery",
  "The Shadow Steps",
  "The Astral Engine",
  "The Starless Orrery",
  "The Reliquary",
  "The Royal Portal",
  "The Last Crossing",
  "The Tavern",
];
const fights = ["Dame Vesper", "Ash the Unbound", "Sister Meridian"];
const gifts = [
  "Vesper’s Spur • +8% speed",
  "Ash’s Sash • +12% dash speed",
  "Meridian’s Lens • faster strikes",
];
const p = hero.a.position;
function platform(x, y, z, w, d, type = "stone") {
  let a = group(type === "move" ? world : stat, x, y, z),
    q = { x, y, z, w, d, type, a, base: x };
  platforms.push(q);
  let grass = [0, 1, 3, 13].includes(level),
    wood = type === "move" || type === "wood";
  box(a, wood ? oak : 0x423e61, 0, -0.52, 0, w, 1, d);
  if (!wood) {
    box(a, 0x686281, 0, -1.08, 0, w * 0.94, 0.34, d * 0.94);
    box(a, 0x3d3754, 0, -2.14, 0, w * 0.83, 2, d * 0.83);
    for (let i = 0; i < 6; i++)
      ball(
        a,
        0x393450,
        (rand() - 0.5) * w * 0.67,
        -3.68,
        (rand() - 0.5) * d * 0.67,
        w * 0.39,
        rand() * 4 + 2,
        d * 0.41,
      );
  }
  box(a, wood ? gold : 0x968499, 0, -0.31, 0, w + 0.09, 0.12, d + 0.09);
  let nx = wood ? 1 : Math.ceil(w / 1.35),
    nz = Math.ceil(d / (wood ? 0.55 : 1.35));
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      let c = (
        wood
          ? [0xbd7541, 0x96532a, 0xaa6233]
          : grass
            ? [0x73a744, 0x669b44, 0x76a849]
            : [0x97859b, 0x817993, 0x8a839e]
      )[Math.floor(rand() * 3)];
      box(
        a,
        c,
        ((i + 0.5) / nx - 0.5) * w,
        -0.11,
        ((j + 0.5) / nz - 0.5) * d,
        w / nx - 0.022,
        0.22,
        d / nz - 0.022,
      );
    }
  if (grass)
    for (let i = 0; i < w * 3; i++) {
      let side = rand() < 0.5 ? -1 : 1,
        xx = side * (w / 2 - rand() * 0.55),
        zz = (rand() - 0.5) * d;
      for (let j = -1; j < 2; j++)
        tip(
          a,
          0x48772e,
          xx + j * 0.09,
          0.13,
          zz,
          0.15,
          0.2 + rand() * 0.45,
        ).rotation.z = -j * 0.45;
      if (rand() < 0.46)
        ball(a, rand() < 0.5 ? 0xffdb47 : 0xfff4ea, xx, 0.32, zz, 0.2);
    }
  if (type === "move") {
    for (let s of [-1, 1])
      box(a, 0x84faff, s * (w / 2 - 0.15), 0.012, 0, 0.13, 0.03, d, false);
    batch(a);
  }
  return q;
}
function pickup(q, kind = "coin", dx = 0, dz = 0) {
  let a = group(world, q.x + dx, q.y + 0.85, q.z + dz);
  if (kind === "coin") {
    cyl(a, gold, 0, 0, 0, 0.65, 0.15).rotation.x = pi / 2;
    for (let s of [-1, 1])
      mesh(a, gem, light, 0, 0, s * 0.09, 0.28, 0.45, 0.08);
  } else {
    let color = kind === "heal" ? 0xff3851 : 0x46ffff;
    mesh(a, gem, color, 0, 0, 0, 0.77, 1.36, 0.77, false);
    for (let s of [-1, 1])
      mesh(a, hoop, gold, 0, 0, 0, 1.36).rotation.y = s * 0.75;
  }
  loot.push({ a, q, kind, dx });
}
function enemy(q, boss = 0) {
  let a = group(world, q.x, q.y, q.z),
    wings = [];
  if (boss) {
    let b = knight(
      a,
      [gold, red, 0x52dbff][boss - 1],
      [0x573497, ink, 0x32579d][boss - 1],
    );
    b.a.scale.setScalar(1.35);
    for (let i = -1; i <= 1; i++) tip(a, gold, i * 0.38, 2.63, 0, 0.25, 0.5);
  } else {
    ball(a, ink, 0, 0.83, 0, 0.96, 0.9, 0.81);
    for (let s of [-1, 1]) {
      tip(a, ink, s * 0.28, 1.26, 0, 0.36, 0.51);
      box(a, 0xff4444, s * 0.18, 0.91, 0.39, 0.17, 0.081, 0.065, false);
      tip(a, light, s * 0.12, 0.68, 0.39, 0.081, 0.2).rotation.z = pi;
      let wing = group(a, s * 0.35, 0.88);
      wings.push(wing);
      ball(wing, 0x663592, s * 0.42, 0, 0, 1, 0.64, 0.18);
      tip(wing, 0x452a70, s * 0.75, 0.21, 0, 0.48, 0.78).rotation.z = -s * 1.1;
    }
  }
  let hp = boss ? 18 + 9 * boss : 4;
  if (boss) batch(a);
  enemies.push({
    q,
    a,
    boss,
    wings,
    hp,
    total: hp,
    cd: 1.55,
    flash: 0,
    count: 0,
    mark: null,
  });
}
function portal(q) {
  goal = q;
  door = group(world, q.x, q.y, q.z - 1);
  for (let s of [-1, 1]) lamp(door, s * 2, 0);
  for (let i = 0; i < 15; i++) {
    let r = (i * pi) / 14;
    box(
      door,
      i === 7 ? gold : 0x53476b,
      1.83 * cos(r),
      1.85 + 1.83 * sin(r),
      0,
      0.45,
      0.41,
      0.63,
    ).rotation.z = r;
  }
  for (let s of [-1, 1]) box(door, 0x53476b, s * 1.83, 0.9, 0, 0.46, 1.9, 0.61);
  let gate = mesh(door, hoop, 0x5dffff, 0, 1.73, 0, 3.22, 3.22, 3.22, false);
  let disk = mesh(
    door,
    new T.CircleGeometry(1.54, 36),
    0x2267aa,
    0,
    1.73,
    0,
    1,
    1,
    1,
    false,
  );
  for (let i = 0; i < 3; i++)
    mesh(
      disk,
      hoop,
      0x61eaff,
      0,
      0,
      0.04 + i * 0.01,
      2.6 - i * 0.65,
      2.6 - i * 0.65,
      0.6,
      false,
    );
  mesh(disk, gem, 0xffeda4, 0, 0, 0.18, 0.61, 1.25, 0.25, false);
  door.userData = { gate, disk };
}
function load(n) {
  if (world) {
    world.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry?.type === "CircleGeometry") o.geometry.dispose();
    });
    scene.remove(world);
  }
  level = n;
  seed = 87 + n;
  world = group(scene);
  stat = group(world);
  platforms = [];
  traps = [];
  loot = [];
  enemies = [];
  notice = 0;
  let sunset = n < 4 || n === 13,
    fire = n >= 4 && n <= 6;
  sky.material.uniforms.top.value.set(
    ...(sunset
      ? [0.18, 0.24, 0.63]
      : fire
        ? [0.25, 0.04, 0.27]
        : [0.025, 0.016, 0.18]),
  );
  sky.material.uniforms.edge.value.set(
    ...(sunset ? [1, 0.62, 0.35] : fire ? [1, 0.28, 0.19] : [0.38, 0.26, 0.81]),
  );
  scene.fog = new T.FogExp2(
    sunset ? 0xf6a37f : fire ? 0xd96369 : 0x7358bf,
    0.022,
  );
  let duel = [3, 6, 9].includes(n),
    start = platform(0, 0, 0, 10, 8);
  if (n === 0 || n === 13) {
    // Timber-framed taprooms flank the landing.
    for (let s of [-1, 1]) {
      let house = group(stat, s * 7, -0.3, -8);
      box(house, oak, 0, -4, 0, 6, 9, 7);
      box(house, 0xdb9657, 0, 1.7, 0, 5.9, 3.8, 6.9);
      for (let i = -1; i <= 1; i++) {
        box(house, 0x542337, i * 2.85, 1.8, 3.48, 0.24, 4, 0.21);
        box(house, 0x542337, -s * 2.94, 1.8, i * 3.35, 0.24, 4, 0.21);
      }
      for (let i of [-1, 1]) {
        box(house, ink, i * 1.41, 1.8, 3.47, 1.62, 2, 0.19);
        for (let j of [-1, 1])
          box(
            house,
            0xffbd42,
            i * 1.41 + j * 0.34,
            1.8,
            3.59,
            0.55,
            1.63,
            0.085,
            false,
          );
        box(house, 0x632130, i * 1.41, 1.83, 3.66, 1.52, 0.13, 0.1);
        box(house, 0x942637, i * 1.65, 4.7, 0, 4.43, 0.39, 7.8).rotation.z =
          -i * 0.59;
      }
      for (let y of [0.23, 3.48])
        box(house, 0x522334, 0, y, 0, 6.2, 0.35, 7.15);
      box(house, 0x523547, s * 1.8, 5.4, 1, 1, 3.1, 1);
    }

    for (let s of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        pine(stat, s * (4.4 - rand() * 0.52), -3 + i * 2.7, 3 + rand() * 2);
      cask(stat, s * 3.35, -1);
      cask(stat, s * 3.7, 1.35);
      lamp(stat, s * 2.95, -3.4);
      cat(stat, s * 1.93, -1.47, s > 0);
    }
    for (let i = 0; i < 8; i++)
      box(
        stat,
        i % 2 ? 0xa66038 : 0x894327,
        0,
        0.015,
        2 - i * 0.78,
        2.4,
        0.046,
        0.74,
      );
    for (let s of [-1, 1]) {
      for (let j = 0; j < 4; j++)
        tower(stat, s * (7 + j * 2), 4 + rand() * 5, -24 - j * 2, 4, 24);
    }
    platform(0, 0, -6, 3, 4, "wood");
    portal(platform(0, 0, -11, 8, 6));
  } else {
    let count = duel ? 3 : n === 10 ? 6 : 5 + (n % 3),
      prev = start;
    const route = [
      [0, 1.6, 3, 0, -2, -1, 2, 0],
      [0, -2, -3, 0, 3, 2, -1, 0],
      [1, 3, 0, -3, -1, 2, 3, 0],
    ][n % 3];
    for (let i = 0; i < count; i++) {
      let moving = n > 1 && i % 3 === 1;
      let y = [0.55, 1.35, 0.8, 1.58, 2.25, 1.6, 2.4][i];
      let q = platform(
        route[i],
        y,
        prev.z - prev.d / 2 - (n === 1 ? 1.5 : 2.08) - 2.1,
        moving ? 4.7 : n === 1 ? 5 : 4.2,
        4.2,
        moving ? "move" : "stone",
      );
      if (!moving && i % 3 === 2 && n !== 3) enemy(q);
      if (i === 3 && !moving) {
        lamp(stat, q.x - 1.6, q.z);
        pickup(q, "heal", 1);
        q.save = true;
      } else {
        pickup(q, "coin", 0, 0.86);
        pickup(q, "coin", 0, -0.86);
      }
      if ((i === 0 && n >= 4) || (n >= 7 && i === 5)) {
        let rotor = group(world, q.x, q.y, q.z);
        cyl(rotor, ink, 0, 0.24, 0, 0.47, 0.48);
        cyl(rotor, gold, 0, 0.49, 0, 0.51, 0.1);
        box(rotor, red, 0, 0.36, 0, 4.7, 0.19, 0.19);
        for (let s of [-1, 1]) {
          ball(rotor, 0xff681a, s * 2.15, 0.36, 0, 0.54, 0.54, 0.54, false);
          for (let j = 1; j <= 4; j++)
            box(rotor, light, s * 0.42 * j, 0.36, 0, 0.13, 0.24, 0.24);
        }
        batch(rotor);
        traps.push({ q, rotor });
      }
      if (i === 1 || i === 4) {
        let s = q.x < 0 ? -1 : 1,
          side = platform(q.x + 6.6 * s, y + 0.85, q.z, 3.8, 3.8);
        pickup(side, "diamond");
        cask(stat, side.x + s * 1.27, side.z - 0.8);
      }
      prev = q;
    }
    let end = platform(
      0,
      prev.y,
      prev.z - prev.d / 2 - 2 - (duel ? 7 : 4),
      duel ? 14 : 9,
      duel ? 14 : 8,
    );
    if (duel) {
      enemy(end, n / 3);
      end.save = true;
    }
    if (duel) {
      let emblem = group(stat, 0, end.y + 6, end.z - 6);
      if (n === 3) {
        cyl(emblem, gold, 0, 0, 0, 2.1, 2.2);
        cyl(emblem, oak, 0, -1.05, 0, 2.55, 0.19);
        ball(emblem, gold, 0, -1.21, 0, 0.7);
      } else if (n === 9) {
        for (let i = -1; i <= 1; i++)
          mesh(emblem, hoop, gold, 0, 0, 0, 4.5).rotation.y = i * 0.91;
        ball(emblem, 0x77fcff, 0, 0, 0, 1.84, 1.84, 1.84, false);
      } else
        for (let i of [-1, 1])
          box(emblem, red, 0, 0, 0, 0.69, 4.6, 0.18).rotation.z = i * 0.65;
    }
    if (n === 10) pickup(end, "vault", 0, 1.7);
    for (let s of [-1, 1]) {
      tower(stat, s * (end.w / 2 + 2), end.y + 5, end.z - 4, 4, 22);
      lamp(stat, s * (end.w / 2 - 0.6), end.z + end.d / 2 - 0.7);
      if (duel)
        for (let i = 0; i < 3; i++) {
          let x = s * 7.1,
            z = end.z + 2 - i * 4;
          cyl(stat, gold, x, end.y + 2.25, z, 0.1, 4.5);
          box(
            stat,
            [gold, red, 0x514ac7][n / 3 - 1],
            x,
            end.y + 3,
            z,
            1.24,
            2.84,
            0.12,
          );
          mesh(stat, gem, light, x, end.y + 3, z + 0.1, 0.67, 1.5, 0.1);
        }
    }
    portal(end);
    door.position.z = end.z - (duel ? 4.6 : 1.75);
  }
  batch(stat);
  checkpoint = start;
  respawn();
  $("place").innerHTML =
    "<small>" +
    (n === 0
      ? "SAFE HUB"
      : n > 10
        ? "ESCAPE  •  " + (n - 10) + " / 3"
        : "DEPTH  −" + n) +
    "</small>" +
    names[n];
  hud();
}
let vx = 0,
  vz = 0,
  vy = 0,
  floor,
  jumps,
  grace,
  buffer,
  dash,
  dc,
  attack,
  immune,
  dx,
  dz,
  camY = 0,
  lastX = 0,
  lastZ = -1;
function respawn() {
  floor = checkpoint;
  p.set(floor.x, floor.y, floor.z + (floor === goal ? 4.9 : 0));
  hero.a.rotation.y = pi;
  vx = vz = vy = dash = dc = attack = buffer = jumps = 0;
  grace = 0.12;
  immune = 1;
  camY = p.y;
  lastX = 0;
  lastZ = -1;
}
function hud() {
  $("life").max = level > 10 ? 13 : 12;
  $("life").value = health;
  $("hp").textContent = health;
  $("cash").textContent = goldCount;
  $("gifts").textContent = "✦".repeat(relics) + (level > 10 ? " ◈" : "");
}
function say(t) {
  notice = 2;
  $("toast").textContent = t;
}
let audio,
  muted = false,
  beat = 0,
  next = 0;
function tone(f, to, d = 0.18, type = "sine", v = 0.08) {
  if (!audio || muted) return;
  let o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime;
  o.type = type;
  o.frequency.value = f;
  o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(t + d);
}
function music() {
  if (time < next) return;
  next = time + (level > 10 ? 0.145 : 0.215);
  let root = [146.83, 116.54, 174.61, 130.81][Math.floor(beat / 8) % 4],
    note = root * [1, 1.5, 2, 3, 2.5, 2, 1.5, 2][beat % 8];
  if (beat % 4 === 0) tone(root / 2, root / 2, 1.4, "triangle", 0.11);
  tone(note, note, 0.65, "triangle", 0.046);
  if (beat % 3 === 0) tone(note * 2, note * 2, 0.85, "sine", 0.018);
  beat++;
}
function hurt(d) {
  if (immune > 0 || dash > 0) return;
  health = max(0, health - d);
  immune = 1.28;
  tone(173, 43, 0.35, "sawtooth");
  hud();
  if (!health) menu("lost");
}
function inside(q, x, z, r = 0.14) {
  return abs(x - q.x) < q.w / 2 + r && abs(z - q.z) < q.d / 2 + r;
}
function gap(a) {
  return hypot(p.x - a.x, p.z - a.z);
}
function duelStep(e, dt) {
  let { q, a, boss } = e,
    b = a.position,
    dist = gap(b);
  if (!boss) {
    e.wings.forEach(
      (wing, i) => (wing.rotation.z = (i ? 1 : -1) * sin(time * 16) * 0.65),
    );
    b.x = q.x + sin(time * (level > 10 ? 3.7 : 2)) * 1.21;
    b.y = q.y + sin(time * 4) * 0.21;
    if (dist < 0.9 && abs(p.y - b.y) < 1.17 && attack <= 0) hurt(1);
    return;
  }
  if (!inside(q, p.x, p.z, 0.25)) return;
  e.cd -= dt;
  let speed = boss === 2 ? 3.9 : 2;
  if (e.cd > 0.74) {
    let side = boss === 2 ? sin(time * 5) : 0;
    b.x = clamp(b.x + dt * speed * ((p.x - b.x) / (dist + 0.1) + side), -6, 6);
    b.z = clamp(
      b.z + (dt * speed * (p.z - b.z)) / (dist + 0.1),
      q.z - 5.8,
      q.z + 5.8,
    );
    a.rotation.y = Math.atan2(p.x - b.x, p.z - b.z);
  } else if (e.cd > 0) {
    if (!e.mark) {
      e.count++;
      let lane = boss === 2 || (boss === 1 && e.count % 3 !== 0);
      let r = boss === 3 ? 2.45 : 3.85;
      let mark = (e.mark = group(
        world,
        boss === 3 ? p.x : b.x,
        q.y + 0.052,
        boss === 3 ? p.z : b.z,
      ));
      if (lane) {
        mark.rotation.y = Math.atan2(p.x - b.x, p.z - b.z);
        box(mark, 0xff2647, 0, 0, 2.8, 1.82, 0.05, 6.6, false);
      } else {
        cyl(mark, 0xf84156, 0, 0, 0, r * 2, 0.04, r * 2, false);
        mesh(
          mark,
          hoop,
          0xffd937,
          0,
          0.04,
          0,
          2 * r,
          0.91 * r,
          2 * r,
          false,
        ).rotation.x = pi / 2;
      }
      e.lane = lane;
      e.radius = r;
      tone(220, 520, 0.49);
    }
  } else if (e.mark) {
    let m = e.mark,
      rel = m.worldToLocal(p.clone());
    if (
      (e.lane
        ? abs(rel.x) < 1.04 && rel.z > -0.6 && rel.z < 6.2
        : gap(m.position) < e.radius) &&
      p.y < q.y + 1
    )
      hurt(2);
    if (e.lane) {
      b.x = clamp(b.x + sin(m.rotation.y) * 4.7, -6, 6);
      b.z = clamp(b.z + cos(m.rotation.y) * 4.7, q.z - 6, q.z + 6);
    } else if (boss === 3) {
      b.x = sin(e.count * 2) * 4;
      b.z = q.z + cos(e.count * 2) * 3;
    }
    world.remove(m);
    e.mark = null;
    tone(110, 40, 0.35);
  } else if (e.cd < -0.96) e.cd = e.hp < e.total / 2 ? 1.15 : 1.72;
}
const keys = new Set();
let joyX = 0,
  joyZ = 0,
  held = false,
  pet = 0;
function locked() {
  return (
    enemies.some((e) => e.boss) ||
    loot.some((l) => ["gift", "vault"].includes(l.kind))
  );
}
function step(dt) {
  time += dt;
  run += dt;
  music();
  notice -= dt;
  immune -= dt;
  attack -= dt;
  dc -= dt;
  dash -= dt;
  grace -= dt;
  buffer -= dt;
  for (let q of platforms)
    if (q.type === "move") {
      let x = q.base + sin(time * 1.48) * 1.38;
      if (floor === q) p.x += x - q.x;
      q.x = q.a.position.x = x;
    }
  let x =
      joyX +
      Number(keys.has("KeyD") || keys.has("ArrowRight")) -
      Number(keys.has("KeyA") || keys.has("ArrowLeft")),
    z =
      joyZ +
      Number(keys.has("KeyS") || keys.has("ArrowDown")) -
      Number(keys.has("KeyW") || keys.has("ArrowUp")),
    len = hypot(x, z);
  if (len > 0.1) {
    lastX = x / len;
    lastZ = z / len;
  }
  if (buffer > 0 && (grace > 0 || jumps < 2)) {
    jumps = grace > 0 ? 1 : 2;
    grace = buffer = 0;
    vy = jumps === 1 ? 10 : 9;
    floor = null;
    tone(jumps === 1 ? 260 : 410, 770, 0.23, "triangle");
  }
  let speed = 7.6 * (relics ? 1.08 : 1) * (relics === 3 ? 1.04 : 1);
  if (dash > 0) {
    vx = dx;
    vz = dz;
    vy = max(vy, 0);
  } else {
    vx += ((speed * x) / max(1, len) - vx) * min(1, dt * 19);
    vz += ((speed * z) / max(1, len) - vz) * min(1, dt * 19);
  }
  p.x += vx * dt;
  p.z += vz * dt;
  let old = p.y;
  vy -= 26 * dt;
  p.y += vy * dt;
  floor = null;
  let below = null;
  for (let q of platforms)
    if (inside(q, p.x, p.z) && old >= q.y - 0.002) {
      if (vy <= 0 && p.y <= q.y) {
        p.y = q.y;
        vy = 0;
        jumps = 0;
        grace = 0.115;
        floor = q;
        if (q.save && q !== checkpoint) {
          checkpoint = q;
          say("Checkpoint • " + names[level]);
        }
      }
      if (!below || q.y > below.y) below = q;
    }
  shadow.visible = !!below;
  if (below) shadow.position.set(p.x, below.y + 0.081, p.z);
  if (p.y < checkpoint.y - 6) {
    immune = dash = 0;
    hurt(2);
    respawn();
    say("Back to the last landing");
    return;
  }
  if (mode !== "play") return;
  if ((held || keys.has("KeyJ") || keys.has("KeyX")) && attack <= 0) {
    attack = 0.3 * (relics === 3 ? 0.88 : 1);
    tone(300, 61, 0.17, "triangle");
    for (let e of enemies.slice()) {
      let b = e.a.position;
      if (gap(b) > 2.43 || abs(b.y - p.y) > 1.82) continue;
      e.hp -= (level > 10 ? 4 : 3) * (e.cd < 0 ? 1.5 : 1);
      e.flash = 0.12;
      tone(733, 189, 0.1);
      if (e.hp <= 0) {
        enemies.splice(enemies.indexOf(e), 1);
        world.remove(e.a);
        if (e.mark) world.remove(e.mark);
        if (e.boss) {
          pickup(e.q, "gift", b.x - e.q.x, b.z - e.q.z);
          for (let i = 0; i < e.boss; i++)
            pickup(e.q, "diamond", 2 * i - (e.boss - 1), -2);
          say("Victory • Walk over the blue relic");
        } else {
          goldCount += 7;
          hud();
        }
      }
    }
  }
  for (let e of enemies) {
    duelStep(e, dt);
    e.flash -= dt;
    e.a.visible = e.flash <= 0 || Math.floor(time * 30) % 2 === 0;
  }
  if (mode !== "play") return;
  for (let l of loot.slice()) {
    let b = l.a.position;
    b.x = l.q.x + l.dx;
    b.y = l.q.y + 0.92 + 0.14 * sin(time * 4 + b.z);
    l.a.rotation.y = time * 2.6;
    if (gap(b) > 0.94 || abs(p.y + 0.79 - b.y) > 1.58) continue;
    world.remove(l.a);
    loot.splice(loot.indexOf(l), 1);
    if (l.kind === "gift") {
      health = min(12, health + 4);
      say(gifts[relics++] + " • +4 HP");
    } else if (l.kind === "vault") {
      health = 13;
      say("Reliquary stolen • Run for the Tavern!");
    } else if (l.kind === "heal") {
      health = min(level > 10 ? 13 : 12, health + 2);
      say("Heart crystal • +2 HP");
    } else goldCount += l.kind === "diamond" ? 500 : 10;
    hud();
    tone(860, 1510, 0.19);
  }
  if (!level)
    for (let s of [-1, 1]) {
      let bit = s < 0 ? 1 : 2;
      if (!(pet & bit) && hypot(p.x - s * 1.93, p.z + 1.47) < 1.12) {
        pet |= bit;
        goldCount += 25;
        say((s < 0 ? "Marmalade" : "Cinder") + " purrs!  +25 gold");
        tone(490, 740, 0.35);
        hud();
      }
    }
  if (floor === goal && !locked() && gap(door.position) < 1.54) {
    tone(370, 1120, 0.66);
    if (level === 13) {
      goldCount += 5000;
      hud();
      menu("won");
    } else load(level + 1);
    return;
  }
  for (let { q, rotor } of traps) {
    let r = (rotor.rotation.y = time * (level > 10 ? 3.7 : 2.1));
    if (
      floor === q &&
      abs((p.x - q.x) * sin(r) + (p.z - q.z) * cos(r)) < 0.32 &&
      gap(q) < 2.57
    )
      hurt(1);
  }
  let angle = Math.atan2(lastX, lastZ);
  hero.a.rotation.y +=
    Math.atan2(sin(angle - hero.a.rotation.y), cos(angle - hero.a.rotation.y)) *
    min(1, dt * 23);
  hero.a.visible = immune <= 0 || Math.floor(time * 14) % 3 !== 0;
  hero.feet.forEach(
    (f, i) =>
      (f.rotation.x =
        (i ? 1 : -1) * (floor ? sin(time * 16) * min(len, 1) * 0.84 : 0.6)),
  );
  hero.body.position.y = abs(sin(time * 16)) * 0.066 * min(1, len);
  hero.cape.rotation.x = 0.22 + min(1, len) * 0.58 + sin(time * 9) * 0.1;
  hero.arm.rotation.y = attack > 0 ? 1.6 - attack * 11 : -0.5;
  arc.visible = attack > 0.135;
  camY += (max(checkpoint.y - 1, p.y) - camY) * min(1, dt * 5.4);
}
const touch = navigator.maxTouchPoints > 0;
document.body.classList.toggle("touch", touch);
$("guide").innerHTML = touch
  ? "Left thumb to move • Tap jump twice to double jump<br>Hold slash to attack • Dash across wide gaps"
  : "WASD / Arrows  ·  Move &nbsp; &nbsp; Space  ·  Double jump<br>J  ·  Hold to slash &nbsp; &nbsp; Shift  ·  Dash &nbsp; &nbsp; Esc  ·  Pause";
function menu(state) {
  mode = state;
  keys.clear();
  held = false;
  resetStick();
  $("ui").hidden = $("pause").hidden = true;
  $("veil").hidden = false;
  let won = state === "won",
    pause = state === "pause";
  $("title").innerHTML =
    "<span>" + (won ? "Home!" : pause ? "Paused" : "Fallen") + "</span>";
  $("sub").textContent = names[level];
  let record = 0;
  try {
    record = Number(localStorage.getItem("astral-best")) || 0;
    if (won && goldCount > record)
      localStorage.setItem("astral-best", (record = goldCount));
  } catch {}
  $("story").innerHTML =
    (won
      ? "The Tavern pays your 5,000 gold bounty."
      : pause
        ? "Follow the coins to the portal."
        : "The catacombs claim another adventurer.") +
    "<br>" +
    goldCount +
    " gold  •  " +
    Math.floor(run) +
    " seconds" +
    (record ? "<br>Best return  •  " + record + " gold" : "");
  $("go").textContent = pause ? "Resume" : "New adventure";
}
function start() {
  if (mode === "play") return;
  if (!audio && window.AudioContext) audio = new AudioContext();
  audio?.resume();
  if (mode !== "pause") {
    pet = goldCount = relics = run = 0;
    health = 12;
    load(0);
  }
  mode = "play";
  $("veil").hidden = true;
  $("ui").hidden = $("pause").hidden = false;
  tone(330, 660, 0.35);
  $("go").blur();
}
$("go").onclick = start;
$("pause").onclick = () => menu("pause");
$("sound").onclick = function () {
  muted = !muted;
  this.textContent = muted ? "×" : "♫";
  this.blur();
};
if (!document.fullscreenEnabled) $("full").hidden = true;
$("full").onclick = function () {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
  this.blur();
};
onblur = () => {
  if (mode === "play") menu("pause");
};
function action(k) {
  if (mode !== "play") return;
  if (k === "jump") buffer = 0.15;
  if (k === "dash" && dc <= 0) {
    let speed = 19 * (relics >= 2 ? 1.12 : 1);
    dx = lastX * speed;
    dz = lastZ * speed;
    dash = 0.154;
    dc = 1.05 * (relics ? 0.85 : 1);
    tone(520, 70, 0.23, "triangle");
  }
}
onkeydown = (e) => {
  let k = e.code;
  if (["Space", "Enter", "ArrowDown", "ArrowUp"].includes(k))
    e.preventDefault();
  if (e.repeat) return;
  if (k === "Escape") {
    if (mode === "play") menu("pause");
    else if (mode === "pause") start();
    return;
  }
  if (mode !== "play") {
    if (k === "Space" || k === "Enter") start();
    return;
  }
  keys.add(k);
  if (k === "Space") action("jump");
  if (k.startsWith("Shift") || k === "KeyK") action("dash");
};
onkeyup = (e) => keys.delete(e.code);
let stickId = null;
function resetStick() {
  joyX = joyZ = 0;
  stickId = null;
  $("nub").style.transform = "none";
}
function stick(e) {
  if (e.pointerId !== stickId) return;
  let r = $("stick").getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    z = e.clientY - r.top - r.height / 2,
    d = max(38, hypot(x, z));
  joyX = x / d;
  joyZ = z / d;
  $("nub").style.transform =
    "translate(" + joyX * 34 + "px," + joyZ * 34 + "px)";
}
$("stick").onpointerdown = (e) => {
  stickId = e.pointerId;
  $("stick").setPointerCapture(stickId);
  stick(e);
};
$("stick").onpointermove = stick;
$("stick").onlostpointercapture = resetStick;
for (let k of ["jump", "dash", "hit"]) {
  $(k).onpointerdown = (e) => {
    e.preventDefault();
    $(k).setPointerCapture(e.pointerId);
    if (k === "hit") held = true;
    else action(k);
  };
  if (k === "hit") $(k).onlostpointercapture = () => (held = false);
}
oncontextmenu = (e) => e.preventDefault();
function display() {
  if (mode === "menu") {
    shadow.position.set(0, 0.08, 0);
    hero.a.rotation.y = -0.44 + 0.09 * sin(time);
    hero.cape.rotation.x = 0.4;
    hero.body.position.y = sin(time * 2) * 0.034;
    let offset = portrait ? 0 : -camera.aspect * 1.08;
    camera.position.set(offset, portrait ? 1.76 : 1.55, portrait ? 6.35 : 4.65);
    camera.lookAt(offset, portrait ? 2.36 : 1.17, 0);
  } else {
    let d = portrait ? Math.min(16, 6.45 / camera.aspect) : 8.3;
    camera.position.set(p.x * 0.85, camY + d * 0.78, p.z + d * 0.77);
    camera.lookAt(p.x * 0.85, camY + 0.47, p.z - (portrait ? 3.7 : 2.55));
    let e = enemies.find((v) => v.boss);
    $("boss").hidden = !e || floor !== goal || notice > 0;
    if (!$("boss").hidden) {
      let txt =
        fights[e.boss - 1] +
        " • " +
        (e.cd < 0 ? "Counter!" : e.cd < 0.74 ? "Jump!" : "Dodge");
      if ($("boss").dataset.last !== txt + e.hp) {
        $("boss").dataset.last = txt + e.hp;
        $("boss").innerHTML =
          txt + '<meter max="' + e.total + '" value="' + e.hp + '"></meter>';
      }
    }
    $("toast").hidden = notice <= 0;
    let hint =
      level === 0
        ? "Walk through the blue portal"
        : level === 13
          ? "Return to the Tavern"
          : e
            ? "Defeat " + fights[e.boss - 1]
            : locked()
              ? "Collect the blue relic"
              : level === 1
                ? "Jump twice to cross the gaps"
                : level === 2
                  ? "Hold slash near bats"
                  : level === 4
                    ? "Jump over the spinning bars"
                    : level > 10
                      ? "Escape through the portal"
                      : "Reach the portal";
    if ($("hint").textContent !== hint) $("hint").textContent = hint;
    $("dash").style.opacity = dc > 0 ? 0.4 : 1;
  }
  backdrop.position.copy(camera.position);
  sky.position.copy(camera.position);
  dust.position.copy(camera.position);
  dust.rotation.y = time * 0.024;
  let { disk, gate } = door.userData;
  disk.visible = !locked();
  disk.rotation.z = time;
  gate.material.color.setHex(locked() ? 0xff2647 : 0x5dffff);
  renderer.render(scene, camera);
}
let last = performance.now();
function frame(now) {
  let dt = min(0.08, (now - last) / 1000);
  last = now;
  if (mode === "play") {
    while (dt > 0 && mode === "play") {
      let h = min(dt, 1 / 90);
      step(h);
      dt -= h;
    }
  } else if (mode === "menu") time += dt;
  display();
  requestAnimationFrame(frame);
}
load(0);
requestAnimationFrame(frame);

// Keep the same scene graph and physics on browsers without WebGL.
function createRenderer() {
  try {
    return new T.WebGLRenderer({ antialias: true });
  } catch {
    const canvas = document.createElement("canvas"),
      ctx = canvas.getContext("2d", { alpha: false });
    let w,
      h,
      img,
      pixels,
      zbuf,
      cache = new Map();
    const m = new T.Matrix4(),
      mv = new T.Matrix4(),
      inst = new T.Matrix4();
    let projected = new Float32Array(4096);
    const pack = (r, g, b) =>
      0xff000000 | min(255, r) | (min(255, g) << 8) | (min(255, b) << 16);
    function draw(o, matrix, f) {
      mv.multiplyMatrices(camera.matrixWorldInverse, matrix);
      const e = mv.elements,
        geo = o.geometry,
        mat = o.material;
      const depth = -e[14],
        size = matrix.getMaxScaleOnAxis();
      if (
        depth + size < 0.1 ||
        depth - size > 44 ||
        abs(e[12]) > (depth * w) / (2 * f) + size * 1.6 ||
        abs(e[13]) > (depth * h) / (2 * f) + size * 1.6
      )
        return;
      let color = cache.get(mat.color.getHex());
      if (!color) {
        color = mat.color.clone().convertLinearToSRGB().multiplyScalar(255);
        cache.set(mat.color.getHex(), color);
      }
      const v = geo.attributes.position.array,
        idx = geo.index?.array;
      if (v.length > projected.length) projected = new Float32Array(v.length);
      const a = projected;
      for (let j = 0; j < v.length; j += 3) {
        let x = v[j],
          y = v[j + 1],
          z = v[j + 2],
          iz = 1 / (depth - x * e[2] - y * e[6] - z * e[10]);
        a[j] = w * 0.5 + (x * e[0] + y * e[4] + z * e[8] + e[12]) * iz * f;
        a[j + 1] = h * 0.5 - (x * e[1] + y * e[5] + z * e[9] + e[13]) * iz * f;
        a[j + 2] = iz;
      }
      const fog = clamp((depth - 10) * 0.021, 0, 0.78);
      for (let i = 0, n = idx ? idx.length : v.length / 3; i < n; i += 3) {
        let u = idx ? idx[i] * 3 : i * 3,
          b = idx ? idx[i + 1] * 3 : u + 3,
          c = idx ? idx[i + 2] * 3 : b + 3;
        let x = a[u],
          y = a[u + 1],
          z = a[u + 2],
          x1 = a[b],
          y1 = a[b + 1],
          z1 = a[b + 2],
          x2 = a[c],
          y2 = a[c + 1],
          z2 = a[c + 2];
        if (z < 0 || z1 < 0 || z2 < 0 || max(z, z1, z2) > 12) continue;
        let bx = x1 - x,
          by = y1 - y,
          cx = x2 - x,
          cy = y2 - y,
          area = cx * by - cy * bx;
        if (area < 0.08) continue;
        let left = max(0, Math.ceil(min(x, x1, x2))),
          right = min(w - 1, Math.floor(max(x, x1, x2))),
          top = max(0, Math.ceil(min(y, y1, y2))),
          bottom = min(h - 1, Math.floor(max(y, y1, y2)));
        if (left > right || top > bottom) continue;
        let normal = geo.attributes.normal.array,
          nx = normal[u],
          ny = normal[u + 1],
          nz = normal[u + 2];
        let l = mat.isMeshBasicMaterial
          ? 1
          : 0.76 +
            (0.34 *
              (ny * matrix.elements[5] +
                nx * matrix.elements[1] +
                nz * matrix.elements[9] -
                0.5 *
                  (nx * matrix.elements[0] +
                    ny * matrix.elements[4] +
                    nz * matrix.elements[8]))) /
              size;
        let k = l * (1 - fog),
          rgb = pack(
            color.r * k + fog * 194,
            color.g * k + fog * 127,
            color.b * k + fog * 151,
          );
        let dz1 = (z1 - z) / area,
          dz2 = (z2 - z) / area;
        for (let row = top; row <= bottom; row++) {
          let t = (row - y) * cx - (left - x) * cy,
            s = (left - x) * by - (row - y) * bx;
          for (
            let col = left, j = row * w + left;
            col <= right;
            col++, j++, t -= cy, s += by
          ) {
            if (t < -0.001 || s < -0.001 || t + s > area + 0.001) continue;
            let d = z + t * dz1 + s * dz2;
            if (d > zbuf[j]) {
              zbuf[j] = d;
              pixels[j] = rgb;
            }
          }
        }
      }
    }
    return {
      domElement: canvas,
      setPixelRatio() {},
      setSize(x, y) {
        let scale = min(1, Math.sqrt(235000 / (x * y)));
        w = canvas.width = Math.round(x * scale);
        h = canvas.height = Math.round(y * scale);
        img = ctx.createImageData(w, h);
        pixels = new Uint32Array(img.data.buffer);
        zbuf = new Float32Array(w * h);
      },
      render(scene, camera) {
        scene.updateMatrixWorld();
        camera.updateMatrixWorld();
        zbuf.fill(0);
        let top = sky.material.uniforms.top.value,
          edge = sky.material.uniforms.edge.value;
        for (let i = 0; i < h; i++) {
          let t = min(1, (i / h) * 1.8),
            r = max(0, i / h - 0.55);
          pixels.fill(
            pack(
              255 * (top.x * (1 - t) + edge.x * t) - r * 210,
              255 * (top.y * (1 - t) + edge.y * t) - r * 165,
              255 * (top.z * (1 - t) + edge.z * t),
            ),
            i * w,
            (i + 1) * w,
          );
        }
        let f = (camera.projectionMatrix.elements[5] * h) / 2;
        scene.traverseVisible((o) => {
          if (!o.isMesh || o === sky) return;
          if (o.isInstancedMesh) {
            for (let j = 0; j < o.count; j++) {
              o.getMatrixAt(j, inst);
              m.multiplyMatrices(o.matrixWorld, inst);
              draw(o, m, f);
            }
          } else draw(o, o.matrixWorld, f);
        });
        ctx.putImageData(img, 0, 0);
      },
    };
  }
}
