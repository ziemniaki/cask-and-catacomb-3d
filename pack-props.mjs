// Run with Node, three@0.160.1, ImageMagick, and the KayKit glTF folder as argv[2].
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
globalThis.self = globalThis;
globalThis.createImageBitmap = async () => ({ width: 1, height: 1 });
const pack = (a, t = Int16Array) =>
  Buffer.from(new t(a).buffer).toString("base64");
let props = {},
  textures = new Map();
for (const name of "table_long_tablecloth_decorated_A chair shelf_large keg_decorated bottle_A_labeled_green bottle_C_brown barrel_small_stack rubble_half sword_shield_broken box_stacked pillar_decorated banner_patternA_red candle_triple chest_gold".split(
  " ",
)) {
  const b = fs.readFileSync(
    process.argv[2] +
      "/" +
      name +
      (name === "chest_gold" ? "" : ".gltf") +
      ".glb",
  );
  const size = b.readUInt32LE(12),
    doc = JSON.parse(b.subarray(20, size + 20)),
    image = doc.bufferViews[doc.images[0].bufferView],
    start = 28 + size + (image.byteOffset || 0);
  const input = b.subarray(start, start + image.byteLength);
  const hash = input.toString("base64");
  if (!textures.has(hash))
    textures.set(
      hash,
      execFileSync(
        "convert",
        ["-", "-resize", "512x512!", "-depth", "8", "rgb:-"],
        { input, maxBuffer: 2 ** 21 },
      ),
    );
  const tex = textures.get(hash);
  const { scene } = await new GLTFLoader().parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
    "",
  );
  scene.updateMatrixWorld(true);
  const bounds = new T.Box3().setFromObject(scene),
    center = bounds.getCenter(new T.Vector3());
  center.y = bounds.min.y;
  const xyz = [],
    rgb = [],
    idx = [];
  scene.traverse((o) => {
    if (!o.isMesh) return;
    let g = o.geometry,
      a = g.attributes,
      offset = xyz.length / 3;
    for (const i of g.index.array) idx.push(i + offset);
    for (let i = 0; i < a.position.count; i++) {
      let v = new T.Vector3()
        .fromBufferAttribute(a.position, i)
        .applyMatrix4(o.matrixWorld)
        .sub(center);
      xyz.push(...v.toArray().map((x) => Math.round(x * 4096)));
      const wrap = (x) => Math.floor(512 * (x - Math.floor(x)));
      let q = 3 * (wrap(a.uv.getY(i)) * 512 + wrap(a.uv.getX(i)));
      rgb.push(...tex.subarray(q, q + 3));
    }
  });
  props[name] = [pack(xyz), pack(rgb, Uint8Array), pack(idx, Uint16Array)];
  console.log(
    name,
    bounds
      .getSize(new T.Vector3())
      .toArray()
      .map((x) => x.toFixed(2))
      .join(" "),
    xyz.length / 3,
  );
}
fs.writeFileSync(
  "props.js",
  "// Adapted KayKit Dungeon Remastered. See CREDITS.md.\nconst props=" +
    JSON.stringify(props) +
    ";\n",
);
