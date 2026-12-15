import fs from "node:fs";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
globalThis.self = globalThis;
globalThis.createImageBitmap = async () => ({ width: 1, height: 1 });
async function read(name) {
  let b = fs.readFileSync(name + ".glb");
  return await new GLTFLoader().parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
    "",
  );
}

import { execFileSync } from "node:child_process";

let data = {};
const pack = (a, t = Int16Array) =>
  Buffer.from(new t(a).buffer).toString("base64");
for (const [id, file] of [
  ["rogue", "Rogue_Hooded"],
  ["skeleton", "Skeleton_Minion"],
  ["corpse", "Rogue"],
]) {
  const { scene, animations } = await read(file);
  scene.updateMatrixWorld(true);
  let texture = execFileSync(
    "convert",
    [(id === "corpse" ? "rogue" : id) + "_texture.png", "-depth", "8", "rgb:-"],
    { maxBuffer: 4 * 1024 * 1024 },
  );
  let { skeleton: s } = scene.getObjectByName(
    id !== "skeleton" ? "Rogue_Body" : "Skeleton_Minion_Body",
  );
  const bones = s.bones.slice(0, 23),
    rest = bones.map((b) => b.getWorldPosition(new T.Vector3()));
  let pos = [],
    index = [],
    joints = [],
    rgb = [],
    clips = {};
  scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const g = o.geometry,
      base = pos.length / 3,
      a = g.attributes;
    for (let k of g.index.array) index.push(k + base);
    for (let i = 0; i < a.position.count; i++) {
      let v = new T.Vector3()
        .fromBufferAttribute(a.position, i)
        .applyMatrix4(o.bindMatrix);
      let influences = [0, 1, 2, 3]
        .map((j) => [
          bones.indexOf(o.skeleton.bones[a.skinIndex.array[i * 4 + j]]),
          a.skinWeight.array[i * 4 + j],
        ])
        .sort((a, b) => b[1] - a[1]);
      let [[b, w], [b2, w2]] = influences;
      if (b < 0 || (w2 && b2 < 0)) throw Error(o.name);
      joints.push(b, w2 ? b2 : b, Math.round((255 * w) / (w + w2)));
      let head = /Head|Jaw|Eyes/.test(o.name),
        leg = /Leg/.test(o.name);
      let x = v.x * (head ? 0.425 : 0.76),
        z = v.z * (head ? 0.46 : 0.81),
        y = head
          ? 1.66 + (v.y - 1.24) * 0.47
          : leg
            ? v.y * 1.76
            : 0.39 + v.y * 1.015;
      if (head) y -= 0.012;
      if (id === "rogue") {
        if (head) {
          x *= 0.89;
          z *= 0.91;
        }
        if (o.name === "Rogue_Body") {
          x *= 0.83;
          z *= 0.84;
        }
        if (o.name.includes("Arm")) {
          x *= 0.95;
          z *= 0.81;
        }
        if (leg) {
          x = 0.128 * Math.sign(x) + (x - 0.128 * Math.sign(x)) * 0.81;
          z *= 0.78;
        }
      }
      pos.push(...[x, y, z].map((x) => Math.round(x * 10000)));
      let q =
        (Math.floor(a.uv.getY(i) * 1024) * 1024 +
          Math.floor(a.uv.getX(i) * 1024)) *
        3;
      let [r, gc, bl] = texture.subarray(q, q + 3);
      rgb.push(r, gc, bl);
    }
  });
  let bind = rest.map(
    (v, i) =>
      new T.Vector3(
        0.76 * v.x,
        i === 14 ? 1.66 : i >= 15 ? v.y * 1.76 : 0.39 + v.y * 1.015,
        0.81 * v.z,
      ),
  );
  // The source has floating mitts and boots. Bridge the space at adult proportions.
  if (id !== "skeleton") {
    function cuff(a, b, r, tone) {
      let d = bind[b].clone().sub(bind[a]).normalize(),
        v = new T.Vector3(0, 0, 1).cross(d).normalize(),
        u = d.clone().cross(v);
      const offset = pos.length / 3;
      for (let end of [0, 1])
        for (let i = 0; i < 7; i++) {
          let h = (i * 2 * Math.PI) / 7,
            j = end ? b : a;
          let p = bind[j]
            .clone()
            .addScaledVector(v, r * Math.cos(h))
            .addScaledVector(u, r * Math.sin(h));
          pos.push(...p.toArray().map((x) => Math.round(x * 10000)));
          joints.push(j, j, 255);
          rgb.push(...tone);
          if (!end) {
            let f = offset + i,
              g = offset + ((i + 1) % 7);
            index.push(f, g, g + 7, f, g + 7, f + 7);
          }
        }
    }
    for (const s of [0, 4]) {
      cuff(15 + s, 16 + s, 0.068, [72, 53, 49]);
      cuff(16 + s, 17 + s, 0.073, [102, 82, 72]);
      cuff(17 + s, 18 + s, 0.066, [51, 45, 40]);
    }
    for (const s of [0, 5]) {
      cuff(4 + s, 5 + s, 0.074, [85, 65, 57]);
      cuff(5 + s, 6 + s, 0.058, [91, 69, 55]);
      cuff(6 + s, 7 + s, 0.066, [101, 78, 59]);
    }
    cuff(2, 3, 0.145, [66, 51, 48]);
  }
  let mixer = new T.AnimationMixer(scene);
  for (let [key, name] of Object.entries(
    id === "corpse"
      ? {}
      : id === "rogue"
        ? {
            guard: "2H_Melee_Idle",
            lance: "2H_Melee_Attack_Stab",
            sweep: "2H_Melee_Attack_Slice",
            vault: "2H_Melee_Attack_Chop",
            idle: "Idle",
            sprint: "Running_B",
            jump: "Jump_Idle",
            roll: "Dodge_Forward",
            cut: "1H_Melee_Attack_Slice_Horizontal",
            back: "1H_Melee_Attack_Slice_Diagonal",
            chop: "1H_Melee_Attack_Chop",
            spin: "2H_Melee_Attack_Spin",
            stab: "1H_Melee_Attack_Stab",
            flinch: "Hit_A",
            walk: "Walking_C",
            claw: "Unarmed_Melee_Attack_Punch_A",
          }
        : {
            walk: "Walking_D_Skeletons",
            reap: "1H_Melee_Attack_Slice_Horizontal",
            pierce: "1H_Melee_Attack_Stab",
            shoot: "1H_Ranged_Shooting",
            hit: "Hit_B",
            idle: "Idle_Combat",
          },
  )) {
    const clip = animations.find((a) => a.name === name);
    let action = mixer.clipAction(clip);
    action.setLoop(T.LoopOnce);
    action.clampWhenFinished = true;
    action.play();
    let samples = [],
      frames = key === "jump" ? 4 : 18;
    for (let frame = 0; frame <= frames; frame++) {
      action.time = ((clip.duration * frame) / frames) * 0.9999;
      mixer.update(0);
      scene.updateMatrixWorld(true);
      const centers = [],
        raw = [];
      for (let i = 0; i < bones.length; i++) {
        let b = bones[i],
          par = bones.indexOf(b.parent),
          v = b.getWorldPosition(new T.Vector3());
        let delta = new T.Matrix4().multiplyMatrices(
          b.matrixWorld,
          s.boneInverses[i],
        );
        let rot = new T.Quaternion().setFromRotationMatrix(
          delta.extractRotation(delta),
        );
        let center = v.clone();
        if (i === 1) center.y += 0.39 + (v.y - 0.41) * 0.53;
        if (i >= 2) {
          let d = v.clone().sub(b.parent.getWorldPosition(new T.Vector3()));
          let factor =
            bind[i].distanceTo(bind[par]) /
            (rest[i].distanceTo(rest[par]) || 1);
          center = raw[par].clone().addScaledVector(d, factor);
        }
        raw.push(center.clone());
        if (id === "rogue") {
          // Lower the guard, stagger the feet and bring the upper body over the forward leg.
          const guard = key === "guard",
            run = key === "sprint",
            charge =
              key === "stab" ||
              key === "chop" ||
              key === "cut" ||
              key === "back";
          const f = frame / frames,
            beat = Math.sin(f * 2 * Math.PI),
            lunge = Math.sin(f * Math.PI) ** 2;
          let leg = i >= 15,
            u = leg ? [0.89, 0.43, 0, 0][(i - 15) % 4] : 1,
            side = i >= 19 ? -1 : 1;
          let rise = guard
            ? 0.16 + 0.035 * beat
            : run
              ? 0.105
              : charge
                ? 0.126 * lunge
                : 0;
          center.y -= rise * u;
          if (leg) {
            center.x +=
              side * (guard ? 0.165 : charge ? 0.14 * lunge : 0) * (1 - u);
            center.z +=
              side * (guard ? 0.298 : charge ? 0.31 * lunge : 0) * (1 - u);
            if (i === 16 || i === 20) center.z += rise * 1.12;
          } else {
            let upper = Math.max(0, center.y - 0.68);
            center.z +=
              upper * (guard ? 0.3 : run ? 0.41 : charge ? 0.21 * lunge : 0);
            if (guard) {
              center.x += 0.1 + 0.058 * beat;
              if (i >= 4 && i <= 8) {
                center.x += 0.13;
                center.z += 0.13;
                center.y += 0.07 + 0.053 * beat;
              }
              if (i >= 9 && i <= 13) {
                center.x -= 0.14;
                center.z += 0.15;
                center.y -= 0.036 + 0.045 * beat;
              }
            }
            if (run && i >= 9 && i <= 13) {
              center.z -= 0.12;
              center.y -= 0.08 + 0.11 * beat;
            }
          }
        }
        centers.push(center);
        const offset = center.clone().sub(bind[i].clone().applyQuaternion(rot));
        const m = new T.Matrix4()
          .makeRotationFromQuaternion(rot)
          .setPosition(offset).elements;
        for (let k of [0, 4, 8, 12, 1, 5, 9, 13, 2, 6, 10, 14])
          samples.push(Math.round(m[k] * 6000));
      }
      for (let i of [13, 3, 14, 8])
        samples.push(...centers[i].toArray().map((x) => Math.round(x * 6000)));
    }
    clips[key] = pack(samples);
    action.stop();
  }
  data[id] = {
    pos: pack(pos),
    rgb: pack(rgb, Uint8Array),
    joints: pack(joints, Uint8Array),
    index: pack(index),
    clips,
  };
}
fs.writeFileSync(
  "actors.js",
  "// Adapted KayKit meshes and animation samples. See CREDITS.md.\nconst actors=" +
    JSON.stringify(data) +
    ";\n",
);
