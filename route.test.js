start();
function check(cond) {
  if (!cond) throw Error("Failed at " + level);
}
for (let n = 0; n < 14; n++) {
  check(level === n);
  held = true;
  display();
  for (let q of platforms) {
    if (q.w === 3.8) continue;
    if (q === floor) continue;
    let t = 0,
      j = false,
      from = floor;
    while (floor !== q && t < 2.8) {
      let xx = q.x - p.x,
        zz = q.z - p.z,
        dist = hypot(xx, zz);
      joyX = xx / max(1, dist);
      joyZ = zz / max(1, dist);
      if (!j && (!inside(from, p.x + joyX * 0.8, p.z + joyZ * 0.8) || !floor)) {
        action("jump");
        j = true;
      }
      if (j && vy < 0 && jumps === 1) action("jump");
      step(0.01);
      t += 0.01;
      if (level !== n || mode !== "play") break;
    }
    if (level !== n || mode === "won") break;
    check(floor === q);
  }
  joyX = joyZ = 0;
  if (level !== n || mode === "won") continue;
  if (enemies.some((e) => e.boss)) {
    check(locked());
    let b = enemies.find((e) => e.boss);
    held = true;
    for (let i = 0; i < 1200 && enemies.includes(b); i++) {
      joyX = clamp(b.a.position.x - p.x, -1, 1);
      joyZ = clamp(b.a.position.z - p.z, -1, 1);
      step(0.01);
    }
    held = false;
    check(!enemies.includes(b));
  }
  for (let i = 0; i < 350 && level === n && mode === "play"; i++) {
    let target =
      loot.find((l) => l.kind === "vault" || l.kind === "gift")?.a.position ||
      door.position;
    joyX = clamp(target.x - p.x, -1, 1);
    joyZ = clamp(target.z - p.z, -1, 1);
    step(0.01);
  }
  console.log(n, health, mode, relics);
  joyX = joyZ = 0;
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
