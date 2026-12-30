start();
function check(cond) {
  if (!cond) throw Error("Failed at " + level + " " + mode + " " + p.toArray());
}
// The campaign driver dodges locked Minotaur charges instead of tanking them.
function evadeCharge() {
  const bull = enemies.find((e) => e.beast === "bull" && e.state === "lower");
  if (!bull || bull.timer > 0.30 || !floor || !inside(bull.q, p.x, p.z)) return;
  const b = bull.a.position;
  const x = p.x - b.x, z = p.z - b.z;
  if (x * bull.ax + z * bull.az < -0.5 || abs(x * bull.az - z * bull.ax) > 1.65) return;
  if (dc <= 0) {
    const sx = bull.az, sz = -bull.ax;
    const side = inside(bull.q, p.x + 3.8 * sx, p.z + 3.8 * sz, -0.4) ? 1 : -1;
    const jx = joyX, jz = joyZ;
    joyX = side * sx;
    joyZ = side * sz;
    action("dash");
    joyX = jx;
    joyZ = jz;
  } else action("jump");
}
function advance(t, stop, campaign = false) {
  for (let i = 0; i < t; i++) {
    if (stop?.() || mode !== "play") return;
    if (campaign) evadeCharge();
    step(0.01);
  }
}
const predictedSpire = {x:0,y:0,z:0,yaw:0};
function spireJump(dst,allowWallShortcut=false) {
  const source = floor, stage = level;
  const autoAttack=held;
  // Climb with no held attack in the Maze and Saltwall: an aerial slash
  // can bounce on a foe and send the player above the intended ledge.
  if(stage===7 || (stage===9 && (source?.wallShelf || dst.wallShelf || dst.coastZone==="court")))held=false;
  // At the counterweight, board on its low pass and ride before jumping off.
  if (dst.counterweight)
    advance(700, () => spirePose(dst, time + 0.74, predictedSpire).y < source.y + 2.45);
  if (source?.counterweight)
    advance(700, () => source.y >= dst.y - 2.12);
  let jumped = false, doubled = false;
  for (let i=0; i<(stage===9?355:270) && mode === "play" && level === stage; i++) {
    if (floor === dst) break;
    if (jumped && floor && floor !== source && floor !== dst) break;
    if (jumped && p.y < Math.min(source?.y ?? dst.y,dst.y) - 1.8) break;
    const target = dst.spireMotion ? spirePose(dst, time + 0.13, predictedSpire) : dst;
    const x = target.x - p.x - vx * 0.047,
      z = target.z - p.z - vz * 0.047, d = Math.max(0.94,hypot(x,z));
    joyX = x / d;
    joyZ = z / d;
    if (!jumped && floor) { action("jump"); jumped = true; }
    else if (!doubled && jumps === 1 && vy < 0.64 && !floor) {
      action("jump"); doubled = true;
    }
    step(0.01);
  }
  joyX = joyZ = 0;
  held=autoAttack;
  if (allowWallShortcut && floor?.wallShelf && dst.links?.includes(floor) && floor.y>dst.y) return;
  if (floor !== dst) console.log("Jump miss", source?.harbor ?? source?.needleIndex, dst.harbor ?? dst.needleIndex,
    p.toArray(), "target", [dst.x,dst.y,dst.z], "floor", floor?.needleIndex, "time",time);
  check(floor === dst);
}
function reachEclipse(dst) {
  const src=floor, strikeOn=held;
  held=false;
  const dx=dst.x-src.x,dz=dst.z-src.z,L=hypot(dx,dz)||1;
  if(!src.spireMotion && !dst.spireMotion && abs(src.y-dst.y)<.06 &&
    (abs(dx)<(src.w+dst.w)*.5+.02 && abs(dz)<(src.d+dst.d)*.5+.02)) {
    for(let i=0;i<330 && floor!==dst && mode==="play";i++){
      joyX=dx/L;joyZ=dz/L;
      step(.01);
    }
    joyX=joyZ=0;held=strikeOn;
    check(floor===dst);
    return;
  }
  // Start the jump from an actual foot of runway rather than assuming
  // a standing double-jump can span a 12 m combat room.
  if(!src.spireMotion) {
    for(let i=0;i<240 && mode==="play" && floor===src;i++){
      const target=dst.spireMotion ? spirePose(dst,time+.15,predictedSpire) : dst;
      const x=target.x-p.x,z=target.z-p.z, d=hypot(x,z)||1;
      joyX=x/d;joyZ=z/d;
      if(!inside(src,p.x+joyX*.87,p.z+joyZ*.87,-.08))break;
      step(.01);
    }
  }
  joyX=joyZ=0;
  spireJump(dst);
  held=strikeOn;
}
function fightBlackwatch(q,crew) {
  const original=held;
  held=false;
  for(let i=0;i<6000 && mode==="play";i++){
    const live=crew.filter(e=>enemies.includes(e));
    if(!live.length)break;
    const target=live.reduce((a,e)=>!a || gap(e.a.position)<gap(a.a.position)?e:a,null);
    const threat=live.find(e=>e.blackKnight?.state==="wind" && e.blackKnight.timer<.18 && gap(e.a.position)<5.4);
    if(threat && dc<=0){
      const k=threat.blackKnight;
      for(const s of [-1,1]){
        const x=s*k.az,z=-s*k.ax;
        if(!inside(q,p.x+x*4.4,p.z+z*4.4,-1.23))continue;
        joyX=x;joyZ=z;action("dash");break;
      }
    } else {
      const b=target.a.position, x=b.x-p.x,z=b.z-p.z,d=hypot(x,z);
      joyX=x/max(.95,d);joyZ=z/max(.95,d);
      if(d<2.82 && attack<.03) {
        if(target.blackKnight?.state==="wind" && d<2.38 && heavyQueue<=0)heavyQueue=.17;
        else attackQueue=.16;
      }
    }
    step(.01);
  }
  joyX=joyZ=0;held=original;
  if(crew.some(e=>enemies.includes(e)))console.log("Blackwatch fight",q.reliquary,health,p.toArray(),
    crew.map(e=>[e.a.name,e.hp,e.blackKnight?.state,e.a.position.toArray()]));
  check(mode==="play" && !crew.some(e=>enemies.includes(e)));
}
// Use the telegraphs rather than spending all the health before Vesper.
function evadeBelfry() {
  const b=belfryHall;
  if(!b||!floor||abs(joyZ)<.52)return;
  const speed=max(6.6,abs(vz));
  const heading=Math.sign(joyZ);
  for(const shutter of b.shutters){
    const distance=(shutter.z-p.z)*heading;
    if(distance<.96 || distance>1.91)continue;
    const soon=belfryShutterPose(shutter,time+distance/speed,{});
    if(abs(p.x-soon.x)<shutter.width*.5+.7 && abs(p.y-shutter.q.y)<.8){
      joyX=joyZ=0;
      return;
    }
  }
  for(const boulder of b.rocks){
    const distance=(boulder.z-p.z)*heading;
    if(distance<1.38 || distance>2.34 || abs(p.y-boulder.a.position.y) > 3.2)continue;
    const soon=boulder.pose(time+distance/speed);
    if(soon.active || soon.warning){
      action("jump");
      return;
    }
  }
  const blade=b.blades.find(h=>{
    const distance=(h.z-p.z)*heading;
    if(distance<1.06 || distance>2.09 || abs(p.y-h.q.y)>.33)return false;
    const swing=belfrySwing(h,time+distance/speed);
    return abs(p.x-(h.x+belfryBladeRadius*sin(swing)))<1.72;
  });
  if(blade)action(dc<=0?"dash":"jump");
}

function slideRoots() {
  const r=rootfall, begun=time, hp=health;
  let leaps=0, doubles=0, fastest=0, steered=false, heart=false,last=-1, lofted=false;
  for(let i=0;i<14300 && level===11 && mode==="play" && checkpoint!==r.end;i++){
    joyZ=r.ride?0:-1;joyX=0;
    if(r.ride){
      const h=r.hazards.find(h=>h.s-r.s<11.5 && h.s-r.s>-.9), g=rootGaps.find(([a,b])=>b>r.s);
      const blade=r.blades.find(h=>h.s-r.s<15 && h.s-r.s>-4.7);
      const shark=r.sharks.find(h=>h.s-r.s<11 && h.s-r.s>-1.2);
      let target=0;
      if(h){
        const lane=rootHazardLane(h,time+max(0,(h.s-r.s)/max(10,r.speed)));
        target=lane<0?1.77:-1.77;
      }
      if(shark){
        const f=rootFloodPhase(shark,shark.elapsed+max(0,(shark.s-r.s)/max(10,r.speed)));
        if(f.active)target=f.x<shark.x?2.36:-2.36;
      }
      if(blade)target=blade.offset>=0?-2.54:2.54;
      joyX=clamp((target-r.lane)*1.12,-1,1);
      const d=g?g[0]-r.s:Infinity,l=g?g[1]-g[0]:0;
      // Delay takeoff so a prior glancing hit cannot leave us short of the far lip.
      if(g && d<(l>17?2.45:3.1) && d>0 && r.hop<=.009 && g[0]!==last){
        action("jump");leaps++;last=g[0];lofted=false;
      }
      if(g && last===g[0] && l>9.5 && r.leaps===1 && r.up< -6.2 && !lofted){
        action("jump");doubles++;lofted=true;
      }
      fastest=max(fastest,r.speed);
      steered ||= abs(r.lane)>1.1;
      heart ||= checkpoint===r.rest;
    }
    step(.01);
  }
  joyX=joyZ=0;
  if(floor!==r.end || r.fall || leaps!==rootGaps.length || health<hp-7)
    console.log("Rootfall pilot", {s:r.s, health,hp,leaps,doubles,fall:r.fall,mode,seconds:time-begun,
      perch:checkpoint?.vineName,misses:r.hazards.filter(h=>h.hit).map(h=>h.s),blade:r.blades.filter(h=>h.hit).map(h=>h.s)});
  check(floor===r.end && !r.ride && !r.fall && health>=hp-7 && heart &&
    time-begun>109 && time-begun<131 && leaps===rootGaps.length && doubles>=5 && fastest>17.5 && steered);
}

function go(dst, n, campaign = false) {
  if (n===10 && floor && dst.reliquary && floor!==dst) return reachEclipse(dst);
  if (n === 7 && (floor?.spire || floor?.spireApproach) && dst.links && floor !== dst &&
    (dst.spire || dst.spireApproach)) return spireJump(dst);
  if (n === 9 && floor?.coastZone === "cliff" && floor !== dst &&
    (dst.coastZone === "cliff" || dst.coastZone === "court")) return spireJump(dst,campaign);
  // Run through a blade waypoint. Stopping at its centre until landing
  // would guarantee a hit on the axle, even after a successful jump.
  const vault=campaign && n===12 && (dst.maze || dst===jungle.q[1]) &&
    jungle.scythes.some(w=>w.q===dst);
  let from = floor;
  let leap =
    from &&
    (dst.y > from.y + 0.02 || gapAt(from, dst) > max(from.d, from.w) / 2 + 1);
  const direction = from && Math.sign(dst.z - from.z);
  const longRun = from?.vaultRun && dst.vaultRun &&
    abs(dst.z - from.z) > (from.d + dst.d) / 2 + 1;
  const lip = longRun ? from.z + direction * (from.d / 2 - 0.72) : 0;
  const villageRun=from && (from.vintage || dst.vintage || from.village || dst.village || dst.villageRadius || from.villageApproach || dst.villageApproach);
  let jumped = false;
  for (let i = 0; i < (longRun || villageRun ? 575 : n===3 && campaign ? 650 : 330) && mode === "play" && level === n; i++) {
    let xx = dst.x - p.x,
      zz = dst.z - p.z,
      dist = hypot(xx, zz);
    if (dist < 0.54 && (floor || vault)) break;
    if(vault && floor && dist<4.56)action("jump");
    joyX = xx / max(1.75, dist);
    joyZ = zz / max(1.75, dist);
    if(villageRun && floor===from && from!==dst && !jumped){
      const ux=xx/max(.001,dist),uz=zz/max(.001,dist);
      const lipX=abs(ux)<.0001?Infinity:((ux>0?from.x+from.w*.5:from.x-from.w*.5)-p.x)/ux;
      const lipZ=abs(uz)<.0001?Infinity:((uz>0?from.z+from.d*.5:from.z-from.d*.5)-p.z)/uz;
      if(min(lipX,lipZ)<1.07){action("jump");jumped=true;}
    } else if (longRun && floor === from && !jumped && direction * (p.z - lip) >= 0) {
      action("jump");
      jumped = true;
    } else if (!villageRun && !longRun && leap && floor && i === 5) action("jump");
    if ((leap || longRun || villageRun) && !floor && vy < 0.1 && jumps === 1 && dist > 2.25)
      action("jump");
    if (campaign) {
      evadeCharge();
      if(n===12 && floor && jungle.scythes.some(w=>w.q===floor &&
        hypot(w.x-p.x,w.z-p.z)<w.r+.78))action("jump");
      if(n===3)evadeBelfry();
      const sluice=n===12 ? jungle?.sluice : null;
      if(sluice && floor===sluice.q && abs(p.z-sluice.z)<3.1 &&
        (sluice.state==="warn" && sluice.t<.27 || sluice.state==="sweep"))action("jump");
      if(n===12 && floor && jungle.dartTotems.some(t=>t.q===floor &&
        (t.state==="tell" && t.age>.39 || t.state==="fire") &&
        abs((p.x-t.x)*t.az-(p.z-t.z)*t.ax)<1.76))action("jump");
    }
    step(0.01);
  }
  joyX = joyZ = 0;
}
// Take the same approach as a player. Run at the nearest skull, use the
// backswing against flankers and jump the Saint's expanding floor wave.
function payBoneTithe(r){
  const auto=held,begin=time;
  held=true;
  for(let i=0;i<3200 && !r.open && mode==="play";i++){
    let d=Infinity,target;
    for(const e of r.live){
      const b=e.a.position;
      if(gap(b)<d){target=b;d=gap(b);}
    }
    const b=target || r.q;
    joyX=d>1.3?(b.x-p.x)/max(.7,gap(b)):0;
    joyZ=d>1.3?(b.z-p.z)/max(.7,gap(b)):0;
    if(floor && r.giant?.cast.mode==="quake" && !r.broken)action("jump");
    if(floor && d<2.6 && attack<=.058 && !cuts.length && r.live.length>3)action("heavy");
    step(.01);
  }
  console.log(r.name, r.kills, health, (time-begin).toFixed(2),r.open);
  check(mode==="play" && r.open && !fixtures.includes(r.lock));
  joyX=joyZ=0;held=auto;
}
function duelQueen(e){
  held=true;
  for(let i=0;i<2400 && enemies.includes(e) && mode==="play";i++){
    const b=e.a.position,h=e.mire,dx=b.x-p.x,dz=b.z-p.z,d=hypot(dx,dz)||1;
    joyX=d>1.8?dx/d:0;joyZ=d>1.8?dz/d:0;
    if(floor && (h.mode==="wind"&&h.timer<.34 ||
       (h.brood.clutch.visible && h.brood.age>.55 && h.brood.age<.79)))action("jump");
    // Clock-dependent patrols arrive at different points after the mint.
    // Plunge during recovery instead of rebounding into her next charge.
    if(h.mode==="rest" && d<3 && (floor || !plunge && vy<1))heavyQueue=.23;
    step(.01);
  }
  joyX=joyZ=0;
  check(!enemies.includes(e) && mode==="play");
}
function duelGrinfolk(e){
  held=false;
  for(let i=0;i<2200 && mode==="play" && enemies.includes(e);i++){
    const b=e.a.position,h=e.folk;
    let x=b.x-p.x,z=b.z-p.z,dist=hypot(x,z);
    if((h.mode==="wind" || h.mode==="lunge") && h.t<.37){
      const side=(p.x-h.ox)*h.az-(p.z-h.oz)*h.ax<0?-1:1;
      x=h.az*side;z=-h.ax*side;
      if(floor && h.t<.2)action("jump");
    }else{
      if(dist<2.48 && h.mode!=="lunge" && floor)heavyQueue=.23;
      if(dist<1.38){x=0;z=0;}
    }
    const l=max(1,hypot(x,z));joyX=x/l;joyZ=z/l;step(.01);
  }
  joyX=joyZ=0;held=true;check(mode==="play" && !enemies.includes(e));
}
function runViscera(e,reverse){
  const r=jungle.rain.realm,h=r.grasp,v=h.organs;
  check(v.active && floor===v.hub);
  const move=(x,z)=>{
    const dx=x-p.x,dz=z-p.z,d=max(1,hypot(dx,dz));
    joyX=dx/d;joyZ=dz/d;
  };
  let evade=0;
  for(let i=0;i<8500 && h.active && mode==="play";i++){
    const wing=(reverse?[0,1,2]:[2,0,1]).find(k=>!v.done[k]);
    joyX=joyZ=0;
    if(wing===2){
      const o=v.veins[v.charge].pos;
      move(o.x,o.z);
      if(gap(o)<3.15 && dc<=0 && dash<=0)action("dash");
    }else if(wing===0){
      const m=v.mirrors.find(o=>!o.broken).pos;
      if(v.locked && v.laser>.55 && gap(m)<1.9)evade=m.x<-17?1:-1;
      if(v.laser<=0 || !v.locked)evade=0;
      move(m.x+evade*3.2,m.z);
    }else{
      const o=wing==null?v.center:v.pattern.length?v.bells[v.pattern[v.played]].pos:v.bells[0].pos;
      move(o.x,o.z);
      if(gap(o)<1.18 && v.demo<=0 && !plunge){
        if(floor)action("jump");
        else if(p.y-v.y>.92)action("heavy");
      }
    }
    if(floor && v.echo>0 && abs(gap(v.center)-v.echo)<1.77 && wing!==1)action("jump");
    step(.01);
  }
  joyX=joyZ=0;
  if(h.active)console.log("organ stall",p.toArray(),v.done,v.charge,v.played,health);
  check(v.finished && v.count===3 && !h.active && !landings.some(q=>q.grasp));
}
function climbGrasp(e,side){
  const r=jungle.rain.realm,h=r.grasp;
  const path=[h.start,h.fork,side?h.east:h.west,h.seals[side],h.wrists[side],h.spine,h.tooth,h.summit];
  let at=0;
  for(let i=0;i<2750 && h.active && mode==="play";i++){
    if(h.organs?.active){runViscera(e,side);break;}
    if(floor)at=path.indexOf(floor);
    const onSeal=at===3&&!h.cuts || at===7;
    const dest=path[at];
    if(!dest)throw Error("off route");
    const near=gap(dest)<1.25;
    if(floor && !onSeal && near && hypot(vx,vz)<4.4)action("jump");
    const target=(!floor || buffer>0) && !onSeal?path[at+1]:dest;
    const x=target.x-p.x,z=target.z-p.z,d=max(1,hypot(x,z));
    joyX=x/d;joyZ=z/d;
    if(onSeal){
      if(floor && h.beat==="tell" && h.wait<.31)action("jump");
      if(h.beat==="pinned")attackQueue=.17;
    }
    if(floor && !onSeal && h.beat==="tell" && h.wait<.24 && hypot(p.x-h.x,p.z-h.z)<2.3)action("jump");
    step(.01);
  }
  joyX=joyZ=0;
  if(h.active)console.log("stuck",at,h.wait,h.beat,p.toArray(),h.cuts,health);
  check(!h.active && h.cuts===2 && floor===r.entry && e.choir.state==="split");
}
function duelChoir(e){
  const c=e.choir,q=e.q,b=e.a.position,r=jungle.rain.realm;
  held=false;attackQueue=0;
  let opens=0,prior="",crossTo=null;
  for(let i=0;i<9500 && mode==="play" && enemies.includes(e);i++){
    let x=b.x-p.x,z=b.z-p.z,d=hypot(x,z);
    if(r.grasp?.active){climbGrasp(e,0);check(c.extraBeat);prior="grasp";continue;}
    if(c.state==="open" && prior!=="open")opens++;
    const wants=r.focusPad && (c.state==="manifest" || c.state==="open") ? r.focusPad:r.heart;
    if(floor)crossTo=null;
    const crossing=r.active && ((floor && floor!==wants) || crossTo);
    if(crossing){
      if(floor)crossTo=floor!==r.heart && wants!==r.heart?r.heart:wants;
      x=crossTo.x-p.x;z=crossTo.z-p.z;
      const d=max(.001,hypot(x,z)),ux=x/d,uz=z/d;
      if(floor && !inside(floor,p.x+ux*1.12,p.z+uz*1.12,-.012))action("jump");
    } else if(c.state==="open"){
      if(d<3.12){attackQueue=.17;}
      if(d<1.53){x=0;z=0;}
    } else if(c.state==="wheel"){
      x=z=0;if(c.t<.44 && c.t>.18 && floor)action("jump");
    } else if(c.kind==="steps" && (c.state==="warn" || c.state==="strike")){
      const dx=p.x-q.x,dz=p.z-q.z;
      const tx=abs(dx)+abs(dz)<.1?1:dz,tz=-dx;
      const n=max(1,hypot(tx,tz)) , pad=r.active?r.heart:q;
      const makesRoom=inside(pad,p.x+tx/n*2.15,p.z+tz/n*2.15,-.76);
      x=makesRoom?tx:-dx-tx;z=makesRoom?tz:-dz-tz;
      if(floor && c.state==="strike" && c.steps.marks.some(m=>m.set && hypot(m.x-p.x,m.z-p.z)<1.50))action("jump");
    } else if(c.kind==="ring" && (c.state==="warn" || c.state==="strike")){
      const dx=p.x-q.x,dz=p.z-q.z,radius=hypot(dx,dz);
      if(c.state==="warn" && radius<3.7){x=dx>.01?dx:1;z=dz;}else{x=0;z=0;}
      if(c.state==="strike" && floor && radius>c.ringPrev-.72 &&
        radius<c.ringRadius+3.1)action("jump");
    } else if(c.kind==="palms" && (c.state==="warn" || c.state==="strike")){
      x=0;z=0;
      if(c.state==="strike" && r.palms.some((h,i)=>{
        const t=choirPalmTimes[i]-(choirPalmBeat-c.t);
        return t>=-.02 && t<.24 && hypot(h.x-p.x,h.z-p.z)<3.05;
      }) && (floor || jumps<2&&vy<1.1))action("jump");
    } else if((c.state==="warn" || c.state==="strike") && choirFootprint(c,p.x,p.z)){
      if(c.kind==="lane"){
        const dir=(p.x-c.aim.x)*c.az-(p.z-c.aim.z)*c.ax>=0?1:-1;
        const sign=inside(r.active?r.heart:q,p.x+c.az*dir*2.9,p.z-c.ax*dir*2.9,-.85)?dir:-dir;
        x=c.az*sign*4;z=-c.ax*sign*4;
        if(floor && c.t<.15)action("jump");
      }else{
        x=p.x-c.aim.x || 1;z=p.z-c.aim.z;
        if(floor && c.t<.25)action("jump");
      }
    }
    const l=max(1.0,hypot(x,z));
    joyX=x/l;joyZ=z/l;
    if(r.active && !crossing && floor?.choirIsland && !inside(floor,p.x+joyX*.71,p.z+joyZ*.71,-.25)){
      joyX*=.23;joyZ*=.23;
    }
    prior=c.state;step(.01);
  }
  joyX=joyZ=0;held=true;
  if(enemies.includes(e))console.log("Choir fight",health,e.hp,p.toArray(),b.toArray(),c.state,opens,r.active);
  check(mode==="play" && !enemies.includes(e) && opens>=3 && c.realmOpening>=2);
}
function duelVesper(e) {
  const b=e.a.position,v=e.vesper;
  held=false;
  for(let i=0;i<13500&&mode==="play"&&enemies.includes(e);i++){
    let x=b.x-p.x,z=b.z-p.z;
    if(v.state==="curtain" || v.state==="awaitReprise"){
      const gate=belfryHall.lift;
      const tx=clamp(-p.x*1.35,-1,1);
      joyX=tx;joyZ=gate.open?(p.z>gate.z+3&&abs(p.x)>2.6?-.45:-1):0;
      step(.01);continue;
    }
    const press=v.press;
    if(press.t>=0 && press.t<1.37 &&
      abs(p.x-press.root.position.x)<2.13 && abs(p.z-press.root.position.z)<2.13){
      const ax=p.x-press.root.position.x,az=p.z-press.root.position.z;
      joyX=abs(ax)>abs(az)?(Math.sign(ax)||1):0;
      joyZ=joyX?0:(Math.sign(az)||1);
      step(.01);continue;
    }
    const bell=v.bells.find(bell=>bell.root.visible && gap(bell.root.position)<2.06 &&
      v.bellFlight>bell.delay-.49 && v.bellFlight<bell.delay+.23);
    if(bell){
      x=p.x-bell.root.position.x||1;z=p.z-bell.root.position.z;
      const d=max(.3,hypot(x,z));joyX=x/d;joyZ=z/d;
      if(floor)action("jump");
      step(.01);continue;
    }
    const curse=v.state==="malice"?v.curseMarks[v.curseKind]:v.state==="hex"?v.hex:null;
    if(curse && gap(curse.position)<3.05){
      x=p.x-curse.position.x||1;z=p.z-curse.position.z;
      const d=max(.3,hypot(x,z));joyX=x/d;joyZ=z/d;
      if(floor && v.timer<.36)action("jump");
      step(.01);continue;
    }
    if(v.state==="leap"){x=v.target.x-p.x;z=v.target.z-p.z;}
    const track=v.armed, dist=gap(b);
    if(track && v.state!=="open"){
      const lat=track.axis==="x",delta=lat?p.x-track.x:p.z-track.z;
      const radius=lat?x:z;
      if(abs(delta)<1.17 || (delta*radius<0 && abs(delta)<2.1)){
        if(floor && (v.state==="snap" || v.timer<.24))action("jump");
        else if(v.state==="arm" || v.state==="echo"){
          if(lat)x=(Math.sign(delta)||1)*max(abs(x),1.2);
          else z=(Math.sign(delta)||1)*max(abs(z),1.2);
        }
      }
    }
    const bolt=missiles.find(m=>m.source===e && gap(m.a.position)<2 && abs(m.a.position.y-p.y-.9)<1.28);
    if(bolt && floor && v.state!=="open")action("jump");
    if(dist<2.2 && v.state!=="leap"){
      joyX=x/max(.76,dist);joyZ=z/max(.76,dist);
      if(attack<.03)attackQueue=.17;
    } else{
      const k=max(.76,hypot(x,z));joyX=x/k;joyZ=z/k;
    }
    step(.01);
  }
  joyX=joyZ=0;held=true;
  if(enemies.includes(e))console.log("Vesper survival",health,e.hp,p.toArray(),b.toArray(),v.state);
  check(mode==="play" && !enemies.includes(e));
}

function breakRanks(rank){
  const before=held;held=false;
  for(let i=0;i<2700 && mode==="play";i++){
    const e=rank.filter(v=>v.hp>0).sort((a,b)=>gap(a.a.position)-gap(b.a.position))[0];
    if(!e)break;
    const b=e.a.position,q=e.q,d=gap(b),a=e.a.rotation.y;
    const atBack=!shieldCovers(e,b,d);
    let tx=b.x-1.6*sin(a),tz=b.z-1.6*cos(a);
    if(atBack && d<2.6){
      tx=b.x;tz=b.z;
      if(attack<.03)action("heavy");
    }else if(!atBack && d<4.2 && dc<=0 && floor){
      joyX=(b.x-p.x)/(d||1);joyZ=(b.z-p.z)/(d||1);
      if(inside(q,p.x+joyX*3.92,p.z+joyZ*3.92,-.42))action("dash");
    }
    const dx=clamp(tx,q.x-q.w/2+.38,q.x+q.w/2-.38)-p.x;
    const dz=clamp(tz,q.z-q.d/2+.38,q.z+q.d/2-.38)-p.z;
    joyX=dx/max(1.42,hypot(dx,dz));joyZ=dz/max(1.42,hypot(dx,dz));
    const c=enemies.find(v=>v.command)?.command;
    if(floor && (e.wind>0 && e.wind<.16 && !atBack || c?.volley && c.wait<.5 && c.wait>.2))action("jump");
    step(.01);
  }
  joyX=joyZ=0;held=before;
  check(rank.every(v=>v.hp<=0));
}
function millJump(dst){
  const h=world.userData.engine,src=floor;
  if(src===dst)return;
  held=false;
  const drop=dst.chute||dst===h.rest;
  let jumped=false;
  for(let i=0;i<340&&level===8&&mode==="play";i++){
    if(floor===dst)break;
    const u=millPose(dst,h.t+(floor?.73:clamp((vy+Math.sqrt(max(0,vy*vy+52*(p.y-dst.y))))/26,.02,.57)));
    const x=u.x-p.x-vx*.051,z=u.z-p.z-vz*.051,len=hypot(x,z);
    joyX=x/max(1.34,len);joyZ=z/max(1.34,len);
    if(!jumped&&floor){
      const edgeX=src.w/2-(p.x-src.x)*Math.sign(x),edgeZ=src.d/2-(p.z-src.z)*Math.sign(z);
      if(len<9.5||min(edgeX,edgeZ)<1.36||drop){
        action("jump");jumped=true;
      }
    }else if(!floor&&jumps===1&&vy<1&&!drop&&len>1.3)action("jump");
    step(.01);
    if(sinking||floor&&floor!==src&&floor!==dst&&jumped)break;
  }
  joyX=joyZ=0;
  if(floor!==dst)console.log("miss",src?.mill,dst.mill,dst.x,dst.y,dst.z,p.toArray(),floor?.mill,health,h.t);
  check(floor===dst);
}
function millCross(row,exit=false){
  const h=world.userData.engine;
  let best;
  for(let i=0;i<1800;i++){
    let dist=Infinity;
    for(const q of row){
      const u=millPose(q,h.t+1);
      const d=hypot(p.x-u.x,p.z-u.z);
      if(exit&&(u.z>-135||row.length===7&&u.x<-4))continue;if(d<dist){dist=d;best=q;}
    }
    if(dist<(best===goal||best?.arena?13.5:10.25))break;
    step(.01);
  }
  millJump(best);
}
function runMill(){
  const h=world.userData.engine;
  for(const q of h.route.slice(1)){
    if(q===h.hub)for(const row of h.rings)millCross(row);
    if(q===h.far){
      go(h.hub,8);
      for(const row of h.rings.slice().reverse())millCross(row,true);
      millCross([q]);
    }else if(q===goal){
      millCross(h.sat);millCross([goal]);
    }else millJump(q);
  }
  check(h.finished&&h.answer&&h.record&&h.touched);
  const e=h.boss;
  held=true;
  for(let i=0;i<7200&&!h.dead&&mode==="play";i++){
    if(e.slide>0){joyX=joyZ=0;step(.01);continue;}
    if(e.clock>=2&&floor!==e.q&&floor){
      millCross([e.q]);held=true;
    }
    const b=e.a.position,d=max(1,gap(b));
    joyX=(b.x-p.x)/d;joyZ=(b.z-p.z)/d;
    if(e.clock===3&&d<3.6&&attack<=0)action("heavy");
    step(.01);
  }
  console.log("The Astral Engine · Six sections, grinding wheel, three forms",health,h.t.toFixed(2));
  check(h.dead&&mode==="play");
  joyX=joyZ=0;
  advance(40);
}
function rollingPin(r){
  const hp=health;
  for(let j=0;j<2300&&!r.done && mode==="play";j++){
    const z=p.z-r.pad.z;
    const next=r.belt[clamp(Math.floor((z-2)/8),0,18)];
    const x=z>54&&z<68?25:z>118&&z<132?19:next.x;
    joyX=clamp((x-p.x)*.46,-.62,.62);joyZ=1;
    if(floor && [25,41,53,62,89,105,117,126,145].some(a=>a-z<4.2&&a-z>1.3))action("jump");
    step(.01);
  }
  joyX=joyZ=0;
  check(r.done && health===hp);
}
function duelAsh(ash) {
  // This pilot advances step() without frame(), so retire the pending entrance film.
  if(world.userData.reel?.film.id==="general")world.userData.reel=null;
  const b = ash.a.position, q = ash.q;
  held = false;
  for (let i = 0; i < 5200 && mode === "play" && enemies.includes(ash); i++) {
    if(ash.command.phase===2 && ash.command.escort.some(a=>a.hp>0)){
      breakRanks(ash.command.escort);
      continue;
    }
    if(ash.command.volley && ash.command.wait<.5 && ash.command.wait>.2 && floor)action("jump");
    const vx0 = p.x - b.x, vz0 = p.z - b.z, distance = hypot(vx0, vz0);
    const heading = Math.atan2(vx0, vz0);
    const turn = ash.a.rotation.y + pi - heading;
    let delta = Math.atan2(sin(turn), cos(turn));
    const behind = !shieldCovers(ash, b, distance);
    const orbit = behind ? 1.88 : 2.85;
    let angle = heading + clamp(delta, -0.81, 0.81);
    let tx = b.x + orbit * sin(angle), tz = b.z + orbit * cos(angle);
    const fits = (x,z) => abs(x) < q.w * 0.5 - 0.42 && abs(z - q.z) < q.d * 0.5 - 0.42;
    if (!fits(tx,tz)) {
      angle = heading - (Math.sign(delta) || 1) * 0.70;
      tx = b.x + orbit * sin(angle);
      tz = b.z + orbit * cos(angle);
    }
    tx = clamp(tx, -q.w / 2 + 0.44, q.w / 2 - 0.44);
    tz = clamp(tz, q.z - q.d / 2 + 0.44, q.z + q.d / 2 - 0.44);
    if (behind && distance < 2.6 && attack <= 0.018) {
      joyX = -vx0 / max(1.0, distance);
      joyZ = -vz0 / max(1.0, distance);
      attackQueue = 0.17;
    } else {
      const d = max(0.82,hypot(tx - p.x,tz - p.z));
      joyX = (tx - p.x) / d;
      joyZ = (tz - p.z) / d;
    }
    if (ash.ash === "windup" && ash.timer < 0.15 && !behind && dc <= 0 &&
      fits(p.x + joyX * 3.3, p.z + joyZ * 3.3)) action("dash");
    step(0.01);
  }
  joyX = joyZ = 0;
  check(!enemies.includes(ash) && mode === "play" && health > 0);
  check(world.userData.reel?.film.id==="acquaintance");
  held = true;
}
function duelMaul(e) {
  const b=e.a.position,t=e.maul,q=e.q;
  held=false;
  for(let i=0;i<7200 && mode==="play" && enemies.includes(e);i++){
    const dx=sin(t.yaw),dz=cos(t.yaw);
    let x=0,z=0;
    if(t.state==="drop"){
      // Wait until the stone commits, then dash toward the side that will split.
      const tx=clamp(t.tx+dx*4.05,q.x-q.w*.5+.7,q.x+q.w*.5-.7);
      const tz=clamp(t.tz+dz*4.05,q.z-q.d*.5+.7,q.z+q.d*.5-.7);
      x=tx-p.x;z=tz-p.z;
      const d=hypot(x,z);
      if(d>2.65 && t.timer<.52 && dc<=0 && gap(e.mark.position)<2.7){
        joyX=x/d;joyZ=z/d;action("dash");
      }
    } else if(t.state==="open"){
      const tx=b.x+dx*3.48,tz=b.z+dz*3.48;
      const v=maulCoreWorld(e,maulAimPoint);
      x=tx-p.x;z=tz-p.z;
      if(hypot(x,z)<.69 && t.open>.63){
        x=v.x-p.x;z=v.z-p.z;
        if(t.swash>0 && t.swash<.19 && floor)action("jump");
        if(attack<.03){attackQueue=.17;}
      }
    }
    const d=max(1.05,hypot(x,z));
    joyX=x/d;joyZ=z/d;
    step(.01);
  }
  joyX=joyZ=0;held=true;
  if(enemies.includes(e))console.log("maul survival",health,e.hp,p.toArray(),e.a.position.toArray(),t.state,t.open);
  check(mode==="play" && !enemies.includes(e));
}
function steerHarborFighter(q,crew) {
  const airborne=e=>e?.tide?.state==="spring" && e.a.position.y>q.y+.9;
  const e=crew.reduce((a,b)=>!a || gap(b.a.position)+(airborne(b)?4:0)<gap(a.a.position)+(airborne(a)?4:0)?b:a,null);
  if(!e){joyX=joyZ=0;return;}
  const b=e.a.position, x=b.x-p.x,z=b.z-p.z,d=hypot(x,z);
  joyX=x/max(.8,d);joyZ=z/max(.8,d);
  const threat=crew.find(v=>v.tide?.state==="wind" && v.tide.timer<.18 &&
    (v.tide.role==="gill"?gap(v.a.position)<6:hypot(v.tide.tx-p.x,v.tide.tz-p.z)<2.13));
  if(threat && dc<=0){
    const theta=threat.a.rotation.y;
    for(const s of [-1,1]){
      const xx=s*cos(theta),zz=-s*sin(theta);
      if(inside(q,p.x+xx*3.5,p.z+zz*3.5,-1.37)){
        joyX=xx;joyZ=zz;action("dash");return;
      }
    }
  }
  if(d<2.66 && abs(b.y-p.y)<1.36)attackQueue=.17;
  if(d>2.65 && d<6.4 && dc<=0 && (!e.tide || e.tide.state==="rest") &&
    inside(q,p.x+joyX*4,p.z+joyZ*4,-1.8)){
    action("dash");
    if(e.tide)attackQueue=.17;
  }
}
function clearLoadingWharf() {
  const encounter=wharfBattle;
  const before=pathTo(p,encounter.deck);
  for(const q of before) {
    go(q,9);
    check(floor===q && !sinking);
    if(enemies.some(e=>e.tide?.small && e.q===q))fightMedusa(q);
  }
  check(!encounter.open && encounter.wave===1 && fixtures.includes(encounter.blocker));
  let seen=0,peak=0,mixed=false;
  for(let i=0;i<5100 && mode==="play" && !encounter.open;i++) {
    const crew=enemies.filter(e=>e.wharfCrew);
    peak=max(peak,crew.length);
    if(crew.length)seen|=1<<(encounter.wave-1);
    if(crew.some(e=>e.tide?.role==="veil") && crew.some(e=>e.tide?.role==="gill") &&
      crew.some(e=>e.kind==="s" || e.kind==="reaper"))mixed=true;
    steerHarborFighter(encounter.deck,crew);
    step(.01);
  }
  joyX=joyZ=0;
  check(mode==="play" && encounter.open && encounter.wave===2 && seen===3 && peak===4 && mixed &&
    !fixtures.includes(encounter.blocker) && !landings.includes(encounter.blocker));
}
function fightMedusa(q) {
  const prior=held;
  held=false;
  for(let i=0;i<1700 && mode==="play";i++){
    const hunters=enemies.filter(e=>e.tide?.small && e.q===q);
    if(!hunters.length)break;
    steerHarborFighter(q,hunters);
    step(.01);
  }
  joyX=joyZ=0;held=prior;
  check(mode==="play" && !enemies.some(e=>e.tide?.small && e.q===q));
}
// Real inputs for the escape interlude, including the return gallery.
// Traverse the actual passages with stick, jump and dash input. Never
// advance the trap clock independently, teleport or change player health.
function runTeeth(){
  const c=court,S=courtPitch, hp=health;
  check(locked() && c.cells.size>300 && !enemies.length && c.wards.length===3);
  // Flood the floor from the spawn with successive pairs of grilles shut.
  const deadEnds=[...c.cells.values()].filter(q=>q.edges.length===1).length;
  console.log(c.cells.size,"tiles,",deadEnds,"ends,",c.traps.length,"traps");
  check(deadEnds>=15);
  for(let n=0;n<=3;n++){
    const shut=new Set(c.wards.slice(n).flatMap(w=>w.doors.map(d=>d.cell)));
    const reached=new Set([c.tile(0,0)]);
    for(const q of reached)for(const {to} of q.edges)if(!shut.has(to))reached.add(to);
    check(reached.has(goal)===(n===3));
    c.wards.forEach((w,i)=>check(reached.has(w.q)===(i<=n)));
    if(n===3)check(reached.size===c.cells.size);
  }
  joyX=joyZ=0;held=false;
  let dashes=0,leaps=0;
  const route=[
    [0,3],[-9,3],[-9,1],[-12,1],[-12,5],[-10,5],[-10,6],[-2,6],
    [-2,9],[10,9],[10,6],[13,6],[13,12],[3,12],[3,14],[-5,14],
    [-5,19],[0,19],[0,23],[-9,23],[-9,26],[-12,26],[-12,30],
    [-4,30],[-4,27],[4,27],[4,36],[-4,36],[-4,39],[0,39],[0,42]
  ];
  for(const [x,z] of route){
    const goal=c.tile(x,z);
    for(let i=0;i<1800 && level===15;i++){
      const dx=goal.x-p.x,dz=goal.z-p.z,dist=hypot(dx,dz);
      if(dist<.40)break;
      joyX=dx/dist;joyZ=dz/dist;
      const north=abs(joyZ)>abs(joyX);
      for(const h of c.traps){
        if(h.cross!==north)continue;
        const across=north?h.q.x-p.x:h.q.z-p.z;
        const along=north?(h.q.z-p.z)*Math.sign(joyZ):(h.q.x-p.x)*Math.sign(joyX);
        if(abs(across)>.86||along>dist+.1||along<0)continue;
        if(h.axle){
          if(along<=3.97 && floor){action("jump");leaps++;}
        }else if(along>2.12 && along<3.12){
          const hold=h.kind==="lock"?h.period*.41:.54;
          if(h.phase<hold+.54 || h.phase>h.period-.98){joyX=joyZ=0;break;}
          if(dc<=0){action("dash");dashes++;}
        }
      }
      step(.01);
      if(c.failed)throw Error("Crush en route to "+[x,z]+" at "+p.toArray()+" t="+c.clock);
    }
    if(level===15 && gap(goal)>.41)throw Error("Missed turn "+[x,z]+" at "+p.toArray());
  }
  joyX=joyZ=0;
  check(level===11 && !court && c.passed && hp<=health && dashes>8 && leaps>=10);
  check(c.wards.every(w=>w.taken && !w.rise));
  console.log("The Court of Teeth cleared in",c.clock.toFixed(2),"s",dashes,"dashes",leaps,"jumps");
}

function runTribunal(){
  const t=tribunal;
  held=false;joyX=joyZ=0;
  let stage=0,air=0,vault=0;
  for(let i=0;i<9000 && level===14 && mode==="play";i++){
    joyX=1;
    if(t.failed)throw Error("Crush at "+p.toArray()+" t="+t.clock+" phase "+t.flight);
    if(p.x<278){
      for(const h of t.presses){
        const d=h.x-h.w*.5-p.x;
        if(h.run || h.y!==0 && !(p.x>230 && p.y>=7.8 && h.y===7.9) || d<.25 || d>1.3)continue;
        if(h.rise){
          if(d>.88 && floor && !h.warn && h.u<.1)continue;
          if(h.u>.02 || h.warn)joyX=0;
        }else if(h.u>.2 || h.phase<0 || h.phase>h.period-1.09){
          joyX=0;
        }else if(dc<=0 && h.w>4)action("dash");
      }
    }
    if((p.x>49.8 && p.x<51 || p.x>164.3 && p.x<165.6) && floor)action("jump");
    if(!stage && p.x>=126.65)stage=1;
    if(stage===1){
      joyX=0;
      if(floor===t.lift && p.y>3.18){stage=2;action("jump");air=i;}
    }
    if(stage===2){
      joyX=p.x>122.22?-1:0;
      if(i-air===34)action("jump");
      if(floor?.y===5.69)stage=3;
    }
    if(stage===3 && p.x>123.1){
      stage=4;action("jump");air=i;
    }
    if(stage===4){
      if(i-air===33)action("jump");
      if(i-air===45)action("dash");
      if(floor?.y===7.96)stage=5;
    }
    if(stage===5 && p.x>135 && p.x<136 && floor)action("jump");
    if(stage===5 && p.x>138 && p.x<139 && jumps===1)action("jump");
    if(stage===5 && p.x>238.4){action("jump");stage=51;}
    if(stage===51 && p.x>243) {joyX=0;if(floor){stage=52;air=i;action("jump");}}
    if(stage===52){joyX=-1;if(i===air+32)action("jump");if(floor===t.loft)stage=53;}
    if(stage===53){joyX=-1;if(p.x<225.8){action("jump");stage=54;}}
    if(stage===54){joyX=p.x>221.5?-1:0;if(floor?.y===5.51){action("jump");stage=55;air=i;}}
    if(stage===55){if(i===air+32)action("jump");if(floor?.y===7.9)stage=56;}
    if(stage===56 && p.x>284){stage=6;action("dash");}
    if(stage===6 && floor && p.x>[296,315,328][vault]){action("jump");vault++;}

    step(.01);
  }
  joyX=joyZ=0;
  check(labHall && !tribunal && stage===6 && vault===3);
  console.log("The Unseeing King: lower passages, lift reversal, both pursuing walls and full falling corridor passed");
}
for (let n = 0; n < 14; n++) {
  check(level === n);
  // Keep the portal inset clear of the north wall.
  if ([3, 4, 6, 9].includes(n)) {
    const inset = n === 4 ? 2.4 : 2.2;
    check(abs(door.position.z - (goal.z - goal.d / 2 + inset)) < 1e-6);
  }
  held = true;
  display();
  for (let q of platforms) check(pathTo(p, q));
  if (n === 2) {
    const run = platforms.filter((q) => q.vaultRun);
    check(run.length === 5 && run.filter((q) => q.save).length === 2);
    check(run.at(0).z - door.position.z > 65);
    check(abs(door.position.z - (run.at(-1).z - run.at(-1).d / 2 - goal.d / 2 - 1.75)) < 1e-6);
    check(locked() && pathTo(p, door.position).some((q) => q.vaultRun === 1));
  }
  if (n===9) { fightMedusa(floor); clearLoadingWharf(); }
  if(n===11)slideRoots();
  if(n===8)runMill();
  for (let cycle = 0; cycle < 16 && level === n && mode === "play"; cycle++) {
    const enemy = enemies.find((e) => e.ward || e.boss);
    const target =
      enemy?.a.position ||
      loot.find((l) => ["gift", "key", "vault"].includes(l.kind))?.a.position ||
      door.position;
    const route = pathTo(p, target);
    if (!route) console.log("missing", n, target);
    check(route);
    for (let i=0;i<route.length;i++) {
      if (level !== n || mode !== "play") break;
      if(n===6){
        const r=world.userData.gallery,dst=route[i];
        if(dst===r.pad){
          go(dst,n,true);rollingPin(r);i=route.indexOf(r.safe);
          continue;
        }
        go(dst,n,true);
        const gate=r.gates.find(g=>g.q===dst);
        if(gate && !gate.open)breakRanks(gate.guards);
      }else go(route[i], n, true);
      if(n===5 && route[i].foundry && !route[i].foundry.open)payBoneTithe(route[i].foundry);
      // Spend the extra detour for a visible cordial before the village duels.
      if(n===12 && level===n && floor?.village && health<=10){
        const tonic=loot.find(l=>l.kind==="heal" && l.q===floor);
        if(tonic)go(tonic.a.position,n,true);
      }
      if(n===10 && floor===reliquaryWing.gallery && !reliquaryWing.gate.open) {
        fightBlackwatch(floor,reliquaryWing.officers);
        advance(110,()=>reliquaryWing.gate.open);
        check(reliquaryWing.gate.open);
      }
      if(n===10 && floor===reliquaryWing.court && reliquaryGuarded())
        fightBlackwatch(floor,reliquaryWing.protectors);
      // The wall supports deliberate jumps past a low ledge. Do not have the
      // campaign pilot walk back down if it is already on the next step.
      if(n===9 && floor?.wallShelf) i=max(i,route.indexOf(floor));
    }
    if (level === n && mode === "play" && enemy?.boss !== 2 && enemy?.boss !== 4 && !enemy?.vesper && !enemy?.folk && !enemy?.mire?.brood) go(target, n, true);
    if (level === n && enemy && enemies.includes(enemy)) {
      if(enemy.vesper)duelVesper(enemy);
      else if (enemy.boss === 2) duelAsh(enemy);
      else if (enemy.maul) duelMaul(enemy);
      else if (enemy.choir) duelChoir(enemy);
      else if (enemy.mire?.brood)duelQueen(enemy);
      else if (enemy.folk) duelGrinfolk(enemy);
      else if (enemy.boss === 4) {
        for (let t = 0; t < 4500 && level === n && mode === "play" && enemies.includes(enemy); t++) {
          if(enemy.state==="tasting"){
            const v=enemy.vat,b=v.target,d=gap(b);
            joyX=(b.x-p.x)/max(.7,d);joyZ=(b.z-p.z)/max(.7,d);
            if(v.wave && floor && abs(gap(enemy.a.position)-(1-v.wave)*25)<5)action("jump");
            if(!v.wave && !v.fall && d<2.1)attackQueue=.17;
          }else if (enemy.state === "open") {
            const dx0 = enemy.a.position.x - p.x,
              dz0 = enemy.a.position.z - p.z,
              d0 = hypot(dx0, dz0);
            if (d0 > 0.1) {
              joyX = dx0 / d0;
              joyZ = dz0 / d0;
            }
            if (dc <= 0 && d0 < 6) action("dash");
            attackQueue = 0.17;
          } else {
            joyX = 0;
            joyZ = p.z < goal.z + 6 ? 1 : 0;
          }
          step(0.01);
        }
        joyX = joyZ = 0;
      } else advance(80, () => !enemies.includes(enemy), true);
    }
    if(level===12 && (enemy?.folk?.mode || enemy?.mire?.brood) && enemy.ward && !enemies.includes(enemy))
      advance(95,()=>jungle.sealGates.find(g=>g.guard===enemy)?.open);
    if (level === n && hitStop > 0) advance(Math.ceil(hitStop * 100) + 2);
  }
  console.log(n, health, mode, relics, p.toArray());
  if(n===10){check(level===15 && court && !tribunal);runTeeth();}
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
load(1);
p.y = -10;
advance(50);
check(health === 10 && p.y === 0);
health = 1;
p.y = -10;
advance(50);
check(mode === "lost");
start();
check(level === 0 && health === 12 && mode === "play");
// Danger is drawn exactly where it triggers, never on a safe recovery deck.
for (const n of [0, 1, 2, 4, 5, 13]) {
  load(n);
  health = 12;
  const cellar = n === 0 || n === 13;
  const pool = world.getObjectByName(cellar ? "Wine cellar floor" : "Lethal floor");
  const matrix = new T.Matrix4();
  pool.children[0].getMatrixAt(0, matrix);
  check(matrix.elements[13] === Math.fround(pitY));
  check(cellar ? pitY === cellarY : pitY < cellarY &&
    landings.every((q) => q.y > pitY));
  check(pool.children.length <= 2 && (pool.children[1]?.count || 0) <= 9);
  p.set(0, pitY - 0.01, checkpoint.z);
  step(0.01);
  check(sinking > 0 && p.y === pitY);
  advance(50);
  check(health === (cellar ? 12 : 10) && p.y === checkpoint.y);
  health = 12;
}
// VII never hits an invisible floor. Both checkpoint recovery and defeat
// wait for the same uninterrupted, non-impact descent.
for (const hp of [12, 2]) {
  load(7);
  const ledge = platforms.find(q => q.needleIndex === 12);
  checkpoint = ledge;
  health = hp;
  check(!world.getObjectByName("Lethal floor"));
  p.set(ledge.x + 3, pitY - 0.02, ledge.z);
  const rings = waves.length, particles = splats.length;
  step(0.01);
  const y = p.y;
  check(sinking === voidDrop && !floor && !shadow.visible && p.y < pitY);
  action("jump");
  action("dash");
  advance(85);
  check(sinking > 0 && p.y < y - 10 && fallFade > 0 && fallFade < 1 &&
    health === hp && waves.length <= rings && splats.length <= particles);
  advance(85);
  check(!sinking && health === hp - 2);
  if (hp > 2) {
    check(floor === ledge && p.y === ledge.y && mode === "play");
    advance(38);
    check(fallFade === 0);
  } else {
    check(mode === "lost" && fallFade === 1 && p.y < y - 30);
    start();
    check(level === 0 && fallFade === 0 && mode === "play");
  }
}
check(pitDepth(7) < pitDepth(2) && pitDepth(2) < pitDepth(4) &&
  pitDepth(4) < pitDepth(5) && pitDepth(5) < pitDepth(0));
load(0);
console.log("Replay, dash, pause and varied pit depths passed");
// Character, inventory and clock regressions outside the uninterrupted route.
p.set(-tastingX, 0, tastingZ);
step(0.01);
check(pour === 1);
load(1);
check(mult() === 2);
load(4);
check(mult() === 1);
menu("pause");
$("retry").onclick();
check(!pour && level === 0);
p.set(tastingX, 0, tastingZ);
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
// The larger hub remains level and both optional witnesses are reachable.
{
  load(0);
  check(checkpoint.w === 24 && checkpoint.d === 14);
  check(inside(checkpoint, -11, 5) && inside(checkpoint, 11, 5));
  check(!solidAt(0, -4) && !solidAt(0, 4));
  // The hall, threshold and door must never share a coplanar top.
  const decks = platforms.filter((q) => q.y === 0);
  for (const [i, a] of decks.entries())
    for (const b of decks.slice(i + 1))
      check(abs(a.x - b.x) >= (a.w + b.w) / 2 || abs(a.z - b.z) >= (a.d + b.d) / 2);

  for (const name of ["Brother Flint", "Sister Sable", "Barkeep"]) {
    const spot = places.find((q) => q.words.startsWith(name));
    check(spot && !solidAt(spot.x, spot.z));
    p.set(spot.x, spot.y, spot.z);
    remember(0.01);
    check(spot.seen && $("memory").textContent.startsWith(name));
  }
  load(0);
  pet = 0;
  joyX = joyZ = 0;
  const before = goldCount;
  for (const c of tavernCats) {
    const body = world.getObjectByName(c.name);
    check(body.scale.x >= 2.8 && solidAt(body.position.x, body.position.z));
    p.set(body.position.x - c.side * 1.5, 0, body.position.z);
    check(!solidAt(p.x, p.z));
    step(0.01);
    check($("memory").textContent.startsWith(c.name));
    step(0.01);
  }
  check(goldCount === before + 50 && pet === 3);
}

// Isolated mechanics. Fixtures below are independent of the continuous run.
joyZ = joyX = 0;
held = false;
load(1);
let seal = blocks.find((b) => b.seal);
p.set(seal.x, seal.a.position.y, seal.z + 3);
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
zed = fixture("z");
zed.a.position.z = 0.61;
attackQueue = 0.17;
advance(21);
check(zed.hp === 9);
zed = fixture("z");
advance(100, () => zed.wind > 0);
check(zed.wind > 0);
p.x = 0.92;
advance(60);
check(health === 12);
zed = fixture("z");
advance(100, () => zed.lunge > 0);
action("dash");
advance(5);
check(health === 12 && riposte > 0 && dc <= 0);
zed = fixture("z");
joyX = 1;
action("dash");
check(dx > 21 && dz === 0);
joyX = 0;
zed = fixture("z");
p.y = 0.79;
vy = -1;
jumps = 2;
floor = null;
attackQueue = 0.17;
advance(18);
check(jumps === 1 && vy > 0 && zed.hp === 6);
zed = fixture("z");
held = true;
advance(95);
held = false;
check(rush > 0 && streak >= 3);
archer = fixture("s");
archer.a.position.z = -5;
advance(180, () => missiles.length > 0);
advance(90, () => gap(missiles[0].a.position) < 1.12);
attackQueue = 0.17;
advance(44);
check(!enemies.includes(archer) && !echoes.length);
console.log(
  "Close rear miss, sidestep, dodge, dash turn, air rebound, rush and bolt return passed",
);
for (let running of [false, true]) {
  for (let n = 1; n <= 11; n++) {
    relics = Math.floor((n - 1) / 3);
    load(n);
    let pad = platforms.find((q) => q.bell);
    check(pad);
    let prize = loot.find((l) => l.lift && l.kind === "diamond");
    if (running) {
      boost = 1;
      vz = -10.5;
    }
    floor = pad;
    p.set(pad.x, pad.y, pad.z);
    joyZ = -1;
    action("jump");
    step(0.01);
    check(vy > 14);
    advance(140, () => !!floor);
    check(floor && !loot.includes(prize));
    joyZ = 0;
  }
}
console.log("Bell jumps from rest and at sprint speed passed");
load(1);
let keg = casks[0];
p.set(keg.position.x, keg.position.y, keg.position.z + 2);
let prior = goldCount;
attackQueue = 0.17;
dc = 1;
advance(24);
check(!casks.includes(keg) && goldCount === prior + 35 && dc <= 0);
for (let depth of [2, 5]) {
  load(depth);
  let vent = vents[0];
  check(vent);
  floor = vent.q;
  p.set(floor.x, floor.y, floor.z);
  immune = 0;
  health = 12;
  time = 32.8 + 2.55 - abs(floor.z) * 0.18;
  cycleVents();
  check(health === (depth === 2 ? 11 : 10));
}
console.log("Cask rewards, poison vents and furnace vents passed");
// Regression for repeated corrections between internal faces in the Ossuary.
load(1);
p.set(-6.8, 0, -19.4);
check(solidAt(p.x, p.z));
pushOut();
check(!solidAt(p.x, p.z) && platforms.some((q) => inside(q, p.x, p.z)));
let free = p.clone();
pushOut();
check(p.equals(free));
for (let n = 1; n <= 12; n++) {
  load(n);
  for (const w of blocks) {
    p.set(w.x, 0, w.z);
    pushOut();
    check(!solidAt(p.x, p.z));
    for (let axis of ["x", "z"])
      for (let sign of [-1, 1]) {
        const side = axis === "x" ? "z" : "x";
        p.set(w.x, 0, w.z);
        p[axis] += sign * (tile / 2 + 0.64);
        if (solidAt(p.x, p.z)) continue;
        const from = p[axis];
        moveAlong(axis, -sign * 8);
        check(
          !solidAt(p.x, p.z) && Math.abs(p[axis] - w[axis]) >= tile / 2 + 0.32,
        );
        moveAlong(side, 0.45);
        check(!solidAt(p.x, p.z) && Math.abs(p[side] - w[side]) > 0.44);
        moveAlong(axis, sign * 0.5);
        check(
          !solidAt(p.x, p.z) &&
            Math.abs(p[axis] - w[axis]) > Math.abs(from - w[axis]),
        );
      }
  }
}
console.log(
  "Wall seam recovery, sweep, slide and release passed on all depths",
);
load(1);
const pocket = goldCount,
  hpBefore = health;
p.set(-6.8, 0, -19.4);
menu("pause");
$("recover").onclick();
check(
  mode === "play" &&
    floor === checkpoint &&
    health === hpBefore &&
    pocket === goldCount &&
    !solidAt(p.x, p.z),
);
console.log("Checkpoint recovery kept loot and health");
menu("pause");
$("retry").onclick();
check(tabs === 0);
go({ x: 4.76, y: 0, z: 0.24 }, 0);
check(whisper > 0 && $("memory").textContent.includes("chairs") && !pour);
for (const n of [1, 2, 3]) {
  load(n);
  let cup = loot.find((l) => l.kind === "tab"),
    before = goldCount;
  check(cup);
  let path = pathTo(p, cup.q);
  held = true;
  for (const q of path) go(q, n);
  advance(15);
  held = false;
  console.log("Cup", n, tabs, health, p.toArray(), cup.q.x, cup.q.z);
  check(!loot.includes(cup) && goldCount >= before + 150 && countTabs() === n);
  respawn();
  check(countTabs() === n && !loot.some((l) => l.kind === "tab"));
}
load(13);
display();
check(tabs === 7);
let beforeEnd = goldCount;
joyZ = -1;
advance(180);
check(mode === "won" && goldCount === beforeEnd + 6000);
start();
check(tabs === 0 && level === 0);
console.log(
  "Optional routes, tankard rewards, homecoming and fresh run passed",
);
go({ x: -6.4, y: 0, z: 0.18, w: 2, d: 2 }, 0);
const westKegPier = fixtures.find((q) => q.pier && q.x < 0 && q.z > 0);
check(westKegPier);
go(westKegPier, 0);
check(floor === westKegPier);
for (const x of [-6.65, -5.85]) {
  const landing = platforms.find((q) => q.x === x);
  go(landing, 0);
  check(floor === landing);
}
console.log("West gallery via the kegs passed");
{
  const loft = platforms.find((q) => q.hubRoom === "Ledger Loft");
  check(plotReachable(loft));
  go(loft, 0);
  check(floor === loft && $("memory").textContent.includes("fresh mortar"));
  const watch = platforms.filter((q) => q.hubRoom?.startsWith("Watch stair") || q.hubRoom === "The Night Watch");
  check(watch.length === 3 && plotReachable(watch.at(-1)));
  for (const q of watch) go(q, 0);
  check(floor === watch.at(-1) && $("memory").textContent.includes("who come back"));
  load(0);
  go({ x: 0, y: 0, z: 3.08 }, 0);
  go({ x: 10.74, y: 0, z: 2.92 }, 0);
  const stair = platforms.filter((q) => q.hubRoom?.startsWith("Cooper’s stair"));
  const cellar = platforms.find((q) => q.hubRoom === "Cooper’s Wake");
  check(stair.length === 2 && plotReachable(cellar));
  for (const q of [...stair, cellar]) go(q, 0);
  check(floor === cellar && $("memory").textContent.includes("untimed replays"));
  for (const q of stair.slice().reverse()) go(q, 0);
  go({ x: 10.74, y: 0, z: 2.92 }, 0);
  check(floor === checkpoint && mode === "play");
}
function plotReachable(room) {
  return room && pathTo(p, room);
}
console.log("Ledger Loft and Cooper’s Wake are reachable and the cellar has a walk-back route");
let decks = 0,
  ledges = 0;
for (let n = 1; n <= 11; n++) {
  load(n);
  const pad = platforms.find((q) => q.bell);
  const wing = loot.find((l) => l.kind === "wing");
  floor = pad;
  p.set(pad.x, pad.y, pad.z);
  joyZ = -1;
  action("jump");
  step(0.01);
  advance(145, () => !!floor);
  joyZ = 0;
  console.log("loft", n, !!floor?.loft, p.toArray(), !loot.includes(wing));
  check(!loot.includes(wing));
  if (lofts.length) {
    check(floor === lofts[0]);
    held = true;
    for (const perch of lofts.slice(1)) {
      go(perch, n);
      check(floor === perch);
    }
    held = false;
    ledges += lofts.length;
  }
  for (const net of nets) {
    respawn();
    p.set(net.x, net.y + 2.7, net.z);
    floor = null;
    vy = -3;
    const oldHP = health;
    advance(80, () => !!floor);
    check(floor === net && health === oldHP && !solidAt(p.x, p.z));
    action("jump");
    step(0.01);
    check(vy > 16);
    advance(70);
    check(p.y > net.y + 5);
    decks++;
  }
}
console.log("Tested recovery decks and upper landings", decks, ledges);
load(1);
let lip = platforms.find((q) => q.ch === "s");
p.set(lip.x - 0.5, lip.y - 0.39, lip.z + lip.d / 2 + 0.129);
floor = null;
vy = -6;
jumps = 2;
joyZ = -1;
step(0.01);
check(vy > 5 && caughtLip);
advance(50, () => !!floor);
check(floor === lip && !caughtLip);
joyZ = 0;
console.log("Late catch on an elevated firing gallery passed");
load(1);
let low = platforms.find((q) => q.x === -4.4 && abs(q.z + 10.6) < 0.01);
floor = platforms.find((q) => q.x === low.x && abs(q.z + 15) < 0.01);
p.set(floor.x, floor.y, floor.z);
const climber = spawnFoe(low, "z", false, low.x, low.z - 1.8);
climber.cd = 0;
foeStep(climber, 0.01);
check(climber.hop);
for (let i = 0; i < 45; i++) foeStep(climber, 0.01);
check(
  !climber.hop &&
    climber.q === floor &&
    climber.a.position.y === floor.y &&
    climber.cd > 0,
);
load(3);
const feather = loot.find((l) => l.kind === "wing");
floor = null;
jumps = 2;
dc = 1.5;
p.set(feather.a.position.x, feather.q.y + 0.59, feather.a.position.z);
step(0.01);
check(!loot.includes(feather) && jumps === 1 && dc <= 0);
action("jump");
step(0.01);
check(vy > 8);
console.log("Terrace pursuit and airborne wing recharge passed");
// Sweep an adjacent approach, land on each pier, and verify a stationary
// player stays there. The cap must be both a floor and clear at foot height.
let summits = 0;
for (let n = 0; n <= 13; n++) {
  load(n);
  if (n && n !== 13)
    check(
      contours[n].length === plans[n].length &&
        contours[n].every(
          (r, i) => r.length === plans[n][i].length && /^[0-9a-f]+$/.test(r),
        ),
    );
  for (let cap of landings.filter((q) => q.pier || q.type === "pier")) {
    const approach = [...platforms, ...fixtures.filter((f) => f.pier)]
      .filter(
        (q) =>
          q !== cap &&
          q.type !== "move" &&
          q.ch !== "/" &&
          q.y <= cap.y &&
          cap.y - q.y <= 2.65 &&
          gapAt(q, cap) < 6.25,
      )
      .sort((a, b) => gapAt(a, cap) - gapAt(b, cap));
    const takeoffs = approach.map((q) => [q, q.x, q.z]);
    // The Tavern is now one continuous floor. Its centre isn't a useful
    // takeoff for a pier on the far edge; try points beside that pier.
    if (n === 0 || n === 13)
      for (const [dx, dz] of [[0, -2.6], [0, 2.6], [-2.6, 0], [2.6, 0]]) {
        const x = cap.x + dx, z = cap.z + dz;
        if (cap.y <= 2.65 && inside(checkpoint, x, z, -0.3))
          takeoffs.push([checkpoint, x, z]);
      }
    let landed = false;
    for (const [src, x, z] of takeoffs) {
      respawn();
      floor = src;
      p.set(x, src.y, z);
      if (solidAt(x, z)) continue;
      immune = 5;
      go(cap, n);
      advance(8);
      if (floor === cap && !solidAt(p.x, p.z) && abs(p.y - cap.y) < 0.001) {
        landed = true;
        break;
      }
    }
    if (!landed)
      console.log("missed cap", n, cap.x, cap.y, cap.z, approach.length);
    check(landed);
    summits++;
  }
}
console.log("Column approaches and stable landings", summits);
// Project head and feet through the real camera across a bell jump, a dash
// and a direction reversal. No viewport change may alter the control axes.
for (const [width, height] of [
  [390, 844],
  [844, 390],
  [768, 1024],
  [1366, 768],
]) {
  innerWidth = width;
  innerHeight = height;
  resize();
  load(3);
  floor = platforms.find((q) => q.bell);
  p.set(floor.x, floor.y, floor.z);
  resetView();
  joyZ = -1;
  action("jump");
  let fov;
  for (let k = 0; k < 170; k++) {
    if (k === 75) action("dash");
    if (k === 106) joyZ = 1;
    step(0.01);
    if (k % 4) continue;
    display();
    camera.updateMatrixWorld();
    if (!k) fov = camera.fov;
    check(camera.fov === fov);
    for (let h of [0, 2.1]) {
      const screen = p.clone();
      screen.y += h;
      screen.project(camera);
      if (Math.abs(screen.x) > 0.8 || Math.abs(screen.y) > 0.82)
        console.log(width, height, k, screen.toArray());
      check(Math.abs(screen.x) < 0.8 && Math.abs(screen.y) < 0.82);
    }
  }
  joyZ = 0;
}
console.log("Phone, tablet and desktop framing passed");
// Take a genuine missed jump at the first new span in each district.
for (const [n, k] of [
  [1, 0],
  [4, 1],
  [7, 3],
  [11, 1],
]) {
  load(n);
  health = 12;
  const bank = n===11 ? rootSwamp.split : platforms.find((q) => q.bank && q.x === 0);
  check(bank.save && pitKind === k);
  floor = bank;
  p.set(0, bank.y, bank.z);
  step(0.01);
  check(checkpoint === bank);
  const pos = bank.z - (n===11 ? bank.d*.5 + 2.4 : tile);
  check(!landings.some((q) => inside(q, 0, pos, 0.08)));
  floor = null;
  p.z = pos;
  vy = -3;
  advance(125, () => sinking > 0);
  check(sinking > 0 && health === 12 && !shadow.visible);
  advance(n === 7 ? 165 : 55, () => !sinking);
  check(!sinking && floor === bank && health === 10);
  check(n===11 ? harborTeeth.length===4 : enemies.some((e) => e.kind === "s" && e.q.crossing));
}
load(0);
let cellarHP = health;
p.set(6, -4, 5);
advance(50);
check(health === cellarHP && floor === checkpoint);
console.log(
  "Five bridge hazards, room checkpoints and safe cellar rescue passed",
);
// Exercise the Minotaur in isolation now that the Engine has its own keeper.
load(8);
health = 12;
const bull=haunt(goal,true,true);
check(bull.hp === 34 && bull.coins === 50 && bull.ward);
floor = goal;
p.set(goal.x,goal.y,goal.z+4);
advance(46);
check(bull.state === "lower" && bull.mark);
const heading = bull.ax;
p.x = goal.x+3.5;
advance(55);
check(bull.state === "charge" && !bull.mark && bull.ax === heading);
advance(90, () => bull.state === "stunned");
check(bull.state === "stunned" && bull.timer === 1.5 && health === 12);
p.copy(bull.a.position);
p.z -= 1.1;
contact({ hit: new Set(), radial: true }, p, bull.a.position);
check(bull.hp === 28);
console.log("Minotaur charge lock, dodge, wall stun and double damage passed");
load(10);
const spectre = enemies.find((e) => e.beast === "ash");
check(spectre.hp === 15 && spectre.coins === 29);
p.set(0, 0, 0);
floor = platforms[0];
spectre.a.position.set(0, 0, -5);
spectre.cd = 0;
duelStep(spectre, 0.01);
check(
  spectre.state === "forming" &&
    spectre.timer === 0.3 &&
    abs(spectre.a.position.x) > 2,
);
for (let i = 0; i < 32; i++) duelStep(spectre, 0.01);
check(spectre.state === "hunt" && spectre.a.scale.x === 1 && spectre.cd > 1.8);
console.log("Ash Wraith flank and materialization passed");

function gateDash(n, side, y) {
  load(n);
  joyX = 0;
  joyZ = -1;
  floor = y ? null : goal;
  p.copy(door.position);
  p.z += 2.43;
  p.x = side;
  p.y = y;
  action("dash");
  advance(15, () => level !== n);
  joyZ = 0;
}
gateDash(0, 0, 1.94);
check(level === 1);
gateDash(0, 0, 0);
check(level === 1);
gateDash(0, 2.21, 1.35);
check(level === 0);
gateDash(0, 0, 5.3);
check(level === 0);
gateDash(3, 0, 1.94);
check(level === 3 && locked());
gateDash(2, 0, 1.94);
check(level === 2 && locked());
gateDash(1, 0, 1.94);
check(level === 1 && locked());
load(1);
wardens = 0;
enemies = [];
loot = [];
floor = null;
p.copy(door.position);
p.z += 2.44;
p.y = 2.1;
joyZ = -1;
action("dash");
advance(15, () => level === 2);
joyZ = 0;
check(level === 2);
console.log(
  "Air and ground portal dashes, misses, boss, key and ward locks passed",
);
for (let n = 1; n <= 12; n++) {
  load(n);
  check(!lantern);
  const l = loot.find((l) => l.kind === "lantern");
  p.set(l.a.position.x, l.q.y, l.a.position.z);
  floor = l.q;
  // Measure on the same spot: the harbor's fog deliberately varies by zone.
  display();
  const unlit = [torch.distance, torch.intensity, scene.fog.density];
  advance(2);
  display();
  check(lantern && beltLight.visible && torch.distance > unlit[0] &&
    torch.distance <= 10 && torch.intensity > unlit[1] &&
    scene.fog.density === unlit[2] && scene.fog.density >= (n===11 ? .065 : .085));
  if (annexes[n]) {
    const rooms = platforms.filter((q) => q.annex);
    check(
      rooms.filter((q) => q.save).length === (n === 7 ? 5 : 2) &&
        Math.max(...rooms.map((q) => q.y)) >= (n === 7 ? 53 : 2),
    );
  }
  if ([3, 6, 9].includes(n)) check(goal.w * goal.d > 300);
}
respawn();
action("jump");
step(0.01);
action("dash");
advance(17);
check(dc > 0);
action("jump");
step(0.01);
check(rekindled && dc <= 0);
action("dash");
step(0.01);
check(dash > 0);
load(0);
display();
check(!lantern && torch.distance < 8 && !beltLight.visible);
console.log("All lanterns, dash recharge, annexes and arenas passed");
for (const [kind, cost] of [
  ["reaper", 2],
  ["guard", 3],
]) {
  const rival = fixture(kind);
  rival.cd = 0;
  step(0.01);
  check(rival.warn && rival.wind > 0);
  display();
  advance(90);
  check(health === 12 - cost && rival.recovery > 0);
  const miss = fixture(kind);
  miss.cd = 0;
  step(0.01);
  p.x = 3.55;
  advance(90);
  check(health === 12);
}
const sentryTest = fixture("guard");
function straightHit(e, extra = {}) {
  const b = e.a.position, aim = Math.atan2(b.x - p.x, b.z - p.z);
  contact({ hit: new Set(), aim, ...extra },
    new T.Vector3(p.x, p.y + 1, p.z), new T.Vector3(b.x, b.y + 1, b.z));
}
const hp = sentryTest.hp;
for (const extra of [{}, { heavy: true }, { burst: true, hammer: true },
  { special: true, radial: true }, { reflected: sentryTest }, { counter: true }]) {
  sentryTest.wind = 0.3;
  sentryTest.lunge = 0.1;
  sentryTest.recovery = 0.2;
  straightHit(sentryTest, extra);
  check(sentryTest.hp === hp && !sentryTest.recoil && sentryTest.freeze === 0 &&
    sentryTest.wind === 0.3 && sentryTest.lunge === 0.1 && sentryTest.recovery === 0.2);
}
display();
check(sentryTest.shieldCue.visible && sentryTest.shield.position.z > 0.5);
p.set(1.25, 0, sentryTest.a.position.z);
straightHit(sentryTest, { hammer: true });
check(sentryTest.hp === hp);
p.set(0, 0, sentryTest.a.position.z - 1.4);
straightHit(sentryTest);
check(sentryTest.hp === hp - 3 && sentryTest.recovery > 0 && sentryTest.recoil.speed >= 6);
const turningSentry = fixture("guard");
p.set(0, 0, -4.5);
foeStep(turningSentry, 0.1);
check(abs(turningSentry.a.rotation.y) > 0.12 && abs(turningSentry.a.rotation.y) < 0.15);
check(turningSentry.a.position.z === -2);
turningSentry.a.rotation.y = 0;
p.set(0, 0, 3.2);
foeStep(turningSentry, 0.1);
check(turningSentry.a.position.z > -1.56 && turningSentry.a.position.z < -1.52);
console.log("Melee skeleton attacks, fast march, slow turn and rear-only shield passed");
{
  load(6);
  const a = enemies.find(e => e.boss === 2), b = a.a.position;
  floor = goal;
  a.a.rotation.y = 0;
  p.set(b.x, b.y, b.z + 2.3);
  const before = a.hp;
  straightHit(a, { hammer:true, heavy:true, radial:true });
  check(a.hp === before && !a.recoil && a.shieldUntil > time);
  a.timer = 0;
  ashStep(a, 0.01);
  check(a.ash === "windup" && a.mark.userData.wind === "lane");
  const yaw = a.a.rotation.y;
  p.z = b.z - 1.8;
  straightHit(a);
  check(a.hp < before && a.ash === "windup");
  const hp = health;
  a.timer = 0;
  ashStep(a, 0.01);
  check(health === hp && a.a.rotation.y === yaw && a.ash === "recover" &&
    bossWakes.at(-1)?.a.userData.wind === "lane");
  p.set(b.x + 0.1, b.y, b.z + 2.2);
  a.ash = "pursuit";
  a.count = 2;
  a.timer = 0;
  ashStep(a, 0.01);
  check(a.ash === "windup" && a.mark.userData.wind === "sweep");
  health = 12;
  immune = dash = 0;
  a.timer = 0;
  ashStep(a, 0.01);
  check(health === 9 && bossWakes.at(-1).profile === "sweep");
}
console.log("Ash's shield, punish window, locked spear lane and sweep passed");
// Exercise the original three-beat glaive before the permanent upgrade.
const learnedBlade=awakened;
awakened=false;
load(1);
const poleItem = loot.find((l) => l.kind === "glaive");
p.copy(poleItem.a.position);
p.y = 0;
advance(2);
check(glaive && pole.visible && !hero.blade.visible);
const farTarget = fixture("z");
farTarget.a.position.z = -3.7;
farTarget.freeze = 5;
attackQueue = 0.17;
advance(18);
check(pending.glaive && pending.thrust && farTarget.hp === 5);
advance(20);
attackQueue = 0.17;
step(0.01);
check(pending.glaive && !pending.thrust);
advance(39);
attackQueue = 0.17;
step(0.01);
check(pending.spin && pending.finisher);
awakened=learnedBlade;
menu("pause");
$("retry").onclick();
check(!glaive && !pole.visible);
console.log("Glaive pickup, long thrust, sweep, spin and restart passed");
for (let n of Object.keys(runs).filter(n=>+n!==11)) {
  load(+n);
  const road = platforms.filter((q) => q.runway);
  check(
    road.filter((q) => q.save).length === 2 &&
      enemies.some((e) => e.kind === "s" && e.q.runway),
  );
  const bank = road.find((q) => q.save);
  p.set(bank.x, bank.y, bank.z);
  floor = bank;
  health = 12;
  advance(2);
  check(checkpoint === bank);
  p.z -= tile * 2;
  floor = null;
  p.y = -3.5;
  vy = -10;
  advance(100, () => sinking > 0);
  check(sinking > 0 && p.y === pitY);
  advance(55);
  check(health === 10 && floor === bank);
}
console.log("Archer runs, drops and checkpoint returns passed");
// Confirm a single visible cap across each Vault pier. Compare the rendered
// instance transforms, including the scale applied to the pier parent.
load(2);
world.updateMatrixWorld(true);
for (const q of platforms.filter((q) => q.type === "pier")) {
  let tops = [];
  q.a.traverse((o) => {
    if (!o.isInstancedMesh || o.geometry !== cube) return;
    for (let i = 0; i < o.count; i++) {
      let m = new T.Matrix4();
      o.getMatrixAt(i, m);
      m.premultiply(o.matrixWorld);
      const e = m.elements;
      if (abs(e[0]) > 4 && abs(e[10]) > 4) tops.push(e[13] + abs(e[5]) / 2);
    }
  });
  tops.sort((a, b) => b - a);
  check(abs(tops[0] - q.y) < 0.001 && tops[0] - tops[1] > 0.02);
}
console.log("Vault pier caps are separated from the masonry");

for (let n = 1; n <= 12; n++) {
  load(n);
  const nearby = enemies.filter((e) => !e.q.loft && e.a.position.z >= checkpoint.z - 20);
  check(nearby.length <= 1);
}
load(1);
notice = 0;
display();
check(
  enemies.find((e) => e.ward)?.seal &&
    !$("warden").hidden &&
    $("wardTitle").textContent.includes("Grave Warden"),
);
console.log("Open approaches and warden tracking OK");
for (const n of [7]) {
  load(n);
  const giant = enemies.find((e) => e.porter);
  check(giant && plates.length >= 3);
  const plate = plates[0],
    q = plate.q;
  p.set(q.x, q.y, q.z);
  floor = q;
  immune = dash = 0;
  health = 12;
  springPlates(0.1);
  check(plate.lamp.visible && health === 12);
  springPlates(0.36);
  check(health === 11 && plate.rack.scale.y > 1);
  p.y += 1.3;
  immune = 0;
  springPlates(0.1);
  check(health === 11);
  floor = null;
  p.z += 7;
  springPlates(2);
  springPlates(0.01);
  giant.a.position.set(q.x, q.y, q.z);
  giant.q = q;
  springPlates(0.01);
  springPlates(0.46);
  check(giant.freeze > 1 && giant.exposed > 2);
  giant.freeze = giant.cd = giant.exposed = 0;
  const b = giant.a.position;
  p.copy(b);
  p.z += 3;
  porterStep(giant, 0.01, b, 3, true);
  check(giant.wind > 1 && giant.mark.visible);
  porterStep(giant, 1.14, b, 3, true);
  check(giant.wave > 0);
  if (n !== 7) p.y += 1.2;
  porterStep(giant, 0.375, b, 3, true);
  check(health === (n === 7 ? 9 : 11));
  porterStep(giant, 0.4, b, 3, true);
  check(!giant.mark.visible && giant.exposed > 1);
}
console.log("Plate warning, spike damage, porter stun, wave and jump passed");
function measureScore(id, hpRatio, speed = 0, salt = 2, surge = false) {
  const duel = Math.max(0, id - 12),
    s = { duel, salt, index: 0, at: 0, surge },
    voices = new Set(),
    events = [];
  const N = movements[id].n;
  check(strains[id].every((part) => part.length === N));
  check(
    [movements[id].cantus, movements[id].reply, movements[id].ostinato].every(
      (part) => part.length === N,
    ),
  );
  for (let i = 0; i < 16 * N; i++) {
    scoreTick(
      s,
      duel ? duel * 3 : id,
      speed,
      hpRatio,
      (_, at, k, rate, gain, dur) => {
        check(
          Number.isFinite(rate) &&
            rate > 0 &&
            gain > 0 &&
            dur > 0 &&
            Number.isFinite(at) &&
            k >= 0 &&
            k < lengths.length,
        );
        voices.add(k);
        events.push([i, k, rate]);
      },
    );
  }
  if(id===7){
    check(voices.size===2 && voices.has(0) && voices.has(1));
    check(events.length/(16*N)<3);
  } else if(id===12){
    check(voices.has(4) && voices.has(9) && voices.has(11) &&
      !voices.has(10) && voices.has(13)===surge);
  } else if (id === 9 || id === 15) {
    check(voices.size === 2 && voices.has(8) && voices.has(9));
    check(events.filter(([, slot]) => slot === 9).length >
      events.filter(([, slot]) => slot === 8).length);
  } else check(
    voices.has(0) &&
      voices.has(4) &&
      voices.has(10) &&
      voices.has(17) &&
      voices.has(14) === !!duel &&
      voices.has(22) === (![3, 7].includes(id) || surge),
  );
  return { duration: s.at, pattern: JSON.stringify(events) };
}
const scores = new Set();
for (let id = 1; id <= 15; id++) {
  const { duration, pattern } = measureScore(id, 1);
  scores.add(pattern);
  check(pattern !== measureScore(id, 1, 0, 391).pattern);
  if(id===7){
    const moving=measureScore(id, .25, 1, 2, true);
    check(moving.duration===duration && moving.pattern===pattern);
  } else if (id <= 12) {
    check(measureScore(id, 1, 1).duration < duration);
    check(pattern !== measureScore(id, 1, 0, 2, true).pattern);
  } else check(measureScore(id, 0.3).duration < duration);
}
check(scores.size === 15);
console.log(
  "15 movements, instrumentation, procedural variation, combat and tempo passed",
);
check(offsets.at(-1) === 48);
{
  const cove = harborSurfMix(0, 0, 0), cave = harborSurfMix(0, 6.18, 114.5),
    cliff = harborSurfMix(0, 22, -142), edge = harborSurfMix(10, 0, -8);
  check(cave[0] < cliff[0] && cliff[0] < cove[0] && edge[0] > cove[0] &&
    cave[1] < cliff[1] && cliff[1] < cove[1]);
  const surf = new Float32Array(surfRate * surfLength);
  printHarborSurf(surf);
  const energy = (start, end) => {
    let ms = 0;
    for (let i = start * surfRate; i < end * surfRate; i++) ms += surf[i] ** 2;
    return ms / ((end - start) * surfRate);
  };
  check(surf[0] === 0 && abs(surf.at(-1)) < .0001 &&
    energy(2, 3) > 20 * energy(4, 5) && energy(14, 15) > 20 * energy(16, 17) &&
    energy(7, 8) > energy(14, 15));
}
console.log("Unequal sea breakers and muffled cave-to-coast surge passed");
let peakVoices = 0;
for (let id = 1; id <= 15; id++)
  for (const hp of [1, 0.2]) {
    const state = {
      duel: Math.max(0, id - 12),
      index: 0,
      salt: 139,
      at: 0,
      threat: true,
      surge: true,
    };
    let ends = [];
    for (let j = 0; j < movements[id].n * 32; j++) {
      const tick = state.at;
      scoreTick(state, id, 1, hp, (_, at, k, rate, gain, dur) => {
        ends = ends.filter((x) => x > tick);
        ends.push(at + min(dur, (lengths[k] - 0.018) / rate) + 0.004);
        peakVoices = max(peakVoices, ends.length);
      });
    }
  }
check(peakVoices <= 36);
console.log("Full combat orchestration peak", peakVoices);
start();
for (const n of [5, 8]) {
  load(n);
  health = 12;
  held = true;
  relics = 1;
  const tiles = platforms.filter((q) => q.kiln),
    entry = tiles[0],
    last = tiles.at(-1);
  check(
    tiles.filter((q) => q.save).length === 3 &&
      tiles.some((q) => q.furnaceVent) &&
      pitKind === 2,
  );
  checkpoint = entry;
  respawn();
  const way = pathTo(p, last);
  check(way.some((q, i) => i > 0 && gapAt(way[i - 1], q) > tile * 1.49));
  for (const q of way) n===8 ? millJump(q) : go(q,n);
  check(
    !crucible.fell && crucible.paid && time - crucible.start <= crucible.limit,
  );
  const reward = goldCount;
  plunder(0.01);
  check(reward === goldCount);
  console.log(
    "Kiln",
    n,
    (time - crucible.start).toFixed(2),
    "/",
    crucible.limit,
  );
}
held = false;
load(1);
health = 7;
pour = 0;
const case17 = chests[0];
p.copy(case17.a.position);
const purse17 = goldCount;
plunder(0.1);
plunder(0.4);
plunder(0.1);
check(case17.open === 1 && goldCount === purse17 + 175 && health === 8);
const wood17 = casks.find((a) => a.userData.crate);
p.copy(wood17.position);
p.z += 1;
slam({ y: p.y });
check(!casks.includes(wood17) && goldCount === purse17 + 210);
load(2);
const bug17 = enemies.find((e) => e.tick);
p.copy(bug17.a.position);
p.z += 2.5;
bug17.cd = 0;
duelStep(bug17, 0.01);
check(bug17.wind > 0);
const vector17 = bug17.ax;
p.x += 1.2;
for (let i = 0; i < 60; i++) duelStep(bug17, 0.01);
check(bug17.dive > 0 && bug17.ax === vector17);
load(4);
const mother17 = enemies.find((e) => e.boss === 4);
check(mother17 && mother17.phase === 1 && mother17.hp === 42 && goal.w === 34 && goal.d===32);
floor = goal;
p.set(0, 0, mother17.a.position.z + 4.5);
health = 12;
immune = dash = dashWindow = riposte = 0;
// Invulnerable while armored in stalk state.
const hpArmored = mother17.hp;
contact({ hit: new Set(), radial: true, dashStrike: true }, p, mother17.a.position);
check(mother17.hp === hpArmored);
const press17=mother17.vat;
check(platforms.filter(q=>q.vintage).length>=20 && goal.z < -200);
for(let i=0;i<320;i++)duelStep(mother17,.01);
check(press17.beat===3 && press17.marks.every(m=>m.visible));
for(let i=0;i<95;i++)duelStep(mother17,.01);
check(!press17.beat && hazards.length>=3);
for(let i=0;i<3;i++){
  const wrong=press17.locks[(i+1)%3].position;
  p.copy(wrong);
  contact({hit:new Set(),radial:true},p,p);
  check(!press17.fall && press17.cut===i);
  p.copy(press17.target);p.y=0;
  contact({hit:new Set()},p,press17.target);
  check(press17.fall>0 && !press17.cue.visible);
  for(let n=0;n<87;n++)duelStep(mother17,.01);
  check(press17.cut===i+1 && !press17.drops[i].visible);
  if(i<2){
    check(press17.wave && mother17.hp===28-14*i);
    p.y=1.5;
    for(let n=0;n<140;n++)duelStep(mother17,.01);
    check(!press17.wave && press17.cue.visible);
  }
}
check(mother17.state==="transform" && !mother17.shell.visible && mother17.swarm.visible &&
  !press17.active && !press17.rig.visible);
p.copy(mother17.a.position);
// Finish 2.1s transformation into Phase 2 (64 HP real bar).
for (let i = 0; i < 220; i++) duelStep(mother17, 0.01);
check(mother17.phase === 2 && mother17.hp === 64 && mother17.total === 64 && !mother17.frenzy);
// Dropping Phase 2 HP to <= 50% triggers Frenzy.
mother17.state = "open";
mother17.windowDmg = 0;
mother17.hp = 33;
contact({ hit: new Set(), radial: true, dashStrike: true }, p, mother17.a.position);
check(mother17.frenzy && mother17.hp < 32);
// Final dash-strike in Phase 2 defeats the Broodmother without adding a boss relic.
const relic17 = relics;
mother17.state = "open";
mother17.hp = 1;
dashWindow = 0.4;
slam(goal);
check(
  !enemies.includes(mother17) &&
    world.userData.reel?.film.id==="sealed" &&
    !loot.some((l) => l.kind === "gift") &&
    relic17 === relics,
);
console.log(
  "Chest, plunge crate, tick dive, two-phase Broodmother (three catches, waves, transform, dash core, frenzy) passed",
);
{
  load(4);
  const queen = enemies.find((e) => e.boss === 4);
  const crates = casks.filter((a) => a.userData.cordialFloor === goal);
  check(crates.length === 12 &&
    casks.filter((a) => a.userData.cordialFloor && a.userData.cordialFloor !== goal).length === 4 &&
    loot.filter((l) => l.reserveAtFull).length === 1);
  floor = goal;
  for (const crate of crates) {
    p.copy(crate.position);
    slam(goal);
    check(!casks.includes(crate));
  }
  check(loot.filter((l) => l.reserveAtFull).length === 13);
  const tonic = loot.find((l) => l.reserveAtFull);
  health = 12;
  hitStop = joyX = joyZ = vx = vz = vy = 0;
  p.set(tonic.a.position.x, goal.y, tonic.a.position.z);
  step(0.01);
  check(loot.includes(tonic));
  health = 8;
  step(0.01);
  check(!loot.includes(tonic) && health === 10);
  // Phase 2 and frenzy still open and snap, with longer punish windows.
  for (const frenzy of [false, true]) {
    const b = queen.a.position;
    p.copy(b);
    health = 12;
    immune = dash = 0;
    queen.phase = 2;
    queen.frenzy = frenzy;
    queen.state = "volley";
    queen.sub = 0;
    queen.timer = 0;
    duelStep(queen, 0.01);
    if (frenzy) {
      check(queen.state === "volley");
      queen.timer = 0;
      duelStep(queen, 0.01);
    }
    check(queen.state === "open" && queen.openDur === (frenzy ? 2.45 : 2.85));
    check(queen.openSignal.visible && queen.coreRing.visible);
    queen.timer = 0;
    duelStep(queen, 0.01);
    check(queen.state === "snap" && !queen.openSignal.visible && queen.snapRing.visible);
    queen.timer = 0;
    duelStep(queen, 0.01);
    check(health === (frenzy ? 10 : 11));
  }
}
console.log("Broodmother recovery crates, reserve pickup, longer openings, and softer snap passed");

// Exercise the visible instance buffer rather than just the local pier template.
{
  load(2);
  const pier = blocks.find((w) => !w.seal);
  function renderedTop() {
    for (const { mesh, slots } of masonry) {
      if (mesh.geometry !== cube) continue;
      for (let i = 0; i < mesh.count; i++) {
        if (slots[i].pier !== pier) continue;
        const m = new T.Matrix4();
        mesh.getMatrixAt(i, m);
        const e = m.elements;
        if (abs(e[0]) > 4 && abs(e[10]) > 4 && e[13] > pier.a.scale.y * 4)
          return e[13] + abs(e[5]) / 2;
      }
    }
  }
  function frameAt(offset) {
    p.set(pier.x, offset ? 0 : pier.y, pier.z - offset);
    resetView();
    display();
    return renderedTop();
  }
  check(abs(frameAt(0) - pier.y) < 0.001);
  const lowered = frameAt(2.4);
  check(lowered > 0 && lowered < pier.y);
  check(frameAt(65) === undefined);
  check(abs(frameAt(0) - pier.y) < 0.001);
  const versions = masonry.map((o) => o.mesh.instanceMatrix.version);
  display();
  check(masonry.every((o, i) => o.mesh.instanceMatrix.version === versions[i]));
  const before = p.clone(),
    clockBefore = run;
  resolution.sample(500);
  check(resolution.scale === 1);
  for (let i = 0; i < 180; i++) resolution.sample(34);
  check(
    drawRatio < nativeRatio &&
      drawRatio ** 2 * innerWidth * innerHeight >= 359999,
  );
  for (let i = 0; i < 4000; i++) resolution.sample(16.6);
  check(drawRatio === nativeRatio && p.equals(before) && run === clockBefore);
  const ids = atlasRows.flatMap((row) => row.slice(1));
  check(ids.length === 56 && ids.every((_, i) => ids.includes(i)));
  check(atlasRows.find((row) => row.slice(1).includes(18))[0] === 32);
  console.log(
    "Pier visibility, cached transforms, texture layout and adaptive resolution passed",
  );
}

// A split during a multi-kill must neither skip the next foe nor damage
// the newly appended minis in the same blow.
{
  const first = fixture("p");
  const second = spawnFoe(floor, "z", false, 1, -1);
  const third = spawnFoe(floor, "p", false, -1, -1);
  first.hp = second.hp = third.hp = 1;
  slam(floor);
  check(
    enemies.length === 4 &&
      enemies.every((e) => e.kind === "mini" && e.hp === 2),
  );
  keys.add("KeyW");
  held = true;
  document.hidden = true;
  document.onvisibilitychange();
  check(mode === "pause" && !keys.size && !held);
  document.hidden = false;
  document.onvisibilitychange();
  check(mode === "pause");
  console.log("Multi-kill, slime offspring and hidden tab pause passed");
}

// Both tiers share X/Z. Run through the lower one, then cross the top.
{
  start();
  load(6);
  const bridge = platforms.find((q) => q.type === "bridge");
  const lower = platforms.find((q) => q.under);
  const east = platforms.reduce((a, b) => (a.x > b.x ? a : b));
  check(
    bridge.y > 3 * 1.22 && east.x > 20 && extent.maxX >= east.x + east.w / 2,
  );
  function stand(q) {
    floor = q;
    p.set(q.x, q.y, q.z);
    vy = vx = vz = 0;
    resetView();
    immune = 10;
  }
  stand(east);
  advance(10);
  check(floor === east && abs(p.x - east.x) < 0.01);
  const neighbor = (dx, dz) =>
    platforms.find(
      (q) =>
        abs(q.x - bridge.x - dx * tile) < 0.01 &&
        abs(q.z - bridge.z - dz * tile) < 0.01,
    );
  stand(neighbor(0, 1));
  check(!solidAt(lower.x, lower.z));
  go(lower, 6);
  check(floor === lower);
  display();
  check(!bridge.a.visible);
  go(neighbor(0, -1), 6);
  check(floor === neighbor(0, -1));
  stand(neighbor(-1, 0));
  go(bridge, 6);
  display();
  check(floor === bridge && bridge.a.visible);
  go(neighbor(1, 0), 6);
  check(floor === neighbor(1, 0));
  console.log("Red Gallery east flank, underpass and bridge passed");
}

// Belfry Spire: preserve original bell/loft/tankard, verify 12-tier (14.64 m) verticality,
// both stacked brass overpasses (under and over), 4 high sky-ferries, twin crowns and assets.
{
  start();
  load(3);
  const bridges = platforms
    .filter((q) => q.type === "bridge")
    .sort((a, b) => a.y - b.y);
  const unders = platforms
    .filter((q) => q.under)
    .sort((a, b) => b.z - a.z);
  const crowns = platforms.filter((q) => q.ch === "$" && q.y > 14.5);
  const highFerries = platforms.filter((q) => q.type === "move" && q.y > 4);
  const wings = loot.filter((l) => l.kind === "wing");
  check(
    bridges.length === 2 &&
      unders.length === 2 &&
      abs(bridges[0].y - 4 * 1.22) < 0.01 &&
      abs(bridges[1].y - 7 * 1.22) < 0.01 &&
      crowns.length === 2 &&
      highFerries.length === 4 &&
      chests.length >= 3 &&
      wings.length >= 3 &&
      wings[0].q.loft &&
      extent.maxY > 14.5 &&
      loot.some((l) => l.kind === "tab"),
  );
  function stand(q) {
    floor = q;
    p.set(q.x, q.y, q.z);
    vy = vx = vz = 0;
    resetView();
    immune = 10;
  }
  const neighbor = (ref, dx, dz, y = ref.y) =>
    platforms.find(
      (q) =>
        abs(q.base - ref.base - dx * tile) < 0.01 &&
        abs(q.z - ref.z - dz * tile) < 0.01 &&
        abs(q.y - y) < 0.01,
    );
  // Walk underneath both stacked bridges along the ground nave.
  for (let i = 0; i < 2; i++) {
    const low = unders[i],
      over = bridges[i];
    stand(neighbor(low, 0, 1, 0));
    check(!solidAt(low.x, low.z));
    go(low, 3);
    check(floor === low);
    display();
    check(!over.a.visible);
  }
  // Cross over both stacked bridges.
  for (const over of bridges) {
    const west = neighbor(over, -1, 0, over.y);
    const east = neighbor(over, 1, 0, over.y);
    stand(east);
    go(over, 3);
    display();
    check(floor === over && over.a.visible);
    go(west, 3);
    check(floor === west);
  }
  // Climb onto both 14.64 m (contour c) Crown Pinnacles.
  for (const crown of crowns) {
    const approach =
      neighbor(crown, 1, 0, 12 * 1.22) ||
      neighbor(crown, 1, 0, 11 * 1.22) ||
      neighbor(crown, 0, 1, 12 * 1.22);
    stand(approach);
    go(crown, 3);
    check(floor === crown && abs(p.y - 12 * 1.22) < 0.01);
  }
  const wrecks=masonry.find(bin=>bin.mesh.geometry===wreckShell);
  check(wrecks?.parts.length===2 && wrecks.mesh.material.userData.pixels &&
    !furnishing.has("barrel_small_stack") && !furnishing.has("box_stacked"));
  console.log("Belfry Spire 12-tier climb, sky-ferries, twin crowns and assets passed");
}

// The stalker is a non-combat presence across the original Belfry and the
// trap palace. Both bolts travel, have a dodge window and stop at solid cover.
{
  start();load(3);
  const h=belfryHall.stalk, e=enemies.find(e=>e.vesper);
  const attack={hit:new Set(),radial:true};
  h.seed=94103;h.spell=0;resetVesperStalk();
  const hover=(q)=>{floor=q;p.set(q.x,q.y,q.z);for(let i=0;i<80;i++)vesperStalkStep(.01);};
  hover(checkpoint);
  const first=h.a.position.clone();
  for(let i=0;i<365;i++)vesperStalkStep(.01);
  check(h.a.visible && h.a.position.distanceTo(first)>.15 && !enemies.some(f=>f.a===h.a));
  contact(attack,p,h.a.position);
  check(e.hp===vesperHealth[0] && e.vesper.state==="idle");
  h.cool=5;hover(belfryHall.rest);
  check(h.a.visible && gap(h.a.position)<12 && first.distanceTo(h.a.position)>30);
  function cast(spell) {
    h.spell=spell;h.cool=0;
    for(let i=0;i<220 && !h.wind;i++)vesperStalkStep(.01);
    check(h.wind>0 && h.shots[spell].mark.visible);
    for(let i=0;i<99 && h.wind;i++)vesperStalkStep(.01);
    check(h.life>0 && h.shots[spell].a.visible && !vesperCurse.time && h.velocity.length()>20);
  }
  const healthBefore=health;
  cast(0);
  for(let i=0;i<125 && h.life;i++)stalkBoltStep(h,.01);
  check(vesperCurse.kind==="slow" && vesperCurse.time===2.85 && health===healthBefore);
  clearVesperCurse();
  cast(1);const px=p.x; p.x+=1.55;
  for(let i=0;i<150 && h.life;i++)stalkBoltStep(h,.01);
  check(!vesperCurse.kind);p.x=px;
  cast(1);dash=.125;
  for(let i=0;i<150 && h.life;i++)stalkBoltStep(h,.01);
  check(!vesperCurse.kind);dash=0;
  cast(1);
  // A barrier across the bolt's midline must protect an unmoving player.
  const a=h.shots[1].a.position;
  const wall=wharfBarrier((a.x+p.x)*.5,(a.z+p.z)*.5,4.4,.48,p.y+5);
  for(let i=0;i<150 && h.life;i++)stalkBoltStep(h,.01);
  check(!vesperCurse.kind && !h.shots[1].a.visible);fixtures.splice(fixtures.indexOf(wall),1);
  cast(1);
  for(let i=0;i<125 && h.life;i++)stalkBoltStep(h,.01);
  check(vesperCurse.kind==="compass" && abs(vesperCurse.turn)===.55 && health===healthBefore);
  clearVesperCurse();
  stalkWaypoint(h,false,true);
  check(h.detour && h.to.z<p.z-17 && abs(h.to.x-p.x)>6);
  for(let i=0;i<320 && !h.returning;i++)vesperStalkStep(.01);
  check(h.returning && !h.wind);
  resetVesperStalk();cast(0);
  const q=belfryHall.stage;
  p.set(0,q.y,q.z+5);floor=q;vesperStalkStep(.01);duelStep(e,.01);
  check(h.done && !h.a.visible && !h.life && !h.wind && !h.shots.some(s=>s.a.visible||s.mark.visible));
  check(!vesperCurse.kind && e.vesper.state==="hex" && e.vesper.hexIntro && e.hp===vesperHealth[0]);
  console.log("Vesper stalk: route coverage, invulnerability, both curses, sidestep, dash, wall and arena handoff passed");
}

// The Bell Thief can be beaten with a normal slash or a reflected bolt,
// and every trap gives a distinct, strictly earlier warning.
{
  start();load(3);
  const e=enemies.find(e=>e.vesper),v=e.vesper,q=e.q;
  check(v.tracks.length===4 && locked() && q===belfryHall.stage && v.state==="idle" &&
    goal===belfryHall.reprise && belfryHall.basin.pads.length===8 && goal.y===-2.70 &&
    solidAt(0,belfryHall.lift.z) && v.doll.spring.geometry===dollCurl);
  floor=q;p.set(0,q.y,q.z+2.55);vx=vz=0;health=12;immune=dash=0;resetView();follow();
  check(v.doll.eyes.length===2 && v.doll.eyes.every(eye=>eye.material.map.image.width===32));
  const lowCam=camera.position.y;
  duelStep(e,.04);
  check(v.state==="hex" && v.hexIntro && v.hex.visible);
  // Even dash invulnerability, jumping and attacking at the opening cannot
  // skip the one introductory transformation.
  action("dash");p.y=2.3;immune=4;
  duelStep(e,v.timer+.012);
  check(v.taughtHex && frogTime===frogSpan && v.state==="entry" && dash===0);
  clearFrog();p.y=q.y;immune=0;
  duelStep(e,v.timer+.01);
  check(v.state==="aim" && v.aim.visible && !missiles.some(m=>m.source===e));
  duelStep(e,v.timer+.012);
  const trio=missiles.filter(m=>m.source===e);
  check(v.state==="gloat" && trio.length===3 && !v.aim.visible);
  const center=trio[1], b=e.a.position;
  center.a.position.set(p.x,p.y+.91,p.z-.80);
  attack=swingDuration-.035;pending={aim:pi}; // incoming shot travels south
  dangers(.016);
  check(echoes.includes(center) && health===12);
  for(let i=0;i<60 && echoes.includes(center);i++)dangers(.01);
  check(e.hp===e.total-7 && !echoes.includes(center));
  attack=0;pending=null;
  v.usesHex=false;
  duelStep(e,v.timer+.014);
  check(v.state==="hex" && v.hex.visible && !frogTime);
  p.y=1.55;
  duelStep(e,v.timer+.014);
  check(!frogTime && v.state==="leap" && v.landing.visible);
  p.y=0;
  duelStep(e,.40);
  check(e.a.position.y>3.1 && v.target===v.used);
  duelStep(e,.48);
  check(v.state==="arm" && v.armed.warning.visible && !v.armed.rack.visible);
  const lane=v.armed;
  p.set(lane.x,q.y,lane.z);
  e.hp=e.total*.45;
  for(let i=0;i<28;i++)track(.016);
  follow();
  const crane= camera.position.y;
  check(view.crane>.80 && crane>lowCam+3.4);
  duelStep(e,v.timer+.01);
  check(v.state==="snap" && lane.warning.visible && lane.rack.visible);
  p.y=1.48;
  duelStep(e,.11);
  check(!v.spent && health===12);
  p.y=q.y;immune=dash=0;
  duelStep(e,.11);
  check(v.spent && health===10);
  immune=0;duelStep(e,.09);check(health===10);
  duelStep(e,.41);
  check(v.state==="echo" && v.armed.axis!==lane.axis && !v.armed.rack.visible && !lane.rack.visible);
  p.set(0,q.y,q.z);
  duelStep(e,v.timer+.01);duelStep(e,.54);
  check(v.state==="open" && !v.tracks.some(h=>h.warning.visible||h.rack.visible) && v.cue.visible);
  p.set(0,q.y,q.z);
  duelStep(e,v.timer+.01);
  if(v.state==="dodge")duelStep(e,v.timer+.01);
  duelStep(e,v.timer+.01);duelStep(e,v.timer+.01);
  check(v.state==="feint" && v.decoy && v.landing.visible);
  const fake=v.decoy;
  duelStep(e,v.timer+.01);
  check(v.state==="leap" && v.target!==fake && v.landing.visible);
  p.set(0,0,q.z+q.d/2+.5);duelStep(e,.01);
  check(v.state==="idle" && !v.landing.visible && !missiles.some(m=>m.source===e));
  p.copy(b);p.z+=1.02;floor=q;
  vesperShift(v,"open",2);e.hp=4;
  contact({hit:new Set(),radial:true},p,b);
  const lift=belfryHall.lift;
  check(enemies.includes(e) && v.phase===2 && !e.hp && v.state==="curtain" && lift.rising && !lift.open &&
    !loot.some(l=>l.kind==="gift") && solidAt(0,lift.z));
  vesperLiftStep(.49);check(lift.a.position.y>1 && solidAt(0,lift.z));
  vesperLiftStep(.84);check(lift.open && !solidAt(0,lift.z));
  duelStep(e,1.66);check(v.state==="awaitReprise" && e.q===goal);
  p.set(0,goal.y,goal.z+8);floor=goal;duelStep(e,.02);
  check(e.hp===76 && e.total===vesperHealth[1] && v.state==="entry" && v.tracks===v.trackSets[1] && locked());
  duelStep(e,v.timer+.01);duelStep(e,v.timer+.01);
  check(missiles.filter(m=>m.source===e).length===5);
  duelStep(e,v.timer+.01);
  check(v.state==="hex");
  p.copy(v.hex.position);p.y=goal.y;immune=dash=0;
  duelStep(e,v.timer+.01);
  check(frogTime===frogSpan && v.state==="gaze" && immune>=.9);
  display();
  check(!e.a.visible && $("boss").innerHTML.includes("VESPER’S EYES") &&
    camera.position.distanceTo(dollEye)<.001);
  duelStep(e,v.timer+.01);
  display();
  check(v.state==="leap" && e.a.visible && !($("boss").innerHTML.includes("VESPER’S EYES")));
  action("dash");action("heavy");action("hit");slash();
  check(dash===0 && attack===0 && heavyQueue===0);
  display();check(frogForm.visible && !hero.a.visible);
  hitStop=0;grace=.115;
  joyX=1;action("jump");step(.01);joyX=0;
  check(frogTime>0 && p.y>goal.y && vx>0 && attack<=0);
  clearFrog();check(!frogForm.visible && hero.a.visible);
  duelStep(e,v.timer+.01);
  check(v.press.t===0 && v.press.root.visible && v.press.warning.visible);
  const press=v.press;check(!press.head.visible);
  p.copy(press.root.position);p.y+=.21;immune=dash=0;health=12;
  carillonPressStep(e,.72);check(!press.spent && health===12);
  carillonPressStep(e,.42);check(press.spent && health===9);
  immune=0;carillonPressStep(e,.05);check(health===9);
  carillonPressStep(e,.65);check(press.t<0 && !press.root.visible);
  vesperBellsStart(e);
  check(v.bellFlight>0 && v.bells.every(bell=>bell.root.visible && bell.mark.visible));
  const drop=v.bells[0];
  p.copy(drop.root.position);immune=dash=0;health=12;
  vesperBellsStep(e,.78);
  check(drop.hit && health===10);
  vesperBellsStep(e,1);
  check(!v.bellFlight && v.bells.every(bell=>!bell.root.visible));
  // Half-health fog, occasional same-hue light, and both movement hexes.
  e.hp=e.total*.6;carillonLightingStep(.5);
  check(!carillonAir.fog && !carillonAir.light && !carillonAir.alarm);
  e.hp=e.total*.5;carillonLightingStep(.5);
  const oldTime=time;
  time=v.alarmAt+.7;carillonLightingStep(.5);display();
  check(carillonAir.alarm===1 && carillonAir.fog>.99 && carillonMist.value.w>.9 &&
    scene.fog.density>.172 && carillonAir.rgb[0]>carillonAir.rgb[1]+35 &&
    $("boss").dataset.alarm==="yes");
  time=v.alarmAt+2.9;carillonLightingStep(.5);display();
  check(!carillonAir.alarm && carillonAir.fog>.99 && rim.intensity>.52 && rim.intensity<1.06 &&
    $("boss").dataset.alarm==="no");
  time=v.lightingAt+.5;carillonLightingStep(.5);display();
  check(carillonAir.light>.95 && sun.intensity<.10 && glow.color.getHex()===carillonAir.tint.getHex());
  time=oldTime;

  // Carillon casts frog every other cycle rather than every fourth.
  for(const [cycle,state,kind] of [[1,"malice","slow"],[2,"hex",""],[3,"malice","compass"],[4,"hex",""]]){
    v.cycle=cycle;vesperShift(v,"gloat",.01);
    duelStep(e,.02);check(v.state===state && (!kind||v.curseKind===kind));
    v.hex.visible=false;
    for(const mark of Object.values(v.curseMarks))mark.visible=false;
  }
  const pixels=carillonPaint("boltstone").userData.pixels;
  const px=(x,y)=>pixels[(y*128+x)*4];
  check(px(0,29)>200 && px(63,29)<45 && px(127,29)>200 && px(63,93)>200);
  floor=goal;p.set(0,goal.y,goal.z);dash=0;
  vesperCurseCast(e,"slow");check(v.curseMarks.slow.visible);
  duelStep(e,v.timer+.012);
  check(!v.curseMarks.slow.visible && vesperCurse.kind==="slow" && vesperCurse.time===3.8);
  joyX=1;joyZ=0;dc=0;action("dash");
  check(abs(dx-22*(relics>=2?1.12:1)*.77)<.01 && abs(dz)<.01);
  dash=0;
  vesperCurseCast(e,"compass");
  duelStep(e,v.timer+.015);
  const drift=movementIntent();
  check(vesperCurse.kind==="compass" && vesperCurse.time===3.3 && abs(drift.z)>.51 && drift.x>.83);
  dc=0;action("dash");check(abs(dz)>11);
  joyX=joyZ=dash=0;clearVesperCurse();
  const shelf=carillonSupport(goal.w*.5+1,goal.z);
  b.set(shelf.x,shelf.y,shelf.z);
  p.copy(b);p.z+=1.02;floor=shelf;
  vesperShift(v,"open",2);e.hp=4;
  contact({hit:new Set(),radial:true},p,b);
  check(world.userData.reel?.film.id==="seventy");
  check(!enemies.includes(e) && locked() && loot.some(l=>l.kind==="gift" && l.q===shelf) &&
    !v.aim.parent && !v.landing.parent && v.trackSets.flat().every(h=>!h.rack.parent));
  const safe=belfryHall.rest;
  floor=safe;p.set(safe.x,safe.y,safe.z+1);hitStop=0;vx=vy=vz=0;
  held=false;vesperHexPlayer(true);
  for(let i=0;i<270;i++)step(.01);
  check(frogTime>2.45 && frogTime<2.55 && health>0);
  for(let i=0;i<258;i++)step(.01);
  check(frogTime===0 && hero.a.visible && !frogForm.visible && mode==="play");
  console.log("Vesper: parry return, spring leap, longer frog timer, lift collision, both phases and relic passed");

}

// Platform side sweeps are height-aware on any floor; they do not
// become transparent in a low room, or extend invisibly through the pit.
{
  start();load(2);
  const rock=platform(80,-1.30,80,2.4,2.6,"crypt");
  p.set(77.8,-2.62,80);
  check(solidAt(80,80));moveAlong("x",4.4);
  check(abs(p.x-(80-1.2-.115))<.003);
  p.set(77.8,rock.bottom-2.30,80);
  check(!solidAt(80,80));moveAlong("x",4.4);check(p.x>82);
}

// The trap palace extends the viaduct without moving the Belfry's old routes.
{
  start();
  load(3);
  const h=belfryHall, [entry,choir,rest,jaws,stones,procession,threshold]=h.main;
  check(h.edge-goal.z>116 && h.blades.length===13 && h.shutters.length===3 && h.rocks.length===3);
  check(h.blades.some(b=>b.z>-6) && belfrySlabs.filter(t=>!t.parent).length===7 && belfrySlabs.filter(t=>t.parent).length===2);
  check(goal===h.end && threshold.links.includes(h.stage) && h.stage.links.includes(h.basin.front) &&
    h.basin.low.links.includes(goal) && goal.save && locked());
  check(h.basin.front.y===0 && h.basin.middle.y===-.90 && h.basin.low.y===-1.8 &&
    h.basin.sides.every(q=>q.y>goal.y) && h.basin.zone.w===34.2 && h.basin.zone.d===38.8);
  // Both diagonals across every stair return must still have real support.
  for(let x=-16.95;x<=16.95;x+=.31)
    for(let d=.10;d<38.70;d+=.28)
      check(h.basin.pads.some(q=>inside(q,x,h.lift.z-d,.002)));
  for(const s of [-1,1]){
    p.set(s*(goal.w*.5-1.04),goal.y,goal.z);
    const inner=carillonSupport(s*(goal.w*.5+1),goal.z);
    check(solidAt(inner.x,inner.z) && blocksBody(inner,goal.y));
    moveAlong("x",s*2.7);
    check(abs(p.x)<goal.w*.5 && abs(abs(p.x)-(goal.w*.5-.115))<.003);
    p.y=inner.y+.17;moveAlong("x",s*1);
    check(abs(p.x)>goal.w*.5+.5);
  }
  floor=platforms[0];p.set(floor.x,floor.y,floor.z);
  check(h.blades.filter(blade=>blade.q===entry).length===2 &&
    h.blades.some(blade=>blade.q===stones) &&
    h.blades.some(blade=>abs(blade.q.z+4+10.5*tile)<.05));
  check([h.entryGate,h.duelGate].every(g=>!solidAt(0,g.position.z) && solidAt(4.1,g.position.z)));
  check(wreckShell?.attributes.uv.count===840 && belfryPaint.get("cooper")?.map.image.width===32);
  check(h.main.filter(q=>q.save).length===3 &&
    pathTo(p,goal).filter(q=>h.main.includes(q)).length===7);
  check(pathTo(p,h.reward[2]).includes(h.reward[0]) &&
    loot.some(l=>l.kind==="diamond" && l.q===h.reward[2]));
  const stand=(q,x,z,y=q.y)=>{
    floor=q;p.set(x,y,z);vx=vy=vz=0;health=12;immune=dash=0;
  };
  const blade=h.blades.find(t=>t.q===choir), hitTime=(12*pi-blade.phase)*blade.period/(2*pi);
  stand(choir,blade.x,blade.z);
  time=hitTime;
  belfryBladeStep(blade);
  check(health===9 && blade.warn.visible && Math.abs(blade.a.rotation.z)<.001);
  stand(choir,blade.x,blade.z);
  time=hitTime+blade.period*.25;
  belfryBladeStep(blade);
  check(health===12 && !blade.warn.visible && Math.abs(blade.a.rotation.z)>1.1);
  stand(choir,blade.x,blade.z);
  time=hitTime+blade.period;dash=.15;
  belfryBladeStep(blade);
  check(health===12);
  const shutter=h.shutters[0];
  stand(jaws,jaws.x,shutter.z);
  time=shutter.period*6+.30-shutter.offset;
  belfryMoveShutters();
  check(shutter.warn.visible && shutter.shell.x===shutter.out &&
    !solidAt(p.x,p.z) && !landings.includes(shutter.shell));
  time=shutter.period*6+1.50-shutter.offset;
  belfryMoveShutters();
  check(!shutter.warn.visible && shutter.shell.x!==shutter.out && solidAt(p.x,p.z));
  const leading=shutter.shell.x-shutter.side*(shutter.width*.5+.37);
  stand(jaws,leading,shutter.z);
  belfryStep();
  check(health===9);
  const rock=h.rocks[0], cue=rock.period*7+rock.cue+.20-rock.offset;
  stand(stones,stones.x,rock.z);
  time=cue;rock.step();
  check(rock.warn.visible && health===12);
  time=rock.period*7+rock.release+rock.duration*.57-rock.offset;
  const hit=rock.pose(time);
  stand(stones,hit.x,rock.z);
  rock.step();
  check(rock.a.visible && !rock.warn.visible && health===10);
  time+=rock.period;
  stand(stones,hit.x,rock.z,stones.y+1.77);
  rock.step();
  check(health===12 && h.rocks[1].sign===-rock.sign);
  const slab=belfrySlabs.find(t=>!t.parent && t.q.z>-18);
  stand(slab.q,slab.q.x,slab.q.z);
  belfrySlabStep(.01);
  check(slab.state==="cracking" && !slab.down && belfrySupport(slab.q,p.x,p.z,.109));
  belfrySlabStep(slab.delay+.01);
  check(slab.down && !floor && !belfrySupport(slab.q,p.x,p.z,.109));
  step(.03);
  check(!floor && p.y<slab.q.y);
  p.z+=8;
  belfrySlabStep(.70);
  check(!slab.q.a.visible && slab.state==="gone");
  belfrySlabStep(3);
  check(slab.q.a.visible && slab.state==="whole");
  const strip=belfrySlabs.find(t=>t.parent===procession);
  check(!belfrySupport(procession,strip.q.x,strip.q.z,.109) && belfrySupport(strip.q,strip.q.x,strip.q.z,.109));

  const allMimics=enemies.filter(e=>e.mimic);
  check(allMimics.length===5 && allMimics.filter(e=>e.q===belfryHall.stage).length===2 &&
    allMimics.filter(e=>belfryHall.main.includes(e.q)).length===2 &&
    allMimics.every(e=>inside(e.q,e.a.position.x,e.a.position.z,-.55) &&
      e.mimic.mode==="dormant" && !e.mimic.art));
  const frog=enemies.find(e=>e.mimic && e.q.mimicCourt);
  const c=frog.a.position;
  stand(frog.q,c.x,c.z+1.50);
  const coins=goldCount;
  plunder(.16);
  check(frog.mimic.mode==="dormant" && frog.mimic.chest.open===0 && goldCount===coins && !frog.mimic.art);
  contact({hit:new Set(),aim:pi},new T.Vector3(c.x,c.y+.69,c.z+.3),
    new T.Vector3(c.x,c.y+.83,c.z-.1));
  check(frog.mimic.mode==="rise" && frog.hp===frog.total && !chests.includes(frog.mimic.chest) &&
    frog.mimic.art.eyes.length===2 && frog.mimic.art.legs.length===2);
  const paint=new Set();
  frog.a.traverse(o=>{if(o.isMesh)paint.add(o.material.userData.belfry);});
  check(["toad","tooth","maw"].every(k=>paint.has(k)) &&
    frog.mimic.art.pulp.geometry===mimicTongue);
  const before=c.clone();
  p.set(c.x-3.24,c.y,c.z+.44);
  let jumped=false, landed=false;
  for(let i=0;i<220 && !landed;i++){
    belfryMimicStep(frog,.01);
    if(frog.mimic.mode==="hop" && c.y>.39)jumped=true;
    if(jumped && frog.mimic.mode==="rest")landed=true;
  }
  check(jumped && landed && c.distanceTo(before)>1.2 && inside(frog.q,c.x,c.z));
  const m=frog.mimic, angle=frog.a.rotation.y;
  stand(frog.q,c.x+sin(angle)*1.02,c.z+cos(angle)*1.02);
  m.spent=false;
  belfryMimicSnap(frog);
  check(health===9);
  immune=0;
  belfryMimicSnap(frog);
  check(health===9);
  stand(frog.q,c.x+sin(angle)*1.02,c.z+cos(angle)*1.02,frog.q.y+1.7);
  m.spent=false;
  belfryMimicSnap(frog);
  check(health===12);
  // Walk the actual new route using the normal game physics and all live traps.
  stand(entry,entry.x,entry.z+1.0);
  time=6.37;
  for(const q of [...h.main.slice(1),h.stage]){
    go(q,3,true);
    check((floor===q || floor?.belfrySlab?.parent===q) && mode==="play");
  }
  check(checkpoint===h.stage && health>0);
  stand(procession,h.reward[0].x,h.reward[0].z+2.1);
  held=false;
  for(const q of h.reward.slice(0,3))spireJump(q);
  check(floor===h.reward[2] && p.y>3.5);
  load(4);
  check(!belfryHall && !belfrySlabs.length && !enemies.some(e=>e.mimic) && fixtures.every(q=>!q.belfryShutter));
  console.log("Belfry: entrance hazards, collapsing support, mimic activation and jumps, harder hall and reset passed");
}

// Run the whole Spillway with the stick held forward, without stopping on
// landings, and show that the key still gates the relocated exit.
{
  load(2);
  const decks = platforms.filter((q) => q.vaultRun);
  const first = decks[0];
  health = 12;
  floor = first;
  p.set(0, first.y, first.z + first.d / 2 - 0.7);
  resetView();
  joyX = 0;
  joyZ = -1;
  let hopped = 0, doubled = false, dashed = false, takeoffSpeed = Infinity;
  for (let frame = 0; frame < 1100 && level === 2 && floor !== goal; frame++) {
    if (floor?.vaultRun === hopped + 1 && hopped < 4 &&
        p.z <= floor.z - floor.d / 2 + 0.72) {
      takeoffSpeed = min(takeoffSpeed, -vz);
      action("jump");
      hopped++;
    }
    if (!floor && hopped === 2 && !doubled && jumps === 1 && vy < 0.3) {
      action("jump");
      doubled = true;
    }
    if (!floor && hopped === 4 && !dashed && jumps === 1 && vy < 3) {
      action("dash");
      dashed = true;
    }
    step(0.01);
    check(!sinking && mode === "play");
  }
  check(floor === goal && hopped === 4 && doubled && dashed && takeoffSpeed > 9.6);
  check(health === 12 && locked());
  for (let i = 0; i < 80; i++) step(0.01);
  joyZ = 0;
  check(level === 2);
}
console.log("Nonstop Spillway sprint, four jumps, air dash and locked exit passed");

// A completed Speedrun reaches the fourteen campaign portals. Casual still needs a deliberate action.
load(0);
let cellarLab = platforms.find(q => q.hubRoom === "Cooper’s Wake");
const regularFloors = platforms.length;
check(furthestReached===13);
const savedLootList = new Set(loot.map(labLootKey));
const consumed = loot.find(l => l.q.hubRoom === "Ledger Loft");
check(consumed);
savedLootList.delete(labLootKey(consumed));
world.remove(consumed.a);
loot.splice(loot.indexOf(consumed), 1);
goldCount = 57;
pet = 2;
pour = 1;
health = 9;
action("heavy");
check(!labSession && !labHall && !labGates.length && platforms.length === regularFloors);
floor = cellarLab;
p.set(cooperLatch.x, cellarLab.y, cooperLatch.z);
attack = attackQueue = heavyQueue = 0;
advance(18);
check(!labSession && floor === cellarLab);
action("heavy");
check(labSession && labHall && labGates.length === 17 && goldCount === 0 && health === 12);
check(!loot.length && !enemies.length);
const portalOne = labGates[0];
go(goal, 0);
go(portalOne, 0);
check(nearLabGate()?.n === 1 && labHall);
action("heavy");
check(level === 1 && !labHall && floor === checkpoint && checkpoint !== goal);
check(!casualAvailable(14) && !launchLab(14));
openLab();
const courtDoor=labGates[14];
joyZ=-1;advance(450);joyZ=0;
check(nearLabGate()===courtDoor);
action("heavy");
check(level===15 && court && !tribunal && !labSession.boss);
p.set(door.position.x,0,door.position.z+.38);floor=goal;step(.01);
check(locked() && level===15);
for(const w of court.wards){
  floor=w.q;p.set(floor.x,0,floor.z);step(.01);
  check(w.taken);
}
check(!locked());
p.set(door.position.x,0,door.position.z+.38);floor=goal;
step(.01);
check(labHall && !court && !casualAvailable(14));
for (let n=2; n<=14; n++) {
  openLab();
  floor = goal;
  const gate = labGates[n - 1];
  p.set(gate.x, gate.y, gate.z);
  action("heavy");
  check(level === n && labSession.n === n && floor === checkpoint && checkpoint !== goal);
  check(relics === Math.min(3, Math.floor((n - 1) / 3)) && health === (n > 10 ? 13 : 12));
  if(n===2){
    const origin=world, pile=loot, coin=loot.find(l=>l.kind==="bonus"), pad=coin.q;
    health=9;goldCount=80;
    floor=pad;p.set(pad.x,pad.y,pad.z);joyX=1;joyZ=-1;
    action("jump");advance(56);
    check(!casualAvailable(14));
    action("jump");advance(58);
    const pickupPoint=p.clone(), savedTime=time;
    check(bonusPortal && level===2 && !loot.includes(coin) && casualAvailable(14));
    advance(90,()=>!bonusPortal);
    check(level===14 && bonusTrip && labSession.n===2 && health===9 && goldCount===80);
    immune=0;hurt(2);awardPickup({kind:"coin",q:goal},p);
    floor=goal;p.copy(door.position);step(.01);
    check(bonusPortal && health===7 && goldCount===90);
    advance(90,()=>!bonusPortal);
    check(level===2 && world===origin && loot===pile && !loot.includes(coin) && !bonusTrip &&
      p.equals(pickupPoint) && time===savedTime && health===7 && goldCount===90);
    advance(100);check(floor && !sinking);
    load(2);
    check(loot.some(l=>l.kind==="bonus"));
  }
  if(n===14)runTribunal();
}
for (const n of [3,4,6,9]) {
  openLab();
  floor = goal;
  const gate = labGates[n - 1];
  p.set(gate.x, gate.y, gate.z);
  action("hit");
  const duelStart=n===3?belfryHall.stage:goal;
  check(level === n && floor === duelStart && checkpoint === duelStart && labSession.boss &&
    enemies.some(e => e.boss));
}
openLab();
floor = goal;
const twelve = labGates[11];
p.set(twelve.x,twelve.y,twelve.z);
check(labBossGate()===twelve);
$("labBossStart").onclick();
const atChoirStart=()=> level===12 && labSession.boss && checkpoint===jungle.court && floor===checkpoint &&
  wardens===0 && jungle.sealGates.every(g=>g.open) && jungle.boss.choir.phase===1 &&
  !jungle.rain.realm.active && jungle.boss.hp===jungle.boss.total;
check(atChoirStart() && $("labBossStart").hidden && locked() && !solidAt(p.x,p.z));
menu("lost");
check($("go").textContent==="Retry boss");
start();
check(atChoirStart() && health===13);
const practiceChoir=jungle.boss;
duelChoir(practiceChoir);
check(practiceChoir.choir.phase===3 && !locked());
p.set(door.position.x,goal.y,door.position.z+.41);
floor=goal;
advance(40,()=>labHall);
check(labHall && furthestReached===13);
openLab();
floor = goal;
const seven = labGates[6];
p.set(seven.x, seven.y, seven.z);
action("hit");
check(level === 7 && checkpoint === needleMouth && floor === needleMouth && labSession.boss);
launchLab(9, true);
menu("lost");
start();
check(level === 9 && labSession.boss && checkpoint === goal);
menu("pause");
$("labBack").onclick();
check(labHall && labGates.length === 17);
launchLab(13);
p.set(door.position.x, goal.y, door.position.z + 0.4);
floor = goal;
advance(2);
check(labHall && mode === "play");
menu("pause");
$("labLeave").onclick();
check(!labSession && !labHall && !labGates.length && platforms.length === regularFloors &&
  goldCount === 57 && pet === 2 && pour === 1 && health === 9 &&
  loot.length === savedLootList.size && loot.every(l => savedLootList.has(labLootKey(l))));
console.log("Fourteen campaign portals and the bonus, five boss shortcuts including a full Hollow Choir clear, retry, finish and Tavern restoration passed");

// Isolate the atrium and force the main path, including every moving deck,
// plus both optional branches. Freeze nothing and use real input for the jumps.
for (const path of [
  [...Array.from({length:18}, (_,i) => i), ...observatoryRoute],
  [0,1,2,19,20,5,6,7,8,9,21,22,11,12],
  [18,23,24,25,33,34,27,28,29,30,31,32],
]) {
  load(7);
  const crowns = platforms.filter(q => q.spire);
  check(crowns.length === 35 && needleMotion.length === 7 && goal.y > 53 && goal.y - pitY > 70);
  check(enemies.filter(e => e.spireGuard).length === 5 && enemies.some(e => e.ward && e.q === goal));
  check(needleMouth.links.some(q => q.spireApproach) && pathTo(needleMouth, goal));
  for (const e of enemies) world.remove(e.a);
  enemies = [];
  wardens = 1; // Keep the exit locked while testing landings in isolation.
  checkpoint = crowns[path[0]];
  respawn();
  for (const id of path.slice(1)) spireJump(crowns[id]);
  check(floor === crowns[path.at(-1)] && mode === "play");
  if (floor === goal) check(checkpoint === crowns[27] && door.position.y === goal.y &&
    door.position.z < crowns[31].z && inside(goal, door.position.x, door.position.z, 0));
}
{
  load(7);
  const rotor = needleMotion.find(q => q.spireMotion.spin);
  const start = time;
  moveSpire(rotor,start);
  floor = rotor;
  const local = 1.18;
  p.set(rotor.x + sin(rotor.yaw) * local,rotor.y,rotor.z + cos(rotor.yaw) * local);
  check(inside(rotor,p.x,p.z,0));
  const spin = rotor.yaw;
  moveSpire(rotor,start+0.6);
  check(rotor.yaw !== spin && inside(rotor,p.x,p.z,0) && abs(p.y-rotor.y)<0.001);
  check(abs(p.x-(rotor.x+sin(rotor.yaw)*local))<0.003);
  check(!inside(rotor,rotor.x+cos(rotor.yaw)*1.1,rotor.z-sin(rotor.yaw)*1.1,0));
}
console.log("Needle Maze: main climb, both forks, height, wraiths, moving decks and rotating support passed");

// Both harbor paths can be crossed under ordinary jump controls. The campaign
// above fights the Brine Maul and finishes through the real exit with hazards on.
for (const path of [[1,2,3,4,5,8,9,10,12,13,14,18,19,20,11],[1,2,3,6,7,8,9,10,12,15,16,17,18,19,20,11]]) {
  load(9);
  check(blocks.length===0 && platforms.length===65 && harborTeeth.length===13 &&
    enemies.some(e=>e.boss===3 && e.q===goal) && checkpoint.coastZone==="gate" &&
    goal.coastZone==="court" && goal.y>42 && checkpoint.z-goal.z>350 && saltWallTraps.length===4);
  check(world.getObjectByName("Lethal floor").children[0].material===surfaceMaterial(pits[3]));
  for (const e of enemies) world.remove(e.a);
  enemies=[];
  for (const h of harborTeeth) {world.remove(h.a,h.wake);}
  harborTeeth.length=0; // Isolate both routes; test the trap timings below.
  const docks=platforms.filter(q=>!q.coastZone), arrival=docks[0];
  const gallery=platforms.filter(q=>q.coastZone==="gallery");
  check(gallery.length===3 && pathTo(p,gallery[2]).length===4 &&
    loot.some(l=>l.kind==="diamond" && l.q===gallery[2]));
  check(pathTo(p,platforms.find(q=>q.harbor==="Cistern")).length===1 &&
    checkpoint.z-platforms.find(q=>q.harbor==="Sea Steps").z>80 && wharfBattle.deck.w>24);
  health=12;
  clearLoadingWharf();
  for (const q of pathTo(p, arrival)) {
    go(q,9);
    check(floor===q && !sinking);
  }
  for (const i of path) {
    const q=docks[i];
    go(q,9);
    check(floor===q && !sinking);
    if (i===3 || i===8 || i===12 || i===18) check(checkpoint===q);
  }
  check(floor.harbor==="The Bellwreck" && checkpoint===floor);
  // One run follows the main rock face, the other takes the exposed cache branch.
  const rock=platforms.filter(q=>q.coastZone==="cliff" || q.coastZone==="court");
  const ascent=path.includes(4) ? [0,1,2,3,4,5,6,7,8,9,10,11,12]
    : [0,1,2,3,4,5,6,13,14,15,10,11,12];
  const wall=saltWallRun.map(name=>platforms.find(q=>q.harbor===name));
  const niches=saltWallSide.map(name=>platforms.find(q=>q.harbor===name));
  check(loot.some(l=>l.kind==="diamond" && l.q===niches[2]));
  for (const i of ascent) {
    go(rock[i],9);
    check(floor===rock[i] && !sinking);
    if (i===5 || i===10 || i===12) check(checkpoint===rock[i]);
  }
  const route=path.includes(4) ? wall : [
    ...wall.slice(0,4),niches[0],...wall.slice(4,6),niches[1],niches[2],...wall.slice(7)];
  for(const q of [...route,goal]) {
    go(q,9);
    check(floor===q && !sinking);
    if(q===wall[5])check(checkpoint===q);
  }
  check(floor===goal && checkpoint===goal && door.position.y===goal.y);
  check(Math.max(...wall.map(q=>q.z))-Math.min(...wall.map(q=>q.z))>4.5 &&
    goal.y-rock[12].y>20 && wall[6].counterweight &&
    wall[6].spireMotion.y>2.5);
  check(route.every((q,i)=>!i || q.links.includes(route[i-1])));
  if(path.includes(4)) {
    checkpoint=wall[5];
    const battle=wharfBattle;
    health=max(4,health);
    p.set(checkpoint.x,pitY-.02,checkpoint.z);
    advance(48);
    check(floor===checkpoint && wharfBattle===battle && battle.open && battle.wave===2);
  }
}
load(9);
const net=platforms.find(q=>q.harbor==="The Net House");
const breaker=platforms.find(q=>q.harbor==="Breakwater");
const bellwreck=platforms.find(q=>q.harbor==="The Bellwreck");
check(net.w*net.d>215 && net.save && breaker.save && net.z-bellwreck.z>80 &&
  [net,breaker].every(q=>enemies.some(e=>e.q===q && e.tide?.role==="veil") &&
    enemies.some(e=>e.q===q && ["guard","s","reaper"].includes(e.kind))) &&
  !enemies.some(e=>e.q===bellwreck && e.tide));
for(const h of harborTeeth.filter(h=>h.dz)){
  health=12; immune=dash=0;
  time=h.period+.78-h.offset;
  p.set(h.x,0,h.z);
  harborSharks();
  check(h.wake.visible && !h.a.visible && h.wake.position.x===h.x &&
    (h.wake.position.z-h.z)*h.dz < -1);
  time=h.period+1.54-h.offset;
  const jump=harborSharkFrame(h,time);
  // A player waiting to the side is safe; the same attack punishes standing in the lane.
  p.set(jump.x+1.7,jump.y-.64,jump.z+h.dz);
  harborSharks();
  check(h.a.visible && health===12);
  p.x=jump.x;
  harborSharks();
  check(h.a.visible && health===10);
}

load(9);
health=12;immune=dash=0;
const reef=harborTeeth[0];
time=.73-reef.offset;
p.set(reef.x,0,reef.z);
harborSharks();
check(!reef.a.visible && reef.wake.visible && health===12);
time=1.54-reef.offset;
const breach=harborSharkFrame(reef,time);
p.set(breach.x+reef.sign,breach.y-.64,reef.z);
harborSharks();
check(reef.a.visible && !reef.wake.visible && health===10);
immune=0;
harborSharks();
check(health===10); // No repeat contact on the same breach.
time+=4.24;
dash=.12;
harborSharks();
check(health===10);
dash=0;
p.y+=1.25;
harborSharks();
check(health===10);
p.y=pitY-.01;
advance(53);
check(floor===checkpoint && health===8);
load(0);
check(!harborTeeth.length && !harborMist.value);
console.log("Drowned Docks: keep, both wharf waves, cliff routes, timed shark bite and evasion passed");

load(9);
{
  const climb=saltWallRun.map(name=>platforms.find(q=>q.harbor===name));
  const [refuge,cage,beam]=climb.slice(5,8);
  const a={};
  // Each adjacent pair leaves a real horizontal jump lane rather than an
  // invisible stacked ceiling. The vertical cage is the deliberate exception.
  const walk=climb.filter(q=>q!==cage);
  for(let i=1;i<walk.length;i++){
    const [u,v]=[walk[i-1],walk[i]];
    if(v.y-u.y>2.65)continue;
    const gx=abs(u.x-v.x)-(u.w+v.w)*.5,gz=abs(u.z-v.z)-(u.d+v.d)*.5;
    check(max(gx,gz)>.18 && hypot(max(0,gx),max(0,gz))<2.1);
  }
  const clock=-cage.spireMotion.phase/cage.spireMotion.rate;
  const high=spirePose(cage,clock,a).y;
  check(spirePose(cage,clock+.38,a).y===high &&
    high-spirePose(cage,clock+pi/cage.spireMotion.rate,a).y>5.15);
  floor=refuge;
  p.set(refuge.x+.7,refuge.y,refuge.z);
  checkpoint=refuge;
  go(cage,9);
  const offset=p.y-cage.y, initial=cage.y;
  advance(600,()=>cage.y>=cage.baseY+cage.spireMotion.y-.045);
  check(floor===cage && abs(p.y-cage.y-offset)<.015 && cage.y-initial>2 &&
    abs(cage.hoistCable.scale.y-(cage.hoistCable.position.y-cage.y-.65))<.025);
  go(beam,9);
  check(floor===beam && checkpoint===refuge && !sinking);
  p.set(refuge.x,pitY-.02,refuge.z);
  advance(54);
  check(floor===refuge && !sinking);
}
load(9);
const drop=saltWallTraps.find(h=>!h.roll);
health=12;immune=dash=0;
time=.77-drop.offset;
p.set(drop.x,drop.top-5,drop.z);
saltWallStep();
check(drop.warn.visible && health===12);
time=.94+drop.span*.59-drop.offset;
const trajectory=saltWallTrapPose(drop,time,{});
p.set(trajectory.x,trajectory.y-.63,drop.z);
saltWallStep();
check(drop.a.visible && !drop.warn.visible && health===10);
immune=0;
saltWallStep();
check(health===10);
time+=drop.period;
dash=.12;
saltWallStep();
check(health===10);
load(0);
check(!saltWallTraps.length && !view.wall);
console.log("Saltwall: whole climb, branch, falling-stone warning, contact, dash and unload passed");

load(9);
const medusas=enemies.filter(e=>e.tide?.small && e.q.coastZone==="gate");
const courtMaul=enemies.find(e=>e.boss===3);
check(medusas.length===2 && medusas[0].q===checkpoint && medusas[1].q.harbor==="Tally Hall" &&
  medusas.every(e=>e.a.scale.x===.63 && e.hp===7) && !enemies.some(e=>e.q===goal && e.tide));
floor=goal;
p.set(0,goal.y,goal.z+3.1);
const oldBeat=courtMaul.maul.timer;
duelStep(courtMaul,.50);
check(courtMaul.maul.timer<oldBeat);
wharfBattle.wave=1;
beginWharfWave(wharfBattle);
const duo=enemies.filter(e=>e.tide && e.wharfCrew);
const veil=duo.find(e=>e.tide.role==="veil"),gill=duo.find(e=>e.tide.role==="gill");
const deck=wharfBattle.deck;
check(duo.length===2 && veil.total>13 && gill.total>veil.total &&
  enemies.filter(e=>e.wharfCrew && !e.tide).length===2);
floor=deck;
p.set(0,deck.y,deck.z+3.1);
health=12;dash=0;immune=0;
veil.a.position.set(-2.2,deck.y,deck.z+2.6);
gill.a.position.set(3.1,deck.y,deck.z+3.5);
veil.freeze=gill.freeze=0;
tideWind(veil);
gill.tide.cd=-1;
for(let i=0;i<20;i++){time+=.01;tideStep(veil,.01);tideStep(gill,.01);}
check(veil.tide.state==="wind" && veil.mark.visible && gill.tide.state==="stalk");
const lockedX=veil.tide.tx, lockedZ=veil.tide.tz;
p.x+=.38;
for(let i=0;i<69;i++){
  time+=.01;
  tideStep(veil,.01);tideStep(gill,.01);
}
check(veil.tide.tx===lockedX && veil.tide.tz===lockedZ && health===10 &&
  time-veil.tide.pair.lastLanding<.21 && gill.tide.state!=="wind");
for(let i=0;i<27;i++){time+=.01;tideStep(veil,.01);tideStep(gill,.01);}
check(gill.tide.state==="wind" && gill.mark.visible && veil.tide.state!=="wind");
// A heavy hit creates an opening instead of an uninterruptible rush.
interruptTide(gill,false);
check(gill.tide.state==="rest" && !gill.mark);
load(0);
check(!enemies.some(e=>e.tide));
console.log("Veilspawn locks its landing; Gill Revenant follows, can be interrupted, and both unload");

{
  load(9);
  const foe=enemies.find(e=>e.maul), t=foe.maul, b=foe.a.position, q=foe.q;
  floor=q;
  const hit=(x,z,body=false)=> {
    const core=body ? b.clone().add(new T.Vector3(0,1.30,0)) : maulCoreWorld(foe,new T.Vector3());
    p.set(x,q.y,z);
    const shaft={hit:new Set(),aim:Math.atan2(core.x-x,core.z-z)};
    contact(shaft,p.clone().add(new T.Vector3(0,1,0)),core);
  };
  const full=foe.hp;
  hit(b.x,b.z+2.6,true);
  check(foe.hp===full && !t.fish.visible);
  maulGather(foe);
  p.set(2.4,q.y,q.z+2.6);
  vx=vz=0;
  brineMaulStep(foe,.66);
  check(t.state==="drop" && foe.mark.visible);
  const [x0,z0]=[t.tx,t.tz];
  p.set(-5.4,q.y,q.z+3.1);
  health=12;immune=dash=0;
  brineMaulStep(foe,.31);
  check(t.tx===x0 && t.tz===z0 && b.y>q.y+3 && health===12);
  brineMaulStep(foe,.46);
  check(t.state==="open" && b.x===x0 && b.z===z0 && !foe.mark.visible && health===12);
  brineMaulStep(foe,.20);
  check(t.fish.visible && t.open>.63);
  const dx=sin(t.yaw),dz=cos(t.yaw);
  hit(b.x-dx*1.95,b.z-dz*1.95,true);
  check(foe.hp===full);
  hit(b.x+dx*3.25,b.z+dz*3.25);
  check(foe.hp<full);
  t.timer=.01;
  brineMaulStep(foe,.02);
  const damaged=foe.hp;
  hit(b.x+dx*2.7,b.z+dz*2.7);
  check(foe.hp===damaged);
  foe.hp=foe.total*.48;
  foe.count=0;
  maulGather(foe);
  vx=vz=0;
  brineMaulStep(foe,.50);
  p.set(t.tx,q.y,t.tz);immune=dash=0;
  brineMaulStep(foe,.77);
  check(health===10 && t.state==="rebound" && !t.fish.visible);
  brineMaulStep(foe,.31);
  p.set(-2.2,q.y,q.z+3);
  brineMaulStep(foe,.40);
  check(t.part===1 && t.state==="drop" && foe.mark.visible);
  p.set(6.7,q.y,q.z-4.8);
  brineMaulStep(foe,.59);
  check(t.state==="open" && t.swash>0 && health===10);
  p.set(b.x+4,q.y,b.z);immune=0;
  brineMaulStep(foe,.44);
  check(health===9);
  foe.hp=1;t.open=1;maulPose(foe,1);
  hit(b.x+sin(t.yaw)*3.25,b.z+cos(t.yaw)*3.25);
  check(!enemies.includes(foe) && corpses.some(c=>c.a===foe.a && c.split));
  aftermath(.77);
  check(t.jaw.rotation.x>1 && t.plates[1].position.x>2 && loot.some(l=>l.kind==="gift"));
  aftermath(1.41);
  check(!foe.a.parent && !corpses.some(c=>c.a===foe.a));
  load(0);
  check(!world.children.includes(foe.mark) && !enemies.some(e=>e.maul));
  console.log("Brine Maul: locked target, armor, directional fish hit, rebound and delayed surf passed");
}

{
  for(const branch of ["shuttle","hand"]){
    load(10);
    const r=reliquaryWing;
    check(r.court===goal && goal.w*goal.d>1100 && r.edge-goal.z>120 &&
      [r.landing,r.split,r.gallery].every(q=>q.save) && !enemies.some(e=>e.boss) &&
      abs(door.position.z-(goal.z-goal.d/2+2.35))<1e-6 && r.iron.reliquary==="Iron Threshold" &&
      plates.some(v=>v.q===r.iron) && vents.filter(v=>v.fire && v.q.z<r.edge).length===4 &&
      [r.officers,r.protectors].every(crew=>crew.length===2 &&
        crew.every(e=>e.blackKnight && !e.boss) &&
        new Set(crew.map(e=>e.blackKnight.role)).size===2));
    held=false;
    health=12;
    floor=r.landing;
    p.set(r.landing.x,r.landing.y,r.landing.z);
    const crossing=[r.run,r.span,r.split,
      ...(branch==="shuttle"?[r.hook,r.lift]:[r.hand,r.ledge]),r.post,r.gallery];
    for(const q of crossing) {
      go(q,10);
      check(floor===q && !sinking);
    }
    const gate=r.gate;
    check(checkpoint===r.gallery && !gate.open && fixtures.includes(gate.blocker));
    let live=r.officers.filter(e=>enemies.includes(e));
    check(live.length===2);
    const runner=live.find(e=>e.blackKnight.role==="outrider"), ward=live.find(e=>e!==runner);
    // Compare the two attack clocks in the occupied room; a second knight
    // can't start a committed strike on top of the first.
    runner.a.position.set(-.7,r.gallery.y,r.gallery.z-1.6);
    ward.a.position.set(.9,r.gallery.y,r.gallery.z-.79);
    p.set(0,r.gallery.y,r.gallery.z+1.6);
    runner.a.rotation.y=Math.atan2(.7,3.2);
    ward.a.rotation.y=Math.atan2(-.9,2.39);
    runner.cd=ward.cd=0;
    blackKnightStep(runner,.01);
    blackKnightStep(ward,.01);
    check(runner.blackKnight.state==="wind" && runner.mark.visible && ward.blackKnight.state!=="wind");
    const dx=runner.blackKnight.ax,dz=runner.blackKnight.az;
    p.x+=2.6;
    blackKnightStep(runner,.53);
    check(runner.blackKnight.state==="strike" && runner.blackKnight.ax===dx && runner.blackKnight.az===dz);
    fightBlackwatch(r.gallery,r.officers);
    advance(110,()=>gate.open);
    check(gate.open && !fixtures.includes(gate.blocker) && !landings.includes(gate.blocker));
    go(r.iron,10);go(r.court,10);
    check(floor===r.court && reliquaryGuarded() && locked());
    if(branch==="hand"){
      p.set(0,r.court.y,r.court.z-10.36);
      step(.01);
      check(loot.some(l=>l.kind==="vault") && reliquaryGuarded());
    }
  }
  load(0);
  check(!reliquaryWing && !enemies.some(e=>e.blackKnight));
  console.log("Eclipse Reliquary: both routes, rotating bridge, tactically staggered knights, physical gate and guarded relic passed");
}

{
  // A fresh device does not get the old public developer shortcuts.
  load(0);
  furthestReached=0;courtReached=false;bonusFor(14).found=false;
  floor=platforms.find(q=>q.hubRoom==="Cooper’s Wake");
  p.set(cooperLatch.x-.8,floor.y,cooperLatch.z);
  check(atCasualCask() && !casualAvailable(1));
  action("heavy");
  check(labHall && !labGates.some(g=>g.available) && !launchLab(9,true));
  floor=goal;
  p.set(labGates[0].x,0,labGates[0].z);
  action("heavy");
  check(labHall && level===0 && furthestReached===0);
  leaveLab();
  floor=goal;
  p.set(door.position.x,goal.y,door.position.z+.41);
  step(.01);
  check(level===1 && !labSession && furthestReached===1 && casualAvailable(1) && !casualAvailable(2));
  load(0);
  floor=platforms.find(q=>q.hubRoom==="Cooper’s Wake");
  p.set(cooperLatch.x,floor.y,cooperLatch.z);
  action("heavy");
  check(labHall && labGates.filter(g=>g.available).length===1 && !launchLab(2));
  check(launchLab(1) && level===1 && !rememberReached(2));
  wardens=0;
  loot=loot.filter(l=>!["gift","vault","key"].includes(l.kind));
  floor=goal;
  p.set(door.position.x,goal.y,door.position.z+.41);
  step(.01);
  check(labHall && furthestReached===1 && !launchLab(2));
  leaveLab();
  console.log("Public demo: fresh lockout, real Speedrun unlock and untimed Casual isolation passed");
}

{
  load(3);
  const [rose]=belfryHall.roses, saved=time;
  check(belfryHall.roses.length===1 && rose.x===rose.q.x+1.55 && rose.z===rose.q.z+1.45);
  check(!fixtures.some(q=>q.x===rose.x && q.z===rose.z));
  const tick=(phase,cycle=0)=>{
    time=phase-rose.offset+rose.period*cycle;
    belfryStep();
  };
  p.set(rose.x,rose.q.y,rose.z);health=12;immune=dash=0;
  tick(1.09);
  check(rose.warn.visible && rose.a.scale.y<.14 && health===12);
  tick(1.82);
  check(!rose.warn.visible && rose.a.scale.y>.98 && health===10);
  immune=0;tick(1.88);
  check(health===10);
  p.set(rose.q.x,rose.q.y,rose.q.z);
  tick(1.82,1);
  check(health===10);
  p.set(rose.x,rose.q.y+1.65,rose.z);
  tick(1.82,2);
  check(health===10);
  p.y=rose.q.y;dash=.16;riposte=0;tick(1.82,3);
  check(health===10 && riposte>.70);
  dash=0;tick(2.55,3);
  check(rose.a.scale.y<.14 && !rose.warn.visible);
  time=saved;load(2);
  check(!belfryHall && rose.a.parent!==world);
  console.log("Rose-window spikes: exact ledge, warning, motion, one hit, safe route, jump/dash and unload passed");
}

// Recovery flasks are usable on solid vine without jumping or braking.
{
  start();load(11);
  const r=rootfall, flasks=r.trail.filter(l=>l.kind==="heal" && l.catchRadius);
  check(flasks.length===11 && flasks[0].s<82 && flasks.at(-1).s>1907);
  for(const [i,l] of flasks.entries()){
    check(!rootGaps.some(([a,b])=>l.s>a-9 && l.s<b+8));
    check([...r.hazards,...r.blades,...r.sharks].every(h=>abs(l.s-h.s)>=8));
    const s=l.s-4.3, f=rootFrame(s,{}), lane=i%2?1.09:-1.09;
    const runPast=()=>{
      p.set(f.x,f.y,f.z);
      beginRootfall(r,s);r.speed=26;r.lane=lane;
      p.set(f.x+f.rx*lane,f.y+f.bank*lane,f.z+f.rz*lane);
      joyX=joyZ=0;
      for(let j=0;j<90 && r.s<l.s+1.6;j++)step(.01);
      check(r.ride && r.s>=l.s+1.6 && !r.hop);
    };
    health=13;runPast();check(!l.taken && health===13);
    health=5;runPast();check(l.taken && health===7);
    health=5;runPast();check(!l.a.visible && health===5);
  }
  joyX=joyZ=0;
  console.log("Eleven extra Rootfall cordials: fast collection, full-health reserve and no retry farming passed");
}

// Missing the first gap drops into the dark and retries; a complete ride
// hands off to the real, unchanged Level 11 portal route.
{
  start();load(11);
  const r=rootfall;
  check(r.start===checkpoint && r.rest.vineLaunch===rootMid && r.hazards.length>45 &&
    r.start.links[0]===r.rest && r.perches.at(-1).links[0]===r.end &&
    r.blades.length>=12 && r.sharks.length===5 && goal.z<r.end.z);
  const f0=rootFrame(rootLoops[0].from+.8,{}),f1=rootFrame(rootLoops[0].from+53,{});
  check(f0.tz<-.9 && f1.tz>.8 && rootY(rootLoops[0].from+105)<rootY(rootLoops[0].from)-10);
  const wide=r.blades.find(h=>h.broad),t=-wide.phase/2.13;
  check(rootBladePose(wide,t,{}).height<1.2 && rootBladePose(wide,t+pi/(2*2.13),{}).height>3.1);
  check(rootTurns.length===4 && rootRush(772)>4 && rootY(rootDropIn)-rootY(rootDropOut)>7 &&
    r.hazards.filter(h=>h.kind==="crescent").length===4);
  const sword=r.hazards.find(h=>h.kind==="crescent"), center= -sword.swing.phase*sword.swing.period/(2*pi);
  check(rootSwingHits(sword,center,0,0) && !rootSwingHits(sword,center,2.2,0) && !rootSwingHits(sword,center,0,1.1));
  const shark=r.sharks[0],wake=rootFloodPhase(shark,-.2),bite=rootFloodPhase(shark,.39);
  check(wake.warning && !wake.active && bite.active && abs(bite.x-shark.x)<.05 && bite.y>shark.y);
  start();load(11);
  const pace=rootfall;
  beginRootfall(pace,171);
  joyZ=1;for(let i=0;i<55;i++)step(.01);
  const brake=pace.speed;joyZ=-1;for(let i=0;i<80;i++)step(.01);
  check(brake<12 && pace.speed>22);
  load(11);
  const study=rootfall;
  check(study.hazards[0].s===46 && study.hazards[0].lane<0 && rootGaps[0][0]===82 &&
    study.blades[0].s===254 && study.blades[0].offset<-.9 &&
    rootfallLesson(1).includes("Steer") && rootfallLesson(35).includes("right") &&
    rootfallLesson(262).includes("Tap Jump"));
  const pend=study.hazards.find(h=>h.kind==="sweep"), q=pend.swing;
  const phase=(pi/2-pend.s*.39+pi*22)/2.3;
  const measure=(s, t, lane)=>{
    p.set(rootX(s),rootY(s),rootZ(s));joyX=joyZ=0;beginRootfall(study,s);
    immune=0;time=t;study.lane=lane;step(.01);
  };
  measure(pend.s-15,phase-.01,0);
  check(q.floorBar.visible && q.lead.visible && pend.a.visible &&
    abs(rootSwingLength*sin(q.arm.rotation.z)-1.94)<.001 &&
    abs(q.now.position.x-1.94)<.001 &&
    abs(q.lead.position.x-rootSwingCue(pend,time,pend.s-15,13.8))<.001 &&
    abs(rootSwingCue(pend,time,pend.s-15,11)-rootSwingCue(pend,time,pend.s-15,24))>.9);
  const hangerY=pend.a.position.y;
  measure(pend.s-.19,phase-.01,1.94);
  check(pend.hit && pend.a.position.y===hangerY);
  const afterHit=health;
  for(let i=0;i<5;i++)step(.01);
  check(health===afterHit);
  measure(pend.s-.19,phase-.01,-1.92);
  check(!pend.hit && health===afterHit);
  health=12;immune=1;hud();
  const at=20;
  p.set(rootX(at),rootY(at),rootZ(at));joyX=joyZ=0;beginRootfall(study,at);
  for(let i=0;i<24;i++)step(.01);
  const hipX=()=>.914*rootRideMix[13]+rootRideMix[15],neutral=hipX();
  joyX=.7;joyZ=-1;
  for(let i=0;i<33;i++)step(.01);
  check(study.carve>.55 && study.lean>.84 && hipX()>neutral+.08 &&
    abs(hero.blade.rotation.y)>2.5);
  p.set(rootX(at),rootY(at),rootZ(at));joyX=joyZ=0;beginRootfall(study,at);
  action("jump");for(let i=0;i<24;i++)step(.01);
  action("jump");
  let inverted=false;
  for(let i=0;i<47;i++){
    const hop=study.hop, up=i===0?10.35:study.up, s=study.s;
    step(.01);
    const m=hero.model.root,phi=m.rotation.x;
    // The waist stays fixed even while inverted, and the same gravity and
    // slide tangent drive the actual avatar throughout the animation.
    check(abs(m.position.y+rootWaist*cos(phi)-rootWaist)<.00001 &&
      abs(m.position.z+rootWaist*sin(phi))<.00001 &&
      abs(study.hop-max(0,hop+(up-.258)*.01))<.00001 &&
      abs(study.s-s-study.speed*.01)<.00001 &&
      abs(p.y-rootY(study.s)-study.hop)<.00001);
    inverted ||= cos(phi)<-.99;
  }
  check(inverted && hero.model.root.rotation.x===0);
  const spill=rootDropIn-3.1;
  p.set(rootX(spill),rootY(spill),rootZ(spill));beginRootfall(study,spill);
  joyX=joyZ=0;action("jump");
  let wentOver=false,crest=p.y,catchAt=0;
  for(let i=0;i<200 && study.ride;i++){
    const prev=p.y,up=study.up,wasAir=study.drop;
    step(.01);
    if(wasAir && study.drop)check(abs(p.y-prev-(up-.258)*.01)<.009);
    crest=max(crest,p.y);wentOver ||= study.drop && study.s>rootDropOut && p.y>rootY(study.s)+3;
    if(wasAir && !study.drop){catchAt=study.s;break;}
  }
  check(wentOver && study.ride && catchAt>rootDropOut && catchAt<1502 && crest>rootY(rootDropIn)+1);
  // A normal approach, not the global clock, guarantees an in-view apex.
  for(const pedal of [-1,0,1]){
    const approach=shark.s-43,fish=study.sharks[0];
    p.set(rootX(approach),rootY(approach),rootZ(approach));beginRootfall(study,approach);
    joyX=0;joyZ=pedal;immune=4;
    let seen=false,tell=false;
    for(let i=0;i<430 && study.s<fish.s+4;i++){
      step(.01);
      tell ||= fish.cue.visible && fish.s-study.s>21;
      seen ||= fish.a.visible && fish.frame.active && abs(fish.frame.u-.5)<.055 &&
        fish.s-study.s>=-1 && fish.s-study.s<9 && fish.frame.y>fish.y+.9;
    }
    check(tell && seen);
  }
  joyX=joyZ=0;
  load(11);
  const drop=rootfall;
  joyZ=-1;
  for(let i=0;i<900 && !drop.fall && mode==="play";i++)step(.01);
  joyZ=0;
  check(drop.fall>0 && !drop.ride && drop.s>rootGaps[0][0] && drop.s<rootGaps[0][1]);
  const healthOnDrop=health;
  for(let i=0;i<150 && drop.fall;i++)step(.01);
  check(!drop.fall && floor===drop.start && health===healthOnDrop-2);
  slideRoots();
  check(pathTo(p,door.position).length>4);
  for(const perch of drop.perches){
    checkpoint=perch;respawn();joyZ=-1;
    for(let i=0;i<110 && !drop.ride;i++)step(.01);
    joyZ=0;
    check(drop.ride && abs(drop.s-perch.vineLaunch)<.3 && checkpoint===perch);
  }
  load(12);check(!rootfall && checkpoint.z===0);
  console.log("The Rootfall: carving poses, predictable hinged spikes, ballistic waist-centred flips, shark phases, checkpoints and legacy route passed");
}

// Both banks, both maze routes and a boardwalk switchback must be
// playable with ordinary controls, not just reachable in the route graph.
{
  const west=[1,2,3,4,5,6,13,18,19,20,21,28,29,30,27];
  const east=[1,7,8,9,10,11,12,13,22,23,24,25,26,28,29,30,27];
  const switchback=[1,2,3,14,15,16,17,9,10,11,12,13,22,23,24,25,26,28,29,30,27];
  for(const path of [west,east,switchback]){
    start();load(11);checkpoint=rootSwamp.landing;respawn();health=13;
    const mire=rootSwamp, maze=mire.maze;
    check(rootfall.end===mire.landing && mire.split.save && mire.ring.save &&
      !blocks.length && pitKind===1 && pitY===swampWaterY &&
      goal===mire.goal && mire.q.length===31 && goal.y>4 && maze.threshold.save);
    const route=path.flatMap(i=>i===13?[mire.q[i],...(path===east?maze.east:maze.west)]:[mire.q[i]]);
    for(const dst of route){
      const from=floor;
      check(from.links.includes(dst));
      go(dst,11,true);
      if(floor!==dst)console.log("Mire jump miss",from.swamp,dst.swamp,p.toArray(),[dst.x,dst.y,dst.z],floor?.swamp);
      check(floor===dst && mode==="play");
    }
    go(door.position,11,true);
    check(level===12 && !rootSwamp && !rootfall && !harborTeeth.length && !enemies.some(e=>e.mimic?.mire));
  }
  load(11);
  const maze=rootSwamp.maze;
  check(maze.ends.length===10 && maze.ends.every(e=>e.q.links.length===1) &&
    maze.ends.filter(e=>e.kind==="diamond").length===3 &&
    enemies.filter(e=>e.mimic?.mire).length===3 && !locked());
  const empty=maze.ends.find(e=>e.kind==="empty").q;
  checkpoint=empty.links[0];respawn();go(empty,11);check(floor===empty);
  go(empty.links[0],11);check(floor===empty.links[0]);
  const gem=maze.ends.find(e=>e.kind==="diamond").q;
  const reward=loot.find(l=>l.q===gem),gold=goldCount;
  p.set(gem.x,gem.y,gem.z);floor=gem;step(.01);
  check(!loot.includes(reward) && goldCount===gold+500*mult());
  const mimic=enemies.find(e=>e.mimic?.mire),pad=mimic.q;
  p.set(pad.x,pad.y,pad.z+2.25);floor=pad;step(.01);
  check(mimic.mimic.mode==="dormant" && !mimic.mimic.art);
  p.z=pad.z+1.50;step(.01);
  check(mimic.mimic.mode==="rise" && mimic.a.name==="Bog Mimic" &&
    mimic.mimic.art.eyes.length>0 && !locked());
  const snare=plates.find(v=>v.q.mireMaze);
  p.set(snare.q.x,snare.q.y,snare.q.z);floor=snare.q;immune=dash=0;health=13;
  springPlates(.10);check(snare.lamp.visible && health===13);
  springPlates(.37);check(health===12 && snare.rack.scale.y>1);
  load(11);
  const h=harborTeeth[0];
  health=12;immune=dash=0;time=.78-h.offset;
  p.set(h.x,0,h.z);
  harborSharks();
  check(h.wake.visible && !h.a.visible && abs(h.wake.position.y-swampWaterY-.037)<.001);
  time=1.54-h.offset;
  const f=harborSharkFrame(h,time);
  p.set(f.x+h.dx,f.y-.64,f.z+h.dz);
  harborSharks();
  check(h.a.visible && health===10);
  checkpoint=rootSwamp.split;
  p.set(34,pitY-.02,-23);
  hitPool();advance(55);
  check(floor===checkpoint && health===8);
  console.log("Witchmire: both maze routes, dead-end diamonds, mimic reveal, spike plate, gate and poison recovery passed");
}
// Witchmire hunters are optional local encounters. Telegraphs lock before
// the attack moves, and a pair cannot start both dives at the same time.
{
  start();load(11);
  const local=enemies.filter(e=>e.mire),bats=local.filter(e=>e.mire.kind==="bat"),
    insects=local.filter(e=>e.mire.kind==="beetle");
  check(bats.length===6 && insects.length===4 && local.every(e=>e.hp===e.total && !e.boss && !e.ward) &&
    bats.every(e=>e.hp>2*4) && insects.every(e=>e.hp>2*6) && !locked());
  const bat=bats[0],partner=bats[1],h=bat.mire,b=bat.a.position;
  floor=bat.q;p.set(b.x+3,bat.q.y,b.z);h.timer=partner.mire.timer=0;
  vx=vz=0;health=13;immune=dash=0;
  mireHunterStep(bat,.01);mireHunterStep(partner,.01);
  check(h.mode==="wind" && bat.mark.visible && partner.mire.mode==="patrol");
  const ax=h.ax,az=h.az;
  p.set(h.startX+h.ax*3-h.az*2.7,h.aimY,h.startZ+h.az*3+h.ax*2.7);
  for(let i=0;i<95;i++){time+=.01;mireHunterStep(bat,.01);}
  check(health===13 && h.mode==="rest" && !bat.mark.visible && h.ax===ax && h.az===az);
  const beetle=insects[0],m=beetle.mire;
  floor=beetle.q;p.set(beetle.a.position.x+3,beetle.q.y,beetle.a.position.z);
  m.timer=0;vx=vz=0;
  mireHunterStep(beetle,.01);
  check(m.mode==="wind" && beetle.mark.visible &&
    mireHunterDamage(beetle,10,false,{})<5 &&
    mireHunterDamage(beetle,10,true,{})===10 &&
    mireHunterDamage(beetle,10,false,{dashStrike:true})===10);
  p.set(m.startX+m.ax*3,m.aimY,m.startZ+m.az*3);
  for(let i=0;i<105;i++){time+=.01;immune=0;mireHunterStep(beetle,.01);}
  check(health===10 && m.mode==="rest" && !beetle.mark.visible &&
    m.beetle.belly.visible && mireHunterDamage(beetle,10,false,{})===10);
  // A fresh charge clears under a genuine vertical jump, then the
  // exposed belly remains reachable by the regular player slash.
  load(11);
  const other=enemies.find(e=>e.mire?.kind==="beetle"),n=other.mire;
  floor=other.q;p.set(other.a.position.x+3,other.q.y,other.a.position.z);
  health=13;immune=dash=vx=vz=0;n.timer=0;
  mireHunterStep(other,.01);
  p.set(n.startX+n.ax*3,n.aimY+2.35,n.startZ+n.az*3);
  for(let i=0;i<102;i++){time+=.01;mireHunterStep(other,.01);}
  check(health===13 && n.mode==="rest");
  const o=other.a.position;
  p.set(o.x,o.y-.15,o.z+1.12);floor=other.q;
  lastX=0;lastZ=-1;
  attack=0;attackQueue=.17;
  advance(21);
  check(other.hp<other.total);
  load(12);check(!rootSwamp && local.every(e=>!enemies.includes(e)) &&
    enemies.filter(e=>e.mire).every(e=>e.q.village || e===jungle.queen));
  console.log("Witchmire hunters: pack turns, charge tell, sidestep/jump, single hit, armor, punish and cleanup passed");
}

// The Threadbound fights only on a clearing; the lane and emerging stakes
// are fixed once marked, and either a sidestep or a jump is a real answer.
{
  start();load(11);
  const local=enemies.filter(e=>e.threadbound);
  const e=local.find(e=>e.q===rootSwamp.q[29]),pad=e.q,h=e.threadbound;
  check(local.length===3 && local.every(e=>!e.boss && !e.ward && e.q.y>3) && !locked());
  const x=e.a.position.x,z=e.a.position.z+3.25;
  floor=pad;p.set(x,pad.y,z);health=13;immune=dash=vx=vz=0;h.t=0;
  duelStep(e,.01);
  check(h.mode==="stitch" && e.mark.visible && h.count>=4);
  const ax=h.ax,az=h.az;
  p.x+=1.62;
  for(let i=0;i<109;i++){time+=.01;duelStep(e,.01);}
  check(health===13 && h.mode==="rest" && ax===h.ax && az===h.az && !e.mark.visible);
  p.set(x,pad.y,z);h.mode="idle";h.t=0;duelStep(e,.01);
  for(let i=0;i<109;i++){time+=.01;immune=0;duelStep(e,.01);}
  check(health===11 && h.mode==="rest" && !e.mark.visible);
  h.mode="idle";h.t=0;duelStep(e,.01);p.y+=1.55;
  for(let i=0;i<109;i++){time+=.01;immune=0;duelStep(e,.01);}
  check(health===11 && h.mode==="rest");
  p.set(x,pad.y,z);h.mode="idle";h.t=0;duelStep(e,.01);
  check(e.mark.visible);threadboundRecover(e,.77);check(!e.mark.visible && h.mode==="rest");
  load(12);check(!rootSwamp && !enemies.includes(e) &&
    enemies.filter(v=>v.threadbound).every(v=>v.q.jungle && !local.includes(v)));
  console.log("The Threadbound: planted lane, sequential stakes, dodge/jump, single hit, recovery and no gate lock passed");
}


// Ground joins and canopy routes.
{
  start();load(12);
  const j=jungle;
  for(const g of j.sealGates)openVillageSeal(g);
  check(j.walkJoins.length>=60);
  let crossed=0;
  // Three lanes in both directions. No jumps, catches, or teleports after takeoff.
  for(const {front,back,x,w,near,far} of j.walkJoins)
    for(const [from,to,dir,edge] of [[front,back,-1,near],[back,front,1,far]])
      for(const lane of [0,-.32,.32]){
        health=13;immune=9999;floor=checkpoint=from;vy=vx=vz=hitStop=0;held=false;
        p.set(x+w*lane,from.y,edge-dir*3.65);
        joyX=0;joyZ=dir;
        for(let i=0;i<165 && floor!==to;i++){
          step(.01);
          if(!floor)throw Error("Lost footing between "+from.jungle+" and "+to.jungle);
          check(jumps===0 && mode==="play");
        }
        if(floor!==to)throw Error("Blocked walking from "+from.jungle+" to "+to.jungle+" at "+lane);
        crossed++;
      }
  const [a,b]=j.rooftops;
  check(!a.jungleWalk && !b.jungleWalk);
  const x=b.x-b.w*.5+.20,edge=a.z-a.d*.5;
  p.set(x,a.y,edge+.70);floor=checkpoint=a;vy=vx=vz=0;joyZ=-1;
  for(let i=0;i<28;i++)step(.01);
  joyZ=0;
  check(!floor && p.y<a.y-.10 && jumps===0);
  console.log("Level 12: "+crossed+" no-jump stair/threshold crossings, intended roof gap still open");
}
{
  start();load(12);
  const j=jungle,q=j.q,e=j.boss;
  check(pathTo(p,door.position).length>=15 && q.every(b=>pathTo(p,b)) &&
    pitY===-11.2 && pitKind===1 && q.filter(b=>b.save).length>=19 && e.choir && locked());
  for(const path of [j.paths[0].slice(0,15),[0,1,2,6,7,8,9,10,11,12,13,19,13,14,15,16,17]]){
    load(12);health=13;held=true;
    for(const i of path.slice(1)){
      const dest=jungle.q[i];go(dest,12);
      if(floor!==dest)console.log("Jungle route",i,p.toArray(),floor?.jungle,health);
      check(mode==="play" && floor===dest);
    }
    check(health>=3);
  }
  load(12);health=13;
  const h=jungle.breaths[0];floor=h.q;p.copy(h.a.position);immune=0;
  jungleHazards(.01);check(h.state==="tell" && health===13 && h.mark.visible);
  jungleHazards(.83);check(health===11 && h.state==="snap");
  immune=0;jungleHazards(.01);check(health===11);
  p.y+=1.2;h.state="tell";h.t=.01;h.hit=false;jungleHazards(.02);
  check(health===11 && !h.hit);
  p.z+=14;jungleHazards(.21);check(!h.mark.visible && h.state==="idle");
  const w=enemies.find(v=>v.widow),home=w.a.position.clone();
  p.set(home.x,home.y,home.z+2.6);floor=w.q;w.widow.t=0;
  jungleWidowStep(w,.01);
  check(w.widow.state==="wind" && w.mark.visible);
  const axis=[w.widow.ax,w.widow.az];p.x-=2.2;
  for(let i=0;i<96;i++)jungleWidowStep(w,.01);
  check(w.widow.state==="recover" && w.widow.ax===axis[0] &&
    w.widow.az===axis[1] && inside(w.q,w.a.position.x,w.a.position.z) && health===11);
  wardens=0; // Isolate the duel; the campaign above checks the three real ward fights.
  const c=jungle.boss,b=c.a.position;
  floor=checkpoint=goal;
  p.set(0,goal.y,goal.z+8);immune=0;health=13;held=false;
  const voice=c.choir;
  choirStep(c,.01);check(voice.state==="wake" && voice.entered);
  voice.state="open";voice.t=.01;c.hp=c.total*.5;
  choirStep(c,.02);check(voice.state==="break" && voice.t>1);
  for(let i=0;i<150;i++)choirStep(c,.01);
  const realm=jungle.rain.realm;
  check(realm.active && realm.a.visible && floor===realm.entry && p.y>goal.y+30 &&
    voice.phase===2 && voice.kind==="ring" && voice.sigil.visible && voice.state==="warn");
  p.set(0,realm.entry.y,realm.zone.z+7.35);
  for(let i=0;i<130;i++){immune=0;choirStep(c,.01);}
  check(health===12 && voice.hit && voice.reedWave.visible && voice.ringRadius>7);
  choirCue(c,"ring");p.y=realm.entry.y+1.36;health=13;
  for(let i=0;i<192;i++){immune=0;choirStep(c,.01);}
  check(health===13 && voice.echo && voice.kind==="steps" && voice.steps.state==="record" && !voice.reedWave.visible);
  returnChoirCourt(jungle);
  c.hp=c.total;voice.phase=1;voice.echo=false;
  p.set(b.x,b.y,b.z+1.6);immune=0;health=13;held=true;
  choirCue(c,"lane");const before=c.hp;
  advance(21);check(c.hp===before);
  c.choir.state="listen";c.choir.t=.14;
  duelChoir(c);
  check(!locked() && loot.filter(l=>l.kind==="diamond" && l.q===goal).length===3 &&
    !loot.some(l=>l.kind==="gift") && !c.choir.sigil.parent && !c.choir.reedWave.parent && !c.choir.waveLine.parent && jungle.rain.answered);
  p.set(door.position.x,goal.y,door.position.z+.3);floor=goal;
  for(let i=0;i<15 && level===12;i++)step(.01);
  check(level===13 && !jungle);
  console.log("The Hollow Canopy: both branches, cache, checkpoints, blooms, committed widow lunge, Choir and finale portal passed");
}
{
  start();load(12);wardens=0;
  const j=jungle,e=j.boss,c=e.choir,r=j.rain.realm;
  check(!r.active && !r.a.visible && r.pads.length===5 && r.pads.every(q=>q.choirIsland && platforms.includes(q)));
  enterChoirRealm(e);c.phase=2;c.entered=true;e.hp=33;
  const stand=(y=0)=>{
    c.state="listen";c.t=1;floor=r.heart;
    p.set(r.zone.x+.31,r.heart.y+y,r.zone.z+2.42);
    health=13;immune=0;vx=vy=vz=0;
  };
  stand();
  choirCue(e,"palms");
  check(r.palms.every(h=>h.edge.visible && !h.ghost.visible));
  const planned=r.palms.map(o=>[o.x,o.z]);
  for(let i=0;i<130;i++){immune=0;choirStep(e,.01);}
  check(health===11 && r.palms[0].hit && !r.palms[1].hit && planned.every(([x,z],i)=>r.palms[i].x===x && r.palms[i].z===z));
  stand(1.41);choirCue(e,"palms");
  for(let i=0;i<175;i++){immune=0;choirStep(e,.01);}
  check(health===13 && r.palms.every(h=>!h.hit));
  stand();choirUnveiling(e,r);const first=r.focusPad;
  check(r.beacon.visible && c.state==="manifest" && first===r.right);
  for(let i=0;i<97;i++)choirStep(e,.01);
  check(c.state==="open" && inside(first,e.a.position.x,e.a.position.z,-.5));
  choirUnveiling(e,r);check(r.focusPad===r.left);
  // A missed landing costs health but never reloads the earthly fight.
  const hp=e.hp;
  p.set(7.7,r.zone.y-4.39,r.zone.z);floor=null;vy=-14;
  step(.01);check(sinking>.90 && r.active);
  for(let i=0;i<170 && sinking;i++)step(.01);
  check(r.active && floor===r.entry && e.hp===hp && health===11 && c.state==="listen");
  // Climb the east tusk, then verify both locked fans in the finale.
  stand();c.state="open";c.t=.01;e.hp=e.total*.235;c.phase=2;
  choirStep(e,.02);check(c.state==="grasp" && r.grasp.active);
  held=false;health=10;climbGrasp(e,1);
  check(c.phase===3 && c.state==="split" && !landings.some(q=>q.grasp));
  health=13;immune=0;p.set(.31,r.zone.y,r.zone.z+2.42);floor=r.heart;
  for(let i=0;i<167;i++)choirStep(e,.01);
  const a=c.spoke;check(c.state==="wheel" && !c.echo);
  for(let i=0;i<151;i++){immune=0;choirStep(e,.01);}
  check(health===11 && c.echo && abs(c.spoke-a-pi/8)<.001);
  for(let i=0;i<105;i++){immune=0;choirStep(e,.01);}
  check(health===11 && c.state==="manifest" && r.focusPad);
  for(let i=0;i<95;i++)choirStep(e,.01);
  floor=r.focusPad===r.left?r.right:r.left;p.set(floor.x,floor.y,floor.z);
  for(let i=0;i<12;i++){immune=0;choirStep(e,.01);}
  check(health===10 && c.falseHit);
  stand(1.2);wheelCue(e);
  for(let i=0;i<144;i++)choirStep(e,.01);
  check(health===13 && c.hit);
  console.log("Eightfold Mouth: phase lock, two fixed fans, safe wedge, vault and one false-face hit passed");
  returnChoirCourt(j);
  check(!r.active && !r.a.visible && floor===j.court && p.y===j.court.y);
  const score0={index:0,at:0,duel:2,realm:true,salt:13},notes=[];
  for(let i=0;i<28;i++)scoreTick(score0,12,0,.42,(s,t,id,rate,amp,duration)=>notes.push({t,id,rate,amp,duration}));
  check(notes.some(n=>n.id===19) && notes.filter(n=>n.id===20).length===6 &&
    notes.every(n=>n.rate>0 && n.amp>0 && n.duration>0));
  console.log("Transcendent Court: true gaps, fixed palm strikes, alternating openings, phase checkpoint and counterpoint passed");
}

{
  start();load(12);
  const j=jungle, t=time, route=j.paths[0].map(i=>j.q[i]);
  check(j.districts.length===6 && route.length>=58 && goal.villageRadius===18.4 &&
    door.position.z>-940 && door.position.z<-850 && j.dartTotems.length>=18 && j.sentries.length===3 &&
    j.huts.length>=20 && enemies.filter(v=>v.folk).length===19 &&
    !inside(goal,goal.x+16,goal.z+16,0) && inside(goal,0,goal.z+17.9,0));
  check(enemies.filter(v=>v.mire?.kind==="bat").length===4 &&
    enemies.filter(v=>v.mire?.kind==="beetle").length===10);
  check(j.sealGates.every(g=>fixtures.includes(g.blocker) && !g.open));
  // Isolate map traversal here; low-level gate state is exercised below.
  for(const g of j.sealGates)openVillageSeal(g);
  for(const q of route.slice(1)){
    // Isolate map traversal here. The full campaign above fights all three seals.
    health=13;immune=9999;go(q,12);
    if(floor!==q)console.log("Village continuity",q.jungle,floor?.jungle,p.toArray());
    check(floor===q && mode==="play");
  }
  check(time-t>=114 && time-t<145 && checkpoint===goal && locked());
  for(const zone of j.districts.filter(d=>d.side.length)){
    const q=zone.route[2];p.set(q.x,q.y,q.z);floor=checkpoint=q;vx=vz=0;
    for(const a of [...zone.side,zone.route[4]]){
      health=13;immune=9999;go(a,12);check(floor===a);
    }
  }
  // The crossing has real support; both optional terrain routes rejoin by
  // moving and jumping, not by an invisible collision plane.
  check(route.includes(j.bridge) && j.bridge.links.length===2 &&
    villageWaterHeight(j, j.bridge.x, j.bridge.z)===j.creek.y);
  for(const path of j.paths.filter(a=>j.q[a[1]].villageFeature)){
    const [start,...rest]=path.map(i=>j.q[i]);
    p.set(start.x,start.y,start.z); floor=checkpoint=start;vx=vz=0;
    for(const a of rest){
      health=13;immune=9999;go(a,12);
      if(floor!==a)console.log("New forest route",a.jungle,p.toArray(),floor?.jungle);
      check(floor===a && mode==="play");
    }
  }
  p.set(j.creek.x+23,j.creek.y+.04,j.creek.z+2);
  floor=null;vx=vz=hitStop=0;vy=-8;step(.02);
  check(!sinking && floor===j.bank && p.equals(j.safe) && health===13);
  sinking=0;fallFade=0;
  const loom=j.loom;
  check(j.ashStair.length===3 && j.ashStair.every(x=>route.includes(x)) &&
    loom.path.every((q,i)=>!i || q.links.includes(loom.path[i-1])) &&
    loom.upper-loom.low>=6.8 && !route.includes(loom.car));
  const [approach,dock,car,high,ridge,drop,lookout,rejoin]=loom.path;
  p.set(approach.x,approach.y,approach.z);floor=checkpoint=approach;
  hitStop=0;vx=vy=vz=0;health=13;immune=9999;
  for(const a of [dock,car]){
    go(a,12);
    if(floor!==a)console.log("Loom approach",a.jungle,p.toArray(),floor?.jungle);
    check(floor===a);
  }
  advance(245,()=>loom.state==="crest");
  check(floor===car && abs(p.y-loom.upper)<.06 && loom.crest.visible);
  for(const a of [high,ridge,drop,lookout,rejoin]){
    go(a,12);
    if(floor!==a)console.log("Loom rooftop",a.jungle,p.toArray(),floor?.jungle);
    check(floor===a && mode==="play");
  }
  p.z+=80;loomStep(loom,.01);
  check(loom.state==="dock" && car.y===loom.low && !car.a.visible);
  const w=j.sluice;
  check(j.rooftops.length===3 && j.rooftops.every(q=>route.includes(q) &&
    q.villageFeature==="rafter" && q.links.length===2) && route.length>=61);
  const armSluice=(x,y)=>{
    p.set(x,y,w.z);floor=w.q;health=13;immune=dash=0;w.state="idle";sluiceStep(j,.01);
    check(w.state==="warn" && w.mark.visible && w.eye.visible && health===13);
  };
  armSluice(w.q.x,w.y);
  for(let i=0;i<110;i++){immune=0;sluiceStep(j,.01);}
  check(health===12 && w.tagged && w.beam.visible);
  armSluice(w.q.x,w.y+1.68);
  for(let i=0;i<115;i++){immune=0;sluiceStep(j,.01);}
  check(health===13 && !w.tagged && w.state==="rest" && !w.mark.visible);
  p.z+=34;sluiceStep(j,.01);
  check(w.state==="idle" && !w.beam.visible && !w.shaft.visible);
  const [harmless,harmful]=j.echoPorches;
  check(!harmless.e.damage && harmful.e.damage===1 &&
    j.court.z<harmful.e.q.z && harmful.e.q.z<harmless.e.q.z);
  for(const [scene,avoid] of [[harmless,false],[harmful,false],[harmful,true]]){
    const e=scene.e,pad=e.q;
    parkChoirEcho(e);scene.used=false;
    p.set(pad.x,pad.y,scene.z);floor=pad;health=13;immune=dash=0;
    for(let i=0;i<118;i++){
      p.x=pad.x+min(2,i*.02);immune=0;choirApproachStep(j,.01);
    }
    const saved=e.marks.map(m=>[m.x,m.z]);
    check(saved[0][0]<saved[2][0] && scene.used && e.captured===3);
    p.set(saved[2][0],pad.y+(avoid?1.12:0),saved[2][1]);
    for(let i=0;i<12;i++){immune=0;choirApproachStep(j,.01);}
    check(e.index===2 && e.marks[2].throat.visible && e.marks.every((m,i)=>m.x===saved[i][0] && m.z===saved[i][1]));
    for(let i=0;i<74;i++){immune=0;choirApproachStep(j,.01);}
    check(e.state==="idle" && health===13-(avoid?0:e.damage) &&
      e.marks.every(m=>!m.a.visible));
  }
  console.log("The Choir's remembered steps lock at three positions, reverse in order, and can be jumped.");
  const h=j.dartTotems[0];
  const arm=()=>{p.set(h.x+h.ax*3,h.q.y,h.z+h.az*3);floor=h.q;health=13;immune=dash=0;};
  arm();h.state="idle";villageDartStep(j,.01);
  check(h.state==="tell" && h.mark.visible && health===13);
  for(let i=0;i<190;i++){immune=0;villageDartStep(j,.01);}
  check(health===12 && h.tagged);
  arm();h.state="idle";villageDartStep(j,.01);p.y+=1.2;
  for(let i=0;i<190;i++){immune=0;villageDartStep(j,.01);}
  check(health===13);
  p.z+=40;villageDartStep(j,.01);
  check(h.state==="idle" && !h.mark.visible && !h.darts.some(v=>v.visible));
  load(12);
  const gate=jungle.sealGates[0];
  p.set(gate.q.x,gate.q.y,gate.z+1.5);
  check(solidAt(p.x,gate.z) && !gate.open);
  enemies.splice(enemies.indexOf(gate.guard),1);
  villageSeals(jungle);time+=.71;villageSeals(jungle);
  check(gate.open && !solidAt(p.x,gate.z) && !gate.gate.visible);
  load(13);check(!jungle && !enemies.some(e=>e.folk));
  console.log("Village: compact main route, three loops, six districts, circular court and fair dart volleys passed");
}

{
const play=(duel,canopy,hp)=>{
 const s={index:0,at:0,duel,canopy},hits=[],ends=[];
 let peak=0;
 for(let i=0;i<140;i++)scoreTick(s,12,.45,hp,(_,at,k,r,a,len)=>{
   if(!Number.isFinite(r*at*a*len) || r<=0 || a<=0 || len<=0 || k<0 || k>23)throw Error('Bad note');
   hits.push(k);ends.push(at+len);peak=max(peak,ends.filter(x=>x>at).length);
 });
 if(peak>11 || hits.length<45)throw Error('Bad density '+[peak,hits.length]);
 return {seconds:s.at,slots:[...new Set(hits)].sort()};
};
const roots=play(0,false,1),crown=play(0,true,1),battle=play(2,true,1),fury=play(2,true,.42);
if(!(roots.seconds>crown.seconds && battle.seconds>fury.seconds && roots.slots.includes(9) && fury.slots.includes(15)))throw Error('Form');
console.log('Canopy and Choir score voices/cadences',roots,crown,battle,fury);

}

{
  start();load(12);
  const bay=jungle.districts[0].route[1];
  time=0; // Sample the idle jaw at the same point in its breathing cycle.
  const e=villageFolk(bay,0,0,1),h=e.folk,b=e.a.position;
  const station=(health0=13)=>{
    health=health0;level=12;dash=immune=0;
    b.set(bay.x,bay.y,bay.z);floor=bay;p.set(b.x,b.y,b.z+2.6);
    e.a.rotation.y=0;h.mode="seek";h.t=.5;h.dodgeCD=0;h.frenzy=0;
    h.charged=false;e.mark.visible=false;
  };
  const nudge=(n)=>{for(let i=0;i<n;i++){time+=.01;villageFolkStep(e,.01);}};
  station();
  check(h.frame.scale.x===1 && h.eyes.length===2 && h.jaw.rotation.x>.35 &&
    !h.legs && !h.arms);
  check(!villageFolkDodge(e,{aim:0,heavy:true}) && !villageFolkDodge(e,{aim:0,dashStrike:true}));
  check(villageFolkDodge(e,{aim:0}) && !villageFolkDodge(e,{aim:0}) && h.mode==="dodge");
  nudge(22);
  check(h.mode==="recover" && abs(b.x-bay.x)>1.05 && inside(bay,b.x,b.z,-.6) &&
    h.dodgeCD>1 && !villageFolkDodge(e,{aim:0}));
  station();e.hp=e.total*.5;h.t=0;
  nudge(1);
  check(h.mode==="wind" && h.frenzy===3 && e.mark.visible && h.charged);
  let tells=1,charges=0,previous=h.mode;
  // A leap and lateral reposition should give access to the full recovery.
  for(let i=0;i<200 && h.mode!=="recover";i++){
    p.set(bay.x+2.05,bay.y+1.33,bay.z+2.40);
    nudge(1);
    if(h.mode!==previous){
      if(h.mode==="wind")tells++;
      if(h.mode==="lunge")charges++;
      previous=h.mode;
    }
  }
  check(tells===3 && charges===3 && health===13 && h.mode==="recover" && h.t>1.16 &&
    !e.mark.visible && !villageFolkDodge(e,{aim:0}));
  station();e.hp=e.total*.5;h.t=0;nudge(1);villageFolkRecover(e);
  check(h.mode==="recover" && h.frenzy===0 && !e.mark.visible);
  console.log("Grinfolk: oversized jaws, limited ordinary-cut dodge, heavy punish, three independent frenzy tells and leap counterplay passed");
}

{
  start();load(12);
  const bugs=enemies.filter(e=>e.mire?.kind==="beetle" && !e.mire.brood);
  check(bugs.length===9 && bugs.every(e=>e.a.name==="Graveshell" && e.mire.beetle.feet.length===2));
  const e=bugs[0],h=e.mire,b=e.a.position,q=e.q;
  p.set(b.x,q.y,b.z+3.25);floor=q;
  health=13;immune=0;h.timer=0;e.a.rotation.y=0;
  mireHunterStep(e,.01);
  check(h.mode==="wind" && e.mark.visible && !h.beetle.belly.visible &&
    abs(mireHunterDamage(e,10,false,{})-4.7)<.00001);
  p.y=q.y+2.42;
  for(let i=0;i<101;i++){time+=.01;mireHunterStep(e,.01);}
  check(health===13 && h.mode==="rest" && !e.mark.visible && h.beetle.belly.visible &&
    h.beetle.halves[1].position.x>.28 && mireHunterDamage(e,10,false,{})===10);
  load(11);
  check(enemies.filter(e=>e.mire?.kind==="beetle").every(e=>e.a.name==="Mire Stag" && !e.mire.beetle.canopy));
  console.log("Graveshell: nine new silhouettes, readied charge, jump counterplay, protected front and open recovery passed");
}

// Two real village encounters share an opening. The cast can miss on its
// own, and catching it doesn't force damage from the biter.
{
  start();load(12);
  const j=jungle,q=j.districts[0].route[2],chill=j.chill,
    mage=enemies.find(e=>e.q===q && e.threadbound),h=mage.threadbound,f=h.frost,
    biter=h.partner,b=mage.a.position;
  check(f && h.staffTip && biter?.folk.partner===mage &&
    enemies.filter(e=>e.threadbound?.partner).length===2);
  const home=b.clone();
  const setup=()=>{
    b.copy(home);p.set(b.x,q.y,b.z+5.25);
    floor=checkpoint=q;vx=vy=vz=dash=dc=jumps=buffer=0;
    health=13;immune=0;hitStop=0;held=false;h.mode="idle";h.t=0;
    clearJungleChill();chill.lockout=0;
    f.cool=0;cancelThreadFrost(mage,true);
    biter.folk.mode="seek";biter.folk.pounceBeat=0;
    check(threadFrostCue(mage) && h.mode==="frost" && f.glint.visible && !f.bolt.visible);
  };
  const nudge=(n)=>{for(let k=0;k<n;k++){time+=.01;threadboundStep(mage,.01);frostFloorStep(j,.01);}};
  setup();
  nudge(34);const lock=f.aim.clone();
  p.x+=1.75;nudge(32);
  check(f.aim.equals(lock) && biter.folk.pounceBeat>1 && f.life>0 && !f.glint.visible);
  nudge(66);check(health===13 && chill.time===0 && !f.bolt.visible);
  setup();nudge(96);
  check(chill.time>.54 && health===13 && chill.crust.visible && !frostFeet());
  action("jump");step(.01);check(chill.time===0 && vy>0 && !chill.crust.visible);
  setup();nudge(96);check(chill.time>0);
  action("dash");check(chill.time===0 && dash>0 && !chill.crust.visible);
  setup();nudge(24);threadboundRecover(mage,.77);
  nudge(61);check(!f.glint.visible && f.life===0 && chill.time===0);
  setup();nudge(65);
  check(f.life>0);
  const pin=f.bolt.position.clone().addScaledVector(f.v,.06);
  const wall={x:pin.x,z:pin.z,w:1.04,d:1.04,bottom:q.y,top:q.y+3.45};
  fixtures.push(wall);nudge(18);fixtures.pop();
  check(!f.bolt.visible && chill.time===0);
  setup();nudge(96);check(chill.time>0);respawn();
  check(chill.time===0 && chill.lockout===0 && !f.bolt.visible);
  console.log("Frost duo: two placements, committed aim, sidestep, pounce handoff, zero damage, jump and dash breaks, interrupt, solid cover and respawn passed");
}

// The first visible jaw is on the compulsory hamlet road. Run the exact
// same two jumps and approach with and without reacting to the lane.
{
  for(const jump of [false,true]){
    start();load(12);
    const t=jungle.dartTotems[0],q=jungle.districts[0].route[1],
      previous=jungle.districts[0].route[0],after=jungle.districts[0].route[2];
    check(t.q===q && previous.links.includes(q) && q.links.includes(after));
    enemies.length=0; // Isolate the lane, not the general combat elsewhere.
    health=13;immune=0;p.set(previous.x,previous.y,previous.z);floor=previous;vx=vz=0;
    go(q,12,jump);
    check(floor===q && t.state==="fire" && t.mark.visible &&
      t.darts.some(d=>d.visible) && health===13 && p.z>t.z);
    go(after,12,jump);
    check(floor===after && health===(jump?13:12));
  }
  console.log("The main Hamlet lane fires before the player crosses; jumping clears the salvo.");
}

// Both courts use the same collision simulation in WebGL and Canvas.
{
  start();load(12);
  const j=jungle,e=j.boss,c=e.choir,q=j.court;
  check(j.offerings.length===21 && plates.filter(v=>v.q.host).length===6);
  const goldBefore=goldCount;
  health=8;
  for(const o of j.offerings.slice(0,3)){
    p.copy(o.a.position);p.y=o.q.y;
    takeSun(j);check(!o.taken);
    p.y+=1.55;dc=1;takeSun(j);takeSun(j);
    check(o.taken && !o.a.visible && dc===0);
  }
  check(goldCount===goldBefore+250 && health===10);
  floor=q;wardens=0;immune=0;p.set(0,q.y,q.z+5);
  c.entered=true;choirCue(e,"lane");const before=e.a.position.clone();
  p.x=5;
  for(let i=0;i<130;i++)choirStep(e,.01);
  check(c.kind==="ring" && c.state==="warn" && e.a.position.z>before.z+7 &&
    e.a.position.x===before.x && health===10);
  p.y=q.y+1.5;dc=1;
  for(let i=0;i<144;i++)choirStep(e,.01);
  display();
  check(c.vaulted && dc===0 && j.rain.teeth.visible && health===10);
  for(let i=0;i<60;i++)choirStep(e,.01);
  display();check(c.state==="open" && !j.rain.teeth.visible && c.throat.visible);
  console.log("Sun seals, locked rush, vault reward and throat opening passed");
}

// Reach both side shrines and both exits of the maze using real movement.
{
  start();load(12);
  const j=jungle,e=j.queen,h=e.mire,clutch=h.brood;
  const forks=j.paths.filter(path=>j.q[path[0]].maze);
  check(forks.length===4 && j.maze.size>30 && j.scythes.length===16);
  const entry=j.maze.get("41");
  floor=entry;p.set(entry.x,entry.y,entry.z);
  moveAlong("z",-7);
  check(p.z>entry.z-3.5 && !solidAt(p.x,p.z));
  for(const path of forks){
    const first=j.q[path[0]];
    floor=first;p.set(first.x,first.y,first.z);
    vx=vz=vy=0;immune=9999;
    for(const i of path.slice(1)){
      const q=j.q[i];go(q,12);check(floor===q);
    }
  }
  check(e.hp===e.total*.5 && chests.filter(c=>c.husk && c.open>0).length===2);
  const w=j.scythes[0];
  health=13;immune=dash=0;time=0;
  p.set(w.x+2,w.q.y,w.z);floor=w.q;vx=vy=vz=hitStop=0;step(.01);
  check(health===11 && w.cool>0);
  immune=w.cool=0;p.y+=1.2;bladeStep(j,.01);
  check(health===11 && !w.cool);
  const q=e.q;
  p.set(q.x,q.y,q.z+2);floor=q;vx=vz=0;
  layClutch(e);
  check(clutch.eggs.every(o=>o.mark.visible));
  const target=clutch.eggs[2].mark.position.clone();
  p.z+=4;
  hatchStep(e,.83);
  check(clutch.eggs[2].mark.position.equals(target) && health===11);
  hatchStep(e,.4);check(!clutch.clutch.visible);
  layClutch(e);hatchStep(e,.83);check(health===9);
  console.log("Drowned Teeth forks, two stolen hearts, scythe clearance and Queen egg locks passed");
}
{
  start();load(12);wardens=0;health=13;
  const e=jungle.boss,r=jungle.rain.realm;
  enterChoirRealm(e);e.choir.phase=2;e.choir.entered=true;beginGrasp(e,r);
  const h=r.grasp;
  h.cuts=2;enterViscera(e,h);
  const v=h.organs;
  function standAt(pos){
    p.copy(pos);floor=v.rooms.find(q=>inside(q,p.x,p.z));
    vx=vy=vz=dash=dc=attack=buffer=0;
  }
  // Standing inside a ring and spamming the old controls must not charge it.
  standAt(v.veins[0].pos);held=true;
  for(let i=0;i<152;i++){if(i===12)action("jump");step(.01);}
  held=false;
  check(!v.charge && !v.count);
  standAt(v.veins[0].pos);action("dash");step(.01);check(v.charge===1);
  standAt(v.center);veinTrial(v,3.56);check(!v.charge);
  organPlunge(v);check(!v.finished);
  standAt(v.bells[0].pos);visceraStep(v,.01);
  for(let i=0;i<320;i++)visceraStep(v,.01);
  standAt(v.bells[(v.pattern[0]+1)%3].pos);organPlunge(v);
  check(v.demo>3 && !v.played && !v.count);
  standAt(v.mirrors[0].pos);v.room=organRoom(v);v.hunter.position.copy(p);
  for(let i=0;i<132;i++)eyeTrial(v,.01);
  check(v.locked);p.x+=4;
  for(let i=0;i<72;i++)eyeTrial(v,.01);
  check(v.mirrors[0].broken && v.stun>6);
  respawn();
  check(v.active && floor===v.hub && v.mirrors[0].broken);
  returnChoirCourt(jungle);
  check(!v.a.visible && !landings.some(q=>q.grasp));
  console.log("Still Heart: melee lockout, dash expiry, wrong pitch, fixed gaze, hunter stun and recovery passed");
}
{
  start();load(12);
  const plants=enemies.filter(e=>e.plant),e=plants[0],h=e.plant;
  check(plants.length===6 && plants.filter(e=>e.q.maze).length===2);
  floor=e.q;p.copy(h.root);p.z+=2;vx=vz=immune=dash=0;health=12;
  pitcherStep(e,.01);
  check(h.state==="rear" && e.mark.visible);
  const aim=h.tip.clone();
  p.x-=3;
  for(let i=0;i<60;i++)pitcherStep(e,.01);
  check(health===12 && h.state==="rest" && aim.equals(h.tip));
  p.copy(aim);
  for(let i=0;i<210 && !jungle.caught;i++)pitcherStep(e,.01);
  check(jungle.caught===e && health===11 && h.state==="chew");
  pitcherStep(e,.05);check(h.chews===1 && h.jaws[0].rotation.x>0);
  dash=.1;pitcherStep(e,.01);
  check(!jungle.caught && h.state==="rest" && health===11);
  dash=0;
  const foe=villageFolk(floor,-5,0,1),f=foe.folk;
  p.set(floor.x+5,floor.y,floor.z);
  let span=1,airborne=false;
  for(let i=0;i<90 && f.leaps<4;i++){
    const n=f.leaps;
    villageFolkStep(foe,.01);
    if(f.leaps>n){check(f.span<span);span=f.span;}
    airborne ||= foe.a.position.y>floor.y+.15;
  }
  check(airborne && f.leaps===4);
  console.log("Pitchers commit, miss, chew once and release on dash. Grinfolk hops accelerate.");
}
{
  const v={room:0,done:[],pattern:[2,1,0,2]},s={index:0,at:0,out:{gain:{setTargetAtTime(){}}}};
  const notes=[],hits=[],play=(_,at,id,rate)=>notes.push([id,rate]),metal=(_,at,id)=>hits.push(id);
  let previous=0;
  for(let stage=1;stage<=5;stage++){
    notes.length=hits.length=0;
    for(let i=0;i<128;i++)ritualTick(s,stage,v,play,metal);
    check(s.bpm>previous && hits.includes(0) && hits.includes(3));
    previous=s.bpm;
    const ids=notes.map(n=>n[0]);
    check(ids.includes(9)===(stage>=2) && ids.includes(20)===(stage>=4) && ids.includes(16)===(stage===5));
  }
  const bass=notes.filter(n=>n[0]===16);
  check(v.pattern.every((pitch,i)=>abs(bass[i][1]*110-bonePitches[pitch])<.001));
  v.room=1;notes.length=hits.length=0;
  for(let i=0;i<16;i++)ritualTick(s,4,v,play,metal);
  check(s.hushed && !notes.length && hits.length && hits.every(id=>id===3));
  console.log("Five Choir tempos, orchestration, silent bell backing and final pitch recall passed");
}
{
  start();load(14);
  const t=tribunal,gate=t.presses[0];
  check(t.presses.length===30 && t.rams.length===2 && !enemies.length);
  p.x=gate.x;t.clock=gate.period-gate.offset-.07;
  health=13;immune=4;
  action("dash");step(.01);
  check(t.failed && health===11);
  for(let i=0;i<55;i++)step(.01);
  check(!t.failed && floor===t.start && health===11 && dash<=0);
  t.clock=gate.period-gate.offset;
  p.x=gate.x-gate.w*.5-.25;joyX=1;action("dash");
  for(let i=0;i<17;i++)step(.01);
  check(p.x<gate.x-gate.w*.5 && health===11 && !t.failed);
  joyX=0;checkpoint=platforms.find(q=>q.save && q.x===214);respawn();
  p.x=221;
  for(let i=0;i<160 && !t.failed;i++)step(.01);
  check(t.failed && health===9);
  for(let i=0;i<60;i++)step(.01);
  check(p.x===214 && t.rams.every(r=>r.elapsed<0));
  checkpoint=platforms.find(q=>q.save && q.x===282);respawn();
  const beforeFall=health;p.x=291;
  for(let i=0;i<180 && !t.failed;i++)step(.01);
  check(t.failed && health===beforeFall-2);
  for(let i=0;i<60;i++)step(.01);
  check(p.x===282 && t.flight<0);
  load(0);check(!tribunal);
  console.log("The Unseeing King: dash cannot phase through stone, crush, ram, avalanche reset and cleanup passed");
}

{
  start();load(15);health=13;relics=3;
  const c=court, h=c.traps[0], S=courtPitch;
  const place=(i,j)=>{floor=c.tile(i,j);p.set(floor.x,0,floor.z);};
  for(const w of c.wards)for(const {cell} of w.doors)check(solidAt(cell.x,cell.z));
  const first=c.wards[0];
  place(first.q.i,first.q.j);advance(70);
  check(first.taken && !first.marks.visible && locked() && first.doors.every(d=>!solidAt(d.cell.x,d.cell.z)));
  place(0,1);
  c.clock=h.period-h.offset;windCourt(0);
  joyZ=-1;action("dash");advance(16);joyZ=0;
  check(!c.failed && health===13 && p.z>h.q.z+2.12);
  respawn();place(0,2);
  c.clock=h.period-h.offset-.144;windCourt(0);
  check(h.warn && h.tell.visible);
  action("dash");advance(15);
  check(c.failed && health===11);
  advance(60);check(!c.failed && floor===c.tile(0,0));
  check(first.taken && first.doors.every(d=>!solidAt(d.cell.x,d.cell.z)));
  place(3,14);advance(95);
  check(c.failed && health===9);
  advance(65);
  check(!c.failed && c.run<0 && !c.ram.visible);
  place(-5,4);step(.01);check(c.failed && health===7);
  advance(60);place(-5,4);p.y=1.84;floor=null;step(.01);
  check(!c.failed && health===7);
  // Check a complete cycle in place, then sidestep or jump the same cue.
  load(15);health=13;
  const stand=q=>{floor=q;p.set(q.x,0,q.z);vx=vy=vz=dash=immune=0;};
  for(const trap of court.plates){
    stand(trap.q);tickCourtPlates(court,.01);
    check(trap.tell.visible);
    for(let i=0;i<80;i++)tickCourtPlates(court,.01);
    check(trap.spent && health===12 && (trap.darts ? poison>0 : trap.lift.position.y>0));
    health=13;poison=0;
    for(let i=0;i<155;i++)tickCourtPlates(court,.01);
    check(trap.spent && !trap.tell.visible);
    p.x+=2;tickCourtPlates(court,.01);check(trap.t<0);
    stand(trap.q);
    tickCourtPlates(court,.01);p.y=1.6;floor=null;
    for(let i=0;i<232;i++)tickCourtPlates(court,.01);
    check(health===13 && !trap.spent);
  }
  const saw=court.traps.find(h=>h.kind==="saw");
  stand(saw.q);windCourt(0);
  p.z+=saw.axle.position.z;
  p.y=1.3;check(!courtHit(p.x,p.z) && health===13);
  p.y=0;check(!courtHit(p.x,p.z) && health===12 && !court.failed);
  console.log("Retracting shutters, pressure darts, safe jumps and one-heart sliding saw passed");
  load(0);check(!court && camera.far===180 && !fixtures.some(q=>q.curtain));
  console.log("Closed stone stops a dash, closing teeth crush, chase reset, roller clearance and court teardown passed");
}

// Both bonus coins are independent. Climb with real bell inputs, then
// run all four rooms with the normal combat and collision code.
{
  start();
  bonusFor(16).found=false;
  const first=casualAvailable(14);
  labSession={};openLab();
  check(!casualAvailable(16) && !launchLab(16));
  for(const g of labGates.filter(g=>bonusFor(g.n))){
    check(inside(goal,g.x,g.z,-.5) && !solidAt(g.x,g.z));
    floor=goal;p.set(g.x,0,g.z);step(.01);
    check(nearLabGate()===g);
  }
  labSession=null;
  load(6);goldCount=215;health=12;relics=1;
  const item=loot.find(l=>l.bonus?.level===16);
  const origin=world, mobs=enemies, save=checkpoint, clockStart=clockAt, times=splits.slice();
  floor=item.q;p.set(floor.x,floor.y,floor.z);
  joyX=joyZ=-1;
  for(let i=0;i<120;i++){
    if(i===0||i===56)action("jump");
    step(.01);
  }
  const pickupPoint=p.clone(),before=run;
  check(bonusPortal && casualAvailable(16) && !loot.includes(item) && casualAvailable(14)===first);
  advance(90,()=>!bonusPortal);
  check(level===16 && health===12 && lifeLimit()===12 && relics===1 && goldCount===215);
  clearFlensing();
  check(!labSession && level===6 && !bonusTrip && world===origin && enemies===mobs && checkpoint===save &&
    !loot.includes(item) && p.equals(pickupPoint) && goldCount>=1315 && health<=12 && health>0 &&
    run>before+20 && clockAt===clockStart && JSON.stringify(times)===JSON.stringify(splits));
  advance(110);check(floor && !sinking);
  load(6);check(loot.some(l=>l.bonus));
  labSession={};openLab();
  const gate=labGates.find(g=>g.n===16);
  floor=goal;p.set(gate.x,0,gate.z);
  check(nearLabGate()===gate && gate.available);
  action("heavy");
  clearFlensing();
  check(labHall && !bonusTrip);
}
function clearFlensing(){
  const t=tribunal;
  check(level===16 && t.mass && locked());
  let leaps=0, tide=false;
  for(let i=0;i<9000 && level===16 && mode==="play";i++){
    const room=t.rooms[t.index],prev=t.rooms[t.index-1];
    const e=enemies.slice().sort((a,b)=>gap(a.a.position)-gap(b.a.position))[0];
    joyX=e?gap(e.a.position)<1.9?0:Math.sign(e.a.position.x-p.x):1;
    if(!e && prev && room && floor===prev.q && p.x>=prev.right-1.42){action("jump");leaps++;}
    held=!!e;
    if(e && attack<=.02 && (enemies.length>1 || e.big) && floor)action("heavy");
    if(e?.wing && floor && gap(e.a.position)<3)action("jump");
    if(e?.king && e.mode==="wind" && e.cd<.22 && floor)action("jump");
    step(.01);
    tide ||= t.bolts.length>0;
    if(level===16)check(p.z===0 && (!room || p.x<room.right));
  }
  held=false;joyX=joyZ=0;
  check(!tribunal && t.index===4 && t.kills===41 && leaps===3 && tide);
  advance(90,()=>!bonusPortal);
  console.log("The Flensing Gallery: 41 kills, blood tide, jumps and return to", level, t.clock.toFixed(2));
}

// A sword stroke can answer the call, but the bird never locks a gate.
{
  load(0);
  check(places.some(q=>q.words.includes("portrait")));
  load(1);
  p.set(0,0,-10.51);
  remember(.01);
  check($("memory").textContent.includes("turns the key"));
  load(2);
  p.set(0,0,-5);
  floor=platforms.find(q=>q.y===0 && inside(q,0,-5));
  const hp=health, coins=goldCount;
  advance(165);
  check($("memory").textContent.includes("birdcage"));
  attackQueue=.17;
  advance(48);
  check($("memory").textContent.includes("Always") && health===hp && goldCount===coins);
  const rescue=world.userData.keepsake;
  enterBonus(14);
  returnFromBonus();
  check(world.userData.keepsake===rescue);
  story("Already open");
  action("heavy");
  advance(64);
  check($("memory").textContent==="Already open");
  load(3);
  const book=world.getObjectByName("Vesper’s register");
  check(!book.visible && book.getObjectByName("Morrow’s songbird"));
  p.copy(door.position);p.z+=5;
  story("Locked");
  remember(.01);
  check($("memory").textContent==="Locked");
  enemies=enemies.filter(e=>!e.vesper);
  remember(.01);
  check($("memory").textContent.includes("hundred pages"));
  for(let i=0;i<150;i++)remember(.01);
  display();
  check(book.visible && abs(book.position.y-door.position.y)<.01);
  load(13);
  check(world.getObjectByName("Morrow’s songbird"));
  load(0);load(3);
  check(!world.getObjectByName("Morrow’s songbird"));
  console.log("The Wall · portrait, missing key, cage, bonus return and Vesper’s register");
}

// Inspect a single press through a whole cycle, with no simulation ticks.
{
  load(3);
  const {draw,lines,rack,period}=belfryHall.bindery;
  const line=lines.find(l=>l.model.name==="press");
  const only={intersectsBox:b=>b===line.bounds};
  const faces=rack.children.find(o=>o.geometry===binderyFaces[0]);
  const pages=rack.children.find(o=>o.material.userData.belfry==="tooth" && o.geometry===cube);
  const drops=rack.children.find(o=>o.material.userData.belfry==="tooth" && o.geometry===gem);
  const x=faces.instanceMatrix.array, y=drops.instanceMatrix.array;
  const pose=f=>draw((1+f-line.offset)*period,only);
  const savedHP=health, coins=goldCount, oldSeed=seed;
  p.set(0,0,-6);
  pose(.12);
  const first=x[12];
  pose(.38);
  check(x[12]>first && faces.count===3 && pages.count===2 && !drops.count);
  pose(.52);
  check(faces.count===2 && pages.count===3 && drops.count===3);
  const impact=y[13];
  pose(.57);
  check(y[13]!==impact);
  pose(.93);
  check(!drops.count && faces.count===2);
  pose(1.12);
  check(abs(x[12]-first)<.001 && health===savedHP && goldCount===coins && oldSeed===seed);
  check(rack.children.every(m=>m.isInstancedMesh && m.count<=m.instanceMatrix.count));
  p.copy(goal.a.position);
  draw(time,{intersectsBox:()=>true});
  check(rack.children.every(o=>!o.count && !o.visible));
  let released=0;
  rack.children.forEach(o=>o.addEventListener("dispose",()=>released++));
  load(4);
  check(!belfryHall && released===rack.children.length);
  console.log("Bindery · feed, compression, moving fragments, books, wrap, culling and cleanup passed");
}

// Take the Toll Gallery coin with a real double jump, then climb using
// held Jump and lateral steering. Never move the player to the exit.
{
  start();
  bonusFor(17).found=false;
  labSession={};openLab();
  check(!casualAvailable(17) && !launchLab(17));
  labSession=null;load(9);labResetInput();
  health=12;goldCount=164;relics=2;
  const item=loot.find(l=>l.bonus?.level===17),origin=world,encounter=wharfBattle,
    sharks=harborTeeth.slice(),stones=saltWallTraps.slice(),save=checkpoint;
  check(item.q.harbor==="Toll Gallery" && sharks.length && stones.length);
  floor=item.q;p.set(floor.x,floor.y,floor.z);
  joyX=1;joyZ=-.43;
  for(let i=0;i<95&&!bonusPortal;i++){
    if(i===0||i===36)action("jump");
    step(.01);
  }
  check(bonusPortal && casualAvailable(17));
  const point=p.clone(),clockStart=run;
  advance(90,()=>!bonusPortal);
  check(level===17 && tribunal.tower && !wharfBattle && !harborTeeth.length && !saltWallTraps.length);
  const t=tribunal;
  check(platforms.length===85 && goal.rung===84 && !locked());
  advance(460,()=>health<12);
  check(health===10 && floor===platforms[0] && pitY<0);
  keys.add("Space");
  let skipped=false,last=0;
  for(let i=0;i<9800&&!bonusPortal;i++){
    const vault=floor ? t.chain>=2&&abs(vx)>5.2 : p.y+max(0,vy)**2/52>t.best*floodPitch+5.35;
    const dest=platforms[min(t.best+(vault?2:1),goal.rung)];
    joyX=clamp((dest.x-p.x-vx*.079)*1.8,-1,1);
    const before=pitY;
    step(.01);
    check(p.z===0 && health===10 && pitY>=before);
    if(t.best>last+1)skipped=true;
    last=t.best;
  }
  const purse=goldCount;
  check(bonusPortal && skipped && t.high===84 && purse>700 && run>clockStart+20);
  advance(90,()=>!bonusPortal);
  check(level===9 && !tribunal && world===origin && wharfBattle===encounter && save===checkpoint &&
    !bonusTrip && p.equals(point) && !loot.includes(item) && goldCount===purse && health===10 &&
    sharks.every((s,i)=>s===harborTeeth[i]) && stones.every((s,i)=>s===saltWallTraps[i]));
  advance(110);check(floor && !sinking);
  labSession={};openLab();
  const gate=labGates.find(g=>g.n===17);
  p.set(gate.x,0,gate.z);step(.01);
  check(nearLabGate()===gate && action("heavy") && level===17);
  const ride=platforms[6];
  floor=ride;p.set(ride.x,ride.y,0);
  const from=p.x;
  advance(30);
  check(floor===ride && p.x===ride.x && p.x!==from);
  floor=platforms[14];p.set(floor.x,floor.y,0);step(.01);
  check(checkpoint.rung===12);
  const earned=goldCount;
  advance(70);check(platforms[14].submerged && floor!==platforms[14]);
  advance(900,()=>health<13);
  check(health===11 && floor.rung===12 && !platforms[14].submerged);
  floor=platforms[14];p.set(floor.x,floor.y,0);step(.01);
  check(goldCount===earned);
  floor=goal;p.set(0,goal.y,0);step(.01);
  check(labHall && !bonusTrip && !tribunal);
  console.log("The Drowning Bell: full climb, rising tide, broken planks, moving ride, checkpoints, gold, harbor return and Gallery replay passed");
}

// Tower-only traction, contact buffering and extra reach. Exercise both
// short button taps and hold-to-bounce without moving the player by hand.
{
  load(17);labResetInput();
  const t=tribunal;
  joyX=1;advance(14);
  const x=p.x;
  joyX=0;advance(22);
  check(floor===platforms[0] && p.x>x+1.4 && vx>4);
  respawn();
  action("jump");advance(46);action("jump");
  joyX=-.31;advance(70);
  check(p.y>3*floodPitch && jumps===2);
  joyX=0;advance(50,()=>!!floor);
  check(floor?.rung===3);
  for(const s of [-1,1]){
    respawn();joyX=s;
    if(s<0)keys.add("Space");
    action("jump");
    advance(42);check(vx*s>15);
    if(s>0){
      advance(23);check(t.contact>0 && !t.kicked);
      action("jump");
    }
    advance(24,()=>t.kicked);
    check(t.kick>0 && vx*s< -17 && vy>17 && jumps===1 && abs(hero.a.rotation.x)>.5);
    keys.clear();joyX=0;
    advance(54);action("jump");advance(62);
    check(p.y>5*floodPitch && jumps===2 && t.kicked);
    check(t.surface.position.y===pitY && t.stalker.parent===t.surface);
  }
  labResetInput();
  console.log("The Drowning Bell: skid, fast run, three-tier double jump, held and tapped wall kicks, five-tier chained jump passed");
}

// Both wall directions use the same jump arc. A retry restores the
// checkpoint, never the treasure, and a moving coin rides its plank.
{
  load(17);labResetInput();
  const startGold=goldCount, gems=loot.filter(l=>l.kind==="diamond");
  check(gems.length===7 && loot.filter(l=>l.kind==="coin").length===35);
  for(const prize of gems){
    checkpoint=prize.q;
    for(let attempt=0;attempt<2;attempt++){
      respawn();joyX=Math.sign(prize.dx);
      const before=goldCount, count=loot.length;
      keys.add("Space");action("jump");
      advance(80,()=>tribunal.kicked);
      check(tribunal.kicked && !loot.includes(prize));
      check(goldCount-before===(count-loot.length)*10+(attempt?0:490));
      labResetInput();
    }
  }
  const moving=loot.find(l=>l.q.type==="move");
  checkpoint=platforms[0];respawn();step(.01);
  check(moving.a.position.x===moving.q.x);
  const coins=loot.filter(l=>l.kind==="coin"),before=goldCount;
  for(const l of coins){
    floor=l.q;p.set(floor.x,floor.y,0);tribunal.best=floor.rung;
    step(.01);
  }
  check(!loot.length && goldCount===before+coins.length*10 && goldCount===startGold+3850);
  console.log("Drowning Bell: seven wall-kick diamonds, no retry farming, moving gold and 35 coins passed");
}

// Real button edges, including three taps before a single simulation tick.
// High HP dummies make repeated contact and over-counted damage observable.
{
  start();
  held=hammer=glaive=neck=false;
  relics=pour=joyX=joyZ=0;
  function lane(...depths){
    load(1);
    enemies.length=0;
    return depths.map(z=>{
      const e=spawnFoe(floor,"z",false,0,z);
      e.hp=100;e.freeze=5;
      return e;
    });
  }
  awakened=false;
  const [front,rear]=lane(-2,1.9);
  action("heavy");advance(39);
  check(front.hp===93 && rear.hp===93);
  const [near,through]=lane(-2,-4);
  action("dash");action("hit");advance(15);
  check(pending.draw && !pending.twin && near.hp===94 && through.hp===94);
  lane();
  action("hit");action("hit");action("hit");advance(36);
  check(pending.vertical && !pending.twin);
  awakened=true;
  const [cut]=lane(-2);
  action("hit");advance(8);
  check(hitStop>0);
  action("hit");action("hit");
  advance(60,()=>pending?.returning);
  check(pending.twin && cut.hp===90);
  advance(35);
  check(cut.hp===84 && !cuts.length);
  const [one,two,protectedFoe]=lane(-4,-6,-7);
  protectedFoe.ward=true;
  action("heavy");action("hit");action("heavy");
  advance(113);
  check(one.hp===90 && two.hp===90 && protectedFoe.hp===100);
  check(!world.userData.gravewind.a.visible);
  const [behindWall]=lane(-6);
  blocks.push({x:0,z:-4,y:3,seal:true});
  action("heavy");action("hit");action("heavy");
  advance(108);
  check(behindWall.hp===100 && blocks.at(-1).seal);
  lane();
  action("heavy");action("hit");
  menu("pause");start();advance(5);
  check(!cuts.length && !pending);
  for(const n of [1,14,16,17]){
    load(n);action("jump");advance(9);
    const hand=hero.hand.position.clone();
    advance(21);
    check(!floor && jumps===1 && hand.distanceTo(hero.hand.position)>.025);
    action("jump");advance(7);
    check(jumps===2 && roll>0 && hero.a.rotation.x>.5);
  }
  console.log("Draw cut, rear sweep, buffered double contact, piercing wave, wall and warden limits, normal and bonus leaps passed");
}

// V · The mint counts bodies, not hits. These room fixtures complement the
// input-only campaign crossing above. No real-time timers or music overrides.
{
  start();
  held=hammer=glaive=neck=false;
  relics=joyX=joyZ=0;
  function foundryAt(i){
    load(5);health=12;
    const f=world.userData.foundry,r=f.halls[i];
    checkpoint=r.entry || r.q;respawn();
    floor=r.q;p.set(0,r.q.y,r.q.z+4);
    advance(1);return r;
  }
  const first=foundryAt(0);
  check(first.live.length===12 && first.live.filter(e=>e.hp===3).length===10);
  p.set(0,first.q.y,first.exit+2);action("dash");advance(20);
  check(p.z>first.exit && !first.open);
  respawn();p.z=first.q.z;floor=first.q;
  advance(330,()=>health<12);
  check(health<12 && first.live.length===12);
  // A swipe across several vertebrae is still one wound.
  const second=foundryAt(1),serpent=second.spine;
  advance(69);
  const links=serpent.cast.tail;
  const swing={hit:new Set(),heavy:false,aim:0,spin:true};
  p.copy(links[9]);p.y=second.q.y;
  check(gap(serpent.a.position)>3);
  for(let i=8;i<11;i++)contact(swing,links[i],links[i+1]);
  check(serpent.hp===serpent.total-3 && !second.severed);
  // First stage and its remains cannot die in one attack.
  const saint=foundryAt(2);
  advance(155);
  const f=world.userData.foundry,g=saint.giant;
  for(let i=0;i<4;i++){
    p.copy(g.a.position);
    slam(saint.q);
    if(saint.broken)break;
  }
  check(saint.broken && !saint.open && !saint.live.length && !enemies.includes(g));
  advance(66);display();
  check(saint.live.length===13 && saint.spine.cast.crowned && saint.spine.cast.tail.length===16);
  check(saint.live.every(e=>e.hp===e.total) && f.fragments.length<=64);
  check(f.rack.children.every(m=>m.count<=m.instanceMatrix.count));
  // Respawning can't duplicate the Saint, reset the tally or pay twice.
  const wallet=goldCount;
  respawn();advance(3);
  check(saint.live.length===13 && !enemies.includes(g) && wallet===goldCount);
  const herd=foundryAt(3),bull=world.userData.foundry.bull;
  const victim=herd.live[0];
  bull.a.position.copy(victim.a.position);
  bull.state="charge";bull.ax=0;bull.az=-1;bull.timer=.54;
  step(.01);
  check(herd.kills===1 && !enemies.includes(victim));
  load(6);
  check(!world.userData.foundry && !enemies.some(e=>e.cast));
  console.log("Skull gates, mob damage, segmented hits, Saint split, retry, stampede and unload passed");
}

// The Red Gallery. These checks complement the stick-only campaign clear.
{
  start();load(6);held=false;health=12;joyX=joyZ=0;
  const r=world.userData.gallery;
  check(pathTo(p,goal).includes(r.pad) && r.belt.length===19 && r.gates.length===4);
  checkpoint=r.under;respawn();p.z=r.spring.position.z;advance(2);
  check(floor.net && !r.gates.at(-1).open && r.spring.visible);
  action("jump");advance(143,()=>floor?.type==="bridge");
  check(floor?.type==="bridge" && floor.y===4.88);
  // A locked shield rush can put a stationary runner over the edge.
  const gate=r.gates[1],ram=gate.guards[0],q=gate.q;
  checkpoint=q;respawn();immune=0;
  ram.a.position.set(q.x+1,0,q.z);
  ram.a.rotation.y=pi/2;
  p.set(q.x+3,0,q.z);
  ram.cd=0;drillStep(ram,.01,ram.a.position,2,true);
  check(ram.warn && ram.wind>0);
  ram.wind=.001;advance(34);
  check(health===11 && p.x>q.x+q.w/2 && !floor && p.y<0);
  checkpoint=r.pad;respawn();
  p.z+=1.72;
  advance(120,()=>r.crush>0);
  check(r.crush>0 && health===9 && !r.done);
  advance(53);
  check(floor===r.pad && !r.run && r.view>.2 && !r.crush && !r.done);
  checkpoint=r.mid;respawn();advance(120);
  check(floor===r.mid && !r.run && health===9);
  rollingPin(r);
  advance(3);
  check(r.gates[3].open && !fixtures.includes(r.gates[3].lock) && checkpoint===r.safe);
  checkpoint=goal;respawn();
  const a=enemies.find(e=>e.command),b=a.a.position;
  a.timer=0;a.count=1;
  ashStep(a,.01);
  check(a.bash && a.ash==="windup");
  dash=.09;a.timer=0;
  const hp=health;
  ashStep(a,.01);
  check(health===hp && a.exposed>time && !shieldCovers(a,b,gap(b)) && !r.push);
  a.hp=42;dash=0;
  ashStep(a,.01);
  const c=a.command,u=c.escort[0];
  check(c.phase===2 && c.escort.length===2 && shieldCovers(a,b,gap(b)));
  c.wait=.001;p.z=u.a.position.z;
  ashStep(a,.01);
  const lockedZ=c.wall.position.z;
  p.z+=4;c.wait=.18;
  ashStep(a,.01);
  check(c.wall.position.z===lockedZ && u.drill.stun>time && health===hp);
  for(const g of c.escort)g.hp=0;
  ashStep(a,.01);
  check(c.phase===3 && a.ash==="recover");
  load(7);check(!world.userData.gallery);
  console.log("Formation shove, roller catch, checkpoint, reverse sprint, perfect dash, crossfire and command phases passed");
}

// The Astral Engine replaces the old straight Furnace Draft.
{
  start();load(8);held=false;health=12;
  const h=world.userData.engine;
  check(h.rings.map(row=>row.length).join()==="7,5,3" && h.sat.length===5 && h.chute.length===12);
  check(h.belts.length>=20 && h.boss.ward && enemies.some(e=>e.mill==="enumerator"&&e.q.travel));
  checkpoint=h.hub;respawn();
  floor=h.rings[1][0];const q=floor;p.set(q.x+.52,q.y,q.z);
  advance(50);
  check(floor===q && abs(p.x-q.x-.52)<.001 && abs(p.y-q.y)<.001 && abs(p.z-q.z)<.001);
  floor=null;p.set(0,pitY-.2,0);vy=-10;immune=0;
  advance(5);check(sinking>0);advance(165,()=>!sinking);
  check(floor===h.hub && health===10);
  checkpoint=h.top;respawn();joyZ=1;
  advance(60,()=>h.alarm);joyZ=0;
  check(h.alarm);const beforeCrush=health;advance(250,()=>!h.alarm);
  check(floor===h.top && health===beforeCrush-2 && !h.saw.visible);
  checkpoint=h.chute[5];respawn();advance(5);const rested=health;advance(140);
  check(!h.alarm && health===rested);
  const guard=enemies.find(e=>e.mill==="unfinished" && e.q.kiln);
  check(guard && enemies.some(e=>e.mill==="enumerator" && e.q.kiln));
  checkpoint=guard.q;respawn();immune=3;p.x+=1.2;p.z=guard.a.position.z-1.6;advance(45);
  check(h.close>.8);action("jump");advance(24);check(h.close<.2);
  console.log("Engine · orbital carry, abyss recovery, grinder catch and restart passed");
}
