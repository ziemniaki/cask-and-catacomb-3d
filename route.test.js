start();
function check(cond) {
  if (!cond) throw Error("Failed at " + level + " " + mode + " " + p.toArray());
}
function advance(t, stop) {
  for (let i = 0; i < t; i++) {
    if (stop?.() || mode !== "play") return;
    step(0.01);
  }
}
function go(dst, n) {
  let from = floor;
  let leap =
    from &&
    (dst.y > from.y + 0.02 || gapAt(from, dst) > max(from.d, from.w) / 2 + 1);
  for (let i = 0; i < 330 && mode === "play" && level === n; i++) {
    let xx = dst.x - p.x,
      zz = dst.z - p.z,
      dist = hypot(xx, zz);
    if (dist < 0.54 && floor) break;
    joyX = xx / max(1.75, dist);
    joyZ = zz / max(1.75, dist);
    if (leap && floor && i === 5) action("jump");
    if (leap && !floor && vy < 0.1 && jumps === 1 && dist > 2.25)
      action("jump");
    step(0.01);
  }
  joyX = joyZ = 0;
}
for (let n = 0; n < 14; n++) {
  check(level === n);
  held = true;
  display();
  for (let q of platforms) check(pathTo(p, q));
  for (let cycle = 0; cycle < 16 && level === n && mode === "play"; cycle++) {
    const enemy = enemies.find((e) => e.ward || e.boss);
    const target =
      enemy?.a.position ||
      loot.find((l) => ["gift", "key", "vault"].includes(l.kind))?.a.position ||
      door.position;
    const route = pathTo(p, target);
    if (!route) console.log("missing", n, target);
    check(route);
    for (let q of route) {
      if (level !== n || mode !== "play") break;
      go(q, n);
    }
    if (level === n && mode === "play") go(target, n);
    if (level === n && enemy && enemies.includes(enemy))
      advance(80, () => !enemies.includes(enemy));
    if (level === n && hitStop > 0) advance(Math.ceil(hitStop * 100) + 2);
  }
  console.log(n, health, mode, relics, p.toArray());
  check(level === n + 1 || mode === "won");
}
check(mode === "won");
console.log(mode, goldCount);
check(relics === 3 && goldCount >= 5000);
start();
check(health === 12 && relics === 0 && level === 0);
action("dash");
step(0.01);
check(dash > 0 && dc > 1);
menu("pause");
start();
check(dash > 0);
p.y = -10;
step(0.01);
check(health === 10 && p.y === 0);
health = 1;
p.y = -10;
step(0.01);
check(mode === "lost");
start();
check(level === 0 && health === 12 && mode === "play");
console.log("Replay, dash, pause and fall damage passed");
// Character, inventory and clock regressions outside the uninterrupted route.
p.set(-3, 0, -1);
step(0.01);
check(pour === 1);
load(1);
check(mult() === 2);
load(4);
check(mult() === 1);
menu("pause");
$("retry").onclick();
check(!pour && level === 0);
p.set(3, 0, -1);
step(0.01);
check(pour === 2);
load(2);
let rare = loot.find((l) => l.kind === "neck");
p.set(rare.q.x, rare.q.y, rare.q.z);
step(0.01);
step(0.01);
check(neck && ghost.visible && !hero.blade.visible);
action("jump");
step(0.01);
action("jump");
step(0.01);
check(jumps === 2 && roll > 0);
for (let i = 0; i < 60; i++) step(0.01);
check(roll === 0);
menu("pause");
$("retry").onclick();
check(!neck && !pour && run === 0);
joyZ = -1;
for (let i = 0; i < 100; i++) step(0.01);
check(boost > 0.7 && vz < -9);
console.log("Both pours, Ghostraffe, double jump, sprint and resets passed");
// Isolated mechanics. Fixtures below are independent of the continuous run.
joyZ = joyX = 0;
held = false;
load(1);
let seal = blocks.find((b) => b.seal);
p.set(seal.x, 0, seal.z + 3);
check(!clearRay(p, { x: seal.x, z: seal.z - 3 }));
let countBefore = blocks.length;
attackQueue = 0.17;
step(0.01);
check(blocks.length === countBefore);
advance(11);
check(blocks.length === countBefore - 1);
respawn();
check(!blocks.includes(seal));
function fixture(kind) {
  load(0);
  health = 12;
  immune = 0;
  neck = hammer = false;
  return spawnFoe(floor, kind, false, 0, -2);
}
let zed = fixture("z");
advance(120);
check(health === 10);
let archer = fixture("s");
archer.a.position.z = -3.3;
advance(180);
check(health === 11);
archer = fixture("s");
archer.a.position.z = -3.3;
advance(160, () => missiles.length > 0);
check(missiles.length === 1);
dc = 1;
advance(55, () => gap(missiles[0].a.position) < 1.12);
attackQueue = 0.17;
advance(8);
check(health === 12 && dc <= 0 && missiles.length === 0);
let blob = fixture("p");
hammer = true;
attackQueue = 0.17;
advance(25);
check(
  !enemies.includes(blob) &&
    enemies.filter((e) => e.kind === "mini").length === 2 &&
    hazards.length === 1,
);
zed = fixture("z");
hammer = true;
attackQueue = 0.17;
advance(25);
check(zed.hp === 0.5 && zed.freeze > 1);
zed = fixture("z");
attackQueue = 0.17;
advance(12);
check(zed.hp === 6);
load(5);
let prize = loot.find((l) => l.kind === "hammer");
p.copy(prize.q);
step(0.01);
step(0.01);
check(hammer && glacier.visible && !ghost.visible && !hero.blade.visible);
console.log(
  "Seal collision, zombie lunge, skeleton shot and parry, poison split and Ice Hammer passed",
);
zed = fixture("z");
zed.a.position.z = 2.3;
attackQueue = 0.17;
advance(26);
check(zed.hp === 9);
zed = fixture("z");
action("heavy");
advance(4);
check(zed.hp === 9 && pending.spin);
advance(50);
check(zed.hp === 2);
zed = fixture("z");
action("jump");
advance(18);
action("heavy");
advance(1);
check(plunge);
advance(25);
check(
  !plunge && floor && !enemies.includes(zed) && dc <= 0 && corpses.length === 1,
);
advance(55);
check(!corpses.length);
blob = fixture("p");
hammer = true;
attackQueue = 0.17;
advance(58);
check(
  enemies.length === 2 && enemies.every((e) => e.kind === "mini" && e.hp === 2),
);
console.log(
  "Rear miss, heavy timing, plunge, cleanup and single-hit split passed",
);
