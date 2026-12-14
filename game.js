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
const sun = new T.DirectionalLight(0xa7c8e3, 2.26);
sun.position.set(-6, 10, 5);
scene.add(sun, new T.HemisphereLight(0x97a3b6, 0x4c262d, 1.22));
const rim = new T.DirectionalLight(0xff4834, 2.65);
rim.position.set(3, 3, -7);
scene.add(rim);
const torch = new T.PointLight(0xff713b, 16, 8),
  glow = new T.PointLight(0xff3316, 29, 9);
scene.add(torch, glow);
// Grain in world coordinates keeps the stone coarse even at close range.
function weather(mat) {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 stone;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `#include <project_vertex>
 vec4 surface=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 surface=instanceMatrix*surface;
 #endif
 stone=(modelMatrix*surface).xyz;`,
      );
    shader.fragmentShader =
      "varying vec3 stone;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
 vec3 q=floor(stone*22.);float grain=fract(sin(dot(mod(q,117.),vec3(3.43,7.53,1.79)))*131.08);
 diffuseColor.rgb*=.71+grain*.39+.09*sin(stone.x*8.+stone.y*17.+stone.z*3.);`,
      );
  };
  return mat;
}
const gold = 0xb79454,
  light = 0xffe69f,
  ink = 0x16151b,
  red = 0x92111a,
  steel = 0x777779,
  oak = 0x533529;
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
        ? ([
            0x686668, 0x797473, 0x646369, 0x510c14, 0x494442, 0x514c4c,
            0x624234, 0x543a31, 0x644032, 0x1d1d25, 0x373439,
          ].includes(c)
            ? weather
            : (m) => m)(
            new T.MeshLambertMaterial({ color: c, flatShading: true }),
          )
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
// The same articulated rig drives the player and the three wardens.
function knight(parent, color = red, metal = steel) {
  const a = group(parent),
    body = group(a, 0, 0.91),
    head = group(body, 0, 0.99),
    limbs = [],
    tails = [];
  const mail = 0x343542,
    bone = 0xb6ab91,
    leather = 0x352428;
  cyl(body, mail, 0, 0.36, 0, 0.55, 0.69, 0.36);
  ball(body, metal, 0, 0.53, 0.06, 0.69, 0.53, 0.4);
  cyl(body, leather, 0, 0.1, 0, 0.62, 0.18, 0.47);
  box(body, gold, 0, 0.11, 0.25, 0.13, 0.12, 0.04);
  for (let i = 0; i < 5; i++)
    box(
      body,
      ink,
      (i - 2) * 0.12,
      -0.125,
      0,
      0.135,
      0.39 - 0.045 * abs(i - 2),
      0.4,
    ).rotation.z = (i - 2) * 0.14;
  ball(head, 0x292a36, 0, 0, -0.045, 0.62, 0.72, 0.69);
  tip(head, 0x252631, 0, 0.245, -0.12, 0.52, 0.33, 0.51).rotation.x = -0.69;
  ball(head, 0x070709, 0, -0.015, 0.17, 0.51, 0.56, 0.27);
  // Split ivory death mask.
  mesh(head, gem, bone, 0, -0.084, 0.259, 0.435, 0.575, 0.23);
  box(head, 0x29221e, 0, -0.185, 0.334, 0.021, 0.24, 0.048);
  for (let s of [-1, 1]) {
    box(
      head,
      0x070709,
      s * 0.091,
      -0.031,
      0.361,
      0.159,
      0.061,
      0.063,
    ).rotation.z = s * 0.32;
    ball(head, 0xff471d, s * 0.084, -0.039, 0.396, 0.061, 0.015, 0.013, false);
    box(head, ink, s * 0.19, -0.052, 0.151, 0.093, 0.54, 0.19).rotation.z =
      s * 0.19;
    box(head, mail, s * 0.115, 0.182, 0.21, 0.33, 0.104, 0.21).rotation.z =
      -s * 0.48;
    let hip = group(a, s * 0.148, 0.92),
      knee = group(hip, 0, -0.435),
      foot = group(knee, 0, -0.37);
    cyl(hip, 0x2c2630, 0, -0.2, 0, 0.236, 0.46, 0.255);
    ball(knee, steel, 0, 0, 0.047, 0.225, 0.245, 0.21);
    cyl(knee, 0x29232a, 0, -0.205, 0, 0.19, 0.37, 0.22);
    for (let j = 0; j < 2; j++)
      cyl(knee, leather, 0, -0.11 - j * 0.16, 0, 0.205, 0.048, 0.23);
    box(foot, 0x15141a, 0, -0.025, 0.066, 0.213, 0.16, 0.364);
    let shoulder = group(body, s * 0.366, 0.6),
      elbow = group(shoulder, 0, -0.366),
      hand = group(elbow, 0, -0.32);
    for (let j = 0; j < 3; j++)
      ball(
        shoulder,
        j === 2 ? mail : metal,
        s * 0.026 * j,
        -j * 0.068,
        0,
        0.35 - j * 0.022,
        0.237,
        0.395,
      );
    cyl(shoulder, ink, 0, -0.236, 0, 0.19, 0.29);
    cyl(elbow, leather, 0, -0.148, 0, 0.18, 0.35);
    cyl(elbow, steel, 0, -0.272, 0, 0.19, 0.09);
    ball(hand, ink, 0, 0, 0, 0.18, 0.22, 0.21);
    shoulder.rotation.z = s * 0.19;
    elbow.rotation.x = -0.51;
    limbs.push({ hip, knee, foot, shoulder, elbow, hand, s });
  }
  let blade = group(limbs[0].hand);
  cyl(blade, leather, 0, 0, 0, 0.068, 0.42).rotation.x = pi / 2;
  box(blade, gold, 0, 0, 0.21, 0.46, 0.065, 0.09);
  mesh(blade, gem, 0xdbe2de, 0, 0, 0.92, 0.17, 0.055, 1.52);
  box(blade, steel, 0, 0, 0.63, 0.127, 0.046, 0.83);
  blade.rotation.y = -0.42;
  blade.rotation.x = 0.16;
  cyl(body, color, 0, 0.77, 0, 0.747, 0.216, 0.613);
  for (let s of [-1, 1]) {
    let joint = group(body, s * 0.107, 0.765, -0.224);
    for (let i = 0; i < 5; i++) {
      let panel = group(joint);
      box(panel, color, 0, -0.164, 0, 0.36 - 0.04 * i, 0.36, 0.061);
      if (i === 2) box(panel, gold, 0, -0.22, -0.036, 0.15, 0.022, 0.021);
      panel.rotation.z = s * 0.085;
      tails.push(panel);
      joint = group(panel, 0, -0.307, 0);
    }
  }
  if (parent === scene) {
    batch(head);
    for (let l of limbs) batch(l.foot);
  }
  return { a, body, head, limbs, tails, blade };
}
let stride = 0,
  lean = 0,
  landing = 0,
  bank = 0;
function pose(dt, preview = false) {
  let pace = preview ? 0 : min(1, hypot(vx, vz) / 9),
    air = !preview && !floor,
    burst = !preview && dash > 0;
  stride += dt * (5 + pace * 12);
  landing = max(0, landing - dt * 6);
  lean += ((burst ? 1.09 : air ? 0.45 : pace * 0.36) - lean) * min(1, dt * 19);
  bank +=
    ((preview ? -0.11 : clamp(-vx * 0.031, -0.28, 0.28)) - bank) *
    min(1, dt * 10);
  let bounce =
    0.075 * abs(sin(stride)) * pace + 0.022 * sin(time * 3.3) - 0.19 * landing;
  hero.body.position.y = 0.91 + bounce;
  hero.body.rotation.set(
    lean + 0.17 * landing + 0.065,
    0.16 * cos(stride) * pace,
    bank,
  );
  hero.head.rotation.set(
    -lean * 0.76 + 0.12 + 0.052 * sin(time * 2),
    -0.17 * sin(stride) * pace + 0.115 * sin(time * 1.41),
    0,
  );
  for (let l of hero.limbs) {
    let wave = sin(stride) * l.s,
      flex = (1 + cos(stride) * l.s) * 0.5;
    l.hip.position.y = 0.918 + bounce;
    l.hip.rotation.z = l.s * (0.095 + landing * 0.15);
    l.hip.rotation.x =
      (burst
        ? l.s * 0.92
        : air
          ? l.s * 0.71 - 0.32
          : wave * 0.85 * pace - 0.14) -
      landing * 0.61;
    l.knee.rotation.x =
      0.25 + (air ? 0.76 : flex * 1.16 * pace) + landing * 0.93;
    l.foot.rotation.x = -0.15 - pace * 0.12;
    l.shoulder.rotation.x = burst
      ? 0.92
      : air
        ? 0.34 * l.s
        : -wave * 0.86 * pace + 0.11 * sin(time * 3.3 + l.s);
    l.shoulder.rotation.z = l.s * (air ? 0.74 : 0.18 + pace * 0.18);
    l.elbow.rotation.x = -0.48 - 0.6 * pace * flex;
  }
  let swing = preview ? 0 : max(0, attack) / swingDuration;
  if (swing > 0) {
    hero.limbs[0].shoulder.rotation.x = -1.24;
    hero.body.rotation.y += swing * 1.14 - 0.57;
  }
  hero.blade.rotation.set(
    swing ? 1.43 : preview ? 0.37 : pace * 1.64 + 0.08,
    swing ? 1.36 - swing * 3 : -0.39,
    0,
  );
  hero.tails.forEach((v, i) => {
    let j = i % 5;
    v.rotation.x =
      j === 0
        ? 0.37 + pace * 0.55 + 0.08 * sin(time * 5)
        : 0.165 * sin(time * (6 + pace * 7) - j * 0.94 + i * 0.09) - 0.065;
    v.rotation.z =
      (i < 5 ? -1 : 1) * 0.059 + 0.11 * sin(time * 5 - j * 0.9) + bank * 0.25;
  });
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
function lamp(g, x, z) {
  cyl(g, ink, x, 0.74, z, 0.095, 1.5);
  for (let y of [1.18, 1.48]) cyl(g, gold, x, y, z, 0.31, 0.065);
  for (let s of [-1, 1]) tip(g, ink, x + s * 0.123, 1.56, z, 0.108, 0.54);
  ball(g, 0xff420e, x, 1.71, z, 0.24, 0.55, 0.26, false);
  tip(g, 0xffbb60, x, 1.89, z, 0.17, 0.55, 0.19, false).rotation.z = 0.21;
}
function arch(g, x, y, z, r, h) {
  const frame = group(g, x, y, z);
  for (let s of [-1, 1]) {
    box(frame, 0x373439, s * r, h / 2, 0, 0.45, h, 0.59);
    for (let j = 0; j <= 2; j++)
      box(frame, 0x68605b, s * r, (h * j) / 2, 0, 0.56, 0.12, 0.67);
    for (let i = 0; i < 8; i++) {
      let a = ((i + 0.5) * pi) / 24;
      box(
        frame,
        0x514c4c,
        s * r * (2 * cos(a) - 1),
        h + 2 * r * sin(a),
        0,
        0.41,
        r * 0.253,
        0.56,
      ).rotation.z = s * a;
    }
  }
  return frame;
}
function altar(g, x, y, z, r) {
  let a = group(g, x, y, z);
  for (let j of [1, 0.84, 0.38])
    mesh(a, hoop, 0x746056, 0, 0, 0, r * j, r * j, 1);
  for (let i = 0; i < 12; i++) {
    let spoke = group(a);
    spoke.rotation.z = (pi * i) / 6;
    mesh(
      spoke,
      gem,
      0xc52717,
      0,
      r * 0.312,
      0,
      r * 0.1,
      r * 0.275,
      0.16,
      false,
    );
    box(spoke, ink, 0, r * 0.28, 0.14, 0.039, r * 0.42, 0.056);
  }
  mesh(a, gem, 0xff833c, 0, 0, 0.06, r * 0.115, r * 0.285, 0.18, false);
}
function bones(g, x, y, z) {
  let a = group(g, x, y, z);
  a.rotation.y = rand() * 2 - 1;
  ball(a, 0xb1a082, 0, 0.205, 0, 0.41, 0.42, 0.394);
  for (let s of [-1, 1])
    ball(a, 0x130c0c, s * 0.084, 0.2, 0.17, 0.133, 0.137, 0.072);
  box(a, 0xb8a38b, 0, 0.076, 0.134, 0.193, 0.105, 0.139);
}
function stain(g, x, y, z, r) {
  for (let i = 0; i < 12; i++) {
    let t = rand() * pi * 2,
      d = i ? r * rand() : 0,
      w = i ? r * rand() * 0.36 : r;
    cyl(
      g,
      i % 2 ? 0x570709 : 0x770914,
      x + cos(t) * d,
      y + 0.009 + i * 0.001,
      z + sin(t) * d,
      w,
      0.016,
      w * 1.44,
    );
  }
}
function nave() {
  // Continuous walls and pointed arcades disappear into the shaft.
  for (let s of [-1, 1]) {
    for (let j = 0; j < Math.ceil(-goal.z / 8) + 3; j++) {
      let z = 4 - j * 8,
        x = s * (level === 0 || level === 13 ? 7.2 : 13.6);
      box(stat, 0x1d1d25, x + s * 1.1, -12, z, 1.5, 56, 8.05);
      let col = group(stat, x, 0, z + 4);
      for (let k = -1; k <= 1; k++)
        cyl(
          col,
          k ? 0x37373f : 0x4d4642,
          -s * 0.5,
          0,
          k * 0.46,
          k ? 0.5 : 1.04,
          33,
        );
      for (let h of [-6, -1, 4, 8])
        box(col, 0x494345, -s * 0.39, h, 0, 1.65, 0.42, 2);
      let win = arch(stat, x, -4, z, 2.4, 8);
      win.rotation.y = (-s * pi) / 2;
      for (let k = -1; k <= 1; k++) {
        let h = k ? 6 : 8;
        box(win, 0x7d170d, k * 0.82, 5, 0, 0.52, h, 0.078, false);
        box(win, 0xff7139, k * 0.82, 5, 0.057, 0.086, h, 0.05, false);
      }
      box(win, ink, 0, 6, 0.12, 3, 0.26, 0.23);
      if (j % 2 === 0) {
        let banner = group(stat, x - s * 1.48, 2, z + 4);
        box(banner, 0x660e16, 0, 0, 0, 1.49, 6, 0.092);
        mesh(banner, gem, gold, 0, 0.2, 0.063, 0.52, 2.92, 0.08);
      }
      if (j % 2 === 1) {
        let xx = x * 0.68;
        for (let i = 0; i < 18; i++)
          mesh(
            stat,
            hoop,
            0x564f42,
            xx,
            9 - i * 0.57,
            z,
            0.383,
            0.797,
            1.5,
          ).rotation.y = (i % 2) * 1.21;
        for (let k = 0; k < 6; k++)
          cyl(
            stat,
            ink,
            xx + 0.5 * cos((k * pi) / 3),
            -2,
            z + 0.5 * sin((k * pi) / 3),
            0.083,
            2.1,
          );
        for (let h of [-3, -1]) cyl(stat, ink, xx, h, z, 1.24, 0.15);
        bones(stat, xx, -2.95, z);
      }
    }
  }
  const far = goal.z - 6;
  for (let s of [-1, 1])
    for (let i = 0; i < 11; i++) {
      let z = 4 - i * 7;
      if (z < far) break;
      let x = s * (level === 0 || level === 13 ? 5.8 : 10.1);
      cyl(stat, 0x28242a, x, -9, z, 1.49, 18);
      for (let j = 0; j < 3; j++)
        cyl(stat, 0x585057, x, -1 - j * 4, z, 1.92, 0.47);
      if (i % 2 === 0)
        for (let k = -1; k <= 1; k++)
          box(
            stat,
            0xc4380a,
            x - s * 0.78,
            -6,
            z + k * 0.28,
            0.062,
            8,
            0.066,
            false,
          );
    }
  box(stat, 0x202028, 0, -12, far - 1, 36, 56, 1.5);
  arch(stat, 0, -3, far, 4.55, 9);
  altar(stat, 0, 7, far + 0.5, 8.45);
  for (let s of [-1, 1]) {
    arch(stat, s * 7.7, -5, far, 2.25, 10);
    for (let i = 0; i < 5; i++)
      box(
        stat,
        0x8c1d11,
        s * 7.7 + i * 0.52 - 1,
        1,
        far,
        0.29,
        10 - abs(i - 2),
        0.11,
        false,
      );
  }
  for (let q of platforms) {
    if (q.type === "move") continue;
    if (q !== platforms[0])
      box(
        stat,
        0xa69274,
        q.x,
        q.y - 0.081,
        q.z + q.d / 2 + 0.011,
        q.w,
        0.078,
        0.026,
        false,
      );
    for (let s of [-1, 1]) {
      let xx = q.x + s * (q.w / 2 - 0.155);
      box(stat, 0x958276, xx, q.y + 0.005, q.z, 0.065, 0.017, q.d, false);
      if (q.d >= 6)
        for (let k = 0; k < 4; k++) {
          let z = q.z + q.d * 0.4 - k * q.d * 0.267;
          cyl(stat, 0xc3ac85, xx, q.y + 0.21, z, 0.116, 0.42);
          ball(stat, 0xffad48, xx, q.y + 0.5, z, 0.06, 0.164, 0.071, false);
        }
    }
    if (q.d >= 6 || rand() < 0.26) {
      stain(stat, q.x - q.w * 0.28, q.y, q.z + 0.42, 0.71);
      bones(stat, q.x - q.w * 0.3, q.y + 0.02, q.z + 0.45);
    }
  }
}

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
 vec3 c=mix(edge,top,smoothstep(-.56,.15,t));
 float f=sin(14.*n.x+7.*sin(n.z*11.))+sin(19.*n.z+sin(28.*n.x));
 c*=.64+.11*f;
 gl_FragColor=vec4(c,1.);}`,
  }),
);
scene.add(sky);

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
  new T.PointsMaterial({ color: 0xff8d48, size: 0.075 }),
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
  "The Ossuary",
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
const pivot = group(scene);
pivot.add(hero.a);
const p = pivot.position;
function platform(x, y, z, w, d, type = "stone") {
  let a = group(type === "move" ? world : stat, x, y, z),
    q = { x, y, z, w, d, type, a, base: x };
  platforms.push(q);
  let wood = type === "move" || type === "wood";
  box(a, wood ? oak : 0x242327, 0, -0.52, 0, w, 1, d);
  if (!wood) {
    box(a, 0x494442, 0, -1.08, 0, w * 0.94, 0.34, d * 0.94);
    box(a, 0x242228, 0, -2.14, 0, w * 0.83, 2, d * 0.83);
    for (let i = 0; i < 6; i++)
      ball(
        a,
        0x1b1716,
        (rand() - 0.5) * w * 0.67,
        -3.68,
        (rand() - 0.5) * d * 0.67,
        w * 0.39,
        rand() * 4 + 2,
        d * 0.41,
      );
  }
  box(a, wood ? gold : 0x817460, 0, -0.31, 0, w + 0.09, 0.12, d + 0.09);
  let nx = wood ? 1 : Math.ceil(w / 1.35),
    nz = Math.ceil(d / (wood ? 0.55 : 1.35));
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      let c = (
        wood ? [0x624234, 0x543a31, 0x644032] : [0x686668, 0x797473, 0x646369]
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

  if (type === "move") {
    for (let s of [-1, 1])
      box(a, 0xb7b9aa, s * (w / 2 - 0.15), 0.012, 0, 0.13, 0.03, d, false);
    batch(a);
  }
  return q;
}
function pickup(q, kind = "coin", dx = 0, dz = 0) {
  let a = group(world, q.x + dx, q.y + 0.85, q.z + dz);
  if (kind === "coin") {
    cyl(a, gold, 0, 0, 0, 0.49, 0.116, 0.49, false).rotation.x = pi / 2;
    for (let s of [-1, 1])
      mesh(a, gem, light, 0, 0, s * 0.09, 0.21, 0.36, 0.08, false);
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
      [0x453c32, ink, 0x39464d][boss - 1],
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
      ball(wing, 0x431018, s * 0.42, 0, 0, 1, 0.64, 0.18);
      tip(wing, 0x3b0a0a, s * 0.75, 0.21, 0, 0.48, 0.78).rotation.z = -s * 1.1;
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
  arch(door, 0, 0, 0, 1.56, 2.24);
  const gate = box(door, 0xe0b57b, 0, 2.18, 0, 0.056, 4.35, 0.043, false);
  const disk = group(door, 0, 2.31, 0.1);
  for (let i = -6; i <= 6; i++) {
    let x = i * 0.223,
      h = 2.2 + Math.sqrt(3.12 ** 2 - (abs(x) + 1.56) ** 2) - 0.17;
    box(door, 0x0b070a, x, h / 2, -0.18, 0.231, h, 0.28, false);
    box(door, 0x53150d, x, h / 2, -0.024, 0.016, h, 0.027, false);
  }
  for (let s of [-1, 1]) {
    box(disk, 0xff963a, s * 0.134, 0, 0, 0.031, 3.8, 0.048, false);
    box(disk, 0xffb255, s * 0.426, 0.48, 0, 0.87, 0.062, 0.05, false);
    mesh(disk, gem, 0xffcb76, s * 0.91, 0.48, 0.06, 0.134, 0.21, 0.045, false);
  }
  mesh(disk, gem, 0xffefb7, 0, 0.48, 0.16, 0.28, 0.69, 0.1, false);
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
  splats = [];
  seed = 87 + n;
  world = group(scene);
  stat = group(world);
  platforms = [];
  traps = [];
  loot = [];
  enemies = [];
  notice = 0;
  sky.material.uniforms.top.value.set(0.016, 0.017, 0.024);
  sky.material.uniforms.edge.value.set(
    ...(n >= 4 && n <= 6
      ? [0.42, 0.045, 0.009]
      : n >= 7 && n < 13
        ? [0.026, 0.105, 0.15]
        : [0.185, 0.043, 0.039]),
  );
  scene.fog = new T.FogExp2(
    n >= 4 && n <= 6 ? 0x3e100c : n >= 7 && n < 13 ? 0x11232a : 0x1d1922,
    0.036,
  );
  torch.color.setHex(n >= 7 && n < 13 ? 0x80e4ff : 0xff713b);
  let duel = [3, 6, 9].includes(n),
    start = platform(0, 0, 0, 10, 8);
  if (n === 0 || n === 13) {
    for (let s of [-1, 1]) {
      arch(stat, s * 4.68, -1, -5.7, 1.52, 4.7);
      for (let i = 0; i < 4; i++)
        cyl(stat, ink, s * 4.52, 1.25, -3.6 + i * 0.39, 0.112, 2.52);
      cask(stat, s * 3.35, -1);
      cask(stat, s * 3.7, 1.35);
      lamp(stat, s * 2.95, -3.4);
      cat(stat, s * 1.93, -1.47, s > 0);
    }
    box(stat, 0x510c14, 0, 0.011, -0.14, 2.47, 0.024, 7.63);
    for (let s of [-1, 1])
      box(stat, 0x927444, s * 1.12, 0.031, -0.14, 0.075, 0.016, 7.63);
    tavern();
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
        if (n === 2 && i === 1) {
          pickup(side, "neck");
          let prize = loot.at(-1).a;
          prize.clear();
          giraffe(prize);
          prize.scale.setScalar(0.78);
        } else pickup(side, "diamond");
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
  nave();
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
  roll = 0;
  hero.a.position.set(0, 0, 0);
  hero.a.rotation.x = 0;
  lean = bank = stride = 0;
  boost = 0;
  landing = 0;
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
let roll = 0,
  boost = 0,
  neck = false,
  pour = 0,
  swingDuration = 0.3,
  splats = [],
  clockAt = 0,
  best = 0,
  recordSplits = [],
  splits = [],
  splitText = "";
try {
  let saved = JSON.parse(localStorage.getItem("astral-clock-v1"));
  if (saved) {
    best = saved.best;
    recordSplits = saved.recordSplits;
  }
} catch {}
function clock(seconds) {
  let n = Math.floor(seconds * 100);
  return (
    Math.floor(n / 6000) +
    ":" +
    String(Math.floor(n / 100) % 60).padStart(2, "0") +
    "." +
    String(n % 100).padStart(2, "0")
  );
}
function syncClock() {
  run = (performance.now() - clockAt) / 1000;
}
function split(i) {
  syncClock();
  splits[i] = run;
  let delta = run - recordSplits[i];
  splitText =
    clock(run) +
    (Number.isFinite(delta)
      ? "   " + (delta < 0 ? "−" : "+") + abs(delta).toFixed(2) + " vs best"
      : "   •   " + names[i]);
}
function mult() {
  return pour === 1 && level >= 1 && level <= 3 ? 2 : 1;
}
function tavern() {
  for (let s of [-1, 1]) {
    let a = group(stat, s * 3.35, 1.1, -1);
    cyl(a, s < 0 ? 0x36554c : 0x811422, 0, 0.24, 0, 0.27, 0.39);
    cyl(a, light, 0, 0.49, 0, 0.14, 0.21);
    ball(a, s < 0 ? 0x85ecca : 0xff3717, 0, 0.63, 0, 0.13, 0.16, 0.13, false);
  }
  // The barkeep keeps the party's tab.
  const npc = group(stat, -3.3, 0, -1.98);
  cyl(npc, 0x423431, 0, 0.73, 0, 0.83, 1.45);
  box(npc, 0x92816d, 0, 0.86, 0.37, 0.53, 0.98, 0.12);
  ball(npc, 0x946753, 0, 1.64, 0, 0.6, 0.62, 0.56);
  tip(npc, 0x312623, 0, 1.41, 0.2, 0.61, 0.77).rotation.z = pi;
  for (let s of [-1, 1]) {
    box(npc, ink, s * 0.122, 1.68, 0.251, 0.116, 0.048, 0.052);
    cyl(npc, 0x4c3021, s * 0.46, 1.05, 0.13, 0.24, 0.71).rotation.x = -0.56;
  }
  npc.rotation.y = 0.62;
}

function giraffe(g) {
  cyl(g, 0x70bab2, 0, 0.73, 0, 0.21, 1.56);
  for (let i = 0; i < 5; i++)
    cyl(g, 0xd4ffec, 0, 0.26 * i + 0.21, 0, 0.224, 0.056);
  ball(g, 0x91ead2, 0, 1.56, 0.18, 0.46, 0.39, 0.78, false);
  for (let s of [-1, 1]) {
    cyl(g, gold, s * 0.121, 1.8, 0, 0.061, 0.32);
    ball(g, light, s * 0.12, 1.97, 0, 0.102);
    ball(g, ink, s * 0.179, 1.61, 0.252, 0.089);
  }
}
const streaks = [];
for (let i = 0; i < 7; i++) {
  let b = mesh(
    scene,
    gem,
    i % 3 ? 0xba2520 : 0xff9f58,
    0,
    0,
    0,
    0.047,
    0.039,
    1,
    false,
  );
  b.visible = false;
  streaks.push(b);
}
const ghost = group(hero.limbs[0].hand);
giraffe(ghost);
ghost.visible = false;
function blood(pos, count) {
  if (pos.y < checkpoint.y - 2) return;
  for (let i = 0; i < count && splats.length < 50; i++) {
    let a = mesh(
      world,
      gem,
      i % 3 ? 0x98080a : 0x48070b,
      pos.x,
      pos.y + 0.92,
      pos.z,
      0.11,
      0.21,
      0.115,
      false,
    );
    let vel = new T.Vector3((rand() - 0.5) * 5, rand() * 4, (rand() - 0.5) * 5);
    splats.push({ a, vel, life: 1.55, y: pos.y + 0.028 });
  }
}
function effects(dt) {
  ghost.visible = neck;
  hero.blade.visible = !neck;
  ghost.rotation.x = attack > 0 ? 1.54 : 0.42;
  ghost.scale.y = attack > 0 ? 1.1 + 1.5 * sin((attack / 0.44) * pi) : 0.78;
  for (let i = splats.length - 1; i >= 0; i--) {
    let v = splats[i];
    v.life -= dt;
    v.vel.y -= 15 * dt;
    v.a.position.addScaledVector(v.vel, dt);
    if (v.a.position.y < v.y) {
      v.a.position.y = v.y;
      v.vel.set(0, 0, 0);
      v.a.scale.set(0.32, 0.021, 0.39);
    }
    if (v.life <= 0) {
      world.remove(v.a);
      splats.splice(i, 1);
    }
  }
}
function music() {
  if (time < next) return;
  next = time + (level > 10 ? 0.117 : 0.158);
  const root = [36.71, 36.71, 38.89, 34.65][Math.floor(beat / 16) % 4];
  if (beat % 8 === 0) {
    tone(root * 2, root * 2, 3.8, "triangle", 0.124);
    tone(root * 3.012, root * 3, 3.34, "sine", 0.056);
  }
  if ([0, 5, 11].includes(beat % 16) || (boost > 0.85 && beat % 4 === 0))
    tone(109, 32, 0.32, "sine", 0.167);
  if (beat % 16 === 3) {
    for (let f of [1, 2.01, 2.73, 4.27])
      tone(root * 5 * f, root * 4.98 * f, 2.12 / f, "sine", 0.042 / f);
  }
  beat++;
}

function hurt(d) {
  if (immune > 0 || dash > 0) return;
  blood(p, 10);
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
  if (level) run += dt;
  effects(dt);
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
    if (jumps === 2) roll = 0.45;
    floor = null;
    tone(jumps === 1 ? 121 : 190, 53, 0.16, "triangle");
  }
  boost = clamp(boost + dt * (len > 0.84 ? 0.78 : -3.7), 0, 1);
  let speed =
    (8.35 + boost * 2.15) * (relics ? 1.08 : 1) * (relics === 3 ? 1.04 : 1);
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
        if (vy < -5) {
          landing = 1;
          dc = max(0, dc - 0.32);
          tone(90, 36, 0.12, "triangle", 0.09);
        }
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
    attack = swingDuration = (neck ? 0.44 : 0.3) * (relics === 3 ? 0.88 : 1);
    tone(300, 61, 0.17, "triangle");
    for (let e of enemies.slice()) {
      let b = e.a.position;
      if (
        neck &&
        gap(b) > 2.43 &&
        (b.x - p.x) * lastX + (b.z - p.z) * lastZ < 0.83 * gap(b)
      )
        continue;
      if (gap(b) > (neck ? 5.7 : 2.43) || abs(b.y - p.y) > 1.82) continue;
      e.hp -=
        ((neck ? 5.5 : 3) +
          (level > 10 ? 1 : 0) +
          (level === 1 && pour === 2 ? 2 : 0)) *
        (e.cd < 0 ? 1.5 : 1);
      e.flash = 0.12;
      blood(b, e.hp <= 0 ? 16 : 4);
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
          goldCount += 7 * mult();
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
    } else if (l.kind === "neck") {
      neck = true;
      say("Ghostraffe • Mind the low ceilings.");
    } else goldCount += (l.kind === "diamond" ? 500 : 10) * mult();
    hud();
    tone(1250, 1190, 0.24, "sine", 0.032);
  }
  if (!level && !pour && abs(p.x) > 2.65 && abs(p.z + 1.07) < 1.02) {
    pour = p.x < 0 ? 1 : 2;
    say(
      pour === 1
        ? "Black Bile • Dim lamp, double gold I–III"
        : "Fermented Rage • +2 damage on I",
    );
    tone(216, 53, 0.54);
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
    tone(146, 36, 1.43, "triangle", 0.19);
    if (level === 13) {
      goldCount += 5000;
      hud();
      split(13);
      menu("won");
    } else {
      let old = level;
      if (old) split(old);
      load(level + 1);
      if (!old) {
        run = 0;
        time = 0;
        next = 0;
        beat = 0;
        clockAt = performance.now();
      } else say(splitText);
    }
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
  hero.a.visible = true;
  pose(dt);
  roll = max(0, roll - dt);
  if (floor) roll = 0;
  const flip = roll ? 2 * pi * (1 - roll / 0.45) : 0;
  hero.a.rotation.order = "YXZ";
  hero.a.rotation.x = flip;
  // Keep the somersault centred at the waist, leaving physics at the feet.
  const lift = 1 - cos(flip);
  hero.a.position.set(
    -sin(hero.a.rotation.y) * sin(flip),
    lift,
    -cos(hero.a.rotation.y) * sin(flip),
  );

  arc.visible = attack > 0.135;
  camY += (max(checkpoint.y - 1, p.y) - camY) * min(1, dt * 5.4);
}
const touch = navigator.maxTouchPoints > 0;
document.body.classList.toggle("touch", touch);
$("guide").innerHTML = touch
  ? "Left thumb to move • Tap jump twice to double jump<br>Hold slash to attack • Dash across wide gaps"
  : "WASD / Arrows  ·  Move &nbsp; &nbsp; Space  ·  Double jump<br>J  ·  Hold to slash &nbsp; &nbsp; Shift  ·  Dash &nbsp; &nbsp; Esc  ·  Pause";
function menu(state) {
  if (level && mode === "play") syncClock();
  mode = state;
  $("retry").hidden = state !== "pause";
  if (state === "won" && (!best || run < best)) {
    best = run;
    recordSplits = splits.slice();
    try {
      localStorage.setItem(
        "astral-clock-v1",
        JSON.stringify({ best, recordSplits }),
      );
    } catch {}
  }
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
    clock(run) +
    (best ? "<br>Fastest • " + clock(best) : "") +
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
    hero.blade.visible = true;
    arc.visible = false;
    neck = false;
    pour = 0;
    splits = [];
    ghost.visible = false;
    load(0);
  }
  mode = "play";
  clockAt = performance.now() - run * 1000;
  $("veil").hidden = true;
  $("ui").hidden = $("pause").hidden = false;
  tone(330, 660, 0.35);
  $("go").blur();
}
$("go").onclick = start;
$("retry").onclick = () => {
  mode = "lost";
  start();
};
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
    let speed = 22 * (relics >= 2 ? 1.12 : 1);
    dx = lastX * speed;
    dz = lastZ * speed;
    dash = 0.154;
    boost = 1;
    dc = 1.05 * (relics ? 0.85 : 1);
    tone(520, 70, 0.23, "triangle");
  }
}
onkeydown = (e) => {
  let k = e.code;
  if (["Space", "Enter", "ArrowDown", "ArrowUp"].includes(k))
    e.preventDefault();
  if (e.repeat) return;
  if (k === "KeyR" && mode === "pause") {
    $("retry").onclick();
    return;
  }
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
  scene.fog.density = portrait ? 0.029 : 0.036;
  if (mode === "menu") {
    shadow.position.set(0, 0.08, 0);
    hero.a.rotation.y = -0.44 + 0.09 * sin(time);
    pose(0.016, true);
    let offset = portrait ? 0 : -camera.aspect * 1.08;
    camera.position.set(offset, portrait ? 1.66 : 1.23, portrait ? 6.75 : 3.79);
    camera.lookAt(offset, portrait ? 2.34 : 1.23, 0);
  } else {
    let d = portrait ? Math.min(14, 5.85 / camera.aspect) : 8.3;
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
        ? pour
          ? "Cross the threshold"
          : "← Black Bile   ·   Gate ↑   ·   Rage →"
        : level === 13
          ? "Return to the Tavern"
          : e
            ? "Defeat " + fights[e.boss - 1]
            : locked()
              ? "Collect the blue relic"
              : level === 1
                ? "Jump twice to cross the gaps"
                : level === 2
                  ? "Ghostraffe on the first side island"
                  : level === 4
                    ? "Jump over the spinning bars"
                    : level > 10
                      ? "Escape through the portal"
                      : "Reach the portal";
    if ($("hint").textContent !== hint) $("hint").textContent = hint;
    $("clock").textContent = clock(run) + (best ? "  /  " + clock(best) : "");
    $("gear").textContent =
      (neck ? "Ghostraffe" : "Iron Sword") +
      (pour === 1 ? " · Black Bile" : pour === 2 ? " · Rage" : "");
    $("dash").style.opacity = dc > 0 ? 0.4 : 1;
  }
  torch.position.set(p.x - 1.6, p.y + 2.55, p.z + 1.6);
  torch.intensity =
    (level === 1 && pour === 1 ? 6 : 15) + sin(time * 17) + sin(time * 9);
  glow.position.copy(door.position);
  glow.position.y += 2;
  glow.position.z += 1;
  const lens = mode === "menu" ? 48 : 54 + boost * 6 + (dash > 0 ? 5 : 0);
  camera.fov += (lens - camera.fov) * 0.18;
  camera.updateProjectionMatrix();
  sky.position.copy(camera.position);
  dust.position.copy(camera.position);
  dust.rotation.y = time * 0.024;
  streaks.forEach((v, i) => {
    v.visible = mode === "play" && dash > 0;
    if (v.visible) {
      let f = 1 - dash / 0.154;
      v.position.set(
        p.x - dx * f * 0.082 + 0.46 * cos(i * 2.4),
        p.y + 0.71 + 0.48 * sin(i * 2.4),
        p.z - dz * f * 0.082 + 0.46 * sin(i * 2.4),
      );
      v.rotation.y = Math.atan2(dx, dz);
      v.scale.z = 1.6 + 1.9 * sin(f * pi);
    }
  });
  let { disk, gate } = door.userData;
  disk.visible = !locked();
  disk.position.y = 2.31 + sin(time * 2.7) * 0.047;
  gate.material.color.setHex(locked() ? 0xff2647 : 0xe0b57b);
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
    if (level && mode === "play") syncClock();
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
            color.r * k + fog * 26,
            color.g * k + fog * 19,
            color.b * k + fog * 25,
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
              255 * (top.x * (1 - t) + edge.x * t) - r * 36,
              255 * (top.y * (1 - t) + edge.y * t) - r * 9,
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
