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
let portrait, nativeRatio, drawRatio, frozenFrame;
const resolution = {
  scale: 1,
  elapsed: 0,
  frames: 0,
  healthy: 0,
  reset() {
    this.elapsed = this.frames = this.healthy = 0;
  },
  sample(ms) {
    // Ignore tab switches and isolated stalls. Downshift after a sustained
    // shortfall. Probe upward much more slowly to avoid resize oscillation.
    if (ms <= 0 || ms > 250) return;
    this.elapsed += min(ms, 70);
    this.frames++;
    if (this.elapsed < 1200) return;
    const mean = this.elapsed / this.frames;
    this.elapsed = this.frames = 0;
    this.healthy = mean < 17.75 ? this.healthy + 1 : 0;
    const next =
      mean > 21
        ? max(0.55, this.scale - 0.15)
        : this.healthy >= 8
          ? min(1, this.scale + 0.075)
          : this.scale;
    if (abs(next - this.scale) < 0.001) return;
    this.scale = Math.round(next * 1000) / 1000;
    this.reset();
    applyResolution();
  },
};
function applyResolution() {
  // Keep the DOM, camera and hit coordinates in CSS pixels. Only the 3D
  // drawing buffer changes, and never below ~360k pixels on larger screens.
  const ratio = min(
    nativeRatio,
    max(
      Math.sqrt(360000 / (innerHeight * innerWidth)),
      nativeRatio * resolution.scale,
    ),
  );
  if (drawRatio !== ratio) {
    drawRatio = ratio;
    renderer.setPixelRatio(ratio);
  }
}
function resize() {
  frozenFrame = null;
  portrait = innerWidth / innerHeight < 0.8;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  nativeRatio = min(
    devicePixelRatio,
    1.65,
    Math.sqrt(1152000 / (innerHeight * innerWidth)),
  );
  resolution.reset();
  applyResolution();
  renderer.setSize(innerWidth, innerHeight);
}
onresize = resize;
resize();
const sun = new T.DirectionalLight(0xa7c8e3, 2.26);
sun.position.set(-6, 10, 5);
const vaultLight = new T.HemisphereLight(0x97a3b6, 0x4c262d, 1.22);
scene.add(sun, vaultLight);
const rim = new T.DirectionalLight(0xff4834, 2.65);
rim.position.set(3, 3, -7);
scene.add(rim);
const torch = new T.PointLight(0xff713b, 16, 8),
  glow = new T.PointLight(0xff3316, 29, 9);
scene.add(torch, glow);
// Shared atlases. Use coarse masonry and reserve extra pixels for character detail.
// The software renderer reads the same pixels for perspective-correct UVs.
const vaultPaving = 0x6a6275, vaultFlood = 0x5d5a5d;
// Level VII reuses the coarse masonry atlas, not the blue Astral district tiles.
const nightstone = 0x463031, shrineStone = 0x615052, pallidStone = 0x705349, widowStar = 0x563a43;
let widowStarSwatch;
const needleTints = new Map([
  [nightstone, 0x735550], [shrineStone, 0xa28483], [pallidStone, 0xae8d73],
]);
const surfaces = [
  [0x686668, 0x797473, vaultPaving, 0x646369, vaultFlood, ...needleTints.keys()],
  [
    0x242327, 0x28252a, 0x242228, 0x1b1716, 0x262429, 0x1d1d25, 0x514c4c,
    0x373439, 0x494442, 0x5c544e, 0x202028,
  ],
  [0x510c14, 0x660e16, 0x360911, 0x9b1424],
  [0x777779, 0x343542, 0x455462, 0x454451, 0x49617a],
];
const districts = [-1, 0, 1, 0, 1, 2, 2, 3, 2, 3, 3, 1, 2, -1],
  paving = [0x97856d, 0x557252, 0x904933, 0x394467];
surfaces.push(...paving.map((c, i) => i === 3 ? [c, widowStar] : [c]));
surfaces.push([0x663827], [0xcf7635], [0x735e4e], [0x52654d]);
const skullTone = 0xc4b491,
  deadTone = 0x9b7661,
  boneTone = 0xc7b68d,
  ragTone = 0x785445;
surfaces.push([skullTone], [deadTone], [boneTone], [ragTone]);
const pits = [0x641f1c, 0x617c21, 0xc34013, 0x20404b];
const [
  marmalade,
  cinder,
  batMask,
  bullMask,
  tabby,
  pelt,
  membrane,
  shroud,
  horn,
  brass,
  boards,
  hide,
] = [
  0xca8331, 0x242123, 0x452829, 0x39211b, 0xbd682e, 0x342928, 0x501b1b,
  0x9dbdb5, 0xd7b88c, 0xa47c42, 0x533529, 0x662022,
];
surfaces.push(
  ...[
    ...pits,
    marmalade,
    cinder,
    batMask,
    bullMask,
    tabby,
    pelt,
    membrane,
    shroud,
    horn,
    brass,
    boards,
    hide,
  ].map((c) => [c]),
);
surfaces[29].push(0xb79454, 0xb36a2d);
surfaces[30].push(0x624234, 0x543a31, 0x644032, 0x65311c);
surfaces[31].push(0x92111a, 0x781223);
const city = 0xbc5923,
  falls = 0x519595,
  dial = 0xa85c24,
  crest = 0x821524;
const inlay = 0x9c6639,
  carpet = 0x491321;
surfaces.push([city], [falls], [dial], [crest], [inlay], [carpet]);
let beltLight;
const crown = 0xdb9a32,
  quay = 0x284944,
  plank = 0x493a2b,
  escutcheon = 0x6a7446;
surfaces.push([crown], [quay], [plank], [escutcheon]);
const [
  veilFace,
  stitched,
  sludge,
  sludgeFace,
  bellSeal,
  crateWood,
  coffer,
  basalt,
  tendon,
  iris,
  maw,
  clockShell,
  prison,
  tickFlag,
  sparksTex,
  ivory,
] = Array.from({ length: 16 }, (_, i) => 0x713b40 + i * 0x10301);
surfaces.push(
  ...[
    veilFace,
    stitched,
    sludge,
    sludgeFace,
    bellSeal,
    crateWood,
    coffer,
    basalt,
    tendon,
    iris,
    maw,
    clockShell,
    prison,
    tickFlag,
    sparksTex,
    ivory,
  ].map((c) => [c]),
);
const skins = new Map(),
  swatches = [];
function finishMaterial(c, lit) {
  if (!lit) return new T.MeshBasicMaterial({ color: c });
  const id = surfaces.findIndex((set) => set.includes(c));
  if (id < 0) return new T.MeshLambertMaterial({ color: c, flatShading: true });
  const mat = new T.MeshPhongMaterial({
    color: c,
    flatShading: true,
    specular: id === 3 ? 0xb7c9dc : 0x151515,
    shininess: id === 3 ? 21 : 8,
  });
  skins.set(c, mat);
  skin(mat, c, id);
  return mat;
}
function skin(mat, c, id) {
  // The carpet and clock inlay reuse tiles 34 and 35. New texture
  // ids after these two material aliases start at atlas offset 36.
  const inset = id === 36 || id === 37;
  if (id >= 38) id -= 2;
  if (inset) id -= 2;
  if (!swatches[id]) return;
  if (c === widowStar) {
    // Keep the original sun, moons and stars; remap only the color of the
    // 64-pixel swatch, once. The two renderers consume the same result.
    mat.map = widowStarSwatch.map;
    mat.userData.pixels = widowStarSwatch.pixels;
    mat.color.setHex(0xf4e8e4);
    mat.specular.setHex(0x302228);
    mat.shininess = 8;
    mat.needsUpdate = true;
    return;
  }
  mat.map = swatches[id].map;
  mat.color.setHex(
    id === 0
      ? needleTints.get(c) ?? (c === vaultFlood
        ? 0x59535c
        : c === vaultPaving
          ? 0xb9acc8
          : c === 0x797473 ? 0xffffff : 0xe9e5e9)
      : id === 1
        ? c === 0x1d1d25
          ? 0x878893
          : 0xcac5c7
        : id === 2
          ? 0xffefe0
          : 0xe1e6f4,
  );
  mat.userData.pixels = swatches[id].pixels;
  if (id >= 12) {
    mat.color.setHex(id === 14 ? 0xd4cfc2 : 0xfff9ee);
    mat.shininess = 2;
    if (id <= 13) {
      mat.emissiveMap = mat.map;
      mat.emissive.setHex(0x95897b);
    }
  }
  if (id >= 16) {
    mat.color.setHex(0xf4f1ed);
    if (id <= 23 || id === 27) {
      mat.emissiveMap = mat.map;
      mat.emissive.setHex(
        id < 20
          ? [0x76625b, 0xa4a77d, 0xffdcb0, 0x8ddbef][id - 16]
          : id === 27
            ? 0x79a59e
            : 0x9a8b81,
      );
    }
  }
  if (id === 36 || id === 39) {
    mat.emissiveMap = mat.map;
    mat.emissive.setHex(id === 36 ? 0xffdc89 : 0x938974);
    mat.shininess = 19;
    mat.specular.setHex(0xd8bc80);
  }
  if (id === 37 || id === 38) {
    mat.specular.setHex(0x899e99);
    mat.shininess = 12;
    mat.emissiveMap = mat.map;
    mat.emissive.setHex(0x486465);
  }
  if (id >= 32 && id < 36) {
    mat.color.setHex(0x858585);
    mat.emissiveMap = mat.map;
    mat.emissive.setHex(id === 35 ? 0xb59983 : 0xfff9ef);
  }
  if (inset) {
    mat.color.setHex(0x9a8b79);
    mat.emissive.setHex(0x654d3c);
  }
  if (id === 5 || id === 7) {
    // Slick sluice stone catches the same flame as the player.
    mat.specular.setHex(id === 5 ? 0x688483 : 0x545372);
    mat.shininess = 14;
  }
  if (id === 8) mat.color.setHex(0xad9281);
  if (id === 9) {
    mat.emissiveMap = mat.map;
    mat.emissive.setHex(0xbb9988);
  }
  if (id >= 40) {
    mat.color.setHex(0xfaf0dc);
    mat.emissiveMap = mat.map;
    mat.emissive.setHex(
      [40, 43, 44, 46, 49, 50, 51].includes(id)
        ? 0xad9073
        : id === 47
          ? 0x963c1a
          : 0x554539,
    );
    mat.specular.setHex([42, 48, 49].includes(id) ? 0x604544 : 0x211c16);
    mat.shininess = 9;
  }
  mat.needsUpdate = true;
}
// Each row group starts on a new scanline of the 512px sheet.
// First value is tile width, followed by surface indices. See pack-textures.mjs.
const atlasRows = [
  [128, 9, 12, 13, 20, 21, 22, 23, 24, 27, 32, 33, 34, 35, 36, 40, 50],
  [
    64, 0, 1, 2, 3, 6, 7, 8, 10, 11, 14, 15, 25, 26, 28, 29, 30, 31, 39, 41, 42,
    43, 44, 45, 46, 47, 48, 49, 51, 52, 53, 54, 55,
  ],
  [32, 4, 5, 16, 17, 18, 19, 37, 38],
];
if (typeof Image !== "undefined" && location.protocol !== "file:") {
  const atlas = new Image();
  atlas.onload = () => {
    frozenFrame = null;
    let y = 0;
    for (const [res, ...ids] of atlasRows) {
      const cols = atlas.width / res;
      ids.forEach((id, i) => {
        const cn = document.createElement("canvas");
        cn.width = cn.height = res;
        const cx = cn.getContext("2d");
        cx.drawImage(
          atlas,
          (i % cols) * res,
          y + Math.floor(i / cols) * res,
          res,
          res,
          0,
          0,
          res,
          res,
        );
        const map = new T.CanvasTexture(cn);
        map.colorSpace = T.SRGBColorSpace;
        // Crisp at arm's length. Mipmaps keep distant edges still during sprints.
        map.magFilter = T.NearestFilter;
        map.minFilter = T.LinearMipmapLinearFilter;
        const pixels =
          !renderer.isWebGLRenderer || id === 27
            ? cx.getImageData(0, 0, res, res).data
            : null;
        swatches[id] = { map, pixels };
        if (id === 7) {
          const recolor = document.createElement("canvas");
          recolor.width = recolor.height = res;
          const rc = recolor.getContext("2d");
          rc.drawImage(cn, 0, 0);
          const tile = rc.getImageData(0, 0, res, res), data = tile.data;
          for (let k = 0; k < data.length; k += 4) {
            const r = data[k], g = data[k + 1], b = data[k + 2];
            const lum = 0.26 * r + 0.61 * g + 0.13 * b;
            const gilt = clamp((r * 0.57 + g * 0.43 - b + 4) / 33, 0, 1);
            data[k]     = 22 + 0.79 * lum + 0.32 * lum * gilt;
            data[k + 1] = 9  + 0.51 * lum + 0.36 * lum * gilt;
            data[k + 2] = 18 + 0.62 * lum + 0.14 * lum * gilt;
          }
          rc.putImageData(tile, 0, 0);
          const stars = new T.CanvasTexture(recolor);
          stars.colorSpace = T.SRGBColorSpace;
          stars.magFilter = T.NearestFilter;
          stars.minFilter = T.LinearMipmapLinearFilter;
          widowStarSwatch = {map: stars, pixels: renderer.isWebGLRenderer ? null : data};
        }
      });
      y += Math.ceil(ids.length / cols) * res;
    }
    for (const edge of trail) {
      edge.material.map = swatches[54].map;
      edge.material.userData.pixels = swatches[54].pixels;
      edge.material.needsUpdate = true;
    }
    wearDetail(swatches[27].pixels);
    for (let [c, m] of skins)
      skin(
        m,
        c,
        surfaces.findIndex((set) => set.includes(c)),
      );
    if (hullFinish) {
      const grain = surfaceMaterial(0x644032);
      hullFinish.map = grain.map;
      hullFinish.userData.pixels = grain.userData.pixels;
      hullFinish.color.copy(grain.color);
      hullFinish.needsUpdate = true;
    }
  };
  atlas.src = "sheet.webp";
}

const gold = 0xb79454,
  light = 0xffe69f,
  ink = 0x16151b,
  red = 0x92111a,
  steel = 0x777779,
  oak = 0x533529;
const cube = new T.BoxGeometry(),
  round = new T.DodecahedronGeometry(0.55),
  knightCuirass = new T.CylinderGeometry(0.358, 0.219, 0.72, 9),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 8),
  cone = new T.CylinderGeometry(0.01, 0.5, 1, 9),
  gem = new T.OctahedronGeometry(0.5),
  hoop = new T.TorusGeometry(0.5, 0.045, 4, 18),
  mats = new Map();
function group(parent, x = 0, y = 0, z = 0) {
  let a = new T.Group();
  parent.add(a);
  a.position.set(x, y, z);
  return a;
}
function mesh(g, shape, c, x, y, z, w = 1, h = w, d = w, lit = true) {
  const material = surfaceMaterial(c, lit);
  let a = new T.Mesh(shape, material);
  a.position.set(x, y, z);
  a.scale.set(w, h, d);
  g.add(a);
  return a;
}
function surfaceMaterial(c, lit = true) {
  let key = c + "_" + lit;
  if (!mats.has(key)) mats.set(key, finishMaterial(c, lit));
  const mat = mats.get(key);
  mat.onBeforeCompile = radialFog;
  return mat;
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
  const m = new T.Matrix4();
  for (const items of bins.values()) {
    const a = new T.InstancedMesh(
      items[0].geometry,
      items[0].material,
      items.length,
    );
    items.forEach((v, i) =>
      a.setMatrixAt(i, m.multiplyMatrices(inv, v.matrixWorld)),
    );
    g.add(a);
  }
}

// Pack the level's stonework by surface, including jumpable pier pieces.
// Moving platforms, breakable seals and camera-dependent lofts stay separate.
let masonry = [];
const field = new T.Frustum(),
  clip = new T.Matrix4(),
  transform = new T.Matrix4();
function packScenery() {
  const bins = new Map();
  function add(o, matrix, pier) {
    const geometry = o.geometry;
    const key = geometry.id + ":" + o.material.id;
    if (!bins.has(key))
      bins.set(key, { geometry, material: o.material, parts: [] });
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    const bounds = geometry.boundingSphere.clone().applyMatrix4(matrix);
    if (pier) {
      // A conservative bound covers both the cap and its lowered position.
      const y = bounds.center.y * pier.a.scale.y;
      bounds.center.y = y / 2;
      bounds.radius = bounds.radius * max(1, pier.a.scale.y) + abs(y) / 2;
      bounds.center.add(pier.a.position);
    }
    bins.get(key).parts.push({ matrix, bounds, pier });
  }
  stat.updateWorldMatrix(true, true);
  stat.traverse((o) => {
    if (o.isInstancedMesh) {
      for (let i = 0; i < o.count; i++) {
        const m = new T.Matrix4();
        o.getMatrixAt(i, m);
        add(o, m.premultiply(o.matrixWorld), null);
      }
    } else if (o.isMesh) add(o, o.matrixWorld.clone(), null);
  });
  stat.clear();
  for (const w of blocks) {
    if (w.seal) continue;
    // Keep each pier's local template available for collision/cap checks,
    // but remove its subtree from the scene's per-frame matrix traversal.
    world.remove(w.a);
    w.a.updateMatrixWorld(true);
    for (const o of w.a.children)
      for (let i = 0; i < o.count; i++) {
        const m = new T.Matrix4();
        o.getMatrixAt(i, m);
        add(o, m, w);
      }
  }
  masonry = [];
  for (const { geometry, material, parts } of bins.values()) {
    const mesh = new T.InstancedMesh(geometry, material, parts.length);
    mesh.frustumCulled = false; // Individual bounds checked below.
    mesh.matrixAutoUpdate = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    stat.add(mesh);
    let sectors=null, radius=0;
    if(jungle){
      sectors=new Map();
      for(const part of parts){
        const i=Math.floor(part.bounds.center.z/32);
        if(!sectors.has(i))sectors.set(i,[]);
        sectors.get(i).push(part);
        radius=max(radius,part.bounds.radius);
      }
    }
    masonry.push({ mesh, parts, sectors, radius, slots: [], heights: [] });
  }
}
function rangeXZ(v) {
  return max(abs(v.x - p.x), abs(v.z - p.z));
}
function drawScenery(sight) {
  camera.updateMatrixWorld();
  field.setFromProjectionMatrix(
    clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
  for (const { mesh, parts, sectors, radius, slots, heights } of masonry) {
    let n = 0,
      dirty = false;
    const collect = (parts) => { for (const part of parts) {
      const { matrix, bounds, pier } = part;
      let squash=1;
      if(court){
        const dz=bounds.center.z-p.z;
        if(dz< -20 || dz>14 || rangeXZ(bounds.center)>30)continue;
        if(bounds.center.y>.12){
          // Lower the near parapet as a unit, including its ornaments.
          const cellZ=courtPitch*Math.round(bounds.center.z/courtPitch)-p.z;
          squash=(1-.93*smooth(clamp((cellZ-.18)/2.53,0,1)))*(1-.91*smooth(clamp((-cellZ-10)/8.5,0,1)));
        }
      }
      if (jungle && mesh.material.userData.forest!=null){
        const {x,z}=bounds.center, dz=z-p.z;
        if(abs(dz)>23 || abs(x-p.x)>24)continue;
        if(p.z<=-153 && p.z>=-221 && dz>0 && mesh.material.userData.forest){
          const near=clamp(1-(abs(x-p.x)-2.5)/4,0,1);
          squash-=.76*near*smooth(clamp(dz/2,0,1))*smooth(clamp((11-dz)/5,0,1));
        }
        // The camera is always south of the runner. Cut away foreground
        // trees, never the walkable floor or walls ahead.
        if((p.z>-153 || p.z<-221) && mesh.material.userData.forest && dz>.10 && dz<16 &&
          abs(x-p.x)<min(6.6,bounds.radius*.72+.96) &&
          bounds.center.y+bounds.radius>p.y+2.35)continue;
      }
      if (
        rangeXZ(bounds.center) > sight + bounds.radius ||
        !field.intersectsSphere(bounds)
      )
        continue;
      const height = pier?.a.scale.y ?? squash;
      // Only upload if a piece entered the view or the cutaway changed.
      if (slots[n] !== part || heights[n] !== height) {
        slots[n] = part;
        heights[n] = height;
        let draw=matrix;
        if(pier)draw=transform.multiplyMatrices(pier.a.matrix,matrix);
        else if(squash<1){
          draw=transform.copy(matrix);
          const m=draw.elements,y=court?0:jungle.q[17].y;
          m[1]*=squash;m[5]*=squash;m[9]*=squash;m[13]=y+(m[13]-y)*squash;
        }
        mesh.setMatrixAt(n,draw);
        dirty = true;
      }
      n++;
    }};
    if(sectors){
      const lo=Math.floor((p.z-sight-radius)/32), hi=Math.floor((p.z+sight+radius)/32);
      for(let i=lo;i<=hi;i++)if(sectors.has(i))collect(sectors.get(i));
    }else collect(parts);
    mesh.count = n;
    mesh.visible = n !== 0;
    if (dirty) mesh.instanceMatrix.needsUpdate = true;
  }
}
// Armoured wardens use a separate heavy rig.
function knight(parent, color = red, metal = steel) {
  const a = group(parent),
    body = group(a, 0, 0.91),
    head = group(body, 0, 0.99),
    limbs = [],
    tails = [];
  const mail = 0x343542,
    bone = 0xb6ab91,
    leather = 0x352428;
  mesh(body, knightCuirass, 0x455462, 0, 0.383, 0, 1, 1, 0.71);
  for (let s of [-1, 1]) {
    let armouring = box(
      body,
      0x454451,
      s * 0.194,
      0.484,
      0.154,
      0.354,
      0.443,
      0.152,
    );
    armouring.rotation.z = -s * 0.18;
    armouring.rotation.y = s * 0.37;
    box(body, gold, s * 0.171, 0.281, 0.221, 0.324, 0.028, 0.057).rotation.z =
      s * 0.16;
    box(body, leather, s * 0.133, 0.47, -0.194, 0.093, 0.55, 0.067).rotation.z =
      s * 0.44;
  }
  mesh(body, gem, gold, 0, 0.53, 0.269, 0.11, 0.34, 0.052);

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
    let hip = group(a, s * 0.142, 0.92),
      knee = group(hip, 0, -0.435),
      foot = group(knee, 0, -0.37);
    cyl(hip, 0x2c2630, 0, -0.2, 0, 0.236, 0.46, 0.255);
    mesh(knee, gem, steel, 0, 0, 0.112, 0.275, 0.357, 0.19);
    box(knee, 0x455462, 0, -0.196, 0.08, 0.168, 0.285, 0.092);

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
    box(shoulder, steel, s * 0.09, -0.03, 0, 0.27, 0.25, 0.404).rotation.z =
      s * 0.28;
    box(shoulder, gold, s * 0.112, -0.167, 0, 0.27, 0.042, 0.402).rotation.z =
      s * 0.28;
    cyl(shoulder, ink, 0, -0.236, 0, 0.19, 0.29);
    cyl(elbow, leather, 0, -0.148, 0, 0.18, 0.35);
    cyl(elbow, steel, 0, -0.272, 0, 0.19, 0.09);
    ball(hand, ink, 0, 0, 0, 0.18, 0.22, 0.21);
    shoulder.rotation.z = s * 0.19;
    elbow.rotation.x = -0.51;
    limbs.push({ hip, knee, foot, shoulder, elbow, hand, s });
  }
  let blade = sword(limbs[0].hand);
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
  return { a, body, head, limbs, tails, blade };
}
function sword(hand) {
  const leather = 0x352428,
    blade = group(hand);

  for (let side of [-1, 1]) {
    mesh(blade, gem, 0xf5ebca, side * 0.084, 0.054, 1.017, 0.094, 0.069, 1.649);
    mesh(
      blade,
      gem,
      gold,
      side * 0.232,
      0,
      0.372,
      0.16,
      0.12,
      0.346,
    ).rotation.y = -side * 0.93;
  }
  cyl(blade, leather, 0, 0, 0, 0.105, 0.62).rotation.x = pi / 2;
  mesh(blade, gem, gold, 0, 0, -0.331, 0.21, 0.21, 0.23);
  box(blade, 0x514539, 0, 0, 0.29, 0.88, 0.133, 0.121);
  for (let s of [-1, 1]) {
    mesh(blade, gem, gold, s * 0.41, 0, 0.34, 0.146, 0.145, 0.29);
    box(blade, 0xe6e5d7, s * 0.114, 0, 1.03, 0.056, 0.073, 1.46);
  }
  box(blade, steel, 0, 0, 1, 0.212, 0.12, 1.5);
  mesh(blade, gem, 0xe5e6db, 0, 0, 1.74, 0.292, 0.116, 0.84);
  for (let i = 0; i < 4; i++)
    mesh(
      blade,
      gem,
      0xe7a352,
      0,
      0.067,
      0.55 + 0.23 * i,
      0.068,
      0.035,
      0.15,
      false,
    );
  mesh(blade, gem, 0xb12716, 0, 0, 0.31, 0.23, 0.21, 0.27);
  blade.rotation.y = -0.42;
  blade.rotation.x = 0.16;
  return blade;
}
// KayKit clips resampled onto the same 23 joints for both renderers.
// 23 affine matrices plus four attachment positions per sample.
const sampleWidth = 23 * 12 + 12;
function unpack(s, Type = Int16Array) {
  const bytes = Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  return new Type(bytes.buffer);
}
for (const src of Object.values(actors)) {
  for (const k of ["pos", "index", "rgb", "joints"])
    src[k] = unpack(
      src[k],
      k === "index" ? Uint16Array : k === "pos" ? Int16Array : Uint8Array,
    );
  for (let k in src.clips) src.clips[k] = unpack(src.clips[k]);
}
const costumes = new Map();
function outfit(role, src) {
  if (costumes.has(role)) return costumes.get(role);
  const tint = new Float32Array(src.rgb.length),
    raw = new Uint8Array(tint.length);
  const color = new T.Color();
  for (let i = 0; i < tint.length; i += 3) {
    let r = src.rgb[i],
      g = src.rgb[i + 1],
      b = src.rgb[i + 2],
      h = src.pos[i + 1] / 10000;
    let shade;
    if (g > r * 1.35) shade = [g * 0.35, g * 0.39, g * 0.49];
    else if (h > 1.64 && r > 208) shade = [24, 17, 20];
    else if (r > g * 1.3)
      shade =
        h > 1.64
          ? [r * 0.21, g * 0.34, b * 0.58]
          : [r * 0.55, g * 0.51, b * 0.48];
    else shade = [r * 0.84, g * 0.92, b * 1.07];
    for (let j = 0; j < 3; j++) raw[i + j] = min(255, shade[j]);
    color
      .setRGB(
        raw[i] / 255,
        raw[i + 1] / 255,
        raw[i + 2] / 255,
        T.SRGBColorSpace,
      )
      .toArray(tint, i);
  }
  let c = { raw, tint };
  costumes.set(role, c);
  return c;
}
// A tapered jaw, hollow temples and brow. The front eight strips carry
// the face map, the rear half uses the bone or burial cloth swatch.
function deathMask(front) {
  const xyz = [],
    uv = [],
    faces = [];
  const rings = [
    [1.617, 0.072, 0.062, 0.123],
    [1.68, 0.125, 0.116, 0.088],
    [1.742, 0.142, 0.149, 0.061],
    [1.796, 0.184, 0.198, 0.032],
    [1.864, 0.171, 0.172, 0.028],
    [1.927, 0.198, 0.201, 0.012],
    [2.023, 0.18, 0.193, -0.014],
    [2.091, 0.124, 0.152, -0.024],
    [2.127, 0.004, 0.004, -0.016],
  ];
  for (let [y, w, d, z] of rings) {
    for (let j = 0; j <= 8; j++) {
      const a = pi * (j / 8 - 0.5) + (front ? 0 : pi);
      xyz.push(
        w * sin(a),
        y,
        z + d * cos(a) + (front && j === 4 && y === 1.796 ? 0.028 : 0),
      );
      uv.push(0.5 + 0.496 * sin(a), clamp((y - 1.617) / 0.51, 0.005, 0.995));
      let k = xyz.length / 3 - 1;
      if (k >= 9 && j) faces.push(k - 10, k - 9, k, k - 10, k, k - 1);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  return geo;
}
const faceShell = deathMask(true),
  cranium = deathMask(false);
function corpseMesh(src, geo, skeleton) {
  const keep = [],
    uv = [];
  for (let i = 0; i < src.index.length; i += 3) {
    const f = src.index.subarray(i, i + 3);
    if (
      !f.some(
        (v) => src.joints[v * 3] === 14 || (skeleton && src.joints[v * 3] < 4),
      )
    )
      keep.push(...f);
  }
  for (let i = 0; i < src.pos.length; i += 3) {
    let x = src.pos[i] / 10000,
      y = src.pos[i + 1] / 10000,
      z = src.pos[i + 2] / 10000;
    uv.push(
      clamp(0.5 + 0.59 * x + 0.19 * z, 0.01, 0.99),
      clamp(0.05 + y * 0.51, 0.01, 0.99),
    );
  }
  geo.setIndex(keep);
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.userData.rig = true;
}
const ribLoop = new T.TorusGeometry(0.5, 0.041, 5, 16);
function ribs(upper, lower, hips) {
  cyl(upper, boneTone, 0, 1.49, -0.07, 0.092, 0.52);
  cyl(lower, boneTone, 0, 1.14, -0.069, 0.091, 0.48);
  for (let i = 0; i < 6; i++) {
    const hoopBone = mesh(
      upper,
      ribLoop,
      boneTone,
      0,
      1.535 - i * 0.062,
      0,
      0.5 - 0.026 * abs(i - 2),
      0.365,
      0.394,
    );
    hoopBone.rotation.x = pi / 2 - 0.22 - i * 0.031;
  }
  cyl(upper, boneTone, 0, 1.39, 0.161, 0.047, 0.31);
  for (let side of [-1, 1]) {
    cyl(upper, boneTone, side * 0.159, 1.55, 0, 0.063, 0.349).rotation.z =
      side * 1.52;
    ball(
      hips,
      boneTone,
      0.129 * side,
      0.937,
      0,
      0.213,
      0.194,
      0.235,
    ).rotation.z = side * 0.51;
  }
  mesh(hips, hoop, boneTone, 0, 0.868, 0.01, 0.34, 0.23, 1.68).rotation.x =
    0.74;
  batch(upper);
  batch(hips);
}
// Subtle cloth grain for the explorer; props have their own diffuse patina.
function wearDetail(source) {
  const cn = document.createElement("canvas");
  cn.width = cn.height = 128;
  const ctx = cn.getContext("2d"),
    im = ctx.createImageData(128, 128);
  for (let i = 0; i < source.length; i += 4) {
    const c = min(255, 176 + source[i + 1] * 0.44);
    im.data[i] = im.data[i + 1] = im.data[i + 2] = c;
    im.data[i + 3] = 255;
  }
  ctx.putImageData(im, 0, 0);
  const map = new T.CanvasTexture(cn);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  for (const mat of [hero.model.skin.material]) {
    mat.map = map;
    mat.needsUpdate = true;
  }
}
function grainUV(geo, pos, scale) {
  const uv = [];
  for (let i = 0; i < pos.length; i += 3)
    uv.push(
      (pos[i] + 0.67 * pos[i + 2]) * scale,
      (pos[i + 1] + 0.28 * pos[i + 2]) * scale,
    );
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
}
function actor(parent, role) {
  const src =
    role === "s"
      ? actors.skeleton
      : role === "z"
        ? actors.corpse
        : actors.rogue;
  const root = group(parent),
    geo = new T.BufferGeometry(),
    cloth = role === "hero" ? outfit(role, src) : null;
  geo.setIndex(new T.BufferAttribute(src.index, 1));
  geo.setAttribute(
    "position",
    new T.BufferAttribute(new Float32Array(src.pos.length), 3),
  );
  let surface;
  if (role === "hero") {
    geo.setAttribute("color", new T.BufferAttribute(cloth.tint, 3));
    geo.userData.rgb = cloth.raw;
    surface = new T.MeshPhongMaterial({
      vertexColors: true,
      flatShading: true,
      shininess: 16,
      specular: 0x353236,
    });
  } else {
    corpseMesh(src, geo, role === "s");
    const c = role === "s" ? boneTone : ragTone;
    if (!mats.has(c + "_true")) mats.set(c + "_true", finishMaterial(c, true));
    surface = mats.get(c + "_true");
  }
  if (role === "hero") grainUV(geo, src.pos, 0.00014);
  const skin = new T.Mesh(geo, surface);
  skin.frustumCulled = false;
  root.add(skin);
  let values = new Float32Array(sampleWidth),
    ready = false;
  // Child meshes in bind coordinates, driven by the same transforms as the skin.
  const trim = [];
  function anchor(bone) {
    const node = group(root);
    node.matrixAutoUpdate = false;
    trim.push([node, bone * 12]);
    return node;
  }
  if (role !== "hero") {
    const skull = anchor(14),
      bare = role === "s";
    const jaw = group(skull, 0, 1.85, 0);
    jaw.rotation.x = bare ? -0.32 : -0.43;
    cyl(
      skull,
      bare ? boneTone : ragTone,
      0,
      1.575,
      -0.034,
      bare ? 0.094 : 0.192,
      0.322,
    );
    for (const side of [-1, 1]) {
      const fingers = anchor(side > 0 ? 7 : 12);
      for (let j = 0; j < 4; j++) {
        const finger = cyl(
          fingers,
          bare ? boneTone : ragTone,
          side * 0.764,
          1.487 + j * 0.016,
          (j - 1.5) * 0.035,
          0.023,
          0.174 - 0.024 * abs(j - 1.5),
        );
        finger.rotation.z = side * 1.28;
        finger.rotation.y = (j - 1.5) * 0.104;
      }
      batch(fingers);
    }
    mesh(jaw, faceShell, bare ? skullTone : deadTone, 0, -1.85, 0);
    mesh(jaw, cranium, bare ? boneTone : ragTone, 0, -1.85, 0);
    if (bare) ribs(anchor(3), anchor(2), anchor(1));
    else {
      const arm = anchor(3);
      cyl(arm, ragTone, 0, 1.604, 0.01, 0.238, 0.295);
      for (let j = -2; j <= 2; j++) {
        mesh(
          arm,
          gem,
          ragTone,
          j * 0.085,
          1.181,
          0.198 - abs(j) * 0.027,
          0.158,
          0.51 + 0.083 * sin(j * 4),
          0.072,
        ).rotation.z = j * 0.092;
      }
      batch(arm);
    }
  } else {
    const mask = anchor(14);
    muzzle(mask, veilFace, stitched, 0, 1.836, 0.009, 0.465, 0.505, 0.487);
    // Hood seam follows the neck joint in bind space.
    cyl(mask, stitched, 0, 1.636, -0.015, 0.419, 0.142, 0.407);
    ball(mask, hide, 0, 1.56, 0, 0.49, 0.204, 0.48);
    for (const side of [-1, 1])
      box(mask, brass, side * 0.18, 1.774, 0.126, 0.041, 0.046, 0.057);
    if (role === "hero") {
      // Two crooked stitched points and a stolen cat bell on one side.
      for (let side of [-1, 1]) {
        const ear = group(mask, side * 0.138, 2.025, -0.03);
        ear.rotation.z = -side * (side > 0 ? 0.48 : 0.23);
        tip(ear, stitched, 0, 0.072, 0, 0.194, side > 0 ? 0.26 : 0.34, 0.16);
        tip(ear, hide, 0, 0.067, 0.039, 0.127, 0.212, 0.088);
      }
      mesh(mask, hoop, gold, 0.225, 2.064, -0.037, 0.092, 0.129, 0.15, false);
      batch(mask);
      let harness = anchor(3);
      for (let side of [-1, 1]) {
        box(
          harness,
          0x523325,
          side * 0.008,
          1.31,
          side * 0.201,
          0.061,
          0.648,
          0.036,
        ).rotation.z = -0.66;
        mesh(
          harness,
          gem,
          gold,
          side * 0.046,
          1.398,
          side * 0.232,
          0.072,
          0.126,
          0.031,
        ).rotation.z = -0.65;
      }
      box(harness, crest, 0.015, 1.315, -0.216, 0.446, 0.559, 0.062);
      const scabbard = group(harness, 0.026, 1.33, -0.246);
      scabbard.rotation.z = -0.71;
      cyl(scabbard, 0x33262b, 0, -0.076, 0, 0.088, 1.06, 0.067);
      for (let h of [-0.57, 0.34, 0.45])
        cyl(scabbard, gold, 0, h, 0, 0.099, 0.048, 0.083);
      cyl(scabbard, 0x512623, 0, 0.596, 0, 0.066, 0.26);
      mesh(scabbard, gem, gold, 0, 0.743, 0, 0.097, 0.128, 0.097);
      box(scabbard, gold, 0, 0.463, 0, 0.26, 0.045, 0.072);
      batch(harness);
      beltLight = group(harness, -0.33, 1.01, -0.21);
      lanternModel(beltLight, 0.69);
      beltLight.visible = false;
    }
  }
  function sample(key, f, blend = 1, legs = false) {
    let clip = src.clips[key] || actors.rogue.clips[key],
      frames = clip.length / sampleWidth - 1;
    let at = clamp(f, 0, 0.999999) * frames,
      lo = Math.floor(at),
      frac = at - lo;
    for (let j = legs ? 15 * 12 : 0; j < (legs ? 23 * 12 : sampleWidth); j++) {
      let i = lo * sampleWidth + j;
      let v = (clip[i] * (1 - frac) + clip[i + sampleWidth] * frac) / 6000;
      values[j] = ready ? values[j] + blend * (v - values[j]) : v;
    }
    ready = true;
  }
  function deform() {
    let v = geo.attributes.position.array,
      m = values,
      p = src.pos,
      w = src.joints;
    for (let j = 0; j < p.length; j += 3) {
      const x = p[j] * 0.0001,
        y = p[j + 1] * 0.0001,
        z = p[j + 2] * 0.0001,
        t = w[j + 2] / 255;
      let a = w[j] * 12,
        b = w[j + 1] * 12;
      for (let k = 0; k < 3; k++, a += 4, b += 4) {
        v[j + k] =
          (m[a] * x + m[a + 1] * y + m[a + 2] * z + m[a + 3]) * t +
          (m[b] * x + m[b + 1] * y + m[b + 2] * z + m[b + 3]) * (1 - t);
      }
    }
    for (const [node, i] of trim) {
      node.matrix.set(
        m[i],
        m[i + 1],
        m[i + 2],
        m[i + 3],
        m[i + 4],
        m[i + 5],
        m[i + 6],
        m[i + 7],
        m[i + 8],
        m[i + 9],
        m[i + 10],
        m[i + 11],
        0,
        0,
        0,
        1,
      );
      node.matrixWorldNeedsUpdate = true;
    }
    geo.attributes.position.needsUpdate = true;
    // Flat Phong in r160 uses screen derivatives. Canvas reads vertex normals.
    if (!renderer.isWebGLRenderer || !skin.material.flatShading)
      geo.computeVertexNormals();
  }
  function socket(node, index) {
    node.position.fromArray(values, 276 + index * 3);
  }
  sample("idle", 0);
  function custom(pose,blend){
    for(let i=0;i<sampleWidth;i++)values[i]+=(pose[i]-values[i])*blend;
  }
  return { root, skin, sample, deform, socket, custom };
}
function releaseActor(o) {
  if (o.geometry?.userData.rig) o.geometry.dispose();
  if (o.userData.wind) o.material.dispose();
  if (o.material !== propPaint && o.geometry?.userData.rgb && !o.geometry.userData.sharedWind) {
    o.geometry.dispose();
    o.material.dispose();
  }
}
function runner() {
  const a = group(scene),
    model = actor(a, "hero"),
    hand = group(model.root),
    body = group(model.root);
  const blade = sword(hand);
  batch(blade);
  blade.scale.set(0.64, 0.74, 1);
  // Mantle clasp anchored to the neck and independent trailing scarf strips.
  cyl(body, 0x781223, 0, 0.024, 0, 0.441, 0.112, 0.456);
  for (let side of [-1, 1])
    mesh(body, gem, gold, side * 0.143, 0.043, 0.15, 0.08, 0.118, 0.043);
  const charm = group(body, -0.249, 0, -0.158);
  mesh(charm, hoop, gold, 0, -0.067, 0, 0.07, 0.17, 0.09);
  ball(charm, 0xe1a13e, 0, -0.169, 0, 0.154, 0.142, 0.154, false);
  cyl(charm, ink, 0, -0.197, 0, 0.142, 0.018);
  return { a, model, hand, body, blade, charm };
}
let stride = 0,
  landing = 0,
  bank = 0;
function pose(dt, preview = false) {
  let pace = preview ? 0 : min(1, hypot(vx, vz) / 9),
    air = !preview && !floor,
    burst = !preview && dash > 0;
  let previous = stride;
  stride += dt * (1.3 + pace * 16.8);
  if (
    !air &&
    !preview &&
    pace > 0.35 &&
    Math.floor(previous / pi) !== Math.floor(stride / pi)
  ) {
    noiseSweep(930, 183, 0.084, 0.085 * pace);
    tone(83, 36, 0.117, "sine", pace * 0.085);
  }
  landing = max(0, landing - dt * 6);
  bank +=
    ((preview ? -0.04 : clamp(-vx * 0.021, -0.17, 0.17)) - bank) *
    min(1, dt * 14);
  const m = hero.model,
    move = preview ? null : pending,
    t = attack > 0 ? 1 - attack / swingDuration : 1;
  let runPhase = (stride / (2 * pi)) % 1;
  const idle = (time * 0.64) % 1;
  if (move && t < 1) {
    let clip = move.glaive
      ? move.spin
        ? "spin"
        : move.thrust
          ? "lance"
          : "sweep"
      : move.finisher
        ? "vault"
        : move.spin
          ? "spin"
          : move.vertical
            ? "chop"
            : move.neck || move.burst
              ? "stab"
              : move.side > 0
                ? "cut"
                : "back";
    let a = move.wind,
      b = move.cut;
    let phase =
      t < a
        ? (0.26 * t) / a
        : t < b
          ? 0.26 + (0.39 * (t - a)) / (b - a)
          : 0.65 + (0.35 * (t - b)) / (1 - b);
    m.sample(clip, phase, min(1, dt * 70));
    if (pace > 0.45 && !air) m.sample("sprint", runPhase, pace * 0.83, true);
  } else if (plunge) m.sample("chop", 0.57, min(1, dt * 42));
  else if (burst)
    m.sample("roll", 0.21 + 0.46 * (1 - dash / 0.154), min(1, dt * 47));
  else if (air)
    m.sample("jump", clamp(0.5 - vy * 0.054, 0, 1), min(1, dt * 22));
  else if (pace > 0.18) m.sample("sprint", runPhase, min(1, dt * 47));
  else {
    m.sample("guard", idle, preview ? 1 : min(1, dt * 21));
    m.sample("idle", idle, 0.012 * (1 + sin(time * 2.7)));
  }
  if (!preview && stagger > 0.2 && !move)
    m.sample("flinch", (0.33 - stagger) * 4, 0.35);
  m.socket(hero.hand, 0);
  m.socket(hero.body, 2);
  hero.charm.rotation.set(
    0.21 + pace * 1.1 + 0.19 * sin(time * 4),
    0,
    -0.39 + 0.32 * sin(stride * 1.8) - bank,
  );

  m.root.rotation.set(
    (burst ? 0.2 : 0.115 * pace) + landing * 0.18,
    pace < 0.18 && !move ? 0.13 * sin(time * 1.92) : 0,
    bank,
  );
  m.root.position.y = -0.12 * landing + 0.019 * sin(time * 3.84) * (1 - pace);
  weaponPose(move, t, pace, preview);
  for (let i = 0; i < ribbons.length; i++) {
    const part = ribbons[i],
      j = i % 7;
    part.rotation.x =
      j === 0
        ? 0.37 + pace * 0.99 + (air ? 0.15 : 0)
        : sin(time * 10 - j * 0.93 + i * 0.093) * 0.185 - 0.045;
    part.rotation.z =
      j === 0
        ? i < 7
          ? -0.33
          : 0.32
        : 0.067 * cos(time * 8 - j) - bank * 0.23;
  }
}
const poseAngles = new T.Euler(0, 0, 0, "YXZ"),
  swingRotation = new T.Quaternion(),
  neckOffset = new T.Quaternion().setFromAxisAngle(
    new T.Vector3(1, 0, 0),
    pi / 2,
  );
function weaponPose(move, t, pace, preview) {
  const blade = hero.blade;
  const rest = poseAngles.set(
    -0.51 + 0.11 * sin(time * 2.73) + 0.61 * pace,
    -0.76 - 1.6 * pace,
    0.21,
    "YXZ",
  );
  blade.quaternion.setFromEuler(rest);
  ghost.scale.y = 0.74;
  if (move && t < 1) {
    const f = smooth((t - move.wind) / (move.cut - move.wind)),
      sweep = f * 2 - 1;
    let yaw = move.vertical
      ? 0.13
      : move.neck
        ? 0.05
        : move.side * sweep * (move.spin ? 2.54 : 1.55);
    let pitch = move.vertical
      ? -1.35 + f * 2.21
      : move.neck
        ? 0.085
        : move.side * 0.34 * sweep + 0.08;
    if (move.thrust) {
      yaw = 0.12 - 0.24 * f;
      pitch = 0.12 - 0.23 * f;
    } else if (!move.vertical && !move.neck && !move.spin) {
      pitch = move.side === 1 ? -0.54 + 0.86 * f : 0.55 - 1.11 * f;
      yaw = move.side * sweep * (move.glaive ? 1.81 : 1.55);
    }
    const q = swingRotation.setFromEuler(
      poseAngles.set(pitch, yaw, 0.35 * sweep, "YXZ"),
    );
    blade.quaternion.slerp(
      q,
      smooth(t / move.wind) * (1 - smooth((t - move.cut) / (1 - move.cut))),
    );
    if (move.neck) ghost.scale.y = 0.74 + 1.77 * sin(f * pi);
  } else if (plunge && !preview) blade.rotation.set(1.48, 0.2, 0);
  pole.quaternion.copy(blade.quaternion);
  pole.position.z = move?.thrust
    ? 0.49 * sin(pi * smooth((t - move.wind) / (move.cut - move.wind)))
    : 0;
  glacier.quaternion.copy(blade.quaternion);
  ghost.quaternion.copy(blade.quaternion).multiply(neckOffset);
}

// Heads share the two UV shells used by the undead. Keep the muzzle
// in the forward half and let the back carry the animal's coat.
function muzzle(parent, face, fur, x, y, z, w, h, d) {
  const a = group(parent, x, y, z);
  a.scale.set(w / 0.39, h / 0.51, d / 0.41);
  mesh(a, faceShell, face, 0, -1.85, 0);
  mesh(a, cranium, fur, 0, -1.85, 0);
  return a;
}
function cat(companion) {
  const { side, name } = companion,
    x = side * tavernCatX,
    z = tavernCatZ,
    dark = side > 0,
    a = group(world, x, 0, z),
    fur = dark ? pelt : tabby;
  a.name = name;
  a.scale.setScalar(2.85);
  const body = group(a),
    head = group(a, 0, 0.845, 0.21),
    tail = group(a, 0.23, 0.17, -0.265);
  ball(body, fur, 0, 0.385, -0.073, 0.575, 0.669, 0.699);
  ball(body, fur, 0, 0.556, 0.112, 0.391, 0.63, 0.443);
  muzzle(head, dark ? cinder : marmalade, fur, 0, 0, 0, 0.562, 0.49, 0.5);
  for (let s of [-1, 1]) {
    ball(body, fur, s * 0.207, 0.219, -0.087, 0.234, 0.319, 0.41);
    cyl(body, fur, s * 0.103, 0.305, 0.236, 0.13, 0.462, 0.137);
    ball(body, horn, s * 0.105, 0.078, 0.304, 0.154, 0.116, 0.221);
    tip(head, fur, s * 0.185, 0.221, -0.026, 0.218, 0.36, 0.158).rotation.z =
      -s * 0.32;
    tip(head, hide, s * 0.195, 0.244, 0.017, 0.127, 0.218, 0.096).rotation.z =
      -s * 0.32;
  }
  cyl(body, dark ? brass : hide, 0, 0.652, 0.151, 0.361, 0.056, 0.352);
  ball(body, brass, 0, 0.619, 0.354, 0.093);
  let node = tail;
  for (let k = 0; k < 6; k++) {
    node = group(node, 0, k ? 0.167 : 0, 0);
    node.rotation.z = k === 0 ? -1.48 : k < 4 ? 0.32 : 0.56;
    cyl(node, fur, 0, 0.082, 0, 0.1, 0.203);
  }
  batch(head);
  batch(body);
  batch(tail);
  a.rotation.y = x < 0 ? 0.42 : -0.42;
  motion.push((t) => {
    const player = mode === "play" && hypot(p.x - x, p.z - z) < 7;
    head.rotation.y = player
      ? clamp(Math.atan2(p.x - x, p.z - z) - a.rotation.y, -0.89, 0.89)
      : 0.17 * sin(t * 1.63 + x);
    head.rotation.x = -0.19 + 0.049 * cos(t * 2.7 + x);
    head.rotation.z = 0.074 * sin(t * 1.45 + x);
    tail.rotation.y = 0.54 * sin(t * 1.02 + x);
  });
  // Keep the oversized bodies solid, leaving both the rug and the side lanes clear.
  keepClear(x, z, 1.65, 1.88, 2.25);
  box(stat, dark ? 0x252b42 : 0x553024, x, 0.028, z, 3.55, 0.028, 3.58);
  for (const edge of [-1, 1])
    box(stat, brass, x + edge * 1.73, 0.048, z, 0.05, 0.028, 3.56);
  lightPool(x, 2.1, z + 1.35, dark ? 0xb8c9ff : 0xffc588, 9.5, 5);
}
// Fan of scalloped membrane triangles, rigged at the shoulder.
const wingSkin = (() => {
  const geo = new T.BufferGeometry(),
    pts = [
      [0, 0, 0],
      [0.26, 0.39, 0.04],
      [0.7, 0.58, 0],
      [1.24, 0.32, -0.17],
      [0.91, 0.094, -0.12],
      [0.85, -0.24, -0.18],
      [0.56, -0.11, -0.055],
      [0.375, -0.39, -0.093],
      [0.19, -0.19, 0],
      [0.02, -0.31, 0],
    ];
  let f = [];
  for (let i = 1; i < pts.length - 1; i++) f.push(0, i + 1, i);
  geo.setIndex(f);
  geo.setAttribute("position", new T.Float32BufferAttribute(pts.flat(), 3));
  geo.setAttribute(
    "uv",
    new T.Float32BufferAttribute(
      pts.flatMap(([x, y]) => [x / 1.26, y + 0.4]),
      2,
    ),
  );
  geo.computeVertexNormals();
  return geo;
})();
function vampireBat(a, wings, mire = false) {
  const torso = group(a);
  if(mire){
    belfryPart(torso,round,"mireHide",0,.85,0,.58,.745,.52);
    muzzle(torso,batMask,pelt,0,1.02,.246,.51,.51,.44);
    belfryPart(torso,gem,"pall",0,.89,.41,.28,.19,.16);
  }else{
    ball(torso, pelt, 0, 0.862, 0, 0.442, 0.645, 0.459);
    muzzle(torso, batMask, pelt, 0, 0.971, 0.198, 0.473, 0.46, 0.39);
  }
  for (let s of [-1, 1]) {
    tip(
      torso,
      membrane,
      0.174 * s,
      1.229,
      0.09,
      0.207,
      0.43,
      0.139,
    ).rotation.z = -s * 0.398;
    tip(torso, horn, 0.083 * s, 0.867, 0.379, 0.043, 0.144).rotation.z = pi;
    const wing = group(a, s * 0.167, 0.922, 0);
    wings.push(wing);
    if(mire){
      const skin=belfryPart(wing,wingSkin,"mireWing",0,0,0,s*1.22,1.13,1);
      skin.material.side=T.DoubleSide;
      mesh(torso,gem,0xedbc83,s*.126,1.075,.446,.09,.061,.071,false);
      belfryPart(torso,cone,"mireHide",s*.19,1.31,.10,.176,.50,.17).rotation.z=-s*.39;
    }else mesh(wing, wingSkin, membrane, 0, 0, 0, s, 1, 1).material.side=T.DoubleSide;
    for (let [x, y, z] of [
      [0.7, 0.58, 0],
      [1.24, 0.32, -0.17],
      [0.85, -0.24, -0.18],
      [0.375, -0.39, -0.093],
    ]) {
      const strut = cyl(
        wing,
        pelt,
        (s * x) / 2,
        y / 2,
        z / 2,
        0.035,
        hypot(x, y, z),
      );
      strut.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        new T.Vector3(x * s, y, z).normalize(),
      );
    }
    if(mire)wing.scale.set(1.09,1,.97);
    batch(wing);
  }
  batch(torso);
}
function cask(g, x, z) {
  const a = group(g, x, 0.59, z);
  relicPart(a, tube, "oak", 0, 0, 0, 1.01, 1.18, 1.01);
  relicPart(a, tube, "oak", 0, 0.59, 0, 0.85, 0.025, 0.85);
  for (let y of [-0.47, 0, 0.47])
    relicPart(a, tube, "iron", 0, y, 0, 1.06, 0.088, 1.06);
}
let seed = 1;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function lamp(g, x, z) {
  if (g !== door) lightPool(x, 1.78 + g.position.y, z, 0xff943f, 10.5, 6.5);
  cyl(g, ink, x, 0.74, z, 0.095, 1.5);
  for (let y of [1.18, 1.48]) cyl(g, gold, x, y, z, 0.31, 0.065);
  for (let s of [-1, 1]) tip(g, ink, x + s * 0.123, 1.56, z, 0.108, 0.54);
  ball(g, 0xca491c, x, 1.71, z, 0.21, 0.39, 0.22, false);
  tip(g, 0xffb467, x, 1.83, z, 0.13, 0.39, 0.15, false).rotation.z = 0.21;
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
  a.rotation.x = -0.24;
  mesh(a, faceShell, skullTone, 0, -1.34, 0, 0.83);
  mesh(a, cranium, boneTone, 0, -1.34, 0, 0.83);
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
let extent;
function measureLevel() {
  let minX = Infinity,
    maxX = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity,
    maxY = 0;
  for (const q of landings) {
    const span = q.spireMotion,
      half = span?.spin ? hypot(q.w,q.d) / 2 : q.w / 2,
      depth = span?.spin ? half : q.d / 2;
    const x = span ? q.base : q.x, z = span ? q.baseZ : q.z, y = span ? q.baseY : q.y;
    const ax = span?.x || (q.type === "move" ? 1.38 : 0), az = span?.z || 0;
    minX = min(minX, x - half - ax);
    maxX = max(maxX, x + half + ax);
    minZ = min(minZ, z - depth - az);
    maxZ = max(maxZ, z + depth + az);
    maxY = max(maxY, y + (span?.y || 0));
  }
  return { minX, maxX, minZ, maxZ, maxY };
}
function rimX(s) {
  return s < 0 ? extent.minX : extent.maxX;
}
function nave() {
  // Continuous walls and pointed arcades disappear into the shaft.
  const naveEnd = needleMouth ? needleMouth.z + 3.1 : reliquaryWing?.edge ?? belfryHall?.edge ?? extent.minZ - 1.9;
  const naveRim=s=>reliquaryWing?s*11.05:rimX(s);
  const ceiling = rootfall ? max(...platforms.filter(q=>q.vineLaunch==null).map(q=>q.y)) : extent.maxY;
  const hallTop = rootfall ? rootfall.end.z+rootfall.end.d*.5 : extent.maxZ;
  const tall = !needleMouth && !reliquaryWing && ceiling > 6.5,
    wallH = tall ? ceiling * 2 + 44 : 56,
    wallY = tall ? ceiling / 2 - 12 : -12,
    colH = tall ? ceiling * 2 + 22 : 33,
    colY = tall ? ceiling - 6 : 0;
  for (let s of [-1, 1]) {
    for (let j = 0; j < Math.ceil((hallTop - extent.minZ) / 8) + 2; j++) {
      let z = hallTop - j * 8,
        x = naveRim(s) + s * 2.6;
      if ((needleMouth || reliquaryWing || belfryHall) && z < naveEnd) break;
      box(stat, 0x1d1d25, x + s * 1.1, wallY, z, 1.5, wallH, 8.05);
      let col = group(stat, x, 0, z + 4);
      for (let k = -1; k <= 1; k++)
        cyl(
          col,
          k ? 0x37373f : 0x4d4642,
          -s * 0.5,
          colY,
          k * 0.46,
          k ? 0.5 : 1.04,
          colH,
        );
      for (let h of tall ? [-6, -1, 4, 8, 13] : [-6, -1, 4, 8])
        box(col, 0x494345, -s * 0.39, h, 0, 1.65, 0.42, 2);
      let win = arch(stat, x, -4, z, 2.4, 8);
      win.rotation.y = (-s * pi) / 2;
      for (let k = -1; k <= 1; k++) {
        let h = k ? 6 : 8;
        box(win, 0x7d170d, k * 0.82, 5, 0, 0.52, h, 0.078, false);
        box(win, 0xff7139, k * 0.82, 5, 0.057, 0.086, h, 0.05, false);
      }
      box(win, ink, 0, 6, 0.12, 3, 0.26, 0.23);
      if (tall) {
        let upper = arch(stat, x, 6, z, 2.1, 6);
        upper.rotation.y = (-s * pi) / 2;
        box(upper, 0x7d170d, 0, 4, 0, 0.54, 6, 0.078, false);
        box(upper, 0xff8942, 0, 4, 0.057, 0.09, 6, 0.05, false);
      }
      if (j % 2 === 0) {
        let banner = group(stat, x - s * 1.48, tall ? 6 : 2, z + 4);
        box(banner, crest, 0, 0, 0, 1.49, 6, 0.092);
        mesh(banner, gem, gold, 0, 0.2, 0.063, 0.52, 2.92, 0.08);
      }
      if (j % 2 === 1) {
        let xx = naveRim(s) + s * 0.42,
          cageY = tall ? 5 : 0;
        for (let i = 0; i < 18; i++)
          mesh(
            stat,
            hoop,
            0x564f42,
            xx,
            9 + cageY - i * 0.57,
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
            -2 + cageY,
            z + 0.5 * sin((k * pi) / 3),
            0.083,
            2.1,
          );
        for (let h of [-3, -1]) cyl(stat, ink, xx, h + cageY, z, 1.24, 0.15);
        bones(stat, xx, -2.95 + cageY, z);
      }
    }
  }
  const far = naveEnd;
  for (let s of [-1, 1])
    for (let i = 0; hallTop - i * 7 >= far; i++) {
      let z = hallTop - i * 7;
      if (z < far) break;
      let x = naveRim(s) - s * 0.9;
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
  // The old end-wall used naveEnd, which on the Belfry is now the
  // *entrance* to the trap wing. It rendered a full-width false wall.
  if (!needleMouth && !reliquaryWing && !belfryHall) {
    box(
      stat,
      0x202028,
      (extent.minX + extent.maxX) / 2,
      wallY,
      far - 1,
      extent.maxX - extent.minX + 14,
      wallH,
      1.5,
    );
    arch(stat, 0, -3, far, 4.55, 9);
    if (level === 1 || level === 6) altar(stat, 0, 7, far + 0.5, 8.45);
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
  }
  for (let q of platforms) {
    if (
      q.spire ||
      q.type === "bridge" ||
      q.type === "move" ||
      q.type === "crypt" ||
      q.type === "pier"
    )
      continue;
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
    if (level > 0 && level < 13 && (q.d >= 6 || rand() < 0.26)) {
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
      harborMist: { value: 0 },
    },
    vertexShader:
      "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 v;uniform vec3 top,edge; uniform float harborMist;
 void main(){vec3 n=normalize(v);float t=n.y;
 vec3 c=mix(edge,top,smoothstep(-.56,.15,t));
 float f=sin(14.*n.x+7.*sin(n.z*11.))+sin(19.*n.z+sin(28.*n.x));
 c*=mix(.64+.11*f,1.0,harborMist);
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
const hero = runner(),
  shadow = cyl(scene, 0x291e39, 0, 0, 0, 1, 0.016, 0.78, false);
shadow.material = new T.MeshBasicMaterial({
  color: 0x190f31,
  transparent: true,
  opacity: 0.45,
});
function maul(g) {
  cyl(g, 0x382622, 0, 0, 0.83, 0.117, 2.1).rotation.x = pi / 2;
  for (let i = 0; i < 5; i++)
    cyl(g, gold, 0, 0, 0.39 + i * 0.31, 0.156, 0.06).rotation.x = pi / 2;
  box(g, 0x49617a, 0, 0, 1.67, 1.03, 0.41, 0.49);
  for (let s of [-1, 1]) {
    box(g, 0x83a9bb, s * 0.46, 0, 1.67, 0.226, 0.57, 0.65);
    for (let j = -1; j <= 1; j++)
      mesh(
        g,
        gem,
        0x92eaff,
        s * 0.424,
        j * 0.19,
        1.97,
        0.14,
        0.23,
        0.49,
        false,
      );
  }
  mesh(g, gem, 0x63c7e9, 0, 0, 1.86, 0.51, 0.51, 0.69, false);
}
function longblade(a) {
  cyl(a, oak, 0, 0, 0.92, 0.087, 3.54).rotation.x = pi / 2;
  for (let z of [-0.84, -0.59, 0.23, 1.92, 2.38, 2.51])
    cyl(a, brass, 0, 0, z, 0.15, 0.13).rotation.x = pi / 2;
  mesh(a, gem, steel, 0, 0, -0.96, 0.21, 0.21, 0.43);
  mesh(a, gem, steel, 0.067, 0, 2.93, 0.48, 0.12, 1.22).rotation.y = 0.17;
  mesh(a, gem, brass, -0.126, 0, 2.66, 0.25, 0.13, 0.68).rotation.y = -0.63;
  box(a, hide, 0.07, 0, 2.36, 0.42, 0.055, 0.128).rotation.y = -0.49;
  batch(a);
}
const pole = group(hero.hand);
longblade(pole);
pole.visible = false;
let glaive = false;
function sentry(e) {
  const guard = e.kind === "guard";
  e.melee = true;
  e.lunge = 0;
  e.stance = guard ? 0.62 : 0.32;
  e.recovery = 0;
  const a = (e.arm = group(e.model.root));
  if (guard) {
    cyl(a, oak, 0, 0, 0.66, 0.073, 3).rotation.x = pi / 2;
    mesh(a, gem, steel, 0, 0, 2.39, 0.24, 0.093, 0.88);
    cyl(a, brass, 0, 0, 2.03, 0.14, 0.133).rotation.x = pi / 2;
    // Kept braced across the chest even while the spear lunges.
    const buckler = (e.shield = group(e.a, 0, 1.16, 0.63));
    box(buckler, brass, 0, 0.04, 0.024, 1.36, 1.47, 0.155);
    box(buckler, escutcheon, 0, 0.04, 0.114, 1.23, 1.33, 0.056);
    mesh(buckler, gem, brass, 0, -0.69, 0.035, 1.34, 0.54, 0.13);
    cyl(buckler, steel, 0, 0.025, 0.159, 0.31, 0.14).rotation.x = pi / 2;
    for (const x of [-0.5, 0.5])
      for (const y of [-0.52, 0.58])
        ball(buckler, brass, x, y, 0.16, 0.095, 0.095, 0.075);
    batch(buckler);
    e.shieldCue = mesh(buckler, gem, 0xffdca5, 0, 0.025, 0.256, 0.42, 0.36, 0.04, false);
    e.shieldCue.visible = false;
  } else {
    cyl(a, hide, 0, 0, 0, 0.098, 0.53).rotation.x = pi / 2;
    box(a, brass, 0, 0, 0.21, 0.55, 0.073, 0.092);
    mesh(a, gem, steel, 0, 0, 0.95, 0.227, 0.072, 1.81).rotation.y = -0.12;
    box(a, steel, -0.06, 0, 0.69, 0.172, 0.051, 0.96).rotation.y = -0.12;
    mesh(a, gem, brass, 0, 0, -0.27, 0.14, 0.14, 0.21);
  }
  batch(a);
}
// One 128² atlas for both knights. Painted wear and hollow faces stay
// legible without normal maps, transparency or additional lights.
let blackwatchAtlas;
const blackwatchModels=new Map(), blackwatchBone=new T.IcosahedronGeometry(.55);
function blackwatchPaint() {
  if(blackwatchAtlas)return blackwatchAtlas;
  const n=128,pixels=new Uint8Array(n*n*4);
  const ramp=[
    [[25,23,29],[88,82,87],[173,155,130]],  // 0: blackened fluted iron
    [[20,14,18],[88,36,39],[146,80,65]],   // 1: dried oxblood cloth
    [[17,20,22],[55,67,65],[117,113,91]],  // 2: grey-green burial cloth
    [[36,24,25],[125,104,86],[194,179,143]], // 3: buried bone
    [[24,26,34],[100,108,120],[196,203,205]], // 4: sharpened steel
    [[30,24,25],[128,90,52],[205,164,103]], // 5: burned brass
    [[17,15,20],[53,44,47],[94,75,71]], // 6: leather and mail
  ];
  const hash=(x,y)=>(Math.imul(Math.imul(x+41,374761393)^Math.imul(y+757,668265263),1274126177)>>>24)/255;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const tile=(x>>5)+4*(y>>5);
    const u=clamp((x&31)-2,0,27),v=clamp((y&31)-2,0,27);
    const grain=hash(u+tile*27,v), pit=hash(u>>1,(v>>1)+tile*47);
    const oxide=hash(u>>2,(v>>2)+tile*11);
    const m=tile===9?3:tile<7?tile:0;
    let t=.15+.19*grain+.23*pit+.27*oxide;
    if(m===0 || m===4 || m===5){
      const fold=(u+Math.round(sin(v*.22)*1.3)+28)%7;
      t+=fold===0?-.30:fold===1?.26:fold===2?.11:0;
      const scratch=abs(u-((v*2+9)%29))<=.5 && (v<9 || v>18);
      if(scratch || grain>.964)t+=.29;
      if(oxide>.76 && pit>.48)t-=.28;
      if(v===2 || (v===3 && pit>.43))t+=.22;
      if(m===4)t+=.16+.30*(u>22 || u<5);
      if(tile===8 || tile===10){
        t-=.10;
        const ridge=abs(u-13.5), scar=abs(u-v*.42-7+sin(v*.56));
        if(v>6 && v<24 && abs(ridge-2-(26-v)*.29)<.91)t+=.29;
        if(scar<.7 && v>9 && v<20)t-=.22;
      }
    } else if(m===1 || m===2 || m===6){
      t+=.14*cos(u*1.35+sin(v*.37))-.18*(v%4===0);
      if(u===2 || u===25)t+=v%3===0?.34:-.05;
      if(m===6 && ((u+(v>>1)*2)%5)<2)t+=.14;
      if((u-2*v+56)%19===0 && v<9)t-=.21;
    }
    const at=4*(y*n+x), c=ramp[m];
    const w=2*clamp(t,0,.99), a=w>=1?1:0;
    for(let k=0;k<3;k++)pixels[at+k]=c[a][k]+(c[a+1][k]-c[a][k])*(w-a);
    if(tile===10){
      pixels[at]*=.81;
      pixels[at+2]=pixels[at+2]*1.17+2;
    }
    if(tile===7){
      // A sealed helmet: a black slit with two tiny ember flecks.
      const d=abs(u-13.5), h=14.5+d*.13;
      if(d<6.7 && abs(v-h)<2.05) pixels.set([18,12,16],at);
      if(d<6.7 && abs(v-h-2.8)<.55) pixels.set([144,113,88],at);
      if(d>2 && d<4.2 && abs(v-h)<.69) pixels.set([187,77,47],at);
      if(v>4 && v<10 && d<5 && (u+2)%3===0) pixels.set([23,17,19],at);
    }
    if(tile===9){
      // Sunken sockets and an uneven grin painted into the skull itself.
      const side=u<14?10:17, brow=16.5+abs(u-13.5)*.11;
      if(((u-side)/2.5)**2+((v-brow)/2.8)**2<1) pixels.set([22,15,20],at);
      if(u===17 && v===17) pixels.set([143,78,59],at);
      if(abs(u-13.5)<1.7 && v>=10 && v<=14) pixels.set([36,23,25],at);
      if(v>=5 && v<=8 && abs(u-13.5)<5.2 && (v===5 || (u+1)%2===0))
        pixels.set([50,28,26],at);
      if(v<10 && u>=21 && ((v*2+u)%5)<2) pixels.set([70,34,32],at);
    }
    pixels[at+3]=255;
  }
  const map=new T.DataTexture(pixels,n,n);
  map.colorSpace=T.SRGBColorSpace;
  map.magFilter=T.NearestFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=map.needsUpdate=true;
  const mat=blackwatchAtlas=new T.MeshLambertMaterial({map,flatShading:true});
  mat.userData.pixels=pixels;
  mat.userData.patina=true;
  mat.onBeforeCompile=radialFog;
  return mat;
}
// Fuse the posed geometry for each rigid link into one indexed mesh.
// Only the existing animation pivots move; all four knights share the atlas.
function blackwatchForge(ward) {
  if(blackwatchModels.has(ward))return blackwatchModels.get(ward);
  const made={};
  let pos=[],uv=[],idx=[];
  function part(geo,tile,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    const trans=new T.Matrix4().compose(new T.Vector3(x,y,z),
      new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d));
    const offset=pos.length/3, a=geo.attributes.position, b=geo.attributes.uv;
    const p0=new T.Vector3();
    for(let i=0;i<a.count;i++){
      p0.fromBufferAttribute(a,i).applyMatrix4(trans);
      pos.push(p0.x,p0.y,p0.z);
      uv.push(((tile%4)*32+2.5+b.getX(i)*27)/128,
        ((tile>>2)*32+2.5+b.getY(i)*27)/128);
    }
    if(geo.index)for(const i of geo.index.array)idx.push(offset+i);
    else for(let i=0;i<a.count;i++)idx.push(offset+i);
  }
  function shell(tile,rows,sides=8,axis="y",phase=-pi/2){
    const geo=tideProfile(axis,rows,sides,phase);
    part(geo,tile);
    geo.dispose();
  }
  function done(name){
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    made[name]=geo;
    pos=[];uv=[];idx=[];
  }
  const cloth=ward?2:1, broad=ward?1:.87;
  shell(ward?10:8,[
    [0,.38,-.045,.23,.145],[0,.49,-.072,.36*broad,.22],
    [0,.69,-.074,.44*broad,.258],[.018,.83,-.088,.36*broad,.202],
    [0,.91,-.071,.19,.134],
  ],10);
  // Exposed curved ribs below the breastplate, above a cinched mail waist.
  shell(6,[[0,.049,-.067,.215,.136],[0,.18,-.086,.203,.127],[0,.49,-.084,.305,.147]],8);
  for(const s of [-1,1])for(let i=0;i<3;i++)
    part(blackwatchBone,3,s*(.109+i*.030),.202+i*.077,.076,.226,.069,.235,.14,s*.29,s*.28);
  part(round,5,0,.096,.114,.171,.16,.108);
  shell(cloth,[
    [-.09,-.46,-.31,.024,.021],[-.045,-.30,-.30,.226,.049],
    [-.016,.005,-.289,.35*broad,.059],[.016,.39,-.280,.32*broad,.062],
    [0,.720,-.260,.289*broad,.085],
  ],7);
  for(const s of [-1,1])
    part(gem,cloth,s*.18,-.125,-.054,.30,.62,.34,.16,0,-s*.18);
  done("body");

  if(ward){
    // Closed hounskull: pronounced beak and pinched, swept crown.
    shell(7,[
      [0,-.214,.014,.12,.153],[0,-.127,.103,.182,.259],
      [0,-.026,.139,.225,.309],[0,.084,.056,.242,.276],
      [-.016,.195,-.046,.24,.21],[-.039,.292,-.087,.173,.155],
      [-.070,.413,-.150,.017,.024],
    ],10);
    shell(5,[[0,.14,-.138,.061,.125],[0,.284,-.162,.054,.119],
      [-.021,.39,-.201,.035,.075],[-.068,.544,-.322,.006,.014]],6);
  } else {
    shell(9,[
      [0,-.214,.076,.09,.121],[.007,-.15,.095,.134,.15],
      [0,-.068,.064,.193,.173],[-.008,.029,.035,.197,.191],
      [-.018,.144,.012,.213,.194],[-.012,.228,-.004,.172,.153],
      [-.015,.258,-.013,.05,.052],
    ],10);
    // A lopsided split crown, leaving one cheek and the jaw bare.
    shell(0,[[-.055,.046,-.104,.219,.147],[-.031,.127,-.078,.269,.229],
      [-.042,.239,-.067,.257,.206],[-.081,.32,-.115,.182,.172],
      [-.129,.414,-.181,.025,.039]],9);
    part(gem,0,-.216,-.047,-.025,.171,.361,.194,.08,0,-.22);
    part(gem,5,.150,.186,.094,.093,.198,.111,.16,.24,-.31);
    part(cone,0,-.218,.333,-.142,.112,.426,.122,-.53,0,.52);
    part(cone,0,.105,.265,-.161,.078,.304,.106,-.62,0,-.37);
  }
  done("head");

  for(const s of [-1,1]){
    shell(3,[[0,-.433,0,.076,.081],[0,-.25,0,.068,.071],[0,-.051,0,.089,.092]],6);
    shell(0,[[s*.015,-.346,.023,.088,.102],[s*.011,-.21,.04,.12,.126],
      [s*.014,-.079,.023,.148,.150],[s*.019,-.015,.007,.12,.121]],7);
    done("thigh"+s);
    shell(3,[[0,-.493,.001,.067,.067],[.018,-.217,0,.059,.068],[0,-.048,.033,.077,.089]],6);
    shell(0,[[0,-.464,.030,.081,.090],[.011,-.322,.052,.09,.102],
      [0,-.128,.054,.107,.145],[-.016,-.016,.067,.124,.147],[-.023,.102,.049,.043,.073]],7);
    shell(0,[[0,-.098,-.045,.079,.076],[0,-.108,.095,.105,.085],
      [-s*.025,-.111,.177,.084,.057],[-s*.044,-.139,.296,.025,.037]],7,"z");
    done("shin"+s);
    const reach=ward && s===-1?.255:.19;
    shell(0,[[s*.045,-.24,-.020,.088,.106],[s*.101,-.096,-.026,reach*.88,.168],
      [s*.096,.049,-.032,reach,.212],[s*.065,.144,-.076,reach*.73,.151],
      [s*.102,.215,-.128,.068,.083],[s*(reach+.012),ward && s===-1?.294:.238,-.172,.006,.014]],8);
    part(gem,5,s*.111,-.093,.138,.21,.103,.071,0,0,-s*.41);
    shell(6,[[0,-.39,.003,.075,.084],[0,-.20,.006,.085,.090],[0,-.079,0,.106,.111]],6);
    done("arm"+s);
    shell(0,[[0,-.304,.017,.068,.075],[s*.014,-.174,.043,.087,.113],
      [s*.012,-.067,.056,.109,.138],[0,.038,.051,.056,.071]],7);
    part(blackwatchBone,3,0,-.338,.032,.158,.186,.149);
    for(let i=-1;i<=1;i++)part(gem,3,i*.041,-.391,.079,.047,.107,.071,-.22);
    done("hand"+s);
  }
  // Slim hook for the outrider; a battered execution blade for the Wardblade.
  const length=ward?1.79:1.88;
  shell(6,[[0,0,-.25,.04,.04],[0,0,-.194,.058,.053],[0,0,.24,.047,.04]],6,"z");
  part(blackwatchBone,5,0,0,-.233,.134,.13,.114);
  for(const s of [-1,1])
    part(gem,5,s*(ward?.153:.12),.009,.225,ward?.35:.28,.078,.152,0,-s*.34,s*.13);
  shell(4,[[0,0,.27,ward?.115:.081,.044],[0,0,.43,ward?.181:.104,.062],
    [ward?0:.036,.012,length*.67,ward?.171:.100,.040],
    [ward?-.017:.109,.006,length*.88,ward?.126:.081,.035],
    [ward?-.090:.232,.009,length,.008,.009]],6,"z");
  done("blade");
  blackwatchModels.set(ward,made);
  return made;
}
function blackKnightRig(a, wardblade) {
  const b=group(a,0,1.08,0), head=group(b,0,.91,.025), legs=[], arms=[];
  const shape=blackwatchForge(wardblade), paint=blackwatchPaint();
  const fit=(parent,key)=>parent.add(new T.Mesh(shape[key],paint));
  fit(b,"body");
  fit(head,"head");
  for(const s of [-1,1]){
    const hip=group(a,s*.176,1.09,0), knee=group(hip,0,-.455,0);
    const arm=group(b,s*.493,.65,-.048), elbow=group(arm,0,-.394,.008);
    fit(hip,"thigh"+s);
    fit(knee,"shin"+s);
    fit(arm,"arm"+s);
    fit(elbow,"hand"+s);
    legs.push({hip,knee,s});
    arms.push({arm,elbow,s});
  }
  const blade=group(arms[1].elbow,0,-.393,.039);
  fit(blade,"blade");
  return {b,head,legs,arms,blade};
}

function spawnBlackKnight(q,x,z,role="outrider") {
  const wardblade=role==="wardblade", a=group(world,x,q.y,z);
  const total=wardblade?20:16, phase=.33+(abs(x*.211+z*.177)%4.97);
  const e={a, q, core:group(a), kind:"blackwatch", hp:total,total,coins:wardblade?42:36,
    flash:0,freeze:0,cd:.66+.22*(phase%2),
    blackKnight:{role:wardblade?"wardblade":"outrider",wardblade,state:"stalk",timer:0,
      span:1,phase,dir:0,side:x<=q.x?-1:1,ax:0,az:-1,spent:false,dodgeWait:.62,
      vx:0,vz:0,rig:blackKnightRig(a,wardblade)}};
  a.name=wardblade?"Blackwatch Wardblade":"Blackwatch Outrider";
  e.ice=mesh(a,gem,0x97e4ff,0,1.18,0,.76,2.4,.74,false);
  e.ice.visible=false;
  cyl(a,0x211c22,0,.024,0,1.009,.016,.78,false);
  a.rotation.y=pi;
  enemies.push(e);
  return e;
}
function knightShift(k,state,span) {
  k.state=state;
  k.timer=k.span=span;
}
function knightCanStand(e,x,z,pad=.34) {
  return inside(e.q,x,z,-pad) &&
    !blocks.some(q=>(q.seal || q.y>e.q.y+.07)&&inside(q,x,z,pad)) &&
    !fixtures.some(q=>q.top>e.q.y+.08&&inside(q,x,z,pad));
}
function knightWalk(e,x,z) {
  const b=e.a.position;
  if(knightCanStand(e,x,z)){
    b.set(x,e.q.y,z);
    return true;
  }
  return false;
}
function knightAimClear(e) {
  if(!clearRay(e.a.position,p))return false;
  const b=e.a.position;
  // Fixed small sample count; fixtures are only checked before a dash
  // and at its hit frame, not during every distant patrol tick.
  for(let i=1;i<=5;i++)
    if(fixtures.some(q=>q.top>b.y+.08 && inside(q,b.x+(p.x-b.x)*i/6,b.z+(p.z-b.z)*i/6,.115)))
      return false;
  return true;
}
function blackKnightInterrupt(e,hammer=false) {
  const k=e.blackKnight;
  if(k.state!=="wind" && k.state!=="strike")return;
  if(e.mark)e.mark.visible=false;
  e.cd=max(e.cd,hammer?1.64:1.25);
  knightShift(k,"recover",.75);
}
function blackKnightPose(e,dt) {
  const k=e.blackKnight, r=k.rig, t=clamp(1-k.timer/k.span,0,1);
  const pace=min(1,hypot(k.vx,k.vz)/5), run=k.state==="stalk"||k.state==="evade";
  const wind=k.state==="wind"?t:0, cut=k.state==="strike"?sin(t*pi*.88):0,
    rest=k.state==="recover"?1-t:0;
  k.phase+=dt*(run?2+16*pace:3);
  r.b.position.y=1.08+abs(sin(k.phase))*pace*.05-wind*.16-rest*.043;
  r.b.rotation.set(pace*.24-wind*.20+cut*.29+rest*.19,wind*(k.wardblade?-.72:-.2)+cut*(k.wardblade?.79:.06),
    k.state==="evade"?k.side*.29:.043*sin(k.phase*.60));
  for(const {hip,knee,s} of r.legs){
    const step=run?s*sin(k.phase)*.69*pace:0;
    hip.rotation.x=step-s*(wind*.27+cut*.30+rest*.16);
    knee.rotation.x=max(0,-step)*.77+wind*.27+rest*.044;
  }
  const lead=r.arms[1], guard=r.arms[0];
  lead.arm.rotation.set(-.37+.39*pace*sin(k.phase)-wind*.69-cut*1.07-rest*.31,
    k.wardblade?-wind*.57+cut*.74:.09,-.19+wind*.42+cut*.42);
  lead.elbow.rotation.x=-.58+wind*.23+cut*.40;
  guard.arm.rotation.set(-.25-.52*pace*sin(k.phase)-wind*.22+cut*.47,0,.17+wind*.18+cut*.22);
  guard.elbow.rotation.x=-.28-wind*.51+cut*.22;
  r.blade.rotation.set(-.11+wind*.77-cut*.41,k.wardblade?(cut-wind)*.42:.07,.18-cut*.22);
}
function blackKnightStep(e,dt) {
  const {a,q}=e, b=a.position, k=e.blackKnight, ward=k.wardblade;
  const dx=p.x-b.x,dz=p.z-b.z,d=hypot(dx,dz), visible=d<14 && abs(p.y-b.y)<3;
  e.freeze-=dt;
  if(e.freeze>0)return;
  k.timer-=dt;
  k.dodgeWait=max(0,k.dodgeWait-dt);
  e.cd-=dt;
  if(!visible && k.state==="stalk"){
    k.vx=k.vz=0;
    return;
  }
  blackKnightPose(e,dt);
  if(k.state==="recover") {
    k.vx=k.vz=0;
    if(k.timer<=0)knightShift(k,"stalk",.01);
    return;
  }
  if(k.state==="wind") {
    if(k.timer>0) {
      e.mark.material.opacity=.58+.39*(1-k.timer/k.span);
      return;
    }
    e.mark.visible=false;
    k.spent=false;
    knightShift(k,"strike",ward?.22:.27);
    bossWake(b,ward?"sweep":"lane",ward?0xcd9271:0xd9ba93,ward?3.3:1.15,
      ward?3.3:4.7,a.rotation.y);
    strikeSound("iron",ward?.75:1.24,.27);
    noiseSweep(ward?1820:2510,223,.29,.18);
    return;
  }
  if(k.state==="strike") {
    const v=ward?2.16:11.2;
    const moved=knightWalk(e,b.x+k.ax*v*dt,b.z+k.az*v*dt);
    const x=p.x-b.x,z=p.z-b.z,forward=x*k.ax+z*k.az,side=x*k.az-z*k.ax;
    const close=ward?hypot(x,z)<3.15 && forward>.16*hypot(x,z):
      abs(side)<.78 && forward>-.27 && forward<1.81;
    if(!k.spent && close && inside(q,p.x,p.z,.12) && p.y>q.y-.28 && p.y<q.y+1.23 && knightAimClear(e)) {
      k.spent=true;
      perfect();
      hurt(ward?3:2);
    }
    if(k.timer<=0 || !moved){
      knightShift(k,"recover",ward?.92:.76);
      e.cd=ward?1.34:1.12;
    }
    return;
  }
  const tx=dx/(d||1),tz=dz/(d||1);
  const heading=Math.atan2(dx,dz);
  const diff=heading-a.rotation.y, turn=Math.atan2(sin(diff),cos(diff));
  a.rotation.y+=clamp(turn,-dt*(ward?4.65:6.8),dt*(ward?4.65:6.8));
  if(k.state==="evade"){
    if(!knightWalk(e,b.x+k.vx*dt,b.z+k.vz*dt)||k.timer<=0){
      knightShift(k,"stalk",.01);
      e.cd=max(e.cd,.29);
    }
    return;
  }
  if(!inside(q,p.x,p.z,.12)||!visible||!clearRay(b,p)){
    k.vx=k.vz=0;
    return;
  }
  // An outrider can sidestep a read swing, without any invulnerability.
  const aimed=pending && sin(pending.aim)*-tx+cos(pending.aim)*-tz > .71;
  if(!ward && aimed && attack>swingDuration*.36 && d>1.23 && d<3.48 && k.dodgeWait<=0) {
    for(const s of [k.side,-k.side]){
      const x=-tx*.24+tz*s,z=-tz*.24-tx*s;
      if(!knightCanStand(e,b.x+x*1.54,b.z+z*1.54))continue;
      k.side=s;
      k.vx=x*7.95;
      k.vz=z*7.95;
      k.dodgeWait=2.48;
      knightShift(k,"evade",.19);
      return;
    }
  }
  const range=ward?3.08:5.15, margin=ward?0:1.05;
  const committed=enemies.some(v=>v!==e && v.q===q && v.blackKnight &&
    (v.blackKnight.state==="wind" || v.blackKnight.state==="strike"));
  if(!committed && e.cd<=0 && d<range && abs(turn)<.32 && abs(p.y-b.y)<1.17 &&
    knightAimClear(e) && (!margin||knightCanStand(e,b.x+tx*margin,b.z+tz*margin))) {
    // At the first flash the aim locks. No tracking during the lunge.
    k.ax=tx||(!d?sin(a.rotation.y):0);
    k.az=tz||(!d?cos(a.rotation.y):0);
    k.dir=Math.atan2(k.ax,k.az);
    a.rotation.y=k.dir;
    knightShift(k,"wind",ward?.57:.47);
    k.vx=k.vz=0;
    const mark=e.mark??(e.mark=windMesh(world,ward?"sweep":"lane",ward?0xc37850:0xc2a675));
    mark.position.set(b.x,q.y+.075,b.z);
    mark.rotation.y=k.dir;
    const edgeX=abs(k.ax)>.001?(q.x+Math.sign(k.ax)*q.w*.5-b.x)/k.ax:99,
      edgeZ=abs(k.az)>.001?(q.z+Math.sign(k.az)*q.d*.5-b.z)/k.az:99;
    mark.scale.set(ward?3.20:1.02,1,ward?3.20:clamp(min(edgeX,edgeZ),1.15,4.82));
    mark.visible=true;
    strikeSound("iron",ward?.64:.93,.21);
    return;
  }
  // Stay mobile and spread. If the intended flank ends at a drop or a
  // pillar, take the opposite flank instead of running into the wall.
  const preferred=ward?2.72:3.26, pull=clamp((d-preferred)*1.10,-.44,1);
  const pace=ward?4.75:6.12, around=d<7.7?(ward?.48:.73):.14;
  let sx=0,sz=0;
  for(const side of [k.side,-k.side,0]){
    const x=tx*pull+tz*side*around,z=tz*pull-tx*side*around;
    if(!knightWalk(e,b.x+x*pace*dt,b.z+z*pace*dt))continue;
    if(side)k.side=side;
    sx=x*pace;
    sz=z*pace;
    break;
  }
  k.vx=sx;
  k.vz=sz;
}

function bladeAI(e, dt, b, d, seen) {
  const guard = e.kind === "guard";
  e.recovery = max(0, e.recovery - dt);
  if (e.wind > 0) {
    e.wind -= dt;
    if (e.wind <= 0) {
      world.remove(e.warn);
      e.warn = null;
      e.lunge = guard ? 0.2 : 0.24;
      e.spent = false;
      noiseSweep(guard ? 1300 : 2050, 230, 0.22, 0.115);
    }
    return;
  }
  if (e.lunge > 0) {
    e.lunge -= dt;
    const step = guard ? 3.5 : 5.8;
    walkFoe(e, b.x + e.ax * step * dt, b.z + e.az * step * dt);
    const along = (p.x - b.x) * e.ax + (p.z - b.z) * e.az,
      across = (p.x - b.x) * e.az - (p.z - b.z) * e.ax;
    if (
      !e.spent &&
      seen &&
      abs(p.y - b.y) < 1.17 &&
      along > -0.18 &&
      (guard ? abs(across) < 0.55 && along < 2.94 : d < 2.16)
    ) {
      e.spent = true;
      perfect();
      hurt(guard ? 3 : 2);
    }
    if (e.lunge <= 0) {
      e.cd = guard ? 1.39 : 0.95;
      e.recovery = guard ? 0.91 : 0.49;
    }
    return;
  }
  if (e.recovery > 0 || !seen) return;
  let x = (p.x - b.x) / (d || 1),
    z = (p.z - b.z) / (d || 1);
  const target = Math.atan2(x, z);
  let bearing = 0;
  if (guard) {
    const diff = target - e.a.rotation.y;
    const turn = Math.atan2(sin(diff), cos(diff));
    e.a.rotation.y += clamp(turn, -1.38 * dt, 1.38 * dt);
    bearing = abs(turn);
  } else e.a.rotation.y = target;
  const pace = guard ? 4.65 : 3.58,
    side = guard ? 0 : 1.55 * sin(e.phase * 1.1),
    fx = guard ? sin(e.a.rotation.y) : x,
    fz = guard ? cos(e.a.rotation.y) : z;
  // Turn in place for a hard reversal; charge once the shield is lined up.
  if (d > (guard ? 2.54 : 1.43) && (!guard || bearing < 0.48))
    walkFoe(e, b.x + (fx * pace + z * side) * dt, b.z + (fz * pace - x * side) * dt);
  if (
    climbAfter(e) ||
    abs(b.y - p.y) > 1.16 ||
    e.cd > 0 ||
    d > (guard ? 3.56 : 2.86) ||
    (guard && bearing > 0.24)
  ) return;
  e.ax = fx;
  e.az = fz;
  e.wind = e.stance;
  const m = (e.warn = group(world, b.x, b.y + 0.065, b.z));
  m.rotation.y = e.a.rotation.y;
  if (guard) box(m, 0xde4821, 0, 0, 1.81, 1.1, 0.035, 3.62, false);
  else
    for (let j = -4; j <= 4; j++) {
      const arc = group(m);
      arc.rotation.y = j * 0.302;
      box(arc, 0xb12b1c, 0, 0, 1.43, 0.42, 0.026, 2.8, false);
    }
}
function bladePose(e, m) {
  const guard = e.kind === "guard",
    dur = guard ? 0.2 : 0.24;
  const wind = e.wind > 0 ? 1 - e.wind / e.stance : 0,
    cut = e.lunge > 0 ? 1 - e.lunge / dur : 0;
  const recover = clamp(e.recovery / 0.33, 0, 1);
  if (e.flash <= 0 && e.freeze <= 0) {
    if (e.wind > 0 || e.lunge > 0 || recover)
      m.sample(
        guard ? "pierce" : "reap",
        e.wind > 0
          ? 0.34 * wind
          : e.lunge > 0
            ? 0.34 + 0.36 * cut
            : 1 - 0.3 * recover,
      );
    else
      m.sample(gap(e.a.position) < 12 ? "walk" : "idle", (e.phase * (guard ? 0.37 : 0.28)) % 1);
  }
  m.socket(e.arm, 0);
  const arc = e.wind > 0 ? -wind : e.lunge > 0 ? 2 * cut - 1 : recover;
  e.arm.rotation.set(
    guard ? -0.08 : -0.39 + 0.35 * arc,
    guard ? 0.05 : 1.43 * arc,
    0.11,
    "YXZ",
  );
  if (guard) {
    const braced = e.shieldUntil > time;
    e.shieldCue.visible = braced;
    e.shield.rotation.x = braced ? -0.11 : -0.045 + 0.06 * cut;
    e.shield.position.z = braced ? 0.57 : 0.63;
  }
}

const glacier = group(hero.hand);
maul(glacier);
batch(glacier);
glacier.visible = false;
// Two-sided stitched mantle. The shoulder edge stays pinned to the cuirass.
// Each strip retains its seven animated joints. Draw both strips together
// and update their segment transforms once per render, outside physics ticks.
const ribbons = [],
  mantle = new T.Group();
const clothStrip = new T.InstancedMesh(cube, surfaceMaterial(0x9d1420), 12);
const goldStrip = new T.InstancedMesh(cube, surfaceMaterial(gold), 2);
for (const strip of [clothStrip, goldStrip]) {
  strip.frustumCulled = false;
  strip.instanceMatrix.setUsage(T.DynamicDrawUsage);
  hero.body.add(strip);
}
for (const s of [-1, 1]) {
  let joint = group(mantle, s * 0.087, 0.02, -0.16);
  for (let j = 0; j < 7; j++) {
    const a = group(joint),
      part = group(a, 0, -0.119, 0);
    part.scale.set(0.127 - 0.012 * j, 0.257, 0.038);
    ribbons.push(a);
    joint = group(a, 0, -0.229, 0);
  }
}
function drawMantle() {
  mantle.updateMatrixWorld();
  let plain = 0,
    trim = 0;
  for (let i = 0; i < ribbons.length; i++) {
    const m = ribbons[i].children[0].matrixWorld;
    if (i % 7 === 5) goldStrip.setMatrixAt(trim++, m);
    else clothStrip.setMatrixAt(plain++, m);
  }
  clothStrip.instanceMatrix.needsUpdate =
    goldStrip.instanceMatrix.needsUpdate = true;
}

const arc = group(scene),
  trail = [],
  forward = new T.Vector3(0, 0, 1);
let pending = null,
  focus = null,
  heavyQueue = 0,
  riposte = 0,
  plunge = false,
  pulse = 0,
  kick = 0;
const corpses = [],
  waves = [];
const smooth = (t) => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};
const slashGeo = new T.PlaneGeometry(1, 1).rotateY(pi / 2);
for (let i = 0; i < 9; i++) {
  let edge = mesh(arc, slashGeo, 0xffffff, 0, 0, 0, 1, 1, 1, false);
  edge.material = new T.MeshBasicMaterial({
    transparent: true,
    side: T.DoubleSide,
    opacity: 0.8,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  edge.visible = false;
  trail.push(edge);
}
const glint = new T.PointLight(0xffc98d, 0, 4);
scene.add(glint);
// Scratch values never escape a sample. Each attack owns its previous
// endpoints so that interpolated contacts cannot overwrite the next sweep.
const strikeBase = new T.Vector3(),
  strikeTip = new T.Vector3(),
  sampleBase = new T.Vector3(),
  sampleTip = new T.Vector3(),
  trailDelta = new T.Vector3(),
  trailLocal = new T.Vector3(),
  trailInverse = new T.Quaternion(),
  strikeLine = new T.Line3(),
  nearestContact = new T.Vector3(),
  contactCenter = new T.Vector3();
function trailStep(move, base, tip) {
  let a = move.prev;
  if (a) {
    const edge = trail.pop();
    trail.unshift(edge);
    const delta = trailDelta.subVectors(tip, a);
    const length = delta.length();
    if (length > 0.005) {
      edge.position.copy(a).lerp(tip, 0.5);
      edge.quaternion.setFromUnitVectors(forward, delta.normalize());

      const local = trailLocal
        .subVectors(camera.position, edge.position)
        .applyQuaternion(trailInverse.copy(edge.quaternion).invert());
      edge.rotateZ(Math.atan2(local.y, local.x));
      edge.scale.set(1, move.heavy ? 0.71 : 0.43, length + 0.33);
      edge.material.color.setHex(
        move.hammer
          ? 0x58ddff
          : move.counter
            ? 0xff3311
            : move.neck
              ? 0x77ffcd
              : 0xffdfa1,
      );
      edge.life = 0.128;
      edge.visible = true;
      arc.visible = true;
    }
  }
  (move.prev ??= new T.Vector3()).copy(tip);
}

function slam(q) {
  p.y = q.y;
  let m = {
    glaive,
    radial: true,
    finisher: true,
    heavy: true,
    special: true,
    dashStrike: dash > 0 || dashWindow > 0 || riposte > 0,
    hammer,
    neck: false,
    hit: new Set(),
  };
  contact(m, p, p);
  ring(p, hammer ? 0x87ddff : 0xffb345, 3.8);
  shock = 0.18;
  landing = 1;
  dc = 0;
  blood(p, 13, 0x937557);
  noiseSweep(620, 72, 0.38, 0.49);
  tone(151, 24, 0.43, "sine", 0.38);
}
function slash(special = false) {
  if(frogTime>0)return;
  const counter = riposte > 0,
    burst = dash > 0;
  chain = special ? 0 : chainTime > 0 ? (chain % 3) + 1 : 1;
  chainTime = 0.69;
  const finisher = chain === 3 && !neck && !hammer;
  const spin = (special || (finisher && glaive)) && !hammer && !neck && !plunge;
  const heavy = hammer || finisher || special || counter;
  const vertical = !spin && (hammer || finisher || plunge);
  attack = swingDuration =
    (glaive
      ? burst
        ? 0.26
        : special
          ? 0.62
          : finisher
            ? 0.51
            : 0.356
      : burst
        ? 0.235
        : special
          ? hammer
            ? 0.68
            : 0.49
          : hammer
            ? 0.56
            : neck
              ? 0.385
              : finisher
                ? 0.36
                : 0.265) *
    (rush > 0 ? 0.83 : 1) *
    (relics === 3 ? 0.88 : 1);
  let score = -Infinity;
  focus = null;
  for (let e of enemies) {
    let b = e.maul?.state==="open" ? maulCoreWorld(e,maulAimPoint) : e.a.position,
      d = gap(b),
      dot = ((b.x - p.x) * lastX + (b.z - p.z) * lastZ) / (d || 1);
    if (
      d > (neck ? 6.2 : glaive ? 4.95 : 3.72) ||
      abs(b.y - p.y) > 2.1 ||
      !clearRay(p, b) ||
      (dot < (d > 1.38 ? 0.3 : -0.07) && d > 0.08)
    )
      continue;
    let rank = dot * 2.38 - d;
    if (rank > score) {
      focus = e.maul?.state==="open" ? maulCoreWorld(e,maulAimFocus) : b;
      score = rank;
    }
  }
  const side = chain === 2 ? -1 : 1;
  let aim =
    focus && gap(focus) > 0.18
      ? Math.atan2(focus.x - p.x, focus.z - p.z)
      : Math.atan2(lastX, lastZ);
  pending = {
    glaive,
    thrust:
      !spin &&
      !hammer &&
      !neck &&
      !vertical &&
      (burst || counter || (glaive && chain === 1)),
    special,
    vertical,
    finisher,
    heavy,
    burst,
    dashStrike: burst || dashWindow > 0 || counter,
    neck,
    hammer,
    spin,
    counter,
    aim,
    side,
    hit: new Set(),
    wind: burst ? 0.04 : heavy ? 0.18 : 0.09,
    cut: burst ? 0.53 : heavy ? 0.59 : 0.51,
  };
  if (counter) riposte = 0;
  if (special) heavyQueue = 0;
  attackQueue = 0;
  noiseSweep(heavy ? 1170 : 2120, heavy ? 124 : 241, heavy ? 0.39 : 0.21, 0.24);
  noiseSweep(heavy ? 440 : 780, 82, heavy ? 0.31 : 0.155, 0.21);
  strikeSound("iron", heavy ? 0.58 : 0.83 + 0.06 * chain, 0.065);
}
function traceStrike() {
  let m = pending;
  if (!m) return;
  let t = 1 - attack / swingDuration;
  if (t > 1) {
    pending = focus = null;
    return;
  }
  if (t < m.wind || t > m.cut + 0.045) return;
  const hand = hero.hand;
  const weapon = m.glaive
    ? pole
    : m.hammer
      ? glacier
      : m.neck
        ? ghost
        : hero.blade;
  let base = hand.getWorldPosition(strikeBase),
    tip = weapon.localToWorld(
      m.neck
        ? strikeTip.set(0, 1.91, 0)
        : strikeTip.set(0, 0, m.glaive ? 3.5 : m.hammer ? 2.01 : 2.16),
    );
  const prev = m.prev || tip;
  const steps = min(9, Math.ceil(prev.distanceTo(tip) / 0.32) + 1);
  for (let i = 1; i <= steps; i++) {
    const point = sampleTip.copy(prev).lerp(tip, i / steps);
    contact(
      m,
      m.wrist ? sampleBase.copy(m.wrist).lerp(base, i / steps) : base,
      point,
    );
  }
  (m.wrist ??= new T.Vector3()).copy(base);
  trailStep(m, base, tip);
  if (
    (m.vertical || m.spin) &&
    !m.impacted &&
    t > (m.wind + m.cut) * 0.5 &&
    floor
  ) {
    m.impacted = true;
    ring(p, m.hammer ? 0x8febff : 0xf9aa55, m.special ? 3.7 : 2.55);
    tone(87, 28, 0.32, "triangle", 0.22);
    shock = max(shock, 0.092);
  }
}
const shieldImpact = new T.Vector3();
function shieldCovers(e, b, d) {
  // A rear arc of about 120° only. Heavy, plunge, dash and reflected hits
  // follow the same rule, including during the guard's windup or recovery.
  return (p.x - b.x) * sin(e.a.rotation.y) + (p.z - b.z) * cos(e.a.rotation.y) >= -0.5 * d;
}
function parryShield(e, b, heavy) {
  const x = sin(e.a.rotation.y), z = cos(e.a.rotation.y);
  const reach = e.boss === 2 ? 1.08 : 0.83;
  shieldImpact.set(b.x + x * reach, b.y + (e.boss === 2 ? 0.61 : 0.33), b.z + z * reach);
  blood(shieldImpact, 5, 0xffcf82);
  e.shieldUntil = time + 0.15;
  shock = max(shock, heavy ? 0.08 : 0.046);
  hitStop = max(hitStop, 0.032);
  strikeSound("iron", heavy ? 1.19 : 1.43, 0.45);
  if (!(time < e.shieldHint)) {
    e.shieldHint = time + 1.8;
    say("Shield • Strike from behind");
  }
}
function contact(m, base, point) {
  if(frogTime>0 && !m.reflected)return;
  const { heavy, hammer, burst, finisher, neck } = m;
  for (let i = 0; i < blocks.length; i++) {
    const w = blocks[i];
    if (
      w.seal &&
      inside(w, p.x, p.z, 1.45) &&
      !clearRay(base, point) &&
      inside(w, point.x, point.z, 0.4)
    ) {
      dropWall(w);
      i--;
    }
  }
  const shaft = strikeLine.set(base, point),
    nearest = nearestContact;
  const organs=jungle?.rain?.realm.grasp?.organs;
  if(organs?.active && !organs.done[2] && !m.reflected && !m.hit.has(organs.hunter)){
    const b=contactCenter.copy(organs.hunter.position);b.y+=1.29;
    if(m.radial ? gap(b)<3.58 && abs(b.y-p.y)<1.9 :
      shaft.closestPointToPoint(b,true,nearest).distanceTo(b)<1.32){
      m.hit.add(organs.hunter);
      organs.stun=m.heavy?2.36:1.04;
      const d=max(.01,gap(b)),push=m.heavy?4.6:2.55;
      organs.hunter.position.x=clamp(b.x+push*(b.x-p.x)/d,-24,24);
      organs.hunter.position.z=clamp(b.z+push*(b.z-p.z)/d,organs.z-32,organs.z+7);
      strikeSound("iron",.82,.4);ring(b,0xf5c969,1.3);
    }
  }
  if (!m.reflected)
    for (let i = 0; i < casks.length; i++) {
      const a = casks[i];
      let b = contactCenter.copy(a.position);
      b.y += 0.61;
      if (
        !clearRay(p, b) ||
        !(m.radial
          ? gap(b) < 3.58 && abs(b.y - p.y) < 1.9
          : shaft.closestPointToPoint(b, true, nearest).distanceTo(b) < 0.92)
      )
        continue;
      world.remove(a);
      casks.splice(i--, 1);
      a.traverse((o) => {
        if (o.isSprite) o.material.dispose();
        releaseActor(o);
        if (o.isInstancedMesh) o.dispose();
      });
      if (a.userData.crate) {
        const q = a.userData.cordialFloor;
        if (q) pickup(q, "heal", b.x - q.x, b.z - q.z).reserveAtFull = true;
        strikeSound("body", 1.17, 0.45);
        strikeSound("bone", 0.61, 0.27);
        for (let i = 0; i < 6; i++) {
          const splinter = box(world, boards, b.x, b.y, b.z, 0.093, 0.58, 0.06);
          splinter.rotation.z = i * 1.46;
          splats.push({
            a: splinter,
            vel: new T.Vector3(sin(i) * 3, 2 + i * 0.45, cos(i) * 3),
            life: 0.57,
            y: b.y - 0.55,
          });
        }
      }
      goldCount += 35 * mult();
      dc = 0;
      hud();
      blood(b, 12, 0xa7763b);
      noiseSweep(1800, 102, 0.34, 0.45);
      hitStop = max(hitStop, 0.026);
    }
  // Visit the original foes in order. Slime offspring appended on death
  // are excluded from this sample, just as with a snapshot.
  for (let i = 0, end = enemies.length; i < end; i++) {
    const e = enemies[i];
    if (m.hit.has(e)) continue;
    let b = e.a.position,
      d = gap(b);
    if(e.maul) {
      const hit=maulContact(e,m,shaft,nearest);
      if(!hit)continue;
      m.hit.add(e);
      if(hit<0) {
        strikeSound("iron",heavy?.76:1.04,.31);
        blood(maulSplash.set(nearest.x,nearest.y,nearest.z),4,0xa59172);
        hitStop=max(hitStop,.026);
        continue;
      }
    }
    if (!e.maul) {
      if (!m.reflected && (d > 6.5 || !clearRay(p, b))) continue;
      if (m.radial && (abs(b.y - p.y) > 1.48 || d > 3.58)) continue;
      if (
        !m.radial &&
        !m.spin &&
        !m.reflected &&
        (b.x - p.x) * sin(m.aim) + (b.z - p.z) * cos(m.aim) < -0.12
      )
        continue;
      if (m.reflected && m.reflected !== e) continue;
      // Upright capsule with reach forgiveness at the hilt for tightly packed foes.
      let center = contactCenter.copy(b);
      center.y += e.choir?1.51:e.folk?.98:e.plant?1.04:e.widow?.61 : e.mimic ? .78 : e.tide ? (e.tide.small?.54:e.tide.role==="veil"?.79:1.23) : e.porter
        ? 1.72
        : e.slime
          ? (e.kind === "mini" ? 0.34 : 0.61) + e.core.position.y * e.a.scale.y
          : e.boss || e.beast === "bull"
            ? 1.32
            : e.kind
              ? 1.03
              : 0.86;
      shaft.closestPointToPoint(center, true, nearest);
      let distance = hypot(
        center.x - nearest.x,
        center.z - nearest.z,
        max(
          0,
          abs(center.y - nearest.y) -
            (e.folk ? .93 : e.mimic ? .54 : e.slime
              ? 0.22
              : e.porter
                ? 1.39
                : e.boss || e.beast === "bull"
                  ? 0.89
                  : e.kind || e.beast || e.tide?.role==="gill"
                    ? 0.61
                    : 0.24),
        ),
      );
      const radius =
        (e.mire?.brood ? 1.73 : e.mire?.beetle?.canopy ? .99 : e.choir ? 1.41 : e.boss === 4
          ? e.phase === 2
            ? 1.75
            : 1.55
          : e.porter
            ? 1.22
            : e.boss || e.beast === "bull"
              ? 1.09
              : e.kind === "mini"
                ? 0.51
                : e.slime
                  ? 0.89
                  : e.folk ? (e.ward?1.21:1.10) : e.plant ? 1.07 : e.widow ? 1.15 : e.mimic ? .96 : e.tide ? (e.tide.small?.59:e.tide.role==="veil"?.83:.93) : 0.72) + (hammer ? 0.39 : burst ? 0.21 : 0);
      if (
        !m.reflected &&
        !m.radial &&
        distance > radius &&
        !(d < 0.87 && abs(center.y - p.y - 1) < 0.75)
      )
        continue;
      m.hit.add(e);
    }
    if(e.folk && villageFolkDodge(e,m))continue;
    if(e.choir?.state==="grasp"){
      graspBreak(e);continue;
    }
    if(e.choir && e.choir.state!=="open"){
      strikeSound("iron",.76,.29);
      blood(b,4,0xa28863);
      continue;
    }
    if(e.mimic?.mode==="dormant"){
      wakeBelfryMimic(e);
      continue;
    }
    if ((e.kind === "guard" || e.boss === 2) && shieldCovers(e, b, d)) {
      parryShield(e, b, heavy);
      continue;
    }
    if(e.vesper && (e.vesper.state==="curtain" || e.vesper.state==="awaitReprise" ||
      (e.vesper.phase===1 && !e.vesper.taughtHex)))continue;
    if(e.vesper?.state==="leap" && b.y>e.q.y+.85 && !m.reflected){
      strikeSound("iron",1.41,.22);
      continue;
    }
    if (e.boss === 4) {
      if (e.state !== "open") {
        e.flash = 0.03;
        strikeSound("iron", 1.38, 0.42);
        blood(b, 4, e.phase === 2 ? 0x9acf37 : 0xd7b88c);
        say(
          e.state === "transform"
            ? "Shedding carapace…"
            : e.phase === 2
              ? "Swarm shield • Dodge until she splits"
              : "Armored carapace • Wait for the split",
        );
        continue;
      }
      if (!m.dashStrike && !m.counter && !m.reflected) {
        e.flash = 0.035;
        noiseSweep(2150, 420, 0.17, 0.22);
        blood(b, 5, 0x9acf37);
        say("Toxic film • Dash-strike (Shift + J/L)!");
        continue;
      }
    }
    let dmg =
      (m.glaive
        ? finisher
          ? 7
          : 4
        : hammer
          ? 8.5
          : neck
            ? 5.5
            : finisher
              ? 6
              : 3) +
      (m.special ? 4 : 0) +
      (m.counter ? 6 : 0) +
      (level > 10 ? 1 : 0) +
      (level === 1 && pour === 2 ? 2 : 0) +
      (burst ? 3 : 0);
    hitChain();
    if (m.reflected) dmg = 7;
    if (
      !floor &&
      !plunge &&
      !m.radial &&
      !m.reflected &&
      !m.bounced &&
      vy < 0
    ) {
      m.bounced = true;
      vy = 6.9;
      jumps = 1;
      dc = 0;
      ring(p, 0xf0cd88, 1.29);
    }
    if (e.beast && hammer) e.freeze = 0.7;
    if (e.beast === "bull" && e.state === "stunned") dmg *= 2;
    if (e.porter && e.exposed > 0) dmg *= 2;
    if(e.mire)dmg=mireHunterDamage(e,dmg,heavy,m);
    const dealt =
      e.boss === 4
        ? dmg * (m.counter ? 1.35 : 1.2)
        : dmg * (e.vesper && !m.reflected ? e.vesper.state==="open"?1.53:.46 : 1);
    e.hp -= dealt;
    if(e.choir?.phase===1)e.hp=max(e.total*.5,e.hp);
    if(e.choir?.phase===2)e.hp=max(e.total*.235,e.hp);
    if(e.vesper?.phase===1 && e.hp<=0){
      vesperRaise(e);
      continue;
    }
    if (e.boss === 4) {
      e.windowDmg = (e.windowDmg || 0) + dealt;
      dc = 0;
      dashWindow = 0;
      if (e.phase === 1 && e.hp <= 0) {
        e.hp = 1;
        monsterCry(e, false, heavy);
        startBroodTransform(e, b);
        continue;
      }
      if (e.phase === 2 && !e.frenzy && e.hp > 0 && e.hp <= e.total * 0.5) {
        e.frenzy = true;
        shock = 0.24;
        bossWake(b, "circle", 0xaa4528, 4.6);
        blood(b, 18, 0xb8ff3c);
        strikeSound("groan", 0.42, 0.85);
        strikeSound("gurgle", 0.65, 0.72, 0.04);
        say("Broodmother Frenzy • Faster & relentless!");
      }
      if (e.hp > 0 && e.windowDmg >= (e.phase === 1 ? 30 : 34)) {
        e.state = "snap";
        e.timer = e.frenzy ? 0.42 : e.phase === 2 ? 0.5 : 0.58;
        e.openSignal.visible = e.coreRing.visible = false;
        e.snapRing.visible = true;
        e.snapRing.position.set(b.x, e.q.y + 0.115, b.z);
        e.snapRing.scale.set(7.6, 1, 7.6);
        strikeSound("iron", 0.74, 0.48);
      }
    }
    e.flash = heavy ? 0.23 : 0.155;
    let x = (b.x - p.x) / (d || 1),
      z = (b.z - p.z) / (d || 1);
    e.recoil = {
      x,
      z,
      speed: heavy ? 22 : burst ? 17 : m.glaive ? 10 : 6.4,
    };
    if (e.kind) {
      if (heavy || burst || e.melee) e.lunge = 0;
      if (e.melee) {
        e.recovery = heavy ? 0.64 : 0.23;
        e.cd = max(e.cd, e.recovery + 0.1);
      }
      if (e.porter) e.recoil.speed = 0;
      if (hammer) e.freeze = 1.55;
      if (e.warn && !heavy && !burst && e.hp > 0 && e.kind === "z")
        e.recoil.speed = 0;
      if (
        e.warn &&
        (heavy || burst || e.hp <= 0 || e.kind === "s" || e.melee)
      ) {
        world.remove(e.warn);
        e.warn = null;
        e.wind = 0;
        e.cd = 0.5;
      }
    }
    const kill = e.hp <= 0;
    if(e.plant)plantRelease(e);
    if(e.folk && !kill && (heavy || burst || m.counter || hammer) && e.folk.mode!=="recover")villageFolkRecover(e);
    if(e.widow && !kill && (heavy || burst || m.counter || hammer))widowRecover(e);
    if(e.threadbound && !kill && (heavy || burst || m.counter || hammer))threadboundRecover(e,.77);
    if(e.mire && !e.mire.brood && !kill && (heavy || burst || m.counter || hammer))mireHunterRest(e,.79);
    if(e.blackKnight && !kill && (heavy || burst || m.counter || hammer))blackKnightInterrupt(e,hammer);
    if(e.tide) {
      if(kill) {
        removeTideMark(e);
      } else if(heavy || burst || hammer)interruptTide(e,hammer);
    }
    impact(e, e.maul ? maulCoreWorld(e,maulCoreCheck) : b, heavy, kill, m);
    if (!kill) continue;
    enemies.splice(i--, 1);
    end--;
    if (e.mark) {
      e.mark.traverse((o) => { if (o.userData.wind) o.material.dispose(); });
      world.remove(e.mark);
    }

    if(e.mire?.brood){
      e.mire.brood.clutch.visible=false;
      health=min(13,health+3);dc=0;
    }
    if(e.vesper)vesperCleanup(e,true);
    if(e.maul){
      world.remove(e.maul.wash);
      e.maul.wash.material.dispose();
    }
    if(e.threadbound){
      cancelThreadFrost(e,true);
      if(e.threadbound.frost){
        const f=e.threadbound.frost;
        for(const a of [f.glint,f.bolt,...f.flanks.map(v=>v.bolt)]){a.traverse(o=>{if(o.isInstancedMesh)o.dispose();});world.remove(a);}
        jungle.chill.shots=jungle.chill.shots.filter(v=>v!==f&&!f.flanks.includes(v));
      }
    }
    if (e.seal) e.seal.visible = false;
    if (e.boss === 4) {
      for (const extra of [e.coreRing, e.snapRing, e.moat])
        if (extra) world.remove(extra);
      for (let k = enemies.length - 1; k >= 0; k--) {
        const sub = enemies[k];
        if (sub.kind === "mini") {
          world.remove(sub.a);
          enemies.splice(k, 1);
          if (k < end) end--;
          if (k <= i) i--;
        }
      }
      goldCount += 450 * mult();
      hud();
      chest(e.q, 0, -4.5);
      pickup(e.q, "diamond", 0, -1.8);
      say("The Broodmother dissolves • " + 450 * mult() + " gold");
    } else if (e.choir) {
      hushRainCourt(jungle);
      parkChoirEcho(e.choir.steps);
      for(const cue of [e.choir.sigil,e.choir.reedWave,e.choir.waveLine]){
        world.remove(cue);cue.material.dispose();
      }
      goldCount+=600*mult();
      for(const x of [-4,0,4])pickup(e.q,"diamond",x,-8.6);
      hud();say("The choir falls silent · The Tavern lies beyond.");
    } else if (e.boss) {
      const reward=e.vesper?.phase===2 ? carillonSupport(b.x,b.z) : e.q;
      pickup(reward, "gift", b.x - reward.x, b.z - reward.z);
      for (let i = 0; i < e.boss; i++)
        pickup(e.q, "diamond", 2 * i - (e.boss - 1), -2);
      say("Victory • Walk over the blue relic");
    } else {
      if (e.ward) {
        if(e.folk && jungle)health=min(13,health+2);
        wardens--;
        say(e.mire?.brood?"The Husk Queen falls · Blood restored":e.folk ? wardens?"Choir seal broken · "+wardens+" left":"The village seals are broken" :
          wardens ? "Ward broken • One remains" : "The iron ward breaks");
      }
      if (e.kind === "p") {
        bile(b);
        for (let s of [-1, 1]) {
          let mini = spawnFoe(e.q, "mini", false, b.x, b.z);
          m.hit.add(mini);
          walkFoe(mini, b.x + s * 0.7, b.z);
        }
      }
      goldCount += (e.coins ?? 7) * mult();
      if (heavy || burst) dc = 0;
      hud();
    }
  }
}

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
const tavernCatX = 3.82, tavernCatZ = -1.12;
const tastingX = 2.85, tastingZ = -3.62;
const tavernCats = [
  { name: "Frida", side: -1, words: "Frida presses against your boot. She still remembers the way home." },
  { name: "Zuza", side: 1, words: "Zuza purrs like she did by your old hearth. She casts no shadow in this one." },
];
let levelBanner = 0, lastMobileHint = "", mobileHintAge = 0;
// The Unseeing King. Optional throne room behind the first bonus coin. Keep
// its internal ID outside the original campaign so old gallery keys survive.
let tribunal=null, royalStone, sovereignSkin, sovereignRelief, lancetSkin;
function royalMaterials(){
  if(royalStone)return;
  royalStone=[0x383335,0x64543d,0x303236,0x685542].map(c=>
    new T.MeshPhongMaterial({color:c,flatShading:true,shininess:6}));
  jungleAtlas("tribunal.webp",royalStone,[192,192,128,128]);
  for(const [i,mat] of royalStone.entries()){
    mat.userData.apseGlow=[0x665954,0x89715f,0x414044,0x796c59][i];
  }
  sovereignSkin=new T.MeshBasicMaterial({fog:false,color:0x06080c});
  lancetSkin=new T.MeshBasicMaterial({fog:false,color:0x06080c});
  if(typeof Image!=="undefined"){
    const windowPane=new Image();
    windowPane.onload=()=>{
      const c=document.createElement("canvas");
      c.width=c.height=windowPane.width;
      const ctx=c.getContext("2d");ctx.drawImage(windowPane,0,0);
      lancetSkin.userData.pixels=ctx.getImageData(0,0,c.width,c.height).data;
      const map=new T.CanvasTexture(c);
      map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;
      lancetSkin.map=map;lancetSkin.color.setHex(0x909db7);lancetSkin.needsUpdate=true;
    };
    windowPane.src="casement.webp";
    const img=new Image();
    img.onload=()=>{
      const c=document.createElement("canvas"),n=img.width;
      c.width=c.height=n;
      const ctx=c.getContext("2d");
      ctx.drawImage(img,0,0);
      // Feather the nave into darkness outside the arms. The same texels
      // feed Canvas and WebGL, including the near-black edge of the vault.
      const bytes=ctx.getImageData(0,0,n,n),px=bytes.data;
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        const edge=min(x,n-1-x,y*2,n-1-y);
        if(edge>=n*.12)continue;
        const k=smooth(edge/(n*.12)),j=(y*n+x)*4;
        for(let l=0;l<3;l++)px[j+l]=px[j+l]*k+(4+2*l)*(1-k);
      }
      ctx.putImageData(bytes,0,0);
      const map=new T.CanvasTexture(c);
      map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;
      sovereignSkin.map=map;sovereignSkin.userData.pixels=px;
      sovereignSkin.color.setHex(0xffffff);sovereignSkin.needsUpdate=true;
    };
    img.src="sovereign.webp";
  }
  // The head, hands, knees and ribcage stand proud of a recessed apse.
  // Cancel the baseline perspective expansion at the reference viewpoint.
  const g=sovereignRelief=new T.PlaneGeometry(1,1,64,60);
  const a=g.attributes.position;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i);
    const dome=(u,v,w,h)=>max(0,1-((u-abs(x))/w)**2-((v-y)/h)**2)**1.55;
    const z=.075*dome(0,.224,.103,.155)+.058*dome(0,-.021,.28,.31)+
      .14*dome(.388,-.088,.129,.19)+.144*dome(.268,-.33,.16,.22)-.068*x*x;
    a.setXYZ(i,x*(1-z),y*(1-z),z);
  }
  g.computeVertexNormals();
}
function masonryPart(a,i,x,y,z,w,h,d){
  const m=new T.Mesh(cube,royalStone[i]);
  a.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m;
}
function royalRail(x,y,w,upper=false,thick=.54){
  const a=group(stat,x,y,0);
  const q={x,z:0,base:x,y,w,d:3.6,a,type:"tribunal",bottom:y-thick,upper};
  platforms.push(q);
  const n=Math.ceil(w/3.15),s=w/n;
  for(let i=0;i<n;i++){
    const xx=s*(i+.5)-w*.5;
    masonryPart(a,3,xx,-.17,0,s,.34,3.6);
    masonryPart(a,2,xx,-.34-(thick-.34)/2,0,s,thick-.34,3.48);
    if(!upper){
      masonryPart(a,2,xx,-thick-2.8,0,s,5.6,3.24);
      masonryPart(a,2,xx,-thick-11,0,s,11,3.14);
      if(i%2===0)masonryPart(a,0,xx,-thick-1.6,1.66,.47,3.18,.27);
    }
  }
  box(a,0x8b643b,0,-.06,1.81,w,.054,.04,false);
  return q;
}
function royalFangs(a,w){
  const count=Math.floor(w/.5);
  for(let i=0;i<count;i++){
    const x=w*((i+.5)/count-.5),len=.73+.13*sin(i*16);
    const fang=belfryPart(a,cone,"fang",x,-len*.44,0,.39,len,.39);
    fang.rotation.z=pi;
    belfryPart(a,cone,"oldCut",x,-len*.8,0,.22,len*.66,.23).rotation.z=pi;
  }
}
function royalPress(x,w,period,offset,y=0,kind="stamp"){
  const low=kind==="piston",rise=kind==="teeth",run=kind==="fall";
  const a=group(world,x,y,0),core=group(a),h=low?2.54:rise?1.09:2.24;
  const half=w*.5;
  masonryPart(core,0,0,h*.5,0,w,h,low?2.15:2.34);
  for(const s of [-1,1]){
    relicPart(core,cube,"iron",0,h*.5+s*(h*.5-.13),0,w+.12,.26,2.52);
    for(const sy of [.33,h-.33])relicPart(core,gem,"nick",s*(half-.24),sy,1.24,.23,.23,.19);
    if(!rise&&!low){
      // A chain well behind the lintel keeps the king's silhouette open.
      const rail=group(stat,x+s*(half-.16),y,-1.34);
      relicPart(rail,cube,"iron",0,3.46,0,.17,7.58,.22);
      for(let j=0;j<12;j++)box(rail,0x62584a,0,.28+j*.61,0,.28,.105,.31);
    }
  }
  if(!rise){
    masonryPart(core,1,0,h*.52,1.21,min(w*.68,1.98),h*.78,.16);
    for(const s of [-1,1]){
      const row=group(core,0,.04,s*.86);
      royalFangs(row,w-.08);
    }
  }else{
    const row=group(core,0,h,0);
    row.rotation.z=pi;royalFangs(row,w);
  }
  if(low){
    // A transverse wall punches out of the relief above the footpath.
    core.position.y=.12;
    for(const s of [-1,1]){
      for(let i=0;i<4;i++)belfryPart(core,cone,"oldCut",s*(half-.26),.34+i*.62,1.57,.34,.92,.35).rotation.x=pi/2;
    }
  }
  batch(core);
  const tell=group(world,x,y+.035,0);
  for(const s of [-1,1]){
    box(tell,0xff481c,0,0,s*1.41,w,.058,.098,false);
    box(tell,0xff8e37,s*(half-.075),0,0,.092,.057,2.8,false);
  }
  batch(tell);
  const light=box(world,0xff6123,x,y-.18,1.845,w,.14,.08,false);
  const press={x,w,y,a,tell,light,offset,period,low,rise,run};
  tribunal.presses.push(press);
  return press;
}
function royalCandle(x,y){
  const a=group(stat,x,y,-1.48);
  masonryPart(a,0,0,.59,0,.51,1.18,.62);
  relicPart(a,tube,"iron",0,1.21,0,.92,.22,.92);
  for(const s of [-1,0,1]){
    cyl(a,0xb7a078,s*.22,1.48,0,.123,.39+.12*s);
    mesh(a,gem,0xffdf8b,s*.22,1.78+.06*s,0,.102,.23,.1,false);
  }
  haze(x,y+1.79,-1.42,0xff7626,3.66);
}
function royalRam(dir,y,start,end){
  const a=group(world,start,y,-6);
  masonryPart(a,0,-dir*1.65,1.64,0,3.3,3.28,3.05);
  masonryPart(a,1,-dir*1.65,1.64,1.55,2.52,2.9,.18);
  for(const z of [-1.22,0,1.22]){
    const face=group(a,0,1.65,z);face.rotation.z=dir*pi/2;
    royalFangs(face,3.2);
  }
  for(const s of [-1,1])relicPart(a,cube,"iron",-dir*1.63,1.65+s*1.53,0,3.57,.23,3.23);
  batch(a);
  return {a,dir,y,start,end,elapsed:-1};
}
function wakeRam(h,dt){
  const high=h.dir<0;
  if(h.elapsed<0 && (high ? floor===tribunal.loft : p.x>=220 && p.x<240)){
    h.elapsed=0;knell(high?61.74:41.2,.72,1.2);
  }
  const old=h.elapsed;
  if(old>=0)h.elapsed+=dt;
  const u=max(0,h.elapsed-.53);
  h.a.position.set(h.start+h.dir*min(abs(h.start-h.end),u*9.44),h.y,
    -6*(1-smooth(clamp(h.elapsed/.49,0,1))));
  h.a.visible=abs(h.a.position.x-p.x)<30;
  if(old<.49 && h.elapsed>=.49)strikeSound("iron",.44,.55);
  if(u>0 && abs(h.a.position.x-h.end)>.02 && Math.floor(u*6)!==Math.floor((u-dt)*6))
    strikeSound("body",.51,.19);
}
function royalVault(t){
  // The return course is folded back over the first pursuit. Each
  // end of the dogleg is just deep enough to shelter from the ram.
  t.loft=royalRail(228.5,3.95,21,true);
  const stair=royalRail(242.93,1.58,3.61,true,1.69);
  const second=royalRail(221.6,5.51,3.25,true);
  const roof=royalRail(236,7.9,20,true);
  royalRail(251.5,7.9,11,true,8.05);
  pickup(stair,"coin");pickup(second,"diamond");
  for(const x of [236,233,230])pickup(t.loft,"coin",x-t.loft.x);
  for(const x of [227,230,233])pickup(roof,"coin",x-roof.x);
  t.rams=[royalRam(1,0,215,239),royalRam(-1,3.95,241,224.9)];
  royalPress(238,3.1,3.48,.63,7.9,"teeth");
  royalPress(251,5.3,3.63,2.37,7.9);
  royalPress(270,5.21,3.28,1.02);
}
function royalHall(){
  royalMaterials();
  const t=tribunal={presses:[],clock:0,failed:0,flight:-1,cam:0,lead:0,jolt:0};
  t.king=new T.Mesh(sovereignRelief,sovereignSkin);
  world.add(t.king);
  t.wings=group(world);
  for(const s of [-1,1]){
    const pane=new T.Mesh(frondCard,lancetSkin);
    pane.position.x=s*.95;t.wings.add(pane);
  }
  t.chips=new T.InstancedMesh(gem,surfaceMaterial(0xb5906b,false),36);
  t.chips.frustumCulled=false;t.chips.count=0;world.add(t.chips);
  t.matrix=new T.Matrix4();
  // Static embers recessed into the sockets. He never tracks the thief.
  t.eyes=[];
  for(const side of [-1,1]){
    const eye=mesh(t.king,gem,0xff7832,side*.023,.211,.085,.0062,.0038,.003,false);
    eye.material=new T.MeshBasicMaterial({fog:false,color:0xff5d20});
    eye.userData.wind=true;
    t.eyes.push(eye);
  }
  // A second, slower row of ruined buttresses goes by behind the press.
  for(let i=-3;i<=38;i++){
    const x=i*10.2,y=sin(i*13.7)*1.67-1.6;
    const g=group(stat,x,y,-8.6);
    masonryPart(g,2,0,-2.36,0,2.34,8.84,2.2);
    for(const s of [-1,1]){
      const strut=masonryPart(g,2,s*2.35,-1.51,0,1.23,6.12,1.95);
      strut.rotation.z=-s*.91;
      if(i%3===0)tip(g,0x252327,s*.93,3.64,0,.56,4.24);
    }
    masonryPart(g,3,0,1.84,0,2.72,.41,2.56);
    tip(g,0x292a2b,0,3.55,0,2.2,3.12);
    masonryPart(g,1,0,.39,1.14,1.89,2.24,.19);
    for(const s of [-1,1]){
      const buttress=masonryPart(g,2,s*3.65,-1.34,0,1.22,5.83,1.74);
      buttress.rotation.z=s*.62;
      tip(g,0x161b22,s*.85,2.98,0,.42,2.1);
    }
    if(i%2===0)royalCandle(x+4,-.23);
    if(i%4===0){
      const cross=group(stat,x+3.1,-3.69,3.44);
      box(cross,ink,0,0,0,.26,5.33,.29);
      box(cross,ink,0,1.88,0,1.69,.25,.25);
    }
  }
  // Two ranks of receding ironwork frame the throne. The long cables
  // hang behind the rail, so the hero is never behind a foreground post.
  for(let i=-1;i<=27;i++){
    const x=i*13.47+3;
    const s=i%2?1:-1;
    const a=group(stat,x,3.1,-5.7);
    a.rotation.z=s*.21;
    for(let n=0;n<12;n++){
      const link=mesh(a,hoop,0x443b32,0,-5.5+n*.68,0,.49,.93,.49);
      link.rotation.y=n%2?.99:-.44;
    }
    const hook=group(stat,x-1.42*s,1.36,-4.46);
    if(i%3===0){
      for(const k of [-1,0,1]){
        const end=1.6+.41*sin(4*i+k);
        box(hook,0x510c14,k*.49,end*.5,0,.493,end,.09);
        tip(hook,0x510c14,k*.49,-.41,0,.51,.89).rotation.z=pi;
      }
      relicPart(hook,cube,"iron",0,2.13,0,2.24,.146,.15);
    }
  }
  // Candle banks are safe ground and the only respawn locations.
  const safe=[0,48,98,153,214,282,342];
  for(let k=0;k<safe.length;k++){
    const x=safe[k],q=royalRail(x,0,8);
    q.save=true;
    if(!k)t.start=q;
    if(k===safe.length-1)t.end=q;
    for(const s of [-1,1])royalCandle(x+s*2.84,0);
    if(k && k<safe.length-1){
      pickup(q,"heal",0,0);loot.at(-1).reserveAtFull=true;
    }
    if(k)royalRail((x+safe[k-1])/2,0,x-safe[k-1]-8);
  }
  // The toll. Single impact, low teeth and a paired syncopation.
  royalPress(11,4,4.1,1.6);
  royalPress(20,2.5,3.1,.7,0,"teeth");
  royalPress(29,4.6,3.65,0);royalPress(38,4.6,3.65,1.32);
  // The ribs. A high route trades the pair of piston doors for a spike bed.
  royalPress(61,5,3.35,.4,0,"piston");
  royalPress(72,5,3.35,2.15,0,"piston");
  royalRail(54,1.39,2.6,true,1.52);
  const ribs=royalRail(66.5,3.12,20,true);
  royalPress(66,3.5,3.9,.26,3.12,"teeth");
  pickup(ribs,"diamond",6.9);
  royalPress(85.5,6.2,3.16,1.71);
  // The crooked stair. Ride the moving coffin, vault back to the left
  // then cross right above it. A direct double jump falls short.
  royalPress(106.5,4.9,3.13,1.31);
  royalPress(115,3.2,3.4,2.17,0,"teeth");
  const lift=group(world,127,0,0);
  masonryPart(lift,1,0,-.36,0,4,.72,3.38);
  for(const s of [-1,1]){
    relicPart(lift,cube,"nick",0,-.16,s*1.7,4.08,.14,.06);
    relicPart(stat,cube,"iron",127+s*1.81,1.92,-1.8,.14,5.65,.18);
  }
  t.lift={x:127,z:0,y:0,w:4,d:3.4,base:127,type:"bier",a:lift,upper:true,bottom:-.72};
  platforms.push(t.lift);
  const shelf=royalRail(120.9,5.69,6.6,true);
  pickup(shelf,"coin",-1.32);pickup(shelf,"coin",.22);
  const crown=royalRail(137,7.96,12,true,8.12);
  for(const x of [133,135,137])pickup(crown,"coin",x-137);
  royalPress(139.9,3.2,3.34,.88,7.96,"teeth");
  // The two mouths. Take a chance on the upper press for the jewel,
  // or thread the low arch, then beat two successive slabs at the exit.
  royalPress(162.6,5.2,3.43,1.4);
  royalRail(168,1.39,2.6,true,1.52);
  const jaw=royalRail(181,3.04,21,true);
  royalPress(176,4.5,3.33,.64,0,"piston");
  royalPress(186.4,5.1,3.33,2.04,0,"piston");
  royalPress(181,5.1,3.25,.04,3.04);
  pickup(jaw,"diamond",7.25);
  royalPress(197.7,4.3,3.1,.45);royalPress(205.9,4.6,3.1,1.64);
  royalVault(t);
  // The edict. A single cascade follows the runner across three hurdles.
  for(let i=0;i<10;i++)royalPress(290.5+i*4.92,4.86,0,1.27+i*.47,0,"fall");
  for(const x of [299,318,331]){
    const q=royalRail(x,1.29,1.85,true,1.44);
    pickup(q,"coin");
  }
  portal(t.end);door.position.z=0;
  pitY=-8;pitKind=0;
  sun.color.setHex(0xa6c2d6);sun.intensity=1.09;
  vaultLight.color.setHex(0x929eaf);vaultLight.groundColor.setHex(0x3e1a15);vaultLight.intensity=.7;
  rim.color.setHex(0xcadfe5);rim.intensity=2.2;
  torch.color.setHex(0xffae68);
  scene.fog.color.setHex(0x070b0f);
  return t.start;
}
function royalClock(dt){
  const t=tribunal;
  t.clock+=dt;
  if(t.flight<0 && p.x>=285.5){t.flight=0;knell(32.7,.76,1.62);}
  if(t.flight>=0)t.flight+=dt;
  for(const ram of t.rams)wakeRam(ram,dt);
  t.chips.count=0;
  const lift=t.lift;
  lift.prevY=lift.y;
  lift.y=lift.a.position.y=3.38*smooth(clamp(.5-.78*cos(t.clock*1.72),0,1));
  lift.bottom=lift.y-.72;
  if(floor===lift)p.y+=lift.y-lift.prevY;
  for(const h of t.presses){
    const dist=abs(h.x-p.x);
    h.a.visible=dist<38;
    // Impact is phase zero. A slow draw, ratchet, fast drop, then a
    // fixed dwell before hoisting. All nearby presses share the clock.
    let phase=h.run?(t.flight<0?-10:t.flight-h.offset):((t.clock+h.offset+1)%h.period)-1;
    const warning=phase<0 && phase>-.84;
    const u=phase<0?.075*smooth(clamp((phase+.84)/.57,0,1))+
      .925*clamp((phase+.27)/.27,0,1)**2:
      h.run?1:1-smooth(clamp((phase-.68)/.86,0,1));
    const hit=phase>=0 && h.phase<0;
    if(dist<15 && dt>0){
      const gain=1-dist/15;
      if(warning && !h.warn)strikeSound("iron",.78,.26*gain);
      if(hit){
        strikeSound("body",.51,.64*gain);
        strikeSound("iron",.32,.37*gain);
        tone(74,27,.31,"triangle",.34*gain);
        t.jolt=max(t.jolt,gain*.18);
      }
    }
    if(dist<15 && phase>=0 && phase<.37 && !h.rise){
      for(let i=0;i<12 && t.chips.count<36;i++){
        const s=i%2?1:-1,k=(.37-phase)*(.23+.094*sin(i*7.1));
        const x=h.x+s*(h.w*.41+phase*(3+1.93*sin(2*i)));
        const y=h.y+.16+phase*(4.2+1.18*cos(i*3.1)-12*phase);
        t.matrix.makeScale(k,k*2,k).setPosition(x,y,1.44+cos(i)*phase);
        t.chips.setMatrixAt(t.chips.count++,t.matrix);
      }
    }
    h.phase=phase;h.warn=warning;h.u=u;
    h.tell.visible=dist<28 && warning;
    h.light.visible=dist<28 && (warning || u>.35);
    h.light.scale.x=warning?h.w*clamp((phase+.84)/.64,0,1):h.w;
    if(h.low)h.a.position.z=-5.4+5.4*u;
    else if(h.rise)h.a.position.y=h.y-2.1+1.66*u;
    else h.a.position.y=h.y+.59+(h.run?5.19:3.74)*(1-u);
  }
  if(t.chips.count)t.chips.instanceMatrix.needsUpdate=true;
  t.jolt=max(0,t.jolt-dt);
}
function royalCollision(oldX){
  const t=tribunal;
  for(const h of t.presses){
    const r=h.w*.5+.22;
    if(abs(p.x-h.x)>=r)continue;
    const height=p.y-h.y;
    if(height<-.5)continue;
    if(h.rise){
      if(height>h.a.position.y-h.y+1.81 || h.u<.23)continue;
    }else{
      if(h.low ? h.a.position.z< -2.29 || height>=2.91 :
        p.y+1.84<h.a.position.y-.78)continue;
      // A closed press is a barrier. A closing press catches anyone
      // already within its footprint, even during a dash.
      if(abs(oldX-h.x)>=r && !h.run){
        p.x=h.x+Math.sign(oldX-h.x)*(r+.001);vx=0;dash=0;
        continue;
      }
    }
    return royalCrush(t);
  }
  for(const h of t.rams){
    if(h.elapsed<.34 || p.y<h.y-.42 || p.y>=h.y+3.46)continue;
    const distance=(p.x-h.a.position.x)*h.dir;
    if(distance<.96 && distance> -3.58)return royalCrush(t);
  }
  return false;
}
function royalCrush(t){
  t.failed=.49;t.jolt=.25;
  health=max(0,health-2);hud();
  blood(p,18);strikeSound("body",.6,.79);strikeSound("bone",.48,.5);
  stagger=.33;dash=attack=0;pending=null;
  return true;
}
function royalHint(){
  const x=p.x;
  if(tribunal.failed)return "The stones remember.";
  if(x<7)return "Run right →   ·   Red warns of impact";
  if(x<23)return "Jump the rising teeth";
  if(x>48 && x<58 || x>165 && x<172)return "Double jump above or dash below";
  if(x>116 && x<131){
    if(floor===tribunal.lift)return "At the top, double jump left ←";
    if(p.y>4.9 && x<125)return "Double jump right →   ·   Air dash";
    if(p.y>3)return "";
    return "Ride the coffin ↑";
  }
  if(x>=211 && x<246 && p.y<7.8){
    if(x>239)return "Climb left ←   ·   Double jump";
    if(p.y>3.7)return x<226?"Up and right →":"← Run";
    return "Outrun the wall →";
  }
  if(x>=277 && x<286)return "Beyond the candles, never stop";
  if(x>=286 && x<338)return "Run →";
  return "";
}
function royalView(){
  const t=tribunal,thin=clamp((1-camera.aspect)/.55,0,1);
  // A tracked proscenium. Isolate the walk cycle and all ordinary
  // jumps from the frame, crane up over the switchback, pull back at
  // the edict. The apse moves far more slowly than the near masonry.
  const stair=smooth(clamp((21-abs(p.x-132))/9,0,1));
  const edict=smooth(clamp((p.x-278)/14,0,1));
  const reveal=calmCamera?0:smooth(clamp(1-t.clock/3.8,0,1));
  const dolly=calmCamera?0:.74*cos(p.x*.054);
  const vault=smooth(clamp((30-abs(p.x-238))/12,0,1));
  const height=16.48+vault*5.7+thin*11.1+stair*5.5+edict*3.7+dolly+reveal*3;
  const range=height/(2*Math.tan(49*pi/360));
  const shake=calmCamera?0:t.jolt*t.jolt*3.1;
  const x=p.x+t.lead+shake*sin(time*113),y=t.cam+height*(.343-.08*thin)+shake*cos(time*89);
  camera.position.set(x,y,range);
  camera.lookAt(x,y-range*.092,0);
  const apse=t.king,D=range+56;
  const approach=.5+.5*cos((p.x-166)*.022);
  const size=D*(1.42+.26*approach-.23*thin-.32*reveal);
  const gallery=max(0,1-abs(p.x-181)/18);
  const face=.13+.028*edict+.059*gallery+.071*vault-.065*reveal;
  apse.scale.set(size,size,size);
  const bank=1.02*(D+8);
  t.wings.scale.set(bank,bank,1);
  apse.position.set(x+(.5-p.x/342)*D*(.39-.3*thin),y+face*D-.201*size,-56);
  t.wings.position.set(apse.position.x,y-3,-64);
  for(const [i,pane] of t.wings.children.entries())
    pane.position.x=(i?1:-1)*(.49+.49*size/D);
  for(const eye of t.eyes){
    const glow=.73+.14*sin(time*2.7)+.09*sin(time*5.2);
    eye.material.color.setRGB(glow,.035,.005);
  }
}
function royalScore(){
  if(!audio || muted)return;
  if(!score)newScore(0);
  const t=tribunal,now=audio.currentTime;
  if(score.at<now)score.at=now+.008;
  // A low processional with long silences. The press ratchets supply
  // the percussion. The last corridor contracts to the falling stones.
  while(score.at<now+.119){
    const i=score.index++,k=i%16,at=score.at,fast=t.flight>=0;
    const root=[36.71,36.71,38.89,32.7][(i>>4)%4];
    if(k===0)bronzeVoice(score,at,0,root/68,.18);
    if(orchestra){
      if(!k || k===9)soundNote(score,at,1,root/tuning[1],.27,3.8);
      if(k===3 || k===12)soundNote(score,at,4,root*(k===3?3:4)/tuning[4],.135,2.7);
      if(k===14)soundNote(score,at,19,.78,.073,1.9);
      if(fast || k%4===0)soundNote(score,at,16,root/tuning[16],fast?.22:.13,.49);
    }
    score.at+=fast?.47:.79;
  }
}

// Two sight lines through one court. The stonework is read from above,
// while the throne is viewed from the runner's eye height on the paving.
let court=null, regalia, mortuary, lichSkull;
const courtPitch=5.1;
function courtMaterials(){
  if(regalia)return;
  regalia=[0xfff0df,0xffde9d,0xb491ac,0xe8c5a3].map((c,i)=>{
    const m=new T.MeshPhongMaterial({color:c,emissive:[0x786362,0x695057,0x58272e,0x4b3636][i],
      shininess:10,flatShading:true,fog:false});
    m.userData.crypt=true;
    return m;
  });
  jungleAtlas("regalia.webp",regalia,[256,192,192,128]);
  mortuary=[0xc4bdb9,0xead6b9,0x958987,0xb6aca6].map(c=>{
    const m=new T.MeshPhongMaterial({color:c,emissive:0x302935,flatShading:true,shininess:4});
    m.userData.crypt=true;
    return m;
  });
  const stain=mortuary.blood=new T.MeshPhongMaterial({map:belfryFinish("oldCut").map,
    color:0xff4431,emissive:0x610607,emissiveMap:belfryFinish("oldCut").map,flatShading:true});
  stain.userData.crypt=true;stain.userData.pixels=belfryFinish("oldCut").userData.pixels;
  jungleAtlas("tribunal.webp",mortuary,[128,128,128,128]);
  // The vault is behind the throne, well beyond local maze fog.
  const glass=regalia.glass=new T.MeshBasicMaterial({color:0x9e8897,fog:false});
  glass.userData.crypt=true;
  if(typeof Image!=="undefined")loadCourtGlass(glass);
  // One continuous cheek-to-cheek surface. Recess the orbits and nasal
  // cavity behind the cheekbones. The occiput and mandible are separate.
  const xyz=[],uv=[],faces=[],cols=28;
  const rows=[[8.2,6,3],[6.3,7.6,6.1],[4,8.35,7.3],[2.25,8.4,8.2],[1,8.5,7.7],
    [-.4,8.9,7.35],[-1.95,9,7.35],[-3.4,8.7,7.9],[-4.5,7.7,7.8],[-5.4,5.25,8.1],
    [-6.6,4.72,8.9],[-8.3,4.12,8.9],[-9.15,3.8,8.66]];
  for(let i=0;i<rows.length;i++){
    const [y,w,d]=rows[i];
    for(let k=0;k<=cols;k++){
      const u=k*2/cols-1,a=abs(u),eye=max(0,1-((a-.55)/.43)**2-((y-.45)/2.86)**2);
      const nose=max(0,1-(a/.25)**2-((y+3.45)/2.59)**2);
      const z=d*(1-.44*a*a-.19*a**8)-3.36*eye-2.2*nose;
      xyz.push(w*u,y,z);
      uv.push(.5+.492*u*(i>=9?.55:1),.027+.96*(y+9.15)/17.35);
      if(i && k){
        const j=i*(cols+1)+k;
        faces.push(j-cols-2,j-1,j,j-cols-2,j,j-cols-1);
      }
    }
  }
  lichSkull=new T.BufferGeometry();
  lichSkull.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  lichSkull.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  lichSkull.setIndex(faces);lichSkull.computeVertexNormals();
}
function loadCourtGlass(glass){
  const windows=new Image();
  windows.onload=()=>{
    const tile=document.createElement("canvas");
    tile.width=tile.height=windows.width;
    const ctx=tile.getContext("2d");
    ctx.translate(0,tile.height);ctx.scale(1,-1);ctx.drawImage(windows,0,0);
    const px=ctx.getImageData(0,0,tile.width,tile.height).data;
    const map=new T.DataTexture(px,tile.width,tile.height);
    map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;
    map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
    glass.userData.pixels=px;glass.map=map;glass.needsUpdate=true;
  };
  windows.src="casement.webp";
}
function effigy(g,geo,mat,x,y,z,w=1,h=w,d=w){
  const o=new T.Mesh(geo,mat);g.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o;
}
function sinew(g,mat,a,b,width,taper=false){
  const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const m=effigy(g,taper?cone:tube,mat,a[0]+d.x*.5,a[1]+d.y*.5,a[2]+d.z*.5,width,d.length(),width);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;
}
function enthrone(c){
  const [face,gilt,velvet,bone]=regalia;
  c.nave=group(world);
  c.nave.matrixAutoUpdate=false;
  c.lowEye=new T.Object3D();
  c.optics=new T.Matrix4();
  const base=c.throne=group(c.nave,0,92,-358),seat=group(base);
  const enamel=(color)=>new T.MeshBasicMaterial({color,fog:false});
  // Solid colours for voids and distant silhouettes, shared across visits.
  const [hollow,skyline,redGlass,ember,fire]=regalia.trim??=
    [0x080508,0x191521,0x982510,0xeb4212,0xffd791].map(enamel);
  const block=(parent,mat,...args)=>effigy(parent,cube,mat,...args);
  const orb=(parent,mat,...args)=>effigy(parent,round,mat,...args);
  const spike=(parent,mat,...args)=>effigy(parent,cone,mat,...args);
  // A blood moon seen through an iron monstrance, teeth pointed inwards.
  orb(seat,redGlass,0,-6,-43,86,86,7);
  for(const r of [45,62,81])
    effigy(seat,hoop,gilt,0,-6,-36,r,r,2.4);
  for(let k=0;k<37;k++){
    const a=2*pi*k/37,x=sin(a),y=cos(a);
    sinew(seat,hollow,[x*44,y*44-6,-37],[x*23,y*23-6,-31],4,true);
    sinew(seat,gilt,[x*38,y*38-6,-33],[x*54,y*54-6,-35],2.7,true);
  }
  block(seat,velvet,0,-28,-23,54,76,8);
  block(seat,gilt,0,-61,1,78,12,52);
  // Three receding steps anchor the boots and sceptre to the court.
  for(let k=0;k<3;k++){
    const w=148-18*k,d=142-14*k;
    block(seat,gilt,0,-100+k*3,12,w,3,d);
    block(seat,skyline,0,-98.51+k*3,12,w+.54,.47,d+.54);
  }
  block(seat,velvet,0,-71,22,32,41,12);
  for(let k=-3;k<=3;k++)
    sinew(seat,velvet,[k*4,-53,21],[k*5,-91,33],7.6);
  block(seat,gilt,0,-77,1,74,26,34);
  c.feet=[];
  for(const s of [-1,1]){
    for(let k=0;k<5;k++){
      const x=s*(76+k*100);
      block(seat,regalia.glass,x,-14,-56,101,110,4);
      block(seat,hollow,x-s*50,-17,-52,5,116,7);
      // The iron rood recedes in front of the windows.
      for(let j=0;j<3;j++){
        const px=x+s*(j-1)*32;
        spike(seat,gilt,px,-31,-48,5,67,6);
        sinew(seat,skyline,[px,-14,-48],[px+s*19,27,-46],2.7);
      }
    }
    block(seat,gilt,s*30,-27,-14,8,83,10);
    for(let k=-1;k<=1;k++){
      const x=s*(30+k*4);
      spike(seat,gilt,x,15,-14,5,27-abs(k)*14,6);
    }
    block(seat,gilt,s*36,-44,8,13,28,53);
    orb(seat,velvet,s*25,-53,25,25,25,33);
    orb(seat,gilt,s*24,-49,36,18,18,17);
    sinew(seat,gilt,[s*24,-51,37],[s*28,-85,41],12);
    c.feet.push(new T.Vector3(s*28,6,-308));
    orb(seat,gilt,s*28,-85,48,18,12,32);
    block(seat,hollow,s*28,-90,48,16.9,2,30);
    for(let i=0;i<4;i++){
      const x=s*(23+i*3.48);
      sinew(seat,bone,[x,-85,55],[x,-88,65-i*1.35],3.7);
      sinew(seat,gilt,[x,-88,65-i*1.35],[x,-90,70-i*1.3],3.25,true);
    }
    for(let i=0;i<3;i++)
      effigy(seat,tube,gilt,s*(25+i*1.2),-61-i*9,39+i*1.5,15,4,16);
    effigy(seat,lichSkull,face,s*24,-49,43,.66);
    // Buttresses beneath the arm rests.
    block(seat,gilt,s*37,-71,18,9,37,12);
    block(seat,regalia.glass,s*142,-23,-61,247,189,4);
  }
  // Tiny votive kings hang by their wrists in the nave. The articulated
  // figure at the centre dwarfs them, even as the side aisles pass close.
  for(const s of [-1,1])for(let i=0;i<8;i++){
    const x=s*(48+i*13.7),z=18+25*sin(i*3.86),y=-24+26*sin(i*14.2+s);
    const doll=group(seat,x,y,z);
    doll.rotation.y=-s*.32+.31*sin(i);
    sinew(doll,gilt,[0,3,0],[0,71,0],.46);
    effigy(doll,hoop,gilt,0,3,0,2.1,2.6,3);
    orb(doll,bone,0,0,-.52,2.85,3.2,2.47);
    effigy(doll,lichSkull,face,0,0,0,.172).rotation.x=.29;
    effigy(doll,knightCuirass,velvet,0,-4,0,6.1,7.4,4);
    for(const k of [-1,1]){
      sinew(doll,bone,[k*1.6,-2,0],[k*.55,3,0],.54);
      sinew(doll,bone,[k*1.02,-6,0],[k*1.34,-10+k,1],.72);
      sinew(doll,bone,[k*1.34,-10+k,1],[k,-14+k,-1],.57);
      spike(doll,gilt,k*.66,1.52,0,.91,2.5,1.13);
    }
  }
  batch(seat);

  const body=c.body=group(base,0,-38,-6);
  const robe=group(body);
  effigy(robe,knightCuirass,velvet,0,3,0,70,56,35);
  orb(robe,hollow,0,21,4,16,18,11);
  for(let i=0;i<7;i++)orb(robe,bone,0,21+i*1.94,9-i*.83,9.3-i*.28,2.61,8);
  for(const s of [-1,1]){
    orb(robe,velvet,s*23,8,-2,31,43,32);
    sinew(robe,gilt,[s*20,24,0],[s*37,2,7],15);
    // Overlapping scalloped pauldrons and a fan of rib spurs.
    for(let k=0;k<3;k++){
      orb(robe,gilt,s*(23+k*3),22-k*3,3,22-k,14,24-k).rotation.z=-s*.32;
      sinew(robe,gilt,[s*(21+k*4),25-k*3,4],[s*(24+k*9),40-k*6,1],4.6,true);
    }
    for(let i=0;i<6;i++){
      const h=21-i*3.48,w=16-i*.6;
      sinew(robe,bone,[s*2,h,15],[s*w*.61,h+3.03,14.4],1.69);
      sinew(robe,bone,[s*w*.61,h+3.03,14.4],[s*w,h+4,10],1.78);
      sinew(robe,bone,[s*w,h+4,10],[s*(w+4),h-4,2],2.14,true);
    }
    sinew(robe,gilt,[s*15,29,4],[s*4,17,15],4.6);
    // The left hand clasps a sceptre. The other reaches over the rail.
    sinew(robe,gilt,[s*36,3,5],[s*34,s<0?17:9,34],11);
    orb(robe,gilt,s*34,s<0?17:9,32,14,13,9);
  }
  for(let k=-4;k<=4;k++){
    const u=k/4;
    effigy(robe,hoop,gilt,u*14,16+6*u*u,16-4*u*u,5.1,3.8,4).rotation.x=.64*(k%2);
    effigy(robe,lichSkull,face,u*14,13+6*u*u,16-4*u*u,.165);
  }
  effigy(robe,gem,gilt,0,16,16,9,16,6);
  effigy(robe,gem,redGlass,0,16,19,4,8,2);
  batch(robe);
  const crook=group(base,-34,-6,34);
  effigy(crook,tube,gilt,0,-35,0,2.25,100,2.25);
  effigy(crook,hoop,gilt,0,7,0,12,14,15);
  for(let k=-2;k<=2;k++)
    spike(crook,gilt,k*2.65,14-abs(k)*1.5,0,2.9,15-abs(k)*3,2.9);
  orb(crook,bone,0,6,-.61,6.6,6.6,5.9);
  effigy(crook,lichSkull,face,0,6,0,.43);
  batch(crook);
  c.hands=[];
  for(const s of [-1,1]){
    const hand=group(body,34*s,s<0?17:9,35);
    c.hands.push(hand);
    orb(hand,bone,0,0,0,10,9,7);
    for(let i=0;i<4;i++){
      const x=s*(i-1.6)*2.21,y=1.5-abs(i-1)*.75;
      const a=s<0?[3,y-i*1.8+2,1]:[x,y,1];
      const b=s<0?[-1,a[1],4]:[x*1.23,y-2,8-i*.8];
      const d=s<0?[-5,a[1]-1,1]:[x*1.34,y-8,10-i*.8];
      sinew(hand,bone,a,b,1.83);orb(hand,bone,...b,2.14);
      sinew(hand,bone,b,d,1.53);
      sinew(hand,gilt,d,[d[0]-1,d[1]-4,d[2]-2],1.73,true);
    }
    sinew(hand,bone,[s*-3,2,0],[s*-8,-1,5],2.47);
    batch(hand);
  }
  const neck=c.neck=group(body,0,38,6),head=group(neck);
  neck.scale.setScalar(1.09);
  orb(head,bone,0,1,-2.33,16.9,17.4,14.4);
  orb(head,hollow,0,-7.3,1.3,10.5,9,10.65);
  effigy(head,lichSkull,face,0,0,0);
  // Broken gilt crown, two ossified antlers and chains through the temples.
  effigy(head,tube,gilt,0,7.18,-.34,19,4.55,18);
  for(let k=0;k<13;k++){
    const a=k*2*pi/13,w=sin(a),z=cos(a),h=10+(k%2?1:6)+4*cos(a*3);
    sinew(head,gilt,[w*8,7,z*8],[w*11,h+5,z*10],4.86,true);
    orb(head,redGlass,w*9,8,z*9,1.41,2.59,1.4);
  }
  for(const s of [-1,1]){
    sinew(head,gilt,[s*7,4,0],[s*14,9,0],4.9);
    sinew(head,gilt,[s*14,9,0],[s*16,17,-4],3.7,true);
    sinew(head,gilt,[s*12,8,0],[s*18,10,0],2.3,true);
    for(let i=0;i<7;i++){
      effigy(head,hoop,gilt,s*8.46,-3-i*1.56,2,1.8,2.65,2.2).rotation.y=(i%2)*1.05;
    }
    effigy(head,gem,gilt,s*8.46,-15,2,2.2,5.7,2);
    orb(head,hollow,s*4.44,.28,4.87,5.56,4.12,3.9);
    orb(head,ember,s*4.38,.26,6.9,1.09,1.23,.86);
    orb(head,fire,s*4.38,.28,7.24,.46,.88,.52);
  }
  for(const s of [-1,1]){
    for(let k=0;k<4;k++){
      const x=s*(6.4+k*.55),z=5-k;
      sinew(head,gilt,[x,1,z],[x+s*(1+k*.4),-12-k*1.63,z],1.3,true);
    }
  }
  batch(head);
  const jaw=c.jaw=group(neck,0,-4,1);
  for(const s of [-1,1])sinew(jaw,bone,[s*6,1,-1],[s*3,-7,7],2.03);
  orb(jaw,bone,0,-7.51,6.17,8.43,3.35,4.6);
  for(let k=-3;k<=3;k++)spike(jaw,bone,k,-5.7,7.63-.1*k*k,.97,2.25+.41*cos(k*7),1);
  batch(jaw);
}

function courtStone(g,i,...args){return effigy(g,cube,mortuary[i],...args);}
function ironJaw(g,width){
  // Local +Z points into the passage. Even when open the stained tips
  // are visible in their slots. The solid core extends into the socket.
  const a=group(g);
  courtStone(a,0,0,2.1,-1.91,width,4.2,3.82);
  courtStone(a,1,0,2.26,.04,1.52,1.62,.21);
  for(const s of [-1,1]){
    courtStone(a,2,s*(width*.5-.19),2,.05,.32,4,.26);
    courtStone(a,2,0,2+s*1.72,.1,width,.27,.25);
  }
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    if(i>1 && i<4 && j>0 && j<3)continue;
    const x=(i-2.5)*width/6,y=.64+j*.91;
    const spike=belfryPart(a,cone,"fang",x,y,.42,.49,.93,.49);
    spike.rotation.x=pi*.5;
    effigy(a,cone,mortuary.blood,x,y,.81,.29,.64,.29).rotation.x=pi*.5;
  }
  batch(a);
  return a;
}
// The side galleries are a reprieve from the presses. A missed cue
// costs one heart and never sends the runner back to a candle.
function courtMachinery(c){
  c.plates=[];
  function plate(i,j,darts,acrossX=false){
    const q=c.tile(i,j),a=group(world,q.x,0,q.z);
    const h={a,q,darts,acrossX,t:-1,spent:false};
    c.plates.push(h);
    const frame=group(a);
    h.tell=group(a);
    if(darts){
      a.rotation.y=acrossX?pi/2:0;
      h.pad=courtStone(a,1,0,.06,0,2.38,.16,2.38);
      h.volley=group(a);
      for(const s of [-1,1]){
        courtStone(frame,2,0,.74,s*2.39,2.56,1.48,.29);
        box(frame,0x537745,0,.15,s,2,.04,.12,false);
        box(h.tell,0xaffc43,0,.19,s*.94,2,.035,.15,false);
      }
      for(const x of [-.84,0,.84]){
        mesh(frame,round,0x09090b,x,.78,-2.19,.44,.44,.21,false);
        mesh(h.tell,gem,0xc3ff56,x,.78,-2.06,.21,.23,.16,false);
        relicPart(h.volley,tube,"bone",x,.78,0,.11,.86,.11).rotation.x=pi/2;
        mesh(h.volley,cone,0xaffc43,x,.78,.47,.23,.46,.23,false).rotation.x=pi/2;
      }
      batch(h.volley);
      h.volley.visible=false;
    }else{
      // Keep the walkable rim. Hinged shutters uncover a spike lift.
      q.a.remove(q.flagstone);
      h.panels=[];h.lift=group(a);
      for(const s of [-1,1]){
        courtStone(frame,3,s*2.025,-.25,0,1.05,.5,5.1);
        courtStone(frame,3,0,-.25,s*2.025,3,.5,1.05);
        const hinge=group(a,s*1.5,0,0);
        h.panels.push(hinge);
        for(let k=0;k<4;k++)relicPart(hinge,cube,"oak",-s*(k+.5)*.37,-.04,0,.36,.15,2.98);
        for(const z of [-1,1])relicPart(hinge,cube,"iron",-s*.75,.06,z,1.5,.07,.29);
        box(hinge,0xc86b22,-s*.12,.07,0,.086,.04,2.85,false);
        box(h.tell,0xff8423,0,.12,s*1.52,3.2,.04,.16,false);
        batch(hinge);
      }
      courtStone(frame,2,0,-1.7,0,3.2,.3,3.2);
      for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
        relicPart(h.lift,cone,"nick",x*.81,.05,z*.85,.48,1.5,.48);
        effigy(h.lift,cone,mortuary.blood,x*.81,.73,z*.85,.2,.52,.2);
      }
      h.lift.position.y=-1.24;
      batch(h.lift);
    }
    batch(frame);batch(h.tell);h.tell.visible=false;
  }
  plate(-8,3,false);plate(5,1,false);plate(-8,11,false);
  plate(7,9,true);plate(13,10,true,true);plate(-6,17,true);
  plate(-4,23,false);plate(7,20,true);plate(-11,30,true);
  plate(-3,27,false);plate(9,38,false);plate(-6,36,true);
  for(const [x,j,north] of [[-14,3,false],[6,5,true],[10,7,true],[8,12,false],[-9,27,true],[8,27,false],[-1,27,false],[5,31,false],[-6,39,false]])
    courtTrap(c,x,j,north,"saw",0,x+j);
}
function tickCourtPlates(c,dt){
  for(const h of c.plates){
    const dx=p.x-h.q.x,dz=p.z-h.q.z;
    h.a.visible=max(abs(dx),abs(dz))<16;
    if(h.t<0){
      const edge=h.darts?1.19:1.47;
      if(!dt || floor!==h.q || abs(dx)>edge || abs(dz)>edge)continue;
      h.t=0;h.spent=false;
      strikeSound("iron",h.darts?1.72:.69,.39);
    }
    const before=h.t,t=h.t+=dt;
    const fire=h.darts ? .41 : .52;
    h.tell.visible=t<fire;
    if(before<fire && t>=fire && h.a.visible){
      if(h.darts)noiseSweep(4700,520,.19,.16);
      else strikeSound("iron",.45,.46);
    }
    let hit=false;
    if(h.darts){
      h.pad.position.y=t<1.46?-.045:.06;
      const z=-2.3+(t-fire)*10;
      h.volley.visible=t>=fire && z<2.31;
      h.volley.position.z=z;
      const along=h.acrossX?dx:dz,side=h.acrossX?dz:dx;
      hit=h.volley.visible && abs(side)<1.17 && abs(along-z)<.78 && p.y<1;
    }else{
      const k=smooth(clamp((t-.31)*5,0,1))*smooth(clamp((1.55-t)*4,0,1));
      h.panels[0].rotation.z=-1.5*k;h.panels[1].rotation.z=1.5*k;
      const rise=smooth(clamp((t-fire)*7,0,1))*smooth(clamp((1.27-t)*5,0,1));
      h.lift.position.y=-1.24+1.4*rise;
      hit=abs(dx)<1.32 && abs(dz)<1.32 && p.y<h.lift.position.y+.9;
    }
    if(hit && !h.spent && dash<=0 && immune<=0){
      h.spent=true;hurt(1);
      if(h.darts)poison=max(poison,.38);
    }
    // A held plate cannot click a second time until the runner leaves.
    if(t>2.32 && (floor!==h.q || abs(dx)>1.5 || abs(dz)>1.5))h.t=-1;
  }
}
function courtTrap(c,i,j,cross,kind,period,offset){
  const q=c.tile(i,j),a=group(world,q.x,0,q.z);
  a.rotation.y=cross?pi/2:0;
  const h={q,kind,cross,a,period,offset,phase:0,warn:false,u:0};
  c.traps.push(h);
  if(kind==="saw"){
    const rotor=h.axle=group(a);
    courtStone(a,2,0,.022,0,.41,.06,4.96);
    for(const s of [-1,1])box(a,0xf3b24e,s*.26,.062,0,.065,.028,4.84,false);
    relicPart(rotor,tube,"iron",0,0,0,1.36,.28,1.36);
    relicPart(rotor,tube,"amber",0,.17,0,.6,.35,.6);
    for(let i=0;i<9;i++){
      const blade=group(rotor);blade.rotation.y=i*2*pi/9;
      relicPart(blade,cone,"nick",0,0,.84,.38,.72,.24).rotation.set(pi/2,.0,-.38);
      effigy(blade,cone,mortuary.blood,.11,0,1.11,.16,.34,.15).rotation.x=pi/2;
    }
    batch(rotor);
  }else if(kind==="roller"){
    const axle=h.axle=group(a);
    effigy(axle,tube,mortuary[2],0,0,0,.72,5,.72).rotation.x=pi/2;
    for(let i=-3;i<=3;i++)for(let k=0;k<5;k++){
      const r=group(axle,0,0,i*.7);r.rotation.z=k*pi*.4+i*.22;
      belfryPart(r,cone,"fang",0,.49,0,.3,.64,.31);
      effigy(r,cone,mortuary.blood,0,.75,0,.21,.42,.21);
    }
    batch(axle);
    for(const s of [-1,1])
      box(stat,0xffb949,q.x+(cross?1.38*s:0),.035,q.z+(cross?0:1.38*s),cross?.11:4.9,.04,cross?4.9:.11,false);
  }else{
    h.lips=[ironJaw(a,3.98),ironJaw(a,3.98)];
    h.lips[1].rotation.y=pi;
    const tell=h.tell=group(a);
    for(const s of [-1,1]){
      const x=s*2.08;
      courtStone(a,2,x,.023,0,.29,.046,5.08);
      box(tell,0xff340d,x,.059,0,.13,.024,5,false);
      box(tell,0xe03109,0,.045,2.25*s,4.17,.032,.14,false);
    }
    h.fill=box(a,0xff9434,0,.065,0,.12,.02,4.8,false);
  }
}
// One ward binds the north portcullis and a side grille back to the
// junction. Count the stones in the seal even when colour is hard to see.
function courtWard(c,name,color,key,gate,grille,trail){
  const n=c.wards.length+1, q=c.tile(...key);
  const ward={name,color,q,taken:false,doors:[],rise:1};
  c.wards.push(ward);
  const stones=(a,y,z)=>{
    for(let i=0;i<n;i++)mesh(a,gem,color,(i-(n-1)/2)*.34,y,z,.28,.54,.24,false);
  };
  const l=pickup(q,"key");
  l.ward=ward;l.lift=.72;
  const k=group(l.a);
  k.rotation.z=-.58;k.scale.setScalar(1.14);
  const metal=regalia[1],inlay=[0xffdfa1,0x8dbfac,0xe68c5c][n-1];
  effigy(k,hoop,metal,0,.62,0,1.58,1.52,3.22);
  mesh(k,hoop,inlay,0,.62,.06,1.28,1.21,.96,false);
  for(const s of [-1,1]){
    effigy(k,hoop,metal,.61*s,.3,0,.52,.65,1.85);
    effigy(k,cone,metal,.43*s,1.36,0,.26,.61,.29).rotation.z=-s*.42;
    mesh(k,gem,color,.72*s,.61,.04,.16,.28,.21,false);
  }
  const face=effigy(k,lichSkull,regalia[0],0,.74,.05,.058);
  face.rotation.z=.19;
  stones(k,.44,.49);
  for(const s of [-1,1])mesh(k,gem,color,.21*s,.8,.41,.13,.16,.12,false);
  batch(k);
  effigy(k,tube,metal,0,-.8,0,.24,1.65,.24);
  box(k,inlay,-.043,-.79,.11,.117,1.52,.083,false);
  for(const y of [-.13,-.34,-1.57])effigy(k,tube,metal,0,y,0,.41,.13,.41);
  for(let t=0;t<=n;t++){
    const w=t%2?.35:.63;
    effigy(k,cube,metal,w*.5,-1.43+.195*t,0,w,.15,.23);
    box(k,inlay,w*.5,-1.41+.195*t,.12,w,.096,.06,false);
  }
  lightPool(q.x,1.55,q.z,color,9,6,false);
  // The stones go dark once the player has the key. Place the arrows
  // beyond the runner's shadow, on the side of the turn they indicate.
  ward.marks=group(world);
  for(const [i,j,turn] of trail){
    const a=group(ward.marks,i*courtPitch,.075,-j*courtPitch);
    a.rotation.set(-pi/2,-turn*pi/2,0,"YXZ");
    stones(a,.8,0);
    for(const s of [-1,1])box(a,color,s*.33,1.56,0,.15,1.08,.08,false).rotation.z=s*.68;
  }
  batch(ward.marks);
  for(const coords of [gate,grille]){
    const cell=c.tile(...coords),cross=coords===grille;
    const a=group(world,cell.x,0,cell.z);
    if(cross)a.rotation.y=pi/2;
    const wall={x:cell.x,z:cell.z,w:cross?.7:courtPitch,d:cross?courtPitch:.7,top:6,y:6,curtain:true};
    fixtures.push(wall);
    ward.doors.push({a,cell,wall});
    for(let i=-4;i<=4;i++){
      courtStone(a,2,i*.55,1.9,0,.21,3.54,.33);
      effigy(a,cone,mortuary.blood,i*.55,.36,0,.38,.72,.37).rotation.x=pi;
    }
    for(const y of [1,3.1])courtStone(a,1,0,y,0,courtPitch,.47,.47);
    courtStone(a,1,0,2,.08,1.34,1.34,.44).rotation.z=pi/4;
    for(const s of [-1,1])stones(a,2,.36*s);
    batch(a);
  }
}
// Bone, rust and growth give the three wings different silhouettes.
function courtFern(g,x,y,z,size){
  const crown=group(g,x,y,z);
  crown.scale.setScalar(size);
  for(let k=0;k<8;k++){
    const leaf=group(crown);
    leaf.rotation.y=k*2.4;
    const h=.55+.31*sin(k*7.9);
    belfryPart(leaf,gem,"vineLeaf",.45,h*.5,0,.32,1.4,.15).rotation.z=-Math.atan2(.95,h);
    belfryPart(leaf,gem,"vineBark",.96,h-.07,0,.19,.68,.09).rotation.z=-1.98;
  }
}
function courtRelics(c){
  const bone=relicMaterial("bone"),rust=belfryFinish("effigyOchre");
  // A broken rib cage under one manacle. The other chain hangs free.
  for(const [i,j] of [[-4,3],[-9,3],[-15,6],[-6,11],[4,12],[-7,20],[-13,24],[-4,30],[9,39]]){
    if(c.tile(i,j+1))continue;
    const q=c.tile(i,j),a=group(stat,q.x+.84,0,q.z-2.04);
    effigy(a,round,mortuary.blood,-.45,.02,.72,2.4,.12,1.3);
    for(let k=0;k<7;k++)
      effigy(a,round,mortuary.blood,-.28*k,.022,.84+.5*sin(k*4),.52-k*.05,.056,.38);
    for(const s of [-1,1]){
      for(let k=0;k<(s<0?6:3);k++)
        effigy(a,hoop,rust,s*.78,2.76-.25*k,.08,.23,.39,.91).rotation.y=k%2;
      sinew(a,bone,[0,.6,.1],[s*.42,.23,.67],.17);
      sinew(a,bone,[s*.42,.23,.67],[s*.54,.11,s>0?1.52:1.04],.13);
      for(let k=0;k<4;k++){
        const w=.43-.038*k;
        sinew(a,bone,[0,1.5-k*.19,0],[s*w,1.39-k*.19,.16],.098);
        sinew(a,bone,[s*w,1.39-k*.19,.16],[s*.13,1.27-k*.19,.32],.075);
      }
    }
    sinew(a,bone,[0,.43,0],[0,1.75,0],.17);
    sinew(a,bone,[.29,1.43,0],[.62,1.72,.18],.118);
    sinew(a,bone,[.62,1.72,.18],[.78,2.2,.08],.11);
    effigy(a,lichSkull,regalia[0],-.08,1.86,.19,.042).rotation.set(.27,.29,-.45);
  }
  for(const [i,j] of [[-12,5],[1,9],[6,9],[10,6],[13,12],[16,8],[-5,14],[0,19],[9,20],[4,27]]){
    const q=c.tile(i,j);
    for(const s of [-1,1]){
      const a=group(stat,q.x+s*2,0,q.z-1.92);
      for(let k=0;k<4;k++){
        const link=effigy(a,hoop,rust,0,.24+.53*k,0,.45,.82,2.22);
        link.rotation.y=.27+1.24*(k%2);
      }
      effigy(a,cone,rust,0,2.24,0,.46,.96,.46);
      effigy(a,round,mortuary.blood,0,2.6,0,.24,.31,.25);
      effigy(a,round,mortuary.blood,0,.04,0,.92,.13,1.32);
    }
  }
  for(const [i,j] of [[0,23],[-9,23],[-12,26],[-12,30],[-5,30],[-4,27],[9,27],[4,31],[4,36],[-4,36],[-8,39],[0,39],[0,42]]){
    const q=c.tile(i,j);
    for(const s of [-1,1]){
      const x=q.x+1.97*s,z=q.z-1.84;
      effigy(stat,round,belfryFinish("vineLeaf"),x,.02,z,1.6,.24,1.86);
      courtFern(stat,x,.12,z,.94+.33*cos(j+s));
      for(let k=0;k<3;k++)sinew(stat,belfryFinish("root"),[x,.16,z],[x-s*(k+.4)*.69,.06,z+.59*k],.21,true);
    }
  }
}
function courtBreach(q){
  goal=q;door=group(world,q.x,0,q.z-1);
  const a=group(door);
  // A sliver of night behind broken masonry. The branches, moon and
  // twisted runner vine sit on separate planes within the opening.
  for(let j=0;j<6;j++)
    box(a,[0x528586,0x31596c,0x263954,0x182548,0x141a34,0x12182e][j],0,j*.9+.29,-1.69,5.08,.91,.12,false);
  mesh(a,round,0xffefca,.28,3.02,-1.49,1.07,1.15,.092,false);
  for(let k=0;k<18;k++)
    mesh(a,gem,0xb7e6ea,1.86*sin(k*13),3.04+1.04*cos(k*8),-1.52,.086,.128,.04,false);
  for(const s of [-1,1]){
    for(let k=0;k<7;k++){
      const over=max(0,k-4);
      courtStone(a,k%3===0?1:0,s*(2.43-.29*over),.43+k*.86,-.55,1.19+.57*over,.87,2.04)
        .rotation.z=.055*sin(17*k+s);
    }
    for(let k=0;k<6;k++){
      const x=s*(1.72-.28*k),h=1.53+.67*cos(k*6.92+s);
      mesh(a,cone,0x0b2329,x,h*.5,-1.17,.98,h,.39,false);
    }
    for(let k=0;k<4;k++){
      const x=s*(1.68-.24*k);
      sinew(a,belfryFinish("vineBark"),[x,5.06,.53],[x+.15*s,2.94+.52*k,.48],.14,true);
    }
    // Palm silhouettes bend into the opening from the canopy below.
    const tree=group(a,1.47*s,.1,-.95);
    tree.rotation.z=s*.1;
    const h=s>0?1.83:2.75;
    mesh(tree,cone,0x071618,0,h*.53,0,.24,h*1.22,.21,false);
    for(let k=-2;k<=2;k++){
      const branch=group(tree,0,h,0);
      branch.rotation.z=k*.61;
      mesh(branch,gem,0x071618,.06,.36,0,.29,.88,.13,false);
      mesh(branch,gem,0x071618,.27,.68,0,.19,.61,.09,false).rotation.z=-.94;
    }
    courtFern(a,1.92*s,.2,.77,1.35);
    courtFern(a,2.16*s,4.49,.54,.87);
    courtFern(a,1.19*s,.07,-.63,.69);
  }
  courtStone(a,1,0,5.47,-.53,1.61,1.29,2.14).rotation.z=.19;
  for(let k=0;k<8;k++){
    const point=t=>[.46*sin(t*.71)-.09*t,.19+t*.202,1.44-t*.37];
    sinew(a,belfryFinish("vineBark"),point(k),point(k+1),.93-.084*k);
    if(k%2===0)courtFern(a,...point(k),.37);
  }
  batch(a);
  lightPool(q.x,2.4,q.z,0x89e3ff,18,8,false);
}
function buildCourt(){
  courtMaterials();
  const S=courtPitch, cells=new Map();
  const c=court={cells,wards:[],tile:(x,z)=>cells.get(x+","+z),traps:[],clock:0,jolt:0,failed:0,run:-1,passed:false};
  enthrone(c);
  function carve(i,j){
    if(c.tile(i,j))return;
    const x=i*S,z=-j*S,a=group(stat,x,0,z);
    const q={x,y:0,z,base:x,w:S,d:S,a,type:"court",i,j};
    cells.set(i+","+j,q);platforms.push(q);
    q.flagstone=courtStone(a,3,0,-.25,0,S,.5,S);
    q.flagstone.rotation.y=(abs(i+j)%4)*pi/2;
    // A thread in brass runs along the edges of the worn flagstones.
    for(const s of [-1,1]){
      if(!c.tile(i+s,j))courtStone(a,2,s*2.43,.012,0,.22,.025,S);
    }
  }
  function way(i,j,...points){
    carve(i,j);
    for(let k=0;k<points.length;k+=2){
      const x=points[k],y=points[k+1];
      if(i!==x && j!==y)throw Error("Diagonal gallery");
      while(i!==x || j!==y){i+=Math.sign(x-i);j+=Math.sign(y-j);carve(i,j);}
    }
  }
  // The split, the reliquary bypass, the long race under his hand and
  // the last set of interlocking dies. Coordinates increase northward.
  way(0,0,0,3,-5,3,-5,6,4,6,4,3,0,3);
  way(4,3,4,1,6,1,6,6,4,6);
  way(-2,6,-2,9,6,9,6,12,3,12,3,14,-5,14,-5,19,0,19,0,23);
  way(-2,9,-6,9,-6,11,1,11,1,9);
  way(-1,14,-1,16,-5,16);
  way(-5,17,-7,17,-7,20,-5,20,-5,19);
  way(0,19,3,19,3,21,0,21);
  // Marrow: descend behind the west arcade. The doubled-back path
  // passes below the locked return passage.
  way(-5,3,-9,3,-9,1,-12,1,-12,5,-10,5,-10,6,-5,6);
  way(-7,3,-7,1,-5,1);way(-12,3,-15,3,-15,6);
  way(-9,6,-9,8,-11,8);way(6,3,8,3,8,1);
  // Gall: the eastern stair curls around the second key.
  way(6,9,10,9,10,6,13,6,13,12,6,12);
  way(8,9,8,7);way(10,9,11,9,11,10);
  way(13,8,16,8,16,11,15,11);way(12,6,12,4,10,4);
  way(-6,11,-9,11,-9,14,-11,14);
  // Heart: a nave of parallel aisles, then the last gauntlet.
  way(0,23,-9,23,-9,26,-12,26,-12,30,-4,30,-4,27,4,27,4,36,-4,36,-4,39,0,39,0,42);
  way(-4,23,-4,25,-7,25,-7,23);
  way(-9,24,-13,24,-13,21,-11,21);
  way(-9,26,-9,28,-6,28);way(-12,28,-15,28,-15,32,-13,32);
  way(-5,30,-5,33,-2,33,-2,30,1,30);
  way(0,23,6,23,6,20,9,20,9,27,4,27);
  way(3,23,3,25,1,25);way(9,24,12,24,12,22);
  way(4,31,7,31,7,29,10,29);
  way(4,36,9,36,9,39,6,39);way(7,36,7,34);
  way(-1,36,-1,34,1,34);way(-4,36,-8,36,-8,39,-4,39);
  way(-6,39,-6,42,-3,42);
  courtWard(c,"Marrow",0xffe6ab,[-12,5],[-2,7],[-8,6],
    [[0,3,-1],[-5,3,-1],[-9,3,2],[-9,1,-1],[-12,1,0]]);
  courtWard(c,"Gall",0x84f2bb,[13,12],[3,13],[9,12],
    [[6,9,1],[10,9,2],[10,6,1],[13,6,0]]);
  courtWard(c,"Heart",0xff516c,[-12,30],[4,33],[-7,30],
    [[0,23,-1],[-9,23,0],[-9,26,-1],[-12,26,0]]);
  const seen=new Set();
  for(const q of cells.values())for(let x=q.i-1;x<=q.i+1;x++)for(let j=q.j-1;j<=q.j+1;j++){
    const key=x+","+j;
    if(c.tile(x,j)||seen.has(key))continue;
    seen.add(key);
    const a=group(stat,x*S,0,-j*S);
    // Keep a full-height collision boundary even where foreground
    // battlements are cut down for visibility.
    fixtures.push({x:x*S,z:-j*S,w:S,d:S,top:5,y:5,curtain:true});
    if(x===0 && j===43)continue; // Leave the opening behind the exit.
    const h=3.38+.35*cos(x*8+j*36);
    courtStone(a,0,0,h/2,0,S-.016,h,S-.016);
    courtStone(a,2,0,h+.14,0,S,.28,S);
    if((x-j)%3===0){
      courtStone(a,1,0,h+.32,0,2.6,.15,2.6);
      for(const s of [-1,1])effigy(a,cone,mortuary[2],1.67*s,h+.74,0,.64,1.34,.66);
    }
    if(c.tile(x,j-1)){
      for(const s of [-1,1])courtStone(a,2,2.13*s,h*.5,2.56,.31,h,.16);
      if((j+x)%2===0)courtStone(a,1,0,h*.51,2.56,2.28,2.21,.17);
    }
  }
  // North-south and east-west doors use the same local coordinates.
  // The fork shutters run half a cycle apart.
  const doorAt=(i,j,north,offset,period=3.16,kind="bite")=>courtTrap(c,i,j,north,kind,period,offset);
  const wheel=(i,j,north)=>courtTrap(c,i,j,north,"roller",0,.6*i+j);
  doorAt(0,2,true,.25,3.86);
  doorAt(-2,3,false,0,5,"lock");doorAt(2,3,false,2.5,5,"lock");
  wheel(-5,4,true);doorAt(-4,6,false,1.22);
  doorAt(4,5,true,1.17,3.74);wheel(6,3,true);wheel(2,6,false);
  doorAt(0,6,false,.34);doorAt(-2,8,true,.1,3.55);
  doorAt(-4,9,false,.27);wheel(-3,11,false);
  doorAt(-1,9,false,1.25,3.61);doorAt(0,9,false,.61,3.61);
  wheel(2,9,false);doorAt(4,9,false,.1,3.4);doorAt(5,9,false,2.89,3.4);
  wheel(6,11,true);doorAt(5,12,false,.3);
  wheel(1,14,false);wheel(-3,14,false);
  doorAt(-3,16,false,1.1);doorAt(-5,18,true,1.63,3.39);wheel(-7,19,true);
  wheel(-3,19,false);doorAt(-1,19,false,.53);
  doorAt(0,20,true,.22,4,"lock");doorAt(2,19,false,2.22,4,"lock");
  wheel(3,20,true);doorAt(0,22,true,2.8,3.05);
  doorAt(-6,3,false,.52);wheel(-10,1,false);doorAt(-12,4,true,.45,3.65);
  wheel(-15,5,true);wheel(-6,6,false);
  doorAt(9,9,false,.82);doorAt(11,6,false,.11);
  wheel(13,9,true);doorAt(13,11,true,.72,3.56);doorAt(16,10,true,.18);
  wheel(11,12,false);doorAt(-9,12,true,.8);
  doorAt(-2,23,false,.8);wheel(-6,23,false);doorAt(-5,25,false,2.38);
  wheel(-9,25,true);doorAt(-11,26,false,.48);wheel(-12,29,true);
  doorAt(-15,30,true,.19);doorAt(-9,30,false,1.58);wheel(-6,30,false);
  doorAt(-4,28,true,1.4);doorAt(2,27,false,1.15);
  wheel(2,23,false);doorAt(5,23,false,.17);wheel(9,22,true);doorAt(7,27,false,.94);
  doorAt(4,29,true,.12,3.55);doorAt(4,30,true,3.18,3.55);wheel(4,32,true);
  wheel(4,35,true);doorAt(2,36,false,.34);wheel(0,36,false);
  doorAt(-3,36,false,1.58);wheel(-4,38,true);doorAt(-2,39,false,.22);
  doorAt(0,40,true,.67,3.4);doorAt(0,41,true,.29,3.4);
  courtMachinery(c);
  const ram=c.ram=ironJaw(world,4.96);
  ram.rotation.y=-pi/2;
  for(const [x,j] of [[0,0],[0,3],[-2,6],[1,9],[3,12],[-5,16],[0,19],[-9,1],[10,6],[0,23],[-9,26],[-4,30],[4,27],[4,36],[-4,39]]){
    const q=c.tile(x,j);q.save=true;
    if(j)pickup(q,"heal",1.24,1.28).reserveAtFull=true;
    for(const s of [-1,1]){
      const v=group(stat,q.x+s*2.08,0,q.z-2.13);
      for(let i=0;i<3;i++){
        const h=.84-i*.17;
        cyl(v,0xc18951,i*.22,h/2,0,.155,h);
        mesh(v,gem,0xffbd54,i*.22,h+.16,0,.13,.36,.13,false);
      }
    }
    lightPool(q.x,1.64,q.z-1.6,0xff8726,12,6,false);
  }
  // Remnants of previous crossings. Embedded, non-interactive.
  for(const [i,j] of [[0,3],[-5,6],[4,6],[-6,11],[6,12],[-5,16],[-5,19],[3,21],[-12,3],[13,8],[-13,24],[-15,32],[9,27],[4,31],[-8,36]]){
    const bone=belfryFinish("fang");
    const q=c.tile(i,j);
    const a=group(stat,q.x-1.42,.09,q.z-1.49);
    a.rotation.y=1.2*sin(i*2+j*8);
    effigy(a,round,mortuary.blood,0,-.082,.39,1.76,.11,2.06);
    for(let k=-1;k<=1;k++){
      sinew(a,bone,[k*.36,0,.52],[k*.16+.32,.1,1.24+.16*k],.104);
      sinew(a,bone,[k*.14,0,.34],[k*.46,.1,.51],.11);
    }
    const skull=effigy(a,round,mortuary[1],0,.23,0,.66,.58,.54);
    skull.rotation.x=-.59;
  }
  for(const [x,j] of [[6,1],[-6,11],[-1,16],[-7,20],[3,21],[-15,6],[-11,8],[15,11],[-11,14],[-11,21],[-13,32],[1,30],[9,20],[10,29],[-3,42]])pickup(c.tile(x,j),"diamond");
  for(const [x,j] of [[0,1],[-3,3],[3,3],[-5,5],[1,6],[-8,3],[-12,2],[-10,6],[3,9],[6,10],[8,9],[13,7],[12,12],[2,14],[0,14],[-2,14],[-4,14],[-5,17],[-2,19],[0,21],[-3,23],[-8,23],[-12,27],[-10,30],[-5,30],[-3,27],[1,27],[4,28],[4,34],[1,36],[-4,37],[0,39]])
    pickup(c.tile(x,j));
  // Shallow gilded chevrons at turns. These never enter the collision mesh.
  for(const [x,j,r] of [[4,3,0],[-10,6,1],[10,12,-1],[-8,30,1],[-4,30,2],[-4,27,1],[4,27,0],[4,36,-1],[-4,36,0],[-4,39,1],[0,39,0],[-2,6,0],[-2,9,1],[1,9,1],[6,12,-1],[3,12,0],[3,14,-1],[-5,14,0],[-5,16,0],[-5,19,1],[0,19,0],[0,21,0]]){
    const a=group(stat,x*S,.046,-j*S);a.rotation.y=-r*pi/2;
    for(const s of [-1,1])box(a,0xda9949,s*.36,0,0,.137,.04,1.26,false).rotation.y=s*.69;
  }
  courtRelics(c);
  courtBreach(c.tile(0,42));pitY=-7;pitKind=0;
  sun.color.setHex(0xc3caec);sun.intensity=1.35;
  rim.color.setHex(0xf53c1a);rim.intensity=2.41;
  vaultLight.color.setHex(0x9b9aba);vaultLight.groundColor.setHex(0x53304a);vaultLight.intensity=.7;
  torch.color.setHex(0xffaf63);scene.fog.color.setHex(0x100c16);
  return c.tile(0,0);
}
function courtImpact(power){
  court.jolt=max(court.jolt,power);
  strikeSound("iron",.44,power*.66);
  tone(81,22,.36,"triangle",.4*power);
}
function windCourt(dt){
  const c=court,S=courtPitch;
  c.clock+=dt;c.jolt=max(0,c.jolt-3.5*dt);
  for(const ward of c.wards){
    if(ward.taken)ward.rise=max(0,ward.rise-dt*1.6);
    for(const {a,wall,cell} of ward.doors){
      a.visible=ward.rise>0 && rangeXZ(cell)<20;
      a.position.y=-3.9*smooth(1-ward.rise);
      wall.top=ward.rise>0?6:-1;
    }
  }
  for(const h of c.traps){
    const r=rangeXZ(h.q);
    h.a.visible=r<19;
    h.a.scale.y=1-.96*smooth(clamp((p.z-h.q.z-9)/6,0,1));
    if(!h.axle){
      // The teeth on the camera side sink out of the sight line while
      // their floor rails continue to show the full crushing footprint.
      h.lips[1].scale.y=h.cross?1:1-.77*smooth(clamp((h.q.z-p.z+2.34)/2.9,0,1));
      h.lips[0].scale.y=h.cross?1:1-.77*smooth(clamp((h.q.z-p.z-2.6)/2.9,0,1));
    }
    if(h.axle){
      if(h.kind==="saw"){
        h.axle.position.set(0,.48,1.39*sin(h.offset+c.clock*2.05));
        h.axle.rotation.y=c.clock*8;continue;
      }
      h.axle.position.set(.66*sin(h.offset+c.clock*3.1),.54,0);
      h.axle.rotation.z=c.clock*4+h.offset;continue;
    }
    const phase=(c.clock+h.offset+.91)%h.period-.91,hold=h.kind==="lock"?h.period*.41:.54;
    const u=smooth(clamp((phase+.39)/.39,0,1))*smooth(clamp((hold+.63-phase)/.63,0,1));
    const warn=phase<0 && phase>-.89;
    if(dt && r<13){
      const gain=1-r/15;
      if(warn && !h.warn)strikeSound("iron",1.46,gain*.48);
      if(h.phase<0 && phase>=0)courtImpact(gain);
    }
    h.u=u;h.phase=phase;h.warn=warn;
    h.tell.visible=warn;
    h.fill.visible=warn;h.fill.scale.z=clamp((phase+.89)/.65,.025,1);
    // A long piston on the fork doors sweeps most of the lane from
    // one side. Ordinary jaws meet at the centre.
    const span=3.13-2.24*u;
    h.shift=h.kind==="lock"?(h.cross?-1:1)*1.25*u:0;
    h.lips[0].position.z=h.shift-span;h.lips[1].position.z=h.shift+span;
  }
  // Start the westward piston only after the player rounds the corner.
  // A refuge to the north lets the player break out of the race early.
  if(!c.passed && c.run<0 && abs(p.z+14*S)<2.1 && p.x<3*S+.6 && p.x>2*S){
    c.run=0;knell(49,.85);courtImpact(.75);
  }
  if(c.run>=0)c.run+=dt;
  c.ram.position.set(3.82*S-10.36*max(0,c.run-.41),0,-14*S);
  if(c.run>=0 && c.ram.position.x<=-4.11*S && !c.passed){
    c.passed=true;courtImpact(1);
  }
  if(c.run>=0 && !c.passed && Math.floor(c.run*4)>Math.floor((c.run-dt)*4)){
    strikeSound("iron",.56+.03*cos(c.run*32),.25);c.jolt=max(c.jolt,.29);
  }
  c.ram.visible=c.run>=0 && !c.passed && rangeXZ(c.ram.position)<20;
}
function courtHit(oldX,oldZ){
  const c=court,S=courtPitch;
  if(c.ram.visible && abs(p.z+14*S)<2.76 && p.x>c.ram.position.x-1.23 && p.x<c.ram.position.x+4)return true;
  for(const h of c.traps){
    const dx=p.x-h.q.x,dz=p.z-h.q.z;
    const along=h.cross?dz:dx,lateral=h.cross?dx:dz;
    if(abs(lateral)>S/2+.1)continue;
    if(h.axle){
      if(h.kind==="saw"){
        if(p.y<.81 && hypot(along,lateral-h.axle.position.z)<1.24)hurt(1);
      }else if(p.y<1.17 && abs(along-h.axle.position.x)<.92)return true;
    }else if(abs(along)<2.12 && h.u>.02 && abs(lateral-h.shift)>2.01-2.24*h.u){
      const from=h.cross?oldZ-h.q.z:oldX-h.q.x;
      // Trying to enter a shut passage stops movement. Only players
      // already in the jaws when they close should lose a life.
      if(abs(from)>=2.12){
        if(h.cross){p.z=h.q.z+Math.sign(from)*2.121;vz=0;}
        else {p.x=h.q.x+Math.sign(from)*2.121;vx=0;}
        dash=0;
      }else return true;
    }
  }
  return false;
}
function courtHint(){
  if(court.failed)return "The stones drank.";
  if(court.run>=0&&!court.passed && abs(p.z+14*courtPitch)<2.9)return "← Run. Jump the rollers.";
  for(const h of court.plates)if(rangeXZ(h.q)<5)
    return h.darts?"Green plate · Keep moving":"Loose planks · Run or jump";
  if(p.z>-9)return "Cross after the jaws withdraw";
  for(const ward of court.wards){
    if(!ward.taken && ward.doors.some(d=>rangeXZ(d.cell)<7))
      return ward.name+" key · "+(ward.q.i<0?"Search west":"Search east");
  }
  if(abs(p.z+23*courtPitch)<3 && abs(p.x)<4 && !court.wards[2].taken)return "Three red stones · Seek the heart";
  if(abs(p.z+3*courtPitch)<3&&abs(p.x)<4&&!court.wards[0].taken)return "Follow the ivory stones";
  if(court.wards[1].taken && p.z<-59 && p.z>-68 && abs(p.x-3*courtPitch)<4)return "Take the next left at speed";
  return "";
}
function courtCamera(){
  const c=court,t=c.clock,thin=clamp((1-camera.aspect)/.55,0,1);
  const reach=clamp(-p.z/214,0,1);
  const approach=smooth(reach);
  const yaw=Math.atan2(p.x,358+p.z);
  const pitch=.317+.025*thin;
  const swing=calmCamera?0:smooth(clamp(1-t/3,0,1))*2;
  const d=15.8+3.1*thin+swing;
  const h=d*Math.tan(pitch+.349+.03*thin);
  const tremor=calmCamera?0:c.jolt*.125;
  camera.position.set(p.x+c.lead+tremor*cos(112*t),h+tremor*sin(126*t),p.z+d+c.ahead);
  camera.rotation.set(-pitch,0,0,"YXZ");
  // A low-angle lens through the far arcade. Compose its view with the
  // inverse of the high shot so both renderers share a single depth pass.
  // Never tilt the king or move him along with the player.
  const eye=c.lowEye;
  eye.position.set(p.x,1.35+p.y*.5,p.z);
  eye.rotation.set(-.043+.065*reach,yaw*(.63+.32*thin),0,"YXZ");
  eye.updateMatrixWorld();camera.updateMatrixWorld();
  const zoom=(1.34-.676*reach)*(1+.176*thin);
  c.nave.matrix.copy(camera.matrixWorld)
    .multiply(c.optics.makeScale(zoom,zoom,1))
    .multiply(c.optics.copy(eye.matrixWorld).invert());
  c.nave.matrixWorldNeedsUpdate=true;
  const wake=smooth(clamp((t%17-10)/3,0,1))*smooth(clamp((17-t%17)/4,0,1));
  c.body.rotation.x=.015*sin(.78*t)+.044*wake+.025*approach;
  c.neck.rotation.set(-.062+.046*sin(t*.4)+wake*.073,-.17+.12*sin(t*.26),-.085+.046*cos(.47*t));
  c.jaw.rotation.x=.056+.072*sin(t*.92)+wake*.34;
  c.hands[1].rotation.x=.12+.21*sin(.89*t)+wake*.28;
  c.hands[0].rotation.z=.15*cos(.82*t);
}
function courtScore(){
  if(!audio||muted)return;
  if(!score)newScore(0);
  const now=audio.currentTime,run=court.run>=0&&!court.passed;
  if(score.at<now)score.at=now+.018;
  // A funeral ground in groups of 3+3+2 against the unsynchronised
  // mechanism. The high voice enters after the second crossing.
  while(score.at<now+.116){
    const index=score.index++,at=score.at,k=index%16;
    const root=[32.7,34.65,32.7,30.87,32.7,38.89,34.65,30.87][(index>>4)%8];
    if(k===0)bronzeVoice(score,at,0,root/79,.26);
    if(orchestra){
      const voice=(i,hz,vol,len)=>soundNote(score,at,i,hz/tuning[i],vol,len);
      if(!k||k===8)voice(1,root,.31,4.2);
      if(k===3||k===11)voice(4,root*(k===3?3:2.99),.128,3.8);
      if(k===0||k===6||k===12||run && k%2===0)voice(16,root,run?.27:.16,.46);
      if(p.z<-39 && (k===5||k===9||k===15))
        voice(0,root*(k===9?4.24:k===5?4:3.56),.117,2.4);
      if(p.z<-87 && k===1)voice(21,root*6,.108,3.2);
    }
    score.at+=run?.153:.395;
  }
}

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
  "The Drowned Docks",
  "The Reliquary",
  "Rootfall · The Witchmire",
  "The Hollow Canopy",
  "The Tavern",
  "The Unseeing King",
  "The Court of Teeth",
];
const fights = [
  "Dame Vesper",
  "Ash the Unbound",
  "The Brine Maul",
  "The Cask Mother",
  "The Hollow Choir",
];
const gifts = [
  "Vesper’s Spur • +8% speed",
  "Ash’s Sash • +12% dash speed",
  "Brine Lens • faster strikes",
];
const pivot = group(scene);
pivot.add(hero.a);
const p = pivot.position;
function platform(x, y, z, w, d, type = "stone", finish = null) {
  let a = group(type === "move" || type === "bridge" ? world : stat, x, y, z),
    q = { x, y, z, w, d, type, a, base: x };
  platforms.push(q);
  q.bottom =
    type === "crypt"
      ? min(y - 4.7, -4.7)
      : y - (type === "stone" ? 3.14 : 1.02);
  let wood = type === "move" || type === "wood" || type === "bridge";
  box(a, wood ? oak : 0x242327, 0, -0.52, 0, w, 1, d);
  if (type === "crypt") {
    const drop = max(4.2, y + 4.2),
      courses = Math.ceil(drop / 4.2),
      rise = drop / courses;
    for (let k = 0; k < courses; k++)
      box(a, 0x28252a, 0, -0.5 - (k + 0.5) * rise, 0, w - 0.12, rise, d - 0.12);
    box(a, 0x988369, 0, -0.14, d / 2, 0.99 * w, 0.089, 0.055, false);
  } else if (!wood) {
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
  if(level===3 && wood)belfryPart(a,cube,"verde",0,-.31,0,w-.014,.12,d-.014);
  else box(a, wood ? gold : 0x817460, 0, -0.31, 0, w - 0.014, 0.12, d - 0.014);
  if (level === 0 || level === 13) {
    let cols = Math.ceil(w / 4.5),
      rows = Math.ceil(d / 4.5);
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++)
        box(
          a,
          timber,
          ((i + 0.5) / cols - 0.5) * w,
          -0.11,
          ((j + 0.5) / rows - 0.5) * d,
          w / cols - 0.012,
          0.22,
          d / rows - 0.012,
        );
    return q;
  }
  let surface = districts[level];
  if (!wood && surface >= 0) {
    let count = Math.max(1, Math.round(w / 4.4)),
      rows = Math.max(1, Math.round(d / 4.4));
    for (let i = 0; i < count; i++)
      for (let j = 0; j < rows; j++) {
        const mark =
          surface !== 0 ||
          (Math.round(x / 4.4) + Math.round(z / 4.4) + i + j) % 3 === 0;
        let c = finish ??
          (level === 2
            ? type === "crypt" && (Math.abs(x) > 6 || q.annex || z < -65)
              ? plank
              : vaultPaving
            : level === 7
              ? widowStar
            : mark
              ? paving[surface]
              : 0x797473);
        const slab = box(
          a,
          c,
          w * ((i + 0.5) / count - 0.5),
          -0.11,
          d * ((j + 0.5) / rows - 0.5),
          w / count - 0.026,
          0.22,
          d / rows - 0.026,
        );
        if (c !== plank)
          slab.rotation.y = ((i + j + Math.round(z / tile)) % 2) * pi;
      }
    return q;
  }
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
function pickup(q, kind = "coin", dx = 0, dz = 0, list = loot) {
  let a = group(world, q.x + dx, q.y + 0.85, q.z + dz);
  if (kind === "diamond") {
    // The prize reads from its crown, open table, sharp pavilion and flash.
    a.add(new T.Mesh(cutDiamond(), diamondPaint()));
    const flash = a.userData.flash = group(a, 0.39, 0.38, 0.28);
    flash.rotation.z = 0.20;
    mesh(flash, gem, 0xe9f9ff, 0, 0, 0, 0.032, 0.39, 0.03, false);
    mesh(flash, gem, 0x9fe5ff, 0, 0, 0.004, 0.26, 0.029, 0.03, false);
    flash.scale.setScalar(0.52);
  } else if (kind === "bonus") {
    cyl(a,crown,0,0,0,1.04,.14,1.04).rotation.x=pi/2;
    mesh(a,hoop,0xe9b657,0,0,0,1.15,1.15,.72,false);
    for(const k of [-1,0,1]){
      tip(a,0xffcf83,k*.26,.58,0,.24,k?.37:.64,false);
      mesh(a,gem,0xae1821,k*.26,k?.76:.9,0,.105,.17,.1,false);
    }
    mesh(a,gem,0xff471e,0,0,.11,.21,.39,.09,false);
  } else if (kind === "coin") {
    cyl(a, crown, 0, 0, 0, 0.71, 0.084, 0.71).rotation.x = pi / 2;
  } else if (kind === "wing") {
    mesh(a, hoop, 0xe4b879, 0, 0, 0, 0.66, 0.66, 1, false);
    mesh(a, gem, 0xffdb66, 0, 0, 0, 0.291, 0.72, 0.24, false);
    for (let side of [-1, 1])
      for (let i = 0; i < 4; i++)
        mesh(
          a,
          gem,
          i % 2 ? 0xa9d2d3 : 0xfff2d5,
          side * (0.43 + 0.06 * i),
          -0.15 + i * 0.126,
          0,
          0.133,
          0.45 + 0.12 * i,
          0.145,
          false,
        ).rotation.z = side * (-1.72 + 0.28 * i);
  } else if (kind === "heal") {
    relicPart(a, round, "cordial", 0, -0.092, 0, 0.77, 0.76, 0.76);
    relicPart(a, tube, "rag", 0, 0.34, 0, 0.23, 0.41, 0.23);
    for (const y of [0.22, 0.42, -0.37])
      relicPart(a, tube, "iron", 0, y, 0, 0.38, 0.078, 0.38);
    for (let side of [-1, 1]) {
      box(a, light, 0, -0.091, side * 0.389, 0.075, 0.344, 0.024, false);
      box(a, light, 0, -0.061, side * 0.389, 0.255, 0.075, 0.024, false);
    }
  } else if (kind === "gift") {
    mesh(a, gem, 0x7affff, 0, 0, 0, 0.66, 1.34, 0.66, false);
    for (let s of [-1, 1]) {
      mesh(a, hoop, gold, 0, 0, 0, 1.22, 1.48, 1).rotation.y = s * 0.75;
      for (let k = 0; k < 3; k++)
        mesh(
          a,
          gem,
          0xffdfa1,
          s * (0.57 + k * 0.123),
          0.26 - k * 0.19,
          0,
          0.21,
          0.78 - k * 0.11,
          0.14,
          false,
        ).rotation.z = -s * 0.85;
    }
  }
  const item = { a, q, kind, dx, dz };
  list.push(item);
  return item;
}
function twirlPickup(l,b) {
  l.a.rotation.y = time * 2.6;
  if (
    l.kind === "wing" ||
    l.kind === "coin" ||
    l.kind === "heal" ||
    l.kind === "key" ||
    l.kind === "tab"
  )
    l.a.rotation.y =
      (l.kind === "coin" ? 1.17 : 0.72) * sin(time * 2.52 + b.z);
  if(l.ward)l.a.rotation.y=.4*sin(time*1.83+b.z);
  if (l.kind === "bonus") l.a.rotation.y=.78*sin(time*2.7);
  if (l.kind === "coin") l.a.rotation.x = -0.36 + 0.14 * sin(time * 3 + b.x);
  if (l.kind === "diamond") {
    l.a.rotation.x = 0.18 * sin(time * 3);
    const flash = l.a.userData.flash;
    if (flash) {
      const flare = max(0, sin(time * 3.75 + b.z)) ** 7;
      flash.visible = flare > 0.12;
      flash.scale.setScalar(0.43 + flare * 0.71);
    }
  }
}
function awardPickup(l,b) {
  if(l.kind==="bonus"){
    const prize=l.bonus;
    prize.found=true;
    try { localStorage.setItem(prize.key,"1"); } catch {}
    ring(b,0xffbf55,1.8);
    knell(261.63);
    say("Bonus coin • "+names[prize.level]+" unlocked in Casual");
    return;
  }
  if (l.kind === "lantern") {
    l.a.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
    });
    lantern = true;
    dc = 0;
    ring(b, 0xffbd56, 2);
    say("Lantern • Double jump to relight your dash");
    knell(330);
  } else if (l.kind === "wing") {
    jumps = min(jumps, 1);
    dc = 0;
    say("Wick’s wings • Dash and air jump restored");
    ring(b, 0xfff3bc, 1.21);
    tone(460, 1240, 0.32, "triangle", 0.09);
  } else if (l.kind === "tab") {
    world.remove(l.ring);
    tabs |= 1 << l.id;
    goldCount += 150;
    story(lastWords[l.id]);
    say(debtors[l.id] + " • " + countTabs() + " / 3");
    knell([146.83, 220, 293.66][l.id]);
  } else if (l.kind === "key") {
    if(l.ward){
      l.a.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
      l.ward.taken=true;
      l.ward.marks.visible=false;
      ring(b,l.ward.color,1.48);
      knell([110,146.83,220][court.wards.indexOf(l.ward)],.82);
      say(l.ward.name+" key · "+(l.q.i<0?"Return east →":"← Return west"));
    }else say("Brass key • Seal released");
  } else if (l.kind === "glaive") {
    l.a.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
    });
    glaive = true;
    hammer = neck = false;
    say("Grave Glaive • Thrust, sweep, spin");
  } else if (l.kind === "hammer") {
    glaive = false;
    hammer = true;
    neck = false;
    say("Ice Hammer • Frost on impact");
  } else if (l.kind === "gift") {
    health = min(12, health + 4);
    say(gifts[relics++] + " • +4 HP");
  } else if (l.kind === "vault") {
    health = 13;
    say("Reliquary stolen • Run for the Tavern!");
  } else if (l.kind === "heal") {
    health = min(level > 10 ? 13 : 12, health + 2);
    say("Blood cordial • +2 HP");
  } else if (l.kind === "neck") {
    glaive = false;
    neck = true;
    hammer = false;
    say("Ghostraffe • Mind the low ceilings.");
  } else goldCount += (l.kind === "diamond" ? 500 : 10) * mult();
  hud();
  if (l.kind === "diamond" || l.kind === "gift") {
    ring(b, 0x82eafc, 1.23);
    knell(523.25);
  } else if (l.kind === "heal") tone(270, 780, 0.31, "sine", 0.11);
  else if (l.kind === "coin") {
    ring(b, light, 0.4);
    strikeSound("silver", l.q.bell ? 0.76 : 0.91 + 0.036 * ((goldCount / 10) % 5), l.q.bell ? 0.053 : 0.095);
  } else tone(1250, 1190, 0.24, "sine", 0.032);
}
function ashKnight(e, rig) {
  const a = e.a;
  rig.a.scale.set(1.86, 1.68, 1.65);
  rig.blade.clear();
  const face = group(rig.head, 0, 0.065, 0.33);
  relicPart(face, round, "iron", 0, 0.004, 0.013, 0.60, 0.51, 0.24);
  relicPart(face, gem, "iron", 0, -0.14, 0.067, 0.43, 0.52, 0.23);
  relicPart(face, gem, "iron", 0, -0.032, 0.17, 0.12, 0.39, 0.075);
  for (const l of rig.limbs) {
    const plate = relicPart(l.shoulder, round, "iron", l.s * 0.061, 0.02, 0.017, 0.63, 0.39, 0.62);
    plate.rotation.z = l.s * 0.25;
  }
  for (const x of [-0.121, 0.121]) {
    box(face, ink, x, 0.035, 0.116, 0.164, 0.048, 0.024, false).rotation.z = -x * 1.7;
    box(face, 0xb75027, x, 0.036, 0.131, 0.097, 0.019, 0.012, false).rotation.z = -x * 1.7;
    relicPart(rig.head, cone, "iron", x * 1.79, 0.31, -0.03, 0.18, 0.56, 0.21).rotation.z = -x * 2.2;
  }
  relicPart(rig.body, cube, "iron", 0, 0.39, -0.245, 0.64, 0.7, 0.16);
  // A burnt, split reliquary on the back reads as the open seam.
  for (let j=-2; j<=2; j++)
    box(rig.body, j === 0 ? 0xc36a43 : 0x8d4932, j * 0.039, 0.35 + j * 0.09,
      -0.334, 0.055, 0.16, 0.016, false).rotation.z = 0.33 - j * 0.16;
  const shield = e.shield = group(a, -0.11, 1.51, 0.88);
  shield.name = "Ash's burnt shield";
  const shape = new T.Shape();
  shape.moveTo(-0.88, 0.82);
  for (const [x,y] of [[-0.58,1.05],[0.68,1.02],[0.85,0.70],[0.69,0.61],[0.81,0.51],
    [0.68,-0.45],[0.10,-1.16],[-0.58,-0.62],[-0.84,-0.25]]) shape.lineTo(x,y);
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {depth:0.135, bevelEnabled:false});
  grainUV(geo, geo.attributes.position.array, 0.87);
  relicPart(shield, geo, "iron", 0, 0, 0, 1, 1, 1);
  relicPart(shield, geo, "oak", 0, 0, 0.12, 0.82, 0.87, 0.37);
  for (const [x,y,z] of [[-0.61,0.72,0.13],[0.59,0.77,0.13],[-0.56,-0.38,0.13],[0.12,-0.83,0.16]])
    relicPart(shield, round, "iron", x,y,z,0.18,0.18,0.12);
  for (let i=0;i<3;i++)
    relicPart(shield, cube, "rag", -0.24 + i * 0.21, 0.24 - i * 0.2, 0.18, 0.42, 0.073, 0.021).rotation.z = 0.52;
  batch(shield);
  e.shieldCue = mesh(shield, gem, 0xffbb79, 0, 0.29, 0.21, 0.58, 0.38, 0.035, false);
  e.shieldCue.visible = false;
  e.spear = group(a, 1.02, 1.38, 0.16);
  relicPart(e.spear, tube, "oak", 0, 0, 0.7, 0.115, 3.95, 0.115).rotation.x = pi / 2;
  for (const z of [-0.95, -0.35, 1.76, 2.45])
    relicPart(e.spear, tube, "iron", 0, 0, z, 0.175, 0.19, 0.175).rotation.x = pi / 2;
  relicPart(e.spear, gem, "iron", 0, 0, 2.78, 0.30, 0.14, 1.14);
  mesh(e.spear, gem, 0xc18565, -0.10, 0.016, 2.92, 0.062, 0.068, 0.77);
  batch(e.spear);
  e.ash = "pursuit";
  e.timer = 1.1;
  e.maxAttack = 0;
  e.spent = false;
  e.cool = 0;
  e.recover = 0;
  e.total = e.hp = 46;
  place(0, e.q.y, e.q.z + e.q.d / 2 - 2.2, 3.2,
    "Ash never lowers the shield. Let him commit to a strike, then get behind him.");
}
// Vesper conducts the room. All four trap tracks are built once; only
// the two telegraphed racks rise in any cycle.
let dollCurl, vesperIrisDisc;
const vesperIrisMats=[];
function vesperIris(s){
  const k=s>0?1:0;
  if(vesperIrisMats[k])return vesperIrisMats[k];
  const n=32,pixels=new Uint8Array(n*n*4);
  const a=k?[167,36,49]:[36,106,92], b=k?[248,172,80]:[202,237,135];
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){
    const u=(x+.5)/16-1,v=(y+.5)/16-1,r=hypot(u,v), th=Math.atan2(v,u);
    const spiral=.5+.5*cos(th*(k?2:3)-r*24+sin(th*5)*.51);
    const rim=r>.82?.49:1, vein=spiral>.66?.92:spiral>.35?.44:.09;
    const pupil=abs(u+.15*v)<(.13+.10*(1-abs(v))) && abs(v)<.53;
    for(let j=0;j<3;j++)
      pixels[i+j]=pupil?7+j*3:(a[j]+(b[j]-a[j])*vein)*rim;
    pixels[i+3]=255;
  }
  const map=new T.DataTexture(pixels,n,n);
  map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;map.minFilter=T.NearestFilter;
  map.needsUpdate=true;
  const mat=new T.MeshBasicMaterial({map});mat.onBeforeCompile=radialFog;
  mat.userData.pixels=pixels;mat.userData.patina=false;
  return vesperIrisMats[k]=mat;
}
function vesperDoll(a, apparition=false) {
  const boxRoot=group(a,0,.24,0), head=group(boxRoot,0,1.66,0);
  boxRoot.name="Floating music box";head.name="Porcelain bobblehead";
  const shell=apparition ? group(boxRoot) : boxRoot;
  belfryPart(shell,cube,"cooper",0,.43,0,1.49,.86,1.26);
  for(const s of [-1,1]){
    if(!apparition)for(const z of [-.633,.633]){
      belfryPart(boxRoot,cube,"forge",s*.635,.42,z,.11,.84,.105);
      for(const y of [.13,.71])belfryPart(boxRoot,round,"verde",s*.634,y,z+s*.038,.099,.099,.080);
    }
    if(!apparition)belfryPart(shell,cube,"pall",s*.756,.45,0,.035,.43,.70);
    if(!apparition)belfryPart(shell,gem,"verde",s*.785,.45,0,.081,.37,.31);
  }
  for(const y of [.04,.801])belfryPart(shell,cube,"forge",0,y,0,1.54,.122,1.32);
  if(!apparition)belfryPart(shell,cube,"maw",0,.867,0,1.32,.095,1.065);
  const lid=group(boxRoot,0,.87,-.57);
  belfryPart(lid,cube,"cooper",0,.078,.57,1.56,.158,1.28);
  belfryPart(lid,cube,"verde",0,.11,.57,1.55,.064,.125);
  if(!apparition)for(const s of [-1,1])belfryPart(lid,tube,"forge",s*.475,0,0,.24,.14,.15).rotation.z=pi/2;
  belfryPart(shell,hoop,"verde",0,.52,.694,.57,.53,.78);
  const heart=mesh(boxRoot,gem,0xfcac5b,0,.52,.709,.158,.24,.121,false);
  const crank=group(boxRoot,.84,.48,-.093);
  if(!apparition){
    belfryPart(crank,cube,"forge",.12,.0,0,.24,.085,.081);
  belfryPart(crank,cube,"forge",.223,.139,0,.085,.278,.081);
  belfryPart(crank,tube,"grain",.324,.267,0,.11,.23,.112).rotation.z=pi/2;
  }
  if(!dollCurl){
    const pts=[];
    for(let i=0;i<=36;i++){
      const t=i/36,th=t*pi*8;
      pts.push(new T.Vector3(sin(th)*.247,t,cos(th)*.247));
    }
    dollCurl=new T.TubeGeometry(new T.CatmullRomCurve3(pts),36,.065,5,false);
  }
  const spring=belfryPart(boxRoot,dollCurl,"verde",0,.81,.033,1,.97,1);
  const face=belfryPart(head,round,"porcelain",0,.185,.073,1.15,1.28,.97);
  face.rotation.z=.09;
  belfryPart(head,round,"pall",0,.356,-.18,1.17,1.19,.78).rotation.z=-.19;
  // Off-centre grin with negative space, a broken tooth and cracked cheeks.
  belfryPart(head,round,"maw",.072,-.092,.492,.675,.365,.238).rotation.z=.15;
  ball(head,0x170e13,.077,-.071,.568,.538,.189,.119,false).rotation.z=.18;
  for(let i=0;i<6;i++)belfryPart(head,cone,"tooth",(i-2.1)*.077,-.018+(i-2)*.012,.629,
    .059,i===4?.131:.088,.069).rotation.z=pi+.12*sin(i*7);
  for(const s of [-1,1]){
    const x=s*.252,y=s>0?.377:.318;
    belfryPart(head,round,"forge",x,y,.499,.34,.349,.184).rotation.z=s*.40;
    belfryPart(head,round,"tooth",x+s*.021,y-.021,.592,.190,.230,.106);
    if(apparition)ball(head,s>0?0xc47755:0x89b586,x,y-.025,.645,.083,.132,.054,false);
    if(!apparition)for(let i=0;i<3;i++)
      belfryPart(head,cube,"pall",s*(.386+.022*i),y-.17-i*.064,.469,.021,.12,.028).rotation.z=s*(.57-i*.43);
    const cap=group(head,s*.359,.651,-.06);
    cap.rotation.z=-s*(s>0?1.12:.72);
    belfryPart(cap,cone,"pall",0,.37,0,.466,.82,.466);
    belfryPart(cap,round,"verde",0,.78,0,.21,.23,.211);
    if(!apparition)belfryPart(head,tube,"forge",s*.389,-.231,-.020,.115,.593,.103).rotation.z=-s*.46;
  }
  // Torn cheek lacing, clotted seams and a thread dangling from the hinge.
  if(!apparition)for(let i=0;i<5;i++){
    const y=.50-i*.117,x=-.32+i*.029,z=.503+.024*i;
    belfryPart(head,cube,"maw",x,y,z,.041,.134,.036).rotation.z=.22*sin(i*1.9)-.26;
    belfryPart(head,cube,"forge",x+.016,y-.032,z+.031,.098,.021,.029).rotation.z=-.42+.18*i;
  }
  if(!apparition)for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const rag=belfryPart(head,gem,"pall",s*(.461+.043*i),.225-i*.103,-.021-i*.083,
        .095,.64+i*.086,.104);
      rag.rotation.z=s*(.22+i*.21);
    }
    const leak=belfryPart(boxRoot,gem,"maw",s*.30,.683,.667,.124,.38,.034);
    leak.rotation.z=s*.16;
  }
  if(apparition)batch(shell);
  batch(head);batch(lid);batch(crank);
  const eyes=[];
  if(!apparition){
    vesperIrisDisc??=new T.CircleGeometry(1,16);
    for(const s of [-1,1]){
      const iris=new T.Mesh(vesperIrisDisc,vesperIris(s));
      iris.position.set(s*.252+s*.015,(s>0?.377:.318)-.022,.663);
      iris.scale.set(s>0?.093:.086,s>0?.105:.095,1);
      head.add(iris);eyes.push(iris);
    }
  }
  return {boxRoot,head,lid,spring,crank,heart,eyes};
}
function vesperDollPose(e,crouch,reach,spread,t) {
  const {boxRoot,head,lid,spring,crank,heart,eyes}=e.vesper.doll;
  const phase=e.vesper.phase;
  const lift=.86-.45*crouch+.18*spread+.07*sin(time*(phase===2?10:7));
  boxRoot.position.y=(phase===2?.85:.64)+.194*sin(time*4.6)-.47*crouch;
  boxRoot.rotation.z=.083*sin(time*5.2)+.18*spread*sin(t*pi);
  boxRoot.rotation.x=-.14*reach+.12*crouch;
  spring.scale.y=lift;
  head.position.set(.103*sin(time*6.4)*(1+.52*spread),.8+lift,.041+.155*reach);
  head.rotation.set(.24*reach-.17*crouch,.11*sin(time*4.1),.18*sin(time*6.7)-.16*spread);
  lid.rotation.x=-.65-.38*spread+.21*crouch;
  crank.rotation.x=time*(phase===2?6.6:4.7)+.62*reach;
  heart.visible=reach>.3 || e.vesper.state==="open";
  if(eyes.length && !calmCamera){
    eyes[0].rotation.z=.34*sin(time*1.83)+time*.59;
    eyes[1].rotation.z=-.42*sin(time*1.38)-time*.86;
  }
}
const frogSpan=5.20;
let frogForm=null, frogTime=0;
function makeFrogForm(){
  const a=group(pivot);
  a.name="Hexed runner";a.visible=false;
  belfryPart(a,round,"toad",0,.31,-.091,.80,.57,.88);
  belfryPart(a,round,"toad",0,.39,.286,.83,.44,.53);
  belfryPart(a,round,"maw",0,.249,.443,.62,.121,.23);
  for(const s of [-1,1]){
    belfryPart(a,round,"toad",s*.353,.17,-.193,.45,.316,.60).rotation.y=s*.37;
    belfryPart(a,round,"toad",s*.263,.603,.34,.307,.30,.32);
    belfryPart(a,round,"tooth",s*.270,.623,.464,.155,.137,.09);
    box(a,0x1e1219,s*.271,.62,.515,.105,.032,.018,false);
    for(let i=0;i<3;i++)belfryPart(a,gem,"maw",s*(.304+.078*i),.071,.297-i*.073,.11,.085,.265);
  }
  // The runner's red mantle is still caught around the frog's neck.
  belfryPart(a,hoop,"pall",0,.36,.078,.72,.68,.77).rotation.x=pi*.46;
  batch(a);return a;
}
function clearFrog(){
  frogTime=0;
  if(frogForm)frogForm.visible=false;
  hero.a.visible=true;
  if($("pad").dataset.frog==="yes")$("pad").dataset.frog="no";
}
function vesperHexPlayer(force=false){
  if(frogTime>0 || (!force && dash>0))return;
  frogTime=frogSpan;
  attack=attackQueue=heavyQueue=dash=dashWindow=roll=0;
  plunge=false;held=false;pending=focus=null;arc.visible=false;
  for(const edge of trail)edge.visible=false;
  ring(p,0xc0ad73,1.8);
  strikeSound("gurgle",.76,.36);
  noiseSweep(960,300,.25,.23);
}

// A roaming manifestation, not a second enemy. It never joins the combat
// registry and hands off to the real Vesper when the showroom is reached.
const stalkColors=[0xf1ad60,0x83dbc7], stalkKinds=["slow","compass"];
const stalkSpan=.84, stalkSpeed=[21.2,22.0];
function buildVesperStalk(){
  const a=group(world);
  a.name="Vesper above the Belfry";
  a.visible=false;
  const doll=vesperDoll(a,true);
  const shots=stalkColors.map((color,i)=>{
    const a=group(world);
    mesh(a,gem,i?0xc1ffeb:0xffe6af,0,0,.17,.22,.21,.64,false);
    mesh(a,gem,color,0,0,-.16,.33,.31,1.30,false);
    mesh(a,gem,i?0x447f74:0x9b593d,0,0,-.70,.23,.17,.79,false);
    for(const s of [-1,1])
      mesh(a,gem,color,s*.13,0,-.28,.052,.095,.65,false).rotation.y=s*.28;
    a.visible=false;
    const mark=group(world);
    mesh(mark,gem,color,0,0,0,.37,.31,.52,false);
    mesh(mark,hoop,color,0,0,0,.63,.63,.49,false).rotation.x=.64;
    mark.visible=false;
    return {a,mark};
  });
  const seed=Math.random()*4294967296>>>0;
  return {a,vesper:{doll,phase:2,state:"stalk"},shots,seed,spell:seed%2,
    done:false,detour:false,returning:false,glide:0,span:1,wind:0,cool:4.8,life:0,gain:0,
    from:new T.Vector3(),to:new T.Vector3(),eye:new T.Vector3(),
    aim:new T.Vector3(),end:new T.Vector3(),velocity:new T.Vector3()};
}
function stalkRand(h){
  h.seed=(Math.imul(h.seed,1664525)+1013904223)>>>0;
  return h.seed/4294967296;
}
function resetVesperStalk(){
  const h=belfryHall?.stalk;
  if(!h)return;
  h.a.visible=false;h.wind=h.life=h.glide=h.gain=0;
  h.cool=4.8;h.detour=h.returning=false;
  for(const s of h.shots)s.a.visible=s.mark.visible=false;
}
// Segment/AABB entry time, or 2 for no intersection. Narrowphase is only
// called for an aimed shot or one live bolt; there is no scene raycast.
function stalkBox(a,b,x,y,z,w,high,d){
  if(max(a.z,b.z)<z-d || min(a.z,b.z)>z+d ||
    max(a.x,b.x)<x-w || min(a.x,b.x)>x+w || min(a.y,b.y)>high || max(a.y,b.y)<y)return 2;
  let lo=0,hi=1,n=b.x-a.x;
  if(abs(n)>.00001){
    const t=(x-w-a.x)/n,u=(x+w-a.x)/n;
    lo=max(lo,min(t,u));hi=min(hi,max(t,u));
  }
  n=b.z-a.z;
  if(abs(n)>.00001){
    const t=(z-d-a.z)/n,u=(z+d-a.z)/n;
    lo=max(lo,min(t,u));hi=min(hi,max(t,u));
  }
  n=b.y-a.y;
  if(abs(n)>.00001){
    const t=(y-a.y)/n,u=(high-a.y)/n;
    lo=max(lo,min(t,u));hi=min(hi,max(t,u));
  }
  return lo<=hi?lo:2;
}
function stalkObstruction(a,b){
  let t=2;
  for(const w of fixtures)
    t=min(t,stalkBox(a,b,w.x,w.bottom??-8,w.z,w.w*.5,w.top,w.d*.5));
  for(const w of blocks)
    t=min(t,stalkBox(a,b,w.x,-8,w.z,w.w*.5,w.seal?w.a.position.y+4.245:w.y,w.d*.5));
  for(const q of platforms){
    if(q.belfrySlab?.down || q.net || !q.w || q.y<=min(a.y,b.y))continue;
    t=min(t,stalkBox(a,b,q.x,q.bottom??q.y-3.14,q.z,q.w*.5,q.y,q.d*.5));
  }
  return t;
}
function stalkWaypoint(h,relocate,wide=false){
  const front=belfryHall.stage.z+belfryHall.stage.d*.5;
  h.from.copy(h.a.position);
  h.returning=h.detour && !wide && !relocate;
  h.detour=wide;
  if(wide){
    const s=stalkRand(h)<.5?-1:1;
    h.to.set(p.x+s*(6.5+stalkRand(h)*4.7),p.y+4.0+stalkRand(h)*2.1,
      max(front+.85,p.z-17.5-stalkRand(h)*6));
    h.glide=0;h.span=2.2+stalkRand(h)*.8;
    return;
  }
  h.aim.set(p.x,p.y+1.16,p.z);
  // Stay ahead in the default mobile frame; weave to either flank of the
  // current route, and use the same height band on the optional high spire.
  for(let i=0;i<6;i++){
    const side=stalkRand(h)<.5?-1:1;
    const x=p.x+side*(.65+stalkRand(h)*1.95);
    const y=p.y+1.05+stalkRand(h)*1.31;
    const z=max(front+.70,p.z-4.9-stalkRand(h)*4.9);
    h.to.set(x,y+1.32,z);
    if(stalkObstruction(h.to,h.aim)>1)break;
  }
  h.to.y-=1.32;
  if(relocate){h.from.copy(h.to);h.from.x+=(h.to.x>p.x?1:-1)*.38;h.from.y+=.59;h.gain=0;}
  h.glide=0;h.span=1.48+stalkRand(h)*1.43;
}
function stalkLaunch(h){
  const {a,mark}=h.shots[h.spell];
  mark.visible=false;
  a.position.copy(h.eye);
  h.velocity.copy(h.aim).sub(h.eye).normalize();
  a.lookAt(h.aim);
  h.velocity.multiplyScalar(stalkSpeed[h.spell]);
  a.visible=true;h.live=h.spell;h.life=1.34;
  h.spell=1-h.spell;
  h.cool=7.8+stalkRand(h)*4.0;
  strikeSound("iron",h.live?1.12:.76,.20);
  noiseSweep(h.live?1690:970,250,.19,.16);
}
function stalkBoltStep(h,dt){
  if(!h.life)return;
  const {a}=h.shots[h.live], from=a.position, to=h.end.copy(from).addScaledVector(h.velocity,dt);
  const hit=stalkBox(from,to,p.x,p.y+.13,p.z,.49,p.y+1.26,.49);
  const wall=stalkObstruction(from,to);
  const t=min(hit,wall);
  if(t<=1){
    from.lerp(to,t);
    if(hit<wall && dash<=0 && !vesperCurse.time){
      const kind=stalkKinds[h.live];
      applyVesperCurse(kind,h.live?(stalkRand(h)<.5?-.55:.55):0,h.live?2.45:2.85);
    } else bossWake(from,"circle",stalkColors[h.live],.66);
    h.life=0;a.visible=false;
  } else {
    from.copy(to);h.life=max(0,h.life-dt);a.visible=h.life>0;
  }
}
function vesperStalkStep(dt){
  const h=belfryHall?.stalk;
  if(!h || h.done)return;
  const stage=belfryHall.stage;
  if(inside(stage,p.x,p.z,.12) || p.z<stage.z){
    if(vesperCurse.time)clearVesperCurse();
    resetVesperStalk();h.done=true;return;
  }
  if(mode!=="play")return;
  stalkBoltStep(h,dt);
  h.cool-=dt;
  const {a,eye}=h;
  if(h.wind>0){
    const mark=h.shots[h.spell].mark;
    if(h.wind>stalkSpan-.29)h.aim.set(p.x,p.y+.72,p.z);
    const charge=clamp(1-h.wind/stalkSpan,0,1);
    mark.position.copy(eye);
    mark.rotation.z=time*3.1;mark.scale.setScalar(.52+.70*charge);
    a.rotation.y=Math.atan2(h.aim.x-a.position.x,h.aim.z-a.position.z);
    vesperDollPose(h,0,.76,charge,.37);
    h.wind=max(0,h.wind-dt);
    if(!h.wind){
      if(gap(a.position)<3.05 || gap(a.position)>13.9 || stalkObstruction(eye,h.aim)<=1){
        mark.visible=false;h.cool=2.15;
      } else stalkLaunch(h);
    }
    return;
  }
  const away=h.detour || h.returning;
  const relocate=!a.visible || gap(a.position)>(away?31:16.8) ||
    a.position.z>p.z+1.7 || abs(a.position.y-p.y)>(away?12:7);
  if(relocate)stalkWaypoint(h,true);
  else if(h.glide>=h.span){
    const wide=!h.detour && h.cool>2.8 && h.cool<7.7 &&
      p.z-belfryHall.stage.z-belfryHall.stage.d*.5>23 && stalkRand(h)<.34;
    stalkWaypoint(h,false,wide);
  }
  h.glide=min(h.span,h.glide+dt);
  h.gain=min(1,h.gain+dt*2.7);
  const t=h.glide/h.span,f=t*t*(3-2*t);
  a.position.copy(h.from).lerp(h.to,f);
  a.position.y+=sin(t*pi)*.68;
  a.scale.setScalar(.88*(.34+h.gain*.66));
  const yaw=Math.atan2(p.x-a.position.x,p.z-a.position.z);
  const turn=yaw-a.rotation.y;
  a.rotation.y+=Math.atan2(sin(turn),cos(turn))*min(1,dt*6.2);
  a.visible=true;
  vesperDollPose(h,.06,.12,.32,t);
  const dist=gap(a.position);
  if(h.detour || h.returning || h.cool>0 || h.life || dist<4.6 || dist>11.8 || !floor || floor.w<2.8 ||
    floor.belfrySlab || !inside(floor,p.x,p.z,.05))return;
  eye.set(a.position.x+sin(yaw)*.50,a.position.y+1.56,a.position.z+cos(yaw)*.50);
  h.aim.set(p.x,p.y+.72,p.z);
  if(stalkObstruction(eye,h.aim)<=1){h.cool=.48;return;}
  h.wind=stalkSpan;
  const mark=h.shots[h.spell].mark;
  mark.position.copy(eye);mark.scale.setScalar(.52);mark.visible=true;
  strikeSound("jack",h.spell?.96:.61,.22);
  noiseSweep(h.spell?530:230,h.spell?1130:610,.52,.13);
}
function stalkHint(){
  const h=belfryHall?.stalk;
  if(!h || h.done)return "";
  if(vesperCurse.kind==="slow")return "LEAD FEET · Slowed";
  if(vesperCurse.kind==="compass")return "CROOKED COMPASS · "+(vesperCurse.turn>0?"↻":"↺");
  return h.wind>0 ? (h.spell?"Vesper · Compass bolt":"Vesper · Slow bolt") : "";
}

function vesperTrack(q, axis, offset) {
  const x = axis === "x" ? q.x + offset : q.x;
  const z = axis === "z" ? q.z + offset : q.z;
  const a = group(stat,x,q.y,z);
  if(axis==="x")a.rotation.y=pi/2;
  const length=(axis==="x"?q.d:q.w)-1.20;
  const rack=group(world,x,q.y-.19,z), warning=group(world,x,q.y,z);
  rack.rotation.y=warning.rotation.y=a.rotation.y;
  belfryHardware(a,0,.026,0,length,.051,.98);
  for(const s of [-1,1]){
    belfryPart(a,cube,"verde",0,.055,s*.53,length,.055,.079);
    for(let i=0;i<11;i++){
      const along=(i-5)*length/11.8;
      belfryHardware(a,along,.061,0,.111,.075,.94);
      const fang=belfryPart(rack,cone,"fang",along+s*.16,.39,s*.26,.31,1.08,.30);
      fang.rotation.z=s*.21;
      if(i%2===0)box(warning,s>0?0xe3894e:0xffb066,along,.099,s*.445,.84,.042,.105,false);
    }
  }
  batch(rack);batch(warning);
  rack.visible=warning.visible=false;
  return {axis,x,z,half:length*.5,rack,warning};
}
const vesperHealth=[44,76];
const vesperCurse={kind:"",time:0,turn:0};
const carillonAir={fog:0,light:0,alarm:0,stage:0,tint:new T.Color(),wash:new T.Color(),rgb:[9,6,10]};
const belfryPalette=[0x92ad99,0xc96a36,0xa7a466,0x8097aa];
const carillonMist={value:new T.Vector4(0,0,0,0)};
const carillonRed=new T.Color(0xd93625);
const carillonHues=[0x88a6bc,0x899c64,0xd18d54];
function clearVesperCurse(){
  vesperCurse.kind="";vesperCurse.time=vesperCurse.turn=0;
}
function vesperCurseCast(e,kind){
  const v=e.vesper,m=v.curseMarks[kind];
  vesperHexFocus(e,m);
  m.visible=true;v.curseKind=kind;
  vesperShift(v,"malice",kind==="slow"?.89:.96);
  noiseSweep(kind==="slow"?390:940,kind==="slow"?109:397,.45,.25);
}
function vesperCurseHit(e,kind){
  const turn=kind==="compass"?((e.vesper.cycle+e.vesper.phase)%4<2?1:-1)*.55:0;
  applyVesperCurse(kind,turn,kind==="slow"?3.8:3.3);
}
function applyVesperCurse(kind,turn,duration){
  vesperCurse.kind=kind;vesperCurse.time=duration;vesperCurse.turn=turn;
  ring(p,kind==="slow"?0xc58154:0x82b8ac,1.56);
  strikeSound("jack",kind==="slow"?.55:.92,.26);
}
const moveIntent={x:0,z:0};
function movementIntent(){
  const x=joyX+Number(keys.has("KeyD")||keys.has("ArrowRight"))-
    Number(keys.has("KeyA")||keys.has("ArrowLeft"));
  const z=joyZ+Number(keys.has("KeyS")||keys.has("ArrowDown"))-
    Number(keys.has("KeyW")||keys.has("ArrowUp"));
  if(tribunal){
    moveIntent.x=abs(x)>.16?clamp(x*1.24,-1,1):0;moveIntent.z=0;
    return moveIntent;
  }
  const a=vesperCurse.turn;
  moveIntent.x=a?x*cos(a)-z*sin(a):x;
  moveIntent.z=a?x*sin(a)+z*cos(a):z;
  return moveIntent;
}
function carillonLightingStep(dt){
  const air=carillonAir;
  const e=level===3 && enemies.find(e=>e.vesper);
  if(!e && !air.fog && !air.light && !air.alarm && !air.stage)return;
  const v=e?.vesper;
  const inRoom=!!(v && inside(vesperZone(e),p.x,p.z,.12));
  const live=inRoom && e.hp>0 && !["idle","awaitReprise","curtain"].includes(v.state);
  air.stage+=(Number(live)-air.stage)*min(1,dt*2.7);
  if(air.stage<.004)air.stage=0;
  const mist=inRoom && v.phase===2 && e.hp>0 && e.hp<=e.total*.5;
  if(mist){
    if(v.alarmAt==null)v.alarmAt=time;
    if(v.lightingAt==null)v.lightingAt=time+3.1;
    if(time>=v.lightingAt){
      // Local PRNG; changing light must not change the traps or drops.
      let h=v.hueSeed=(Math.imul(v.hueSeed??(Math.random()*0x100000000),1664525)+1013904223)>>>0;
      let pick=(h>>>12)%carillonHues.length;
      if(pick===v.lastHue)pick=(pick+1)%carillonHues.length;
      v.lastHue=pick;air.tint.setHex(carillonHues[pick]);
      v.hueUntil=time+1.85+((h>>>18)&31)*.016;
      v.lightingAt=time+7.8+((h>>>8)&31)*.094;
    }
  } else if(v){
    v.lightingAt=v.hueUntil=v.alarmAt=null;
  }
  // One slow emergency lamp, not a strobe. The fog persists between pulses.
  const beat=mist?(time-v.alarmAt)%4.4:4.4;
  air.alarm=calmCamera ? (mist?.54:0) :
    clamp(beat/.36,0,1)*clamp((2.72-beat)/.64,0,1);
  air.fog+=(Number(mist)-air.fog)*min(1,dt*2.35);
  air.light+=(Number(mist && time<(v.hueUntil??0))-air.light)*min(1,dt*4.1);
  if(air.fog<.004)air.fog=0;
  if(air.light<.004)air.light=0;else if(air.light>.987)air.light=1;
}
function carillonLight(){
  if(level!==3 || !belfryHall)return;
  const air=carillonAir,t=max(air.light,air.alarm*.87), cue=air.stage;
  const v=enemies.find(e=>e.vesper)?.vesper, beat=v?.cycle??0;
  const sweep=calmCamera ? 0 : .67*sin(time*.78+beat*2.14)+.23*sin(time*1.79+.41);
  const flicker=calmCamera ? .56 : .48+.26*sin(time*1.34+.31*sin(time*.68))+.20*sin(time*2.27);
  const lamp=air.wash.setHex(belfryPalette[beat%belfryPalette.length]);
  lamp.lerp(air.tint,air.light).lerp(carillonRed,air.alarm);
  const hue=lamp;
  // Restore normal authored lights on exit, after death and between holds.
  sun.color.setHex(dusk[3][0]).lerp(hue,max(t,.32*cue));
  rim.color.setHex(dusk[3][1]).lerp(hue,max(t,.63*cue));
  vaultLight.color.setHex(dusk[3][3]).lerp(hue,t);
  vaultLight.groundColor.setHex(0x4c262d).lerp(hue,t);
  torch.color.setHex(0xffab68).lerp(hue,t);
  sun.intensity=.78*(1-t)*(1-.19*cue);
  rim.intensity=1.05*(1-t)*(1-.22*cue);
  vaultLight.intensity=.63*(1-t)+.21*t;
  torch.intensity*=.66*(1-.64*t);
  torch.distance*=.90;
  glow.intensity*=.73;
  const swing=max(t,.76*cue);
  glow.color.lerp(hue,swing);
  if(swing>0){
    glow.position.set(glow.position.x+(p.x*.66+sweep*5.6-glow.position.x)*swing,
      glow.position.y+(p.y+4.15+flicker*.9-glow.position.y)*swing,
      glow.position.z+(p.z-2.6+sweep*2.3-glow.position.z)*swing);
    glow.distance+=(16.4-glow.distance)*swing;
    glow.intensity+=((22+15*flicker+10*air.alarm)-glow.intensity)*swing;
  }
}

function vesperRig(e) {
  const {q,a}=e;
  a.name="Vesper, the Bell Thief";
  a.position.z=q.z-3.85;
  e.homeZ=a.position.z;
  e.hp=e.total=vesperHealth[0];
  const doll=vesperDoll(a);
  const landing=windMesh(world,"circle",0xd78c5c);
  landing.scale.set(1.38,1,1.38);
  landing.visible=false;
  const aim=windMesh(world,"lane",0xbb7349);
  aim.visible=false;
  const makeTracks=(room,reach)=>[
    vesperTrack(room,"x",-reach),vesperTrack(room,"x",reach),
    vesperTrack(room,"z",-reach),vesperTrack(room,"z",reach)];
  const seals=(room,reach,front,back)=>[[-reach,-back],[reach,-back],[reach,front],[-reach,front],[0,-.4]]
    .map(([x,z])=>{
      const rune=group(stat,x,room.y+.013,room.z+z);
      belfryPart(rune,hoop,"verde",0,.014,0,1.91,1.91,.73).rotation.x=pi/2;
      belfryPart(rune,gem,"forge",0,.017,0,.49,.032,.63);
      return {x,z:room.z+z};
    });
  const third=belfryHall.reprise;
  const trackSets=[makeTracks(q,2.58),makeTracks(third,3.8)];
  const sealSets=[seals(q,6,4.0,5.25),seals(third,8.35,6.25,7.65)];
  for(const s of [-1,1]){
    const x=s*(third.w*.5+1.4),z=third.z+s*3.4;
    const ledge=carillonSupport(x,z);
    const rune=group(stat,x,ledge.y+.036,z);
    belfryPart(rune,hoop,"verde",0,0,0,1.50,1.50,.65).rotation.x=pi/2;
    sealSets[1].push({x,z,y:ledge.y});
  }
  const cue=mesh(world,gem,0xf5bd75,0,0,0,.30,.57,.30,false);
  cue.visible=false;
  // A cool wash keeps distant takeoff and landing points readable.
  lightPool(q.x,q.y+3.1,q.z-4.1,0xd5baa9,16.9,13.2);
  lightPool(q.x,q.y+3.3,q.z+3.8,0xc5a17e,13.55,11.3);
  pickup(q,"heal",6.55,5.45).reserveAtFull=true;
  // Off the centre lanes; neither chest auto-wakes or gates the next phase.
  placeBelfryMimic(q,-7.2,4.35);
  placeBelfryMimic(q,7.15,.85);
  place(0,q.y,q.z+q.d*.5+1.6,2.1,"Vesper’s stage · Parry the bolts. Jump the lit tracks.");
  const hex=windMesh(world,"circle",0xccaa79,true);
  hex.visible=false;
  const bells=Array.from({length:3},()=>vesperFallingBell(third));
  const curseMarks={slow:windMesh(world,"circle",0xcf9358),compass:windMesh(world,"circle",0x82b8ac)};
  for(const mark of Object.values(curseMarks))mark.visible=false;
  e.vesper={state:"idle",phase:1,timer:0,span:1,cycle:0,doll,landing,aim,
    press:carillonPress(),taughtHex:false,curseMarks,
    tracks:trackSets[0],trackSets,sigils:sealSets[0],sealSets,cue,hex,bells,bellFlight:0,
    used:null,target:null,decoy:null,armed:null,spent:false};
  frogForm=makeFrogForm();
}
function carillonPress(){
  const root=group(world),head=group(root), warning=group(root);
  root.name="Bloodwood ceiling press";
  const core=group(head);core.position.y=1.26;
  for(let i=0;i<5;i++){
    const plank=belfryPart(core,cube,"cooper",0,.215,(i-2)*.69,3.54,.43,.66);
    plank.rotation.z=.023*sin(i*7.7);
  }
  for(const s of [-1,1]){
    belfryPart(core,cube,"forge",s*1.41,.2,0,.24,.52,3.54);
    belfryPart(core,cube,"forge",0,.20,s*1.63,3.51,.49,.21);
    for(let i=-1;i<=1;i++)
      belfryPart(core,round,"verde",s*1.41,.513,i*1.15,.188,.107,.173);
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const len=1.16+.30*((i+2*j+9)%3)*.5;
    const fang=belfryPart(core,cone,"fang",i*1.16,-len*.51,j*1.09,.38,len,.36);
    fang.rotation.set(pi+.032*j,0,.049*i);
    belfryPart(core,cone,"pall",i*1.16+.025,-len*.464,j*1.09+.040,.185,len*.79,.179).rotation.x=pi;
  }
  for(let i=-2;i<=2;i++)
    belfryPart(core,cone,"fang",i*.66,-.28,1.56,.227,.96,.29).rotation.x=pi-.22;
  for(let i=-1;i<=1;i++)
    belfryPart(core,hoop,"verde",i*1.22,.76,0,.69,.78,.75).rotation.y=(i+1)*pi/5;
  for(const s of [-1,1]){
    box(warning,0xbf594b,0,.123,s*1.75,3.58,.024,.094,false);
    box(warning,0xbf594b,s*1.75,.123,0,.094,.024,3.58,false);
    for(const z of [-1.57,1.57])
      mesh(warning,gem,0xffb56e,s*1.57,.156,z,.29,.12,.29,false);
    box(warning,0xb75c50,0,.116,0,.115,.025,2.4,false).rotation.y=s*pi/4;
  }
  batch(head);batch(warning);root.visible=false;
  return {root,head,warning,t:-1,spent:false};
}
function carillonPressCast(e){
  const k=e.vesper.press,q=vesperZone(e);
  const x=clamp(p.x+clamp(vx*.114,-.64,.64),q.x-q.w*.5+1.79,q.x+q.w*.5-1.79);
  const z=clamp(p.z+clamp(vz*.114,-.64,.64),q.z-q.d*.5+1.79,q.z+q.d*.5-1.79);
  k.root.position.set(x,carillonSupport(x,z).y,z);
  k.root.visible=k.warning.visible=true;k.head.visible=false;
  k.head.position.y=10.4;k.t=0;k.spent=false;
  strikeSound("jack",.59,.23);
  noiseSweep(131,780,.61,.27);
}
function carillonPressStep(e,dt){
  const k=e.vesper.press;if(k.t<0)return;
  const before=k.t;k.t+=dt;
  const t=k.t;
  if(t<.78){
    k.head.position.y=10.4;
    k.warning.scale.y=1+.42*t/.78;
  } else if(t<1.12){
    k.head.visible=true;
    const f=clamp((t-.78)/.34,0,1);
    k.head.position.y=10.4*(1-f*f);
    if(before<.78)strikeSound("iron",.69,.30);
  } else if(t<1.37){
    k.head.visible=true;k.warning.visible=false;k.head.position.y=0;
    if(before<1.12){
      strikeSound("body",.51,.63);noiseSweep(394,55,.29,.31);
      bossWake(k.root.position,"circle",0x9b5b4b,2.45);
    }
  } else k.head.position.y=11.2*clamp((t-1.37)/.41,0,1);
  // A leap under the shadow is not cover. Hurt only under actual falling teeth,
  // and at most once per cast. Dashing out is still a valid escape.
  const h=k.root.position.y+k.head.position.y;
  if(t>=.98 && t<1.37 && !k.spent &&
    abs(p.x-k.root.position.x)<1.70 && abs(p.z-k.root.position.z)<1.70 &&
    p.y+.96>=h-.27 && p.y<h+1.61){
    k.spent=true;perfect();hurt(3);
  }
  if(t>=1.78){k.t=-1;k.root.visible=false;}
}

function vesperFallingBell(q){
  const root=group(world,0,q.y,0), a=group(root);
  const mark=windMesh(root,"circle",0xdf8653);
  mark.position.y=.117;mark.scale.set(1.43,1,1.43);
  const shape=tideProfile("y",[[0,0,0,.62,.62],[0,.12,0,.72,.72],[0,.29,0,.50,.50],
    [0,1.07,0,.33,.33],[0,1.19,0,.17,.17],[0,1.22,0,.015,.015]],10,.13);
  belfryPart(a,shape,"verde",0,0,0,1.65,1.32,1.65);
  belfryPart(a,tube,"forge",0,.14,0,2.13,.121,2.13);
  belfryPart(a,round,"forge",0,-.08,0,.48,.53,.49);
  belfryPart(a,hoop,"verde",0,1.64,0,.85,.67,.67);
  batch(a);root.visible=false;
  return {root,a,mark,hit:false,spent:false};
}
function vesperBellsStart(e){
  const v=e.vesper,q=vesperZone(e);
  const x=clamp(p.x+vx*.10,-q.w*.5+2.55,q.w*.5-2.55);
  const z=clamp(p.z+vz*.10,q.z-q.d*.5+2.55,q.z+q.d*.5-2.55);
  const line=v.cycle%2===0;
  for(let i=0;i<v.bells.length;i++){
    const bell=v.bells[i],offset=(i===0?0:i===1?1:-1)*3.40;
    const dx=line?offset:.42*offset,dz=line?.42*offset:offset;
    const tx=clamp(x+dx,-q.w*.5+1.50,q.w*.5-1.50),tz=clamp(z+dz,q.z-q.d*.5+1.50,q.z+q.d*.5-1.50);
    bell.root.position.set(tx,carillonSupport(tx,tz).y,tz);
    bell.a.position.y=7;bell.a.visible=false;bell.root.visible=bell.mark.visible=true;
    bell.spent=bell.hit=false;
    bell.delay=.76+i*.22;
  }
  v.bellFlight=.001;
  strikeSound("bellPlate",.45,.31);
}
function vesperBellsStep(e,dt){
  const v=e.vesper;if(!v.bellFlight)return;
  v.bellFlight+=dt;
  for(const bell of v.bells){
    const t=v.bellFlight-bell.delay,root=bell.root;
    if(t<-.32)continue;
    bell.a.visible=true;
    bell.a.position.y=t<0?7*(1-clamp(1+t/.32,0,1)**1.62):0;
    bell.a.rotation.z=t<0?.21*sin(t*7):.066*sin(t*28)*clamp(1-t/.32,0,1);
    if(t>=0 && !bell.spent){
      bell.spent=true;bell.mark.visible=false;
      bossWake(root.position,"circle",0xbf7753,1.73);
      strikeSound("bellPlate",.50,.38);
    }
    if(t>=0 && t<.24 && !bell.hit && abs(p.y-root.position.y)<1.18 && gap(root.position)<1.53){
      bell.hit=true;perfect();hurt(2);
    }
    if(t>.42)root.visible=false;
  }
  if(v.bellFlight>1.67)v.bellFlight=0;
}
function vesperHexFocus(e,mark=e.vesper.hex){
  const v=e.vesper,q=vesperZone(e);
  const x=clamp(p.x+vx*.10,q.x-q.w*.5+1.05,q.x+q.w*.5-1.05);
  const z=clamp(p.z+vz*.10,q.z-q.d*.5+1.05,q.z+q.d*.5-1.05);
  const deck=v.phase===2?carillonSupport(x,z):e.q;
  mark.position.set(x,deck.y+.142,z);
}
function vesperHex(e,intro=false){
  const v=e.vesper;
  vesperHexFocus(e);
  v.hex.scale.set(2.62,1,2.62);v.hex.visible=true;
  v.hexIntro=intro;
  vesperShift(v,"hex",intro?.88:v.phase===2?.90:1.04);
  noiseSweep(850,1880,.56,.27);
}
function vesperRaise(e){
  const v=e.vesper,h=belfryHall;
  vesperCleanup(e);
  clearFrog();clearVesperCurse();
  v.phase=2;v.fromX=e.a.position.x;v.fromZ=e.a.position.z;
  v.usesHex=false;v.cycle=0;
  h.lift.rising=true;
  e.hp=0;
  vesperShift(v,"curtain",1.58);
  strikeSound("bellPlate",.45,.58);
  noiseSweep(380,58,.75,.33);
  say("The wall rises • Follow the Bell Thief");
}
function vesperLiftStep(dt){
  const lift=belfryHall?.lift;
  if(!lift?.rising || lift.open)return;
  lift.progress=min(1,lift.progress+dt/1.26);
  const t=lift.progress;
  lift.a.position.y=11.4*t*t*(3-2*t);
  // Keep the entire opening blocked until the hanging teeth clear a jump.
  if(t===1){lift.open=true;lift.block.top=lift.block.y=-20;}
}

function vesperShift(v,state,span) {
  v.state=state;v.timer=v.span=span;
}
function vesperDark(v) {
  v.aim.visible=v.landing.visible=v.cue.visible=v.hex.visible=false;
  for(const mark of Object.values(v.curseMarks))mark.visible=false;
  for(const h of v.trackSets.flat()){h.warning.visible=h.rack.visible=false;h.rack.position.y=-.19;}
  for(const bell of v.bells)bell.root.visible=false;
  v.press.t=-1;v.press.root.visible=false;
  v.armed=null;v.bellFlight=0;
}
function vesperCleanup(e,dead=false) {
  const v=e.vesper;
  vesperDark(v);
  for(const list of [missiles,echoes])
    for(let i=list.length-1;i>=0;i--)
      if(list[i].source===e){world.remove(list[i].a);list.splice(i,1);}
  if(dead){
    clearFrog();clearVesperCurse();
    for(const mark of [v.aim,v.landing,v.hex,...Object.values(v.curseMarks),...v.bells.map(b=>b.mark)])mark.material.dispose();
    for(const o of [v.aim,v.landing,v.hex,v.cue,v.press.root,...Object.values(v.curseMarks),...v.bells.map(b=>b.root),
      ...v.trackSets.flat().flatMap(h=>[h.rack,h.warning])]){
      o.traverse(child=>{if(child.isInstancedMesh)child.dispose();});
      world.remove(o);
    }
  }
}
function vesperAim(e,span) {
  const v=e.vesper,b=e.a.position;
  const x=p.x-b.x+clamp(vx*.15,-.88,.88),z=p.z-b.z+clamp(vz*.15,-.88,.88);
  v.yaw=Math.atan2(x,z);
  e.a.rotation.y=v.yaw;
  v.pitch=clamp((p.y+.93-b.y-1.11)/max(1.5,hypot(x,z)),-.39,.51);
  v.aim.position.set(b.x,e.q.y+.123,b.z);
  v.aim.rotation.y=v.yaw;
  v.aim.scale.set(.38,1,clamp(hypot(x,z)+3,4,12.7));
  v.aim.visible=true;
  vesperShift(v,"aim",span);
  strikeSound("bellPlate",.79,.23);
}
function vesperVolley(e) {
  const v=e.vesper,b=e.a.position;
  const fan=v.phase===2?.23:.31;
  for(const offset of v.phase===2?[-fan*1.78,-fan,0,fan,fan*1.78]:[-fan,0,fan]){
    const yaw=v.yaw+offset, x=sin(yaw),z=cos(yaw),slope=offset?v.pitch*.42:v.pitch;
    const a=group(world,b.x+x*.53,b.y+1.15,b.z+z*.53);
    a.rotation.order="YXZ";a.rotation.y=yaw;a.rotation.x=-Math.atan(slope);
    belfryPart(a,gem,"verde",0,0,-.07,.20,.21,.77);
    mesh(a,gem,0xfa9b60,0,0,.19,.14,.15,.57,false);
    missiles.push({source:e,a,x,z,slope,life:1.55,speed:offset?(v.phase===2?11.2:10.4):12.45});
  }
  v.aim.visible=false;
  strikeSound("iron",1.24,.34);
  noiseSweep(1660,270,.23,.22);
}
function vesperLeap(e) {
  const v=e.vesper,b=e.a.position;
  const choices=v.sigils.filter(k=>k!==v.used && hypot(k.x-b.x,k.z-b.z)>4);
  // A distant choice, not always the furthest corner, prevents a fixed loop.
  let score=-Infinity,dst;
  for(const k of choices){
    if(k===v.decoy && choices.length>1)continue;
    const rank = min(9,hypot(k.x-p.x,k.z-p.z))+
      2.45*sin(k.x*1.35+(k.z-e.q.z)*.68+v.cycle*3.59);
    if(rank>score){score=rank;dst=k;}
  }
  v.target=v.used=dst??v.sigils.at(-1);
  v.decoy=null;
  v.fromX=b.x;v.fromY=b.y;v.fromZ=b.z;
  v.landing.position.set(v.target.x,(v.target.y??e.q.y)+.115,v.target.z);
  v.landing.visible=true;
  vesperShift(v,"leap",v.phase===2?.59:.70);
  strikeSound("iron",.61,.26);
}
function vesperArm(e,echo=false) {
  const v=e.vesper, same=v.cycle%2===1;
  const axis=(echo?!same:same)?"x":"z", side=(v.cycle%4<2?1:-1);
  const near=axis==="x"?p.x:p.z-e.q.z;
  const polarity=abs(near)>1.05?Math.sign(near):side;
  v.armed=v.tracks.find(h=>h.axis===axis && Math.sign(axis==="x"?h.x:h.z-e.q.z)===polarity);
  v.armed.warning.visible=true;
  v.armed.warning.scale.y=1;
  vesperShift(v,echo?"echo":"arm",echo?.61:v.phase===2?.72:.87);
  v.echo=echo;
  strikeSound("bellPlate",echo?.67:.55,.31);
}
function vesperTrapHit(e) {
  const v=e.vesper,h=v.armed;
  const x=p.x-h.x,z=p.z-h.z;
  if(v.spent || abs(h.axis==="x"?x:z)>.64 || abs(h.axis==="x"?z:x)>h.half ||
    p.y>e.q.y+1.00 || p.y<e.q.y-.22)return;
  v.spent=true;
  perfect();hurt(2);
}
function vesperDodge(e){
  const v=e.vesper,b=e.a.position,q=e.q;
  const angle=Math.atan2(p.x-b.x,p.z-b.z);
  const s=v.cycle%2?1:-1;
  let x=clamp(b.x+cos(angle)*s*3.65,-q.w*.5+1.06,q.w*.5-1.06);
  let z=clamp(b.z-sin(angle)*s*3.65,q.z-q.d*.5+1.06,q.z+q.d*.5-1.06);
  if(hypot(x-b.x,z-b.z)<1.4){
    x=clamp(b.x-cos(angle)*s*3.65,-q.w*.5+1.06,q.w*.5-1.06);
    z=clamp(b.z+sin(angle)*s*3.65,q.z-q.d*.5+1.06,q.z+q.d*.5-1.06);
  }
  v.fromX=b.x;v.fromY=b.y;v.fromZ=b.z;
  v.slip={x,y:q.y,z};
  vesperShift(v,"dodge",v.phase===2?.26:.32);
  strikeSound("iron",1.16,.22);
}
function vesperStep(e,dt) {
  const {q,a,vesper:v}=e,b=a.position;
  if(v.state==="curtain"){
    v.timer-=dt;
    const t=clamp(1-v.timer/v.span,0,1), f=t*t*(3-2*t), next=belfryHall.reprise;
    b.set(v.fromX*(1-f),next.y+3.06*sin(t*pi),v.fromZ*(1-f)+(next.z-4.1)*f);
    vesperDollPose(e,0,.3,1,t);
    if(v.timer<=0){
      e.q=next;e.homeZ=next.z-4.1;
      v.tracks=v.trackSets[1];v.sigils=v.sealSets[1];
      v.used=v.decoy=v.target=null;v.state="awaitReprise";
    }
    return;
  }
  if(v.state==="awaitReprise"){
    vesperDollPose(e,0,0,.2,0);
    if(!inside(vesperZone(e),p.x,p.z,-.37))return;
    e.hp=e.total=vesperHealth[1];
    vesperShift(v,"entry",.94);
    strikeSound("bellPlate",.39,.50);
  }
  if(!inside(vesperZone(e),p.x,p.z,.12)||p.y<q.y-1.8){
    if(v.state!=="idle"){
      vesperCleanup(e);
      b.set(q.x,q.y,e.homeZ);
      v.used=v.decoy=null;
      vesperShift(v,"idle",0);
    }
    vesperDollPose(e,0,0,.15,0);
    return;
  }
  vesperBellsStep(e,dt);carillonPressStep(e,dt);
  if(v.state==="idle"){
    if(!v.taughtHex){vesperHex(e,true);return;}
    vesperShift(v,"entry",.78);
    strikeSound("bellPlate",.51,.29);
  }
  v.timer-=dt;
  const t=clamp(1-v.timer/v.span,0,1);
  let crouch=0, reach=0, spread=0;
  if(v.state==="entry"){
    spread=.65;
    if(v.timer<=0)vesperAim(e,v.phase===2?.54:.64);
  } else if(v.state==="aim"){
    reach=t;spread=t*.49;
    if(v.timer<=0){vesperVolley(e);vesperShift(v,"gloat",v.phase===2?.39:.55);}
  } else if(v.state==="hex"){
    reach=.64+(1-t)*.31;spread=.53;
    if(v.hexIntro || t<.51)vesperHexFocus(e);
    const r=2.62+(t>.51?.11:0);
    v.hex.scale.set(r,1,r);
    if(v.timer<=0){
      const wasFrog=frogTime>0;
      if(v.hexIntro || (gap(v.hex.position)<2.46 && abs(p.y-v.hex.position.y)<1.19))
        vesperHexPlayer(v.hexIntro);
      bossWake(v.hex.position,"circle",0xc8ab76,2.62);
      v.hex.visible=false;
      if(v.hexIntro){
        v.taughtHex=v.usesHex=true;
        vesperShift(v,"entry",1.24);
      } else if(!calmCamera && mode==="play" && v.phase===2 && v.cycle%4===0 &&
        !wasFrog && frogTime>0 && gap(b)>2.05){
        // A brief look through the doll's eyes before she moves or triggers traps.
        vesperShift(v,"gaze",.88);
        immune=max(immune,.92);
        noiseSweep(1138,118,.69,.25);
      } else vesperLeap(e);
    }
  } else if(v.state==="gaze"){
    a.rotation.y=Math.atan2(p.x-b.x,p.z-b.z);
    spread=.53;reach=.45;
    if(v.timer<=0)vesperLeap(e);
  } else if(v.state==="gloat"){
    spread=.64+.17*sin(t*pi);
    if(v.timer<=0){
      if(!v.usesHex || (v.phase===2 && v.cycle%2===0)){
        v.usesHex=true;
        vesperHex(e);
      } else if(v.phase===2 && v.cycle%4===1)vesperCurseCast(e,"slow");
      else if(v.phase===2 && v.cycle%4===3)vesperCurseCast(e,"compass");
      else if(v.phase===1 && v.cycle>1 && v.cycle%2===0)vesperCurseCast(e,"slow");
      else if(v.cycle%3===1){
        // The near seal flashes once. The true seal stays lit for the whole leap.
        v.decoy=v.sigils.reduce((best,k)=>k!==v.used &&
          (!best || hypot(k.x-p.x,k.z-p.z)<hypot(best.x-p.x,best.z-p.z))?k:best,null);
        v.landing.position.set(v.decoy.x,(v.decoy.y??q.y)+.115,v.decoy.z);
        v.landing.visible=true;
        vesperShift(v,"feint",.30);
        strikeSound("bellPlate",1.14,.19);
      } else vesperLeap(e);
    }
  } else if(v.state==="malice"){
    const kind=v.curseKind,m=v.curseMarks[kind];
    const radius=kind==="slow"?2.63:2.91;
    reach=.78;spread=.53;
    if(t<.38)vesperHexFocus(e,m);
    m.scale.set(radius,1,radius);m.rotation.y=time*.47;
    if(v.timer<=0){
      if(gap(m.position)<radius-.18 && abs(p.y-m.position.y)<1.02 && dash<=0)
        vesperCurseHit(e,kind);
      bossWake(m.position,"circle",kind==="slow"?0xc58154:0x82b8ac,radius);
      m.visible=false;vesperLeap(e);
    }
  } else if(v.state==="feint"){
    spread=.53;crouch=.38*t;
    v.landing.visible=t<.63;
    if(v.timer<=0)vesperLeap(e);
  } else if(v.state==="leap"){
    const f=t*t*(3-2*t);
    const endY=v.target.y??q.y;
    b.set(v.fromX+(v.target.x-v.fromX)*f,v.fromY+(endY-v.fromY)*f+(v.phase===2?4.83:4.04)*sin(t*pi),v.fromZ+(v.target.z-v.fromZ)*f);
    a.rotation.y=Math.atan2(p.x-b.x,p.z-b.z);
    crouch=.52*sin(pi*t);spread=.95*sin(pi*t);
    if(v.timer<=0){
      b.set(v.target.x,endY,v.target.z);
      v.landing.visible=false;
      v.cycle++;
      vesperArm(e);
      if(v.phase===2){
        if(v.cycle%2===1)carillonPressCast(e);
        else vesperBellsStart(e);
      }
    }
  } else if(v.state==="arm" || v.state==="echo"){
    const h=v.armed;
    h.warning.scale.y=1+.8*t;
    a.rotation.y=Math.atan2(p.x-b.x,p.z-b.z);
    reach=.86;
    if(v.timer<=0){
      vesperShift(v,"snap",.53);
      v.spent=false;
      h.rack.visible=true;
      strikeSound("iron",.58,.51);
      noiseSweep(1470,180,.23,.23);
    }
  } else if(v.state==="snap"){
    const h=v.armed;
    h.rack.position.y=q.y-.19+.31*clamp(min(t*10,(1-t)*6),0,1);
    if(t>.105 && t<.81)vesperTrapHit(e);
    if(v.timer<=0){
      h.rack.visible=h.warning.visible=false;v.armed=null;
      if((v.phase===2 || e.hp<e.total*.5) && !v.echo)vesperArm(e,true);
      else{
        vesperShift(v,"open",max(v.phase===2?2.45:2.84,frogTime+.88));
        strikeSound("bellPlate",.45,.29);
      }
    }
  } else if(v.state==="open"){
    crouch=.86;
    a.rotation.y=Math.atan2(p.x-b.x,p.z-b.z);
    if(v.timer<=0){
      if(gap(b)<5.4)vesperDodge(e);
      else vesperAim(e,v.phase===2?.51:.63);
    }
  } else if(v.state==="dodge"){
    const f=1-(1-t)**3;
    b.set(v.fromX+(v.slip.x-v.fromX)*f,
      v.fromY+(v.slip.y-v.fromY)*f+1.34*sin(t*pi),v.fromZ+(v.slip.z-v.fromZ)*f);
    spread=.78;crouch=.40;
    if(v.timer<=0)vesperAim(e,v.phase===2?.53:.62);
  }
  v.cue.visible=v.state==="open";
  if(v.cue.visible){
    v.cue.position.set(b.x,b.y+2.96+.12*sin(time*8),b.z);
    v.cue.rotation.y=time*2.7;
  }
  vesperDollPose(e,crouch,reach,spread,t);
}

function enemy(q, boss = 0) {
  let a = group(world, q.x, q.y, q.z),
    wings = [];
  if(boss===1){
    const e={q,a,boss,cd:0,flash:0,count:0,mark:null};
    vesperRig(e);enemies.push(e);return e;
  }
  if (boss === 3) return spawnBrineMaul(q,a);
  if (boss) {
    let b = knight(
      a,
      [gold, 0x4c2025, 0x52dbff][boss - 1],
      [0x453c32, 0x3f3b39, 0x39464d][boss - 1],
    );
    a.userData.rig = b;
    b.a.scale.setScalar(1.35);

  } else {
    vampireBat(a, wings);
  }
  let hp = boss ? 18 + 9 * boss : 4;
  const e = { q, a, boss, wings, hp, total: hp, cd:1.55, flash:0, count:0, mark:null };
  if (boss) {
    const rig = a.userData.rig;
    if (boss === 2) ashKnight(e, rig);
    batch(rig.head);
    batch(rig.blade);
  }
  enemies.push(e);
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
// o = bare stone, _ = open pit, = = bridge over a ground-level tile.
// Floor plans read from the entrance northwards. # is a climbable pier,
// - is open shaft, / is a destructible seal, m is a ferry, t is a sweep.
// Capital enemies carry the portcullis wards. K is the smuggler's key.
// x leaves a clear running lane. r, k and a mark a Reaper, shield bearer and Ash Wraith.
const plans = [
  [],
  [
    "#.c.#",
    "....c",
    ".z#.U",
    "##/.#",
    "..c..",
    "#xxx#",
    "xxc!x",
    "xxxxx",
    "xrx!x",
    "x!xxx",
    "-xxx#",
    "s-.-.",
    "..#..",
    "#.B.#",
    ".h..#",
    ".---#",
    "..Z..",
    "#...#",
  ],
  [
    "#...#",
    "g.#..",
    "##.#.",
    "..p#.",
    ".##/.",
    "xxxxx",
    "-xxx-",
    "-xk!-",
    "-xxx-",
    "xxxxx",
    "x!csx",
    "....c",
    "c--m-",
    "U-...",
    ".c#..",
    "..h..",
    ".###.",
    "K#...",
    ".#.##",
    "..s..",
  ],
  [
    "__#cooco#__",
    "__o_-m-_o__",
    "_co__o__oU_",
    "_o___o__co_",
    "_ch__o_r_o_",
    "_o___o___o_",
    "co___c___co",
    "oco##=Boco_",
    "_____o__ob_",
    "_____o___m_",
    "_____s___co",
    "_____$__ohb",
    "__ocB=kooc_",
    "_co_______s",
    "_m_________",
    "co_b_c_____",
    "$o___t_c_s_",
    "_____c___o_",
    "_$#cBboroc_",
    "___o____m__",
    "_b_c____oc#",
    "_$___b___$o",
    "___o_c_s___",
    "___m_______",
    "___co______",
    "____cb_____",
    "____ho_____",
    "____co_____",
    "_____co____",
    "____oco____",
  ],
  [
    "#xxx#",
    "xxhxx",
    "x_c_x",
    "x___x",
    "x#o#x",
    "..c..",
  ],
  [
    "....#",
    ".#..H",
    "..r.#",
    "..#..",
    "#.#.#",
    "-xxx-",
    "x!.xx",
    "x---x",
    "s---x",
    "x---x",
    "xx.!x",
    "-xcx-",
    "K.#..",
    "#.h/.",
    "$.#.#",
    ".k...",
    "#.#.#",
    "..t..",
  ],
  [
    "__oooooocoo",
    "__o_______o",
    "_co_______c",
    "_o________o",
    "_o___cocooc",
    "_c___o_____",
    "_o$##=#o___",
    "_____o_c___",
    "_____c_o___",
    "_____o_o___",
    "____ohoko__",
    "____oco____",
    "__oco__",
  ],
  [
    "#...#",
    "--m--",
    "$r.--",
    "#...#",
    "-xxx-",
    "-xxx-",
    "xxcxx",
    "xx!xx",
    "xGxxx",
    "xxx!x",
    "x!x!x",
    "-xxx-",
    "--.--",
    "--h..",
    "----.",
    "--m..",
    "..Z--",
    "-...-",
  ],
  [
    "#.t.#",
    "..#..",
    "m-#.s",
    "..#t.",
    "#./##",
    "-xxx-",
    "x!x!x",
    "xxcxx",
    "xx!xx",
    "xkx.x",
    "x!x!x",
    "-xxx-",
    ".#h..",
    "t##.H",
    "..S.#",
    "--m--",
    "#...#",
    "-xxx-",
  ],
  [
    ".....",
    ".---.",
    "m-.-m",
    ".---.",
    "..h..",
    "x!c!x",
    "x---x",
    "x---x",
    "x---x",
    "xx.xx",
  ],
  [
    ".....",
    ".#.#.",
    ".#K#.",
    ".#r#.",
    "./h/.",
    "-xxx-",
    "x!x!x",
    "xxcxx",
    "xxZxx",
    "xx!xx",
    "xxxxx",
    "x---x",
    "x---x",
    "x!ax!",
    "xxx!x",
    "-xxx-",
    "#.#.#",
    "..#.$",
    ".###.",
    "..P..",
    "#.t.#",
    "..h..",
  ],
  [
    "..c..",
    "--m--",
    "..#..",
    "....s",
    "-xxx-",
    "-!xx-",
    "xxcxx",
    "x!xxx",
    "xxxGx",
    "xx!xx",
    "x!x!x",
    "-xxx-",
    "#.h.#",
    "-.--$",
    "..t..",
    "--m.-",
    "....r",
  ],
  [
    "#...#",
    "..#..",
    ".-#-.",
    "s.#..",
    "--m--",
    "#.h.#",
    "..#..",
    "x!x!x",
    "x---x",
    "x---s",
    "x---x",
    "xx!xx",
    ".##/.",
    "..z..",
    "-.---",
    "..t..",
  ],
];
const tile = 4.4;
let rush = 0,
  streak = 0,
  tempo = 0,
  echoes = [],
  casks = [];
function perfect() {
  if (dash <= 0 || riposte > 0) return;
  dc = 0;
  riposte = 0.76;
  hitStop = 0.04;
  ring(p, 0xffdfa1, 2);
  strikeSound("iron", 1.49, 0.43);
}
function hitChain() {
  streak = tempo > 0 ? streak + 1 : 1;
  tempo = 1.38;
  if (streak % 3 === 0) {
    rush = 2.3;
    dc = 0;
    boost = 1;
    ring(p, 0xdf3022, 2.1);
    strikeSound("jack", 0.667, 0.16);
    strikeSound("iron", 0.63, 0.22, 0.033);
  }
}
let blocks = [],
  hazards = [],
  missiles = [],
  wardens = 0,
  hammer = false,
  stagger = 0,
  shock = 0,
  hitStop = 0,
  chain = 0,
  chainTime = 0,
  poison = 0,
  attackQueue = 0;
function wall(x, z, seal, height = 0) {
  const a = group(world, x, 0, z);
  const q = { a, x, z, w: tile, d: tile, seal };
  blocks.push(q);
  const courses = max(1, Math.ceil(height / 4.245)),
    rise = 4 / courses;
  for (let k = 0; k < courses; k++)
    box(a, 0x262429, 0, (k + 0.5) * rise - 0.02, 0, tile, rise, tile);
  // Ribbed piers and pointed tracery break up the straight tile silhouette.
  if (!seal)
    for (let s of [-1, 1]) {
      const archSide = group(a, 2.2 * s, 0, 0);
      archSide.rotation.y = (s * pi) / 2;
      for (let k of [-1, 1]) {
        cyl(archSide, 0x514c4c, k * 1.77, 1.88, 0, 0.37, 3.8);
        box(
          archSide,
          0x494442,
          k * 0.89,
          3.08,
          0.078,
          0.26,
          2.22,
          0.19,
        ).rotation.z = k * 0.94;
      }
      mesh(
        archSide,
        gem,
        districts[level] === 3 ? 0x628fb4 : 0x813929,
        0,
        2.51,
        0.1,
        0.4,
        1.32,
        0.16,
      );
    }

  // Keep the coping below the cap even after rescaling a low pier.
  for (let y of [0.23, 3.8, seal ? 4.14 : 4.03])
    box(a, 0x5c544e, 0, y, 0, 4.39, 0.21, 4.39);
  for (let s of [-1, 1]) {
    box(a, 0x292628, s * 1.88, 1.8, 2.22, 0.28, 3.6, 0.22);
    if (seal) tip(a, ink, s * 1.88, 4.53, 1.84, 0.32, 0.94);
  }
  if (seal) {
    for (let side of [-1, 1, 0.5, 1.5]) {
      let b = group(a);
      b.rotation.y = side === 1 ? 0 : side * pi;
      for (let sign of [-1, 1])
        box(b, 0x65311c, 0, 1.9, 2.31, 0.32, 4.3, 0.16).rotation.z =
          sign * 0.74;
      mesh(b, gem, 0xff6826, 0, 1.93, 2.46, 0.69, 1.32, 0.19, false);
    }
    box(a, 0xe37528, 0, 4.31, 0, 3.4, 0.09, 0.19, false);
  } else if (level === 1 && x === 0 && z > -14) {
    chapelWall(a);
  } else if (districts[level] === 1) {
    box(a, ivy, 0, 2, 2.24, 3.54, 3.54, 0.12);
  } else if (districts[level] === 0) {
    box(a, ossuary, 0, 2, 2.226, 3.67, 3.57, 0.05);
    // Recessed ossuary niches, with individual skulls and stone lintels.

    for (let row = 0; row < 3; row++) {
      box(a, 0x534b40, 0, 0.54 + row * 0.88, 2.4, 2.8, 0.118, 0.374);
      for (let k = -1; k <= 1; k++) bones(a, 0.75 * k, 0.62 + row * 0.88, 2.36);
    }
  } else if (level === 4 || level === 5) {
    box(a, 0x280b08, 0, 1.92, 2.27, 2.6, 2.75, 0.121);
    for (let k = -3; k <= 3; k++) {
      box(
        a,
        0xe4490d,
        k * 0.32,
        1.73,
        2.35,
        0.124,
        1.84 - 0.18 * abs(k),
        0.073,
        false,
      );
      box(a, ink, k * 0.32 + 0.14, 1.98, 2.44, 0.073, 2.84, 0.12);
    }
    for (let y of [1.12, 2.65]) box(a, 0x322c27, 0, y, 2.51, 2.64, 0.132, 0.11);
  } else if (level >= 7 && level <= 10) {
    altar(a, 0, 2.16, 2.36, 2.98);
  } else if (rand() < 0.46) {
    box(a, 0x360911, 0, 2.62, 2.3, 1.49, 2.72, 0.05);
    box(a, 0x99805b, 0, 2.72, 2.36, 0.1, 1.83, 0.07);
    box(a, 0x99805b, 0, 3.1, 2.36, 0.84, 0.1, 0.07);
  }
  if (!seal) {
    box(
      a,
      level === 2 ? vaultPaving : level === 7 ? widowStar : paving[districts[level]],
      0,
      4.19,
      0,
      tile,
      0.11,
      tile,
    );
    for (const side of [-1, 1]) {
      box(a, 0xce995a, 0, 4.24, 2.14 * side, 4.4, 0.046, 0.09, false);
      box(a, 0xce995a, 2.14 * side, 4.24, 0, 0.09, 0.046, 4.4, false);
    }
  }
  batch(a);
}
function clearRay(a, b) {
  for (let w of blocks) {
    let lo = 0,
      hi = 1;
    for (let k of ["x", "z"]) {
      let d = b[k] - a[k],
        v = w[k] - a[k];
      if (abs(d) < 0.00001) {
        if (abs(v) > tile / 2) lo = 2;
        continue;
      }
      let u = (v - tile / 2) / d,
        t = (v + tile / 2) / d;
      lo = max(lo, min(u, t));
      hi = min(hi, max(u, t));
    }
    if (lo <= hi) {
      if (!w.seal) {
        const y = a.y ?? 0,
          dy = (b.y ?? 0) - y;
        if (min(y + dy * lo, y + dy * hi) + 0.07 >= w.y) continue;
      }
      return false;
    }
  }
  return true;
}
function sweep(q) {
  let rotor = group(world, q.x, q.y, q.z);
  cyl(rotor, ink, 0, 0.24, 0, 0.47, 0.48);
  cyl(rotor, gold, 0, 0.49, 0, 0.51, 0.1);
  if(level===3)belfryHardware(rotor,0,.36,0,4.7,.19,.19);
  else box(rotor, 0x543329, 0, 0.36, 0, 4.7, 0.19, 0.19);
  for (let s of [-1, 1]) {
    if(level===3)belfryPart(rotor,round,"verde",s*2.15,.36,0,.54);
    else ball(rotor, 0x92111a, s * 2.15, 0.36, 0, 0.54);
    for (let j = 1; j <= 6; j++){
      if(level===3)belfryPart(rotor,cone,"fang",s*.35*j,.54,0,.18,.47,.18);
      else tip(rotor, steel, s * 0.35 * j, 0.54, 0, 0.18, 0.47);
    }
  }
  batch(rotor);
  traps.push({ q, rotor });
}
// Route over accessible cells. Breakable seals and jumps cost more than walking.
function navDistance(a, q) {
  return gapAt(a, q) + (q.ch === "=" || q.under || q.spire || q.coastZone || q.swamp || q.jungle || q.reliquary || q.belfryHall ? abs((a.y ?? 0) - q.y) : 0);
}
function pathTo(from, to) {
  const start = platforms.reduce((u, v) =>
    navDistance(from, u) < navDistance(from, v) ? u : v,
  );
  const finish = platforms.reduce((u, v) =>
    navDistance(to, u) < navDistance(to, v) ? u : v,
  );
  const prev = new Map(),
    best = new Map([[start, 0]]),
    open = [start];
  while (open.length) {
    open.sort((a, b) => best.get(b) - best.get(a));
    let u = open.pop();
    if (u === finish) {
      let path = [];
      while (u !== start) {
        path.unshift(u);
        u = prev.get(u);
      }
      return path;
    }
    for (let edge of u.edges) {
      const v = edge.to,
        cost = best.get(u) + edge.cost;
      if (cost < (best.get(v) ?? Infinity)) {
        best.set(v, cost);
        prev.set(v, u);
        open.push(v);
      }
    }
  }
  return null;
}
function gapAt(a, b) {
  return hypot(
    max(0, abs(a.x - b.x) - b.w / 2),
    max(0, abs(a.z - b.z) - b.d / 2),
  );
}
function linkMap() {
  if(court){
    for(const q of court.cells.values()){
      q.edges=[];
      for(const [x,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const to=court.tile(q.i+x,q.j+j);
        if(to)q.edges.push({to,cost:courtPitch});
      }
    }
    return;
  }
  for (let a of platforms) {
    a.edges = [];
    for (let b of platforms) {
      if (a === b) continue;
      if(a.vineLaunch!=null || b.vineLaunch!=null){
        if(a.links?.includes(b))a.edges.push({to:b,cost:8});
        continue;
      }
      if(a.loomCar || b.loomCar){
        if(a.links?.includes(b)) a.edges.push({to:b,cost:8+.13*hypot(a.base-b.base,a.z-b.z)});
        continue;
      }
      if (a.spire || b.spire || a.harbor || b.harbor || a.swamp || b.swamp || a.jungle || b.jungle || a.reliquary || b.reliquary || a.belfryHall || b.belfryHall) {
        if (a.links?.includes(b) || a.jungleWalk?.includes(b))
          a.edges.push({to:b, cost:1 + 0.13 * hypot(a.base-b.base,a.z-b.z)});
        continue;
      }
      if (b.y - a.y > 2.65) continue;
      let x = abs(a.base - b.base) - (a.w + b.w) / 2,
        z = abs(a.z - b.z) - (a.d + b.d) / 2;
      if ((x > -0.01 && z > -0.01) || max(x, z) > tile + 0.02) continue;
      let mid = { x: (a.base + b.base) / 2, z: (a.z + b.z) / 2 };
      if (blocks.some((w) => !w.seal && inside(w, mid.x, mid.z, -0.05)))
        continue;
      if (
        max(x, z) > 1 &&
        (a === goal || b === goal || a === platforms[0] || b === platforms[0])
      )
        continue;
      a.edges.push({
        to: b,
        cost:
          (b.ch === "#" ? 1.9 : 0) +
          (max(x, z) > 1 ? 2.45 : 1) +
          (b.ch === "/" ? 1.1 : 0),
      });
    }
  }
}
let navigationAt = -1,
  waypoint;
function guide(target) {
  if (time > navigationAt || navigationAt < 0) {
    const route = pathTo(p, target);
    waypoint = route?.length > 1 ? route[0] : target;
    navigationAt = time + 0.14;
  }
  return waypoint || target;
}
// Each digit is one normal jump (1.22 m). Match plans cell for cell,
// including the pier crowns. A dash in the plan uses this as its bank height.
const contours = [
  [],
  // Ossuary: flat antechamber, climb the stained glass spine or skirt it,
  // cross a level nave, then choose the west bell or the east parapet.
  "10001 00001 11313 22112 11111 11111 11111 11111 11111 11111 11111 11111 11211 21112 00002 00002 00001 10001",
  // Vault: the west quay rises toward Maren; east is a low ferry approach.
  "10001 00200 22120 11120 12210 11100 11000 00000 00000 00000 11000 11100 21100 31100 21100 11100 12220 12000 02011 00000",
  // Belfry: gradual cloister climb into the 12-tier (14.64 m) cathedral spire,
  // with two stacked overpasses, four high sky-ferries, twin crowns and plunge descent.
  "00110001100 00100000100 02200000230 03000000220 03300002030 04000000040 44000000044 44444444440 00000000550 00000000050 00000000067 00000000777 00887777770 09800000007 09000000000 aa0a0a00000 aa000a0a0a0 00000b000b0 0ccbbbbbbb0 000b0000b00 0b0b0000bcc 0b000b000cc 000b0b0b000 000b0000000 000a9000000 00008700000 00006500000 00004300000 00000210000 00000000000",
  // Barrel Rot: short poisoned vestibule opening straight into the Broodmother's vat.
  "10001 10001 10001 10001 11011 00000",
  // Crown Vaults: two parallel galleries. Cross the spine at the hammer,
  // fall onto the key dais, then follow the low bypass out.
  "00001 01201 01212 01211 21212 01110 01110 01011 00001 00001 00011 00010 01211 21212 01212 00000 01010 00000",
  // Red Gallery: west stairs over the east sprint. = carries two decks.
  "00000000000 00100000000 02200000000 03000000000 04000000000 05000000000 05555555000 00000004000 00000003000 00000002000 00000011000 00000000000 0000000",
  // Shadow Steps: southeast to northwest ascent, crest, long running drop.
  "10001 11111 22222 32223 02220 01110 11111 11111 11111 11111 11111 02220 22222 22222 11111 11111 00000 00000",
  // Engine: ferry or sniper gallery, meet on the service deck above the gate.
  "10001 00201 00201 00211 12122 01110 11111 11111 11111 11111 11111 01110 12111 12211 00001 00000 10001 00000",
  // Orrery: twin level balconies, sunken axis and landing court.
  "00000 10001 10101 10001 00000 00000 00000 00000 00000 00000",
  // Reliquary: outer moat, inner rampart, drop onto the enclosed key.
  "00000 01110 02020 02020 00000 00000 00000 00000 00000 00000 00000 00000 00000 00000 00000 00000 20202 00200 01110 00000 10001 00000",
  // Escape: one sprint to a high takeoff followed by descending skips.
  "00000 11111 11211 11111 01110 00000 00000 00000 00000 00000 00000 01110 21112 11111 00000 00000 00000",
  // Last Crossing: asymmetric approaches meet at the bell; flat runout.
  "10001 00201 10201 10200 00000 10001 00200 00000 00000 00000 00000 00000 01100 00000 00000 00000",
].map((row) => (row.length ? row.split(" ") : []));
function elevation(n, i, j) {
  return parseInt(contours[n][i][j], 16) * 1.22;
}
// Net decks are excluded from the compass graph. Each catches one broken
// span and launches from anywhere on its surface, even on an edge landing.
function netDeck(n, i, j, x, z) {
  const row = plans[n][i];
  if (row.includes("m") && Math.abs(row.indexOf("m") - j) <= 1) return;
  if (
    row[j - 1] === "-" &&
    row[j + 1] === "-" &&
    abs(j - (row.length - 1) / 2) > 0.5
  )
    return;
  const y = Math.max(-1.85, elevation(n, i, j) - 2.36);
  const a = group(stat, x, y, z);
  const q = { x, y, z, w: 4.34, d: 4.34, net: true, a };
  nets.push(q);
  box(a, timber, 0, -0.17, 0, 4.34, 0.34, 4.34);
  for (let s of [-1, 1]) {
    box(a, oak, 1.94 * s, -0.28, 0, 0.36, 0.65, 4.37);
    box(a, gold, 0, -0.15, 2.14 * s, 4.35, 0.17, 0.1);
    for (let t of [-1, 1]) cyl(a, ink, 1.98 * s, 1.32, t * 1.98, 0.058, 3.25);
  }
  launchPlate(a, 3.14);
  pickup(q, "coin");
}
let nets = [],
  lofts = [];
// One-way hanging lofts above the aisle. Jump through the boards from
// below and drop off either edge to rejoin the ordinary maze.
const perches = {
  1: [1.36, 15.52],
  3: [3.58, 1.58],
  4: [3.48, 1.58],
  6: [4.35, 1.67],
  7: [3.55, 1.9],
  9: [1.45, 1.5],
  11: [4, 14.7],
  12: [2, 5.61],
};
function rafters(n) {
  const pad = platforms.find((q) => q.bell);
  if (!pad) return;
  const side = perches[n];
  if (!side) {
    pickup(pad, "wing", 0, -7.42);
    loot.at(-1).lift = 3.82;
    return;
  }
  const [j, i] = side;
  const center = (plans[n][Math.round(i)].length - 1) / 2;
  const first = pad.y + 3.99;
  for (let k = 0; k < 2; k++) {
    const x = k ? (j - center) * tile : pad.x,
      y = first + k * 1.52,
      z = k ? -4 - (i + 0.5) * tile : pad.z - 6.46;
    const a = group(world, x, y, z),
      q = { x, y, z, w: 3.88, d: 4.15, loft: true, a };
    lofts.push(q);
    for (let h = -2; h <= 2; h++)
      box(a, timber, 0, -0.139, h * 0.826, 3.88, 0.278, 0.799);
    for (let s of [-1, 1]) {
      box(a, oak, s * 1.68, -0.31, 0, 0.32, 0.45, 4.27);
      box(a, 0xd18d37, 0, -0.125, s * 2.08, 3.9, 0.13, 0.06, false);
      for (let t of [-1, 1]) {
        cyl(a, 0x3a3031, 1.82 * s, 3.75, t * 1.93, 0.066, 8.35);
        cyl(a, gold, 1.82 * s, 0.1, t * 1.93, 0.173, 0.314);
      }
    }
    batch(a);
    if (k) {
      enemy(q);
      pickup(q, "diamond", 0, -1.15);
    } else {
      pickup(q, "wing", j > center ? 0.59 : -0.59);
      loot.at(-1).lift = 0.1;
    }
  }
}

// Bells launch the runner through an elevated trail. No automatic bounce on contact.
const bells = {
  1: [14, 0],
  2: [15, 0],
  3: [0, 5],
  4: [0, 2],
  5: [1, 3],
  6: [0, 3],
  7: [0, 2],
  8: [14, 1],
  9: [0, 0],
  10: [19, 1],
  11: [12, 3],
  12: [3, 3],
};
const sealDisc = new T.CircleGeometry(0.5, 16).rotateX(-pi / 2);
function launchPlate(a, size) {
  cyl(a, brass, 0, 0.043, 0, size, 0.105);
  mesh(a, sealDisc, bellSeal, 0, 0.104, 0, size * 0.966, 1, size * 0.966);
  for (let i = 0; i < 8; i++) {
    const h = ((i + 0.5) * pi) / 4;
    ball(
      a,
      brass,
      cos(h) * size * 0.48,
      0.105,
      sin(h) * size * 0.48,
      0.114,
      0.09,
      0.114,
    );
  }
}
function bell(q) {
  q.bell = true;
  const a = group(stat, q.x, q.y + 0.057, q.z);
  launchPlate(a, 3.22);
  for (let i = 1; i <= 4; i++) {
    pickup(q, i === 4 ? "diamond" : "coin", 0, -i * 1.52);
    loot.at(-1).lift = [0, 1.9, 3.52, 4.29, 4.35][i];
  }
}
let chests = [],
  crucible = null;
function crate(q, dx = 0, dz = 0, cordial = false) {
  const a = group(world, q.x + dx, q.y, q.z + dz);
  a.userData.crate = true;
  if (cordial) a.userData.cordialFloor = q;
  box(a, crateWood, 0, 0.597, 0, 1.24, 1.19, 1.24);
  for (const side of [-1, 1])
    box(a, brass, side * 0.56, 0.6, 0, 0.053, 1.206, 1.26);
  batch(a);
  casks.push(a);
}
function chest(q, dx = 0, dz = 0) {
  const a = group(world, q.x + dx, q.y, q.z + dz);
  if(level===3 || level===11){
    belfryPart(a,cube,"grain",0,.40,0,1.62,.80,1.03);
    for(const x of [-.54,.54]){
      belfryHardware(a,x,.43,0,.13,.78,1.058);
      for(const y of [.23,.61])belfryPart(a,round,"verde",x,y,.543,.105,.105,.068);
    }
    belfryPart(a,cube,"verde",0,.665,.539,.262,.248,.082);
    box(a,ink,0,.665,.586,.035,.092,.012);
  } else box(a, coffer, 0, 0.4, 0, 1.62, 0.8, 1.03);
  box(a, ink, 0, 0.81, 0, 1.49, 0.05, 0.94);
  const lid = group(a, 0, 0.83, -0.5);
  if(level===3 || level===11){
    belfryPart(lid,cube,"grain",0,.125,.51,1.64,.27,1.05);
    for(const side of [-1,1])belfryHardware(lid,side*.55,.125,.51,.112,.303,1.075);
  } else{
    box(lid, boards, 0, 0.125, 0.51, 1.64, 0.27, 1.05);
    for(const side of [-1,1])
      box(lid, brass, side*.55, .125, .51, .112, .303, 1.075);
  }
  const glimmer = group(a, 0, 0.842, 0);
  for (let i = 0; i < 7; i++)
    cyl(
      glimmer,
      crown,
      0.175 * (i - 3),
      0,
      0.19 * sin(i * 3.6),
      0.33,
      0.12,
    ).rotation.x = 0.32;
  batch(glimmer);
  batch(lid);
  chests.push({ a, lid, open: 0, coins: glimmer });
}
function plunder(dt) {
  for (const box of chests) {
    if (box.mimic || box.open >= 1) continue;
    const b = box.a.position;
    if (!box.open) {
      if (gap(b) > 1.75 || abs(p.y - b.y) > 1.32 || !clearRay(p, b)) continue;
      goldCount += 175 * mult();
      health = min(level > 10 ? 13 : 12, health + 1);
      dc = 0;
      hud();
      if(box.husk && enemies.includes(jungle.queen)){
        jungle.queen.hp=max(1,jungle.queen.hp-22);
        ring(b,0xe3542a,2.4);
        say("Stolen heart · The Husk Queen loses a quarter of her life.");
      }else say("Strongbox • +" + 175 * mult() + " gold • Dash ready");
      strikeSound("iron", 0.57, 0.32);
      strikeSound("silver", 0.73, 0.14, 0.12);
    }
    box.open = min(1, box.open + dt * 2.7);
    box.lid.rotation.x = -1.85 * smooth(box.open);
    box.coins.position.y = 0.84 + 0.64 * sin(box.open * pi);
    box.coins.visible = box.open < 1;
  }
  const race = crucible;
  if (!race || race.paid) return;
  if (!race.start && p.z <= race.z && p.z > race.exit) {
    race.start = time;
    say(race.name + " • " + race.limit + "s for the tithe");
  }
  if (!race.start || p.z > race.exit || !floor) return;
  if (!race.fell && time - race.start <= race.limit) {
    goldCount += 350 * mult();
    dc = 0;
    hud();
    strikeSound("silver", 0.82, 0.15);
    say("Unburnt • +" + 350 * mult() + " gold");
  } else say("Across the furnace");
  race.paid = true;
}
// A chain of ironworks with alternate lines. Empty rows require
// real takeoffs and the numbered cells are landing heights.
const kilns = {
  5: [
    "The Brass Throat",
    17,
    [
      "--0--",
      "-000-",
      "-0-1-",
      "---2-",
      "-0---",
      "-111-",
      "--1--",
      "-----",
      "--111",
      "----1",
      "---00",
      "---0-",
      "-----",
      "-000-",
      "-1---",
      "-1---",
      "-----",
      "-222-",
      "--1--",
      "--0--",
    ],
  ],
  8: [
    "The Molting Works",
    15,
    [
      "--0--",
      "--00-",
      "---0-",
      "-----",
      "-111-",
      "-1-1-",
      "-2---",
      "---1-",
      "-211-",
      "--1--",
      "-----",
      "000--",
      "0----",
      "01---",
      "-----",
      "-222-",
      "---1-",
      "--00-",
    ],
  ],
  12: [
    "The Last Tax",
    13,
    [
      "--0--",
      "-----",
      "--000",
      "----1",
      "---11",
      "-----",
      "-222-",
      "-1-2-",
      "-0---",
      "---2-",
      "-001-",
      "--0--",
      "-----",
      "--00-",
      "--0--",
    ],
  ],
};
function furnace(n, edge) {
  if (!kilns[n]) return edge;
  const [name, limit, rows] = kilns[n];
  const exit = edge - tile * rows.length;
  crucible = { name, limit, z: edge, exit: exit + tile, start: 0, paid: false };
  const mid = n === 5 ? 13 : n === 8 ? 8 : 10;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    for (let j = 0; j < 5; j++) {
      if (row[j] === "-") continue;
      const x = (j - 2) * tile,
        y = +row[j] * 1.09,
        z = edge - tile * (i + 0.5);
      const q = platform(x, y, z, tile, tile, "crypt");
      q.kiln = true;
      q.crossing = true;
      // Cold riveted edges distinguish safe basalt from the incandescent pool.
      for (const slab of q.a.children)
        if (slab.position.y === -0.11) slab.material = surfaceMaterial(basalt);
      for (const side of [-1, 1]) {
        if (!row[j + side] || row[j + side] === "-")
          box(stat, brass, x + side * 2.08, y + 0.02, z, 0.18, 0.061, 4.36);
        if (!rows[i + side] || rows[i + side][j] === "-")
          box(stat, ivory, x, y + 0.019, z + side * 2.09, 4, 0.059, 0.17);
      }
      if ((!i || i === mid || i === rows.length - 1) && j === 2) {
        q.save = true;
        for (const side of [-1, 1])
          lamp(group(stat, 0, y, 0), x + side * 1.98, z);
        if (i === mid) pickup(q, "heal");
        if (!i)
          place(
            x,
            y,
            z,
            4.1,
            "Cross in " + limit + "s without falling for the King's tithe.",
          );
      } else if (
        row[j] === "2" &&
        ((n === 5 && i === 3) || (n === 8 && i === 6) || (n === 12 && i === 9))
      ) {
        chest(q, 0.94);
        pickup(q, "diamond", -0.66);
      } else if ((i + j * 2) % 5 === 1 && i > 1 && i < rows.length - 2) {
        vent(q);
        q.furnaceVent = true;
      } else pickup(q, "coin");
      if (
        i > 0 &&
        rows[i - 1][j] === "-" &&
        rows[i - 2]?.[j] &&
        rows[i - 2][j] !== "-"
      ) {
        pickup(q, "coin", 0, tile);
        loot.at(-1).lift = 1.69;
        for (const side of [-1, 1])
          box(stat, brass, x + side * 1.7, y + 0.045, z + 2, 0.54, 0.092, 0.23);
      }
      if ((j === 0 || j === 4) && i % 2 === 0) tickDrone(q);
    }
    if (i === 1 || i === mid || i === rows.length - 2) {
      const z = edge - tile * (i + 0.5);
      for (const side of [-1, 1]) {
        const tower = group(stat, side * 11.38, 0, z);
        tower.rotation.y = -side * 1.24;
        box(tower, basalt, 0, 1, 0, 4.4, 10, 1.23);
        if (n === 5) box(tower, prison, 0, 3.8, 0.66, 4.1, 4.6, 0.18);
        if (n === 8) {
          muzzle(tower, clockShell, brass, 0, 3.4, 0.74, 3.9, 4.47, 1.9);
          mesh(tower, hoop, brass, 0, 3.43, 1.41, 4.43, 4.42, 2);
        }
        if (n === 12) {
          muzzle(tower, maw, tendon, 0, 3.89, 0.89, 3.98, 4.62, 1.3);
          box(tower, pits[2], 0, 0.21, 0.69, 1.72, 5.32, 0.19);
        }
        box(tower, tickFlag, 0, 7, 0.64, 2.4, 3.2, 0.1);
        for (const a of [-1, 1]) cyl(tower, brass, 1.98 * a, 2, 0.61, 0.24, 12);
        lamp(stat, side * 10.88, z);
      }
    }
  }
  return exit;
}
function tickDrone(q) {
  const a = group(world, q.x, q.y, q.z),
    body = group(a, 0, 1.07, 0),
    wings = [];
  ball(body, clockShell, 0, 0, -0.17, 1.06, 0.88, 1.45);
  muzzle(body, iris, clockShell, 0, 0.03, 0.35, 0.67, 0.58, 0.61);
  mesh(body, hoop, brass, 0, 0.02, 0.49, 0.695, 0.67, 1);
  for (const side of [-1, 1]) {
    tip(body, ivory, 0.19 * side, -0.285, 0.54, 0.114, 0.51, 0.122).rotation.x =
      -2.54;
    for (let j = 0; j < 3; j++) {
      const knee = group(body, 0.37 * side, 0, 0.2 - 0.31 * j);
      knee.rotation.y = side * (j - 1) * 0.43;
      cyl(knee, brass, side * 0.21, -0.076, 0, 0.097, 0.56).rotation.z =
        side * 1.16;
      tip(knee, ivory, side * 0.45, -0.365, 0, 0.122, 0.62).rotation.z =
        side * 2.89;
    }
    const wing = group(a, side * 0.29, 1.29, -0.15);
    ball(wing, membrane, 0.57 * side, 0, 0, 1.21, 0.087, 0.54);
    cyl(wing, brass, 0.55 * side, 0.026, 0.13, 0.048, 1.27).rotation.z = pi / 2;
    wings.push(wing);
  }
  batch(body);
  enemies.push({
    q,
    a,
    wings,
    tick: true,
    hp: 6,
    total: 6,
    coins: 32,
    cd: 0.64,
    dive: 0,
    wind: 0,
    flash: 0,
  });
}
function flyTick(e, b, d, dt) {
  for (let i = 0; i < 2; i++)
    e.wings[i].rotation.z = (i ? 1 : -1) * 0.77 * sin(time * 38);
  e.cd -= dt;
  if (e.dive > 0) {
    e.dive -= dt;
    const dest = b.clone();
    dest.x += e.ax * dt * 13;
    dest.z += e.az * dt * 13;
    if (!clearRay(b, dest)) {
      e.dive = 0;
      return;
    }
    b.copy(dest);
    b.y = e.q.y - 0.18;
    if (!e.spent && d < 1.01 && abs(p.y - b.y) < 1.17 && clearRay(b, p)) {
      e.spent = true;
      perfect();
      hurt(1);
    }
    return;
  }
  if (e.wind > 0) {
    e.wind = max(0, e.wind - dt);
    b.y = e.q.y + 0.36 + e.wind;
    if (!e.wind) {
      e.dive = 0.49;
      e.cd = 2;
      e.spent = false;
      noiseSweep(1800, 215, 0.18, 0.16);
    }
    return;
  }
  const x = (p.x - b.x) / (d || 1),
    z = (p.z - b.z) / (d || 1);
  e.a.rotation.y = Math.atan2(x, z);
  if (
    d < 6.4 &&
    d > 0.08 &&
    abs(p.y - b.y) < 2.78 &&
    e.cd <= 0 &&
    clearRay(b, p)
  ) {
    e.ax = x;
    e.az = z;
    e.wind = 0.57;
    strikeSound("iron", 1.82, 0.18);
    ring(b, brass, 1.18);
    return;
  }
  b.x += (e.q.x + 1.4 * sin(time * 2.5) - b.x) * dt * 2.7;
  b.z += (e.q.z + 1.15 * cos(time * 2) - b.z) * dt * 2.7;
  b.y = e.q.y + 0.54 + 0.34 * sin(time * 4);
}
// The condemned still hang from the tithe posts.
function gibbet(x, y, z, angle, wallMounted = false) {
  const a = group(stat, x, y, z);
  a.rotation.y = angle;
  if (!wallMounted) box(a, basalt, 0, 1.9, -0.38, 2.52, 4.92, 0.55);
  box(a, boards, 0, 2.92, -0.05, 2.81, 0.32, 0.2);
  const head = muzzle(
    a,
    skullTone,
    ivory,
    -0.056,
    2.32,
    0.19,
    0.54,
    0.677,
    0.56,
  );
  head.rotation.set(0.53, -0.42, 0.27);
  cyl(a, ivory, 0, 1.69, 0.06, 0.12, 1.25);
  ball(a, ivory, 0, 1.08, 0.04, 0.64, 0.27, 0.39);
  for (let i = 0; i < 6; i++)
    mesh(
      a,
      hoop,
      ivory,
      0,
      1.97 - i * 0.118,
      0.11,
      0.84 - 0.034 * i,
      0.52,
      0.86,
    ).rotation.x = 1.41;
  for (const side of [-1, 1]) {
    const arm = group(a, 0.36 * side, 1.97, 0.13);
    ball(arm, ivory, 0, 0, 0, 0.19);
    cyl(arm, ivory, side * 0.19, 0.22, 0, 0.091, 0.64).rotation.z =
      -side * 0.71;
    for (let k of [-1, 1])
      cyl(arm, ivory, side * 0.692 + k * 0.032, 0.7, 0, 0.047, 0.8).rotation.z =
        -side * 0.46;
    cyl(arm, steel, side * 0.985, 0.94, 0, 0.219, 0.17);
    for (let i = 0; i < 5; i++)
      mesh(
        arm,
        hoop,
        brass,
        side * 0.985,
        1.05 + i * 0.123,
        0,
        0.146,
        0.204,
        0.45,
      ).rotation.y = (i % 2) * 1.1;
    cyl(a, ivory, side * 0.27, 0.756, 0.073, 0.115, 0.75).rotation.z =
      side * 0.19;
    ball(a, ivory, side * 0.347, 0.41, 0.109, 0.158);
    if (side < 0) cyl(a, ivory, side * 0.32, 0.103, 0.08, 0.096, 0.608);
  }
}
// A leaking monk whose missing face is repeated down the body.
function sexton(q) {
  const a = group(world, q.x, q.y, q.z);
  const head = group(a, 0, 1.76, 0.14);
  tip(a, stitched, 0, 0.85, 0, 1.41, 1.76, 1.12);
  muzzle(head, maw, tendon, 0, 0, 0, 0.65, 0.82, 0.59);
  for (const side of [-1, 1]) {
    tip(head, ivory, side * 0.21, 0.48, -0.063, 0.13, 0.61).rotation.z =
      -side * 0.38;
    cyl(a, tendon, side * 0.428, 1.1, 0.048, 0.193, 1.12).rotation.z =
      side * 0.28;
    muzzle(a, skullTone, ivory, side * 0.562, 0.52, 0.125, 0.253, 0.393, 0.32);
  }
  muzzle(a, iris, tendon, 0, 1.04, 0.321, 0.52, 0.484, 0.359);
  motion.push((t) => {
    a.visible = gap(a.position) < 24;
    if (a.visible) {
      a.rotation.y = Math.atan2(p.x - q.x, p.z - q.z);
      head.rotation.z = 0.25 * sin(2 * t);
      head.position.y = 1.82 + 0.055 * sin(4 * t);
    }
  });
  place(
    q.x,
    q.y,
    q.z,
    4.5,
    level === 1
      ? "Brother Seam • I kept my tongue. The abbess kept the rest."
      : "Brother Seam • Her cask-rind turns steel. Dash through the bile when her gullet splits.",
  );
}
function abbess(q) {
  // Two-phase Plague Broodmother: Phase 1 (The Cask Mother, armored barrel-slime)
  // sheds its cask at 0 HP into Phase 2 (Broodmother Unbound, 64 HP real bar + Frenzy <= 50%).
  const a = group(world, 0, q.y, q.z - 1.5),
    body = group(a, 0, 1.55, 0),
    shell = group(a, 0, 1.55, 0),
    core = group(a, 0, 1.6, 0.92),
    swarm = group(a, 0, 2.35, 0);
  const e = {
    q,
    a,
    body,
    shell,
    core,
    swarm,
    boss: 4,
    phase: 1,
    frenzy: false,
    state: "stalk",
    timer: 1.15,
    sub: 0,
    windowDmg: 0,
    wings: [],
    staves: [],
    arms: [],
    motes: [],
    hp: 42,
    total: 42,
    cd: 1.2,
    count: 0,
    flash: 0,
    wave: 0,
    secondWave: false,
  };
  // Phase 1 & shared toxic mother-blob torso studded with blisters & sunken skulls.
  ball(body, sludge, 0, -0.05, 0, 3.25, 2.65, 2.95);
  ball(body, pits[1], 0, 0.72, -0.15, 2.45, 1.85, 2.25);
  for (let i = 0; i < 8; i++) {
    const t = (i * pi) / 4;
    ball(body, sludge, 1.18 * cos(t), -0.68, 1.08 * sin(t), 1.15, 0.96, 1.15);
    ball(
      body,
      0xd4e65b,
      1.12 * cos(t + 0.35),
      0.55 + 0.34 * sin(i * 2.1),
      1.02 * sin(t + 0.35),
      0.24,
      0.28,
      0.24,
      false,
    );
  }
  const face = muzzle(body, sludgeFace, sludge, 0, 0.14, 0.94, 1.92, 1.72, 1.32);
  face.rotation.x = -0.14;
  // Inner glowing horror core (revealed when barrel carapace / rib-scythes split open).
  muzzle(core, maw, tendon, 0, -0.12, 0.25, 1.56, 1.62, 1.05);
  ball(core, 0xb8ff3c, 0, -0.08, 0.48, 0.56, 0.74, 0.42, false);
  for (let i = -1; i <= 1; i++) {
    const eye = muzzle(
      core,
      iris,
      tendon,
      i * 0.62,
      0.86 - abs(i) * 0.24,
      0.16,
      0.66,
      0.72,
      0.62,
    );
    eye.rotation.z = -i * 0.38;
  }
  batch(core);
  core.visible = false;
  batch(body);
  // Phase 1 hinged iron-and-oak barrel carapace (6 armored staves clamping shut).
  for (let i = 0; i < 6; i++) {
    const ang = (i * pi) / 3;
    const pivotStave = group(shell);
    pivotStave.rotation.y = ang;
    const plate = group(pivotStave, 0, 0, 1.58);
    box(plate, oak, 0, 0, 0, 1.32, 2.72, 0.32);
    box(plate, boards, 0, 0, 0.14, 1.12, 2.52, 0.12);
    for (const y of [-0.95, 0, 0.95])
      box(plate, brass, 0, y, 0.17, 1.38, 0.18, 0.18);
    tip(plate, ivory, 0, 1.52, 0.12, 0.32, 0.72, 0.28).rotation.x = 0.22;
    if (i % 2 === 0) bones(plate, 0, 0.32, 0.24);
    batch(plate);
    e.staves.push(plate);
  }
  // Six articulated ivory-and-tendon scythe-ribs (unfold into Phase 2 arachnid cage).
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const rib = group(a, side * 1.08, 2.15 - j * 0.52, 0.08 - j * 0.18);
      e.arms.push({ rib, side, j });
      cyl(rib, ivory, side * 0.62, 0.16, 0.08, 0.21, 1.48).rotation.z =
        -side * 1.28;
      ball(rib, tendon, side * 1.28, 0.34, 0.12, 0.44);
      tip(rib, ivory, side * 1.68, 0.76, 0.28, 0.28, 1.46).rotation.z =
        -side * 0.58;
      ball(rib, 0xb8ff3c, side * 1.88, 1.24, 0.36, 0.16, 0.22, 0.16, false);
      batch(rib);
    }
  }
  // Phase 2 orbiting brood-swarm: 5 hovering toxic skull-pustules.
  for (let i = 0; i < 5; i++) {
    const mote = group(swarm);
    ball(mote, sludge, 0, 0, 0, 0.78, 0.72, 0.78);
    muzzle(mote, skullTone, tendon, 0, 0.05, 0.26, 0.46, 0.52, 0.42);
    for (const s of [-1, 1])
      ball(mote, 0xc6ff2b, s * 0.11, 0.1, 0.46, 0.11, 0.09, 0.08, false);
    batch(mote);
    e.motes.push(mote);
  }
  swarm.visible = false;
  // The Broodmother's attack boundary is a broken stream of venom; the
  // separate gold core marker still means safe to dash in and punish.
  const mark = (e.mark = group(world, 0, 0.105, q.z - 1.5));
  const wave = windMesh(mark, "circle", 0xbc942d);
  wave.scale.set(0.5, 1, 0.5);
  mark.visible = false;
  const signal = (e.openSignal = group(a, 0, 4.35, 0));
  const pointer = mesh(signal, cone, 0xffe185, 0, 0, 0, 0.64, 0.76, 0.64, false);
  pointer.rotation.z = pi;
  signal.visible = false;
  const coreRing = (e.coreRing = group(world, 0, 0.12, q.z - 1.5));
  mesh(coreRing, hoop, 0xffd164, 0, 0, 0, 1, 1, 1.2, false).rotation.x = pi / 2;
  mesh(coreRing, hoop, 0xfff0a2, 0, 0.025, 0, 0.82, 0.82, 1, false).rotation.x =
    pi / 2;
  coreRing.visible = false;
  const snapRing = (e.snapRing = group(world, 0, 0.115, q.z - 1.5));
  const snapEdge = windMesh(snapRing, "circle", 0xda7848);
  snapEdge.scale.set(0.5, 1, 0.5);
  snapRing.visible = false;
  const moat = (e.moat = group(world, 0, 0.045, q.z - 1.5));
  windMesh(moat, "circle", 0x9ba543).scale.set(4.25, 1, 4.25);
  for (let i = 0; i < 12; i++) {
    const t = (i * pi) / 6;
    cyl(moat, sludge, cos(t) * 3.05, 0, sin(t) * 3.05, 2.05, 0.05, 2.05, false);
    ball(
      moat,
      0xc6ff2b,
      cos(t + 0.25) * 3.1,
      0.09,
      sin(t + 0.25) * 3.1,
      0.24,
      0.16,
      0.24,
      false,
    );
  }
  batch(moat);
  moat.visible = false;
  enemies.push(e);
  markWarden(e);
  // 24x24 Poison Cistern Sanctum arena architecture & reusable dark-fantasy horror dressing.
  // Central drainage grate inlay (kept below y=0.052 combat telegraphs).
  box(stat, ink, 0, 0.008, q.z, 11.4, 0.016, 11.4);
  for (let i = -3; i <= 3; i++) {
    box(stat, steel, i * 1.55, 0.014, q.z, 0.28, 0.018, 11.1);
    box(stat, steel, 0, 0.014, q.z + i * 1.55, 11.1, 0.018, 0.28);
  }
  for (const s of [-1, 1]) {
    box(stat, brass, s * 5.75, 0.022, q.z, 0.22, 0.03, 11.6);
    box(stat, brass, 0, 0.022, q.z + s * 5.75, 11.6, 0.03, 0.22);
    // Hidden cordials on the flanks and near the entrance, clear of the refuge plinths.
    crate(q, s * 9.1, 2.4, true);
    crate(q, s * 9.1, -5.9, true);
    crate(q, s * 5.2, 9.2, true);
    crate(q, s * 8.25, 6.5, true);
    crate(q, s * 7.30, -9.1, true);
    crate(q, s * 10.1, -2.7, true);
    // Flanking toxic sluice-towers, prison cages, leaking sludge falls, and hanging gibbets.
    for (const dz of [-5.2, 4.4]) {
      const tower = group(stat, s * 12.6, 0, q.z + dz);
      tower.rotation.y = (-s * pi) / 2;
      box(tower, 0x262429, 0, 3.6, 0, 4.6, 8.2, 1.3);
      box(tower, prison, 0, 3.2, 0.68, 3.8, 4.4, 0.18);
      box(tower, sludge, 0, 1.4, 0.78, 1.45, 3.2, 0.16);
      muzzle(tower, dz < 0 ? iris : skullTone, tendon, 0, 6.2, 0.72, 1.9, 1.6, 1.3);
      for (const k of [-1, 1]) cyl(tower, brass, k * 2.05, 3.5, 0.65, 0.28, 8.6);
      lightPool(s * 10.9, 2.2, q.z + dz, 0x8ad63a, 14, 9);
    }
    gibbet(s * 11.2, 0.35, q.z - 0.5, -s * 1.42);
    // Sovereign Bile Shrine framing the north gate.
    const shrine = group(stat, s * 5.4, 0, q.z - 11.2);
    box(shrine, prison, 0, 3.4, 0, 4.8, 7.2, 0.65);
    muzzle(shrine, maw, sludge, 0, 5.2, 0.36, 2.1, 1.7, 1.45);
    prop("banner_patternA_red", s * 5.4, 2.2, q.z - 10.6, 0.95);
    // 4 climbable corner stone refuge plinths (outside the boss roaming box).
    for (const sz of [-1, 1]) {
      const rx = s * 9.8,
        rz = q.z + sz * 9.2;
      box(stat, 0x28252a, rx, 0.56, rz, 2.8, 1.12, 2.8);
      box(stat, ivy, rx, 1.15, rz, 2.76, 0.14, 2.76);
      box(stat, brass, rx, 1.09, rz, 2.86, 0.08, 2.86);
      keepClear(rx, rz, 2.8, 2.8, 1.22);
      candles(rx + s * 0.95, 1.22, rz + sz * 0.95, 0.78);
      prop("barrel_small_stack", rx + s * 0.55, 1.22, rz - sz * 0.75, 0.62, s * 0.5);
    }
  }
  place(
    0,
    0,
    q.z + 10.5,
    4.5,
    "The Cask Mother • Smash crates for cordials. Dash-strike when the gold marker appears.",
  );
}
function startBroodTransform(e, b) {
  e.state = "transform";
  e.timer = 2.1;
  e.windowDmg = 0;
  e.wave = 0;
  e.secondWave = false;
  e.shell.visible = false;
  e.core.visible = true;
  e.swarm.visible = true;
  e.openSignal.visible = e.mark.visible = e.coreRing.visible =
    e.snapRing.visible = e.moat.visible = false;
  shock = 0.28;
  hitStop = 0.08;
  bossWake(b, "circle", 0xad923d, 5.2);
  blood(b, 24, 0x9acf37);
  blood(b, 14, boards);
  for (let i = 0; i < 8; i++) {
    const splinter = box(world, i % 2 ? boards : brass, b.x, b.y + 1.4, b.z, 0.18, 0.95, 0.14);
    splinter.rotation.z = i * 0.9;
    splats.push({
      a: splinter,
      vel: new T.Vector3(cos((i * pi) / 4) * 6, 4.5 + (i % 3), sin((i * pi) / 4) * 6),
      life: 0.95,
      y: b.y + 0.05,
    });
  }
  strikeSound("iron", 0.55, 0.75);
  strikeSound("bone", 0.52, 0.72, 0.04);
  strikeSound("groan", 0.44, 0.85, 0.08);
  // Spawn a second-wind cordial at the south arena rim if none remains.
  pickup(e.q, "heal", 0, 10.1).reserveAtFull = true;
  say("Carapace shattered • Something crawls out!");
}
function broodSpit(e, b, count, spread, speed) {
  const baseAngle = Math.atan2(p.x - b.x, p.z - b.z);
  for (let i = 0; i < count; i++) {
    const f = count > 1 ? i / (count - 1) - 0.5 : 0;
    const ang = baseAngle + f * spread * 2;
    const ax = sin(ang),
      az = cos(ang);
    const a = group(world, b.x + ax * 1.4, b.y + 1.05, b.z + az * 1.4);
    a.rotation.y = ang;
    ball(a, 0x9eff2a, 0, 0, 0, 0.44, 0.36, 0.62, false);
    mesh(a, gem, 0xdfff78, 0, 0, 0.25, 0.28, 0.26, 0.44, false);
    missiles.push({
      source: e,
      a,
      x: ax,
      z: az,
      slope: 0,
      speed,
      venom: true,
      life: 1.95,
    });
  }
  noiseSweep(1680, 260, 0.26, 0.26);
  strikeSound("gurgle", e.frenzy ? 1.18 : 0.86, 0.46);
}
function spawnBroodlings(e, b, limit) {
  const active = enemies.filter((v) => v.kind === "mini").length;
  for (const s of [-1, 1]) {
    if (active + (s > 0 ? 2 : 1) > limit) continue;
    const mx = clamp(b.x + s * 2.1, -9.5, 9.5),
      mz = clamp(b.z + 1.2, e.q.z - 8.5, e.q.z + 8.5);
    spawnFoe(e.q, "mini", false, mx, mz);
  }
}
function abbessStep(e, b, d, dt) {
  if (!inside(e.q, p.x, p.z, 0.25)) return;
  const p2 = e.phase === 2,
    frenzy = e.frenzy,
    open = e.state === "open",
    snap = e.state === "snap";
  // Animate organic breathing, barrel carapace clamping/splitting, rib scythes, and orbiting swarm.
  e.body.scale.y = open
    ? 0.78 + 0.04 * sin(time * 11)
    : e.state === "surge"
      ? 1.16 + 0.06 * sin(time * 16)
      : 1 + 0.055 * sin(time * (frenzy ? 9 : 5));
  e.body.scale.x = e.body.scale.z = open ? 1.12 : 1 - 0.03 * sin(time * 5);
  e.core.visible = open || p2 || e.state === "transform";
  e.core.scale.setScalar(open ? 1.14 + 0.06 * sin(time * 14) : 1);
  if (e.shell.visible) {
    e.shell.rotation.y += dt * (open ? 0.2 : 1.05);
    const targetR = open ? 2.48 : 1.56,
      targetTilt = open ? -0.72 : 0.14;
    for (const plate of e.staves) {
      plate.position.z += (targetR - plate.position.z) * min(1, dt * 11);
      plate.rotation.x += (targetTilt - plate.rotation.x) * min(1, dt * 11);
    }
  }
  for (const { rib, side, j } of e.arms) {
    const goalZ = open
      ? side * -1.32
      : snap
        ? side * 0.62
        : p2
          ? side * (0.28 + 0.22 * sin(time * (frenzy ? 12 : 6.5) + j))
          : side * (-0.34 + 0.14 * sin(time * 5 + j));
    rib.rotation.z += (goalZ - rib.rotation.z) * min(1, dt * 10);
  }
  if (e.swarm.visible) {
    e.swarm.rotation.y += dt * (frenzy ? 4.4 : open ? 1.4 : 2.6);
    const orbitR = open ? 4.9 : frenzy ? 2.65 : 2.35;
    const orbitY = open ? 1.65 : 0.15;
    e.motes.forEach((mote, i) => {
      const ang = (i * 2 * pi) / e.motes.length;
      mote.position.set(
        cos(ang) * orbitR,
        orbitY + 0.35 * sin(time * (frenzy ? 9 : 4.5) + i * 1.4),
        sin(ang) * orbitR,
      );
      mote.rotation.y = -ang + pi / 2;
    });
  }
  // Transformation sequence (Phase 1 -> Phase 2): invulnerable metamorphosis + real health bar refill!
  if (e.state === "transform") {
    e.timer = max(0, e.timer - dt);
    const f = 1 - e.timer / 2.1;
    e.a.scale.setScalar(1 + 0.28 * smooth(f));
    e.a.rotation.y += dt * 4.5 * (1 - f * 0.6);
    e.total = 64;
    e.hp = max(1, Math.round(64 * smooth(f)));
    if (e.timer <= 0) {
      e.phase = 2;
      e.hp = e.total = 64;
      e.state = "stalk";
      e.timer = 0.85;
      bossWake(b, "circle", 0xad923d, 5.5);
      shock = 0.22;
      strikeSound("groan", 0.46, 0.85);
      say("Broodmother Unbound • True form revealed!");
    }
    return;
  }
  // Active expanding shockwave ring (can overlap with stalk/volley transitions cleanly).
  if (e.wave > 0) {
    const maxR = p2 ? 11.4 : 10.2;
    const radius = (1 - e.wave) * maxR;
    e.mark.scale.set(radius * 2, 1, radius * 2);
    if (
      !e.spent &&
      abs(gap(e.mark.position) - radius) < 0.66 &&
      p.y < e.q.y + 0.92
    ) {
      e.spent = true;
      perfect();
      hurt(1);
    }
    e.wave = max(0, e.wave - dt * (frenzy ? 1.68 : p2 ? 1.38 : 1.12));
    if (!e.wave) {
      if (e.secondWave) {
        e.secondWave = false;
        e.wave = 1;
        e.spent = false;
        e.mark.position.set(b.x, e.q.y + 0.105, b.z);
        strikeSound("body", 0.56, 0.78);
        shock = 0.12;
      } else {
        e.mark.visible = false;
        if (e.state === "surge") {
          e.state = "volley";
          e.timer = frenzy ? 0.5 : p2 ? 0.62 : 0.72;
          e.sub = 0;
        }
      }
    }
  }
  // Toxic bile moat during open window: walking through poisons & damages; Dash passes safely!
  if (open && e.moat.visible) {
    e.moat.position.set(b.x, e.q.y + 0.045, b.z);
    if (d > 1.85 && d < 4.25 && p.y < e.q.y + 0.45 && dash <= 0) {
      poison = max(poison, 0.42);
      hurt(1);
    }
  }
  e.timer -= dt;
  if (e.state === "stalk") {
    e.a.rotation.y = Math.atan2(p.x - b.x, p.z - b.z);
    if (d > 2.4) {
      const spd = frenzy ? 6.4 : p2 ? 4.6 : 3.1;
      const k = (dt * spd) / d;
      b.x = clamp(b.x + (p.x - b.x) * k, -7.2, 7.2);
      b.z = clamp(b.z + (p.z - b.z) * k, e.q.z - 6.5, e.q.z + 6.5);
    }
    if (e.timer <= 0) {
      e.state = "surge";
      e.sub = 0;
      e.timer = frenzy ? 0.55 : p2 ? 0.74 : 0.85;
      e.leapStart = b.clone();
      e.leapTarget = new T.Vector3(
        clamp(p.x, -7.2, 7.2),
        e.q.y,
        clamp(p.z, e.q.z - 6.5, e.q.z + 6.5),
      );
      e.mark.visible = true;
      e.mark.position.set(
        p2 ? e.leapTarget.x : b.x,
        e.q.y + 0.105,
        p2 ? e.leapTarget.z : b.z,
      );
      strikeSound("bone", 0.52, 0.42);
    }
    return;
  }
  if (e.state === "surge") {
    if (e.sub === 0) {
      // Wind-up telegraph before bile ring or Phase 2 leap.
      e.mark.scale.set(1.2 + max(0, e.timer) * 5.2, 1, 1.2 + max(0, e.timer) * 5.2);
      if (e.timer <= 0) {
        if (p2) {
          e.sub = 1;
          e.timer = frenzy ? 0.36 : 0.48;
          e.leapDur = e.timer;
          noiseSweep(480, 120, 0.3, 0.3);
        } else {
          e.sub = 2;
          e.wave = 1;
          e.spent = false;
          e.count++;
          e.mark.position.set(b.x, e.q.y + 0.105, b.z);
          for (const s of [-1, 1])
            bile(
              new T.Vector3(
                clamp(p.x + s * 2.5, -8.5, 8.5),
                e.q.y,
                clamp(p.z - 0.8, e.q.z - 8, e.q.z + 8),
              ),
            );
          strikeSound("groan", 0.48, 0.68);
          strikeSound("body", 0.5, 0.88);
          shock = 0.15;
        }
      }
      return;
    }
    if (e.sub === 1) {
      // Phase 2 parabolic Venom Leap Slam.
      const f = clamp(1 - e.timer / e.leapDur, 0, 1);
      b.x = e.leapStart.x + (e.leapTarget.x - e.leapStart.x) * f;
      b.z = e.leapStart.z + (e.leapTarget.z - e.leapStart.z) * f;
      b.y = e.q.y + sin(f * pi) * 4.2;
      if (e.timer <= 0) {
        b.y = e.q.y;
        e.sub = 2;
        e.wave = 1;
        e.secondWave = frenzy;
        e.spent = false;
        e.mark.position.set(b.x, e.q.y + 0.105, b.z);
        if (gap(b) < 2.6 && p.y < e.q.y + 1.1) {
          perfect();
          hurt(1);
        }
        bile(b);
        spawnBroodlings(e, b, frenzy ? 4 : 3);
        strikeSound("body", 0.45, 0.92);
        strikeSound("groan", 0.46, 0.72);
        shock = 0.2;
      }
    }
    return;
  }
  if (e.state === "volley") {
    e.a.rotation.y = Math.atan2(p.x - b.x, p.z - b.z);
    if (e.timer <= 0) {
      if (e.sub === 0) {
        broodSpit(
          e,
          b,
          p2 ? 5 : 3,
          p2 ? 0.72 : 0.58,
          frenzy ? 11.2 : p2 ? 10.1 : 9.2,
        );
        if (!p2) spawnBroodlings(e, b, 3);
        if (frenzy) {
          e.sub = 1;
          e.timer = 0.36;
          return;
        }
      } else {
        broodSpit(e, b, 4, 0.68, 11.6);
      }
      // Enter vulnerable open window!
      e.state = "open";
      e.core.visible = true;
      e.windowDmg = 0;
      e.openDur = frenzy ? 2.45 : p2 ? 2.85 : 3.25;
      e.timer = e.openDur;
      e.openSignal.visible = e.coreRing.visible = true;
      e.coreRing.position.set(b.x, e.q.y + 0.12, b.z);
      e.coreRing.scale.set(6.6, 1, 6.6);
      e.moat.visible = true;
      e.moat.position.set(b.x, e.q.y + 0.045, b.z);
      bossWake(b, "circle", 0x9aa24c, 3.2);
      strikeSound("gurgle", 0.72, 0.55);
    }
    return;
  }
  if (e.state === "open") {
    const frac = clamp(e.timer / e.openDur, 0, 1);
    e.openSignal.position.y = 4.35 + sin(time * 8) * 0.17;
    e.coreRing.position.set(b.x, e.q.y + 0.12, b.z);
    e.coreRing.scale.set(3.2 + frac * 3.4, 1, 3.2 + frac * 3.4);
    if (e.timer <= 0) {
      e.state = "snap";
      e.timer = frenzy ? 0.42 : p2 ? 0.5 : 0.58;
      e.openSignal.visible = e.coreRing.visible = false;
      e.snapRing.visible = true;
      e.snapRing.position.set(b.x, e.q.y + 0.115, b.z);
      e.snapRing.scale.set(7.6, 1, 7.6);
      strikeSound("iron", 0.72, 0.48);
    }
    return;
  }
  if (e.state === "snap") {
    e.snapRing.position.set(b.x, e.q.y + 0.115, b.z);
    e.snapRing.rotation.y += dt * 1.8;
    if (e.timer <= 0) {
      e.snapRing.visible = false;
      e.moat.visible = false;
      if (gap(b) < 3.8 && p.y < e.q.y + 1.5) {
        perfect();
        hurt(frenzy ? 2 : 1);
      }
      bossWake(b, "circle", 0xe57845, 3.8);
      strikeSound("iron", 0.62, 0.62);
      strikeSound("body", 0.54, 0.75);
      shock = 0.14;
      e.state = "stalk";
      e.timer = frenzy ? 0.55 : p2 ? 0.85 : 1.15;
    }
  }
}
function treasure(q) {
  const a = group(world, q.x + 0.93, q.y, q.z + 0.93);
  cask(a, 0, 0);
  mesh(a, gem, 0xffd791, 0, 0.62, 0.55, 0.31, 0.49, 0.11, false);
  batch(a);
  casks.push(a);
}
// Region hazards share a cycle but require different responses.
// Dark iron grates commit to one cycle when stepped on. A sprint clears
// the teeth. A leaping player can deliberately set them off under a porter.
let plates = [];
function grate(q) {
  const base = group(stat, q.x, q.y + 0.039, q.z),
    rack = group(world, q.x, q.y + 0.055, q.z), old=level===3 || level===11 || level===12;
  box(base, ink, 0, 0, 0, 3.54, 0.065, 3.54);
  for (let j = -2; j <= 2; j++) {
    if(old)belfryHardware(base,j*.68,.043,0,.26,.061,3.41);
    else box(base, steel, j * 0.68, 0.043, 0, 0.26, 0.061, 3.41);
    for (let k = -1; k <= 1; k++){
      if(old)belfryPart(rack,cone,"fang",j*.68,.69,k*1.03,.39,1.4,.39);
      else tip(rack, 0xb5ada0, j * 0.68, 0.69, k * 1.03, 0.39, 1.4, 0.39);
    }
  }
  for (let side of [-1, 1])
    box(base, brass, 0, 0.05, side * 1.65, 3.49, 0.07, 0.118);
  const lamp = mesh(
    world,
    hoop,
    0xff481b,
    q.x,
    q.y + 0.147,
    q.z,
    3,
    3,
    1,
    false,
  );
  lamp.rotation.x = pi / 2;
  batch(rack);
  rack.scale.y = 0.12;
  lamp.visible = false;
  plates.push({ q, rack, lamp, left: 0 });
}
function springPlates(dt) {
  for (const v of plates) {
    const { q, rack, lamp } = v;
    if(q.host){
      rack.visible=rangeXZ(q)<24&&abs(p.y-q.y)<10;
      if(!rack.visible){lamp.visible=false;v.left=0;v.latched=false;continue}
    }
    if (v.left <= 0) {
      const loaded =
        (floor === (q.host??q) && inside(q, p.x, p.z, -0.46)) ||
        enemies.some(
          (e) =>
            e.porter &&
            e.q === q &&
            inside(q, e.a.position.x, e.a.position.z, -0.51),
        );
      if (!loaded) {
        v.latched = false;
        continue;
      }
      if (v.latched) continue;
      v.latched = true;
      v.left = 2.1;
      if (gap(q) < 13) strikeSound("iron", 1.58, 0.22);
    }
    const old = v.left;
    v.left = max(0, old - dt);
    const t = 2.1 - v.left,
      up = t >= 0.44 && t < 0.97;
    lamp.visible = t < 0.97;
    lamp.scale.x = lamp.scale.y = min(3.3, 0.52 + t * 6);
    rack.scale.y =
      0.12 + 0.91 * clamp(min((t - 0.404) * 21, (1.06 - t) * 8), 0, 1);
    if (old > 1.66 && v.left <= 1.66) {
      if (gap(q) < 13) strikeSound("iron", 0.78, 0.44);
      for (const e of enemies)
        if (e.porter && inside(q, e.a.position.x, e.a.position.z, -0.4)) {
          e.freeze = 1.85;
          e.cd = 2.6;
          e.wind = e.wave = 0;
          e.mark.visible = false;
          e.exposed = 2.6;
          ring(e.a.position, 0xffcb71, 2.4);
        }
    }
    if (
      up &&
      inside(q, p.x, p.z, -0.53) &&
      p.y >= q.y - 0.1 &&
      p.y < q.y + 1.09
    )
      hurt(1);
  }
}
function porter(q) {
  const e = spawnFoe(q, "z");
  e.porter = true;
  e.hp = e.total = 26;
  e.coins = 120;
  e.wind = e.wave = e.exposed = 0;
  e.a.scale.set(2.07, 1.79, 2.07);
  const bier = group(e.model.root, 0, 1.28, -0.35);
  box(bier, oak, 0, 0, 0, 1.08, 1.86, 0.46);
  for (const side of [-1, 1]) {
    box(bier, steel, 0, side * 0.64, 0, 1.14, 0.136, 0.51);
    box(bier, brass, side * 0.49, 0, 0, 0.067, 1.89, 0.5);
    ball(bier, steel, side * 0.56, 0.23, 0.31, 0.52, 0.52, 0.55);
    tip(bier, boneTone, side * 0.58, 0.56, 0.31, 0.17, 0.5, 0.18);
  }
  box(bier, brass, 0, 0, -0.249, 0.097, 1.11, 0.05);
  box(bier, brass, 0, 0.21, -0.249, 0.51, 0.096, 0.05);
  batch(bier);
  e.mark = mesh(world, hoop, 0xff6422, q.x, q.y + 0.13, q.z, 1, 1, 1, false);
  e.mark.rotation.x = pi / 2;
  e.mark.visible = false;
  place(
    0,
    q.y,
    q.z + 9,
    4.7,
    "Pallbearer • Jump the wave. Lure him onto iron teeth.",
  );
}
function porterStep(e, dt, b, d, seen) {
  e.exposed -= dt;
  if (e.freeze > 0) return;
  e.phase += dt * 2.7;
  if (e.wind > 0) {
    e.wind = max(0, e.wind - dt);
    e.mark.scale.set(1.3 + e.wind * 6, 1.3 + e.wind * 6, 1);
    if (!e.wind) {
      e.wave = 0.75;
      e.cd = 2.48;
      e.spent = false;
      strikeSound("body", 0.51, 0.85);
      strikeSound("iron", 0.47, 0.36);
      if (d < 8) shock = max(shock, 0.132);
    }
  } else if (e.wave > 0) {
    e.wave = max(0, e.wave - dt);
    const r = (0.75 - e.wave) * 8;
    e.mark.scale.set(2 * r, 2 * r, 2.3);
    if (
      !e.spent &&
      abs(d - r) < 0.61 &&
      abs(p.y - b.y) < 0.8 &&
      clearRay(b, p)
    ) {
      e.spent = true;
      perfect();
      hurt(2);
    }
    if (!e.wave) {
      e.mark.visible = false;
      e.exposed = 1.26;
    }
  } else if (seen && abs(p.y - b.y) < 2.1) {
    const x = (p.x - b.x) / (d || 1),
      z = (p.z - b.z) / (d || 1);
    e.a.rotation.y = Math.atan2(x, z);
    if (d < 4.94 && e.cd <= 0) {
      e.wind = 1.13;
      e.mark.visible = true;
      e.mark.position.set(b.x, b.y + 0.13, b.z);
      e.mark.scale.set(8.08, 8.08, 1);
      strikeSound("groan", 0.54, 0.45);
    } else if (d > 1.53 && e.exposed <= 0)
      walkFoe(e, b.x + x * dt * 1.62, b.z + z * dt * 1.62);
  }
}
let vents = [];
function vent(q,hot=false) {
  const fire = hot || districts[level] === 2;
  const a = group(stat, q.x, q.y + 0.021, q.z),
    jet = group(world, q.x, q.y + 0.042, q.z);
  cyl(a, ink, 0, 0, 0, 2.52, 0.04);
  for (let i = -2; i <= 2; i++)
    box(a, steel, i * 0.42, 0.028, 0, 0.19, 0.038, 2.27 - abs(i) * 0.27);
  const color = fire ? 0xe36a2d : 0xa3a735;
  const warning = mesh(a, hoop, brass, 0, 0.07, 0, 2.7, 2.7, 1);
  warning.rotation.x = pi / 2;
  for (let j = 0; j < 7; j++) {
    const t = (2 * pi * j) / 7;
    const vent = ball(
      jet,
      fire ? pits[2] : sludge,
      0.71 * cos(t),
      0.51,
      0.71 * sin(t),
      0.49,
      1.08 + 0.39 * sin(3 * t),
      0.41,
    );
    vent.rotation.x = 0.21 * sin(t);
    vent.rotation.z = -0.21 * cos(t);
    ball(
      jet,
      color,
      0.69 * cos(t),
      1.16 + 0.29 * cos(t * 4),
      0.69 * sin(t),
      0.105,
      0.18,
      0.11,
      false,
    );
  }
  ball(jet, fire ? pits[2] : sludge, 0, 0.69, 0, 1.08, 1.59, 1.02);
  mesh(jet, hoop, color, 0, 0.14, 0, 2.47, 2.47, 0.74, false).rotation.x =
    pi / 2;
  batch(jet);
  vents.push({ q, jet, fire });
}
function cycleVents() {
  for (let v of vents) {
    const { q, jet, fire } = v;
    let phase = (time + abs(q.z) * 0.18) % 3.28;
    const firing = phase >= 2.36;
    jet.visible = phase > 1.47;
    jet.scale.y = firing
      ? 0.82 + 0.14 * sin(time * 27)
      : 0.035 + 0.14 * (phase - 1.47);
    if (firing && !v.active && gap(q) < 10) noiseSweep(240, 1700, 0.48, 0.21);
    v.active = firing;
    if (
      firing &&
      gap(q) < 1.21 &&
      p.y > q.y - 0.2 &&
      p.y < q.y + 1.47 &&
      dash <= 0
    ) {
      if (!fire) poison = 0.84;
      hurt(fire ? 2 : 1);
    }
  }
}
const cellarY = -3.44;
function pitDepth(n) {
  const d = districts[n];
  return d < 0 ? cellarY : n === 7 ? -18.5 : n === 9 ? harborWaterY : n === 11 ? swampWaterY : n === 12 ? -11.2 : n === 2 ? -10.6 : [-6.6, -7.4, -4.25, -12.4][d];
}
let pitY = cellarY;
const sinkNames = [
  "The Bone Tithe",
  "The Bile Sluice",
  "The Kiln",
  "The Choir Below",
  "The Wine Cellar",
];
const sinkLines = [
  "The pit has room for one more skull.",
  "The dregs have eaten through your boots.",
  "The bellows scatter your ashes.",
  "The choir has found its missing voice.",
  "Frida has fished you out again.",
];
const spray = [0xebc19c, 0xb6eb46, 0xff6d17, 0x71e5dc, 0xc79955];
let sinkHeight = cellarY;
let sinking = 0,
  deathLine = "",
  pitKind = 0,
  fallFade = 0,
  fallVX = 0, fallVZ = 0;
const voidDrop = 1.6, voidBlack = new T.Color(0x060409);
const hazardLengths = [0.43, 0.49, 0.36, 0.43, 0.40];
const poolPlane = new T.PlaneGeometry(1, 1).rotateX(-pi / 2);
function depths() {
  const d = districts[level];
  const k = pitKind = level === 12 ? 1 : d < 0 ? 4 : d, cellar = k === 4;
  pitY = pitDepth(level);
  if(jungle){jungleDeepWater(pitY);return;}
  if (level === 7) return; // A failure altitude, not a physical floor.
  const y = pitY, pool = group(world);
  pool.name = cellar ? "Wine cellar floor" : "Lethal floor";
  const mat = surfaceMaterial(level === 2 ? vaultFlood : (pits[k] ?? boards));
  // One batched mesh, no extra lamps or transparency passes.
  const apron = level === 9 || rootSwamp ? 4 : 1, near = level === 9 ? 38 : rootfall ? 22 : extent.maxZ + 8;
  for (let x = Math.floor(extent.minX / 8) - apron; x <= Math.ceil(extent.maxX / 8) + apron; x++)
    for (let j = 0; j < Math.ceil((near - extent.minZ) / 8) + 3; j++) {
      const z = near - j * 8;
      const a = new T.Mesh(poolPlane, mat);
      a.position.set(x * 8, y, z);
      a.scale.set(8, 1, 8);
      a.rotation.y = ((x + j) % 2) * pi;
      pool.add(a);
    }
  batch(pool);
  if (cellar) {
    for (let side of [-1, 1])
      for (let i = 0; i < 5; i++)
        cask(group(stat, 0, y, 0), side * (4.44 + 0.48 * sin(i * 2)), -5 - i * 1.93);
    return;
  }
  const count = level === 2 ? 0 : [0, 4, 9, 0][k];
  if (!count) return;
  const accents = [0, 0xa6c541, 0xff7c28];
  const sparks = count ? new T.InstancedMesh(
    k === 1 ? round : gem, surfaceMaterial(accents[k], false), count,
  ) : null;
  const matrix = new T.Matrix4();
  if (sparks) {
    sparks.instanceMatrix.setUsage(T.DynamicDrawUsage);
    sparks.frustumCulled = false;
    pool.add(sparks);
  }
  let tick = NaN;
  motion.push((t) => {
    // At most ten updates/sec, independent of the number of floor tiles.
    const next = Math.floor(t * 10) / 10;
    if (next === tick) return;
    tick = next;
    for (let i = 0; i < count; i++) {
      const life = (i * 0.618 + tick * (k === 2 ? 0.68 : 0.34)) % 1;
      const size = sin(life * pi) * (k === 1 ? 0.24 : 0.14);
      matrix.makeScale(size, size * (k === 1 ? 0.45 : 2.5), size);
      matrix.setPosition(
        p.x + 9.4 * sin(i * 13.31) + 0.42 * life,
        y + 0.10 + life * (k === 2 ? 2.25 : k === 1 ? 0.48 : 1.25),
        p.z + 5 - ((i * 13.73 + p.z + 1200) % 17),
      );
      sparks.setMatrixAt(i, matrix);
    }
    sparks.instanceMatrix.needsUpdate = true;
  });
}
function hitPool(surface = pitY) {
  sinkHeight=surface;
  const k = pitKind, abyss = level === 7 || !!(rootfall && p.z>16) || !!jungle?.rain?.realm.active;
  if (crucible?.start && !crucible.paid && p.z < crucible.z)
    crucible.fell = true;
  sinking = abyss ? voidDrop : hazardLengths[k];
  shadow.visible = false;
  floor = null;
  immune = dash = attack = 0;
  pending = null;
  fallVX = clamp(vx, -5, 5);
  fallVZ = clamp(vz, -5, 5);
  if (!abyss) {
    vx = vy = vz = 0;
    p.y = sinkHeight;
  }
  track(0.032);
  plunge = false;
  roll = 0;
  hero.a.position.set(0, 0, 0);
  hero.a.rotation.x = 0;
  hero.a.rotation.z = 0;
  if (abyss) {
    vy = min(-16, vy);
    shock = 0;
    noiseSweep(930, 110, voidDrop, 0.29);
    tone(128, 43, voidDrop, "sine", 0.11);
    return;
  }
  shock = k === 2 ? 0.19 : k === 1 ? 0.06 : 0.14;
  if (k === 1 || k === 2 || k === 3) ring(p, spray[k], k === 2 ? 1.81 : 2.65);
  if (k === 1 || k === 3) ring(p, spray[k], 1.27);
  blood(p, [13, 14, 25, 16, 8][k], spray[k]);
  noiseSweep(
    [620, 320, 2900, 1300, 520][k],
    [80, 116, 150, 71, 180][k],
    0.38,
    0.35,
  );
  tone([97, 205, 72, 355, 146][k], 41, 0.43, "triangle", 0.16);
}
function sinkStep(dt) {
  sinking = max(0, sinking - dt);
  const k = pitKind, abyss = level === 7 || !!(rootfall && p.z>16) || !!jungle?.rain?.realm.active;
  const t = 1 - sinking / (abyss ? voidDrop : hazardLengths[k]);
  time += dt;
  effects(dt);
  shock *= Math.exp(-dt * 13);
  if (abyss) {
    fallVX *= Math.exp(-dt * 1.9);
    fallVZ *= Math.exp(-dt * 1.9);
    p.x += fallVX * dt;
    p.z += fallVZ * dt;
    p.y += vy * dt;
    vy = max(-42, vy - 16 * dt);
    hero.a.rotation.x = 0.22 + 1.15 * t;
    hero.a.rotation.z = sin(t * 4.1) * 0.45;
    hero.model.sample("jump", 0.43 + 0.13 * sin(t * 13), min(1, dt * 17));
    track(dt);
    const fade = clamp((t - 0.19) / 0.73, 0, 1);
    fallFade = fade * fade * (3 - 2 * fade);
  } else {
    // Bone is an impact, bile drags you under, lava recoils before swallowing.
    hero.a.rotation.x = k === 0 || k === 4 ? 1.45 * sin(t * pi / 2)
      : k === 2 ? -0.75 * sin(t * pi) + 0.32 * t : 0.73 * t;
    hero.a.rotation.z = k === 1 ? 0.31 * sin(t * 8) * (1 - t) : k === 3 ? 0.61 * t : -0.18 * t;
    hero.model.sample(k === 2 ? "flinch" : "jump", 0.42 + 0.5 * t, min(1, dt * 22));
    p.y = sinkHeight + (k === 0 || k === 4 ? -0.1 * t : k === 2
      ? 0.37 * sin(2 * pi * t) - 1.35 * t * t : -1.65 * t * t);
    track(dt);
  }
  hero.model.socket(hero.hand, 0);
  hero.model.socket(hero.body, 2);
  if (!sinking) {
    if (k !== 4) {
      deathLine = abyss ? "The stars went out before you found the bottom." : level === 9
        ? "The harbor keeps what falls under." : rootSwamp ? "The Witchmire took you." : jungle ? "The canopy swallowed another voice." : sinkLines[k];
      if (abyss) {
        // No body hit, splash or invisible surface. The blackout persists on defeat.
        health = max(0, health - 2);
        hud();
        if (!health) {
          menu("lost");
          return;
        }
      } else {
        hurt(2);
        if (!health) return;
      }
    }
    respawn();
    say(k === 4 ? sinkLines[k] : (abyss ? "The Hollow" : level === 9 ? "Drowned docks" : sinkNames[k]) + " • −2 HP");
  }
}

function scenery() {
  const district = districts[level];
  if (district < 0) return;
  const hue = level === 7 ? 0xb6a3b6 : level === 2 ? 0xb5a798 : [0xf5c591, 0xacc454, 0xff5726, 0x9cccff][district];
  rim.color.setHex(hue);

  let length = (rootfall?rootfall.end.z+rootfall.end.d*.5:extent.maxZ) - extent.minZ + 8;
  const quayStart = level === 2 ? platforms.find((q) => q.annex) : null;
  for (let s of [-1, 1])
    for (let j = 0; j < length / 8; j++) {
      if (needleMouth && -5 - j * 8 < needleMouth.z + 4) break;
      if (belfryHall && -5 - j * 8 < belfryHall.edge + 1) break;
      if (reliquaryWing && -5-j*8<reliquaryWing.edge+annexes[10].length*tile+3) break;
      if (
        !needleMouth && annexes[level] &&
        -5 - j * 8 < (quayStart
          ? quayStart.z + quayStart.d / 2
          : reliquaryWing ? reliquaryWing.edge - 4 : goal.z + goal.d / 2 + annexes[level].length * tile) + 3
      )
        continue;
      const a = group(stat,(reliquaryWing ? s*11.05 : rimX(s)) + s * .9, 0, -5 - j * 8);
      if (district === 1) {
        for (let i = 0; i < 6; i++)
          ball(
            a,
            level === 2 ? 0x494442 : 0x557252,
            s * 0.49,
            i * 1.63 - 2,
            0.67 * sin(i),
            2.6,
            3.6,
            3.6,
          );
        for (let i = 0; i < 11; i++) {
          let h = 2 + sin(i * 17) * 1.46;
          tip(
            a,
            0x394524,
            -s * 0.87,
            4 - h / 2,
            i * 0.49 - 2,
            0.29,
            h,
            0.27,
          ).rotation.z = pi + 0.12 * cos(i);
          ball(
            a,
            level === 2 ? 0xa39a81 : 0xb7d26f,
            -s * 1.14,
            1.5 + sin(i),
            i * 0.45 - 2,
            0.17,
            0.27,
            0.15,
            false,
          );
        }
      } else if (district === 2) {
        for (let z of [-2, 0, 2]) {
          cyl(a, 0x904933, 0, 0, z, 1.41, 23);
          for (let h of [-2, 1, 4, 7]) cyl(a, ink, 0, h, z, 1.64, 0.27);
        }
        for (let k = 0; k < 8; k++)
          box(a, hue, -s * 0.82, k * 0.38 - 0.22, 0, 0.12, 0.13, 4.36, false);
      } else if (level === 7) {
        if (j % 3 === 1) eclipseRelief(a, -s, 0.9);
      } else if (district === 3) {
        const g = group(a, 0, 2, 0);
        g.rotation.y = -s * 1.26;
        ball(g, 0x394467, 0, 0, 0, 3);
        for (let i = 0; i < 4; i++)
          mesh(
            g,
            hoop,
            i % 2 ? gold : hue,
            0,
            0,
            0,
            5 + i,
            5 + i,
            0.62,
            false,
          ).rotation.set(i * 0.65, i * 0.45, 0.67);
      } else {
        for (let k = 0; k < 5; k++)
          mesh(a, gem, 0x97856d, 0.3, 1, k - 2, 1.35, 7 - abs(k - 2), 1.25);
      }
    }
}

// Each entry describes a landing after a clear span. Consecutive
// columns within one row form a traverse to line up the next jump.
const spans = {
  1: [[0, 1]],
  4: [[0]],
  7: [[0, 1], [1], [1, 0]],
  11: [[-1, 0], [0]],
  12: [[0, -1], [-1], [-1, 0]],
};
function brokenCrossing(n, edge) {
  const rows = spans[n];
  if (!rows) return edge;
  const bank = platforms.find(
    (q) => abs(q.z - edge - tile / 2) < 0.01 && q.x === 0,
  );
  if (bank) {
    for (const q of platforms) if (abs(q.z - bank.z) < 0.01) q.bank = true;
    bank.save = true;
    bank.bank = true;
    place(
      bank.x,
      bank.y,
      bank.z,
      2.4,
      n === 1
        ? "The bridge is gone. Jump twice along the coins."
        : sinkNames[districts[n]] + " • Cross between volleys",
    );
  }
  let lane = 0;
  for (let r = 0; r < rows.length; r++) {
    const columns = rows[r];
    const z = edge - 1.5 * tile,
      y = n === 7 ? (r === 1 ? 1.22 : 0) : 0;
    for (const j of columns) {
      const drift = n === 11 && r === 1;
      const q = platform(j * tile, y, z, tile, tile, drift ? "move" : "crypt");
      q.crossing = true;
      // Bossed stone and inset reliefs identify the landing above the pit.
      if (!drift) {
        const face = [ossuary, ivy, brass, widowStar][districts[n]];
        box(stat, face, q.x, y - 1.88, z + 2.218, 3.8, 3.16, 0.076);
        for (let side of [-1, 1]) {
          cyl(
            stat,
            0x514c4c,
            q.x + side * 1.91,
            y - 2.67,
            z + 2.14,
            0.42,
            4.99,
          );
          box(
            stat,
            brass,
            q.x + side * 1.91,
            y - 0.53,
            z + 2.14,
            0.537,
            0.31,
            0.52,
          );
          box(
            stat,
            0x5c544e,
            q.x + side * 0.88,
            y - 1.175,
            z + 2.322,
            0.201,
            2.52,
            0.23,
          ).rotation.z = side * 0.884;
        }
        mesh(
          stat,
          gem,
          spray[districts[n]],
          q.x,
          y - 0.65,
          z + 2.38,
          0.33,
          0.68,
          0.193,
          false,
        );
      }
      if (!drift)
        for (let side of [-1, 1]) {
          cyl(stat, brass, q.x + side * 1.92, y + 0.16, z + 1.94, 0.127, 0.35);
          mesh(
            stat,
            gem,
            light,
            q.x + side * 1.92,
            y + 0.41,
            z + 1.94,
            0.1,
            0.26,
            0.1,
            false,
          );
        }
      if (j === lane) {
        for (let i = 0; i < 3; i++) {
          pickup(q, "coin", 0, tile + 1.45 - i * 1.45);
          loot.at(-1).lift = i === 1 ? 1.83 : 1.27;
        }
      }
      if ((r === 0 || r === 2) && j === columns.at(-1)) spawnFoe(q, "s");
      if (r === 1 && j === columns.at(-1)) pickup(q, "diamond");
    }
    const turn =
      columns.find((j) => rows[r + 1]?.includes(j) && j !== lane) ??
      columns.find((j) => rows[r + 1]?.includes(j)) ??
      0;
    if (turn !== lane && r + 1 < rows.length) {
      const q = platforms.find((q) => q.x === lane * tile && q.z === z);
      q.turn = turn - lane;
      pickup(q, "coin", q.turn * 2.15, 0);
    }
    lane = turn;
    edge -= 2 * tile;
  }
  return edge;
}
// Heights in half-storeys. Blank rows are open water or shafts, not corridors.
const annexes = {
  2: ["00000", "0---1", "----2", "0---2", "00002", "--0-1", "--0-0", "--000"],
  5: [
    "-000-",
    "-1---",
    "-----",
    "-222-",
    "---3-",
    "-----",
    "---4-",
    "-444-",
    "-3---",
    "-222-",
    "---1-",
    "--00-",
  ],
  7: [
    "--00-",
    "--1--",
    "-----",
    "-22--",
    "-3---",
    "-----",
    "-444-",
    "---5-",
    "---5-",
    "-----",
    "--44-",
    "--3--",
    "-22--",
    "-100-",
  ],
  10: [
    "00000",
    "1---0",
    "2---0",
    "3---0",
    "-----",
    "3---0",
    "22210",
    "--1--",
    "--0--",
  ],
};
const accounts = {
  2: [
    "The Drowned Quay",
    "The ferryman took the children up first. His boat came back full of keys.",
  ],
  5: [
    "The Hanging Mint",
    "The king melted the bells for coin. At noon, the purses rang.",
  ],
  7: [
    "The Widow’s Stair",
    "She lit one lamp for every ship. See how far the stairs go.",
  ],
  10: [
    "The Procession",
    "They carried the sun down the left aisle. Its shadow took the right.",
  ],
};
function annex(n, edge) {
  const rows = annexes[n];
  if (!rows) return edge;
  for (let i = 0; i < rows.length; i++) {
    const z = edge - (i + 0.5) * tile;
    for (let j = 0; j < 5; j++) {
      if (rows[i][j] === "-") continue;
      let y = Number(rows[i][j]) * 1.08,
        x = (j - 2) * tile;
      const q = platform(x, y, z, tile, tile, "crypt");
      q.annex = true;
      q.crossing = true;
      const high = n === 5 ? 7 : n === 7 ? 6 : n === 2 ? 4 : 6;
      if (j === 2 && (i === 0 || i === high)) {
        q.save = true;
        if (i === high) place(x, y, z, 3.7, accounts[n][1]);
        if (i === high) pickup(q, "heal", 0, -1);
      }
      if (i === high && j === 2) {
        for (let side of [-1, 1])
          lamp(group(stat, 0, y, 0), x + side * 1.94, z - 1.6);
      } else if (
        (n === 2 && j === 4 && i === 3) ||
        (n === 10 && j === 0 && i === 5) ||
        (n === 7 && i === 8) ||
        (n === 5 && i === 6)
      )
        pickup(q, "diamond");
      else if (i && (rows[i - 1][j] === "-" || i % 3 === 0)) pickup(q, "coin");
      if (
        (n === 5 && i === 7 && j === 1) ||
        (n === 2 && i === 4 && j === 4) ||
        (n === 10 && i === 6 && j === 4) ||
        (n === 7 && i === 10 && j === 2)
      )
        spawnFoe(q, "s");
      if (y > 0) {
        box(
          stat,
          n === 5 ? brass : ivy,
          x,
          y - 2.25,
          z + 2.18,
          4.24,
          4.2,
          0.06,
        );
        for (let s of [-1, 1])
          cyl(stat, 0x514c4c, x + 2 * s, y - 4, z + 2, 0.36, 7.92);
      }
    }
  }
  return edge - rows.length * tile;
}

// Two-tile run-ups let the runner reach sprint speed. Single-tile gaps
// always have a straight takeoff. Side galleries give archers a crossfire.
const runs = {
  1: ["The Bell Road", [0, 0, 0]],
  3: ["Vesper’s Viaduct", [0, -1, -1, 0]],
  6: ["The Scalding Mile", [0, 1, 1, 0, -1, 0]],
  8: ["Furnace Draft", [0, -1, 0, 1, 0]],
  11: ["The Flood Gates", [0, 1, 0, -1, -1, 0]],
};
function gauntlet(n, edge) {
  if (!runs[n]) return edge;
  const [name, lanes] = runs[n];
  let prev = 0;
  for (let i = 0; i < lanes.length; i++) {
    const j = lanes[i],
      last = i === lanes.length - 1;
    const y = n === 8 && i % 3 === 1 ? 1.08 : 0;
    for (let col = Math.min(j, prev); col <= Math.max(j, prev); col++) {
      for (let step = 0; step < 2; step++) {
        let q = platform(
          col * tile,
          y,
          edge - (step + 0.5) * tile,
          tile,
          tile,
          "crypt",
        );
        q.runway = name;
        q.crossing = true;
        if (step === 0 && col === prev) {
          if (!i || i === Math.floor(lanes.length / 2)) {
            q.save = true;
            if (!i) place(q.x, q.y, q.z, 3, name + " • Run between volleys");
            else if (n !== 1) pickup(q, "heal", 0.6, 0);
          }
          if (i) pickup(q, "coin", 0, 1.3);
        }
        if (step === 1 && col === j && !last) {
          for (let k = 0; k < 3; k++) {
            pickup(q, "coin", 0, -1.7 - k * 1.35);
            loot.at(-1).lift = [0.38, 1.38, 1.78][k];
          }
          for (let s of [-1, 1])
            box(stat, brass, q.x + s * 1.97, y + 0.025, q.z, 0.117, 0.05, tile);
        }
      }
    }
    if ((i % 2 === 1 || (n === 8 && i === 2)) && (!last || n === 3)) {
      let side = i % 4 === 1 ? -1 : 1;
      if (prev || j) side = -Math.sign(prev || j);
      const post = platform(
        side * (prev === j && j ? 1 : 2) * tile,
        y + 1.08,
        edge - tile / 2,
        tile,
        tile,
        "crypt",
      );
      post.runway = name;
      spawnFoe(post, "s");
      pickup(post, "diamond", 0, -1.4);
    }
    prev = j;
    edge -= tile * (last ? 2 : 3);
  }
  return edge;
}

// A final momentum run after the old Quay. Cuts are at the ends of long
// run-ups, not in the middle of combat. Returning the far edge places the
// existing locked exit on the new landing without a level-specific trigger.
const spillway = [
  // length, gap after, deck height, center offset, width
  [12.4, 3.05, 0, 0, 6.7],
  [13.2, 3.7, 0.56, 1.05, 6.8],
  [12.6, 3.35, 0, -0.85, 6.9],
  [13.6, 4.1, 0.64, 0.55, 7.1],
  [13.2, 0, 0, 0, 8.6],
];
function lanternSpillway(edge) {
  for (const [i, [d, cut, y, x, w]] of spillway.entries()) {
    const z = edge - d / 2;
    const q = platform(x, y, z, w, d, "crypt", i % 2 ? boards : vaultPaving);
    q.vaultRun = i + 1;
    q.crossing = true;
    q.runway = "Lantern Spillway";
    q.save = i === 0 || i === 2;
    for (const side of [-1, 1]) {
      // Copper trims sit just above the deck, inside the edge. Broken
      // segments leave the jumping line perfectly clear.
      box(stat, brass, x + side * (w / 2 - 0.17), y + 0.018, z,
        0.09, 0.023, d - 0.3);
      for (const k of [-1, 1]) {
        const lx = x + side * (w / 2 + 0.17), lz = z + k * (d / 2 - 0.65);
        cyl(stat, ink, lx, y + 0.29, lz, .18, .61);
        mesh(stat, gem, 0xffc689, lx, y + .69, lz, .14, .4, .14, false);
        if (side === (i % 2 ? -1 : 1))
          lightPool(lx, y + 1.05, lz, 0xf0af6c, 9.5, 6.4);
      }
    }
    if (i === 0)
      place(x, y, z + 4.0, 2.45, "Lantern Spillway • Run to the brass lip. Jump late.");
    if (cut) {
      // Three coins draw a shallow arc out from the lit takeoff.
      for (let j = 0; j < 3; j++) {
        pickup(q, "coin", (spillway[i + 1][3] - x) * j / 3,
          -d / 2 + 0.55 - j * (cut + 0.35) / 2);
        loot.at(-1).lift = [0.25, 0.95, 0.66][j];
      }
      // Gate machinery hangs outside the runner's line, with no hitboxes.
      const rack = group(stat, x + (i % 2 ? -1 : 1) * (w / 2 + 1.6), y - 1.96,
        edge - d + 2.1);
      cyl(rack, 0x494442, 0, 2.68, 0, 0.42, 7.5);
      mesh(rack, hoop, brass, 0, 3.9, 0, 1.65, 1.65, 0.9);
      box(rack, oak, 0, 3.9, .06, .13, 1.46, .16).rotation.z = .6;
      box(rack, oak, 0, 3.9, .08, .13, 1.46, .16).rotation.z = -.97;
    }
    edge -= d + cut;
  }
  return edge;
}

const needleColumn = new T.CylinderGeometry(0.5, 0.34, 1, 6);
const needleSteps = [
  // x, crest height, distance beyond the last Shadow Steps bridge, cap width/depth
  [0,0,2.7,7.8,5.4],
  [-2.8,1.55,7.3,2.36,2.28], [0.85,3.98,10.6,2.03,1.96],
  [4.0,6.52,13.8,1.84,1.82], [2.4,8.35,18.05,2.1,2.12,"slide"],
  [-1.6,10.85,21.2,1.97,1.82], [-4.2,12.25,24.8,5.65,4.4],
  [-1.1,14.55,29.3,1.94,1.78], [2.1,16.9,32.4,1.76,1.72],
  [5.25,18.45,35.6,1.64,3.28,"turn"], [2.8,20.80,39.6,1.82,1.74],
  [-0.65,22.95,42.5,1.65,1.70], [-4.35,24.1,45.9,5.5,4.5],
  [-1.6,25.9,50.4,1.78,1.66], [1.9,27.7,53.35,2.08,1.96,"slide"],
  [4.65,29.55,57.1,1.61,3.27,"turn"], [1.15,31.8,61.1,1.75,1.7],
  [-1.7,34.3,64.7,1.69,1.62], [0,35.7,70.3,9.0,8.4],
  // The left split skips the low shuttle at the cost of a long diagonal jump.
  [-3.05,5.3,12.9,1.85,1.68], [-4.6,8.35,16.65,1.72,1.76],
  // The right split is more exposed, with a wraith at the fork.
  [7.6,20.3,39.1,1.85,1.74], [3.65,22.60,43.2,1.72,1.65],
  // The Cracked Observatory: ride the counterweight, then cross the broken dome.
  [3.15,37.05,76.15,2.38,2.32], [1.3,39.1,79.8,2.65,2.50,"lift"],
  [-1.9,42.15,82.5,2.06,2.0], [-4.75,43.9,86.05,2.04,1.94],
  [-2.35,45.1,90.1,6.1,5.3], [1.3,46.6,94.8,2.68,2.68,"draw"],
  [4.1,48.35,98.8,2.08,1.97], [2.05,50.0,102.45,1.85,3.30,"turn"],
  [-1.25,52.1,106.0,2.03,1.97], [0,53.35,111.55,9.1,8.4],
  // Optional lower traverse beneath the meridian, then back to the refuge.
  [1.1,40.55,85.6,2.13,2.0], [1.65,42.85,88.45,2.04,2.0],
];
const observatoryRoute = [18,23,24,25,26,27,28,29,30,31,32];
const needleMotion = [];
let needleMouth = null;
const moveSample = {x:0,y:0,z:0,yaw:0};
function spirePose(q, t, out) {
  const d = q.spireMotion, w = t * d.rate + d.phase;
  out.x = q.base + d.x * sin(w);
  out.z = q.baseZ + d.z * sin(w);
  out.y = q.baseY + d.y * (d.dwell ? clamp(d.dwell*cos(w),-1,1) : sin(w + pi / 2));
  out.yaw = d.spin ? w * d.spin : 0;
  return out;
}
function moveSpire(q, t) {
  const pose = spirePose(q, t, moveSample);
  q.prevY = q.y;
  if (floor === q) {
    const rx = p.x - q.x, rz = p.z - q.z, turn = pose.yaw - q.yaw;
    const c = cos(turn), s = sin(turn);
    moveAlong("x", pose.x + rx * c + rz * s - p.x);
    moveAlong("z", pose.z - rx * s + rz * c - p.z);
    p.y += pose.y - q.y;
  }
  q.a.position.set(q.x = pose.x, q.y = pose.y, q.z = pose.z);
  q.a.rotation.y = q.yaw = pose.yaw;
  q.bottom = q.y - 0.55;
  if(q.hoistCable){
    q.hoistCable.scale.y=max(.1,q.hoistCable.position.y-q.y-.65);
    const crest=q.y>q.baseY+q.spireMotion.y-.04;
    if(crest&&!q.atCrest&&floor===q)strikeSound("bellPlate",.70,.20);
    q.atCrest=crest;
  }
}
function needleDeck(x,y,z,w,d,kind,i) {
  const a = group(kind ? world : stat,x,y,z);
  const dock = [0,6,12,18,27,32].includes(i), spur = (i >= 19 && i <= 22) || i >= 33;
  const q = {x,y,z,w,d,a, type:"needle", spire:true, needleIndex:i, base:x, baseY:y, baseZ:z,
    bottom:y - (dock ? 1.65 : 0.87), yaw:0, prevY:y, links:[], annex:true};
  platforms.push(q);
  const rim = spur ? 0xab898b : kind ? 0xd5b98d : 0xb6a094;
  box(a, kind ? pallidStone : nightstone, 0,dock ? -0.22 : -0.175,0,w,0.35,d);
  if (dock) {
    const cols = max(1, Math.round(w / 3.63)), rows = max(1, Math.round(d / 3.63));
    for (let j=0;j<rows;j++) for (let k=0;k<cols;k++) {
      const slab = box(a,widowStar, w*((k+0.5)/cols-0.5),-0.034,d*((j+0.5)/rows-0.5),
        w/cols-0.019,0.068,d/rows-0.019);
      slab.rotation.y = (j+k) % 2 * pi;
    }
  }
  box(a, 0x362629, 0,-0.27,0,w * 0.91,0.26,d * 0.91);
  // Engraved meridians, kept flat so they never read as another collider.
  if (kind) {
    for (const sign of [-1,1]) {
      box(a, 0x957770, sign * w * 0.19, 0.006, 0, 0.022, 0.012, d * 0.54, false);
      box(a, rim, 0, 0.006, sign * d * 0.21, w * 0.47, 0.012, 0.026, false);
    }
    const seal = mesh(a, gem, rim, 0, 0.016, 0, 0.14, 0.025, 0.14, false);
    seal.rotation.y = pi / 4;
  }
  for (const sign of [-1,1]) {
    box(a,rim, sign * (w * 0.5 - 0.044),0.013,0,0.070,0.024,d-0.09,false);
    box(a,rim,0,0.013,sign * (d * 0.5 - 0.044),w-0.09,0.024,0.070,false);
  }
  if (kind) {
    const phase = i === 4 ? -0.85 : i === 14 ? 0.74 : i * 0.71;
    q.spireMotion = kind === "lift"
      ? {x:0.19,z:0.12,y:1.55,rate:1.05,phase,spin:0}
      : kind === "draw" ? {x:0.49,z:0.98,y:0.38,rate:1.23,phase,spin:0}
      : kind === "slide"
      ? {x:i === 4 ? 1.48 : 1.72, z:i === 4 ? 0.33 : 0.52, y:i === 4 ? 0.45 : 0.67, rate:1.04, phase, spin:0}
      : {x:0.31, z:0.43, y:i === 9 ? 0.46 : 0.61, rate:1.12, phase, spin:i === 9 ? 0.54 : -0.69};
    for (const sign of [-1,1]) {
      box(a, brass,0,-0.43,sign * d * 0.36, w * 0.74,0.19,0.24);
      mesh(a,gem, kind === "turn" ? 0xc8a4b7 : 0xd4a57a,0,0.26,sign * d * 0.38,0.13,0.39,0.13,false);
      if (kind === "lift")
        box(a, 0x7d584b, sign * w * 0.36, -0.67, 0, 0.14, 0.73, d * 0.68);

    }
    batch(a);
    needleMotion.push(q);
    moveSpire(q, time);
  } else {
    const reach = 10.1 + y + (i % 3) * 1.68;
    mesh(a, needleColumn, dock ? basalt : 0x291e24, 0,-reach * 0.5 - 0.12,0,
      w * (dock ? 0.41 : 0.8), reach, d * (dock ? 0.47 : 0.8));
    mesh(a,needleColumn,0x594343,0,-0.91,0,w*0.89,1.06,d*0.88);
    for (const s of [-1,1]) {
      const beam = box(a, 0x725756, s * w * 0.24,-reach * 0.27,0.22 * d,0.085,reach * 0.48,0.068);
      beam.rotation.z = s * -0.015;
    }
  }
  if (!dock) pickup(q,spur ? "diamond" : "coin");
  return q;
}
function needleMaze(edge) {
  const approach = platforms.find(q => q.x === 0 && abs(q.z - edge - tile * 0.5) < 0.01);
  const steps = needleSteps.map(([x,y,d,w,h,kind],i) => needleDeck(x,y,edge-d,w,h,kind,i));
  needleMouth = steps[0];
  approach.spireApproach = true;
  approach.links = [needleMouth];
  needleMouth.links.push(approach);
  const pairs = [[2,19],[19,20],[20,5],[9,21],[21,22],[22,11],[25,33],[33,34],[34,27]];
  for (let i=1;i<observatoryRoute.length;i++) pairs.push([observatoryRoute[i-1],observatoryRoute[i]]);
  steps[24].counterweight = true;
  for (let i=0;i<18;i++) pairs.push([i,i+1]);
  for (const [a,b] of pairs) {
    steps[a].links.push(steps[b]);
    steps[b].links.push(steps[a]);
  }
  for (const [i,text] of [
    [0,"The Widow’s Needle Maze · Double-jump late. Pale rims mark solid tops."],
    [6,"First refuge · Aim for the centre of rotating caps."],
    [12,"Second refuge · The next shuttle rises as it crosses."],
    [18,"The Cracked Observatory · Board the counterweight low; jump off high."],
    [27,"The Meridian · Cross the broken dome to the Warden."],
  ]) {
    const q = steps[i];
    q.save = true;
    place(q.x,q.y,q.z,2.0,text);
    for (const side of [-1,1]) lamp(group(stat,0,q.y,0),q.x+side*q.w*0.36,q.z+q.d*0.31);
    if (i) {
      pickup(q,"heal", -q.w * 0.27, 0.93).reserveAtFull = true;
      if (i === 18) continue; // Safe staging point for timing the lift.
      const e = haunt(q);
      e.a.position.set(q.x + q.w * 0.26,q.y,q.z - q.d * 0.36);
      e.spireGuard = q;
      e.cd = 0.9;
    }
  }
  // Skeleton of the upper dome and a stationary lift frame. No collisions
  // or physics bodies, and all scenery is packed into the existing batches.
  const lift = steps[24], upper = steps[27];
  for (const side of [-1,1]) {
    const x = lift.x + side * 2.15;
    cyl(stat, 0x493640, x, lift.y - 2.4, lift.z, 0.29, 11.6);
    for (const y of [-1.75,1.75])
      mesh(stat, gem, 0x9a6f5c, x, lift.y+y, lift.z, 0.21, 0.35, 0.21, false);
    const archRib = mesh(stat, hoop, 0x59404b, side * 11.3, upper.y+3.15, upper.z-10.5, 15.4,15.4,2.1);
    archRib.rotation.set(0.65,side*0.82,side*0.46);
    eclipseRelief(group(stat, side*5.7, steps[18].y-0.18, steps[18].z-0.8), -side, 1.25);
  }
  place(steps[25].x,steps[25].y,steps[25].z,1.28,"Lower meridian · A diamond glints to the right.");
  {
    const e = haunt(steps[21]);
    e.spireGuard = e.q;
    e.cd = 1.25;
  }
  const end = steps[32], warden = haunt(end,false,true);
  warden.spireGuard = end;
  warden.cd = 1.05;
  arch(stat,0,end.y,end.z-3.85,2.35,4.5);
  for (let i=0;i<4;i++) {
    const z = edge - 12 - i * 15, y = 2 + i * 7.7;
    const s = i % 2 ? -1 : 1;
    // Broken instrument hoops and pinpricks far outside the playable route.
    for (const j of [-1,1]) {
      const x = s * (11.8 + j * 2.4);
      const ring = mesh(stat,hoop, j > 0 ? 0x68505c : 0x54424b,x,y,z,8.4,8.4,0.78);
      ring.rotation.set(0.68 + j * 0.63,s * 0.67,j * 0.38 + i * 0.51);
      mesh(stat,gem,0x8e969f,x + j * 3.2,y + 1.6,z + j * 2.9,0.13,0.24,0.14,false);
    }
    for (let j=0;j<8;j++)
      mesh(stat,gem,j % 3 ? 0xa28193 : 0xb7a290,
        s * (8.5 + 6.8 * (0.5 + 0.5 * sin(i*19+j*9.7))),
        y - 10 + 3.9 * sin(j*3.1),z + j * 1.21 - 5,0.09,0.13,0.09,false);
  }
  return end;
}
const harborMist = {value:0}, harborMistRGB = [164,175,177], darkFogRGB=[9,6,10], harborWaterY = -2.72;
const seaGateSky = new T.Vector3(.040,.034,.039),
  seaSky = new T.Vector3(...harborMistRGB.map(x=>x/255)),
  seaGateSun = new T.Color(0xd0a890),
  coastFogRGB = [0,0,0];
function seaGateView() {
  const t=clamp((41-p.z)/12,0,1), blend=t*t*(3-2*t);
  harborMist.value=sky.material.uniforms.harborMist.value=blend;
  sky.material.uniforms.top.value.copy(seaGateSky).lerp(seaSky,blend);
  sky.material.uniforms.edge.value.copy(sky.material.uniforms.top.value);
  for(let i=0;i<3;i++) coastFogRGB[i]=darkFogRGB[i]+(harborMistRGB[i]-darkFogRGB[i])*blend;
  sun.color.setHex(0xb9c5c7).lerp(seaGateSun,1-blend);
  scene.fog.color.setHex(0xa4afb1);
  scene.fog.density=(.080+.021*blend)-.028*clamp((p.y-7)/14,0,1);
}
const harborTeeth = [], drownedReach = 78;

function harborDeck(x,y,z,w,d,name) {
  const a=group(stat,x,y,z), q={x,y,z,w,d,a,base:x,bottom:y-.41,type:"dock",harbor:name,links:[]};
  platforms.push(q);
  const rows=Math.round(d/.55), width=d/rows, boardsAcross=Math.max(1,Math.round(w/4.55));
  for(let i=0;i<rows;i++) {
    for(let j=0;j<boardsAcross;j++) {
      const left = j===0 ? -w/2 : -w/2+w*j/boardsAcross + .71*sin(i*1.63+j);
      const right = j===boardsAcross-1 ? w/2 : -w/2+w*(j+1)/boardsAcross + .71*sin(i*1.63+j+1);
      const grain=(i+j*3)%7===2?0x644032:(i+j)%5===1?0x543a31:timber;
      box(a,grain,(left+right)/2,-.096,(i+.5)*width-d/2,right-left-.013,.192,width-.014);
    }
  }
  for(const s of [-1,1]) {
    const xx=s*(w/2-.24), posts=Math.max(1,Math.floor(d/3.3));
    box(a,0x42302b,xx,-.27,0,.29,.43,d);
    for(let i=0;i<=posts;i++) {
      const along=-d/2+.34+i*(d-.68)/posts;
      cyl(a,oak,xx,-1.23,along,.38,3.8);
      cyl(a,0x514c4c,xx,.16,along,.40,.11);
      if(i%2===0) cyl(a,0x776455,xx,-.37,along,.41,.14);
    }
  }
  return q;
}

// Low-poly clinker hull, reused by the moored ships and wrecks.
function harborFace(vertices, uv) {
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  return g;
}
function harborHullGeometry() {
  const v=[],uv=[], profile=[[-.5,.015,.42],[-.37,.34,.15],[-.12,.49,.05],[.16,.5,0],[.39,.42,.09],[.5,.20,.27]],
    ribs=[[.26,-.95],[.61,-.63],[.92,-.28],[1,0]], tex=[[0,0],[1,0],[1,1],[0,1]];
  for(const side of [-1,1]) for(let i=0;i<profile.length-1;i++)
    for(let j=0;j<ribs.length-1;j++){
      const point=(k,m)=>[profile[k][1]*ribs[m][0]*side,ribs[m][1]+profile[k][2],profile[k][0]];
      const pts=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];
      for(const k of (side>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])){v.push(...pts[k]);uv.push(...tex[k]);}
    }
  return harborFace(v,uv);
}
const harborHull=harborHullGeometry(), harborSail=harborFace(
  [-.52,.47,0,.51,.47,0,.34,-.14,.11, -.52,.47,0,.34,-.14,.11,-.19,-.45,.05,
    -.52,.47,0,-.19,-.45,.05,-.36,-.17,.08, .51,.47,0,.50,-.31,0,.39,-.07,.08],
  [0,1,1,1,.86,.27, 0,1,.86,.27,.39,0, 0,1,.39,0,.18,.24, 1,1,1,0,.9,.38]);
let hullFinish, sailFinish;
function harborCord(a,x,y,z,xx,yy,zz,r=.075) {
  const down=new T.Vector3(xx-x,yy-y,zz-z);
  const line=cyl(a,0x5d5145,(x+xx)/2,(y+yy)/2,(z+zz)/2,r,down.length());
  line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),down.normalize());
}
function harborWreck(x,z,yaw,wreck,scale=1) {
  const a=group(stat,x,harborWaterY+.91,z);
  a.rotation.set(wreck?-.15:.045,yaw,wreck?.29:-.09);
  a.scale.setScalar(scale);
  const hull=mesh(a,harborHull,0x644032,0,0,0,4.55,1.9,14.4);
  // A separate finish keeps the texture cache shared with ordinary timber.
  if (!hullFinish) {
    hullFinish = surfaceMaterial(0x644032).clone();
    hullFinish.side=T.DoubleSide;
  }
  hull.material = hullFinish;
  if(!wreck)box(a,timber,0,-.28,.31,3.7,.16,10.48);
  for(const s of [-1,1]) {
    const bow=box(a,0x42302b,s*1.41,.29,-3.52,.16,.32,4.75);
    bow.rotation.y=s*.34;
    box(a,0x42302b,s*2.08,.29,1.65,.16,.32,5.45);
    for(const z0 of [-3.6,-2.1,-.6,1.1,2.7,4.15]) {
      const frame=box(a,0x705543,s*1.51,-.33,z0,.13,1.55,.22);
      frame.rotation.z=-s*.69;
    }
  }
  const mast=group(a,0,0,-1.1), height=wreck?5.3:7.7;
  mast.rotation.z=wreck?-.48:.10;
  cyl(mast,oak,0,height*.42,0,.28,height);
  box(mast,0x514239,0,height*.67,0,4.5,.13,.22).rotation.z=-.12;
  const sail=mesh(mast,harborSail,0x716359,0,height*.47,.03,wreck?3.7:4.15,wreck?2.45:3.58,1.32);
  if (!sailFinish) {
    sailFinish=sail.material.clone();
    sailFinish.side=T.DoubleSide;
  }
  sail.material=sailFinish;
  harborCord(a,0,height*.82,-1.1,-1.65,0,4.35);
  harborCord(a,0,height*.82,-1.1,1.62,0,-4.18);
  if(!wreck) {
    cyl(a,0x42302b,0,1.76,3.35,.22,4.9);
    box(a,0x514239,0,3.25,3.35,3.15,.14,.21);
    cask(a,.72,2.15);
  }
  box(a,0x5b453a,0,.4,-7.11,.24,2.1,.31).rotation.x=-.48;
}
function harborShark(x,z,sign,offset,along=false,period=4.24,water=harborWaterY) {
  const dx=along?0:sign, dz=along?sign:0;
  const a=group(world,x,water,z), body=group(a);
  ball(body,0x26373c,0,0,0,1.15,.78,2.88);
  mesh(body,gem,0x425658,0,.12,.87,.99,.61,1.44);
  mesh(body,gem,0x918b73,0,-.30,1.05,.86,.28,1.05);
  box(body,0x1e1116,0,-.13,1.21,.83,.19,.63);
  tip(body,0x536e6c,0,.53,-.29,.28,1.21,.94).rotation.x=-.44;
  tip(body,0x354549,0,.24,-1.76,.18,1.41,.78).rotation.x=.48;
  tip(body,0x354549,0,-.34,-1.67,.18,.90,.51).rotation.x=2.60;
  for(const s of [-1,1]) {
    mesh(body,gem,0xb88a59,s*.43,.18,1.34,.19,.12,.17,false);
    tip(body,0x3e5153,s*.67,-.10,-.03,.28,1.01,.80).rotation.z=-s*1.2;
    for(let i=0;i<3;i++) {
      box(body,0x252327,s*(.37+i*.028),.02,.70-i*.15,.049,.35,.069).rotation.x=.42;
      mesh(body,cone,0xa99f8b,s*(.09+i*.106),-.25,1.41-i*.055,.087,.19,.091,false).rotation.z=pi;
    }
  }
  batch(body);
  const wake=group(world,x-dx*3.93,water+.037,z-dz*3.93);
  wake.rotation.y=along?pi/2:0;
  for(const [radius,tint] of [[1.14,0xd3ddce],[1.68,0x879e99]])
    mesh(wake,hoop,tint,0,0,0,radius,radius,.14,false).rotation.x=pi/2;
  for(let i=0;i<3;i++)
    box(wake,0xaabfb6,-sign*i*.29,.011,(i-1)*.27,1.35-i*.26,.025,.048,false);
  batch(wake);
  a.visible=wake.visible=false;
  harborTeeth.push({x,z,sign,dx,dz,offset,period,water,a,body,wake,cue:-1,bite:-1});
}
function harborSharkFrame(h,t,out={}) {
  const span=h.period, loop=t+h.offset, cycle=Math.floor(loop/span), phase=loop-cycle*span;
  const u=clamp((phase-1.10)/.88,0,1);
  const travel=-4.30+8.60*u;
  out.cycle=cycle; out.phase=phase; out.u=u;
  out.x=h.x+h.dx*travel; out.z=h.z+h.dz*travel;
  out.y=h.water-.25+3.99*sin(pi*u);
  return out;
}
const harborBreachFrame={};
function moveSharkWake(h,along) {
  h.wake.position.x=h.x+h.dx*along;
  h.wake.position.z=h.z+h.dz*along;
}
function harborSharks() {
  for(const h of harborTeeth) {
    if(abs(h.z-p.z)>24 || abs(h.x-p.x)>18) {
      h.a.visible=h.wake.visible=false;
      continue;
    }
    const f=harborSharkFrame(h,time,harborBreachFrame);
    const warning=f.phase>.32 && f.phase<1.10, active=f.u>0 && f.u<1;
    const splash=f.phase>=1.98 && f.phase<2.31;
    h.a.visible=active;
    h.wake.visible=warning || splash;
    if(splash) {
      const t=(f.phase-1.98)/.33, swell=.42+1.23*sin(t*pi/2);
      moveSharkWake(h,4.22);
      h.wake.scale.set(swell,1,swell*.73);
      if(h.splash!==f.cycle && gap(h)<13) {
        h.splash=f.cycle;
        noiseSweep(1160,210,.32,.19);
      }
    }
    if(warning){
      const size=.63+.24*sin((f.phase-.32)*21)+.4*f.phase;
      h.wake.scale.set(size,1,size*.76);
      moveSharkWake(h,-3.93+2.27*clamp((f.phase-.32)/.78,0,1));
      if(h.cue!==f.cycle && f.phase>.56 && gap(h)<11){
        h.cue=f.cycle;
        noiseSweep(710,195,.42,.17);
      }
    }
    if(!active)continue;
    h.a.position.set(f.x,f.y,f.z);
    h.a.rotation.y=Math.atan2(h.dx,h.dz);
    h.body.rotation.x=.70*cos(f.u*pi);
    const jaw=.66+.39*sin(pi*f.u);
    if(h.bite!==f.cycle && f.u>.18 && f.u<.82 && immune<=0 && dash<=0 &&
      abs(p.x-f.x-h.dx*jaw)<(h.dx?1.07:.73) && abs(p.z-f.z-h.dz*jaw)<(h.dz?1.07:.73) && abs(p.y+.64-f.y)<.99) {
      h.bite=f.cycle;
      noiseSweep(1480,130,.23,.34);
      hurt(2);
      if(health)say(rootSwamp?"Bogmaw • Wait for the splash":"Reefmaw • Wait for the splash");
    }
  }
}
function harborLink(a,b) { a.links.push(b); b.links.push(a); }
function coastStone(x,y,z,w,d,name,zone) {
  const a=group(stat,x,y,z), q={x,y,z,w,d,a,base:x,bottom:y-.62,type:"coastStone",
    harbor:name,coastZone:zone,links:[]};
  platforms.push(q);
  const columns=max(1,Math.round(w/2.84)), rows=max(1,Math.round(d/2.7));
  box(a,0x272529,0,-.43,0,w,.66,d);
  for(let i=0;i<rows;i++) for(let j=0;j<columns;j++) {
    const tone=zone==="gate" ? ((i+j)%3===1?ossuary:0x686668) : (i%2===0?0x686668:0x797473);
    const slab=box(a,tone,w*((j+.5)/columns-.5),-.11,d*((i+.5)/rows-.5),
      w/columns-.025,.22,d/rows-.025);
    slab.rotation.y=((i+j)%2)*pi;
  }
  if(zone==="cliff") {
    const side=abs(x)>.3 ? Math.sign(x) : -1;
    const support=y-harborWaterY+.31;
    const knee=min(4.2,support*.76);
    box(a,0x373439,side*w*.24,-knee*.53,0,w*.51,knee,d*.76).rotation.z=side*.13;
    if(support>knee)
      mesh(a,needleColumn,0x333139,side*w*.29,-support*.50-.35,-.10,w*.77,support,d*.68);
    for(const s of [-1,1]) {
      box(a,0x968471,s*(w*.5-.066),.014,0,.068,.025,d-.13,false);
      box(a,0x968471,0,.014,s*(d*.5-.066),w-.13,.025,.068,false);
    }
  }
  return q;
}
let wharfBattle = null;
const wharfWaves = [
  [["reaper",-3.6,21.6],["z",4.4,22.4],["reaper",1.3,15.1],["s",-8.1,10.2]],
  [["veil",-7.3,12.7],["reaper",-4.1,10.4],["gill",7.7,12.0],["s",5.9,8.0]],
];
function wharfBarrier(x,z,w,d,top) {
  const shape={x,z,w,d,top,y:top};
  fixtures.push(shape);
  return shape;
}
function rigLoadingWharf(deck) {
  deck.coastZone="loading";
  const z=4.48, a=group(stat,0,0,z), gate=group(world,0,0,z);
  const height=4.9, opening=9.7;
  const blocker=wharfBarrier(0,z,opening,.39,height);
  for (const s of [-1,1]) {
    const wing=(deck.w-opening)/2, x=s*(opening+wing)/2;
    wharfBarrier(x,z,wing,.64,height);
    box(a,0x42302b,x,2.4,0,wing,4.8,.52);
    for(let i=0;i<5;i++)
      box(a,timber,x,1.08+i*.75,.04,wing-.04,.40,.65);
    box(a,0x28252a,s*(opening/2+.24),2.6,.02,.57,5.2,.73);
    box(a,0x514c4c,s*(opening/2+.24),4.93,.02,.76,.26,.88);
    lamp(a,s*(opening/2-.35),.52);
    const hatch=group(stat,7.23*s,0,11.48);
    box(hatch,0x221b1b,0,.014,0,2.52,.025,2.57);
    for(let i=0;i<4;i++) box(hatch,0x624234,0,.028,-.87+i*.57,2.46,.025,.5);
    for(const side of [-1,1]) {
      box(hatch,0x66544a,side*1.03,.047,0,.068,.025,2.42);
      cyl(hatch,0x8c6b51,side*1.03,.08,.92,.16,.058);
    }
    const crane=group(stat,s*10.14,0,21.45);
    cyl(crane,oak,0,2.7,0,.45,5.9);
    box(crane,0x543a31,-s*1.27,5.57,0,3.54,.25,.40).rotation.z=s*.16;
    harborCord(crane,-s*2.7,5.65,0,-s*2.7,2.46,0,.09);
    mesh(crane,hoop,0x797473,-s*2.7,2.33,0,.48,.59,.63);
    harborCord(crane,0,4.43,0,s*.83,.32,-1.92);
    for(const [x0,z0] of [[9.55,24.0],[10.45,25.17],[8.8,25.68],[10.0,16.01]])
      cask(stat,s*x0,z0);
    crate(deck,s*10.55,2.2,true);
    lamp(stat,s*11.03,20.00);
    lamp(stat,s*11.03,8.29);
    for (let i=0;i<3;i++) {
      const along=8.6+i*6.2;
      box(stat,0x514239,s*11.62,.35,along,.42,.69,2.28);
      box(stat,0x79614b,s*11.54,.12,along,.56,.14,.56);
    }
    place(8.35*s,0,23.33,1.35,"Tally marks · Eight hands reported lost.");
  }
  for(let i=-9;i<=9;i++) {
    const x=i*.49;
    box(gate,0x3f393a,x,2.51,0,.095,4.69,.13);
    tip(gate,0x807064,x,.22,0,.145,.32,.15).rotation.z=pi;
  }
  for(let y=.63;y<5;y+=.99) box(gate,0x514c4c,0,y,.045,opening-.08,.085,.17);
  batch(gate);
  wharfBattle={deck,gate,blocker,wave:0,wait:null,openAt:null,open:false};
}
function beginWharfWave(s) {
  const wave=wharfWaves[s.wave++], pair={lastLanding:-99};
  if(s.wave===2)pickup(s.deck,"heal",-.55,4.52).reserveAtFull=true;
  for(const [i,[kind,x,z]] of wave.entries()) {
    const e=kind==="veil"||kind==="gill"
      ? spawnTide(s.deck,kind,x-s.deck.x,z-s.deck.z,pair)
      : spawnFoe(s.deck,kind,false,x,z);
    e.wharfCrew=true;
    e.cd=.74+i*.24;
    e.freeze=.18+i*.06;
    if(s.wave===2) ring(e.a.position,0xb6ab92,.85);
  }
  say(s.wave===1 ? "Hold the Loading Wharf" : "The hatches split • Something comes up with the skeletons");
  strikeSound("iron",.68,.37);
}
function wharfStep() {
  const s=wharfBattle;
  if(!s || s.open)return;
  if(s.openAt!==null) {
    const t=clamp((time-s.openAt)/.78,0,1);
    s.gate.position.y=5.28*t*t*(3-2*t);
    if(t>=1) {
      for(const list of [fixtures,landings]){
        const index=list.indexOf(s.blocker);
        if(index!==-1)list.splice(index,1);
      }
      s.open=true;
      say("The pier gate is clear");
    }
    return;
  }
  if(s.wave===0) {
    if(floor===s.deck && p.z<28.16)beginWharfWave(s);
    return;
  }
  if(enemies.some(e=>e.wharfCrew))return;
  if(s.wave===2) {
    s.openAt=time;
    strikeSound("iron",.55,.55);
    return;
  }
  if(s.wait===null)s.wait=time+.76;
  if(time>=s.wait)beginWharfWave(s);
}
function saltKeep(start,landing) {
  const rear=coastStone(0,6.18,135,13.2,20,"Cistern","gate");
  const halls=[rear,start,
    coastStone(0,6.18,95,14.2,18,"Tally Hall","gate"),
    coastStone(-2,5.8,78.5,15,15,"Chain Stores","gate"),
    coastStone(2.4,4.96,62.5,14.0,17,"Spur Chapel","gate"),
    coastStone(0,3.35,48,8.36,12,"Salt Gallery","gate"),
    coastStone(-.72,2.24,38.8,7.30,6.4,"Chain Gate","gate"),
    coastStone(0,1.08,32.9,7.42,5.4,"Sea Steps","gate"),
    harborDeck(0,0,17.1,24.2,26.2,"Loading Wharf"),landing,
  ];
  for (let i=1;i<halls.length;i++) harborLink(halls[i-1],halls[i]);
  for(let i=0;i<8;i++) {
    const q=halls[i], a=group(stat,q.x,q.y,q.z);
    const tall=i<5?9.6:i===7?5.0:7.3;
    const trim=i%2===0 ? 0x686668 : ossuary;
    const bays=Math.ceil(q.d/5.1);
    for(const side of [-1,1]) {
      const xx=side*(q.w/2+.54);
      // One continuous curtain per side. Camera remains down the open nave,
      // never outside a roof or staring through water behind the start.
      box(a,0x242327,xx,tall*.34,0,1.46,tall+3,q.d+.04);
      box(a,0x514c4c,xx-side*.12,1.32,0,1.49,.21,q.d);
      box(a,0x373439,xx,tall*.76,0,1.69,.29,q.d);
      wharfBarrier(q.x+xx,q.z,1.18,q.d,q.y+tall*.80);
      for(let j=0;j<bays;j++) {
        const z=(j+.50)*q.d/bays-q.d/2;
        box(a,trim,xx-side*.36,tall*.29,z,1.1,tall*.75,1.49);
        box(a,0x514c4c,xx-side*.36,2.03,z,1.25,.25,1.63);
        if((j+side)%2===0 || j===0)lamp(a,side*(q.w/2-.55),z+.8);
        if((i===2 || i===4) && j%2===1){
          const niche=group(a,xx-side*.72,.26,z+.74);
          niche.rotation.y=-side*pi/2;
          box(niche,0x292326,0,1.13,.05,1.74,2.41,.18);
          box(niche,i===4?glass:ossuary,0,1.31,.17,1.16,1.93,.13);
          box(niche,trim,0,.10,.26,1.96,.21,.56);
        }
      }
      if(i<5) {
        const flank=box(a,0x28252a,side*(q.w/2+3.26),1.70,0,5.55,6.6,q.d);
        flank.rotation.z=side*.095;
        box(a,0x494442,side*(q.w/2+2.6),4.43,0,3.68,.26,q.d);
      }
    }
    if(i>0) {
      const wide = i<5 ? 2.95 : i===7?2.64:2.30;
      const lintel=arch(a,0,0,-q.d/2+.36,wide,i<5?3.60:2.76);
      if(i===6){
        box(lintel,ink,0,4.22,0,4.75,.22,.26);
        for(let j=-5;j<=5;j++)tip(lintel,0x65574c,j*.44,4.08,.04,.13,.62,.14).rotation.z=pi;
      }
    }
  }
  // The actual rear of the keep is beyond a playable cistern, not at spawn.
  const back=group(stat,0,rear.y,145.04);
  box(back,0x242327,0,2.98,0,16.0,8.45,1.71);
  wharfBarrier(0,145.04,15.5,1.55,rear.y+7.20);
  for(const side of [-1,1]){
    box(back,ossuary,side*4.22,2.41,-.94,1.84,5.38,.22);
    box(back,0x514c4c,side*4.22,5.19,-.87,2.10,.21,.58);
    lamp(group(stat,0,rear.y,0),side*5.42,139.40);
    cask(group(stat,0,rear.y,0),side*4.62,136.13);
  }
  box(back,0x30292b,0,2.2,-.92,4.45,4.4,.13);
  bones(stat,-2.61,start.y+.018,start.z-1.38);
  bones(stat,3.6,halls[4].y+.02,halls[4].z+1.79);
  chest(rear,-3.68,6.15);
  pickup(rear,"heal",3.42,5.52).reserveAtFull=true;
  const tally=halls[2], stores=halls[3], chapel=halls[4], exit=halls[7];
  // The old toll-keeper's gallery is an optional climb above the hall.
  const gallery=[
    coastStone(-3.92,7.40,99.6,2.52,2.91,"Tally Step","gallery"),
    coastStone(-4.68,8.62,96.15,2.57,2.90,"Gallery Brace","gallery"),
    coastStone(-4.86,9.84,91.57,2.92,5.90,"Toll Gallery","gallery"),
  ];
  harborLink(tally,gallery[0]);
  harborLink(gallery[0],gallery[1]);
  harborLink(gallery[1],gallery[2]);
  gallery[2].links.push(stores); // Jump down into the stores, not up from below.
  for(const q of gallery) {
    for(const z of [-q.d*.34,q.d*.34])
      cyl(stat,0x423e3d,q.x-q.w*.39,(q.y+tally.y)/2,q.z+z,.33,q.y-tally.y);
  }
  pickup(gallery[2],"diamond",-.42,-1.62);
  for(const z of [-1.57,.14,1.86]){
    const q=gallery[2];
    cyl(stat,0x544943,q.x-1.22,q.y+.46,q.z+z,.14,.95);
    box(stat,0x544943,q.x-1.22,q.y+.92,q.z+z,.12,.19,.74);
  }
  place(-4.82,9.84,90.88,1.85,"Toll Gallery · A last tithe, never collected.");
  // A windlass carries the sea-gate chains into the stone. Its iron and
  // greasy rope occupy the sides, leaving the central melee lane open.
  for(const side of [-1,1]) {
    const x=stores.x+side*4.67, z=stores.z-.78;
    const axle=cyl(stat,0x584c41,x,stores.y+.94,z,.31,2.76);
    axle.rotation.z=pi/2;
    const drum=cyl(stat,oak,x,stores.y+.94,z,1.16,.65);
    drum.rotation.z=pi/2;
    for(const s of [-1,1]) {
      const wheel=mesh(stat,hoop,0x74645a,x+s*.57,stores.y+.95,z,1.43,1.43,1.80);
      wheel.rotation.y=pi/2;
      for(let j=0;j<4;j++)box(stat,0x5c4d43,x+s*.57,stores.y+.95,z,.13,.12,1.37).rotation.x=j*pi/4;
    }
    for(let i=0;i<8;i++){
      const link=mesh(stat,hoop,0x594e47,x,stores.y+1.23+i*.27,z-.29-i*.27,.26,.38,1.21);
      link.rotation.y=i%2*pi/2;
    }
    box(stat,carpet,chapel.x+side*1.72,chapel.y+.012,chapel.z-.54,.93,.018,8.04);
    box(stat,0x897467,chapel.x+side*2.40,chapel.y+.015,chapel.z-.54,.033,.024,8.40,false);
    lamp(group(stat,0,start.y,0),side*3.18,start.z-4.37);
  }
  // Old drainage channels are boarded shut, not a second water surface.
  const drain=group(stat,0,rear.y,140.6);
  box(drain,0x2a2425,0,.009,0,4.76,.018,2.27);
  for(let i=-6;i<=6;i++)box(drain,0x5c5048,i*.344,.032,0,.091,.058,2.30);
  for(const t of [-1,1])box(drain,0x6a5a4f,0,.039,t*1.01,4.82,.076,.090);
  for(const s of [-1,1]){
    box(tally.a,carpet,s*4.53,.014,1.34,.73,.021,7.19);
    for(let i=0;i<2;i++) cask(group(stat,0,stores.y,0),stores.x+s*(5.88-.94*i),stores.z+3.33+i*.76);
    const shrine=group(stat,chapel.x+s*5.1,chapel.y,chapel.z-1.47);
    shrine.rotation.y=-s*.91;
    box(shrine,ossuary,0,.61,0,1.46,1.19,.67);
    box(shrine,0x514c4c,0,1.19,0,1.75,.22,.86);
    mesh(shrine,gem,0x9a694e,0,1.52,0,.27,.54,.24,false);
  }
  spawnTide(start,"veil",1.94,-4.52,null,true);
  spawnTide(tally,"veil",-2.64,-3.07,null,true);
  spawnFoe(stores,"guard",false,stores.x-.73,stores.z-1.29);
  spawnFoe(chapel,"z",false,chapel.x+1.84,chapel.z-3.1);
  place(start.x,start.y,start.z-3.72,1.66,"Salt Medusa · It came up through the drains.");
  crate(halls[6],-halls[6].w*.31,.61,true);
  for(const i of [2,3,4,5,6])pickup(halls[i],"coin",0,-1.69);
  exit.save=true;
  pickup(exit,"heal",2.08,.36).reserveAtFull=true;
  for(const s of [-1,1]) {
    const x=s*5.53, z=31.10;
    cyl(stat,0x373439,x,3.4,z,3.37,10.4);
    cyl(stat,0x494442,x,8.12,z,3.86,.34);
    for(let j=0;j<4;j++) {
      const a=j*pi/2;
      box(stat,ossuary,x+1.26*sin(a),8.65,z+1.26*cos(a),.84,.93,.87);
    }
    box(stat,0x612d19,x,3.9,z-1.66,.35,1.94,.09);
    box(stat,0xbb6a3e,x,3.92,z-1.72,.052,1.72,.046,false);
    // Headland wraps the keep behind the loading yard. The quay itself
    // remains open between the points of rock, like a sheltered roadstead.
    cliffFace(s*14.75,37.25,8.9,12.65,14.65,s);
    cliffFace(s*18.6,50.7,12.5,15.6,21.3,s);
    box(stat,0x333139,s*16,2.3,90,16.4,7.7,66.1);
  }
  place(0,start.y,start.z-1.5,2.05,"The Salt Keep · The sea gate lies beyond the chain stores.");
  place(0,tally.y,tally.z+.21,2.34,"Tally Hall · The keep counted every cask, never its crew.");
  place(exit.x,exit.y,exit.z-.46,2.22,"Sea Gate · The loading wharf lies below.");
  rigLoadingWharf(halls[8]);
}

function cliffFace(x,z,crest,w,d,batter=0) {
  // Angular pieces behind the footholds make an open face, not an invisible
  // wall turned into scenery. None of these pieces participates in collision.
  const a=group(stat,x,0,z), low=harborWaterY-.76;
  for(let j=0;j<3;j++) {
    const h=(crest-low)*(.36+.09*(j%2));
    const b=mesh(a,needleColumn,j%2?0x3e3a3b:0x313139,
      .32*j*batter,low+(crest-low)*(.19+.265*j),.28*j,
      w*(1-.09*j),h,d*(1-.09*j));
    b.rotation.set(.07*j,batter*.56,(-.045+.043*j)*batter);
  }
  for(let j=0;j<3;j++) {
    const b=ball(a,j%2?0x4c4946:0x3a393a,-batter*(w*.33-.45*j),
      crest-2.25-j*2.35,(j-1)*d*.26,w*.51,4.66,d*.54);
    b.rotation.set(.23*j,batter*.37,.24*batter);
  }
}
// A masonry crown above the old cliff wall. Everything added here is
// scenery: the combat floor still has the same bounds and every approach
// jump (particularly the broken entry lip) sees the original landing.
function saltCourt(court) {
  const a=group(stat,court.x,court.y,court.z);
  const half=court.w/2, end=-court.d/2, mouth=-end, portalZ=end+2.2;
  const facing=0x1d1d25, stone=0x28252a, soot=0x242228, curb=0x494442;
  // Three ledges project slightly below the coping, then corbel back
  // into the old sea wall. None is another place the player can land.
  for(const [w,d,y,h] of [
    [court.w+.47,court.d+.42,-.49,.62],
    [court.w-.32,court.d-.33,-1.23,.57],
    [court.w-1.11,court.d-1.27,-3.15,3.35],
    [court.w-2.36,court.d-2.26,-5.51,1.96],
  ])box(a,w===court.w+.47?curb:facing,0,y,0,w,h,d);
  for(const s of [-1,1]) {
    const x=s*half;
    // The worn front-to-back strip is walkable, but its scalloped
    // seaward coping sits outside the fighting floor.
    box(a,soot,s*(half-.62),.016,0,1.13,.027,court.d-.23);
    for(let i=0;i<11;i++) {
      const z=mouth-.84-i*1.93;
      const lip=box(a,i%3?curb:ossuary,s*(half-.222),.046,z,.383,.082,1.86);
      lip.rotation.y=s*(i%3-1)*.025;
      box(a,i%3===1?stone:facing,s*(half+.255),-.26,z,.29,.45,1.86);
      if(i===2||i===6||i===9) {
        box(a,stone,s*(half+.42),.16,z,.63,.94,1.20);
        box(a,curb,s*(half+.39),.638,z,.79,.19,1.32);
      }
    }
    for(let j=0;j<5;j++) {
      const z=mouth-3.1-j*3.86;
      // The angled faces draw the eye down to the actual climb instead
      // of leaving the paved square looking like a floating board.
      const leg=box(a,j%2?stone:facing,s*(half-.48),-3.92,z,
        1.53,7.28,1.96-j%2*.16);
      leg.rotation.z=s*.116;
      box(a,curb,s*(half-.081),-1.46,z,1.15,.42,2.14);
      box(a,soot,s*(half-.46),-4.84,z,1.86,.34,2.06);
      if(j===0 || j===4) {
        const brace=mesh(a,needleColumn,stone,s*(half-1.45),-7.15,z+.39,2.57,6.3,2.51);
        brace.rotation.z=-s*.18;
      }
    }
    // Scarred front terrace, with a bright lip only at the Crown entry.
    // The opening remains unobstructed across its whole jumping arc.
    for(let j=0;j<5;j++) {
      const z=mouth+.253, xx=s*(.88+j*1.81);
      box(a,j%2?stone:facing,xx,-.39,z,1.76,.66,.29);
      box(a,curb,xx,-.855,z-.09,1.72,.18,.47);
      if(j!==1 && j!==2)box(a,soot,xx,.016,mouth-.46,1.69,.026,.81);
      if(j>=3)box(a,j===4?ossuary:curb,xx,.055,mouth-.174,1.67,.077,.29);
    }
    box(a,0x897562,s*2.35,.032,mouth-.153,4.22,.034,.116);
    // Blind cistern slits break up the full-height front face.
    for(const xx of [1.32,5.88]) {
      const niche=group(a,s*xx,-3.26,mouth-.31);
      box(niche,soot,0,.03,.15,1.23,1.88,.16);
      box(niche,curb,0,-.8,.22,1.46,.21,.33);
      for(const wing of [-1,1]) {
        box(niche,stone,wing*.659,.12,.19,.22,1.84,.33);
        box(niche,curb,wing*.453,1.10,.19,.68,.26,.34).rotation.z=-wing*.49;
      }
    }
    const t=group(a,s*6.99,0,end+.17);
    cyl(t,0x242327,0,2.24,0,3.35,7.4);
    cyl(t,0x514c4c,0,5.43,0,3.87,.33);
    for(let j=0;j<5;j++) {
      const z=j*2*pi/5;
      box(t,ossuary,1.43*sin(z),6.02,1.43*cos(z),.72,1.01,.71);
    }
    const wing=group(a,s*4.74,0,portalZ-.29);
    box(wing,0x28252a,0,2.55,0,2.83,6.1,2.57);
    box(wing,ossuary,0,2.02,.93,2.80,4.71,.19);
    box(wing,0x514c4c,0,4.85,1.04,3.18,.37,.31);
    box(wing,0x5b302a,0,2.75,1.07,.67,2.46,.06);
    lamp(a,s*4.52,portalZ+1.17);
  }
  // The actual locked portal sits in this gatehouse, not in an unrelated cliff.
  arch(a,0,0,portalZ-.96,3.14,3.18);
  box(a,0x272529,0,5.57,portalZ-.73,7.82,.81,2.92);
  for(let i=-3;i<=3;i++)
    box(a,0x514c4c,i*1.02,6.22,portalZ-.09,.62,.56,.67);
  box(a,0x17141a,0,2.27,portalZ-1.58,4.68,4.54,.20);
  box(a,0x433938,0,.008,portalZ+2.43,4.28,.014,5.76);
  for(const s of [-1,1])box(a,0x807467,s*2.08,.015,portalZ+2.41,.054,.021,5.77);
  pickup(court,"heal",5.91,7.29).reserveAtFull=true;
}
const saltWallTraps = [];
const saltWallRun = ["Salt Gate","Under the Chute","West Shoulder","Sill of Teeth","Chain Landing",
  "Winch Refuge","Salvage Cage","Crossbeam","Bell Lip","Keeper’s Walk","West Crenel","Wall Crown"];
const saltWallSide = ["Shoring Plank","Ratline","Cracked Counterstep"];
function wallShelf(name,x,y,z,w,d,wood=false) {
  let q;
  if(wood) {
    const a=group(stat,x,y,z);
    q={x,y,z,w,d,a,base:x,bottom:y-.34,type:"wallPlank",harbor:name,coastZone:"cliff",links:[]};
    platforms.push(q);
    const rows=Math.ceil(d/.48), width=d/rows;
    for(let i=0;i<rows;i++)
      box(a,i%3===1?0x644032:timber,0,-.076,-d/2+(i+.5)*width,w,.152,width-.021);
    for(const s of [-1,1]) {
      box(a,0x42302b,0,-.25,s*d*.34,w,.29,.17);
      box(a,0x8c6b51,s*(w/2-.155),-.018,0,.088,.048,d-.12);
    }
  } else {
    q=coastStone(x,y,z,w,d,name,"wallShelves");
    q.coastZone="cliff";
    for(const s of [-1,1])
      box(q.a,0x948377,0,.008,s*(d/2-.058),w-.08,.018,.065);
  }
  q.wallShelf=true;
  // Each walk keys visibly into the curtain; no freestanding pillars.
  const back=-152.42-drownedReach, reach=max(.48,z+d*.33-back);
  for(const s of [-1,1]) {
    const a=group(stat,x+s*w*.34,y,z);
    const color=wood?0x42302b:0x494442;
    box(a,color,0,-.25,(back-z)*.50,wood?.22:.41,wood?.26:.46,reach);
    harborCord(a,0,-.30,d*.14,0,-1.34,back-z+.16,wood?.18:.23);
    if(wood) cyl(a,0x716054,0,-.24,d*.19,.28,.13);
  }
  return q;
}
function saltWallBackdrop() {
  const z=-153.63-drownedReach, wall=group(stat,0,0,z);
  const slate=0x1d1d25, stone=0x28252a, soot=0x242228, scale=0x514c4c;
  // Actual cliff collision stays untouched. Remodel only the sea-facing
  // stone skin: a continuous backing, with the highest visual crest kept
  // below the court coping. Every detail is recessed behind the jump line.
  box(wall,slate,0,20.19,-.80,25.7,42.47,.96);
  wharfBarrier(0,z+.59,25.1,1.66,42.08);
  const ashlar=(x,w,y0,y1,step,seed)=>{
    const rows=Math.max(1,Math.ceil((y1-y0)/step)), h=(y1-y0)/rows;
    if(w<.19 || h<.10)return;
    const cols=Math.max(1,Math.round(w/2.56)), d=w/cols;
    for(let i=0;i<rows;i++) {
      let left=x-w/2;
      for(let j=0;j<cols;j++){
        const right=j===cols-1?x+w/2:x-w/2+d*(j+1)+.34*sin((i+seed)*4.37+j*3.1);
        const tone=(i*3+j+seed)%7===0?scale:(i+j*3+seed)%5===0?stone:slate;
        const stepFace=i%2?.025:-.009;
        box(wall,tone,(left+right)*.5,y0+h*(i+.5),1.20+stepFace,
          right-left-.035,h-.036,.37);
        left=right;
      }
    }
  };
  const course=(x,y,w,depth=.46)=>{
    box(wall,soot,x,y-.16,1.08,w,.22,depth+.20);
    box(wall,scale,x,y,1.13,w,.16,depth+.26);
  };
  const archStones=(cx,spring,r,ry,base)=>{
    for(let i=0;i<13;i++){
      const t=pi*i/12;
      box(wall,i%4===0?scale:stone,cx+r*cos(t),spring+ry*sin(t),1.055,
        .40,.80,.62).rotation.z=t-pi*.5;
    }
    for(const s of [-1,1]){
      const x=cx+s*r;
      for(let i=0;i<4;i++){
        const h=(spring-base)/4;
        box(wall,i===0?scale:stone,x,base+(i+.5)*h,1.06,.40,h-.03,.63);
      }
    }
  };
  // Sea foot: coarse darker masonry and three massive weathered piers.
  for(const [x,w,s] of [[-8.55,8.48,2],[0,8.58,4],[8.55,8.48,7]])
    ashlar(x,w,-1.03,20.1,2.77,s);
  for(const [x,lean] of [[-11.21,-1],[11.19,1],[.09,0]]){
    const base=box(wall,stone,x,9.12,.91,1.77,20.16,.83);
    base.rotation.z=lean*.015;
    for(const y of [5.24,15.10,19.93])course(x,y,2.04,.45);
  }
  course(0,19.98,25.2);
  // Lower chapter: two flooded lancets and the salvagers' tally recess.
  ashlar(-11.30,2.96,20.14,41.34,2.62,3);
  ashlar(11.25,3.04,20.14,41.34,2.62,1);
  ashlar(-7.74,4.07,20.14,23.04,1.50,4);
  ashlar(-7.74,4.07,27.28,41.34,2.06,5);
  ashlar(-2.01,7.36,20.14,28.10,2.02,6);
  ashlar(7.21,5.02,20.14,27.34,2.12,6);
  ashlar(7.21,5.02,38.00,41.34,1.81,3);
  ashlar(3.21,2.78,20.14,41.34,1.81,1);
  ashlar(-5.96,.79,27.28,41.34,1.83,6);
  for(const [x,y,r] of [[-7.72,24.30,.72],[7.38,29.52,1.35]]){
    box(wall,0x15151a,x,y+.31,.31,r*1.86,3.06,1.21);
    archStones(x,y+.67,r,.98,y-1.10);
    for(let i=-1;i<=1;i++)
      box(wall,0x655346,x+i*r*.43,y+.22,.913,.076,2.27,.14);
    course(x,y-1.04,r*2+.69,.44);
  }
  // Upper chapter: the belfry bay is read as true depth, not a floating
  // decal. The ragged bell hangs in front of soot and behind its frame.
  const bellX=-1.52;
  box(wall,0x16141a,bellX,32.64,-.25,7.82,8.54,.23);
  archStones(bellX,32.77,3.60,4.11,28.70);
  for(const s of [-1,1]) {
    const x=bellX+s*4.04;
    box(wall,stone,x,33.56,1.02,.58,10.06,.68);
    course(x,28.62,.92,.53);
    course(x,38.25,.84,.49);
    for(let i=0;i<4;i++)box(wall,0x4d4644,x,29.46+i*2.07,1.37,.37,.11,.15);
  }
  ashlar(bellX,7.06,37.18,41.34,1.94,1);
  course(bellX,28.48,8.67,.43);
  const loft=group(wall,bellX,32.00,-.06);
  loft.rotation.set(.080,-.145,.124);
  const copperProfile=[
    [2.26,-1.75],[2.25,-1.59],[1.94,-1.43],[1.54,-1.03],
    [1.32,-.32],[1.21,.55],[1.14,1.08],[.76,1.52],[.46,1.72],[.13,1.76],
  ].map(([x,y])=>new T.Vector2(x,y));
  // An incomplete lathe leaves a real missing bite in the bronze.
  const shell=new T.LatheGeometry(copperProfile,18,1.10,5.79);
  relicPart(loft,shell,"amber",0,0,0,1.16,1.07,.469);
  const skirt=new T.LatheGeometry([
    new T.Vector2(2.18,-1.77),new T.Vector2(2.29,-1.75),new T.Vector2(2.30,-1.61),new T.Vector2(2.24,-1.58),
  ],18,1.10,5.79);
  relicPart(loft,skirt,"iron",0,0,0,1.16,1.07,.469);
  cyl(loft,0x5c5143,-.13,-.98,0,.135,2.42).rotation.z=.055;
  ball(loft,0x3e4543,-.199,-2.16,.05,.35,.55,.31);
  // Oxide streak and split traced along the front arc at varying depth.
  const chips=[[.92,1.30,.44],[.71,.89,.53],[1.04,.41,.58],[.87,-.05,.63],
    [1.25,-.60,.70],[.99,-1.03,.82],[1.48,-1.58,.99]];
  for(let i=1;i<chips.length;i++){
    const [x,y,d]=chips[i-1],[u,v,e]=chips[i];
    const scar=box(loft,i%3===0?0x292a2a:0x263336,(x+u)*.5,(y+v)*.5,(d+e)*.5,
      .082+.027*i,hypot(x-u,y-v),.034);
    scar.rotation.z=-Math.atan2(u-x,v-y);
  }
  for(const s of [-1,1]){
    const x=bellX+s*.47;
    harborCord(wall,x,35.42,1.13,x+.06,33.89,.145,.12);
    box(wall,0x543a31,x,35.38,1.08,.76,.19,.61);
  }
  // Winch chapter: a fixed remnant of the dry mechanism, behind the
  // player's working ferry. Separate from all interactive ropes and lifts.
  box(wall,0x171719,7.24,34.01,.26,4.64,6.51,.85);
  for(const s of [-1,1]){
    const x=7.24+s*2.20;
    box(wall,stone,x,33.07,1.04,.48,10.25,.62);
    box(wall,0x543a31,x,35.70,1.24,.19,4.35,.20);
    course(x,36.64,.81,.45);
    harborCord(wall,7.24+s*1.42,34.41,1.29,7.24+s*1.55,29.06,1.29,.155);
  }
  const pulley=group(wall,7.24,34.95,1.06);
  for(const radius of [3.69,2.76,.86])
    relicPart(pulley,hoop,"iron",0,0,0,radius,radius,1.51);
  for(let i=0;i<9;i++){
    const t=i*pi*2/9;
    const spoke=box(pulley,i%3===1?0x624234:0x543a31,sin(t)*.86,cos(t)*.86,.05,.176,1.58,.23);
    spoke.rotation.z=-t;
    if(i!==3 && i!==4)
      box(pulley,0x6a5246,sin(t)*1.78,cos(t)*1.78,.08,.23,.49,.25).rotation.z=-t;
  }
  box(wall,0x4e3d33,7.23,37.01,1.13,4.76,.24,.49);
  // Salt drips, soot runs and spalled undersills are deliberately sparse.
  for(const [x,y,h,w] of [[-10.17,27.3,6.4,.33],[-6.58,23.9,5.01,.17],
    [-2.26,26.49,4.82,.22],[-1.85,23.19,5.24,.37],[3.57,30.52,4.8,.24],
    [4.08,24.21,3.84,.17],[10.62,32.92,5.1,.23]]){
    const drip=box(wall,soot,x,y,1.394,w,h,.018);
    drip.rotation.z=.021*sin(x*2.7);
  }
  for(const [x,y,w] of [[-9.78,21.13,1.48],[-8.26,27.17,1.86],[-6.02,37.49,1.34],
    [2.66,24.29,1.72],[2.98,36.29,.97],[9.90,30.91,1.34]]){
    box(wall,scale,x,y,1.259,w,.27,.25).rotation.z=.10*sin(x+y);
  }
}
function saltWallHazard({x,z,top,bottom,offset,period,span=1.22,roll=false,travel=6.56}) {
  const a=group(world,x,top,z), warn=group(world,x,top,z);
  if(roll) {
    const c=group(a);
    c.rotation.x=pi/2;
    cyl(c,0x624234,0,0,0,1.06,1.27);
    for(const y of [-.50,.50])cyl(c,0x514c4c,0,y,0,1.10,.10);
    box(c,0x865d3e,0,.645,0,.49,.038,.49);
  } else {
    ball(a,0x615c52,0,0,0,1.14,1.17,1.06);
    mesh(a,gem,0x888073,.15,.22,.11,.73,.60,.69);
  }
  for(let i=0;i<3;i++) {
    const h=mesh(warn,gem,0xd78e50,(i-1)*.39,-i*.38,.10,.14,.22,.10,false);
    h.rotation.z=.39*i;
  }
  batch(a);batch(warn);
  const chalk=[];
  for(const shelf of platforms) {
    if(!shelf.wallShelf || shelf.y>top-.12 || shelf.y<bottom || (roll && abs(shelf.y+0.59-top)>.22) ||
      abs(shelf.z-z)>shelf.d/2+.24 || (!roll && abs(shelf.x-x)>shelf.w/2+.15))continue;
    const px=roll?shelf.x:clamp(x,shelf.x-shelf.w*.43,shelf.x+shelf.w*.43);
    const pz=clamp(z,shelf.z-shelf.d*.44,shelf.z+shelf.d*.44);
    const mark=group(world,px,shelf.y+.047,pz);
    for(const s of [-1,1]) {
      box(mark,0xc17b4e,s*.45,0,0,.25,.023,roll?.35:1.04,false);
      box(mark,0xe29b63,0,0,s*.47,roll?shelf.w*.81:.91,.021,.081,false);
    }
    batch(mark);
    mark.visible=false;
    chalk.push(mark);
  }
  a.visible=warn.visible=false;
  saltWallTraps.push({x,z,top,bottom,offset,period,span,roll,travel,a,warn,chalk,fired:-1,hit:-1});
}
function saltWallTrapPose(h,t,out) {
  const clock=t+h.offset, cycle=Math.floor(clock/h.period), phase=clock-cycle*h.period;
  const u=clamp((phase-.94)/h.span,0,1);
  out.cycle=cycle;out.phase=phase;out.u=u;
  out.x=h.x+(h.roll?h.travel*u:0);
  out.y=h.roll?h.top - max(0,u-.84)**2*99 : h.top-(h.top-h.bottom)*u*u;
  return out;
}
const saltTrapPose = {cycle:-1,phase:0,u:0,x:0,y:0};
function saltWallStep() {
  for(const h of saltWallTraps) {
    const inRange=abs(p.z-h.z)<22 && p.y>h.bottom-7.5 && p.y<h.top+7.5;
    if(!inRange){
      h.a.visible=h.warn.visible=false;
      for(const mark of h.chalk)mark.visible=false;
      continue;
    }
    const f=saltWallTrapPose(h,time,saltTrapPose), warning=f.phase>.17 && f.phase<.94;
    for(const mark of h.chalk)mark.visible=warning && abs(p.y-mark.position.y)<6.5 && sin(f.phase*25)>-.46;
    const active=f.u>0 && f.u<1;
    h.a.visible=warning||active;
    h.warn.visible=warning;
    if(warning){
      h.warn.position.y=h.top-1.06-2.4*(f.phase-.17);
      h.warn.scale.setScalar(.78+.18*sin(f.phase*22));
      h.a.position.set(h.x+.072*sin(f.phase*55),h.top,h.z);
      if(h.fired!==f.cycle && f.phase>.44 && abs(p.x-h.x)<12) {
        h.fired=f.cycle;
        noiseSweep(h.roll?510:960,h.roll?179:157,.35,.21);
      }
    }
    if(!active)continue;
    h.a.position.set(f.x,f.y,h.z);
    h.a.rotation.set(h.roll?0:f.u*.76,h.roll?0:f.u*1.1,f.u*(h.roll?-12:2.7));
    if(h.hit!==f.cycle && immune<=0 && dash<=0 &&
      abs(p.x-f.x)<(h.roll?.79:.86) && abs(p.z-h.z)<.83 && abs(p.y+.63-f.y)<.94) {
      h.hit=f.cycle;
      strikeSound(h.roll ? "iron" : "bone",.70,.47);
      hurt(2);
      if(health)say(h.roll?"Runaway cask • Jump or step aside":"Falling stone • Watch the dust");
    }
  }
}
function saltHoist(name,x,y,z,w,d) {
  const a=group(world,x,y,z), q={x,y,z,w,d,a,base:x,baseY:y,baseZ:z,prevY:y,yaw:0,
    bottom:y-.55,type:"wallPlank",harbor:name,coastZone:"cliff",wallShelf:true,links:[],
    counterweight:true,spireMotion:{x:0,z:0,y:2.60,rate:.92,phase:pi,spin:0,dwell:1.28}};
  platforms.push(q);
  for(let i=0;i<6;i++)box(a,i%3===0?0x644032:timber,0,-.11,(i-2.5)*d/6,w,.22,d/6-.018);
  box(a,0x42302b,0,-.27,0,w*.96,.21,d*.84);
  for(const s of [-1,1]){
    for(const z0 of [-d*.41,d*.41]) {
      box(a,0x494442,s*w*.42,.23,z0,.13,.91,.12);
      cyl(a,0x8c6b51,s*w*.42,.66,z0,.20,.11);
    }
    box(a,0x514c4c,s*w*.42,.48,0,.098,.13,d*.84);
    box(a,0x8c6b51,s*w*.31,.018,0,.057,.034,d*.92);
  }
  batch(a);
  const gantry=group(stat,x,38.04,z), lineTop=37.95;
  for(const s of [-1,1]){
    box(gantry,0x42302b,s*w*.41,0,-.58,.27,.39,3.54);
    harborCord(gantry,s*w*.41,.09,.63,s*w*.41,1.08,-1.85,.114);
    cyl(gantry,oak,s*w*.41,-5.95,-1.54,.21,11.8);
    cyl(gantry,0x5d5145,s*w*.41,.22,-.16,.65,.14).rotation.z=pi/2;
  }
  box(gantry,0x514c4c,0,.19,-.31,w+.20,.22,.21);
  const lines=group(world,x,lineTop,z);
  for(const s of [-1,1])
    cyl(lines,0x5d5145,s*w*.42,-.50,s*d*.37,.075,1);
  batch(lines);
  q.hoistCable=lines;
  needleMotion.push(q);
  moveSpire(q,time);
  return q;
}
function wallLamp(q,side,front=false) {
  const a=group(stat,0,q.y,0), x=q.x+side*(q.w*.5-.34),z=q.z+(front?.29:-.34);
  cyl(a,0x514c4c,x,.30,z,.082,.62);
  lamp(a,x,z);
}
function wallWaymark(q,side=1) {
  const g=group(q.a,side*q.w*.26,.025,q.d*.28);
  if(q.climbNext)g.rotation.y=Math.atan2(q.climbNext.x-q.x,q.climbNext.z-q.z)+pi;
  for (const s of [-1,1])
    box(g,0x9b8165,s*.16,.011,0,.40,.022,.071,false).rotation.y=-s*.69;
}
function buildSaltWall(base) {
  const specs=[
    [-1.60,22.68,-149.70,4.10,2.66,false],[-6.00,24.45,-149.95,4.00,3.20,true],
    [-8.50,26.12,-146.30,3.70,2.85,false],[-4.10,27.65,-146.60,3.55,3.32,true],
    [.15,28.55,-149.06,3.50,2.80,false],[4.94,29.36,-149.60,4.40,3.45,true],
    [8.95,31.97,-149.45,2.80,2.78,true],[5.38,34.98,-150.04,3.02,2.62,true],
    [1.40,36.56,-150.35,3.40,2.68,false],[-3.10,37.52,-149.15,4.05,3.40,true],
    [-7.43,39.13,-150.68,3.40,2.62,false],[-2.80,40.76,-151.00,3.92,2.60,false],
    [-1.14,28.08,-145.03,2.25,2.51,true],[6.05,31.17,-145.74,2.70,2.68,true],
    [3.05,32.98,-146.72,2.50,2.70,false],
  ];
  const labels=[...saltWallRun,...saltWallSide];
  const shelves=specs.map(([x,y,z,w,d,wood],i)=>i===6 ? saltHoist(labels[i],x,y,z-drownedReach,w,d) :
    wallShelf(labels[i],x,y,z-drownedReach,w,d,wood));
  base.climbNext=shelves[0];
  harborLink(base,shelves[0]);
  for(let i=1;i<12;i++){
    harborLink(shelves[i-1],shelves[i]);
    shelves[i-1].climbNext=shelves[i];
  }
  shelves[12].climbNext=shelves[4];
  shelves[13].climbNext=shelves[14];
  shelves[14].climbNext=shelves[7];
  for(const [a,b] of [[3,12],[12,4],[5,13],[13,14],[14,7]])harborLink(shelves[a],shelves[b]);
  const court=coastStone(0,42.08,-163.15-drownedReach,19.1,21.5,"Salt Court","court");
  harborLink(shelves[11],court);
  shelves[11].climbNext=court;
  saltWallBackdrop();
  base.save=true;
  const rest=shelves[5];
  rest.save=true;
  pickup(base,"heal",.91,.56).reserveAtFull=true;
  pickup(rest,"heal",-.91,.54).reserveAtFull=true;
  pickup(shelves[14],"diamond",.21,.61);
  for(const q of [base,rest,shelves[11]])for(const s of [-1,1])wallLamp(q,s,true);
  for(const i of [0,2,4,7,9,10])wallWaymark(shelves[i],i===0||i>7?-1:1);
  for(const i of [0,2,4,7,8,10])pickup(shelves[i],"coin",0,.43);
  const sentry=shelves[9], e=spawnFoe(sentry,"s",false,sentry.x-1.10,sentry.z-.62);
  e.saltSentry=sentry;
  e.cd=1.84;
  saltWallHazard({x:-6.08,z:-149.95-drownedReach,top:30.54,bottom:22.3,offset:1.65,period:6.25});
  saltWallHazard({x:-8.96,z:-146.69-drownedReach,top:32.34,bottom:24.85,offset:3.72,period:6.71});
  saltWallHazard({x:1.56,z:-150.50-drownedReach,top:41.41,bottom:34.74,offset:.87,period:6.35});
  saltWallHazard({x:-5.68,z:-145.80-drownedReach,top:28.24,bottom:27.5,offset:1.11,period:5.72,
    span:1.08,roll:true,travel:3.50});
  place(base.x,base.y,base.z,1.78,"The Drowned Bell · Follow the worn bronze marks.");
  place(rest.x,rest.y,rest.z,1.85,"Winch Refuge · Board the cage low, or take the broken stairs.");
  place(shelves[8].x,shelves[8].y,shelves[8].z,1.35,"The Bell Lip · It rang once without a clapper.");
  place(court.x,court.y,court.z+6.6,3.1,"Salt Court · Something inside the stone is breathing.");
  saltCourt(court);
  return court;
}

function buildSaltCliff(wreck) {
  const shelves=[
    ["Tide Stair",0,0,-97.40,7.15,5.82],
    ["Lower Scar",-1.36,1.47,-103.7,4.85,4.30],
    ["Rockfall Shelf",-4.55,3.12,-108.82,3.66,3.10],
    ["Iron Cramp",-5.25,4.99,-112.74,3.52,3.12],
    ["The Lean",-2.07,6.51,-116.49,4.25,3.08],
    ["Wallwatch",2.5,8.0,-121.15,8.18,5.90],
    ["Gull’s Step",.42,9.7,-126.44,4.45,3.4],
    ["Broken Brace",-3.17,11.65,-130.31,4.02,3.2],
    ["The Wind Cut",-6.12,13.43,-134.32,3.64,3.16],
    ["The Thin Scar",-3.37,15.34,-138.14,3.10,3.06],
    ["Gate Sill",1.24,17.13,-142.17,6.76,3.45],
    ["Spur",4.56,19.10,-145.49,3.04,2.66],
    ["High Threshold",.50,21.10,-145.90,4.53,3.60],
    ["Gull’s Cache",5.39,10.48,-129.3,3.14,2.96],
    ["Drip Shelf",5.78,12.58,-133.55,3.02,2.78],
    ["Old Drain",4.10,14.68,-138.01,3.77,3.15],
  ].map(p=>coastStone(p[1],p[2],p[3]-drownedReach,p[4],p[5],p[0],"cliff"));
  harborLink(wreck,shelves[0]);
  for(let i=1;i<=12;i++)harborLink(shelves[i-1],shelves[i]);
  for(const [a,b] of [[6,13],[13,14],[14,15],[15,10]])harborLink(shelves[a],shelves[b]);
  wreck.save=true;
  pickup(wreck,"heal",-3.12,3.27).reserveAtFull=true;
  for(const i of [5,10]) {
    const q=shelves[i];
    q.save=true;
    for(const s of [-1,1])lamp(group(stat,0,q.y,0),q.x+s*q.w*.41,q.z+.93);
    pickup(q,"heal",-.34*q.w,.74).reserveAtFull=true;
  }
  for(let i=1;i<=12;i++)if(i!==5 && i!==10)pickup(shelves[i],"coin");
  pickup(shelves[14],"diamond");
  for(const [x,z,height,w,d,lean] of [
    [-9.9,-105.9,8.0,6.9,7.9,-1],[-10.8,-114,12.9,9.4,11.3,-1],
    [10.7,-119.4,14.85,6.71,10.3,1],[-10.3,-128.8,17.4,7.24,11.8,-1],
    [10.5,-133.08,18.9,6.37,10.43,1],[-10.6,-139.7,22.7,8.4,12.3,-1],
    [11.8,-146.5,23.5,9.12,12.9,1],[-8.26,-152.8,21.1,8.75,9.5,-1],
    [-6.91,-163.2,21.9,10.65,21.5,-1],[6.79,-166.2,21.88,10.81,19.6,1],
  ])cliffFace(x,z-drownedReach,height,w,d,lean);
  wallLamp(shelves[1],1);
  wallLamp(shelves[9],-1);
  place(0,0,wreck.z-6.2,3.1,"The Bellwreck · The Drowned Bell hangs high above the tide.");
  for(const [i,s] of [[1,"The Salt Scar · The lit shelves lead to the winch."],
    [5,"Wallwatch · A dry ledge above the surf."],[10,"Gate Sill · The wall climb begins above the next footholds."]]) {
    const p=shelves[i];
    place(p.x,p.y,p.z,1.75,s);
  }
  return buildSaltWall(shelves[12]);
}

const veilRadius = 1.49;
// Four small shared skins, painted in texture space. Coarse stains and
// stitch-pits survive mipmapping; finer sand speckling shows at blade range.
const tidePaint = new Map(), tidePalettes = {
  sail: [[29,32,40],[70,92,88],[139,145,116]],
  flesh: [[32,23,36],[83,60,67],[135,104,101]],
  hide: [[23,34,32],[67,90,78],[118,135,105]],
  shell: [[28,33,41],[76,82,86],[141,143,128]],
  shellLip: [[35,32,31],[90,78,65],[149,137,104]],
  scales: [[17,26,34],[53,67,70],[114,126,116]],
  wound: [[29,15,20],[83,49,47],[132,94,83]],
  gill: [[24,25,29],[75,73,71],[142,135,117]],
  bone: [[48,35,33],[137,119,91],[184,171,129]],
};
function tideSkin(kind) {
  if (tidePaint.has(kind)) return tidePaint.get(kind);
  const c=tidePalettes[kind], n=kind==="shell"?64:32, pixels=new Uint8Array(n*n*4);
  const hash=(x,y)=>(Math.imul((x+15)^Math.imul(y+27,668265261),374761393)>>>24)/255;
  const smooth=(a)=>a*a*(3-2*a);
  const sample=(u,v)=>{
    const i=Math.floor(u),j=Math.floor(v),a=smooth(u-i),b=smooth(v-j);
    return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+
      (hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b;
  };
  for(let y=0,i=0;y<n;y++) for(let x=0;x<n;x++,i+=4) {
    const grain=hash(x,y), blot=hash(x>>2,y>>2), nick=hash(x>>1,y>>1);
    let t=.19 + .43*blot + .20*grain + .12*nick;
    if(kind==="sail") {
      const seam=(x+(y>>3)+(blot>.78?1:0))%6;
      if(seam===0)t*=.53;
      if(seam===1 && y%4===0)t+=.32;
      t*=.78+.22*sin(y*.26+x*.14)**2;
    } else if (kind==="hide") {
      if((x+2*(y>>1))%5===0)t*=.68;
      if((((x>>1)+(y>>3))%9)===0)t*=.71;
      if(grain>.89 && nick>.38)t+=.15;
    } else if(kind==="shell"||kind==="shellLip") {
      // Continuous interpolated mineral grain, chipped shale and thin warped veins.
      // No translucent or normal map pass: one opaque pixel texture.
      const u=x*64/n,v=y*64/n,
        broad=sample(u*.091,v*.072), chip=sample(u*.21+19,v*.35-7),
        stratum=v+u*.36+sin(u*.22+v*.11)*2.1+(broad-.5)*8.3,
        mid=(stratum+96)%9.4;
      t=.14+.36*broad+.29*chip+.16*grain;
      if(mid<.73 && chip>.29)t*=.47;
      else if(mid<1.38 && chip>.37)t+=.26;
      if(chip>.74 && sample(u*.35,v*.38)>.56)t+=.27;
      if(grain<.16 && chip<.42)t*=.77;
      if(kind==="shellLip")t+=.10*(.6-nick);
    } else if(kind==="scales") {
      const wave=(x+2.7*sin(y*.66)+2.4*(y>>2)+1.2*sin(x*.59))%5.8;
      if(wave>.4 && wave<1.08 && nick>.30)t*=.73;
      if(y%5===1 && nick>.5)t+=.10;
      t*=.69+.22*cos(y*.24+x*.43)**2;
      if(grain>.91 && nick>.68)t+=.17;
    } else if(kind==="wound"||kind==="gill") {
      const streak=(x+Math.round(2*sin(y*.33)))%7;
      t*=streak===0?.52:streak===1?1.13:.83;
      if(kind==="gill" && y<7)t*=.55;
    } else if(kind==="flesh") {
      t*=.75+.25*cos(y*.28-x*.31)**2;
      if(grain>.91)t*=.46;
    } else if (x%5===1 && grain>.32)t*=.6;
    t=clamp(t,0,.98)*2;
    const j=t>=1?1:0, f=t-j;
    for(let k=0;k<3;k++)pixels[i+k]=c[j][k]*(1-f)+c[j+1][k]*f;
    pixels[i+3]=255;
  }
  const map=new T.DataTexture(pixels,n,n);
  map.colorSpace=T.SRGBColorSpace;
  map.magFilter=T.NearestFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=map.needsUpdate=true;
  const mat=new T.MeshLambertMaterial({map,flatShading:true});
  mat.userData.pixels=pixels;
  mat.userData.patina=true;
  mat.onBeforeCompile=radialFog;
  tidePaint.set(kind,mat);
  return mat;
}
// Organic low-poly profiles: each row is a centre and two oval radii.
// Fixed axial bases keep UVs stable and give curved silhouettes at low cost.
function tideProfile(axis,rows,sides,phase=0) {
  const pos=[],uv=[],idx=[];
  for(let i=0;i<rows.length;i++) {
    const [x,y,z,rx,rv]=rows[i];
    for(let j=0;j<=sides;j++) {
      const k=j%sides, t=2*pi*k/sides+phase;
      const wobble=1+.095*sin(k*2.7+i*.82)+.052*cos(k*1.72-i*.51);
      const a=rx*cos(t)*wobble, b=rv*sin(t)*wobble;
      pos.push(x+a,y+(axis==="z"?b:0),z+(axis==="z"?0:b));
      uv.push(j/sides,i/(rows.length-1));
      if(i && j) {
        const q=i*(sides+1)+j, m=q-sides-1;
        if(axis==="z")idx.push(m-1,m,q-1,m,q,q-1);
        else idx.push(m-1,q-1,m,m,q-1,q);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
function tideMesh(parent,shape,finish,x=0,y=0,z=0,w=1,h=1,d=1) {
  const a=new T.Mesh(shape,tideSkin(finish));
  a.position.set(x,y,z);
  a.scale.set(w,h,d);
  parent.add(a);
  return a;
}
const veilBell=tideProfile("y",[
  [0,-.36,0,.03,.03],[0,-.33,0,.64,.59],[0,-.24,0,.82,.77],
  [0,-.04,-.015,.87,.79],[-.015,.23,-.025,.73,.68],
  [-.049,.47,-.048,.43,.42],[-.074,.58,-.061,.012,.013],
],12,.13);
const veilSkirt=tideProfile("y",[
  [0,-.47,.03,.09,.11],[0,-.38,.014,.72,.69],
  [0,-.235,0,.84,.78],[0,-.21,0,.81,.74],
],12,.17);
const veilSpine=tideProfile("y",[
  [0,-.20,0,.018,.024],[0,-.13,0,.11,.08],[0,.09,-.045,.076,.064],
  [0,.28,-.11,.023,.023],[0,.36,-.18,.007,.008],
],5,.14);
const veilTentacles=[
  [[.09,-1.01,.57,.008,.013],[.048,-.84,.53,.038,.045],[.0,-.62,.35,.071,.061],
    [-.026,-.40,.29,.097,.083],[.014,-.21,.17,.106,.091],[0,0,0,.137,.116]],
  [[-.19,-.84,.35,.008,.011],[-.15,-.66,.48,.035,.041],[-.128,-.49,.42,.057,.063],
    [-.052,-.28,.25,.079,.087],[.01,-.14,.12,.105,.096],[0,0,0,.131,.113]],
  [[.12,-.66,.54,.008,.012],[.183,-.59,.47,.035,.038],[.145,-.49,.33,.06,.062],
    [.079,-.34,.26,.092,.084],[.011,-.14,.105,.119,.099],[0,0,0,.144,.118]],
].map(rows=>tideProfile("y",rows,6));
function veilBody(a) {
  const b=group(a,0,.81,0);
  tideMesh(b,veilBell,"sail");
  tideMesh(b,veilSkirt,"flesh");
  for(let i=0;i<8;i++) {
    const t=i*pi/4+.18;
    const rib=tideMesh(b,veilSpine,i%3===0?"bone":"sail",sin(t)*.67,.08,cos(t)*.61,.71,.98,.85);
    rib.rotation.z=-sin(t)*.61;
    rib.rotation.x=cos(t)*.61;
  }
  tideMesh(b,round,"flesh",0,-.205,.55,.72,.41,.64);
  // Drowned lanterns in deep sockets, with one weak reflected pinprick.
  for(const [x,y,z,s] of [[-.31,-.129,.722,.12],[-.13,-.073,.830,.14],[.085,-.067,.844,.16],[.292,-.12,.748,.11]]) {
    ball(b,0x211c28,x,y,z,s*1.54,s*.9,s*.92);
    ball(b,0x77aa91,x,y-.008,z+.042,s,s*.45,.055,false);
    ball(b,0xb7bd8a,x-s*.18,y+.012,z+.066,s*.29,s*.24,.021,false);
  }
  batch(b);
  const threads=[];
  for(let i=0;i<8;i++) {
    const t=i*pi/4+.27, anchor=group(b,sin(t)*.58,-.275,cos(t)*.57);
    const y=anchor.rotation.y=t;
    tideMesh(anchor,veilTentacles[i%3],i%3===1?"sail":"flesh",0,0,0,
      i%3===1?.83:1,i%2===0?.94:1.04,i%3===2?.95:1);
    threads.push({a:anchor,y,t});
  }
  const cue=mesh(b,hoop,0xd18d56,0,-.163,0,1.80,1.71,.56,false);
  cue.rotation.x=pi/2;
  cue.visible=false;
  return {b,threads,cue};
}
const gillChest=tideProfile("y",[
  [0,-.61,-.08,.12,.14],[0,-.43,-.07,.35,.29],[0,-.10,.004,.36,.33],
  [0,.24,.055,.50,.414],[.018,.49,.032,.66,.46],[.019,.69,-.027,.60,.39],
  [0,.85,.047,.36,.289],[0,.98,.10,.10,.095],
],9,.12);
const gillMask=tideProfile("z",[
  [0,.20,-.61,.065,.09],[0,.21,-.37,.37,.31],[0,.20,-.06,.53,.386],
  [0,.198,.28,.59,.312],[0,.149,.64,.51,.254],[-.011,.133,.91,.33,.18],
  [-.015,.122,1.087,.125,.095],[-.02,.108,1.125,.012,.015],
],9,.12);
const gillJaw=tideProfile("z",[
  [0,-.036,-.32,.19,.09],[0,-.028,-.08,.42,.125],[0,-.049,.20,.46,.165],
  [0,-.061,.47,.40,.131],[-.002,-.069,.72,.26,.089],
  [-.009,-.058,.84,.016,.018],
],8,.1);
const gillRib=tideProfile("z",[
  [0,0,-.23,.013,.012],[.019,-.012,-.11,.041,.039],
  [.008,-.026,.036,.048,.042],[0,-.022,.18,.036,.030],
  [0,-.006,.25,.010,.011],
],5);
const gillArm=[
  [.14,-1.12,.22,.11,.093],[.135,-.95,.16,.148,.156],[.09,-.70,.071,.119,.128],
  [.035,-.48,-.01,.143,.152],[.01,-.25,-.055,.23,.197],[0,-.03,-.01,.24,.206],
  [-.04,.10,0,.13,.115],[-.04,.16,0,.021,.027],
];
const gillArms=[-1,1].map(s=>tideProfile("y",gillArm.map(([x,...rest])=>[s*x,...rest]),7,.13));
const gillLeg=tideProfile("y",[
  [0,-1.04,.04,.07,.078],[.018,-.93,.017,.106,.115],[.022,-.76,-.07,.105,.106],
  [.028,-.54,-.055,.137,.152],[.021,-.29,.033,.18,.189],[0,-.09,.025,.201,.208],
  [0,.036,.007,.07,.093],
],7,.11);
const gillClaw=tideProfile("y",[
  [.018,-.31,.102,.008,.008],[.014,-.237,.096,.027,.039],
  [0,-.116,.038,.043,.047],[0,.01,0,.051,.056],
],5,.11);
const tideFin=(() => {
  const pos=[-.043,-.27,.28, .043,-.27,.28, 0,-.34,-.20,.005,.12,-.28,
    .008,.61,-.77, .011,.22,-.58,.018,.06,-.65,.022,-.12,-.46],
    idx=[0,3,4,0,4,5,0,5,6,0,6,7,0,7,2,1,4,3,1,5,4,1,6,5,1,7,6,1,2,7,0,1,3,0,2,1],
    geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute([1,0,1,0,0,0,.65,.49,0,1,.21,.65,.11,.48,.18,.27],2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
})();
function gillBody(a) {
  const b=group(a,0,1.13,0);
  tideMesh(b,gillChest,"hide");
  tideMesh(b,round,"flesh",0,.125,.32,.61,.855,.35);
  tideMesh(b,tideFin,"sail",0,.67,-.23,1.71,1.47,1.09);
  for(const side of [-1,1]) for(let i=0;i<4;i++) {
    if(side<0 && i===1)continue;
    const r=tideMesh(b,gillRib,i===2?"flesh":"bone",side*(.29+.02*i),-.125+i*.174,.445,.69,1,.87);
    r.rotation.y=side*(1.60+i*.097);
    r.rotation.x=.25-i*.03;
  }
  const head=group(b,0,.93,.15);
  head.rotation.x=.22;
  tideMesh(head,gillMask,"hide");
  tideMesh(head,round,"flesh",0,-.092,.534,.83,.26,1.06);
  for(const s of [-1,1]) {
    tideMesh(head,round,"bone",s*.43,.038,.465,.26,.14,.53).rotation.y=-s*.222;
    ball(head,0x211e21,s*.447,.221,.64,.217,.132,.18);
    ball(head,0x929e78,s*.498,.229,.671,.093,.064,.109,false);
    ball(head,0x161b22,s*.548,.234,.698,.034,.029,.045,false);
    for(let i=0;i<3;i++) {
      const slit=tideMesh(head,gillClaw,"flesh",s*(.475+.026*i),.207+i*.015,.365-i*.170,
        .94,1.32-.09*i,1.21);
      slit.rotation.x=.41;
      slit.rotation.z=-s*.13;
    }
    for(let i=0;i<6;i++) {
      const tooth=tideMesh(head,gillClaw,"bone",s*(.044+i*.073),.017-i*.011,
        1.058-i*.082,.78,.31+i*.041,.69);
      tooth.rotation.z=s*.10;
    }
  }
  const jaw=group(head,0,-.122,.145);
  tideMesh(jaw,gillJaw,"flesh");
  for(const s of [-1,1])for(let i=0;i<5;i++) {
    const tooth=tideMesh(jaw,gillClaw,"bone",s*(.061+i*.073),.011,.754-i*.098,
      .72,.36,.69);
    tooth.rotation.z=pi+s*.21;
  }
  head.remove(jaw);
  batch(head);
  batch(jaw);
  head.add(jaw);
  const arms=[],legs=[];
  // Long clawed forelimbs; no costume, harness or weapon.
  for(const s of [-1,1]) {
    const arm=group(b,s*.68,.66,.035);
    tideMesh(arm,gillArms[(s+1)/2],s===1?"hide":"flesh").rotation.y = s*.10;
    tideMesh(arm,tideFin,"sail",s*.097,-.52,.11,.66,1,.64).rotation.z=s*.69;
    for(let j=0;j<3;j++)
      tideMesh(arm,gillClaw,"bone",s*.137+(j-1)*.063,-1.08,.22,1,.88+(j===1?.32:0),1).rotation.z=(j-1)*.27;
    batch(arm);
    const leg=group(a,s*.27,1.05,-.13);
    tideMesh(leg,gillLeg,s===1?"flesh":"hide").rotation.y = s*.22;
    tideMesh(leg,round,"hide",0,-.96,.148,.36,.24,.53);
    for(let j=-1;j<=1;j++)
      tideMesh(leg,gillClaw,"bone",j*.087,-.999,.208,.81,.51,.57).rotation.x=-1.24;
    batch(leg);
    arms.push(arm);legs.push(leg);
  }
  b.remove(head,...arms);
  batch(b);
  b.add(head,...arms);
  return {b,head,jaw,arms,legs};
}
function spawnTide(q,role,x,z,pair=null,small=false) {
  const a=group(world,q.x+x,q.y,q.z+z);
  a.name=small?"Salt Medusa":role==="veil"?"Veilspawn":"Gill Revenant";
  if(small)a.scale.setScalar(.63);
  const hp=small?7:role==="veil"?15:22;
  const e={q,a,hp,total:hp,coins:small?16:role==="veil"?35:46,flash:0,freeze:0,
    tide:{role,small,pair,homeX:a.position.x,homeZ:a.position.z,
      state:"stalk",timer:0,span:0,cd:small?.89:role==="veil"?.31:.72,age:0,
      phase:(q.z*.317+z*.772)**2%6, serial:0,rng:(16037+Math.round(q.z*31+x*71))>>>0,
      parts:role==="veil"?veilBody(a):gillBody(a)}};
  if(pair)pair[role]=e;
  enemies.push(e);
  return e;
}
// The shell is one eroded mass with two thin fracture plates, not a pile
// of similar-sized rocks. The ledges of shale turn across each profile.
function maulStone(rows,sides,phase) {
  const geo=tideProfile("y",rows,sides,phase), xyz=geo.attributes.position;
  for(let i=0;i<rows.length;i++)for(let j=0;j<=sides;j++){
    const k=j%sides, ix=i*(sides+1)+j, w=2*pi*k/sides+phase;
    const [x,y,z,rx,rz]=rows[i];
    const ripple=.032*sin(3*w+y*4.51)+.015*cos(5*w-i*.7),
      shelf=.064*sin(w*2.0+i*.58)+.028*cos(w*3.0-i*1.1);
    xyz.setXYZ(ix,xyz.getX(ix)+rx*ripple*cos(w),xyz.getY(ix)+shelf*min(1.0,rx*2.6),
      xyz.getZ(ix)+rz*ripple*sin(w));
  }
  geo.computeVertexNormals();
  return geo;
}
const maulIdol=maulStone([
  [.08,-1.12,-.07,.05,.06],[.01,-1.04,-.015,.79,.64],[-.07,-.90,.06,1.05,.72],
  [.015,-.62,.02,1.12,.73],[.11,-.31,-.13,1.01,.71],[.08,.015,-.14,1.12,.63],
  [-.15,.42,-.19,1.03,.60],[-.22,.72,-.26,.80,.54],[-.32,.90,-.27,.64,.43],
  [-.39,1.11,-.22,.40,.32],[-.28,1.24,-.17,.23,.22],[-.29,1.28,-.175,.04,.05],
],11,.15);
const maulFlake=[
  [[.09,-.79,.02,.025,.02],[.13,-.68,.04,.50,.30],[.10,-.41,.03,.69,.43],
    [-.03,-.06,.02,.72,.44],[-.15,.20,-.06,.61,.41],[-.25,.53,-.01,.56,.31],
    [-.17,.74,.03,.40,.23],[-.12,.85,-.03,.037,.036]],
  [[-.04,-.85,.02,.025,.02],[.04,-.65,.01,.57,.30],[.13,-.36,.05,.72,.42],
    [.11,-.06,.05,.69,.42],[.17,.30,-.04,.63,.36],[.14,.55,-.07,.46,.30],
    [.07,.75,-.10,.36,.19],[.04,.90,-.13,.027,.02]],
].map((rows,i)=>maulStone(rows,10,i*.46+.22));
const maulSpall=maulStone([
  [0,-.55,0,.03,.03],[.06,-.44,-.06,.57,.43],[.06,-.15,-.02,.71,.50],
  [-.07,.14,-.07,.67,.40],[-.19,.40,-.12,.57,.36],[-.37,.56,-.11,.03,.04],
],8,.42);
const maulFish=tideProfile("z",[
  [.03,.03,-1.56,.027,.031],[-.02,-.105,-1.11,.16,.19],[.024,-.075,-.65,.34,.36],
  [.02,.04,-.23,.43,.45],[.012,.115,.22,.46,.455],[-.018,.16,.53,.425,.335],
  [-.036,.11,.86,.325,.215],[-.053,.066,1.08,.23,.128],[-.040,.038,1.23,.114,.08],
  [-.038,.022,1.275,.017,.024],
],12,.13);
const maulMandible=tideProfile("z",[
  [0,-.06,-.12,.14,.08],[.02,-.14,.09,.34,.17],[0,-.15,.41,.30,.13],
  [-.07,-.12,.69,.23,.095],[-.065,-.075,.84,.105,.06],[-.079,-.04,.95,.021,.022],
],9,.24);
const maulFin=tideProfile("y",[
  [0,-.34,.08,.102,.69],[-.016,-.21,.06,.080,.64],[.02,.04,.035,.057,.48],
  [-.048,.32,-.13,.044,.32],[-.061,.61,-.32,.020,.20],[-.14,.77,-.46,.008,.02],
],5,.36);
const maulSinew=tideProfile("z",[
  [-.015,.045,-.06,.040,.048],[.028,.002,.21,.052,.041],
  [-.05,-.08,.51,.039,.037],[-.014,-.12,.78,.024,.027],[.013,-.11,1.02,.015,.017],
],5,.21);
function spawnBrineMaul(q,a) {
  a.name="The Brine Maul";
  const carapace=group(a), plates=[], hinges=[];
  const rock=(g,x,y,z,w,h,d)=>tideMesh(g,maulSpall,"shell",x,y,z,w,h,d);
  tideMesh(carapace,maulIdol,"shell",-.14,1.38,-.58,1.29,1.15,1.19).rotation.z=.085;
  rock(carapace,.68,.44,-.46,1.29,.80,1.56).rotation.z=-.11;
  rock(carapace,.18,2.38,-.64,1.26,.76,1.44).rotation.y=.63;
  rock(carapace,-.51,2.71,-.67,1.05,.94,1.0).rotation.y=-.19;
  // A crooked iron staple is half petrified in the old lifting shank.
  rock(carapace,-.72,2.98,-.70,.47,.86,.58).rotation.z=.22;
  tideMesh(carapace,hoop,"shellLip",-.54,3.04,-.73,.40,.49,.33).rotation.y=.42;
  tideMesh(carapace,maulSpall,"wound",.06,1.37,.26,.88,1.06,.12).rotation.z=-.19;
  for(let i=0;i<4;i++){
    const s=i%2?1:-1;
    tideMesh(carapace,maulSinew,"shellLip",s*(.53+i*.085),1.85+i*.20,-1.17,
      1.07,1.04,.59).rotation.x=.54+s*.37;
  }
  batch(carapace);
  for(const s of [-1,1]) {
    const plate=group(a), fin=group(plate), i=s>0?1:0;
    tideMesh(fin,maulFlake[i],"shell",s*.047,-.033,.22,1.06,1.23,1.16).rotation.z=s*.152;
    tideMesh(fin,maulFlake[1-i],"shellLip",-s*.14,-.14,.11,.72,.97,.56).rotation.z=s*.226;
    rock(fin,s*.26,.52,.06,.60,.63,.75).rotation.y=s*.52;
    rock(fin,s*.33,-.53,.04,.50,.42,.70).rotation.z=s*.35;
    for(let j=0;j<3;j++)
      tideMesh(fin,maulSinew,"wound",-s*(.21+.068*j),-.27+j*.245,.13,
        .86,.83,.50).rotation.y=-s*(.31+j*.25);
    batch(fin);
    plates.push(plate);
    const cable=group(a,s*.50,1.54,.43);
    for(let j=0;j<3;j++)
      tideMesh(cable,maulSinew,j===1?"gill":"wound",(j-1)*.142,0,.38,.96,.91,.84).rotation.y=(j-1)*.25;
    batch(cable);
    hinges.push(cable);
  }
  const fish=group(a), fishBody=group(fish), jaw=group(fish,0,-.058,.44);
  tideMesh(fishBody,maulFish,"scales");
  tideMesh(fishBody,maulFin,"scales",.086,.40,-.58,.85,.82,1.0).rotation.z=-.21;
  tideMesh(fishBody,maulFin,"gill",-.04,-.19,-1.18,.74,.71,.61).rotation.x=.38;
  tideMesh(fishBody,maulFin,"scales",.039,.11,-1.25,.97,.70,.67).rotation.x=-.24;
  tideMesh(jaw,maulMandible,"wound");
  tideMesh(jaw,maulMandible,"gill",0,-.028,.035,.92,.72,1.03);
  for(const s of [-1,1]) {
    tideMesh(fishBody,round,"gill",s*.365,.194,.61,.24,.20,.27);
    tideMesh(fishBody,maulSpall,"scales",s*.328,.267,.53,.20,.145,.27).rotation.z=-s*.32;
    // Broken cheek plates catch the light; the central mouth stays dark.
    tideMesh(fishBody,maulSinew,"gill",s*.31,.052,.68,.74,.50,.30).rotation.y=-s*.30;
    tideMesh(fishBody,maulSinew,"gill",s*.29,.19,.39,.61,.48,.21).rotation.y=-s*.51;
    // The tiny blind lens sits down inside a shield of weathered bone.
    ball(fishBody,0x151b1c,s*.452,.19,.624,.086,.092,.102);
    ball(fishBody,0xa0a59a,s*.495,.184,.636,.031,.034,.047,false);
    tideMesh(fishBody,maulFin,"gill",s*.37,-.13,-.43,.67,.51,.89).rotation.z=s*1.19;
    for(let j=0;j<3;j++) {
      const strip=tideMesh(fishBody,maulSinew,j===1?"wound":"gill",s*(.406-j*.024),.173,.062-j*.132,.62,.75,.30);
      strip.rotation.set(.98,s*.14,s*.20);
    }
    for(let j=0;j<4;j++) {
      const z=.69-j*.147, x=s*(.159+j*.039);
      const upper=tideMesh(fishBody,cone,"bone",x,-.045,.44+z,.048,.083+(j===2?.071:.023),.068);
      upper.rotation.z=pi+s*.21;
      const fang=tideMesh(jaw,cone,"bone",x,-.043,z-.025,.056,.098+(j===1?.066:0),.068);
      fang.rotation.z=s*.26;
      fang.rotation.x=-.29;
    }
  }
  batch(fishBody);batch(jaw);
  const mark=windMesh(world,"circle",0xad7250);
  mark.visible=false;
  const wash=windMesh(world,"circle",0x8d9996);
  wash.visible=false;
  const e={q,a,boss:3,hp:54,total:54,cd:0,mark,flash:0,count:0,maul:{
    state:"idle",timer:.84,span:.84,plates,hinges,fish,carapace,jaw,
    sx:q.x,sz:q.z,tx:q.x,tz:q.z,part:0,double:false,yaw:0,open:0,
    wash,swash:0
  }};
  a.rotation.y=0;
  maulPose(e,0);
  enemies.push(e);
}
const maulCoreCheck=new T.Vector3(), maulAimPoint=new T.Vector3(), maulAimFocus=new T.Vector3(), maulSplash=new T.Vector3();
function maulCoreWorld(e,out) {
  const b=e.a.position, f=e.maul.fish.position, yaw=e.a.rotation.y;
  return out.set(b.x+sin(yaw)*(f.z+.33),b.y+f.y,b.z+cos(yaw)*(f.z+.33));
}
function maulContact(e,m,shaft,nearest) {
  const b=e.a.position, t=e.maul, v=maulCoreWorld(e,maulCoreCheck);
  if(m.reflected || gap(b)>7.1)return 0;
  const outward=(p.x-b.x)*sin(e.a.rotation.y)+(p.z-b.z)*cos(e.a.rotation.y);
  if(t.state==="open" && t.open>.63 && outward>.76 && clearRay(p,v)){
    shaft.closestPointToPoint(v,true,nearest);
    const core=hypot(v.x-nearest.x,v.z-nearest.z,max(0,abs(v.y-nearest.y)-.36));
    if(m.radial ? gap(v)<1.70 && abs(p.y-v.y)<1.52 :
        core<(m.hammer?1.14:.89) || (gap(v)<.77 && abs(p.y-v.y)<1.55))return 1;
  }
  const rock=maulSplash.set(b.x,b.y+1.34,b.z);
  shaft.closestPointToPoint(rock,true,nearest);
  const distance=hypot(b.x-nearest.x,b.z-nearest.z,max(0,abs(rock.y-nearest.y)-1.04));
  return clearRay(p,b) && (m.radial ? gap(b)<3.15 && abs(p.y-b.y)<1.5 : distance<1.53) ? -1 : 0;
}
function maulPose(e,open) {
  const t=e.maul, sway=sin(time*7.9);
  for(let i=0;i<2;i++){
    const s=i?1:-1, plate=t.plates[i];
    plate.position.set(s*(.55+open*1.03),1.31-open*.37,.56-open*.22);
    plate.rotation.set(-.05-open*.59,s*(.09+open*.69),s*(.09+open*.53));
    const cable=t.hinges[i];
    cable.visible=open>.13; cable.rotation.y=s*(.27+open*.37); cable.scale.z=.48+open*.85;
  }
  t.carapace.rotation.x=t.state==="drop" ? .42 : open*-.16;
  t.fish.position.set(0,1.19-open*.03,.33+open*1.77);
  t.fish.rotation.x=.043*sway*open;
  t.fish.visible=open>.075;
  t.jaw.rotation.x=.11+open*(.27+.11*sway);
}
function maulPhase(t,state,span) { t.state=state; t.timer=t.span=span; }
function maulGather(e,second=false) {
  const t=e.maul,b=e.a.position, fast=e.hp<=e.total*.5;
  if(!second){
    e.count++;
    t.part=0;t.double=fast ? e.count%3!==0 : e.count%3===0;
  } else t.part=1;
  t.sx=b.x;t.sz=b.z;
  maulPhase(t,"gather",second?.39:fast?.47:.63);
  strikeSound("gurgle",second?.94:.57,.52);
  strikeSound("iron",second?.76:.43,.41,.026);
}
function maulLock(e) {
  const t=e.maul,q=e.q;
  // This is the last sample of the player's position. The drop never homes.
  t.tx=clamp(p.x+clamp(vx*.15,-.88,.88),q.x-q.w*.5+3.45,q.x+q.w*.5-3.45);
  t.tz=clamp(p.z+clamp(vz*.15,-.88,.88),q.z-q.d*.5+3.53,q.z+q.d*.5-3.53);
  const stay=hypot(t.sx-t.tx,t.sz-t.tz)<1.2;
  t.yaw=abs(t.tx-q.x)>4.4 || abs(t.tz-q.z)>5.6 ?
    Math.atan2(q.x-t.tx,q.z-t.tz) :
    stay ? Math.atan2(p.x-t.sx,p.z-t.sz) : Math.atan2(t.sx-t.tx,t.sz-t.tz);
  t.radius=t.double && t.part===0?2.45:3.14;
  e.mark.position.set(t.tx,q.y+.103,t.tz);
  e.mark.scale.set(t.radius,1,t.radius);
  e.mark.visible=true;
  maulPhase(t,"drop",t.part===1?.58:.76);
  noiseSweep(1150,177,.29,.22);
}
function brineMaulStep(e,dt) {
  const t=e.maul,b=e.a.position,q=e.q;
  if(floor!==q && !(inside(q,p.x,p.z,.17) && p.y>q.y-.53 && p.y<q.y+5.25)){
    e.mark.visible=t.wash.visible=false;
    t.open=0;t.swash=0;
    b.set(q.x,q.y,q.z);
    maulPhase(t,"idle",.70);
    maulPose(e,0);
    return;
  }
  t.timer-=dt;
  const u=clamp(1-t.timer/t.span,0,1);
  if(t.swash>0){
    t.swash-=dt;
    const swell=3.24+2.10*clamp(1-t.swash/.43,0,1);
    t.wash.scale.set(swell,1,swell);
    if(t.swash<=0){
      t.wash.visible=false;
      const distance=gap(b);
      if(distance>3.32 && distance<5.38 && p.y>q.y-.26 && p.y<q.y+.92) {
        perfect();hurt(1);
      }
      bossWake(b,"circle",0x9ca5a0,5.40,5.40,t.yaw+.42);
      noiseSweep(1000,190,.37,.31);
    }
  }
  if(t.state==="idle"){
    e.a.rotation.y=Math.atan2(p.x-b.x,p.z-b.z);
    if(t.timer<=0)maulGather(e);
  } else if(t.state==="gather"){
    b.y=q.y+(t.part?3.5:4.15)*u*u;
    e.a.rotation.y=Math.atan2(p.x-b.x,p.z-b.z);
    if(t.timer<=0)maulLock(e);
  } else if(t.state==="drop"){
    const drift=u*u*(3-2*u);
    b.set(t.sx+(t.tx-t.sx)*drift,q.y+(t.part?3.5:4.15)*(1-u*u*u),t.sz+(t.tz-t.sz)*drift);
    e.a.rotation.y=t.yaw+.29*(1-u)*sin(u*pi*2);
    if(e.mark.material.transparent)e.mark.material.opacity=.62+.36*u;
    if(t.timer<=0){
      b.set(t.tx,q.y,t.tz);
      e.a.rotation.y=t.yaw;
      e.mark.visible=false;
      if(gap(b)<t.radius && p.y>q.y-.32 && p.y<q.y+2.35) {
        perfect();hurt(t.double && t.part===0?2:3);
      }
      bossWake(b,"circle",0xca9770,t.radius,t.radius,t.yaw);
      blood(maulSplash.set(b.x,b.y+.33,b.z),7,0x88694f);
      strikeSound("body",.56,.60);
      strikeSound("iron",.39,.48,.02);
      shock=max(shock,.13);
      if(t.double && t.part===0) maulPhase(t,"rebound",.29);
      else {
        maulPhase(t,"open",e.hp<=e.total*.5?2.14:2.52);
        t.swash=t.double && e.hp<=e.total*.5?.43:0;
        if(t.swash){
          t.wash.position.set(b.x,q.y+.108,b.z);
          t.wash.rotation.y=t.yaw+.42;
          t.wash.scale.set(3.24,1,3.24);
          t.wash.visible=true;
        }
        strikeSound("gasp",.63,.40,.1);
      }
    }
  } else if(t.state==="rebound"){
    if(t.timer<=0)maulGather(e,true);
  } else if(t.state==="open" && t.timer<=0) maulPhase(t,"shut",.43);
  else if(t.state==="shut" && t.timer<=0) maulPhase(t,"idle",.41);
  t.open=clamp(t.open+dt*(t.state==="open"?4.65:-3.3),0,1);
  maulPose(e,t.open);
}

function tideRandom(t) {
  t.rng=(Math.imul(t.rng,1664525)+1013904223)>>>0;
  return t.rng/4294967296;
}
function tideState(t,state,duration) {t.state=state;t.timer=t.span=duration;}
function tideMark(e,t) {
  const q=e.q,b=e.a.position;
  if(t.role==="veil") {
    const m=e.mark=group(world,t.tx,q.y+.075,t.tz);
    const radius=t.small?.91:veilRadius;
    for(let i=0;i<6;i++) {
      const a=i*pi/3;
      box(m,0xadc2ad,radius*sin(a),0,radius*cos(a),t.small?.21:.28,.022,.059,false).rotation.y=a;
    }
    batch(m);
  } else {
    const len=hypot(t.tx-b.x,t.tz-b.z);
    const m=e.mark=group(world,b.x,q.y+.075,b.z);
    m.rotation.y=e.a.rotation.y;
    for(const s of [-1,1])
      for(let i=0;i<4;i++) box(m,0xd0936d,s*.55,.018,len*(i+.58)/4,.054,.024,len*.164,false);
    batch(m);
  }
}
function removeTideMark(e) {
  if(!e.mark)return;
  e.mark.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
  world.remove(e.mark);
  e.mark=null;
}
function tideAim(e,attackMove) {
  const t=e.tide,b=e.a.position,q=e.q;
  const dx=p.x-b.x,dz=p.z-b.z,d=hypot(dx,dz)||.01;
  const side=tideRandom(t)<.5?-1:1, flank=(.74 + tideRandom(t)*1.44)*side;
  t.ox=b.x;t.oz=b.z;
  if(t.role==="veil" && !attackMove) {
    // Short, harmless changes of side make the true amber windup readable.
    t.tx=clamp(b.x+dz/d*flank*1.48+dx/d*1.38,q.x-q.w/2+.92,q.x+q.w/2-.92);
    t.tz=clamp(b.z-dx/d*flank*1.48+dz/d*1.38,q.z-q.d/2+.92,q.z+q.d/2-.92);
  } else {
    const lead=t.role==="gill"?.14:.18;
    const x=dx+clamp(vx*lead,-1.1,1.1)+(t.role==="veil"?.40*dz/d*side:0);
    const z=dz+clamp(vz*lead,-1.1,1.1)-(t.role==="veil"?.40*dx/d*side:0);
    const reach=clamp(hypot(x,z)+(t.role==="gill"?1.5:0),1.25,t.small?4.18:t.role==="gill"?6.85:6.42);
    const norm=hypot(x,z)||1;
    t.tx=clamp(b.x+x/norm*reach,q.x-q.w/2+1.02,q.x+q.w/2-1.02);
    t.tz=clamp(b.z+z/norm*reach,q.z-q.d/2+1.02,q.z+q.d/2-1.02);
  }
  e.a.rotation.y=Math.atan2(t.tx-b.x,t.tz-b.z);
}
function tideWind(e) {
  const t=e.tide;
  t.serial++;
  tideAim(e,true);
  tideState(t,"wind",t.small?.40:t.role==="veil"?.35:.47);
  tideMark(e,t);
  noiseSweep(t.role==="veil"?1130:436,t.role==="veil"?390:163,.31,.18);
}
function interruptTide(e,hammer) {
  const t=e.tide;
  if(t.state==="wind"){
    removeTideMark(e);
    tideState(t,"rest",.46);
    t.cd=.38;
  }
  if(hammer)e.freeze=max(e.freeze,.83);
}
function tideStrike(e,dist,limit) {
  const t=e.tide,pad=e.q;
  if(t.hit || dist>limit || p.y<pad.y-.45 || p.y>pad.y+(t.role==="veil"?.93:1.28) ||
    immune>0 || dash>0 || mode!=="play")return;
  t.hit=true;
  perfect();
  hurt(t.small?1:t.role==="veil"?2:3);
}
function tideStep(e,dt) {
  const {a,q,tide:t}=e,b=a.position, v=t.parts;
  const jelly=t.role==="veil", mate=t.pair?.[jelly?"gill":"veil"];
  const dx=p.x-b.x,dz=p.z-b.z,d=hypot(dx,dz);
  const near=inside(q,p.x,p.z,.8) && p.y>q.y-.65 && p.y<q.y+4.0 && d<15.2 && clearRay(b,p);
  t.age+=dt;
  const reel=t.state==="spring"||t.state==="feint", charge=t.state==="rush", wind=t.state==="wind";
  e.freeze-=dt;
  const frozen=e.freeze>0 && !reel && !charge;
  if(!frozen)t.timer-=dt;
  if(near && !frozen)t.cd-=dt;
  // Offscreen groups do no attacks or target searches. Finish a committed
  // move at its original endpoint even if the player leaves the room.
  if(!near && !wind && !reel && !charge && t.state==="stalk"){
    if(d<27) {
      b.x+=(t.homeX-b.x)*min(1,dt*1.02);
      b.z+=(t.homeZ-b.z)*min(1,dt*1.02);
    } else return;
  }
  if(!frozen && t.state==="rest" && t.timer<=0)tideState(t,"stalk",0);
  if(!frozen && wind && t.timer<=0) {
    t.hit=false;
    const duration=t.small?.37:jelly?.48:min(.58,max(.22,hypot(t.tx-t.ox,t.tz-t.oz)/10.7));
    tideState(t,jelly?"spring":"rush",duration);
    if(!jelly)removeTideMark(e);
  } else if(!frozen && (reel||charge)) {
    const u=clamp(1-t.timer/t.span,0,1), feint=t.state==="feint";
    b.x=t.ox+(t.tx-t.ox)*u;
    b.z=t.oz+(t.tz-t.oz)*u;
    b.y=q.y+(jelly?sin(pi*u)*(t.small ? (feint?.37:1.01) : (feint?.67:1.76)):.10*sin(pi*u));
    if(charge) {
      // The visible jaws and front of the torso, not the entire dash lane.
      const kx=sin(a.rotation.y)*.65,kz=cos(a.rotation.y)*.65;
      tideStrike(e,hypot(p.x-b.x-kx,p.z-b.z-kz),1.02);
    }
    if(t.timer<=0) {
      b.y=q.y;
      if(jelly && !feint) {
        removeTideMark(e);
        const radius=t.small?.91:veilRadius;
        ring(b,0xa0bca8,radius);
        noiseSweep(t.small?795:620,140,.20,t.small?.14:.23);
        tideStrike(e,gap(b),radius);
        if(t.pair)t.pair.lastLanding=time;
      }
      tideState(t,"rest",feint?.23:jelly?.53:.68);
      t.cd=feint?.24:.42+.25*tideRandom(t);
    }
  } else if(!frozen && near && t.state==="stalk") {
    const side=sin(t.age*3.1+t.phase)>0?1:-1;
    const mateAlive=mate && mate.hp>0;
    const partnerAttack=mateAlive && ["wind","rush","spring"].includes(mate.tide.state);
    const since=time-(t.pair?.lastLanding??-99);
    const intercept=!jelly && mateAlive && since>.21 && since<1.10;
    const crowded=mateAlive && gap(mate.a.position)<2.95;
    if(jelly && t.cd<=0 && d<(t.small?5.0:7.7)) {
      if(!partnerAttack && (!crowded || d<2 || t.serial%2===1) && (t.serial%3!==0 || d<3.2))tideWind(e);
      else {
        t.serial++;
        tideAim(e,false);
        tideState(t,"feint",.30);
      }
    } else if(!jelly && !partnerAttack && (intercept || t.cd<=0) &&
      d<(intercept?8.1:6.5) && (!mateAlive || since>.20) && p.y<q.y+1.75) {
      tideWind(e);
    } else {
      const speed=t.small?3.02:jelly?3.23:4.54, orbit=(jelly?.65:.55)*side;
      const follow=d>(jelly?3.58:2.41)?1:-.30;
      let tx=dx/d*follow+dz/d*orbit,tz=dz/d*follow-dx/d*orbit;
      if(d<.08){tx=0;tz=0;}
      if(crowded) {
        const pos=mate.a.position;
        tx+=(b.x-pos.x)*.18; tz+=(b.z-pos.z)*.18;
      }
      b.x=clamp(b.x+tx*speed*dt,q.x-q.w/2+.84,q.x+q.w/2-.84);
      b.z=clamp(b.z+tz*speed*dt,q.z-q.d/2+.84,q.z+q.d/2-.84);
      a.rotation.y=Math.atan2(dx,dz);
    }
  }
  const winding=t.state==="wind", air=t.state==="spring"||t.state==="feint", lunging=t.state==="rush";
  const squeeze=winding?clamp(1-t.timer/t.span,0,1):0, beat=t.age*(jelly?11:13);
  if(jelly) {
    v.b.position.y=.79+.08*sin(beat)-squeeze*.27;
    v.b.scale.set(1+.12*squeeze,1-.28*squeeze,1+.12*squeeze);
    v.b.rotation.x=air?-.30:.05*sin(beat*.41);
    v.cue.visible=winding;
    for(const j of v.threads)
      j.a.rotation.set(.15*sin(beat+j.t)+(air?.62:0),j.y,.22*cos(beat*.81+j.t));
  } else {
    const stride=t.state==="stalk" && near ? .61 : 0;
    v.b.rotation.x=.24+squeeze*.31+(lunging?.38:0);
    v.b.position.y=1.13-.23*squeeze+.065*abs(sin(beat))*stride;
    v.jaw.rotation.x=.08+.64*squeeze+(lunging?.67:0);
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      v.arms[i].rotation.set(s*stride*sin(beat)+.51*squeeze-(lunging?1.32:0),0,s*(.11+.18*squeeze));
      v.legs[i].rotation.x=-s*stride*sin(beat)+(lunging?s*.83:0);
    }
  }
}

// Half-submerged ribs frame the water without making invisible walls.
function drownedCradle(q,side) {
  const x=q.x+side*(q.w*.5-.42), a=group(stat,x,q.y,q.z);
  for(let i=0;i<5;i++) {
    const z=(i-2)*1.47, height=2.7+.47*sin(i*1.72);
    const rib=box(a,i%2?oak:0x624234,0,height*.32,z,.23,height,.32);
    rib.rotation.z=-side*(.21+i*.054);
    const knee=box(a,0x42302b,-side*.54,-.74,z,.22,1.69,.32);
    knee.rotation.z=-side*.72;
  }
  harborCord(a,0,1.11,-2.89,side*.44,1.14,2.88,.056);
  for(const z of [-2.26,.81,2.23])
    mesh(a,gem,0x756755,side*.26,1.13,z,.16,.22,.11);
}
function drownedNet(q) {
  // A torn, coarse diagonal net over a tide-stained frame, kept outside the fight lane.
  const a=group(stat,q.x-q.w*.5+.66,q.y,q.z+.42);
  for(const z of [-2.84,2.84]){
    cyl(a,oak,0,1.58,z,.34,3.8).rotation.x=.075*Math.sign(z);
    cyl(a,0x514c4c,0,3.03,z,.41,.13);
  }
  box(a,timber,0,3.37,0,.34,.33,6.42).rotation.x=.071;
  for(let i=0;i<8;i++){
    const z=-2.46+i*.62, sag=.21+.19*sin(i*.88);
    harborCord(a,.05,3.26-z*.071,z,.16,1.87+sag,z+.43,.031);
    if(i!==3 && i!==4)
      harborCord(a,.16,1.87+sag,z+.43,.20,.63+sag,z-.39,.031);
    if(i!==0)
      harborCord(a,.16,1.87+sag,z+.43,.12,3.16-z*.076,z-.62,.029);
    if(i>=5)
      harborCord(a,.16,1.87+sag,z+.43,.20,.55+sag,z+1.00,.031);
    if(i%2===0)ball(a,0x867453,.2,.6+sag,z-.4,.16,.23,.17);
  }
}
function buildDrownedReach(near,far) {
  const q=[
    ["The Net House",.2,.12,-81.2,15.2,15.0],
    ["West Float",-4.75,.41,-94.5,5.3,7.8],
    ["Scuttled Lighter",-4.65,.78,-105.2,6.0,8.35],
    ["Outer Spar",5.33,.68,-93.9,3.8,7.2],
    ["Sounding Posts",6.20,1.12,-102.6,3.1,5.45],
    ["The Cant",4.44,.89,-110.1,4.35,5.25],
    ["Breakwater",0,.44,-120.2,13.2,12.0],
    ["Split Boom",-1.67,.43,-131.6,4.25,7.2],
    ["The Last Sounding",.83,.24,-142.7,4.85,9.3],
  ].map(p=>harborDeck(p[1],p[2],p[3],p[4],p[5],p[0]));
  const [net,west,lighter,spar,posts,cant,breaker,boom,final]=q;
  harborLink(near,net);
  for(const [a,b] of [[0,1],[1,2],[2,6],[0,3],[3,4],[4,5],[5,6],[6,7],[7,8]])
    harborLink(q[a],q[b]);
  harborLink(final,far);
  for(const dock of [net,breaker]) {
    dock.save=true;
    pickup(dock,"heal",-dock.w*.36,dock.d*.33).reserveAtFull=true;
    crate(dock,dock.w*.34,dock.d*.28,false);
    for(const side of [-1,1])lamp(group(stat,0,dock.y,0),dock.x+side*dock.w*.43,dock.z-1.11);
  }
  drownedNet(net);
  drownedCradle(lighter,-1);
  drownedCradle(breaker,1);
  harborWreck(-12.2,-103.7,.34,true,1.21);
  harborWreck(13.3,-122.1,-.28,false,1.14);
  harborWreck(-10.2,-141.7,-.56,true,1.12);
  for(const [deck,x,z] of [[net,-5.02,4.72],[net,-5.92,5.82],[lighter,-1.7,-1.46],[breaker,4.8,3.61]])
    cask(group(stat,0,deck.y,0),deck.x+x,deck.z+z);
  for(const [deck,k,x,z] of [[net,"guard",-2.95,-.89],[net,"s",4.0,-4.41],
    [lighter,"s",-1.1,-1.76],[breaker,"reaper",2.0,-1.41],[breaker,"s",-3.63,-3.88]])
    spawnFoe(deck,k,false,deck.x+x,deck.z+z);
  spawnTide(net,"veil",3.64,-2.95,null,true);
  spawnTide(lighter,"veil",1.01,.50,null,true);
  spawnTide(breaker,"veil",-2.1,2.19);
  for(const dock of [west,lighter,spar,posts,cant,boom,final]) {
    pickup(dock,"coin",0,dock.d*.32);
    pickup(dock,"coin",0,-dock.d*.27);
  }
  pickup(posts,"diamond",0,-.96);
  place(net.x,net.y,net.z+2.2,2.8,"The Net House · Go west through the ribs or east across the old soundings.");
  place(breaker.x,breaker.y,breaker.z+.7,2.7,"Breakwater · Watch which way the foam runs.");
  for(const h of [
    [-4.6,-99.7,1,.62,false,4.72],[5.83,-97.93,-1,1.26,false,4.88],
    [6.45,-105.6,-1,.29,true,4.88],[-3.14,-112.2,-1,1.78,false,5.06],
    [-1.25,-127.43,1,1.05,false,5.24],[.33,-136.9,-1,2.73,true,5.24],
    [.65,-148.56,-1,.24,false,4.63],
  ])harborShark(...h);
}

function buildHarbor(start) {
  const arrival=harborDeck(0,0,0,10,8,"Arrival");
  saltKeep(start,arrival);
  const q=[arrival];
  for(const [name,x,y,z,w,d] of [
    ["Mooring",0,0,-8.5,5.4,9],["Breach",0,.12,-18.0,5.2,6.2],
    ["Lantern Quay",-.65,0,-25.5,10.1,6.5],["Cargo Pier",-4.1,.20,-34.2,4.5,7.2],
    ["The Keel",-4.4,.42,-43.0,4.9,6.3],["Loose Spar",3.3,.48,-33.5,3.45,6.5],
    ["Smuggler’s Jetty",4.0,.63,-42.25,3.65,6.7],["Wreckers’ Rest",0,.12,-51.1,11.1,7.0],
    ["Broken Wharf",2.0,.45,-59.9,4.3,6.2],["Gangplank",1.4,.20,-68.5,4.25,6.3],
    ["The Bellwreck",0,0,-83.9-drownedReach,18.3,22.0],
  ]) q.push(harborDeck(x,y,z,w,d,name));
  const links=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,8],[3,6],[6,7],[7,8],[8,9],[9,10]];
  for(const [i,j] of links){q[i].links.push(q[j]);q[j].links.push(q[i]);}
  for(const i of [3,8]) {
    const p=q[i];
    p.save=true;
    pickup(p,"heal",-p.w*.34,.86).reserveAtFull=true;
    crate(p,p.w*.36,-p.d*.28,true);
    for(const s of [-1,1])lamp(group(stat,0,p.y,0),p.x+s*p.w*.43,p.z+.6);
  }
  q[3].ch="h"; // The existing lantern pickup stays in the level.
  bell(arrival);
  toll(arrival);
  // Ship's bell launches into the lookout and its hidden prize, over the gangway.
  const lookout=group(world,0,3.98,-6.56);
  const perch={x:0,y:3.98,z:-6.56,w:3.60,d:3.82,loft:true,a:lookout};
  lofts.push(perch);
  for(let j=-2;j<=2;j++)box(lookout,timber,0,-.13,j*.762,3.6,.26,.746);
  for(const s of [-1,1]) {
    box(lookout,oak,s*1.57,-.25,0,.25,.35,3.91);
    harborCord(lookout,s*1.56,0,-1.7,s*2.15,3.68,1.53);
    harborCord(lookout,s*1.56,0,1.7,s*2.15,3.68,1.53);
    cyl(lookout,oak,s*2.15,.85,1.53,.21,5.68);
  }
  batch(lookout);
  place(0,0,-.37,1.6,"Ship’s bell · Jump forward to the lookout.");
  for(const [i,k,dx,dz] of [[1,"s",-.91,-1.6],[3,"guard",-2.34,-.6],[4,"s",.46,-.84],
    [5,"reaper",-.47,.86],[7,"s",.47,-1.25],[8,"guard",-2.23,-.76],[10,"s",.72,-.74]]) {
    spawnFoe(q[i],k,false,q[i].x+dx,q[i].z+dz);
  }
  for(let i=1;i<11;i++) {
    const p=q[i], lip=p.d/2;
    pickup(p,"coin",0,lip-.6);
    pickup(p,"coin",0,-lip+.6);
    if([1,4,8].includes(i))cask(group(stat,0,p.y,0),p.x+p.w*.32,p.z+lip-1.27);
  }
  pickup(q[7],"diamond",.9,-1.19);
  chest(q[5],-1.3,.34);
  place(0,0,-5.7,2.7,"The Drowned Docks · Watch for wakes before you jump.");
  place(-.65,0,-24.4,3.1,"Lantern Quay · Cargo pier left. Narrow smuggler’s route right.");
  place(0,.12,-50,3,"Wreckers’ Rest · Cross the open reach to the Bellwreck.");
  for(const [x,z,sign,phase] of [[0,-14.5,1,.3],[-.55,-21.95,-1,1.4],[-4.3,-38.7,-1,2.1],
    [3.7,-37.76,1,2.65],[1.6,-55.65,-1,.9],[1.45,-64.25,1,2.05]])harborShark(x,z,sign,phase);
  harborWreck(-7.3,-7.2,.23,false,1.03);
  harborWreck(10.2,-28.3,-.48,true,1.17);
  harborWreck(-13,-38.7,.53,true,1.05);
  harborWreck(11.9,-57.1,-.56,false,1.12);
  harborWreck(-11.5,-81.4-drownedReach,.25,true,1.22);
  const end=q.at(-1);
  buildDrownedReach(q[10],end);
  // The old arena survives as the Bellwreck, the final ship before the climb.
  for(const s of [-1,1]) {
    const xx=s*(end.w/2-.24);
    for(let j=0;j<7;j++) {
      const z=end.z-8.5+j*2.7;
      box(stat,oak,xx,.91,z,.31,1.76+(j%3)*.43,.28).rotation.z=-s*(.23+(j%2)*.22);
      if(j!==3)box(stat,0x4c3730,xx,.53,z-.73,.17,.35,1.85).rotation.x=.13*(j%3-1);
    }
    cask(stat,s*6.92,end.z+7.82);
    lamp(stat,s*7.7,end.z-3.9);
    const mast=group(stat,s*5.45,0,end.z-2.21);
    cyl(mast,oak,0,2.1,0,.33,5.1).rotation.z=-s*.18;
    box(mast,0x42302b,-s*.44,3.75,.004,3.41,.11,.14).rotation.z=s*.24;
    harborCord(mast,s*.43,4.0,0,s*2.13,.37,4.1);
    harborCord(mast,s*.43,4.0,0,-s*.26,.31,-4.75);
    harborCord(stat,s*6.7,.4,end.z+7.2,s*8.6,2.2,end.z+5.25);
  }
  return buildSaltCliff(end);
}

let reliquaryWing=null;
function reliquaryDeck(name,x,y,z,w,d,finish=0x686668) {
  const q=platform(x,y,z,w,d,"crypt",finish);
  q.reliquary=name;
  q.links=[];
  return q;
}
function reliquaryLip(q,tint=0x9b8165) {
  for(const z of [-q.d*.5+.09,q.d*.5-.09])
    box(q.a,tint,0,.013,z,q.w-.13,.025,.077);
  for(const s of [-1,1])
    box(q.a,0x514c4c,s*(q.w*.5-.12),.009,0,.071,.019,q.d-.13);
}
function reliquaryGear(name,x,y,z,w,d,spin) {
  const a=group(world,x,y,z);
  const q={x,y,z,w,d,a,base:x,baseY:y,baseZ:z,prevY:y,yaw:0,bottom:y-.55,
    type:"iron",reliquary:name,links:[],spireMotion:spin ?
      {x:0,z:0,y:.12,rate:.73,phase:.18,spin:.57} :
      {x:.74,z:.22,y:.32,rate:1.04,phase:2.1,spin:0}};
  platforms.push(q);
  for(let i=0;i<6;i++)box(a,i%3===0?0x644032:timber,0,-.106,(i-2.5)*d/6,w,.212,d/6-.017);
  box(a,0x28252a,0,-.23,0,w*.96,.17,d*.90);
  box(a,brass,0,.018,0,.073,.028,d*.83);
  for(const s of [-1,1]) {
    box(a,0x9b8165,s*w*.42,.013,0,.081,.026,d-.21);
    for(const z of [-d*.37,d*.37])
      cyl(a,0x7d6a53,s*w*.42,.048,z,.097,.083);
  }
  batch(a);
  needleMotion.push(q);
  moveSpire(q,time);
  // Countershaft and chains sit below the jump plane.
  const g=group(stat,x,y-1.08,z);
  cyl(g,0x514c4c,0,-2.36,0,.44,5.2);
  cyl(g,0x28252a,0,-.34,0,1.31,.48);
  for(const s of [-1,1]) {
    const t=spin?0:s*1.7;
    harborCord(g,t,0,s*.65,s*(spin?.95:1.78),-3.68,s*(spin?1.1:2.10),.094);
  }
  return q;
}
function reliquaryArch(q,w,z,height=5.1) {
  const a=group(stat,q.x,q.y,z);
  arch(a,0,0,0,w*.32,height);
  for(const s of [-1,1]){
    const x=s*w*.42;
    box(a,0x4d4642,x,1.97,-.04,1.18,3.98,.93);
    box(a,0x6a5246,x,3.96,-.04,1.32,.22,1.01);
    box(a,0x514c4c,x,.215,-.04,1.39,.42,1.15);
  }
  return a;
}
function reliquaryRails(q,collision=false) {
  for(const s of [-1,1]){
    const x=q.x+s*(q.w*.5-.34), a=group(stat,x,q.y,q.z);
    const n=max(1,Math.floor(q.d/4.15));
    for(let i=0;i<n;i++){
      const z=q.d*((i+.5)/n-.5);
      box(a,i%3===1?ossuary:0x28252a,0,.43,z,.57,.86,q.d/n-.14);
      box(a,0x514c4c,0,.91,z,.73,.145,q.d/n-.085);
      box(a,0x4a4644,0,-1.35,z,.51,2.18,q.d/n*.25).rotation.z=s*.16;
    }
    if(collision)wharfBarrier(x,q.z,.66,q.d-.18,q.y+1.00);
  }
}
function reliquaryRest(q,z=q.z) {
  q.save=true;
  pickup(q,"heal",q.w*.34,z-q.z).reserveAtFull=true;
  for(const s of [-1,1])lamp(group(stat,0,q.y,0),q.x+s*(q.w*.5-.7),z-.47);
}
function makeBlackwatchGate(q) {
  const z=q.z-q.d*.5+.88, a=group(stat,0,q.y,z), gate=group(world,0,q.y,z);
  const half=2.85, top=5.11;
  for(const s of [-1,1]){
    const width=q.w*.5-half, x=s*(half+width*.5);
    box(a,0x28252a,x,2.56,0,width,5.13,.77);
    box(a,0x494442,x,.52,.015,width,.26,.81);
    box(a,0x514c4c,x,4.97,.045,width,.31,.89);
    box(a,0x6a5246,s*(half+.21),2.48,.21,.53,5.14,1.17);
    wharfBarrier(x,z,width,.78,q.y+top);
  }
  for(let i=-6;i<=6;i++){
    box(gate,0x514c4c,i*.425,2.48,0,.087,4.96,.14);
    tip(gate,0x807064,i*.425,.20,0,.17,.35,.17).rotation.z=pi;
  }
  for(const y of [.57,2.38,4.19])box(gate,0x28252a,0,y,.07,5.62,.13,.23);
  batch(gate);
  return {q,gate,start:null,open:false,blocker:wharfBarrier(0,z,half*2,.41,q.y+top)};
}
function eclipseCourt(q) {
  const a=group(stat,q.x,q.y,q.z), end=-q.d*.5+2.35;
  reliquaryRails(q,true);
  // Worn mosaic/bronze ribs are below spell and blade cues; the dais is flat.
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const tile=box(a,widowStar,i*2.35,.007,j*2.35+1.12,2.34,.014,2.34);
    tile.rotation.y=((i+j)&1)*pi;
  }
  reliquaryArch(q,12,q.z+q.d*.5-1.10,4.78);
  // A black sun in a recessed bronze window. The actual exit is in the
  // gate below it, not in the ornament; leave the central floor clear.
  const g=group(a,0,0,end-.72);
  for(const s of [-1,1]){
    box(g,0x242228,s*10.6,4.26,-.97,10.70,8.52,1.84);
    box(g,0x514c4c,s*5.46,3.68,-.04,1.03,7.36,1.63);
    box(g,0x6a5246,s*5.43,7.12,.06,1.35,.69,1.79);
    for(const x of [8.8,12.76]){
      const bay=arch(g,s*x,.48,.06,1.19,3.51);
      box(bay,0x242228,0,1.91,.026,2.12,3.79,.16);
      box(bay,crest,0,1.13,.14,.56,2.29,.082);
      lamp(g,s*x-.51,1.14);
    }
    for(const z of [-6.4,6.6,12.2]){
      const x=s*(q.w/2-.83);
      const tower=group(a,x,0,z);
      cyl(tower,ossuary,0,2.42,0,.88,4.92);
      cyl(tower,0x514c4c,0,4.87,0,1.19,.25);
      harborCord(tower,0,4.82,.15,s*.73,7.25,-.27,.083);
      lamp(tower,-s*.59,.14);
      lightPool(q.x+x-s*.96,q.y+2.01,q.z+z,0xbca67a,z>10?11.2:17,14.4);
    }
    for(const j of [0,1]) {
      box(a,carpet,s*(q.w*.27+j*1.44),.025,3.91,.66,.036,17.4-j*1.89);
    }
    wharfBarrier(s*9.73,q.z+end-1.41,14.55,.65,q.y+5);
  }
  box(g,0x28252a,0,5.57,-.69,10.7,1.22,1.55);
  const sig=group(g,0,8.15,-.04);
  sig.name="The Eclipse window";
  cyl(sig,0x141219,0,0,.061,4.81,.16).rotation.x=pi/2;
  for(const [w,t] of [[5.65,0x8c6b51],[5.28,0x494442],[3.92,0x5b302a]])
    mesh(sig,hoop,t,0,0,.20,w,w,.37,t!==0x8c6b51);
  for(let i=0;i<12;i++){
    const t=i*pi/6;
    const ray=box(sig,i%3===0?0x977659:0x5b302a,sin(t)*2.68,cos(t)*2.68,.22,.11,.44,.11,i%3!==0);
    ray.rotation.z=-t;
  }
  arch(g,0,0,-.04,2.76,3.64);
  for(let i=0;i<18;i++){
    const t=i*pi/9, x=sin(t), z=cos(t);
    const r=6.66+(i%3===1?.44:0), c=i%3===0?0x90725a:0x5a4b46;
    const stamp=box(a,c,x*r,.016,z*r+1.12,1.94,.027,.077);
    stamp.rotation.y=t;
  }
  for(const d of [4.3,9.3,13.2]) {
    box(a,0x6a5145,0,.015,d,.19,.026,.64);
    box(a,0x6a5145,0,.016,d,.61,.026,.17);
  }
}
function reliquaryKnight(q,x,z,role) {
  const e=spawnBlackKnight(q,q.x+x,q.z+z,role);
  e.eclipseGuard=true;
  return e;
}
function buildReliquaryWing(edge) {
  const at=d=>edge-d;
  const legacy=platforms.find(q=>q.x===0 && abs(q.z-q.d*.5-edge)<.021) ?? platforms.at(-1);
  const landing=reliquaryDeck("Nine Graves",0,0,at(6.5),12.2,13,vaultPaving);
  const run=reliquaryDeck("Cinder Run",0,0,at(21),7.3,12,0x686668);
  const span=reliquaryDeck("Ash Span",.72,.48,at(36.5),7.1,12.5,0x514c4c);
  const split=reliquaryDeck("Split Seal",.20,.75,at(51.2),12.2,11.6,0x686668);
  const hook=reliquaryDeck("Chain Hook",-3.12,1.86,at(61.1),3.75,4.26);
  const lift=reliquaryGear("Orrery Shuttle",-3.3,3.23,at(68.22),3.70,4.70,false);
  const hand=reliquaryGear("Clock Hand",4.56,2.18,at(61.72),2.70,5.30,true);
  const ledge=reliquaryDeck("Backstep",4.23,3.80,at(69.0),3.40,3.85);
  const post=reliquaryDeck("Last Choir Post",-.80,4.64,at(74.10),4.35,4.40,vaultPaving);
  const gallery=reliquaryDeck("Blackwatch Gallery",0,4.80,at(86.7),20.6,17.2,shrineStone);
  const iron=reliquaryDeck("Iron Threshold",0,5.66,at(100.80),3.65,3.66,0x514c4c);
  const court=reliquaryDeck("Eclipse Court",0,5.66,at(125.1),32,36.4,vaultPaving);
  for(const [a,b] of [[legacy,landing],[landing,run],[run,span],[span,split],[split,hook],[hook,lift],
    [lift,post],[split,hand],[hand,ledge],[ledge,post],[post,gallery],[gallery,iron],[iron,court]]) {
    a.links??=[];
    harborLink(a,b);
  }
  for(const q of [landing,split,gallery])reliquaryRest(q,q.z+q.d*.26);
  // Reserve the first half of each bridge as a safe run-up. The offset
  // furnaces ask the player to choose a line, not stop at each gap.
  for(const q of [run,span]) {
    q.eclipseSprint=true;
    q.crossing=true;
    reliquaryLip(q);
    for(const [x,z] of [[-1.21,.43],[1.24,-3.35]])
      vent({x:q.x+x,y:q.y,z:q.z+z},true);
    for(let i=0;i<3;i++){
      pickup(q,"coin",0,-q.d*.5+.64-i*.96);
      loot.at(-1).lift=[.22,.91,.76][i];
    }
  }
  for(const q of [landing,split,gallery]){
    reliquaryArch(q,min(q.w,12),q.z+q.d*.33);
    reliquaryRails(q,q===gallery);
  }
  for(const q of [hook,ledge,post])reliquaryLip(q);
  for(const side of [-1,1]) {
    lamp(group(stat,0,gallery.y,0),side*8.15,gallery.z-3.54);
    lightPool(side*7.40,gallery.y+1.92,gallery.z-2.55,0xebad69,16,14.8);
    lamp(group(stat,0,post.y,0),post.x+side*1.76,post.z-.36);
    // Suspended bronze bearings outline both branches without pretending to be ledges.
    const z=at(67.10), x=side*9.19, frame=group(stat,x,3.98,z);
    box(frame,0x28252a,0,2.82,-.56,.54,9.40,.53);
    relicPart(frame,hoop,"iron",0,3.19,0,3.06,3.06,.48);
    for(let i=0;i<5;i++){
      const blade=box(frame,0x6a5246,0,3.19,.041,2.92,.088,.083);
      blade.rotation.z=(i*pi)/5;
    }
  }
  lightPool(post.x,post.y+1.65,post.z-.25,0xd3c394,10.4,13.3);
  pickup(ledge,"diamond");
  pickup(court,"heal",10.9,10.9).reserveAtFull=true;
  crate(landing,4.57,3.81,true);
  crate(gallery,-7.67,4.10,true);
  grate(iron);
  eclipseCourt(court);
  const gate=makeBlackwatchGate(gallery);
  const officers=[
    reliquaryKnight(gallery,-3.3,-1.60,"outrider"),
    reliquaryKnight(gallery,3.5,-4.17,"wardblade"),
  ];
  const protectors=[
    reliquaryKnight(court,6.9,5.65,"outrider"),
    reliquaryKnight(court,-6.7,1.48,"wardblade"),
  ];
  place(0,0,landing.z,2.58,"Nine Graves · The last procession tore up the road behind it.");
  place(split.x,split.y,split.z+.65,2.6,"Split Seal · Left to the shuttle. Right to the turning hand.");
  place(gallery.x,gallery.y,gallery.z+5.0,2.8,"Blackwatch Gallery · The gate answers to its two knights.");
  place(0,court.y,court.z+12.1,3.2,"Eclipse Court · Take the Reliquary from the Blackwatch.");
  reliquaryWing={edge,gate,officers,protectors,landing,run,span,split,hook,lift,hand,ledge,post,gallery,iron,court};
  return court;
}
function reliquaryStep() {
  const r=reliquaryWing, g=r?.gate;
  if(!g||g.open)return;
  if(g.start===null) {
    if(r.officers.some(e=>enemies.includes(e)))return;
    g.start=time;
    say("Blackwatch gate rising");
    strikeSound("iron",.46,.45);
  }
  const u=clamp((time-g.start)/.8,0,1);
  g.gate.position.y=g.q.y+5.26*u*u*(3-2*u);
  if(u===1){
    for(const list of [fixtures,landings]){
      const i=list.indexOf(g.blocker);
      if(i>=0)list.splice(i,1);
    }
    g.open=true;
  }
}
function reliquaryGuarded() {
  return !!reliquaryWing?.protectors.some(e=>enemies.includes(e));
}

let belfryHall=null;
const belfryBladeRadius=3.72;
// The Belfry's workshop palette is painted once into seven tiny diffuse
// swatches. Wide rust blooms and old smears survive distance mipmaps.
// No texture downloads, gloss passes, decals or frame-time noise.
const belfryPaint=new Map(), crescentBite=[
  [.88,.57],[.86,.18],[.69,-.22],[.42,-.45],[.25,-.52],[.16,-.45],
  [-.08,-.54],[-.45,-.49],[-.77,-.33],[-.93,-.02],[-.95,.27],
];
function belfryEdgeDistance(x,y) {
  let d=99;
  for(let i=1;i<crescentBite.length;i++){
    const [ax,ay]=crescentBite[i-1],[bx,by]=crescentBite[i];
    const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);
    d=min(d,(x-ax-t*dx)**2+(y-ay-t*dy)**2);
  }
  return Math.sqrt(d);
}
function belfryFinish(kind) {
  if(belfryPaint.has(kind))return belfryPaint.get(kind);
  const n=kind==="oldCut"||kind==="granite"?64:32, px=new Uint8Array(n*n*4);
  const hash=(x,y)=>(Math.imul(Math.imul(x+41,374761393)^Math.imul(y+757,668265263),1274126177)>>>24)/255;
  function noise(x,y) {
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,
      s=u*u*(3-2*u),t=v*v*(3-2*v);
    return (hash(i,j)*(1-s)+hash(i+1,j)*s)*(1-t)+(hash(i,j+1)*(1-s)+hash(i+1,j+1)*s)*t;
  }
  const ramps={
    oldCut:[[31,30,36],[86,88,91],[143,143,137]],
    fang:[[26,24,29],[69,69,71],[135,136,127]],
    forge:[[23,22,25],[65,59,61],[115,108,99]],
    verde:[[29,29,25],[74,69,48],[134,116,76]],
    grain:[[22,17,17],[54,41,38],[94,69,53]],
    granite:[[29,26,32],[77,70,72],[125,113,106]],
    pall:[[23,16,19],[70,36,38],[103,57,51]],
    cooper:[[25,17,14],[69,43,30],[128,88,60]],
    root:[[24,28,21],[65,67,44],[124,114,71]],
    vineBark:[[24,29,18],[77,86,42],[157,152,91]],
    vineLeaf:[[18,29,22],[55,76,45],[117,134,73]],
    mireHide:[[30,20,23],[74,48,42],[125,91,67]],
    grinHide:[[30,17,18],[105,66,55],[168,117,89]],
    grinGum:[[39,16,19],[109,45,46],[162,85,76]],
    grinEye:[[54,29,25],[144,113,93],[218,183,148]],
    effigyOchre:[[39,29,20],[113,84,48],[169,134,81]],
    effigyBurl:[[30,21,17],[84,59,39],[129,95,64]],
    effigyVoid:[[11,10,9],[17,14,12],[25,19,15]],
    driedRush:[[42,36,24],[116,100,63],[181,155,105]],
    grinMouth:[[20,10,14],[76,30,34],[140,67,61]],
    grinThroat:[[17,8,11],[47,20,25],[81,37,43]],
    grinBone:[[61,43,35],[152,119,86],[213,184,139]],
    mireShell:[[14,24,21],[48,64,43],[127,125,78]],
    graveshellCarapace:[[19,23,20],[59,67,48],[123,113,73]],
    graveshellHorn:[[25,17,14],[69,43,32],[130,91,61]],
    graveshellWing:[[29,23,19],[91,56,39],[141,96,59]],
    graveshellFlesh:[[59,24,17],[152,89,55],[211,164,103]],
    mireWing:[[29,18,24],[86,48,49],[138,76,64]],
    mireVeil:[[30,35,27],[82,94,58],[148,150,95]],
    mirePalm:[[23,22,18],[69,63,44],[121,108,74]],
    mireFrond:[[16,29,17],[52,92,50],[111,135,81]],
    oliveFrond:[[28,34,16],[77,97,48],[140,145,82]],
    lacquerShell:[[22,20,20],[72,53,48],[140,106,77]],
    widowScute:[[27,22,25],[74,55,53],[144,103,79]],
    bloomPetal:[[37,24,28],[99,52,55],[158,100,82]],
    choirIvory:[[44,37,35],[114,97,82],[192,169,132]],
    choirLacquer:[[11,10,14],[44,40,44],[83,73,71]],
    choirVermilion:[[39,13,16],[109,36,29],[166,68,48]],
    choirEye:[[81,51,43],[172,136,109],[223,188,153]],
    choirGold:[[55,36,18],[139,101,46],[213,172,90]],
    templeClay:[[27,22,22],[82,61,55],[143,111,85]],
    heartFibre:[[25,28,21],[70,76,45],[132,132,79]],
    forestDuft:[[25,24,20],[64,59,39],[105,93,67]],
    litterLeaf:[[36,24,20],[88,62,38],[154,115,60]],
    wetOnyx:[[19,23,23],[52,60,55],[85,94,83]],
    ravineAshlar:[[18,23,20],[72,75,60],[121,114,89]],
    ravineSlate:[[17,21,21],[59,64,59],[94,101,83]],
    ravineCut:[[19,21,21],[51,55,47],[88,86,66]],
    ravineCanopy:[[12,21,16],[39,61,40],[78,97,54]],
    ravineWater:[[10,18,19],[23,38,34],[49,59,48]],
    palmThatch:[[18,15,16],[49,41,34],[100,77,53]],
    jungleLoam:[[29,24,17],[77,60,35],[114,101,64]],
    bambooSkin:[[26,27,19],[72,69,39],[141,124,71]],
    wovenPalm:[[26,22,17],[79,61,35],[137,112,65]],
    peat:[[27,29,25],[69,69,53],[110,105,78]],
    toad:[[19,23,20],[56,67,48],[117,113,77]],
    maw:[[28,12,16],[91,38,38],[148,79,63]],
    tooth:[[37,24,22],[118,103,75],[179,166,121]],
    porcelain:[[61,47,45],[143,126,104],[206,186,148]],
  };
  const ramp=ramps[kind];
  const rust=[103,49,32],blackRust=[61,31,26],blood=[67,23,23],dry=[44,19,23];
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){
    const u=x*64/n,v=y*64/n;
    const grit=hash(x,y), patch=noise(u*.113+7,v*.083-8),
      speck=noise(u*.302-2,v*.438+8), broad=noise(u*.061+8,v*.069+4);
    let shine=.15+.37*patch+.21*speck+.15*grit, ox=0, stain=0;
    let rustColor=rust, bloodColor=blood;
    if(kind==="oldCut" || kind==="fang" || kind==="forge"){
      const grind=(v+u*.37+sin(u*.22)*1.8+patch*3.1+110)%7.8;
      const cut=kind==="oldCut"?belfryEdgeDistance(u/64*2.08-1.04,v/64*1.30-.6)
        : kind==="fang" ? .30*(1-v/64) : .20;
      const track=clamp(1-cut/.09,0,1);
      const smear=(((u+v*.44+sin(v*.19)*4.3+21)%27)/27);
      const thick=kind==="forge"?.25:kind==="fang"?.43:.87;
      shine+=track*(.34+.16*grit);
      if(grind<.76 && speck>.49)shine+=.18;
      if(grind>7.23 && broad<.56)shine-=.11;
      if(grit>.92 && speck<.58)shine*=.52; // Hammer pits in the steel.
      if(grit>.976 && speck>.55)shine+=.21;
      ox=clamp((patch+speck*.33-.51)*2.7,0,.81)*(1-track*.54);
      rustColor=grit>.61?rust:blackRust;
      // The dry blood is pigment baked in, concentrated near the edge and
      // drawn back in old wipe marks. Keep occasional polished nicks readable.
      if(cut>.018 && cut<.18+patch*.16 && smear<.38+patch*.11)
        stain=thick*clamp((patch+speck*.58-.39)*2.35,.20,.95)*(1-track*.37);
      if(cut<.071 && smear>.78 && patch>.57)stain=thick*.39;
      bloodColor=grit>.68?blood:dry;
      if(kind==="fang"){
        // Retain a scar of worn steel on the exposed tips, not a white outline.
        const wear=clamp((v-43)/22,0,1)*(.68+.32*speck);
        shine+=wear*.24;
        ox*=1-.62*wear;
        stain*=1-.81*wear;
      }
    } else if(kind==="palmThatch"){
      const fibre=(u+2.7*sin(v*.09+u*.36)+patch*2.4)%8.2;
      shine=.17+.37*patch+.14*grit+.18*speck;
      if(fibre<1.6)shine*=.52;
      if(fibre>3 && fibre<4.2)shine+=.24;
      if(v<7)shine*=.72;
      stain=.24*clamp((broad*.8+patch*.65-.72)*2,0,1);
    } else if(kind==="wetOnyx"){
      const bevel=min(u,v,64-u,64-v),streak=(u+v*.45+patch*4)%19;
      shine=.12+.34*patch+.24*speck+.15*grit+(bevel<4?.19:0);
      if(streak<1.6 && broad>.36)shine+=.22;
      ox=clamp((speck+broad*.49-.91)*2,0,.65);
      rustColor=[81,88,61];
    } else if(kind==="forestDuft"){
      const flake=(u+v*.62+patch*6)%11;
      shine=.22+.26*patch+.20*speck+.11*grit;
      if(flake<1.7 && broad>.4)shine+=.19;
      if(grit<.21)shine*=.69;
      ox=clamp((broad*.86+speck*.64-.57)*1.8,0,.72);
      rustColor=patch>.56?[85,79,51]:[60,70,44];
    } else if(kind==="templeClay"){
      const rim=abs((v+u*.36+sin(u*.22)*2.1)%18.7-9.35);
      shine+=rim<1.6?.19:rim<3?-.17:0;
      if(grit>.84 && speck>.44)shine+=.13;
      ox=clamp((broad*.75+speck*.63-.6)*2.24,0,.8);
      rustColor=patch>.56?[58,77,51]:[44,54,38];
    } else if(kind.startsWith("ravine")){
      shine=.18+.33*patch+.15*grit+.18*speck;
      if(kind==="ravineAshlar"){
        const row=Math.floor(v/16),joint=(u+row%2*13+(patch-.45)*2.3+64)%32,bed=v%16;
        if(joint<1.6 || bed<1.6)shine*=.39;
        else if(joint<3 || bed<3.25)shine+=.24;
        ox=clamp((broad*.71+speck*.62-.58)*1.68,0,.68);
        rustColor=[52,76,45];
      }else if(kind==="ravineWater"){
        const wave=sin(v*pi/8+.63*sin(u*pi/16))*.5+.5,gleam=sin(v*pi/16+u*pi/32);
        shine=.17+.37*wave+.19*gleam*gleam+.14*sin(u*pi/8+v*pi/32)**2;
      }else{
        const seam=(v+7*sin(u*.084)+4.8*patch+128)%12.7;
        if(seam<1.35)shine*=.59;
        else if(seam<2.5)shine+=.16;
        ox=clamp((broad*.73+speck*.52-.55)*1.99,0,.61);
        rustColor=kind==="ravineCut"?[59,56,43]:[49,74,45];
      }
    } else if(kind.startsWith("graveshell")){
      shine=.21+.28*patch+.15*grit+.18*speck;
      if(kind==="graveshellCarapace"){
        const rib=(u+2.6*sin(v*.05)+patch*2.7+64)%11.5;
        if(rib<1.38)shine*=.52;
        if(rib>1.8 && rib<3.4)shine+=.24;
        if((v<9 || u>53) && grit>.71)shine+=.19;
        ox=clamp((broad*.75+speck*.63-.58)*1.8,0,.7);rustColor=[116,76,45];
      }else if(kind==="graveshellWing"){
        const vein=(v+u*.44+.73*sin(u*.17)+64)%10.7;
        if(vein<1.43)shine*=.47;
        else if(vein<2.8)shine+=.22;
        if(u>48)shine*=.72;
      }else{
        const seam=(v+3.1*cos(u*.09)+patch*5.2+64)%13.8;
        if(seam<1.6)shine*=.54;
        else if(seam<2.8)shine+=.18;
        if(kind==="graveshellFlesh"){
          stain=.56*clamp((patch+speck*.48-.51)*2.1,0,1);bloodColor=[81,32,28];
        }
      }
    } else if(kind==="verde"){
      const crawl=noise(u*.219,v*.163);
      rustColor=grit>.74?[75,96,79]:[40,66,59];
      ox=clamp((patch+crawl*.42-.54)*2.8,0,.82);
      if((x+1)%9===0)shine+=.13;
      if(v<5 || v>60)shine+=.18;
    } else if(kind==="grain"){
      const warp=u+sin(v*.19+u*.11)*1.7+(patch-.45)*4.8;
      const fibre=(warp+64)%12.8;
      shine=.17+.23*broad+.19*grit+.18*noise(warp*.58,v*.056);
      if(fibre<1.6 || (x%5===0 && speck<.41))shine*=.44;
      else if(fibre<2.8)shine+=.19;
      if(speck>.77 && v>48)shine+=.14;
      stain=.24*clamp(1.7*(patch+speck-.91),0,1);
    } else if(kind==="vineBark" || kind==="heartFibre" || kind==="litterLeaf" || kind==="vineLeaf" || kind==="mireWing" || kind==="mireVeil" || kind==="mireFrond" || kind==="oliveFrond"){
      // Long fibres and raised veins, not the rectangular seams of barrel wood.
      const leaf=kind!=="vineBark" && kind!=="heartFibre",warp=u+sin(v*.115+u*.125)*3.2+(patch-.45)*5.5;
      const ridge=(warp+128)%12.8;
      shine=.20+.26*patch+.24*noise(warp*.48,v*.033)+.13*grit;
      if(ridge<1.6)shine*=.52;
      if(ridge>2 && ridge<4)shine+=.15;
      if(leaf){
        const rib=abs(u-32),sideVein=(v+rib*.81+4*sin(u*.20))%13.5;
        if(rib<1.9 || sideVein<1.35)shine+=.26;
        if(rib>22)shine*=.71;
      }
      ox=clamp((broad*.86+speck*.44-.64)*2,0,.54);
      rustColor=leaf?[82,73,35]:[96,87,46];
    } else if(kind==="bambooSkin" || kind==="wovenPalm"){
      const reed=kind==="bambooSkin";
      const U=u+.85*sin(v*.094)+(patch-.50)*1.78,V=v+.58*sin(u*.26);
      const rib=reed?U%9.2:U%9.6,node=(V+64)%15.6;
      shine=.18+.24*patch+.15*grit+.16*noise(U*.34,v*.075);
      if(reed){
        shine+=.22*clamp(1-abs(node-2.55)/1.31,0,1);
        if(node<1.07||rib<1.18)shine*=.52;
      }else{
        const over=(Math.floor(U/9.6)+Math.floor(V/9.6))%2===0;
        const line=over?(U+96)%9.6:(V+96)%9.6;
        shine+=max(0,1-abs(line-4.1)*.25)*.21;
        if(line<1.13)shine*=.49;
      }
      ox=.42*max(0,broad+speck-.84);rustColor=[48,56,31];
    } else if(kind==="cooper" || kind==="root" || kind==="mirePalm"){
      const warp=u+sin(v*.125+u*.16)*2.1+(patch-.45)*5.8;
      shine=.15+.32*patch+.15*grit+.29*noise(warp*.44,v*.042);
      if((warp+70)%9<1.6)shine*=.49;
      if(u<6||u>60)shine*=.49;
      if(v<5||v>60)shine*=.70;
      if(speck>.70 && grit>.55)shine+=.18;
      ox=clamp((broad*.6+speck*.55-.61)*2.8,0,.59);
      rustColor=[40,47,37];
    } else if(kind==="toad" || kind==="peat" || kind==="mireHide" || kind==="mireShell" || kind==="lacquerShell" || kind==="jungleLoam"){
      const tuft=(u+(.56*sin(v*.46)+patch)*8)%11;
      shine=.16+.40*patch+.16*grit+.18*speck;
      if(speck>.59 && grit>.47)shine+=.25;
      if(tuft<2.1 || (grit<.21&&patch>.5))shine*=.53;
      ox=clamp((broad+patch*.65-.72)*1.69,0,.77);
      rustColor=speck>.63?[115,92,55]:[70,52,47];
    } else if(kind==="maw"){
      shine=.18+.40*patch+.19*speck+.12*grit;
      if((u+2*sin(v*.18)+64)%10<2.2 && broad>.36)shine*=.58;
      if(speck>.71 && grit>.50)shine+=.20;
      stain=.64*clamp((patch+speck-.85)*1.82,0,1);
    } else if(kind==="choirGold" || kind==="choirLacquer" || kind==="choirVermilion" || kind==="choirEye"){
      const line=(u+v*.19+2.7*sin(v*.09)+patch*4.2+64)%14.2;
      shine=.29+.35*broad+.20*speck+.15*grit;
      if(line<1.6)shine*=kind==="choirGold"?.50:.72;
      else if(line<2.8)shine+=.18;
      if((u<5||v>58) && speck>.49)shine+=kind==="choirGold"?.35:.14;
      ox=clamp((broad*.65+speck*.55-.60)*2.1,0,.74);
      rustColor=kind==="choirGold"?[71,64,41]:kind==="choirEye"?[149,70,62]:[70,42,38];
      if(kind==="choirEye"){
        shine=.53+.26*patch+.15*grit;
        ox=clamp((abs(v-30)/32+speck*.22-.72)*1.45,0,.53);
      }
    } else if(kind==="choirIvory"){
      const split=abs(u-31-v*.19-3*sin(v*.16)),branch=abs(u-40+v*.45-2*cos(v*.47));
      shine=.37+.31*broad+.20*speck+.15*grit;
      if(split<1.6 || (v>29&&branch<1.35))shine*=.28;
      if(v<12 || v>55)shine*=.78;
      stain=.61*clamp((patch+speck*.71-.75)*1.9,0,1);
    } else if(kind==="widowScute" || kind==="bloomPetal"){
      const petal=kind==="bloomPetal", rib=abs(u-32)+sin(v*.19)*1.6,
        seam=(v+rib*(petal?.81:.37)+patch*3)%13.2;
      shine=.22+.28*patch+.22*speck+.14*grit;
      if(seam<1.5)shine*=.62;
      if(rib<1.6 || (seam<3.6 && seam>2.1 && speck>.46))shine+=.23;
      if(v>48 || rib>23)shine*=.73;
      stain=.51*clamp((patch+broad*.58-.78)*2.1,0,1);
    } else if(kind.startsWith("effigy") || kind==="driedRush"){
      const grain=(u+3.1*sin(v*.131)+patch*5.2+64)%11.4,rush=kind==="driedRush";
      shine=.21+.39*patch+.15*speck+.15*grit;
      if(grain<1.6)shine*=.52;
      if(grain>2&&grain<3.65)shine+=.17;
      if(rush && abs(u-32)<2)shine+=.19;
      if((!rush && v<8) || (rush && v>48))shine*=.73;
      if(kind!=="effigyVoid"){ox=.63*max(0,broad+speck-.79);rustColor=[82,72,48];}
    } else if(kind==="grinEye" || kind==="grinGum" || kind==="grinThroat"){
      const curl=(u+3.1*sin(v*.195)+patch*4.8+64)%17.8;
      shine=.28+.38*broad+.23*grit+.18*speck;
      if(curl<1.3 && patch>.44)shine*=.63;
      stain=.61*clamp((abs(v-31)*.013+patch*.47+speck*.29-.32)*2.1,0,1);
      bloodColor=kind==="grinEye"?[128,59,57]:[77,28,31];
    } else if(kind==="grinHide" || kind==="grinMouth" || kind==="grinBone"){
      const dent=noise(u*.181+15,v*.262),rib=(u+v*.39+6*sin(v*.093)+patch*7)%13;
      const bone=kind==="grinBone",mouth=kind==="grinMouth";
      shine=(bone?.42:.25)+.38*broad+.18*grit+.18*speck;
      if(rib<.9 && dent<.61)shine*=bone?.76:.59;
      if(!mouth && (grit>.92 || dent>.87))shine+=.18;
      if(bone){
        stain=.40*clamp((48-v)/22,0,1)*clamp((patch+dent-.45)*1.58,0,1);
        bloodColor=[91,51,48];
      }else{
        stain=(mouth?.67:.53)*clamp((patch+dent-.61)*1.73,0,1);
        bloodColor=broad>.42?[102,43,42]:[48,24,29];
        if(mouth && rib>2 && rib<4)shine+=.14;
      }
    } else if(kind==="porcelain"){
      shine=.37+.41*broad+.21*grit+.13*speck;
      const seam=abs(u-27-v*.36-3*sin(v*.20)),branch=abs(u-43+v*.54-2*cos(v*.47));
      if(seam<1.6 || (v>29&&branch<1.38))shine*=.37;
      if(speck>.73&&grit>.6){ox=.47;rustColor=[87,46,31];}
    } else if(kind==="tooth"){
      shine=.28+.38*(v/64)+.22*speck+.13*grit;
      ox=.65*clamp(1.35-v/35 + broad*.33,0,1);
      rustColor=[75,38,30];
    } else if(kind==="granite"){
      const ridge=(v+u*.31+sin(u*.20+v*.18)*2.2+(broad-.5)*8+64)%11.2;
      if(ridge<1.13 && speck>.27)shine*=.55;
      if(ridge>=1.13 && ridge<2.21 && speck>.47)shine+=.20;
      if((grit>.934 && patch>.45) || (speck>.76 && broad>.56))shine+=.26;
      if(v<5 || v>59 || u<4 || u>60)shine+=.14;
      stain=.48*clamp((speck+broad*.57-.81)*2.4,0,1);
    } else {
      shine-=.14*(x%4===0)+.16*(y%5===0);
      if(y<5 || x<2 || x>n-3)shine*=.59;
      ox=patch>.56?.37:0;rustColor=[49,39,39];
    }
    const tone=2*clamp(shine,0,.99), j=tone>=1?1:0, f=tone-j;
    for(let k=0;k<3;k++){
      const base=ramp[j][k]+(ramp[j+1][k]-ramp[j][k])*f;
      px[i+k]=(base*(1-ox)+rustColor[k]*ox)*(1-stain)+bloodColor[k]*stain;
    }
    px[i+3]=255;
  }
  const map=new T.DataTexture(px,n,n);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.NearestFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=map.needsUpdate=true;
  const mat=new T.MeshLambertMaterial({map,flatShading:true});
  if(kind==="mireFrond" || kind==="oliveFrond" || kind==="palmThatch")mat.side=T.DoubleSide;
  mat.userData.pixels=px;
  mat.userData.patina=true;
  mat.userData.belfry=kind;
  mat.onBeforeCompile=radialFog;
  belfryPaint.set(kind,mat);
  return mat;
}
function belfryPart(g,shape,finish,x,y,z,w=1,h=w,d=w){
  const a=new T.Mesh(shape,belfryFinish(finish));
  a.position.set(x,y,z);
  a.scale.set(w,h,d);
  g.add(a);
  return a;
}
function belfryHardware(g,x,y,z,w,h,d){
  return belfryPart(g,cube,"forge",x,y,z,w,h,d);
}
let belfryCrescent;
function crescentSteel() {
  if(belfryCrescent)return belfryCrescent;
  // Asymmetric crescent cut from a flat slab. Bevel chips catch lantern light.
  const shape=new T.Shape();
  const rim=[[-.95,.27],[-.58,.40],[-.25,.25],[.10,.19],[.48,.36],[.9,.63],
    [.86,.18],[.69,-.22],[.42,-.45],[.25,-.52],[.16,-.45],[-.08,-.54],[-.45,-.49],[-.77,-.33],[-.93,-.02]];
  for(let i=0;i<rim.length;i++)shape[i?"lineTo":"moveTo"](...rim[i]);
  shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:.105,bevelEnabled:true,
    bevelThickness:.036,bevelSize:.038,bevelSegments:1,steps:1});
  geo.translate(0,0,-.055);
  const xy=geo.attributes.position, uv=geo.attributes.uv;
  for(let i=0;i<xy.count;i++)
    uv.setXY(i,(xy.getX(i)+1.04)/2.08,(xy.getY(i)+.60)/1.30);
  return belfryCrescent=geo;
}
function belfryDeck(name,x,y,z,w,d,finish=paving[0]) {
  const q=platform(x,y,z,w,d,"crypt",finish);
  q.belfryHall=name;
  q.links=[];
  return q;
}
function belfryLink(a,b) {
  a.links??=[];
  b.links??=[];
  a.links.push(b);
  b.links.push(a);
}
function belfryMasonry(q,archAt=0) {
  const g=group(stat,q.x,q.y,q.z);
  for(const s of [-1,1]){
    const x=s*(q.w/2+.63);
    // Recesses exposed through low coping: the mechanics live inside a
    // decaying palace, rather than a row of floating platforms.
    box(g,0x28252a,x,3.8,0,.98,8.0,q.d+.055);
    box(g,0x5c544e,x-s*.49,1.05,0,.20,.27,q.d-.035);
    belfryPart(g,cube,"grain",x-s*.51,3.25,0,.22,.14,q.d-.023);
    for(const z of [-q.d*.31,q.d*.31]){
      // Ornament is tied into the side wall, not a jumpable pedestal.
      const pilaster=prop("pillar_decorated",q.x+x-s*.38,q.y-.75,q.z+z,1.04);
      pilaster.scale.y=.765;
      box(g,0x514c4c,x-s*.38,2.245,z,1.38,.13,1.38);
      const rib=arch(g,x-s*.59,1.12,z,1.37,2.96);
      rib.rotation.y=-s*pi/2;
      if(s>0){
        belfryPart(g,cube,"pall",x-s*.74,2.28,z,.074,1.72,.66);
        belfryPart(g,gem,"pall",x-s*.74,1.46,z+(.06*s),.079,.65,.63);
        belfryHardware(g,x-s*.73,3.15,z,.14,.12,.87);
      }
    }
    const rear=q.z+q.d*.39;
    lamp(group(stat,0,q.y,0),q.x+s*(q.w/2-.57),rear);
    if(s===1)lightPool(q.x+s*(q.w/2-1.10),q.y+1.94,rear,0xf5bd74,14,9.3);
    wharfBarrier(q.x+x,q.z,.94,q.d,q.y+7.82);
  }
  if(archAt){
    const z=archAt;
    arch(g,0,0,z,q.w*.36,4.24);
    for(const s of [-1,1]){
      box(g,0x6a5246,s*(q.w*.5-.24),2.46,z,.56,4.93,1.25);
      box(g,0x726055,s*(q.w*.5-.24),4.73,z,.68,.26,1.40);
    }
  }
  return g;
}
function belfryIndent(parent,x,z,w) {
  // Flat warning inlays do not block or add a flickering floor overlay.
  for(const s of [-1,1]){
    belfryPart(parent,cube,"verde",x,.010,z+s*.65,w,.020,.064);
    for(let i=0;i<3;i++)
      belfryPart(parent,cube,"pall",x+(i-1)*.52,.013,z+s*.27,.17,.020,.33).rotation.y=s*.48;
  }
}
function belfryMedallion(q) {
  const a=group(stat,q.x,q.y,q.z);
  // A seven-stroke key hammered into an old circular brass floor seal.
  const disc=belfryPart(a,hoop,"verde",0,.025,0,3.87,3.87,.35);
  disc.rotation.x=pi*.5;
  for(let i=0;i<8;i++){
    const t=i*pi*.25;
    box(a,i%2?0x653f33:0x9a7b5d,1.60*sin(t),.012,1.60*cos(t),1.09,.025,.070).rotation.y=t;
  }
  for(const [x,z,w,d] of [[0,0,.15,2.1],[-.32,-.78,.65,.13],[-.23,-.33,.46,.12],[0,1,.62,.65]])
    box(a,0x967454,x,.017,z,w,.030,d);
  for(const s of [-1,1]){
    const x=s*(q.w*.5-1.11);
    for(const z of [-q.d*.32,q.d*.32]){
      const pillar=group(a,x,0,z);
      cyl(pillar,0x514c4c,0,.35,0,.47,.72);
      relicPart(pillar,hoop,"amber",0,1.05,0,.76,.76,.46);
      cyl(pillar,0x494442,0,.09,0,.73,.19);
    }
  }
}
function belfryRest(q,side,words) {
  q.save=true;
  const x=side*q.w*.33;
  crate(q,x,q.d*.15,true);
  pickup(q,"heal",x*.78,q.d*.23).reserveAtFull=true;
  place(q.x,q.y,q.z+q.d*.34,2.35,words);
  const g=group(stat,q.x+side*(q.w*.5-.82),q.y,q.z+q.d*.21);
  prop("sword_shield_broken",g.position.x,q.y,g.position.z-.71,.74,-side*.35);
  belfryPart(g,cube,"grain",0,.37,0,.48,.74,1.38);
  belfryPart(g,cube,"verde",0,.76,0,.55,.084,1.51);
}
function belfryCrescentHead(a){
  const metal=group(a);
  belfryPart(metal,cube,"forge",0,-1.77,0,.112,3.52,.148);
  for(const y of [-.54,-2.16,-3.22])
    belfryPart(metal,round,"verde",0,y,0,.233,.220,.231);
  belfryPart(metal,crescentSteel(),"oldCut",0,-belfryBladeRadius,0,1.08,1.08,1.05);
  belfryHardware(metal,0,-belfryBladeRadius+.18,.044,.23,.47,.14);
  for(const x of [-.50,-.22,.21,.53])
    belfryPart(metal,round,"verde",x,-belfryBladeRadius-.12+.21*abs(x),.094,.10,.10,.067);
  batch(metal);
}
function belfryPendulum(q,x,z,phase,period=3.52,damage=3) {
  const pivotY=q.y+belfryBladeRadius+.72;
  const frame=group(stat,x,q.y,z);
  for(const s of [-1,1]){
    // Supporting arch sits behind the swinging silhouette.
    const side=q.x-x+s*(q.w*.5-.35);
    belfryPart(frame,cube,"grain",side,2.18,-.34,.53,4.42,.77);
    for(const y of [.24,1.34,3.54,4.18]){
      belfryHardware(frame,side,y,-.33,.565,.13,.83);
      belfryPart(frame,round,"verde",side,y,.103,.119,.110,.071);
    }
    harborCord(frame,0,pivotY-q.y+.16,-.32,side,3.16,-.34,.105);
  }
  belfryPart(frame,cube,"grain",q.x-x,pivotY-q.y+1.06,-.34,q.w-.11,.23,.49);
  belfryPart(frame,cube,"forge",0,pivotY-q.y+.52,-.17,.145,1.14,.20);
  belfryPart(frame,hoop,"forge",0,pivotY-q.y,.216,.96,.96,.83);
  belfryPart(frame,tube,"verde",0,pivotY-q.y,.248,.42,.26,.42).rotation.x=pi/2;
  belfryIndent(frame,0,0,q.w*.78);
  const a=group(world,x,pivotY,z);
  belfryCrescentHead(a);
  const warn=mesh(a,gem,0xe39a55,0,-belfryBladeRadius+.28,.166,.088,.14,.061,false);
  warn.visible=false;
  const h={a,warn,q,x,z,pivotY,phase,period,damage,beat:NaN,last:-Infinity};
  a.rotation.z=belfrySwing(h,time);
  belfryHall.blades.push(h);
  return h;
}
function belfrySwing(h,t) {
  return 1.18*sin(t*2*pi/h.period+h.phase);
}
function belfryBladeStep(h) {
  if(abs(p.z-h.z)>29 || abs(p.y-h.q.y)>8){h.a.visible=false;return;}
  h.a.visible=true;
  const theta=belfrySwing(h,time);
  h.a.rotation.z=theta;
  const cycle=Math.floor((time*2*pi/h.period+h.phase)/pi+.15);
  h.warn.visible=abs(theta)<.48;
  if(cycle!==h.beat){
    if(Number.isFinite(h.beat) && abs(p.z-h.z)<8 && abs(p.x-h.x)<6)
      noiseSweep(960,330,.18,.145);
    h.beat=cycle;
  }
  if(abs(p.z-h.z)>.74 || time-h.last<.70 || immune>0 || dash>0)return;
  const x=p.x-h.x,y=p.y+.74-h.pivotY,c=cos(theta),s=sin(theta);
  const u=x*c+y*s, v=belfryBladeRadius-x*s+y*c;
  // Sample the blade's local footprint, so its elevated return arcs
  // can safely pass overhead and lining up beyond the wing is safe.
  if(abs(u)<1.10 && v>-.68 && v<.59){
    h.last=time;
    strikeSound("iron",.98,.43);
    hurt(h.damage);
  }
}
function belfryShutter(q,z,side,offset,stroke=6.75) {
  const width=3.0, out=q.x+side*(q.w*.5+width*.50+.07);
  const mount=group(stat,q.x,q.y,z);
  for(const s of [-1,1]){
    // Two recessed bronze rails and a fixed keeper, never a floor collider.
    belfryPart(mount,cube,"verde",0,.014,s*.46,q.w,.025,.089);
    belfryHardware(mount,side*(q.w*.5-.76),.022,s*.68,1.35,.032,.24);
    belfryPart(mount,cube,"granite",side*(q.w*.5+.38),1.81,s*.91,1.62,3.66,.51);
  }
  belfryIndent(mount,0,0,q.w*.92);
  const a=group(world,out,q.y,z);
  const slab=group(a);
  belfryPart(slab,cube,"granite",0,1.45,0,width,2.90,.75);
  for(let i=0;i<3;i++){
    belfryPart(slab,cube,"forge",0,.52+i*.91,.38,width-.14,.78,.141);
    belfryHardware(slab,0,.14+i*.91,.444,width+.07,.096,.18);
  }
  for(const x of [-.96,0,.96]){
    belfryHardware(slab,x,1.45,.435,.085,2.78,.149);
    for(const y of [.24,1.19,2.11,2.71])
      belfryPart(slab,round,"verde",x,y,.524,.116,.116,.070);
  }
  for(const sideZ of [-1,1])for(let i=0;i<5;i++){
    const tooth=belfryPart(slab,cone,"fang",width*(i*.20-.40),1.03+(i%2)*.80,sideZ*.54,.28,.67,.29);
    tooth.rotation.x=sideZ*pi*.5;
  }
  for(const y of [.64,1.36,2.08]){
    const tooth=belfryPart(slab,cone,"fang",-side*1.72,y,0,.31,.69,.32);
    tooth.rotation.z=side*pi*.5;
  }
  batch(slab);
  const warn=group(world,q.x+side*(q.w*.5-.24),q.y,z);
  for(const y of [.70,1.47,2.31])
    mesh(warn,gem,0xe7a352,0,y,.84,.16,.29,.12,false);
  warn.visible=false;
  const shell=wharfBarrier(out,z,width,.74,q.y+2.90);
  shell.belfryShutter=true;
  const h={q,a,warn,shell,side,out,width,z,offset,stroke,period:4.15,last:-Infinity,beat:-Infinity,pose:{}};
  belfryHall.shutters.push(h);
  return h;
}
function belfryShutterPose(h,t,out) {
  const tick=t+h.offset, phase=tick-Math.floor(tick/h.period)*h.period;
  const drive=phase<.82?0:phase<1.46?((phase-.82)/.64)**2 :
    phase<2.10?1:phase<3.19?1-(phase-2.10)/1.09:0;
  out.x=h.out-h.side*h.stroke*drive;
  out.warning=phase<.82;
  out.phase=phase;
  return out;
}
function belfryMoveShutters() {
  if(!belfryHall)return;
  for(const h of belfryHall.shutters){
    const active=abs(p.z-h.z)<28;
    h.a.visible=active;
    if(!active){h.warn.visible=false;h.shell.x=h.out;continue;}
    const f=belfryShutterPose(h,time,h.pose);
    h.a.position.x=h.shell.x=f.x;
    h.warn.visible=f.warning && sin(f.phase*25)>-.42;
    const beat=Math.floor((time+h.offset)/h.period);
    if(f.warning && beat!==h.beat && abs(p.z-h.z)<7){
      h.beat=beat;
      strikeSound("iron",.46,.29);
    }
  }
}
// A small spring-loaded iron rose at the former crate pile. Its warning
// ring is the actual footprint; the ledge center stays clear year-round.
function belfryRoseSpike(q,x,z) {
  const bed=group(stat,x,q.y,z);
  bed.name="Rose-window spike socket";
  belfryPart(bed,tube,"forge",0,.055,0,1.42,.13,1.42);
  belfryPart(bed,tube,"granite",0,.075,0,1.18,.14,1.18);
  const lip=belfryPart(bed,hoop,"verde",0,.145,0,1.48,1.48,.46);
  lip.rotation.x=pi*.5;
  for(let i=0;i<6;i++){
    const angle=i*pi/3;
    belfryPart(bed,round,"verde",sin(angle)*.57,.156,cos(angle)*.57,.094,.069,.094);
    belfryPart(bed,cube,"forge",sin(angle)*.31,.155,cos(angle)*.31,.08,.105,.48).rotation.y=angle;
  }
  const a=group(world,x,q.y+.12,z);
  a.name="The iron rose";
  for(let i=0;i<6;i++){
    const t=i*pi/3;
    const steel=belfryPart(a,cone,"fang",sin(t)*.43,.49,cos(t)*.43,.195,.98,.195);
    steel.rotation.set(cos(t)*.19,0,-sin(t)*.19);
    belfryPart(a,tube,"forge",sin(t)*.41,.10,cos(t)*.41,.21,.23,.21);
  }
  belfryPart(a,cone,"oldCut",0,.62,0,.24,1.24,.24);
  batch(a);
  a.scale.y=.12;
  const warn=group(world,x,q.y+.042,z);
  const rim=mesh(warn,hoop,0xe89c54,0,0,0,1.74,1.74,.22,false);
  rim.rotation.x=pi*.5;
  for(let i=0;i<4;i++){
    const t=i*pi/2+.786;
    mesh(warn,gem,0xffbb75,sin(t)*.63,.02,cos(t)*.63,.10,.045,.10,false);
  }
  batch(warn);
  warn.visible=false;
  const h={a,warn,q,x,z,period:3.64,offset:.46,cue:.85,fire:1.55,
    heard:NaN,fired:NaN,hit:NaN,frame:{}};
  belfryHall.roses.push(h);
  return h;
}
function belfryRosePose(h,t,out) {
  const clock=t+h.offset, cycle=Math.floor(clock/h.period),phase=clock-cycle*h.period;
  out.cycle=cycle;
  out.warning=phase>=h.cue&&phase<h.fire;
  out.height=clamp(min((phase-h.fire)/.14,(2.25-phase)/.21),0,1);
  out.danger=out.height>.31;
  return out;
}
function belfryRoseStep(h) {
  if(abs(p.y-h.q.y)>5.0 || gap(h)>18){
    h.a.visible=h.warn.visible=false;
    return;
  }
  const f=belfryRosePose(h,time,h.frame);
  h.a.visible=true;
  h.a.scale.y=.12+.88*f.height;
  h.warn.visible=f.warning;
  if(f.warning){
    h.warn.scale.setScalar(1+.037*sin(time*27));
    if(gap(h)<8 && h.heard!==f.cycle){
      h.heard=f.cycle;
      strikeSound("iron",.78,.18);
    }
  }
  if(f.danger && h.fired!==f.cycle && gap(h)<8){
    h.fired=f.cycle;
    strikeSound("iron",1.17,.23);
    noiseSweep(1340,255,.21,.16);
  }
  const y=p.y-h.q.y;
  if(!f.danger || h.hit===f.cycle || gap(h)>.86 ||
    y<-.22 || y>.18+1.23*f.height)return;
  if(dash>0){perfect();return;}
  if(immune>0)return;
  h.hit=f.cycle;
  hurt(2);
}
function belfryStep() {
  if(!belfryHall)return;
  for(const h of belfryHall.blades)belfryBladeStep(h);
  for(const h of belfryHall.shutters){
    if(immune>0 || dash>0 || !h.a.visible || !h.pose || h.pose.warning ||
      abs(p.z-h.z)>.88 || p.y+.92<h.q.y || p.y>h.q.y+2.27 || time-h.last<1)continue;
    const x=p.x-h.shell.x;
    // Both banks of teeth have visible reach beyond the solid slab.
    if(abs(x)<h.width*.5+.08 || (x*h.side<0 && abs(x)<h.width*.5+.67 && abs(p.z-h.z)<.43)){
      h.last=time;
      strikeSound("iron",.62,.49);
      hurt(3);
    }
  }
  for(const h of belfryHall.rocks)h.step();
  for(const h of belfryHall.roses)belfryRoseStep(h);
}
// Belfry only: an inclined iron cradle releases a stone from x along the
// given sign. Every mechanism is scenery, not a blocking fixture.
function makeBelfryBoulder(q,{x,z,sign,offset=0,travel=undefined,dropHeight=.34,damage=2}) {
  const dir=sign<0?-1:1, start=q.y+.77, period=4.48, cue=.56, release=1.31;
  const length=max(1.55,travel??(q.x+dir*(q.w*.5+.66)-x)*dir);
  const duration=clamp(length/11.9,.71,1.19), catchTime=.36;
  const end=x+dir*length, cradle=group(stat,x,q.y,z);
  const a=group(world,x,start+dropHeight,z), warn=group(world,x,q.y+.057,z);
  // A low textured bed, iron runners and a sprung catch on either side.
  // The cradle and receivers end at the edges of the traversable deck.
  const runner=(parent,dx,y,span,slope)=>{
    const axle=group(parent,dir*dx,y,0);
    axle.rotation.z=-dir*slope;
    belfryPart(axle,cube,"grain",0,-.076,0,span,.194,1.69);
    for(const s of [-1,1]){
      belfryHardware(axle,0,.052,s*.716,span,.126,.11);
      belfryPart(axle,cube,"verde",0,.130,s*.716,span-.045,.042,.063);
    }
  };
  if(dropHeight>.7){
    const rollIn=dropHeight+.66;
    runner(cradle,1.10,dropHeight*.5+.09,hypot(rollIn,dropHeight),Math.atan2(dropHeight,rollIn));
    for(const s of [-1,1]){
      belfryHardware(cradle,-dir*.16,dropHeight*.50,s*.68,.18,dropHeight+.19,.18);
      belfryHardware(cradle,-dir*.49,dropHeight*.75,s*.82,.24,.14,.24);
    }
  } else runner(cradle,-.39,.242,2.38,.207);
  for(const s of [-1,1]){
    const ratchet=belfryPart(cradle,tube,"forge",-dir*.88,.132+dropHeight,s*.891,.429,.113,.429);
    ratchet.rotation.x=pi/2;
    const axle=belfryPart(cradle,tube,"verde",-dir*.88,.132+dropHeight,s*.958,.135,.141,.135);
    axle.rotation.x=pi/2;
    belfryHardware(cradle,-dir*1.22,.19,s*.792,.34,.62,.289).rotation.z=-dir*.19;
  }
  const trackStart=clamp(x+dir*.82,q.x-q.w/2+.07,q.x+q.w/2-.07),
    trackEnd=clamp(end-dir*.21,q.x-q.w/2+.07,q.x+q.w/2-.07);
  const railSpan=max(.16,abs(trackEnd-trackStart)), railMid=(trackStart+trackEnd)*.5;
  for(const s of [-1,1]) {
    box(stat,0x6a5246,railMid,q.y+.016,z+s*.696,railSpan,.026,.067);
    box(stat,0x967454,railMid,q.y+.026,z+s*.725,railSpan,.023,.032);
    for(let i=0,n=Math.ceil(railSpan/2.1);i<n;i++){
      const tx=railMid+((i+.5)/n-.5)*railSpan;
      box(stat,0x514c4c,tx,q.y+.029,z+s*.722,.137,.043,.202);
    }
  }
  const catchX=clamp(end-dir*.40,q.x-q.w/2+.19,q.x+q.w/2-.19),
    catcher=group(stat,catchX,q.y,z);
  belfryPart(catcher,cube,"grain",0,.1,0,.66,.29,1.78);
  for(const s of [-1,1]){
    belfryHardware(catcher,0,.255,s*.75,.47,.49,.262).rotation.z=dir*.25;
    belfryPart(catcher,tube,"verde",0,.437,s*.75,.204,.095,.204);
  }

  belfryPart(a,round,"granite",0,0,0,1.52,1.50,1.51);
  for(const [sx,sy,sz,scale] of [[.42,.12,.43,.38],[-.37,.31,.42,.35],[-.44,-.28,-.15,.42],
    [.15,-.44,-.48,.357],[.24,.49,-.41,.349]]) {
    const chip=belfryPart(a,gem,"granite",sx,sy,sz,scale,.65*scale,.74*scale);
    chip.rotation.set(sy,.63+sx,sz);
  }
  // An asymmetric seam makes the rotation legible even in a dark renderer.
  belfryHardware(a,.065,.515,.438,.137,.043,.50).rotation.z=.34;
  belfryPart(a,cube,"verde",-.112,.507,.439,.088,.045,.36).rotation.z=-.42;
  batch(a);
  for(const s of [-1,1])box(warn,0xc17d4b,railMid-x,0,s*.735,railSpan,.018,.11,false);
  for(let i=0,n=Math.ceil(railSpan/1.53);i<n;i++){
    const tx=trackStart+(trackEnd-trackStart)*(i+.5)/n-x;
    for(const s of [-1,1])
      box(warn,0xde9b5b,tx,.010,s*.211,.59,.018,.09,false).rotation.y=s*dir*.66;
  }
  batch(warn);
  warn.visible=false;

  const frame={};
  let heard=-1,whoosh=-1,impact=-1,hit=-1,previousCycle=-1,lastTime=-Infinity,lastX=x;
  function pose(t,out={}) {
    const clock=t+offset, cycle=Math.floor(clock/period), phase=clock-cycle*period;
    const u=clamp((phase-release)/duration,0,1), drop=clamp((phase-release-duration)/catchTime,0,1);
    // Gentle initial rollout, then a committed travel speed across the lane.
    const distance=length*(u*(.65+.35*u));
    out.cycle=cycle;out.phase=phase;out.u=u;out.drop=drop;
    out.warning=phase>=cue && phase<release;
    out.active=phase>=release && phase<release+duration;
    out.visible=phase<release+duration+catchTime;
    out.x=x+dir*(distance+drop*.60);
    out.y=start+max(0,dropHeight-distance*(dropHeight>.7?.59:.244))-drop*drop*2.35;
    out.angle=-dir*(distance+drop*.60)/.71;
    return out;
  }
  function step() {
    const near=abs(p.z-z)<17 && abs(p.y-q.y)<5.2 && abs(p.x-railMid)<18;
    if(!near) {a.visible=warn.visible=false;previousCycle=-1;return;}
    const f=pose(time,frame);
    a.visible=f.visible;
    warn.visible=f.warning;
    if(f.warning) {
      // The visible bed pulses and the held boulder rattles before release.
      warn.scale.z=1.00+.075*sin(f.phase*22);
      if(heard!==f.cycle && f.phase>=cue+.085){
        heard=f.cycle;
        strikeSound("iron",.57,.25);
        noiseSweep(730,210,.43,.18);
      }
    }
    const tremble=f.warning?.044*sin(f.phase*55):0;
    a.position.set(f.x+tremble,f.y,z);
    a.rotation.z=f.angle+tremble*1.65;
    if(f.active && whoosh!==f.cycle) {
      whoosh=f.cycle;
      noiseSweep(460,91,.49,.24);
      strikeSound("bone",.56,.22);
    }
    if(f.drop>0 && f.drop<1 && impact!==f.cycle){
      impact=f.cycle;
      strikeSound("iron",.50,.24);
    }
    if(f.active && hit!==f.cycle && inside(q,p.x,p.z,.12)) {
      const px=previousCycle===f.cycle && time-lastTime<=.08 ? clamp(p.x,min(f.x,lastX),max(f.x,lastX)):f.x;
      // A regular jump clears it. A side step outside the copper chalk
      // escapes it, and the dash retains its usual perfect-dodge window.
      if(hypot(p.x-px,p.z-z)<.91 && p.y<f.y+.61 && p.y+.93>f.y-.62){
        if(dash>0)perfect();
        else if(immune<=0) {
          hit=f.cycle;
          strikeSound("bone",.72,.47);
          hurt(damage);
          if(health)say("Rolling stone • Jump or step aside");
        }
      }
    }
    previousCycle=f.cycle;lastTime=time;lastX=f.x;
  }
  return {a,warn,cradle,pose,step,x,z,sign:dir,offset,travel:length,period,cue,release,duration};
}

const belfrySlabs=[];
const belfryFracture=[
  // Clockwise wedges share irregular inner seams; each piece folds away.
  [[-1,-1],[-1,.17],[-.44,.14],[-.12,-.22],[-.22,-1]],
  [[-.22,-1],[-.12,-.22],[.36,-.09],[1,-.28],[1,-1]],
  [[1,-.28],[.36,-.09],[.04,.34],[.24,1],[1,1]],
  [[.24,1],[.04,.34],[.36,-.09],[-.12,-.22],[-.44,.14],[-1,.17],[-1,1]],
];
let belfryShards;
function crackPieces() {
  if(belfryShards)return belfryShards;
  belfryShards=belfryFracture.map(points=>{
    const ox=points.reduce((s,p)=>s+p[0],0)/points.length;
    const oz=points.reduce((s,p)=>s+p[1],0)/points.length;
    const shape=new T.Shape();
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i], a=(x-ox)*.987,b=(z-oz)*.987;
      shape[i?"lineTo":"moveTo"](a,-b);
    }
    shape.closePath();
    const stone=new T.ExtrudeGeometry(shape,{depth:.23,bevelEnabled:false,steps:1});
    stone.rotateX(-pi/2);
    stone.translate(0,-.23,0);
    // Each wedge samples a different patch of the shared masonry swatch.
    const uv=stone.attributes.uv;
    for(let i=0;i<uv.count;i++)
      uv.setXY(i,clamp((oz+uv.getY(i)+1)/2,.01,.99),clamp((ox+uv.getX(i)+1)/2,.01,.99));
    return {stone,ox,oz};
  });
  return belfryShards;
}
function makeBelfrySlab(q,delay) {
  world.add(q.a);
  q.a.clear();
  q.bottom=q.y-.24;
  const w=q.w*.498,d=q.d*.498;
  const chips=crackPieces().map(({stone,ox,oz},i)=>{
    const a=belfryPart(q.a,stone,i===1?"forge":"granite",ox*w,0,oz*d,w,1,d);
    return {a,ox:ox*w,oz:oz*d};
  });
  const a=group(q.a);
  for(const [x0,z0,x1,z1] of [
    [-.98,.17,-.44,.14],[-.44,.14,-.12,-.22],[-.12,-.22,-.22,-.95],
    [-.12,-.22,.36,-.09],[.36,-.09,.92,-.28],[.36,-.09,.04,.34],
    [.04,.34,.24,.92],[-.44,.14,-.69,.55],[-.69,.55,-.58,.81],[.36,-.09,.61,.23],
  ]){
    const dx=(x1-x0)*w,dz=(z1-z0)*d;
    box(a,0x21161c,(x0+x1)*w*.5,.008,(z0+z1)*d*.5,.037,.018,hypot(dx,dz)).rotation.y=Math.atan2(dx,dz);
  }
  batch(a);
  const flash=group(q.a);
  for(const [x,z] of [[-.40,.16],[.27,-.11],[.09,.35]]){
    const c=mesh(flash,gem,0xbe8051,x*w,.042,z*d,.116,.061,.092,false);
    c.rotation.y=(x+z)*3;
  }
  batch(flash);
  flash.visible=false;
  const h={q,chips,seam:a,flash,delay,age:0,state:"whole",down:false};
  q.belfrySlab=h;
  belfrySlabs.push(h);
  return h;
}
function resetBelfrySlab(h) {
  const {q}=h;
  h.age=0;h.state="whole";h.down=false;
  q.a.position.set(q.x,q.y,q.z);
  q.a.rotation.z=0;
  q.a.visible=h.seam.visible=true;
  h.flash.visible=false;
  for(const {a,ox,oz} of h.chips){
    a.position.set(ox,0,oz);
    a.rotation.set(0,0,0);
  }
}
function belfrySlabStep(dt) {
  for(const h of belfrySlabs){
    const {q}=h;
    if(h.state==="whole"){
      if(floor!==q || !inside(q,p.x,p.z,.04))continue;
      h.state="cracking";h.age=0;
      strikeSound("bone",.56,.36);
      noiseSweep(950,370,h.delay,.22);
      continue;
    }
    h.age+=dt;
    if(h.state==="cracking"){
      const f=clamp(h.age/h.delay,0,1);
      q.a.position.y=q.y-.025*f;
      q.a.rotation.z=sin(h.age*79)*.012*f;
      h.flash.visible=sin(h.age*38)>-.16;
      if(f<1)continue;
      h.state="falling";h.down=true;h.age=0;
      if(floor===q)floor=null;
      q.a.rotation.z=0;
      h.flash.visible=h.seam.visible=false;
      if(gap(q)<9 && abs(p.y-q.y)<4){
        noiseSweep(530,82,.35,.30);
        strikeSound("bone",.66,.47);
      }
    } else if(h.state==="falling"){
      const t=h.age;
      if(t<.67){
        for(let i=0;i<h.chips.length;i++){
          const {a,ox,oz}=h.chips[i], fall=max(0,t-i*.028);
          a.position.set(ox*(1+fall*.15),-fall*fall*12.7,oz*(1+fall*.17));
          a.rotation.set(fall*(i%2?.83:-1.22),fall*.23*(i-1),fall*(i>1?-.86:.95));
        }
      } else {
        h.state="gone";
        q.a.visible=false;
      }
    } else if(h.age>2.65 && (gap(q)>max(q.w,q.d)*.45 || abs(p.y-q.y)>1.65))resetBelfrySlab(h);
  }
}
function belfrySupport(q,x,z,r) {
  return !q.belfrySlab?.down &&
    !q.belfryCuts?.some(tile=>inside(tile,x,z,r>.05?-.035:0));
}
function belfryStrip(q,lz,depth,lo,hi,delay) {
  const tile={x:q.x+(lo+hi)*.5,y:q.y,z:q.z+lz,w:hi-lo,d:depth,
    a:group(world,q.x+(lo+hi)*.5,q.y,q.z+lz),type:"slab"};
  q.belfryCuts??=[];
  q.belfryCuts.push(tile);
  const slab=makeBelfrySlab(tile,delay);
  slab.parent=q;
  return slab;
}
function belfryCutDeck(q) {
  // Bank meshes are just pieces of the original room; the room's
  // polygon supports the player except where its collapsible inserts go.
  const cuts=q.belfryCuts.slice().sort((a,b)=>a.z-b.z);
  q.a.clear();
  let head=q.z-q.d*.5;
  function bank(x0,x1,z0,z1) {
    if(x1-x0<.04 || z1-z0<.04)return;
    const visual=platform((x0+x1)*.5,q.y,(z0+z1)*.5,x1-x0,z1-z0,"crypt",shrineStone);
    platforms.pop();
    return visual;
  }
  const lo=q.x-q.w*.5,hi=q.x+q.w*.5;
  for(const c of cuts){
    const z=c.z-c.d*.5,end=c.z+c.d*.5;
    bank(lo,hi,head,z);
    bank(lo,c.x-c.w*.5,z,end);
    bank(c.x+c.w*.5,hi,z,end);
    head=end;
  }
  bank(lo,hi,head,q.z+q.d*.5);
}
// Wrap the original chest without replacing or revealing its exterior.
function placeBelfryMimic(q,x,z){
  chest(q,x,z);
  return spawnBelfryMimic(q,chests.at(-1));
}
function spawnBelfryMimic(q,chest) {
  const pos=chest.a.position;
  const e={a:chest.a,q,hp:18,total:18,coins:175,flash:0,freeze:0,
    mimic:{q,chest,homeX:pos.x,homeZ:pos.z,mode:"dormant",ttl:0,span:1,
      serial:0,spent:false,jump:null,art:null}};
  chest.mimic=e;
  e.a.name="Belfry Strongbox";
  enemies.push(e);
  return e;
}
let mimicThroat,mimicTongue,mimicBrow;
function belfryMimicArt(e) {
  mimicThroat??=tideProfile("z",[[0,-.04,-.53,.14,.12],[.037,-.07,-.38,.49,.30],
    [.02,-.10,.04,.62,.40],[-.03,-.05,.46,.74,.36],[-.015,.04,.65,.63,.27],
    [.023,.12,.76,.34,.15],[0,.106,.81,.024,.016]],9,.21);
  mimicTongue??=tideProfile("z",[[0,0,-.52,.04,.03],[-.08,0,-.33,.23,.09],
    [.02,-.025,-.03,.22,.077],[.04,-.02,.29,.17,.069],[-.1,-.052,.61,.091,.044],
    [-.15,-.084,.72,.01,.011]],7,.21);
  mimicBrow??=tideProfile("z",[[0,-.04,-.26,.024,.025],[-.03,-.03,-.18,.19,.15],
    [0,0,0,.26,.23],[.023,.022,.17,.225,.185],[.02,-.04,.25,.13,.114],
    [-.023,-.05,.29,.026,.034]],8,.3);
  const {a}=e, chest=e.mimic.chest;
  const parts=a.children.slice(), shell=group(a);
  shell.add(...parts);
  chest.coins.visible=false;
  const gums=group(shell);
  belfryPart(gums,mimicThroat,"toad",0,.514,.137,1,.80,.97);
  belfryPart(gums,mimicThroat,"maw",0,.765,-.10,.93,.53,1.05);
  ball(gums,0x170d10,0,.904,.379,1.25,.25,.55);
  const pulp=belfryPart(shell,mimicTongue,"maw",.11,.838,.592,.88,1,.53);
  pulp.rotation.y=.28;
  belfryPart(chest.lid,mimicThroat,"maw",0,-.02,.41,.95,.46,.72).rotation.x=pi;
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const w=belfryPart(gums,round,i===3?"maw":"toad",side*(.66-.028*i),.73-i*.083,.66-.078*i,
        .21,.18,.24);
      w.rotation.z=side*.51;
    }
    belfryPart(chest.lid,cone,"tooth",side*.57,-.16,.91,.134,.362,.155).rotation.z=pi-side*.32;
  }
  // The familiar lid is still the upper jaw. The two rows deliberately
  // interleave, so quick snaps read even when the mouth nearly shuts.
  for(let i=0;i<9;i++){
    const x=(i-4)*.143+.037*sin(i*8.6), long=i%3===0;
    belfryPart(gums,cone,"tooth",x,.921+abs(x)*.011,.471-abs(x)*.079,
      long?.127:.090,long?.24:.153,long?.111:.084).rotation.z=.22*sin(i*3.1);
    const fang=belfryPart(chest.lid,cone,"tooth",x+.032,-.103,.973-abs(x)*.083,
      long?.119:.086,long?.274:.143,.108);
    fang.rotation.z=pi+.19*cos(i*2.7);
  }
  belfryPart(gums,round,"maw",0,.64,.44,1.10,.45,.48).rotation.x=.20;
  batch(gums);
  // The lifted shell reads as a crooked frog, not just an animated box.
  const eyes=[], legs=[], fore=[];
  for(const s of [-1,1]){
    const eye=group(shell,s*.74,1.085+(s>0?.058:-.047),.43+(s>0?.027:-.041));
    belfryPart(eye,round,"toad",-s*.078,-.143,-.045,.279,.53,.287).rotation.z=-s*.46;
    belfryPart(eye,mimicBrow,"toad",0,.036,.009,1.23,1.04,1.02).rotation.z=s*.27;
    belfryPart(eye,round,"maw",s*.056,-.051,.083,.392,.344,.346);
    ball(eye,0x241d24,s*.023,.022,.171,.306,.210,.169);
    belfryPart(eye,round,"tooth",s*.037,.029,.258,.242,.166,.094);
    box(eye,0x20161a,s*.037,.021,.308,.187,.035,.022,false).rotation.z=s*.09;
    mesh(eye,gem,0xc3a375,s*.069,.068,.302,.048,.024,.027,false);
    batch(eye);eyes.push(eye);
    const hip=group(shell,s*.735,.073,-.235), shin=group(hip,s*.23,-.187,-.087);
    belfryPart(hip,round,"toad",s*.234,-.048,-.109,.872,.647,.822).rotation.z=-s*.53;
    belfryPart(hip,round,"maw",s*.197,-.081,-.065,.538,.414,.571).rotation.y=s*.44;
    for(let i=0;i<3;i++)
      belfryPart(hip,gem,"tooth",s*(.33+.047*i),.010-i*.085,.011-i*.047,.067,.115,.124);
    batch(hip);
    belfryPart(shin,round,"toad",s*.157,-.139,.072,.296,.363,.574).rotation.x=.63;
    for(let i=0;i<3;i++){
      const web=belfryPart(shin,gem,"maw",s*(.157+i*.064),-.30,.195+i*.015,.124,.066,.247);
      web.rotation.y=s*(.11+i*.24);
      belfryPart(shin,cone,"tooth",s*(.14+i*.080),-.29,.302+i*.031,.064,.149,.061).rotation.x=1.48;
    }
    batch(shin);hip.add(shin);legs.push({hip,shin,s});
    const arm=group(shell,s*.619,.14,.352);
    belfryPart(arm,round,"toad",s*.181,-.179,.092,.230,.579,.225).rotation.z=s*.44;
    for(let i=0;i<3;i++)
      belfryPart(arm,gem,"maw",s*(.26+i*.055),-.444,.182-i*.053,.107,.079,.215);
    batch(arm);fore.push({arm,s});
  }
  return {shell,gums,pulp,eyes,legs,fore};
}
function belfryMimicShift(m,mode,ttl) {
  m.mode=mode;m.ttl=m.span=ttl;
}
function wakeBelfryMimic(e) {
  const m=e.mimic;
  if(m.mode!=="dormant")return false;
  const i=chests.indexOf(m.chest);
  if(i>=0)chests.splice(i,1);
  m.art=belfryMimicArt(e);
  e.a.name=m.mire?"Bog Mimic":"The Coffin Toad";
  belfryMimicShift(m,"rise",.48);
  strikeSound("iron",.74,.22);
  noiseSweep(760,171,.32,.24);
  say("The strongbox opens its eyes.");
  return true;
}
function belfryMimicFindJump(e) {
  const m=e.mimic,b=e.a.position;
  let best=null,score=Infinity;
  // Sample only when choosing a landing. The frog can cross a real gap,
  // but cannot land on a falling tile, a ferry, a column, or beyond stage.
  for(const q of platforms){
    if(q.spireMotion||q.type==="move"||q.belfrySlab||q.belfryCuts||q.ch==="#"||
      abs(q.y-b.y)>1.67||abs(q.y-p.y)>2.02||min(q.w,q.d)<1.17||
      hypot(q.x-m.homeX,q.z-m.homeZ)>10.0+max(q.w,q.d)*.5)continue;
    const dx=p.x-b.x,dz=p.z-b.z,d=hypot(dx,dz)||1,reach=min(4.2,max(1.42,d-.34));
    const mx=q.w*.5-.55,mz=q.d*.5-.55;
    const x=clamp(b.x+dx/d*reach,q.x-mx,q.x+mx),z=clamp(b.z+dz/d*reach,q.z-mz,q.z+mz);
    const travel=hypot(x-b.x,z-b.z), gap=hypot(p.x-x,p.z-z);
    if(travel<.58||travel>4.46||gap>.42+d*.92||
      hypot(x-m.homeX,z-m.homeZ)>10.3||blocks.some(w=>(w.seal||w.y>q.y+.10)&&inside(w,x,z,.39))||
      fixtures.some(w=>w.top>q.y+.10&&inside(w,x,z,.39))||
      !clearRay(b,{x,y:q.y,z}))continue;
    const cost=gap+abs(p.y-q.y)*.45;
    if(cost<score){score=cost;best={x,z,q,travel,fromX:b.x,fromY:b.y,fromZ:b.z};}
  }
  return best;
}
function belfryMimicSnap(e) {
  const m=e.mimic,b=e.a.position,x=p.x-b.x,z=p.z-b.z,
    dx=sin(e.a.rotation.y),dz=cos(e.a.rotation.y);
  if(m.spent||x*dx+z*dz<-.31||hypot(x,z)>1.62||p.y-b.y>1.18||p.y-b.y<-.42||
    !clearRay(b,p)||fixtures.some(w=>w.top>b.y+.12 && inside(w,(p.x+b.x)*.5,(p.z+b.z)*.5,.18)))return;
  m.spent=true;
  if(dash>0)perfect();
  if(dash>0||immune>0)return;
  hurt(3);
  strikeSound("bone",.74,.37);
}
function belfryMimicStep(e,dt) {
  const m=e.mimic,b=e.a.position;
  if(m.mode==="dormant"){
    if(m.mire && floor===m.q && gap(b)<1.70 && abs(p.y-b.y)<.8 && clearRay(b,p))
      wakeBelfryMimic(e);
    return;
  }
  e.freeze-=dt;
  if(e.freeze>0 && m.mode!=="hop")return;
  m.ttl-=dt;
  const t=clamp(1-m.ttl/m.span,0,1), d=gap(b), same=Math.abs(p.y-b.y)<1.45;
  const {shell,pulp,eyes,legs,fore}=m.art;
  let lift=.49, mouth=.20, crouch=0;
  if(m.mode==="rise") {
    const s=.01+.99*smooth(t);
    lift*=s;mouth=.49*sin(t*pi)+.34;
    for(const eye of eyes)eye.scale.setScalar(s*1.35);
    for(const {hip} of legs)hip.scale.setScalar(s*1.27);
    for(const {arm} of fore)arm.scale.setScalar(s*1.22);
    if(m.ttl<=0)belfryMimicShift(m,"stalk",.05);
  } else if(m.mode==="prepare") {
    crouch=t;mouth=.25+.86*t;
    if(m.ttl<=0){
      m.spent=false;
      belfryMimicShift(m,m.jump?"hop":"snap",m.jump?clamp(.27+m.jump.travel*.033,.34,.44):.17);
      noiseSweep(1540,167,.26,.23);
      strikeSound("bone",m.jump?.58:.93,.27);
    }
  } else if(m.mode==="hop") {
    const hop=m.jump,u=t*t*(3-2*t);
    b.set(hop.fromX+(hop.x-hop.fromX)*u,hop.fromY+(hop.q.y-hop.fromY)*u+1.01*sin(pi*t),
      hop.fromZ+(hop.z-hop.fromZ)*u);
    mouth=t<.46?.76:.27+.65*sin(pi*t);
    if(t>.42)belfryMimicSnap(e);
    if(m.ttl<=0){
      e.q=hop.q;b.set(hop.x,e.q.y,hop.z);m.jump=null;
      belfryMimicShift(m,"rest",.46);
      strikeSound("body",.51,.19);
    }
  } else if(m.mode==="snap") {
    mouth=.20+.58*sin(pi*t);crouch=.25;
    if(t>.16)belfryMimicSnap(e);
    if(m.ttl<=0)belfryMimicShift(m,"rest",.57);
  } else if(m.mode==="rest") {
    mouth=.38+.21*(1-t);
    if(m.ttl<=0)belfryMimicShift(m,"stalk",.08);
  } else if(m.ttl<=0 && d<8.9 && e.freeze<=0 && Math.abs(p.y-b.y)<2.06) {
    const facing=Math.atan2(p.x-b.x,p.z-b.z);
    const turn=Math.atan2(sin(facing-e.a.rotation.y),cos(facing-e.a.rotation.y));
    e.a.rotation.y+=clamp(turn,-dt*12.2,dt*12.2);
    if(Math.abs(turn)<.31){
      m.jump=same && d<1.86 && clearRay(b,p)?null:belfryMimicFindJump(e);
      if(m.jump||same&&d<1.86){
        m.serial++;
        belfryMimicShift(m,"prepare",m.jump?.25:.35);
        strikeSound("gurgle",.99,.23);
      }
      else m.ttl=.105;
    }
  }
  const bounce=.024*sin(time*13+m.serial);
  shell.scale.setScalar(m.mode==="rise"?1+.12*smooth(t):1.12);
  shell.position.y=lift*(1-.37*crouch)+bounce;
  shell.rotation.x=-.11*crouch+(m.mode==="hop"?.22*cos(pi*t):0);
  m.chest.lid.rotation.x=-mouth;
  pulp.scale.z=.29+.40*mouth+(m.mode==="snap"?.22*sin(pi*t):0);
  pulp.rotation.y=.28+.13*sin(time*11)*mouth;
  for(const eye of eyes)eye.rotation.x=-.04+.093*sin(time*6);
  for(const {hip,shin,s} of legs){
    hip.rotation.set(.21*crouch+(m.mode==="hop"?.57*sin(pi*t):0),0,s*(.18+.45*crouch));
    shin.rotation.x=-.32*crouch+(m.mode==="hop"?-.76*sin(pi*t):0);
  }
  for(const {arm,s} of fore){
    arm.rotation.z=-s*(.12+.31*crouch);
    arm.rotation.x=m.mode==="hop"?-.70*sin(pi*t):.07;
  }
}

function earlyBelfryTraps() {
  const cell=(row,col)=>platforms.find(q=>q.ch && abs(q.base-(col-5)*tile)<.05 &&
    abs(q.z+4+(row+.5)*tile)<.05);
  const mouth=cell(0,5), first=cell(2,5);
  belfryPendulum(mouth,.12,-4.58,.92,3.54,2);
  belfryPendulum(cell(3,5),-.11,cell(3,5).z+.20,2.4,3.04,3);
  belfryPendulum(cell(5,9),cell(5,9).x,cell(5,9).z-.26,.67,2.97,3);
  for(const [row,col,delay] of [[2,5,.62],[5,5,.49],[8,5,.43],[3,9,.51],[6,1,.48],[12,8,.50],[17,9,.49]]){
    const q=cell(row,col);
    if(q)makeBelfrySlab(q,delay);
  }
  grate(cell(0,4));
  grate(cell(4,9));
  grate(cell(9,5));
  const shrineBridge=cell(10,5);
  belfryPendulum(shrineBridge,.25,shrineBridge.z-.71,2.78,3.1,2);
  place(first.x,first.y,first.z+2.18,2.1,"Fractured stone · Keep moving when it cracks.");
}

function belfryGateway(z, x, half, span, name) {
  const g=group(stat,x,0,z);
  g.name=name;
  for(const s of [-1,1]){
    const outer=span*.5-half;
    wharfBarrier(x+s*(half+outer*.5),z,outer,1.10,5.60);
    belfryPart(g,cube,"granite",s*(half+outer*.5),2.8,0,outer,5.6,1.12);
    belfryPart(g,cube,"granite",s*(half+.13),2.47,.60,.29,4.94,.37);
    for(const y of [.24,1.27,3.98])
      belfryPart(g,cube,"granite",s*(half+.13),y,.63,.54,.17,.59);
    for(let i=0;i<6;i++){
      const a=(i+.28)/6*pi/2;
      const tangent=hypot(half*sin(a),1.63*cos(a))*pi/12;
      const angle=Math.atan2(half*sin(a),1.63*cos(a));
      belfryPart(g,cube,"granite",s*half*cos(a),3.81+1.63*sin(a),.45,.53,tangent+.035,.66).rotation.z=s*angle;
    }
    lamp(g,s*(half+.41),.79);
    lightPool(x+s*(half-.53),1.90,z+.95,0xe6a45e,13.2,8.2);
  }
  belfryPart(g,cube,"granite",0,5.45,.44,.72,.56,.73);
  belfryPart(g,gem,"verde",0,5.43,.843,.30,.39,.115);
  return g;
}

// Fixed pigments: the illusion comes from geometry and inlay, not flashing.
const carillonPaints=new Map();
function carillonPaint(kind){
  if(carillonPaints.has(kind))return carillonPaints.get(kind);
  const n=kind==="ledge"?32:128, px=new Uint8Array(n*n*4);
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){
    const u=(x+.5)/n,v=(y+.5)/n,xx=u-.5,yy=v-.5;
    const grit=((Math.imul(x+41,116219089)^Math.imul(y+71,273167071))>>>24)/255;
    const age=.5+.24*sin(u*38+sin(v*18)*2.1)+.24*cos(v*22+u*58);
    let light=false;
    if(kind==="boltstone"){
      // A triangle wave bends continuous alternating stripes; both axes tile.
      const bend=.5*(1-abs(2*u-1)), band=v+bend;
      light=band-Math.floor(band)<.50;
    } else if(kind==="spiral"){
      const r=hypot(xx,yy),th=Math.atan2(yy,xx);
      light=r<.47 && cos(th*3+r*61+sin(th*3)*.52)>.12;
      if(r>.449&&r<.463)light=true;
    } else {
      light=(abs(v-.19)<.063 || abs(v-.72)<.045) && (x%14!==0);
    }
    const paving=kind==="boltstone";
    const mortar=!paving && ((x%8===0&&age<.52)||(y%16===0&&grit<.74));
    const tone=paving ? (light?205+12*age+12*grit:20+8*age+8*grit)
      : light?126+40*age+25*grit:23+22*age+14*grit;
    px[i]=tone*(mortar?.66:1);
    px[i+1]=tone*(mortar?.65:.966);
    px[i+2]=tone*(mortar?.66:.917);
    px[i+3]=255;
  }
  const map=new T.DataTexture(px,n,n);
  map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=map.needsUpdate=true;
  const mat=new T.MeshLambertMaterial({map,flatShading:true});
  mat.onBeforeCompile=radialFog;
  mat.userData.pixels=px;mat.userData.patina=true;mat.userData.carillon=kind;
  carillonPaints.set(kind,mat);
  return mat;
}
const carillonPlane=new T.PlaneGeometry(1,1).rotateX(-pi/2);
// Multiple small texture repeats on each panel, with mipmaps in WebGL.
const boltPaving=new T.PlaneGeometry(1,1,3,3).rotateX(-pi/2);
{
  const uv=boltPaving.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*4);
}
function carillonInlay(parent,geo,kind,x,y,z,w,h,d){
  const m=new T.Mesh(geo,carillonPaint(kind));
  m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
}
function carillonDeck(name,x,y,z,w,d,surface){
  const q=belfryDeck(name,x,y,z,w,d,nightstone);
  q.carillonTier=true;
  q.bottom=y-2.28;
  // No stacked walkable surfaces: each tier has its own real tread and riser.
  q.a.clear();
  box(q.a,nightstone,0,-.254,0,w,.51,d);
  belfryPart(q.a,cube,"granite",0,-1.37,0,w-.018,1.82,d-.018);
  if(surface==="boltstone"){
    const columns=5,rows=4;
    for(let i=0;i<columns;i++)for(let j=0;j<rows;j++)
      carillonInlay(q.a,boltPaving,surface,((i+.5)/columns-.5)*w,.027,((j+.5)/rows-.5)*d,w/columns,1,d/rows);
  } else carillonInlay(q.a,carillonPlane,surface,0,.027,0,w,1,d);
  if(abs(x)<.05){
    belfryPart(q.a,cube,"porcelain",0,-.116,d*.5+.011,w-.12,.12,.058);
    belfryPart(q.a,cube,"forge",0,-.392,d*.5+.011,w-.045,.119,.047);
  } else {
    const facing=-Math.sign(x)*(w*.5+.012);
    belfryPart(q.a,cube,"porcelain",facing,-.114,0,.053,.141,d-.12);
    belfryPart(q.a,cube,"forge",facing,-.392,0,.047,.119,d-.045);
  }
  return q;
}
function carillonBasin(h,stage,passage){
  const width=34.2, depth=38.8, innerWidth=22.4;
  const front=carillonDeck("Carillon lip",0,0,passage-1.9,width,3.8,"ledge");
  const middle=carillonDeck("Carillon first descent",0,-.90,passage-5.2,width,2.8,"ledge");
  const low=carillonDeck("Carillon second descent",0,-1.80,passage-8.1,width,3.0,"ledge");
  const basin=carillonDeck("The Broken Carillon",0,-2.70,passage-24.2,innerWidth,29.2,"boltstone");
  const slabs=[front,middle,low,basin];
  for(let i=1;i<slabs.length;i++)belfryLink(slabs[i-1],slabs[i]);
  belfryLink(stage,front);
  // Exact shared edges, including at the four stair/side-terrace returns.
  const sides=[],tread=(width-innerWidth)/4;
  for(const s of [-1,1]){
    const inner=carillonDeck("Inner ambulatory",s*(innerWidth/2+tread*.5),-1.80,basin.z,tread,basin.d,"ledge");
    const outer=carillonDeck("Blind balcony",s*(innerWidth/2+tread*1.5),-.90,basin.z,tread,basin.d,"ledge");
    belfryLink(low,inner);belfryLink(low,outer);
    belfryLink(basin,inner);belfryLink(inner,outer);
    slabs.push(inner,outer);sides.push(outer);
    const x=s*(width*.5+.45),z=passage-depth*.5;
    const wall=group(stat,x,0,z);
    belfryPart(wall,cube,"granite",0,1.94,0,.94,5.95,depth);
    wharfBarrier(x,z,.94,depth,4.92);
    for(const z of [-14,-5,4,13]){
      const plaque=carillonInlay(wall,cube,"spiral",-s*.49,1.91,z,.115,3.43,3.62);
      plaque.rotation.x=s*.051;
    }
  }
  const back=group(stat,0,0,basin.z-basin.d*.5-.40);
  belfryPart(back,cube,"granite",0,2.1,0,width,9.25,1.08);
  wharfBarrier(0,basin.z-basin.d*.5-.40,width,1.08,6.70);
  for(const x of [-5.55,5.55]){
    const disc=carillonInlay(back,cube,"spiral",x,2.45,.62,5.46,5.63,.19);
    disc.rotation.z=x>0?.25:-.23;
    const rim=belfryPart(back,hoop,"forge",x,2.45,.75,5.61,5.77,.67);
    rim.rotation.z=disc.rotation.z;
  }
  h.basin={front,middle,low,pads:slabs,sides,zone:{x:0,y:basin.y,z:passage-depth*.5,w:width,d:depth}};
  return basin;
}
function carillonSupport(x,z){
  const pads=belfryHall?.basin?.pads;
  return pads?.find(q=>inside(q,x,z,.025)) ?? belfryHall?.reprise;
}
function vesperZone(e){
  return e.q===belfryHall?.reprise ? belfryHall.basin.zone : e.q;
}

function vesperRooms(h,vestibule,edge) {
  const stage=belfryDeck("Vesper’s Showroom",0,0,edge-10,22,20,shrineStone);
  const passage=stage.z-stage.d*.5;
  const reprise=carillonBasin(h,stage,passage);
  stage.save=true;reprise.save=true;h.basin.front.save=true;
  belfryLink(vestibule,stage);
  belfryMasonry(stage);
  h.stage=stage;h.reprise=h.end=reprise;
  const gate=belfryGateway(passage,0,3.8,h.basin.zone.w+1.4,"Carillon wall arch");
  const block=wharfBarrier(0,passage,7.60,.79,7.4),a=group(world,0,0,passage);
  a.name="Rising Carillon wall";
  for(let i=0;i<5;i++)
    belfryPart(a,cube,"granite",0,1.08+i*1.12,0,7.31,1.10,.714);
  for(const s of [-1,1]){
    belfryPart(a,cube,"forge",s*3.59,2.95,0,.37,5.91,.89);
    for(let i=0;i<5;i++)
      belfryPart(a,round,"verde",s*3.57,.54+i*1.14,.466,.18,.17,.12);
    for(let i=0;i<3;i++)
      belfryPart(a,cube,"pall",s*(.53+i*.323),.80+i*.211,.395,.15,.86,.036).rotation.z=s*.82;
  }
  belfryPart(a,hoop,"verde",0,3.05,.51,3.28,3.28,.78);
  belfryPart(a,gem,"pall",0,3.05,.544,.78,2.24,.15);
  for(let i=-6;i<=6;i++)
    belfryPart(a,cone,"fang",i*.55,.39,.01,.46,.74,.50).rotation.z=pi;
  batch(a);
  h.lift={gate,block,a,open:false,rising:false,progress:0,z:passage};
  for(const side of [-1,1]){
    const x=side*9.7;
    // Empty boxes sit under decapitated brass figures like theatre seats.
    for(let i=0;i<3;i++){
      const z=stage.z+5.9-i*5.3;
      const stand=group(stat,x,stage.y,z);
      stand.rotation.y=-side*.19;
      belfryPart(stand,cube,"cooper",0,.43,0,1.54,.87,1.64);
      belfryPart(stand,cube,"forge",0,.92,0,1.77,.17,1.80);
      belfryPart(stand,hoop,"verde",0,2.2,-.33,1.15,1.15,.88);
      belfryPart(stand,cube,"pall",0,3.17,-.37,.90,2.11,.12);
    }
    for(let i=0;i<3;i++){
      const g=group(stat,side*(h.basin.zone.w*.5-.62),-.88,reprise.z+10.2-i*9.5);
      g.rotation.y=side*pi*.5;
      box(g,nightstone,0,.39,0,2.79,.78,1.90);
      for(const s of [-1,1]){
        belfryPart(g,cube,"granite",s*1.36,3.38,-.31,.45,6.76,.81);
      }
      belfryPart(g,hoop,"forge",0,5.24,.15,2.89,2.89,.83);
      belfryPart(g,round,"porcelain",0,2.97,.2,1.11,1.44,.93).rotation.z=.34*side;
      belfryPart(g,gem,"maw",0,3.11,.71,.37,.31,.16);
      box(g,0x391317,0,2.74,.65,.42,.12,.08,false);
      for(let j=0;j<3;j++)
        belfryPart(g,cube,"forge",(j-1)*.48,6.35,0,.10,2.79,.15);
    }
    lightPool(side*6.6,.6,reprise.z+5.1,0xc2b6a2,17.4,12.8,false);
    lightPool(side*5.4,.32,reprise.z-6.1,0xaab7b4,17.2,12.8,false);
  }
  for(const x of [-7.3,7.3])
    pickup(reprise,"heal",x,8.35).reserveAtFull=true;
  return reprise;
}

function buildBelfryHall(edge) {
  // The old Last Belfry and Vesper’s Viaduct are unchanged. The new
  // sequence leads to the same Vesper duel, relic and exit rules.
  const b=belfryHall={edge,blades:[],shutters:[],rocks:[],roses:[],main:[],reward:[]};
  const legacy=platforms.find(q=>q.x===0 && abs(q.z-q.d*.5-edge)<.021) ?? platforms.at(-1);
  let cursor=edge;
  const room=(name,x,w,d,finish)=>{
    const q=belfryDeck(name,x,0,cursor-d*.5,w,d,finish);
    cursor-=d;
    belfryLink(b.main.at(-1)??legacy,q);
    b.main.push(q);
    return q;
  };
  const entry=room("The Ward of Keys",0,10.4,11.0,shrineStone);
  const choir=room("The Iron Choir",0,11.4,22,nightstone);
  const rest=room("Keeper’s Landing",-.85,14.4,8.6,pallidStone);
  const jaws=room("The Shutter Court",-1.12,12,16,vaultPaving);
  const stones=room("The Marble Chute",.46,12.7,17.4,0x797473);
  const gallery=room("The Clockmaker’s Procession",1.14,13.3,25.2,shrineStone);
  const vestibule=room("Vesper’s Threshold",0,11.8,9,pallidStone);
  for(const q of b.main)belfryMasonry(q,q===rest?q.d*.35:0);
  b.entryGate=belfryGateway(edge-.18,0,2.50,entry.w+1.28,"Open Belfry gateway");
  b.duelGate=belfryGateway(cursor+.20,0,2.85,vestibule.w+1.28,"Open Vesper gateway");
  // The colored light lives in the courtyards, leaving the active amber
  // signs visually distinct in the dark machinery.
  lightPool(entry.x,1.78,entry.z+.7,0xa786b3,12.6,9.5);
  lightPool(rest.x,2.16,rest.z,0xe3aa64,15,12);
  lightPool(jaws.x+.37,2.48,jaws.z,0xb08d97,12.0,11.8);
  lightPool(stones.x,1.65,stones.z,0x9d8caf,12.8,12.6);
  lightPool(gallery.x,2.32,gallery.z,0xe8a86d,14,13.2);
  belfryMedallion(entry);
  belfryMedallion(rest);
  belfryMedallion(vestibule);
  earlyBelfryTraps();
  belfryRest(entry,-1,"Hall of Traps · Cross the blades one at a time.");
  belfryPendulum(entry,-.69,entry.z+.43,1.46,3.28);
  belfryPendulum(entry,.92,entry.z-3.10,3.64,3.00);
  belfryRest(rest,1,"Shutter Court · Amber lamps warn before the stone moves.");
  belfryRest(vestibule,-1,"Vesper’s Threshold · The machinery falls silent.");
  place(stones.x,0,stones.z+6.6,2.55,"The Marble Chute · Listen for the stone to break loose.");
  place(gallery.x,0,gallery.z+10.2,2.55,"Clockmaker’s Procession · The black alcoves shelter you. Look up for the keeper’s perch.");
  for(const [x,z,phase,period] of [[-.35,6.65,.3,3.27],[.85,.30,2.2,3.05],[-.52,-6.45,4.1,3.1]])
    belfryPendulum(choir,x,choir.z+z,phase,period);
  belfryShutter(jaws,jaws.z+3.45,-1,.25,8.2);
  belfryPendulum(jaws,jaws.x-.5,jaws.z-.28,1.72,2.87);
  belfryShutter(jaws,jaws.z-3.52,1,2.41,8.2);
  b.rocks.push(makeBelfryBoulder(stones,{x:stones.x-stones.w*.52,z:stones.z+3.72,sign:1,offset:.77,travel:stones.w*1.04}));
  b.rocks.push(makeBelfryBoulder(stones,{x:stones.x+stones.w*.52,z:stones.z-3.79,sign:-1,offset:2.96,travel:stones.w*1.04,dropHeight:1.75,damage:3}));
  belfryPendulum(stones,stones.x-.59,stones.z-.06,2.36,3.12);
  belfryPendulum(gallery,gallery.x+.40,gallery.z+6.67,1.5,2.93);
  belfryShutter(gallery,gallery.z+.77,1,2.24,8.65);
  b.rocks.push(makeBelfryBoulder(gallery,{x:gallery.x-gallery.w*.52,z:gallery.z-4.45,sign:1,offset:.48,travel:gallery.w*1.04,dropHeight:1.45,damage:3}));
  belfryPendulum(gallery,gallery.x-.64,gallery.z-8.55,3.45,2.72);
  belfryStrip(gallery,3.84,2.78,-gallery.w*.5+2.15,gallery.w*.5,.42);
  belfryStrip(gallery,-3.28,2.68,-gallery.w*.5,gallery.w*.5-2.04,.38);
  belfryCutDeck(gallery);
  const shadow=group(stat,gallery.x,gallery.y,gallery.z);
  for(const z of [3.8,-1.8,-6.5])for(const s of [-1,1]){
    box(shadow,0x252229,s*(gallery.w*.5-.31),1.99,z,.52,3.98,2.54);
    box(shadow,0x2d2330,s*(gallery.w*.5-.63),.025,z,1.12,.030,2.54);
  }
  // An optional high keeper’s perch: a short sequence of landings around
  // a jammed winding wheel, rejoining the run before Vesper's threshold.
  const ledges=[
    belfryDeck("Keeper’s Tread",gallery.x-4.39,1.04,gallery.z+8.28,2.64,2.45,0x76605a),
    belfryDeck("Keeper’s Step",gallery.x-4.91,2.25,gallery.z+4.30,2.57,2.73,0x6a5654),
    belfryDeck("Keeper’s Perch",gallery.x-4.52,3.52,gallery.z-.48,3.18,3.54,0x725e52),
    belfryDeck("Keeper’s Descent",gallery.x-4.90,1.49,gallery.z-6.40,2.51,2.48,0x655251),
  ];
  // Replace tall crypt supports with discreet cantilevers, so the floor
  // below remains traversable. Mark as suspended for the body's solver.
  for(const q of ledges){
    q.a.clear();
    q.bottom=q.y-.34;
    box(q.a,pallidStone,0,-.18,0,q.w,.36,q.d);
    box(q.a,0x81694e,0,-.046,q.d*.5-.052,q.w,.095,.105);
    box(q.a,0x584952,-q.w*.39,-.27,0,.23,.49,q.d*.82);
    pickup(q,"coin",q.w*.28,.43);
  }
  belfryLink(gallery,ledges[0]);
  for(let i=1;i<ledges.length;i++)belfryLink(ledges[i-1],ledges[i]);
  belfryLink(ledges.at(-1),vestibule);
  pickup(ledges[2],"diamond",.21,-.57);
  const wheel=group(stat,gallery.x-5.73,4.8,gallery.z-1.55);
  wheel.rotation.y=pi/2;
  relicPart(wheel,hoop,"amber",0,0,0,2.65,2.65,.67);
  for(let i=0;i<5;i++)
    relicPart(wheel,cube,"iron",0,0,.085,2.51,.104,.168).rotation.z=i*pi/5;
  b.reward=ledges;
  b.rest=rest;
  placeBelfryMimic(rest,-4.43,-.35);
  placeBelfryMimic(vestibule,3.48,1.66);
  return vesperRooms(b,vestibule,cursor);
}

// The Rootfall: Level 11's opening ride. Distance down the root is the
// clock for the geometry and physics; ordinary combat resumes at the foot.
let rootfall=null;
const rootRun=2100, rootTop=109, rootMid=165;
const rootLoops=[
  {from:424,len:106,r:15.8,advance:14,side:1},
  {from:1094,len:119,r:17.2,advance:15,side:-1},
];
const rootDropIn=1460,rootDropOut=1471;
// The first loop teaches banking. Between loops, broad S-bends turn that
// into a slide rather than a straight corridor with props on it.
const rootTurns=[
  {from:309,to:418,wide:14.5,depth:2.05,boost:7.7},
  {from:719,to:916,wide:-20.4,depth:2.9,boost:9.1},
  {from:1215,to:1337,wide:17.2,depth:2.65,boost:7.3},
  {from:1909,to:2008,wide:-12.5,depth:.91,boost:6.7},
];
const rootBands=[[0,rootTop],[335,90],[424,88],[530,75],[705,66],[940,56],
  [1094,48],[1213,33],[1400,21],[rootDropIn,15.2],[rootDropOut,7.3],[1500,6.1],
  [1810,3.8],[1890,3.36],[2100,0]];
function rootS(t){return sin(2*pi*t)*sin(pi*t)**2;}
function rootRush(s){
  for(const arc of rootTurns)if(s>arc.from && s<arc.to){
    const t=(s-arc.from)/(arc.to-arc.from);
    // Gather speed through the bowl, give a breather as the vine climbs out.
    return arc.boost*sin(pi*t)**2*(.39+.74*sin(2*pi*t+.66));
  }
  if(s>rootDropOut && s<1523)return 7.3*sin(pi*(s-rootDropOut)/(1523-rootDropOut))**.81;
  return 0;
}
const rootLip=rootRun+3.86-rootLoops.reduce((n,k)=>n+k.len-k.advance,0);
const rootGaps=[[82,87.3],[151,157.5],[215,222],[286,299.4],[377,386],
  [568,590.2],[674,685],[768,778],[926,949.3],[1047,1056],[1246,1262],
  [1342,1364.4],[rootDropIn,rootDropOut],[1583,1592],[1704,1715],[1791,1801],
  [1884,1907.1],[1962,1974],[2050,2072.6]];
const rootBarkCache=new Map(),rootFogRGB=[9,6,10],rootMistRGB=[45,52,48];
function rootX(s){
  const u=clamp(s,0,rootRun);
  let x=clamp(min(u,rootRun-u)/58,0,1)*(2.85*sin(u*.025)+2.02*sin(u*.052));
  for(const k of rootLoops)if(u>k.from && u<k.from+k.len)
    x+=k.side*k.r*(1-cos((u-k.from)/k.len*2*pi));
  for(const k of rootTurns)if(u>k.from && u<k.to)x+=k.wide*rootS((u-k.from)/(k.to-k.from));
  return x;
}
function rootY(s){
  const x=clamp(s,0,rootRun);
  let i=1;
  for(;i<rootBands.length-1 && x>rootBands[i][0];i++);
  const [a,y]=rootBands[i-1],[b,v]=rootBands[i];
  let base=y+(v-y)*(x-a)/(b-a);
  for(const k of rootTurns)if(x>k.from && x<k.to)
    base-=k.depth*rootS((x-k.from)/(k.to-k.from));
  return base;
}
function rootZ(s){
  const u=clamp(s,-8,rootRun+3);
  let z=rootLip-u;
  for(const k of rootLoops){
    const t=clamp((u-k.from)/k.len,0,1);
    z+=(k.len-k.advance)*t-k.r*sin(t*2*pi);
  }
  return z;
}
function rootBank(s){
  let a=.071*sin(s*.041);
  for(const k of rootLoops){
    const t=(s-k.from)/k.len;
    if(t>0 && t<1)a+=k.side*.31*sin(pi*t)**.52;
  }
  for(const k of rootTurns)if(s>k.from && s<k.to){
    const t=(s-k.from)/(k.to-k.from);
    a-=Math.sign(k.wide)*.3*rootS(t);
  }
  return a*clamp(min(s,rootRun-s)/20,0,1);
}
const rootFrameA={},rootFrameB={};
function rootFrame(s,f){
  const ax=rootX(s+.35)-rootX(s-.35),az=rootZ(s+.35)-rootZ(s-.35),d=hypot(ax,az)||1;
  f.tx=ax/d;f.tz=az/d;f.rx=-f.tz;f.rz=f.tx;
  f.x=rootX(s);f.y=rootY(s);f.z=rootZ(s);f.bank=rootBank(s);
  return f;
}
const rootGap=s=>rootGaps.find(([a,b])=>s>a && s<b);
function rootBark(lo,hi){
  const cached=rootBarkCache.get(lo);
  if(cached)return belfryPart(stat,cached,"vineBark",0,0,0);
  const xyz=[],uv=[],indices=[];
  const sides=[[-2.84,-.23],[-2.36,-.086],[-1.40,-.022],[0,0],[1.40,-.022],[2.36,-.086],[2.84,-.23],
    [2.22,-.72],[.80,-1.15],[-.82,-1.09],[-2.19,-.74],[-2.84,-.23]];
  const n=Math.ceil((hi-lo)/1.45);
  for(let j=0;j<=n;j++){
    const s=lo+(hi-lo)*j/n,f=rootFrame(s,rootFrameA);
    for(let i=0;i<sides.length;i++){
      const [x,y]=sides[i], edge=abs(x)/2.84;
      const lane=x*(1+.031*sin(s*.43)+.019*sin(s*.89+edge));
      const fibre=.075*edge*sin(s*1.14+i*1.17);
      xyz.push(f.x+lane*f.rx,f.y+y+lane*f.bank+fibre,f.z+lane*f.rz);
      uv.push(i*.24,s*.31);
      if(j && i){
        const k=xyz.length/3-1,k0=k-sides.length;
        indices.push(k0-1,k0,k,k0-1,k,k-1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  rootBarkCache.set(lo,geo);
  const a=belfryPart(stat,geo,"vineBark",0,0,0);
  a.name="The Rootfall · woven living bark";
  return a;
}
const rootUp=new T.Vector3(0,1,0),rootVector=new T.Vector3();
function rootBranch(g,finish,ax,ay,az,bx,by,bz,w,d=w){
  rootVector.set(bx-ax,by-ay,bz-az);
  const a=belfryPart(g,needleColumn,finish,(ax+bx)/2,(ay+by)/2,(az+bz)/2,w,rootVector.length()+.045,d);
  a.quaternion.setFromUnitVectors(rootUp,rootVector.normalize());
  return a;
}
// A folded lanceolate leaf, shared by every vine sprig. Textures and
// silhouettes do the work; nothing here animates or needs a new download.
const rootLeaf=new T.BufferGeometry();
rootLeaf.setAttribute("position",new T.Float32BufferAttribute([
  0,0,0, -.38,.08,-.28, -.27,.03,-.74, 0,-.17,-1, .32,.07,-.65, .42,.03,-.27,
  0,.19,-.36, 0,.12,-.70
],3));
rootLeaf.setAttribute("uv",new T.Float32BufferAttribute([.5,0, 0,.28, .07,.74, .5,1, .92,.65, 1,.27, .5,.36, .5,.7],2));
const rootLeafTop=[0,5,6,0,6,1,1,6,2,2,6,7,2,7,3,3,7,4,4,7,6,4,6,5];
rootLeaf.setIndex([...rootLeafTop,...rootLeafTop.slice().reverse()]);
// Shared normals preserve the leaf's ridge even though we draw both sides.
rootLeaf.setAttribute("normal",new T.Float32BufferAttribute([0,1,0, -.4,.9,0, -.36,.9,0, 0,.89,-.27,
  .42,.9,0, .35,.9,0, 0,1,0, 0,1,0],3));
function rootPlace(s,lane=0,raise=0){
  const f=rootFrame(s,rootFrameA),a=group(stat,f.x+f.rx*lane,f.y+f.bank*lane+raise,f.z+f.rz*lane);
  a.rotation.order="YXZ";a.rotation.set(0,Math.atan2(-f.tx,-f.tz),f.bank);
  return a;
}
function rootSprig(s,side,sz=1){
  const a=rootPlace(s,side*2.67,-.23);
  rootBranch(a,"vineBark",0,-.87,.88,side*.67,.11,-.42,.19,.23);
  rootBranch(a,"vineBark",side*.67,.11,-.42,side*.62,.54,-1.23,.11,.14);
  for(let k=0;k<4;k++){
    const leaf=belfryPart(a,rootLeaf,"vineLeaf",side*(.29+k*.14),-.41+k*.22,.46-k*.47,
      sz*(.91-k*.077),sz,sz*(1.55-k*.205));
    leaf.rotation.set(-.42+.2*k,side*(k%2?-.88:.99),side*(.24+.17*k));
  }
}
function rootChevrons(s,lanes,w=.54,color=0xc9a76d){
  for(const lane of lanes){
    const a=rootPlace(s,lane,.106);
    for(const side of [-1,1]){
      const stroke=box(a,color,side*w*.38,0,0,.116,.04,w*1.16,false);
      stroke.rotation.y=side*.75;
    }
  }
}
function rootThorns(r,s,lane,kind){
  const f=rootFrame(s,{}),{x,y,z}=f,swinging=kind==="sweep" || kind==="crescent";
  const l=swinging?0:lane, yaw=Math.atan2(-f.tx,-f.tz);
  const a=group(swinging?world:stat,x+l*f.rx,y+l*f.bank,z+l*f.rz);
  a.rotation.order="YXZ";a.rotation.y=yaw;
  let swing;
  if(swinging){
    const mount=rootPlace(s),pin=group(mount,0,4.36,0);
    for(const side of [-1,1]){
      rootBranch(mount,"vineBark",side*5.31,-2.16,-.64,side*3.59,2.3,.12,.58,.67);
      rootBranch(mount,"vineBark",side*3.59,2.3,.12,side*2.7,4.38,.05,.49,.59);
      rootBranch(mount,"vineBark",side*2.7,4.38,.05,side*.37,4.36,0,.37,.45);
      belfryPart(pin,tube,"verde",side*.24,0,0,.39,.56,.43).rotation.x=pi/2;
    }
    belfryPart(pin,tube,"forge",0,0,0,.62,.65,.62).rotation.x=pi/2;
    mesh(pin,gem,0xc38953,0,0,.37,.23,.23,.12,false);

    const crescent=kind==="crescent",radius=crescent?belfryBladeRadius:rootSwingLength;
    const pivot=4.36;
    a.position.y=y+pivot;
    const arm=group(a);
    if(crescent)belfryCrescentHead(arm);
    else{
      const head=group(arm,0,-radius,0);
      rootBranch(arm,"forge",0,-.08,0,0,-rootSwingLength,.015,.19,.26);
      for(let i=0;i<5;i++){
        const link=belfryPart(arm,hoop,"verde",0,-.43-i*.49,0,.33,.28,.28);
        link.rotation.y=i%2?pi/2:0;
      }
      // A broad rusted seedpod cage. Bone tips and one ember silhouette the
      // real damaging head, rather than a dark ornament drifting sideways.
      belfryPart(head,round,"cooper",0,.14,0,1.30,1.34,.83);
      belfryPart(head,hoop,"forge",0,.14,0,.66,.51,.51).rotation.x=pi/2;
      for(let i=-1;i<=1;i++){
        const tooth=belfryPart(head,cone,"tooth",i*.44,-.42+.09*abs(i),.06,.31,.89,.34);
        tooth.rotation.set(pi-.13*i,0,i*.22);
        mesh(head,cone,0xbb996c,i*.49,-.70+.14*abs(i),.09,.15,.36,.15,false).rotation.copy(tooth.rotation);
      }
      mesh(head,gem,0xd18e59,0,.28,.44,.25,.30,.15,false);
      batch(arm);
    }
    const floorBar=rootPlace(s,0,.148),now=group(floorBar),lead=group(floorBar);
    world.add(floorBar);
    // Stitches outline the crossing. The wide footprint follows the cage;
    // a pair of angular brass brackets marks where it will be on arrival.
    for(let i=-3;i<=3;i++)
      box(floorBar,0x805536,i*.69,-.032,.04,.32,.045,.086,false);
    const mark=box(now,0x9f4d38,0,0,0,1.48,.036,.49,false);
    for(const side of [-1,1]){
      box(lead,0xd3ab72,side*.76,.041,.09,.148,.037,.95,false);
      box(lead,0xd3ab72,side*.59,.041,.50,.48,.037,.138,false);
      box(lead,0xd3ab72,side*.59,.041,-.34,.48,.037,.138,false);
    }
    a.visible=floorBar.visible=false;
    swing={arm,radius,pivot,period:3.18+(s%5)*.11,phase:s*.39,floorBar,now,lead,mark,cross:0};
  } else{
    // Ivory thorn tips over red-brown briar make the hit lane distinct.
    rootBranch(a,"root",-.96,-.09,.11,.93,.03,-.12,.42,.49);
    if(s<165)rootChevrons(s-8.8,[-Math.sign(lane)*1.37],.62,0xb7bd84);
    for(let i=-2;i<=2;i++){
      const edge=abs(i),h=.89-.082*edge,jag=sin(i*4.8+s);
      const tooth=belfryPart(a,cone,"cooper",i*.36,.42+(2-edge)*.04,.078*jag,.32,h,.34);
      tooth.rotation.set(.34+.095*jag,0,-.17*i);
      const tip=belfryPart(a,cone,"tooth",i*.36+.035,.64+(2-edge)*.052,.13,.17,.48,.18);
      if(s<165 && edge<2){
        const cut=mesh(a,cone,0x927c59,i*.36+.04,.82+(2-edge)*.052,.16,.083,.19,.09,false);
        cut.rotation.copy(tooth.rotation);
      }
      tip.rotation.copy(tooth.rotation);
    }
  }
  r.hazards.push({s,x,z,y,lane,kind,a,f,swing,hit:false});
}
function rootBlade(r,s,offset){
  const broad=s===635 || s===1304 || s===2018;
  const f=rootFrame(s,{}), mount=group(stat,f.x,f.y,f.z);
  mount.rotation.y=Math.atan2(-f.tx,-f.tz);
  const frame=belfryPart(mount,needleColumn,"forge",0,5.6,0,.33,6.9,.38);
  frame.rotation.z=pi/2;
  for(const side of [-1,1]){
    belfryPart(mount,tube,"root",side*3.47,1.22,0,.53,8.5,.58);
    mesh(mount,gem,0xc3814c,side*2.6,1.4,.15,.13,.28,.13,false);
  }
  const a=group(world,f.x+f.rx*offset,f.y+5.23,f.z+f.rz*offset);
  a.rotation.order="YXZ";a.rotation.y=mount.rotation.y;
  belfryPart(a,cube,"forge",0,-1.92,0,.164,3.88,.18);
  const teeth=group(a,0,-4.05,0);
  if(broad)teeth.scale.x=1.38;
  belfryPart(teeth,cube,"forge",0,.14,0,4.36,.34,.25);
  for(let i=-3;i<=3;i++){
    const cut=belfryPart(teeth,cone,"oldCut",i*.55,-.22,.04,.62,.68,.22);
    cut.rotation.x=pi;cut.rotation.z=i*.075;
  }
  for(const side of [-1,1])
    belfryPart(teeth,gem,"oldCut",side*2.13,-.032,0,.44,.47,.29).rotation.z=side*.19;
  batch(a);
  const warn=group(world,f.x,f.y,f.z);
  warn.rotation.y=mount.rotation.y;
  for(const side of [-1,1])
    mesh(warn,gem,0xe89c61,side*2.31,.26,1.42,.34,.23,.70,false);
  warn.visible=a.visible=false;
  r.blades.push({s,f,a,warn,offset,broad,phase:s*.367,hit:false,clank:-1});
}
function rootBladePose(h,t,f){
  const phi=t*2.13+h.phase;
  const angle=(h.broad?1.12:.99)*sin(phi),down=cos(angle);
  f.angle=angle;f.s=h.s+4.12*sin(angle);
  f.height=5.23-4.12*down;
  f.alert=abs(angle)<.84 && sin(phi)*cos(phi)<0;f.pass=Math.floor((phi+pi*.5)/pi);
  return f;
}
function rootfallLesson(s){
  if(s<23)return "Steer left or right";
  if(s>=28 && s<47)return "Thorns ahead · Keep right";
  if(s>=56 && s<82)return "Amber marks · Jump the break";
  if(s>=89 && s<114)return "Thorns ahead · Keep left";
  if(s>=118 && s<135)return "Swinging spikes · Avoid brass";
  if(s>=166 && s<187)return "Forward speeds up · Back brakes";
  if(s>=223 && s<256)return "Blade ahead · Brake to time it";
  if(s>=259 && s<286)return "Wide break · Tap Jump again in the air";
  if(s>=1438 && s<rootDropIn)return "Spill lip · Jump into the drop";
  return "";
}
function buildRootfallTrails(r){
  const put=(s,lane,height=.76,kind="coin")=>{
    const f=rootFrame(s,rootFrameA),q={x:f.x+f.rx*lane,y:f.y+f.bank*lane,z:f.z+f.rz*lane};
    const l=pickup(q,kind,0,0,r.trail);
    l.s=s;l.height=height;l.a.position.y=q.y+height;l.a.visible=false;
    return l;
  };
  // Short, hand-laid lines instead of a continuous stripe of collectibles.
  // They teach direction changes, give the eye a rest, and cross thorns
  // on the open side. Nothing here is an obligatory course objective.
  for(const [start,spacing,lanes] of [
    [9,3.8,[0,0,.25,.55,.88]], [32,4,[.96,1.28,1.55,1.55,1.3,.8,.2]],
    [96,3.8,[-.14,-.6,-1.2,-1.48,-1.5,-1.3]],
    [311,4.2,[1.34,1.46,1.53,1.57,1.58,1.38,.67]],
    [430,4.7,[.10,.50,1,1.38,1.52,1.4,1.1]],
    [596,4.1,[-.28,.27,.87,1.40,1.22,.55]],
    [733,4.6,[1.38,1.5,1.55,1.25,.78,.28,-.35]],
    [1062,3.4,[.34,.66,.85]], [1101,4.4,[-.39,-.85,-1.3,-1.57,-1.62,-1.4]],
    [1221,4.1,[-1.62,-1.5,-1.18,-.67,-.23]],
    [1439,3.5,[-1.3,-1.08,-.78,-.42,-.19]],
    [1540,3.8,[.46,.86,1.18,1.5,1.58,1.3]],
    [1742,4.3,[-.90,-1.25,-1.42,-1.23,-.68]],
    [1909,3.7,[.2,.12,-.18,-.56,-.92,-1.26,-1.46]],
    [2075,3.1,[.65,1.07,1.4,1.36]],
  ])lanes.forEach((lane,i)=>put(start+i*spacing,lane));
  // Height is the runner's chest along a neutral-speed ballistic jump.
  // At the spill subtract the descending surface; the arc stays in world
  // space just as the runner does. The split climbs again on tap two.
  function arc(launch,speed,second,drop,points){
    for(const [t,lane,kind] of points){
      const s=launch+t*speed;
      const at=Math.min(t,second||t);
      let h=.79+at*(10.65-12.9*at);
      if(second && t>second){const after=t-second;h+=after*(10.35-12.9*after);}
      if(drop && s>rootDropIn)h+=rootY(rootDropIn)-rootY(s);
      put(s,lane,h,kind);
    }
  }
  arc(79,14.4,0,false,[[.14,0],[.32,.08],[.50,.12],[.68,.13]]);
  arc(148,15.2,0,false,[[.18,-.27],[.39,-.85,"diamond"],[.63,-.50]]);
  arc(282,18,.54,false,[[.18,-.11],[.43,-.23],[.68,-.46],[.92,-.70,"diamond"],[1.13,-.83]]);
  arc(922,18,.53,false,[[.14,.26],[.41,.63],[.67,.87],[.93,1.16,"diamond"],[1.15,1.38]]);
  arc(1457.75,18.75,0,true,[[.14,.03],[.39,.05],[.67,.07,"diamond"],[.88,.08],[1.04,.10]]);
  arc(1959,20.0,0,false,[[.16,-.4],[.37,-.75,"diamond"],[.57,-1.06],[.72,-1.18]]);
  put(699,1.18,.79,"heal");
  put(1602,-1.21,.79,"heal");
  // Recovery pockets on solid vine. Keep these out of jump arcs, blade
  // lanes and shark crossings, with enough room to coast through at speed.
  for(const s of [68,264,415,646,871,1020,1169,1398,1510,1756,1995]){
    const flask=put(s,0,.84,"heal");
    flask.catchRadius=1.38;
    flask.a.scale.setScalar(1.25);
  }
  r.trail.sort((a,b)=>a.s-b.s);
  r.trailFrom=r.trailTo=0;
}
function resetRootfallTrails(r,s){
  for(let i=r.trailFrom;i<r.trailTo;i++)r.trail[i].a.visible=false;
  const i=r.trail.findIndex(l=>l.s>=s-9);
  r.trailFrom=r.trailTo=i<0?r.trail.length:i;
}
function rideRootfallTrails(r,from,x0,y0,z0){
  const trail=r.trail;
  while(r.trailFrom<r.trailTo && trail[r.trailFrom].s<r.s-9)
    trail[r.trailFrom++].a.visible=false;
  while(r.trailTo<trail.length && trail[r.trailTo].s<=r.s+47)r.trailTo++;
  const dx=p.x-x0,dy=p.y-y0,dz=p.z-z0,len=dx*dx+dy*dy+dz*dz;
  for(let i=r.trailFrom;i<r.trailTo;i++){
    const l=trail[i];
    if(l.taken)continue;
    const b=l.a.position;
    l.a.visible=true;
    b.y=l.q.y+l.height+.09*sin(time*4+l.s*.17);
    twirlPickup(l,b);
    if(l.s<from-1.6 || l.s>r.s+1.6 || l.kind==="heal" && health>=13)continue;
    // Sweep the actual movement through the pickup's local course window;
    // a fast pass can't tunnel through it, nor collect from another coil.
    const x=b.x-x0,y=b.y-y0-.79,z=b.z-z0;
    const t=len?clamp((x*dx+y*dy+z*dz)/len,0,1):0;
    if(hypot(x-dx*t,z-dz*t)>(l.catchRadius??.91) || abs(y-dy*t)>.72)continue;
    l.taken=true;l.a.visible=false;
    awardPickup(l,b);
  }
}
const rootBladeFrame={};
const swampWaterY=-1.82,swampFogRGB=[36,56,48];
let rootSwamp=null;
// A chipped peat skirt flares down into the water. Its upper edge
// stays below the playable rectangle, so the irregular fringe is never
// mistaken for an extra landing.
const swampSkirt=(()=>{
  const edge=[[-.50,-.50],[-.12,-.50],[.21,-.50],[.50,-.50],[.50,-.15],[.50,.27],
    [.50,.50],[.09,.50],[-.27,.50],[-.50,.50],[-.50,.18],[-.50,-.17]];
  const xyz=[],uv=[];
  const point=(i,lower)=>{
    const [x,z]=edge[i%edge.length],f=lower?1.18+.13*sin(i%edge.length*7.7):1;
    xyz.push(x*f,lower?-.98+.07*cos(i%edge.length*5.7):0,z*f);
    uv.push(i*.36,lower?1:0);
  };
  for(let i=0;i<edge.length;i++){
    point(i,1); point(i,0); point(i+1,0);
    point(i,1); point(i+1,0); point(i+1,1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  return geo;
})();
function swampShelf(x,y,z,w,d,kind,name){
  const a=group(stat,x,y,z),q={a,x,y,z,w,d,base:x,type:"swamp",swamp:name,links:[],bottom:swampWaterY-.45};
  platforms.push(q);
  const wood=kind==="boards",count=Math.ceil(d/(wood?.68:2.05)),cols=wood?1:Math.ceil(w/2.5);
  const jungle=kind==="jungle",material=wood?"grain":jungle?"jungleLoam":kind==="rune"?"verde":"peat",depth=y-swampWaterY;
  if(wood){
    q.bottom=y-.54;
    for(const k of [-1,1]){
      belfryPart(a,cube,"root",k*w*.29,-.39,0,.32,.39,d+.18);
      for(const end of [-1,1]){
        const zz=d*end*.37,xx=k*w*.39;
        rootBranch(a,"root",xx+k*.26,-depth-.54,zz+.16,xx,-.26,zz,.34,.39);
      }
    }
  } else {
    belfryPart(a,swampSkirt,jungle?"jungleLoam":"peat",0,-.17,0,w,depth+.46,d);
    for(let i=0;i<8;i++){
      const h=i*pi/4+.14;
      const bank=belfryPart(a,round,jungle?"jungleLoam":"peat",cos(h)*w*.47,-.61-depth*.21-.24*sin(i*3),sin(h)*d*.47,
        2.1+.73*cos(i*4.2),.66+depth*.32,1.36+.9*sin(i*5)**2);
      bank.rotation.y=h;
    }
  }
  for(let i=0;i<count;i++)for(let j=0;j<cols;j++){
    const zz=(i+.5-count/2)*d/count,xx=(j+.5-cols/2)*w/cols;
    const a0=belfryPart(a,cube,wood && i%5===3?"cooper":material,xx,-.0875,zz,w/cols-.018,.175,d/count-(wood?.034:.018));
    if((i+j)%2)a0.rotation.y=pi;
    if(wood && i%3===0)for(const k of [-1,1])
      belfryPart(a,cube,"forge",k*w*.33,.018,zz,.11,.033,.047);
  }
  return q;
}
function swampTree(x,y,z,size,phase,willow=false){
  const a=group(stat,x,y,z), bend=.37*sin(phase),sign=phase%2<1?-1:1;
  a.rotation.y=phase*2.39;a.scale.setScalar(size);
  const bark="root";
  rootBranch(a,bark,0,-.8,0,bend,2.4,.11,.91,.77);
  rootBranch(a,bark,bend,2.38,.11,sign*.55,4.4,-.14,.62,.56);
  rootBranch(a,bark,sign*.54,4.36,-.14,sign*.17,6.65,.23,.36,.33);
  for(let i=0;i<5;i++){
    const angle=i*2*pi/5+phase,dx=cos(angle),dz=sin(angle);
    const reach=1.6+.7*sin(phase+i*3.1)**2;
    rootBranch(a,bark,0,1.16,0,dx*.81,.38,dz*.81,.39);
    rootBranch(a,bark,dx*.78,.39,dz*.78,dx*reach,-.51,dz*reach,.26);
    const h=3.35+i*.55,side=(i%2===0?1:-1)*.32;
    rootBranch(a,bark,sign*.42,h,-.09,dx*1.44+side,h+.65,dz*1.36,.29);
    rootBranch(a,bark,dx*1.43+side,h+.64,dz*1.35,dx*2.16+side,h+1.45,dz*2.05,.14);
    if(willow || i%3===0){
      for(let j=0;j<3;j++){
        const frond=belfryPart(a,rootLeaf,"vineLeaf",dx*(1.9+j*.21)+side,h+1.29+j*.09,
          dz*(1.83+j*.21),.61+j*.17,.98,2.19+.45*sin(i+j+phase)**2);
        frond.rotation.set(-1.22+j*.14,angle+j*.40,.25*sign,"YXZ");
      }
      rootBranch(a,bark,dx*1.46+side,h+.61,dz*1.36,dx*1.78+side,h-.87,dz*1.72,.092);
    }
  }
}
function swampRushes(x,y,z,phase,size=1){
  const a=group(stat,x,y,z);
  a.scale.setScalar(size);
  for(let i=0;i<6;i++){
    const t=i*2.396+phase,reach=.38+i*.12;
    const leaf=belfryPart(a,rootLeaf,i%3?"vineLeaf":"root",cos(t)*reach,-.09,sin(t)*reach,
      .66+sin(i+phase)**2*.52,1,1.15+.52*cos(phase+i)**2);
    leaf.rotation.set(-.92+sin(i+phase)*.34,t,.37*sin(t),"YXZ");
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*.30,z=.25*sin(phase+i),h=.9+.75*sin(i*2+phase)**2;
    rootBranch(a,"root",x,0,z,x*1.68,h,z+.19,.065);
    belfryPart(a,gem,"pall",x*1.68,h+.06,z+.19,.14,.29,.135);
  }
}
const mireMazeShift=79, mireMazeFloor=.74, mireMazeDark=[48,59,54];
function mireMazeFog(z){
  return clamp((-z-46)/9,0,1)*clamp((z+125)/9,0,1);
}
function mireMazeDeck(x,y,z,w,d,turn=false){
  const q=swampShelf(x,y,z,turn?d:w,turn?w:d,"boards","The Drowned Maze");
  if(turn){q.a.rotation.y=pi/2;q.w=w;q.d=d;}
  q.mireMaze=true;
  return q;
}
function buildMireMaze(ring){
  const nodes=new Map(),edges=new Map(),decks=[],ends=[];
  const key=(x,z)=>x+":"+z;
  const routes=[
    [[0,0],[-1,0],[-1,1],[-2,1],[-2,2],[-1,2],[-1,3],[0,3]],
    [[0,0],[1,0],[1,1],[2,1],[2,2],[1,2],[1,3],[0,3]],
    [[0,3],[0,4],[1,4],[1,5],[0,5]],
  ];
  const branches=[
    ["mimic",[[-1,0],[-2,0],[-3,0]]],
    ["diamond",[[1,0],[2,0],[3,0]]],
    ["empty",[[2,1],[3,1]]],
    ["diamond",[[-2,1],[-3,1]]],
    ["spikes",[[-2,2],[-3,2],[-3,3]]],
    ["mimic",[[-1,2],[0,2],[0,1]]],
    ["diamond",[[2,2],[3,2],[3,3]]],
    ["chest",[[1,3],[2,3]]],
    ["mimic",[[0,4],[-1,4],[-2,4],[-2,5]]],
    ["empty",[[1,5],[2,5],[2,4]]],
  ];
  const terminal=new Map(branches.map(([kind,path])=>[key(...path.at(-1)),kind]));
  const deck=(...args)=>{const q=mireMazeDeck(...args);decks.push(q);return q;};
  function junction(ix,iz){
    const id=key(ix,iz);
    if(nodes.has(id))return nodes.get(id);
    const kind=terminal.get(id),size=kind?5.4:3.85;
    const q=deck(-3+ix*12.3,mireMazeFloor,-56.2-iz*11.7,size,size);
    nodes.set(id,q);
    const timber=group(stat,q.x,q.y,q.z);
    const phase=ix*1.82+iz*2.39;
    // Corner stakes catch a little light and make a junction readable
    // without telling the player which of its branches is the exit.
    for(const k of [-1,1]) {
      const px=k*(size*.5-.29),pz=k*(size*.5-.22);
      rootBranch(timber,"cooper",px,-.32,pz,px+.11*sin(phase),.62+.23*cos(phase+k),pz+.12,.16);
      belfryPart(timber,cube,"forge",px,.34,pz,.20,.12,.19);
    }
    if(kind){
      if(kind==="mimic"){
        const e=placeBelfryMimic(q,0,0);
        e.mimic.mire=true;
      }else if(kind==="diamond"){
        belfryPart(timber,round,"verde",0,.055,0,.81,.13,.81);
        pickup(q,"diamond");
      }else if(kind==="spikes")grate(q);
      else if(kind==="chest")chest(q);
      else {
        for(let i=0;i<3;i++)
          belfryPart(timber,cube,"root",-.88+i*.78,.075,-.45+i*.36,.54,.15,.68).rotation.y=i*.41;
      }
      ends.push({q,kind});
    }
    return q;
  }
  function weave(path){
    const walk=[];
    for(let i=0;i<path.length;i++){
      const here=junction(...path[i]);
      if(i){
        const prev=junction(...path[i-1]), east=here.x!==prev.x;
        const id=[key(...path[i]),key(...path[i-1])].sort().join("/");
        let span=edges.get(id);
        if(!span){
          const width=east?abs(here.x-prev.x)-(here.w+prev.w)*.5:2.72;
          const depth=east?2.72:abs(here.z-prev.z)-(here.d+prev.d)*.5;
          span=deck((here.x+prev.x)*.5+Math.sign(here.x-prev.x)*(prev.w-here.w)*.25,
            mireMazeFloor,(here.z+prev.z)*.5+Math.sign(here.z-prev.z)*(prev.d-here.d)*.25,width,depth,east);
          edges.set(id,span);
          harborLink(prev,span);harborLink(span,here);
        }
        walk.push(span);
      }
      walk.push(here);
    }
    return walk;
  }
  const [west,east,rejoin]=routes.map(weave);
  branches.forEach(([,path])=>weave(path));
  const mouthA=deck(-3,1.98,-50.01,4.35,3.02);
  const mouthB=deck(-3,1.31,-53.10,3.4,3.16);
  const exitA=deck(-3,1.16,-118.16,3.35,3.12);
  const threshold=swampShelf(-3,2.1,-124.15,10.4,8.75,"peat","The Ferry Cairn");
  threshold.save=true;
  [ring,mouthA,mouthB,west[0]].reduce((a,b)=>(harborLink(a,b),b));
  [rejoin.at(-1),exitA,threshold].reduce((a,b)=>(harborLink(a,b),b));
  // The bell behind the first bend and the broken ferry are local
  // landmarks, not route arrows. Both paths use the same timber palette.
  for(const [x,z,height,tilt] of [[-21,-73,3.4,.15],[16,-94,4.1,-.38],[-10,-107,3.8,.22]]){
    const a=group(stat,x,swampWaterY,z);a.rotation.z=tilt;
    rootBranch(a,"root",0,-.55,0,.26,height,0,.57,.53);
    rootBranch(a,"root",.26,height,0,1.58,height+.18,-.21,.26);
    rootBranch(a,"forge",1.58,height+.18,-.21,1.59,height-.56,-.21,.081);
    belfryPart(a,cone,"verde",1.6,height-.70,-.21,.76,.58,.76).rotation.z=pi;
    belfryPart(a,round,"forge",1.6,height-1,-.20,.77,.13,.78);
  }
  for(const [x,z,size] of [[-9.17,-62.05,1.16],[3.16,-66.6,.89],[-20.9,-80.2,1.43],[14.5,-85.7,1.09],
    [28.2,-85.6,1.38],[-32,-84,1.21],[3.18,-99.1,1.37],[-20,-109,1.18],[14.1,-120,1.36]]){
    swampTree(x,swampWaterY+.16,z,size,abs(x+z*.87),size>1.3);
    swampRushes(x+1.4,swampWaterY+.17,z+.41,size*4.19,.88);
  }
  lightPool(-3,threshold.y+1.8,threshold.z+.77,0xc7ab73,10.3,9.3,false);
  place(-3,mouthA.y,mouthA.z,1.95,"The Drowned Maze · Even the compass goes quiet.");
  place(-3,threshold.y,threshold.z,3.2,"The Ferry Cairn · Solid ground at last.");
  return {decks,ends,nodes,edges,threshold,mouth:mouthA,
    west:[mouthA,mouthB,...west,...rejoin.slice(1),exitA,threshold],
    east:[mouthA,mouthB,...east,...rejoin.slice(1),exitA,threshold]};
}
const mireHunts={
  bat:{hp:11,roam:9.1,wind:.43,burst:.39,speed:18.2,rest:.86,damage:2,tint:0xd9a17c},
  beetle:{hp:17,roam:8.1,wind:.48,burst:.41,speed:21.3,rest:1.04,damage:3,tint:0xc2b375},
};
function mireBeetleModel(a,wings) {
  const body=group(a,0,.81,0),shell=group(body);
  belfryPart(body,round,"mireHide",0,-.08,-.13,1.30,.76,1.71);
  belfryPart(body,round,"maw",0,.025,.42,.71,.50,.70);
  belfryPart(body,gem,"pall",0,.09,.74,.66,.23,.32);
  for(const s of [-1,1]){
    belfryPart(body,cone,"tooth",s*.22,-.19,.67,.155,.61,.175).rotation.set(-2.41,0,s*.31);
    belfryPart(body,cone,"root",s*.31,.31,.52,.11,.68,.11).rotation.set(.52,0,-s*.44);
    const eye=mesh(body,gem,0xc3bb70,s*.29,.16,.69,.19,.16,.15,false);
    eye.rotation.y=s*.44;
    for(let i=0;i<3;i++){
      const leg=group(body,s*.42,-.19,.30-i*.44);
      leg.rotation.y=s*(i-1)*.43;
      belfryPart(leg,needleColumn,"root",s*.20,-.03,0,.115,.53,.13).rotation.z=s*1.26;
      belfryPart(leg,cone,"peat",s*.44,-.24,.04,.16,.63,.17).rotation.z=s*2.85;
    }
  }
  batch(body);
  body.add(shell); // Keep the hinged carapace separate from the body batch.
  const halves=[];
  for(const s of [-1,1]){
    const hinge=group(shell,s*.075,.25,-.11);
    for(let i=0;i<3;i++){
      const plate=belfryPart(hinge,gem,"mireShell",s*(.22-.016*i),.063-i*.037,.37-i*.43,
        .66-i*.08,.42-i*.06,.84-i*.067);
      plate.rotation.y=s*(.12+i*.07);
      plate.rotation.x=(-i+.8)*.21;
    }
    const rib=belfryPart(hinge,needleColumn,"verde",s*.29,.13,-.11,.079,1.14,.083);
    rib.rotation.x=pi*.50;
    batch(hinge);halves.push(hinge);
    const wing=group(a,s*.31,1.13,-.17);
    belfryPart(wing,rootLeaf,"mireVeil",s*.16,0,-.11,.61,1,1.58)
      .rotation.y=-s*1.53;
    batch(wing);wings.push(wing);
  }
  const belly=belfryPart(body,gem,"maw",0,.38,-.16,.41,.22,.93);
  return {body,halves,belly};
}
// One closed elytron, one membrane shape, and two tripod groups. Each
// jungle beetle uses the same geometry; only its pose changes at runtime.
const graveshellPlate=(()=>{
  // z, outward width, crown, outer rim. The long ridge follows the
  // animal's back rather than placing disconnected gems on top of it.
  const sections=[
    [.70,.27,.25,.09],[.53,.54,.39,.09],[.14,.65,.44,.03],
    [-.28,.61,.39,-.02],[-.66,.47,.29,-.06],[-.97,.23,.15,-.075],[-1.09,.075,.062,-.045],
  ],xyz=[],uv=[];
  const point=(i,j,under=false)=>{
    const [z,w,h,rim]=sections[i],t=j*.25;
    xyz.push(.017+w*sin(t*pi*.50),under?rim-.093:rim+(h-rim)*(1-t**2.25),z-.115*t*t);
    uv.push(.5+.5*t,1-i/(sections.length-1));
  };
  for(let i=0;i<sections.length-1;i++){
    for(let k=0;k<4;k++){
      point(i,k);point(i,k+1);point(i+1,k+1);
      point(i,k);point(i+1,k+1);point(i+1,k);
    }
    point(i,4);point(i,4,true);point(i+1,4,true);
    point(i,4);point(i+1,4,true);point(i+1,4);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();return g;
})();
const graveshellMembrane=(()=>{
  const edge=[
    [.05,.005,.16],[.73,.14,.08],[1.27,.065,-.20],
    [1.32,-.035,-.44],[1.10,-.01,-.397],[1.20,-.08,-.63],
    [.88,-.08,-.79],[.63,-.03,-.83],[.67,-.10,-.98],[.25,-.052,-1.03],[.07,-.04,-.73],
  ],v=[],uv=[],hub=[.32,.081,-.31];
  const add=([x,y,z])=>{v.push(x,y,z);uv.push(x/1.35,(z+1.04)/1.20);};
  for(let i=0;i<edge.length;i++){
    const a=edge[i],b=edge[(i+1)%edge.length];
    add(hub);add(a);add(b);add(hub);add(b);add(a);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(v,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();return g;
})();
function mirroredInsectWing(src){
  // Bake the mirrored winding, rather than passing a negative scale into
  // an instance matrix (which doesn't flip its render faces).
  const g=src.clone(),p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i+=3){
    p.setX(i,-p.getX(i));
    const x=p.getX(i+1),y=p.getY(i+1),z=p.getZ(i+1),u=uv.getX(i+1),v=uv.getY(i+1);
    p.setXYZ(i+1,-p.getX(i+2),p.getY(i+2),p.getZ(i+2));
    p.setXYZ(i+2,-x,y,z);
    uv.setXY(i+1,uv.getX(i+2),uv.getY(i+2));uv.setXY(i+2,u,v);
  }
  g.computeVertexNormals();return g;
}
const gravePlateLeft=mirroredInsectWing(graveshellPlate),
  graveWingLeft=mirroredInsectWing(graveshellMembrane);
// Lay eggs in a fan across the runner's last line. Each landing position
// locks at launch, including the two extra eggs at half health.
function huskQueen(j){
  const q=j.q[18],e=mireHunter(q,"beetle",0,q.z-2.6,1),h=e.mire;
  j.queen=e;e.a.name="The Husk Queen";e.ward=true;wardens++;markWarden(e);
  e.seal.userData.baseHeight=4.23;e.hp=e.total=88;e.coins=430;
  h.rig.scale.setScalar(2.42);
  h.spec={...h.spec,wind:.69,burst:.47,speed:25,rest:1.55};
  const clutch=group(world);
  h.brood={clutch,eggs:[],origin:new T.Vector3(),age:2};
  for(let i=-2;i<=2;i++){
    const egg=understory(villageOvoid,5,0,0,0,.8,1,.8,0,clutch);
    const mark=windMesh(clutch,"circle",0xff9439);
    mark.scale.set(1.86,1,1.86);
    h.brood.eggs.push({egg,mark,i});
  }
  clutch.visible=false;
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const x=s*(9.6+.47*sin(i)),z=q.z+(i-2)*3.65;
      understory(villageOvoid,5,x,q.y+.52,z,2.1,2.8,2.1);
      for(const sign of [-1,1])
        rootBranch(stat,"grinBone",x+sign*.91,q.y,z,x+sign*.49,q.y+2.21,z+.68,.27,.11);
      fernFan(x,q.y,z+1,1.82,i);
    }
  }
  place(0,q.y,q.z+7.86,3.8,"Husk Queen · Keep moving. Strike the exposed red abdomen.");
  makeVillageSeal(j,q,e);
}
function hatchStep(e,dt){
  const h=e.mire,n=h.brood,q=e.q;
  if(!n.clutch.visible)return;
  n.age+=dt;
  for(const o of n.eggs){
    if(!o.mark.visible)continue;
    const t=clamp(n.age/(.81+.14*abs(o.i)),0,1),target=o.mark.position;
    o.egg.position.lerpVectors(n.origin,target,t);
    o.egg.position.y+=4*sin(t*pi);
    o.egg.rotation.x=t*8;
    if(t<1)continue;
    o.mark.visible=o.egg.visible=false;
    bossWake(target,"circle",0xe46932,1.86);
    strikeSound("bone",.74,.34);
    if(!sinking && abs(p.y-q.y)<1.07 && gap(target)<1.86)hurt(2);
  }
  if(n.age>1.12)n.clutch.visible=false;
}
function layClutch(e){
  const h=e.mire,n=h.brood,q=e.q;
  n.age=0;n.clutch.visible=true;n.origin.copy(e.a.position);n.origin.y+=1.8;
  const x=p.x+clamp(vx*.26,-2,2),z=p.z+clamp(vz*.26,-2,2);
  for(const o of n.eggs){
    const t=o.i*2.85;
    o.mark.visible=o.egg.visible=abs(o.i)<2||e.hp<=e.total*.5;
    o.egg.position.copy(n.origin);
    o.mark.position.set(clamp(x+t*h.az,-9,9),q.y+.12,clamp(z-t*h.ax,q.z-7,q.z+9));
  }
  noiseSweep(160,1050,.45,.28);
}

for(let i=0;i<gravePlateLeft.attributes.uv.count;i++){
  const uv=gravePlateLeft.attributes.uv;uv.setX(i,1-uv.getX(i));
}
function jungleBeetleModel(a,wings){
  const body=group(a,0,.49,-.05),shell=group(body,0,.12,-.07),halves=[],feet=[];
  const carapace="graveshellHorn";
  belfryPart(body,villageOvoid,"mireHide",0,-.024,-.24,1.10,.59,1.75);
  const cowl=belfryPart(body,villageOvoid,carapace,0,.156,.52,1.07,.59,.79);
  cowl.rotation.x=-.19;
  belfryPart(body,villageOvoid,"grinMouth",0,.010,.79,.64,.31,.47);
  for(const s of [-1,1]){
    // Unbalanced antler jaws, dark at the roots and scratched at the tips.
    const tip=s<0?.125:-.025,z=s<0?1.67:1.55;
    rootBranch(body,carapace,s*.24,.09,.78,s*.435,.11,1.18,.225,.238);
    rootBranch(body,carapace,s*.435,.11,1.18,s*.342,.177,z-.14,.158,.205);
    rootBranch(body,"grinBone",s*.344,.177,z-.14,s*.186,tip,z,.102,.107);
    rootBranch(body,carapace,s*.423,.16,1.244,s*.208,.244,1.30,.111,.138);
    rootBranch(body,carapace,s*.32,.24,.68,s*.508,.44,.95,.061,.071);
    rootBranch(body,"grinBone",s*.508,.44,.95,s*.626,.428,1.02,.054,.072);
    belfryPart(body,round,"effigyVoid",s*.417,.180,.672,.223,.182,.241);
    rootBranch(body,"grinBone",s*.43,.21,.65,s*.74,.91,.08,.23,.14);
    rootBranch(body,"grinBone",s*.74,.91,.08,s*.61,1.13,.37,.11,.08);
    mesh(body,gem,0xff6a16,s*.477,.186,.739,.19,.16,.22,false).rotation.y=s*.44;
  }
  // Two batches for six legs; alternating pairs scuttle in opposite phase.
  const legs=[group(a,0,.35,-.04),group(a,0,.35,-.04)];
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const g=legs[(i+(s>0?1:0))%2],z=.44-i*.48,
      knee=z+(i-1)*.15, toe=knee+(i-1)*.224;
    rootBranch(g,carapace,s*.364,.12,z,s*(.745+.089*sin(i*1.7)),.08,knee,.127,.144);
    rootBranch(g,carapace,s*(.745+.089*sin(i*1.7)),.08,knee,s*(.88+.08*sin(i)), -.29,toe,.102,.113);
  }
  for(const g of legs){batch(g);feet.push(g);}
  batch(body);body.add(shell);
  const belly=group(body,0,.242,-.35);
  understory(villageOvoid,5,0,.157,0,1.12,.77,1.46,0,belly);
  for(let i=0;i<4;i++){
    const s=i%2?-1:1;
    const lesion=belfryPart(belly,gem,"grinMouth",s*.204,.386-i*.027,.354-i*.236,.295,.088,.117);
    lesion.rotation.y=s*.342;
  }
  rootBranch(belly,"grinBone",-.28,.335,.47,.273,.361,.32,.067,.053);
  rootBranch(belly,"grinBone",0,.43,.423,.039,.41,-.49,.082,.057);
  batch(belly);belly.visible=false;
  for(const s of [-1,1]){
    const hinge=group(shell,s*.027,.145,0);
    understory(s<0?gravePlateLeft:graveshellPlate,4,0,0,0,1,1,1,0,hinge);
    const branch=(g,x,y,z,X,Y,Z,w,d)=>rootBranch(g,carapace,s*x,y,z,s*X,Y,Z,w,d);
    // Nicked outline follows the shell, so rotation actually reveals the soft back.
    branch(hinge,.27,.105,.615,.54,.105,.49,.078,.073);
    branch(hinge,.54,.105,.49,.66,.054,.063,.071,.068);
    branch(hinge,.66,.054,.063,.60,-.003,-.38,.064,.06);
    branch(hinge,.60,-.003,-.38,.46,-.038,-.75,.056,.055);
    branch(hinge,.46,-.038,-.75,.239,-.063,-1.02,.046,.048);
    batch(hinge);halves.push(hinge);
    const flight=group(a,s*.099,.79,-.08);
    belfryPart(flight,s<0?graveWingLeft:graveshellMembrane,"graveshellWing",0,0,0);
    branch(flight,.06,.016,.148,.71,.135,.074,.042);
    branch(flight,.71,.135,.074,1.25,.061,-.19,.031);
    branch(flight,.11,.022,.087,1.11,-.014,-.61,.026);
    branch(flight,.11,.022,.087,.58,-.056,-.91,.026);
    batch(flight);wings.push(flight);
  }
  return {body,halves,belly,feet,canopy:true};
}

function mireHunter(q,kind,x,z,side,pack=null) {
  const spec=mireHunts[kind],a=group(world,x,q.y+.7,z),wings=[],rig=group(a);
  a.name=kind==="bat"?"Marsh Razor":"Mire Stag";
  let beetle=null;
  if(kind==="bat")vampireBat(rig,wings,true);
  else if(q.type==="jungle"){beetle=jungleBeetleModel(rig,wings);a.name="Graveshell";}
  else beetle=mireBeetleModel(rig,wings);
  if(beetle?.canopy)rig.scale.setScalar(1.41);
  const mark=windMesh(world,"lane",beetle?.canopy?0xff9637:spec.tint);
  mark.visible=false;
  const e={a,q,wings,mark,hp:spec.hp,total:spec.hp,coins:kind==="bat"?38:66,flash:0,
    mire:{kind,spec,rig,beetle,x,z,side,pack,mode:"patrol",timer:.26+.24*(side>0),
      ax:0,az:0,spent:false,t:0, phase:abs(x*.64+z*.51)}};
  if(beetle?.canopy){
    e.mire.spec={...spec,wind:.47,burst:.44,speed:24,rest:1.06};
    e.mire.timer=.12;
    e.hp=e.total=24;
  }
  enemies.push(e);
  return e;
}
function buildMireHunters(swamp){
  const q=swamp.q;
  for(const i of [3,9,23]){
    const floor=q[i],pack={ready:0};
    for(const k of [-1,1])mireHunter(floor,"bat",floor.x+k*floor.w*.27,floor.z+k*1.17,k,pack);
  }
  for(const [f,x,z,side] of [[q[12],1.50,-.92,1],[q[15],-1.6,.57,-1],
    [q[25],1.65,-1.62,1],[swamp.maze.nodes.get("3:1"),-.70,-.31,-1]])
    mireHunter(f,"beetle",f.x+x,f.z+z,side);
}
function mireHunterDamage(e,dmg,heavy,m) {
  const h=e.mire;
  if(h.brood)return dmg*(h.mode==="rest" ? 1.65 : (heavy||m.dashStrike) ? .74 : .27);
  if(h.kind!=="beetle" || h.mode==="rest" || heavy || m.hammer || m.counter || m.reflected || m.dashStrike)
    return dmg;
  const b=e.a.position,front=(p.x-b.x)*sin(e.a.rotation.y)+(p.z-b.z)*cos(e.a.rotation.y);
  if(front<=.24)return dmg;
  strikeSound("iron",1.17,.23);
  return dmg*.47;
}
function mireHunterRest(e,t=e.mire.spec.rest){
  e.mark.visible=false;e.mire.mode="rest";e.mire.timer=t;
}
function mireHunterStep(e,dt) {
  const h=e.mire,s=h.spec,b=e.a.position,a=e.a,bat=h.kind==="bat",q=e.q;
  const scarab=h.beetle?.canopy,queen=h.brood;
  if(queen)hatchStep(e,dt);
  const fromHome=hypot(p.x-h.x,p.z-h.z),d=gap(b),valid=abs(p.y-q.y)<2.9;
  if(fromHome>19 || abs(p.y-q.y)>9) {
    if(queen)queen.clutch.visible=false;
    if(h.active){b.set(h.x,q.y+.7,h.z);h.mode="patrol";h.timer=.32;e.mark.visible=false;h.active=false;}
    return;
  }
  h.active=true;h.timer-=dt;
  const driving=h.mode==="burst",resting=h.mode==="rest";
  for(let i=0;i<2;i++)e.wings[i].rotation.z=(i?1:-1)*sin(time*(bat?(driving?31:23):43)+h.phase)*(resting?.28:.68);
  h.rig.rotation.x=driving?-.34:h.mode==="wind"?.21:resting?.13:0;
  if(h.beetle){
    const show=resting && h.timer>.19;
    h.beetle.belly.visible=show;
    for(let i=0;i<2;i++){
      const side=i?1:-1;
      h.beetle.halves[i].rotation.z=side*(show?.81:h.mode==="wind"?.13:.028);
      if(h.beetle.canopy){
        const cap=h.beetle.halves[i],open=show?min(1,(h.timer-.19)*7.4):0;
        cap.position.x=side*(.027+.289*open);
        cap.rotation.y=-side*.22*open;
        cap.rotation.z=side*(show ? .24+.52*open : h.mode==="wind"?.13:.028);
        const beat=sin(time*(driving?31:14)+h.phase+i*pi), wing=e.wings[i],
          spread=driving?1.06:h.mode==="wind"?.93:show?.59:.14;
        wing.scale.setScalar(spread);
        wing.rotation.y=side*(driving?.24:h.mode==="wind"?.43:1.04);
        wing.rotation.z=side*(driving?beat*.67:spread*.29+beat*.12);
        h.beetle.feet[i].rotation.x=resting?.20*(i?1:-1):beat*(driving?.23:.15);
        h.beetle.feet[i].position.y=.35+(driving?.21:.06)*abs(beat);
      }
    }
  }
  if(h.mode==="wind"){
    const lift=smooth(clamp(1-h.timer/s.wind,0,1));
    b.y=h.fromY+(h.aimY+(bat?1.41:.92)-h.fromY)*lift;
    if(e.mark.material.transparent)e.mark.material.opacity=.34+.59*lift;
    if(h.timer>0)return;
    h.mode="burst";h.timer=s.burst;h.spent=false;
    noiseSweep(bat?2280:1260,bat?389:168,.25,.24);
    return;
  }
  if(driving){
    const t=clamp(1-h.timer/s.burst,0,1);
    const x0=b.x,y0=b.y,z0=b.z;
    const reach=scarab?h.reach:s.speed*s.burst;
    b.set(h.startX+h.ax*reach*t,h.aimY+(bat?.25:.12)+
      (bat?1.16:.80)*(1-t)**3,h.startZ+h.az*reach*t);
    const sx=b.x-x0,sy=b.y-y0,sz=b.z-z0,len=sx*sx+sy*sy+sz*sz;
    const px=p.x-x0,py=p.y-y0-.09,pz=p.z-z0,k=len?clamp((px*sx+py*sy+pz*sz)/len,0,1):0;
    if(!h.spent && t>.08 && !sinking && hypot(px-sx*k,pz-sz*k)<(queen?1.84:scarab?1.25:bat?.94:1.05) &&
      abs(py-sy*k)<.91){
      h.spent=true;
      perfect();
      hurt(s.damage);
    }
    if(h.timer<=0){
      mireHunterRest(e);
      if(queen)layClutch(e);
    }
    return;
  }
  const angle=time*(bat?1.82:2.08)+h.phase;
  const flank=bat && fromHome<8.5 && valid?.70:0;
  const tx=h.x+sin(angle)*(bat?1.65:.96)+h.side*flank,
    tz=h.z+cos(angle)*(bat?1.32:1.05);
  const pursue=scarab && valid && fromHome<13 && !resting;
  const dx=(pursue?p.x:tx)-b.x,dz=(pursue?p.z:tz)-b.z,dist=hypot(dx,dz)||1;
  const rate=scarab && (resting || pursue && d<2.1)?0:min(1,(pursue?5.7:resting?3.9:s.roam)*dt/dist);
  b.x+=dx*rate;b.z+=dz*rate;
  const up=q.y+(resting?.20:bat?.82:.61)+sin(angle*1.37)*.24;
  b.y+=(up-b.y)*min(1,dt*7.7);
  const yaw=Math.atan2(p.x-b.x,p.z-b.z);
  a.rotation.y+=clamp(Math.atan2(sin(yaw-a.rotation.y),cos(yaw-a.rotation.y)),
    -dt*(bat?8.7:6.8),dt*(bat?8.7:6.8));
  if(queen){
    b.x=clamp(b.x,-9,9);b.z=clamp(b.z,q.z-7.35,q.z+7.35);
  }
  if(h.timer>0)return;
  if(resting){h.mode="patrol";h.timer=bat?.32:.29;return;}
  if(!valid || d<(scarab?0:bat?1.32:1.06) || d>(scarab?11.8:bat?7.20:7.85) || fromHome>(scarab?13:8.6) ||
    h.pack && time<h.pack.ready || !clearRay(b,p))return;
  const lead=scarab?.42:bat?.19:.25;
  const limit=scarab?4.1:1.8;
  const x=p.x+clamp(vx*lead,-limit,limit)-b.x,z=p.z+clamp(vz*lead,-limit,limit)-b.z,L=hypot(x,z)||1;
  h.ax=x/L;h.az=z/L;h.fromY=b.y;h.aimY=floor?.y??clamp(p.y-.52,q.y-.48,q.y+.84);
  h.startX=b.x;h.startZ=b.z;
  h.reach=s.speed*s.burst;
  if(scarab){
    if(!x && !z)h.az=1;
    h.reach=min(h.reach,L+2.2);
    if(queen){
      // Keep the entire hitbox within the pit and outside its exit lattice.
      const edge=(u,v,r)=>abs(v)<.001?Infinity:(Math.sign(v)*r-u)/v;
      h.reach=max(0,min(h.reach,edge(b.x,h.ax,9),edge(b.z-q.z,h.az,7.35)));
    }
  }
  h.mode="wind";h.timer=s.wind;
  if(h.pack)h.pack.ready=time+s.wind+s.burst+.36;
  a.rotation.y=e.mark.rotation.y=Math.atan2(h.ax,h.az);
  e.mark.position.set(b.x,h.aimY+.095,b.z);
  e.mark.scale.set(queen?1.92:scarab?1.27:bat?.69:.79,1,h.reach);
  e.mark.visible=true;
  if(bat)tone(632,1210,.17,"triangle",.085);
  else strikeSound("iron",1.43,.23);
}
const mireCanopyFog=[28,37,28];
function mireGroveWeight(z) { return smooth(clamp((-z-121)/51,0,1)); }
// One frond shape reused for the ferns and the palms. Offset the leaflets
// around a bent spine instead of using a solid rectangular billboard.
const mireFern=(()=>{
  const xyz=[],uv=[];
  const point=(x,y,z,u,v)=>({x,y,z,u,v});
  const tri=(a,b,c)=>{for(const t of [a,b,c]){xyz.push(t.x,t.y,t.z);uv.push(t.u,t.v);}};
  const spine=t=>point(.12*sin(t*pi),.53*sin(t*pi*.94)-.15*t,-t,.5,t);
  for(let i=0;i<9;i++){
    const t=.12+i*.092,a=spine(t-.07),b=spine(t+.095),mid=spine(t);
    const stretch=.27*sin(pi*t)**.77;
    for(const s of [-1,1]){
      const tip=point(mid.x+s*stretch,mid.y-.068-.027*i,-t+.14,s>0?1:0,t-.11);
      const rib=point(mid.x+s*stretch*.55,mid.y+.043,-t+.065,.5+s*.26,t-.05);
      tri(a,rib,mid);tri(a,tip,rib);tri(mid,rib,b);tri(rib,tip,b);
    }
    const l=point(mid.x-.018,mid.y+.009,mid.z,.44,t),r=point(mid.x+.018,mid.y+.009,mid.z,.56,t);
    tri(a,l,b);tri(a,b,r);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  return geo;
})();
function mirePalm(x,y,z,sz,phase,crown=true){
  const g=group(stat,x,y,z),lean=.62*sin(phase);
  g.rotation.y=phase;g.scale.setScalar(sz);
  for(const [a,b,w] of [
    [[0,-.4,0],[.15,2.50,-.13],.63],
    [[.15,2.48,-.13],[lean,5.30,.26],.43],
    [[lean,5.28,.26],[lean+.45,7.44,.44],.36],
  ])rootBranch(g,"mirePalm",...a,...b,w,w*.87);
  for(let i=0;i<6;i++){
    const az=i*pi/3+.31,dx=cos(az),dz=sin(az);
    rootBranch(g,"mirePalm",.07,.85,.02,dx*1.68,-.25,dz*1.68,.29,.45);
  }
  if(!crown)return;
  for(let i=0;i<10;i++){
    const a=group(g,lean+.45,7.1+(i%3)*.21,.44);
    a.rotation.y=i*2.39+phase;
    const f=belfryPart(a,mireFern,i%4?"mireFrond":"oliveFrond",0,0,0,
      3.63+.97*sin(i)**2,1.96+.69*cos(i),3.58+.91*cos(i*2));
    f.rotation.x=-.19+.44*sin(i*1.1);
  }
}
function mireFernBed(x,y,z,size,phase){
  const a=group(stat,x,y,z);
  for(let i=0;i<6;i++){
    const yaw=phase+i*2.399,wide=size*(.87+.28*sin(i+phase)**2);
    belfryPart(a,mireFern,i%3?"mireFrond":"oliveFrond",0,0,0,wide,wide*.92,wide*1.14)
      .rotation.set(-.31+.46*cos(i+phase),yaw,.067*sin(i),"YXZ");
  }
}
function witchStitch(g,x,y,z,scale,tint=0xa96049){
  const a=group(g,x,y,z);a.scale.setScalar(scale);
  for(const k of [-1,1]){
    box(a,tint,k*.092,.025,0,.043,.027,.41,false).rotation.y=k*.47;
    box(a,tint,k*.112,.026,-.058,.175,.026,.034,false).rotation.y=-k*.40;
  }
  mesh(a,gem,0xc17b59,0,.041,-.015,.083,.045,.083,false);
}
function mireEffigyPost(x,y,z,phase,scale=1){
  const g=group(stat,x,y,z);
  g.rotation.y=phase;g.scale.setScalar(scale);
  rootBranch(g,"mirePalm",0,-.38,0,.16,2.7,.04,.32,.27);
  rootBranch(g,"root",-.72,1.94,.04,.85,2.04,.02,.17,.19);
  for(let i=0;i<3;i++){
    const k=i-1,wx=k*.47;
    rootBranch(g,"pall",wx,1.94,.025,wx+.08,1.28-.17*i,.068,.035);
    const doll=group(g,wx+.08,1.11-.17*i,.09);
    doll.rotation.z=k*.23+.13;
    belfryPart(doll,round,"mireHide",0,.18,0,.21,.23,.19);
    belfryPart(doll,gem,"grain",0,-.055,0,.234,.37,.19);
    belfryPart(doll,cube,"pall",0,.013,.093,.265,.069,.077).rotation.z=.34;
    rootBranch(doll,"root",-.21,.10,0,.20,.067,0,.058);
    for(const s of [-1,1])
      rootBranch(doll,"root",s*.04,-.15,0,s*.14,-.38,.028,.052);
  }
  belfryPart(g,gem,"pall",.15,2.56,.03,.35,.27,.25).rotation.z=.16;
}
function mireCanopy(decks,threshold){
  const [approach,dell,bank,gate]=decks;
  const scenes=[[threshold,.25],[approach,.78],[dell,1.05],[bank,1.22],[gate,1.31]];
  for(let j=0;j<scenes.length;j++){
    const [q,density]=scenes[j];
    for(const side of [-1,1]){
      const x=q.x+side*(q.w*.5+1.6);
      mirePalm(x,q.y-.66,q.z-2.7,1.13+density*.41,j*2.61+side*.61,j!==0 || side>0);
      if(j){
        mirePalm(x+side*2.93,q.y-2.84,q.z+2.42,1.22+density*.49,j*3.14+side*.52);
        mirePalm(x+side*4.85,q.y-2.7,q.z-4.9,1.40+density*.46,j*2.44+side*.7);
      }
      for(let i=0;i<4;i++){
        const zz=q.z+q.d*((i+.46)/4-.5);
        mireFernBed(x-.77*side,q.y-.4,zz,(.8+.6*density)*(1+.20*sin(i*5+j)),j+i*1.27+side);
        if(j>=2) mireFernBed(x+side*2.2,q.y-.99,zz+1.1,1.52+.22*cos(i+j),i+j*2.7);
      }
      if(j){
        const at=q.x+side*q.w*.415;
        mireEffigyPost(at,q.y,q.z-.83+1.33*sin(j),-side*.24,.80+.11*j);
        if(j>=2) witchStitch(stat,at-side*.5,q.y+.005,q.z+1.55,1.36);
      }
    }
    if(j>=2){
      const lock=group(stat,q.x,q.y,q.z);
      for(let i=0;i<4;i++){
        const k=i%2===0?-1:1,xx=k*(2.5+.65*i),zz=2.65*cos(i*2.47);
        belfryPart(lock,round,"jungleLoam",xx,.03,zz,1.13+.14*i,.13,.81+.32*i).rotation.y=i*.91;
        if(i>0){
          mireFernBed(q.x+xx,q.y+.005,q.z+zz,.83+.17*j,i*2.49+j);
          belfryPart(lock,rootLeaf,"oliveFrond",xx-k*.63,.085,zz+.63,1.12,.32,1.55).rotation.y=j+i*2.1;
        }
      }
      for(const k of [-1,1]){
        const x=k*(3.25+.27*j),z=2.36*k;
        const root=group(lock,x,.015,z);
        root.rotation.y=j*.93+1.57*k;
        rootBranch(root,"mirePalm",0,-.08,1.8,0,.08,.28,.36,.25);
        rootBranch(root,"mirePalm",0,.08,.28,-.35,-.11,-.93,.29,.19);
        for(let i=0;i<4;i++)belfryPart(root,rootLeaf,i%2?"oliveFrond":"mireFrond",
          i*.37-.6,.095,i*.31-.12,.62,.20,.83).rotation.y=i*2.7;
      }
    }
  }
  // An old line of bent stakes continues from the dry bank into the
  // clearing. Broken strands like these also hang at the swamp threshold.
  for(const [q,side] of [[approach,-1],[dell,1],[bank,-1]]){
    const g=group(stat,q.x+side*2.95,q.y,q.z+q.d*.29);
    g.rotation.y=side*.57;
    rootBranch(g,"mirePalm",-1.27,-.11,.02,-1.03,1.18,-.13,.14);
    rootBranch(g,"mirePalm",1.17,-.11,.01,1.25,1.46,0,.17);
    rootBranch(g,"pall",-1.04,1.16,-.13,-.11,.91,-.017,.043);
    rootBranch(g,"pall",-.13,.92,-.017,1.24,1.43,0,.043);
    const wax=belfryPart(g,gem,"pall",-.20,.84,-.008,.21,.23,.17);
    wax.rotation.z=-.42;
    mesh(g,gem,0xd18c60,-.18,.87,.084,.093,.092,.068,false);
  }
  // Fern and palm silhouettes behind the gate hint at a larger forest,
  // not another stone wall. Bigger trees step back and upwards in layers.
  for(let i=0;i<14;i++){
    const x=gate.x+(i-6.5)*3.36,z=gate.z-10.9-2.73*(i%4);
    mirePalm(x,gate.y-2.77,z,1.53+.66*sin(i*1.45)**2,i*2.59);
    mireFernBed(x,gate.y-1.42,z+3.1,2.8+.40*cos(i*3),i*1.42);
  }
  for(const [q,x,z] of [[approach,-4,1.3],[dell,3.8,1.2],[bank,-5.3,-1.3],[gate,4.7,2.9]])
    lightPool(q.x+x,q.y+1.53,q.z+z,0xd39860,10.4,7.6,false);
  place(threshold.x+.9,threshold.y,threshold.z-1.6,2.2,"Red thread winds around the last ferryman’s post.");
  place(dell.x,dell.y,dell.z+.6,3.1,"The Stitchwood · Something has been tying the roots together.");
}
// Shared low-poly silhouettes authored as geometry rather than sprite stacks.
const villageOvoid=(()=>{
  const g=new T.SphereGeometry(.5,10,7),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i), a=Math.atan2(x,z);
    p.setXYZ(i,x*(1+.11*sin(a*3+y*10)-.10*y),
      y+.022*sin(a*2)*(1-2*abs(y)), z*(1+.07*sin(a*5-y*8)));
  }
  g.computeVertexNormals();return g;
})();
const villageSlit=(()=>{
  const g=new T.BufferGeometry(),v=[],uv=[],n=12;
  const ring=(i,inside,z)=>{
    const a=pi*2*(i%n)/n,f=inside?.60:1;
    v.push(.5*cos(a)*f,.5*sin(a)*f,z+.023*sin(a*3));
    uv.push(.5+.5*cos(a)*f,.5+.5*sin(a)*f);
  };
  for(let i=0;i<n;i++){
    ring(i,false,0);ring(i+1,false,0);ring(i+1,true,.12);
    ring(i,false,0);ring(i+1,true,.12);ring(i,true,.12);
  }
  g.setAttribute("position",new T.Float32BufferAttribute(v,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();return g;
})();
const villageQuill=(()=>{
  const g=new T.BufferGeometry(),outline=[
    [0,0],[-.11,.26],[-.21,.34],[-.13,.40],[-.25,.51],[-.15,.58],
    [-.18,.74],[-.09,.86],[.023,1],[.14,.77],[.18,.65],[.11,.59],
    [.23,.47],[.13,.39],[.17,.31],[.045,.12],
  ],v=[],uv=[];
  const point=([x,y])=>{v.push(x,y,.045*sin(pi*y)-.08*y*y);uv.push(x*1.7+.5,y);};
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length],rib=[0,.49];
    point(a);point(b);point(rib);
    point(b);point(a);point(rib);
  }
  g.setAttribute("position",new T.Float32BufferAttribute(v,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();return g;
})();
function jungleThreadboundModel(a){
  const chest=group(a,0,.81,.04), ribs=group(chest), limbs=[],legs=[];
  let staffTip;
  belfryPart(ribs,villageOvoid,"effigyBurl",0,.39,-.07,1.08,.99,.73);
  belfryPart(ribs,needleColumn,"cooper",0,.07,0,1.16,.11,.80).rotation.y=.11;
  for(let i=0;i<13;i++){
    const a=i*2*pi/13,w=(i%3)*.035+1;
    const rush=belfryPart(ribs,villageQuill,i%4?"driedRush":"pall",.51*sin(a),.12,.35*cos(a),
      .46*w,-(.41+.13*sin(i*2.7)**2),.49);
    rush.rotation.y=a;
  }
  const knot=mesh(ribs,gem,0x904537,.06,.20,.419,.092,.13,.06,false);
  for(const s of [-1,1]){
    rootBranch(ribs,"pall",s*.43,.49,.21,-s*.30,.22,.337,.039,.037);
    for(let i=0;i<4;i++){
      const reed=belfryPart(ribs,villageQuill,"driedRush",s*(.47+i*.056),.61,.046-i*.082,
        .57,.41+.10*i,.63);
      reed.rotation.set(.53,0,-s*(.88+.20*i));
    }
    const arm=group(chest,s*.46,.47,-.025),elbow=group(arm,s*.26,-.30,.16);
    rootBranch(arm,"effigyBurl",0,0,0,s*.26,-.30,.16,.28,.26);
    rootBranch(elbow,"effigyBurl",0,0,0,-s*.094,-.30,.21,.23,.22);
    belfryPart(elbow,villageOvoid,"effigyBurl",-s*.088,-.31,.24,.25,.23,.29);
    for(let i=0;i<2;i++){
      const cord=belfryPart(elbow,needleColumn,"pall",-s*.067,-.20-i*.043,.17+i*.033,.252,.038,.227);
      cord.rotation.x=-.48;
    }
    let staffArm,tipLocal;
    if(s<0){
      const staff=group(elbow,-s*.076,-.29,.29);
      staff.rotation.set(.21,.17,-.35);
      rootBranch(staff,"cooper",.06,-.66,.08,-.06,.65,0,.15,.13);
      rootBranch(staff,"pall",-.054,.44,0,-.061,.61,0,.176,.16);
      belfryPart(staff,villageOvoid,"grinBone",-.08,.77,.038,.38,.38,.31);
      belfryPart(staff,gem,"grinBone",-.08,.621,.097,.238,.20,.21);
      for(const x of [-.156,.009])
        belfryPart(staff,round,"effigyVoid",x,.766,.179,.116,.102,.056);
      belfryPart(staff,gem,"effigyVoid",-.079,.673,.163,.061,.092,.067);
      staffArm=staff;
      const tip=new T.Vector3(-.083,.836,.234);
      // The socket shares the elbow transform but is not part of the batch.
      staff.updateMatrix();
      tipLocal=tip.applyMatrix4(staff.matrix);
    }else{
      for(let i=0;i<3;i++)rootBranch(elbow,"effigyBurl",(i-1)*.063,-.305,.24,
        (i-1)*.085-.052,-.427,.292+i*.028,.064);
    }
    arm.remove(elbow);batch(arm);arm.add(elbow);batch(elbow);limbs.push({arm,elbow,s});
    if(staffArm)staffTip=group(elbow,tipLocal.x,tipLocal.y,tipLocal.z);
    const leg=group(a,s*.265,.72,-.09),foot=group(leg,s*.09,-.30,.09);
    rootBranch(leg,"effigyBurl",0,0,0,s*.09,-.30,.09,.275,.28);
    rootBranch(foot,"effigyBurl",0,0,0,-s*.035,-.345,.10,.245,.21);
    belfryPart(foot,villageOvoid,"effigyBurl",-s*.039,-.327,.195,.38,.18,.52);
    leg.remove(foot);batch(leg);leg.add(foot);batch(foot);legs.push({leg,foot,s});
  }
  // Split bark, not painted eyes: dark openings framed by carved oval rims.
  const face=group(chest,0,.84,.21);
  belfryPart(face,villageOvoid,"effigyBurl",0,.04,-.07,.945,1.05,.64);
  belfryPart(face,villageOvoid,"effigyOchre",0,.006,.136,.915,.885,.36);
  for(const s of [-1,1]){
    const x=s*.224,y=.125+s*.023;
    belfryPart(face,villageOvoid,"effigyVoid",x,y,.293,.276,.310,.107);
    const socket=belfryPart(face,villageSlit,"effigyOchre",x,y,.306,.351,.375,.145);
    socket.rotation.z=s*.189;
    rootBranch(face,"effigyBurl",s*.356,.219,.268,s*.310,.013,.323,.063,.050);
  }
  rootBranch(face,"effigyOchre",0,.203,.287,-.045,-.20,.341,.153,.197);
  for(let i=0;i<9;i++){
    const k=i-4,x=k*.052;
    const beard=belfryPart(face,villageQuill,i%3?"driedRush":"grinBone",x,.033,
      .366+.025*cos(k),.342,-(.56+.18*cos(k*.78)+.084*sin(i*3)),.42);
    beard.rotation.z=-k*.057;
  }
  for(let i=0;i<7;i++){
    const k=i-3;
    const quill=belfryPart(face,villageQuill,i%3?"driedRush":"grinBone",k*.058,.374,
      -.025-.022*abs(k),.61,.72-.071*abs(k)+.04*sin(i),.64);
    quill.rotation.set(-.29+.12*sin(i),0,-k*.238);
  }
  for(const s of [-1,1]){
    rootBranch(face,"pall",s*.39,.317,.14,s*.031,.371,.305,.078,.099);
    rootBranch(face,"effigyOchre",s*.399,.362,.12,s*.03,.422,.28,.067,.086);
  }
  belfryPart(face,villageSlit,"grinBone",.015,.399,.331,.253,.251,.105);
  belfryPart(face,gem,"pall",.015,.400,.357,.14,.133,.079);
  batch(face);batch(ribs);
  return {chest,ribs,limbs,legs,face,knot,staffTip};
}

// The Threadbound is an in-world reed effigy, animated by its own knots.
// Its warning and strike use the same fixed points on the home clearing.
function threadboundEffigy(a){
  const chest=group(a,0,.81,.04), ribs=group(chest), limbs=[], legs=[];
  belfryPart(ribs,needleColumn,"grain",0,.13,-.14,.20,.71,.18).rotation.x=.20;
  belfryPart(ribs,round,"peat",0,.23,.015,.69,.66,.46);
  belfryPart(ribs,needleColumn,"cooper",0,.40,.02,.78,.093,.65).rotation.z=pi/2;
  for(let i=0;i<5;i++){
    const s=i%2?1:-1;
    rootBranch(ribs,"grain",s*.24,.44-i*.062,.078,-s*.20,.33-i*.064,.243,.036,.044);
  }
  belfryPart(ribs,gem,"pall",0,.28,.249,.14,.19,.108).rotation.z=.34;
  const knot=mesh(ribs,gem,0x904537,.02,.29,.298,.092,.13,.06,false);
  knot.rotation.z=-.29;
  for(const s of [-1,1]){
    rootBranch(ribs,"grain",s*.26,.16,-.145,s*.47,.52,-.30,.075,.09);
    rootBranch(ribs,"cooper",s*.43,.48,-.29,s*.58,.75,-.44,.037);
    const arm=group(chest,s*.37,.40,-.075), elbow=group(arm,s*.39,-.35,.17);
    rootBranch(arm,"grain",0,0,0,s*.14,-.095,.055,.17,.19);
    rootBranch(arm,"cooper",s*.14,-.095,.055,s*.39,-.35,.17,.11,.14);
    rootBranch(elbow,"grain",0,0,0,-s*.07,-.29,.22,.11,.13);
    const wrist=belfryPart(elbow,needleColumn,"pall",-s*.048,-.22,.172,.143,.12,.17);
    wrist.rotation.x=-.58;wrist.rotation.z=s*.48;
    for(let i=0;i<3;i++)
      rootBranch(elbow,i===1?"pall":"grain",-s*.07,-.28,.22,(i-1)*.07-s*.05,-.42,.285+i*.039,.043);
    arm.remove(elbow);batch(arm);arm.add(elbow);batch(elbow);limbs.push({arm,elbow,s});
    const leg=group(a,s*.21,.80,-.09),foot=group(leg,s*.16,-.35,.085);
    rootBranch(leg,"grain",0,0,0,s*.16,-.35,.085,.19,.20);
    rootBranch(foot,"root",0,0,0,-s*.09,-.385,.12,.125,.15);
    belfryPart(foot,gem,"grain",-s*.085,-.37,.19,.21,.115,.39);
    belfryPart(foot,needleColumn,"pall",-s*.065,-.25,.085,.153,.079,.13).rotation.x=-.29;
    leg.remove(foot);batch(leg);leg.add(foot);batch(foot);legs.push({leg,foot,s});
  }
  const face=group(chest,0,.63,.156);
  belfryPart(face,round,"mireHide",0,0,0,.58,.52,.45);
  belfryPart(face,gem,"granite",0,-.015,.124,.52,.42,.22);
  for(const s of [-1,1]){
    belfryPart(face,gem,"forge",s*.112,.055,.225,.154,.064,.029).rotation.z=s*.18;
    mesh(face,gem,0xdfa270,s*.112,.052,.25,.051,.030,.037,false);
    rootBranch(face,"pall",s*.218,-.15,.095,s*.25,.154,.15,.035);
  }
  for(let i=0;i<3;i++)
    belfryPart(face,needleColumn,"pall",(i-1)*.063,-.098,.213,.027,.10,.031).rotation.z=(i-1)*.26;
  batch(face);batch(ribs);
  return {chest,ribs,limbs,legs,face,knot};
}
function spawnThreadbound(q, dx=0, dz=0) {
  const x=q.x+dx,z=q.z+dz,a=group(world,x,q.y,z),village=q.type==="jungle";
  a.name="The Threadbound";
  const {chest,ribs,limbs,legs,face,knot,staffTip}=village?jungleThreadboundModel(a):threadboundEffigy(a);
  const mark=village?null:group(world);
  const seam=mark?windMesh(mark,"lane",0xd27d67):null;
  const stakes=[];
  for(let i=0;mark && i<7;i++){
    const post=group(mark);
    const pin=belfryPart(post,needleColumn,"grain",0,.67,0,.18,1.34,.176);
    pin.rotation.set(.13*sin(i*2),0,.20*cos(i*4.3));
    belfryPart(post,cone,"pall",0,1.29,0,.20,.32,.19);
    belfryPart(post,needleColumn,"pall",0,.92,0,.23,.061,.22).rotation.z=.11;
    stakes.push(post);
  }
  if(mark)mark.visible=false;
  const frost=village?makeThreadFrost():null;
  if(frost){
    frost.flanks=[-1,1].map(side=>{
      const bolt=frost.bolt.clone();world.add(bolt);
      return {bolt,side,v:new T.Vector3(),end:new T.Vector3(),life:0};
    });
    jungle.chill.shots.push(frost,...frost.flanks);
  }
  const e={q,a,mark,hp:19,total:19,coins:75,flash:0,threadbound:{
    x,z,chest,face,ribs,limbs,legs,knot,seam,stakes,village,staffTip,frost,mode:"idle",t:.38,
    ax:0,az:1,len:0,spent:false,active:false,gait:0,
  }};
  enemies.push(e);
  return e;
}
function threadboundRecover(e, t=.91){
  e.threadbound.mode="rest";
  e.threadbound.t=t;
  if(e.mark)e.mark.visible=false;
  cancelThreadFrost(e);
}
function threadboundCast(e){
  const h=e.threadbound,b=e.a.position,q=e.q;
  const x=p.x+clamp(vx*.12,-.8,.8)-b.x,z=p.z+clamp(vz*.12,-.8,.8)-b.z,L=hypot(x,z);
  if(L<.1)return false;
  h.ax=x/L;h.az=z/L;h.len=0;
  let n=0;
  for(let j=0;j<h.stakes.length;j++){
    const s=.45+j*.86;
    if(!inside(q,b.x+h.ax*s,b.z+h.az*s,-.18))break;
    h.len=s;n++;
  }
  if(n<2 || L>h.len+.62)return false;
  h.count=n;h.mode="stitch";h.t=.60;h.spent=false;
  e.a.rotation.y=e.mark.rotation.y=Math.atan2(h.ax,h.az);
  e.mark.position.set(b.x,q.y+.075,b.z);
  h.seam.scale.set(.73,1,h.len+.38);h.seam.visible=true;
  for(let i=0;i<h.stakes.length;i++){
    const post=h.stakes[i];
    post.position.set(0,0,.45+i*.86);
    post.visible=false;
  }
  e.mark.visible=true;
  strikeSound("bone",.74,.22);
  tone(176,265,.23,"triangle",.09);
  return true;
}
const frostTell=.64,frostLock=.41,frostLinger=1.22,frostSpeed=25.8;
function makeThreadFrost(){
  const glint=group(world),bolt=group(world),aim=new T.Vector3(),tip=new T.Vector3();
  // Small icy needle, not a light source or another full-screen effect.
  mesh(glint,hoop,0x809d99,0,0,0,.68,.68,.31,false);
  mesh(glint,gem,0xc3dad4,0,0,0,.25,.34,.30,false);
  mesh(bolt,gem,0xc1dbce,0,0,.20,.205,.226,.59,false);
  mesh(bolt,gem,0x75988c,0,0,-.22,.274,.25,1.08,false);
  for(const s of [-1,1]){
    const f=mesh(bolt,gem,0x4c827f,s*.121,0,-.24,.050,.100,.69,false);
    f.rotation.y=s*.195;
  }
  batch(glint);batch(bolt);
  glint.visible=bolt.visible=false;
  return {glint,bolt,aim,tip,end:new T.Vector3(),v:new T.Vector3(),life:0,cool:0};
}
function makeJungleChill(){
  const crust=group(world);
  for(let i=0;i<7;i++){
    const a=pi*2*i/7;
    const edge=mesh(crust,gem,i%2?0xa2c9bc:0x638d87,
      .43*sin(a),.21+.068*sin(i*3),.43*cos(a),.17,.43+.25*cos(i*2.7)**2,.16,false);
    edge.rotation.set(.27*sin(a),a,-.27*cos(a));
  }
  const rings=mesh(crust,hoop,0x6a9590,0,.053,0,.81,.81,.17,false);
  rings.rotation.x=pi*.5;
  batch(crust);crust.visible=false;
  return {crust,time:0,lockout:0,shots:[]};
}
function clearJungleChill(crack=false){
  const chill=jungle?.chill;
  if(!chill?.time)return;
  chill.time=0;chill.crust.visible=false;
  if(crack){
    strikeSound("iron",1.58,.13);
    bossWake(p,"circle",0x91b3a9,.76);
  }
}
function frostFeet(){
  const c=jungle?.chill;
  if(!c || c.lockout>0 || sinking || dash>0 || immune>0)return false;
  c.time=frostLinger;
  c.lockout=1.64;
  c.crust.position.copy(p);
  c.crust.visible=true;
  vx*=.18;vz*=.18;boost=0;
  strikeSound("iron",1.31,.27);noiseSweep(1660,490,.19,.15);
  say("Frostbound · Jump or dash to break free");
  return true;
}
function frostFloorStep(j,dt){
  const c=j.chill;
  c.lockout=max(0,c.lockout-dt);
  if(c.time>0){
    c.crust.position.copy(p);
    c.crust.rotation.y+=dt*.42;
    c.crust.scale.setScalar(.81+.19*min(1,c.time/.19));
    if(c.time<=dt)clearJungleChill(true);
    else c.time-=dt;
  }
  for(const h of c.shots){
    if(h.life<=0)continue;
    const a=h.bolt,from=a.position,to=h.end.copy(from).addScaledVector(h.v,dt);
    const wall=stalkObstruction(from,to),
      hit=stalkBox(from,to,p.x,p.y+.13,p.z,.47,p.y+1.23,.47),t=min(hit,wall);
    if(t<=1){
      a.position.lerp(to,t);
      if(hit>=wall || !frostFeet())bossWake(a.position,"circle",0x91b3a9,.53);
      h.life=0;a.visible=false;
    }else{
      from.copy(to);h.life=max(0,h.life-dt);a.visible=h.life>0;
    }
  }
}
function cancelThreadFrost(e,shot=false){
  const h=e.threadbound.frost;
  if(!h)return;
  h.glint.visible=false;
  if(shot){h.life=0;h.bolt.visible=false;for(const v of h.flanks){v.life=0;v.bolt.visible=false;}}
}
function frostStaffTip(e){
  const h=e.threadbound, f=h.frost;
  return h.staffTip.getWorldPosition(f.tip);
}
function threadFrostCue(e){
  const h=e.threadbound,f=h.frost,b=e.a.position;
  if(!f || f.life>0 || f.cool>0)return false;
  f.aim.set(p.x,p.y+.61,p.z);
  e.a.rotation.y=Math.atan2(f.aim.x-b.x,f.aim.z-b.z);
  if(stalkObstruction(frostStaffTip(e),f.aim)<=1)return false;
  h.mode="frost";h.t=frostTell;
  f.glint.position.copy(f.tip);f.glint.visible=true;
  if(level===12)jungleCall("thread",.42,.79);
  else{strikeSound("bone",.85,.23);tone(402,650,.31,"sine",.11);}
  return true;
}
function threadFrostWind(e){
  const h=e.threadbound,f=h.frost,b=e.a.position;
  const charge=clamp(1-h.t/frostTell,0,1);
  // Aim for the opening beat, then let the player leave the line.
  if(h.t>frostLock)f.aim.set(p.x,p.y+.61,p.z);
  e.a.rotation.y=Math.atan2(f.aim.x-b.x,f.aim.z-b.z);
  frostStaffTip(e);
  f.glint.position.copy(f.tip);
  f.glint.rotation.z=charge*1.72;
  f.glint.scale.setScalar(.57+.73*charge);
  if(h.t>0)return;
  threadboundRecover(e,1.03);
  f.cool=1.78;
  if(gap(b)>12.5 || stalkObstruction(f.tip,f.aim)<=1)return;
  f.bolt.position.copy(f.tip);f.bolt.lookAt(f.aim);
  f.v.copy(f.aim).sub(f.tip).normalize().multiplyScalar(frostSpeed);
  f.life=1.06;f.bolt.visible=true;
  for(const v of f.flanks){
    v.life=f.life;
    v.v.copy(f.v).applyAxisAngle(upAxis97,v.side*.19);
    v.bolt.position.copy(f.tip);v.bolt.lookAt(v.end.copy(f.tip).add(v.v));v.bolt.visible=true;
  }
  strikeSound("iron",1.38,.22);noiseSweep(1560,660,.19,.16);
  const partner=h.partner;
  if(partner?.hp>0 && partner.folk.mode!=="recover"){
    partner.folk.pounceBeat=1.31;
    if(partner.folk.mode==="seek")partner.folk.t=min(partner.folk.t,.13);
  }
}
function partnerFrost(mage,biter){
  mage.threadbound.partner=biter;
  biter.folk.partner=mage;
  return mage;
}

const upAxis97=new T.Vector3(0,1,0);
const threadboundFoot={x:0,y:0,z:0};
function threadboundStep(e,dt){
  const h=e.threadbound,b=e.a.position,q=e.q,d=gap(b);
  if(hypot(p.x-h.x,p.z-h.z)>17 || abs(p.y-q.y)>8){
    cancelThreadFrost(e,true);
    if(h.active){
      b.set(h.x,q.y,h.z);h.mode="idle";h.t=.38;h.active=false;
      if(e.mark)e.mark.visible=false;
    }
    return;
  }
  h.active=true;h.t-=dt;
  if(h.frost)h.frost.cool=max(0,h.frost.cool-dt);
  const stitch=h.mode==="stitch",burst=h.mode==="burst",rest=h.mode==="rest",freezing=h.mode==="frost";
  const flex=freezing?smooth(clamp(1-h.t/frostTell,0,1)):
    stitch?smooth(clamp(1-h.t/.60,0,1)):burst?1:rest?-0.7:0;
  h.chest.rotation.x=.21-.49*flex+.035*sin(time*4.1);
  h.chest.position.y=.79+.08*flex+.024*sin(h.gait*2);
  h.face.rotation.x=h.village?-.024-.15*flex:-.24*flex;
  h.face.rotation.z=.08*sin(time*2.7+h.x);
  const knotScale=1+max(0,flex)*.33;
  h.knot.scale.set(.092*knotScale,.13*knotScale,.06*knotScale);
  for(const {arm,elbow,s} of h.limbs){
    const raise=freezing?(s<0?1.27:.66):1.10;
    arm.rotation.x=-.14-raise*max(0,flex)+s*.16*sin(h.gait);
    arm.rotation.z=-s*(.12+max(0,flex)*.39);
    elbow.rotation.x=-.48+.38*flex;
  }
  for(const {leg,foot,s} of h.legs){
    leg.rotation.x=s*.40*sin(h.gait)+rest*.17;
    foot.rotation.x=.16+max(0,-leg.rotation.x)*.66;
  }
  if(freezing){threadFrostWind(e);return;}
  if(stitch){
    if(h.seam.material.transparent)h.seam.material.opacity=.50+.45*max(0,flex);
    if(h.t<=0){
      h.mode="burst";h.t=.45;
      strikeSound("iron",.78,.26);noiseSweep(768,120,.27,.25);
    }
    return;
  }
  if(burst){
    const t=.45-h.t,px=p.x-b.x,pz=p.z-b.z;
    const along=px*h.ax+pz*h.az,side=abs(px*h.az-pz*h.ax);
    for(let i=0;i<h.count;i++){
      const post=h.stakes[i],age=t-.049*i;
      post.visible=age>=0 && age<.185;
      if(post.visible)post.scale.y=.25+.75*sin(pi*clamp(age/.185,0,1))**.45;
      if(!h.spent && post.visible && age>.019 && side<.71 &&
        abs(along-post.position.z)<.62 && p.y>q.y-.41 && p.y<q.y+1.15 && !sinking){
        h.spent=true;perfect();hurt(2);
      }
    }
    if(h.t<=0)threadboundRecover(e);
    return;
  }
  if(h.village && d<4.4 && abs(p.y-q.y)<2 && d>.01){
    const a=Math.atan2(b.x-p.x,b.z-p.z);
    for(let i=0;i<3;i++){
      const angle=a+(i===0?0:i===1?1.18:-1.18);
      const x=b.x+sin(angle)*dt*6.2,z=b.z+cos(angle)*dt*6.2;
      if(!inside(q,x,z,-.75))continue;
      threadboundFoot.x=x;threadboundFoot.y=q.y;threadboundFoot.z=z;
      if(!clearRay(b,threadboundFoot))continue;
      b.set(x,q.y,z);e.a.rotation.y=a+pi;h.gait+=dt*31;return;
    }
  }
  if(rest){
    if(h.t<=0){h.mode="idle";h.t=.29;}
    return;
  }
  const onFloor=inside(q,p.x,p.z,.10) && abs(p.y-q.y)<1.9;
  const yaw=Math.atan2(p.x-b.x,p.z-b.z);
  if(onFloor)
    e.a.rotation.y+=clamp(Math.atan2(sin(yaw-e.a.rotation.y),cos(yaw-e.a.rotation.y)),-dt*5.2,dt*5.2);
  if(h.t<=0 && onFloor && clearRay(b,p)){
    if(h.village ? (d>2.42 && d<10.0 && threadFrostCue(e)) : (d>.72 && d<6.45 && threadboundCast(e)))return;
  }
  // Jungle mages make space. The old Witchmire effigies still approach to place stakes.
  const pace=onFloor?(h.village?(d>8.2?2.70:d<3.6?-2.25:.84):(d>1.7?2.45:d<.82?-1.40:0)):0;
  if(pace){
    const angle=e.a.rotation.y+.78*sin(time*1.6+h.x);
    const x=clamp(b.x+sin(angle)*pace*dt,max(q.x-q.w*.5+.52,h.x-3.15),min(q.x+q.w*.5-.52,h.x+3.15));
    const z=clamp(b.z+cos(angle)*pace*dt,max(q.z-q.d*.5+.52,h.z-3.15),min(q.z+q.d*.5-.52,h.z+3.15));
    threadboundFoot.x=x;threadboundFoot.y=q.y;threadboundFoot.z=z;
    if(clearRay(b,threadboundFoot)){h.gait+=hypot(x-b.x,z-b.z)*5.8;b.set(x,q.y,z);}
  }
}
function buildRootSwamp(){
  const cfg=[
    // Landing and split. The west banks climb quickly; the east crossing
    // stays close enough to the poisoned water for the fish to matter.
    [0,0,0,12,12,"peat","Rootwash"],
    [0,.28,-11,11,8,"peat","The Forked Lantern"],
    [-8.1,.60,-17.5,6.8,5.6,"peat","Witchbank"],
    [-17,.95,-21,8.5,6.8,"peat","Sunk Graves"],
    [-23,1.35,-28.5,6.2,6,"boards","Gravewalk"],
    [-24,2.1,-37,8.8,8.4,"peat","The Hanging Cypress"],
    [-14,2.35,-42,8,7.8,"boards","Crooked Causeway"],
    [8.45,.47,-17.0,7.8,7,"boards","The Drowned Walk"],
    [18,.36,-21.5,6,6.4,"boards","Blackwater Pier"],
    [23,.58,-28.8,8.2,7,"peat","Fisher’s Island"],
    [20,.84,-38,6.1,8.4,"boards","Sinking Footbridge"],
    [12,1.32,-42,7.4,6.3,"boards","Reed Crossing"],
    [5,1.92,-43,6,7.4,"peat","Stone Teeth"],
    [-3,2.65,-44,12,9,"rune","The Witches’ Ring"],
    // Mid-basin loop: switch sides or detour to the drowned votive.
    [-12,1.15,-29,8.1,5.8,"boards","Tallow Bridge"],
    [-3,1.1,-28.5,6.6,6.6,"peat","Drowned Votive"],
    [6,.85,-27,8.8,5.6,"boards","Low Sluice"],
    [14,.48,-28.5,7,5.4,"boards","Drowned Toll"],
    // The routes split again: high tomb banks or the floodplain stairs.
    [-14,3,-50,7,5.4,"boards","Bone Ladder"],
    [-20,3.8,-58,7,9,"jungle","The Witch’s Grave"],
    [-18,3.4,-70,9.2,14.4,"jungle","North Gravebank"],
    [-8,4,-72,9,8,"boards","Pilgrim’s Span"],
    [7,2.4,-51,7.5,6.2,"boards","Mire Steps"],
    [16,2.65,-54.4,8.8,7,"jungle","Bent Willow"],
    [22,2.05,-62,8,7,"boards","Drowned Causeway"],
    [17,2.66,-69,7,7.8,"jungle","Candle Bog"],
    [10,3.55,-73,6,7,"boards","Last Crossing"],
    [1,5.64,-115.3,15.2,13.4,"jungle","The Wicker Gate"],
    [1,4.21,-78.4,14.6,12.8,"jungle","Fernbank"],
    [-3.6,4.72,-90.75,16.3,12.1,"jungle","The Stitchwood"],
    [-1.22,5.16,-102.9,16.5,12.1,"jungle","Knotroot Terrace"],
  ];
  const q=cfg.map(([x,y,z,...shape],i)=>swampShelf(x,y,i>=18?z-mireMazeShift:z,...shape));
  const maze=buildMireMaze(q[13]);
  const paths=[[0,1,2,3,4,5,6,13],[1,7,8,9,10,11,12,13],[3,14,15,16,17,9],[8,17],
    [18,19,20,21,28],[22,23,24,25,26,28],[28,29,30,27]];
  for(const path of paths)for(let i=1;i<path.length;i++)harborLink(q[path[i-1]],q[path[i]]);
  for(const end of [q[18],q[22]])harborLink(maze.threshold,end);
  for(const i of [1,13,28,27])q[i].save=true;
  pickup(q[15],"diamond",.84,-1.2);
  bell(q[19]);
  pickup(q[23],"heal",1.82,.5).reserveAtFull=true;
  pickup(q[28],"heal",4.4,3.4).reserveAtFull=true;
  mireCanopy([q[28],q[29],q[30],q[27]],maze.threshold);
  // One recurring mark links the dry bank to the older swamp without
  // turning maze branches into signposts.
  for(const side of [-1,1]){
    witchStitch(stat,q[13].x+side*2.18,q[13].y+.02,q[13].z-2.9,.87);
    witchStitch(stat,maze.threshold.x+side*2.75,maze.threshold.y+.02,maze.threshold.z+.95,1.24);
  }
  pickup(q[13],"heal",-2.47,-1.2).reserveAtFull=true;
  for(const i of [2,6,8,11,14,16,18,22,25])
    for(const k of [-1,1])pickup(q[i],"coin",.48*k,.91*k);
  place(0,0,1.9,3.7,"Rootwash · The catacombs empty into the mire.");
  place(0,.28,-11,2.85,"Follow the lanterns. Two ways across.");
  place(-3,2.65,-44,2.1,"The Witches’ Ring · The planks disappear into the fog.");
  for(const [x,z,sign,along,offset] of [[11.75,-19,1,false,.24],[23.25,-34,-1,false,2.45],
    [9.5,-27.8,1,true,1.52],[-21.45,-26.4,-1,false,3.34]])
    harborShark(x,z,sign,offset,along,4.55+offset*.19,swampWaterY);
  // A staggered tree line, far water visible between trunks. Avoid placing
  // any collision props outside the paths or enclosing the swamp in a rim.
  for(const side of [-1,1])for(let i=0;i<23;i++){
    const z=5-i*7.9+1.5*sin(i);
    // Keep peripheral willow fronds out of the close maze camera and
    // off the end platforms. Inside the maze, only authored trees grow.
    const clearance=z<-43 && z>-124 ? (side<0?14.5:9.6):0;
    const x=side*(32.7+clearance+6.85*sin(i*2.6)**2+2.35*sin(i*4.2));
    swampTree(x,swampWaterY+.16,z,.98+.74*sin(i*3.7+side)**2,i*1.24+side, i%4===0);
    if(i%2===0)swampTree(x+side*7.7,swampWaterY+.052,z-2.37,1.33+.32*cos(i),i*.88+side);
  }
  for(const [x,z,size,willow] of [[-8,3,1.18,1],[9,1,1.45,0],[-13,-11,1.24,0],[12,-5,1.24,0],
    [4,-18,1.35,1],[-4,-20,1.04,0],[-25.2,-17.2,1.19,1],[-28,-28,1.28,0],[30,-24,1.04,0],
    [28,-39,1.59,1],[-15,-34,1.44,1],[2,-35,1.3,1],[14,-35,1.32,0],[-29,-47,1.47,1],
    [0,-54,1.69,1],[-8,-58,1.38,1],[4,-61,1.24,0],[10,-64,1.54,0],[-29,-66,1.56,0],
    [26,-75,1.38,1],[-12,-82,1.66,1],[-6,-86,1.9,1],[9,-88,2.2,1],[19,-84,1.61,1]])
    swampTree(x,swampWaterY+.14,z<-48?z-mireMazeShift:z,size,abs(x*.64+z*.37),!!willow);
  for(let i=0;i<q.length;i++){
    const b=q[i];
    for(const side of [-1,1])swampRushes(b.x+side*(b.w*.49+.45),max(swampWaterY+.08,b.y-.75),
      b.z+sin(i*2.3+side)*b.d*.33,i*.51+side,i%4===0?1.26:.78);
    if([0,1,3,5,7,9,13,15,19,23,26,27].includes(i)){
      const a=group(stat,b.x+(i%2?-1:1)*b.w*.36,b.y,b.z+b.d*.23);
      cyl(a,0x444037,0,.59,0,.2,1.28);
      belfryPart(a,cube,"forge",0,1.14,0,.43,.20,.43);
      mesh(a,gem,i===13?0xc2deb1:0xe9b178,0,1.34,0,.25,.40,.25,false);
      lightPool(a.position.x,b.y+1.56,a.position.z,i===13?0x9cae79:0xe8a466,10,8.2,false);
    }
  }
  // Standing stones and half-buried witch marks point to the second fork.
  const split=q[1];
  for(const k of [-1,1]){
    const a=group(stat,k*3.35,split.y,split.z-.93),color=k<0?0xc2a275:0xa8bc8a;
    rootBranch(a,"root",-k*.15,-.12,.13,0,1.56,0,.19,.23);
    belfryPart(a,cube,"cooper",k*.17,1.15,.048,1.02,.37,.14).rotation.z=k*.13;
    for(const dy of [-1,1])box(a,color,k*.32,1.16+dy*.071,.136,.3,.045,.02,false)
      .rotation.z=-k*dy*.64;
    lightPool(a.position.x,split.y+1.85,a.position.z,color,8,7.3,false);
    for(let i=0;i<3;i++){
      const mark=belfryPart(a,cube,"verde",k*(.21+.53*i),.012,.12-.68*i,.87,.04,.16);
      mark.rotation.y=-k*.56;
    }
  }
  const ring=q[13];
  for(let i=0;i<6;i++){
    const a=group(stat,ring.x+cos(i*pi/3)*4.2,ring.y,ring.z+sin(i*pi/3)*3.47);
    a.rotation.y=-i*pi/3;
    belfryPart(a,needleColumn,"peat",0,.89,0,.36,1.79+.41*sin(i*2),.48).rotation.z=.15*cos(i);
    box(a,0xb5b98b,0,1.27,.26,.045,.36,.031,false).rotation.z=.37;
    box(a,0xb5b98b,0,1.27,.28,.21,.046,.026,false);
  }
  for(let i=0;i<20;i++){
    const x=q[27].x+sin(i*2.35)*(3.92+.19*cos(i)),z=q[27].z+.5+cos(i*2.35)*4.1;
    belfryPart(stat,round,"peat",x,q[27].y+.05,z,.46,.18,.77).rotation.y=i*.63;
  }
  const gate=q[27],wicker=group(stat,gate.x,gate.y,gate.z-2.62);
  for(const k of [-1,1]){
    for(let i=0;i<3;i++){
      const d=(i-.9)*.34;
      rootBranch(wicker,"root",k*(3.51+d),-.26,.35+i*.21,k*(2.94+d),2.72+i*.26,-.33,.24,.31);
      rootBranch(wicker,"root",k*(2.94+d),2.69+i*.26,-.33,k*(1.62+d),4.96+i*.12,-.62,.21,.23);
      rootBranch(wicker,"root",k*(1.62+d),4.94+i*.12,-.62,k*.12,5.88-d,-.71,.19,.19);
    }
    const leaf=belfryPart(wicker,rootLeaf,"vineLeaf",k*2.92,3.8,-.25,1.1,.9,2.57);
    leaf.rotation.set(-1.31,k*.5,k*.15,"YXZ");
  }
  rootSwamp={landing:q[0],split:q[1],ring:q[13],goal:q[27],paths,q,maze};
  buildMireHunters(rootSwamp);
  for(const [i,x,z] of [[19,1.67,-1.7],[29,2.1,-1.35],[30,-3.65,-2.14]])spawnThreadbound(q[i],x,z);
  return rootSwamp;
}
function buildRootfall(end){
  const start=platform(0,rootTop,rootLip+4.4,11.4,8.8,"stone",pallidStone);
  start.vineLaunch=0;
  const perches=[[165,"Rootheart"],[531,"Bellroot"],[708,"The Chain Gallery"],[1059,"The Coil Gate"],
    [1369,"Breakwater"],[1613,"Drowned Steps"],[1835,"Dryroot"],[1996,"The Last Perch"]].map(([s,name])=>{
    const f=rootFrame(s-2.85,{});
    const q=platform(f.x,f.y,f.z,7.8,6.4,"stone",nightstone);
    q.a.clear();q.vineLaunch=s;q.vineName=name;q.save=true;
    const cradle=group(stat,f.x,f.y,f.z);
    cradle.rotation.y=Math.atan2(-f.tx,-f.tz);
    for(const k of [-1,1]){
      belfryPart(cradle,cube,"granite",k*3.25,-.32,0,1.16,.64,5.8);
      rootBranch(cradle,"root",k*4.85,-3.9,.76,k*3.26,-.32,-.57,.82,1.03);
      lamp(cradle,k*3.71,-.86);
    }
    return q;
  });
  const r=rootfall={start,rest:perches[0],perches,end,ride:false,fall:0,s:0,lane:0,drift:0,hop:0,up:0,
    speed:14,leaps:0,flipTime:0,next:0,rewarded:new Set(),hazards:[],blades:[],sharks:[],trail:[]};
  const stops=[start,...perches,end];
  for(let i=0;i<stops.length-1;i++)stops[i].links=[stops[i+1]];
  for(let s=0;s<rootRun;){
    const gap=rootGaps.find(([a,b])=>s>=a-.0001 && s<b);
    if(gap){s=gap[1];continue;}
    const cut=rootGaps.find(([a])=>a>s+.0001)?.[0]??rootRun;
    const hi=min(s+24,cut,rootRun);
    rootBark(s,hi);
    for(const side of [-1,1]){
      const n=Math.ceil((hi-s)/2.75);
      for(let j=0;j<n;j++){
        const a=s+(hi-s)*j/n,b=s+(hi-s)*(j+1)/n;
        const edge=k=>side*(2.67+.26*sin(k*.52+side)+.105*sin(k*.113));
        const sag=k=>rootY(k)-.34+.20*sin(k*.52+side)+.13*sin(k*.92+side);
        const fa=rootFrame(a,rootFrameA),fb=rootFrame(b,rootFrameB),ea=edge(a),eb=edge(b);
        rootBranch(stat,"vineBark",fa.x+ea*fa.rx,sag(a)+ea*fa.bank,fa.z+ea*fa.rz,
          fb.x+eb*fb.rx,sag(b)+eb*fb.bank,fb.z+eb*fb.rz,.34,.47);
      }
    }
    s=hi;
  }
  // Overgrown stone threshold behind the spawn, so the first look is across
  // a clear launch lip. The same trail chevrons later mark every jump.
  const gate=group(stat,0,rootTop,rootLip+7.82);
  arch(gate,0,0,0,4.7,4.25);
  const lip=group(stat,0,rootTop,rootLip+.63);
  for(const side of [-1,1]){
    rootBranch(lip,"vineBark",side*5.25,-.53,4.12,side*3.25,.25,-.93,1.14,.91);
    rootBranch(lip,"vineBark",side*3.25,.25,-.93,side*2.73,-.18,-4.7,.67,.65);
    rootSprig(5.5,side,1.24);
    belfryPart(lip,needleColumn,"granite",side*4.08,.57,.35,.76,1.67,.76);
    const wick=group(lip,side*4.08,1.38,.35);
    lamp(wick,0,0);
    lightPool(side*3.42,rootTop+2.55,rootLip+.92,0xffcd86,10,9.3,false);
    for(let k=0;k<4;k++)
      belfryPart(lip,cube,"verde",side*2.13,.027,k*.84,.15,.058,.52);
  }
  for(const s of [-1.6,3.5,7.2,11])rootChevrons(s,[-.85,.85],.54,0xb7bd84);
  for(const s of [33.5,40.5])rootChevrons(s,[1.33],.60,0xb7bd84);
  for(const s of [69,104,121,247]){
    const f=rootFrame(s,rootFrameA);
    lightPool(f.x,f.y+3.1,f.z,0xccbe80,7.9,13,false);
  }
  // Lianas peel away from the living route and taper into the drop. Keep
  // these off the silhouette of the runway rather than fencing it in.
  for(let s=19,i=0;s<rootRun-9;s+=16.3,i++){
    const x=rootX(s),y=rootY(s),z=rootZ(s), side=i%2?1:-1;
    const spread=4.8+.84*sin(i*7), sway=sin(i*4.8);
    if(!rootGap(s+1.8) && !rootGap(s-1.6)){
      const a=rootPlace(s,side*2.35,-.32);
      const points=[[0,-.2,1.1],[side*1.1,-.28,-.05],[side*2.35,-.67,-1.34],
        [side*(spread-1.31),-2.02,-.58+sway],[side*(spread-.77),-4.1,1.33+sway],
        [side*(spread-1.39),-6.82,2.1]];
      for(let j=1;j<points.length;j++)
        rootBranch(a,"vineBark",...points[j-1],...points[j],.84-j*.13,.68-j*.095);
      const vine=belfryPart(a,rootLeaf,"vineLeaf",side*1.0,-.30,-.04,1.72,1.1,2.08);
      vine.rotation.set(-.42,-side*.97,side*.19);
      belfryPart(a,rootLeaf,"vineLeaf",side*2.39,-.74,-1.25,1.27,1.0,1.7)
        .rotation.set(-.47,-side*1.22,-side*.22);
      rootSprig(s,-side,s<165?1.31:.93+.19*sway);
      if(i%3===0){
        rootBranch(a,"root",side*2.35,-.67,-1.34,side*2.73,-1.92,-1.31,.105,.12);
        belfryPart(a,gem,"pall",side*2.73,-1.93,-1.31,.41,.62,.44);
        mesh(a,gem,0xbd8b52,side*2.73,-1.95,-.99,.16,.29,.12,false);
      }
    }
    if(s>165 && i%5===1){
      const vault=arch(stat,x,y-1.42,z+5.9,6.35,7.8);
      vault.rotation.z=side*.095;
    }
    const f=rootFrame(s,rootFrameA),studs=group(stat,x,y,z);
    studs.rotation.y=Math.atan2(-f.tx,-f.tz);studs.rotation.z=f.bank;
    for(const k of [-1,1])for(let n=0;n<3;n++){
      const a=mesh(studs,gem,n===1?0xc0ad68:0x77734e,
        k*(2.33+.13*sin(i+n)),-.061,n*.24,.14,.085,.23,false);
      a.rotation.y=i*.72+n;
    }
  }
  for(const k of rootLoops){
    const x=rootX(k.from)+k.side*k.r,z=rootZ(k.from)-k.advance*.5,y=rootY(k.from);
    const tower=group(stat,x,y-19,z);
    for(let i=0;i<7;i++){
      const a=belfryPart(tower,needleColumn,"granite",.38*sin(i*7),i*5.7-17,.32*cos(i*4),
        13.3+i*.63,5.88,12.9+i*.65);
      a.rotation.y=i*.38;
    }
    for(const side of [-1,1])for(let i=0;i<3;i++)
      rootBranch(tower,"root",side*6.32,-4.7+i*8.6,2.4,side*13.4,2.8+i*8.6,-6.8,1.10,1.78);
    for(const phase of [.14,.39,.66,.88]){
      const f=rootFrame(k.from+k.len*phase,{});
      lightPool(f.x-f.rx*k.side*2.7,f.y+2.25,f.z-f.rz*k.side*2.7,
        k.side>0?0xc39465:0x9ea78f,9.3,11.8,false);
      const lantern=group(stat,f.x-f.rx*k.side*3.1,f.y,f.z-f.rz*k.side*3.1);
      lantern.rotation.y=Math.atan2(-f.tx,-f.tz);
      lamp(lantern,0,0);
    }
  }
  const spillLip=rootPlace(rootDropIn-2.65);
  spillLip.name="The Spill Lip";
  for(const side of [-1,1]){
    rootBranch(spillLip,"vineBark",side*4.4,-3.3,1.2,side*3.0,.07,-.63,.65,.95);
    rootBranch(spillLip,"vineBark",side*3.0,.07,-.63,side*3.55,1.75,-1.02,.37,.65);
    belfryPart(spillLip,rootLeaf,"vineLeaf",side*3.55,1.75,-1.02,1.62,1.6,2.2)
      .rotation.set(-.35,side*1.12,-side*.27);
    mesh(spillLip,gem,0xd7b282,side*2.61,.64,-.10,.27,.39,.19,false);
  }
  for(const [a,b] of rootGaps){
    // Raw, fibrous ends at both lips. Floor arrows are aligned to the
    // tangent/bank, including at the later twists.
    for(const [s,sign] of [[a,1],[b,-1]])for(const side of [-1,1]){
      const lip=rootPlace(s,0,-.19);
      for(let k=0;k<4;k++){
        const d=1.12+k*.43;
        rootBranch(lip,"vineBark",side*d,-.08+.08*sin(k*2),sign*.66,
          side*(d+.19),-.50-.20*cos(k*2.7),-sign*(.62+.31*sin(k*1.7)),.16+.04*k,.21);
      }
    }
    lightPool(rootX(a-2.7),rootY(a-2.7)+2.25,rootZ(a-2.7),0xffbf79,a<310?9.8:7.2,a<310?13.5:10.6,false);
    for(const d of [10.8,7.45,3.8])rootChevrons(a-d,[-1.27,1.27],.78);
  }
  for(const [s,x] of [[46,-1.64],[113,1.67],[181,-1.67],[199,1.62],[232,1.48],
    [273,1.52],[314,-1.48],[329,.06],
    [353,1.47],[405,-1.37],[455,.0],[482,1.65],[515,-1.62],[553,1.45],[610,-1.52],[658,1.54],[695,-1.51],
    [743,-1.65],[789,1.42],[829,0],[852,-1.44],[897,1.59],[969,-1.61],[1004,0],[1033,1.57],
    [1080,-1.64],[1119,.1],[1158,1.57],[1184,-1.6],[1201,1.48],[1224,0],[1290,-1.6],
    [1322,1.45],[1382,-1.55],[1438,1.53],[1492,-1.55],[1558,-1.63],[1640,1.56],[1780,.2],
    [1831,-1.45],[1860,.1],[1922,1.49],[1944,-1.38],[2009,1.40],[2040,-1.61],[2083,.1]])
    rootThorns(r,s,x,"thorns");
  for(const s of [135,196,240,345,360,470,545,623,727,805,880,982,1074,1136,1206,1276,1414,1845,1934,1983,2032])
    rootThorns(r,s,0,[360,805,1206,1845].includes(s)?"crescent":"sweep");
  r.hazards.sort((a,b)=>a.s-b.s);
  for(const [s,side] of [[254,-1.06],[390,-.25],[635,.39],[812,-.4],[835,.4],[908,0],[999,-.36],[1038,.44],
    [1283,.0],[1304,-.54],[1314,.31],[1426,.40],[1820,-.38],[1869,.1],[1950,.45],[1979,-.35],[2018,0],[2089,.29]])
    rootBlade(r,s,side);
  buildRootfallFlood(r);
  buildRootfallTrails(r);
  const exit=group(stat,0,0,3.2);
  for(const side of [-1,1]){
    rootBranch(exit,"root",side*4.88,-1.4,1.8,side*3.8,2.2,.65,.69,.63);
    rootBranch(exit,"root",side*3.8,2.2,.65,side*2.1,3.1,.37,.45,.52);
  }
  for(const side of [-1,1]){
    lamp(exit,side*3.97,.2);
    pickup(end,"heal",side*2.35,1.15).reserveAtFull=true;
  }
  return start;
}
function beginRootfall(r,s){
  resetRootfallTrails(r,s);
  r.ride=true;r.s=s;r.lane=clamp(p.x-rootX(s),-2.52,2.52);
  r.drift=r.hop=r.up=r.leaps=r.flipTime=r.carve=r.lean=r.rideSettle=r.launchAge=0;r.drop=false;r.speed=s===0?11.8:13.8;
  rootResetFlip();
  hero.a.position.set(0,0,0);
  const next=r.perches.findIndex(q=>q.vineLaunch>s+.02);
  r.next=next<0?r.perches.length:next;
  for(const h of r.hazards)if(h.s>=s)h.hit=false;
  for(const h of r.blades)if(h.s>=s)h.hit=false;
  for(const h of r.sharks)if(h.s>=s-1.8){h.elapsed=-1;h.frame.active=false;}
  floor=null;pending=focus=null;attack=heavyQueue=attackQueue=plunge=dash=roll=0;
  arc.visible=false;for(const edge of trail)edge.visible=false;
  shadow.visible=false;noiseSweep(260,112,.51,.23);
}
const rootSwingLength=3.18;
function rootSwingCue(h,t,s,speed){
  return rootHazardLane(h,t+clamp((h.s-s)/max(8,speed),0,1.38));
}
function rootHazardLane(h,t){
  return h.kind==="crescent" ? belfryBladeRadius*sin(belfrySwing(h.swing,t))
    : h.kind==="sweep" ? 1.94*sin(t*2.3+h.s*.39) : h.lane;
}
function rootSwingHits(h,t,lane,hop){
  if(h.kind!=="crescent")
    return abs(lane-rootHazardLane(h,t))<=(h.swing?.74:.93) && hop<=(h.swing?2.36:.89);
  const a=belfrySwing(h.swing,t),c=cos(a),s=sin(a),y=hop+.74-h.swing.pivot;
  const u=lane*c+y*s,v=belfryBladeRadius-lane*s+y*c;
  return abs(u)<1.10 && v>-.68 && v<.59;
}
const rootFloodY=2.3;
// A shark is pulled forward by approach, not the global clock. After the launch
// commits, the breach runs on real time and will miss a rider who changes pace.
function rootFloodPhase(h,t,out={}) {
  const u=clamp(t/.78,0,1), cross=2*u-1;
  out.phase=t; out.u=u;
  out.warning=t<0; out.active=t>=0&&u>.105&&u<.895;
  const lateral=h.sign*cross*6.8, forward=(.5-u)*1.6;
  out.x=h.x+h.rx*lateral+h.tx*forward;
  out.y=rootFloodY-.44+(max(h.y+1.05,rootFloodY+2.6)-rootFloodY+.44)*sin(pi*u);
  out.z=h.z+h.rz*lateral+h.tz*forward;
  return out;
}
function buildRootfallFlood(r) {
  r.floodTime=0; r.sharks=[];
  const water=group(stat);
  const first=1438,last=1829,waterTile=surfaceMaterial(pits[3]);
  // Existing low-res water swatch, tiled in culled groups. The pool begins
  // under the drop rather than popping up as a rectangle beyond the rim.
  for(let s=first,i=0;s<last;s+=9,i++){
    const x=rootX(s),z=rootZ(s)-4.5;
    const edge=3+(sin(i*.28)>.3?1:0);
    for(let j=-edge;j<=edge;j++){
      const a=new T.Mesh(poolPlane,waterTile);
      a.position.set(x+j*8,rootFloodY,z);
      a.scale.set(8,1,9.012);
      a.rotation.y=(i+j)%2*pi;
      water.add(a);
    }
  }
  // Long cold seams, broken pale scum; flattened scenery, never registered as support.
  for(let i=0;i<66;i++){
    const s=1449+(i+.5)*(363/66), x=rootX(s), z=rootZ(s);
    for(let j=0;j<2;j++){
      const side=j?1:-1, k=(i*41+j*7)%29, vx=x+side*(4.4+k*.53);
      box(water,i%7===0?0x739185:i%3===0?0x456964:0x344c50,vx,rootFloodY+.008,z,1.9+(k%7)*.64,.018,.036+(k%5)*.041).rotation.y=(k%5-2)*.10;
    }
  }
  // Broken masonry frames the shallows without hiding the crossings.
  for(const [s,side,n] of [[1477,1,3],[1508,-1,3],[1570,1,5],[1667,-1,4],[1746,1,4],[1796,-1,5]]){
    const f=rootFrame(s,{}),g=group(stat,f.x+side*11.4,f.y-3.1,f.z);
    g.rotation.y=side*.49;
    for(let i=0;i<n;i++){
      const pier=belfryPart(g,needleColumn,i%2?"granite":"verde",side*(i*1.76-.95),.11+i*.32,-i*1.63,
        1.66+.23*sin(i*8+s),3.7+.86*sin(i*4+s),1.98);
      pier.rotation.set(.16*cos(i),i*.4,-.17*side);
      if(i%2===0)rootBranch(g,"vineBark",side*(i*1.59+.40),-.43,-i*1.64,
        side*(i*1.7+.88),2.6,-i*1.66-.72,.37,.45);
      }
    belfryPart(g,hoop,"verde",side*.29,2.14,-.27,1.88,1.88,.75).rotation.y=side*.53;
  }
  for(const [s,sign,lead] of [[1529,1,.54],[1584,-1,.552],[1643,1,.536],[1704,-1,.562],[1770,1,.54]]){
    const station=rootFrame(s,{}),{x,y,z,rx,rz,tx,tz}=station, a=group(world,x,rootFloodY,z), body=group(a);
    ball(body,0x26373c,0,0,0,1.15,.78,2.88);
    mesh(body,gem,0x425658,0,.12,.87,.99,.61,1.44);
    mesh(body,gem,0x918b73,0,-.30,1.05,.86,.28,1.05);
    box(body,0x1e1116,0,-.13,1.21,.83,.19,.63);
    tip(body,0x536e6c,0,.53,-.29,.28,1.21,.94).rotation.x=-.44;
    tip(body,0x354549,0,.24,-1.76,.18,1.41,.78).rotation.x=.48;
    tip(body,0x354549,0,-.34,-1.67,.18,.90,.51).rotation.x=2.60;
    for(const s of [-1,1]) {
      mesh(body,gem,0xb88a59,s*.43,.18,1.34,.19,.12,.17,false);
      tip(body,0x3e5153,s*.67,-.10,-.03,.28,1.01,.80).rotation.z=-s*1.2;
      for(let i=0;i<3;i++) {
        box(body,0x252327,s*(.37+i*.028),.02,.70-i*.15,.049,.35,.069).rotation.x=.42;
        mesh(body,cone,0xa99f8b,s*(.09+i*.106),-.25,1.41-i*.055,.087,.19,.091,false).rotation.z=pi;
      }
    }
    batch(body);

    body.scale.set(1.34,1.34,1.34);
    const wake=group(world,x-rx*sign*6.8,rootFloodY+.048,z-rz*sign*6.8);
    wake.rotation.y=Math.atan2(-rz,rx);
    // An arrowhead at water level and concentric breaking foam, facing across the vine.
    for(const [size,col] of [[2.55,0xd3ddd0],[4.05,0x668981]])
      mesh(wake,hoop,col,0,0,0,size,size,.12,false).rotation.x=pi/2;
    for(const side of [-1,1]){
      box(wake,0xe5e8ce,-sign*.62,.018,side*.38,1.71,.031,.087,false).rotation.y=-sign*side*.48;
      box(wake,0x9cae9c,-sign*1.64,.018,side*.86,1.63,.024,.054,false).rotation.y=-sign*side*.45;
    }
    batch(wake);
    const splash=group(wake);
    for(let i=0;i<5;i++){
      const th=i*2.39;
      const flake=mesh(splash,gem,i%2?0xa9c8b7:0xd9e1d0,cos(th)*(1.23+i*.20),.22,.93*sin(th),
        .19,.51+.37*sin(i*3),.15,false);
      flake.rotation.set(.3*sin(th),th,.36*cos(th));
    }
    const at=s-1.8,f=rootFrame(at,{}),cue=group(world,f.x,f.y+.13,f.z);
    cue.rotation.y=Math.atan2(-f.tx,-f.tz);cue.rotation.z=f.bank;
    for(const side of [-1,1]){
      const line=box(cue,0xdbdcc1,-sign*1.36,.02,side*.36,1.64,.072,.16,false);
      line.rotation.y=sign*side*.54;
    }
    const h={s,x,y,z,rx,rz,tx,tz,sign,lead,a,body,wake,splash,cue,radius:1.28,frame:{cycle:0,active:false},elapsed:-1};
    a.visible=wake.visible=cue.visible=false;r.sharks.push(h);
  }
  rootFloodStep(r,0);
}
function rootFloodStep(r,dt) {
  r.floodTime+=dt;
  for(const h of r.sharks){
    const dist=h.s-r.s, f=h.frame;
    const near=r.ride && dist>-13 && dist<max(39,r.speed*1.65);
    const x=f.x,y=f.y,z=f.z;
    if(h.elapsed<0 && near && dist>=-1.8 && dist<=max(4.0,r.speed*h.lead)){
      h.elapsed=0;f.cycle++;noiseSweep(1160,144,.36,.19);
    }else if(h.elapsed>=0) h.elapsed+=dt;
    rootFloodPhase(h,h.elapsed,f);
    f.prevX=x??f.x; f.prevY=y??f.y; f.prevZ=z??f.z;
    f.active=f.active&&near;
    h.a.visible=near && f.u>.027&&f.u<.973;
    h.wake.visible=near && h.elapsed<1.01;
    h.cue.visible=near && f.warning;
    if(!near)continue;
    h.a.position.set(f.x,f.y,f.z);
    const yaw=Math.atan2(h.rx*h.sign*13.6-h.tx*1.6,h.rz*h.sign*13.6-h.tz*1.6);
    h.a.rotation.y=yaw;
    h.body.rotation.x=Math.atan2(-pi*(max(h.y+1.05,rootFloodY+2.6)-rootFloodY+.44)*cos(pi*f.u),13.7);
    const warn=1-clamp(dist/max(39,r.speed*1.65),0,1);
    const pulse=.5+.5*sin(r.floodTime*(9+8*warn));
    const swell=f.warning?(.86+.42*warn+.15*pulse):1.24;
    h.wake.scale.set(swell,1,swell);
    h.splash.visible=f.u>.035 && f.u<.93;
    h.splash.scale.setScalar(.52+.70*sin(pi*f.u));
    h.cue.scale.set(.92+.20*pulse,1,1);
    const edge=-h.sign*(7.4-1.1*warn);
    h.wake.position.x=f.warning?h.x+h.rx*edge:f.x-h.rx*h.sign*.46;
    h.wake.position.z=f.warning?h.z+h.rz*edge:f.z-h.rz*h.sign*.46;
  }
}

// Rootfall uses these bind-space landmarks of the packed hero (right/left
// arm and leg cuff centres). Bake weight-shift and jump poses
// once, then use the same compact skinning path in Canvas and WebGL.
let rootRidePoses;
const rootRideMix=new Float32Array(sampleWidth);
function bakeRootRide(){
  const V=(x,y,z)=>new T.Vector3(x,y,z), X=V(1,0,0),Z=V(0,0,1);
  const bind=[
    V(0,0,0),V(0,.914,0),V(0,.9966,0),V(0,1.3772,0),
    V(.1611,1.5134,0),V(.3447,1.5134,-.0112),V(.542,1.5134,0),V(.5981,1.5134,0),V(.65,1.5134,0),
    V(-.1611,1.5134,0),V(-.3447,1.5134,-.0112),V(-.542,1.5134,0),V(-.5981,1.5134,0),V(-.65,1.5134,0),
    V(0,1.66,0),
    ...[1,-1].flatMap(h=>[V(.1299*h,.9139,0),V(.1299*h,.5145,.0064),V(.1299*h,.2556,-.0151),V(.1299*h,.0457,.0781)]),
  ];
  const rotate=(pitch,yaw,roll)=>new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,"YXZ"));
  const shifted=(a,b,q,at)=>b.clone().sub(a).applyQuaternion(q).add(at);
  // Ordered right/left ankle targets and elbow/wrist directions. The free
  // arm leads the hop; the sword hand sweeps back, then settles by the hip.
  const airShapes={
    push:[.94,.18,.27, [[.23,.33,.32],[-.25,.13,-.30]],[[.08,.12,.19],[.04,.16,.13]],[[-.13,-.11,-.16],[-.07,-.12,-.15]]],
    rise:[.83,.08,.42, [[.22,.58,.41],[-.24,.32,-.33]],[[.15,.10,.15],[.07,.15,.13]],[[-.12,-.08,-.17],[-.05,-.14,-.15]]],
    reach:[.88,.02,.28,[[.25,.30,.27],[-.33,.23,-.16]],[[.17,-.04,.13],[.10,-.15,.10]],[[-.15,-.09,-.13],[-.10,-.15,-.07]]],
    curl:[.84,.53,.06, [[.17,.54,.27],[-.19,.51,.19]],[[.10,-.16,.11],[.02,-.16,.13]],[[-.08,-.17,.10],[-.03,-.20,.06]]],
    catch:[.63,.32,.49,[[.32,.24,.25],[-.34,.24,-.25]],[[.15,-.03,.15],[.12,.01,.17]],[[-.12,-.15,-.12],[-.08,-.17,-.12]]],
  };
  function poseRide(carve,pace,name){
    const sample=new Float32Array(sampleWidth),m=new T.Matrix4(),q=new T.Quaternion();
    const tuck=max(0,pace),brake=max(0,-pace),shape=airShapes[name];
    function write(i,center,rotation){
      const offset=center.clone().sub(bind[i].clone().applyQuaternion(rotation));
      m.makeRotationFromQuaternion(rotation).setPosition(offset);
      const e=m.elements;
      [0,4,8,12,1,5,9,13,2,6,10,14].forEach((j,k)=>sample[i*12+k]=e[j]);
    }
    function aimed(i,next,a,b){
      q.setFromUnitVectors(bind[next].clone().sub(bind[i]).normalize(),b.clone().sub(a).normalize());
      write(i,a,q);
      return q;
    }
    const pelvis=V(.159*carve,shape?shape[0]:.747-.108*tuck+.081*brake,shape?-.025:-.078+.139*tuck-.115*brake);
    const hips=rotate(.02+.14*tuck-.105*brake,shape?shape[2]:.51-.18*carve,-.18*carve);
    const rib=rotate(shape?shape[1]:.36+.24*tuck-.36*brake,-.30+.20*carve,-.18*carve);
    const spine=shifted(bind[1],bind[2],hips,pelvis);
    const chest=shifted(bind[2],bind[3],rib,spine);
    const neck=shifted(bind[3],bind[14],rib,chest);
    write(0,V(0,-.015,0),rotate(0,0,0));write(1,pelvis,hips);
    write(2,spine,rib);write(3,chest,rib);write(14,neck,rotate(.066+.11*tuck-.08*brake,.12*carve,-.09*carve));
    for(const side of [1,-1]){
      const arm=side>0?4:9,leg=side>0?15:19;
      const shoulder=shifted(bind[3],bind[arm],rib,chest);
      // Leading empty hand is open for balance. Sword arm hangs low behind
      // the trailing hip; shoulders counter-rotate against the boardless stance.
      const k=side>0?0:1;
      const armLink=shape?V(...shape[4][k]).normalize().multiplyScalar(.184):
        V(side*(side>0?.158:.106),side>0?-.086:-.126,side>0?.084+.065*brake:-.104-.060*tuck);
      const handLink=shape?V(...shape[5][k]).normalize().multiplyScalar(.198):
        V(side*.058,-.144+.067*brake,side>0?.148-.06*tuck:-.105-.044*brake);
      const el=shoulder.clone().add(armLink), wrist=el.clone().add(handLink);
      const hand=aimed(arm+1,arm+2,el,wrist).clone();
      aimed(arm,arm+1,shoulder,el);
      write(arm+2,wrist,hand);
      for(let j=arm+3;j<=arm+4;j++)write(j,shifted(bind[arm+2],bind[j],hand,wrist),hand);
      if(side<0)wrist.clone().add(V(-.033,-.027,-.02)).toArray(sample,276);
      else wrist.clone().add(V(.03,-.025,.028)).toArray(sample,285);

      const hip=shifted(bind[1],bind[leg],hips,pelvis);
      const ankle=shape?V(...shape[3][k]):V(side*(.338+.044*brake),.24,side*(.252+.072*brake));
      // Two finite-length links keep the stance low without stretched limbs.
      const ray=ankle.clone().sub(hip),d=clamp(ray.length(),.15,.653);
      ray.normalize();
      ankle.copy(hip).addScaledVector(ray,d);
      const a=.3994,b=.2598,along=(a*a-b*b+d*d)/(2*d);
      const bend=Z.clone().addScaledVector(X,.48*side).addScaledVector(ray,-ray.dot(V(.48*side,0,1))).normalize();
      const knee=hip.clone().addScaledVector(ray,along).addScaledVector(bend,Math.sqrt(max(0,a*a-along*along)));
      aimed(leg,leg+1,hip,knee);aimed(leg+1,leg+2,knee,ankle);
      const boot=rotate(shape?(name==="curl"?-.18:name==="push"?.37:name==="reach"?.12:.08):.035*side,
        (shape ? .21 : .35)*side+.10*brake,-.05*carve);
      write(leg+2,ankle,boot);write(leg+3,shifted(bind[leg+2],bind[leg+3],boot,ankle),boot);
    }
    chest.toArray(sample,279);neck.toArray(sample,282);
    return sample;
  }
  return {ground:[-1,0,1].flatMap(lean=>[-1,0,1].map(pace=>poseRide(lean,pace))),
    push:poseRide(.06,.22,"push"),rise:poseRide(.13,.25,"rise"),reach:poseRide(.04,.04,"reach"),
    curl:poseRide(.06,.50,"curl"),catch:poseRide(.04,.50,"catch")};
}
function rootRidePose(r,dt,pedal,flip){
  const rig=rootRidePoses??=bakeRootRide();
  const want=clamp(r.drift/6.5+.13*sin(r.s*.42),-1,1);
  const settle=r.rideSettle;r.rideSettle=max(0,settle-dt*4);
  r.carve+=(want-r.carve)*min(1,dt*7.2);
  r.lean+=(pedal-r.lean)*min(1,dt*6.4);
  const inAir=r.hop>.009;
  if(inAir)r.launchAge+=dt;
  const air=inAir?smooth(clamp(r.launchAge/.075,0,1)):0;
  const ascent=smooth(clamp(r.launchAge/.22,0,1));
  const reach=smooth(clamp(-r.up/9.6,0,1));
  // Keep the tuck on the second impulse even when reduced motion disables
  // the spin. Unfold by the end of the flip, before reaching for the vine.
  const spin=1-r.flipTime/rootFlipDuration;
  const curl=r.leaps===2?smooth(clamp(spin/.18,0,1))*(1-smooth(clamp((spin-.60)/.4,0,1))):0;
  const contact=inAir?0:smooth(settle);
  const weight=clamp(r.lean+settle*.61,-1,1);
  const ix=r.carve<0?0:1,iy=weight<0?0:1;
  const u=r.carve+1-ix,v=weight+1-iy,at=ix*3+iy;
  const g=rig.ground,a=g[at],b=g[at+1],c=g[at+3],d=g[at+4];
  for(let i=0;i<sampleWidth;i++){
    const near=a[i]+(b[i]-a[i])*v,far=c[i]+(d[i]-c[i])*v;
    const ground=near+(far-near)*u;
    if(air){
      const takeoff=rig.push[i]+(rig.rise[i]-rig.push[i])*ascent;
      const untucked=takeoff+(rig.reach[i]-takeoff)*reach;
      const aloft=untucked+(rig.curl[i]-untucked)*curl;
      rootRideMix[i]=ground+(aloft-ground)*air;
    }else rootRideMix[i]=ground+(rig.catch[i]-ground)*contact;
  }
  hero.model.custom(rootRideMix,min(1,dt*(flip?30:18)));
  const blade=hero.blade;
  // Tip down and back, never upright in the camera like a combat idle.
  blade.rotation.set(-.21+.085*r.carve-air*(.31-.23*reach-.17*curl),
    2.92-.20*r.carve+.25*air,.17+.30*air-.22*curl,"YXZ");
  pole.quaternion.copy(blade.quaternion);pole.position.z=0;
  glacier.quaternion.copy(blade.quaternion);
  ghost.quaternion.copy(blade.quaternion).multiply(neckOffset);
  const wind=clamp(r.speed/26,0,1.08);
  hero.charm.rotation.set(.18+wind*.96+.14*sin(time*6),0,-r.carve*.47+.19*sin(time*5.2));
  for(let i=0;i<ribbons.length;i++){
    const j=i%7,part=ribbons[i];
    part.rotation.x=j===0?.41+wind*.77:.105*sin(time*10.6-j*.81+i*.091);
    part.rotation.z=j===0?(i<7?-.37:.37)-r.carve*.32:.075*sin(time*7.3-j*.9);
  }
}

const rootFlipDuration=.43,rootWaist=.93;
function rootRollPose(progress){
  // Rotate the rig and its sockets around a fixed waist, never around p or
  // the chase camera. A slightly eased single forward turn leaves no orbit.
  const t=clamp(progress,0,1),theta=2*pi*(t-sin(2*pi*t)*.095);
  const model=hero.model.root;
  model.rotation.set(theta,0,0);
  model.position.set(0,rootWaist*(1-cos(theta)),-rootWaist*sin(theta));
}
function rootResetFlip(){rootRollPose(0);}
function rootfallMotion(r,dt){
  for(const h of r.hazards){
    if(!h.swing)continue;
    const q=h.swing,dist=h.s-r.s;
    const near=r.ride && abs(dist)<43 || !r.ride && abs(p.z-h.z)<39 && abs(p.x-h.x)<39 && abs(p.y-h.y)<18;
    h.a.visible=near;
    q.floorBar.visible=near && r.ride && dist>-4 && dist<max(26,r.speed*1.35);
    if(near){
      const lane=rootHazardLane(h,time);
      // Fixed hinge, real arc. The horizontal position is the exact hit lane.
      const crescent=h.kind==="crescent";
      const angle=crescent?belfrySwing(q,time):Math.asin(lane/q.radius);
      q.arm.rotation.z=angle;
      const limit=2.69, width=crescent?1.08:.74;
      const a=max(-limit,lane-width),b=min(limit,lane+width);
      q.now.visible=b>a;
      q.now.position.x=(a+b)*.5;
      q.mark.scale.x=max(.001,b-a);
      const forecast=rootSwingCue(h,time,r.s,r.speed);
      q.lead.position.x=clamp(forecast,-1.92,1.92);
      q.lead.visible=dist>1.3 && abs(forecast)<limit+width;
      const cross=Math.sign(lane);
      if(r.ride && dist>0 && dist<19 && q.cross && cross!==q.cross)
        noiseSweep(h.kind==="crescent"?920:460,h.kind==="crescent"?290:155,.16,.098);
      q.cross=cross;
    }else q.cross=0;
  }
  rootFloodStep(r,dt);
  for(const h of r.blades){
    const b=r.ride && abs(r.s-h.s)<43;
    h.a.visible=!!b;h.warn.visible=false;
    if(!b)continue;
    const f=rootBladePose(h,time,rootBladeFrame);
    h.a.rotation.x=f.angle;
    h.warn.visible=f.alert || f.height<1.6;
    if(abs(r.s-h.s)<13 && f.height<1.57 && h.clank!==f.pass){
      h.clank=f.pass;strikeSound("iron",.69,.195);
    }
  }
  if(r.fall){
    r.fall=max(0,r.fall-dt);
    vx*=max(0,1-dt*3);vz*=max(0,1-dt*3);
    p.x+=vx*dt;p.z+=vz*dt;vy-=24*dt;p.y+=vy*dt;
    fallFade=clamp(1.35-r.fall*1.84,0,1);
    hero.model.sample("jump",.60,min(1,dt*22));
    hero.a.rotation.x=.44+(1-r.fall)*.80;hero.a.rotation.z=.35*(1-r.fall);
    hero.model.socket(hero.hand,0);hero.model.socket(hero.body,2);track(dt);
    if(!r.fall){
      health=max(0,health-2);hud();
      if(health){respawn();say("Swallowed by the roots · −2 HP");}
      else{deathLine="The Rootfall swallowed you.";menu("lost");}
    }
    return true;
  }
  if(!r.ride){
    const q=floor;
    if(q?.vineLaunch==null || abs(p.x-q.x)>2.58 || p.z>q.z-q.d*.5+.64 ||
      movementIntent().z>-.12)return false;
    beginRootfall(r,q.vineLaunch);
  }
  const {x,z}=movementIntent(), from=r.s;
  const lean=clamp(-z,-1,1), pedal=abs(lean)>.09?lean:0;
  // Forward tucks in, back drags boots. Gravity never fully releases.
  const tutorial=1-clamp(r.s/rootMid,0,1);
  const cruising=17.2+1.6*sin(pi*r.s/rootRun)-4.5*tutorial*tutorial;
  const target=cruising+rootRush(r.s)+(pedal>0?8.7*pedal:7.8*pedal);
  r.speed+=(target-r.speed)*min(1,dt*(pedal<0?3.5:2.05));
  r.flipTime=max(0,r.flipTime-dt);
  r.drift+=(clamp(x,-1,1)*7.4-r.drift)*min(1,dt*(r.hop>.02?7.2:11));
  r.lane=clamp(r.lane+r.drift*dt,-2.54,2.54);
  if(abs(r.lane)>=2.54 && Math.sign(r.lane)===Math.sign(r.drift))r.drift=0;
  if(buffer>0){
    if(r.hop<=.009 && !rootGap(from)){
      buffer=0;r.hop=.012;r.up=10.65;r.leaps=1;r.launchAge=r.rideSettle=0;
      tone(214,79,.16,"triangle",.13);
    } else if(r.hop>.09 && r.leaps===1){
      buffer=0;r.up=10.35;r.leaps=2;r.flipTime=rootFlipDuration;
      tone(309,110,.18,"triangle",.16);
    }
  }
  const was=r.hop;
  r.s=min(rootRun,from+r.speed*dt);
  if(from<=rootDropIn && r.s>rootDropIn && r.hop>.02){
    r.drop=true;
    noiseSweep(196,968,.48,.17);
  }
  if(r.hop>0 || r.up>0){
    // At the spillway the lower running surface must not pull down the
    // airborne cat. Keep ballistic world height while the vine drops away.
    const delta=r.drop?rootY(from)-rootY(r.s)+r.lane*(rootBank(from)-rootBank(r.s)):0;
    r.up-=25.8*dt;r.hop=max(0,r.hop+r.up*dt+delta);
    if(!r.hop){
      if(r.drop && !rootGap(r.s))noiseSweep(419,95,.29,.15);
      r.drop=false;r.up=0;
    }
  }
  const x0=p.x,y0=p.y,z0=p.z;
  const f=rootFrame(r.s,rootFrameA);
  p.set(f.x+r.lane*f.rx,f.y+r.hop+r.lane*f.bank,f.z+r.lane*f.rz);
  vx=(p.x-x0)/dt;vz=(p.z-z0)/dt;vy=(p.y-y0)/dt;
  rideRootfallTrails(r,from,x0,y0,z0);
  if(was>.01 && !r.hop && !rootGap(r.s)){r.leaps=r.flipTime=0;r.rideSettle=1;strikeSound("body",.58,.12);}
  for(const h of r.hazards){
    if(h.hit || abs(h.s-r.s)>(h.swing?.99:.67) || immune>0 || !rootSwingHits(h,time,r.lane,r.hop))continue;
    h.hit=true;r.speed*=.83;
    if(h.kind==="crescent")strikeSound("iron",.98,.43);
    hurt(h.swing?2:1);
    if(mode!=="play")return true;
  }
  for(const h of r.blades){
    if(abs(h.s-r.s)>8 || h.hit)continue;
    const blade=rootBladePose(h,time,rootBladeFrame);
    if(immune>0 || abs(r.s-blade.s)>1.06 || abs(r.lane-h.offset)>(h.broad?3.12:2.25) ||
      r.hop+1.31<blade.height-.47 || r.hop>blade.height+(h.broad?.85:.27))continue;
    h.hit=true;r.speed*=.69;hurt(2);if(mode!=="play")return true;
  }
  for(const h of r.sharks){
    const q=h.frame;
    if(!q.active || abs(r.s-h.s)>8 || immune>0 || h.hitCycle===q.cycle)continue;
    const dy=(p.y+.74-q.y)*.86;
    if(hypot(p.x-q.x,dy,p.z-q.z)>h.radius+.27)continue;
    h.hitCycle=q.cycle;r.speed*=.79;hurt(2);if(mode!=="play")return true;
  }
  const perch=r.perches[r.next];
  if(perch && r.s>=perch.vineLaunch){
    checkpoint=perch;r.next++;
    if(!r.rewarded.has(perch)){
      r.rewarded.add(perch);
      if(health<13){health++;hud();}
    }
    say("Checkpoint · "+perch.vineName);
  }
  if(rootGap(r.s) && r.hop<=.009){
    r.ride=false;r.fall=1.08;r.flipTime=0;vy=-3.2;noiseSweep(830,74,.86,.27);
  } else if(r.s>=rootRun){
    resetRootfallTrails(r,rootRun);
    r.ride=false;floor=checkpoint=r.end;
    p.set(clamp(p.x,-2.54,2.54),r.end.y,rootZ(rootRun)-.15);
    vy=jumps=buffer=0;grace=.13;boost=.86;vz=-8.0;
    rootResetFlip();hero.a.rotation.set(0,pi,0);say("Checkpoint · Rootwash");
    return true;
  }
  const flip=!calmCamera && r.flipTime>0 && r.hop>.02;
  rootRidePose(r,dt,pedal,flip);
  hero.a.rotation.set(-.065-.12*r.lean-.08*clamp(r.up/10,-1,1),
    Math.atan2(f.tx+f.rx*r.drift*.037,f.tz+f.rz*r.drift*.037),
    clamp(f.bank*.32-r.carve*(r.hop>.02?.13:.245),-.42,.42),"YXZ");
  rootRollPose(flip?1-r.flipTime/rootFlipDuration:0);
  hero.model.socket(hero.hand,0);hero.model.socket(hero.body,2);
  track(dt);
  return true;
}

// The Hollow Canopy: floor 12 starts where the Stitchwood's wicker gate ends.
// Coordinates and links are authored together. Scenery never grants a landing.
let jungle=null;
function jungleShelf(x,y,z,w,d,name,skin){
  const a=group(stat,x,y,z),q={a,x,y,z,w,d,base:x,type:"jungle",jungle:name,skin,
    links:[],bottom:y-(skin==="bark"?1.03:1.55)};
  platforms.push(q);
  const wood=skin==="bark";
  belfryPart(a,swampSkirt,wood?"root":skin==="temple"?"wetOnyx":"peat",0,-.12,0,w,wood?1.13:1.9,d);
  jungleSurface(q);
  return q;
}
const jungleGroundUV=(()=>{
  // The grid is purely UV scale: no joints or seams in the support mesh.
  const retile=(u,v)=>{
    const g=cube.clone(),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);
    return g;
  };
  return {soil:retile(2,2),root:retile(2.2,2.8),loam:retile(5,5)};
})();
function jungleSurface(q){
  const {a,w,d,skin}=q,wood=skin==="bark",temple=skin==="temple";
  if(wood){
    // Full rectangular support remains under the roots. Long fibres,
    // tapering ribs and braided undersides are scenery, not extra hitboxes.
    belfryPart(a,jungleGroundUV.root,"heartFibre",0,-.093,0,w,.186,d);
    for(let i=0;i<5;i++){
      const s=i-2,xx=s*w*.153,
        ridge=.24+.075*cos(i*2.7),twist=.26*sin(q.z*.31+i);
      rootBranch(a,i%2?"vineBark":"heartFibre",xx+twist,-.11,d*.5-.24,
        xx-twist,-.11,-d*.5+.27,ridge, .21);
    }
    for(const s of [-1,1]){
      const x=s*w*.467;
      rootBranch(a,"root",x-s*.29,-.06,d*.49,x+s*.16,-.12,d*.14,.55,.49);
      rootBranch(a,"mirePalm",x+s*.16,-.12,d*.14,x-s*.04,-.35,-d*.19,.68,.62);
      rootBranch(a,"root",x-s*.04,-.35,-d*.19,x-s*.56,-.075,-d*.465,.61,.54);
      rootBranch(a,"heartFibre",x,-.75,d*.47,x+s*.37,-2.62,-d*.06,.84,1.30);
      rootBranch(a,"mirePalm",x+s*.37,-2.62,-d*.06,x-s*.76,-.86,-d*.49,.71,1.04);
      for(let k=0;k<4;k++){
        const z=d*(.37-k*.25);
        rootBranch(a,"root",x,-.55,z,x+s*(.55+.25*sin(k)),-2.05,z+.98,.21,.33);
      }
    }
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const x=w*(i-2)*.178,z=s*d*.493;
      rootBranch(a,"mirePalm",x,-.10,z,x+.32*sin(i*2.6),-.61,z+s*(.23+.14*cos(i)),.31,.27);
      rootBranch(a,"root",x+.32*sin(i*2.6),-.61,z+s*(.23+.14*cos(i)),x+.27*cos(i),-1.42,z-s*.06,.16,.19);
    }
  }else if(temple){
    // Stagger the joints so the active floor reads like flagstone rather
    // than a square tiling. Dense jungle insets are limited to the rims.
    const cols=Math.ceil(w/3.2),rows=Math.ceil(d/2.57),step=w/cols;
    for(let j=0;j<rows;j++){
      const offset=j%2===0?.37:0;
      for(let i=0;i<cols+1;i++){
        const l=max(0,(i-1+offset)*step),r=min(w,(i+offset)*step);
        if(r-l<.07)continue;
        belfryPart(a,cube,(i+j*3)%8===0?"wetOnyx":"templeClay",
          (l+r-w)*.5,-.096,((j+.5)/rows-.5)*d,r-l-.026,.192,d/rows-.03);
      }
    }
    for(const s of [-1,1]){
      const x=s*(w*.5-.27);
      for(let k=0;k<Math.ceil(d/2.5);k++){
        const z= d*.5-1.11-k*2.47;
        const coping=belfryPart(a,cube,k%3===0?"templeClay":"wetOnyx",x,-.16,z,
          .46,.32,1.86+.25*sin(k*1.7));
        coping.rotation.y=s*.10*sin(k*3.9);
      }
    }
  }else{
    understory(jungleGroundUV.soil,0,0,-.103,0,w,.206,d,0,a);
  }
  if(q.skin==="path")return;
  for(const s of [-1,1])for(let i=0;i<(temple?5:7);i++){
    const x=s*(w*.409+.22*sin(i*7)),z=d*(.40-.116*i);
    belfryPart(a,rootLeaf,i%4?"litterLeaf":"oliveFrond",x,.024,z,
      .76+.19*(i%3),.25,.78+.26*sin(i)**2).rotation.y=i*2.48+s;
  }
}

// The same four small paintings drive the CPU sampler and the GPU.
// Load only when the player first reaches the Canopy.
let offerings;
// Each atlas is decoded once, on first entry. The 2px gutter avoids sampling
// a neighbouring painting. Patina UVs wrap identically in both renderers.
let rainforest;
function junglePaint(){
  if(rainforest)return;
  rainforest=["forestDuft","root","mireFrond","oliveFrond","graveshellCarapace",
    "graveshellFlesh","templeClay","ravineAshlar"].map((kind,i)=>{
    const source=belfryFinish(kind);
    const mat=new T.MeshPhongMaterial({map:source.map,flatShading:true,shininess:5,
      emissiveMap:source.map,emissive:[0x282630,0x252031,0x284339,0x42533e,
        0xd5ab87,0xffbb70,0xb7af88,0x898769][i],side:i===2||i===3?T.DoubleSide:T.FrontSide});
    mat.userData={...source.userData,forest:i,patina:true};
    mat.onBeforeCompile=radialFog;
    return mat;
  });
  jungleAtlas("thicket.webp",rainforest.slice(0,4),[128,128,256,128]);
  jungleAtlas("brood.webp",rainforest.slice(4),[128,128,256,128]);
}
const frondCard=new T.PlaneGeometry(1,1,2,2);
function understory(geo,i,x,y,z,w,h,d,yaw=0,parent=stat){
  const m=new T.Mesh(geo,rainforest[i]);
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=yaw;
  parent.add(m);return m;
}
function fernFan(x,y,z,s,ph){
  const a=understory(frondCard,3,x,y+s*.42,z,s*1.35,s,1,.77*sin(ph));
  a.rotation.z=.16*sin(ph*4);
  a.rotation.x=-.17;
}
function strangler(x,y,z,s,ph){
  const a=understory(needleColumn,1,x,y+2.6*s,z,1.56*s,11*s,1.63*s,ph);
  a.rotation.z=.085*sin(ph);
  for(const side of [-1,1]){
    const r=understory(needleColumn,1,x+side*.66*s,y+.49*s,z+.28*s,.87*s,4.35*s,.93*s,ph);
    r.rotation.z=side*.47;
  }
  fernFan(x,y,z+.67,s*2.9,ph);
}
function wildBanks(j){
  // Sample the outside edges only. Keep the optional ford, lift, caches
  // and lateral jumps free even when the adjoining shelf is much higher.
  for(const [i,q] of j.q.entries()){
    if(q.maze || q.villageRadius || q.villageFeature || q.loomCar)continue;
    const high=q.skin==="bark", district=j.districts.indexOf(q.village);
    for(const side of [-1,1]){
      const n=Math.ceil(q.d/3.3);
      for(let k=0;k<n;k++){
        const ph=i*2.37+k*4.68+side*1.29,
          z=q.z+q.d*((k+.5)/n-.5),x=q.x+side*q.w*.5;
        const open=j.q.some(t=>t!==q && abs(t.z-z)<t.d*.5+1.35 &&
          side*(t.x-x)>-1 && side*(t.x-x)<t.w*.5+4.1);
        if(open){
          if(!high && q.w>12 && k%2===0)fernFan(x-side*.41,q.y-.19,z,1.36,ph);
          continue;
        }
        const size=1.5+1.1*sin(ph)**2;
        fernFan(x-side*(high?.05:.54),q.y-.23,z,size,ph);
        if(k%2===0){
          if(district!==5||q.villageIndex<5)
            strangler(x+side*(1.04+.48*sin(ph)),q.y-.7,z,1+.31*cos(ph),ph);
          const wall=understory(frondCard,2,x+side*(3.45+sin(ph)),q.y+2.45,z,
            11,12,1,-side*(1.13+.2*sin(ph)));
          wall.rotation.z=.13*cos(ph);
        }
        // Low ground cover breaks up the wide courts, leaving combat lanes clear.
        if(q.w>12 && !high && district!==5){
          fernFan(x-side*q.w*(.14+.09*cos(ph)),q.y-.08,z+.29,1.75+.64*cos(ph),ph+1);
          if(q.w>=17 && k===1 && district!==1)
            strangler(x-side*q.w*.13,q.y-.5,z,1.1,ph+side);
        }
      }
    }
  }
  for(const a of j.districts){
    // Overgrown outer terraces. Set their fronts back from all jump lips.
    for(const k of [0,2,4,6]){
      if(a===j.districts[2]||a===j.districts[4]||a===j.districts[5]&&k>=4)continue;
      const q=a.route[k],s=k%4?1:-1;
      const x=q.x+s*(q.w*.5+1),z=q.z;
      if(j.q.some(t=>t!==q && abs(t.z-z)<t.d*.5+2 && abs(t.x-x)<t.w*.5+1))continue;
      understory(cube,7,x,q.y+.7,z,1.5,4.6,6.1,.07*s);
      fernFan(x-s*.92,q.y,z,2.4,x);
    }
  }
  for(const [i,dx,dz,size] of [[2,0,-8.7,7],[9,4,-7.3,5],[18,-7,-9.6,6]]){
    const q=j.q[i];
    understory(cube,6,q.x+dx,q.y+size*.45,q.z+dz,size,size,1.38);
    for(const s of [-1,1])fernFan(dx+s*size*.43,q.y,q.z+dz+1,2.77,i+s);
  }
}

// The Drowned Teeth. Cells are actual footing, walls are solid banyan
// islands. Each route is a walk through the grid, not a waypoint teleport.
const thicketRelief=new T.PlaneGeometry(1,1,7,5);
{
  const a=thicketRelief.attributes.position;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i);
    a.setXYZ(i,x,y+(y+.5)*.136*sin(i*3.79),.47*sin(i*2.7)-.93*(y+.5));
  }
  thicketRelief.computeVertexNormals();
}
function rootLabyrinth(j){
  const q=j.q, start=q[17], cells=new Map(),step=7;
  const routes=[
    "40 41 31 21 11 12 13 23 33 34 35 45 55 65 66 67 57 47 48",
    "41 51 61 71 72 73 63 53 54 55",
    "35 25 15 16 17 27 37 47",
    "13 03 04", "73 83 84"
  ];
  for(const route of routes){
    const path=[];
    for(const key of route.split(" ")){
      if(!cells.has(key)){
        const x=(+key[0]-4)*step,z=start.z-key[1]*step;
        const a=key==="40"?start:jungleShelf(x,start.y,z,step,step,"Drowned Teeth "+key,"path");
        a.maze=key;
        if(key==="45" || key==="48")a.save=true;
        if(a!==start)q.push(a);
        cells.set(key,a);
      }
      const a=cells.get(key);
      if(path.length)villageLink(q[path.at(-1)],a);
      path.push(q.indexOf(a));
    }
    if(route===routes[0])j.paths[0].push(...path.slice(1),18);
    else j.paths.push(path);
  }
  villageLink(cells.get("48"),q[18]);
  j.maze=cells;
  // Low mounds, roots and fans remain in front of the camera when tall
  // trees cut away. Extend the forest floor beneath the whole maze.
  for(let i=-5;i<=5;i++)for(let k=0;k<9;k++)
    if(!cells.has(""+(i+4)+k))
      understory(jungleGroundUV.soil,0,i*7,start.y-.32,start.z-k*7,7,.38,7);
  for(let col=-1;col<=9;col++)for(let row=0;row<9;row++){
    const key=""+col+row;
    if(cells.has(key))continue;
    const x=(col-4)*step,z=start.z-row*step,y=start.y;
    const ph=col*2.41+row*4.18;
    let blocked=false;
    for(const [u,v] of [[0,-1],[0,1],[1,0],[-1,0]]){
      if(!cells.has(""+(col+u)+(row+v)))continue;
      blocked=true;
      const idol=["42","14","64","46"].includes(key)&&v===-1;
      const yaw=Math.atan2(u,-v);
      understory(thicketRelief,2,x+u*3.53,y+1.62,z-v*3.53,7.24,4.35,1,yaw);
      if(idol)understory(cube,6,x+u*3.21,y+2.02,z-v*3.21,3.98,4.25,.84,yaw);
      else fernFan(x+u*3.46,y+.89,z-v*3.46,2.7,ph);
      for(const s of [-1,1]){
        const xx=x+u*3.4+s*v*2.38,zz=z-v*3.4+s*u*2.38;
        fernFan(xx+u*.44,y-.22,zz-v*.44,2.7+.61*sin(ph+s),ph+s);
        understory(needleColumn,1,xx,y+3.1,zz,1.07,8.35,1.25,ph).rotation.z=.09*s;
      }
    }
    if(blocked){
      wharfBarrier(x,z,7,7,y+8.2);
      understory(cube,0,x,y+.31,z,6.99,1.04,6.99);
      for(const s of [-1,1]){
        understory(villageOvoid,2,x+s*1.24,y+1.32,z+sin(ph+s),4.41,4.75+sin(ph+s),5.31,ph);
        fernFan(x+s*1.6,y+1.56,z+sin(ph+s),4.6,ph+s);
      }
    }
  }
  for(const key of ["04","84"]){
    const a=cells.get(key);
    chest(a,0,-1);chests.at(-1).husk=true;
    pickup(a,"diamond",0,1.1);
    const side=key==="04"?-1:1;
    const turn=cells.get(side<0?"13":"73");
    place(turn.x,turn.y,turn.z,3.8,side<0?"West · A heart of the Queen lies here.":"East · The Queen hides a heart in the roots.");
    for(let i=1;i<=3;i++)pickup(turn,"coin",side*i,0);
  }
  for(const key of ["11","71","35","55","17","67","48","41","13","73","47"]){
    const a=cells.get(key);villageBrazier(j,a,a.x+(key[0]<4?-2.57:2.57),a.z-2,true);
    pickup(a,"coin",0,.1);
  }
  for(const key of ["45","48"])pickup(cells.get(key),"heal",0,0).reserveAtFull=true;
  place(start.x,start.y,start.z,3.8,"The Drowned Teeth · Follow amber fires. Ivory marks the blades.");
}

function courtPaint(){
  if(offerings)return;
  offerings=["choirVermilion","choirGold","wetOnyx","ravineAshlar"].map((kind,i)=>{
    const source=belfryFinish(kind);
    const mat=new T.MeshPhongMaterial({map:source.map,flatShading:true,shininess:6,
      specular:0x31251b,emissiveMap:source.map,emissive:[0xbe9779,0xa57448,0x956435,0x7d826c][i]});
    mat.userData={...source.userData,votive:i};
    mat.onBeforeCompile=radialFog;
    return mat;
  });
  jungleAtlas("votive.webp",offerings,[256,128,256,128]);
}
function jungleAtlas(file,materials,sizes){
  if(typeof Image==="undefined")return;
  const atlas=new Image();
  atlas.onload=()=>materials.forEach((mat,i)=>{
    const n=sizes[i],c=document.createElement("canvas");
    c.width=c.height=n;
    const ctx=c.getContext("2d");
    ctx.translate(0,n);ctx.scale(1,-1);
    const cell=atlas.width/2;
    ctx.drawImage(atlas,i%2*cell+2,(i>>1)*cell+2,cell-4,cell-4,0,0,n,n);
    const px=ctx.getImageData(0,0,n,n).data;
    if(mat.userData.wrath!=null){
      const id=mat.userData.wrath;
      for(let k=0;k<px.length;k+=4){
        const x=(k/4%n+.5)/n-.5,y=(Math.floor(k/4/n)+.5)/n-.5;
        if(id===2 ? x*x+y*y>.247 : id<2 && x*x+y*y>.102 && px[k]<30 && px[k+1]<24 && px[k+2]<24)px[k+3]=0;
      }
      mat.alphaTest=.42;
    }
    if(mat.userData.forest===0){
      // Reduce the leaf litter's contrast so the thief and trap tells read.
      for(let k=0;k<px.length;k+=4){
        px[k]=px[k]*.56+13;px[k+1]=px[k+1]*.68+18;px[k+2]=px[k+2]*.74+12;
      }
    }
    if(mat.userData.forest===3){
      // Key before mip generation. Remove magenta from the filtered edges.
      for(let k=0;k<px.length;k+=4){
        if(px[k+2]>px[k+1]*1.3+15 && px[k]>px[k+1]*1.2)
          px.set([32,51,13,0],k);
        else px[k+2]=min(px[k+2],px[k+1]);
      }
      mat.alphaTest=.42;
    }
    const map=new T.DataTexture(px,n,n);
    if(mat.userData.forest!=null)map.wrapS=map.wrapT=T.RepeatWrapping;
    map.colorSpace=T.SRGBColorSpace;
    map.magFilter=T.NearestFilter;map.minFilter=T.LinearMipmapLinearFilter;
    map.generateMipmaps=map.needsUpdate=true;
    mat.map=map;if(!mat.isMeshBasicMaterial)mat.emissiveMap=map;mat.userData.pixels=px;
    if(mat.userData.apseGlow){mat.color.setHex(0xffffff);mat.emissive.setHex(mat.userData.apseGlow);}
    mat.needsUpdate=true;
  });
  atlas.src=file;
}
const votiveDisc=new T.CircleGeometry(.5,48).rotateX(-pi/2);
function votive(g,geo,i,x,y,z,w,h,d){
  const m=new T.Mesh(geo,offerings[i]);g.add(m);
  m.position.set(x,y,z);m.scale.set(w,h,d);return m;
}
// Two convex shells share one UV field across the mouth seam.
function carvedShell(lower){
  const v=[],uv=[],faces=[],cols=16,rows=lower?5:10;
  for(let i=0;i<=rows;i++)for(let k=0;k<=cols;k++){
    const u=k/cols,t=lower?.405*i/rows:.405+.595*i/rows;
    const x=(u-.5)*2,y=(t-.5)*2;
    const edge=Math.max(0,1-x*x);
    v.push(3.14*x*(1-.51*y*y),.04+t*6.4-.83*x*x*Math.pow(t,4)+.48*x*x*(1-t)**4,1.08+1.53*edge-.5*y*y+.27*Math.exp(-16*(x*x+y*y)));
    uv.push(u,t);
    if(k&&i){const b=i*(cols+1)+k;faces.push(b-cols-2,b-cols-1,b,b-cols-2,b,b-1)}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(v,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.setIndex(faces);geo.computeVertexNormals();return geo;
}
const choirBrow=carvedShell(false),choirChin=carvedShell(true);
function reliquaryGate(g,x,y,z,width,height,mask){
  for(const s of [-1,1]){
    const a=group(g,x+s*width,y,z);
    a.rotation.y=-s*.26;
    votive(a,cube,3,0,height*.45,0,2.4,height,.99);
    for(let i=0;i<4;i++){
      const w=3.45-i*.63;
      belfryPart(a,cube,"wetOnyx",0,height*.95+i*.49,0,w,.53,w*.55);
      votive(a,cube,1,0,height*.95+i*.49+.2,0,w+.03,.14,w*.56);
    }
    if(mask)votive(a,cube,0,0,height*.57,.62,2.55,2.65,.42);
    belfryPart(a,cone,"choirGold",0,height+2,0,.79,2,.79);
  }
}
function procession(j){
  j.offerings=[];
  const roads=[ [j.q[2],j.q[9],j.q[16]],...j.districts.map(d=>[d.route[0],d.route[3],d.route[5]]) ];
  for(const [i,road] of roads.entries()){
    const run={count:0};
    for(const [k,q] of road.entries()){
      const s=(i+k)%2?1:-1;
      const x=q.x+s*min(2.5,q.w*.18),z=q.z;
      const a=group(world,x,q.y+2.55,z);
      votive(a,villageSlit,1,0,0,0,2.15,2.15,.66);
      mesh(a,hoop,0xffbb60,0,0,.10,1.35,1.35,.49,false);
      votive(a,gem,1,0,0,0,.48,.92,.35);
      j.offerings.push({a,q,run,taken:false});
      for(let t=-1;t<=1;t++)votive(stat,cube,1,x+.32*t,q.y+.026,z+1.74+.28*abs(t),.17,.03,.69).rotation.y=t*.66;
      if(k===0 && (i===2||i===6))reliquaryGate(stat,q.x,q.y-1,z-q.d*.31,q.w*.5+1,4+i%3,true);
      if(k===1 && i%2){
        crate(q,-s*3.1,2.2);crate(q,-s*3.27,.68);
        chest(q,-s*3.35,-1.13);
      }
    }
  }
  // Six side altars. A low row of spring teeth rewards a running leap.
  for(const d of j.districts){
    const q=d.route[5],o=j.offerings.find(item=>item.q===q);
    grate({x:o.a.position.x,y:q.y,z:q.z,w:3.54,d:3.54,host:q});
  }
  for(const [i,q] of j.q.slice(0,19).entries()){
    const s=i%2?-1:1;
    if(![5,12,16].includes(i))continue;
    const x=q.x+s*(q.w*.5+1.32);
    votive(stat,cube,3,x,q.y-.89,q.z,2.1,6.6,2.1);
    votive(stat,cube,1,x,q.y+2.45,q.z,2.21,.36,2.21);
    if(i%3===0)votive(stat,cube,0,x,q.y+1.02,q.z+1.13,2.12,2.21,.25);
    else belfryPart(stat,cone,"choirIvory",x,q.y+3.46,q.z,.65,1.87,.65);
  }
  // The split shrine is visible from spawn. Keep the centreline clear.

  for(const s of [-1,1]){
    villageBrazier(j,j.start,s*3.47,-3.35,true);
    votive(stat,cube,3,s*5.77,.57,-3.66,1.71,2.71,3.8);
    votive(stat,cube,1,s*5.77,1.96,-3.66,1.86,.21,4.0);
  }

  place(0,0,-7,4,"Jump through three sun seals in each district for blood and gold.");
}
function takeSun(j){
  for(const o of j.offerings){
    if(o.taken||rangeXZ(o.a.position)>1.02||abs(p.y+1-o.a.position.y)>.91)continue;
    o.taken=true;o.a.visible=false;
    const n=++o.run.count;
    goldCount+=n===3?200:25;
    if(n===3&&health<13)health=min(13,health+2);
    dc=0;hud();knell([110,138.6,220][n-1],.54,.34);
    say(n===3?"Offering accepted · 200 gold · Blood restored":"Sun seal "+n+"/3 · Dash ready");
  }
}
function solarCourt(j){
  const q=j.court;
  votive(stat,votiveDisc,2,q.x,q.y+.016,q.z,19,1,19);
  {
    const parent=stat,y=q.y;
    reliquaryGate(parent,0,y-3,q.z-18,5,11,true);
    for(let i=-6;i<=6;i++){
      const angle=i*.248,a=group(parent,19.65*sin(angle),y,q.z-19.65*cos(angle));
      a.rotation.y=-angle;
      const h=7+2*cos(i*2.7);
      votive(a,cube,3,0,h*.5-2,0,4.96,h+1,.91);
      votive(a,cube,1,0,h-1.42,0,5,.42,1.04);
      if(i%2===0)votive(a,cube,0,0,h-3,.6,3.35,3.43,.57);
    }
  }
  // One moving strip of teeth follows the same radius as the damaging wave.
  const teeth=new T.InstancedMesh(cone,offerings[1],64);
  teeth.frustumCulled=false;teeth.visible=false;
  teeth.instanceMatrix.setUsage(T.DynamicDrawUsage);
  world.add(teeth);j.rain.teeth=teeth;
}

// Fixed-period, two-ended scythes. The tip travels less than a player
// radius per physics tick. One contact per pass, including the hub.
function bladeTrail(j){
  j.scythes=[];
  function wheel(q,x,z,r,rate,phase){
    x+=q.x;z+=q.z;
    const a=group(world,x,q.y+.57,z);
    belfryPart(stat,needleColumn,"wetOnyx",x,q.y+.23,z,.93,.56,.93);
    understory(needleColumn,7,x,q.y+.47,z,1.22,.25,1.22);
    belfryPart(a,round,"choirGold",0,.25,0,.78,.76,.78);
    for(const s of [-1,1]){
      rootBranch(a,"graveshellHorn",0,0,0,s*r,.04,0,.35,.31);
      mesh(a,cube,0xff682a,s*r*.5,.18,0,r,.059,.11,false);
      for(let i=1;i<=5;i++){
        const dx=s*r*i/5;
        const edge=belfryPart(a,gem,"choirIvory",dx,.14,.12*s,.46,.54,.24);
        edge.rotation.z=s*.48;
      }
      mesh(a,gem,0xff682a,s*r,.08,0,.32,.44,.49,false);
    }
    for(let i=0;i<8;i++)
      belfryPart(stat,gem,"grinBone",x+r*sin(i*pi/4),q.y+.04,z+r*cos(i*pi/4),.28,.071,.64).rotation.y=i*pi/4;
    batch(a);a.visible=false;
    j.scythes.push({q,x,z,r,rate,phase,a,cool:0});
  }
  wheel(j.q[1],0,-.46,3.54,1.51,0);
  place(0,0,-1.7,2.4,"Ivory teeth · Jump the turning blades.");
  for(const [key,s] of [["21",1],["23",-1],["53",1],["65",-1],["16",1],["57",1]])
    wheel(j.maze.get(key),0,0,3.16,s*2.08,+key);
  for(const key of ["61","72","34","25","67"]){
    const q=j.maze.get(key);
    if(key==="72"||key==="34")villageDartTotem(j,q,-2.98,0,-1,1);
    else villageDartTotem(j,q,0,-2.98,-1,3);
  }
  for(const [i,k,dx] of [[0,4,.1],[1,0,-.16],[1,5,0],[2,1,0],[3,0,.1],[4,2,0],[5,0,0],[5,3,-.17],[5,3,.17]]){
    const q=j.districts[i].route[k];
    wheel(q,q.w*dx,0,min(3.96,q.w*.28),dx<0?-1.92:2.11,k*2.25);
  }
}
function bladeStep(j,dt){
  for(const w of j.scythes){
    const dx=p.x-w.x,dz=p.z-w.z;
    w.cool=max(0,w.cool-dt);
    w.a.visible=abs(dx)<22 && abs(dz)<22;
    if(!w.a.visible)continue;
    const t=w.a.rotation.y=time*w.rate+w.phase;
    if(w.cool || sinking || p.y>w.q.y+.98 || p.y<w.q.y-.45 ||
      dx*dx+dz*dz>(w.r+.34)**2 || abs(dx*sin(t)+dz*cos(t))>.48)continue;
    w.cool=.83;
    if(immune<=0 && dash<=0){strikeSound("iron",.72,.44);hurt(2);}
  }
}

function buildJungle(){
  courtPaint();junglePaint();
  const q=[
    [0,0,0,13,11,"Wicker Threshold","loam"],
    [0,.45,-10,11,10,"The Root Throat","loam"],
    [0,.45,-23.3,18,16.3,"The Split Shrine","loam"],
    [-9,1.42,-35.3,9.3,9.7,"West Ossuary","loam"],
    [-12,2.52,-46.5,9.4,10.4,"Skull Orchard","loam"],
    [-8,3.54,-58,11,10.8,"Censer Steps","temple"],
    [9,.61,-35.8,9.3,10.4,"Wormwood Run","bark"],
    [12,1.63,-47.1,10,10.8,"The Red Run","bark"],
    [8,2.13,-58.7,10.4,10.3,"The Cloven Root","bark"],
    [0,3.58,-70.2,17.4,13.4,"The Heartroot","loam"],
    [-6.4,4.71,-81.6,8.5,9.5,"First Crown","bark"],
    [-9.1,6.03,-92.1,8.9,9.1,"The Hanging Shelf","bark"],
    [-3.9,7.36,-102.5,8.8,9.1,"Witch's Ladder","bark"],
    [2.4,8.75,-113.4,10.2,10.7,"The High Bough","bark"],
    [7.6,10.00,-124.9,9.8,10.4,"The Flywalk","bark"],
    [5.1,11.20,-136.9,12.8,11.6,"The Crooked Crown","bark"],
    [0,12.40,-149.5,19,12,"Widow's Porch","temple"],
    [0,12.40,-159,7,7,"The Drowned Teeth","path"],
    [0,12.40,-229.5,23,22,"The Husk Pit","loam"],
    [8.8,8.56,-104.5,9,10.1,"The Hanging Cache","bark"],
  ].map(a=>jungleShelf(...a));
  const link=(a,b)=>{q[a].links.push(q[b]);q[b].links.push(q[a]);};
  const paths=[[0,1,2,3,4,5,9,10,11,12,13,14,15,16,17],
    [2,6,7,8,9],[13,19]];
  for(const path of paths)for(let i=1;i<path.length;i++)link(path[i-1],path[i]);
  for(const i of [2,9,13,16,18])q[i].save=true;
  const j=jungle={q,start:q[0],paths,braziers:[],breaths:[],fog:[9,6,10],chill:makeJungleChill()};
  rootLabyrinth(j);
  buildVillageRoute(j);
  buildJungleFootings(j);
  dressJungleTrail(j);
  jungleScenery(j);
  buildJungleLandscape(j);
  jungleLandmarks(j);
  jungleOssuary(j);
  jungleAirLandmarks(j);
  jungleBlooms(j);
  pitcher(q[2],4.6,-1.7);pitcher(q[7],3.23,-1.54);
  pitcher(q[10],-2.85,.54);pitcher(q[13],2.96,-2.36);
  pitcher(j.maze.get("23"),1.97,-1.91);pitcher(j.maze.get("63"),-2,1.81);
  jungleEncounters(j);
  villageSetting(j);
  villageRainforest(j);wildBanks(j);
  huskQueen(j);villagePopulations(j);
  villageWildlife(j);
  villageLandmarkPass(j);
  buildRainCourt(j);
  buildChoirApproach(j);
  spawnJungleChoir(j);
  enemy(q[12]);enemy(j.districts[1].side[1]);
  tickDrone(q[5]);tickDrone(j.districts[3].route[4]);
  const ghost=haunt(j.districts[4].route[0]);ghost.spireGuard=ghost.q;
  for(const side of [-1,1]){
    const archer=spawnFoe(j.court,"s",false,side*10,j.court.z-2);
    archer.courtGuard=true;archer.cd=side<0?1.7:3.1;
  }
  procession(j);solarCourt(j);bladeTrail(j);
  return j;
}

const villageDistricts=[
  ["Ash Rope Hamlet","bark",[
    [-4,11.50,13,22,.55],[-10,10.45,17,23,1.05],[-8,9.21,12,17,2.4],
    [-2,8.48,17.4,18.3,.7],[5,7.24,14,22,1.6],[10,6.12,19,24,.4],[5,5.02,22,22,1.35]]],
  ["The Shutter Market","temple",[
    [1,4.4,25,21,.4],[-7,4.4,18,21,.14],[-14,3.8,18,25,.5],
    [-9,3.8,27,24,.2],[-1,4.45,23,20,.75],[8,5.35,20,20,.18],[2,5.35,29,25,.12]]],
  ["Blackwater Weirs","bark",[
    [0,4.40,13,22,1.22],[-7,3.46,12,17,2.1],[-12,2.60,14,21,2.72],
    [-7,1.85,17,19,2.42],[0,2.62,14,22,2.8],[5,3.48,15,20,2.37],[1,4.52,25,23,1.45]]],
  ["The Thread Houses","loam",[
    [-5,5.18,20,19,.32],[-12,5.78,19,23,.49],[-7,6.65,20,20,.12],
    [1,5.93,24,24,.1],[10,7.53,22,27,.27],[15,8.41,19,19,.32],[7,9.07,29,22,.64]]],
  ["The Roof of Teeth","bark",[
    [3,10.19,16,19,1.24],[-4,11.49,12,18,2.23],[-9,12.79,13,17,2.33],
    [-3,13.8,16,19,2.44],[3,15.10,13,19,2.65],[8,16.33,18,19,2.25],[2,17.42,25,23,.94]]],
  ["Ember Steps","temple",[
    [0,17.42,19,23,.14],[-6,18.25,18,20,.67],[-10,19.35,21,24,1.06],
    [-5,20.31,23,20,.30],[4,21.21,20,19,.37],[8,22.17,21,21,.35],[0,22.17,27,23,.18]]],
];
const villageRound=(()=>{
  const g=new T.CylinderGeometry(.5,.5,1,48),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*8,uv.getY(i)*8);
  return g;
})();
function villageLink(a,b){a.links.push(b);b.links.push(a);}
function buildVillageRoute(j){
  const q=j.q,main=j.paths[0];j.districts=[];j.dartTotems=[];j.huts=[];j.sentries=[];j.sealGates=[];
  q[17].villageApproach=q[18].villageApproach=true;
  let last=q[18];
  for(const [name,skin,rows] of villageDistricts){
    const district={name,skin,route:[],side:[]};j.districts.push(district);
    for(const [k,[x,y,w,depth,gap]] of rows.entries()){
      // Preserve the lift landing, tutorial volley and warden fighting room.
      const d=(district===j.districts[0] && k<=1 || name==="The Thread Houses" && k>=2 && k<=4)
        ?depth:k===6?16:k===2?13:10.5;
      const crossing=district.name==="Blackwater Weirs" && k===3;
      if(crossing){
        const z=last.z-last.d*.5-6.7;
        const bridge=villageFeature(-9.45,2.24,z,5.4,11.8,"Sluice Bridge","bridge",district);
        j.bridge=bridge;main.push(q.push(bridge)-1);
        villageLink(last,bridge);last=bridge;
      }
      const rooftops=district.name==="The Roof of Teeth" && k===4;
      if(rooftops){
        j.rooftops=[];
        for(const [xx,yy,ww,dd,g] of [[-5.0,14.16,4.7,4.5,1.77],[-.60,14.53,4.9,4.5,2.1],[3.77,14.89,5,4.6,2.18]]){
          const z=last.z-last.d*.5-g-dd*.5;
          const roof=villageFeature(xx,yy,z,ww,dd,"Rafter Teeth "+(j.rooftops.length+1),"rafter",district);
          j.rooftops.push(roof);main.push(q.push(roof)-1);
          villageLink(last,roof);last=roof;
        }
      }
      const ashStair=district.name==="Ember Steps" && k===3;
      if(ashStair){
        j.ashStair=[];
        for(const [xx,yy,ww,dd,g] of [[-13,19.65,6.4,4.0,.04],[-9.2,19.96,6.5,4.0,.04],[-5.7,20.23,6.1,4.8,.14]]){
          const z=last.z-last.d*.5-g-dd*.5;
          const stair=villageFeature(xx,yy,z,ww,dd,"Ash Switchback "+(j.ashStair.length+1),"ashStair",district);
          j.ashStair.push(stair);main.push(q.push(stair)-1);
          villageLink(last,stair);last=stair;
        }
      }
      const z=last.z-last.d*.5-(crossing?.73:rooftops?1.72:ashStair?.11:gap)-d*.5;
      const finish=name==="Ember Steps" && k>=3?"temple":
        name==="The Shutter Market" && k===3?"temple":
        (name==="Blackwater Weirs" || name==="The Roof of Teeth") && k>0 && k<6?"bark":"loam";
      const a=jungleShelf(x,y,z,w,d,k===0?name:name+" "+(k+1),finish);
      a.village=district;a.villageIndex=k;
      if(k===0 || k===4 || k===6)a.save=true;
      district.route.push(a);villageLink(last,a);last=a;
      main.push(q.push(a)-1);
    }
    const route=district.route,i=j.districts.length-1;
    // Loops hug a district instead of jumping to a later district. Both
    // entrances have own footing; cache ledges cannot bypass a chapter.
    if([1,2,3].includes(i)){
      const path=[q.indexOf(route[1])],side=i===2?1:-1;
      for(let k=2;k<5;k++){
        const home=route[k],causeway=i===2 && k<4 ? 10.1 : 0;
        const a=jungleShelf(home.x+side*(home.w*.49+5.25),home.y+.34,home.z+.51+(k===2?-1:1)*causeway*.5,
          11.6,home.d-.4+causeway,name+" · "+["","", "Back Lane","Lantern Yard","Storehouse"][k],k===3?"temple":"loam");
        a.village=district;
        villageLink(k===2?route[2]:district.side.at(-1),a);
        district.side.push(a);path.push(q.push(a)-1);
        if(k===4)villageLink(a,route[4]);
      }
      path[0]=q.indexOf(route[2]);path.push(q.indexOf(route[4]));j.paths.push(path);
    }
  }
  villageTerrain(j);
  buildLoomRoute(j);
  const radius=18.4,z=last.z-last.d*.5-1.42-radius,y=last.y;
  const a=group(stat,0,y,z),court={a,x:0,y,z,w:radius*2,d:radius*2,base:0,bottom:y-2.9,
    villageRadius:radius,type:"jungle",skin:"temple",jungle:"The Mouth of Rain",links:[],save:true};
  belfryPart(a,villageRound,"wetOnyx",0,-1.34,0,court.w,2.68,court.d);
  belfryPart(a,villageRound,"templeClay",0,-.076,0,court.w,.152,court.d);
  platforms.push(court);main.push(q.push(court)-1);
  villageLink(last,court);j.court=court;
}

// A walk join is authored separately from navigational links. Roof jumps,
// canopy jumps and the stone ford remain open air, not invisible bridges.
const jungleRiser=.28;
function buildJungleFootings(j){
  j.walkJoins=[];
  j.safe=new T.Vector3();j.bank=j.start;
  const join=(front,back)=>{
    if(front.z<back.z)[front,back]=[back,front];
    const radius=back.villageRadius;
    let left=max(front.x-front.w*.5,back.x-back.w*.5),
      right=min(front.x+front.w*.5,back.x+back.w*.5);
    // Keep the crossing west of the Thread Houses' raised side-yard lip.
    if(front.village?.name==="The Thread Houses" && front.villageIndex===3 && back.villageIndex===4)
      right=min(right,9.3);
    if(right-left<1.6)return;
    if(radius){left=max(left,back.x-3.1);right=min(right,back.x+3.1);}
    const x=(left+right)*.5,w=right-left,
      near=front.z-front.d*.5,
      far=radius?back.z+Math.sqrt(radius**2-max(abs(left-back.x),abs(right-back.x))**2)-.075:back.z+back.d*.5,
      separation=near-far,delta=abs(front.y-back.y);
    const high=front.y>back.y?front:back,low=high===front?back:front;
    const edge=high===front?near:far,sign=high===front?-1:1;
    const chain=[high],n=max(2,Math.ceil(delta/jungleRiser)),run=max(separation+.10,(n-1)*.62);
    const wood=front.villageFeature==="bridge" || back.villageFeature==="bridge";
    const plinth=(y,z,d,name)=>{
      const h=max(.44,y-low.y+.44),a=group(stat,x,y,z);
      const q={a,x,y,z,w,d,base:x,type:"jungle",bottom:y-h,jungle:name,links:[]};
      belfryPart(a,jungleGroundUV.loam,wood?"cooper":"wetOnyx",0,-(h+.11)*.5,0,w,h-.11,d);
      belfryPart(a,cube,wood?"grain":"templeClay",0,-.055,0,w,.11,d);
      platforms.push(q);chain.push(q);return q;
    };
    if(delta<.003){
      if(separation>.001)plinth(high.y,(near+far)*.5,separation,"Threshold");
    }else{
      const tread=run/(n-1);
      for(let i=1;i<n;i++)
        plinth(high.y-delta*i/n,edge+sign*(i-.5)*tread,tread,"Stone tread");
    }
    chain.push(low);
    for(let i=1;i<chain.length;i++){
      const a=chain[i-1],b=chain[i];
      (a.jungleWalk??=[]).push(b);(b.jungleWalk??=[]).push(a);
    }
    j.walkJoins.push({front,back,x,w,near,far,chain});
  };
  const path=j.paths[0].map(i=>j.q[i]);
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],gap=a.z-a.d*.5-(b.z+b.d*.5);
    if(a.villageFeature==="rafter" || b.villageFeature==="rafter")continue;
    if(a.maze && b.maze)continue;
    if(gap<=3)join(a,b);
  }
  for(const [a,b] of [[2,6],[6,7],[7,8],[8,9]])join(j.q[a],j.q[b]);
}
// Only a planted foot can climb an adjacent tread. Unrelated ledges
// still use the ordinary solid-wall sweep; airborne movement is unchanged.
function jungleStepBody(q,y){
  return floor?.jungleWalk?.includes(q) && dash<=0 && !plunge &&
    abs(y-floor.y)<.003 && q.y-y<=jungleRiser+.001;
}
function jungleFooting(){
  const joined=floor?.jungleWalk;
  if(!joined || dash>0 || plunge || abs(p.y-floor.y)>.003)return;
  let next=inside(floor,p.x,p.z,.00001)?floor:null;
  for(const q of joined)
    if(inside(q,p.x,p.z,.00001) && (!next || q.y>next.y))next=q;
  if(next && next!==floor){floor=next;p.y=next.y;vy=0;}
}

function villageFeature(x,y,z,w,d,name,kind,district){
  const a=group(stat,x,y,z),q={a,x,y,z,w,d,base:x,type:"jungle",jungle:name,
    links:[],bottom:y-1.6,village:district,villageFeature:kind};
  platforms.push(q);
  if(kind==="bridge"){
    belfryPart(a,cube,"cooper",0,-.204,0,w,.314,d);
    for(let i=0;i<16;i++){
      const dz=((i+.5)/16-.5)*d;
      belfryPart(a,cube,i%4?"grain":"pall",0,-.079,dz,w+.10,.158,d/16-.026);
    }
    for(const s of [-1,1]){
      const dx=s*(w*.5-.16);
      rootBranch(a,"root",dx,-.46,-d*.5,dx,-.46,d*.5,.34);
      // Broken and waist-low sections keep the channel and lateral jumps visible.
      for(const k of [-1,1]){
        const mid=k*d*.34;
        for(const t of [-1,1]){
          rootBranch(a,"mirePalm",dx,-.41,mid+t*1.41,dx,.91,mid+t*1.41,.2);
          witchStitch(a,dx,.86,mid+t*1.41,.6);
        }
        rootBranch(a,"root",dx,.61,mid-1.41,dx,.75,mid+1.41,.114);
      }
    }
  }else if(kind==="ashStair"){
    belfryPart(a,cube,"wetOnyx",0,-.61,0,w,1.21,d);
    for(let i=0;i<4;i++){
      const dz=(.37-i*.25)*d, yy=-.12-i*.011;
      belfryPart(a,cube,i%2?"templeClay":"wetOnyx",0,yy,dz,w,.20,d*.248);
      for(const side of [-1,1]){
        belfryPart(a,cube,"templeClay",side*(w*.5-.24),.03,dz,.37,.22,d*.214);
      }
    }
    for(const side of [-1,1]){
      rootBranch(a,"root",side*w*.418,-4.7,d*.31,side*w*.39,-.74,d*.29,.49,.43);
      rootBranch(a,"root",side*w*.403,-4.4,-d*.28,side*w*.39,-.78,-d*.27,.42,.37);
    }
  }else if(kind==="rafter"){
    belfryPart(a,cube,"palmThatch",0,-.17,0,w,.34,d);
    for(const k of [-1,1]){
      const flank=belfryPart(a,villageRoof,"palmThatch",k*w*.29,-1.02,0,w*.71,2.06,d+.36);
      flank.rotation.z=k*.22;
      rootBranch(a,"root",k*w*.37,-2.62,-d*.4,k*w*.37,-.31,d*.4,.26);
      rootBranch(a,"bambooSkin",k*w*.40,-4.18,-d*.32,k*w*.40,-.41,-d*.32,.24);
      rootBranch(a,"bambooSkin",k*w*.40,-4.12,d*.31,k*w*.40,-.41,d*.31,.24);
      rootBranch(a,"mirePalm",k*w*.33,-10.52,-.30,k*w*.37,-2.62,-d*.40,.55,.49);
      rootBranch(a,"root",k*w*.21,-9.41,.84,k*w*.37,-4.04,d*.39,.41,.38);
    }
    rootBranch(a,"grain",0,-.037,-d*.5,0,-.037,d*.5,.23,.145);
  }else if(kind==="stone"){
    belfryPart(a,cube,"wetOnyx",0,-.10,0,w,.20,d);
    const b=belfryPart(a,swampSkirt,"templeClay",0,-1.34,0,w*1.09,2.56,d*1.07);
    b.rotation.y=.07*sin(z);
    belfryPart(a,round,"peat",.14,-.024,-.33,w*.81,.05,d*.74).rotation.y=.22;
  }else{
    belfryPart(a,jungleGroundUV.root,"heartFibre",0,-.13,0,w,.26,d);
    belfryPart(a,swampSkirt,"root",0,-.62,0,w*.96,1.27,d*.94);
    for(const s of [-1,1]){
      rootBranch(a,"mirePalm",s*.43,-4.5,.4,s*w*.42,-.22,.13,.61);
      for(let i=0;i<3;i++)
        belfryPart(a,mireFern,"mireFrond",s*w*.46,-.49,(i-1)*d*.30,
          1.65,.91,1.85).rotation.y=-s*1.14+i*.34;
    }
  }
  return q;
}
function villageWaterHeight(j,x,z){
  const w=j.creek;
  return !!w && abs(x-w.x)<w.w*.5 && abs(z-w.z)<w.d*.5 ? w.y : false;
}
function villageTerrain(j){
  const q=j.q, weir=j.districts[2], from=weir.route[2],to=weir.route[3],b=j.bridge;
  j.creek={x:-8,z:b.z,y:-.74,w:61,d:62};
  const w=j.creek,mat=surfaceMaterial(vaultFlood);
  for(let ix=0;ix<8;ix++)for(let iz=0;iz<8;iz++){
    const a=new T.Mesh(poolPlane,mat);
    a.position.set(w.x+(ix-3.5)*w.w/8,w.y,w.z+(iz-3.5)*w.d/8);
    a.scale.set(w.w/8,1,w.d/8);a.rotation.y=(ix+iz)%2*pi;stat.add(a);
  }
  // Static jagged slivers of teal make a dark channel legible without
  // transparency or any per-frame water simulation.
  for(let i=0;i<80;i++){
    const x=w.x+sin(i*2.39)*w.w*.478,z=w.z+sin(i*4.29)*w.d*.477;
    if(abs(x-b.x)<2.95 && abs(z-b.z)<7)continue;
    box(stat,i%6===0?0x525b47:0x313e35,x,w.y+.025,z,
      .76+2.10*sin(i*.88)**2,.043,.08+.11*cos(i*2.1)**2).rotation.y=.075*sin(i*.35);
  }
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const x=w.x+s*(16+3.1*sin(i*3.1)),z=b.z+25-i*8.3;
      swampRushes(x,w.y+.16,z,i*1.53+s,1.48);
      belfryPart(stat,swampSkirt,"peat",x+s*4,w.y-.99,z,11,2.93,11.3).rotation.y=i*.4;
    }
  }
  const route=(district,first,last,specs)=>{
    const path=[q.indexOf(first)];let prev=first;
    for(const [x,y,z,ww,dd,name,kind] of specs){
      const o=villageFeature(x,y,z,ww,dd,name,kind,district);
      villageLink(prev,o);prev=o;path.push(q.push(o)-1);
      jungleRouteKnot(stat,x,y,z,0,.91);
    }
    pickup(prev,"diamond",0,0);
    villageLink(prev,last);path.push(q.indexOf(last));j.paths.push(path);
  };
  route(weir,from,to,[
    [-20.25,2.14,b.z+4.20,4.0,4.1,"Sluice Stones · First Tooth","stone"],
    [-21.12,2.39,b.z-.91,4.25,4.1,"Sluice Stones · Split Tooth","stone"],
    [-18.25,2.78,b.z-6.62,4.32,4.4,"Sluice Stones · Last Tooth","stone"],
  ]);
  const roof=j.districts[4],r=roof.route[2],t=roof.route[3];
  const z=r.z-r.d*.5;
  route(roof,r,t,[
    [r.x-r.w*.5-2.95,r.y+.79,z+3.45,4.5,4.5,"Twisted Crown · Lower Bough","crown"],
    [r.x-r.w*.5-2.76,r.y+1.69,z-2.63,4.8,4.65,"Twisted Crown · Fork","crown"],
    [r.x-r.w*.5+2.01,r.y+2.77,z-7.64,4.7,4.7,"Twisted Crown · High Bough","crown"],
  ]);
  place(b.x,b.y,b.z+3.4,3.8,"Blackwater Sluice · Across the bridge, or west by the stones.");
  place(r.x-r.w*.27,r.y,z+3.0,2.8,"Twisted Crown · Follow the knots into the boughs.");
}
function buildLoomRoute(j){
  const district=j.districts[3],road=district.route[2],join=district.route[4],
    z=road.z-4.9,low=road.y,upper=13.80;
  const dock=villageFeature(4.05,low,z+.36,4.1,5.2,"Loom Walk · Loading Balcony","ashStair",district);
  const x=9.02, zz=z-1.42, a=group(world,x,low,zz);
  const car={a,x,y:low,z:zz,w:5.09,d:4.71,base:x,type:"jungle",jungle:"Loom Walk · Counterweight",
    links:[],bottom:low-.47,village:district,loomCar:true,prevY:low};
  platforms.push(car);
  belfryPart(a,cube,"grain",0,-.16,0,car.w,.30,car.d);
  for(let i=0;i<10;i++){
    const dz=((i+.5)/10-.5)*car.d;
    belfryPart(a,cube,i%3?"bambooSkin":"grain",0,-.06,dz,car.w+.03,.12,car.d/10-.031);
  }
  for(const s of [-1,1]){
    for(const dx of [-2.26,2.26])
      rootBranch(a,"mirePalm",dx,-.35,s*1.98,dx,.88,s*1.98,.17,.17);
    for(const k of [-1,1])
      rootBranch(a,"cooper",k*2.34,.65,s*2.08,k*1.25,.65,s*2.08,.16);
  }
  const hitch=belfryPart(a,needleColumn,"pall",.98,.15,-1.1,.38,.32,.38);
  hitch.rotation.y=.72;
  batch(a);
  const high=villageFeature(9.42,upper,z-7.5,5.43,5.16,"Loom Walk · Upper Landing","rafter",district);
  const ridge=villageFeature(13.45,upper+.52,z-13.75,6.1,5.3,"Loom Walk · Drying Roof","rafter",district);
  const drop=villageFeature(12.5,12.42,z-20.34,4.8,5.25,"Loom Walk · Split Rafter","rafter",district);
  const lookout=villageFeature(13.15,10.05,z-28.78,5.32,6.12,"Loom Walk · Spool House","rafter",district);
  const path=[road,dock,car,high,ridge,drop,lookout,join];
  for(let i=1;i<path.length;i++)villageLink(path[i-1],path[i]);
  j.q.push(dock,car,high,ridge,drop,lookout);
  for(const q of [dock,high,ridge,drop,lookout])
    jungleRouteKnot(stat,q.x,q.y+.013,q.z,.23,.91);
  for(const q of [ridge,lookout])pickup(q,"diamond",0,0);
  for(let i=0;i<5;i++)jungleRouteKnot(stat,road.x+1.22+i*1.60,road.y+.012,
    road.z+1.73-i*.89,-.88,.84+i*.065);
  place(road.x+1.75,road.y,road.z+1.2,3.8,"Loom Walk · Pale knots lead east, above the Thread Houses.");
  place(dock.x,dock.y,dock.z+.49,2.9,"Counterweight · Stand on the platform to ride.");
  place(high.x,high.y,high.z+.74,2.62,"Follow the drying roofs, then drop back to the road.");
  const winch=group(stat,x,upper+3.46,zz);
  for(const s of [-1,1]){
    const xx=s*(car.w*.5+.51);
    rootBranch(winch,"mirePalm",xx,-12.1,.35,xx,.37,.35,.47,.42);
    rootBranch(winch,"mirePalm",xx,-12.1,-.79,xx,.41,-.79,.44,.47);
    rootBranch(winch,"pall",xx,-2.86,.42,xx,-2.86,-1.3,.115);
  }
  rootBranch(winch,"cooper",-3.14,0,.12,3.14,0,.12,.56,.52);
  // Split side awnings leave the carrier and its landing in the chase
  // camera's clear column. A full roof hid the player on the upper deck.
  for(const s of [-1,1]){
    const hood=belfryPart(winch,villageRoof,"palmThatch",s*3.48,.88,-.99,2.23,1.46,4.27);
    hood.rotation.z=s*.235;
  }
  const drum=group(world,x,upper+3.0,zz+.31);
  belfryPart(drum,needleColumn,"wetOnyx",0,0,0,.68,.81,.68).rotation.x=pi*.50;
  belfryPart(drum,hoop,"grain",0,0,.41,1.14,1.14,.28);
  for(let i=0;i<6;i++)rootBranch(drum,"pall",0,0,.55,.49*sin(i*pi/3),.49*cos(i*pi/3),.55,.072);
  batch(drum);
  const ropeHeight=upper+2.86,ropes=[];
  for(const s of [-1,1]){
    const rope=belfryPart(world,needleColumn,"pall",x+s*1.65,(ropeHeight+low)*.5,zz-.31,.065,1,.065);
    ropes.push(rope);
  }
  const lamp=mesh(world,gem,0xe68c47,x-.79,low+1.13,zz+.71,.14,.24,.14,false);
  const crest=mesh(world,gem,0xe7be74,high.x+.96,upper+.91,high.z+1.11,.22,.38,.21,false);
  const bob=belfryPart(world,needleColumn,"wetOnyx",x+4.03,upper-1.18,zz-.4,.65,1.33,.72);
  for(const [i,q] of [high,ridge,lookout].entries()){
    const s=i===2?1:-1;
    for(let k=0;k<4;k++){
      const f=-(k-1.5)*.136;
      rootBranch(stat,k%2?"maw":"pall",q.x+s*(q.w*.5+.14),q.y-.04,q.z+f*q.d,
        q.x+s*(q.w*.5+.20),q.y-.96-.26*sin(k*2),q.z+f*q.d-.22,.075,.059);
    }
  }
  villageBrazier(j,road,road.x+3.99,road.z+.21,false);
  villageBrazier(j,dock,dock.x+.97,dock.z+.78,false);
  lightPool(dock.x,low+1.5,dock.z,0xba7846,6.9,6.8,false);
  lightPool(high.x,high.y+1.35,high.z+1.1,0xc59b63,8.4,6.7,false);
  j.loom={path,car,drum,ropes,bob,lamp,crest,ropeHeight,upper,low,high,ridge,t:0,state:"dock"};
  loomVisual(j.loom);
}
function loomVisual(h){
  const {car,upper,low,ropeHeight}=h, u=clamp((car.y-low)/(upper-low),0,1);
  h.drum.rotation.z=u*5.36;
  h.bob.position.y=upper-1.18-(upper-low)*u;
  for(const r of h.ropes){
    const len=max(.1,ropeHeight-car.y-.34);
    r.position.y=ropeHeight-len*.5;r.scale.y=len;
  }
  h.lamp.position.y=car.y+1.13;
  h.lamp.visible=h.state==="dock" || h.state==="arm";
  h.crest.visible=h.state==="crest";
}
function loomStep(h,dt){
  const q=h.car,close=abs(p.z-q.z)<32 && abs(p.x-q.x)<22;
  for(const item of [q.a,h.drum,h.bob,...h.ropes])item.visible=close;
  if(!close){
    h.lamp.visible=h.crest.visible=false;
    if(h.state!=="dock"){
      h.state="dock";h.t=0;q.a.position.y=q.y=q.prevY=h.low;q.bottom=q.y-.47;
    }
    return;
  }
  const aboard=floor===q && inside(q,p.x,p.z,.14);
  let y=q.y;
  if(h.state==="dock"){
    if(aboard){h.t=0;h.state="arm";strikeSound("iron",.74,.23);}
  }else if(h.state==="arm"){
    if(!aboard){h.state="dock";h.t=0;}
    else if((h.t+=dt)>=.29){h.state="rise";h.t=0;noiseSweep(180,421,.67,.15);}
  }else if(h.state==="rise"){
    h.t+=dt;y=h.low+(h.upper-h.low)*smooth(clamp(h.t/1.82,0,1));
    if(h.t>=1.82){h.state="crest";h.t=0;strikeSound("bellPlate",.70,.22);}
  }else if(h.state==="crest"){
    // The full grace window applies even if the player spent it lining up.
    if((h.t+=dt)>2.35){h.state="return";h.t=0;}
  }else{
    h.t+=dt;y=h.upper+(h.low-h.upper)*smooth(clamp(h.t/1.54,0,1));
    if(h.t>=1.54){h.state="dock";h.t=0;}
  }
  q.prevY=q.y;
  if(aboard)p.y+=y-q.y;
  q.y=q.a.position.y=y;q.bottom=y-.47;
  loomVisual(h);
}

function villageBamboo(q,side,z,len,h,phase){
  const x=q.x+side*(q.w*.5-.20),a=group(stat,x,q.y,z);
  for(let i=0;i<Math.floor(len/.37);i++){
    const t=-len/2+.24+i*.37,j=.105*sin(i*4.83+phase),tall=h+.27*sin(i*2.7+phase);
    rootBranch(a,i%5===1?"root":"bambooSkin",j,-.27,t,j+.133*cos(i),tall,t+.1*sin(i),.19+.04*sin(i)**2);
  }
  for(const yy of [.40,h*.65])
    rootBranch(a,"root",-.11,yy,-len*.51,-.14,yy+.08,len*.51,.145);
  for(const t of [-len*.30,len*.30]){
    rootBranch(a,"pall",-.17,.13,t+.4,-.17,h*.93,t-.4,.066);
    witchStitch(a,-.10,h*.71,t,.69);
  }
  if(h>1.8){
    const panel=belfryPart(a,cube,"wovenPalm",side*.06,h*.56,-len*.24,.08,h*.61,len*.43);
    panel.rotation.x=.021*sin(phase);
  }
  wharfBarrier(x,z,.56,len,q.y+h-.16);
}
function villageBush(x,y,z,s,phase){
  // Wide jagged clumps break the silhouette with a dozen textured triangles per fold.
  for(let i=0;i<6;i++){
    const u=i*2.39+phase;
    const leaf=belfryPart(stat,mireFern,i%4?"mireFrond":"oliveFrond",x+.37*s*cos(u),y+(i%3)*s*.23,
      z+.35*s*sin(u),s*(1.17+.28*sin(i)**2),s*.73,s*1.17);
    leaf.rotation.set(.16+.48*sin(u),u,.23*sin(i*2.7),"YXZ");
  }
}
function villageRainforest(j){
  for(const [i,d] of j.districts.entries())for(const [k,q] of d.route.entries()){
    if(i!==2 && k!==6 && [1,3,5].includes(k)){
      const s=(i+k)%2?-1:1;
      villageBamboo(q,s, q.z+q.d*.265, min(9.4,q.d*.33),i>=4?1.52:2.17,k+3*i);
    }
    if(i!==2 && i!==4 && k!==6){
      const s=(i+k)%2?-1:1, z=q.z+q.d*.12, x=q.x+s*q.w*.27;
      villageBush(x,q.y-.19,z,.92+k%3*.15,1.8+k);
      belfryPart(stat,swampSkirt,"peat",x,q.y+.005,z+.91,1.39,.18,2.24).rotation.y=.56*i+k;
      if(k%2===0)villageBrazier(j,q,x-s*.64,z-3.1,false);
      if(i===1 || i===3){
        const g=group(stat,x+s*.23,q.y,z+1.18);
        for(let l=0;l<3;l++){
          const a=belfryPart(g,round,l===1?"pall":"templeClay",s*(l-1)*.57,.23,.49*cos(l*2),.42,.51+.14*l,.44);
          a.rotation.z=.16*sin(l*3+k);
        }
      }
    }
    for(const s of [-1,1]) {
      const ph=i*2.13+k*2.39+s*.64;
      for(let n=0;n<3;n++){
        const z=q.z+q.d*(.35-n*.34)+.69*sin(ph+n*3), xx=q.x+s*(q.w*.5+1.28+.58*cos(ph+n));
        const routeClear=(i===3 && s>0 && (k>=2 && k<=4 || k===1 && n===2)) ||
          i===4 && (s<0 && k===2 || (k===3 && n===2) || (k===4 && n===0));
        if(!routeClear && (i!==2 || n===1))villageBush(xx,q.y-.66-.47*(n%2),z,1.42+.5*sin(ph+n)**2,ph+n*1.32);
        if(!routeClear && (i===2?n===0:(i+k+n+(s>0?1:0))%3!==0))
          mirePalm(xx+s*(2.3+.59*n),q.y-(i===2?3.2:3.85),z+1.68,
            1.17+.31*sin(ph+n)**2,ph+n*2.7,n!==1);

      }
    }
  }
}
function villageWildlife(j){
  for(const [zone,i,s] of [[0,0,1],[1,3,-1],[2,2,1],[3,2,-1],[4,2,1],[5,1,-1]]){
    const q=j.districts[zone].route[i],pack={ready:0};
    if(zone===2 || zone===4)for(const k of [-1,1])mireHunter(q,"bat",q.x+k*q.w*.25,q.z+2.2+k*1.1,k,pack);
    if(zone!==4)mireHunter(q,"beetle",q.x+s*q.w*.28,q.z-4.1,s);
  }
  for(const [zone,k] of [[0,6],[2,0],[4,5],[5,4]]){
    const q=j.districts[zone].route[k];
    mireHunter(q,"beetle",q.x-q.w*.23,q.z-3.2,-1);
  }
}

function villageLandmarkPass(j){
  const [hamlet,market,weir,thread,roofs,ember]=j.districts.map(v=>v.route);
  // Footing and route hints first; all important silhouettes sit to the
  // side of the player's sightline rather than above the chase camera.
  for(const [q,x,z,s] of [[hamlet[2],.37,.06,1],[market[3],-.26,.22,-1],[thread[3],.29,.19,1]]){
    const xx=q.x+q.w*x,zz=q.z+q.d*z,g=group(stat,xx,q.y,zz);
    g.rotation.y=s*.49;
    for(const side of [-1,1]){
      rootBranch(g,"mirePalm",side*1.52,-.30,-.99,side*1.43,2.78,-.91,.24,.25);
      rootBranch(g,"mirePalm",side*1.52,-.32,.93,side*1.42,2.34,.86,.27,.25);
      rootBranch(g,"root",side*1.53,2.31,.84,side*1.51,2.73,-.91,.15);
    }
    const sail=belfryPart(g,cube,q===thread[3]?"maw":"wovenPalm",0,2.57,0,3.54,.12,2.52);
    sail.rotation.x=-.24;
    belfryPart(g,cube,"cooper",.12,.62,-.09,2.89,.18,1.53);
    for(let i=0;i<4;i++){
      const n=(i-1.6)*.61;
      belfryPart(g,i===2?gem:round,i===3?"pall":"templeClay",n,.89,-.21+.38*sin(i*3),
        .49,.41+.13*(i%3),.52).rotation.y=i*1.76;
    }
    wharfBarrier(xx,zz,2.45,.82,q.y+.7);
    villageBrazier(j,q,xx-s*1.67,zz+.31,false);
  }
  // Split-colored shutters and curtained shopfronts define a real narrow
  // street on one side of the Market, with a clear sprint line opposite.
  for(const [k,q] of [[0,market[2]],[1,market[3]],[2,market[4]]]){
    const x=q.x+q.w*.22,z=q.z-q.d*.12,g=group(stat,x,q.y,z);
    for(const s of [-1,1]){
      const zz=s*1.95;
      rootBranch(g,"mirePalm",-.9,-.08,zz,-.84,2.77,zz,.235,.21);
      rootBranch(g,"mirePalm",1.01,-.09,zz,.94,2.67,zz,.26,.23);
    }
    const sail=belfryPart(g,cube,k===1?"maw":"wovenPalm",.07,2.62,0,2.51,.115,4.27);
    sail.rotation.z=.16;
    belfryPart(g,cube,"cooper",.11,.48,0,1.98,.67,3.55);
    for(let i=0;i<6;i++)belfryPart(g,cube,k%2?"pall":"grain",.78,1.84,(i-2.5)*.51,
      .16,1.16+.10*sin(i*2.7),.48).rotation.y=.19*sin(i*2.37+k);
    wharfBarrier(x,z,1.79,3.53,q.y+.83);
  }
  const store=j.districts[1].side[2];
  place(store.x,store.y,store.z+2.6,2.4,"The shutters have latches on the outside.");
  place(thread[3].x-2.65,thread[3].y,thread[3].z+4.4,2.8,
    "The red thread runs into the doors. It never runs out.");
  const threshold=ember[5], r=ember[6];
  // The funeral avenue lets the split towers emerge one layer at a time.
  for(const [k,stair] of j.ashStair.entries()){
    jungleRouteKnot(stat,stair.x,stair.y,stair.z,-.6,.89);
    if(k!==1)villageBrazier(j,stair,stair.x+(k===0?-1:1)*2.22,stair.z+.79,false);
  }
  for(const [k,q] of [[0,threshold],[1,r]]){
    for(const s of [-1,1]){
      const x=q.x+s*(3.45+k*.49),z=q.z+q.d*.12;
      for(let n=0;n<3;n++){
        const w=2.12-n*.40;
        belfryPart(stat,cube,n===1?"wetOnyx":"templeClay",x,q.y+.20+n*.33,z,w,.42,1.62-n*.24);
      }
      const obelisk=belfryPart(stat,needleColumn,"templeClay",x,q.y+1.92,z,
        .93,1.82,.91);
      obelisk.rotation.y=s*.70;
      belfryPart(stat,gem,"pall",x,q.y+3.09,z,.60,1.01,.57).rotation.z=s*.16;
      mireEffigyPost(x+s*2.7,q.y,z-.57,s*.88,1.13);
      villageBrazier(j,q,x-s*.44,z+2.08,false);
    }
  }
  const last=j.court;
  // A segmented courtyard mosaic marks the safe center but never competes
  // with the Choir's attack cues. Warm reflections point toward the exit.
  for(let i=0;i<28;i++){
    const a=2*pi*i/28,r=12.25;
    belfryPart(stat,cube,i%4?"wetOnyx":"templeClay",sin(a)*r,last.y+.012,last.z+cos(a)*r,
      1.77,.028,.25).rotation.y=a;
  }
  place(roofs[3].x,roofs[3].y,roofs[3].z-2.2,3.65,"Rafter Teeth · Follow the pale knots across the roofs.");
  for(const [i,q] of j.rooftops.entries()){
    jungleRouteKnot(stat,q.x,q.y+.015,q.z+.42,0,.91);
    pickup(q,i===1?"diamond":"coin",0,0);
  }
  // Bank lamps show the wheel from either approach, without lighting the
  // surrounding forest. The stone route stays outside its reach.
  villageBrazier(j,weir[2],j.bridge.x-2.44,weir[2].z-weir[2].d*.5+.56,false);
  villageBrazier(j,weir[3],j.bridge.x+2.32,weir[3].z+weir[3].d*.5-.76,false);
  const a=weir[3];pickup(a,"heal",1.3,1.8).reserveAtFull=true;
  for(const [dx,dz,size] of [[-5.0,5.9,1.21],[5.7,-5.7,1.13],[-5.7,-4.6,1.32]]){
    const x=j.bridge.x+dx,z=j.bridge.z+dz,y=j.creek.y;
    mirePalm(x,y-.68,z,size,-dx*.43);
    villageBush(x,y+.10,z+1.3,1.83,dx*.48);
    swampRushes(x+1.2,y+.09,z-.2,dz,1.02);
  }
  buildSluice(j);
}

function buildSluice(j){
  const q=j.bridge, x=q.x+q.w*.5+.92,z=q.z-.44,y=q.y;
  const housing=group(stat,x,y,z);
  rootBranch(housing,"mirePalm",0,-3.05,-.76,0,1.98,-.76,.48,.52);
  rootBranch(housing,"mirePalm",0,-3.06,.76,0,1.98,.76,.48,.52);
  rootBranch(housing,"cooper",0,1.89,-1.02,0,1.89,1.04,.36,.78);
  const shaft=group(world,x,y+.87,z);
  belfryPart(shaft,hoop,"wetOnyx",0,0,0,2.26,2.26,.28);
  belfryPart(shaft,needleColumn,"root",0,0,0,.45,.77,.45).rotation.x=pi*.50;
  for(let n=0;n<7;n++){
    const a=n*2*pi/7;
    rootBranch(shaft,"cooper",0,0,0,sin(a)*1.03,cos(a)*1.03,0,.125);
  }
  batch(shaft);
  const beam=group(world,x,y+.61,z),span=q.w+.18;
  rootBranch(beam,"grain",0,0,0,-span-.82,0,0,.32,.30);
  for(let i=0;i<5;i++){
    const mx=-1.24-i*.91;
    const plate=belfryPart(beam,cube,i===3?"maw":"wetOnyx",mx,0,.025,.66,.27,.45);
    plate.rotation.y=.11*sin(i*3.1);
  }
  belfryPart(beam,gem,"tooth",-span-.73,0,0,.39,.45,.42);
  batch(beam);
  const mark=windMesh(world,"lane",0xd19156);
  mark.rotation.y=-pi/2;
  mark.position.set(x-.87,y+.041,z);
  mark.scale.set(.51,1,span);
  mark.visible=false;
  const eye=mesh(world,gem,0xffbf6f,x-.43,y+1.43,z+.6,.17,.19,.16,false);
  eye.visible=false;
  j.sluice={q,x,y,z,shaft,beam,mark,eye,state:"idle",t:0,tagged:false};
  beam.position.y=y-1.08;beam.visible=false;
  place(q.x,q.y,q.z+4.25,2.6,"Blackwater Sluice · The paddle rises at the rattle.");
}
function sluiceStep(j,dt){
  const h=j.sluice;
  if(!h)return;
  const {q,x,y,z,shaft,beam,mark,eye}=h, dz=p.z-z;
  const visible=abs(dz)<30 && abs(p.x-x)<24;
  shaft.visible=visible;
  if(!visible){
    h.state="idle";h.t=0;h.tagged=false;beam.visible=mark.visible=eye.visible=false;
    return;
  }
  const crossing=abs(dz)<9.15 && abs(p.x-q.x)<q.w*.5+.55 && abs(p.y-y)<2.35;
  if(h.state==="idle" && crossing){
    h.state="warn";h.t=.60;h.tagged=false;
    mark.visible=eye.visible=true;
    strikeSound("iron",.54,.29);
  }
  if(h.state==="idle"){shaft.rotation.z=.099*sin(time*1.7);return;}
  h.t-=dt;
  if(h.state==="warn"){
    const f=clamp(1-h.t/.60,0,1);
    shaft.rotation.z=-f*.73;
    beam.visible=true;beam.position.y=y-1.08+f*.23;
    const pulse=.80+.25*sin(time*20);
    eye.scale.set(.24*pulse,.30*pulse,.24*pulse);mark.scale.x=.46+pulse*.11;
    if(h.t<=0){h.state="sweep";h.t=.53;strikeSound("iron",.78,.26);}
  }else if(h.state==="sweep"){
    const f=clamp(1-h.t/.53,0,1);
    const lift=sin(pi*f);
    const lastY=beam.position.y;
    shaft.rotation.z=-.73+pi*f;
    beam.position.y=y-.85+lift*1.60;
    // One fixed obstruction, matched to the moving mesh. A normal jump
    // clears the top; arriving after the noise is a valid second option.
    if(!h.tagged && abs(dz)<.57 && abs(p.x-q.x)<q.w*.5+.19 &&
      p.y<max(lastY,beam.position.y)+.23 && p.y+1.03>min(lastY,beam.position.y)-.23){
      h.tagged=true;hurt(1);
    }
    if(h.t<=0){h.state="rest";h.t=1.36;beam.visible=mark.visible=eye.visible=false;}
  }else{
    shaft.rotation.z=2.41-(1-clamp(h.t/1.36,0,1))*2.41;
    if(h.t<=0)h.state="idle";
  }
}

function jungleBeacon(q,x,z,kind="amber"){
  const g=group(stat,q.x+x,q.y,q.z+z), warm=kind==="amber",
    tint=warm?0xe1ad6e:0xccdcc0;
  belfryPart(g,needleColumn,"verde",0,.58,0,.47,1.22,.48).rotation.y=.32;
  belfryPart(g,tube,"forge",0,1.24,0,.42,.19,.42);
  mesh(g,gem,tint,0,1.39,0,warm?.18:.26,.35,.19,false);
  if(!warm)jungleRouteKnot(g,0,.055,.46,0,.78);
  lightPool(g.position.x,q.y+1.6,g.position.z,tint,warm?8.5:7.6,9.3,false);
}
function dressJungleTrail(j){
  const q=j.q;
  // A fork in the ground, not in a tooltip: stone lamps to the ossuary,
  // wax-white trail knots on the fast root route.
  const trail=[[0,0,-1.7],[1,0,2],[2,-6.4,-3.3],[2,6.4,-3.3],[3,1.4,-1.6],
    [5,-3.35,-1.2],[6,-1.5,-1.6],[8,3.8,-1.2],[9,-4.8,1.15],
    [10,-1.9,-1.85],[12,1.6,-1.85],[13,3.6,.6],[14,2,-1.75],
    [15,3.3,-1.45],[16,-6.6,2.4],[17,2.9,-2.4],[18,-9.6,7.15],[18,9.6,7.15]];
  for(const [i,x,z] of trail)jungleBeacon(q[i],x,z,[6,8,2].includes(i) && x>0 || i===6?"wax":"amber");
  for(const [i,x,z] of [[1,-3.9,.45],[2,-4.4,1.55],[5,1.9,1.45],[9,4.7,1.4],[13,-3.2,1.2],[16,5.6,1.7],[18,-9,9.1]])
    pickup(q[i],"heal",x,z).reserveAtFull=true;
  crate(q[4],-2.6,.95,true);
  chest(q[19],1.46,-1.25);
  pickup(q[19],"diamond",.05,1.19);
  for(const i of [1,6,7,8,10,12,14,15,17]){
    const b=q[i];
    for(let k=0;k<4;k++)pickup(b,"coin",.29*sin(i*.5+k*.6),(1.5-k)*1.01);
  }
  for(const [i,x,z,r,words] of [
    [0,0,.5,2,"The Hollow Canopy · The red threads disappear into the crowns."],
    [2,0,-.8,2.6,"Lanterns: the Ossuary. White knots: the running roots."],
    [9,0,1.1,2.85,"The Heartroot · Follow the lamps up into the crowns."],
    [13,2.1,1.0,2.1,"A chest hangs off the eastern bough."],
    [16,0,1.9,2.6,"The Widow's Porch · The old road ends in the roots."],
  ])place(q[i].x+x,q[i].y,q[i].z+z,r,words);
}

function jungleArch(q,z,k){
  const g=group(stat,q.x,q.y,q.z+z);
  // A wedge of terracotta split by the tree. Jump path stays completely clear.
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const a=belfryPart(g,needleColumn,i%2?"templeClay":"granite",s*(4.15-.16*i),
        i*.93+.36,.10*sin(i*3),1.85-.09*i,1.08,1.89);
      a.rotation.set(.07*sin(i+s),.14*i,.05*s);
    }
    rootBranch(g,"mirePalm",s*5.2,-1,.88,s*3.97,2.1,.55,.72,.92);
    rootBranch(g,"mirePalm",s*3.97,2.1,.55,s*3.39,4.52,.23,.55,.70);
    rootBranch(g,"mirePalm",s*3.39,4.52,.23,s*.28,5.73,-.64,.59,.63);
    for(let i=0;i<4;i++){
      rootBranch(g,"pall",s*(.64+i*.58),5.41-i*.15,-.53,s*(.63+i*.58),4.10-i*.12,-.46,.035);
      const mask=belfryPart(g,gem,"tooth",s*(.63+i*.58),4.04-i*.12,-.45,.29,.45,.16);
      mask.rotation.z=.27*sin(i*1.9+k);
    }
  }
  belfryPart(g,needleColumn,"templeClay",0,5.14,-.12,1.35,1.5,1.09).rotation.y=.3;
}
function jungleButtress(q,side,i){
  const x=q.x+side*(q.w*.5+3.00),z=q.z+sin(i*1.64)*q.d*.26;
  const g=group(stat,x,q.y,z);
  const height=q.y+10.2,lean=sin(i*5.3)*.65;
  rootBranch(g,"mirePalm",side*1.18,-height,1.45,.13,-2.14,-.38,2.75,2.4);
  rootBranch(g,"root",.13,-2.18,-.38,lean,.98,0,1.61,1.52);
  rootBranch(g,"mirePalm",lean,.98,0,side*.17,6.1,-.38,1.47,1.3);
  rootBranch(g,"mirePalm",side*.17,6.1,-.38,side*.9,9.28,-1.23,.89,1.09);
  for(let n=0;n<3;n++){
    const far=n!==1,off=far?side:-side;
    rootBranch(g,"root",lean,.73+n*1.37,.1,off*(2.5+.25*n),-.48+n*1.7,-1.55+n*2.35,.61,.78);
  }
  for(let n=0;n<7;n++){
    const leaf=belfryPart(g,mireFern,n%3?"mireFrond":"oliveFrond",side*.2,6.8+.38*(n%3),-.59,
      2.8+.43*n,2.12,4.07+.31*n);
    leaf.rotation.set(-.37+.52*sin(i+n),n*2.39+i*.41,.11*sin(n*3),"YXZ");
  }
  mireFernBed(x-side*.77,q.y-.24,z+2.3,1.58+.3*sin(i),i*.97+side);
}
function jungleScenery(j){
  const q=j.q;
  for(const [i,z] of [[0,-11.7]])jungleArch(q[i],z,i);
  for(let i=0;i<20;i++){
    const a=q[i];
    for(const s of [-1,1]){
      if(i!==19 && (i<=2 || (i+s)%3!==0) && !(i>=10 && i<=15 && s>0 && i%2===1))jungleButtress(a,s,i);
      const mx=a.x+s*(a.w*.5+3.1),mz=a.z-2.65;
      mireFernBed(mx,a.y-.41,mz,i===2||i===9?2.45:1.9,i*1.9+s);
      if(a.skin==="temple"){
        // Ribbed masonry hangs below the ledge, held up by roots.
        for(let l=0;l<3;l++){
          const b=belfryPart(stat,needleColumn,l%2?"granite":"templeClay",a.x+s*(a.w*.47-.22),a.y-2.55-l*.88,
            a.z+a.d*(l/3-.33),1.47,4.3+l*.57,2.2);
          b.rotation.y=l*.66;
        }
      }
    }
    if([1,3,4,5,8,9,13,16,17].includes(i)){
      mireEffigyPost(a.x-a.w*.38,a.y,a.z-a.d*.22,.28,1.12);
      for(let n=0;n<3;n++)witchStitch(stat,a.x+a.w*.29,a.y,a.z+1.4-n*.73,1.19);
    }
  }

}

// The village is cut into a ravine. This layer is static scenery, not
// support: the ledges and deliberate gaps are still v89's collision shapes.
const jungleRavineWater = (()=>{
  const g=new T.PlaneGeometry(1,1,4,4).rotateX(-pi*.5),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3,uv.getY(i)*3);
  return g;
})();
function jungleDeepWater(y){
  const n=32;
  for(let x=Math.floor((extent.minX-18)/n);x<=Math.ceil((extent.maxX+18)/n);x++)
    for(let z=Math.floor((extent.minZ-36)/n);z<=Math.ceil((extent.maxZ+36)/n);z++)
      belfryPart(stat,jungleRavineWater,"ravineWater",n*x,y,n*z,n,1,n);
}

function buildJungleLandscape(j){
  const bed=pitDepth(12)-.65, chunks=new Map(), profile=[];
  const data=(x,z,finish)=>{
    const index=Math.floor(z/32), xbin=renderer.isWebGLRenderer?0:Math.floor(x/16),key=index+":"+xbin+":"+finish;
    if(!chunks.has(key))chunks.set(key,{index,finish,xyz:[],uv:[]});
    return chunks.get(key);
  };
  const tile=(finish,a,b,c,d,flip=false,s=5)=>{
    const out=data((a[0]+b[0]+c[0]+d[0])*.25,(a[2]+b[2]+c[2]+d[2])*.25,finish);
    // Project texture in world units. A forty-metre buttress doesn't
    // stretch a palm-sized patch of texture from rim to river.
    const useZ=abs(a[2]-b[2])>abs(a[0]-b[0]),side=abs(a[1]-d[1])>abs(a[0]-d[0])+abs(a[2]-d[2]);
    // Short faces survive the Canvas renderer's near-plane rejection.
    const blend=(v,w,t)=>v.map((q,i)=>q+(w[i]-q)*t);
    const length=(v,w)=>hypot(v[0]-w[0],v[1]-w[1],v[2]-w[2]);
    const cols=max(1,Math.ceil(max(length(a,b),length(d,c))/7)),
      rows=max(1,Math.ceil(max(length(a,d),length(b,c))/7));
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const point=(k,l)=>blend(blend(a,b,k/cols),blend(d,c,k/cols),l/rows);
      const aa=point(i,j),bb=point(i+1,j),cc=point(i+1,j+1),dd=point(i,j+1);
      for(const v of flip?[aa,cc,bb,aa,dd,cc]:[aa,bb,cc,aa,cc,dd]){
        out.xyz.push(...v);
        out.uv.push(v[useZ?2:0]/s,(side?v[1]:useZ?v[0]:v[2])/s);
      }
    }
  };
  const rim=[
    [-.49,-.50],[-.12,-.50],[.29,-.50],[.50,-.46],[.50,-.06],[.50,.34],[.44,.50],
    [.09,.50],[-.32,.50],[-.50,.44],[-.50,.04],[-.50,-.32],
  ];
  for(const [i,q] of j.q.entries()){
    if(q.maze || q.loomCar || ["bridge","rafter","crown"].includes(q.villageFeature))continue;
    const wet=villageWaterHeight(j,q.x,q.z),foot=wet===false?bed:wet-1.6;
    if(q.y<foot+.55)continue;
    const depth=q.y-foot,rock=q.skin==="temple" || q.villageRadius || q.villageFeature==="ashStair",
      ring=q.villageRadius ? Array.from({length:20},(_,k)=>[sin(-k*pi*.1)*.5,cos(k*pi*.1)*.5]) : rim,
      shoulder=q.villageFeature==="stone"?.80:1,
      rings=[0,1,2,3].map(t=>ring.map(([u,v],k)=>{
        const hum=sin(k*5.31+i*2.39), seam=cos(k*3.94-i*1.72);
        const widen=t===0?.97:t===1?.96:t===2?1.08+.08*hum:1.25+.13*hum;
        const dz=t===0?0:t===1?min(1.7,depth*.29)+seam*.25:
          t===2?max(depth*.49,min(depth*.69,3.8))+seam*.71:depth;
        return [q.x+u*q.w*widen*shoulder+(t>1?hum*.39*t:0),
          q.y-.20-dz,q.z+v*q.d*widen*shoulder+(t>1?seam*.48*t:0)];
      }));
    for(let t=0;t<3;t++)for(let k=0;k<ring.length;k++){
      const n=(k+1)%ring.length, a=rings[t],b=rings[t+1];
      tile(t===0&&rock?"ravineAshlar":t===2?"ravineCut":"ravineSlate",a[k],a[n],b[n],b[k],false,5.1);
    }
    // Roots visibly cross the face rather than hanging beneath the platform.
    if(!q.villageRadius && q.w>7)for(const side of [-1,1]){
      const x=q.x+side*(q.w*.5-.08),ph=i*3.7+side,z=q.z+q.d*.24*sin(ph);
      const h=min(depth*.69,8.0),s=side;
      rootBranch(stat,"root",x-s*.67,q.y-.24,z+.64,x+s*.47,q.y-h*.38,z-.58,.52,.56);
      rootBranch(stat,"mirePalm",x+s*.47,q.y-h*.38,z-.58,x+s*.95,q.y-h,z+.67,.36,.44);
      if(rock || i%3===0)rootBranch(stat,"root",x+s*.39,q.y-h*.38,z-.57,x+s*.82,q.y-h*.71,z-2.1,.19,.25);
    }
  }
  // The dressed thresholds sit on rock bridges below the real treads.
  // Leave the raised sluice, roof leaps and side jumps visibly open.
  for(const {front,back,x,w,near,far} of j.walkJoins){
    if(front.villageFeature==="bridge" || back.villageFeature==="bridge")continue;
    const top=min(front.y,back.y)-.49, dz=near-far;
    if(dz<.035)continue;
    const cap=min(w*.40,4.35),foot=cap+.51;
    for(const s of [-1,1]){
      const a=[x+s*cap,top,near+.19],b=[x+s*cap,top,far-.19],
        c=[x+s*foot,bed,far-.72],d=[x+s*foot,bed,near+.72];
      tile("ravineSlate",a,b,c,d,s>0);
    }
  }
  // Worn courses at the two visible faces of the switchback, roots
  // wrapping the old foundations instead of a bare repeating vertical plane.
  for(const [i,q] of j.ashStair.entries())for(const s of [-1,1]){
    const x=q.x+s*(q.w*.5-.07), m=q.z+.34*sin(i*2.7+s);
    for(let n=0;n<4;n++){
      const y=q.y-.97-n*.88;
      const stone=belfryPart(stat,cube,n%3===0?"wetOnyx":"ravineAshlar",
        x+s*.11*cos(i+n),y,m+(.22+.12*n)*sin(n*2.4),.46,.80,q.d*(.89-.055*n));
      stone.rotation.y=.035*sin(n*3);
    }
    const bx=x+s*.67;
    rootBranch(stat,"root",x-s*.36,q.y-.19,m+1.16,bx,q.y-2.61,m-.38,.46,.57);
    rootBranch(stat,"mirePalm",bx,q.y-2.61,m-.38,x+s*1.03,q.y-6.89,m+.73,.33,.41);
    rootBranch(stat,"root",bx,q.y-2.64,m-.38,x+s*.84,q.y-4.24,m-1.6,.19,.31);
  }
  for(const [i,q] of j.rooftops.entries()){
    for(const s of [-1,1]){
      const x=q.x+s*q.w*.33,z=q.z+.34*s;
      const dx=1.15+.3*i;
      rootBranch(stat,"mirePalm",x,q.y-9.62,z,x+s*dx,bed+.1,z+.78,.59,.63);
    }
  }
  // Bank silhouettes run the length of the ravine, not just behind each
  // separate platform. Their inner edges track every route, including the
  // optional roofs. The first rise is well below and outside the walk.
  const path=j.paths[0].map(i=>j.q[i]);
  for(let z=32;z>j.court.z-74;z-=9){
    const nearest=path.reduce((a,b)=>abs(b.z-z)<abs(a.z-z)?b:a),ph=z*.163;
    let left=nearest.x-nearest.w*.5,right=nearest.x+nearest.w*.5;
    for(const q of j.q)if(abs(q.z-z)<q.d*.5+7){
      left=min(left,q.x-q.w*.5);right=max(right,q.x+q.w*.5);
    }
    const wet=abs(z-j.creek.z)<j.creek.d*.5+10;
    if(wet){left=min(left,j.creek.x-j.creek.w*.5);right=max(right,j.creek.x+j.creek.w*.5);}
    const sides=[];
    const avgY=nearest.y*.78;
    for(const s of [-1,1]){
      const edge=(s<0?left:right)+s*(1.9+.68*sin(ph+s)), rise=.9*sin(ph*1.9+s)+1.4*cos(ph*.87);
      const a=[edge,wet?j.creek.y-.30:bed+.16,z],
        b=[edge+s*(3.25+.64*sin(ph)),wet?j.creek.y+.37: max(bed+2,avgY-4.9+rise*.64),z],
        c=[edge+s*(8.9+1.6*cos(ph*1.5+s)),avgY-1.95+rise,z],
        d=[edge+s*(19+2.6*sin(ph*.59+s)),avgY+3.85+rise*1.8,z],
        e=[edge+s*35,avgY+6.6+rise,z];
      sides.push([a,b,c,d,e]);
      if(profile.length%3!==1){
        const x=(b[0]+c[0])*.5,y=(b[1]+c[1])*.5-.24;
        const h=7.1+3.9*sin(ph+s)**2,lean=s*(.47+sin(ph)*.52);
        rootBranch(stat,"root",x,y,z,x+lean,y+h*.54,z-.33,.98,.79);
        rootBranch(stat,"mirePalm",x+lean,y+h*.54,z-.33,x+lean+s*.87,y+h,z-.68,.54,.43);
        for(let t=0;t<3;t++){
          const tx=x+lean+(t-1)*1.69, tz=z+.98*cos(ph+t);
          const leaf=belfryPart(stat,mireFern,t===1?"oliveFrond":"mireFrond",tx,y+h-.29+sin(t*3+ph)*.91,tz,
            5.2+t*.94,2.4+.60*sin(ph)**2,6.1);
          leaf.rotation.set(.32*sin(t+ph),s*1.63+t*2.1+ph,.15*cos(ph+t));
        }
      }
      // A low-cost distant crown line, staggered behind the near trunks.
      const xx=c[0]*.37+d[0]*.63,yy=c[1]*.37+d[1]*.63;
      const hz=6.9+3.9*cos(ph*2.1+s)**2,zz=z+1.4*sin(ph);
      rootBranch(stat,"mirePalm",xx,yy-.49,zz,xx+s*.91,yy+hz,zz+.25,.82,.59);
      for(let t=0;t<3;t++){
        const a=belfryPart(stat,round,t===1?"ravineCanopy":"oliveFrond",xx+s*(t-.5)*1.7,yy+hz+(t-1)*1.21,zz+(t-1)*2.12,
          6.7+1.12*cos(ph+t),4.6+.7*sin(t*3+ph),7.6+1.4*sin(ph+t));
        a.rotation.y=ph+t*1.91;
      }
    }
    if(profile.length){
      const prev=profile.at(-1);
      for(let s=0;s<2;s++)for(let k=0;k<4;k++){
        const a=prev[s],b=sides[s];
        tile(["ravineSlate","ravineCut","ravineCanopy","ravineCanopy"][k],
          a[k],b[k],b[k+1],a[k+1],s===1,8.7);
      }
    }
    profile.push(sides);
  }
  const sectors=new Map();
  j.landscape={banks:profile.length,sections:chunks.size,sectors,at:Infinity};
  for(const {index,finish,xyz,uv} of chunks.values()){
    if(!sectors.has(index)){
      const a=group(world);a.visible=false;
      sectors.set(index,a);
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    g.computeBoundingBox();
    const center=g.boundingBox.getCenter(new T.Vector3());
    g.translate(-center.x,-center.y,-center.z);
    g.computeBoundingSphere();
    g.userData.landscape=true;
    belfryPart(sectors.get(index),g,finish,center.x,center.y,center.z);
  }
}
function drawJungleLandscape(j){
  const land=j.landscape, n=Math.floor(p.z/32);
  if(n===land.at)return;
  land.at=n;
  for(const [i,piece] of land.sectors)piece.visible=abs(i-n)<=3;
}

// The bud stays rooted. The moving head is the enemy's combat capsule.
function pitcher(q,dx,dz){
  const root=new T.Vector3(q.x+dx,q.y,q.z+dz),base=group(stat,root.x,q.y,root.z);
  const a=group(world,root.x,q.y,root.z),mouth=group(a,0,1.08,0),jaws=[];
  for(let i=0;i<8;i++){
    const leaf=belfryPart(base,rootLeaf,i%2?"oliveFrond":"bloomPetal",0,.08,0,.91,.85,1.44);
    leaf.rotation.set(.19,i*pi/4,.16,"YXZ");
  }
  for(const s of [-1,1]){
    const hinge=group(mouth,0,0,-.41);jaws.push(hinge);
    belfryPart(hinge,villageOvoid,"mireHide",0,s*.14,.55,1.54,.56,1.94);
    belfryPart(hinge,villageOvoid,"grinGum",0,-s*.07,.57,1.45,.22,1.85);
    belfryPart(hinge,villageOvoid,"grinThroat",0,-s*.12,.56,1.16,.19,1.6);
    for(let i=0;i<11;i++){
      const t=(i-5)*.37+s*.07;
      const fang=belfryPart(hinge,cone,"choirIvory",.64*sin(t),-s*.24,.51+.83*cos(t),.133,.51+.14*cos(i*4),.15);
      fang.rotation.z=(s>0?pi:0)+s*.23*sin(t);
    }
    for(let i=-1;i<=1;i++){
      const l=belfryPart(hinge,rootLeaf,"bloomPetal",i*.32,s*.18,.26,.84,1.36,1.24);
      l.rotation.set(s*.64,-i*.58,.07);
    }
    batch(hinge);
  }
  const stalk=belfryPart(a,needleColumn,"root",0,0,0,.32,1,.32);
  const mark=windMesh(world,"circle",0xee6139);
  mark.visible=false;mark.scale.set(1.24,1,1.24);
  enemies.push({a,q,hp:10,total:10,flash:0,coins:21,mark,
    plant:{root,mouth,jaws,stalk,tip:root.clone(),state:"bud",t:0,chews:0}});
  a.name="Widow Pitcher";
}
function plantRelease(e){
  const h=e.plant;
  if(jungle.caught===e)jungle.caught=null;
  h.state="rest";h.t=1.48;e.mark.visible=false;
}
function pitcherStep(e,dt){
  const h=e.plant,b=e.a.position,o=h.root,d=gap(o),foot=p.y-o.y;
  if(d>11 || abs(foot)>5){
    if(h.state!=="bud"){plantRelease(e);h.state="bud";b.copy(o);}
    return;
  }
  h.t-=dt;
  if(h.state==="bud" && d<4.64 && floor===e.q && !jungle.caught){
    h.state="rear";h.t=.39;
    const lead=.17;
    h.tip.set(clamp(p.x+vx*lead,e.q.x-e.q.w*.5+.4,e.q.x+e.q.w*.5-.4),o.y,
      clamp(p.z+vz*lead,e.q.z-e.q.d*.5+.4,e.q.z+e.q.d*.5-.4));
    e.a.rotation.y=Math.atan2(h.tip.x-o.x,h.tip.z-o.z);
    e.mark.visible=true;e.mark.position.copy(h.tip);e.mark.position.y+=.078;
    jungleCall("pitcher",.24);
  }else if(h.state==="rear" && h.t<=0){
    h.state="snap";h.t=.155;
  }else if(h.state==="snap"){
    b.lerpVectors(o,h.tip,smooth(clamp(1-h.t/.155,0,1)));
    if(h.t<=0){
      if(gap(b)<1.24 && floor===e.q && immune<=0 && dash<=0 && !jungle.caught){
        hurt(1);jungle.caught=e;h.state="chew";h.t=.55;h.chews=0;
        e.mark.visible=false;dc=0;
      }else plantRelease(e);
    }
  }else if(h.state==="chew"){
    if(h.t<=0 || dash>0 || !floor || floor!==e.q || gap(b)>1.65)plantRelease(e);
    else{
      b.lerp(p,1-Math.exp(-dt*20));
      const beat=Math.floor((.55-h.t)*6);
      if(beat>=h.chews){h.chews++;strikeSound("gurgle",1.24-.12*beat,.22);shock=.047;}
    }
  }else if(h.state==="rest"){
    b.lerp(o,1-Math.exp(-dt*7));
    if(h.t<=0){b.copy(o);h.state="bud";}
  }
  const chew=h.state==="chew";
  const gape=chew?.57+.39*cos(h.t*38):h.state==="rear"?1.14:h.state==="snap"?.95*h.t/.155:h.state==="rest"?.25:.46+.11*sin(time*4);
  h.mouth.position.y=chew?.91+.14*sin(h.t*38):h.state==="rear"?1.51:1.04+.08*sin(time*4);
  h.mouth.rotation.z=chew?.21*sin(h.t*30):.14*sin(time*2);
  h.jaws[0].rotation.x=gape;h.jaws[1].rotation.x=-gape;
  const length=hypot(b.x-o.x,b.z-o.z),rise=h.mouth.position.y;
  h.stalk.position.set(0,rise*.5,-length*.5);h.stalk.rotation.x=Math.atan2(length,rise);
  h.stalk.scale.y=hypot(length,rise);
}

function jungleBloom(j,q,dx,dz,bite){
  const a=group(world,q.x+dx,q.y,q.z+dz),petals=[];
  belfryPart(a,round,"mireHide",0,.13,0,1.08,.72,1.08);
  const mouth=belfryPart(a,round,"maw",0,.49,0,.81,.26,.81);
  for(let i=0;i<5;i++){
    const u=i*pi*2/5;
    const claw=belfryPart(a,rootLeaf,"oliveFrond",.39*sin(u),.16,.39*cos(u),.52,.38,.76);
    claw.rotation.y=u+pi;
  }
  const mark=windMesh(world,"circle",0xad844e);
  mark.position.set(a.position.x,q.y+.057,a.position.z);
  mark.scale.set(bite,1,bite);mark.visible=false;
  for(let i=0;i<5;i++){
    const hinge=group(a,0,.46,0);hinge.rotation.y=i*2*pi/5;
    const flap=group(hinge,0,.01,0);
    belfryPart(flap,rootLeaf,"bloomPetal",0,0,0,1.07,1.07,1.23);
    const vein=belfryPart(flap,rootLeaf,"pall",0,.076,-.045,.37,.84,.83);
    vein.rotation.x=-.043;
    for(const s of [-1,1]){
      rootBranch(flap,"tooth",s*.22,.067,-.50,s*.14,.38,-.72,.083,.061);
      rootBranch(flap,"pall",s*.17,.041,-.38,s*.24,.09,-.54,.054,.04);
    }
    batch(flap);
    petals.push(flap);
  }
  const h={a,mouth,petals,mark,q,bite,t:0,state:"idle",hit:false};
  for(const petal of petals)petal.rotation.x=1.13;
  j.breaths.push(h);
}
function jungleBlooms(j){
  for(const [i,x,z,r] of [[6,1.36,-1.62,1.83],[7,-.9,.45,1.80],[8,1.9,-1.75,1.94],
    [11,-1.58,-.26,1.72],[14,.75,-.72,1.67],[15,-2.62,-1.83,1.82],
    [3,-.08,-1.74,1.82]])
    jungleBloom(j,j.q[i],x,z,r);
}
function jungleHazards(dt){
  for(const h of jungle.breaths){
    const b=h.a.position,d=gap(b),same=abs(p.y-h.q.y)<1.2;
    if(h.state==="idle"){
      if(d<5.55 && same){
        h.state="tell";h.t=.83;h.mark.visible=true;h.hit=false;
        noiseSweep(553,1170,.47,.132);
      }else continue;
    }
    h.t-=dt;
    if(h.state==="tell"){
      const open=1-clamp(h.t/.83,0,1);
      h.mouth.scale.y=.26+.19*open;
      for(const f of h.petals)f.rotation.x=1.13-open*.97;
      if(h.t<=0){
        h.state="snap";h.t=.17;
        bossWake(b,"circle",0xa96840,h.bite);
        strikeSound("bone",.74,.35);
      }
    }
    if(h.state==="snap"){
      if(!h.hit && d<h.bite && p.y>h.q.y-.15 && p.y<h.q.y+.88){
        h.hit=true;hurt(2);
      }
      if(h.t<=0){h.state="spent";h.mark.visible=false;}
    }
    if(h.state==="spent"){
      for(const f of h.petals)f.rotation.x=.45+.21*sin(time*4);
      if(d>8.6 || abs(p.y-h.q.y)>4.4){
        h.state="idle";h.mark.visible=false;h.mouth.scale.y=.26;
        for(const f of h.petals)f.rotation.x=1.13;
      }
    }
  }
}

function jungleWidow(q,dx,dz,side){
  const a=group(world,q.x+dx,q.y,q.z+dz),body=group(a,0,.24,0),shell=group(body),legs=[];
  belfryPart(shell,round,"mireHide",0,.45,-.58,1.36,.98,1.7);
  const abdomen=belfryPart(shell,round,"widowScute",0,.76,-.60,1.1,.69,1.32);
  abdomen.rotation.x=-.23;
  belfryPart(shell,round,"lacquerShell",0,.44,.49,.82,.62,1.01);
  belfryPart(shell,round,"maw",0,.34,.91,.53,.27,.39);
  for(let i=0;i<3;i++){
    const crest=belfryPart(shell,rootLeaf,i===1?"pall":"widowScute",0,.90+i*.07,-.38-i*.31,.78-i*.08,.69,.76);
    crest.rotation.set(.63+i*.23,i*.13,.09*cos(i),"YXZ");
  }
  for(const s of [-1,1]){
    for(let i=0;i<2;i++){
      const spur=belfryPart(shell,gem,"tooth",s*(.45+i*.08),.80+i*.095,-.45-i*.28,.123,.45-i*.08,.20);
      spur.rotation.z=-s*.69;
    }
    for(let i=0;i<3;i++){
      const leg=group(body,s*.45,.45,(i-1)*.52), l=s*(.87+(1-i%2)*.13);
      rootBranch(leg,"lacquerShell",0,0,0,l,.27,.36-i*.36,.16,.17);
      rootBranch(leg,"lacquerShell",l,.27,.36-i*.36,s*1.36,-.38,.47-i*.46,.118,.123);
      rootBranch(leg,"tooth",s*1.36,-.38,.47-i*.46,s*1.43,-.66,.5-i*.46,.074,.080);
      batch(leg);legs.push(leg);
    }
    for(let i=0;i<3;i++){
      mesh(shell,gem,i===0?0xe6a66f:0xbb7049,s*(.12+.11*i),.57-.052*i,.95-.06*i,
        .11-.013*i,.125,.089,false);
    }
    rootBranch(shell,"tooth",s*.12,.34,.96,s*.28,-.05,1.20,.12,.19);
  }
  // Body meshes stay static; each light leg turns as one small batch.
  batch(shell);
  const mark=windMesh(world,"lane",0xc2976c);mark.visible=false;
  const e={a,q,hp:19,total:19,coins:42,flash:0,widow:{legs,body,mark,
    side,state:"prowl",t:.37,ax:0,az:1,hit:false}};
  e.mark=mark;enemies.push(e);return e;
}
function jungleInside(q,x,z,pad=1.3){
  if(q.villageRadius){
    const d=hypot(x-q.x,z-q.z),f=min(1,(q.villageRadius-pad)/max(.001,d));
    return [q.x+(x-q.x)*f,q.z+(z-q.z)*f];
  }
  return [clamp(x,q.x-q.w*.5+pad,q.x+q.w*.5-pad),
    clamp(z,q.z-q.d*.5+pad,q.z+q.d*.5-pad)];
}
function widowRecover(e,t=.84){
  const w=e.widow;w.state="recover";w.t=t;w.mark.visible=false;
}
function jungleWidowStep(e,dt){
  const w=e.widow,a=e.a,b=a.position,q=e.q,d=gap(b);
  if(!inside(q,p.x,p.z,.8) || abs(p.y-q.y)>2.35){
    if(w.state!=="prowl")widowRecover(e,.35);
    b.y=q.y;return;
  }
  w.t-=dt;
  const angle=Math.atan2(p.x-b.x,p.z-b.z);
  const move=(x,z)=>{[b.x,b.z]=jungleInside(q,x,z);};
  if(w.state==="wind"){
    if(w.t<=0){w.state="lunge";w.t=.34;w.hit=false;w.mark.visible=false;strikeSound("bone",.81,.31);}
  }else if(w.state==="lunge"){
    move(b.x+w.ax*13.8*dt,b.z+w.az*13.8*dt);
    const u=clamp(1-w.t/.34,0,1);
    b.y=q.y+.64*sin(pi*u);
    if(!w.hit && gap(b)<1.17 && abs(p.y-q.y)<.88){w.hit=true;hurt(2);}
    if(w.t<=0){b.y=q.y;widowRecover(e);}
  }else if(w.state==="recover"){
    if(w.t<=0){w.state="prowl";w.t=.35;w.side*=-1;}
  }else{
    a.rotation.y=angle;
    if(d>2.25){
      const vx=sin(angle),vz=cos(angle),speed=4.8;
      move(b.x+(vx-vz*w.side*.49)*speed*dt,b.z+(vz+vx*w.side*.49)*speed*dt);
    }
    if(d<5.7 && w.t<=0){
      w.state="wind";w.t=.56;w.ax=sin(angle);w.az=cos(angle);
      w.mark.position.set(b.x,q.y+.057,b.z);w.mark.rotation.y=angle;
      w.mark.scale.set(1.35,1,5.25);
      w.mark.visible=true;jungleCall("widow",.32,1.16);
    }
  }
  const moving=w.state==="prowl" || w.state==="lunge";
  for(let i=0;i<w.legs.length;i++){
    const s=i<3?-1:1;
    w.legs[i].rotation.y=s*.19+(moving?.36:.079)*sin(time*(w.state==="lunge"?32:19)+i*2.7);
    w.legs[i].rotation.z=s*.11+(moving?.19:.044)*cos(time*19+i);
  }
  w.body.position.y=.24+(w.state==="wind"?-.20:.055*sin(time*8));
}
function jungleEncounters(j){
  const q=j.q;
  // West spends time fighting with cover and supplies; east trades crowds
  // for timed flowers and a quicker line. Don't stack enemies at jump lips.
  spawnThreadbound(q[3],-1.6,-.72);
  jungleWidow(q[4],1.81,-.96,-1);
  spawnThreadbound(q[5],-1.64,.96);
  jungleWidow(q[9],-3.1,-.93,1);
  spawnThreadbound(q[9],4.7,-2.1);
  jungleWidow(q[15],2.96,1.19,-1);
  jungleWidow(q[16],-3.5,-1.19,1);
  spawnThreadbound(q[16],4.55,-.9);
}

const choirCrest=(()=>{
  // Raised carved flame shape, thick enough to read in profile.
  const s=new T.Shape();
  s.moveTo(0,-.52);s.bezierCurveTo(-.53,-.42,-.50,-.05,-.27,.14);
  s.bezierCurveTo(-.06,.31,-.01,.36,.15,.57);
  s.bezierCurveTo(.12,.29,.45,.20,.43,-.10);
  s.bezierCurveTo(.414,-.29,.21,-.47,0,-.52);
  return new T.ExtrudeGeometry(s,{depth:.20,bevelEnabled:true,bevelThickness:.062,
    bevelSize:.062,bevelSegments:1,curveSegments:4,steps:1});
})();
function choirCarving(g,x,y,z,w,h,d,angle=0,red=false){
  const skin=belfryPart(g,choirCrest,red?"choirVermilion":"choirGold",x,y,z,w,h,d);
  skin.rotation.z=angle;
  const cut=belfryPart(g,choirCrest,red?"choirGold":"choirVermilion",x+.016,y-.04,z+d*.229,w*.42,h*.58,d*.43);
  cut.rotation.z=angle;
}
function choirHand(parent,s){
  const g=group(parent),gold="choirGold",dark="choirLacquer";
  belfryPart(g,villageOvoid,gold,0,0,0,1.63,1.82,.81);
  belfryPart(g,needleColumn,dark,0,-1.03,-.01,1.24,.49,.79);
  belfryPart(g,needleColumn,gold,0,-.84,.01,1.31,.115,.85);
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.352,l=[.74,1.0,.95,.74][i],out=(i-1.5)*.093;
    rootBranch(g,gold,x,.54,0,x+out,.56+l,-.15,.297,.33);
    rootBranch(g,gold,x+out,.56+l,-.15,x+out*1.3,.62+l,.34,.241,.272);
    rootBranch(g,"choirIvory",x+out*1.3,.62+l,.31,x+out*1.50,.40+l,.50,.194,.217);
    rootBranch(g,"choirVermilion",x+out*.8,.50+l,-.08,x+out*1.1,.55+l,.13,.309,.301);
  }
  rootBranch(g,gold,-s*.51,.10,.043,-s*1.024,.45,.196,.441,.399);
  rootBranch(g,gold,-s*1.024,.45,.196,-s*1.12,.66,.50,.32,.334);
  rootBranch(g,"choirIvory",-s*1.12,.66,.50,-s*.91,.72,.68,.212,.232);
  choirCarving(g,0,.03,.472,.65,.69,.19,0,true);
  batch(g);return g;
}
function spawnJungleChoir(j){
  const q=j.court,a=group(world,q.x,q.y,q.z-4.9),body=group(a,0,.24,0),
    wings=[],mask=[],throat=group(body,0,1.42,1.93),ribs=group(body),
    crown=group(body,0,5.25,.04),jaw=group(body,0,1.64,.77),
    keel=group(body,0,3.57,1.37),eyes=[];
  a.name="The Hollow Choir";
  // A convex black-lacquer face with chased metal ornaments: one huge mask,
  // not a humanoid rig. The tongue and false throat separate on the opening.
  belfryPart(ribs,villageOvoid,"choirLacquer",0,3.11,-.23,5.86,5.75,2.52);
  belfryPart(ribs,villageOvoid,"choirVermilion",0,2.04,.59,4.36,2.84,1.96);
  belfryPart(ribs,villageOvoid,"effigyVoid",0,1.86,1.38,3.76,2.59,.78);
  belfryPart(ribs,villageOvoid,"choirLacquer",0,3.02,1.04,3.86,1.28,1.19);
  belfryPart(keel,gem,"choirLacquer",0,-.17,.23,.96,1.24,.88);
  for(const s of [-1,1]){
    const cover=group(body,s*.20,0,.02);
    const cheek=belfryPart(cover,villageOvoid,"choirLacquer",s*1.84,2.91,.73,1.47,2.37,1.87);
    cheek.rotation.z=s*.48;
    belfryPart(cover,villageOvoid,"choirVermilion",s*2.52,3.95,.32,1.01,1.93,1.22).rotation.z=-s*.47;
    belfryPart(cover,villageOvoid,"choirLacquer",s*2.84,4.08,.03,.58,1.67,.96).rotation.z=-s*.48;
    choirCarving(cover,s*2.47,3.08,.99,.67,1.37,.68,-s*.31);
    choirCarving(cover,s*2.43,2.36,.63,.77,1.07,.75,s*.20,true);
    const x=s*1.18,y=3.63;
    belfryPart(ribs,villageOvoid,"choirVermilion",x,y,1.20,1.81,1.78,1.13);
    belfryPart(ribs,villageOvoid,"choirEye",x,y,1.61,1.49,1.48,.91);
    belfryPart(ribs,villageSlit,"choirVermilion",x,y,1.88,1.69,1.68,.17).rotation.z=s*.14;
    rootBranch(ribs,"choirLacquer",s*.43,3.98,2.117,s*1.05,4.32,1.99,.310,.329);
    rootBranch(ribs,"choirLacquer",s*1.05,4.32,1.99,s*1.82,4.31,1.79,.357,.313);
    const pupil=group(body,x,y,2.083);
    belfryPart(pupil,round,"choirVermilion",0,0,0,.67,.71,.199);
    mesh(pupil,round,0x151014,0,0,.112,.419,.53,.105,false);
    mesh(pupil,gem,0xffd7a4,-.131,.21,.172,.12,.17,.036,false);
    batch(pupil);eyes.push({pupil,x,y,s});
    rootBranch(ribs,"choirGold",s*.43,4.08,1.72,s*1.19,4.55,1.42,.258,.261);
    rootBranch(ribs,"choirGold",s*1.19,4.55,1.42,s*1.94,4.36,1.10,.275,.286);
    rootBranch(keel,"choirVermilion",s*.11,-.55,.56,s*.51,-.47,.36,.174,.241);
    belfryPart(keel,round,"effigyVoid",s*.331,-.52,.563,.338,.202,.113);
    // Curved cheek tusks, joined at their knuckles instead of floating cones.
    rootBranch(cover,"choirIvory",s*1.53,1.48,1.84,s*1.84,2.06,2.19,.385,.363);
    rootBranch(cover,"choirIvory",s*1.84,2.06,2.19,s*1.66,2.70,2.39,.275,.244);
    rootBranch(cover,"choirIvory",s*1.66,2.70,2.39,s*1.44,2.96,2.36,.129,.117);
    const hinge=group(body,s*3.13,3.03,-.78);
    for(let i=0;i<3;i++)
      choirCarving(hinge,s*(.22+i*.262),.72+i*.48,.009-i*.22,
        1.06,2.29+i*.27,.92,s*-.34-s*i*.13,i===1);
    const arm=group(body,s*4.05,2.15,-.02);
    choirCarving(arm,s*.044,1.75,-.10,.74,2.3,.89,-s*.47,true);
    choirCarving(arm,s*.30,.49,-.13,.53,1.48,.67,s*.31,true);
    batch(hinge);batch(arm);batch(cover);
    wings.push({s,hinge,arm});mask.push({s,shell:cover});
  }
  belfryPart(crown,needleColumn,"choirGold",0,-.27,-.18,5.08,.60,2.71).rotation.y=.19;
  belfryPart(crown,needleColumn,"choirVermilion",0,-.42,-.10,5.20,.17,2.76);
  for(let i=0;i<7;i++){
    const n=i-3,x=n*.678,y=.28+.64*(1-abs(n)/3.3);
    choirCarving(crown,x,y,.81-.12*abs(n),.97+.19*(n===0),2.73-.28*abs(n),.85,-n*.154,n%2!==0);
    belfryPart(crown,gem,i%2?"choirVermilion":"choirGold",x,-.245,.99-.10*abs(n),.23,.25,.18);
  }
  choirCarving(crown,0,-.52,1.02,1.01,1.37,.69,0,true);
  belfryPart(jaw,villageOvoid,"choirLacquer",0,-.65,.18,4.27,1.41,2.01);
  belfryPart(jaw,villageOvoid,"choirVermilion",0,-.52,.74,3.55,.72,1.43);
  belfryPart(jaw,villageOvoid,"grinGum",0,-.27,.92,1.30,1.22,.73).rotation.x=.84;
  rootBranch(jaw,"grinThroat",0,-.40,1.17,0,-.68,1.47,.102,.069);
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.347,z=1.971-.066*abs(i-3.5);
    const upper=belfryPart(ribs,needleColumn,"choirIvory",x,2.56-.033*abs(i-3.5),z,.311,.427+.061*sin(i),.289);
    upper.rotation.z=.082*sin(i*1.4);
    const lower=belfryPart(jaw,cone,"choirIvory",x*.96,-.291,.66-.080*abs(i-3.5),.276,.453+.137*sin(i*2.1)**2,.298);
    lower.rotation.z=.10*sin(i*.88);
  }
  const lamp=mesh(throat,villageOvoid,0xffa141,0,.102,.33,1.10,1.68,.54,false);
  votive(throat,villageSlit,1,0,.09,.55,1.4,1.74,.34);
  mesh(throat,gem,0xffedac,0,.12,.76,.19,.68,.14,false);
  belfryPart(throat,villageSlit,"choirGold",0,.107,.52,1.51,1.91,.67);
  mesh(throat,gem,0xc45d41,0,.15,.62,.374,.88,.26,false);
  // The throat stays behind the lower lip until the armour splits.
  const visage=group(body);
  // Raised tusks follow the split. The brows draw back before a slam.
  for(const s of [-1,1]){
    const tusk=belfryPart(keel,cone,"choirIvory",s*1.21,-.56,1.35,.38,1.38,.42);
    tusk.rotation.z=pi+s*.21;
    rootBranch(crown,"choirGold",s*1.68,.02,.57,s*2.85,1.06,.54,.48,.42);
    rootBranch(crown,"choirIvory",s*2.85,1.06,.54,s*2.51,2.38,.78,.28,.26);
    for(let i=0;i<5;i++){
      const blade=votive(crown,cone,1,s*(.42+.4*i),1.16-.17*i,.32,.71,2.85-i*.29,.61);
      blade.rotation.z=-s*i*.11;
    }
  }
  const brow=votive(visage,choirBrow,0,0,0,.15,1,1,1);
  const chin=votive(visage,choirChin,0,0,.15,1,1,1);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const tusk=votive(crown,cone,1,s*(2.27+i*.31),.48+i*.24,-.1,
        .97-i*.17,2.4-i*.38,.87-i*.14);
      tusk.rotation.z=-s*(.45-i*.17);
    }
    votive(ribs,villageOvoid,1,s*2.7,2.18,1.08,1.29,1.77,.68);
    for(let i=0;i<4;i++){
      const cord=belfryPart(ribs,cone,"choirVermilion",s*(2.41+i*.24),1.19,.97,.29,1.6+i*.24,.34);
      cord.rotation.z=pi+s*.14;
    }
  }
  batch(crown);batch(ribs);batch(jaw);batch(keel);batch(throat);
  const mark=windMesh(world,"lane",0xc89758),sigil=windMesh(world,"circle",0xc89758),
    reedWave=windMesh(world,"circle",0xef9d59,true);
  const lineMaterial=new T.MeshBasicMaterial({color:0xff9f40,side:T.DoubleSide});
  lineMaterial.onBeforeCompile=radialFog;
  const waveLine=new T.Mesh(choirWaveLine,lineMaterial);
  waveLine.position.set(q.x,q.y+.075,q.z);world.add(waveLine);
  mark.visible=sigil.visible=throat.visible=reedWave.visible=waveLine.visible=false;
  const e={a,q,boss:5,hp:79,total:79,flash:0,mark,choir:{
    body,wings,throat,sigil,reedWave,waveLine,mask,brow,chin,keel,jaw,split:0,eyes,lamp,
    steps:makeChoirEcho(q,2),hands:[choirHand(a,-1),choirHand(a,1)],
    phase:1,entered:false,state:"listen",t:1.04,count:0,hit:false,kind:"lane",echo:false,realmOpening:0,lastSide:0,
    aim:new T.Vector3(),ax:0,az:1,len:0,rad:3.25,ringPrev:0,ringRadius:0,fromX:0,fromZ:0,hopX:0,hopZ:0}};
  markWarden(e);e.seal.visible=false;enemies.push(e);j.boss=e;
  choirMasks(e.choir,.01);
}
const choirWaveLine=new T.RingGeometry(.977,1.018,48).rotateX(-pi/2);
const choirWaveTime=.98,choirWaveStart=2.12;
function choirCue(e,kind){
  const c=e.choir,q=choirGround(e),b=e.a.position,r=jungle.rain.realm;
  clearChoirPalms(r);
  c.kind=kind;c.state="warn";c.hit=false;
  c.t=kind==="steps"?choirRecordTime+.34:kind==="ring"?.94:kind==="palms"?.92:c.echo?.65:kind==="lane"?.83:.91;
  c.sigil.visible=kind!=="lane" && kind!=="steps" && kind!=="palms";e.mark.visible=kind==="lane";c.reedWave.visible=c.waveLine.visible=false;
  if(kind==="palms"){
    choirSetPalms(r);
  }else if(kind==="steps"){
    startChoirEcho(c.steps);
  }else if(kind==="lane"){
    const d=max(.001,gap(b));c.ax=(p.x-b.x)/d;c.az=(p.z-b.z)/d;
    if(abs(c.ax)+abs(c.az)<.01){c.ax=0;c.az=1;}
    const x=b.x-q.x,z=b.z-q.z,dot=x*c.ax+z*c.az;
    const rim=-dot+Math.sqrt(max(0,dot*dot+q.villageRadius**2-x*x-z*z));
    c.len=clamp(rim,2.1,15);
    c.aim.copy(b);c.aim.y=q.y; e.mark.position.set(b.x,q.y+.057,b.z);
    e.mark.rotation.y=Math.atan2(c.ax,c.az); e.mark.scale.set(1.55,1,c.len);
  }else if(kind==="ring"){
    c.aim.set(q.x,q.y,q.z);
    c.vaulted=false;c.ringPrev=c.ringRadius=choirWaveStart;
    c.sigil.position.set(q.x,q.y+.081,q.z);
    c.sigil.scale.set(choirWaveStart,1,choirWaveStart);
    c.reedWave.position.set(q.x,q.y+.095,q.z);
  }else{
    [c.aim.x,c.aim.z]=jungleInside(q,p.x,p.z,2.2);c.aim.y=q.y;
    c.sigil.position.set(c.aim.x,q.y+.063,c.aim.z);
    c.rad=c.echo?3:3.45;c.sigil.scale.set(c.rad,1,c.rad);
  }
  strikeSound("bone",kind==="lane"?.58:kind==="ring"?.43:.74,.32);
  noiseSweep(280,986,.32,.16);
}
function choirFootprint(c,x,z){
  const dx=x-c.aim.x,dz=z-c.aim.z;
  if(c.kind==="ring"){
    const radius=hypot(dx,dz);
    return radius>=max(0,c.ringPrev-.72) && radius<=c.ringRadius+.72;
  }
  if(c.kind==="steps")return stepEchoFoot(c.steps,x,z);
  if(c.kind==="palms")return jungle.rain.realm.palms.some(h=>h.edge.visible && hypot(x-h.x,z-h.z)<choirPalmRadius);
  if(c.kind!=="lane")return hypot(dx,dz)<c.rad;
  const d=dx*c.ax+dz*c.az;
  return d>-.18 && d<c.len && abs(dx*c.az-dz*c.ax)<1.50;
}
function choirMasks(c,dt){
  const open=c.state==="open",wind=c.state==="warn" || c.state==="strike",
    cracking=c.state==="break" || c.state==="wake";
  const progress=cracking?sin(pi*clamp(1-c.t/(c.state==="break"?choirSunder:.94),0,1)):0;
  const target=open?1:c.state==="manifest"?.38:cracking?.15+.62*progress:wind?.13:.025;
  c.split+=(target-c.split)*(1-Math.exp(-dt*12.5));
  const split=c.split;
  c.throat.visible=open;
  c.throat.scale.setScalar(1+(calmCamera?0:.10*sin(time*8)));
  for(const {s,shell} of c.mask){
    shell.position.x=s*(.20+split*.58);
    shell.rotation.z=s*(-split*.24);
    shell.rotation.y=s*(split*.86);
  }
  c.keel.position.y=3.57+split*.84;
  c.brow.position.y=split*.84;
  c.chin.position.y=-split*.25;
  c.chin.scale.y=1-split*.62;
  c.throat.position.z=1.93+split*.85;
  c.body.rotation.x=c.state==="strike"?.16:wind?-.085:-.04;
  c.body.rotation.z=wind?.055*sin(c.t*9):0;
  c.keel.rotation.x=-split*.28;
  c.jaw.rotation.x=.16+split*.71;
  for(const {pupil,x,y,s} of c.eyes){
    pupil.position.z=2.78;pupil.scale.setScalar(.54);pupil.position.x=s*.95+s*(wind?.067:.037)+(calmCamera?0:.056*sin(time*2.9+s));
    pupil.position.y=4.26+.84*split+(calmCamera?0:.033*sin(time*4.1+s));
  }
  for(const [i,hand] of c.hands.entries()){
    const s=i?1:-1, flare=wind?.58:open?-.23:.11;
    hand.position.set(s*(4.41+flare),2.34+.42*split+(calmCamera?0:.18*sin(time*3.1+s)),.61);
    hand.rotation.set(-.33-split*.13,-s*(.28+flare*.17),-s*.36);
    const clap=c.kind==="lane"&&c.state==="strike"?sin(pi*clamp(c.t/.42,0,1)):0;
    hand.position.x*=1-.76*clap;hand.position.z+=3.8*clap;hand.position.y-=1.4*clap;
    hand.rotation.z+=s*1.48*clap;
    hand.scale.setScalar(.91+.14*split+.42*clap);
  }
  c.body.position.y=.24+(calmCamera?0:.075*sin(time*3.1))+(wind?.22:0)+progress*.27;
  for(const {s,hinge,arm} of c.wings){
    hinge.rotation.y=s*(.13+split*1.12+(calmCamera?0:.105*sin(time*3.4)));
    hinge.rotation.z=s*(.11+split*.32);
    arm.rotation.z=s*(.18-split*.43+(calmCamera?0:.076*sin(time*4+s)));
  }
}
function choirStep(e,dt){
  const c=e.choir,q=choirGround(e),b=e.a.position,d=gap(b),r=jungle.rain.realm;
  if(r.grasp?.active){graspStep(e,r,r.grasp,dt);return;}
  if(!inside(q,p.x,p.z,.92) || p.y<q.y-(r.active?3.9:.08)){
    c.state="listen";c.t=.93;c.echo=false;
    b.y=q.y;c.sigil.visible=e.mark.visible=c.throat.visible=c.reedWave.visible=c.waveLine.visible=false;
    if(c.steps.state!=="idle")parkChoirEcho(c.steps);
    clearChoirPalms(r);
    return;
  }
  if(!c.entered && c.state==="listen"){
    c.entered=true;c.state="wake";c.t=.94;
    strikeSound("choir",.8,.34);knell(77.8);
  }
  c.t-=dt;
  const rot=Math.atan2(p.x-b.x,p.z-b.z)-e.a.rotation.y;
  if(c.state!=="warn" && c.state!=="strike")
    e.a.rotation.y+=clamp(Math.atan2(sin(rot),cos(rot)),-dt*4.4,dt*4.4);
  if(c.state==="wake"){
    if(c.t<=0){c.state="listen";c.t=.32;}
  }else if(c.state==="break"){
    const u=smooth(clamp(1-c.t/choirSunder,0,1));
    b.set(c.fromX+(q.x-c.fromX)*u,q.y+.86*sin(pi*u),c.fromZ+(q.z-c.fromZ)*u);
    if(c.t<=0){
      b.y=q.y;c.phase=2;c.echo=false;
      enterChoirRealm(e);
      choirCue(e,"ring");
    }
  }else if(c.state==="split"){
    const u=smooth(clamp(1-c.t/1.65,0,1));
    b.set(c.fromX+(q.x-c.fromX)*u,q.y+2.7*sin(u*pi),c.fromZ+(q.z-c.fromZ)*u);
    if(c.t<=0)wheelCue(e);
  }else if(c.state==="wheel"){
    wheelStep(e,r);
  }else if(c.state==="listen"){
    const fury=c.phase>=2;
    if(d>6.2){
      const step=min(1,d/7)*dt*(fury?5.25:4.65);
      const xx=b.x+(p.x-b.x)*step/d,zz=b.z+(p.z-b.z)*step/d;
      [b.x,b.z]=r.active?jungleInside(r.heart,xx,zz,2.3):jungleInside(q,xx,zz,4.7);
    }
    if(c.phase===3 && c.t<=0)wheelCue(e);
    else if(c.t<=0 && d<(r.active?18:12.4))choirCue(e,fury?(r.active?["palms","ring","palms"][c.count%3]:["ring","steps","bloom"][c.count%3]):
       ["lane","steps","bloom"][c.count%3]);
  }else if(c.state==="warn" && c.t<=0){
    c.state="strike";c.t=c.kind==="steps"?choirPlaybackTime:c.kind==="ring"?choirWaveTime:c.kind==="palms"?choirPalmBeat:c.kind==="lane"?.21:.27;
    if(!r.active && c.kind==="lane"){
      // Commit to the marked line. Keep the impact point fixed after the tell.
      const distance=min(c.len,8.5);
      [c.endX,c.endZ]=jungleInside(q,b.x+c.ax*distance,b.z+c.az*distance,3.8);
      c.t=.42;
      knell(55,.51,.73);
    }
    if(c.kind==="steps"){
      playChoirEcho(c.steps);
    }else if(c.kind==="ring"){
      c.sigil.visible=false;c.reedWave.visible=c.waveLine.visible=true;
    }else if(c.kind!=="palms"){
      bossWake(c.aim,c.kind==="lane"?"lane":"circle",0xcd8c52,
        c.kind==="lane"?1.55:c.rad,c.kind==="lane"?c.len:c.rad,e.mark.rotation.y);
    }
    noiseSweep(1130,72,.25,.35);strikeSound("iron",.55,.55);
  }
  if(c.kind==="steps" && (c.state==="warn" || c.state==="strike"))tickChoirEcho(c.steps,dt);
  if(c.kind==="palms" && (c.state==="warn" || c.state==="strike"))
    choirPalms(r,(c.state==="warn"?.92:choirPalmBeat)-c.t,c.state==="strike");
  if(c.state==="strike"){
    if(c.kind==="ring"){
      c.ringPrev=c.ringRadius;
      c.ringRadius=choirWaveStart+(q.villageRadius-choirWaveStart+.32)*
        clamp(1-c.t/choirWaveTime,0,1);
      const scale=c.ringRadius/.945;
      c.reedWave.scale.set(scale,.69,scale);
      c.waveLine.scale.set(c.ringRadius,1,c.ringRadius);
    }
    if(!r.active&&c.kind==="lane"){
      const u=smooth(clamp(1-c.t/.42,0,1));
      b.x=c.aim.x+(c.endX-c.aim.x)*u;
      b.z=c.aim.z+(c.endZ-c.aim.z)*u;
      b.y=q.y+1.23*sin(u*pi);
      if(c.t<=0){b.y=q.y;shock=.16;knell(46,.67,.67);ring(b,0xf3873c,3.6);}
    }
    const surface=r.active?choirPalmPad(r,p.x,p.z).y:q.y;
    if(c.kind!=="steps" && c.kind!=="palms" && !c.hit && p.y<surface+(c.kind==="ring"?.72:.92) &&
       p.y>surface-.16 && choirFootprint(c,p.x,p.z)){
      c.hit=true;hurt(c.kind==="ring"?1:2);
    }
    if(c.kind==="ring" && !c.hit && !c.vaulted && p.y>=surface+.72 && choirFootprint(c,p.x,p.z)){
      c.vaulted=true;dc=0;knell(277,.24,.18);
      if(r.active)c.extraBeat=true;
      say(r.active?"Wave vaulted · Longer opening":"Wave vaulted · Dash ready");
    }
    if(c.t<=0){
      c.sigil.visible=e.mark.visible=c.reedWave.visible=c.waveLine.visible=false;
      clearChoirPalms(r);
      if(!r.active && c.phase===1 && c.kind==="lane"){
        // The landing sends a second beat across the court.
        choirCue(e,"ring");
      }else if(c.phase===2 && !c.echo){
        c.echo=true;
        choirCue(e,c.kind==="ring"?"steps":c.kind==="palms"?"ring":"lane");
      }else{
        c.echo=false;c.count++;
        if(r.active)choirUnveiling(e,r);
        else{c.t=c.phase===2?3.08:2.83;c.state="open";knell(110);}
      }
    }
  }else if(c.state==="manifest"){
    const u=smooth(clamp(1-c.t/.93,0,1)),v=r.focusPad;
    b.set(c.fromX+(v.x-c.fromX)*u,q.y+(v.y-q.y)*u+1.93*sin(pi*u),
      c.fromZ+(v.z-.56-c.fromZ)*u);
    if(c.t<=0){c.state="open";c.t=c.extraBeat?5.25:4.05;c.extraBeat=false;knell(110,.85,.82);shock=.13;
      ring(b,0xf3b24a,3.2);}
  }else if(c.state==="open" && c.t<=0){
    c.fromX=b.x;c.fromZ=b.z;
    if(c.phase===2 && e.hp<=e.total*.235){
      beginGrasp(e,r);
    }else if(c.phase===1 && e.hp<=e.total*.5){
      c.state="break";c.t=choirSunder;
      strikeSound("choir",.69,.55);knell(65.4);
    }else{
      r.focusPad=null;r.beacon.visible=false;
      const target=r.active?r.heart:q;
      c.fromY=b.y;
      [c.hopX,c.hopZ]=jungleInside(target,b.x+(b.x>q.x?-1:1)*3.65,
        b.z+(b.z<q.z?2.7:-2.7),r.active?2.15:4.7);
      c.state="hop";c.t=.66;
    }
  }else if(c.state==="hop"){
    const u=smooth(clamp(1-c.t/.66,0,1));
    b.set(c.fromX+(c.hopX-c.fromX)*u,(c.fromY??q.y)*(1-u)+q.y*u+1.97*sin(pi*u),c.fromZ+(c.hopZ-c.fromZ)*u);
    if(c.t<=0){b.y=q.y;c.state="listen";c.t=c.phase===2?.32:.49;}
  }
  if(c.phase===3 && c.state==="open" && !c.falseHit){
    const falsePad=r.focusPad===r.left?r.right:r.left;
    if(floor===falsePad && hypot(p.x-falsePad.x,p.z-falsePad.z)<3.1){
      c.falseHit=true;hurt(1);say("False face · Find the horns");
    }
  }
  choirMasks(c,dt);
}

const choirRecordTime=.84, choirBeats=[.04,.38,.72], choirBeatSpace=.255, choirPlaybackTime=.84;
const choirBellNotes=[92.5,138.6,110.0];
const choirPaw=(()=>{
  // Flat stencil: three distinct toes and a split heel, sized for portrait.
  const g=new T.BufferGeometry(),v=[];
  const shape=(cx,cz,rx,rz,n)=>{
    for(let i=0;i<n;i++){
      const a=i*2*pi/n,b=(i+1)*2*pi/n;
      v.push(cx,.018,cz,cx+cos(b)*rx,.018,cz+sin(b)*rz,cx+cos(a)*rx,.018,cz+sin(a)*rz);
    }
  };
  shape(0,-.055,.128,.116,7);
  for(let i=-1;i<=1;i++)shape(i*.094,.118+(.036*(1-abs(i))),.047,.063,5);
  g.setAttribute("position",new T.Float32BufferAttribute(v,3));
  g.computeVertexNormals();
  return g;
})();
function makeChoirEcho(q,damage){
  const marks=[];
  for(let i=0;i<choirBeats.length;i++){
    const a=group(world,q.x,q.y+.075,q.z), trace=group(a), throat=group(a);
    const safe=damage===0;
    for(const s of [-1,1]){
      const paw=mesh(trace,choirPaw,safe?0xa9a474:0xd9ac74,s*.21,.014,s*.21,1.35,1,1.62,false);
      paw.rotation.y=s*.15;
    }
    const hoopMat=new T.MeshBasicMaterial({color:safe?0x828467:0xb38b5d,side:T.DoubleSide});
    hoopMat.onBeforeCompile=radialFog;
    const edge=new T.Mesh(choirWaveLine,hoopMat);edge.scale.set(1.09,1,1.09);trace.add(edge);
    for(let k=0;k<2;k++){
      const blade=belfryPart(throat,gem,safe?"choirIvory":"maw",k?.36:-.37,.28,0,
        .50,1.09,.75);
      blade.rotation.z=k?-.44:.44;
      const core=mesh(throat,gem,safe?0xc0ad76:0xef9d59,k?.21:-.23,.31,.17,.16,.68,.26,false);
      core.rotation.z=k?-.37:.37;
    }
    batch(trace);batch(throat);
    a.visible=throat.visible=false;
    marks.push({a,trace,throat,x:0,z:0,set:false});
  }
  return {q,damage,marks,t:0,index:-1,captured:0,hit:false,state:"idle"};
}
function parkChoirEcho(e){
  e.t=0;e.index=-1;e.state="idle";e.captured=0;
  for(const m of e.marks){m.a.visible=m.throat.visible=m.set=false;}
}
function startChoirEcho(e){
  parkChoirEcho(e);
  e.state="record";e.hit=false;
}
function playChoirEcho(e){
  e.state="playback";e.t=0;e.index=-1;
}
function stepEchoFoot(e,x,z){
  const m=e.marks[e.index];
  return e.state==="playback" && !!m?.set && hypot(x-m.x,z-m.z)<1.02;
}
function tickChoirEcho(e,dt){
  if(e.state==="idle")return;
  e.t+=dt;
  const {q,marks}=e;
  if(e.state==="record"){
    while(e.captured<choirBeats.length && e.t>=choirBeats[e.captured]){
      const m=marks[e.captured],i=e.captured++;
      [m.x,m.z]=jungleInside(q,p.x,p.z,1.12);
      const r=jungle?.rain?.realm;
      m.y=r?.active && q===r.zone?choirPalmPad(r,m.x,m.z).y:q.y;
      m.a.position.set(m.x,m.y+.082,m.z);
      m.a.rotation.y=Math.atan2(lastX,lastZ);
      for(let k=0;k<i;k++)if(hypot(marks[k].x-m.x,marks[k].z-m.z)<.64)marks[k].a.visible=false;
      m.set=m.a.visible=true;
      knell(choirBellNotes[i],.77,.57);
    }
    return;
  }
  const i=marks.length-1-Math.floor(e.t/choirBeatSpace);
  if(i!==e.index){
    if(e.index>=0){
      const previous=marks[e.index];
      previous.a.visible=previous.throat.visible=false;
    }
    e.index=i;
    if(i>=0 && marks[i].set){
      marks[i].a.visible=marks[i].throat.visible=true;
      knell(choirBellNotes[i],.48,.29);
      strikeSound("choir",e.damage?.73+i*.09:1.04+i*.07,e.damage?.27:.15);
    }
  }
  const m=marks[i],phase=e.t%choirBeatSpace;
  if(m?.set){
    m.throat.scale.y=.39+.66*sin(pi*clamp(phase/choirBeatSpace,0,1));
    if(e.damage && !e.hit && phase>=.066 && phase<=.194 && p.y>=(m.y??q.y)-.08 && p.y<(m.y??q.y)+.81 &&
      stepEchoFoot(e,p.x,p.z)){
      e.hit=true;hurt(e.damage);
    }
  }
  if(e.t>=choirPlaybackTime)parkChoirEcho(e);
}
function buildChoirApproach(j){
  const d=j.districts[5],q=d.route;
  j.echoPorches=[];
  for(const [k,damage] of [[1,0],[3,1]]){
    const deck=q[k],z=deck.z+deck.d*.18,e=makeChoirEcho(deck,damage), faces=[];
    const posts=[-1,1];
    for(const side of posts){
      const x=deck.x+side*(4.15+(k===3?.42:0)),g=group(stat,x,deck.y,z-.72);
      g.rotation.y=-side*.37;
      belfryPart(g,cube,"wetOnyx",0,.26,0,1.60,.51,1.59);
      const backbone=belfryPart(g,needleColumn,"templeClay",0,1.50,-.11,1.16,2.25,.84);
      backbone.rotation.z=side*.09;
      belfryPart(g,needleColumn,"choirIvory",0,2.47,.24,.92,1.10,.58).rotation.y=side*.19;
      belfryPart(g,gem,"maw",0,2.35,.61,.58,.40,.12);
      rootBranch(g,"mirePalm",0,.17,-.37,side*.77,3.55,-.49,.33);
      for(let n=0;n<3;n++){
        const mx=side*(.21+n*.27),y=3.12-.32*n;
        rootBranch(g,"pall",mx,y+.53,-.01,mx,y+.07,.04,.034);
        belfryPart(g,gem,n%2?"pall":"choirIvory",mx,y,.14,.23,.39,.19).rotation.z=side*.16;
      }
      belfryPart(g,rootLeaf,"litterLeaf",side*.40,.20,.53,1.3,1,1.16).rotation.y=side*1.35;
      const eye=mesh(world,gem,damage?0xd58148:0xb1a068,x-side*.21,deck.y+2.35,z-.13,.12,.19,.15,false);
      eye.visible=false;
      faces.push(eye);
    }
    for(let i=0;i<7;i++){
      const dx=(i-3)*1.13;
      const key=belfryPart(stat,cube,i%2?"wetOnyx":"templeClay",deck.x+dx,deck.y+.015,z+.63,
        .88,.051,.23);
      key.rotation.y=.17*sin(i*2.39+k);
    }
    j.echoPorches.push({e,faces,z,used:false});
  }
}
function choirApproachStep(j,dt){
  for(const porch of j.echoPorches){
    const {e,faces,z}=porch,q=e.q;
    const near=abs(p.z-z)<q.d*.51+2 && abs(p.x-q.x)<q.w*.5+.35 &&
      abs(p.y-q.y)<3;
    if(!near){
      if(e.state!=="idle")parkChoirEcho(e);
      for(const a of faces)a.visible=false;
      continue;
    }
    if(!porch.used && abs(p.z-z)<3.15 && abs(p.y-q.y)<1.6 && floor===q){
      porch.used=true;startChoirEcho(e);
    }
    if(e.state==="record" && e.t>=choirRecordTime+.34)playChoirEcho(e);
    tickChoirEcho(e,dt);
    for(const [i,a] of faces.entries()){
      a.visible=e.state!=="idle";
      if(a.visible){
        const open=e.state==="record"?e.captured/3:(e.index+1)/3;
        a.scale.set(.12+.12*open,.17+.18*open,.14);
        a.rotation.z=(i===0?1:-1)*.23;
      }
    }
  }
}

const choirSunder=1.48;
const choirPalmBeat=1.24,choirPalmTimes=[.31,.86],choirPalmRadius=2.86;
const choirEmberMats=new Map();
function choirLit(g,shape,c,x,y,z,w,h,d){
  if(!choirEmberMats.has(c))choirEmberMats.set(c,new T.MeshBasicMaterial({color:c,fog:false}));
  const o=new T.Mesh(shape,choirEmberMats.get(c));
  o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o;
}
function choirRealmPlatform(group0,x,y,z,w,d,name,register=true){
  const a=group(group0,x,y,z),q={a,x,y,z,w,d,base:x,type:"jungle",jungle:name,
    bottom:y-3.1,choirIsland:true,links:[]};
  // Every top sits exactly on its collision plane; no decorative fake lip.
  belfryPart(a,cube,"ravineSlate",0,-.214,0,w,.424,d);
  belfryPart(a,swampSkirt,"ravineAshlar",0,-.384,0,w,1.24,d);
  const skirt=belfryPart(a,gem,"choirLacquer",0,-1.27,0,w*.96,3.8,d*.96);
  skirt.rotation.y=.013*sin(z);
  if(!register)skirt.position.y=-2.14;
  const cols=Math.ceil(w/2.5), rows=Math.ceil(d/2.2);
  for(let i=0;i<cols;i++)for(let k=0;k<rows;k++){
    const dx=((i+.5)/cols-.5)*w,dz=((k+.5)/rows-.5)*d;
    belfryPart(a,cube,(i+k)%5===0?"wetOnyx":"templeClay",dx,-.036,dz,w/cols-.041,.072,d/rows-.042);
  }
  for(const s of [-1,1]){
    belfryPart(a,cube,"choirGold",s*(w*.5-.43),.022,0,.084,.043,d-.67);
    belfryPart(a,cube,"choirGold",0,.022,s*(d*.5-.43),w-.83,.043,.084);
  }
  batch(a);if(register)platforms.push(q);
  return q;
}
function choirShrine(g,x,y,z,sign,scale,taper=false){
  const a=group(g,x,y,z);a.scale.setScalar(scale);a.rotation.y=sign*.14;
  for(let i=0;i<4;i++)belfryPart(a,cube,i%2?"ravineSlate":"templeClay",0,(i+.5)*.49,0,
    4.0-i*.37,.46,3.6-i*.33);
  for(let i=0;i<(taper?7:4);i++){
    const t=1-i*.111;
    belfryPart(a,cube,i%2?"templeClay":"ravineSlate",sign*.17*i,2.52+i*.66,-i*.04,2.46*t,.62,2.18*t);
    belfryPart(a,cube,"choirGold",sign*.17*i,2.788+i*.66,.86*t,2.05*t,.060,.14);
    if(!taper)belfryPart(a,villageRoof,"palmThatch",0,3.37+i*.87,0,4.52*t,1.12*t,4.23*t);
  }
  choirCarving(a,0,2.56,1.18,.59,.98,.44,0,true);
  return a;
}
function buildChoirRealm(j){
  const source=j.court, y=source.y+36.5,x=source.x,z=source.z;
  const group0=group(world,x,0,z),g=group0;
  // Mesh positions in the realm are world coordinates: zero the parent so
  // the platform data can also be used by the normal walking and jump code.
  g.position.set(0,0,0);g.visible=false;
  const pad=(dx,dy,dz,w,d,name)=>choirRealmPlatform(g,x+dx,y+dy,z+dz,w,d,name);
  const heart=pad(0,0,0,14.4,11.1,"The Mandala Dais");
  const entry=pad(0,-.20,9.12,8.2,5.1,"The Witness Stone");
  const left=pad(-11.8,0,-.3,7.15,7.4,"The West Reflection");
  const right=pad(11.8,0,.3,7.15,7.4,"The East Reflection");
  const apse=pad(0,0,-10.65,8.3,7,"The Severed Shrine");
  const pads=[entry,heart,left,right,apse];
  villageLink(source,entry);
  for(const p of [entry,left,right,apse])villageLink(heart,p);
  for(const s of [-1,1]){
    choirShrine(g,x+s*14.1,y,z-2.13+(s>0?.6:0),s,.79,true);
    choirShrine(g,x+s*3.18,y,z-12.77,s,.72);
    choirShrine(g,x+s*8.95,y-1.42,z-16.5,s,.63);
  }
  const inlay=group(g,x,y+.066,z);
  for(let i=0;i<12;i++){
    const a=pi*i/6,t=i%2?0xa8986c:0xbb9270;
    const stroke=choirLit(inlay,cube,t,sin(a)*3.95,.002,cos(a)*3.95,.045,.02,1.73);
    stroke.rotation.y=a+pi*.5;
    const shard=choirLit(inlay,gem,t,sin(a)*4.37,.011,cos(a)*4.37,.168,.042,.32);
    shard.rotation.y=a;
  }
  batch(inlay);
  const wrath=buildWrath(g,x,y,z,pads);
  const ascent=group(world,source.x,source.y+.08,source.z);
  for(const [i,tint] of [0xc1a06e,0x9f87b5,0x80afa5].entries()){
    const circle=choirLit(ascent,hoop,tint,0,i*.68,0,11.8-i*2.7,11.8-i*2.7,.103);
    circle.rotation.x=pi*.50;
  }
  ascent.visible=false;
  const palms=[0,1].map((k)=>{
    const tint=k?0x86b9ae:0xc9a4bb;
    const stamp=windMesh(g,"circle",tint);
    const edge=new T.Mesh(choirWaveLine,new T.MeshBasicMaterial({color:tint,side:T.DoubleSide}));
    edge.material.onBeforeCompile=radialFog;g.add(edge);
    const ghost=choirHand(g,k?1:-1);
    ghost.scale.setScalar(.90);
    stamp.visible=edge.visible=ghost.visible=false;
    return {stamp,edge,ghost,hit:false,spent:false,x:0,y,z:0};
  });
  const beacon=group(g);
  choirLit(beacon,choirWaveLine,0xd1a678,0,0,0,3.28,1,3.28);
  for(let i=0;i<8;i++){
    const a=pi*i*.25;
    const mark=choirLit(beacon,gem,0xe0b584,3.3*sin(a),.018,3.3*cos(a),.124,.043,.47);
    mark.rotation.y=a;
  }
  batch(beacon);beacon.visible=false;
  return {a:g,source,zone:{x,y,z,villageRadius:18.4,w:36.8,d:36.8},entry,heart,left,right,
    pads,wrath,palms,ascent,beacon,focusPad:null,active:false};
}
function choirUnveiling(e,r){
  const b=e.a.position,c=e.choir;
  c.lastSide=c.phase===3?(p.x>1?-1:p.x<-1?1:-c.lastSide||1):c.lastSide?-c.lastSide:(p.x<-.5?-1:1);
  c.realmOpening++;c.falseHit=false;
  c.state="manifest";c.t=.93;c.fromX=b.x;c.fromZ=b.z;
  const pad=r.focusPad=c.lastSide<0?r.left:r.right;
  r.beacon.position.set(pad.x,pad.y+.080,pad.z);r.beacon.visible=true;
  strikeSound("choir",.53,.39);knell(c.lastSide<0?92.5:138.6,.89,.73);
}
function choirGround(e){
  const r=jungle?.rain?.realm;
  return r?.active?r.zone:e.q;
}
function clearChoirPalms(r){
  if(r)for(const h of r.palms){h.stamp.visible=h.edge.visible=h.ghost.visible=false;}
}
function enterChoirRealm(e){
  for(let i=enemies.length-1;i>=0;i--){
    const g=enemies[i];if(!g.courtGuard)continue;
    world.remove(g.a);if(g.warn)world.remove(g.warn);enemies.splice(i,1);
  }
  const r=jungle.rain.realm,c=e.choir;
  for(const part of c.body.children)if(part!==c.throat)part.visible=false;
  r.active=true;r.a.visible=true;r.ascent.visible=false;
  floor=checkpoint=r.entry;
  p.set(r.entry.x,r.entry.y,r.entry.z+.42);
  e.a.position.set(r.zone.x,r.zone.y,r.zone.z-.44);
  vy=vx=vz=jumps=buffer=dash=dashWindow=boost=0;grace=.13;
  pending=null;attack=0;focus=null;arc.visible=false;
  clearJungleChill();
  c.steps.q=r.zone;
  fallFade=.77;
  resetView();
  say("The Thousand Eyes · Jump to the gold rim");
  knell(46.25,1.4,.91);tone(137,206,1.09,"sine",.14);
}
function returnChoirCourt(j){
  const r=j?.rain?.realm;
  if(!r?.active)return;
  leaveGrasp(r);
  r.active=false;r.a.visible=false;r.focusPad=null;r.beacon.visible=false;clearChoirPalms(r);
  const q=r.source,e=j.boss;
  floor=checkpoint=q;
  p.set(q.x,q.y,q.z+2.6);e.a.position.y=q.y;
  vx=vy=vz=dash=buffer=jumps=0;grace=.13;fallFade=.60;
  for(const part of e.choir.body.children)if(part!==e.choir.throat)part.visible=true;
  e.choir.steps.q=q;
  resetView();
}
function choirPalmPad(r,x,z){
  return r.pads.reduce((a,b)=>gapAt({x,z},a)<=gapAt({x,z},b)?a:b,r.heart);
}
function choirSetPalms(r){
  const heading=Math.atan2(p.x-r.zone.x,p.z-r.zone.z),s=heading<0?-1:1;
  for(const [i,h] of r.palms.entries()){
    const x=p.x+(i?(s*3.9):clamp(vx*.09,-.80,.80)),z=p.z+(i?-.84:clamp(vz*.09,-.80,.80));
    const q=choirPalmPad(r,x,z);
    h.x=clamp(x,q.x-q.w*.5+.53,q.x+q.w*.5-.53);
    h.z=clamp(z,q.z-q.d*.5+.53,q.z+q.d*.5-.53);
    h.y=q.y;h.hit=h.spent=false;
    h.stamp.position.set(h.x,h.y+.074,h.z);
    h.edge.position.set(h.x,h.y+.092,h.z);h.edge.scale.set(choirPalmRadius,1,choirPalmRadius);
    h.stamp.visible=h.edge.visible=true;
    h.ghost.visible=false;
  }
}
function choirPalms(r,elapsed,armed){
  for(const [i,h] of r.palms.entries()){
    const age=armed?elapsed-choirPalmTimes[i]:-.52+(elapsed-.92)*.44;
    const incoming=armed?clamp((age+.36)/.36,0,1):clamp(elapsed/.92,0,1)*.31;
    const radius=choirPalmRadius*(.37+.63*(armed?1:clamp(elapsed/.71,0,1)));
    h.stamp.scale.set(radius,1,radius);
    h.ghost.visible=armed && age>=-.36 && age<.19;
    if(h.ghost.visible){
      h.ghost.position.set(h.x,h.y+.56+4.9*(1-incoming**2.5)+max(0,age)*2.1,h.z);
      h.ghost.rotation.set(-1.19,i?.47:-.61,i?.07:-.08);
    }
    h.edge.visible=h.stamp.visible=age<.20;
    if(armed && age>=0 && !h.spent){
      h.spent=true;strikeSound("iron",i?.48:.40,.31);knell(i?138.6:92.5,.87,.71);
    }
    if(armed && age>=-.010 && age<.145 && !h.hit && p.y>h.y-.19 && p.y<h.y+.89 &&
       hypot(p.x-h.x,p.z-h.z)<choirPalmRadius){
      h.hit=true;hurt(2);
    }
  }
}
// The same textured reliefs run through both renderers. Only the rim of
// each mask is keyed, preserving the black features inside the face.
let wrathPaint;
const relief=new T.PlaneGeometry(1,1,16,16);
{
  const v=relief.attributes.position;
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i);
    v.setZ(i,.17*max(0,1-4*(x*x+y*y))+.09*Math.exp(-42*(x*x+(y+.13)**2)));
  }
  relief.computeVertexNormals();
}
const wrathPanel=new T.PlaneGeometry(1,1,8,8);
// Set a row of eyes into each burning lane. Independent quads keep the
// sampler clamped at the seam in the Canvas rasterizer as well as WebGL.
const wrathFrieze=(()=>{
  const v=[],uv=[];
  for(let i=0;i<22;i++){
    const z=(i-11)*1.5;
    for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
      v.push((a-.5)*1.46,.011,z+b*1.5);
      uv.push(.09+.82*a,.27+.44*b);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(v,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();geo.computeBoundingSphere();geo.userData.landscape=true;
  return geo;
})();
function wrathMaterials(){
  if(wrathPaint)return;
  wrathPaint=[0xfff0d7,0xe7786b,0x653842,0x613451].map((color,id)=>{
    const m=new T.MeshBasicMaterial({color,fog:false,side:T.DoubleSide});
    m.userData.wrath=id;m.userData.patina=true;
    return m;
  });
  jungleAtlas("wrath.webp",wrathPaint,[384,384,384,384]);
}
function iconAt(parent,id,x,y,z,w,h=w){
  const o=new T.Mesh(id<2?relief:wrathPanel,wrathPaint[id]);
  o.position.set(x,y,z);o.scale.set(w,h,w);parent.add(o);return o;
}
// The Grasp is a folded stair above the five islands. Only the current
// route belongs to the collision lists. A retry reuses its geometry.
function graspWheel(parent,x,y,z,size,n){
  const g=group(parent,x,y,z);
  for(const s of [-1,1]){
    const rim=belfryPart(g,hoop,s>0?"choirGold":"choirVermilion",0,0,s*.32,size,size,4);
    rim.rotation.y=s*.11;
  }
  for(let i=0;i<n;i++){
    const t=i*pi*2/n,b=group(g);
    b.rotation.z=t;
    belfryPart(b,gem,"choirGold",0,size*.51,0,1.3,3.8,1.1);
    belfryPart(b,villageOvoid,"choirLacquer",0,size*.46,.5,2.1,1.58,1.26);
    belfryPart(b,villageOvoid,"choirIvory",0,size*.46,1,1.43,.89,.73);
    choirLit(b,gem,0xe03012,0,size*.46,1.44,.52,.73,.32);
    if(!(i%2)){
      const orbit=belfryPart(b,hoop,"choirGold",0,size*.52,0,4.2,4.2,3);
      orbit.rotation.x=.59;
    }
  }
  batch(g);return g;
}
function wrathSkull(parent){
  const g=group(parent);
  belfryPart(g,villageOvoid,"choirLacquer",0,.1,-.82,5.46,5.85,3.45);
  for(const s of [-1,1]){
    const path=[[1.66,1.1,0],[3.17,1.53,.39],[3.98,2.87,.56],[3.79,4.22,.93],[2.98,5.08,1.36]];
    for(let i=1;i<path.length;i++){
      const [x,y,z]=path[i-1],[u,v,w]=path[i];
      rootBranch(g,i===4?"choirIvory":"choirLacquer",s*x,y,z,s*u,v,w,1.18-i*.232);
      belfryPart(g,villageOvoid,"choirGold",s*x,y,z,1.46-i*.28,.51,1.46-i*.28);
    }
    for(let i=0;i<3;i++){
      const fang=belfryPart(g,cone,"choirIvory",s*(1.15+.38*i),-1.83,.87,.38,1.24-i*.26,.4);
      fang.rotation.z=pi+s*.21;
    }
  }
  batch(g);return g;
}
function buildGrasp(r){
  const a=group(world),y=r.zone.y+34,z=r.zone.z,pads=[];
  function tread(x,h,d,w,l,name){
    const q=choirRealmPlatform(a,x,y+h,z+d,w,l,name,false);
    pads.push(q);q.grasp=true;q.edges=[];return q;
  }
  const start=tread(0,0,62,11,8,"The Tongue"),
    fork=tread(0,.84,54,9,6.6,"The Fork"),
    west=tread(-6,1.91,48,7.4,6.6,"Left Tusk"),
    east=tread(6,1.91,48,7.4,6.6,"Right Tusk"),
    seals=[tread(-9,2.74,40,9,8,"Seal of Bone"),tread(9,2.74,40,9,8,"Seal of Blood")],
    wrists=[-1,1].map(s=>tread(s*6,3.74,32,7.5,6.5,"Severed Wrist")),
    spine=tread(0,4.58,26,10,7,"The Spine"),
    tooth=tread(5,5.7,19,7.6,6,"The High Tooth"),
    summit=tread(0,6.75,11,12,9,"Seal of the Eye");
  // A pair of linked forearm bones is the actual bridge the player earns.
  for(const q of wrists){
    for(const s of [-1,1]){
      rootBranch(q.a,"choirIvory",s*3,-.23,-3,s*3,-.23,3,.62);
      for(const d of [-3,3])belfryPart(q.a,villageOvoid,"choirGold",s*3,-.16,d,1,.87,.96);
    }
  }
  const jaws=group(a);
  for(let i=-14;i<=14;i++){
    const x=i*.89;
    belfryPart(jaws,cone,"choirIvory",x,.32,0,.8,1.3+.38*cos(i*3),.87);
    belfryPart(jaws,gem,"choirVermilion",x,0,0,1.5,.6,1.1);
  }
  choirLit(jaws,cube,0xff5418,0,.13,.43,26,.14,.12);
  batch(jaws);
  const sealsAll=[...seals,summit];
  const eyes=sealsAll.map(q=>{
    const disk=group(a,q.x,q.y+.075,q.z);
    iconAt(disk,2,0,0,0,5.2).rotation.x=-pi/2;
    choirLit(disk,choirWaveLine,q===seals[0]?0xfff1cc:q===seals[1]?0xff4130:0xffd26b,0,.03,0,2.58,1,2.58);
    return disk;
  });
  const gates=[52,32,11].map((d,i)=>graspWheel(a,0,y+6+i*2,z+d,32-i*2,16));
  const ribs=group(a);
  for(let i=0;i<9;i++)for(const s of [-1,1]){
    const x=s*(16+sin(i*2)),h=y+i*.78,d=z+62-i*7;
    rootBranch(ribs,"choirLacquer",x,h-12,d,x*1.16,h+5,d-1,2.6);
    rootBranch(ribs,"choirGold",x*1.16,h+5,d-1,x*.63,h+16,d-3,1.17);
    belfryPart(ribs,gem,"choirVermilion",x,h+3,d,3.88,7,3.8);
    iconAt(ribs,1,x,h+3,d+1.5,4.8).rotation.y=-s*.91;
  }
  batch(ribs);
  for(const s of [-1,1])iconAt(a,3,s*22,y+3,z+30,94,58).rotation.y=-s*pi/2;
  iconAt(a,3,0,y+8,z-13,74,55);
  for(const d of [14,48])iconAt(a,2,0,y-9,z+d,45).rotation.x=-pi/2;
  const god=group(a);
  wrathSkull(god);iconAt(god,0,0,0,.17,6.45);
  const crown=graspWheel(god,0,0,-2.36,12,12);
  for(const s of [-1,1])for(let i=0;i<2;i++){
    const palm=choirHand(god,s);
    palm.position.set(s*(4.4+i*1.5),-.7+i*2.7,.5-i);
    palm.rotation.z=-s*(.87-i*.53);
  }
  const hand=choirHand(a,1);
  hand.scale.setScalar(1.86);hand.rotation.x=-pi*.5;
  const bones=[0,1].map(i=>belfryPart(a,needleColumn,i?"choirVermilion":"choirGold",0,0,0,2,1,2));
  const target=windMesh(a,"circle",0xff401c);
  const edge=choirLit(a,choirWaveLine,0xffba57,0,0,0,2.38,1,2.38);
  const pulse=choirLit(a,choirWaveLine,0xffdc89,0,0,0,1,1,1);
  return {a,jaws,pads,start,fork,west,east,seals,wrists,spine,tooth,summit,eyes,gates,god,crown,hand,bones,
    target,edge,pulse,elbow:new T.Vector3(),shoulder:new T.Vector3(),y,z,active:false};
}
function graspPlace(e,h,q){
  floor=checkpoint=q;p.set(q.x,q.y,q.z);
  vx=vy=vz=dash=dc=jumps=buffer=attack=boost=dashWindow=0;grace=.13;
  focus=pending=null;arc.visible=plunge=false;
  h.beat="hunt";h.wait=1.22;h.saved=q;h.lock=null;h.jawZ=q.z+8;h.frame=0;
  e.a.position.set(q.x,q.y+8,q.z-6);
  resetView();
}
function beginGrasp(e,r){
  const h=r.grasp??=buildGrasp(r);
  e.choir.extraBeat=false;
  h.active=h.a.visible=true;r.a.visible=r.beacon.visible=false;r.focusPad=null;
  h.cuts=0;h.side=-1;
  for(const q of h.pads){
    q.a.visible=!h.wrists.includes(q);
    if(q.a.visible){platforms.push(q);landings.push(q);}
  }
  e.choir.state="grasp";e.choir.echo=false;
  e.choir.throat.visible=false;
  graspPlace(e,h,h.start);
  fallFade=.55;knell(36.7,1.58,.89);
  say("The Grasp · Bait the fist onto either seal");
}
function leaveGrasp(r){
  const h=r.grasp;
  if(!h?.active)return;
  h.active=h.a.visible=false;
  if(h.organs)h.organs.a.visible=h.organs.active=false;
  for(const list of [platforms,landings])for(let i=list.length-1;i>=0;i--)
    if(list[i].grasp)list.splice(i,1);
  r.a.visible=true;
}
function graspBreak(e){
  const r=jungle.rain.realm,h=r.grasp,c=e.choir;
  if(h.beat!=="pinned")return;
  strikeSound("iron",.55,.72);knell(55,1,.77);shock=.18;dc=0;
  ring(e.a.position,0xffad39,4.5);
  h.cuts++;
  if(h.cuts===1){
    // Rebound from the palm even if the sword connected on the way down.
    vy=10.6;floor=null;grace=buffer=0;jumps=1;
    h.jawZ=h.lock.z+8;
    h.side=h.lock.x<0?-1:1;
    // A single choice survives the climb. Ivory prolongs the first final
    // opening. Vermilion restores two hearts immediately.
    if(h.side<0)c.extraBeat=true;
    else {health=min(13,health+2);hud();}
    const wrist=h.wrists[h.side<0?0:1];
    wrist.a.visible=true;platforms.push(wrist);landings.push(wrist);
    h.saved=checkpoint=h.lock;h.beat="hunt";h.wait=2.3;h.lock=null;
    say("Wrist severed · Climb its bones to the last seal");
  }else{
    h.beat="release";h.wait=1.15;
    say("The hands are gone · The mouth remains");
  }
}
// The three organs share one continuous floor. All coordinates, including
// the attack traces and the in-world instructions, use the same local origin.
function buildViscera(h){
  const a=group(world),z=h.z+46,y=h.y+4,stone=group(a);
  const point=(x,d)=>new T.Vector3(x,y,z+d);
  const rooms=[];
  function room(x,d,w,l,name){
    const q=choirRealmPlatform(a,x,y,z+d,w,l,name,false);
    q.edges=[];q.grasp=true;rooms.push(q);return q;
  }
  const hub=room(0,0,18,16,"The Still Heart");
  room(-17,-6,16,28,"The Blinding Eye");
  room(17,-6,16,28,"The Burning Veins");
  room(0,-14,18,12,"The Windpipe");
  room(0,-28,24,16,"The Bone Choir");
  for(const s of [-1,1])room(s*18.5,-24,13,8,"The Return");
  // The ribbed nave has open cross passages behind both side chapels.
  const hoops=[];
  for(const s of [-1,1]){
    iconAt(a,3,s*27, y+5,z-12,65,41).rotation.y=-s*pi*.5;
    for(let i=0;i<7;i++){
      const d=z+6-i*5.7,x=s*25;
      rootBranch(stone,"choirLacquer",x,y-4,d,x+s,y+5,d,2.1);
      rootBranch(stone,"choirGold",x+s,y+5,d,x-s*4,y+12,d-2,1.18);
      iconAt(stone,s<0?0:1,x,y+3.1,d,4.8).rotation.y=-s*1.17;
    }
    for(let i=0;i<4;i++){
      const d=z-9-i*3;
      rootBranch(stone,"choirIvory",s*8.6,y-.5,d,s*9.4,y+4.4,d,1.13);
      rootBranch(stone,"choirVermilion",s*9.4,y+4.4,d,s*7.3,y+7.7,d,.87);
    }
    hoops.push(graspWheel(a,s*18,y+6,z-32,15,12));
  }
  iconAt(a,3,0,y+6,z-41,74,45);
  iconAt(a,2,0,y-9,z-15,74).rotation.x=-pi/2;
  const idol=group(a,0,y+6,z-37);
  wrathSkull(idol);iconAt(idol,0,0,0,.17,6.45);idol.scale.setScalar(1.63);
  hoops.push(graspWheel(a,0,y+7,z-39,24,20));
  // Three processional inlays meet at the heart. The veins branch into
  // a thin gold filament leading from one dash gate to the next.
  for(const s of [-1,1]){
    for(let i=0;i<8;i++){
      const x=s*(4+i*1.6);
      for(const k of [-1,1]){
        const bone=belfryPart(stone,gem,s<0?"choirIvory":"choirVermilion",
          x,y+.022,z+k*2.9,1.84,.052,.59);
        bone.rotation.y=s*k*.38;
      }
    }
    for(let i=0;i<11;i++){
      belfryPart(stone,gem,"choirGold",s*3,y+.026,z-4-i*1.86,.78,.052,1.97);
    }
    for(let i=0;i<6;i++){
      const d=z+7.86-i*6.6;
      belfryPart(stone,needleColumn,"choirGold",s*24.4,y+1,d,.75,2,.75);
      choirLit(stone,gem,0xff8634,s*24.4,y+2.42,d,.52,1.33,.56);
    }
  }
  const heart=group(a,0,y+.06,z);
  iconAt(heart,2,0,0,0,7).rotation.x=-pi/2;
  const core=belfryPart(heart,villageOvoid,"choirVermilion",0,1.3,0,1.72,2.12,1.69);
  const sockets=[];
  for(let i=0;i<3;i++){
    const angle=(i-1)*pi*.5;
    const g=group(heart,2.88*sin(angle),.27,-2.88*cos(angle));
    belfryPart(g,hoop,"choirGold",0,0,0,1.6,1.6,1.6).rotation.x=pi*.5;
    sockets.push(choirLit(g,gem,[0xffb343,0x95ffe4,0xff4332][i],0,.31,0,.7,1.37,.7));
  }
  // Eye. A line through the player remains fixed after the lock sound.
  const source=point(-17,-19),watch=group(a,source.x,y+3.2,source.z);
  belfryPart(watch,villageOvoid,"choirIvory",0,0,0,5.1,3.8,3.8);
  const pupil=belfryPart(watch,villageOvoid,"choirLacquer",0,0,1.69,1.84,2.33,1.4);
  choirLit(watch,gem,0xff531e,0,0,2.38,.67,1.45,.31);
  const mirrors=[point(-21,-10),point(-13,-6),point(-19,2)].map(pos=>{
    const g=group(a,pos.x,y,pos.z);
    choirLit(g,choirWaveLine,0xffcb53,0,.075,0,1.76,1,1.76);
    const mask=iconAt(g,1,0,1.6,0,2.65);
    const rim=belfryPart(g,hoop,"choirGold",0,1.56,0,3.12,3.12,2.2);
    return {pos,g,mask,rim,broken:false};
  });
  const ray=group(a,source.x,y+.12,source.z);
  const shaft=choirLit(ray,cube,0xff531e,0,0,.5,1.54,.032,1);
  const thread=choirLit(ray,cube,0xffe6a8,0,.045,.5,.13,.084,1);
  const flame=group(a);
  for(const s of [-1,1])rootBranch(flame,"choirGold",s*.2,0,0,s*.14,1.87,0,.29);
  choirLit(flame,gem,0xff6312,0,2,0,.7,1.18,.7);
  // Veins. A moving hunter cuts diagonally across the winding route.
  const veins=[[13,3],[21,-2],[13,-9],[21,-16],[14,-22]].map(([x,d],i)=>{
    const g=group(a,x,y,z+d);
    const hoop0=belfryPart(g,hoop,"choirVermilion",0,1.68,0,3.78,3.78,3.1);
    const seed=choirLit(g,gem,0xff3c19,0,1.36,0,.85,1.75,.85);
    const lit=choirLit(g,choirWaveLine,0xffce62,0,.086,0,2.04,1,2.04);
    return {g,hoop:hoop0,seed,lit,pos:point(x,d)};
  });
  for(let i=1;i<veins.length;i++){
    const u=veins[i-1].pos,w=veins[i].pos;
    for(const k of [-1,1]){
      const thread=belfryPart(stone,cube,"choirVermilion",(u.x+w.x)*.5+k*.25,y+.031,
        (u.z+w.z)*.5,.18,.044,u.distanceTo(w));
      thread.rotation.y=Math.atan2(w.x-u.x,w.z-u.z);
    }
  }
  const hunter=group(a,18,y,z-15);
  iconAt(hunter,1,0,1.66,0,3.12);
  for(const s of [-1,1]){
    rootBranch(hunter,"choirIvory",s*.74,1.4,0,s*1.45,.26,.4,.36);
    rootBranch(hunter,"choirGold",s*1.45,.26,.4,s*.71,.17,1.2,.23);
  }
  choirLit(hunter,choirWaveLine,0xdb4025,0,.087,0,1.29,1,1.29);
  // Bone Choir. Tallies and pitches carry the same information as colour.
  const bells=[[-6,-27],[0,-32],[6,-27]].map(([x,d],i)=>{
    const g=group(a,x,y,z+d);
    iconAt(g,2,0,.048,0,4.94).rotation.x=-pi/2;
    choirLit(g,choirWaveLine,0x9db49b,0,.077,0,2.4,1,2.4);
    for(let k=0;k<=i;k++)
      choirLit(g,cube,0xffe2a1,(k-i*.5)*.64,.104,0,.26,.044,2.04);
    const glow=choirLit(g,choirWaveLine,0x73ffec,0,.13,0,2.15,1,2.15);
    const hit=choirLit(g,gem,0xa6fff6,0,1.3,0,.79,1.98,.79);
    return {pos:point(x,d),glow,hit};
  });
  const wave=choirLit(a,choirWaveLine,0xff7240,0,y+.2,z,1,1,1);
  batch(stone);
  return {a,z,y,pan:0,lift:0,rooms,hub,heart,core,sockets,hoops,idol,source,watch,pupil,mirrors,ray,shaft,thread,flame,
    veins,hunter,stun:0,bells,wave,center:point(0,0),done:[false,false,false],count:0,active:false,
    aim:point(0,0),laser:0,locked:false,charge:0,clock:0,pattern:[],played:0,demo:0,
    flash:-1,light:0,period:0,echo:0,hit:false,room:-1};
}
function enterViscera(e,h){
  const v=h.organs=buildViscera(h);
  for(const list of [platforms,landings])for(let i=list.length-1;i>=0;i--)
    if(list[i].grasp)list.splice(i,1);
  h.a.visible=false;v.active=true;
  for(const q of v.rooms){platforms.push(q);landings.push(q);}
  graspPlace(e,h,v.hub);p.z+=4.68;resetView();h.beat="organs";
  fallFade=.52;knell(41.2,1.33,.79);
}
function organRoom(v){
  const d=p.z-v.z;
  return d<-20 && abs(p.x)<=12?1:p.x<-9?0:p.x>9?2:-1;
}
function severOrgan(v,i,pos){
  v.count++;v.done[i]=true;dc=0;
  health=min(13,health+1);hud();
  ring(pos,0xffbe55,4);shock=.12;
  knell([82.4,110,146.8][i],1.04,.71);strikeSound("choir",.73,.45);
  if(i===1)v.echo=0;
  if(i===0)v.laser=0;
  if(i===2)v.clock=0;
}
function choirLesson(v){
  v.played=0;v.demo=3.12;v.flash=-1;v.light=0;
  // The opening choice and the order of the other rites change the phrase.
  const first=(v.count+(jungle.rain.realm.grasp.side<0?0:1))%3;
  const next=(first+(v.done[0]?2:1))%3;
  v.pattern=[first,next,3-first-next,first];
}
function boneNote(v,n){
  v.flash=n;v.light=.43;knell(bonePitches[n],.61,.62);
}
function organPlunge(v){
  if(v.count===3 && gap(v.center)<3.35){
    v.finished=true;ring(p,0xf5c969,6);knell(41,1.3,.83);return;
  }
  if(v.done[1] || v.room!==1 || v.demo>0)return;
  const n=v.bells.findIndex(o=>gap(o.pos)<2.42);
  if(n<0)return;
  if(v.pattern[v.played]!==n){
    strikeSound("iron",.5,.57);choirLesson(v);return;
  }
  boneNote(v,n);
  if(++v.played===4)severOrgan(v,1,v.bells[n].pos);
}
function eyeTrial(v,dt){
  // Each lock commits both the warning and collision to a single ground ray.
  if(v.laser<=0){
    if(v.room!==0)return;
    v.laser=2.52;v.locked=false;
  }
  const prior=v.laser;
  v.laser-=dt;
  if(!v.locked){
    v.aim.set(p.x,v.y,p.z);
    if(v.laser<=1.24){v.locked=true;knell(220,.45,.5);}
  }
  if(prior>.55 && v.laser<=.55){
    const x=v.aim.x-v.source.x,z=v.aim.z-v.source.z,len=max(.001,hypot(x,z));
    const onLine=(b,w)=>{
      const dx=b.x-v.source.x,dz=b.z-v.source.z;
      return dx*x+dz*z>=0 && abs(dx*z-dz*x)<w*len;
    };
    const m=v.mirrors.find(o=>!o.broken && onLine(o.pos,1.76));
    if(m){
      m.broken=true;ring(m.pos,0xfebe55,2.3);knell(65,.61,.52);
      if(v.mirrors.every(o=>o.broken))severOrgan(v,0,m.pos);
    }
    if(!v.done[2] && v.hunter.position.x<-9 && onLine(v.hunter.position,1.4)){
      v.stun=6.4;ring(v.hunter.position,0xff7722,3);
    }
    if(v.room===0 && onLine(p,.83) && p.y<v.y+1.18)hurt(1);
    strikeSound("iron",.97,.41);
  }
}
function veinTrial(v,dt){
  if(v.clock>0 && (v.clock-=dt)<=0){v.charge=0;v.clock=0;knell(49,.56,.52);}
  if(v.room===2 && dash>0 && gap(v.veins[v.charge].pos)<2.04){
    const o=v.veins[v.charge++];
    dc=0;ring(o.pos,0xff531e,2.06);knell(110*2**(v.charge/6),.42,.51);
    v.clock=3.55;
    if(v.charge===v.veins.length){severOrgan(v,2,o.pos);return;}
  }
  if(v.stun>0){v.stun-=dt;return;}
  const b=v.hunter.position,d=max(.01,gap(b)),speed=dt*(v.charge?5.7:3.85);
  b.x+=(p.x-b.x)*min(1,speed/d);b.z+=(p.z-b.z)*min(1,speed/d);
  if(d<1.29 && p.y<v.y+1.45 && dash<=0 && immune<=0){
    hurt(1);b.set(18,v.y,v.z-14);
  }
}
function visceraStep(v,dt){
  const room=organRoom(v);
  if(room!==v.room){
    v.room=room;
    if(room===1 && !v.done[1] && !v.played)choirLesson(v);
  }
  if(!v.done[0])eyeTrial(v,dt);
  if(!v.done[2])veinTrial(v,dt);
  if(!v.done[1]){
    v.light-=dt;
    if(v.demo>0){
      const n=4-Math.ceil(v.demo/.78);
      if(v.light<=0 && v.demo<=(4-n)*.78 && v.demo>(4-n)*.78-.12)boneNote(v,v.pattern[n]);
      v.demo-=dt;
    }
    // A pulse expands from the heart until the bells have been answered.
    v.period+=dt;
    if(v.period>8.6){v.period=0;v.echo=.1;v.hit=false;knell(73,.48,.45);}
    if(v.echo>0){
      v.echo+=dt*6.45;
      if(!v.hit && abs(gap(v.center)-v.echo)<.44){
        v.hit=true;if(p.y<v.y+.71)hurt(1);
      }
      if(v.echo>39)v.echo=0;
    }
  }
}
function organHint(v){
  if(v.count===3)return gap(v.center)<3.35?"Jump + Heavy on heart":"Return to the heart";
  if(v.room<0 || v.done[v.room])return "Heart · "+v.count+" / 3 organs";
  if(v.room===0)return v.locked && v.laser>.55?"Locked · Evade!":"Eye · "+v.mirrors.filter(o=>o.broken).length+" / 3 masks";
  if(v.room===2)return "Veins · "+v.charge+" / 5"+(v.clock>0?" · "+v.clock.toFixed(1)+"s":"");
  return v.demo>0?"Choir · Listen":"Choir · "+v.played+" / 4";
}
function organGuide(v){
  if(v.count===3)return [v.center,"Break the heart · Jump then Heavy"];
  const i=v.room;
  if(i===0 && !v.done[0])return [v.mirrors.find(o=>!o.broken).pos,"Aim its gaze through a mask · Move at the chime"];
  if(i===2 && !v.done[2])return [v.veins[v.charge].pos,"Dash through the lit ring · Dash refills"];
  if(i===1 && !v.done[1]){
    const phrase=v.pattern.map((n,k)=>k<v.played?"✓":v.demo>0 && k>4-Math.ceil(v.demo/.78)?"·":n+1).join(" ");
    return [v.bells[v.flash<0?1:v.flash].pos,(v.demo>0?"Watch":"Jump + Heavy")+"  "+phrase];
  }
  const options=[];
  if(!v.done[0])options.push("← Eye");
  if(!v.done[1])options.push("↑ Choir");
  if(!v.done[2])options.push("Veins →");
  const targets=[v.mirrors[2].pos,v.bells[1].pos,v.veins[0].pos];
  return [targets.filter((q,k)=>!v.done[k]).sort((a,b)=>gap(a)-gap(b))[0],options.join("   ")];
}
function drawViscera(v){
  const t=calmCamera?0:time;
  v.hoops.forEach((g,i)=>g.rotation.z=(i%2?1:-1)*t*.26);
  v.sockets.forEach((o,i)=>o.visible=v.done[i]);
  v.core.scale.setScalar(gap(v.center)<1.94?.36:(v.count===3?2.16:1.32)+.25*sin(t*5));
  v.idol.rotation.y=clamp(p.x*.028,-.52,.52);
  v.watch.visible=!v.done[0];
  v.pupil.position.x=clamp((p.x+17)*.2,-1,1);
  v.ray.visible=v.laser>0;
  if(v.ray.visible){
    const dx=v.aim.x-v.source.x,dz=v.aim.z-v.source.z;
    v.ray.rotation.y=Math.atan2(dx,dz);
    v.ray.scale.z=min(34,hypot(dx,dz)*min(8/max(.001,abs(dx)),(dz<0?8:27)/max(.001,abs(dz))));
    v.shaft.scale.x=v.locked?1.66:.23;
    v.shaft.scale.y=v.laser<=.55?1.69:.044;
    v.thread.scale.x=v.locked?.3:.095;
  }
  v.flame.visible=v.ray.visible && v.locked;
  if(v.flame.visible)v.flame.position.copy(v.aim);
  for(const o of v.mirrors){
    o.g.visible=!o.broken;
    o.mask.rotation.x=-.57;
    o.g.position.y=v.y+(gap(o.pos)<1.43?-.97:0);
    o.mask.rotation.y=.37*sin(t*1.6+o.pos.z);
    o.rim.rotation.x=.21*cos(t+o.pos.z);
  }
  v.hunter.visible=!v.done[2];
  v.hunter.scale.y=v.stun>0?.31:1;
  v.hunter.rotation.y=Math.atan2(p.x-v.hunter.position.x,p.z-v.hunter.position.z);
  for(const [i,o] of v.veins.entries()){
    o.g.visible=i>=v.charge;
    o.seed.visible=o.lit.visible=i===v.charge;
    o.hoop.rotation.y=.38*sin(t*2.7+i);
    o.hoop.rotation.x=-.27;
    o.lit.scale.setScalar(1.93+.18*cos(t*5));
  }
  for(const [i,b] of v.bells.entries()){
    b.hit.visible=b.glow.visible=!v.done[1] && v.flash===i && v.light>0;
    b.hit.position.y=1.44+v.light;
  }
  v.wave.visible=v.echo>0;
  if(v.wave.visible)v.wave.scale.set(v.echo,1,v.echo);
}

function graspStep(e,r,h,dt){
  const b=e.a.position;
  if(h.organs?.active){
    visceraStep(h.organs,dt);
    if(!h.organs.finished)return;
    h.organs.active=h.organs.a.visible=false;
    h.beat="release";h.wait=0;
  }
  h.wait-=dt;
  if(h.beat==="release"){
    if(!h.organs && h.wait<=0){enterViscera(e,h);return;}
    if(h.wait>0)return;
    leaveGrasp(r);
    const c=e.choir;
    graspPlace(e,h,r.entry);
    b.set(0,r.zone.y,r.zone.z);
    c.phase=3;c.state="split";c.t=1.65;c.fromX=0;c.fromZ=b.z;
    fallFade=.46;knell(36.7,1.55,.83);
    return;
  }
  if(h.cuts && floor?.grasp && floor.z<h.saved.z && (floor===h.spine || floor===h.summit))h.saved=checkpoint=floor;
  // Teeth sweep uphill from behind, then dive under the last seal.
  if(h.cuts && h.jawZ>h.summit.z+4.5){
    const was=h.jawZ;
    h.jawZ-=dt*5.9;
    if(was>=p.z && h.jawZ<p.z && dash<=0 && p.y<graspJawHeight(h)+.98)hurt(1);
    if(was>p.z+5 && h.jawZ<=p.z+5)knell(123,.63,.54);
  }
  if(h.beat==="hunt"){
    b.set(p.x,p.y+8,p.z-5);
    const under=floor && (h.cuts?floor===h.summit:h.seals.includes(floor)) && gap(floor)<=2.58 ? floor:null;
    if(h.wait>0 && !under)return;
    h.lock=under||null;
    h.x=under?under.x:p.x;h.zHit=under?under.z:p.z;h.surface=under?.y??floor?.y??p.y;
    h.beat="tell";h.wait=1.16;knell(87,.7,.51);
  }else if(h.beat==="tell"){
    if(h.wait<=0){
      h.beat=h.lock?"pinned":"recover";h.wait=h.lock?4.6:.83;
      b.set(h.x,h.surface,h.zHit);
      if(gap(b)<2.38 && abs(p.y-b.y)<.98 && dash<=0)hurt(2);
      ring(b,0xf34015,3.46);shock=.18;strikeSound("iron",.48,.65);
      if(h.lock)say("Hand pinned · Strike the palm");
    }
  }else if(h.wait<=0){
    h.lock=null;h.beat="hunt";h.wait=.85;
  }
}
function graspHint(h){
  if(h.organs?.active)return organHint(h.organs);
  if(h.beat==="release")return "The stair folds";
  if(h.beat==="pinned")return "Strike the palm";
  if(h.beat==="tell")return h.lock?(h.wait>.54?"Seal lit · Hold":"Jump now!"):"Dodge the fist";
  return h.cuts?"Climb to the last seal":"Stand on either seal";
}
function graspJawHeight(h){
  return h.y+2.74+clamp((h.z+40-h.jawZ)/29,0,1)*4.01;
}
function drawGrasp(h){
  if(h.organs?.active){drawViscera(h.organs);return;}
  const t=calmCamera?0:time,hit=h.beat==="tell",idle=h.beat==="hunt";
  const lift=hit?smooth(clamp(h.wait/.34,0,1)):idle?1:0;
  const x=idle?p.x:h.x,z=idle?p.z-4:h.zHit,y=idle?p.y:h.surface;
  const side=h.cuts?-h.side:x>0?-1:1;
  h.jaws.visible=h.cuts===1 && h.jawZ>h.summit.z+4.5;
  h.jaws.position.set(0,graspJawHeight(h),h.jawZ);
  const collapse=h.beat==="release"?smooth(1-h.wait/1.15):0;
  h.god.position.set(.33*p.x,h.saved.y+6.1+.52*sin(t*1.3),p.z-17+collapse*12);
  h.god.rotation.y=.04*p.x;h.god.scale.setScalar(1.65+(h.beat==="release"?1.15-h.wait:0));
  h.crown.rotation.z=t*.32;
  for(const [i,g] of h.gates.entries()){
    g.rotation.z=(i%2?1:-1)*(t*.25+(calmCamera?0:collapse*1.7));
    g.scale.setScalar(1-collapse*.81);
  }
  h.eyes.forEach((disk,i)=>{disk.visible=h.cuts?i===2:i!==2;disk.rotation.y=t;});
  h.target.visible=h.edge.visible=h.pulse.visible=hit;
  if(hit){
    h.target.position.set(x,y+.13,z);h.target.scale.set(2.38,1,2.38);
    h.edge.position.copy(h.target.position);h.pulse.position.set(x,y+.15,z);
    h.pulse.scale.set(2.38*h.wait/1.16,1,2.38*h.wait/1.16);
  }
  h.hand.position.set(x+side*lift*3.4,y+.78+lift*3.48,z-lift*.69);
  h.shoulder.copy(h.god.position);h.shoulder.x+=side*5;
  h.elbow.set(x+side*(5+lift),y+5.6+lift*3,z-5.8);
  for(let i=0;i<2;i++){
    const bone=h.bones[i],a=i?h.elbow:h.shoulder,b=i?h.hand.position:h.elbow;
    rootVector.subVectors(b,a);bone.position.lerpVectors(a,b,.5);
    bone.scale.y=rootVector.length();bone.quaternion.setFromUnitVectors(rootUp,rootVector.normalize());
  }
}

function buildWrath(g,x,y,z,pads){
  wrathMaterials();
  // Deep, faceted vault. A receding procession of wheels turns behind
  // the heads, with separate parallax for the two galleries.
  const vault=group(g,x,y,z),wheels=[],faces=[];
  iconAt(vault,3,0,3,-34,90,54);
  for(const s of [-1,1]){
    iconAt(vault,3,s*24,3,-3,58,43).rotation.y=-s*pi*.5;
    for(let i=0;i<5;i++){
      const a=iconAt(vault,1,s*(10+2*i),6-i*1.1,-19+i*5.2,8.5-i*.84);
      a.rotation.y=-s*.69;faces.push(a);
    }
  }
  for(let i=0;i<4;i++){
    const a=iconAt(vault,2,0,5,-30+3.4*i,45-i*10);
    wheels.push(a);
  }
  const abyss=iconAt(vault,2,0,-12,0,66);
  abyss.rotation.x=-pi/2;
  for(const pad of pads){
    const size=min(pad.w,pad.d)*.86;
    iconAt(g,2,pad.x,pad.y+.019,pad.z,size).rotation.x=-pi/2;
  }
  const avatar=group(g),halo=iconAt(avatar,2,0,0,-1.23,9.3);
  wrathSkull(avatar);
  const horns=iconAt(avatar,0,0,0,.17,6.34);
  const gyres=[-1,1].map(s=>{
    const wheel=graspWheel(vault,s*12,4,-13,15,12);
    wheel.rotation.y=-s*.69;return wheel;
  });
  const court=[];
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const head=iconAt(avatar,1,s*(2.59-i*.73),.24+i*1.53,-.42-i*.16,3.54-i*.44);
    head.rotation.y=s*.25;court.push(head);
  }
  const doubles=[pads[2],pads[3]].map(pad=>{
    const twin=group(g,pad.x,pad.y,pad.z);
    iconAt(twin,1,0,3.74,0,5.86);
    const seal=iconAt(twin,2,0,.071,0,6.2);seal.rotation.x=-pi/2;
    twin.visible=false;return {pad,twin,seal};
  });
  const wheel=group(g,x,y+.12,z),fuses=[];
  for(let i=0;i<4;i++){
    const arm=group(wheel);arm.rotation.y=i*pi/4;
    choirLit(arm,cube,0x921512,0,0,0,1.52,.012,33);
    arm.add(new T.Mesh(wrathFrieze,wrathPaint[1]));
    for(const s of [-1,1]){
      choirLit(arm,cube,0xffb644,s*.755,.016,0,.065,.023,33);
      const spark=choirLit(arm,gem,0xffef99,0,.041,0,1.51,.05,.79);
      fuses.push({spark,s});
    }
  }
  wheel.visible=false;
  return {avatar,halo,horns,court,gyres,wheels,abyss,faces,doubles,wheel,fuses};
}
function drawChoirRealm(r){
  if(!r.active)return;
  if(r.grasp?.active){drawGrasp(r.grasp);return;}
  const e=jungle.boss,c=e.choir,w=r.wrath,b=e.a.position;
  const final=c.phase===3,t=calmCamera?0:time,open=c.split;
  const burst=c.state==="split"?sin(pi*clamp(c.t/1.65,0,1)):0;
  // Leave the actual throat and articulated hands exposed. The apparition
  // hovers above the hit volume and rises clear as its mouth unlocks.
  const lift=c.state==="wheel"?smooth(clamp((c.echo?1:1.48-c.t)*2,0,1))*smooth(clamp((c.echo?c.t:1)*3,0,1)):0;
  w.avatar.position.set(b.x,b.y+3.64+open*1.89+.19*sin(t*2)+lift*1.4,b.z-.42-lift*2);
  w.avatar.rotation.set(-.32,clamp((p.x-b.x)*.05,-.56,.56),.05*sin(t*1.8));
  w.avatar.scale.setScalar((final?1.09:1)+.65*burst-.17*open);
  for(const [i,g] of w.gyres.entries()){
    g.rotation.z=t*(i?1:-1)*(final?.47:.18);
    g.rotation.x=.39*sin(t*.71+i);
  }
  w.halo.rotation.z=t*(final?-.39:-.16);
  w.horns.rotation.x=.06*sin(t*3);
  for(const [i,h] of w.court.entries()){
    h.visible=final || i%3===0;
    h.position.x=(i<3?-1:1)*(3.58-(i%3)*.84+.27*sin(t*1.6+i%3)+burst*2);
  }
  for(const [i,o] of w.wheels.entries()){
    o.rotation.z=(i%2?1:-1)*t*(final?.23:.094)*(1+i*.36);
    o.position.z=-30+i*3.4+(calmCamera?0:1.55*sin(t*1.2+i*.9));
  }
  w.abyss.rotation.y=.097*t;
  for(const [i,o] of w.faces.entries())o.position.y=4-i%5*1.1+.77*sin(t*1.21+i);
  for(const {pad,twin,seal} of w.doubles){
    twin.visible=final && !!r.focusPad && pad!==r.focusPad;
    seal.rotation.y=-t;
  }
  w.wheel.visible=c.state==="wheel";
  w.wheel.rotation.y=c.spoke||0;
  if(w.wheel.visible){
    const u=clamp((c.t-.17)/(c.echo?.85:1.31),0,1);
    for(const {spark,s} of w.fuses)spark.position.z=s*16.5*u;
    w.wheel.scale.y=c.t<.18?12:1;
  }
}
function wheelCue(e){
  const c=e.choir,r=jungle.rain.realm;
  clearChoirPalms(r);
  c.state="wheel";c.kind="wheel";c.t=c.echo?1.02:1.48;c.hit=false;
  // The angle locks on the gong. The second fan bisects the first.
  c.spoke=c.echo?c.spoke+pi/8:Math.atan2(p.x-r.zone.x,p.z-r.zone.z);
  knell(c.echo?146.8:73.4,.84,.72);
}
function wheelStep(e,r){
  const c=e.choir;
  if(c.t>.17)return;
  if(!c.hit){
    c.hit=true;
    const dx=p.x-r.zone.x,dz=p.z-r.zone.z;
    const off=Math.atan2(dx,dz)-c.spoke;
    const distance=hypot(dx,dz)*abs(sin(off-Math.round(off/(pi/4))*pi/4));
    if(distance<.76 && p.y<choirPalmPad(r,p.x,p.z).y+.81 && p.y>r.zone.y-.48)hurt(2);
    else {dc=0;knell(293.66,.25,.23);}
    strikeSound("iron",.69,.55);
  }
  if(c.t<=0){
    c.echo=!c.echo;
    if(c.echo)wheelCue(e);
    else choirUnveiling(e,r);
  }
}
function buildRainCourt(j){
  const q=j.court,approach=j.districts[5].route[6];
  const rain=j.rain={lanterns:[],answered:false,realm:null};
  rain.realm=buildChoirRealm(j);
  for(const s of [-1,1]){
    const x=s*3.93,z=approach.z+5.25,g=group(stat,x,approach.y,z);
    g.rotation.y=-s*.28;
    for(let i=0;i<3;i++){
      const n=(i-1)*.49;
      rootBranch(g,"root",n,-.12,-.29,n*.79,3.41,-.04,.24,.22);
      rootBranch(g,"pall",n*.79,3.38,-.04,n*.92,2.60-.23*(i%2),.20,.034);
      const m=belfryPart(g,needleColumn,"choirIvory",n*.92,2.39-.23*(i%2),.24,.40,.71,.26);
      m.rotation.z=n*.36;
      belfryPart(g,gem,"maw",n*.92,2.35-.23*(i%2),.40,.17,.28,.078);
      for(const eye of [-1,1])
        belfryPart(g,gem,"pall",n*.92+eye*.099,2.48-.23*(i%2),.39,.102,.049,.048);
    }
    rootBranch(g,"wovenPalm",-.72,3.39,-.06,.72,3.39,-.06,.19);
    belfryPart(g,cube,"wetOnyx",0,.20,-.17,1.57,.39,.70);
  }
  place(approach.x,approach.y,approach.z+6.6,3.3,"The Mouth of Rain · The village left its faces at the door.");
  // A low inlay traces how sound will travel. Markers stay at the wall and
  // never masquerade as collision or make a second threat footprint.
  for(let i=0;i<36;i++){
    const a=2*pi*i/36,r=9.6;
    belfryPart(stat,cube,i%3?"wetOnyx":"templeClay",sin(a)*r,q.y+.026,q.z+cos(a)*r,
      i%3?.64:1.09,.028,.23).rotation.y=a;
  }
  for(const s of [-1,1])for(const offset of [2.4,-5.6,-11.4]){
    const x=s*Math.sqrt(16.6*16.6-offset*offset),z=q.z+offset;
    const plinth=group(stat,x,q.y,z);
    plinth.rotation.y=Math.atan2(-x,-offset);
    belfryPart(plinth,cube,"wetOnyx",0,.28,0,1.20,.56,1.15);
    const stone=belfryPart(plinth,needleColumn,"choirIvory",0,1.01,0,.64,1.34,.54);
    stone.rotation.z=s*.14;
    belfryPart(plinth,gem,"maw",0,1.17,.28,.41,.40,.14);
    const ember=mesh(world,gem,0xe69457,x,q.y+1.23,z,.19,.28,.18,false);
    ember.visible=false;
    rain.lanterns.push({ember,offset,s});
  }
}
function drawRainCourt(j){
  const r=j.rain,c=j.boss?.choir;
  if(!r || !c)return;
  const realm=r.realm,near=!realm.active && abs(p.z-j.court.z)<34;
  drawChoirRealm(realm);
  const teeth=r.teeth;
  teeth.visible=!r.answered && c.waveLine.visible;
  if(teeth.visible){
    const radius=c.ringRadius,step=pi*2/teeth.count;
    teeth.position.copy(c.waveLine.position);
    for(let i=0;i<teeth.count;i++){
      const a=i*step,h=.39+.29*sin(i*3.27)**2;
      transform.makeScale(min(.58,radius*.09),h,.28);
      transform.setPosition(radius*sin(a),h*.39,radius*cos(a));
      teeth.setMatrixAt(i,transform);
    }
    teeth.instanceMatrix.needsUpdate=true;
  }

  if((near||realm.active)&&!r.answered){
    scene.fog.density=min(scene.fog.density,realm.active?.044:.059);
    sun.intensity=realm.active?2.45:1.96;
    rim.intensity=realm.active?2.62:2.13;
  }
  realm.ascent.visible=near && c.state==="break";
  if(realm.ascent.visible){
    const t=smooth(clamp(1-c.t/choirSunder,0,1));
    realm.ascent.position.y=j.court.y+.08+8.8*t;
    realm.ascent.scale.setScalar(1-.48*t);
    if(!calmCamera)realm.ascent.rotation.z=.12*sin(t*pi);
  }
  for(const {ember,offset,s} of r.lanterns){
    ember.visible=near;
    if(!near)continue;
    const fork=offset>0?0:offset>-8?1:2;
    const phase=c.state==="break"? .38+.62*clamp(1-c.t+.21*(2-fork),0,1):
      c.state==="open"?.78:c.kind==="ring" && c.state==="strike"?
      .38+.56*clamp((c.ringRadius-8-fork)/5,0,1):c.entered?.47:.19;
    const warm=r.answered?.34:phase;
    ember.scale.set(.28*warm,.51*warm,.26*warm);
    ember.rotation.y=s*.39;
  }
}
function hushRainCourt(j){
  if(j?.rain){j.rain.answered=true;returnChoirCourt(j);}
}


function jungleIdol(q,dx,dz,side,size=1){
  const g=group(stat,q.x+dx,q.y,q.z+dz);
  g.scale.setScalar(size);
  const c=belfryPart(g,needleColumn,"templeClay",0,1.56,0,1.64,3.8,1.62);
  c.rotation.z=side*.19;
  const h=group(g,-side*.37,2.1,.71);
  h.rotation.y=-side*.19;
  belfryPart(h,needleColumn,"porcelain",0,.44,.03,1.14,1.66,.53);
  belfryPart(h,round,"pall",0,-.076,.298,.65,.41,.13);
  for(const s of [-1,1]){
    belfryPart(h,gem,"pall",s*.27,.61,.29,.28,.38,.16).rotation.z=s*.48;
    rootBranch(g,"root",s*.96,-.41,.63,s*.71,.96,.93,.49,.42);
    rootBranch(g,"pall",s*.71,.96,.93,s*.24,1.31,.89,.075,.103);
  }
  belfryPart(h,gem,"tooth",0,.31,.40,.25,.49,.24).rotation.x=.19;
}
function jungleLandmarks(j){
  const q=j.q,heart=q[9],porch=q[16],court=j.court;
  jungleIdol(q[2],-6.92,-3.9,-1,1.26);
  jungleIdol(q[2],6.92,-3.9,1,1.03);
  jungleIdol(q[4],-3.61,-2.16,-1,.87);
  // A forked heartroot is visible from both lower routes; the face is
  // offset so it never fills the narrow mobile landing frame.
  const g=group(stat,heart.x+6.9,heart.y,heart.z-4.1);
  rootBranch(g,"mirePalm",2.4,-12,1,1.6,-.65,0,3.64,2.65);
  rootBranch(g,"root",1.6,-.65,0,-.05,5.16,-.45,3.15,2.65);
  rootBranch(g,"mirePalm",-.05,5.16,-.45,-1.34,10.7,.32,1.93,2.44);
  rootBranch(g,"mirePalm",.35,5.6,-.45,3.4,11.1,-.72,1.71,1.77);
  for(let i=0;i<5;i++){
    const x=-1.24+i*.54;
    rootBranch(g,"pall",x,7.92+i*.32,-.15,x+.21,3.37+.36*i,.3,.043,.046);
  }
  jungleIdol(heart,6.40,-4.33,1,1.76);
  // Different skyline at the end: a pair of collapsed pylons on the
  // porch and a branching rib vault behind the mouth, no side walls.
  jungleIdol(porch,-6.7,-2.0,-1,1.41);
  jungleIdol(porch,6.9,-2.7,1,.97);
  for(const s of [-1,1]){
    choirShrine(stat,court.x+s*9.3,court.y,court.z-6.57,s,1.16,true);
    choirShrine(stat,court.x+s*11.05,court.y,court.z+3.4,s,.79);
    for(let i=0;i<5;i++){
      const dz=(i-2)*2.1, x0=court.x+s*(13.9+.43*cos(i*.88));
      belfryPart(stat,cube,"ravineAshlar",x0,court.y+.32,court.z+dz,1.22,.64,2.1);
      const cap=belfryPart(stat,needleColumn,"templeClay",x0,court.y+.77,court.z+dz,1.41,.29,2.04);
      cap.rotation.y=.08*sin(i);
    }
  }
  if(!court.villageRadius)for(const x of [-7.8,7.8])jungleBeacon(court,x,-4.4);
}

function jungleRouteKnot(g,x,y,z,yaw,size=1){
  const a=group(g,x,y,z);a.rotation.y=yaw;a.scale.setScalar(size);
  for(const s of [-1,1]){
    belfryPart(a,cube,"tooth",s*.217,.037,.13+s*.015,.088,.036,.69).rotation.y=s*.60;
    belfryPart(a,cube,"pall",s*.27,.038,.03,.067,.041,.44).rotation.y=s*.65;
  }
  belfryPart(a,gem,"tooth",0,.055,-.15,.146,.09,.19);
}
function jungleSilk(parent,x,y,z,s,yaw){
  // Sparse torn fan, never a sheet covering the camera or the walk.
  const a=group(parent,x,y,z);a.scale.setScalar(s);a.rotation.y=yaw;
  const nodes=[[-1.42,2.38,.05],[-1.13,1.53,.03],[-.83,.56,.05],[-.51,.19,.06],
    [.03,.04,.05],[1.06,.02,.08],[1.45,.54,.11]];
  const mid=[-1.42,.02,.02];
  for(let i=0;i<nodes.length-1;i++){
    rootBranch(a,"tooth",...nodes[i],...nodes[i+1],.027,.023);
    if(i===2 || i===5)continue;
    rootBranch(a,i%2?"tooth":"mireHide",...mid,...nodes[i],.023,.022);
    const f=i%3===0?.34:.53;
    const at=(p)=>p.map((c,k)=>mid[k]+(c-mid[k])*f);
    rootBranch(a,"tooth",...at(nodes[i]),...at(nodes[i+1]),.023,.027);
  }
  const knot=belfryPart(a,rootLeaf,"pall",-.68,.31,.05,.22,.33,.41);
  knot.rotation.x=.45;
}
function jungleOssuary(j){
  const q=j.q,bank=q[4],stone=group(stat,bank.x-3.54,bank.y,bank.z-1.75);
  stone.rotation.y=.27;
  // Broken wall-niches, pin-shadows behind the bone, thread only on the lip.
  for(let i=0;i<3;i++){
    const z=(i-1)*1.47;
    belfryPart(stone,needleColumn,i===1?"wetOnyx":"templeClay",-.27,.68,z,.89,1.71,1.29).rotation.z=.15*cos(i*4);
    belfryPart(stone,cube,"pall",.23,.81,z,.065,.75,1.04);
    belfryPart(stone,round,"tooth",.309,1.01,z-.13,.31,.37,.31);
    belfryPart(stone,round,"mireHide",.467,1.065,z-.12,.03,.134,.16);
    for(let k=0;k<2;k++)rootBranch(stone,"tooth",.25,.4+k*.099,z-.39,.49,.5+k*.099,z+.18,.073);
    rootBranch(stone,"pall",.47,1.44,z-.61,.51,1.19,z+.46,.044,.032);
  }
  jungleSilk(stat,bank.x-4.1,bank.y+.15,bank.z+2.42,1.21,.69);
  jungleSilk(stat,q[15].x-5.8,q[15].y+.25,q[15].z-2.84,1.41,.84);
  jungleSilk(stat,q[16].x+7.86,q[16].y+.1,q[16].z-2.66,1.52,-.72);
}
function jungleAirLandmarks(j){
  const q=j.q,f=q[2],court=j.court;
  for(let i=0;i<4;i++)jungleRouteKnot(stat,f.x+3.1+i*.7,f.y,f.z+2.88-i*1.25,-.68,1.27);
  for(const id of [6,7,8,10,12,13,14,15]){
    const a=q[id];
    for(const z of [-a.d*.36,-a.d*.27])
      jungleRouteKnot(stat,a.x+(id%2?.63:-.48),a.y,a.z+z,id===13?.39:0,1.15);
  }
  // Sink the canopy below the climb instead of painting a flat outer wall.
  for(const id of [10,11,12,13,14,15]){
    const a=q[id],s=id%2?-1:1;
    const g=group(stat,a.x+s*(a.w*.40+1.6),a.y-6.1,a.z+1.75);
    for(let i=0;i<4;i++){
      const leaf=belfryPart(g,mireFern,i%2?"mireFrond":"oliveFrond",.41*i,.39*i,s*i*.52,
        3.09+i*.33,1.90,4.23+i*.41);
      leaf.rotation.set(-.31,i*2.39+id,.12*s,"YXZ");
    }
    rootBranch(g,"root",s*3.1,-7.2,1.4,0,.8,-1.2,1.80,1.92);
  }
  // A circular choir floor is more legible from a phone than yet another
  // coloured rectangle. Keep the centre muted so attack signs win.
  const tile=group(stat,court.x,court.y+.012,court.z-2.4);
  for(let i=0;i<32;i++){
    const t=i*pi/16,s=sin(t),c=cos(t);
    const r=8.85+(i%4===0?.13:0);
    belfryPart(tile,cube,i%4?"wetOnyx":"tooth",r*s,.014,r*c,
      i%4?1.38:.77,.030,i%4?.25:.48).rotation.y=t;
    if(i%4===0){
      const inlay=belfryPart(tile,gem,"templeClay",9.75*s,.018,9.75*c,.74,.071,1.17);
      inlay.rotation.y=t;
    }
  }
  for(const side of [-1,1]){
    const x=court.x+side*12.55,z=court.z-.6;
    const base=group(stat,x,court.y,z);
    for(let k=0;k<4;k++){
      const b=belfryPart(base,needleColumn,k%2?"wetOnyx":"templeClay",side*.08*k,.63+k*.93,k*.13,
        1.31-k*.11,1.14,1.36-k*.086);
      b.rotation.y=k*.76;
    }
    rootBranch(base,"mirePalm",side*1.6,-1.2,2.31,0,1.29,1.13,.53,.76);
  }
}

const villageRoof=(()=>{
  // Buckled palm-fibre roofs: eaves kick up, ridges narrow, four end gables
  // are folded into one low-res mesh. Shared across the whole settlement.
  const xyz=[],uv=[];
  const ring=(x,z,y,k)=>[[-x,y+k,-z],[-x,y+k,z],[x,y+k,z],[x,y+k,-z]];
  const lines=[ring(.50,.5,0,.062),ring(.41,.44,.03,0),ring(.27,.34,.29,0),ring(.039,.19,.53,0)];
  for(let k=0;k<lines.length-1;k++)for(let i=0;i<4;i++){
    const j=(i+1)%4;
    for(const [v,u,t] of [[lines[k][i],0,k],[lines[k][j],2,k],[lines[k+1][j],2,k+1],
      [lines[k][i],0,k],[lines[k+1][j],2,k+1],[lines[k+1][i],0,k+1]]){
      xyz.push(...v);uv.push(u,t*.6);
    }
  }
  for(const [v,u,t] of [[lines[3][0],0,0],[lines[3][1],0,1],[lines[3][2],1,1],
    [lines[3][0],0,0],[lines[3][2],1,1],[lines[3][3],1,0]]){
    xyz.push(...v);uv.push(u,t);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();return geo;
})();
function villageHut(j,q,x,z,yaw,which,solid=false){
  const g=group(stat,x,q.y-.19,z);g.rotation.y=yaw;
  const tall=which%3===0, w=tall?5.85:5.05, d=tall?5.12:4.15, h=tall?2.74:2.36;
  belfryPart(g,cube,"wetOnyx",0,-.27,0,w,.64,d);
  for(const s of [-1,1])for(const k of [-1,1])
    rootBranch(g,"mirePalm",s*(w*.42+.33),-1.10,k*d*.42,s*w*.39,h+.30,k*d*.37,.32,.38);
  belfryPart(g,cube,"mireHide",0,h*.48,-d*.40,w*.78,h,d*.13);
  for(const s of [-1,1]){
    belfryPart(g,cube,which%2?"grain":"root",s*w*.376,h*.42,0,.11,h*.84,d*.69);
    belfryPart(g,cube,"pall",s*w*.21,h*.69,d*.34,w*.18,h*.49,.14).rotation.z=s*.072;
  }
  belfryPart(g,villageRoof,which%5===1?"templeClay":"palmThatch",0,h,0,w*1.24,2.52,d*1.38);
  if(tall)belfryPart(g,villageRoof,"palmThatch",0,h+1.16,-.08,w*.94,1.76,d*.93);
  rootBranch(g,"pall",-1.92,h*.82,d*.36,2.05,h*.66,d*.38,.042,.034);
  for(let i=0;i<4;i++)belfryPart(g,gem,i%2?"tooth":"pall",-1.38+i*.92,h*.70-.15*sin(i),d*.39,.27,.25,.16);
  if(solid)keepClear(x,z,w*.76,d*.69,q.y+h+1.37);
  else{
    const wet=villageWaterHeight(j,x,z),bottom=wet===false?pitDepth(12)-.45:wet-1.35;
    const base=max(1.6,q.y-bottom-.48);
    belfryPart(g,swampSkirt,"ravineSlate",0,-.52,0,w*.85,base,d*.81);
    for(const side of [-1,1]){
      rootBranch(g,"root",side*w*.43,-.44,d*.20,side*w*.51,-min(base*.81,7.1),d*.39,.41,.42);
    }
  }
  j.huts.push(g);
}
function villageGate(q,x,z,scale=1){
  const a=group(stat,x,q.y,z);a.scale.setScalar(scale);
  // Split silhouette, receding stone courses, and an unobstructed central opening.
  for(const s of [-1,1]){
    const b=group(a,s*3.47,0,0);
    for(let i=0;i<8;i++){
      const size=[2.92,2.62,2.22,2.36,1.81,1.71,1.40,1.11][i];
      const slab=belfryPart(b,cube,i%3?"templeClay":"wetOnyx",s*i*.096,.28+i*.63,-i*.046,
        size,.53+(i%3)*.10,1.79-i*.069);
      slab.rotation.y=s*.022*(i%3);
      if(i>1 && i<6)
        belfryPart(b,needleColumn,"templeClay",-s*(size*.46),.38+i*.63,.64,.18,.49,.30);
    }
    const crest=belfryPart(b,gem,"wetOnyx",s*.85,5.15,-.34,.73,1.15,.61);
    crest.rotation.z=-s*.18;
    rootBranch(b,"root",s*1.6,-.38,.95,s*.79,1.35,.76,.49,.52);
    for(let i=0;i<3;i++)belfryPart(b,gem,"tooth",-s*.14,.96+i*.37,.98-i*.02,.27,.28,.11).rotation.z=s*.44;
  }
}
function villageTower(q,x,z,floors,scale){
  const g=group(stat,x,q.y-.3,z);g.scale.setScalar(scale);
  for(let k=0;k<3;k++)belfryPart(g,cube,k%2?"templeClay":"wetOnyx",0,.25+.48*k,0,6.45-k*.65,.47,6.45-k*.65);
  belfryPart(g,cube,"templeClay",0,2.30,0,3.8,2.81,3.8);
  belfryPart(g,cube,"pall",0,2.60,1.95,1.44,2.18,.13);
  for(const s of [-1,1])rootBranch(g,"mirePalm",s*1.96,1.27,1.99,s*1.78,4.48,1.76,.29,.34);
  for(let k=0;k<floors;k++){
    const lap=1-k/(floors+2.25),size=7.15*lap, y=3.67+k*1.34;
    belfryPart(g,villageRoof,"palmThatch",0,y,0,size,2.22*lap,size);
    belfryPart(g,cube,"wetOnyx",0,y+.61,0,size*.35,.96,size*.35);
  }
  const peak=3.77+(floors-1)*1.34+.49;
  belfryPart(g,gem,"tooth",0,peak+.59,0,.31,1.24,.31);
}
function villageBrazier(j,q,x,z,large=false){
  const h=large?1.13:.77,a=group(stat,x,q.y,z);
  belfryPart(a,needleColumn,"templeClay",0,h*.48,0,.46,h,.51);
  belfryPart(a,round,"wetOnyx",0,h+.075,0,large?1.35:.99,.34,large?1.35:.99);
  belfryPart(a,round,"pall",0,h+.198,0,.91,.12,.91);
  for(let i=0;i<3;i++)rootBranch(a,"root",-.41+.25*i,h+.23,-.27,.20+.12*i,h+.20,.23,.102,.113);
  const aFire=group(world,x,q.y+h+.23,z),size=large?1.21:.81;
  for(let i=0;i<4;i++){
    const f=mesh(aFire,gem,[0xbd4d2c,0xd66d37,0xf0af60,0xe68b48][i],(i-1.5)*.136,.20+i*.076,
      .16*sin(i*2.7),.26+size*.22,size*(.78+.18*sin(i)),.31,false);
    f.rotation.z=.24*cos(i*4);
    f.rotation.y=i*1.67;
  }
  batch(aFire);aFire.visible=false;
  j.braziers.push({a:aFire,phase:x*1.33-z*.21,size});
  lightPool(x,q.y+h+.92,z,large?0xff711a:0xff4910,large?31:17,large?10:7.7,false);
}
function villageFires(j){
  for(const {a,phase,size} of j.braziers){
    const visible=rangeXZ(a.position)<28 && abs(a.position.y-p.y)<17;
    a.visible=visible;
    if(visible && !calmCamera){
      const t=time*12+phase;
      a.scale.set(1+.075*sin(t),1+.15*sin(t)+.064*cos(t*1.71),1-.072*sin(t));
      a.rotation.z=.066*sin(t*1.43)*size;
    }
  }
}
function villageDressDistrict(j,i,k,q,s){
  if(k%2===0 && i===1){
    const g=group(stat,q.x+s*(q.w*.5-2.8),q.y,q.z+2.6);
    rootBranch(g,"root",-1.27,-.28,0,-1.23,2.26,.05,.22,.21);
    rootBranch(g,"root",1.3,-.25,0,1.34,2.26,-.13,.21,.23);
    rootBranch(g,"pall",-1.24,2.24,0,1.36,2.23,-.12,.13,.14);
    for(let n=0;n<5;n++){
      const board=belfryPart(g,cube,n%2?"grain":"pall",-1+.49*n,1.76+.08*sin(n*3),.06,.43,.84,.13);
      board.rotation.z=.20*sin(n*6);
      if(n%2)belfryPart(g,gem,"tooth",-1+.49*n,1.26,.13,.15,.23,.09);
    }
    belfryPart(g,cube,"cooper",0,.45,.28,2.72,.74,.98);
    for(let n=0;n<4;n++)
      belfryPart(g,round,n===1?"pall":"templeClay",-.85+n*.55,.95,.25,.33,.41+.14*sin(n*5),.31);
  }else if(i===2 && k%2===1){
    const g=group(stat,q.x+s*(q.w*.5+2.25),q.y-.72,q.z-4.9);
    const center=group(g,0,-2.14,0);
    center.rotation.y=s*pi*.5;
    for(let n=0;n<10;n++){
      const a=n*pi/5,r=2.3;
      rootBranch(center,"mirePalm",0,0,0,r*sin(a),r*cos(a),0,.19,.28);
      belfryPart(center,cube,"cooper",r*sin(a),r*cos(a),0,.49,.21,.92).rotation.z=-a;
    }
    rootBranch(g,"root",0,-6.8,-1,0,1.53,-1,.58,.63);
    rootBranch(g,"root",0,-6.8,1,0,1.47,1,.61,.62);
    rootBranch(g,"wetOnyx",0,-2.14,-1.15,0,-2.14,1.15,.42,.45);
  }else if(i===3 && k%2===0){
    const x=q.x+s*(q.w*.40),z=q.z+.61;
    mireEffigyPost(x,q.y,z,s*.82,1.40);
    jungleSilk(stat,x-s*.73,q.y+.12,z+2.25,1.17,s*.83);
    for(let n=0;n<4;n++)witchStitch(stat,x-s*(1.9+.43*n),q.y,z-.34*n,1.18);
  }
}
function villageSetting(j){
  for(let i=0;i<j.districts.length;i++){
    const d=j.districts[i],q=d.route;
    if(i===1||i===5)villageGate(q[0],q[0].x,q[0].z-q[0].d*.31,i>=4?1.25:1.04);
    place(q[0].x,q[0].y,q[0].z+2.5,4.1,d.name+" · "+[
      "No one answers from the lanterns.","The shutters shut from the outside.",
      "Watch the mouths on either bank.","The red thread runs from house to house.",
      "Take the broken roofs to the fire.","There are two stones, and nothing between."][i]);
    for(let k=0;k<q.length;k++){
      const a=q[k];
      const s=(i+k)%2?-1:1;
      const edge=a.x+s*(a.w*.5+3.1),lot=a.z+sin(k*3.15+i)*a.d*.28;
      if(i!==2 && i!==4){
        const laneSide=i===1 && k===3;
        const x=laneSide?a.x+s*(a.w*.21+2.17):edge;
        if(i===1||i===3||k===2)villageHut(j,a,x,laneSide?a.z-a.d*.255:lot,-s*.44+(i%3)*.17,i*8+k,laneSide);
        if(i===1 && k%2===1)villageHut(j,a,a.x-s*(a.w*.5+3.83),a.z-3.1,s*.61,i+k);
      }else{
        jungleButtress(a,s,i*8+k);
        if(i===4)villageHut(j,a,edge+s*.9,lot,-s*.70,2+k);
        else mirePalm(edge+s*1.7,-8,a.z-3.5,1.68+.25*cos(k),k*2.7);
      }
      if(i<=4){
        const liftView=i===3 && k===2;
        mirePalm(a.x-s*(a.w*.5+(liftView?11.2:6.6)),a.y-6.8,a.z+(liftView?.9:4.5),
          (liftView?1.32:1.62)+.48*sin(k+i)**2,k*1.79+i);
      }
      if(k%2===0 || i>=4)villageBrazier(j,a,a.x+s*(a.w*.5-1.22),a.z+a.d*.21,i===5);
      if(k===1 || k===4)pickup(a,"heal",a.w*.21*s,1.1).reserveAtFull=true;
      if(k===6)pickup(a,"heal",0,.44).reserveAtFull=true;
      if(k===3 && i!==2)crate(a,a.w*.36*s,-1.7,true);
      if(k===5)mireEffigyPost(a.x+s*(a.w*.42),a.y,a.z-2.0,-s*.31,1.30);
      villageDressDistrict(j,i,k,a,s);
      if(i===2 || i===4)for(let t=0;t<3;t++)
        jungleRouteKnot(stat,a.x+s*.9,a.y,a.z-a.d*.31+t*.75,0,1.02);
      if(k===3 && i===3)villageGate(a,a.x,a.z-5.8,1.04);
      if(k===6 && (i===3||i===5)){
        villageTower(a,a.x-s*(a.w*.5+3.1),a.z-5.1,i>=4?5:3,i>=4?.9:.75);
        jungleIdol(a,s*(a.w*.37),-a.d*.27,s,1.04);
      }
    }
    for(const [k,a] of d.side.entries()){
      villageHut(j,a,a.x+(q[3].x<a.x?1:-1)*8.4,a.z,.86,5+i+k);
      if(k===1){ chest(a,1.8,-1.45);pickup(a,"diamond",0,3.9); }
      if(k===2)pickup(a,"heal",1.25,1.61).reserveAtFull=true;
    }
  }
  const q=j.court;
  // Fires are scenery at the perimeter; the middle stays clear for dodge cues.
  for(let i=0;i<14;i++){
    const a=pi*.14+i*pi*2/14,radius=q.villageRadius-2.43;
    if(abs(sin(a))<.17)continue;
    villageBrazier(j,q,q.x+sin(a)*radius,q.z+cos(a)*radius,true);
  }
  villageGate(q,0,q.z+q.villageRadius-1.4,1.24);
  villageGate(q,0,q.z-q.villageRadius+4.7,1.19);
  for(const s of [-1,1]){
    villageTower(q,s*(q.villageRadius-5.35),q.z-12.5,s<0?5:7,1.17);
    villageTower(q,s*(q.villageRadius+5.25),q.z-18.9,s<0?3:5,.97);
    villageHut(j,q,s*(q.villageRadius+2.5),q.z+3.65,s*.47,2);
    villageBrazier(j,q,s*5.45,q.z+10.55,true);
    villageBrazier(j,q,s*8.15,q.z-4.1,true);
    villageBrazier(j,q,s*4.05,q.z-10.4,true);
    pickup(q,"heal",s*10.15,7.17).reserveAtFull=true;
  }
}

// Ritual ward totems. Art is parked in the scenery pack; only the amber
// trace, teeth light and three reused dart meshes are live during a volley.
function makeVillageSeal(j,q,guard){
  const z=q.z-q.d*.5+1.75,gate=group(world,q.x,q.y,z);
  const blocker=wharfBarrier(q.x,z,q.w+2.25,.78,q.y+5.65);
  // A braced lattice visibly shuts the road, not just the final portal.
  for(let i=0;i<Math.ceil((q.w+1)/.84);i++){
    const x=(i+.5-Math.ceil((q.w+1)/.84)*.5)*.84;
    rootBranch(gate,i%3?"mirePalm":"pall",x-.06,.02,.08,x+.17,5.1+.23*sin(i*3),-.12,.33,.31);
    if(i%5===0)belfryPart(gate,gem,"tooth",x,3.83,.21,.23,.47,.29).rotation.z=.15*cos(i);
  }
  for(const a of [1.32,3.80])rootBranch(gate,"root",-q.w*.5-.50,a,-.04,q.w*.5+.50,a+.11,-.04,.40,.45);
  batch(gate);
  j.sealGates.push({q,z,gate,guard,blocker,t:null,open:false});
}
function openVillageSeal(g) {
  g.open=true;
  g.gate.visible=false;
  for(const list of [fixtures,landings]){
    const i=list.indexOf(g.blocker);if(i>=0)list.splice(i,1);
  }
}
function villageSeals(j){
  for(const g of j.sealGates){
    if(g.open)continue;
    g.gate.visible=abs(p.z-g.z)<51;
    if(g.t===null){
      if(enemies.includes(g.guard))continue;
      g.t=time;strikeSound("iron",.48,.46);
    }
    const u=smooth(clamp((time-g.t)/.67,0,1));
    g.gate.position.y=g.q.y+6.05*u;
    if(u>=1)openVillageSeal(g);
  }
}
function villagePopulations(j){
  for(const [d,zone] of j.districts.entries()){
    const street=zone.route;
    // The local population belongs to the cursed settlement, not its roof
    // style. Fronts stay clear at the approach to a jump or checkpoint.
    for(const k of [[2,5],[1,4],[4],[1,5],[1],[2,5]][d]){
      const q=street[k],s=(d+k)%2?-1:1;
      const biter=villageFolk(q,s*(q.w*.24),-.69,s);
      if(d===0 && k===2){
        partnerFrost(spawnThreadbound(q,-s*(q.w*.25),-q.d*.24),biter);
        place(q.x,q.y,q.z+q.d*.32,3.8,"Frostbinders · Move on the flash. Jump or dash if caught.");
      }else if(k===2 && d!==2)
        villageFolk(q,-s*(q.w*.26),-q.d*.22,-s);
    }
    if(d===3){
      const road=street[3];
      partnerFrost(spawnThreadbound(road,3.1,-3.1),villageFolk(road,-3.1,-.28,-1));
      const upper=j.loom.ridge;villageFolk(upper,1.37,-1.01,1);
    }
    if([1,3,5].includes(d)){
      const q=street[6],e=villageFolk(q,d===3?-2.8:2.6,-2.62,d===3?-1:1,true);
      e.a.name=["Market Mouth","Thread Mouth","Ember Mouth"][(d-1)/2];
      j.sentries.push(e);
      makeVillageSeal(j,q,e);
    }
    for(const k of d===0?[1,4]:d===2?[1,2,3,4,5]:d===4?[1,3,4,5]:[2,4,5]){
      const q=street[k],side=(d+k)%2?-1:1;
      const tutorial=d===0 && k===1;
      villageDartTotem(j,q,side*(tutorial?4.25:q.w*.5-.76),-q.d*.16,side,d===0?0:(d+k)%2);
      if(tutorial)place(q.x,q.y,q.z+q.d*.25,4,"Jaw idol ahead · Jump the glowing lane");
      if(d===2 && k%2===0 || d===5 && k===4)
        villageDartTotem(j,q,-side*(q.w*.5-.76),.05,-side,1);
    }
    for(const [k,q] of zone.side.entries()){
      if(k===0)villageDartTotem(j,q,q.w*.5-.8,-1.7,1,0);
      if(k===2)villageFolk(q,-2.46,2.1,1);
    }
  }
}
function villageDartTotem(j,q,dx,dz,side,variant=0){
  const axial=variant>=2,paired=variant%2===1,sgn=side<0?-1:1;
  const x=q.x+dx,z=q.z+dz,ax=axial?0:-sgn,az=axial?-sgn:0;
  const edge=axial?q.z-q.d*.5*sgn:q.x-q.w*.5*sgn;
  const origin=axial?z:x;
  const span=max(.4,(edge-origin)*-sgn-.16);
  const a=group(stat,x,q.y,z);
  const facing=axial?(az>0?0:pi):(ax>0?pi*.5:-pi*.5);
  a.rotation.y=facing;
  // A pale carved jaw and tall black horns are a different silhouette from
  // the ritual fires and lamps. Painted knots also mark both ends in shadow.
  for(let i=0;i<3;i++){
    const b=belfryPart(a,needleColumn,i===1?"pall":"wetOnyx",
      -i*.035,.28+i*.50,.03*i,1.24-i*.14,.65,1.14-i*.12);
    b.rotation.y=.27+i*.42;
  }
  const face=belfryPart(a,needleColumn,"templeClay",0,1.56,.04,.94,1.02,.86);
  face.rotation.z=sgn*.105;
  belfryPart(a,needleColumn,"choirIvory",0,1.48,.41,.76,.72,.24);
  belfryPart(a,cube,"maw",0,1.12,.481,.59,.22,.11);
  for(const s of [-1,1]){
    belfryPart(a,gem,"pall",s*.239,1.57,.553,.20,.20,.105).rotation.z=-s*.32;
    belfryPart(a,gem,"tooth",s*.178,1.13,.554,.14,.245,.14).rotation.z=-s*.19;
    rootBranch(a,"root",s*.53,-.11,-.39,s*.38,.87,-.08,.208,.18);
    rootBranch(a,"pall",s*.54,.46,-.07,s*.35,1.19,.25,.096,.067);
    rootBranch(a,"wetOnyx",s*.33,1.86,.095,s*.58,2.38,-.16,.19,.24);
    rootBranch(a,"tooth",s*.58,2.36,-.16,s*.50,2.66,-.20,.10,.11);
  }
  const stamp=group(stat,x,q.y+.057,z);stamp.rotation.y=facing;
  const scarG=group(stamp);
  for(const u of [.85,span-.64])for(const s of [-1,1]){
    const slash=belfryPart(scarG,cube,"pall",s*.55,0,u,.13,.023,.82);
    slash.rotation.y=s*.68;
    belfryPart(scarG,cube,"tooth",s*.65,.014,u+.14,.077,.024,.52).rotation.y=s*.68;
  }
  const mark=windMesh(world,"lane",0xf5b576);
  mark.position.set(x,q.y+.104,z);
  mark.rotation.y=facing;
  mark.scale.set(.66,1,span);
  mark.visible=false;
  const mouth=group(world,x+ax*.52,q.y+1.12,z+az*.52);
  mouth.rotation.y=facing;
  mesh(mouth,gem,0xffd18e,0,0,0,.29,.26,.23,false);
  for(const s of [-1,1])mesh(mouth,gem,0xdc7747,s*.231,.45,.04,.15,.13,.098,false);
  mouth.visible=false;
  const darts=[];
  for(let i=0;i<3;i++){
    const dart=group(world,x,q.y+1.02,z);
    dart.rotation.y=facing;
    mesh(dart,gem,0xffdaae,0,0,.21,.157,.117,.86,false);
    box(dart,0xa88462,0,0,-.22,.075,.078,.79,false);
    mesh(dart,gem,0xdb7040,0,0,-.88,.159,.079,1.06,false);
    dart.visible=false;darts.push(dart);
  }
  const t={q,x,z,ax,az,span,a,mark,mouth,darts,paired,state:"idle",age:0,tagged:false,
    tell:0,pace:paired?20:17,spacing:paired?.157:.125};
  (j.dartTotems??=[]).push(t);
  return t;
}
function villageDartStep(j,dt){
  for(const t of j.dartTotems??[]){
    const q=t.q,relX=p.x-t.x,relZ=p.z-t.z;
    const lateral=relX*t.az-relZ*t.ax, cross=abs(lateral),along=relX*t.ax+relZ*t.az;
    const altitude=p.y-q.y;
    const near=cross<18.6 && along>-3 && along<t.span+3 && altitude>-2.25 && altitude<5.35;
    if(!near && t.state!=="idle"){
      t.state="idle";t.age=0;
      t.mark.visible=t.mouth.visible=false;
      for(const dart of t.darts)dart.visible=false;
    }
    if(t.state==="idle"){
      if(!near || along<-.32 || along>t.span+.34)continue;
      const speed=(vx*t.az-vz*t.ax)*(lateral>0?-1:1),
        arrival=speed>2.3?cross/speed:Infinity;
      const entering=arrival<1.78 && cross<16.6 &&
        (inside(q,p.x,p.z,.30) || (floor && q.links.includes(floor)) ||
          inside(q,p.x+vx*arrival,p.z+vz*arrival,.18));
      const lingering=cross<3.12 && abs(altitude)<1.17 && inside(q,p.x,p.z,.28);
      if(!entering && !lingering)continue;
      // Time the first bolt for a steady approach, then commit. Speed changes,
      // stopping, jump and dash all beat the committed crossing; no homing.
      t.tell=entering?clamp(arrival-along/t.pace,.51,1.28):.72;
      t.state="tell";t.age=0;t.tagged=false;
      t.mark.visible=t.mouth.visible=true;
      strikeSound("bone",1.24,.33);
      noiseSweep(310,970,.36,.175);
    }
    const tell=t.tell,old=t.age;
    t.age+=dt;
    if(t.state==="tell"){
      const pulse=1+.22*sin(t.age*21);
      t.mouth.scale.setScalar(pulse);
      t.mark.scale.x=.64+.08*sin(t.age*21);
      if(t.age<tell)continue;
      t.state="fire";
      strikeSound("iron",1.48,.29);
    }
    if(t.state==="fire"){
      t.mouth.visible=t.age<tell+.24;
      for(let i=0;i<t.darts.length;i++){
        const dart=t.darts[i],begin=tell+i*t.spacing;
        const u=(t.age-begin)*t.pace,prior=(old-begin)*t.pace;
        dart.visible=u>=0 && u<=t.span;
        if(dart.visible)dart.position.set(t.x+t.ax*u,q.y+1.02,t.z+t.az*u);
        // Sweep every projectile, including the final segment at the edge,
        // and count at most one contact for this telegraphed salvo.
        if(!t.tagged && u>=0 && prior<=t.span && cross<.52 &&
          along>=max(0,prior)-.49 && along<=min(u,t.span)+.51 &&
          altitude>=-.18 && altitude<.81 && inside(q,p.x,p.z,.18)){
          t.tagged=true;
          hurt(t.paired?2:1);
        }
      }
      if(t.age>=tell+2*t.spacing+t.span/t.pace+.085){
        t.state="rest";t.age=0;t.mark.visible=t.mouth.visible=false;
        for(const a of t.darts)a.visible=false;
      }
    }else if(t.state==="rest" && (cross>6.25 || t.age>2.65)){
      t.state="idle";t.age=0;
    }
  }
}

// Grinfolk: compressed shoulders, stubby legs and an open jaw nearly as
// wide as the torso. Lantern-burnt skin and visible uncaged eyes distinguish
// them from the reed effigies and the ceramic masks of the court.
function villageFolk(q,dx,dz,side=1,ward=false){
  const a=group(world,q.x+dx,q.y,q.z+dz), frame=group(a,0,0,0);
  const c=side<0?-1:1, k=ward?1.13:1;
  frame.scale.setScalar(k);
  a.name=ward?"First Mouth":"Grinfolk";
  const trunk=group(frame,0,.79,0), shell=group(trunk);
  const bone=(g,...args)=>rootBranch(g,"grinBone",...args);

  const cloth=(g,...args)=>rootBranch(g,"pall",...args);
  const gut=belfryPart(shell,villageOvoid,"grinHide",-.09,.43,-.10,1.81,.94,1.10);
  gut.rotation.z=c*.12;
  belfryPart(shell,round,"mireHide",0,.23,-.074,1.35,.67,1.03);
  for(const s of [-1,1]){
    belfryPart(shell,round,"grinHide",s*.66,.70,-.06,.73,.60,.79).rotation.z=s*.28;
    for(let i=0;i<3;i++){
      const y=.20+i*.146,x=s*(.38+.10*i);
      cloth(shell,x-s*.21,y,.43,x+s*.16,y+.10,.49,.091,.056);
      if(i!==s+c)bone(shell,x-s*.07,y+.10,.50,x+s*.05,y+.146,.51,.049,.043);
    }
  }
  belfryPart(shell,gem,"pall",.11,.22,.47,.47,.53,.115).rotation.z=c*.40;
  batch(shell);

  // Almost all of the silhouette is face. The two forward eyes borrow
  // the lopsided glare of an old game sprite; the other eyes creep around
  // the sides instead of hovering over the skull.
  const head=group(trunk,c*.043,.783,.333), mask=group(head), jaw=group(head,0,-.071,.135);
  const skull=belfryPart(mask,villageOvoid,"grinHide",0,.31,-.049,1.53,1.58,1.09);
  skull.rotation.z=c*.12;
  belfryPart(mask,villageOvoid,"grinMouth",0,.011,.390,1.43,.88,.62);
  belfryPart(mask,villageOvoid,"grinThroat",0,-.056,.644,1.24,.64,.177);
  const palate=belfryPart(mask,villageOvoid,"grinMouth",.017,-.008,.681,.62,.129,.135);
  palate.rotation.z=c*.12;
  const eyes=[];
  for(const [x,y,z,size,yaw,roll,lead] of [
    [-.335,.594,.432,.418,-.30,.16,true],[.306,.504,.469,.358,.26,-.23,true],
    [-.593,.784,.219,.246,-.77,.29,false],[.531,.850,.211,.242,.73,-.34,false],
    [-.085,.942,.282,.290,-.10,.15,false],[.089,.289,.593,.205,.09,-.10,false],
    [.626,.325,.302,.219,.83,-.15,false],[-.602,.300,.301,.218,-.81,.06,false],
    [.252,.987,.024,.193,.31,.14,false],
  ]){
    const mount=group(mask,x,y,z);
    mount.rotation.set(y>.9?-.75:y>.68?-.44:-.12,yaw,roll,"YXZ");
    belfryPart(mount,villageOvoid,"grinGum",0,0,-.017,size*1.21,size*1.04,size*.52);
    belfryPart(mount,villageOvoid,"grinEye",0,0,.048,size,size*(lead?.80:.93),size*.52);
    const pupil=group(lead?head:mount);
    if(lead){pupil.position.copy(mount.position);pupil.rotation.copy(mount.rotation);}
    belfryPart(pupil,round,"oliveFrond",.017*c,-.012,size*.255+.050,size*.49,size*.47,.056);
    mesh(pupil,round,0x211c17,.021*c,-.014,size*.255+.078,size*.20,size*.33,.026,false);
    mesh(pupil,gem,0xffdbac,-.012+.023*c,.024,size*.255+.092,size*.106,size*.11,.015,false);
    if(lead){
      rootBranch(mount,"grinHide",-.49*size,.23*size,.124,.43*size,.31*size,.145,.096,.073);
      batch(pupil);eyes.push({pupil,x,y});
    }
  }
  for(const s of [-1,1]){
    rootBranch(mask,"grinGum",0,.225,.621,s*.32,.185,.644,.122,.16);
    rootBranch(mask,"grinGum",s*.32,.185,.644,s*.614,.031,.529,.146,.173);
    rootBranch(mask,"grinGum",s*.612,.031,.536,s*.567,-.209,.482,.156,.186);
    rootBranch(mask,"grinHide",s*.638,.29,.315,s*.572,-.12,.471,.215,.228);
  }
  belfryPart(jaw,villageOvoid,"grinMouth",0,-.215,.326,1.32,.42,.67);
  belfryPart(jaw,villageOvoid,"grinHide",.030,-.277,.296,1.39,.33,.655).rotation.z=-c*.064;
  for(const s of [-1,1]){
    rootBranch(jaw,"grinGum",0,-.242,.650,s*.355,-.22,.642,.139,.16);
    rootBranch(jaw,"grinGum",s*.355,-.22,.642,s*.601,-.071,.512,.15,.156);
  }
  for(let i=0;i<8;i++){
    const t=i-3.5,x=t*.150+.016*sin(i*10),z=.714-.132*(abs(t)/3.5)**1.7,y=.088+.037*sin(i*4.2);
    const tooth=belfryPart(mask,cone,"grinBone",x,y,z,
      .177+.019*sin(i),.324+.096*cos(i*2.9)**2,.177);
    tooth.rotation.set(.16,.18*sin(i),pi+c*.053+.18*sin(i*10));
    const lower=belfryPart(jaw,cone,"grinBone",x*.96+.018,-.133+.027*cos(i*5),z-.112,.156,
      .255+.144*sin(i*3.1+.4)**2,.155);
    lower.rotation.z=c*.088-.110*sin(i*2.7);
  }
  belfryPart(jaw,villageOvoid,"grinMouth",c*.12,-.184,.475,.41,.154,.36).rotation.y=c*.26;
  batch(mask);batch(jaw);
  const mark=windMesh(world,"lane",0xcf8768);
  mark.visible=false;
  const hp=ward?34:16;
  const e={a,q,hp,total:hp,coins:ward?115:29,ward,flash:0,mark,folk:{
    c,frame,head,jaw,trunk,eyes,hop:0,leaps:0,mode:"seek",t:.49+.14*c,
    ax:0,az:1,ox:a.position.x,oz:a.position.z,len:0,u:0,hit:false,
    dodgeCD:0,dodgeSpan:.205,dodgeX:0,dodgeZ:0,frenzy:0,charged:false,strikes:0,
    windSpan:.64,lungeSpan:.28,pounceBeat:0}};
  a.rotation.y=Math.atan2(p.x-a.position.x,p.z-a.position.z);
  if(ward){wardens++;markWarden(e);e.seal.userData.baseHeight=3.38;}
  enemies.push(e);
  villageFolkPose(e);
  return e;
}
function villageFolkRecover(e,t=.88){
  const h=e.folk;
  h.mode="recover";h.t=t;h.hit=true;h.frenzy=0;h.hop=h.leaps=0;
  e.mark.visible=false;e.a.position.y=e.q.y;
}
function villageFolkPose(e){
  const h=e.folk,s=time*(h.mode==="lunge"?29:17)+h.c*.85;
  const walk=h.mode==="seek",wind=h.mode==="wind",lunge=h.mode==="lunge",
    rest=h.mode==="recover",dodge=h.mode==="dodge";
  const windK=wind?clamp(1-h.t/h.windSpan,0,1):0;
  const duck=dodge?sin(Math.PI*clamp(h.t/h.dodgeSpan,0,1)):0;
  const spring=walk && h.hop>0?sin(pi*h.hop/h.span):0;
  h.trunk.position.y=.21+duck*.38+(walk?.06*spring:.022*cos(s));
  h.trunk.scale.set(1+.19*windK-.09*spring,.95-.24*windK+.16*spring,1+.12*windK);
  h.trunk.rotation.set(wind?-.27*windK:lunge?.35:rest?.34:dodge?.43*duck:.093*sin(s),
    h.c*(wind?.19:.05),h.c*.13+.038*sin(s*.5)+duck*h.c*.28);
  h.head.rotation.z=h.c*(wind?.23:lunge?.13:.093+.11*cos(s*.37));
  h.head.rotation.x=lunge?-.12:wind?-.31*windK:rest?.21:.07*sin(s*.7);
  h.jaw.rotation.x=(wind?.43+.39*windK:lunge?.17:rest?.48:.40)+.063*sin(s*1.25);
  for(let i=0;i<h.eyes.length;i++){
    const {pupil,x,y}=h.eyes[i],glare=wind?.036:.016;
    pupil.position.x=x+glare*sin(s*.91+i*2.68);
    pupil.position.y=y+.013*cos(s*1.25+i*2.91);
  }
}
function villageFolkDodge(e,m){
  const h=e.folk,q=e.q,b=e.a.position,d=gap(b);
  if(h.mode!=="seek" || h.dodgeCD>0 || d<.24 || d>3.1 ||
    m.heavy || m.special || m.counter || m.dashStrike || m.finisher ||
    m.radial || m.reflected || m.spin || m.hammer)return false;
  const ax=cos(m.aim),az=-sin(m.aim);
  const n=1.48;
  for(let i=0;i<2;i++){
    const s=i===0?h.c:-h.c,x=b.x+ax*s*n,z=b.z+az*s*n;
    if(!inside(q,x,z,-.75) || !clearRay(b,{x,y:b.y+.15,z}))continue;
    h.hop=0;h.c=s;h.ox=b.x;h.oz=b.z;h.dodgeX=x;h.dodgeZ=z;
    h.mode="dodge";h.t=h.dodgeSpan;h.dodgeCD=e.ward?1.31:1.55;
    strikeSound("bone",1.24,.19);
    noiseSweep(780,440,.17,.15);
    return true;
  }
  return false;
}
function villageFolkWind(e,follow){
  const h=e.folk,q=e.q,a=e.a,b=a.position, d=gap(b), n=max(.001,d);
  if(d>.14){h.ax=(p.x-b.x)/n;h.az=(p.z-b.z)/n;}
  else {h.ax=sin(a.rotation.y);h.az=cos(a.rotation.y);}
  h.hop=0;b.y=q.y;h.ox=b.x;h.oz=b.z;
  const moveX=q.w*.5-min(1.05,q.w*.18),moveZ=q.d*.5-min(1.05,q.d*.18);
  const ex=h.ax>0?q.x+moveX-b.x:b.x-(q.x-moveX);
  const ez=h.az>0?q.z+moveZ-b.z:b.z-(q.z-moveZ);
  h.len=max(0,min(h.frenzy?3.77:4.50,ex/max(.0001,abs(h.ax)),ez/max(.0001,abs(h.az))));
  h.mode="wind"; h.lungeSpan=h.frenzy?.19:.28;
  h.windSpan=follow?.31:h.frenzy?.66:e.ward?.60:.53;h.t=h.windSpan;
  a.rotation.y=Math.atan2(h.ax,h.az);
  e.mark.position.set(b.x,q.y+.073,b.z);
  e.mark.rotation.y=a.rotation.y;
  e.mark.scale.set(h.frenzy?1.38:1.20,1,max(1.16,h.len+.88));e.mark.visible=true;
  jungleCall("grinfolk",follow?.22:.29,e.ward?.75:1);
  if(!follow && h.frenzy)noiseSweep(295,695,.46,.31);
}
function villageFolkStep(e,dt){
  const h=e.folk,a=e.a,b=a.position,q=e.q;
  if(!inside(q,p.x,p.z,.12) || abs(p.y-q.y)>2.38){
    if(h.hop>0 || h.mode==="wind" || h.mode==="lunge" || h.mode==="dodge")villageFolkRecover(e,.57);
    return;
  }
  const d=gap(b), n=max(.001,d);
  const dx=(p.x-b.x)/n,dz=(p.z-b.z)/n;
  const moveX=q.w*.5-min(1.05,q.w*.18),moveZ=q.d*.5-min(1.05,q.d*.18);
  h.t-=dt;
  h.dodgeCD=max(0,h.dodgeCD-dt);
  h.pounceBeat=max(0,h.pounceBeat-dt);
  if(h.mode==="dodge"){
    const u=smooth(clamp(1-h.t/h.dodgeSpan,0,1));
    b.x=h.ox+(h.dodgeX-h.ox)*u;b.z=h.oz+(h.dodgeZ-h.oz)*u;b.y=q.y+.46*sin(pi*u);
    if(h.t<=0)villageFolkRecover(e,.42);
  }else if(h.mode==="wind"){
    if(h.t<=0){
      h.mode="lunge";h.t=h.lungeSpan;h.u=0;h.hit=false;
      strikeSound("bone",h.frenzy?1.16:e.ward?.57:.83,.36);
    }
  }else if(h.mode==="lunge"){
    const u=clamp(1-h.t/h.lungeSpan,0,1);
    h.u=1-(1-u)*(1-u);
    b.set(h.ox+h.ax*h.len*h.u,q.y+.87*sin(u*Math.PI),h.oz+h.az*h.len*h.u);
    const reach=gap(b),foot=p.y-q.y;
    if(!h.hit && foot>=-.16 && foot<.96 && reach<(h.frenzy?1.29:1.17)){
      h.hit=true;hurt(h.frenzy?2:e.ward?3:2);
    }
    if(h.t<=0){
      b.y=q.y;
      if(h.frenzy>1 && d<6.0){h.frenzy--;villageFolkWind(e,true);}
      else villageFolkRecover(e,h.frenzy?1.24:e.ward?1.04:.75);
    }
  }else if(h.mode==="recover"){
    if(h.t<=0){h.mode="seek";h.t=e.ward?.16:.23;h.c*=-1;}
  }else{
    a.rotation.y=Math.atan2(dx,dz);
    if(h.hop>0){
      h.hop=max(0,h.hop-dt);
      const u=1-h.hop/h.span;
      b.set(h.ox+(h.ex-h.ox)*u,q.y+h.apex*4*u*(1-u),h.oz+(h.ez-h.oz)*u);
      if(!h.hop){
        b.y=q.y;
        strikeSound("body",1.29+.09*(h.leaps%4),.084);
      }
    }
    const staffRaised=h.partner?.hp>0 && h.partner.threadbound.mode==="frost";
    if(!h.hop && !staffRaised && h.t<=0 && d<4.8 && abs(p.y-q.y)<1.02 &&
      !enemies.some(k=>k!==e && k.q===q && (k.folk?.mode==="wind" || k.folk?.mode==="lunge"))){
      h.strikes++;
      if(!h.charged && e.hp<=e.total*.58){
        h.frenzy=3;h.charged=true;
      }else if(e.ward && h.strikes%3===0)h.frenzy=3;
      villageFolkWind(e,false);
    }else if(!h.hop){
      // A landing commits the next hop, including the lateral mistake.
      const k=++h.leaps,wobble=sin(k*4.37+h.c*1.9+q.z*.29);
      h.span=h.pounceBeat>0?.127:max(.116,.264-k*.033);
      h.apex=.26+.22*abs(wobble);
      const run=clamp(d-1.6,-.36,1.33),veer=.81*wobble+h.c*.21;
      h.ox=b.x;h.oz=b.z;h.hop=h.span;
      h.ex=clamp(b.x+dx*run+dz*veer,q.x-moveX,q.x+moveX);
      h.ez=clamp(b.z+dz*run-dx*veer,q.z-moveZ,q.z+moveZ);
    }
  }
  villageFolkPose(e);
}

function buildDepth(n, duel) {
  let rows = plans[n];
  for (let i = 0; i < rows.length; i++)
    for (let j = 0; j < rows[i].length; j++) {
      const ch = rows[i][j],
        center = (rows[i].length - 1) / 2,
        x = (j - center) * tile,
        z = -4 - (i + 0.5) * tile;
      if (ch === "_") continue;
      if (ch === "=") {
        if (elevation(n, i, j) < 3.27)
          throw Error("Bridge needs contour 3 or higher");
        platform(x, 0, z, tile, tile, "crypt").under = true;
        const deck = platform(x, elevation(n, i, j), z, tile, tile, "bridge");
        deck.ch = ch;
        for (const s of [-1, 1])
          box(deck.a, brass, 0, -0.13, s * 2.19, tile, 0.21, 0.06);
        batch(deck.a);
        continue;
      }
      if (ch === "-") {
        netDeck(n, i, j, x, z);
        continue;
      }
      const height = elevation(n, i, j);
      if (ch === "#") {
        wall(x, z, false, height);
        const w = blocks.at(-1);
        // A visible cap and the collision plane share the same height.
        const crown = max(1.22, height);
        Object.assign(w, { base: x, y: crown, ch: "#", type: "pier" });
        w.a.scale.y = crown / 4.245;
        if (crown > 4.245)
          box(stat, 0x262429, x, -2.1, z, tile - 0.08, 4.2, tile - 0.08);
        platforms.push(w);
        if ((i + j) % 3 === 0 || (n === 1 && j === center)) pickup(w, "coin");
        continue;
      }
      let q = platform(x, height, z, tile, tile, ch === "m" ? "move" : "crypt");
      q.ch = ch;
      if (ch === "m" && n === 3 && height > 4) q.drift = (i % 2) * pi;
      const [row, col] = bells[n];
      if (i === row && j === col) bell(q);
      else if (
        ch === "." &&
        [1, 2].includes(districts[n]) &&
        (i * rows[i].length + j + n) % 7 === 0
      )
        vent(q);
      else if (ch === "." && (i * rows[i].length + j + n) % 8 === 0)
        treasure(q);
      if (ch === "/") {
        wall(x, z, true);
        blocks.at(-1).a.position.y = q.y;
      }
      if (ch === "!") grate(q);
      if (ch === "G") porter(q);
      if (ch === "t") sweep(q);
      if (ch === "h") {
        q.save = true;
        pickup(q, "heal");
        lamp(group(stat, 0, q.y, 0), x - 1.6, z);
      }
      if (ch === "$") pickup(q, "diamond");
      if (ch === "K") {
        pickup(q, "key");
        let a = loot.at(-1).a;
        a.clear();
        mesh(a, hoop, 0xffcc66, 0, 0.49, 0, 0.62, 0.62, 1, false);
        box(a, 0xffbe53, 0, -0.17, 0, 0.119, 0.92, 0.116, false);
        for (let y of [-0.54, -0.27])
          box(a, 0xffbe53, 0.15, y, 0, 0.29, 0.12, 0.12, false);
      }
      if (ch === "H" || ch === "g") {
        pickup(q, ch === "g" ? "neck" : "hammer");
        let prize = loot.at(-1).a;
        prize.clear();
        if (ch === "g") {
          giraffe(prize);
          prize.scale.setScalar(0.78);
        } else {
          maul(prize);
          prize.rotation.x = -pi / 2;
        }
      }
      if (ch === "b") enemy(q);
      if (ch === "r" || ch === "k")
        spawnFoe(q, ch === "r" ? "reaper" : "guard");
      if (ch === "a") {
        haunt(q);
        place(
          q.x,
          q.y,
          q.z + 10,
          5,
          "Ash Wraith • Listen for the whisper. Turn as it takes shape.",
        );
      }
      if (
        ch === "x" &&
        (j === 0 || j === rows[i].length - 1) &&
        rows[i - 1]?.[j] !== "x"
      ) {
        lamp(group(stat, 0, q.y, 0), x + (j === 0 ? -1.65 : 1.65), z);
      }
      if ("zspZSP".includes(ch))
        spawnFoe(q, ch.toLowerCase(), ch === ch.toUpperCase());
      if (ch === "." && rand() < 0.13)
        bones(stat, x + 1.6, q.y + 0.01, z + 1.57);
      if (ch === "." && rand() < 0.09) pickup(q, "coin");
      if (ch === "m") pickup(q, "coin");
    }
  const crossing = brokenCrossing(n, -4 - rows.length * tile);
  if (n === 7) return needleMaze(crossing);
  let edge = gauntlet(n, furnace(n, annex(n, crossing)));
  if (n === 2) edge = lanternSpillway(edge);
  if (n === 3) return buildBelfryHall(edge);
  if (n === 10) return buildReliquaryWing(edge);
  const d =
    n === 4
      ? 24
      : duel
        ? n === 6
          ? 26
          : n === 9
            ? 21
            : 17
        : [5, 8, 12].includes(n)
          ? 15
          : 9;
  return platform(
    0,
    0,
    edge - d / 2,
    n === 4 ? 24 : duel ? (n === 6 ? 15 : n === 9 ? 20 : 18) : 13.2,
    d,
  );
}
// Sweep one component at a time. Never eject toward the interior seam
// between adjacent blocks. Lifts use the same sweep as a dash.
function blocksBody(q, y) {
  if(q.type==="bier")return false;
  return (!q.choirIsland || jungle?.rain?.realm.active) && !q.belfrySlab?.down && !q.spireMotion && q.y > y + 0.06 &&
    (q.bottom == null || q.bottom < y + 2.25) && !(jungle && jungleStepBody(q,y));
}
function solids(visit) {
  for (const w of fixtures) if (p.y < w.top - 0.06) visit(w, 0.19);
  for (const w of blocks) if (w.seal || w.y > p.y + 0.06) visit(w, 0.32);
  // A low arena is not a pit. Use each slab's own underside instead
  // of disabling all platform walls at an arbitrary world height.
  for (const q of platforms) if (blocksBody(q, p.y)) visit(q, 0.115);
}
function solidAt(x, z) {
  return (
    fixtures.some((w) => p.y < w.top - 0.06 && inside(w, x, z, 0.19)) ||
    blocks.some((w) => (w.seal || w.y > p.y + 0.06) && inside(w, x, z, 0.32)) ||
    platforms.some((q) => blocksBody(q, p.y) && inside(q, x, z, 0.115))
  );
}
function moveAlong(axis, delta) {
  if (!delta) return;
  const x = axis === "x",
    side = x ? "z" : "x",
    from = p[axis];
  let end = from + delta;
  solids((w, r) => {
    if (abs(p[side] - w[side]) >= (x ? w.d : w.w) / 2 + r) return;
    const extent = w.villageRadius
      ? Math.sqrt(max(0,(w.villageRadius+r)**2-(p[side]-w[side])**2))
      : (x ? w.w : w.d) / 2 + r;
    const edge = w[axis] - Math.sign(delta) * extent;
    if (delta > 0 && from <= edge + 0.00001 && end >= edge) end = edge - 0.0001;
    if (delta < 0 && from >= edge - 0.00001 && end <= edge) end = edge + 0.0001;
  });
  if (abs(end - from - delta) > 0.00001) {
    if (x) vx = 0;
    else vz = 0;
  }
  p[axis] = end;
}
function pushOut() {
  if (!solidAt(p.x, p.z)) return;
  // Only needed on overlap e.g. a ferry moving into a falling player.
  const xs = [p.x],
    zs = [p.z];
  solids((w, r) => {
    for (const s of [-1, 1]) {
      xs.push(w.x + s * (w.w / 2 + r + 0.001));
      zs.push(w.z + s * (w.d / 2 + r + 0.001));
    }
  });
  let best = Infinity,
    bx,
    bz;
  for (const x of xs)
    for (const z of zs) {
      let dist = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (dist >= best || solidAt(x, z)) continue;
      if (!platforms.some((q) => q.y <= p.y + 0.06 && inside(q, x, z)))
        dist += 10000;
      if (dist < best) {
        best = dist;
        bx = x;
        bz = z;
      }
    }
  if (Number.isFinite(best)) {
    if (p.x !== bx) vx = 0;
    if (p.z !== bz) vz = 0;
    p.x = bx;
    p.z = bz;
  }
}

function dropWall(w) {
  blocks.splice(blocks.indexOf(w), 1);
  w.a.visible = false;
  shock = 0.19;
  tone(93, 26, 0.42, "triangle", 0.24);
  const at = new T.Vector3(
    clamp(p.x, w.x - 2.2, w.x + 2.2),
    w.a.position.y,
    clamp(p.z, w.z - 2.2, w.z + 2.2),
  );
  blood(at, 19, 0xb09778);
}
function markWarden(e) {
  const height = e.boss === 2 ? 4.15 : e.beast ? 3.46 : e.boss ? 3.38 : e.slime ? 1.83 : 2.55;
  const seal = (e.seal = group(e.a, 0, height, 0));
  seal.userData.baseHeight = height;
  // Ordinary wardens keep their locator. Boss arenas already have a HUD;
  // no bright gold floor ring to confuse with the attack footprint.
  if (!e.boss && !(level === 7 && e.beast === "ash")) {
    const circle = mesh(e.a, hoop, 0xffbc45, 0, 0.063, 0,
      e.beast ? 2.45 : 1.75, e.beast ? 2.45 : 1.75, 0.71, false);
    circle.rotation.x = pi / 2;
    circle.material.fog = false;
  }
  const radiant = (shape, x, y, w, h, tint) => {
    const part = mesh(seal, shape, tint, x, y, 0, w, h, w, false);
    part.material.fog = false;
  };
  radiant(hoop, 0, 0, 1.08, 1.08, 0xffa029);
  radiant(gem, 0, 0, 0.49, 0.79, 0xfff0a2);
  for (let i of [-1, 0, 1])
    radiant(gem, i * 0.34, 0.57, 0.17, i ? 0.47 : 0.76, 0xffbc45);
  batch(seal);
}
const trackingPoint = new T.Vector3();
function showWarden() {
  const tag = $("warden");
  const e =
    mode === "play" && !sinking && enemies.find((v) => v.ward || v.boss);
  if (!e) {
    tag.hidden = true;
    return;
  }
  if(e.vesper){
    e.seal.visible=!inside(vesperZone(e),p.x,p.z,.12);
    if(!e.seal.visible){tag.hidden=true;return;}
  }
  const b = e.a.position,
    d = gap(b);
  e.seal.position.y = e.seal.userData.baseHeight + sin(time * 3.6) * 0.105;
  e.seal.rotation.y = -e.a.rotation.y;
  const name =
    e.folk || e.mire?.brood ? e.a.name : e.boss === 4
      ? e.phase === 2
        ? e.frenzy
          ? "Broodmother • Frenzy"
          : "Broodmother Unbound"
        : "The Cask Mother"
      : e.boss
        ? fights[e.boss - 1]
        : e.beast
      ? e.beast === "ash" ? "Ash Wraith" : "Minotaur"
      : e.slime
        ? "Plague Warden"
        : e.kind === "s"
          ? "Bone Warden"
          : "Grave Warden";
  trackingPoint.copy(b);
  trackingPoint.y += e.seal.position.y + 0.82;
  trackingPoint.project(camera);
  const inView =
    trackingPoint.z < 1 &&
    trackingPoint.z > 0 &&
    abs(trackingPoint.x) < 0.92 &&
    trackingPoint.y < 0.64 &&
    trackingPoint.y > -0.6 &&
    d < 21;
  const closeBoss = e.boss && inside(goal, p.x, p.z, 0.25);
  // The boss panel takes over on entering a duel.
  e.seal.visible = !closeBoss;
  tag.hidden = !!closeBoss;
  if (tag.hidden) return;
  const text = name + " · " + Math.ceil(d) + "m";
  if (tag.dataset.last !== text) {
    tag.dataset.last = text;
    $("wardTitle").textContent = text;
  }
  $("wardLife").style.transform = "scaleX(" + clamp(e.hp / e.total, 0, 1) + ")";
  tag.style.left = inView
    ? clamp(((trackingPoint.x + 1) * innerWidth) / 2, 80, innerWidth - 80) +
      "px"
    : "50%";
  tag.style.top = inView
    ? ((1 - trackingPoint.y) * innerHeight) / 2 + "px"
    : portrait
      ? "14%"
      : innerHeight < 500
        ? "29%"
        : "22%";
  tag.hidden = !inView && (level === 9 || level === 12 || (reliquaryWing && p.z<reliquaryWing.edge) || compactHud() || notice > 0);
}

function objective() {
  if (labHall) return [nearLabGate() || goal, ""];
  if(belfryHall?.lift.rising){
    const e=enemies.find(e=>e.vesper);
    if(e && (e.vesper.state==="curtain" || e.vesper.state==="awaitReprise"))
      return [{x:0,y:.75,z:belfryHall.lift.z-2.8},"The Broken Carillon"];
  }
  if (wharfBattle && !wharfBattle.open && p.z>3.9 && p.z<33.2) {
    const crew=enemies.filter(e=>e.wharfCrew);
    const near=crew.reduce((a,e)=>!a || gap(e.a.position)<gap(a.a.position)?e:a,null);
    return [near?.a.position || wharfBattle.deck, crew.length ?
      "Loading Wharf • "+crew.length+" remaining" : wharfBattle.wave===0 ?
      "Enter the Loading Wharf" : wharfBattle.wave===1 ? "Watch the hatches" : "Pier gate opening"];
  }
  const rw=reliquaryWing;
  if(rw && floor) {
    const crew=floor===rw.gallery&&!rw.gate.open ? rw.officers : floor===rw.court ? rw.protectors : null;
    const guard=crew?.find(e=>enemies.includes(e));
    if(guard)return [guard.a.position,"Blackwatch • Clear the knights"];
  }
  let e = enemies.find((v) => v.ward);
  if (e)
    return [
      e.a.position,
      e.mire?.brood?"The Husk Pit · Slay the Queen":e.folk ? "Village seals · "+wardens :
      e.beast === "bull"
        ? "Break the Minotaur’s ward"
        : "Slay the crowned warden · " + wardens,
    ];
  let key = loot.find((l) => l.kind === "key");
  if (key) return [key.a.position, "Brass key"];
  let item = loot.find((l) => l.kind === "gift" || l.kind === "vault");
  if (item)
    return [
      item.a.position,
      item.kind === "gift" ? "Claim the relic" : "Steal the Reliquary",
    ];
  if (enemies.some((e) => e.boss)) return [goal, ""];
  return [door.position, ""];
}
const foeStats = {
  guard: [13, 24],
  reaper: [8, 17],
  s: [7, 12],
  z: [9, 10],
  p: [8, 11],
  mini: [2, 0],
};
function spawnFoe(q, kind, ward = false, x = q.x, z = q.z) {
  const a = group(world, x, q.y, z),
    core = group(a);
  let [hp, coins] = foeStats[kind],
    slime = kind === "p" || kind === "mini";
  const e = {
    a,
    core,
    q,
    kind,
    hp,
    total: hp,
    coins,
    ward,
    slime,

    flash: 0,
    freeze: 0,
    cd: 0.64,
    wind: 0,
    phase: rand() * 6,
  };
  if (slime) {
    ball(core, sludge, 0, 0.46, 0, 1.84, 1.23, 1.61);
    for (let i = 0; i < 8; i++) {
      let t = (pi * i) / 4;
      ball(core, sludge, 0.68 * cos(t), 0.27, 0.65 * sin(t), 0.69, 0.55, 0.69);
      if (i % 2)
        ball(
          core,
          0xd4e65b,
          0.42 * cos(t),
          0.92,
          0.36 * sin(t),
          0.135,
          0.19,
          0.17,
          false,
        );
    }
    muzzle(
      core,
      sludgeFace,
      sludge,
      0,
      0.565,
      0.45,
      1.26,
      0.98,
      0.989,
    ).rotation.x = -0.26;
    if (kind === "p") {
      for (let side of [-1, 1]) {
        tip(
          core,
          0xa9a470,
          side * 0.39,
          1,
          -0.095,
          0.121,
          0.81,
          0.132,
        ).rotation.z = -side * 0.64;
        ball(core, sludge, side * 0.65, 1.31, -0.095, 0.224, 0.151, 0.145);
      }
    } else a.scale.setScalar(0.54);
  } else {
    e.model = actor(a, kind === "guard" || kind === "reaper" ? "s" : kind);
    if (kind === "z") {
      e.model.root.scale.set(0.98, 1.095, 0.92);
      e.model.root.rotation.x = 0.24;
    } else {
      if (kind !== "s") sentry(e);
      else {
        e.bow = group(e.model.root);
        for (const side of [-1, 1]) {
          cyl(e.bow, oak, 0, side * 0.28, -0.038, 0.052, 0.63).rotation.x =
            -side * 0.36;
          cyl(e.bow, 0x92806c, 0, side * 0.294, -0.164, 0.012, 0.59);
        }
      }
    }
  }
  if (ward) {
    wardens++;
    markWarden(e);
  }
  cyl(
    a,
    0x211c22,
    0,
    0.033,
    0,
    slime ? 1.79 : 1.04,
    0.014,
    slime ? 1.54 : 0.79,
    false,
  );
  e.ice = mesh(a, gem, 0x97e4ff, 0, 1.18, 0, 0.76, 2.4, 0.74, false);
  e.ice.visible = false;
  batch(core);
  enemies.push(e);
  return e;
}
// Commit to one neighbouring terrace. Do not follow a runner over a void,
// through a corner, or onto a moving support. Landing has a recovery beat.
function climbAfter(e) {
  if (
    !floor ||
    floor.type !== "crypt" ||
    e.q.type !== "crypt" ||
    (e.kind !== "z" && !e.melee) ||
    e.cd > 0.32
  )
    return false;
  const b = e.a.position,
    h = floor.y - b.y;
  if (abs(h) < 0.21 || h > 1.55 || h < -2.6) return false;
  if (abs(floor.x - e.q.x) + abs(floor.z - e.q.z) > tile + 0.02) return false;
  const end = new T.Vector3(
    clamp(b.x, floor.x - 1.42, floor.x + 1.42),
    floor.y,
    clamp(b.z, floor.z - 1.42, floor.z + 1.42),
  );
  if (hypot(end.x - b.x, end.z - b.z) > 1.65 || !clearRay(b, end)) return false;
  e.hop = { start: b.clone(), end, target: floor, t: 0 };
  e.cd = 0.81;
  return true;
}
function walkFoe(e, x, z) {
  if (e.blackKnight) return knightWalk(e,x,z);
  if (e.hop) return;
  let b = e.a.position;
  if (blocks.some((q) => inside(q, x, z, 0.36))) return;
  if(e.wharfCrew && !inside(wharfBattle.deck,x,z,-.29))return;
  if(e.saltSentry && !inside(e.saltSentry,x,z,-.30))return;
  const support = (xx, zz) =>
    platforms.find((q) => abs(q.y - b.y) < 0.2 && inside(q, xx, zz, 0.001));
  const ground = support(x, z);
  if (
    ground &&
    (inside(ground, x, z, -0.19) ||
      (support(x + 0.19, z) &&
        support(x - 0.19, z) &&
        support(x, z + 0.19) &&
        support(x, z - 0.19)))
  ) {
    b.set(x, ground.y, z);
    e.q = ground;
  }
}
function bile(b) {
  let a = group(world, b.x, b.y + 0.032, b.z);
  cyl(a, sludge, 0, 0, 0, 2.76, 0.04, 2.76, false);
  for (let i = 0; i < 6; i++)
    ball(
      a,
      0xb8e642,
      cos(i) * 1.07,
      0.038,
      sin(i) * 1.07,
      0.21,
      0.124,
      0.21,
      false,
    );
  hazards.push({ a, life: 3 });
}
function foeStep(e, dt) {
  let b = e.a.position,
    d = gap(b),
    seen = d < 14 && (!e.saltSentry || (abs(p.y-b.y)<3.05 && abs(p.z-b.z)<5.4)) && clearRay(b, p);
  e.freeze -= dt;
  e.cd -= dt;
  if (e.porter) return porterStep(e, dt, b, d, seen);
  if (e.freeze > 0 || (e.flash > 0.065 && e.wind <= 0)) return;
  e.phase += dt * (e.slime ? 6 : 4);
  if (e.hop) {
    const hop = e.hop,
      t = (hop.t = min(1, hop.t + dt / 0.43));
    b.copy(hop.start).lerp(hop.end, t);
    b.y += sin(t * pi) * 1.02;
    if (t === 1) {
      e.q = hop.target;
      e.hop = null;
      e.cd = 0.38;
    }
    return;
  }
  if (e.slime) {
    const swell = e.wind > 0 ? 1 - e.wind / 0.36 : 0;
    e.core.scale.y = 0.94 + 0.15 * sin(e.phase) + swell * 0.48;
    e.core.scale.x = e.core.scale.z = 1 - 0.065 * sin(e.phase) + 0.13 * swell;
    e.core.position.y = max(0, sin(e.phase)) * 0.39;
  } else {
    e.core.position.y = 0.045 * sin(e.phase * 2);
  }

  if (e.melee) return bladeAI(e, dt, b, d, seen);
  if (e.lunge > 0) {
    e.lunge -= dt;
    walkFoe(e, b.x + e.ax * dt * 9, b.z + e.az * dt * 9);

    e.core.rotation.x = 0.32;
    let u = (p.x - b.x) * e.ax + (p.z - b.z) * e.az,
      v = (p.x - b.x) * e.az - (p.z - b.z) * e.ax;
    if (
      !e.spent &&
      seen &&
      abs(v) < 0.67 &&
      u > -0.12 &&
      u < 1.53 &&
      p.y < b.y + 1.23 &&
      p.y > b.y - 1.6
    ) {
      e.spent = true;
      perfect();
      hurt(2);
    }
    return;
  }
  e.core.rotation.x = e.wind > 0 ? -0.2 : 0;
  if (e.wind > 0) {
    e.wind -= dt;
    if (e.wind <= 0) {
      world.remove(e.warn);
      e.warn = null;
      if (e.kind === "s") {
        let a = group(world, b.x, b.y + 0.95, b.z);
        a.rotation.order = "YXZ";
        a.rotation.x = -Math.atan(e.slope || 0);
        a.rotation.y = Math.atan2(e.ax, e.az);
        box(a, 0xffc186, 0, 0, 0, 0.101, 0.101, 0.9, false);
        mesh(a, gem, 0xff3d17, 0, 0, 0.43, 0.22, 0.21, 0.34, false);
        missiles.push({
          source: e,
          a,
          x: e.ax,
          z: e.az,
          slope: e.slope || 0,
          life: 1.55,
        });
        strikeSound("bone", 1.52, 0.109);
        noiseSweep(1800, 390, 0.17, 0.17);
      } else if (e.slime) bile(b);
      else {
        e.lunge = 0.168;
        e.spent = false;
      }
      e.cd = e.kind === "s" ? 1.5 : 1.06;
    }
    return;
  }
  if (!seen) return;
  let x = (p.x - b.x) / (d || 1),
    z = (p.z - b.z) / (d || 1);
  e.a.rotation.y = Math.atan2(x, z);
  let speed =
    e.kind === "s" ? (d < 3 ? -1.7 : d > 8 ? 1.7 : 0) : e.slime ? 2.45 : 2.02;
  if (d > 0.67 || speed < 0)
    walkFoe(e, b.x + x * dt * speed, b.z + z * dt * speed);
  if (e.kind === "mini") {
    if (d < 0.89 && abs(p.y - b.y) < 0.85) hurt(1);
    return;
  }
  if (climbAfter(e)) return;
  if (e.kind !== "s" && abs(p.y - b.y) > 1.18) return;
  if (e.cd <= 0 && d < (e.kind === "s" ? 13 : 3.24)) {
    e.slope = clamp((p.y - b.y) / max(1, d), -0.85, 0.85);
    e.ax = x;
    e.az = z;
    e.wind = e.kind === "s" ? 0.58 : 0.36;
    let m = (e.warn = group(world, b.x, b.y + 0.076, b.z));
    m.rotation.y = e.a.rotation.y;
    if (e.kind === "s") {
      m.rotation.order = "YXZ";
      m.rotation.x = -Math.atan(e.slope);
      m.scale.z = Math.hypot(1, e.slope);
    }
    if (e.slime) cyl(m, sludge, 0, 0, 0, 2.61, 0.024, 2.61);
    else
      box(
        m,
        0xb12b1c,
        0,
        0,
        e.kind === "s" ? d * 0.5 : 1.52,
        e.kind === "s" ? 0.091 : 1.34,
        0.024,
        e.kind === "s" ? d + 0.4 : 3.04,
        false,
      );
  }
}
function dangers(dt) {
  poison = max(0, poison - dt);
  for (let h of hazards.slice()) {
    h.life -= dt;
    if (h.life <= 0) {
      world.remove(h.a);
      hazards.splice(hazards.indexOf(h), 1);
    } else if (
      gap(h.a.position) < 1.34 &&
      abs(h.a.position.y - p.y) < 0.22 &&
      floor &&
      dash <= 0
    ) {
      poison = 0.84;
      hurt(1);
    }
  }
  for (let m of echoes.slice()) {
    let b = m.a.position,
      t = m.source.a.position,
      d = hypot(t.x - b.x, t.z - b.z);
    m.life -= dt;
    if (
      d > 0.48 &&
      m.life > 0 &&
      enemies.includes(m.source) &&
      clearRay(b, t)
    ) {
      b.x += ((t.x - b.x) / d) * dt * 21;
      b.z += ((t.z - b.z) / d) * dt * 21;
      b.y += (t.y + 0.95 - b.y) * min(1, (dt * 21) / d);
    } else {
      if (d <= 0.48 && enemies.includes(m.source))
        contact({ reflected: m.source, hit: new Set(), heavy: true }, b, t);
      world.remove(m.a);
      const i=echoes.indexOf(m);
      if(i>=0)echoes.splice(i,1);
    }
  }
  for (let m of missiles.slice()) {
    let b = m.a.position;
    m.life -= dt;
    const sp = m.speed || 10;
    b.x += m.x * dt * sp;
    b.z += m.z * dt * sp;
    b.y += (m.slope || 0) * dt * sp;
    if (
      blocks.some((w) => (w.seal || b.y < w.y) && inside(w, b.x, b.z, 0)) ||
      platforms.some((q) => q.y > b.y && inside(q, b.x, b.z, 0)) ||
      (m.source.vesper && !inside(vesperZone(m.source),b.x,b.z,.34))
    )
      m.life = 0;
    else if (gap(b) < 0.76 && abs(p.y + 0.92 - b.y) < 1) {
      perfect();
      if (
        attack > 0 &&
        swingDuration - attack < 0.115 &&
        pending &&
        m.x * sin(pending.aim) + m.z * cos(pending.aim) < 0
      ) {
        strikeSound("iron", 1.24, 0.39);
        dc = 0;
        riposte = 0.76;
        shock = 0.075;
        ring(p, 0xffdb8a, 1.52);
        blood(b, 5, light);
        if (enemies.includes(m.source)) {
          m.a.rotation.y += pi;
          m.life = 1.1;
          echoes.push(m);
          missiles.splice(missiles.indexOf(m), 1);
          continue;
        }
      } else {
        if (m.venom && dash <= 0) poison = max(poison, 0.42);
        hurt(1);
      }
      m.life = 0;
    }
    if (
      m.life <= 0 ||
      blocks.some((w) => (w.seal || b.y < w.y) && inside(w, b.x, b.z))
    ) {
      world.remove(m.a);
      missiles.splice(missiles.indexOf(m), 1);
    }
  }
}

// Interpolate a view-space displacement, not a scalar per vertex. A big
// pit quad must still be bright underfoot when its corners are in darkness.
const originLight = { value: new T.Vector3() };
function radialFog(shader) {
  shader.uniforms.runnerWorld = originLight;
  shader.uniforms.harborMist = harborMist;
  shader.uniforms.carillonMist = carillonMist;
  shader.vertexShader =
    "uniform vec3 runnerWorld;\nvarying vec3 radiusFromRunner;\n" +
    shader.vertexShader.replace(
      "#include <fog_vertex>",
      `
  #include <fog_vertex>
  radiusFromRunner=mvPosition.xyz-(viewMatrix*vec4(runnerWorld,1.)).xyz;
  `,
    );
  shader.fragmentShader =
    "uniform float harborMist;\nuniform vec4 carillonMist;\nvarying vec3 radiusFromRunner;\n" +
    shader.fragmentShader.replace(
      "#include <fog_fragment>",
      `
  #ifdef USE_FOG
  float r=max(0., length(radiusFromRunner)-2.5);
  float veil=.985*exp(-fogDensity*fogDensity*r*r);
  vec3 mist=mix(fogColor*.19,vec3(.64314,.68627,.69412),harborMist);
  mist=mix(mist,carillonMist.rgb,carillonMist.a);
  gl_FragColor.rgb=mix(mist,gl_FragColor.rgb,veil);
  #endif
  `,
    );
}
function lightField(root) {
  root.traverse((o) => {
    if (o.isMesh && o.material.fog && !o.material.isShaderMaterial)
      o.material.onBeforeCompile = radialFog;
  });
}

// Casual replays don’t mutate the live Speedrun’s inventory or records.
let labHall = false, labSession = null, labGates = [], furthestReached=0;
const reachedKey="cask-catacomb-3d-reached-v1";
function loadReached() {
  let valid=0;
  try {
    const saved=Number(localStorage.getItem(reachedKey));
    if(Number.isInteger(saved) && saved>=0 && saved<=13)valid=saved;
  } catch {}
  try {
    // A recorded final split proves a completed run from before Casual existed.
    const old=JSON.parse(localStorage.getItem("astral-clock-v10"));
    if(old?.best>0 && old.recordSplits?.[13]>0)return 13;
  } catch {}
  return valid;
}

// Bonus coins are shared across modes. Keep these keys independent of
// campaign progress and of the old mandatory throne room visit.
const bonuses = [
  {level:14, source:2, key:"cask-bonus-king", dx:6.35, dz:-6.35, lift:5.62},
];
const bonusFor = n => bonuses.find(b=>b.level===n);
for(const b of bonuses){
  b.found=false;
  try { b.found=localStorage.getItem(b.key)==="1"; } catch {}
}
function placeBonusCoins(n){
  for(const b of bonuses){
    if(b.source!==n || b.found)continue;
    const pad=platforms.find(q=>q.bell);
    const l=pickup(pad,"bonus",b.dx,b.dz);
    l.lift=b.lift;
    l.bonus=b;
    l.a.position.y+=b.lift;
  }
}
let courtReached=false;
try{courtReached=localStorage.getItem("cask-court")==="1";}catch{}
function rememberReached(n) {
  if(!labSession && n===15 && !courtReached){
    courtReached=true;
    try{localStorage.setItem("cask-court","1");}catch{}
    return true;
  }
  if(labSession || !Number.isInteger(n) || n<=furthestReached || n>13)return false;
  furthestReached=n;
  try { localStorage.setItem(reachedKey,String(n)); } catch {}
  return true;
}
const casualAvailable=n=>n===15 ? courtReached || furthestReached>=11 : bonusFor(n)?.found ?? (Number.isInteger(n) && n>=1 && n<=furthestReached);
furthestReached=loadReached();
const cooperLatch = {x: 19.65, y: -1.38, z: 1.78};
const labBoss = (n) => n === 3 || n === 4 || n === 6 || n === 9 || n === 12;
const labShortcut = (n) => n === 7 || labBoss(n);
function labLabel(n) {
  if(n===15)return "10A · "+names[n];
  if(bonusFor(n))return "Bonus "+(bonuses.indexOf(bonusFor(n))+1)+" · "+names[n];
  return n === 13 ? "13 · The Tavern (finale)" : n + " · " + names[n];
}
function labNumber(parent, n) {
  const segments = [
    [0,0.19,0.19,0.031], [0.105,0.094,0.031,0.18], [0.105,-0.094,0.031,0.18],
    [0,-0.19,0.19,0.031], [-0.105,-0.094,0.031,0.18], [-0.105,0.094,0.031,0.18],
    [0,0,0.19,0.031],
  ];
  const glyphs = ["012345", "12", "01643", "01236", "5612", "05623", "056234", "012", "0123456", "012356"];
  const digits = String(n);
  for (let i=0; i<digits.length; i++) {
    for (const k of glyphs[Number(digits[i])]) {
      const [x,y,w,h] = segments[k];
      box(parent, 0xd8bc8d, x + (i - (digits.length - 1) / 2) * 0.30,
        y + 2.45, 0.34, w, h, 0.028, false);
    }
  }
}
function buildLab() {
  const passage = platform(0, 0, 8.8, 3.8, 7.4, "wood");
  const gallery = platform(0, 0, -7.45, 14.2, 25.1);
  passage.hubRoom = "Cooper’s Passage";
  gallery.hubRoom = "Level Gallery";
  for (const side of [-1,1]) {
    const x = side * 1.92;
    box(stat, 0x343032, x, 1.78, 8.8, 0.30, 3.56, 7.39);
    keepClear(x, 8.8, 0.30, 7.4, 3.6);
    box(stat, 0x343032, side * 7.0, 1.95, -7.45, 0.30, 3.9, 25.1);
    keepClear(side * 7.0, -7.45, 0.30, 25.1, 3.9);
    lightPool(side * 1.35, 1.32, 7.55, 0xd49566, 9.5, 5.2);
  }
  arch(stat, 0, 0, 5.09, 1.73, 2.36);
  box(stat, 0x343032, 0, 1.8, -19.86, 14.02, 3.6, 0.32);
  keepClear(0, -19.86, 14.02, 0.32, 3.6);
  box(stat, 0x343032, 0, 1.8, 12.35, 3.6, 3.6, 0.29);
  keepClear(0, 12.35, 3.58, 0.29, 3.6);
  for (let n = 1; n <= 14; n++) {
    const side = n <= 7 ? -1 : 1, row = n <= 7 ? n - 1 : n - 8;
    const z = 2.9 - row * 3.48, a = group(stat, side * 6.46, 0, z);
    a.rotation.y = -side * pi / 2;
    arch(a, 0, 0.01, 0, 0.64, 1.58);
    box(a, ink, 0, 0.98, 0.08, 1.30, 1.86, 0.14);
    const available=casualAvailable(n);
    box(a, available ? (labShortcut(n) ? 0x884a33 : 0x405e56) : 0x242227,
      0, 1.06, 0.16, 0.77, 1.54, 0.035, false);
    if(available){
      for(const k of [-1,1])mesh(a,gem,labShortcut(n)?0xcd8050:0x8db7a1,k*.16,1.08,.19,
        .14,.89-.07*k,.04,false);
    } else {
      for(const k of [-1,1])
        box(a,0x514c4c,k*.31,1.10,.207,.082,1.48,.083);
      box(a,0x514c4c,0,1.10,.228,.77,.13,.065);
      mesh(a,hoop,0x927057,0,1.19,.281,.26,.30,.15,false);
      box(a,0x735748,0,1.03,.282,.31,.25,.105);
    }
    const bonus=bonusFor(n);
    labNumber(a,bonus ? bonuses.indexOf(bonus)+1 : n);
    if(bonus){
      // Match the crown on the hidden coin.
      for(let i=-1;i<=1;i++)tip(a,0xffcf83,i*.14,2.95,.35,.17,i?.26:.44,false);
    }
    // Flat engraved step, not a blocking or damaging portal.
    box(a,available?brass:0x514c4c,0,.024,.68,1.14,.041,.56);
    labGates.push({n,available,x:side*5.74,y:0,z});
    if (row % 2 === 0) lightPool(side * 5.43, 1.55, z + 1.48, 0xcb9266, 7, 5.15);
  }
  // The door straight ahead starts the escape. The side walls keep
  // their old numbers, including the crowned bonus coin door.
  const escape=group(stat,0,0,-19.5),lit=casualAvailable(15);
  arch(escape,0,.01,0,1.24,2.32);
  box(escape,ink,0,1.32,.08,2.37,2.58,.14);
  labNumber(escape,10);
  // A separate A beside the existing seven-segment numerals.
  for(const s of [-1,1]){
    box(escape,0xd8bc8d,.51+s*.088,2.45,.34,.031,.40,.03,false);
    box(escape,0xd8bc8d,.51,2.45+(s+1)*.095,.34,.18,.031,.03,false);
  }
  for(const s of [-1,1]){
    mesh(escape,gem,lit?0xff5422:0x43383c,s*.35,1.49,.24,.31,.48,.21,false);
    tip(escape,0xc0ad90,s*.58,.64,.26,.23,.85,false).rotation.z=pi;
  }
  labGates.push({n:15,available:lit,x:0,y:0,z:-18.9});
  goal = gallery;
  door = group(world, 0, 0, -25); // Camera/light helpers expect a normal gate reference.
  return passage;
}
function nearLabGate() {
  if (!labHall || !floor || abs(p.y) > 0.41) return null;
  return labGates.find(g => g.n===15 ? abs(p.x-g.x)<1.17 && abs(p.z-g.z)<1.12 :
    abs(p.x - g.x) < 0.82 && abs(p.z - g.z) < 0.77) || null;
}
function labLootKey(l) {
  return [l.kind, l.q.x, l.q.z, l.dx, l.a.position.z].join("/");
}
function labCrateKey(a) {
  return a.position.toArray().join("/");
}
function labLoadout({ hp = 12, relic = 0, cash = 0, tabsHeld = 0, pets = 0,
    drink = 0, spear = false, ice = false, giraffe = false } = {}) {
  health = hp; relics = relic; goldCount = cash; tabs = tabsHeld; pet = pets;
  pour = drink; glaive = spear; hammer = ice; neck = giraffe;
  pole.visible = spear; glacier.visible = ice; ghost.visible = giraffe;
  hero.blade.visible = !spear && !ice && !giraffe;
}
function labResetInput() {
  keys.clear();
  resetGameplayTouches();
  frozenFrame = null;
}
function labBossGate(gate = nearLabGate()) {
  return mode === "play" && gate && casualAvailable(gate.n) && labBoss(gate.n) ? gate : null;
}
function labButtons() {
  $("labBossStart").hidden = !labBossGate();
  $("labBack").hidden = !labSession || labHall;
  $("labLeave").hidden = !labSession;
  $("casualExit").hidden = !labHall;
}
function openLab() {
  labSession.n = 0;
  labSession.boss = false;
  labLoadout();
  run = time = beat = next = 0;
  splits = [];
  splitText = "";
  load(0, true);
  labResetInput();
  labButtons();
}
function atCasualCask() {
  return !labSession && level===0 && floor?.hubRoom==="Cooper’s Wake" &&
    abs(cooperLatch.y-p.y)<.22 && gap(cooperLatch)<1.17;
}
function useCooperDoor() {
  if(!atCasualCask())return false;
  labSession = {
    n: 0, boss: false,
    kit: {hp:health,relic:relics,cash:goldCount,tabsHeld:tabs,pets:pet,
      drink:pour,spear:glaive,ice:hammer,giraffe:neck},
    time, beat, next, run, splits: splits.slice(), splitText,
    loot: new Set(loot.map(labLootKey)),
    casks: new Set(casks.map(labCrateKey)),
    seen: new Set(places.filter(x => x.seen).map(x => x.words)),
  };
  openLab();
  strikeSound("iron", 0.57, 0.27);
  say(furthestReached ? "Casual • Revisit levels you’ve reached" : "Casual • Reach level 1 in Speedrun to unlock it");
  return true;
}
function launchLab(n, boss = false) {
  if (!labSession || !casualAvailable(n) || (boss && !labShortcut(n))) return false;
  labSession.n = n;
  labSession.boss = boss;
  // Match the guaranteed story upgrades upon first reaching each floor.
  labLoadout({hp:n > 10 ? 13 : 12, relic:Math.min(3, Math.floor((n - 1) / 3))});
  run = time = beat = next = 0;
  splits = [];
  splitText = "";
  load(n);
  if (boss) {
    if (n === 12) {
      // The practice portal skips the Queen and village seals, not any act of the Choir.
      for (let i=enemies.length-1;i>=0;i--) {
        const e=enemies[i];
        if (!e.ward || e.boss) continue;
        world.remove(e.a);
        if (e.mark) world.remove(e.mark);
        if (e.mire?.brood) world.remove(e.mire.brood.clutch);
        enemies.splice(i,1);
        wardens--;
      }
      for (const seal of jungle.sealGates) openVillageSeal(seal);
    }
    checkpoint = n === 7 ? needleMouth : n === 3 ? belfryHall.stage : goal;
    respawn();
  }
  clockAt = performance.now();
  labResetInput();
  labButtons();
  return true;
}
function leaveLab() {
  if (!labSession) return;
  const saved = labSession;
  labSession = null;
  labLoadout(saved.kit);
  ({time, beat, next, run, splits, splitText} = saved);
  load(0);
  for (let i = loot.length - 1; i >= 0; i--)
    if (!saved.loot.has(labLootKey(loot[i]))) world.remove(loot.splice(i, 1)[0].a);
  for (let i = casks.length - 1; i >= 0; i--)
    if (!saved.casks.has(labCrateKey(casks[i]))) world.remove(casks.splice(i, 1)[0]);
  for (const place of places) place.seen = saved.seen.has(place.words);
  const caskRoom = platforms.find(q => q.hubRoom === "Cooper’s Wake");
  if (caskRoom) {
    floor = caskRoom;
    p.set(cooperLatch.x - 0.75, caskRoom.y, cooperLatch.z);
    resetView();
  }
  finishLabMenu();
}
function finishLabMenu() {
  mode = "play";
  clockAt = performance.now() - run * 1000;
  $("veil").hidden = true;
  $("ui").hidden = $("pause").hidden = false;
  labResetInput();
  labButtons();
  hud();
}
function load(n, lobby = false) {
  tribunal=court=null;
  camera.far=n===15?560:180;
  sky.renderOrder=n===15?-2:0;
  clearFrog();clearVesperCurse();
  carillonAir.fog=carillonAir.light=carillonAir.alarm=carillonAir.stage=0;
  carillonMist.value.w=0;
  vaultLight.groundColor.setHex(0x4c262d);
  if(frogForm){
    frogForm.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
    pivot.remove(frogForm);frogForm=null;
  }
  finishPhrase();
  stopHarborSurf(true);
  fallFade = 0;
  needleMouth = null;
  needleMotion.length = harborTeeth.length = saltWallTraps.length = 0;
  wharfBattle = null;
  if(rootfall)rootResetFlip();
  reliquaryWing = belfryHall = rootfall = rootSwamp = jungle = null;
  belfrySlabs.length=0;
  harborMist.value = sky.material.uniforms.harborMist.value = n === 9 ? 1 : 0;
  labHall = lobby;
  labGates = [];
  lantern = rekindled = false;
  wicks = [];
  nets = [];
  lofts = [];
  places = [];
  motion = [];
  fixtures = [];
  whisper = 0;
  for (const w of bossWakes) w.a.material.dispose();
  corpses.length = waves.length = bossWakes.length = 0;
  echoes = [];
  chests = [];
  crucible = null;
  casks = [];
  plates = [];
  vents = [];
  blocks = [];
  missiles = [];
  hazards = [];
  wardens = 0;
  poison = 0;
  shock = 0;
  hitStop = 0;
  if (world) {
    world.traverse((o) => {
      if (o.isSprite || o.userData.wind) o.material.dispose();
      releaseActor(o);
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry?.userData.landscape ||
          (o.geometry !== sealDisc && o.geometry !== vesperIrisDisc && o.geometry?.type === "CircleGeometry"))
        o.geometry.dispose();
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
  const harborSky=harborMistRGB.map(x=>x/255);
  sky.material.uniforms.top.value.set(...(n===9 ? harborSky : [0.016,0.017,0.024]));
  sky.material.uniforms.edge.value.set(
    ...(n === 9 ? harborSky : n === 7 ? [0.128, 0.069, 0.092] : n >= 4 && n <= 6
      ? [0.42, 0.045, 0.009]
      : n >= 7 && n < 13
        ? [0.026, 0.105, 0.15]
        : [0.185, 0.043, 0.039]),
  );
  scene.fog = new T.FogExp2(
    n >= 4 && n <= 6 ? 0x3e100c : n >= 7 && n < 13 ? 0x11232a : 0x1d1922,
    0.036,
  );

  const hub = n === 0 || n === 13;
  let duel = [3, 6, 9].includes(n),
    start = labHall ? buildLab() : n===15 ? buildCourt() : n===14 ? royalHall() : n === 9 ? coastStone(0,6.18,114.5,15.1,21,"Salt Keep","gate")
      : n === 11 ? buildRootSwamp().landing : n === 12 ? buildJungle().start : platform(0, 0, 0, hub ? 24 : 10, hub ? 14 : 8);
  if(court||tribunal){
    sky.material.uniforms.edge.value.set(.0013,.0024,.0039);
  } else if (labHall) {
    sun.color.setHex(0xe4c69e);
    sun.intensity = 1.45;
    vaultLight.color.setHex(0xb9a382);
    vaultLight.intensity = 0.88;
    rim.color.setHex(0x9ca5c5);
    rim.intensity = 0.85;
    torch.color.setHex(0xffa456);
    pitY = cellarY;
    pitKind = 4;
  } else if (hub) {
    for (let s of [-1, 1]) {
      arch(stat, s * 4.68, -1, -5.7, 1.52, 4.7);
      for (let i = 0; i < 4; i++)
        cyl(stat, ink, s * 4.52, 1.25, -3.6 + i * 0.39, 0.112, 2.52);
      cask(stat, s * tastingX, tastingZ);
      cask(stat, s * 10.74, s > 0 ? -1.54 : 2.4);
      lamp(stat, s * 3.9, -4.13);
    }
    for (const companion of tavernCats) cat(companion);
    box(stat, 0x510c14, 0, 0.011, 0.06, 2.9, 0.024, 12.1);
    for (let s of [-1, 1])
      box(stat, 0x927444, s * 1.31, 0.031, 0.06, 0.075, 0.016, 12.1);
    tavern();
    // The hall ends at -7 and the portal floor starts at -8. Abut the
    // threshold instead of stacking it on top of the hall's timber.
    platform(0, 0, -7.5, 3, 1, "wood");
    portal(platform(0, 0, -11, 8, 6));
    place(0,0,-8.51,1.36,"Speedrun · Cross the gate to start the clock.");
  } else {
    const end = n === 9 ? buildHarbor(start) : n === 11 ? rootSwamp.goal : n === 12 ? jungle.court : buildDepth(n, duel);
    if(n===11)start=buildRootfall(start);
    if (n === 4) pickup(end, "heal", 0, 8.2).reserveAtFull = true;
    else if (n === 7) pickup(end, "heal", 0, 0.66);
    if(n!==11 && n!==12)treasure({ x: -3.8, z: -3.1, y: 0 });
    if (n === 4) {
      abbess(end);
      end.save = true;
    }
    if (duel) {
      enemy(n===3?belfryHall.stage:end, n / 3);
      if(n===3)belfryHall.stalk=buildVesperStalk();
      markWarden(enemies.at(-1));
      end.save = true;
    }
    if (duel && n !== 9) {
      let emblem = group(stat, 0, end.y + 6, end.z - end.d / 2);
      if (n === 3) {
        belfryPart(emblem,tube,"verde",0,0,0,2.1,2.2,2.1);
        belfryPart(emblem,tube,"forge",0,-1.05,0,2.55,.19,2.55);
        belfryPart(emblem,round,"verde",0,-1.21,0,.7);
      } else {
        for (const i of [-1, 1])
          relicPart(emblem, cube, "iron", 0, 0, 0, 0.47, 4.6, 0.16).rotation.z = i * 0.65;
        for (const side of [-1, 1]) {
          const x = side * (end.w * 0.5 + 0.2);
          gibbet(x, -0.06, end.z + 4.3, side * -1.35);
          prop("banner_patternA_red", x, 3.4, end.z - 4.7, 1.23, side * -1.3);
        }
      }
    }
    if (n === 10) {
      pickup(end, "vault", 0, -10.36);
      let relic = loot.at(-1).a;
      relic.clear();
      for (let i = 0; i < 3; i++)
        relicPart(relic, hoop, "iron", 0, 0, 0, 1.72, 1.72, 1.72).rotation.y = (i * pi) / 3;
      relicPart(relic, gem, "amber", 0, 0, 0, 0.84, 1.46, 0.84);
      relicPart(relic, gem, "nick", 0, 0.08, 0.31, 0.12, 0.86, 0.21);
    }
    for (let s of [-1, 1]) {
      lamp(end.y > 0 ? group(stat,0,end.y,0) : stat, s * (end.w / 2 - 0.6), end.z + end.d / 2 - 0.7);
      if (duel)
        for (let i = 0; i < 3; i++) {
          let x = s * (end.w / 2 + 0.24),
            z = end.z + (1 - i) * end.d * 0.36;
          cyl(stat, gold, x, end.y + 2.25, z, 0.1, 4.5);
          box(
            stat,
            [gold, red, 0x5b302a][n / 3 - 1],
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
    door.position.z =
      end.z - (n === 11 ? 2.2 : n === 12 ? end.d*.5-2.85 : n === 10 ? end.d / 2 - 2.35 : n === 4 ? end.d / 2 - 2.4 : duel ? end.d / 2 - 2.2 : end.d === 15 ? 5.7 : 1.75);
  }
  if ([1, 4, 9].includes(n)) {
    pickup(start, "glaive", 3.12, -1.92);
    const stand = loot.at(-1).a;
    const haft = group(stand, 0, -0.04, 0);
    longblade(haft);
    haft.rotation.x = -1.24;
    haft.scale.setScalar(0.68);
    place(
      start.x,
      start.y,
      start.z,
      1.6,
      "Grave Glaive on the right • Take it or keep your weapon",
    );
  }
  if (n > 0 && n < 13) {
    const free = platforms.filter(
      (q) => q.ch === "x" && !q.save && !q.bell && !q.furnaceVent,
    );
    if (free.length) {
      const first = free[0],
        last = free.at(-1);
      const witness = free.find((q) => q.x < -6) ?? first;
      const hasMonk = [1, 4].includes(n);
      crate(hasMonk && first === witness ? free[1] : first, 0.78, 0.62);
      if (free.length > 5)
        crate(free[3] === witness ? free[4] : free[3], -0.79, 0.66);
      if (free.length > 3) chest(last, -0.66, -0.3);
      if (hasMonk) sexton(witness);
      if ([2, 5, 7, 10].includes(n))
        tickDrone(free[Math.floor(free.length / 2)]);
    }
    if ([1, 2, 4, 6, 9, 10].includes(n)) {
      const cell = platforms.find(
        (q) => q.ch === "#" && q.y >= 3.55 && q.z < -5 && abs(q.x) < 6,
      );
      if (cell) gibbet(cell.x, cell.y - 3.57, cell.z + 2.43, 0, true);
      else gibbet(-5.4, 0.18, -3.65, 0.41);
    }
  }
  if (n === 4) {
    for (const [row, col] of [[0, 1], [0, 3], [3, 0], [3, 4]]) {
      const q = platforms.find(q => q.x === (col - 2) * tile && q.z === -4 - (row + 0.5) * tile);
      if (q) crate(q, Math.sign(q.x) * 1.24, -1.1, true);
    }
  }
  if (!labHall && !tribunal && !court && n !== 9 && n !== 11 && n !== 12) {
    crossingBeasts(n);
    decorateRoom();
    dressRelics(n);
    rafters(n);
    placeBonusCoins(n);
    if (n === 3) belfrySpire();
  }
  landings = [...fixtures.filter(q=>!q.belfryShutter && !q.curtain), ...lofts, ...platforms, ...nets,
    ...belfrySlabs.filter(h=>h.parent).map(h=>h.q)];
  extent = measureLevel();
  navigationAt = -1;
  linkMap();
  if (!labHall && !tribunal && !court) {
    if (n !== 9 && n !== 11 && n !== 12) { nave(); scenery(); }
    depths();
    illumination(n);
  }
  packScenery();
  lightField(scene);
  checkpoint = start;
  respawn();
  levelBanner = 2.35;
  lastMobileHint = "";
  mobileHintAge = 0;
  $("place").innerHTML = labHall ? "<small>CASUAL</small>Level Gallery" :
    "<small>" +
    (n === 0
      ? "SAFE HUB"
      : bonusFor(n) ? "BONUS LEVEL" : n===15 ? "ESCAPE  •  1 / 4" : n > 10
        ? "ESCAPE  •  " + (n - 9) + " / 4"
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
  dashWindow = 0,
  dc,
  attack,
  immune,
  dx,
  dz,
  camY = 0,
  lastX = 0,
  lastZ = -1;
let caughtLip = false;
// Catch a near miss once per flight. The kick changes vertical speed
// only, so the ordinary wall sweep still decides where the runner lands.
function catchLip(x, z) {
  if (
    floor ||
    caughtLip ||
    plunge ||
    vy >= -1 ||
    dash > 0 ||
    !level ||
    level === 13
  )
    return;
  for (const q of platforms) {
    if (
      (q.choirIsland && !jungle?.rain?.realm.active) || (!belfrySupport(q,p.x,p.z,.109)) || q.y <= p.y + 0.04 ||
      q.y > p.y + 0.54 ||
      (q.ch === "/" && blocks.some((w) => w.seal && w.x === q.x && w.z === q.z))
    )
      continue;
    if (
      !inside(q, p.x, p.z, 0.23) ||
      !inside(q, p.x + x * 0.47, p.z + z * 0.47, -0.025)
    )
      continue;
    caughtLip = true;
    vy = 5.96;
    landing = 0.62;
    tone(170, 340, 0.086, "triangle", 0.047);
    return;
  }
}
// Keep the screen axes aligned with the stick. The camera follows the
// takeoff plane for a normal jump; only a high vault pulls the boom up.
function saltWallView(x,y,z) {
  if(level!==9)return 0;
  z+=drownedReach;
  const t=clamp((y-18.2)/3.45,0,1)*clamp((-140.3-z)/5.2,0,1)*clamp((z+156.45)/4.5,0,1);
  return t*t*(3-2*t);
}
const view = {
  x: 0,
  z: 0,
  ground: 0,
  lead: 0,
  ahead: 0,
  high: 0,
  wide: 0,
  wall: 0,
  climbX:0,
  climbY:0,
  eclipse:0,
  trapHall:0,
  frog:0,
  rainReveal:0,
  rainWave:0,
  overhead:0,
  rainFrame:0,
  rainAimX:0,
  peekX: 0,
  peekZ: 0,
  panX: 0,
  panZ: 0,
};
const climbFocus={x:0,y:0};
const calmCamera=typeof matchMedia==="function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const vesperShot={stage:0,crane:0,x:0};
function vesperFraming() {
  const e=level===3 && enemies.find(e=>e.vesper);
  const v=e && inside(vesperZone(e),p.x,p.z,.15) && e.vesper;
  const show=!!v;
  const sweeping=show && (v.state==="arm" || v.state==="echo" || v.state==="snap");
  vesperShot.stage=show?(v.phase===2?1.52:1):0;
  vesperShot.crane=show?(sweeping?1:v.state==="curtain"?.82:v.state==="leap"?.74:v.state==="hex"?.50:v.press.t>=0?.91:v.phase===2?.43:0):0;
  vesperShot.x=sweeping && v.armed.axis==="x"?clamp((v.armed.x-p.x)*.18,-.92,.92)
    : show && (v.state==="leap" || v.state==="open") ? clamp(((v.target?.x??p.x)-p.x)*.14,-1.15,1.15) : 0;
  if(calmCamera){vesperShot.crane=0;vesperShot.x=0;}
  return vesperShot;
}
function climbFraming(q) {
  const next=q?.climbNext;
  climbFocus.x=next?clamp((next.x-q.x)*.34,-1.62,1.62):0;
  climbFocus.y=next?(next.y-q.y>2.65?.87:.42):0;
  return climbFocus;
}
function resetView() {
  const climb=climbFraming(floor);
  const shot=vesperFraming();
  Object.assign(view, {
    vesper:shot.stage, crane:shot.crane, sightX:shot.x,frog:0,vine:0,rainReveal:0,rainWave:0,rainFrame:0,rainAimX:0,overhead:0,
    x: p.x,
    z: p.z,
    ground: p.y,
    lead: 0,
    ahead: 0,
    high: 0,
    wide: 0,
    wall: floor===goal ? 0 : saltWallView(p.x,p.y,p.z),
    climbX:climb.x,climbY:climb.y,
    eclipse:floor?.reliquary==="Eclipse Court"?1:0,
    trapHall:floor?.belfryHall && floor!==goal?1:0,
    peekX: 0,
    peekZ: 0,
    panX: 0,
    panZ: 0,
    id: null,
  });
  camY = p.y;
}
function track(dt) {
  if(court){
    const ease=1-Math.exp(-5*dt);
    court.lead+=(clamp(vx*.15,-1.7,1.7)*min(camera.aspect,1)-court.lead)*ease;
    court.ahead+=(clamp(vz*.26,-.9,3.55)-court.ahead)*ease;
    return;
  }
  if(tribunal){
    const t=tribunal;
    const rise=clamp((p.x-111)/13,0,1)*clamp((151-p.x)/9,0,1);
    const target=max(rise*1.75, floor?p.y*.79:max(0,p.y-2.2));
    t.cam+=(target-t.cam)*(1-Math.exp(-dt*5.7));
    t.cam=min(p.y+.86,t.cam);
    const lead=clamp(camera.aspect*2.7,1.52,4.2)*(p.x>220 && p.x<246 && p.y>1.45 && p.y<5.4?-.83:p.x>121 && p.x<131 && p.y<4.2?-.22:vx<-.7?-.65:1);
    t.lead+=(lead-t.lead)*(1-Math.exp(-dt*3.9));
    return;
  }
  const v = view;
  const smooth = (x, y, k) => x + (y - x) * (1 - Math.exp(-k * dt));
  v.vine=smooth(v.vine,rootfall && (rootfall.ride || rootfall.fall)?1:0,5.2);
  const choir=jungle && (floor===jungle.court || jungle.rain.realm.active) && !jungle.rain.answered ? jungle.boss.choir : null;
  v.overhead=smooth(v.overhead,choir?.state==="wheel"&&!calmCamera?1:0,4.4);
  const reveal=!calmCamera && (choir?.state==="split" || choir?.state==="wake" || choir?.state==="break");
  v.rainFrame=smooth(v.rainFrame,choir?(jungle.rain.realm.active?1:.73):0,4.7);
  const realm=jungle?.rain?.realm,focus=realm?.active && realm.focusPad;
  // On the far wing the next landing is the centre, not the mask.
  // Lead toward the next jump while keeping the player in view.
  if(realm?.grasp?.active){
    const h=realm.grasp;
    if(h.organs?.active){
      const o=h.organs;
      o.pan=smooth(o.pan||0,clamp(p.x/18,-1,1),3);
      o.lift=smooth(o.lift||0,o.room===0 || o.room===1?1:0,3.8);
    }
    h.frame=smooth(h.frame||0,!calmCamera && (h.beat==="tell" || h.beat==="pinned")?1:0,4);
  }
  const courtBridge=focus && (p.x*focus.x<-51?realm.heart:focus);
  const aimX=courtBridge?clamp((courtBridge.x-p.x)*.71,-8.4,8.4):0;
  v.rainAimX=smooth(v.rainAimX,aimX,calmCamera?3.5:5.3);
  v.rainReveal=smooth(v.rainReveal,reveal?1:0,4.7);
  v.rainWave=smooth(v.rainWave,choir?.kind==="ring" &&
    (choir.state==="warn" || choir.state==="strike")?1:0,5.3);
  const side = clamp(vx / 9, -1, 1),
    north = clamp(-vz / 9, -1, 1);
  v.x = clamp(smooth(v.x, p.x, 20), p.x - 0.56, p.x + 0.56);
  v.z = clamp(smooth(v.z, p.z, 20), p.z - 0.68, p.z + 0.68);
  const mire=!!rootSwamp && p.z<7;
  v.lead = smooth(v.lead, side * (portrait ? mire?1.64:1.18 : 1.75), 5.4);
  const runway = floor?.vaultRun;
  v.ahead = smooth(v.ahead, north * (north < 0 ? 3.9 : runway ? 2.85 : floor?.spire ? 1.82 : 1.42), 6.4);
  if (floor) v.ground = floor.y;
  const plane = clamp(v.ground, p.y - 1.42, p.y + 1.15);
  camY = clamp(smooth(camY, max(-2, plane), 6.2), p.y - 2.22, p.y + 2.06);
  const pad = platforms.find((q) => q.bell);
  const lift = pad
    ? clamp((8 - gap(pad)) / 4, 0, 1) * clamp((pad.y + 5 - p.y) / 4, 0, 1)
    : 0;
  let rise = 0;
  if (abs(side) + abs(north) > 0.25) {
    const x = p.x + side * 4.15,
      z = p.z - north * 4.15;
    const next = platforms.find((q) => (jungle?.rain?.realm.active ? q.choirIsland : !q.choirIsland) && inside(q, x, z, 0));
    if (next) rise = clamp((next.y - v.ground) * 0.25, -0.54, 0.59);
  }
  v.high = smooth(v.high, rise + lift * 1.04, 5);
  v.wide = smooth(
    v.wide,
    max(
      lift,
      mire?.78-.47*mireMazeFog(p.z):0,
      clamp(abs(p.y - v.ground) * 0.25, 0, 1),
      floor === goal
        ? goal.d >= 15
          ? 1
          : 0.6
        : floor?.bank || floor?.crossing || floor?.coastZone==="loading"
          ? 1
          : 0,
    ),
    4,
  );
  v.wall = smooth(v.wall,floor===goal ? 0 : saltWallView(p.x,p.y,p.z),floor===goal ? 7.1 : 3.7);
  if(floor) {
    const climb=climbFraming(floor);
    v.climbX=smooth(v.climbX,climb.x,3.9);
    v.climbY=smooth(v.climbY,climb.y,4.3);
  }
  if(floor){
    v.eclipse=smooth(v.eclipse,floor.reliquary==="Eclipse Court"?1:0,3.8);
    v.trapHall=smooth(v.trapHall,floor.belfryHall && floor!==goal?1:0,5.1);
  }
  const shot=vesperFraming();
  v.vesper=smooth(v.vesper,shot.stage,3.8);
  v.crane=smooth(v.crane,shot.crane,shot.crane>v.crane?4.7:2.55);
  v.sightX=smooth(v.sightX,shot.x,4.1);
  const frog=frogTime>0 && !calmCamera;
  v.frog=smooth(v.frog,frog?1:0,frog?7.2:5.7);
  if(!frog && v.frog<.002)v.frog=0;
  v.panX = smooth(v.panX, v.peekX, v.id == null ? 5 : 15);
  v.panZ = smooth(v.panZ, v.peekZ, v.id == null ? 5 : 15);
}
const frogEye={x:0,eye:0,z:0,look:0,ahead:0};
function frogFraming(v,thin) {
  // North stays screen-up, even if the player hops back toward the camera.
  // Keep the eye on the frog, not on her shadow as she clears a stair.
  const x=p.x+(v.x-p.x)*.42+v.lead*.19;
  const z=p.z+(v.z-p.z)*.37;
  const foot=clamp(v.ground+(p.y-v.ground)*.60,p.y-1.11,p.y+.36);
  let length=4.47+thin*.82;
  let height=max(foot+1.57,p.y+.86);
  const pads=belfryHall?.basin?.pads;
  const inCarillon=pads && inside(belfryHall.basin.zone,p.x,p.z,.08);
  if(inCarillon){
    // Probe the ray to the frog's body, not just the camera position.
    // A close riser can hide the frog even when the eye is above it.
    const chest=p.y+.10;
    for(let d=.42;d<=length;d+=.42){
      const step=carillonSupport(x,z+d);
      if(!step || !inside(step,x,z+d,.04) || step.y<=v.ground+.24)continue;
      const need=chest+(step.y+.22-chest)*length/max(.26,d-.14);
      if(need>foot+4.02){length=max(1.52,d-.25);break;}
    }
    for(let d=.42;d<=length+.22;d+=.42){
      const step=carillonSupport(x,z+d);
      if(!step || !inside(step,x,z+d,.04) || step.y<=v.ground+.24)continue;
      height=max(height,min(foot+4.05,chest+(step.y+.24-chest)*length/max(.26,d-.14)));
    }
  }
  for(const w of fixtures){
    if(w.top<height+.23 || abs(x-w.x)>w.w*.5+.17)continue;
    const dist=w.z-w.d*.5-z;
    if(dist>=.22 && dist<length+.22)length=max(1.25,dist-.27);
  }
  // With the boom tucked against a wall, rise just enough to see the
  // frog and the floor immediately ahead without changing the controls.
  const snug=clamp(1-length/4.2,0,1);
  height+=snug*.71;
  frogEye.x=x;
  frogEye.z=z+length;
  frogEye.eye=height;
  frogEye.look=foot+1.50-snug*.80;
  frogEye.ahead=z-(3.67-snug*1.52);
  return frogEye;
}
function follow() {
  if(court){courtCamera();return;}
  if(tribunal){royalView();return;}
  const v = view,
    thin = clamp((0.9 - camera.aspect) / 0.46, 0, 1);
  const maze=jungle?smooth(clamp((35-abs(p.z+187))/7,0,1)):0;
  const village=jungle&&!calmCamera?smooth(clamp((-p.z-218)/18,0,1)):0;
  const d = 9.1 + thin * 2.08 + v.wide * 2.05 + v.wall * (4.26 + thin*.83) + v.eclipse*2.35 + v.trapHall*1.52 + v.vesper*(1.68+thin*.72) + v.crane*(3.25+thin*.86) +
    (level === 0 || level === 13 ? 2.05 + thin * 3.65 : 0) +
    (v.rainWave*(1.12+.67*thin)) + v.rainFrame*(3.28+2.42*thin) + abs(v.rainAimX)*(.29+.32*thin) +
    (jungle && !calmCamera ? 1.65*smooth(clamp((p.y-3.5)/6,0,1)) : 0) + village*(.65+1.65*thin) +
    (rootSwamp?2.45*thin*clamp(1-abs(p.z-rootSwamp.split.z)/8,0,1)-1.4*mireMazeFog(p.z)-1.33*mireGroveWeight(p.z):0);
  const x = v.x * (1-.09*v.wall) + v.lead*(1-.46*v.wall) + v.panX + v.climbX*v.wall + v.sightX,
    z = v.z - v.ahead*(1-.69*v.wall) + v.panZ;
  const r = touch ? 0.12 : 1;
  // Pitch down only below the recovery decks, where the departing lip
  // would otherwise hide the splash behind the player.
  const sink = clamp(((belfryHall?.basin && inside(belfryHall.basin.zone,p.x,p.z,.15)?-3.85:-1.65) - p.y) / 1.85, 0, 1);
  let eyeX=x,
    eyeY=camY+d*(0.72+maze*.29+v.crane*.16-v.wall*.185-v.eclipse*.102-v.trapHall*.064+sink*.21+
      (needleMouth && p.z<needleMouth.z?.095:0)),
    eyeZ=z+d*(0.68-maze*.16-v.crane*.20+v.wall*.14+v.eclipse*.075+v.trapHall*.035-sink*.43);
  let gazeY=camY+.76+v.high+v.wall*(2.15+v.climbY)+v.eclipse*2.88+v.trapHall*.55-sink+village*.88;
  let gazeZ=z+maze*1.1-(1.97+.53*thin+v.vesper*.76+v.crane*.54+village*1.41)*(1-sink);
  const f=v.frog;
  if(f>0){
    const close=frogFraming(v,thin);
    eyeX+=(close.x-eyeX)*f;
    eyeY+=(close.eye-eyeY)*f;
    eyeZ+=(close.z-eyeZ)*f;
    gazeY+=(close.look-gazeY)*f;
    gazeZ+=(close.ahead-gazeZ)*f;
  }
  // A subtle lift while the ring travels, and a low reveal for the
  // awakening. This is the same controllable camera, not a cutscene.
  eyeY+=.30*v.rainWave-.92*v.rainReveal;
  gazeY+=.54*v.rainReveal+v.rainFrame*1.63;
  gazeZ-=v.rainFrame*2.17;
  if(v.overhead){
    eyeY+=v.overhead*5.7;eyeZ-=v.overhead*4.8;
    gazeY-=v.overhead*2.7;gazeZ+=v.overhead*3.47;
  }
  let gazeX=eyeX;
  if(jungle?.boss && v.rainFrame>.01){
    const focusWeight=clamp(abs(v.rainAimX)*.35,0,1);
    gazeX+=v.rainAimX+(1-focusWeight)*v.rainFrame*clamp((jungle.boss.a.position.x-eyeX)*.27,-1.7,1.7);
  }
  if(rootfall && v.vine>.004){
    const k=v.vine,s=rootfall.s,f=rootFrame(s,rootFrameA),far=rootFrame(s+9.6,rootFrameB);
    const intro=1-clamp(s/165,0,1);
    const floodView=clamp(min(s-1498,1818-s)/18,0,1);
    const back=7.37+thin*.97+intro*1.20+floodView*.76, lead=rootfall.lane*.67;
    const sideLead=lead+.73;
    const ex=f.x+f.rx*sideLead-f.tx*back,ez=f.z+f.rz*sideLead-f.tz*back;
    eyeX+=(ex-eyeX)*k;
    const aboveSpill=s>rootDropIn-12 && s<rootDropOut+27;
    const dropBlend=aboveSpill?max(.20,clamp((rootfall.hop-1.6)/5.5,0,.78)):.20;
    const rideY=rootfall.fall?p.y:f.y+rootfall.lane*f.bank+rootfall.hop*dropBlend;
    eyeY+=(rideY+5.66+thin*.86+intro*.45+floodView*.52-eyeY)*k;
    eyeZ+=(ez-eyeZ)*k;
    const lx=f.x+f.tx*8.9,lz=f.z+f.tz*8.9;
    gazeX=eyeX+(lx+(far.x-lx)*.43+f.rx*lead*.69-eyeX)*k;
    const targetY=aboveSpill?max(far.y+1.4,rideY-4.1):far.y+1.40;
    gazeY+=(targetY-gazeY)*k;
    gazeZ+=(lz+(far.z-lz)*.43+f.rz*lead*.69-gazeZ)*k;
  }
  if(maze){
    eyeX+=(p.x+v.lead*.36-eyeX)*maze;
    eyeY+=(camY+12.85+thin*5-eyeY)*maze;
    eyeZ+=(p.z+7.25+thin*2-eyeZ)*maze;
    gazeX+=(p.x+v.lead*.76-gazeX)*maze;
    gazeY+=(camY+.45-gazeY)*maze;
    gazeZ+=(p.z-2.03-gazeZ)*maze;
  }
  const grasp=jungle?.rain?.realm.grasp;
  if(grasp?.organs?.active){
    const v=grasp.organs;
    eyeX=x;eyeZ=z+9.3+thin*3.1;
    eyeY=camY+10.2+thin*4.4;
    gazeX=p.x+view.lead*.6;gazeZ=p.z-2.9;gazeY=camY+.87;
    if(!calmCamera){
      eyeX+=v.pan*2.4;eyeY+=v.lift*3;
      eyeZ-=v.lift*2.7;gazeZ+=v.lift;
    }
  }else if(grasp?.active){
    const k=grasp.frame||0;
    eyeX=x+(calmCamera?0:3.3*sin(p.z*.12)*k);
    eyeY=camY+6.6+thin*3.2+4.4*k;
    eyeZ=z+9.2+thin*4.6-.9*k;
    gazeX=p.x*.91;gazeY=camY+2.18-k;gazeZ=p.z-4.1+2.9*k;
  }
  // Sink beside the thief as the last mask unfolds. Return to the
  // gameplay axis before the first damaging wheel can begin.
  if(!calmCamera && jungle?.boss?.choir.state==="split"){
    const e=jungle.boss,b=e.a.position,k=sin(pi*clamp(e.choir.t/1.65,0,1))**2;
    eyeX+=(p.x-1.42-eyeX)*k;
    eyeY+=(p.y+1.07-eyeY)*k;
    eyeZ+=(p.z+3.91+thin*1.49-eyeZ)*k;
    gazeX+=(b.x*.78+p.x*.22-gazeX)*k;
    gazeY+=(b.y+3.58-gazeY)*k;
    gazeZ+=(b.z-gazeZ)*k;
  }
  camera.position.set(eyeX,eyeY,eyeZ);
  camera.lookAt(gazeX,gazeY,gazeZ);
  const tremor=shock*r*(1-f*.63);
  camera.position.x += tremor * sin(time * 130);
  camera.position.y += tremor * cos(time * 144) * .68;

}
function respawn() {
  if(rootfall){resetRootfallTrails(rootfall,rootfall.s);rootfall.ride=rootfall.drop=false;rootfall.fall=rootfall.hop=rootfall.up=rootfall.flipTime=0;rootResetFlip();}
  clearFrog();clearVesperCurse();resetVesperStalk();clearJungleChill();
  if(jungle){
    if(jungle.caught)plantRelease(jungle.caught);
    jungle.chill.lockout=0;
    jungle.bank=checkpoint;jungle.safe.set(checkpoint.x,checkpoint.y,checkpoint.z);
    for(const e of enemies)if(e.threadbound?.frost){
      cancelThreadFrost(e,true);threadboundRecover(e,1.25);
    }
  }
  for(const slab of belfrySlabs)resetBelfrySlab(slab);
  sinking = 0;
  deathLine = "";
  caughtLip = false;
  roll = 0;
  rush = streak = tempo = 0;
  hero.a.position.set(0, 0, 0);
  hero.a.rotation.x = hero.a.rotation.z = 0;
  bank = stride = 0;
  boost = 0;
  landing = 0;
  pending = null;
  chain = chainTime = attackQueue = heavyQueue = pulse = riposte = kick = 0;
  glint.intensity = 0;
  plunge = false;
  focus = null;
  for (let edge of trail) edge.visible = false;
  poison = 0;
  arc.visible = false;
  if(jungle?.rain?.realm.grasp?.active){
    const h=jungle.rain.realm.grasp;
    graspPlace(jungle.boss,h,h.saved);
    if(h.organs?.active){
      h.beat="organs";h.organs.laser=0;
      h.organs.hunter.position.set(18,h.organs.y,h.organs.z-14);
    }else if(h.cuts===2){h.beat="release";h.wait=.18;}
  }else if(jungle?.rain?.realm.active){
    const j=jungle,c=j.boss.choir;
    checkpoint=j.rain.realm.entry;
    c.state="listen";c.t=1.36;c.echo=false;c.extraBeat=false;
    c.sigil.visible=j.boss.mark.visible=c.reedWave.visible=c.waveLine.visible=false;
    parkChoirEcho(c.steps);clearChoirPalms(j.rain.realm);
    j.rain.realm.focusPad=null;j.rain.realm.beacon.visible=false;
    j.boss.a.position.set(j.rain.realm.heart.x,j.rain.realm.heart.y,j.rain.realm.heart.z);
  }
  floor = checkpoint;
  p.set(
    floor.x,
    floor.y,
    floor.z + (tribunal?0:floor===belfryHall?.stage?6.9:floor === goal ? (level === 4 ? 9.2 : level===3?9.5:4.9) : 0),
  );
  hero.a.rotation.y = tribunal?pi/2:pi;
  vx = vz = vy = dash = dashWindow = dc = attack = buffer = jumps = 0;
  grace = 0.12;
  immune = 1;
  if(court){
    court.failed=court.jolt=court.lead=court.ahead=0;
    court.run=-1;court.passed=false;
    windCourt(0);
  }
  if(tribunal){
    tribunal.failed=tribunal.cam=tribunal.jolt=0;
    tribunal.flight=-1;tribunal.lead=0;
    for(const ram of tribunal.rams)ram.elapsed=-1;
    royalClock(0);
  }
  resetView();
  lastX = tribunal?1:0;
  lastZ = tribunal?0:-1;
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
const musicGain = 0.75;
let audio,
  master,
  muted = false,
  beat = 0,
  next = 0;
// Four unequal breakers: a low swell arrives first, a granular lip breaks,
// then the sand-filtered wash drains. Render once into a short mono loop;
// the live graph is a single source, one low-pass and one gain, no reverb.
const surfRate = 12000, surfLength = 24;
let harborSurf = null, surfBuffer = null, surfOffset = 1.6;
function printHarborSurf(dest) {
  const crests = [2.4, 7.7, 14.15, 20.25];
  const sizes = [0.83, 1.09, 0.74, 0.98];
  let seed = 90713, low = 0, middle = 0, grit = 0, current = 0, bubble = 0;
  let swell = 0, wash = 0, lip = 0;
  for (let i = 0; i < dest.length; i++) {
    const t = i / surfRate;
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    const white = seed / 2147483648;
    low += 0.028 * (white - low);
    middle += 0.122 * (white - middle);
    grit += 0.55 * (white - grit);
    current += 0.0017 * (white - current);
    bubble += 0.0026 * (max(0, white - 0.77) - bubble);
    if (i % 80 === 0) {
      swell = wash = lip = 0;
      for (let j = 0; j < crests.length; j++) {
        const d = t - crests[j], l = d / sizes[j];
        swell += sizes[j] * Math.exp(-0.74 * (l + 0.48) ** 2);
        lip += 0.92 * sizes[j] * Math.exp(-8.1 * (l - 0.16) ** 2);
        if (d >= -0.07)
          wash += sizes[j] * clamp((d + 0.07) * 8, 0, 1) * Math.exp(-0.79 * d);
      }
    }
    const under = (0.18 + swell * 2.45) * (low - current) + 2.1 * swell * current;
    const crest = (grit - middle) * (lip * 0.78 + wash * (0.13 + 3.2 * bubble));
    const retreat = (middle - low) * wash * (0.71 + 6.4 * bubble);
    const seam = clamp(min(t, surfLength - t) * 8, 0, 1);
    dest[i] = Math.tanh(under + crest + retreat) * seam;
  }
}
function harborSurfMix(x, y, z) {
  const gate = clamp((41 - z) / 13, 0, 1),
    elevation = clamp((y - 7) / 13, 0, 1);
  const open = gate * gate * (3 - 2 * gate),
    high = elevation * elevation * (3 - 2 * elevation),
    // A little stronger on either side of the docks, weakest on dry ground.
    shore = clamp(abs(x) / 12, 0, 1);
  return [
    (0.040 + open * (0.275 + 0.065 * shore)) * (1 - 0.64 * high),
    255 + open * (3590 - 2670 * high),
  ];
}
function stopHarborSurf(reset = false) {
  const voice = harborSurf;
  harborSurf = null;
  if (voice) {
    const t = voice.context.currentTime;
    surfOffset = (voice.offset + max(0, t - voice.start)) % surfLength;
    voice.gain.gain.cancelScheduledValues(t);
    voice.gain.gain.setTargetAtTime(0, t, 0.045);
    voice.source.stop(t + 0.23);
  }
  if (reset) surfOffset = 1.6;
}
function updateHarborSurf() {
  if (!audio || !master || muted || level !== 9 || mode !== "play" || labHall) return;
  const now = audio.currentTime;
  if (harborSurf && harborSurf.context !== audio) stopHarborSurf();
  if (!harborSurf) {
    if (!surfBuffer) {
      surfBuffer = audio.createBuffer(1, surfRate * surfLength, surfRate);
      printHarborSurf(surfBuffer.getChannelData(0));
    }
    const source = audio.createBufferSource(), gain = audio.createGain(),
      lowpass = audio.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.Q.value = 0.25;
    lowpass.frequency.value = harborSurfMix(p.x, p.y, p.z)[1];
    gain.gain.value = 0;
    source.buffer = surfBuffer;
    source.loop = true;
    source.connect(lowpass).connect(gain).connect(master);
    source.onended = () => { source.disconnect(); lowpass.disconnect(); gain.disconnect(); };
    source.start(now, surfOffset);
    harborSurf = {context: audio, source, gain, lowpass, start:now, offset:surfOffset, next:now};
  }
  if (now < harborSurf.next) return;
  harborSurf.next = now + 0.12;
  const [volume, cutoff] = harborSurfMix(p.x, p.y, p.z);
  harborSurf.gain.gain.setTargetAtTime(volume, now, 0.35);
  harborSurf.lowpass.frequency.setTargetAtTime(cutoff, now, 0.32);
}

// Short, deterministic mono samples. Resonators, release noise and the
// first reflections are printed once, never synthesized per hit or voice.
const timbres = new Map();
function struckSample(id) {
  if (timbres.has(id)) return timbres.get(id);
  const rate = 24000,
    keys = id === "jack",
    len = keys || id === "last" ? 1.84 : id === "bellPlate" ? 1.25 : 0.83;
  const buf = audio.createBuffer(1, Math.floor(rate * len), rate),
    a = buf.getChannelData(0);
  let seed = 127;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;
  function mode(f, v, seconds, start = 0) {
    const u = Math.exp(-1 / (seconds * rate)),
      c = 2 * u * cos((2 * pi * f) / rate);
    let x = 0,
      y = v * sin((2 * pi * f) / rate);
    for (
      let i = Math.round(rate * start),
        end = min(a.length, i + Math.ceil(rate * seconds * 7));
      i < end;
      i++
    ) {
      a[i] += y;
      const z = c * y - u * u * x;
      x = y;
      y = z;
    }
  }
  function grit(start, dur, volume, k) {
    let x = 0,
      y = 0;
    for (let i = 0; i < rate * dur; i++) {
      x += (random() - x) * k;
      y += (x - y) * k * 0.21;
      a[Math.floor(start * rate) + i] +=
        (x - y) * volume * (1 - i / (rate * dur)) ** 3;
    }
  }
  if (["gasp", "groan", "last", "gurgle"].includes(id)) {
    // A rough glottal pulse train through three damped vocal resonances.
    const short = id === "gasp",
      last = id === "last",
      wet = id === "gurgle";
    const length = short ? 0.245 : last ? 1.43 : wet ? 0.45 : 0.68;
    let phase = 0,
      air = 0;
    const bands = (
      short
        ? [755, 1250, 2480]
        : last
          ? [530, 990, 2040]
          : wet
            ? [350, 1580, 2280]
            : [425, 790, 1960]
    ).map((f) => [2 * 0.968 * cos((2 * pi * f) / rate), 0, 0]);
    for (let i = 0; i < length * rate; i++) {
      const t = i / rate,
        u = t / length;
      const f =
        (short ? 182 : last ? 146 : wet ? 195 : 123) *
        (1 - 0.59 * u + 0.08 * sin(35 * t) + (wet ? 0.27 * sin(t * 92) : 0));
      phase += (f / rate) * (1 + random() * 0.048);
      air = 0.8 * air + 0.2 * random();
      const src = (phase >= 1 ? 1 : 0) + air * (0.24 + u * 0.44);
      phase %= 1;
      let v = 0;
      for (const band of bands) {
        const y = src + band[0] * band[1] - 0.937 * band[2];
        band[2] = band[1];
        band[1] = y;
        v += y;
      }
      a[i] =
        Math.tanh(v * 0.12) *
        min(1, t * 82) *
        (1 - u) ** 1.39 *
        (wet ? 0.55 + 0.45 * sin(t * 66) : 0.83 + 0.17 * sin(44 * t));
    }
  } else if (keys) {
    // Two slightly detuned eight-foot strings. The quill plucks at
    // one-eighth of the speaking length, suppressing every eighth partial.
    for (let h = 1; h <= 18; h++) {
      const v = (0.38 * sin((pi * h) / 8)) / h ** 0.87;
      const f = 220 * h * (1 + 0.000018 * h * h);
      mode(f, v, 0.54 / (1 + 0.24 * h));
      mode(f * 1.003, v * 0.54, 0.39 / (1 + 0.22 * h), 0.004);
    }
    grit(0, 0.026, 0.29, 0.85);
    mode(493, 0.064, 0.03);
    grit(0.52, 0.039, 0.043, 0.47);
    mode(141, 0.031, 0.034, 0.522);
  } else if (id === "silver") {
    for (let [t, k, g] of [
      [0, 1, 1],
      [0.039, 0.81, 0.65],
      [0.102, 1.14, 0.28],
    ]) {
      grit(t, 0.029, 0.68 * g, 0.73);
      for (const [f, v, d] of [
        [583, 0.14, 0.024],
        [1464, 0.25, 0.085],
        [2317, 0.17, 0.13],
        [3791, 0.11, 0.061],
        [5718, 0.065, 0.037],
      ])
        mode(f * k, v * g, d, t);
    }
    grit(0.073, 0.22, 0.46, 0.138);
  } else if (id === "bellPlate") {
    grit(0, 0.11, 0.63, 0.22);
    mode(77, 0.83, 0.047);
    mode(126, 0.36, 0.065);
    for (const [f, v, d] of [
      [172, 0.47, 0.34], [269, 0.34, 0.26], [343, 0.26, 0.34],
      [352, 0.17, 0.32], [513, 0.23, 0.11], [829, 0.12, 0.15],
      [1187, 0.071, 0.074], [1871, 0.054, 0.032],
    ]) mode(f, v, d, 0.014);
    for (const [t, v] of [[0.069, 0.32], [0.121, 0.21], [0.199, 0.11]]) {
      grit(t, 0.041, v, 0.5);
      mode(721 - 960 * t, v * 0.37, 0.028, t);
    }
  } else if (id === "iron") {
    grit(0, 0.084, 0.78, 0.85);
    for (const [f, v, d] of [
      [135, 0.36, 0.069],
      [385, 0.21, 0.057],
      [691, 0.18, 0.176],
      [1133, 0.12, 0.13],
      [1997, 0.13, 0.19],
      [3477, 0.079, 0.13],
      [4510, 0.052, 0.082],
    ])
      mode(f, v, d);
    grit(0.029, 0.17, 0.51, 0.32);
  } else if (id === "bone") {
    for (const [t, f, v] of [
      [0, 376, 1],
      [0.021, 620, 0.7],
      [0.063, 309, 0.61],
      [0.12, 815, 0.31],
    ]) {
      mode(f, 0.48 * v, 0.022, t);
      mode(f * 2.83, 0.24 * v, 0.013, t);
      grit(t, 0.061, v, 0.6);
    }
  } else {
    grit(0, 0.13, 1.47, 0.31);
    grit(0.041, 0.27, 1.32, 0.08);
    mode(79, 0.56, 0.091);
    mode(116, 0.38, 0.037);
    mode(212, 0.31, 0.033, 0.011);
  }
  let peak = 0.001;
  for (let i = 0; i < a.length; i++) {
    if (i > 1417) a[i] += 0.15 * a[i - 1417];
    if (i > 2357) a[i] += 0.105 * a[i - 2357];
    a[i] *= min(1, (a.length - i) / 1700);
    peak = max(peak, abs(a[i]));
  }
  for (let i = 0; i < a.length; i++) a[i] /= peak;
  timbres.set(id, buf);
  return buf;
}
function strikeSound(id, rate, level, delay = 0) {
  if (!audio || muted) return;
  const s = audio.createBufferSource(),
    g = audio.createGain();
  s.buffer = struckSample(id);
  s.playbackRate.value = rate;
  g.gain.value = id === "jack" ? level * musicGain : level;
  s.connect(g).connect(master);
  s.start(audio.currentTime + delay);
}
function quill(f, v) {
  strikeSound("jack", f / 220, v);
}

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
  o.connect(g).connect(master);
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
  let saved = JSON.parse(localStorage.getItem("astral-clock-v13"));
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
  if (labSession) return;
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
// Shared KayKit props. Decode only the pieces used by visited rooms.
const furnishing = new Map(),
  timber = 0x663827,
  glass = 0xcf7635,
  ossuary = 0x735e4e,
  ivy = 0x52654d;
const propPaint = new T.MeshLambertMaterial({
  vertexColors: true,
  flatShading: true,
});
// Tiny deterministic diffuse maps, shared by every prop: nearest texels up
// close, mipmaps at speed. Unlit texture detail survives the Canvas fallback.
const relicPaint = new Map(), relicGeometry = new Map();
const patinas = {
  iron: [[31, 31, 35], [68, 64, 67], [129, 95, 72]],
  oak: [[34, 24, 23], [84, 55, 39], [149, 103, 68]],
  glass: [[26, 35, 32], [58, 76, 63], [117, 129, 97]],
  amber: [[40, 27, 24], [83, 53, 38], [151, 110, 63]],
  rag: [[51, 40, 34], [105, 86, 66], [170, 144, 107]],
  bone: [[54, 46, 42], [126, 111, 92], [180, 161, 133]],
  cordial: [[53, 14, 25], [127, 35, 46], [180, 62, 72]],
  wax: [[45, 28, 29], [96, 48, 47], [152, 74, 61]],
  nick: [[148, 143, 162], [202, 195, 207], [228, 213, 203]],
  grime: [[88, 88, 88], [206, 206, 206], [255, 255, 255]],
};
function relicMaterial(kind) {
  if (relicPaint.has(kind)) return relicPaint.get(kind);
  const c = patinas[kind], n = 64, pixels = new Uint8Array(n * n * 4);
  const hash = (x, y) => ((Math.imul(x + 13, 374761393) ^ Math.imul(y + 17, 668265263)) >>> 5) & 255;
  for (let v = 0, i = 0; v < n; v++)
    for (let u = 0; u < n; u++, i += 4) {
      let t = (hash(u >> 2, v >> 2) / 255) * 0.38 + hash(u, v) / 255 * 0.29 + 0.20;
      const seam = (u + (v >> 4) + (hash(u >> 3, 0) >> 6)) % 11;
      if (kind === "oak" && seam <= 1) t *= seam ? 0.55 : 0.26;
      if (hash(u >> 2, v >> 1) > 226) t *= 0.62;
      if (kind !== "oak" && hash(u, v) > 246) t = 0.96;
      const lo = t < 0.5 ? 0 : 1, m = t * 2 - lo;
      for (let k = 0; k < 3; k++) pixels[i + k] = c[lo][k] * (1 - m) + c[lo + 1][k] * m;
      pixels[i + 3] = 255;
    }
  // DataTexture's first row is the bottom edge; Canvas samples the same way.
  const map = new T.DataTexture(pixels, n, n);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.NearestFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = map.needsUpdate = true;
  const mat = new T.MeshLambertMaterial({ map, flatShading: true });
  mat.userData.pixels = pixels;
  mat.userData.patina = true;
  mat.onBeforeCompile = radialFog;
  if (kind === "nick") {
    // A tiny cool highlight, never a point light or a fog bypass.
    mat.emissive.setHex(0x30293b);
  }
  relicPaint.set(kind, mat);
  return mat;
}
function relicPart(parent, geo, finish, x, y, z, w, h, d) {
  const a = new T.Mesh(geo, relicMaterial(finish));
  a.position.set(x, y, z);
  a.scale.set(w, h, d);
  parent.add(a);
  return a;
}
let diamondFinish;
function diamondPaint() {
  if (!diamondFinish) {
    diamondFinish = new T.MeshBasicMaterial({ vertexColors: true });
    diamondFinish.onBeforeCompile = radialFog;
  }
  return diamondFinish;
}
function cutDiamond() {
  if (relicGeometry.has("cutDiamond")) return relicGeometry.get("cutDiamond");
  const positions = [], shades = [], bytes = [], color = new T.Color();
  // Stagger the table and girdle cuts so the bright triangles break up as it
  // turns. The dark pavilion reflects a few bright wedges, not stone grain.
  const point = (r, y, i) => [r * cos(i * pi / 4), y, r * sin(i * pi / 4)];
  const bottom = [0, -0.61, 0], middle = [0, 0.49, 0];
  const crown = [0x93d4e5,0xc0e2ed,0x6799bb,0xa5dfeb,0xd9eef2,0x5886a9,0x4292ac,0x8ac5d8];
  const facets = [0x12304e,0x36739c,0x12283f,0x5ca7c5,0x153753,0x254967,0x91cfe2,0x21435e];
  function face(a, b, c, hex) {
    color.setHex(hex);
    for (const v of [a, b, c]) {
      positions.push(...v);
      shades.push(color.r, color.g, color.b);
      bytes.push(hex >> 16, (hex >> 8) & 255, hex & 255);
    }
  }
  for (let i = 0; i < 8; i++) {
    const p0 = point(0.54, 0.14, i), p1 = point(0.54, 0.14, i + 1);
    const t0 = point(0.295, 0.49, i + 0.5), t1 = point(0.295, 0.49, i + 1.5);
    const split = point(0.24, -0.27, i + 0.5);
    face(middle, t1, t0, i < 4 ? 0xbadbe7 : 0x9dc9de);
    face(p0, t0, p1, crown[i]);
    face(p1, t0, t1, facets[(i + 1) % 8]);
    face(p0, p1, split, facets[i]);
    face(p0, split, bottom, facets[(i + 3) % 8]);
    face(split, p1, bottom, facets[(i + 2) % 8]);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(shades, 3));
  geo.userData.rgb = Uint8Array.from(bytes);
  geo.computeVertexNormals();
  relicGeometry.set("cutDiamond", geo);
  return geo;
}
function wornShield(a) {
  if (!relicGeometry.has("shield")) {
    const shape = new T.Shape();
    shape.moveTo(-0.49, 0.61);
    for (const [x, y] of [[-0.45,0.89], [0.48,0.93], [0.5,0.64], [0.37,0.55],
      [0.48,0.50], [0.3,0.21], [-0.03,0.02], [-0.33,0.24]])
      shape.lineTo(x, y);
    shape.closePath();
    const geo = new T.ExtrudeGeometry(shape, { depth: 0.075, bevelEnabled: false });
    grainUV(geo, geo.attributes.position.array, 1);
    relicGeometry.set("shield", geo);
  }
  const geo = relicGeometry.get("shield"), board = group(a);
  board.rotation.set(-0.15, 0.06, 0.19);
  relicPart(board, geo, "iron", 0, 0, 0, 1, 1, 1);
  relicPart(board, geo, "oak", 0, 0.105, 0.067, 0.84, 0.84, 0.61);
  for (const [x, y] of [[-0.37,0.80], [0.37,0.84], [-0.28,0.40], [0.04,0.17]])
    relicPart(board, round, "iron", x, y, 0.12, 0.09, 0.09, 0.06);
  relicPart(board, cube, "wax", -0.015, 0.56, 0.115, 0.075, 0.47, 0.014).rotation.z = 0.35;
  relicPart(board, cube, "wax", -0.044, 0.62, 0.116, 0.30, 0.072, 0.014).rotation.z = -0.17;
  const sword = group(a, 0.25, 0.68, 0.18);
  sword.rotation.z = -0.69;
  relicPart(sword, gem, "iron", 0, 0.21, 0, 0.19, 0.62, 0.11);
  relicPart(sword, cube, "iron", 0, -0.04, 0, 0.38, 0.065, 0.104);
  relicPart(sword, tube, "rag", 0, -0.17, 0, 0.094, 0.25, 0.094);
}
function stopperedBottle(a, finish) {
  if (!relicGeometry.has("bottle")) {
    const profile = [[0,0],[.118,0],[.153,.035],[.157,.365],[.129,.445],[.051,.502],
      [.049,.622],[.065,.628],[.065,.672],[.044,.673],[0,.673]];
    relicGeometry.set("bottle", new T.LatheGeometry(profile.map(([x,y]) => new T.Vector2(x,y)), 7));
  }
  relicPart(a, relicGeometry.get("bottle"), finish, 0, 0, 0, 1, 1, 1);
  relicPart(a, tube, "rag", 0, 0.67, 0, 0.095, 0.104, 0.095);
  relicPart(a, cube, "wax", 0.011, 0.49, 0.058, 0.075, 0.16, 0.027).rotation.z = -0.24;
}
// The old upright barrel / crate / bottle stack still read like a toy.
// This is a gutted cask on its side: bent iron and the ragged, hollow oak
// shell are the silhouette. No whole packing case or glass remains.
let wreckShell,wreckBands;
function cooperWreckShell(){
  if(wreckShell)return wreckShell;
  const xyz=[],uv=[];
  const point=(a,z,r)=>[sin(a)*r,cos(a)*r,z];
  const quad=(a,b,c,d)=>{
    xyz.push(...a,...b,...c,...a,...c,...d);
    uv.push(0,0,0,1,1,1,0,0,1,1,1,0);
  };
  for(let i=0;i<10;i++){
    const th=.86+i*.458;
    const jag=.17*sin(i*10.4),split=i===0||i===9?.25:0;
    const z=[-.80+.046*sin(i*5.7),-.29,.25,.72+jag-split];
    const radius=[.44,.55,.57,.45];
    const out=[],back=[];
    for(let j=0;j<4;j++){
      const left=th-.207+.023*sin(i*4.4+j),right=th+.207;
      out.push([point(left,z[j],radius[j]),point(right,z[j]+(j===3?.083*sin(i+4):0),radius[j]+.015)]);
      back.push([point(left,z[j],radius[j]-.079),point(right,z[j]+(j===3?.083*sin(i+4):0),radius[j]-.064)]);
    }
    for(let j=0;j<3;j++){
      const [a,b]=out[j], [c,d]=out[j+1], [e,f]=back[j], [g,h]=back[j+1];
      quad(a,c,d,b);quad(e,f,h,g);
      quad(a,e,g,c);quad(b,d,h,f);
    }
    quad(out[0][0],out[0][1],back[0][1],back[0][0]);
    quad(out[3][0],back[3][0],back[3][1],out[3][1]);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  return wreckShell=geo;
}
function cooperWreck(a){
  a.name="Splintered cooper’s wreck";
  const c=group(a,.23,.55,-.13);
  c.rotation.set(-.12,-.53,.21);
  belfryPart(c,cooperWreckShell(),"cooper",0,0,0);
  if(!wreckBands)
    wreckBands=new T.LatheGeometry([[.509,-.048],[.579,-.048],[.58,.052],[.511,.052],[.509,-.048]]
      .map(([r,y])=>new T.Vector2(r,y)),10,0,pi*1.52).rotateX(pi/2);
  for(const z of [-.42,.35]){
    const band=belfryPart(c,wreckBands,"oldCut",0,0,z,1.04,1.02,1);
    band.rotation.z=z<0?.91:1.04;band.rotation.x=z<0?.14:-.09;
    for(const s of [-1,1])
      belfryPart(c,gem,"forge",s*.46,-.27,z,.081,.088,.079);
  }
  // The shattered lid and two packing slats lie flat in the dust.
  for(let i=0;i<4;i++){
    const x=-.77+i*.12;
    const slat=belfryPart(a,cube,i%2?"grain":"cooper",x,.075+i*.022,.27+i*.074,
      .115,.083,.50+.32*sin(i*2.7+.7));
    slat.rotation.set(.05,.37+i*.08,.14*sin(i*8));
  }
  const cross=belfryPart(a,cube,"cooper",-.64,.106,-.31,.153,.102,.91);
  cross.rotation.set(.12,-1.05,.17);
  for(const x of [-.87,-.47])
    belfryPart(a,gem,"forge",x,.165,-.42+(x+.87)*.61,.062,.047,.061);
  const tang=belfryPart(a,cube,"oldCut",-.81,.081,.69,.38,.047,.091);
  tang.rotation.y=.57;
}
function brokenFreight(a){
  a.name="Collapsed freight";
  const pallet=group(a,0,.03,.04);
  pallet.rotation.y=-.19;
  // Warped floor fragments and one surviving corner, not a reskinned stack.
  for(let i=0;i<5;i++){
    const board=belfryPart(pallet,cube,i%2?"grain":"cooper",(i-2)*.253,.083,.045*sin(i*3),
      .228,.119,1.14+.26*sin(i*4.8));
    board.rotation.set(.057*sin(i*4.2),.079*sin(i*8),.079*cos(i*7.9));
  }
  for(const z of [-.50,.50]){
    belfryPart(pallet,cube,"cooper",0,.032,z,1.28,.098,.17);
    for(const x of [-.37,.37])belfryPart(pallet,gem,"oldCut",x,.154,z,.054,.041,.046);
  }
  const corner=group(pallet,-.38,0,-.42);
  corner.rotation.z=.19;
  for(let i=0;i<3;i++){
    const y=.20+i*.19;
    const slat=belfryPart(corner,cube,i===1?"grain":"cooper",.27-i*.075,y,0,.89-i*.24,.165,.099);
    slat.rotation.z=.021+i*.115;
  }
  belfryPart(corner,cube,"forge",-.14,.42,-.061,.093,.65,.16);
  for(const y of [.23,.50,.66])belfryPart(corner,gem,"oldCut",-.13,y,.039,.061,.061,.046);
  const plank=belfryPart(a,cube,"cooper",.35,.20,.63,.24,.135,1.04);
  plank.rotation.set(.19,.68,-.20);
  belfryPart(a,cube,"oldCut",.62,.068,-.42,.34,.052,.086).rotation.y=-.43;
}
function prop(name, x, y, z, size = 1, angle = 0, parent = stat) {
  if(name==="barrel_small_stack" || name==="box_stacked") {
    const a=group(parent,x,y,z);
    a.scale.setScalar(size);
    a.rotation.y=angle;
    if(name==="barrel_small_stack")cooperWreck(a);
    else brokenFreight(a);
    return a;
  }
  if (name === "sword_shield_broken" || name.startsWith("bottle_")) {
    const a = group(parent, x, y, z);
    a.scale.setScalar(size);
    a.rotation.y = angle;
    if (name === "sword_shield_broken") wornShield(a);
    else stopperedBottle(a, name.includes("green") ? "glass" : "amber");
    return a;
  }
  if (!propPaint.map) {
    const grime = relicMaterial("grime");
    propPaint.map = grime.map;
    propPaint.userData = { ...grime.userData, pigment: true };
  }
  let geometry = furnishing.get(name);
  if (!geometry) {
    const [pos, color, faces] = props[name],
      v = unpack(pos),
      raw = unpack(color, Uint8Array);
    let tint = new Float32Array(raw.length),
      c = new T.Color();
    for (let i = 0; i < raw.length; i += 3) {
      const gray = 0.25 * raw[i] + 0.55 * raw[i + 1] + 0.20 * raw[i + 2];
      const wood = name.startsWith("barrel") || name.startsWith("keg") || name.startsWith("chest");
      raw[i] = (wood ? 0.74 : 0.84) * (gray * 0.49 + raw[i] * 0.51);
      raw[i + 1] = (wood ? 0.69 : 0.76) * (gray * 0.62 + raw[i + 1] * 0.38);
      raw[i + 2] = (wood ? 0.62 : 0.74) * (gray * 0.53 + raw[i + 2] * 0.47);
      c.setRGB(
        raw[i] / 255,
        raw[i + 1] / 255,
        raw[i + 2] / 255,
        T.SRGBColorSpace,
      ).toArray(tint, i);
    }
    geometry = new T.BufferGeometry();
    geometry.setIndex(new T.BufferAttribute(unpack(faces, Uint16Array), 1));
    geometry.setAttribute(
      "position",
      new T.BufferAttribute(
        Float32Array.from(v, (x) => x / 4096),
        3,
      ),
    );
    geometry.setAttribute("color", new T.BufferAttribute(tint, 3));
    grainUV(geometry, geometry.attributes.position.array, 1.23);
    geometry.userData.rgb = raw;
    geometry.computeVertexNormals();
    furnishing.set(name, geometry);
  }
  let a = new T.Mesh(geometry, propPaint);
  a.position.set(x, y, z);
  a.scale.setScalar(size);
  a.rotation.y = angle;
  parent.add(a);
  return a;
}
const debtors = ["Sir Cask", "Old Maren", "Wick"];
const lastWords = [
  "Sir Cask scratched a tally into his cup. Thirteen descents. Twelve returns.",
  "Old Maren’s last order was a round for the drowned. The cups came back dry.",
  "Wick stuffed the bell with his coat. It rang all the same.",
];
let landings = [],
  tabs = 0,
  places = [],
  motion = [],
  fixtures = [],
  whisper = 0;
function countTabs() {
  return (tabs & 1) + ((tabs >> 1) & 1) + ((tabs >> 2) & 1);
}
function place(x, y, z, r, words) {
  places.push({ x, y, z, r, words, seen: false });
}
function story(words) {
  $("memory").textContent = words;
  whisper = 4.8;
}
function remember(dt) {
  whisper -= dt;
  for (const spot of places) {
    if (spot.seen || abs(spot.y - p.y) > 1.7 || gap(spot) > spot.r) continue;
    spot.seen = true;
    story(spot.words);
  }
}
function candles(x, y, z, size = 0.62) {
  prop("candle_triple", x, y, z, size);
  for (let i = -1; i <= 1; i++)
    mesh(
      stat,
      gem,
      0xffbc53,
      x + i * 0.124 * size,
      y + (0.89 - abs(i) * 0.12) * size,
      z,
      0.08 * size,
      0.25 * size,
      0.089 * size,
      false,
    );
}
// Key, backlight, air, reflected light. The carried flame stays warm.
const dusk = [
  [0xffc28a, 0xff682f, 0x331c19, 0xec9375],
  [0xe3c1a0, 0xff812a, 0x291e24, 0xab9cb6],
  [0xb7afc3, 0xc3a88a, 0x282132, 0xa29aaf],
  [0xc0b9cc, 0xca9964, 0x31252e, 0x9e99ac],
  [0xb2bf80, 0xe3f973, 0x262b17, 0x9ca570],
  [0xffac69, 0xff4b1f, 0x411e12, 0xda8058],
  [0xfc8b84, 0xff3026, 0x3c1419, 0xc65866],
  [0xdfc2ad, 0xbda2b7, 0x26161f, 0xa999a6],
  [0xf8c590, 0x62dae1, 0x2d1f24, 0xbd907c],
  [0x9ea8ee, 0x54f3ff, 0x151938, 0x768ad6],
  [0xd6bddf, 0xffcf61, 0x2b2034, 0xba9aa8],
  [0x78bda4, 0x6fffba, 0x112f28, 0x83a59c],
  [0xf9996a, 0xff481c, 0x421715, 0xd4664f],
  [0xffd798, 0xff9827, 0x42241b, 0xffb681],
];
const horizons = [
  city,
  crest,
  falls,
  city,
  falls,
  dial,
  crest,
  falls,
  dial,
  dial,
  city,
  falls,
  city,
  city,
];
let lantern = false,
  rekindled = false,
  wicks = [],
  haloMap;
function haze(x, y, z, color, size, owner) {
  if (!renderer.isWebGLRenderer) return;
  if (!haloMap) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d"),
      grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (let [r, a] of [
      [0, 1],
      [0.12, 0.52],
      [0.36, 0.18],
      [0.72, 0.038],
      [1, 0],
    ])
      grad.addColorStop(r, "rgba(255,255,255," + a + ")");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    haloMap = new T.CanvasTexture(c);
  }
  const m = new T.SpriteMaterial({
    map: haloMap,
    color,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    fog: false,
  });
  const light = new T.Sprite(m);
  light.position.set(x, y, z);
  world.add(light);
  motion.push((t) => {
    const d = hypot(p.z - z, p.x - x, p.y + 0.9 - y);
    light.visible = d < 15 && (!owner || owner.parent !== null);
    if (!light.visible) return;
    m.opacity =
      Math.exp(-((max(0, d - 2.5) * scene.fog.density) ** 2)) *
      max(0, 1 - d / 15) * (0.58 + 0.06 * sin(t * 9 + x));
    light.scale.setScalar(size * (1 + 0.043 * sin(t * 12 + z)));
  });
}
function illumination(n) {
  const [key, back, air, fill] = dusk[n];
  sun.color.setHex(key);
  sun.intensity = n === 0 ? 1.69 : 1.41;
  vaultLight.color.setHex(fill);
  vaultLight.intensity = 0.93;
  rim.color.setHex(back);
  rim.intensity = 2.16;
  scene.fog.color.setHex(air);
  torch.color.setHex(n===3?0xffab68:0xffa456);
  if (n === 9) {
    sun.color.setHex(0xb9c5c7);
    sun.intensity=1.19;
    vaultLight.color.setHex(0xb0b9b8);
    rim.color.setHex(0xa6bab8);
    rim.intensity=1.2;
    scene.fog.color.setHex(0xa4afb1);
    for(const side of [-1,1])haze(side*1.85,1.75,door.position.z,0xe68b48,2.1);
    levelLantern();
    return;
  }
  if(n===12){
    sun.color.setHex(0xc0ad83);sun.intensity=1.30;
    vaultLight.color.setHex(0xb29b78);vaultLight.groundColor.setHex(0x39402f);
    vaultLight.intensity=.96;rim.color.setHex(0x92ad8f);rim.intensity=1.42;
    haze(door.position.x-1.6,door.position.y+2,door.position.z,0xe68b48,2.4);
    levelLantern();
    return;
  }
  if(n===11){
    sun.color.setHex(0xc5cbbc);sun.intensity=1.23;
    vaultLight.color.setHex(0x9ba78a);vaultLight.intensity=.93;
    rim.color.setHex(0x93af9e);rim.intensity=1.29;
    haze(door.position.x-1.6,door.position.y+2,door.position.z,0xe68b48,2.2);
    levelLantern();
    return;
  }
  const far = extent.minZ - 1.9;
  const size = [3, 6, 9].includes(n) ? 18 : 14;
  if(n===3 && belfryHall)
    for(const s of [-1,1]){
      if(!belfryHall.basin)belfryPart(stat,cube,"granite",s*(goal.w*.5+.35),3.03,goal.z,.91,6.09,goal.d);
      belfryPart(stat,cube,"granite",s*4.83,3.15,goal.z-goal.d*.5-.48,9.52,6.33,.82);
    }
  if(n!==10 && !belfryHall?.basin)box(stat, horizons[n], 0, size * 0.38, far + 0.36, size, size, 0.09);
  for (let side of [-1, 1]) {
    if(n!==10)box(stat, crest, side * (size / 2 + 0.92), 4, far + 0.59, 1.65, 7, 0.14);
    haze(side * 2, 1.75, door.position.z, 0xff7c23, 4);
  }
  if (n === 9 || n === 8 || n === 5) {
    const hands = group(world, 0, size * 0.38, far + 0.58);
    box(hands, brass, 0, size * 0.19, 0, 0.21, size * 0.39, 0.18);
    box(hands, 0xffdb77, size * 0.12, 0, 0, size * 0.26, 0.16, 0.22, false);
    motion.push((t) => (hands.rotation.z = (-Math.floor(t * 2) * pi) / 60));
  }
  if (!n || n === 13) return;
  // Keep every combat decal below the telegraphs at y=.052.
  if (n === 6) {
    box(stat, carpet, 0, 0.011, goal.z, 6, 0.02, 16);
    for (let s of [-1, 1])
      box(stat, brass, s * 3.1, 0.012, goal.z, 0.14, 0.02, goal.d);
  }
  // The old arena's rugs were authored at y=0, above the lowered
  // Carillon floor. No suspended rugs or braziers in that room.
  // The city's seal marks the route of the procession.
  if (accounts[n] && !needleMouth)
    for (let q of platforms) {
      if (q.annex && q.save)
        box(
          stat,
          n === 5 ? inlay : carpet,
          q.x,
          q.y + 0.01,
          q.z,
          3.25,
          0.018,
          3.25,
        );
    }

  const room = platforms.filter((q) => q.annex);
  if (room.length && !needleMouth) {
    // A vista on the side of the stair the player faces on approach.
    for (let s of [-1, 1]) {
      const z = room[Math.floor(room.length * (s < 0 ? 0.36 : 0.68))].z;
      box(
        stat,
        n === 10 ? crest : horizons[n],
        (reliquaryWing ? s*11.05 : rimX(s)) + s * .54,
        5.1,
        z,
        13,
        13,
        0.1,
      ).rotation.y = (-s * pi) / 2;
      for (let k of [-1, 1])
        cyl(stat, brass, rimX(s) + s * 0.36, 5, z + k * 6.57, 0.45, 14);
    }
  }
  levelLantern();
}
function levelLantern() {
  const wick = platforms.find((q) => q.ch === "h") || platforms[0];
  pickup(wick, "lantern", wick.x > 0 ? -0.99 : 0.99, 0.74);
  const item = loot.at(-1);
  item.a.clear();
  lanternModel(item.a, 1.58);
  haze(item.a.position.x, wick.y + 1, item.a.position.z, 0xffac30, 3.8, item.a);
}
function lanternModel(a, scale) {
  a.scale.setScalar(scale);
  cyl(a, 0xffce68, 0, 0, 0, 0.265, 0.36, 0.265, false);
  for (let i of [-1, 1]) {
    cyl(a, brass, 0, i * 0.197, 0, 0.355, 0.072);
    for (let j of [-1, 1]) cyl(a, ink, i * 0.105, 0, j * 0.105, 0.036, 0.39);
  }
  tip(a, brass, 0, 0.31, 0, 0.39, 0.2);
  mesh(a, hoop, brass, 0, 0.45, 0, 0.19, 0.225, 0.1);
  batch(a);
}
function firelight() {
  beltLight.visible = lantern;
  torch.position.set(p.x - 0.86, p.y + 2.18, p.z + 1.04);
  torch.distance = lantern ? 9.5 : 6.8;
  torch.intensity =
    (level === 1 && pour === 1 ? 4.5 : 8.5) +
    (lantern ? 7.5 : 0) +
    sin(time * 17) * 0.56 +
    sin(time * 9) * 0.81;
  if(jungle?.rain.realm.active){
    torch.color.setHex(0xffdf99);torch.intensity*=1.68;
  }else if(jungle){
    torch.color.setHex(0xff892e);
    torch.intensity*=.82;
  }
  // Share one local light across candle banks. Blend nearby flames so
  // crossing the centre of a symmetrical landing doesn't flip the shadows.
  let weight = 0,
    x = 0,
    y = 0,
    z = 0,
    power = 0,
    radius = 0;
  glow.color.setRGB(0, 0, 0);
  for (let w of wicks) {
    const d = (p.x - w.x) ** 2 + (p.z - w.z) ** 2 + (p.y + 1.6 - w.y) ** 2;
    if (d >= w.r * w.r) continue;
    const k = (1 - d / (w.r * w.r)) ** 2 / (2 + d);
    weight += k;
    x += w.x * k;
    y += w.y * k;
    z += w.z * k;
    power += w.strength * k;
    radius += w.r * k;
    glow.color.r += k * w.tint.r;
    glow.color.g += k * w.tint.g;
    glow.color.b += k * w.tint.b;
  }
  const k = clamp(1 - gap(door.position) / 12, 0, 1) ** 2;
  weight += k;
  x += door.position.x * k;
  y += (door.position.y + 2) * k;
  z += (door.position.z + 1) * k;
  glow.color.r += k;
  glow.color.g += 0.15 * k;
  glow.color.b += 0.016 * k;
  if (weight === 0) {
    glow.intensity = 0;
    return;
  }
  glow.position.set(x / weight, y / weight, z / weight);
  glow.color.multiplyScalar(1 / weight);
  glow.distance = (radius + 11 * k) / weight;
  glow.intensity =
    ((power + 32 * k) / weight) *
    (0.94 + 0.08 * sin(time * 9) + 0.06 * sin(time * 17)) *
    min(1, weight * 52);
}
function lightPool(x, y, z, c, strength, r, halo=true) {
  wicks.push({ x, y, z, tint: new T.Color(c), strength, r });
  if(halo)haze(x, y, z, c, min(2.85, r * 0.42));
}
function blaze(x, y, z, w) {
  const flame = group(world, x, y, z);
  for (let j = 0; j < 9; j++) {
    let a = mesh(
      flame,
      gem,
      j % 2 ? 0xff510b : 0xffbd53,
      w * (j - 4) * 0.1,
      0.24,
      0.14 * cos(j * 4),
      w * 0.26,
      1,
      0.29,
      false,
    );
    a.rotation.z = 0.27 * sin(j);
  }
  motion.push((t) =>
    flame.children.forEach((v, i) => {
      v.scale.y =
        w * (0.54 + 0.19 * sin(9 * t + i * 2) + 0.16 * cos(17 * t - i));
      v.position.y = v.scale.y * 0.38;
    }),
  );
}
function pane(x, y, z, w, h, angle = 0) {
  const a = group(stat, x, y, z);
  a.rotation.y = angle;
  box(a, glass, 0, h / 2, 0, w, h, 0.09);
  for (let s of [-1, 1]) {
    box(a, ink, (s * w) / 2, h / 2, 0.06, 0.15, h + 0.24, 0.22);
    box(a, ink, 0, (h * (s + 1)) / 2, 0.06, w, 0.14, 0.22);
  }
}
function keepClear(x, z, w, d, top) {
  fixtures.push({ x, z, w, d, top, y: top });
}
function footPier(x, z, top) {
  const a = prop("pillar_decorated", x, -0.75, z, 1.04);
  a.scale.y = (top + 0.75) / 4;
  box(stat, 0x514c4c, x, top - 0.065, z, 1.38, 0.13, 1.38);
  box(stat, 0xc7995a, x, top - 0.14, z, 1.41, 0.054, 1.41, false);
  keepClear(x, z, 1.38, 1.38, top);
  fixtures.at(-1).pier = true;
}
// Two small vertical detours off the existing cats-and-gate axis. Both are
// optional; their decks join the same navigation and collision as the hall.
function tavernWatch() {
  const decks = [
    platform(-11.72, 3.42, -7.08, 3.38, 2.62, "wood"),
    platform(-11.97, 4.16, -4.46, 3.5, 2.62, "wood"),
    platform(-12.15, 4.95, -0.80, 3.9, 4.7, "wood"),
  ];
  decks.forEach((q, i) => {
    q.hubRoom = i === 2 ? "The Night Watch" : "Watch stair " + (i + 1);
    // Outer wall only. A low open rail looks down on the cats without
    // putting a tall slab between the third-person camera and the room.
    const maxX = q.x + q.w / 2, minX = q.x - q.w / 2;
    box(stat, 0x343032, minX + .1, q.y + 1.24, q.z, .34, 2.48, q.d - .02);
    box(stat, oak, maxX - .11, q.y + .66, q.z, .15, .12, q.d - .035);
    keepClear(minX + .1, q.z, .34, q.d - .02, q.y + 2.49);
    keepClear(maxX - .11, q.z, .15, q.d - .035, q.y + .74);
    for (const dz of [-q.d / 2 + .24, q.d / 2 - .24])
      cyl(stat, brass, maxX - .11, q.y + .32, q.z + dz, .10, .65);
    if (i === 2) {
      pane(minX + .35, q.y + .13, q.z, 3.72, 2.85, pi / 2);
      prop("chair", q.x - .56, q.y, q.z + 1.42, .69, -pi / 2);
      prop("sword_shield_broken", q.x - 1.28, q.y + .29, q.z - .64, .79, pi / 2);
      candles(q.x - .78, q.y, q.z - 1.64, .64);
      lightPool(q.x - .49, q.y + 1.25, q.z - 1.07, 0xc6acd3, 9.2, 6.3);
      place(q.x, q.y, q.z, 1.48,
        "The Night Watch · From here the Faceless count the ones who come back, not the ones who go.");
    }
  });
}
function tavernThreshold() {
  // Put the tallest object at the end of the sightline. Side piers and
  // candle ledges frame it, but never cut across the rug or the cats.
  const tall = arch(stat, 0, -.2, -13.1, 3.27, 4.72);
  for (const side of [-1, 1]) {
    const x = side * 2.94;
    prop("pillar_decorated", x, -.01, -12.64, .92);
    box(tall, oak, side * 3.55, 2.7, -.1, .31, 5.38, .56);
    prop("banner_patternA_red", side * 4.37, 3.12, -13.22, .76, side * .17);
    candles(side * 2.36, .51, -12.59, .66);
    lightPool(side * 2.71, 2.3, -11.34, 0xeaa76a, 10.3, 5.2);
  }
  mesh(stat, hoop, brass, 0, 5.9, -12.73, 1.76, 1.76, 1.05);
  mesh(stat, gem, glass, 0, 5.9, -12.68, .69, 1.28, .13);
}

// The cooper's little guild stamp repeats on the hall pier and the arch.
// Copper and end grain are shared with the rest of the tavern.
function cooperCrest(parent,x,y,z,w=1) {
  const panel=group(parent,x,y,z);
  panel.scale.setScalar(w);
  relicPart(panel,cube,"oak",0,0,0,.98,1.22,.11);
  for (const s of [-1,1]) {
    box(panel,0x514139,s*.467,0,.020,.071,1.20,.12);
    box(panel,0x7d604e,0,s*.543,.037,.97,.075,.09);
  }
  // An embossed cask, not a portal glyph or a floating objective marker.
  const body=relicPart(panel,tube,"oak",0,-.018,.115,.60,.622,.207);
  body.rotation.z=.12;
  for (const s of [-1,1]) {
    const hoop=cyl(panel,brass,s*.023,s*.184,.143,.657,.055,.254);
    hoop.rotation.z=.12;
    box(panel,0x8e6d52,s*.131,s*.016,.230,.025,.354,.023).rotation.z=.12;
  }
  mesh(panel,gem,0x9f7756,0,-.033,.248,.082,.084,.033);
  return panel;
}
function cooperApproach(mouth,nook) {
  const path=[
    [2.17,.54,1.015],[4.44,1.37,.82],[5.29,2.52,.77],[6.97,2.51,.76],
    [8.61,2.46,.78],[10.22,1.94,.76],[11.34,1.78,.76],
  ];
  for (const [i,[x,z,size]] of path.entries()) {
    // All route marks sit a hair above their own boards and never bridge
    // a stair seam; the direction reads underfoot instead of as HUD text.
    const inset=group(stat,x,.023,z);
    const [nx,nz]=path[i+1]??[13.15,1.78];
    inset.rotation.y=-Math.atan2(nz-z,nx-x);
    box(inset,0x392c25,0,-.006,0,.99*size,.019,.78*size);
    for(const s of [-1,1]){
      const arm=box(inset,0x9e7858,-.028*size,.01,s*.158*size,.442*size,.016,.051*size);
      arm.rotation.y=s*.78;
      box(inset,0x654b3e,-.325*size,.012,s*.236*size,.114*size,.015,.082*size);
    }
    mesh(inset,gem,0xa5825f,.162*size,.015,0,.153*size,.034,.141*size);
  }
  const pier=group(stat,9.40,1.34,3.69);
  pier.rotation.y=-1.59;
  box(pier,oak,0,.34,-.065,.169,.68,.179);
  box(pier,0x6a5347,0,.70,-.064,1.07,.124,.171);
  cooperCrest(pier,0,.78,.014,.88);
  cooperCrest(mouth,0,3.26,.347,.77);
  // Slender outer jambs and bracketed lanterns, outside the existing
  // stair width. Same clear opening and exact latch position as before.
  for(const s of [-1,1]) {
    box(mouth,oak,s*1.76,1.134,.292,.289,2.25,.25);
    for(const y of [.35,1.81,2.28])
      box(mouth,0x744d36,s*1.76,y,.421,.317,.113,.091);
    const lampSocket=group(mouth,s*1.86,1.78,.46);
    box(lampSocket,0x383036,0,-.010,-.041,.16,.34,.15);
    box(lampSocket,0x795133,0,.028,.137,.11,.08,.28);
    cyl(lampSocket,0x51423a,0,.081,.235,.181,.074);
    cyl(lampSocket,0x51423a,0,.468,.235,.187,.072);
    for(const t of [-1,1])box(lampSocket,0x45403b,t*.076,.263,.235,.024,.369,.025);
    mesh(lampSocket,gem,0xffa050,0,.259,.234,.106,.27,.112,false);
    tip(lampSocket,0x8e674b,0,.535,.235,.201,.105,.211);
  }
  for(const s of [-1,1])
    box(stat,0x8b684e,nook.x-.56,nook.y+.018,nook.z+s*.50,1.34,.022,.062);
}

function tavernWings(home) {
  const loft = platform(-10.2, 2.7, -10.6, 4.2, 4.8, "wood");
  loft.hubRoom = "Ledger Loft";
  box(stat, 0x343032, -10.2, 4.23, -12.86, 4.18, 3.06, 0.27);
  pane(-10.2, 3.12, -12.64, 2.68, 2.53);
  prop("shelf_large", -11.58, 3.35, -11.47, 0.82, pi / 2);
  prop("shelf_large", -11.58, 4.0, -11.47, 0.82, pi / 2);
  prop("chest_gold", -9.98, 2.7, -12.0, 0.76);
  prop("chair", -11.2, 2.7, -10.47, 0.68, pi / 2);
  prop("bottle_C_brown", -11.43, 3.78, -11.52, 0.55);
  candles(-10.9, 3.6, -12.51, 0.65);
  lightPool(-10.95, 4.14, -11.74, 0xef9f66, 12, 6);
  keepClear(-9.98, -12.0, 1.15, 0.75, 3.54);
  keepClear(-10.2, -12.86, 4.18, 0.27, 5.76);
  for (const x of [-11.9, -10.8, -9.7, -8.6])
    cyl(stat, ink, x, 3.02, -8.28, 0.105, 0.65);
  box(stat, oak, -10.2, 3.34, -8.28, 4.04, 0.105, 0.14);
  if (!home) {
    pickup(loft, "coin", .65, .25);
    pickup(loft, "coin", 0, -.48);
    place(loft.x, loft.y, loft.z, 1.42,
      "The Ledger Loft · Three mugs are paid for. A fourth entry reads: one wall, fresh mortar.");
  }

  const steps = [
    platform(13.15, -0.44, 1.78, 2.3, 3.35, "wood"),
    platform(15.25, -0.9, 1.78, 1.9, 3.35, "wood"),
  ];
  steps.forEach((q, i) => {
    q.hubRoom = "Cooper’s stair " + (i + 1);
    // End-grain strips fit entirely inside their own treads.
    box(stat, brass, q.x - q.w / 2 + 0.09, q.y + 0.011, q.z, 0.13, 0.018, q.d - 0.15);
    for (const side of [-1, 1])
      box(stat, oak, q.x, q.y + 0.17, q.z + side * (q.d / 2 - 0.09), q.w - 0.03, 0.24, 0.13);
  });
  const nook = platform(18.9, -1.38, 1.78, 5.4, 5.86, "wood");
  nook.hubRoom = "Cooper’s Wake";
  const mouth = arch(stat, 11.88, 0, 1.78, 1.73, 2.45);
  mouth.rotation.y = -pi / 2;
  if (!home) cooperApproach(mouth,nook);
  for (const side of [-1, 1]) {
    const z = nook.z + side * 2.77;
    box(stat, 0x343032, nook.x, nook.y + 0.54, z, 5.34, 1.08, 0.25);
    box(stat, oak, nook.x, nook.y + 1.13, z, 5.36, 0.11, 0.34);
    keepClear(nook.x, z, 5.34, 0.25, nook.y + 1.2);
  }
  box(stat, 0x343032, 21.49, nook.y + 1.7, nook.z, 0.32, 3.4, 5.77);
  keepClear(21.49, nook.z, .32, 5.77, nook.y + 3.4);
  // A reused wheel hoop is the rim of a man-sized barrel, not a portal.
  const barrel = group(stat, 20.65, nook.y + 1.58, nook.z + 0.12);
  barrel.rotation.y = -1.02;
  for (let i = 0; i < 13; i++) {
    const a = i * 2 * pi / 13;
    box(barrel, i % 2 ? boards : oak, sin(a) * 1.48, cos(a) * 1.48,
      -0.1, 0.74, 0.27, 1.22).rotation.z = -a;
  }
  mesh(barrel, hoop, brass, 0, 0, 0.47, 3.42, 3.42, 1.15);
  mesh(barrel, hoop, ink, 0, 0, 0.51, 2.94, 2.94, 0.85);
  cyl(barrel, timber, 0, 0, -0.58, 2.76, 0.12).rotation.x = pi / 2;
  box(barrel, brass, .57, -.31, .29, .41, .105, .13);
  if (!home) {
    box(barrel, 0x856451, .57,-.31,.376,.43,.117,.076);
    for (const i of [-1,1])ball(barrel,0xb49269,.57+i*.159,-.31,.418,.061,.061,.046);
  }
  prop("chair", 18.1, nook.y, 3.61, 0.82, -pi / 2);
  prop("keg_decorated", 19.25, nook.y, -0.24, 0.62, -0.26);
  candles(18.71, nook.y, -0.55, 0.95);
  candles(20.37, nook.y, 3.9, 0.7);
  lightPool(18.97, nook.y + 1.1, 2.58, 0xe9a062, 13, 6);
  lightPool(12.54, 1.32, 1.78, home ? 0xb9a997 : 0xe4a772, home ? 8 : 10.1, 4.6);
  keepClear(20.75, nook.z, .92, 3.2, nook.y + 3.35);
  if(!home)place(18.65,nook.y,nook.z,1.65,
    "Casual · The cask leads to untimed replays of levels you’ve reached.");
}

function taproom(home) {
  // The two wings connect to the galleries on either side of the old bridge.
  for (let s of [-1, 1]) {
    // The widened hall already supplies the ground floor under the wings.
    platform(6.65 * s, 0.98, -6, 4.7, 4, "wood");
    platform(5.85 * s, 1.82, -10, 3.7, 4, "wood");
    if (!home)
      for (let j = 0; j < 3; j++)
        pickup(platforms.at(-2), "coin", 0, 1.25 - j * 1.25);
    for (let z of [3.7, -3.84, -8.2])
      footPier(s * 9.41, z, z > 0 ? 1.33 : z > -5 ? 2.45 : 3.47);
    prop("banner_patternA_red", s * 8.46, 2, -4.55, 1.14, -s * 0.44);
    pane(s * 6.28, 1.5, -12.55, 4.37, 5.5, -s * 0.27);
    candles(s * 4.29, 0, -0.7);
    candles(s * 4.52, 1, -7.7);
  }
  // West cellar. Return to the entrance hall with a single drop.
  prop("barrel_small_stack", -8.12, 0, -3.46, 0.86, 0.23);
  prop("keg_decorated", -6.15, 0, -3.17, 0.73, 0.11);
  keepClear(-6.7, -3.34, 4, 1.15, 1.48);
  for (let row = 0; row < 3; row++) {
    prop("shelf_large", -3.54, 0.82 + row * 0.74, -3.99, 1.48);
    for (let i = 0; i < 8; i++)
      prop(
        i % 3 ? "bottle_A_labeled_green" : "bottle_C_brown",
        -4.71 + i * 0.33,
        1.38 + row * 0.74,
        -3.94,
        0.39 + 0.17 * abs(sin(i + row)),
      );
  }
  prop("box_stacked", -8.06, 0.98, -7.19, 0.54);
  keepClear(-8.06, -7.19, 1.44, 1.61, 2.7);
  prop("chest_gold", -6.02, 1.82, -11.33, 0.82);
  keepClear(-6.02, -11.33, 1.25, 0.99, 2.87);
  if (!home)
    pickup(
      platforms.find((q) => q.x === -5.85),
      "diamond",
      0,
      0.28,
    );
  place(
    -6,
    1.82,
    -10,
    1.6,
    "The till is open. The Barkeep has already written your name in the ledger.",
  );
  // Three places are kept for the missing regulars.
  prop("table_long_tablecloth_decorated_A", 6.9, 0, 0.32, 0.88);
  keepClear(6.9, 0.32, 1.7, 3.42, 0.9);
  for (let i = 0; i < 3; i++) {
    const z = 1.53 - i * 1.28;
    prop("chair", 8.23, 0, z, 1.06, -pi / 2);
    keepClear(8.23, z, 0.68, 0.72, 1.24);
    if (home && tabs & (1 << i)) {
      let spirit = group(world, 8.15, 0.42, z);
      ball(spirit, 0x88d7ce, 0, 1.08, 0, 0.38, 0.48, 0.39, false);
      tip(spirit, 0x364c54, 0, 0.63, 0, 0.74, 1.04);
      mesh(spirit, hoop, 0xe5cc8d, 0, 1.43, 0, 0.49, 0.5, 1, false).rotation.x =
        pi / 2;
      motion.push((t) => (spirit.position.y = 0.42 + 0.055 * sin(t * 2 + i)));
    }
  }
  place(
    5.22,
    0,
    0.4,
    1.73,
    home
      ? "The Barkeep counts the chairs. “You brought " +
          countTabs() +
          " back. Sit down.”"
      : "Three empty chairs. Bring back the blue tankards of Sir Cask, Old Maren and Wick.",
  );
  // Hearth and a spectral reference to the original Tavern.
  box(stat, 0x262429, 3.48, 2.41, -4.42, 3.21, 5.04, 0.81);
  box(stat, ink, 3.48, 0.93, -3.991, 2.34, 1.94, 0.09);
  box(stat, 0x494442, 3.48, 2.03, -3.87, 3.4, 0.22, 0.52);
  prop("sword_shield_broken", 3.47, 2.28, -3.81, 1);
  for (let i of [-1, 1]) candles(3.47 + i * 1.21, 2.14, -3.81, 0.59);
  blaze(3.5, 0.13, -3.66, 1.96);
  lightPool(3.52, 1.18, -2.93, 0xff722d, 15, 6);
  lightPool(-3.3, 2.1, -2.11, 0xffb358, 9, 5);
  const phantom = group(world, 6.03, 1.88, -10.98);
  giraffe(phantom);
  phantom.scale.setScalar(1.25);
  motion.push((t) => {
    phantom.position.y = 2.12 + 0.14 * sin(t * 2);
    phantom.rotation.y = -0.64 + 0.27 * sin(t * 1.47);
  });
  place(
    5.85,
    1.82,
    -10,
    1.65,
    "Ghostraffe whispers, “I keep the rest of my neck in the west vault. Second floor down.”",
  );
  place(
    -3.1,
    0,
    -1.34,
    1.31,
    "“Look east in the Ossuary. Sir Cask never could resist a high ledge.”",
  );
  for (let s of [-1, 1]) {
    let a = group(stat, s * 1.6, 0, -6);
    for (let k of [-1, 0, 1]) cyl(a, oak, 0, 0.41, k * 1.89, 0.16, 0.88);
    box(a, oak, 0, 0.81, 0, 0.17, 0.13, 4);
  }
  // Suspended memorial above the cellar.
  pane(0, 3.22, -15.69, 6.8, 6.8);
  tavernWings(home);
  tavernWatch();
  tavernThreshold();
}
function tankard(q) {
  const id = level - 1;
  if (tabs & (1 << id)) return;
  pickup(q, "tab");
  let l = loot.at(-1),
    a = l.a;
  a.clear();
  l.id = id;
  cyl(a, 0x488492, 0, 0, 0, 0.48, 0.63);
  for (let y of [-0.29, 0.29])
    cyl(a, 0xffd074, 0, y, 0, 0.54, 0.065, 0.54, false);
  mesh(a, hoop, 0xc79950, 0.29, 0.02, 0, 0.39, 0.45, 1);
  mesh(a, gem, 0x9fffff, 0, 0.47, 0, 0.25, 0.58, 0.25, false);
  const ring = mesh(
    world,
    hoop,
    0x87f6ef,
    q.x,
    q.y + 0.075,
    q.z,
    1.6,
    1.6,
    0.68,
    false,
  );
  ring.rotation.x = pi / 2;
  l.ring = ring;
  candles(q.x - 1.42, q.y, q.z - 0.98);
}
function toll(q) {
  const bell = group(world, q.x + 1.93, q.y + 5.33, q.z - 1);
  cyl(bell, 0x967144, 0, -0.82, 0, 1.36, 1.51);
  cyl(bell, 0x49332b, 0, -1.51, 0, 1.85, 0.21);
  ball(bell, gold, 0, -1.75, 0, 0.39);
  cyl(bell, ink, 0, 1.56, 0, 0.094, 3.26);
  motion.push((t) => (bell.rotation.z = 0.16 * sin(t * 1.94 + q.x)));
}
// The same three notes follow the last customers from the bar to the bell.
function knell(base,gain=1,length=1) {
  for (let f of [1, 2.01, 2.75, 4.1])
    tone(base * f, base * f * 0.995, 2.45 * length / f, "sine", 0.121 * gain / f);
}
function chapelWall(a) {
  // Paint the window on the wall so that it lowers with the stonework.
  const back = group(a, 0, 0, 2.31);
  box(back, glass, 0, 2, 0, 3.54, 3.62, 0.092);
  for (const x of [-1.76, -0.85, 0.85, 1.76])
    box(back, ink, x, 2, 0.07, 0.068, 3.75, 0.074);
  for (const y of [0.23, 1.12, 3.81])
    box(back, 0x514c4c, 0, y, 0.09, 3.76, 0.14, 0.23);
}
function waterwheel(x, y, z) {
  let axle = group(world, x, y, z);
  for (let d of [-0.51, 0.51]) {
    mesh(axle, hoop, oak, 0, 0, d, 4.38, 4.38, 4);
    mesh(axle, hoop, steel, 0, 0, d, 3.86, 3.86, 2);
  }
  for (let i = 0; i < 12; i++) {
    let a = group(axle);
    a.rotation.z = (i * pi) / 6;
    box(a, timber, 0, 1.14, 0, 0.16, 2.25, 0.84);
    box(a, oak, 0, 2.28, 0, 0.73, 0.11, 1.36);
  }
  cyl(axle, ink, 0, 0, 0, 0.58, 2).rotation.x = pi / 2;
  batch(axle);
  motion.push((t) => (axle.rotation.z = t * 0.42 * Math.sign(x)));
}
// The Vault is a drowned tollhouse. Stone stays neutral; candlelight picks
// out iron, old tide marks and the ferry infrastructure rather than the floor.
function vaultLandmarks() {
  const savedSeed = seed;
  for (const side of [-1, 1]) {
    // Tall jambs flank the landing; the running lane through the arch stays open.
    const x = side * 5.65;
    const frame = arch(stat, x, -0.9, -4.7, 1.12, 3.27);
    frame.rotation.y = -side * 0.43;
    box(frame, prison, 0, 1.32, -0.22, 1.79, 3.1, 0.17);
    box(frame, boards, 0, 0.14, 0.11, 1.98, 0.24, 0.2);
    box(frame, brass, 0, 2.78, 0.16, 1.5, 0.08, 0.08);
    prop("pillar_decorated", side * 6.36, -0.65, -7.58, 0.92, side * .24);
    prop("rubble_half", side * 6.36, -1.54, -8.02, 0.85, side * .4);
    candles(side * 4.8, 0, -2.91, 0.9);
    lightPool(side * 4.96, 1.06, -4.35, 0xbd956d, 7.5, 6.4);
    // Salt tide stripes on the pump shafts sit well away from every walkable top.
    for (const z of [-19.5, -34.8, -47.6, -63]) {
      const rail = group(stat, side * 9.84, -2.03, z);
      rail.rotation.y = -side * pi / 2;
      for (let i = -1; i <= 1; i++) {
        box(rail, 0x494442, i * .89, .86, 0, .72, 4.2, .53);
        box(rail, 0x7d695b, i * .89, .03, .27, .73, .1, .07);
        box(rail, 0x53504a, i * .89, -.21, .29, .72, .12, .07);
        cyl(rail, ink, i * .89, 3.12, .27, .065, 4.6);
      }
      mesh(rail, hoop, brass, 0, 1.98, .36, 1.5, 1.5, 1.0);
    }
    // Cracked ferry ribs and a bent bell down at the waterline.
    const wreck = group(stat, side * 6.85, -2.78, -32.9);
    wreck.rotation.y = side * .28;
    wreck.rotation.z = side * .14;
    box(wreck, timber, 0, -0.05, 0, 2.02, .25, 5.1);
    for (let i = -2; i <= 2; i++)
      for (const s of [-1, 1])
        box(wreck, oak, s * .75, .41 + .08 * sin(i * 3), i * .76, .2, .96, .14)
          .rotation.z = -s * .28;
    prop("box_stacked", side * 7.4, -2.63, -32.87, .46, .18);
    bones(wreck, 0, .13, -1.13);
  }
  const hanger = group(world, 8.85, 3.71, -27.8);
  const bell = group(hanger, 0, -1.06, 0);
  cyl(hanger, oak, 0, 1.18, 0, .07, 2.36);
  tip(bell, 0x655449, 0, .05, 0, 1.06, 1.02);
  cyl(bell, brass, 0, -.39, 0, 1.13, .09);
  ball(bell, brass, 0, -.53, .05, .18);
  batch(bell);
  motion.push((t) => (bell.rotation.z = .11 * sin(t * 1.47)));
  lightPool(8.15, .55, -29.8, 0xbb966f, 6.2, 5.5);
  place(4.4, 0, -30.4, 1.55,
    "The Drowned Tollhouse · The ferryman still rings once for every passenger he left underneath.");
  seed = savedSeed;
}

function districtLife() {
  if (!level || level === 13) return;
  const district = districts[level];
  if (district === 0) {
    for (let side of [-1, 1]) {
      // Processional lamps flank an empty strip wide enough for a dash.
      for (let j = 0; j < 7; j++) {
        let a = group(stat, side * (1.9 + 0.22 * sin(j)), 0, -2.16 - j * 0.88);
        let h = 0.17 + (j % 3) * 0.153;
        cyl(a, 0xc3ac85, 0, h / 2, 0, 0.102, h);
        mesh(a, gem, 0xffbc62, 0, h + 0.075, 0, 0.072, 0.2, 0.08, false);
      }
    }
    if (level === 1) {
      lightPool(0, 1.72, -8.13, 0xe54412, 9, 6);

      for (let s of [-1, 1]) {
        const bier = group(world, 4.4 * s, -1.7, -28.2);
        box(bier, 0x373439, 0, 0.16, 0, 1.47, 0.54, 3.45);
        box(bier, 0x514c4c, 0, 0.52, 0, 1.64, 0.18, 3.55);
        box(bier, 0x510c14, 0, 0.63, 0, 1.19, 0.07, 2.73);
        bones(bier, 0, 0.7, -0.81);
        for (let x of [-0.51, 0.51]) {
          cyl(bier, ink, x, 4.75, 0, 0.06, 8.35);
          mesh(bier, gem, 0xea7a3d, x, 0.88, 1.4, 0.09, 0.38, 0.1, false);
        }
        batch(bier);
        motion.push(
          (t) => (bier.position.y = -1.52 + s * 0.91 * sin(0.84 * t)),
        );
      }
    }
  } else if (district === 1) {
    for (let s of [-1, 1]) {
      waterwheel(s * 8.15, 1.8, -4.59);
      const stream = group(stat, s * 10.48, -4, -4.84);
      for (let i = 0; i < 5; i++)
        cyl(stream, 0x416357, i * 0.138, 3, 0, 0.146, 6.12);
      const jet = group(world, s * 10.48, 0, -4.71);
      for (let i = 0; i < 7; i++)
        mesh(
          jet,
          gem,
          0x99c0ad,
          0.51 * sin(i * 1.7),
          0,
          0.04,
          0.058,
          0.47,
          0.074,
          false,
        );
      motion.push((t) =>
        jet.children.forEach(
          (v, i) => (v.position.y = 2 - ((t * 4 + i * 0.94) % 5.8)),
        ),
      );
    }
    if (level === 2) {
      for (const s of [-1, 1]) {
        let a = group(world, s * 4.4, -1.9, -32.6);
        box(a, timber, 0, 0, 0, 2.38, 0.37, 4.24);
        prop("barrel_small_stack", 0, 0.19, -0.45, 0.75, 0.32, a);
        batch(a);
        motion.push((t) => {
          a.position.y = -1.99 + 0.18 * sin(2 * t);
          a.rotation.z = s * 0.082 * cos(2 * t);
        });
      }
      lightPool(1, 2, -32, 0xc49972, 7, 7);
    }
  } else if (district === 2) {
    for (let s of [-1, 1]) {
      const ram = group(world, s * 7.7, 0, -3.25);
      cyl(ram, 0x343542, 0, 4.6, 0, 0.74, 8);
      box(ram, 0x904933, 0, 0.72, 0, 2.32, 1.54, 2.45);
      box(ram, 0xfa4812, 0, 0, 0, 2.33, 0.099, 2.46, false);
      batch(ram);
      motion.push(
        (t) =>
          (ram.position.y =
            -1.4 + 3.4 * Math.pow(abs(sin(t * 1.02 + s)), 0.36)),
      );
    }
  } else if (level !== 7) {
    for (let s of [-1, 1]) {
      let arms = group(world, s * 8, -0.81, -3.43);
      for (let j = 0; j < 3; j++) {
        let ring = mesh(arms, hoop, gold, 0, 0, 0, 5 + j * 0.7, 5 + j * 0.7, 1);
        ring.rotation.x = pi / 2 - 0.33 * j;
        ball(
          arms,
          j === 1 ? 0x6487aa : 0xce9353,
          (2.5 + 0.35 * j) * (j % 2 ? -1 : 1),
          0,
          0,
          0.51 + j * 0.21,
        );
      }
      batch(arms);
      motion.push((t) => (arms.rotation.y = t * 0.66 * s));
    }
  }
}

// Dressing is keyed to actual map tiles and kept against the outside edge.
// These models are visual only: no platforms, blockers, pickups, or lights.
const relicSites = {
  1: [[1, 0, "ossuary"], [4, 4, "ossuary"], [12, 0, "ossuary"]],
  2: [[1, 4, "tally"], [4, 0, "tally"], [13, 4, "tally"], [16, 0, "tally"]],
  4: [[0, 3, "sealed"], [5, 0, "sealed"], [5, 4, "sealed"]],
  8: [[1, 0, "relay"], [3, 4, "relay"], [12, 4, "relay"]],
};
function dressRelics(n) {
  for (const [row, col, kind] of relicSites[n] || []) {
    const plan = plans[n][row],
      side = col < plan.length / 2 ? -1 : 1,
      x = (col - (plan.length - 1) / 2) * tile,
      z = -4 - (row + 0.5) * tile;
    const q = platforms.find(q => q.x === x && q.z === z && q.type === "crypt");
    if (!q || !".x".includes(q.ch)) continue;
    const a = group(stat, x + side * (tile * 0.5 - 0.48), q.y, z + 0.36);
    a.rotation.y = -side * 0.95;
    if (kind === "ossuary") {
      // Ironbound bone tray and three chipped, hollow-eyed skulls.
      relicPart(a, cube, "oak", 0, 0.11, 0, 0.95, 0.22, 0.61);
      for (let j = -1; j <= 1; j++) {
        const skull = group(a, j * 0.28, 0.22, j === 0 ? -0.07 : 0.09);
        skull.rotation.y = j * 0.24;
        relicPart(skull, round, "bone", 0, 0.21, 0, 0.38, 0.39, 0.34);
        relicPart(skull, cube, "bone", 0, 0.062, 0.078, 0.24, 0.13, 0.203);
        for (const eye of [-1, 1])
          ball(skull, 0x160f12, eye * 0.072, 0.19, 0.151, 0.083, 0.081, 0.049, false);
      }
    } else if (kind === "tally") {
      // The quay's tollmen hammered confiscation marks into tarred timber.
      for (const k of [-1, 1])
        relicPart(a, cube, "iron", k * 0.38, 0.61, 0, 0.11, 1.22, 0.13);
      relicPart(a, cube, "oak", 0, 0.87, 0.06, 0.91, 0.45, 0.11);
      for (let j = -2; j <= 2; j++)
        relicPart(a, cube, "rag", j * 0.11, 0.87, 0.13, 0.023, 0.16, 0.012).rotation.z = 0.14;
      relicPart(a, cube, "rag", -0.035, 0.87, 0.136, 0.48, 0.022, 0.012).rotation.z = -0.24;
      relicPart(a, hoop, "iron", 0.29, 0.53, 0.08, 0.27, 0.33, 0.34);
    } else if (kind === "sealed") {
      // Opaque pitch-sealed jars, distinct from red healing cordials.
      for (const j of [-1, 0, 1]) {
        const x = j * 0.34, d = j === 0 ? 0.62 : 0.45;
        relicPart(a, round, "amber", x, d * 0.43, j * 0.14, d, d, d);
        relicPart(a, tube, "iron", x, d * 0.80, j * 0.14, 0.18, 0.15, 0.18);
        relicPart(a, cube, "rag", x, d * 0.65, j * 0.14 + d * 0.47, 0.085, 0.15, 0.023);
      }
    } else {
      // Dead relay from the Astral Engine, not an interactable switch.
      relicPart(a, cube, "iron", 0, 0.13, 0, 0.79, 0.26, 0.58);
      relicPart(a, cube, "iron", 0, 0.62, 0, 0.27, 1.07, 0.35);
      relicPart(a, hoop, "iron", 0, 1.14, 0, 0.7, 0.77, 0.8);
      relicPart(a, gem, "glass", 0, 1.09, 0, 0.3, 0.53, 0.26).rotation.z = 0.21;
    }
  }
}
// Broken eclipse shrines: hammered iron, carved moons and a coal-red slit.
function eclipseRelief(parent, inward, scale) {
  const a = group(parent);
  a.rotation.y = inward * pi / 2;
  a.scale.setScalar(scale);
  box(a, 0x28252a, 0, -0.75, 0, 2.85, 1.1, 1.4);
  box(a, 0x494442, 0, -0.14, 0, 2.55, 0.28, 1.11);
  for (const x of [-1.04, 1.04]) {
    box(a, 0x494442, x, 1.35, 0, 0.26, 3.43, 0.56);
    tip(a, 0x544249, x, 3.22, 0.02, 0.39, 0.85, 0.39);
  }
  const face = cyl(a, nightstone, 0, 1.62, 0, 1.76, 0.31);
  face.rotation.x = pi / 2;
  mesh(a, hoop, 0x8c7161, 0, 1.62, 0.19, 1.88, 1.88, 0.83);
  mesh(a, hoop, 0x514249, 0.26, 1.70, 0.23, 1.29, 1.29, 0.68);
  box(a, 0xbd563b, -0.64, 1.61, 0.23, 0.063, 0.72, 0.042, false);
  for (let i=0; i<5; i++)
    mesh(a, gem, 0x9a8272, 0.79*sin(i*1.14), 1.62+0.79*cos(i*1.14), 0.21, 0.077, 0.133, 0.059);
}
function decorateRoom() {
  districtLife();
  if (!level || level === 13) {
    taproom(level === 13);
    return;
  }
  // Distinct thresholds punctuate the route and foreshadow the next district.
  for (const s of [-1, 1]) {
    const x = s * 5.79;
    footPier(x, -3.29, 1.38);
    prop("banner_patternA_red", x, 1.59, -2.35, 0.84);
    candles(s * 4.36, 0, -2.62, 0.92);
    if (districts[level] === 0) {
      prop("rubble_half", s * 7.58, -1.49, -1.42, 0.95, s * 0.43);
      if(!belfryHall?.basin)pane(s * 4.72, 0.34, goal.z - goal.d / 2 + 0.3, 3.17, 5.47);
    } else if (districts[level] === 1) {
      prop("barrel_small_stack", x + s * 0.74, -0.54, -2.26, 1.09, s * 0.31);
      prop("box_stacked", s * 8, -1.54, -1.15, 0.87);
    } else if (districts[level] === 2) {
      blaze(x, 0.27, -2.49, 1.28);
    } else if (level === 7) {
      eclipseRelief(group(stat, 4.77 * s, 0.13, -3.1), -s, 1.05);
    } else {
      const moon = group(world, x, 2.66, -2.17);
      for (let i = 0; i < 3; i++)
        mesh(moon, hoop, 0xd4a462, 0, 0, 0, 2.16, 2.16, 0.65).rotation.y =
          i * 1.08;
      mesh(moon, gem, 0x99ecff, 0, 0, 0, 0.65, 1.32, 0.65, false);
      motion.push((t) => (moon.rotation.y = s * t * 0.95));
    }
  }
  for (const q of platforms) {
    if (q.ch === "h") {
      candles(q.x + 1.54, q.y, q.z - 0.92);
      prop("sword_shield_broken", q.x + 1.57, q.y, q.z - 1.46, 0.56, -0.52);
    }
    if (q.ch === "U") tankard(q);
    if (q.ch === "B") toll(q);
    if (q.ch === "c") pickup(q, "coin");
  }
  if (level === 1) {
    place(0, 0, -6.2, 2.28, "A blue tankard glints above the eastern aisle.");
    for (let s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        let z = -23.8 - j * 4.4;
        footPier(s * 6.59, z, j === 1 ? 3.9 : 2.55);
        candles(s * 6.08, 1.22, z + 0.75, 0.68);
      }
      pane(8.93, 2.14, -17.5, 4.06, 5.32);
    }
  } else if (level === 2) {
    vaultLandmarks();
    place(
      0,
      0,
      -6.2,
      2.16,
      "Smugglers’ chalk • “Maren took the high way over the flooded wharf.”",
    );
  } else if (level === 3) {
    place(
      0,
      0,
      -6.2,
      2.1,
      "The Last Belfry • A third cup hangs above the eastern aisle.",
    );
    place(
      -17.6,
      4.88,
      -32.6,
      3.8,
      "The Lower Belfry • Cross the brass arches, or slip beneath for the hidden shrine.",
    );
    place(
      17.6,
      8.54,
      -54.6,
      3.8,
      "The High Belfry • Sky-ferries swing in the draft. Time your leap.",
    );
    place(
      0,
      13.42,
      -85.4,
      4.2,
      "The Bell-Ringer’s Crown • Twin pinnacles watch over the abyss.",
    );
  }
}

// Rich cathedral architecture, interactive treasure, floating jump arcs and
// airborne wings dressing the 12-tier Last Belfry spire (Depth -3).
function belfrySpire() {
  const cell = (row, col, under = false) => {
    const x = (col - 5) * tile,
      z = -4 - (row + 0.5) * tile;
    return platforms.find(
      (q) =>
        abs(q.base - x) < 0.05 &&
        abs(q.z - z) < 0.05 &&
        (under ? q.under : !q.under),
    );
  };
  const coinArc = (q, dx, dz, lifts = [1.05, 1.85, 1.15]) => {
    for (let k = 0; k < lifts.length; k++) {
      const f = (k + 1) / (lifts.length + 1);
      pickup(q, "coin", dx * f, dz * f);
      loot.at(-1).lift = lifts[k];
    }
  };
  // Gothic pointed arches straddling the brass overpasses and the 13.42 m sky-bridge.
  for (const [row, cols, y] of [
    [7, [-2.2, 2.2], 4 * 1.22],
    [12, [-2.2, 2.2], 7 * 1.22],
    [18, [-6.6, 0, 6.6], 11 * 1.22],
  ]) {
    const z = -4 - (row + 0.5) * tile;
    for (const x of cols) {
      const a = arch(stat, x, y, z, 2.02, 2.85);
      a.rotation.y = pi / 2;
    }
  }
  arch(stat, -8.8, 10 * 1.22, -4 - 24.5 * tile + 1.9, 1.95, 2.75);
  // High stained-glass rose windows & glowing flank lancets along the spire walls.
  altar(stat, 0, 18.6, -4 - 19.2 * tile, 5.5);
  for (const s of [-1, 1]) {
    altar(stat, s * 17.6, 17.8, -4 - (s < 0 ? 18.9 : 21.6) * tile, 2.55);
    for (const [row, y] of [
      [5, 4.8],
      [11, 8.8],
      [17, 13.0],
      [22, 12.2],
    ])
      pane(s * 24.0, y, -4 - (row + 0.5) * tile, 3.8, 5.2, (-s * pi) / 2);
  }
  // Interactive strongboxes and smashable crates across the crypt and high spire.
  const cryptShrine = cell(11, 5);
  if(cryptShrine){
    // Widen the lone low shrine into a side court. The high treasury’s
    // real chests and the path over it are untouched.
    const q=platform(-6.9,cryptShrine.y,cryptShrine.z-.08,9.4,8.65,"crypt",pallidStone);
    q.mimicCourt=true;
    const a=group(stat,q.x,q.y,q.z);
    box(a,0x28252a,-4.75,2.77,0,.62,5.55,8.65);
    box(a,0x28252a,0,2.77,-4.53,9.37,5.55,.56);
    arch(a,-3.67,0,-1.62,1.14,3.55).rotation.y=pi/2;
    box(a,0x360911,.79,.016,0,5.08,.031,2.06);
    for(const z of [-1.01,1.01])
      box(a,0x8e6e52,.79,.032,z,5.08,.027,.063);
    lamp(a,-3.31,2.88);
    candles(q.x-2.85,q.y,q.z-.68,.83);
    lightPool(q.x+1.24,q.y+2.32,q.z+.87,0xb98c65,15.2,9.71);
    placeBelfryMimic(q,3.15,-.66);
  }
  const highSanctuary = cell(18, 8);
  if (highSanctuary) chest(highSanctuary, 0.85, -0.95);
  const eastCrown = cell(20, 9);
  if (eastCrown) chest(eastCrown, -0.85, -0.85);
  for (const [row, col, dx, dz] of [
    [6, 0, -0.95, 0.9],
    [10, 10, 0.95, 0.85],
    [15, 0, -0.95, 0.85],
    [19, 3, -0.95, -0.7],
  ]) {
    const q = cell(row, col);
    if (q) crate(q, dx, dz);
  }
  // Warm braziers illuminating the upper stonework, bridges and pinnacles.
  for (const [row, col, dx, dz] of [
    [6, 1, 1.55, 1.5],
    [7, 8, 1.55, -1.55],
    [12, 2, -1.55, -1.55],
    [15, 5, 1.6, -1.55],
    [18, 3, -1.6, -1.55],
    [18, 9, 1.6, -1.55],
    [21, 5, -1.6, -1.55],
    [24, 3, -1.6, 1.55],
  ]) {
    const q = cell(row, col);
    if (q) lamp(group(stat, 0, q.y, 0), q.x + dx, q.z + dz);
  }
  // KayKit cathedral props: candelabra, banners, finials, rubble and hanging gibbets.
  for (const [row, col, dx, dz, sz] of [
    [2, 2, -1.6, -1.3, 0.72],
    [3, 8, 1.6, 1.2, 0.72],
    [7, 1, -1.5, -1.5, 0.78],
    [12, 8, 1.5, -1.5, 0.78],
    [16, 0, -1.55, -1.45, 0.82],
    [18, 1, -1.55, -1.45, 0.85],
    [21, 9, 1.55, -1.45, 0.85],
    [25, 4, -1.55, 1.35, 0.72],
  ]) {
    const q = cell(row, col);
    if (q) candles(q.x + dx, q.y, q.z + dz, sz);
  }
  for (const [row, col, dx, dz, angle] of [
    [7, 2, -1.9, -1.9, 0.3],
    [7, 7, 1.9, -1.9, -0.3],
    [12, 3, -1.9, -1.9, 0.3],
    [12, 7, 1.9, -1.9, -0.3],
    [18, 2, -1.9, -1.9, 0.4],
    [18, 8, 1.9, -1.9, -0.4],
    [20, 10, 1.85, -1.85, -0.5],
  ]) {
    const q = cell(row, col);
    if (!q) continue;
    prop("pillar_decorated", q.x + dx, q.y, q.z + dz, 0.72, angle);
    prop("banner_patternA_red", q.x + dx, q.y + 1.75, q.z + dz + 0.35, 0.86, angle);
  }
  for (const [name, row, col, dx, dz, sz, angle] of [
    ["sword_shield_broken", 4, 2, -1.55, -1.5, 0.62, 0.5],
    ["rubble_half", 8, 8, -1.55, 1.45, 0.55, 0.8],
    ["barrel_small_stack", 11, 8, -1.55, -1.45, 0.62, 0.35],
    ["sword_shield_broken", 18, 6, 1.55, -1.55, 0.65, -0.4],
    ["rubble_half", 22, 3, -1.55, -1.45, 0.58, 0.9],
    ["barrel_small_stack", 26, 5, 1.55, -1.45, 0.62, -0.4],
  ]) {
    const q = cell(row, col);
    if (q) prop(name, q.x + dx, q.y, q.z + dz, sz, angle);
  }
  const roseLedge=cell(16,1);
  if(roseLedge)belfryRoseSpike(roseLedge,roseLedge.x+1.55,roseLedge.z+1.45);
  for (const s of [-1, 1])
    gibbet(s * 22.8, 11.4, -4 - 16.5 * tile, -s * 1.25, true);
  // Floating golden coin arcs tracing the tricky sky-gaps & moving ferries.
  const arcs = [
    [15, 1, tile * 2, 0],
    [15, 3, tile * 2, 0],
    [16, 5, tile * 2, 0],
    [16, 7, tile * 2, 0],
    [20, 3, -tile * 2, 0],
    [22, 3, tile * 2, 0],
    [22, 5, tile * 2, 0],
  ];
  for (const [row, col, dx, dz] of arcs) {
    const q = cell(row, col);
    if (q) coinArc(q, dx, dz);
  }
  for (const [row, col] of [
    [8, 9],
    [13, 1],
    [18, 8],
    [22, 3],
  ]) {
    const q = cell(row, col);
    if (q) coinArc(q, 0, -tile, [0.95, 1.55, 0.95]);
  }
  // Airborne Wick's Wings suspended over two high-altitude sky-chasms for aerial dash-chains.
  const midGap = cell(16, 7);
  if (midGap) {
    pickup(midGap, "wing", tile * 0.5, 0);
    loot.at(-1).lift = 1.65;
  }
  const summitGap = cell(21, 5);
  if (summitGap) {
    pickup(summitGap, "wing", tile * 2, 0);
    loot.at(-1).lift = 1.9;
  }
}

// The Faceless have no features, not even eyes. Warm cloth distinguishes
// these allies from the things wearing faces deeper in the catacombs.
function tavernMonk(x, z, turn, name, line) {
  const a = group(stat, x, 0, z);
  a.rotation.y = turn;
  a.scale.setScalar(1.38);
  tip(a, 0x3e605c, 0, 0.86, 0, 1.25, 1.75, 0.94);
  ball(a, 0x425e59, 0, 1.72, 0.03, 0.76, 0.89, 0.67);
  ball(a, ink, 0, 1.72, 0.305, 0.48, 0.63, 0.145, false);
  for (const side of [-1, 1]) {
    ball(a, 0x506b64, side * 0.25, 1.07, 0.29, 0.43, 0.37, 0.44);
    cyl(a, stitched, side * 0.28, 0.965, 0.18, 0.17, 0.43).rotation.z = side * 0.76;
  }
  cyl(a, brass, 0, 0.78, 0, 0.80, 0.055, 0.65);
  mesh(a, gem, 0xffcb76, 0.02, 1.3, 0.37, 0.13, 0.18, 0.085, false);
  keepClear(x, z, 1.12, 1, 2.65);
  lightPool(x + sin(turn), 2.1, z + cos(turn), 0x9bdbca, 12, 4.8);
  place(x + sin(turn) * 1.08, 0, z + cos(turn) * 1.08, 1.45, name + " · “" + line + "”");
}

function tavern() {
  // A 24-by-14 hall, with clear lanes beside the rug and two screened alcoves
  // behind the arrival point. Keep the raised cellar galleries and gate route.
  for (const side of [-1, 1]) {
    // The east bay opens onto the cooper's stair, instead of a wall or a fake door.
    const stretches = side < 0 ? [[2.15, 8.98]] : [[-1.08, 2.52], [5.14, 3.0]];
    for (const [z, d] of stretches) {
      box(stat, 0x343032, side * 11.91, 2.05, z, 0.34, 4.1, d);
      keepClear(side * 11.91, z, 0.34, d, 4.1);
    }
    box(stat, 0x343032, side * 6.85, 0.42, 6.86, 10.16, 0.84, 0.37);
    box(stat, oak, side * 6.85, 0.87, 6.86, 10.18, 0.11, 0.45);
    keepClear(side * 6.85, 6.86, 10.16, 0.37, 0.93);
    for (const z of side < 0 ? [1.4, 5.9] : [-1.4, 5.9]) {
      box(stat, oak, side * 11.58, 2.05, z, 0.37, 4.15, 0.42);
      lamp(stat, side * 11.25, z);
    }
    pane(side * 11.68, 0.66, 4.83, 2.7, 2.48, -side * pi / 2);
    // Low screens mark the nooks without covering the player from above.
    box(stat, oak, side * 9.15, 0.63, 4.67, 4.25, 1.26, 0.24);
    box(stat, brass, side * 9.15, 1.28, 4.67, 4.31, 0.07, 0.28);
    keepClear(side * 9.15, 4.67, 4.25, 0.24, 1.32);
    const x = side * 8.1;
    prop("table_long_tablecloth_decorated_A", x, 0, 6.01, 0.67);
    keepClear(x, 6.01, 1.05, 1.28, 0.87);
    candles(side * 8.38, 0.88, 6.0, 0.62);
    lightPool(side * 8.95, 1.35, 4.95, 0xffb358, 8, 4.3);
  }
  box(stat, 0x343032, 0, 0.51, 6.86, 3.8, 1.02, 0.37);
  keepClear(0, 6.86, 3.8, 0.37, 1.06);
  // A scar of new mortar, a broken cask hoop and a candle: no exposition needed.
  for (let row = 0; row < 3; row++)
    for (let i = -1; i <= 1; i++)
      box(stat, row === 1 ? 0x6c5347 : 0x554240, i * 0.49 + (row % 2) * 0.12,
        0.37 + row * 0.25, 6.63, 0.46, 0.22, 0.16);
  mesh(stat, hoop, brass, 0, 0.12, 5.83, 0.72, 0.72, 0.24);
  candles(-0.74, 0, 6.04, 0.64);
  if (!level) {
    tavernMonk(-10.22, 5.68, 1.16, "Brother Flint",
      "They call us the Faceless. We heard you behind the new bricks. Three nights you scratched.");
    tavernMonk(10.22, 5.68, -1.18, "Sister Sable",
      "I left the blade by your bed. The one who bricked you in still has the Reliquary.");
  }
  for (let s of [-1, 1]) {
    let a = group(stat, s * tastingX, 1.1, tastingZ);
    cyl(a, s < 0 ? 0x36554c : 0x811422, 0, 0.24, 0, 0.27, 0.39);
    cyl(a, light, 0, 0.49, 0, 0.14, 0.21);
    ball(a, s < 0 ? 0x85ecca : 0xff3717, 0, 0.63, 0, 0.13, 0.16, 0.13, false);
  }
  // The barkeep has a station of their own, off the cat and tasting lanes.
  const npc = group(stat, -6.5, 0, 2.48);
  npc.scale.setScalar(1.42);
  box(stat, oak, -6.92, 0.55, 3.78, 2.62, 1.1, 0.72);
  box(stat, brass, -6.92, 1.1, 3.78, 2.72, 0.09, 0.78);
  keepClear(-6.92, 3.78, 2.62, 0.72, 1.15);
  keepClear(-6.5, 2.48, 1.35, 0.86, 2.51);
  candles(-7.58, 1.16, 3.78, 0.48);
  lightPool(-6.2, 1.97, 3.48, 0xffbb75, 12, 4.6);
  place(-5.4, 0, 2.65, 1.16, "Barkeep · “Warm yourself. Your seat was never given away.”");
  cyl(npc, 0x423431, 0, 0.73, 0, 0.83, 1.45);
  box(npc, 0x92816d, 0, 0.86, 0.37, 0.53, 0.98, 0.12);
  ball(npc, 0x946753, 0, 1.64, 0, 0.6, 0.62, 0.56);
  tip(npc, 0x312623, 0, 1.41, 0.2, 0.61, 0.77).rotation.z = pi;
  for (let s of [-1, 1]) {
    box(npc, ink, s * 0.122, 1.68, 0.251, 0.116, 0.048, 0.052);
    cyl(npc, 0x4c3021, s * 0.46, 1.05, 0.13, 0.24, 0.71).rotation.x = -0.56;
  }
  npc.rotation.y = 1.36;
}

function giraffe(g) {
  cyl(g, shroud, 0, 0.73, 0, 0.21, 1.56);
  for (let i = 0; i < 5; i++)
    cyl(g, 0xd4ffec, 0, 0.26 * i + 0.21, 0, 0.224, 0.056);
  ball(g, shroud, 0, 1.56, 0.18, 0.46, 0.39, 0.78);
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
const ghost = group(hero.hand);
giraffe(ghost);
ghost.visible = false;
function blood(pos, count, tint = 0) {
  if (pos.y < -2.1 && !sinking) return;
  for (let i = 0; i < count && splats.length < 50; i++) {
    let a = mesh(
      world,
      tint ? gem : round,
      tint || (i % 3 ? tendon : hide),
      pos.x,
      pos.y + 0.92,
      pos.z,
      0.11,
      0.21,
      0.115,
      !tint,
    );
    let vel = new T.Vector3((rand() - 0.5) * 5, rand() * 4, (rand() - 0.5) * 5);
    splats.push({ a, vel, life: 1.55, y: pos.y + 0.028 });
  }
}
let noiseBuf;
function noiseSweep(from, to, duration, volume) {
  if (!audio || muted) return;
  if (!noiseBuf) {
    noiseBuf = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    let a = noiseBuf.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  const src = audio.createBufferSource(),
    filter = audio.createBiquadFilter(),
    gain = audio.createGain(),
    t = audio.currentTime;
  src.buffer = noiseBuf;
  filter.type = "bandpass";
  filter.Q.value = 0.85;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(volume, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(filter).connect(gain).connect(master);
  src.start(t, 0.27);
  src.stop(t + duration);
}
const windGeometries = new Map(), bossWakes = [];
function windMesh(parent, profile, tint, hot = false) {
  const key = profile + ":" + tint + ":" + hot;
  let geometry = windGeometries.get(key);
  if (!geometry) {
    const xyz = [], uv = [], rgb = [], raw = [], c = new T.Color(tint);
    const srgb = [(tint >> 16) & 255, (tint >> 8) & 255, tint & 255];
    const add = (point, u, v, value) => {
      xyz.push(...point); uv.push(u, v);
      rgb.push(c.r * value, c.g * value, c.b * value);
      raw.push(...srgb.map(f => f * Math.sqrt(value)));
    };
    const ribbon = (fn, width, n, value) => {
      const row = (j, side) => {
        const f = j / n;
        return fn(f, side * width * (0.03 + 0.97 * sin(pi * f) ** 0.72));
      };
      for (let j = 0; j < n; j++) {
        const a = row(j, -1), b = row(j, 1), d = row(j + 1, -1), e = row(j + 1, 1);
        const t = j / n, v = (j + 1) / n;
        add(a, 0, t, value); add(b, 1, t, value); add(e, 1, v, value);
        add(a, 0, t, value); add(e, 1, v, value); add(d, 0, v, value);
      }
    };
    if (profile === "lane") {
      for (let j = 0; j < 8; j++) {
        const x = (j - 3.5) * 0.25, edge = j === 0 || j === 7;
        ribbon((f, w) => [
          x * (0.95 - f * 0.09) + w + 0.046 * sin(f * 9 + j),
          hot ? 0.24 + 0.31 * sin(f * pi) + j * 0.022 : 0,
          (edge ? -0.07 : (j % 3) * 0.14 - 0.06) + f * (edge ? 1.07 : 0.77),
        ], edge ? 0.10 : 0.086, 6, edge ? 0.99 : 0.48 + 0.25 * sin(j * 2));
      }
    } else {
      const sweep = profile === "sweep", count = sweep ? 5 : 8;
      for (let j = 0; j < count; j++) {
        const begin = sweep ? -1.30 + j * 0.54 : (j * 2 * pi) / count;
        const arc = sweep ? 0.67 : 0.68 + 0.09 * sin(j * 5);
        for (let k = 0; k < 2; k++) {
          const r = k ? 0.72 + 0.09 * sin(j * 3) : 0.93;
          ribbon((f, w) => {
            const a = begin + f * arc + (k ? 0.25 : 0),
              q = r + w + 0.048 * sin(f * 6 + j * 0.72);
            return [q * sin(a), hot ? 0.20 + 0.28 * sin(pi * f) + k * 0.14 : k * 0.014, q * cos(a)];
          }, k ? 0.073 : 0.10, 5, k ? 0.44 : 0.94);
        }
      }
    }
    geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geometry.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    geometry.userData.rgb = Uint8Array.from(raw);
    geometry.userData.sharedWind = true;
    geometry.computeVertexNormals();
    windGeometries.set(key, geometry);
  }
  const m = new T.MeshBasicMaterial({ vertexColors:true, side:T.DoubleSide });
  m.onBeforeCompile = radialFog;
  if (renderer.isWebGLRenderer && swatches[54]) {
    m.map = swatches[54].map;
    m.transparent = true;
    m.depthWrite = false;
    m.blending = T.AdditiveBlending;
    m.opacity = hot ? 0.98 : 0.83;
  }
  const a = new T.Mesh(geometry, m);
  a.userData.wind = profile;
  parent.add(a);
  return a;
}
function bossWake(pos, profile, tint, x, z = x, yaw = 0) {
  if (bossWakes.length === 4) {
    const old = bossWakes.shift().a;
    world.remove(old);
    old.material.dispose();
  }
  const a = windMesh(world, profile, tint, true);
  a.position.set(pos.x, pos.y + 0.12, pos.z);
  a.rotation.y = yaw;
  a.scale.set(x * 0.72, 0.8, z * 0.72);
  bossWakes.push({a, x, z, yaw, life:0.31, profile});
}
function ring(pos, c, radius) {
  const a = mesh(
    world,
    hoop,
    c === 0x87ddff ? steel : brass,
    pos.x,
    pos.y + 0.099,
    pos.z,
    1,
    1,
    1,
    true,
  );
  a.rotation.x = pi / 2;
  waves.push({ a, radius, life: 0.21 });
}
// A small bank of mono, low-rate voices. Render each clip only on its
// first use; thereafter a hit is one cached source and a gain envelope.
const monsterProfiles = {
  // pitch, two mouth resonances, air, jaw speed, hit seconds, death seconds
  bones:   [365, 1010, 2720, 0.83, 33, 0.20, 0.55],
  reaper:  [338, 1320, 3060, 0.62, 18, 0.23, 0.65],
  guard:   [237,  780, 1880, 0.65, 26, 0.25, 0.72],
  blackwatch: [184, 651, 2040, 0.69, 21, 0.24, 0.86],
  zombie:  [123,  560, 1120, 0.36, 11, 0.29, 0.83],
  porter:  [ 76,  355,  720, 0.38,  8, 0.32, 1.04],
  bat:     [820, 2350, 3620, 0.38, 29, 0.17, 0.61],
  razor:   [651, 1940, 3410, 0.48, 34, 0.19, 0.76],
  stag:    [248, 1060, 2840, 0.58, 39, 0.27, 0.88],
  widow:   [286,  885, 2730, 0.73, 42, 0.24, 0.78],
  grinfolk:[111,  696, 1910, 0.63, 23, 0.29, 0.96],
  choir:   [ 63,  472, 1363, 0.52,  8, 0.37, 1.22],
  thread:  [134,  668, 2420, 0.71, 18, 0.27, 0.97],
  slime:   [157,  470, 1330, 0.53, 14, 0.26, 0.76],
  drop:    [320,  880, 2000, 0.56, 23, 0.16, 0.44],
  wraith:  [284,  720, 2410, 0.73,  7, 0.32, 1.02],
  tick:    [678, 1680, 3030, 0.71, 48, 0.18, 0.59],
  bull:    [ 94,  420, 1160, 0.28, 12, 0.35, 1.16],
  vesper:  [228,  870, 1640, 0.34, 12, 0.29, 0.93],
  ash:     [106,  440, 1520, 0.51, 17, 0.31, 1.02],
  meridian:[172,  680, 2330, 0.46,  9, 0.33, 1.12],
  brood:   [ 58,  305,  895, 0.55, 15, 0.36, 1.23],
  veil:    [532, 1255, 2830, 0.61, 25, 0.21, 0.73],
  mimic:   [112,  369, 1575, 0.43, 16, 0.29, 1.03],
  gill:    [ 83,  498, 1137, 0.44, 13, 0.32, 1.06],
};
const monsterBank = new Map(), monsterChannels = new Set();
function monsterVoice(e) {
  if(e.folk)return "grinfolk";
  if(e.choir)return "choir";
  if(e.widow)return "widow";
  if(e.threadbound)return "thread";
  if(e.mire)return e.mire.kind==="bat"?"razor":"stag";
  if(e.mimic)return "mimic";
  if(e.blackKnight)return "blackwatch";
  if(e.tide)return e.tide.role;
  if (e.boss) return ["", "vesper", "ash", "meridian", "brood"][e.boss];
  if (e.porter) return "porter";
  if (e.tick) return "tick";
  if (e.beast) return e.beast === "bull" ? "bull" : "wraith";
  return ({ guard:"guard", reaper:"reaper", s:"bones", z:"zombie", p:"slime", mini:"drop" })[e.kind] || "bat";
}
function monsterSample(id, death) {
  const key = id + (death ? ":die" : ":hit");
  if (monsterBank.has(key)) return monsterBank.get(key);
  const [base, mouth, rasp, air, jaw, hitLen, dieLen] = monsterProfiles[id];
  const rate = 12000, length = death ? dieLen : hitLen;
  const buffer = audio.createBuffer(1, Math.round(length * rate), rate);
  const out = buffer.getChannelData(0);
  const bands = [mouth, rasp, mouth * (death ? 1.41 : 0.72)].map((f, j) => {
    const r = j === 0 ? 0.93 : 0.87;
    return [2 * r * cos(2 * pi * f / rate), r * r, 0, 0];
  });
  const skeleton = id === "bones" || id === "thread" || id === "reaper" || id === "guard" || id === "blackwatch";
  const wet = id === "slime" || id === "drop" || id === "brood" || id==="veil" || id==="gill" || id==="mimic";
  const high = id === "bat" || id === "razor" || id === "stag" || id === "widow" || id === "tick" || id === "wraith" || id==="veil";
  const squeal = id === "bull" || id === "brood" || id === "choir";
  let seed = 9241 + mouth + (death ? 53 : 0), phase = 0, grit = 0, breath = 0, peak = 0.001;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, u = t / length;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    grit = 0.61 * grit + 0.39 * noise;
    breath = 0.95 * breath + 0.05 * noise;
    const jawWave = sin(t * jaw * 2 * pi);
    const bend = death ? 0.42 + 0.62 * (1 - u) + (high || squeal ? 0.85 : 0.27) * sin(pi * u) :
      0.73 + 0.33 * (1 - u) + (squeal || id === "bat" ? 0.39 : 0.14) * sin(pi * u);
    phase += base * max(0.27, bend + (wet ? 0.27 : 0.07) * jawWave + 0.095 * grit) / rate;
    phase -= Math.floor(phase);
    const pulse = phase < 0.25 ? -0.74 + phase * 7.8 : 0.41 - phase * 0.55;
    const tear = sin(6 * pi * phase) * sin(2 * pi * phase + t * 57);
    const broken = skeleton ? max(0, jawWave) ** 2 : wet ? 0.52 + 0.48 * jawWave : 0.82 + 0.18 * jawWave;
    const src = (pulse * (1 - air) + grit * air + tear * (high || squeal ? 0.33 : 0.14)) * broken;
    let v = pulse * (high || skeleton ? 0.055 : 0.25) + breath * (wet ? 0.24 : 0.08);
    for (let j = 0; j < bands.length; j++) {
      const band = bands[j];
      const y = src * (j === 1 ? 0.63 : 1) + band[0] * band[2] - band[1] * band[3];
      band[3] = band[2];
      band[2] = y;
      v += y * (j === 0 ? 0.28 : 0.16);
    }
    const burst = death ? (0.50 + 0.50 * sin(pi * u) + 0.10 * jawWave) * (1 - u) ** 1.08 :
      (1 - u) ** 1.86;
    out[i] = Math.tanh(v * 1.25) * min(1, t * 195) * burst;
    peak = max(peak, abs(out[i]));
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.round(out[i] / peak * 238) / 256;
  monsterBank.set(key, buffer);
  return buffer;
}
// Short, cached mono calls. The longer forest loop runs on the exploration
// transport so the temple threshold, pause and restart all silence it.
const wildBank=new Map();
function jungleClip(id,death=false){
  const key=id+Number(death);
  if(wildBank.has(key))return wildBank.get(key);
  const air=id==="forest",sr=16000,n=Math.floor(sr*(air?13:death?.89:.48));
  const buf=audio.createBuffer(1,n,sr),a=buf.getChannelData(0),tau=2*pi;
  let seed=7281,low=0,mid=0,phase=0;
  const f=({pitcher:88,grinfolk:127,thread:441,widow:181,choir:53,stag:79,razor:690,tick:532,wraith:257,bat:912})[id]||111;
  for(let i=0;i<n;i++){
    const t=i/sr,u=i/n;
    seed=Math.imul(seed,1664525)+1013904223|0;
    const noise=seed/2147483648;
    low+=.032*(noise-low);mid+=.37*(noise-mid);
    if(air){
      const frog=max(0,cos(t*2.9+sin(t*1.6)))**16;
      a[i]=(.29*low+.044*mid+.069*frog*sin(901*t+3*sin(124*t))+
        .045*sin(t*20317+3*sin(t*71))*max(0,sin(t*4.2))**3*sin(t*37)**6+
        .034*sin(t*25508+6*sin(47*t))*max(0,cos(2*t))**2*sin(t*58)**8+
        .055*sin(2360*t+18*sin(t*11))*max(0,sin(t*1.35))**34)*min(1,t*3,(n-i)/sr*3);
      continue;
    }
    const rush=id==="thread"||id==="wraith",teeth=id==="pitcher"||id==="grinfolk";
    phase+=tau*f/sr*(death?1.31-.95*u:rush?.65+u*u:1.04+.22*sin(t*25)+.12*sin(69*t));
    const env=min(1,t*110)*(1-u)**.68;
    const v=rush?(.66*(mid-low)+.25*sin(phase)+.16*sin(phase*1.034))*sin(pi*u)**2:
      teeth?(.52*sin(phase+2*sin(phase*.47))+.32*mid)*(.6+.4*sin(89*t))+.48*noise*max(0,cos(t*64))**12:
      (.43*sin(phase+1.7*sin(phase*1.47))+.26*sin(phase*.51)+.38*low)*(.68+.32*cos(t*(f>400?145:34)));
    a[i]=env*v+(i>2053?.21*a[i-2053]:0);
  }
  wildBank.set(key,buf);return buf;
}
function jungleCall(id,amp,rate=1){
  if(!audio||muted)return;
  const src=audio.createBufferSource(),g=audio.createGain();
  src.buffer=jungleClip(id);src.playbackRate.value=rate;g.gain.value=amp;
  src.connect(g).connect(master);src.start();
}
function monsterCry(e, death, heavy) {
  if (!audio || muted) return;
  if (monsterChannels.size >= 5) {
    if (!death) return;
    const oldest = monsterChannels.values().next().value;
    monsterChannels.delete(oldest);
    oldest.stop();
  }
  const id = monsterVoice(e), src = audio.createBufferSource(), gain = audio.createGain();
  src.buffer = level===12 && (e.plant || ["grinfolk","thread","widow","choir","stag","razor","bat","tick","wraith"].includes(id)) ? jungleClip(e.plant?"pitcher":id,death) : monsterSample(id, death);
  // Audio variation doesn't touch deterministic combat RNG.
  src.playbackRate.value = (e.tide?.small ? 1.17 : 1) *
    ((heavy && !death ? 0.935 : 1) + (Math.random() - 0.5) * (death ? 0.09 : 0.20));
  gain.gain.value = death ? (e.boss ? 0.53 : 0.39) : (e.boss ? 0.35 : 0.27);
  src.connect(gain).connect(master);
  src.onended = () => { monsterChannels.delete(src); src.disconnect(); gain.disconnect(); };
  monsterChannels.add(src);
  src.start();
}
function impact(e, b, heavy, kill, m) {
  const hard = heavy || kill;
  shock = max(shock, kill ? 0.18 : heavy ? 0.129 : 0.058);
  hitStop = max(hitStop, kill ? 0.066 : heavy ? 0.054 : 0.032);
  kick = hard ? 1 : 0.49;
  pulse = hard ? 0.123 : 0.081;
  glint.position.copy(b);
  glint.position.y += 1.17;
  glint.color.setHex(m.hammer ? 0x69edff : 0xffb665);
  blood(
    b,
    kill ? 17 : 5,
    e.maul ? 0x8c2936 : e.mire ? (e.mire.kind==="bat"?0x70333e:0x7d8246) : e.tide ? (e.tide.role==="veil"?0x789794:0x916858) : e.slime ? 0x9acf37 : e.kind === "s" || e.melee ? 0xc5b99c : 0,
  );
  blood(b, hard ? 9 : 4, m.hammer ? 0x8be4ff : 0xffbc68);
  strikeSound("body", hard ? 0.88 : 1.13, hard ? 0.27 : 0.19);
  monsterCry(e, kill, heavy);
  if(e.maul)strikeSound("gurgle",kill?.55:.99,kill?.65:.38);
  if (kill) {
    corpses.push({ a: e.a, dir: e.recoil, life: 0.43, base: b.y, heavy });
    dc = max(0, dc - 0.28);
  }
}
function aftermath(dt) {
  pulse = max(0, pulse - dt);
  glint.intensity = 240 * pulse;
  kick *= Math.exp(-dt * 12);
  riposte = max(0, riposte - dt);
  for (let v of trail) {
    if (!v.visible) continue;
    v.life -= dt;
    v.visible = v.life > 0;
    v.material.opacity = 0.86 * max(0, v.life / 0.128);
  }
  for (let i = bossWakes.length - 1; i >= 0; i--) {
    const w = bossWakes[i];
    w.life -= dt;
    if (w.life <= 0) {
      world.remove(w.a);
      w.a.material.dispose();
      bossWakes.splice(i, 1);
      continue;
    }
    const f = w.life / 0.31, grow = 1.12 - 0.40 * f;
    w.a.scale.set(w.x * grow, f * 1.32, w.z * grow);
    if (w.profile !== "lane") w.a.rotation.y = w.yaw + (1 - f) * 0.48;
    w.a.material.opacity = f * f;
  }
  for (let w of waves.slice()) {
    w.life -= dt;
    let f = max(0, w.life / 0.21),
      s = (1 - f * f) * w.radius * 2;
    w.a.scale.set(s, s, f * 0.27);
    if (w.life <= 0) {
      world.remove(w.a);
      waves.splice(waves.indexOf(w), 1);
    }
  }
  for (let v of corpses.slice()) {
    v.life -= dt;
    let t = clamp(1 - v.life / 0.43, 0, 1),
      b = v.a.position;
    let force = dt * (1 - t) * (v.heavy ? 12 : 6);
    let x = b.x + v.dir.x * force,
      z = b.z + v.dir.z * force;
    if (!blocks.some((w) => inside(w, x, z, 0.27))) {
      b.x = x;
      b.z = z;
    }
    b.y = v.base + sin(t * pi) * (v.heavy ? 0.81 : 0.37) - t * t * 0.52;
    v.a.rotation.x = -t * 2.25;
    v.a.rotation.z = t * 0.94;
    if (v.life <= 0) {
      world.remove(v.a);
      v.a.traverse((o) => {
        if (o.isSprite) o.material.dispose();
        releaseActor(o);
        if (o.isInstancedMesh) o.dispose();
      });
      corpses.splice(corpses.indexOf(v), 1);
    }
  }
}

function effects(dt) {
  aftermath(dt);
  ghost.visible = neck;
  hero.blade.visible = !neck && !hammer && !glaive;
  pole.visible = glaive;
  glacier.visible = hammer;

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
// The Black Office. Each row describes a different instrument in the
// local mono sample bank. Durations include the padding between attacks.
const lengths = [
  3, 3, 3, 2, 4, 3, 1, 0.5, 1, 2, 1, 1.5, 0.5, 1, 0.5, 1, 1, 4, 3, 2, 3, 3, 1,
  3,
];
const offsets = [0];
for (const seconds of lengths) offsets.push(offsets.at(-1) + seconds);
const tuning = [
  130.82, 65.41, 65.2, 58.27, 130.81, 110, 65.41, 65.41, 293.5, 523.25, 0, 0, 0,
  0, 0, 0, 55, 0, 0, 0, 130.81, 261.63, 130.81, 261.63,
];
let orchestra = null,
  bankRequest = null,
  score = null,
  vaultIR;
function prepareConsort() {
  if (!audio || bankRequest || location.protocol === "file:") return;
  bankRequest = fetch("consort.mp3?v=16")
    .then((res) => {
      if (!res.ok) throw Error(res.status);
      return res.arrayBuffer();
    })
    .then((data) => audio.decodeAudioData(data))
    .then((buffer) => {
      if (buffer.duration < offsets.at(-1) - 0.05)
        throw Error("Short sample bank");
      orchestra = buffer;
    })
    .catch(() => {
      bankRequest = null;
    });
}
// A single stereo return per score. Darken the diffuse tail, keeping
// four discrete wall reflections. No convolution on the attack bus.
function stoneRoom() {
  if (vaultIR && vaultIR.sampleRate === audio.sampleRate) return vaultIR;
  const sr = audio.sampleRate,
    ir = audio.createBuffer(2, Math.floor(sr * 1.83), sr);
  let seed = 3819;
  for (let c = 0; c < 2; c++) {
    const a = ir.getChannelData(c);
    let last = 0;
    for (let i = Math.floor(sr * 0.041); i < a.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      last += (seed / 2147483648 - last) * 0.33;
      a[i] =
        last * Math.exp((-3.48 * i) / sr) * Math.min(1, (i / sr - 0.041) * 24);
    }
    for (const time of [0.039, 0.067, 0.109, 0.173])
      a[Math.floor((time + c * 0.006) * sr)] = 0.64;
  }
  return (vaultIR = ir);
}
function finishPhrase() {
  if (!score) return;
  const t = audio.currentTime;
  score.out.gain.setTargetAtTime(0, t, 0.024);
  for (const source of score.active) source.stop(min(source.stopAt, t + 0.12));
  score = null;
}
// The Empty Register: nothing but two stops of the same sampled pipe
// organ. Irregular pleas over a pedal, no beat, drums, or sprint layer.
// Sections overlap just enough to hear the space after the pipes close.
const needleRegistrations=[
  [12.4, [[0,1,40,.34,13.2],[2.65,0,59.02,.16,8.2],[6.14,0,65.02,.088,7.0]]],
  [13.7, [[.28,1,39,.32,13.9],[4.18,0,57,.16,11.3],[8.16,0,58.98,.09,7.6]]],
  [11.8, [[2.28,0,52,.23,10.3],[6.12,0,61.98,.103,6.6]]],
  [14.2, [[.16,1,42,.35,14.4],[2.82,0,54,.16,9.7],[8.34,0,67.99,.097,6.5]]],
  [11.1, [[.57,1,40,.29,10.4],[4.30,0,51.98,.183,7.55]]],
  [14.8, [[.88,1,37,.36,13.0],[3.58,0,55,.165,9.9],[7.94,0,64.03,.095,9.2]]],
  [12.1, [[2.62,0,53,.195,9.0],[5.98,0,59.99,.108,8.4]]],
  [15.2, [[.34,1,35,.29,14.4],[6.25,0,60.02,.126,7.8]]],
];
function needleOrganTick(s,play){
  const i=s.index++, at=s.at, turn=i%needleRegistrations.length;
  const [span,chord]=needleRegistrations[turn];
  const h=(Math.imul(s.salt+11467,1664525)+Math.imul(i,1013904223))>>>0;
  s.at+=span+((h>>>20)%17)*.077;
  for(let j=0;j<chord.length;j++){
    const [late,slot,midi,amp,len]=chord[j];
    const variation=i>0 && j>0 && ((h>>>(j*7))&7)===2?(turn===2||turn===6?1:-1):0;
    const rate=(440*2**((midi+variation-69)/12))/tuning[slot];
    play(s,at+late+(j?((h>>>(j+9))&7)*.068:0),slot,rate,amp,len);
  }
}
let needlePipeBank;
const needlePipes=[];
function needlePipe(slot){
  if(needlePipeBank!==orchestra){needlePipeBank=orchestra;needlePipes.length=0;}
  if(needlePipes[slot])return needlePipes[slot];
  const sr=orchestra.sampleRate, src=orchestra.getChannelData(0);
  const start=Math.floor(sr*(offsets[slot]+.65));
  // Loop the stable body of the real organ sample. Match the fundamental
  // cycle count and overlap back into the pick-up before the loop starts.
  const n=Math.round(sr*Math.round(1.34*tuning[slot])/tuning[slot]);
  const m=Math.floor(sr*.19), buffer=audio.createBuffer(1,n,sr), wave=buffer.getChannelData(0);
  for(let i=0;i<n;i++){
    const t=clamp((i-n+m)/(m-1),0,1);
    const f=t*t*(3-2*t);
    wave[i]=f?src[start+i]*(1-f)+src[start+i-n]*f:src[start+i];
  }
  return needlePipes[slot]=buffer;
}
function heldNeedlePipe(s,at,slot,rate,amp,len){
  const src=audio.createBufferSource(), gain=audio.createGain(), end=at+len;
  src.buffer=needlePipe(slot);
  src.loop=true;src.playbackRate.value=rate;
  gain.gain.setValueAtTime(0,at);
  gain.gain.linearRampToValueAtTime(amp,at+min(2.6,.33*len));
  gain.gain.linearRampToValueAtTime(amp*.89,end-min(4.55,.49*len));
  gain.gain.exponentialRampToValueAtTime(.00008,end);
  src.connect(gain);gain.connect(s.out);gain.connect(s.echo);
  s.active.add(src);src.onended=()=>s.active.delete(src);
  src.stopAt=end+.004;src.start(at);src.stop(src.stopAt);
}

function newScore(duel) {
  finishPhrase();
  const out = audio.createGain(),
    echo = audio.createConvolver(),
    wet = audio.createGain();
  out.gain.value = duel
    ? 0.74
    : level === 11 || level === 12
      ? 0.84
      : level === 7
        ? .77
        : 1;
  out.gain.value *= musicGain;
  out.connect(master);
  echo.buffer = stoneRoom();
  wet.gain.value = duel ? 0.26 : level===7 ? .64 : 0.48;
  echo.connect(wet).connect(out);
  score = {
    out,
    echo,
    duel,
    organ:!duel && level===7,
    active: new Set(),
    index: 0,
    at: audio.currentTime + 0.018,
    salt: Math.floor(Math.random() * 65536),
  };
}
function soundNote(s, at, slot, rate, amp, len) {
  // Scheduled sources still belong to the transport until onended.
  // Reserve a voice only if the previous source overlaps this onset.
  if(s.organ){if(s.active.size<18)heldNeedlePipe(s,at,slot,rate,amp,len);return;}
  if (s.active.size >= 56) return;
  if (s.active.size >= 36) {
    let count = 0;
    for (const source of s.active)
      if (source.stopAt > at && ++count >= 36) return;
  }
  const src = audio.createBufferSource(),
    gain = audio.createGain();
  src.buffer = orchestra;
  src.playbackRate.value = rate;
  const duration = min((lengths[slot] - 0.018) / rate, len),
    end = at + duration;
  const soft = slot < 6 || slot === 9 || slot === 21 || slot === 23;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(
    amp,
    at + min(duration * 0.24, soft ? 0.052 : 0.002),
  );
  gain.gain.setValueAtTime(
    amp,
    end - min(duration * 0.42, soft ? 0.34 : 0.068),
  );
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  src.connect(gain);
  gain.connect(s.out);
  if (soft || [8, 11, 12, 15, 17, 18, 19, 20, 22].includes(slot))
    gain.connect(s.echo);
  s.active.add(src);
  src.onended = () => s.active.delete(src);
  src.start(at, offsets[slot]);
  src.stopAt = end + 0.004;
  src.stop(src.stopAt);
}
// Pitch characters are semitone offsets above the pedal. The two
// melodic lines have independent rhythms. Lower-case letters extend
// the range through the octave. Dots let the preceding voice decay.
// Form letters per bar: toll, lament, procession, counterpoint,
// iron riff, rupture, blast. Each floor has its own harmonic rhythm.
function office(
  title,
  bpm,
  tonic,
  bass,
  form,
  colour,
  voice,
  drum,
  ostinato,
  cantus,
  reply,
) {
  return {
    title,
    bpm,
    tonic,
    bass,
    form,
    colour,
    voice,
    drum,
    ostinato,
    cantus,
    reply,
    n: drum.length,
  };
}
const movements = [
  null,
  office(
    "A mouthful of earth",
    78,
    38,
    [0, 0, -1, 0, 0, -4, -2, -5],
    "TLLPPCPRLPICPPCR",
    1,
    4,
    "K.....k.K..s..k.",
    "0...0..10...6...",
    "7.....8.7..3..1.",
    "3...1...0.....1.",
  ),
  office(
    "Salt in the wound",
    94,
    36,
    [0, -2, -4, -5, 0, 1, -2, -5],
    "PLPCIPLRCCPIPLPR",
    2,
    9,
    "K..k.sK...s.",
    "0.7..30.6.1.",
    "3..2.0..7.8.",
    "..0..3..2..1",
  ),
  office(
    "Mute the bells",
    66,
    35,
    [0, 0, 1, -5, 0, -1],
    "TLTLCPRPLTCR",
    0,
    20,
    "K...s...k...",
    "0.....7.....",
    "c...b...6...",
    "..7...8...3.",
  ),
  office(
    "Water in the lungs",
    83,
    37,
    [0, 1, 0, -3, 0, 6, 1, 0],
    "LTPRPPIRLCIPPPTR",
    2,
    5,
    "K..k..s.k.",
    "0..1..0.6.",
    "1.....4.3.",
    "...6...7.0",
  ),
  office(
    "The broken succession",
    116,
    38,
    [0, -1, -2, -3, -4, -5, -7, -5],
    "PCICPCIRCLPCICPR",
    0,
    23,
    "K.k.s.K..ks.",
    "070c.7b.7.87",
    "c..b.875.431",
    "..34..57.810",
  ),
  office(
    "A red thread",
    137,
    34,
    [0, 0, 1, 4, 0, -2, 1, 0],
    "IPICPIBRICIPBIPR",
    3,
    22,
    "K..ks.k.K.s.k.",
    "00.10.0.60.31.",
    "7..8..b.c.b.8.",
    "..3..4.76..31.",
  ),
  office(
    "The Empty Register",
    70,
    40,
    [0, 0, -2, -5, 0, 0, 1, -2],
    "LLTRLPCRLTPLCPPR",
    5,
    9,
    "K.......k..s...",
    "0....7....1....",
    "c......b8.7....",
    "...3.....1....0",
  ),
  office(
    "Teeth of the mill",
    124,
    36,
    [0, 0, 6, 1, 0, -2, 1],
    "IPIPCRBIPICRIP",
    2,
    5,
    "K.k.s.k",
    "00.60.1",
    "6..7.1.",
    "..3.4.0",
  ),
  office(
    "Lanterns Beneath the Tide",
    76,
    38,
    [0, 0, 1, 0, 3, 5, 1, -2],
    "LLCLLCCL",
    8,
    9,
    "............",
    "............",
    "0...13..7...",
    "............",
  ),
  office(
    "A debt of marrow",
    98,
    38,
    [0, -2, -4, -5, 0, -2, -4, -5],
    "PLPCPCIRCCICIBPR",
    0,
    4,
    "K...k.s.K.s.",
    "0...7.3.1.0.",
    "7...8..7.431",
    "..3..2..1..0",
  ),
  office(
    "The king's dogs",
    158,
    35,
    [0, 0, -2, 1, 0, 3, 1, -5],
    "IPIBICBPIPIBCBIR",
    3,
    22,
    "K.k.s.k.K..ks.kk",
    "00.700.60.310.10",
    "7..8..7.3.41.0..",
    "..0..13..4..31.0",
  ),
  office(
    "Voices in the canopy",
    172,
    38,
    [0, -4, -2, -5, 0, 1, -1, 0],
    "CIPBICBRPICBIBIR",
    1,
    23,
    "K.ks.kK.sk.k",
    "0070.810.630",
    "7.87.31.0..1",
    "3..1..0..6.7",
  ),
  office(
    "Vesper • The cracked bell",
    182,
    38,
    [0, 1, 0, -5, -4, -2, 1, -5],
    "ICBBIRTBCCBBIRBB",
    0,
    23,
    "K.ks.ks.K.ks",
    "070c07b07807",
    "cb8754310134",
    "0..1..3..7..",
  ),
  office(
    "Ash • Scour the flesh",
    202,
    34,
    [0, 1, 0, 6, 0, -2, 1, 0],
    "BIRBIBBRIICBBBBR",
    3,
    22,
    "K.ks.Kks.k",
    "0010.60.31",
    "7.8.4.3101",
    ".0.13..6.7",
  ),
  office(
    "Brine Maul • The Drowned Measure",
    112,
    38,
    [0, 1, 0, -2, 3, 1, -5, 0],
    "LLLLCCCC",
    8,
    9,
    "............",
    "............",
    "010.3.71.0..",
    "............",
  ),
];
// The second strain and the broken cadence are written independently
// of the opening. The last bar leaves the next downbeat unresolved.
const strains = [
  null,
  ["3...1..0....6...", "8..7..631......."],
  ["8.7..3.2..0.", "1..0..7....6"],
  ["...6...7...1", "8.....7...b."],
  ["6.71..0...", "4..3..1..0"],
  ["13578bc.b875", "4310..b..1.."],
  ["c.b876..4..31.", "1.0...6.4..10."],
  ["3...5..3....2..", "8.....7....1..."],
  ["31.06.7", "6.31.0."],
  ["1..0...a.7..", "7...3...1..."],
  ["3.57.8b..c..", "b.875.431..0"],
  ["3..4..7.8.7.43.1", "0.1.3.4.61..0..."],
  ["0..1387.651.", "8.731...0..b"],
  ["310b8b758754", "3431010b.1.."],
  ["43.170.61.", "60.13.4.10"],
  ["a.81.3.10...", "7.0.13.1.0.."],
];
// Only the acoustic flute and Flemish harpsichord from the shared sample
// bank. Both the approach and the Brine Maul use this pair, in the same 6/8.
const harborTune = [
  ["0...13..7...", "1..0...a.7..", "3..0..57.a..", "7...3...1...",
   "7.8a...7.3..", "5...31..0...", "1...3...7.6.", "3..1..0....."],
  ["010.3.71.0..", "a.81.3.10...", "737.81.a.7..", "7.0.13.1.0..",
   "c.a8.7.3.1..", "7.67.31.0...", "1.37.671.0..", "3.10.1.0...."],
];
function harborMusic(m, id, bar, t, seed, fury, attack, note) {
  const duel = id === 15, verse = bar % 8, turn = bar >= 2 && verse !== 0 && seed % 4 === 1;
  const phrase = harborTune[Number(duel)][verse];
  const digit = phrase[t], key = m.tonic + 24;
  if (digit !== ".") {
    let len = 1;
    while (phrase[t + len] === ".") len++;
    const accent = t === 0 || t === 6;
    const pitch = key + parseInt(digit, 16) + (turn && t === 0 ? 12 : 0);
    const grace = (fury || attack || turn) && len >= 2 && t > 0 && t % 2 === 0;
    if (grace) note(9, pitch - 1, 0.14, 0.32);
    note(9, pitch, (accent ? 0.43 : 0.34) * (duel ? 0.88 : 1),
      min(duel ? 4.1 : 4.6, len - (grace ? 0.37 : 0.13)), grace ? 0.31 : 0);
  }
  const bass = m.tonic + 12 + m.bass[verse];
  // Dry jack accents mark the long beat; never sustain a keyboard bed.
  if ((t === 6 && (duel || verse % 2 === 1)) || (t === 0 && verse !== 0))
    note(8, bass, duel ? 0.19 : 0.123, 1.38, 0.02);
  if ((duel && t === 9) || (!duel && t === 10 && verse % 4 === 2)) {
    note(8, bass + 7, duel ? 0.142 : 0.097, 1.15, 0.04);
    if (fury || attack) note(8, bass + 12, 0.082, 0.75, 0.4);
  }
}
function choirBeyondScore(s,play){
  const final=jungle?.rain?.realm.active && jungle.boss.choir.phase===3;
  const n=s.index++,k=n%14,bar=Math.floor(n/14),at=s.at,dt=final?.174:.229,
    bass=[37,36,39,34,37,42][bar%6];
  s.at+=dt;
  const note=(slot,midi,amp,len,late=0)=>play(s,at+dt*late,slot,
    tuning[slot]?(440*2**((midi-69)/12))/tuning[slot]:midi,amp,len*dt);
  if(final && k%2)note(20,bass+[31,30,27,19,18,24,25][k>>1],.097,1.88);
  // A seven-beat procession; the second voice sings the first back in
  // contrary motion above a horn pedal. Keep the impact tells in front.
  if(k===0){
    note(1,bass-7,.152,13.7);note(4,bass+12,.153,12.9);
    note(19,1.97/(dt*13),.128,12.8);
  }
  if(k===2 || k===6 || k===10){
    const who=(k-2)/4,steps=[19,18,24],reply=[32,29,25];
    note(20,bass+steps[(who+bar)%3],.132,5.25);
    note(0,bass+reply[(who+bar)%3]+.042,.125,4.40,.73);
  }
  if(k===4 || k===11){
    note(8,bass+(k===4?24:31),.103,1.28);
    note(11,k===4?.68:.92,.099,1.7);
  }
  if(k===13)note(9,bass+25,.101,3.8,.22);
}

function canopyScoreTick(s,speed,hp,play){
  const n=s.index++,phase=s.duel?"choir":s.canopy?"crown":"roots",boss=phase==="choir",
    N=boss?10:14,k=n%N,bar=Math.floor(n/N),fury=boss && hp<=.5,
    dt=15/(boss?(fury?143:112):phase==="crown"?91:77+(speed>.72?7:0)),at=s.at;
  s.at+=dt;
  const tonic=[38,38,36,39,38,41,36,37][bar%8];
  const note=(slot,midi,amp,len,late=0)=>play(s,at+dt*late,slot,
    tuning[slot]?(440*2**((midi-69)/12))/tuning[slot]:midi,amp,len*dt);
  // Seven beats in the lower jungle; the canopy opens up into longer flute
  // answers. The choir answers in five with the intervals of the same motif.
  if(!k){
    note(4,tonic+12,boss?.143:.132,N+.85);
    if(bar%4!==3 || boss)note(1,tonic-3,boss?.124:.086,N+.7);
    note(11,boss?.87:.65,boss?.18:.117,3.8);
  }
  if(boss){
    if(k===2 || k===5 || k===8)note(20,tonic+[19,18,24,17,13][(bar+k)%5],.121,2.4);
    if(k===3 || k===6 || k===8 || fury && k===9)note(k===6?10:13,k===6?.79:.86,.198,1.9);
    if(fury && (k===5 || k===8))note(15,1.13,.098,1.2,.5);
    if(k===9 && bar%2===1)note(9,tonic+25,.114,2.5);
  }else{
    if([3,8,11].includes(k)){
      const mode=bar%4,steps=mode===3?[19,13,12]:mode===1?[12,15,18]:[19,18,13];
      const variant=bar>=2 && k===11 ? (Math.imul((s.salt||0)+bar*71,0x45d9f3b)>>>27)%3-1 : 0;
      note(9,tonic+steps[k===3?0:k===8?1:2]+variant+(phase==="crown"?12:0),phase==="crown"?.153:.12,k===3?4.7:3.2);
    }
    if(k===6 || k===12)note(phase==="crown"?8:15,phase==="crown"?tonic+19:.82,.095,1.9);
    if(k===8 && bar%2===0)note(12,.87,.086,1.05);
    if(k===12 && s.surge)note(13,1.09,.106,1.4,.42);
    if(k===13 && bar%4===3)note(18,.76,.089,4.2);
  }
}

function scoreTick(s, depth, speed, healthRatio, play) {
  if(depth===12){
    if(s.realm)choirBeyondScore(s,play);else canopyScoreTick(s,speed,healthRatio,play);
    return;
  }
  if(depth===7 && !s.duel){needleOrganTick(s,play);return;}
  const duel = s.duel,
    id = duel ? 12 + duel : depth,
    m = movements[id],
    i = s.index++,
    N = m.n,
    t = i % N,
    bar = Math.floor(i / N);
  const fury = duel && healthRatio < 0.42,
    run = !duel && speed > 0.72,
    attack = s.surge && !duel;
  const dt = 15 / (m.bpm + (fury ? 22 : !duel && run ? 10 : 0)),
    at = s.at;
  s.at += dt;
  // A fresh two-bar answer, locked to the harmonic ground. Preserve
  // the first statement. No new random draws in the simulation.
  let seed = Math.imul(s.salt + id * 57 + (bar >> 1) * 113, 0x45d9f3b);
  seed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b) >>> 0;
  const scene = m.form[bar % m.form.length],
    cut = scene === "R",
    blast = scene === "B" || fury,
    iron = scene === "I" || blast || attack,
    poly = scene === "C" || duel || attack,
    quiet = (scene === "T" || scene === "L") && !(attack || run || duel);
  const key = m.tonic,
    bass = key + m.bass[bar % m.bass.length],
    half = N >> 1;
  const note = (slot, midi, amp, beats, late = 0) => {
    const rate = tuning[slot]
      ? (440 * 2 ** ((midi - 69) / 12)) / tuning[slot]
      : midi;
    play(s, at + dt * late, slot, rate, amp, dt * beats);
  };
  if (id === 9 || id === 15) {
    harborMusic(m, id, bar, t, seed, fury, attack, note);
    return;
  }
  // Every four bars: call, answer, development and a suspended close.
  // Duels break up the phrase with a displaced answer after the cut.
  const [answer, cadence] = strains[id];
  const lead = [m.cantus, answer, seed % 2 ? m.cantus : answer, cadence][
    bar % 4
  ];
  const descant = bar % 4 === 2 ? cadence : m.reply;
  const semitone = (ch) => parseInt(ch, 16);
  if (cut) {
    // Let the reverb swallow a beat, then suck the room backwards.
    if (t === 0) {
      note(17, 0.68, 0.15, N * 1.3);
      note(4, key + 12, 0.145, N);
    }
    if (t === half) note(19, 1.97 / (dt * (N - half)), 0.119, N - half);
    if (!duel || t < N - 3) return;
  }
  if (t === 0) {
    note(
      m.colour,
      bass + (m.colour === 0 || m.colour >= 4 ? 12 : 0),
      0.165,
      N * 1.19,
    );
    const pedal = id === 10 ? bass : key;
    note(0, pedal + 12, m.colour === 0 ? 0.049 : 0.117, N * 1.11);
    if (id === 4 || id === 8) note(11, id === 4 ? 0.54 : 1.04, 0.179, half);
    if (id === 2 && bar % 2) note(19, 1.94 / (dt * N), 0.107, N);
      if (id === 10) note(1, bass, 0.181, N);
    if (scene === "T" || bar % 4 === 0)
      note(17, 0.63 + 0.03 * (id % 6), 0.112, N * 1.65);
    if (scene === "T" || (duel === 1 && bar % 2 === 0))
      note(20, key + 12, 0.155, N * 1.52);
    // A fifth sags a semitone against a held tonic. Human voices
    // enter late and keep the previous pitch across the bar line.
    if (!iron || duel)
      note(
        4,
        pedal + (bar % 4 === 1 || scene === "T" ? 18 : 19),
        0.14,
        N * 1.26,
        0.14,
      );
    if (duel ? bar % 2 === 0 : iron) note(3, bass, 0.16, half * 0.89);
  }
  if (t === half && (scene === "L" || bar % 4 === 2 || s.threat))
    note(18, 0.54 + 0.027 * (seed % 9), 0.077, N * 0.98);
  if (t === half && !duel && (run || iron || id === 8))
    note(2, bass, 0.151, half * 1.22);
  const hit = m.drum[t];
  if (
    (!duel || t === 0) &&
    (hit === "K" || (hit === "k" && (!quiet || t === half)))
  ) {
    note(10, hit === "K" ? 0.86 : 1.04, hit === "K" ? 0.36 : 0.243, 5);
    note(16, bass >= 38 ? bass - 12 : bass, 0.142, 4);
  }
  if (hit === "s" && !quiet && !(duel && blast))
    note(duel || iron ? 12 : 11, iron ? 1.13 : 0.78, iron ? 0.18 : 0.135, 4);
  if (((t === N - 2 && bar % 2 === 1) || (id === 8 && t === 4)) && !quiet)
    note(15, 0.48 + 0.023 * (bar % 7), 0.074, 3);
  if ((run || attack) && t % 2 === 1) note(13, 1.17, 0.059, 0.92);
  // Ostinati articulate roots, the upper parts stay in the local mode.
  // At the Engine, the five-step crank walks through a seven-step bar.
  const low = id === 8 ? "06013"[i % 5] : m.ostinato[t];
  if (low !== "." && (!quiet || t === 0 || run)) {
    const pitch = bass + semitone(low);
    note(iron ? 7 : 6, pitch, iron ? 0.216 : 0.194, iron ? 1.6 : 2.46);
    if (poly && !duel && t % 2 === 0) note(8, pitch + 12, 0.102, 1.83, 0.08);
  }
  function sing(part, second) {
    const shift = bar >= 2 && seed % 3 === 0 && second ? 2 : 0;
    const j = (t + N - shift) % N;
    if (part[j] === ".") return;
    let length = 1;
    while (part[j + length] === ".") length++;
    const turn = bar >= 2 && seed % 4 === 1 && !second;
    const deg = semitone(part[j]),
      pitch = key + 12 + (turn ? 12 - deg : deg);
    const voice = second
      ? bar % 2
        ? 8
        : 21
      : bar % 4 === 2 && !duel && id !== 7
        ? id % 2
          ? 5
          : 21
        : m.voice;
    const high = voice === 9 || voice === 21 || voice === 8;
    const ornament = !second && length >= 3 && bar % 2 === 1 && seed % 2 === 0;
    if (ornament) note(8, pitch + 13, 0.107, 0.44);
    note(
      voice,
      pitch + (high ? 12 : 0),
      second ? 0.098 : 0.153,
      length + (voice === 8 ? 0.28 : 0.65),
      ornament ? 0.36 : 0,
    );
  }
  if (scene !== "T" || attack || run) sing(lead, false);
  if (poly || (scene === "P" && bar % 2) || run) sing(descant, true);
  if (id === 3 && t % 4 === 0) note(20, key + [12, 19, 23][t / 4], 0.138, 8);
  if (id === 5 && !cut && t % 2 === 1)
    note(8, bass + 24 + [0, 3, 7, 12, 11, 7][t >> 1], 0.122, 1.8);
  if (id === 6 && t % 7 === 3) note(11, 0.67, 0.176, 4);
  if (id === 8 && i % 5 === 3) note(15, 0.71, 0.12, 2.1);
  if (id === 11 && t % 4 === 3) note(7, bass, 0.133, 0.82, 0.39);
  if (id === 12 && bar % 2 && t % 3 === 0) note(4, key + 19 - t / 3, 0.119, 5);
  if (iron && t % 2 === 0) {
    const pitch =
      key +
      12 +
      semitone(
        lead[t] === "." ? (descant[t] === "." ? "0" : descant[t]) : lead[t],
      );
    note(22, pitch, 0.127, 1.15);
    if (blast) note(22, pitch, 0.114, 1.06, 1);
  }
  if (duel) {
    const gate = ["", "x.x.x.xx.x.x", "xx..x.xx.x", "x.xx.x.xx.x.xx.x"][duel];
    if ((gate[t] === "x" || (blast && t % 2 === 0)) && !(cut && t < N - 2))
      note(14, 0.91 + 0.045 * (i % 4), 0.41, 1.77);
    if (blast && t % 2) note(12, 1.13 + (t % 3) * 0.06, 0.165, 1.15);
    if (t === 0 || (blast && t === half)) note(13, 0.89, 0.124, 4);
    // Retrigger the clipped transient in short triplet tears. Leave a
    // hole in the following bar when a rupture interrupts the phrase.
    if (duel === 1 && t % 3 === 0)
      note(8, bass + 24 + [0, 7, 12, 11][t / 3], 0.134, 2);
    if (duel === 2 && t === 4) note(11, 0.8, 0.148, 2);
    if (t === N - 1 && (fury || bar % 3 === 2)) {
      for (let j = 0; j < 3; j++) note(14, 1.14 + 0.24 * j, 0.196, 0.32, j / 3);
    }
    if (fury && t === half) note(21, key + 25, 0.124, half);
  }
}
function conduct() {
  const boss = enemies.find((e) => e.boss);
  const duel =
    boss && (jungle?.rain?.realm.active || inside(goal, p.x, p.z, 0.25))
      ? (boss.boss === 4 || boss.choir)
        ? 2
        : boss.boss
      : 0;
  scheduleScore(
    duel,
    boost,
    tempo > 0 || rush > 0,
    boss
      ? boss.boss === 4
        ? boss.frenzy
          ? 0.3
          : 0.85
        : boss.hp / boss.total
      : 1,
  );
}
// Short, mono sample bank synthesized once per session. Paired metal bars
// beat against each other. Inharmonic overtones die before the fundamental.
let nightBank,nightEverywhere=false;
try{nightEverywhere=localStorage.getItem("canopy-ensemble")==="all";}catch{}
function bronzeSample(id){
  nightBank??=[];
  if(nightBank[id])return nightBank[id];
  const sr=22050,n=Math.floor(sr*[3.9,1.65,1.51,.94,.46][id]);
  const buf=audio.createBuffer(1,n,sr),out=buf.getChannelData(0);
  const hz=[68,414,421,58,3850][id],tau=2*pi;
  for(let i=0;i<n;i++){
    const t=i/sr,u=t*hz*tau;
    let v;
    if(id===4){
      const k=t*13%1;
      v=.39*sin(u+8*sin(t*74))*sin(pi*k)**5*(1-t*2.15);
    }else if(id===3){
      v=.85*sin(u+6*(1-Math.exp(-60*t)))*Math.exp(-5*t)+.21*sin(u*3.13)*Math.exp(-32*t);
    }else{
      const k=t*(id?2.36:.77);
      v=.51*Math.exp(-k)*sin(u+.51*sin(19*t))+
        .25*Math.exp(-2*k)*sin(u*(id?2.76:1.52))+
        .15*Math.exp(-4*k)*sin(u*(id?4.92:2.08))+
        .09*Math.exp(-9*k)*sin(7.23*u);
    }
    out[i]=v*min(1,t*900,(n-i)/540);
  }
  return nightBank[id]=buf;
}
function bronzeVoice(s,at,id,rate,amp){
  if(s.active.size>=30)return;
  const src=audio.createBufferSource(),g=audio.createGain();
  src.buffer=bronzeSample(id);src.playbackRate.value=rate;
  g.gain.value=amp;src.connect(g);g.connect(s.out);
  if(id!==3)g.connect(s.echo);
  s.active.add(src);src.onended=()=>s.active.delete(src);
  src.stopAt=at+src.buffer.duration/rate;src.start(at);
}
// A 64-bar arc. Two players fill complementary subdivisions around a
// slower melody, gathering speed before a four-bar clearing.
const bronzeLines=[
  [0,2,1,0,4,3,1,0],[2,4,3,1,2,0,1,3],
  [4,2,3,4,5,3,1,2],[5,4,6,3,5,2,1,0]
], bronzeScale=[1,1.065,1.255,1.49,1.593,2,2.13];
function canopyBed(s,at,id,rate,amp,duration){
  soundNote(s,at,id,rate,amp*(id===9?.41:.52),duration);
}
function nightPulse(s,at,dt,n){
  const home=level===12,bar=Math.floor(n/16)%64,k=n%16,
    act=bar>>4, line=bronzeLines[act],degree=line[(bar+(k>>2))%8],
    intensity=bar>=60?0:s.duel?3:act,vol=home?1:.46;
  const hit=(id,ratio,amp,late=0)=>bronzeVoice(s,at+dt*late,id,ratio,vol*amp);
  if(!k && bar%4===0)hit(0,bronzeScale[line[bar%8]],.28);
  if(home && (k===3 || k===11 && bar%3===0))hit(4,.91+.11*sin(bar*17+k),.056);
  if(!k || k===9 || intensity>=2 && (k===6 || k===14))hit(3,k?1.26:.89,k?.16:.23);
  if(k%4===0 || intensity && k%4===2){
    hit(1,bronzeScale[degree],.109);
    if(k%4===0)hit(2,bronzeScale[degree],.077,.04);
  }
  if(intensity>=2 && k%2 && (intensity===3 || k%4===3))
    hit(2,bronzeScale[line[(bar+1+(k>>1))%8]],.081);
  if(home && !s.duel && k===1 && bar%4!==3)
    soundNote(s,at,9,414*bronzeScale[degree]/523.25,.126,dt*11);
}

// One transport throughout the ascent. Each bell is a structural tone,
// with F and C as neighbours. The final cycle quotes the player's lesson.
const bonePitches=[110,146.83,164.81];
function ritualTick(s,stage,v,play=soundNote,metal=bronzeVoice){
  const i=s.index++,k=i%16,bar=(i>>4)%8,at=s.at;
  const target=[0,80,94,109,122,146][stage];
  s.bpm=(s.bpm??target)+clamp(target-(s.bpm??target),-1,1);
  const dt=15/s.bpm;
  s.at+=dt;
  const hushed=stage===4 && v.room===1 && !v.done[1];
  if(s.hushed!==hushed){
    s.hushed=hushed;
    s.out.gain.setTargetAtTime((hushed?.14:.74)*musicGain,at,.065);
  }
  const phrase=stage===5 && v?.pattern?.length?v.pattern:[0,1,2,0];
  const degree=phrase[(bar+(k>>2))%4],root=bonePitches[phrase[bar%4]];
  const hz=bonePitches[degree],pass=bar%2?174.61:130.81;
  const note=(id,f,amp,span)=>play(s,at,id,tuning[id]?f/tuning[id]:f,amp,span*dt);
  if(!k || k===9 || stage>=2 && k===6 || stage>=3 && k===14)
    metal(s,at,3,k?1.28:.89,k?.137:.24);
  if(hushed)return;
  if(!k && !(bar%2))metal(s,at,0,root/136,.234);
  if(!k)note(4,root,.124,15);
  if(k%4===0 || stage>=2 && k%4===2 && (bar%4!==3 || k<10)){
    const f=k%4 && k===10?pass:hz;
    metal(s,at,1,f*4/414,.12);
    if(!(k%8))metal(s,at+.008,2,f*4/414,.062);
  }
  if(stage>=2 && (k===1 || k===11 && bar%2) && bar%4!==3)
    note(9,(k===1?hz:pass)*4,.105,k===1?8:4);
  if(stage>=3 && k%2 && (stage>=4 || k%4===3) && !(bar===7 && k>11))
    metal(s,at,2,(k===15?root:k%4===1?pass:hz)*4/414,.078);
  if(stage>=4 && (k===3 || k===7 || k===12))note(20,hz*2,.115,3);
  if(stage===5){
    if(!(k%4)){note(16,hz/2,.165,3.8);note(15,.93,.124,2);}
    if(k===6 || k===10 || k===13 || bar%2 && k===15)note(7,root/2,.116,1.8);
  }
}
function scheduleScore(duel, speed, surge, hpRatio) {
  const realm=level===12 && !!jungle?.rain?.realm.active && !!duel;
  if (!score || duel !== score.duel) {
    newScore(duel);
  }
  score.realm=realm;
  const now = audio.currentTime;
  if (score.at < now) score.at = now + 0.007;
  if(level===12 && duel){
    const h=jungle?.rain?.realm.grasp,v=h?.organs;
    const stage=!realm?1:h?.active?(v?.active?4:3):jungle.boss.choir.phase===3?5:2;
    while(score.at<now+.119)ritualTick(score,stage,v);
    return;
  }
  if(level===12 && !score.forest && !jungle?.rain?.answered){
    const src=audio.createBufferSource(),g=audio.createGain();
    src.buffer=jungleClip("forest");src.loop=true;src.stopAt=Infinity;
    g.gain.value=.56;src.connect(g).connect(score.out);src.start(now);
    score.active.add(src);score.forest=src;
  }
  if(level===12 || nightEverywhere){
    score.bronzeAt=max(score.bronzeAt??score.at,now+.004);
    score.pulse??=0;
    while(score.bronzeAt<now+.119){
      const rise=min(1,(score.pulse%1024)/896),dt=15/(duel?136:75+33*rise);
      nightPulse(score,score.bronzeAt,dt,score.pulse++);
      score.bronzeAt+=dt;
    }
  }
  while (score.at < now + 0.119) {
    if (score.index % movements[duel ? 12 + duel : level].n === 0)
      score.threat =
        mode === "play" &&
        !duel &&
        enemies.some(
          (e) => (e.ward || e.boss || e.porter) && gap(e.a.position) < 15,
        );
    score.surge = surge;
    if(level===12 && (score.index%14===0 || score.duel))score.canopy=p.y>5.9;
    scoreTick(score, level, speed, hpRatio, level===12 && !duel ? canopyBed : soundNote);
  }
}

function scoreTone(f, to, d, type, v) {
  tone(f, to, d, type, v * musicGain);
}
function music() {
  if(tribunal){royalScore();return;}
  if(court){courtScore();return;}
  if (level === 9) updateHarborSurf();
  if (level > 0 && level < 13) {
    if (muted) return;
    if (orchestra) {
      conduct();
      return;
    }
    // These two movements do not substitute the generic synth on a failed bank.
    if (level === 7 || level === 9) return;
    // Sparse emergency pedal if the download or decoder is unavailable.
    if (time >= next && !bankRequest) {
      next = time + 1.54;
      const root = 440 * 2 ** ((movements[level].tonic - 69) / 12);
      scoreTone(root, root * 0.998, 3.8, "triangle", 0.09);
      scoreTone(root * 2.99, root * 2.83, 2.1, "sine", 0.044);
      scoreTone(97, 38, 0.44, "sine", 0.145);
    }
    return;
  }
  if (time < next) return;
  next = time + (level > 10 ? 0.117 : 0.158);
  if (level === 0 || level === 13) {
    const phrase = [146.83, 220, 293.66, 349.23, 329.63, 220, 164.81, 138.59];
    if (beat % 4 === 0) {
      let f = phrase[(beat / 4) % 8];
      scoreTone(f, f * 0.996, 1.28, "triangle", 0.085);
      scoreTone(2.003 * f, 2 * f, 0.72, "sine", 0.049);
      quill(f, 0.146);
      if (beat % 16 === 8) strikeSound("jack", (f * 1.5) / 220, 0.075, 0.158);
    }
    if (beat % 16 === 0) scoreTone(73.42, 73.11, 3.2, "sine", 0.16);
    beat++;
    return;
  }
}

function hurt(d) {
  if (immune > 0 || dash > 0 || mode !== "play") return;
  streak = tempo = rush = 0;
  stagger = 0.33;
  shock = 0.16;
  blood(p, 10);
  health = max(0, health - d);
  immune = 1.28;
  strikeSound("body", 0.74, 0.74);
  strikeSound("bone", 0.63, 0.31, 0.026);
  hud();
  if (!health) {
    menu("lost");
    strikeSound("last", 0.86, 0.61);
    strikeSound("iron", 0.42, 0.41, 0.38);
    knell(73.42);
  } else strikeSound("gasp", 1 + 0.063 * sin(time * 13), 0.55, 0.016);
}
function inside(q, x, z, r = 0.14) {
  const dx = x - q.x, dz = z - q.z;
  if(q.villageRadius)return dx*dx+dz*dz<(q.villageRadius+r)**2;
  if (q.spireMotion?.spin) {
    const c = cos(q.yaw), s = sin(q.yaw);
    return abs(dx * c - dz * s) < q.w / 2 + r && abs(dx * s + dz * c) < q.d / 2 + r;
  }
  return abs(dx) < q.w / 2 + r && abs(dz) < q.d / 2 + r;
}
function gap(a) {
  return hypot(p.x - a.x, p.z - a.z);
}
// Adapted from the original Cask & Catacomb enemies and their state timers.
function ashWraith(e) {
  const hood = group(e.a, 0, 1.05, 0);
  e.body = hood;
  // A cowl falls open around an exposed skull.
  ball(hood, shroud, 0, 0.62, -0.13, 0.77, 0.796, 0.73);
  ball(hood, ink, 0, 0.592, 0.149, 0.64, 0.65, 0.25);
  muzzle(hood, skullTone, boneTone, 0, 0.566, 0.224, 0.4, 0.49, 0.348);
  ball(hood, shroud, 0, 0.089, -0.05, 0.81, 0.81, 0.514);
  for (let s of [-1, 1]) {
    tip(hood, shroud, s * 0.308, -0.077, 0.163, 0.315, 0.906, 0.43).rotation.x =
      -0.69;
    for (let i = 0; i < 3; i++)
      tip(
        hood,
        boneTone,
        s * (0.314 + 0.056 * i),
        -0.481,
        0.602,
        0.046,
        0.443,
      ).rotation.x = 2.19;
  }
  batch(hood);
  e.train = group(e.a, 0, 0.916, -0.167);
  for (let j = -3; j <= 3; j++) {
    const h = 0.68 + 0.28 * cos(j * 2.7);
    const shred = tip(e.train, shroud, j * 0.085, -h * 0.32, 0, 0.237, h, 0.31);
    shred.rotation.x = pi + 0.42;
    shred.rotation.z = j * 0.115;
  }
  batch(e.train);
}
function ironBull(e) {
  const body = (e.body = group(e.a, 0, 1.23, 0));
  e.hooves = [];
  ball(body, pelt, 0, 0.537, -0.055, 1.22, 1.56, 1.02);
  ball(body, pelt, 0, 0.864, 0.068, 1.62, 0.781, 0.963);
  cyl(body, hide, 0, 0.03, 0, 1.036, 0.32, 0.94);
  box(body, brass, 0, 0.029, 0.45, 0.305, 0.247, 0.101);
  const head = group(body, 0, 1.098, 0.464);
  head.rotation.x = -0.24;
  muzzle(head, bullMask, pelt, 0, 0, 0, 0.893, 0.967, 0.83);
  mesh(head, hoop, brass, 0, -0.334, 0.522, 0.235, 0.213, 0.49);
  for (let s of [-1, 1]) {
    const h = group(head, s * 0.355, 0.265, 0);
    cyl(h, horn, s * 0.206, 0.015, 0, 0.201, 0.514, 0.221).rotation.z =
      s * 1.35;
    tip(h, horn, s * 0.48, 0.297, 0, 0.205, 0.696, 0.222).rotation.z =
      -s * 0.274;
    cyl(h, brass, s * 0.055, 0.006, 0, 0.242, 0.11).rotation.z = pi / 2;
    ball(body, pelt, s * 0.697, 0.552, 0.152, 0.556, 0.986, 0.59).rotation.z =
      0.34 * s;
    cyl(body, brass, s * 0.857, 0.323, 0.187, 0.521, 0.18, 0.515);
    ball(body, pelt, s * 0.871, 0.021, 0.325, 0.431, 0.783, 0.51).rotation.x =
      -0.548;
    ball(body, hide, s * 0.884, -0.279, 0.551, 0.401, 0.431, 0.449);
    const hoof = group(e.a, s * 0.304, 1.167, 0);
    ball(hoof, pelt, 0, -0.227, 0.034, 0.53, 0.768, 0.604);
    cyl(hoof, pelt, 0, -0.682, -0.093, 0.326, 0.751, 0.369).rotation.x = 0.29;
    cyl(hoof, brass, 0, -0.895, -0.151, 0.371, 0.156);
    ball(hoof, ink, 0, -1.035, -0.028, 0.413, 0.303, 0.588);
    batch(hoof);
    e.hooves.push(hoof);
  }
  batch(body);
}
function haunt(q, bull = false, ward = false) {
  const a = group(world, q.x, q.y, q.z - (bull ? 2.45 : 0)),
    hp = bull ? 34 : 15;
  const e = {
    q,
    a,
    beast: bull ? "bull" : "ash",
    ward,
    hp,
    total: hp,
    coins: bull ? 50 : 29,
    cd: bull ? 0.32 : 0.76,
    phase: 0,
    freeze: 0,
    flash: 0,
    state: "hunt",
    timer: 0,
  };
  if (bull) ironBull(e);
  else ashWraith(e);
  if (ward) {
    wardens++;
    markWarden(e);
  }
  enemies.push(e);
  return e;
}
function crossingBeasts(n) {
  if ([5, 8, 12].includes(n)) {
    haunt(goal, true, n === 8);
    // Low parapets give the bull a physical boundary to hit.
    for (const s of [-1, 1]) {
      box(stat, 0x494442, (s * goal.w) / 2, 0.27, goal.z, 0.34, 0.54, goal.d);
      for (let j = -2; j <= 2; j++) {
        const z = goal.z + 3.43 * j;
        cyl(stat, brass, (s * goal.w) / 2, 0.51, z, 0.57, 1.24);
        tip(stat, horn, (s * goal.w) / 2, 1.38, z, 0.43, 0.796);
      }
    }
    place(
      0,
      goal.y,
      goal.z + goal.d / 2 + 2,
      4.7,
      "Bait the Minotaur into the parapet.",
    );
  }
}
function shift(e, state, t) {
  e.state = state;
  e.timer = t;
}
function wraithStep(e, dt, b, d) {
  e.body.rotation.z = 0.112 * sin(e.phase * 3);
  e.train.rotation.x = 0.45 + 0.3 * sin(e.phase * 5);
  e.body.position.y = 1.07 + 0.097 * sin(e.phase * 4.4);
  if (e.state === "forming") {
    e.a.scale.setScalar(clamp(1 - e.timer / 0.3, 0.12, 1));
    if (e.timer <= 0) {
      e.a.scale.setScalar(1);
      shift(e, "hunt", 0);
    }
    return;
  }
  if (e.state === "rake") {
    if (e.timer <= 0) {
      if (d < 1.89 && abs(b.y - p.y) < 1.17 && clearRay(b, p)) {
        perfect();
        hurt(2);
      }
      ring(b, 0x71a096, 1.36);
      shift(e, "withdraw", 0.48);
    }
    return;
  }
  const anchor = e.spireGuard;
  // The gatekeeper duels on the observatory's solid crown, not in midair.
  const gatekeeper = !!anchor && e.ward;
  if (anchor && (gap(anchor) > 10 || abs(p.y - anchor.y) > 5.2 || (gatekeeper && floor !== anchor))) {
    b.x += (anchor.x - b.x) * min(1, dt * 2.5);
    b.z += (anchor.z - b.z) * min(1, dt * 2.5);
    b.y += (anchor.y - b.y) * min(1, dt * 2.5);
    return;
  }
  const groundedTarget = !anchor || (floor && !floor.spireMotion);
  if (d > 14 || p.y < -1.96) return;
  const x = (p.x - b.x) / (d || 1),
    z = (p.z - b.z) / (d || 1);
  e.a.rotation.y = Math.atan2(x, z);
  if (e.state === "withdraw" && e.timer <= 0) shift(e, "hunt", 0);
  if (groundedTarget && e.state === "hunt" && e.cd <= 0 && d > 3 && d < 10 && clearRay(b, p)) {
    e.cd = 2.2;
    for (const side of [sin(e.phase) > 0 ? 1 : -1, sin(e.phase) > 0 ? -1 : 1]) {
      const dest = new T.Vector3(
        p.x - z * side * 2.48,
        clamp(floor?.y ?? view.ground, 0, extent.maxY),
        p.z + x * side * 2.48,
      );
      if (
        dest.x < extent.minX ||
        dest.x > extent.maxX ||
        dest.z < extent.minZ ||
        dest.z > extent.maxZ ||
        (gatekeeper && !inside(anchor, dest.x, dest.z, -0.65)) ||
        !clearRay(p, dest) ||
        blocks.some((w) => inside(w, dest.x, dest.z, 0.5)) ||
        platforms.some(
          (q) => blocksBody(q, dest.y) && inside(q, dest.x, dest.z, 0.34),
        )
      )
        continue;
      blood(b, 8, 0x7d9694);
      b.copy(dest);
      blood(b, 10, 0xbeded9);
      ring(b, 0xbeded9, 1.07);
      noiseSweep(3100, 372, 0.33, 0.2);
      tone(730, 245, 0.29, "sine", 0.067);
      e.a.scale.setScalar(0.12);
      shift(e, "forming", 0.3);
      return;
    }
  }
  if (!clearRay(b, p)) return;
  if (groundedTarget && e.state === "hunt" && d < 1.41 && abs(b.y - p.y) < 1.12) {
    ring(b, 0xc0ebe1, 1.62);
    shift(e, "rake", 0.31);
    return;
  }
  const speed = e.state === "withdraw" ? -5.8 : 5.4;
  let xx = b.x + x * dt * speed, zz = b.z + z * dt * speed;
  if (gatekeeper) {
    xx = clamp(xx, anchor.x - anchor.w / 2 + 0.6, anchor.x + anchor.w / 2 - 0.6);
    zz = clamp(zz, anchor.z - anchor.d / 2 + 0.6, anchor.z + anchor.d / 2 - 0.6);
  }
  let h = clamp(floor?.y ?? view.ground, -1.4, extent.maxY);
  for (let q of platforms)
    if (inside(q, xx, zz, 0.33) && blocksBody(q, h)) h = max(h, q.y);
  b.y += clamp(h - b.y, -6 * dt, 6 * dt);
  if (
    xx >= extent.minX &&
    xx <= extent.maxX &&
    zz >= extent.minZ &&
    zz <= extent.maxZ &&
    !blocks.some(
      (w) => inside(w, xx, zz, 0.28) && (w.seal || w.y > b.y + 0.05),
    ) &&
    b.y >= h - 0.18
  )
    b.set(xx, b.y, zz);
}
function bullStep(e, dt, b, d) {
  const q = e.q;
  const rushing = e.state === "charge",
    dazed = e.state === "stunned";
  const stride = rushing
    ? 22
    : e.state === "hunt" && inside(q, p.x, p.z)
      ? 7
      : 0;
  e.body.rotation.x = dazed
    ? 0.88
    : rushing
      ? 0.462
      : e.state === "lower"
        ? 0.31
        : 0.036 * sin(e.phase * 4);
  e.body.position.y = dazed ? 0.773 : 1.23 + 0.065 * abs(sin(e.phase * stride));
  e.hooves.forEach(
    (v, i) =>
      (v.rotation.x =
        (i ? 1 : -1) * sin(e.phase * stride) * (rushing ? 0.66 : 0.31)),
  );
  if (dazed) {
    if (e.timer <= 0) shift(e, "hunt", 0);
    return;
  }
  if (e.state === "lower") {
    if (e.timer <= 0) {
      world.remove(e.mark);
      e.mark = null;
      shift(e, "charge", 1.1);
      e.spent = false;
      noiseSweep(225, 40, 0.34, 0.52);
    }
    return;
  }
  const mx = q.w / 2 - 0.82,
    mz = q.d / 2 - 0.8;
  if (rushing) {
    const x = b.x + e.ax * dt * 16,
      z = b.z + e.az * dt * 16;
    b.x = clamp(x, q.x - mx, q.x + mx);
    b.z = clamp(z, q.z - mz, q.z + mz);
    if (!e.spent && gap(b) < 1.24 && abs(p.y - b.y) < 1.38) {
      e.spent = true;
      perfect();
      hurt(4);
    }
    if (x !== b.x || z !== b.z) {
      e.cd = 1.6;
      shift(e, "stunned", 1.5);
      shock = 0.25;
      noiseSweep(780, 58, 0.28, 0.59);
      ring(b, 0xffb358, 2);
      blood(b, 14, 0xc79c69);
      say("Horns caught • Strike now");
    } else if (e.timer <= 0) {
      shift(e, "hunt", 0);
      e.cd = 1.7;
    }
    return;
  }
  if (!inside(q, p.x, p.z, 0.12)) return;
  const x = (p.x - b.x) / (d || 1),
    z = (p.z - b.z) / (d || 1);
  e.a.rotation.y = Math.atan2(x, z);
  if (d > 1.3) {
    b.x = clamp(b.x + dt * x * 2.9, q.x - mx, q.x + mx);
    b.z = clamp(b.z + dt * z * 2.9, q.z - mz, q.z + mz);
  }
  if (d < 10.5 && e.cd <= 0) {
    e.ax = d ? x : 0;
    e.az = d ? z : 1;
    tone(227, 149, 0.4, "triangle", 0.155);
    const length = min(
      17.6,
      ...["x", "z"].map((k, i) => {
        const v = i ? e.az : e.ax;
        return abs(v) < 0.001
          ? 100
          : (q[k] + Math.sign(v) * (i ? mz : mx) - b[k]) / v;
      }),
    );
    const mark = (e.mark = group(world, b.x, b.y + 0.065, b.z));
    mark.rotation.y = e.a.rotation.y;
    for (let s of [-1, 1])
      box(mark, 0xef421a, s * 0.85, 0, length / 2, 0.089, 0.056, length, false);
    box(mark, 0x90190e, 0, 0, length / 2, 1.63, 0.036, length, false);
    shift(e, "lower", 0.6);
    tone(118, 70, 0.49, "sawtooth", 0.073);
  }
}
function beastStep(e, dt, b, d) {
  e.freeze -= dt;
  if (e.freeze > 0) return;
  e.timer -= dt;
  e.phase += dt;
  e.cd -= dt;
  if (e.beast === "bull") bullStep(e, dt, b, d);
  else wraithStep(e, dt, b, d);
}

function ashStep(e, dt) {
  const {a, q} = e, b = a.position, rig = a.userData.rig;
  if (!inside(q, p.x, p.z, 0.25)) return;
  const enraged = e.hp <= e.total * 0.5, dx = p.x - b.x, dz = p.z - b.z,
    dist = hypot(dx, dz), f = sin(a.rotation.y), z = cos(a.rotation.y);
  const xBound = q.w * 0.5 - 1.48, zBound = q.d * 0.5 - 1.48;
  const move = (x, y) => {
    b.x = clamp(x, -xBound, xBound);
    b.z = clamp(y, q.z - zBound, q.z + zBound);
  };
  e.timer -= dt;
  const braced = e.shieldUntil > time;
  e.shieldCue.visible = braced;
  e.shield.position.z = braced ? 0.76 : 0.88;
  const winding = e.ash === "windup";
  const load = winding ? clamp(1 - e.timer / e.maxAttack, 0, 1) : 0;
  const recover = e.ash === "recover" ? clamp(e.timer / e.recover, 0, 1) : 0;
  rig.body.rotation.x = winding ? -0.11 * load : recover * 0.16;
  for (const l of rig.limbs) {
    l.hip.rotation.x = e.ash === "pursuit" && dist > 2.7 ? l.s * 0.54 * sin(time * 12.6) : l.s * 0.19;
    l.knee.rotation.x = 0.18 + load * 0.29;
    l.shoulder.rotation.x = -0.58 - load * 0.31 + recover * 0.16;
  }
  e.spear.position.set(1.02, 1.38 - 0.14 * load, 0.16 - 0.61 * load + recover * 1.12);
  e.spear.rotation.set(-0.10 + load * 0.15, e.sweep ? -load * 1.15 + recover * 1.36 : -0.08, 0);
  if (winding) {
    if (e.mark && e.mark.material.transparent)
      e.mark.material.opacity = 0.52 + load * 0.45;
    if (e.timer > 0) return;
    const mark = e.mark, sweep = e.sweep;
    const forwardDist = dx * f + dz * z, side = dx * z - dz * f;
    const hit = sweep ? dist < 4.5 && forwardDist > 0.26 * dist :
      abs(side) < 1.02 && forwardDist >= -0.48 && forwardDist < 6.45;
    if (hit && p.y < q.y + 1.22 && p.y > q.y - 0.32) {
      perfect();
      hurt(sweep ? 3 : 2);
    }
    bossWake(mark.position, sweep ? "sweep" : "lane", 0xe7a576,
      sweep ? 4.5 : 1.08, sweep ? 4.5 : 6.45, a.rotation.y);
    world.remove(mark);
    mark.material.dispose();
    e.mark = null;
    e.spearTravel = sweep ? 0 : 2.9;
    e.ash = "recover";
    e.recover = e.timer = sweep ? 1.1 : enraged ? 0.70 : 0.89;
    noiseSweep(sweep ? 1580 : 2320, 147, sweep ? 0.38 : 0.27, 0.23);
    strikeSound("iron", sweep ? 0.59 : 0.79, 0.32);
    return;
  }
  if (e.ash === "recover") {
    if (e.spearTravel > 0) {
      const glide = min(e.spearTravel, 21 * dt);
      move(b.x + f * glide, b.z + z * glide);
      e.spearTravel -= glide;
    }
    if (e.timer <= 0) {
      e.ash = "pursuit";
      e.timer = enraged ? 0.30 : 0.46;
    }
    return;
  }
  const miss = Math.atan2(dx, dz) - a.rotation.y;
  const bearing = Math.atan2(sin(miss), cos(miss));
  const turn = enraged ? 1.91 : 1.58;
  a.rotation.y += clamp(bearing, -turn * dt, turn * dt);
  if (dist > 2.68 && abs(bearing) < 0.68) {
    const pace = enraged ? 4.6 : 3.65;
    move(b.x + f * pace * dt, b.z + z * pace * dt);
  }
  if (dist > 6.7 || abs(bearing) > 0.28 || e.timer > 0) return;
  e.sweep = (e.count++ % 3 === (enraged ? 1 : 2)) && dist < 4.9;
  e.ash = "windup";
  e.maxAttack = e.timer = e.sweep ? 0.81 : enraged ? 0.55 : 0.69;
  const mark = e.mark = windMesh(world, e.sweep ? "sweep" : "lane", 0xbd784b);
  mark.position.set(b.x, q.y + 0.095, b.z);
  mark.rotation.y = a.rotation.y;
  mark.scale.set(e.sweep ? 4.5 : 1.05, 1, e.sweep ? 4.5 : 6.45);
  strikeSound("iron", e.sweep ? 0.55 : 0.69, 0.19);
}
function duelStep(e, dt) {
  if(e.courtGuard && (jungle.boss.choir.phase===2 || !jungle.boss.choir.entered || jungle.rain.answered))return;
  if(e.plant)return pitcherStep(e,dt);
  if(e.folk)return villageFolkStep(e,dt);
  if(e.choir)return choirStep(e,dt);
  if(e.widow)return jungleWidowStep(e,dt);
  if(e.threadbound)return threadboundStep(e,dt);
  if(e.mire)return mireHunterStep(e,dt);
  if(e.mimic)return belfryMimicStep(e,dt);
  if(e.vesper)return vesperStep(e,dt);
  if(e.blackKnight)return blackKnightStep(e,dt);
  if(e.maul)return brineMaulStep(e,dt);
  if(e.tide)return tideStep(e,dt);
  let { q, a, boss } = e,
    b = a.position,
    dist = gap(b);
  if (e.tick) return flyTick(e, b, dist, dt);
  if (e.boss === 4) return abbessStep(e, b, dist, dt);
  if (e.boss === 2) return ashStep(e, dt);
  if (e.beast) {
    beastStep(e, dt, b, dist);
    return;
  }
  if (e.kind) {
    foeStep(e, dt);
    return;
  }
  if (!boss) {
    e.wings.forEach(
      (wing, i) => (wing.rotation.z = (i ? 1 : -1) * sin(time * 16) * 0.65),
    );
    const swoop = (1 + sin(time * 2.35 + q.x)) * 0.5;
    b.x = q.x + sin(time * (level > 10 ? 3.7 : 2)) * 1.21;
    b.z = q.z + swoop * 0.84;
    b.y = q.y + (1 - swoop) * 0.53 + sin(time * 4) * 0.122;
    a.rotation.y = Math.atan2(p.x - b.x, p.z - b.z);
    a.rotation.z = -0.16 * cos(time * 2);
    if (gap(b) < 0.9 && abs(p.y - b.y) < 1.17 && attack <= 0) hurt(1);
    return;
  }

}
const keys = new Set();
let joyX = 0,
  joyZ = 0,
  held = false,
  pet = 0;
// Sweep the foot position against the opening, including airborne dashes.
function throughGate(x, y, z) {
  const a = door.position;
  if (floor === goal && gap(a) < 1.54) return true;
  const t = clamp((a.z - z) / (p.z - z || 1e-8), 0, 1);
  const side = abs(x + t * (p.x - x) - a.x),
    h = y + t * (p.y - y) - a.y;
  return (
    abs(z + t * (p.z - z) - a.z) < 0.43 &&
    side < 1.53 &&
    h >= -0.08 &&
    h < 4.4 - side * 0.88
  );
}
function locked() {
  return (
    wardens > 0 ||
    enemies.some((e) => e.boss) ||
    loot.some((l) => ["gift", "vault", "key"].includes(l.kind))
  );
}
function step(dt) {
  if(tribunal?.failed||court?.failed){
    const t=tribunal||court;
    t.failed=max(0,t.failed-dt);t.jolt=max(0,t.jolt-dt);
    stagger=max(0,stagger-dt);fallFade=.6*(1-t.failed/.49);
    effects(dt);
    if(!t.failed){
      if(!health){deathLine="He never looked down.";menu("lost");}
      else respawn();
    }
    return;
  }
  levelBanner -= dt;
  mobileHintAge += dt;
  if (sinking) {
    sinkStep(dt);
    return;
  }
  fallFade = max(0, fallFade - dt * 3.2);
  if (hitStop > 0) {
    hitStop -= dt;
    return;
  }
  shock = max(0, shock - dt);
  stagger = max(0, stagger - dt);
  chainTime -= dt;
  tempo -= dt;
  rush -= dt;
  attackQueue -= dt;
  heavyQueue -= dt;
  time += dt;
  if(frogTime>0){
    frogTime=max(0,frogTime-dt);
    if(!frogTime){
      clearFrog();
      tone(160,370,.16,"triangle",.09);
    }
  }
  if(vesperCurse.time>0){
    vesperCurse.time=max(0,vesperCurse.time-dt);
    if(!vesperCurse.time)clearVesperCurse();
  }
  carillonLightingStep(dt);
  if (level) run += dt;
  effects(dt);
  music();
  notice -= dt;
  immune -= dt;
  attack -= dt;
  dc -= dt;
  dash -= dt;
  dashWindow = dash > 0 ? max(dashWindow, 0.45) : max(0, dashWindow - dt);
  grace -= dt;
  buffer -= dt;
  if(tribunal)royalClock(dt);
  if(court)windCourt(dt);
  if(rootfall && rootfallMotion(rootfall,dt))return;
  for (const q of needleMotion) moveSpire(q, time);
  if(jungle?.loom)loomStep(jungle.loom,dt);
  for (let q of platforms)
    if (q.type === "move") {
      let x = q.base + sin(time * 1.48 + (q.drift || 0)) * 1.38;
      if (floor === q) moveAlong("x", x - q.x);
      q.x = q.a.position.x = x;
    }
  if(level===3) { belfrySlabStep(dt); belfryMoveShutters(); vesperLiftStep(dt); }
  const {x,z}=movementIntent(),len=hypot(x,z);
  if (len > 0.1) {
    lastX = x / len;
    lastZ = z / len;
  }
  if (!plunge && buffer > 0 && (grace > 0 || jumps < 2)) {
    jumps = grace > 0 ? 1 : 2;
    clearJungleChill(true);
    grace = buffer = 0;
    vy = frogTime>0?(jumps===1?10.95:9.55):jumps === 1 ? 10 : 9;
    const bellJump = floor?.bell && gap(floor) < 1.64;
    if (floor?.net || bellJump) {
      vy = floor.net ? 17 : 15;
      dc = 0;
      ring(p, light, 2.6);
      if (bellJump) {
        const freshlyStruck = time - (floor.lastBellStrike ?? -Infinity) < 0.13;
        strikeSound("bellPlate", 0.98 + 0.025 * sin(floor.z), freshlyStruck ? 0.16 : 0.23);
      } else {
        tone(383, 363, 0.82, "sine", 0.26);
        tone(765, 741, 0.54);
      }
    }
    if (jumps === 2) {
      roll = 0.45;
      if (lantern && dc > 0 && !rekindled) {
        dc = 0;
        rekindled = true;
        ring(p, 0xffb83b, 1.25);
        tone(410, 890, 0.16, "triangle", 0.047);
      }
    }
    floor = null;
    if (!bellJump) tone(jumps === 1 ? 121 : 190, 53, 0.16, "triangle");
  }
  boost = clamp(boost + dt * (len > 0.84 ? 0.78 : -3.7), 0, 1);
  let speed =
    (8.35 + boost * 2.15) * (relics ? 1.08 : 1) * (relics === 3 ? 1.04 : 1) * (frogTime>0?.90:1) * (vesperCurse.kind==="slow"?.60:1) * (jungle?.chill.time>0?.19:1);
  if(jungle?.caught && floor)speed*=.32;
  if (plunge) {
    vy = -22;
    vx *= 0.86;
    vz *= 0.86;
  } else if (dash > 0) {
    vx = dx;
    vz = dz;
    vy = max(vy, 0);
  } else {
    let accel = floor ? (len < 0.1 ? 44 : vx * x + vz * z < 0 ? 37 : 26) : 17;
    let response = 1 - Math.exp(-dt * accel);
    vx += ((speed * x) / max(1, len) - vx) * response;
    vz += ((speed * z) / max(1, len) - vz) * response;
  }
  if (
    pending &&
    focus &&
    attack > 0 &&
    floor && !(jungle?.chill.time>0) &&
    dash <= 0 &&
    len < 0.25 &&
    gap(focus) > 1.67 &&
    attack > swingDuration * 0.62
  ) {
    let strideStep = min(6.7, (gap(focus) - 1.67) * 18);
    if (
      platforms.some(
        (q) =>
          abs(q.y - p.y) < 0.12 &&
          inside(
            q,
            p.x + sin(pending.aim) * 0.65,
            p.z + cos(pending.aim) * 0.65,
            0,
          ),
      )
    ) {
      const pace=strideStep*(vesperCurse.kind==="slow"?.60:1);
      vx = sin(pending.aim) * pace;
      vz = cos(pending.aim) * pace;
    }
  }
  // Give a held cut just enough space to finish before crossing through a target.
  if (
    pending &&
    focus &&
    attack > 0 &&
    floor &&
    dash <= 0 &&
    len > 0.25 &&
    gap(focus) < 1.52 &&
    gap(focus) > 0.08 &&
    enemies.some((e) => e.a.position === focus)
  ) {
    const d = gap(focus),
      ux = (focus.x - p.x) / d,
      uz = (focus.z - p.z) / d;
    const closing = vx * ux + vz * uz;
    if (closing > 0) {
      const brake = closing * clamp((1.52 - d) * 1.75, 0, 0.91);
      vx -= brake * ux;
      vz -= brake * uz;
    }
  }
  if (poison > 0 && dash <= 0) {
    vx *= 0.915;
    vz *= 0.915;
  }
  pushOut();
  const startX = p.x,
    startZ = p.z;
  moveAlong("x", vx * dt);
  if(jungle)jungleFooting();
  moveAlong("z", vz * dt);
  if(jungle)jungleFooting();
  // Bound runaway aerial dashes to the masonry enclosing the shaft.
  p.x = clamp(p.x, extent.minX - 1.25, extent.maxX + 1.25);
  p.z = clamp(p.z, extent.minZ - 2.6, extent.maxZ + 2.85);
  if(tribunal){
    p.x=clamp(p.x,-2.8,343);p.z=vz=0;
  }else if(!court)catchLip(x, z);
  let old = p.y;
  vy -= (jungle?.rain?.realm.grasp?.active?22:26) * dt;
  p.y += vy * dt;
  if(tribunal && vy>0){
    for(const q of platforms){
      if(!q.upper || q===tribunal.lift || !inside(q,p.x,p.z,.115))continue;
      if(old+2.25<=q.bottom && p.y+2.25>q.bottom){
        p.y=q.bottom-2.251;vy=0;
      }
    }
  }
  floor = null;
  let below = null;
  for (let q of landings)
    if (
      (!q.choirIsland || jungle?.rain?.realm.active) &&
      (!belfryHall || belfrySupport(q,p.x,p.z,.109)) && inside(q, p.x, p.z, 0.109) &&
      old >= (q.spireMotion || q.type==="bier" ? min(q.prevY, q.y) : q.y) - 0.002 &&
      (!floor || q.y > floor.y)
    ) {
      if (vy <= 0 && p.y <= q.y) {
        if (vy < -5) {
          landing = 1;
          dc = max(0, dc - 0.32);
          if (q.bell && gap(q) < 1.64) {
            q.lastBellStrike = time;
            strikeSound("bellPlate", 0.80, 0.11);
          } else tone(90, 36, 0.12, "triangle", 0.09);
        }
        if (plunge) {
          plunge = false;
          slam(q);
          const v=jungle?.rain?.realm.grasp?.organs;
          if(v?.active)organPlunge(v);
        }
        p.y = q.y;
        vy = 0;
        jumps = 0;
        grace = 0.115;
        floor = q;
        rekindled = false;
        caughtLip = false;
        if (q.save && q !== checkpoint) {
          checkpoint = q;
          say("Checkpoint • " + names[level]);
        }
      }
      if (!below || q.y > below.y) below = q;
    }
  if(tribunal && royalCollision(startX))return;
  if(court){
    if(courtHit(startX,startZ)){royalCrush(court);return;}
    tickCourtPlates(court,dt);
    if(mode!=="play")return;
  }
  shadow.visible = !!below;
  if (below) shadow.position.set(p.x, below.y + 0.081, p.z);
  // Remember a planted foot with room to stand. Missed jumps outside the
  // temple return to the last bank, never to a moving lift or a narrow tread.
  if(jungle && !jungle.rain.realm.active){
    const j=jungle;
    if(floor?.jungle && !floor.loomCar && !floor.villageRadius && floor.links?.length &&
       inside(floor,p.x,p.z,-.75) && !solidAt(p.x,p.z)){
      j.bank=floor;j.safe.copy(p);
    }
    if(!floor && vy<0 && ((!below && p.y<j.safe.y-3.1) || p.y<=pitY || (villageWaterHeight(j,p.x,p.z)!==false && p.y<=j.creek.y))){
      floor=j.bank;p.copy(j.safe);vx=vy=vz=dash=boost=jumps=buffer=0;
      plunge=false;immune=.85;grace=.115;dc=0;resetView();
      noiseSweep(330,93,.22,.11);
      return;
    }
  }
  const water=jungle && villageWaterHeight(jungle,p.x,p.z);
  const realm=jungle?.rain?.realm;
  const hazardY=realm?.grasp?.active?realm.grasp.y-3:realm?.active ? realm.zone.y-4.35 : water===false || water==null ? pitY : water;
  if (p.y <= hazardY) {
    hitPool(hazardY);
    return;
  }
  if (level === 3) { belfryStep(); vesperStalkStep(dt); }
  if (level === 9) { harborSharks(); wharfStep(); saltWallStep(); }
  if (rootSwamp) harborSharks();
  if (jungle) {takeSun(jungle);bladeStep(jungle,dt);frostFloorStep(jungle,dt);jungleHazards(dt);villageDartStep(jungle,dt);sluiceStep(jungle,dt);villageSeals(jungle);choirApproachStep(jungle,dt);}
  if (level === 10) reliquaryStep();
  if (mode !== "play") return;
  if (
    frogTime<=0 && heavyQueue > 0 &&
    (attack <= 0 || attack < swingDuration * 0.4) &&
    !plunge
  ) {
    heavyQueue = 0;
    if (!floor && (jumps > 0 || vy < 0)) {
      plunge = true;
      attack = roll = 0;
      pending = null;
      vy = -22;
      dash = 0;
    } else slash(true);
  } else if (
    !court && frogTime<=0 && !plunge &&
    (attackQueue > 0 || held || keys.has("KeyJ") || keys.has("KeyX")) &&
    (attack <= 0 ||
      (attackQueue > 0 && attack < swingDuration * 0.28 && !pending?.heavy))
  )
    slash();

  plunder(dt);
  springPlates(dt);
  cycleVents();
  dangers(dt);
  if (mode !== "play") return;
  for (let e of enemies) {
    if (e.recoil && e.recoil.speed > 0.12 && e.kind) {
      let r = e.recoil,
        b = e.a.position;
      walkFoe(e, b.x + r.x * r.speed * dt, b.z + r.z * r.speed * dt);
      r.speed *= Math.exp(-dt * 12);
    }
    duelStep(e, dt);
    e.flash -= dt;
    e.a.visible = true;
    e.a.rotation.x = e.flash > 0 ? -e.flash * 2.35 : 0;
    if (!e.wings?.length || e.flash > 0)
      e.a.rotation.z = e.flash > 0 ? e.flash * 1.3 : 0;
    if (e.warn && e.slime) {
      e.warn.position.x = e.a.position.x;
      e.warn.position.z = e.a.position.z;
    }
    if (e.kind) {
      e.core.rotation.z = e.freeze > 0 ? 0.23 : 0;
      e.ice.visible = e.freeze > 0;
    }
  }
  if (mode !== "play") return;
  for (let l of loot.slice()) {
    const b = l.a.position;
    if(court && rangeXZ(l.q)>32)continue;
    if(jungle && abs(l.q.z-p.z)>34){l.a.visible=false;continue;}
    if(jungle)l.a.visible=true;
    b.x = l.q.x + l.dx;
    if (l.q.spireMotion) b.z = l.q.z + l.dz;
    b.y = l.q.y + (l.lift || 0) + 0.92 + 0.14 * sin(time * 4 + b.z);
    twirlPickup(l,b);
    if (l.reserveAtFull && health >= (level>10?13:12)) continue;
    if (l.kind === "vault" && (wardens || reliquaryGuarded() || loot.some((v) => v.kind === "key")))
      continue;
    if (l.kind==="bonus" && abs(p.y+.79-b.y)>1.02) continue;
    if (gap(b) > 0.94 || p.y < l.q.y - 0.18 || abs(p.y + 0.79 - b.y) > 1.58)
      continue;
    world.remove(l.a);
    loot.splice(loot.indexOf(l), 1);
    awardPickup(l,b);
  }
  remember(dt);
  if (
    !level &&
    !pour && !labHall &&
    abs(abs(p.x) - tastingX) < 0.76 &&
    abs(p.z - tastingZ) < 0.94
  ) {
    pour = p.x < 0 ? 1 : 2;
    say(
      pour === 1
        ? "Black Bile • Dim lamp, double gold I–III"
        : "Fermented Rage • +2 damage on I",
    );
    tone(216, 53, 0.54);
  }
  if (!level && !labHall)
    for (const companion of tavernCats) {
      const bit = companion.side < 0 ? 1 : 2;
      if (abs(p.y) > 1.65 || hypot(p.x - companion.side * tavernCatX, p.z - tavernCatZ) >= 1.95) continue;
      if (pet & bit) continue;
      pet |= bit;
      goldCount += 25;
      story(companion.words);
      tone(490, 740, 0.35);
      hud();
    }
  if (!labHall && throughGate(startX, old, startZ) && !locked()) {
    if (labSession) {
      const cleared = level;
      openLab();
      say(labLabel(cleared) + " cleared · Back in the Level Gallery");
      return;
    }
    tone(146, 36, 1.43, "triangle", 0.19);
    if (level === 13) {
      goldCount += 5000 + (tabs === 7 ? 1000 : 0);
      hud();
      split(13);
      menu("won");
    } else {
      let old = level;
      if (old) split(old);
      const entered=level===10?15:level===15?11:level+1;
      load(entered);
      const unlocked=rememberReached(entered);
      if (!old) {
        run = 0;
        time = 0;
        next = 0;
        beat = 0;
        clockAt = performance.now();
        if(unlocked)say("Level 1 unlocked in Casual");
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
  let angle =
    pending && attack > swingDuration * (1 - pending.cut - 0.065)
      ? pending.aim
      : Math.atan2(lastX, lastZ);
  let delta = Math.atan2(
    sin(angle - hero.a.rotation.y),
    cos(angle - hero.a.rotation.y),
  );
  hero.a.rotation.y += delta * (1 - Math.exp(-dt * (attack > 0 ? 59 : 29)));
  hero.a.visible = true;
  pose(dt);
  roll = max(0, roll - dt);
  if (floor || attack > 0) roll = 0;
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

  traceStrike();
  track(dt);
}
const touch = navigator.maxTouchPoints > 0;
function compactHud() {
  return touch || innerWidth <= 540;
}
document.body.classList.toggle("touch", touch);
$("guide").innerHTML = touch
  ? "Left thumb to move • Tap jump twice to double jump<br>Slash to cut • Heavy in air to plunge"
  : "WASD / Arrows  ·  Move &nbsp; &nbsp; Space  ·  Double jump<br>J · Slash &nbsp; L · Heavy / plunge &nbsp; Shift · Dash &nbsp; Esc · Pause";
function menu(state) {
  finishPhrase();
  stopHarborSurf();
  if (level && mode === "play" && !labSession) syncClock();
  mode = state;
  $("buildVersion").hidden = state !== "menu";
  $("retry").hidden = state !== "pause";
  $("ensemble").hidden=state!=="pause";
  $("recover").hidden = state !== "pause" || !!sinking;
  labButtons();
  if (!labSession && state === "won" && (!best || run < best)) {
    best = run;
    recordSplits = splits.slice();
    try {
      localStorage.setItem(
        "astral-clock-v13",
        JSON.stringify({ best, recordSplits }),
      );
    } catch {}
  }
  keys.clear();
  resetGameplayTouches();
  $("ui").hidden = $("pause").hidden = true;
  $("veil").hidden = false;
  let won = state === "won",
    pause = state === "pause";
  $("title").innerHTML =
    "<span>" + (won ? "Home!" : pause ? "Paused" : "Fallen") + "</span>";
  $("sub").textContent = labHall ? "Casual · Level Gallery" :
    labSession ? "Casual · "+labLabel(level) : "Speedrun · "+names[level];
  $("modeHelp").hidden=!(pause && !level && !labSession);
  let record = 0;
  try {
    record = Number(localStorage.getItem("astral-best-v9")) || 0;
    if (!labSession && won && goldCount > record)
      localStorage.setItem("astral-best-v9", (record = goldCount));
  } catch {}
  $("story").innerHTML =
    (won
      ? "The Tavern pays your 5,000 gold bounty.<br>" +
        (tabs === 7
          ? "Three tabs settled • +1,000 gold"
          : "Tankards returned • " + countTabs() + " / 3")
      : pause
        ? "Tankards • " +
          debtors
            .map((name, i) => (tabs & (1 << i) ? "✓ " : "") + name)
            .join(" · ")
        : deathLine || "The catacombs claim another adventurer.") +
    "<br>" +
    goldCount +
    " gold  •  " +
    clock(run) +
    (best ? "<br>Fastest • " + clock(best) : "") +
    (record ? "<br>Best return  •  " + record + " gold" : "");
  if(labSession)$("story").textContent=labHall
    ? (furthestReached?"Choose a portal for a level you’ve reached.":"Reach level 1 in Speedrun to unlock its portal.")
    : pause ? "Untimed replay. Speedrun records and unlocks are unchanged."
      : deathLine || "Retry this level, or choose another in the Level Gallery.";
  $("go").textContent = pause ? "Resume" :
    labSession ? (labSession.boss && labBoss(labSession.n) ? "Retry boss" : "Retry level") : "New Speedrun";
}
function openAudio() {
  if (!audio && window.AudioContext) {
    audio = new AudioContext();
    master = audio.createDynamicsCompressor();
    master.threshold.value = -10;
    master.ratio.value = 8;
    master.attack.value = 0.003;
    master.release.value = 0.13;
    master.connect(audio.destination);
  }
  audio?.resume();
  prepareConsort();
}
function start() {
  if (mode === "play") return;
  openAudio();
  if (mode !== "pause" && labSession) {
    if (labSession.n) launchLab(labSession.n, labSession.boss);
    else openLab();
    finishLabMenu();
    return;
  }
  if (mode !== "pause") {
    tabs = 0;
    pet = goldCount = relics = run = 0;
    health = 12;
    hero.blade.visible = true;
    arc.visible = false;
    neck = false;
    glaive = false;
    pole.visible = false;
    hammer = false;
    glacier.visible = false;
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
$("labBack").onclick = () => {
  if (!labSession) return;
  openLab();
  finishLabMenu();
};
$("labLeave").onclick = leaveLab;
$("casualExit").onclick = leaveLab;
$("labBossStart").onclick = () => {
  const gate = labBossGate();
  if (gate) launchLab(gate.n, true);
};
$("recover").onclick = () => {
  if (mode !== "pause" || sinking) return;
  respawn();
  hitStop = 0;
  start();
  say("Back at the last landing");
};
$("retry").onclick = () => {
  mode = "lost";
  start();
};
// A second thumb can tap the menu while the first is still down in the world.
$("veil").ontouchend = (e) => {
  const button = e.target.closest("#menu button");
  if (!button || button.hidden || button.disabled || mode === "play") return;
  for (const t of e.changedTouches) {
    if (!button.contains(document.elementFromPoint(t.clientX, t.clientY))) continue;
    e.preventDefault(); // Suppress any compatibility click from this same tap.
    button.click();
    break;
  }
};
function labelEnsemble(){
  $("ensemble").textContent=nightEverywhere?"Gamelan · All depths":"Gamelan · Jungle only";
}
labelEnsemble();
$("ensemble").onclick=()=>{
  nightEverywhere=!nightEverywhere;labelEnsemble();
  try{localStorage.setItem("canopy-ensemble",nightEverywhere?"all":"jungle");}catch{}
};
$("pause").onclick = () => menu("pause");
$("sound").onclick = function () {
  muted = !muted;
  if (muted) {
    finishPhrase();
    stopHarborSurf();
  }
  this.textContent = muted ? "×" : "♫";
  this.blur();
};
if (!document.fullscreenEnabled) $("full").hidden = true;
$("full").onclick = function () {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
  this.blur();
};
function pauseIfPlaying() {
  if (mode === "play") menu("pause");
}
onblur = pauseIfPlaying;
function action(k) {
  if(tribunal?.failed || court?.failed || (court && (k==="heavy" || k==="hit")))return;
  if (sinking) return;
  if (mode !== "play") return;
  if(rootfall?.fall)return true;
  if(rootfall?.ride){
    if(k==="jump")buffer=.16;
    return true;
  }
  if(frogTime>0 && k!=="jump")return;
  if (k === "heavy" && useCooperDoor()) return true;
  if (labHall && (k === "heavy" || k === "hit")) {
    const gate = nearLabGate();
    if(gate && !casualAvailable(gate.n))say(bonusFor(gate.n) ? "Find the crowned coin in "+names[bonusFor(gate.n).source] : "Locked • First reach "+names[gate.n]+" in Speedrun");
    else if(gate && (k === "heavy" || labShortcut(gate.n)))launchLab(gate.n,k==="hit");
    return true;
  }
  if (k === "heavy") heavyQueue = 0.28;
  if (k === "jump") buffer = 0.15;
  if (k === "dash" && dc <= 0) {
    clearJungleChill(true);
    // Resolve direction immediately even when dash and the turn arrive between frames.
    const {x,z}=movementIntent();
    let length = hypot(x, z);
    if (length > 0.1) {
      lastX = x / length;
      lastZ = z / length;
    }
    let speed = 22 * (relics >= 2 ? 1.12 : 1) * (vesperCurse.kind==="slow"?.77:1);
    if (attack > 0 && (attack < swingDuration * 0.63 || pending?.hit.size)) {
      pending = focus = null;
      attack = 0;
      arc.visible = false;
    }
    plunge = false;
    dx = lastX * speed;
    dz = lastZ * speed;
    if(jungle?.rain?.realm.grasp?.active && !floor){
      vy=max(vy,4.2);ring(p,0xffcb61,1.8);
    }
    dash = 0.154;
    dashWindow = 0.45;
    boost = 1;
    dc = 1.05 * (relics ? 0.85 : 1);
    tone(520, 70, 0.23, "triangle");
  }
}
onkeydown = (e) => {
  let k = e.code;
  if (mode !== "play" && (k === "Space" || k === "Enter") &&
      e.target?.closest?.("#menu button")) return; // Let the focused button activate natively.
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
  if (k === "KeyJ" || k === "KeyX") {
    if (action("hit")) return;
    attackQueue = 0.17;
  }
  if ((k === "KeyL" || k === "KeyC") && action("heavy")) return;
  keys.add(k);
  if (k === "Space") action("jump");
  if (k.startsWith("Shift") || k === "KeyK") action("dash");
};
onkeyup = (e) => keys.delete(e.code);
let stickId = null;
const gameplayPointers = new Map();
function captureGameplayPointer(node, id) {
  node.setPointerCapture(id);
  gameplayPointers.set(id, node);
}
function releaseGameplayPointer(e) {
  if (gameplayPointers.get(e.pointerId) === e.currentTarget)
    gameplayPointers.delete(e.pointerId);
}
function resetGameplayTouches() {
  for (const [id, node] of gameplayPointers)
    if (node.hasPointerCapture(id)) node.releasePointerCapture(id);
  gameplayPointers.clear();
  held = false;
  resetStick();
  view.id = null;
  view.peekX = view.peekZ = 0;
}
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
  captureGameplayPointer($("stick"), stickId);
  stick(e);
};
$("stick").onpointermove = stick;
$("stick").onlostpointercapture = (e) => {
  releaseGameplayPointer(e);
  if (e.pointerId === stickId) resetStick();
};
for (let k of ["jump", "dash", "hit", "heavy"]) {
  $(k).onpointerdown = (e) => {
    e.preventDefault();
    if (k === "hit" && action("hit")) return;
    captureGameplayPointer($(k), e.pointerId);
    if (k === "hit") {
      held = true;
      attackQueue = 0.17;
    } else action(k);
  };
  $(k).onlostpointercapture = (e) => {
    releaseGameplayPointer(e);
    if (k === "hit") held = false;
  };
}
// A spare finger can scout a side aisle while the stick stays live.
const viewport = $("ui");
viewport.onpointerdown = (e) => {
  if (
    !touch ||
    mode !== "play" ||
    view.id != null ||
    e.target.closest("#pad,button")
  )
    return;
  view.id = e.pointerId;
  view.startX = e.clientX;
  view.startZ = e.clientY;
  captureGameplayPointer(viewport, view.id);
};
viewport.onpointermove = (e) => {
  if (e.pointerId !== view.id) return;
  view.peekX = clamp(((view.startX - e.clientX) / innerWidth) * 8, -2.16, 2.16);
  view.peekZ = clamp(((view.startZ - e.clientY) / innerHeight) * 10, -1.47, 3);
};
viewport.onlostpointercapture =
  viewport.onpointerup =
  viewport.onpointercancel =
    (e) => {
      if (e.type === "lostpointercapture") releaseGameplayPointer(e);
      if (e.pointerId !== view.id) return;
      view.id = null;
      view.peekX = view.peekZ = 0;
    };
oncontextmenu = (e) => e.preventDefault();
const dollEye=new T.Vector3();
function vesperEye(e){
  if(mode!=="play" || e?.vesper?.state!=="gaze" || calmCamera)return false;
  e.vesper.doll.head.localToWorld(dollEye.set(0,.57,.76));
  camera.position.copy(dollEye);
  camera.lookAt(p.x,p.y+.41,p.z);
  return true;
}
function display() {
  const audience=court||tribunal?"yes":"no";
  if($("pad").dataset.audience!==audience)$("pad").dataset.audience=audience;
  const vine=rootfall?.ride?"yes":"no";
  if($("pad").dataset.vine!==vine)$("pad").dataset.vine=vine;
  const frog=frogTime>0 && mode!=="menu" && !!frogForm;
  if(frogForm){
    frogForm.visible=frog;
    if($("pad").dataset.frog!==(frog?"yes":"no"))$("pad").dataset.frog=frog?"yes":"no";
    hero.a.visible=!frog;
    if(frog){
      frogForm.rotation.set(floor?0:clamp(-vy*.033,-.31,.31),hero.a.rotation.y,0);
      frogForm.scale.set(1.19,floor?1.08+.14*sin(time*15):1.29,1.19);
    }
  }
  originLight.value.copy(p);
  originLight.value.y += 0.9;
  $("fallShade").style.opacity = fallFade;
  if (level === 7) scene.fog.color.setHex(0x26161f).lerp(voidBlack, fallFade);
  scene.fog.density =
    level === 0 || level === 13 ? 0.062 : level === 2 ? 0.086 : level === 9 ? 0.101 : needleMouth && p.z < needleMouth.z + 3 ? 0.076 + 0.10 * fallFade : 0.098 + 0.10 * fallFade;
  if(tribunal)scene.fog.density=.064;
  if(court)scene.fog.density=.088;
  if (level === 9) seaGateView();
  const mazeMist=rootSwamp?mireMazeFog(p.z):0;
  if(rootfall && p.z>4.1){
    sun.intensity=1.23;rim.intensity=1.29;
    sky.material.uniforms.edge.value.set(.026,.105,.15);
    const reach=clamp((p.z-4.1)/16,0,1);
    const intro=1-clamp(rootfall.s/165,0,1);
    scene.fog.density=.098-(.039+.017*intro)*reach+.144*fallFade;
    scene.fog.color.setHex(0x263531).lerp(voidBlack,fallFade);
    const amount=.51*reach*(1-fallFade);
    carillonMist.value.set(rootMistRGB[0]/255,rootMistRGB[1]/255,rootMistRGB[2]/255,amount);
    for(let i=0;i<3;i++)rootFogRGB[i]=darkFogRGB[i]+(rootMistRGB[i]-darkFogRGB[i])*amount;
  } else if(rootfall){
    const wet=clamp((8-p.z)/12,0,1), grove=mireGroveWeight(p.z),
      amount=.66*wet+.25*mazeMist+.08*grove;
    sky.material.uniforms.edge.value.set(.026+.038*wet-.026*grove,.105+.016*wet-.043*grove,.15-.055*wet-.045*grove);
    sun.intensity=1.23-.36*grove;
    rim.intensity=1.29-.31*grove;
    scene.fog.color.setHex(0x243830);
    scene.fog.density=.086-.020*wet+.096*mazeMist+.011*grove;
    for(let i=0;i<3;i++){
      const channel=swampFogRGB[i]+(mireMazeDark[i]-swampFogRGB[i])*mazeMist+
        (mireCanopyFog[i]-swampFogRGB[i])*grove;
      carillonMist.value.setComponent(i,channel/255);
      rootFogRGB[i]=darkFogRGB[i]+(channel-darkFogRGB[i])*amount;
    }
    carillonMist.value.w=amount;
  }
  if(jungle){
    const high=smooth(clamp((p.y-4.1)/7.2,0,1)),
      settlement=smooth(clamp((-p.z-176)/57,0,1)),
      temple=smooth(clamp((jungle.court.z+166-p.z)/138,0,1));
    const wet=smooth(clamp(1-abs(p.z-jungle.bridge.z)/82,0,1)),
      loomAir=smooth(clamp(1-abs(p.z-jungle.loom.car.z+10)/36,0,1))*smooth(clamp((p.y-7.2)/5.5,0,1)),
      roofAir=max(loomAir*.71,smooth(clamp(1-abs(p.z-jungle.rooftops[1].z)/71,0,1)));
    const r=6+29*temple,g=11+4*wet+8*temple,b=19+6*high+4*wet-13*temple;
    sun.color.setRGB(.86-.14*high+.16*temple-.12*wet,.74+.09*high-.12*temple+.037*wet,
      .59+.22*high-.17*temple+.12*wet+.08*roofAir);
    sun.color.setRGB(.37+.49*temple,.51+.14*temple,.87-.46*temple);
    sun.intensity=.47+.79*temple;
    rim.intensity=.58+.63*temple;
    sky.material.uniforms.edge.value.set(.005+.039*temple,.013+.012*high,.034+.012*high);
    scene.fog.color.setRGB((r+5)/255,(g+4)/255,(b+2)/255);
    // Keep the distant gorge lost in mist, but read the near masonry
    // and root silhouettes before they disappear into it.
    scene.fog.density=.086-.025*high+.011*temple-.009*settlement+.008*wet-.008*roofAir;
    carillonMist.value.set(r/255,g/255,b/255,.74);
    jungle.fog[0]=darkFogRGB[0]*.26+r*.74;
    jungle.fog[1]=darkFogRGB[1]*.26+g*.74;
    jungle.fog[2]=darkFogRGB[2]*.26+b*.74;
  }
  const otherCourt=jungle?.rain?.realm.active;
  stat.visible=!otherCourt;
  if(otherCourt){
    sky.material.uniforms.top.value.set(.017,.002,.013);
    sky.material.uniforms.edge.value.set(.036,.004,.009);
    scene.fog.color.setHex(0x260912).lerp(voidBlack,fallFade);
    scene.fog.density=.056+.18*fallFade;
    carillonMist.value.set(.178,.152,.246,.61*(1-fallFade));
    sun.color.setRGB(.99,.78,.74);
    rim.color.setRGB(.53,.69,.79);
    jungle.fog[0]=29*(1-fallFade);jungle.fog[1]=27*(1-fallFade);jungle.fog[2]=48*(1-fallFade);
  }else if(jungle){
    sky.material.uniforms.top.value.set(.002,.003,.009);
    rim.color.setRGB(.31,.43,.72);
  }
  if(jungle){
    for(const o of jungle.offerings){
      o.a.visible=!o.taken&&!otherCourt&&rangeXZ(o.a.position)<23;
      if(o.a.visible&&!calmCamera)o.a.rotation.z=.24*sin(time*2+o.q.z);
    }
    drawJungleLandscape(jungle);
    if(!otherCourt)villageFires(jungle);
    drawRainCourt(jungle);
    for(const e of enemies)
      e.a.visible=!(e.choir && jungle.rain.realm.grasp?.active) && rangeXZ(e.a.position)<(e.choir?32:25) && abs(p.y-e.a.position.y)<16;
    for(const h of jungle.breaths)
      h.a.visible=rangeXZ(h.a.position)<23 && abs(p.y-h.q.y)<8.8;
  }
  const bossEye=level===3 ? enemies.find(e=>e.vesper) : null;
  let eyeShot=false;
  if (level === 3 && belfryHall){
    const air=carillonAir;
    scene.fog.density+=.032-.019*clamp((belfryHall.stage.z+belfryHall.stage.d*.5+3-p.z)/5.5,0,1);
    scene.fog.density+=.068*air.fog;
    // The usual fog shader crushes its color almost to black. Give this
    // room a separate, visible mid-distance veil using the existing pass.
    const red=air.alarm;
    const r=84+48*red,g=87-35*red,b=88-47*red,f=.21+air.fog*.71;
    carillonMist.value.set(r/255,g/255,b/255,f);
    air.rgb[0]=9+(r-9)*f;
    air.rgb[1]=6+(g-6)*f;
    air.rgb[2]=10+(b-10)*f;
    scene.fog.color.setHex(dusk[3][2]);
  }
  if(reliquaryWing) {
    const court=reliquaryWing.court;
    const reach=clamp((reliquaryWing.edge-p.z)/12,0,1);
    const nave=clamp((court.z+court.d*.5+4-p.z)/11,0,1);
    scene.fog.density=.098-.027*reach-.019*nave;
    scene.fog.color.setHex(nave>.42?0x29323a:0x2b2034);
  }
  for (const animate of motion) animate(time);
  $("memory").hidden = mode !== "play" || whisper <= 0 || !!floor?.bell;
  if (mode === "menu") {
    shadow.position.set(0, 0.08, 0);
    hero.a.rotation.y = -0.44 + 0.09 * sin(time);
    pose(0.016, true);
    let offset = portrait ? 0 : -camera.aspect * 1.08;
    camera.position.set(offset, portrait ? 1.66 : 1.23, portrait ? 6.75 : 3.79);
    camera.lookAt(offset, portrait ? 2.34 : 1.23, 0);
  } else {
    follow();
    eyeShot=vesperEye(bossEye);
    let e = enemies.find((v) => v.boss);
    $("boss").hidden = !e || (!otherCourt && !inside(e.vesper?vesperZone(e):goal, p.x, p.z, 0.25));
    $("boss").dataset.frog = frog?"yes":"no";
    $("boss").dataset.hex = vesperCurse.kind;
    // Coarse UI updates; the in-world lamp remains continuously eased.
    const alarm=carillonAir.alarm>.48?"yes":"no";
    if($("boss").dataset.alarm!==alarm)$("boss").dataset.alarm=alarm;

    if (!$("boss").hidden) {
      $("memory").hidden = true;
      $("boss").dataset.brine = e.maul ? "yes" : "no";
      $("boss").dataset.choir = e.choir ? "yes" : "no";
      const coreOpen = e.vesper?.state==="open" || (e.boss === 4 && e.state === "open") || e.choir?.state==="open" || (e.maul?.state==="open" && e.maul.open>.63);
      const coreCue = coreOpen ? "yes" : "no";
      if ($("boss").dataset.coreOpen !== coreCue) $("boss").dataset.coreOpen = coreCue;
      let txt =
        e.boss === 4
          ? (e.phase === 2
              ? e.frenzy
                ? "Broodmother • FRENZY"
                : "Broodmother Unbound"
              : e.state === "transform"
                ? "Broodmother Unbound"
                : "The Cask Mother") +
            " • " +
            (e.state === "transform"
              ? "Shedding carapace…"
              : e.state === "open"
                ? "CORE OPEN: DASH + ATTACK · " + Math.ceil(e.timer) + "s"
                : e.state === "snap"
                  ? "DASH BACK!"
                  : e.state === "volley"
                    ? "Dash through venom!"
                    : e.state === "surge"
                      ? e.phase === 2
                        ? "Dodge slam!"
                        : "Jump / Dash ring!"
                      : "Armored • Wait for split")
          : e.boss === 2
            ? "Ash the Unbound • " + (e.ash === "windup" ? e.sweep ? "Sweep · Back off" : "Thrust · Dodge sideways" :
              e.ash === "recover" ? "Flank now" : "Shielded · Strike his back")
            : e.vesper ? frog ? (eyeShot?"VESPER’S EYES · ":"FROG · ")+"Move + Jump · "+frogTime.toFixed(1)+"s"
            : vesperCurse.kind ? (vesperCurse.kind==="slow"?"LEAD FEET":"CROOKED COMPASS "+
              (vesperCurse.turn>0?"↻":"↺"))+" · "+vesperCurse.time.toFixed(1)+"s"
            : (e.vesper.phase===2?"Carillon • ":"Vesper • ") +
              (e.vesper.press.t>=.19 && e.vesper.press.t<1.15?"Get out of the square":({
              aim:"Parry the bolt",leap:"Watch the landing",arm:"Jump the lit track",
              echo:"Second track!",snap:"Clear the spikes",open:"Strike now",dodge:"Watch her feet",
              hex:e.vesper.hexIntro?"Opening hex":"Hex · Leave the circle",
              malice:e.vesper.curseKind==="slow"?"Lead Feet · Leave the ring":"Crooked Compass · Leave the ring",curtain:"Follow her",awaitReprise:"Enter the Carillon"
            }[e.vesper.state] || "Bell Thief"))
            : e.choir?.state==="grasp" ? (jungle.rain.realm.grasp.organs?.active?"IV · ":"III · Grasp · ")+graspHint(jungle.rain.realm.grasp)
            : e.choir ? (e.choir.phase===3?"V · Eightfold Mouth · ":e.choir.phase===2?"II · Thousand Eyes · ":"Hollow Choir · ")+(
              e.choir.state==="wheel"?(e.choir.echo?"Shift or jump again":"Leave the spokes"):
              e.choir.state==="split"?"Watch the wheel":
              e.choir.state==="open"?"Strike the throat":
              e.choir.state==="break"?"The court unmoors":
              e.choir.state==="manifest"?(e.choir.lastSide<0?"Throat opens west":"Throat opens east"):
              e.choir.state==="wake"?"The court answers":
              e.choir.state==="warn" || e.choir.state==="strike" ?
                (e.choir.kind==="lane"?"Leave the lane":e.choir.kind==="ring"?"Jump the passing wave":
                 e.choir.kind==="palms"?"Dodge the two palms":
                  e.choir.kind==="steps"?e.choir.state==="warn"?"It remembers your steps":"Leave your old steps":"Jump the bloom") :
                e.choir.phase===2?"Two attacks, then strike":"Wait for the mouth to open")
            : e.maul ? "The Brine Maul" + (coreOpen ? " • Fish exposed" :
              e.maul.state==="rebound" ? " • Second strike" : "") :
              fights[e.boss - 1] +
            " • " +
            (e.wave
              ? "Jump!"
              : e.cd < 0
                ? "Counter!"
                : e.cd < 0.74
                  ? "Jump!"
                  : "Dodge");
      if ($("boss").dataset.last !== txt + e.hp) {
        $("boss").dataset.last = txt + e.hp;
        $("boss").innerHTML =
          txt + '<meter max="' + e.total + '" value="' + e.hp + '"></meter>';
      }
    }
    const compact = compactHud(), bossHud = !$("boss").hidden;
    $("toast").hidden = notice <= (compact ? 0.45 : 0) || bossHud ||
      (compact && levelBanner > 1.2);
    let [target, task] = objective();
    const trial=jungle?.rain?.realm.grasp;
    if(trial?.organs?.active){
      [target,task]=organGuide(trial.organs);
    }else if(trial?.active){
      target=trial.lock || (!trial.cuts?trial.seals[p.x>0?1:0]:
        p.z>trial.z+36?trial.wrists[trial.side<0?0:1]:p.z>trial.z+30?trial.spine:
        p.z>trial.z+22?trial.tooth:trial.summit);
      task=trial.cuts===1 && trial.jawZ>p.z && trial.jawZ-p.z<6?"Teeth behind · Jump or dash":
        trial.cuts?"Climb the wrist · Air dash lifts":
        trial.lock?"Bait the hand · Strike when pinned":"Left · Longer opening   /   Right · Heal 2";
    }else if(rootfall?.ride){
      const s=rootfall.s+15;target={x:rootX(s),y:rootY(s),z:rootZ(s)};
    } else if (!labHall && !court && !tribunal && mazeMist<.2) target = guide(target);
    let hint =
      poison > 0
        ? "Poison • Jump clear"
        : task ||
          (!level
            ? "Speedrun ↑ Crypt gate  ·  Casual → Cask"
            : level === 13
              ? tabs
                ? "Your guests are waiting on the right"
                : "Return to the Tavern"
              : e && (level !== 9 || bossHud)
                ? "Defeat " + fights[e.boss - 1]
                : level === 9 ? (floor?.wallShelf ? "Saltwall • Watch the dust" :
                  floor?.coastZone === "cliff" ? "Pale ledges • Double-jump late" :
                  floor?.coastZone === "gate" ? "Follow the sea gate" : "Watch the wake • Jump after the breach")
                : rootSwamp ? "" : contours[level]?.length
                  ? "Gold rims • Jump onto the stonework"
                  : level === 1
                    ? "Strike the boarded seal"
                    : level === 2
                      ? "Ghostraffe in the west crypt"
                      : level > 10
                        ? "Escape"
                        : "");
    $("bearing").style.transform =
      "rotate(" + Math.atan2(target.x - p.x, p.z - target.z) + "rad)";
    $("bearing").style.color = task ? "#ff9866" : "#d4c095";
    if (tempo > 0 && streak >= 2)
      hint = streak + " hits" + (rush > 0 ? "  •  Blood rush" : "");
    if (riposte > 0) hint = "Riposte  •  Slash";
    if (floor?.eclipseSprint) hint = "Cinder Run • Jump from the bronze lip";
    else if (floor?.runway) hint = floor.runway + " • Keep running";
    else if (floor?.counterweight) hint = floor.hoistCable ? "Salvage Cage • Jump off at the top" : "Counterweight • Ride up, then jump";
    else if (floor?.spireMotion?.spin) hint = "Turning cap • Jump from the centre";
    else if (floor?.spireMotion) hint = "Shuttle • Jump on the near pass";
    else if (floor?.spire) hint = "Widow’s Needle Maze • Double-jump late";
    else if (floor?.annex) hint = accounts[level][0];
    else if (floor?.crossing || floor?.bank)
      hint = "Follow the coins • Double jump";
    else if (floor?.loft) hint = "Drop and plunge • Heavy";
    else if (floor?.net) hint = "Jump • Sling back up";
    else if (floor?.bell && gap(floor) < 1.64)
      hint = lofts.length
        ? "Jump forward • Reach the rafters"
        : "Jump forward • Follow the wings";
    if (floor?.turn) hint = floor.turn > 0 ? "Next span →" : "← Next span";
    if (blocks.some((w) => w.seal && inside(w, p.x, p.z, 1.36)))
      hint = "Slash the boarded wall";
    const foe = enemies.find((v) => v.beast && gap(v.a.position) < 11);
    if (foe?.state === "lower") hint = "Charge • Dodge sideways";
    if (foe?.state === "stunned") hint = "Stunned • Double damage";
    if (foe?.state === "forming") hint = "Wraith • Turn and strike";
    const hunter=enemies.find(v=>v.tide?.state==="wind" && abs(p.y-v.q.y)<2 && gap(v.a.position)<9);
    if(hunter)hint=hunter.tide.small?"Salt Medusa • Clear the landing":
      hunter.tide.role==="veil"?"Veilspawn • Clear the landing":"Revenant • Dodge the rush";
    if (crucible?.start && !crucible.paid && p.z < crucible.z + 1) {
      const left = Math.ceil(crucible.limit - (time - crucible.start));
      hint =
        crucible.name +
        (!crucible.fell && left > 0
          ? " • " + left + "s • 350 gold"
          : " • Reach the arch");
    }
    if (e?.boss === 4 && inside(goal, p.x, p.z, 0.25)) {
      hint =
        e.state === "open"
          ? "Shift + J / L • Dash-strike the glowing core!"
          : e.state === "snap"
            ? "Dash back before the carapace snaps!"
            : e.state === "transform"
              ? "Stand clear • True form emerging"
              : "Armored • Dodge attacks until she splits open";
    }
    const caskActive=atCasualCask();
    const gate=labHall?nearLabGate():null;
    $("labBossStart").hidden = !labBossGate(gate);
    const enterPrompt=caskActive || (gate && casualAvailable(gate.n));
    const heavyLabel=enterPrompt?"ENTER":"HEAVY";
    if($("heavy").textContent!==heavyLabel)$("heavy").textContent=heavyLabel;
    if(caskActive)hint=touch?"Casual • Tap Enter":"Casual • Press L to enter";
    else if(!labSession && level===0 &&
      (floor?.hubRoom==="Cooper’s Wake" || floor?.hubRoom?.startsWith("Cooper’s stair")))
      hint="Casual → Follow the stairs to the cask";
    if (labHall) {
      hint=gate ? labLabel(gate.n)+(casualAvailable(gate.n) ?
        (gate.n===7 ? " · Heavy: start / Slash: maze" :
         labBoss(gate.n) ? (touch ? " · Enter: full level" : " · L: full level / J: boss") : " · Heavy to enter") :
        bonusFor(gate.n) ? " · Find the crowned coin in Level "+bonusFor(gate.n).source : " · Locked: reach in Speedrun")
        : furthestReached ? "Level Gallery · "+(furthestReached+Number(casualAvailable(15)))+"/14 · Bonus "+bonuses.filter(b=>b.found).length+"/"+bonuses.length :
          "No levels yet · Reach level 1 in Speedrun";
    }
    let vineHint="";
    if(rootfall?.ride){
      const r=rootfall,look=max(19,r.speed*1.12);
      const lesson=rootfallLesson(r.s);
      const split=rootGaps.find(([a])=>a-r.s>0 && a-r.s<look);
      const blade=r.blades.find(h=>h.s-r.s>0 && h.s-r.s<look+4);
      const shelf=r.sharks.find(h=>h.s-r.s>0 && h.s-r.s<look+3 && h.frame.warning);
      vineHint=split?(split[0]===rootDropIn?"Spill lip · Jump into the drop":split[1]-split[0]>9.5?"Wide split · Double jump":"Broken vine · Jump"):
        blade?"Blades · Brake or speed up":shelf?"Shark wake · Steer or jump":
        lesson || (r.hazards.some(h=>h.kind==="crescent" && h.s-r.s>0 && h.s-r.s<look)?"Crescent blade · Avoid brass":
          r.hazards.some(h=>h.swing && h.s-r.s>0 && h.s-r.s<look)?"Swinging spikes · Avoid brass":"");
    } else if(floor?.vineLaunch!=null)vineHint=floor.vineLaunch?floor.vineName+" · Back onto the vine":"Rootfall · Step onto the vine";
    if(vineHint)hint=vineHint;
    else if(rootfall?.ride || rootfall?.fall)hint="";
    const pursuit=level===3 && !bossHud ? stalkHint() : "";
    if(pursuit)hint=pursuit;
    if (sinking) hint = level === 7 ? "" : level === 9 ? "Drowned docks" : sinkNames[pitKind];
    if(tribunal)hint=royalHint();
    if(court)hint=courtHint();
    if (hint !== lastMobileHint) {
      lastMobileHint = hint;
      mobileHintAge = 0;
    }
    if (compact) {
      const urgent = !!(tribunal && p.x>116) || !!vineHint || !!pursuit || sinking || poison > 0 || riposte > 0 || !!hunter ||
        foe?.state === "lower" || foe?.state === "stunned" ||
        foe?.state === "forming" || !!(crucible?.start && !crucible.paid && p.z < crucible.z + 1);
      const memory = $("memory"), toast = $("toast");
      if (urgent) { memory.hidden = true; toast.hidden = true; }
      else if (!memory.hidden) toast.hidden = true;
      const blocked = bossHud || !memory.hidden || !toast.hidden ||
        (!urgent && levelBanner > 1.2);
      if (blocked) mobileHintAge = 0;
      if (blocked || (!urgent && !labHall && !caskActive && !floor?.hubRoom?.startsWith("Cooper’s stair") && mobileHintAge > 1.6)) hint = "";
    }
    $("hint").hidden = !hint;
    $("wound").style.opacity = stagger * 2;

    if ($("hint").textContent !== hint) $("hint").textContent = hint;
    $("clock").textContent=labSession?"CASUAL":level ? clock(run)+(best?"  /  "+clock(best):"") : "TAVERN";
    const gearLabel =
      (glaive
        ? "Grave Glaive"
        : hammer
          ? "Ice Hammer"
          : neck
            ? "Ghostraffe"
            : "Iron Sword") +
      (pour === 1 ? " · Black Bile" : pour === 2 ? " · Rage" : "");
    if ($("gear").textContent !== gearLabel) $("gear").textContent = gearLabel;
    $("dash").style.opacity = dc > 0 ? 0.4 : 1;
  }
  const banner = $("place");
  const titleTime = levelBanner - (compactHud() ? 1.2 : 0);
  banner.hidden = mode !== "play" || !!sinking || titleTime <= 0 ||
    (compactHud() && (!$("boss").hidden || !$("memory").hidden || !$("toast").hidden ||
      !$("hint").hidden));
  if (!banner.hidden) banner.style.opacity = clamp(titleTime / 0.28, 0, 1);
  const voidScreen = (level === 7 || otherCourt || (rootfall && p.z>5)) && (sinking || rootfall?.fall || fallFade > 0.2);
  $("ui").style.opacity = voidScreen ? "0" : "";
  $("bearing").hidden = !!court || !!tribunal || voidScreen || mazeMist>.2 || !!rootfall?.ride || labHall || (!banner.hidden && compactHud()) ||
    (level===9 && !$("boss").hidden && $("boss").dataset.brine==="yes");
  for (const q of lofts) {
    // Cut away overhead decking as the camera passes underneath.
    q.a.visible = p.y > q.y - 2.28 || q.z < p.z - 5.3;
  }
  // Keep the simulation running beyond the fog, skip rendering distant actors.
  const sight = jungle && p.z > jungle.court.z+40 ? (p.z<-150&&p.z>-220?15:23) : jungle ? 38 : mazeMist>.6 ? 21 : rootfall && p.z>5 ? 43 : reliquaryWing && p.z<reliquaryWing.edge-30 ? 42 : needleMouth ? 36 : level === 0 || level === 13 ? 36 : 32;
  for (const q of needleMotion) {
    q.a.visible = rangeXZ(q) < sight;
    if(q.hoistCable)q.hoistCable.visible=q.a.visible;
  }
  for (const q of platforms)
    if (q.type === "bridge")
      q.a.visible =
        rangeXZ(q) < sight &&
        (p.y + 2.25 >= q.bottom || q.z < p.z - 5.3 || abs(q.x - p.x) > 4);
  door.visible = rangeXZ(door.position) < sight;
  for (const { a } of chests) a.visible = rangeXZ(a.position) < sight;
  for (const a of casks) a.visible = rangeXZ(a.position) < sight;
  for (const l of loot)
    l.a.visible = rangeXZ(l.a.position) < sight && (!l.q.loft || l.q.a.visible);
  const stalk=belfryHall?.stalk;
  const beforeVesper=stalk && !stalk.done && bossEye?.vesper.phase===1 && bossEye.vesper.state==="idle" && !inside(belfryHall.stage,p.x,p.z,.12);
  for (const e of enemies)
    e.a.visible = !(e===bossEye && (eyeShot || beforeVesper)) &&
      rangeXZ(e.a.position) < sight && (!e.q.loft || e.q.a.visible);
  for (let w of blocks) {
    const height = w.seal ? 4.245 : w.y;
    const dz = w.z - p.z,
      dx = w.x - p.x;
    // Only shorten foreground stonework intersecting the line of sight.
    // Keep the entire crown when standing on it or approaching its lip.
    const hide =
      dz > tile / 2 &&
      dz < camera.position.z - p.z + tile / 2 &&
      abs(
        dx -
          (camera.position.x - p.x) *
            clamp((dz - 2) / max(0.1, camera.position.z - p.z), 0, 1),
      ) < 2.66;
    const ray =
      p.y +
      0.15 +
      max(0, dz - 2.2) *
        max(0.36, (camera.position.y - p.y) / max(1, camera.position.z - p.z));
    w.a.scale.y = hide
      ? clamp((ray - w.a.position.y) / 4.245, 0.025, height / 4.245)
      : height / 4.245;
    if (!w.seal) w.a.updateMatrix();
  }

  firelight();
  if(court){
    torch.intensity=28;torch.distance=11;
    glow.position.set(p.x+1.6,p.y+3,p.z-3.5);
    glow.distance=11;glow.intensity=23;glow.color.setHex(0x9badcf);
  }
  if(tribunal){
    torch.intensity=25;torch.distance=8.1;
    glow.position.set(p.x+1.4,p.y+2.6,-1.3);
    glow.distance=6.8;glow.intensity=29;glow.color.setHex(0xa6cdeb);
  }
  carillonLight();
  if(jungle && !jungle.rain.answered && rangeXZ(jungle.boss.a.position)<24){
    const e=jungle.boss,c=e.choir,b=e.a.position;
    glow.position.set(b.x+sin(e.a.rotation.y)*4,b.y+3.1,b.z+cos(e.a.rotation.y)*4);
    glow.distance=12;
    glow.color.setHex(c.state==="open"?0xffcb77:c.state==="warn"?0xff3d16:0xff9358);
    glow.intensity=c.state==="open"?36:c.state==="warn"?17+9*sin(time*14):10;
  }
  if(jungle?.rain.realm.grasp?.organs?.active){
    const v=jungle.rain.realm.grasp.organs;
    glow.position.set(p.x,v.y+3,p.z+.9);
    glow.color.setHex(v.room===1?0x83ffdc:v.room===0?0xffbf55:0xff7034);
    glow.intensity=19;glow.distance=8;
  }
  camera.fov =
    mode === "menu" ? 48 : court?60+clamp((1-camera.aspect)*21,0,13):tribunal?49: eyeShot ? (portrait?64:58) : min(76,55+clamp((0.94-camera.aspect)*30,0,17)+view.frog*6+view.vine*4);
  camera.updateProjectionMatrix();
  if(!otherCourt)drawScenery(sight);
  showWarden();
  sky.position.copy(camera.position);
  dust.visible = level !== 9;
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
  if (!labHall && !court) {
    const { disk, gate } = door.userData;
    disk.visible = !locked();
    disk.position.y = 2.31 + sin(time * 2.7) * 0.047;
    gate.material.color.setHex(locked() ? 0xff2647 : 0xe0b57b);
  }
  hero.model.deform();
  drawMantle();
  for (const e of enemies) {
    if (!e.model) continue;
    e.model.root.visible = gap(e.a.position) < 25;
    if (!e.model.root.visible) continue;
    const m = e.model;
    if (e.freeze <= 0) {
      if (e.flash > 0)
        m.sample(
          e.kind === "s" || e.melee ? "hit" : "flinch",
          clamp(1 - e.flash * 4.5, 0, 1),
        );
      else if (e.kind === "s") {
        if (e.wind > 0 || e.cd > 1.3)
          m.sample(
            "shoot",
            e.wind > 0
              ? 0.46 * (1 - e.wind / 0.58)
              : 0.46 + (1.5 - e.cd) * 2.65,
          );
        else
          m.sample(
            gap(e.a.position) < 8 ? "idle" : "walk",
            (e.phase * 0.22) % 1,
          );
        m.socket(e.bow, 0);
      } else if (e.porter) {
        m.sample("walk", (e.phase * 0.22) % 1);
        m.sample(
          "claw",
          e.wind > 0
            ? 0.11 + 0.32 * (1 - e.wind / 1.13)
            : e.wave > 0
              ? 0.58
              : 0.26,
          e.wind || e.wave ? 0.94 : 0.43,
        );
        m.root.rotation.x =
          e.wind > 0 ? -0.18 : e.wave > 0 ? 0.58 : e.exposed > 0 ? 0.43 : 0.19;
      } else if (!e.melee) {
        m.sample("walk", (e.phase * 0.23) % 1);
        m.sample(
          "claw",
          e.lunge > 0
            ? 0.5 + (1 - e.lunge / 0.168) * 0.22
            : e.wind > 0
              ? 0.17 + 0.3 * (1 - e.wind / 0.36)
              : 0.32,
          0.82,
        );
        m.root.rotation.x = e.lunge > 0 ? 0.46 : e.wind > 0 ? 0.1 : 0.22;
      }
    }
    if (e.melee) bladePose(e, m);
    m.deform();
  }
  renderer.render(scene, camera);
}
let last = performance.now();
function frame(now) {
  if (renderer.isWebGLRenderer && mode === "play")
    resolution.sample(now - last);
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
  // Pause, defeat and victory screens have no moving scene. Redraw only
  // on a state change, resize or the async arrival of the texture sheet.
  const frozen = mode === "play" || mode === "menu" ? null : mode;
  if (!frozen || frozen !== frozenFrame) display();
  frozenFrame = frozen;
  requestAnimationFrame(frame);
}
// Standalone listening mode. Use the same audio clock and live event stream
// as play, without advancing physics, recording times or drawing frames.
function listeningRoom() {
  document.title = "The Choir Loft • Cask & Catacomb";
  onkeydown = null;
  $("veil").style.display = $("icons").style.display = "none";
  const room = $("loft");
  room.hidden = false;
  const list = $("movement"),
    button = $("listen"),
    change = $("colour"),
    note = $("programme");
  for (let id = 1; id <= 15; id++)
    list.add(
      new Option(
        id > 12 ? "Duel · " + fights[id - 13] : id + " · " + names[id],
        id,
      ),
    );
  let timer,
    version = 0,
    id = 1;
  function stop() {
    version++;
    clearInterval(timer);
    timer = null;
    finishPhrase();
    button.textContent = "Play";
  }
  function tick() {
    const state = change.selectedIndex;
    scheduleScore(
      max(0, id - 12),
      state === 1 ? 1 : 0,
      state === 2,
      state === 1 ? 0.3 : 1,
    );
  }
  function select() {
    id = +list.value;
    level = id > 12 ? (id - 12) * 3 : id;
    change.onchange = () => {
      const extra = change.selectedIndex === 1 ? (id > 12 ? 22 : 10) : 0;
      note.textContent = id===7 ? movements[id].title + " · Organ only, unmetered" :
        movements[id].title + " · " + (movements[id].bpm + extra) + " BPM";
    };
    change.replaceChildren();
    for (const name of id > 12
      ? ["Duel", "Final fury"]
      : id===7 ? ["Organ ambient"] : ["Explore", "Sprint", "Hit streak"])
      change.add(new Option(name));
    change.onchange();
    finishPhrase();
    if (timer) tick();
  }
  async function listen() {
    stop();
    const current = version;
    button.textContent = "Loading…";
    try {
      openAudio();
      await bankRequest;
      if (current !== version) return;
      if (!orchestra) throw Error("Sample bank unavailable");
      button.textContent = "Stop";
      tick();
      timer = setInterval(tick, 36);
    } catch {
      stop();
      note.textContent = "Audio unavailable. Tap Play to retry.";
    }
  }
  list.onchange = select;
  button.onclick = () => (timer ? stop() : listen());
  $("vary").onclick = () => {
    if (timer) {
      // Enter at the next pair of bars so even the long lament
      // auditions a different orchestration immediately.
      const pair = id===7 ? 2 : 2 * movements[id].n;
      const nextSection = Math.floor(score.index / pair) + 1;
      newScore(max(0, id - 12));
      score.index = pair * nextSection;
      tick();
    } else listen();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  const track = Number(new URLSearchParams(location.search).get("music"));
  if (Number.isInteger(track) && track > 0 && track < movements.length)
    list.value = String(track);
  select();
}
if (
  typeof location !== "undefined" &&
  new URLSearchParams(location.search).has("music")
)
  listeningRoom();
else {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseIfPlaying();
  });
  load(0);
  requestAnimationFrame(frame);
}

// Keep the same scene graph and physics on browsers without WebGL.
function createRenderer() {
  try {
    return new T.WebGLRenderer({ antialias: false });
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
        mat = o.material,
        tex = mat.userData.pixels,
        res = tex ? mat.map.image.width : 0;
      const depth = -e[14],
        size = matrix.getMaxScaleOnAxis(),
        patina = mat.userData.patina || mat.userData.crypt,
        pigment = mat.userData.pigment && geo.userData.rgb,
        radius = geo.userData.landscape ? geo.boundingSphere.radius : size;
      if (
        depth + radius < 0.1 ||
        depth - radius > (court && !mat.fog?560:44) ||
        abs(e[12]) > (depth * w) / (2 * f) + radius * 1.6 ||
        abs(e[13]) > (depth * h) / (2 * f) + radius * 1.6
      )
        return;
      const colorCode = mat.color.getHex();
      let color = cache.get(colorCode);
      if (!color) {
        color = mat.color.clone().convertLinearToSRGB().multiplyScalar(255);
        cache.set(colorCode, color);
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

      // One lighting sample per object for the software renderer.
      const m = matrix.elements,
        dx = m[12] - p.x,
        dz = m[14] - p.z,
        dy = m[13] - p.y;
      const r = Math.max(0, Math.hypot(dx, dz, dy - 0.9) - 2.5);
      const fog = mat.fog ? 1 - 0.985 * Math.exp(-((r * scene.fog.density) ** 2)) : 0;
      const [fr,fg,fb] = level===9 ? coastFogRGB : level===3 && belfryHall ? carillonAir.rgb:jungle?jungle.fog:rootfall ? rootFogRGB :darkFogRGB;
      const warm = mat.isMeshBasicMaterial
        ? 0
        : clamp(1 - (dx * dx + dz * dz + dy * dy) / (torch.distance ** 2), 0, 1) *
          (torch.intensity / 23);
      const tint = sun.color;
      const wash=level===3 && !mat.isMeshBasicMaterial ? max(carillonAir.light,carillonAir.alarm*.87)*.58:0;
      const night=jungle && !jungle.rain.realm.active && !mat.isMeshBasicMaterial;
      const flame=night?clamp(1-hypot(m[12]-glow.position.x,m[14]-glow.position.z)/6,0,1)*min(1,glow.intensity/14):0;
      const kr = (night?.37+.57*flame:.76) + 0.24 * tint.r + 0.34 * warm - wash*(1-tint.r),
        kg = (night?.37+.22*flame:.76) + 0.24 * tint.g + 0.15 * warm - wash*(1-tint.g),
        kb = (night?.43:.76) + 0.24 * tint.b - wash*(1-tint.b);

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
        if (area < -0.08 && mat.side === T.DoubleSide) {
          [b, c] = [c, b];
          [z1, z2] = [z2, z1];
          [bx, cx] = [cx, bx];
          [by, cy] = [cy, by];
          area = -area;
        }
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
            color.r * k + fog * fr,
            color.g * k + fog * fg,
            color.b * k + fog * fb,
          );
        if (geo.userData.rgb) {
          let c = geo.userData.rgb;
          rgb = pack(
            c[u] * k + fog * fr,
            c[u + 1] * k + fog * fg,
            c[u + 2] * k + fog * fb,
          );
        }
        let dz1 = (z1 - z) / area,
          dz2 = (z2 - z) / area;
        const dyed=mat.userData.crypt || mat.userData.wrath!=null;
        const pr = dyed?color.r/255:pigment ? pigment[u] / 255 : 1,
          pg = dyed?color.g/255:pigment ? pigment[u + 1] / 255 : 1,
          pb = dyed?color.b/255:pigment ? pigment[u + 2] / 255 : 1;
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
              if (tex && geo.attributes.uv) {
                const uv = geo.attributes.uv.array,
                  l = (u / 3) * 2,
                  m = (b / 3) * 2,
                  n = (c / 3) * 2;
                const w1 = (t * z1) / (area * d),
                  w2 = (s * z2) / (area * d),
                  w0 = 1 - w1 - w2;
                const u0 = w0 * uv[l] + w1 * uv[m] + w2 * uv[n],
                  v0 = w0 * uv[l + 1] + w1 * uv[m + 1] + w2 * uv[n + 1];
                const tx = clamp(
                  Math.floor(res * (patina ? u0 - Math.floor(u0) : u0)),
                  0,
                  res - 1,
                );
                const ty = clamp(
                  Math.floor(
                    res * (patina ? v0 - Math.floor(v0) : 1 - v0),
                  ),
                  0,
                  res - 1,
                );
                const at = 4 * (ty * res + tx);
                if(mat.alphaTest && tex[at+3]<mat.alphaTest*255)continue;
                pixels[j] = pack(
                  tex[at] * k * kr * pr + fog * fr,
                  tex[at + 1] * k * kg * pg + fog * fg,
                  tex[at + 2] * k * kb * pb + fog * fb,
                );
              } else pixels[j] = rgb;
              zbuf[j] = d;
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
            r = level===9 || tribunal || court ? 0 : max(0, i / h - 0.55);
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
