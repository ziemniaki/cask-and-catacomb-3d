"use strict";

// The Drowning Bell. Seven watches of twelve landings, read bottom to top.
// A blue trolley slides, a red timber gives way, a gold bell saves the climb.
const floodWatches=[
  [3.6, .3,-3.6,-5,-1, 3.4, 5,1.3,-2.8,-5.1,-1.7,0],
  [-4,-5.6,-2,2,5.1,2.4,-1.4,-4.7,-1.6,2.5,4.6,0],
  [4.1,1,-3.2,-5.3,-1.8,2.1,4.9,1.3,-2.5,-5,-2,0],
  [-3.6,-.6,3.8,5.5,1.8,-2,-5.1,-2.2,1.6,4.9,2,0],
  // Stagger the short shelves near the chains. A wall kick cuts across
  // the bends and a late air jump clears the whole switchback.
  [4.1,5.8,1.4,-3.6,-5.8,-1.1,4,5.7,.3,-5,-3.6,0],
  [-5.4,-2.2,3.6,5.8,.4,-5.4,-2.7,2.7,5.5,0,-5.1,0],
  [5.4,1,-4.7,-5.7,.4,5.7,2.7,-3.4,-5.65,-.3,5.6,0]
];
const floodPitch=2.65;
function drowningBell(){
  const t=tribunal={tower:true,high:0,clock:0,chain:0,cam:0,bells:[]};
  scene.fog.color.setHex(0x0b2630);
  sun.color.setHex(0xabdfec);sun.intensity=1.48;
  rim.color.setHex(0x599cc4);rim.intensity=1.2;
  vaultLight.color.setHex(0x99a9b5);vaultLight.groundColor.setHex(0x234658);
  vaultLight.intensity=1.13;
  torch.color.setHex(0xffc478);
  pitKind=3;
  const slide=[6,10,15,18,21,25,29,32,35,38,41,44,47,49,52,55,58,62,65,68,71,74,77,80,82];
  const rot=[14,20,27,31,34,37,40,43,46,50,53,56,59,61,64,66,69,73,76,78,81,83];
  const course=[0,...floodWatches.flat()];
  for(const [i,x] of course.entries()){
    const moving=slide.includes(i), rotten=rot.includes(i), save=i%12===0;
    const w=save?9.5:moving?4.3:i<12?4.6:i<36?3.9:3.55, y=i*floodPitch;
    // Keep the walkable lip just behind the runner as he jumps through it.
    const a=group(moving||rotten?world:stat,x,y,-.61);
    const q={x,y,z:0,w,d:2.1,a,base:x,rung:i,save,rotten,
      type:moving?"move":"rung",drift:i*1.77,bottom:y-.41};
    platforms.push(q);
    const edge=save?0xffcd6b:moving?0x63e8ff:rotten?0xff5d3c:0xd9c699;
    const timber=rotten?0x510c14:save?brass:oak;
    const n=save?6:3;
    for(let k=0;k<n;k++){
      const b=box(a,timber,((k+.5)/n-.5)*w,-.18,0,w/n-.018,.34,1.12);
      if(rotten)b.rotation.z=.067*(k-1);
    }
    box(a,edge,0,-.045,.58,w,.09,.06,false);
    for(const s of [-1,1]){
      const u=s*(w*.5-.24);
      box(a,steel,u,-.22,.55,.31,.43,.12);
      mesh(a,gem,edge,u,-.18,.674,.14,.18,.09,false);
      box(a,timber,u-s*.31,-.57,-.23,.17,1.06,.47).rotation.z=-s*.85;
      if(moving)mesh(a,gem,edge,s*(w*.5+.14),-.13,.27,.39,.2,.11,false);
      if(rotten)tip(a,0x510c14,s*.55,-.49,0,.24,.68,.66).rotation.z=pi+.27*s;
    }
    if(moving||rotten)batch(a);
    if(save)floodBelfry(t,q);
  }
  // One diamond at the first wall kick after each bell. Anchor it to
  // the bell, since the first plank of a watch can itself be moving.
  for(let i=0;i<course.length-1;i+=12){
    const side=Math.sign(course[i+1]);
    const prize=pickup(platforms[i],"diamond",side*(floodLimit-.33));
    prize.lift=3.62;
    prize.a.position.y+=prize.lift;
    // Mark the two-floor sprint line. Keep gold off rotten timber so
    // it can't hang in midair when a missed plank gives way.
    for(let k=i+2;k<i+12;k+=2)
      pickup(platforms[k].rotten?platforms[k-1]:platforms[k],"coin");
  }
  for(let i=-1;i<=floodWatches.length*3;i++)floodMasonry(i);
  t.surface=group(world);
  floodSea(t);
  floodPredators(t);
  portal(platforms.at(-1));
  return platforms[0];
}

// The great bells mark the flood locks. The arches between them
// change colour from the green of the docks to the red of daybreak.
function floodBelfry(t,q){
  const g=group(stat,0,q.y+4,-5.8);
  const c=[0x487878,0x5684a9,0x676399,0xae544b,0x78914b,0xd94736,0xc17a45,0xffcb70][q.rung/12];
  mesh(g,hoop,brass,0,.25,0,9.2,9.2,1.8);
  mesh(g,hoop,c,0,.25,0,8.35,8.35,2.9,false);
  for(let i=0;i<24;i++){
    const a=i*pi/12;
    box(g,c,4.39*sin(a),.25+4.39*cos(a),.16,.09,i%3?.26:.64,.17,false).rotation.z=-a;
  }
  const b=group(world,0,q.y+7.39,-5.38);
  t.bells.push(b);
  mesh(b,hoop,brass,0,-.32,0,.82,1.04,3);
  mesh(b,veilBell,brass,0,-2.17,0,2.13,3.2,1.66);
  cyl(b,brass,0,-3.02,0,4,.34,3.23);
  cyl(b,steel,0,-3.19,0,4.19,.12,3.47);
  ball(b,brass,0,-3.86,0,1.1);
  for(const s of [-1,1]){
    cyl(g,steel,s*2.83,-.2,0,.32,7.23);
    mesh(g,gem,c,s*2.83,-2.53,.39,.58,1.85,.56,false);
  }
  batch(b);
  box(g,oak,0,3.54,0,7.23,.37,.45);
  box(g,0x510c14,0,-1.2,-.63,2.49,9.31,.2);
}
let floodSkull;
function floodMasonry(i){
  const h=floodPitch*4, g=group(stat,0,i*h,-8.7);
  const watch=clamp(Math.floor(i/3),0,floodWatches.length-1);
  const c=[0x275662,0x395c92,0x604575,0xa24a44,0x516234,0x8c2126,0xcc6c43][watch];
  for(let k=-3;k<=3;k++){
    box(g,0x242327,k*6,h*.5,-.88,6,h,.88);
    if(abs(k)>1)box(g,0x514c4c,k*6,h*.5,2,1.47,h,4.27);
  }
  for(const s of [-1,1]){
    const x=s*5.84;
    box(g,c,x,4.4,-.23,2.48,7.4,.15,false);
    for(const j of [-1,1]){
      box(g,0x514c4c,x+j*1.52,4.44,.2,.54,8.7,.79);
      box(g,0x514c4c,x+j*.87,8.54,.22,.59,2.88,.75).rotation.z=j*.66;
      box(g,ink,x+j*.42,4.45,0,.105,7.57,.14);
    }
    for(let j=1;j<=3;j++)box(g,ink,x,j*1.94,.035,2.54,.12,.19);
    mesh(g,hoop,brass,x,6.81,.1,1.48,1.48,1.1);
    box(g,0x242327,s*9.39,h*.5,6.11,2.06,h,5.21);
    for(let j=0;j<2;j++){
      const y=j*h/2;
      box(g,0x514c4c,s*9.39,y,6.11,2.43,.57,5.77);
      box(g,brass,s*9.39,y+.28,6.11,2.48,.082,5.82);
    }
    // A chain disappears into the water on either side of the shaft.
    for(let k=0;k<8;k++)
      mesh(g,hoop,steel,s*8.15,(k+.5)*h/8,5.3,.73,1.66,1.38).rotation.y=k%2?1.1:0;
    box(g,oak,s*11.83,6.2,4.2,.51,7.6,.59).rotation.z=-s*.76;
    for(let j=0;j<3;j++){
      const l=group(g,s*(11.46+j*2.77),7.6-j*1.2,3.55);
      cyl(l,steel,0,2.78,0,.06,5.2);
      mesh(l,gem,0xffa756,0,0,0,.49,1.23,.5,false);
      for(const k of [-1,1])cyl(l,brass,0,k*.47,0,.64,.17);
    }
  }
  if(i%3===2){
    // A harbour anchor in the first watch. Each subsequent one trails
    // another drowned sailor's skull on the chain.
    const a=group(g,0,h*.48,1);
    a.rotation.z=i%2?.28:-.28;
    mesh(a,hoop,brass,0,3.61,0,1.58,1.58,3);
    box(a,steel,0,-.27,0,.51,6.94,.39);
    box(a,brass,0,1.87,0,4.59,.41,.42);
    for(const s of [-1,1]){
      box(a,steel,s*1.51,-2.61,0,.42,3.89,.38).rotation.z=-s*.94;
      tip(a,steel,s*3.04,-1.21,0,1.33,2.38,.54).rotation.z=-s*.33;
    }
    for(let n=0;n<min(3,watch);n++){
      const side=n===1?-1:1;
      const x=side*(1.9-.83*(n===2));
      cyl(a,steel,x,.8,0,.086,1.79+n*.38);
      mesh(a,floodSkull??=deathMask(true,true),skullTone,x,-4.75-.28*n,.22,2.5);
    }
  }
  if(i%3===1){
    const wheel=group(g,0,h*.5,.21);
    mesh(wheel,hoop,steel,0,0,0,8.46,8.46,2);
    for(let k=0;k<6;k++)box(wheel,oak,0,0,0,.21,9.51,.24).rotation.z=k*pi/6;
    cyl(wheel,brass,0,0,0,1.42,.61).rotation.x=pi/2;
  }
}

function floodSea(t){
  // Separate swells with a bright, continuous lip at the collision height.
  const sea=t.surface;
  for(let i=-2;i<=2;i++){
    box(sea,pits[3],i*8,-5.25,-2.6,8,10,8);
    box(sea,0x136477,i*8,-.25,1.47,8,.35,.19,false);
    box(sea,0x7ae1dd,i*8,-.074,1.59,8,.077,.11,false);
  }
  // Salt glints break up the surface behind the near wave.
  for(let i=0;i<94;i++){
    const x=18*sin(i*8.15);
    mesh(sea,gem,i%3?0x398798:0x91cacc,x,-.15,-2.74+3.46*sin(i*3.67),
      .39+.73*(.5+.5*cos(i)),.12,.21,false);
  }
  batch(sea);
  t.swells=[];
  for(let j=0;j<3;j++){
    const swell=group(sea,0,0,j===0?-2.9:1.55+j*.14);
    for(let i=-13;i<=13;i++){
      const x=1.48*i, y=.13*sin(i*1.89+j*4)-j*.28;
      ball(swell,j===0?pits[3]:j===1?0x36b7bb:0x155368,x,y,0,2.37,.54,j? .31:2.08,j===0);
      mesh(swell,gem,j===1?0xb5fff2:0x66ccce,x+.24,y+.19,.21,1.57,.15,.13,false);
      mesh(swell,gem,0x85e6df,x-.44,y+.43+.24*cos(x),.22,.099,.23,.09,false);
    }
    batch(swell);
    t.swells.push(swell);
  }
}

// The shoal rides the waterline. The jaws rise behind the running lane.
// Only the foam at pitY can hurt the player, even during a breach.
function floodPredators(t){
  const shark=t.stalker=group(t.surface,0,0,-3.18);
  const skull=t.skull=group(shark),jaw=t.jaw=group(shark);
  tideMesh(skull,maulFish,"scales",0,.32,-1.3,4.32,2.77,2.3);
  tideMesh(skull,maulFin,"scales",0,1.16,-1.52,2.05,2.34,2.4);
  tideMesh(skull,maulSpall,"shell",0,.66,.46,2.61,1.17,1.29);
  tideMesh(skull,round,"gill",0,.11,.62,3.55,1.4,1.47);
  ball(skull,0x10080e,0,-.18,.99,3.36,1.35,1.21,false);
  tideMesh(jaw,maulMandible,"wound",0,-.22,.11,4.99,2.4,1.66);
  tideMesh(jaw,round,"gill",0,-.48,1.19,3.17,.49,.79);
  for(const s of [-1,1]){
    tideMesh(skull,maulFin,"scales",s*1.52,.23,-.81,2.81,2.66,1.96).rotation.z=-s*1.42;
    for(let i=0;i<3;i++){
      const x=s*(.62+i*.41), y=.87-i*.11, r=.57-i*.083, z=1.09-i*.21;
      tideMesh(skull,round,"wound",x,y,z,r*1.6,r*1.4,r);
      ball(skull,0xff8427,x,y,z+.23,r,r,.28,false);
      mesh(skull,gem,0x290409,x,y,z+.38,r*.31,r*.91,.15,false);
      tideMesh(skull,cone,"shell",x,y+.44,z-.28,.46,1.06,.53).rotation.z=-s*(.33+i*.26);
    }
    for(let i=0;i<6;i++){
      const x=.14+i*.232,z=1.65-x*x*.186,h=i===3?.89:.43+.19*cos(2*i);
      mesh(skull,cone,0xffdb94,s*x,.11-h*.42,z,.21,h,.26,false).rotation.z=pi-s*.17;
      mesh(jaw,cone,0xfacb88,s*(x+.094),-.3+h*.27,z+.006,.181,h*.79,.19,false).rotation.z=s*.19;
    }
  }
  batch(skull);batch(jaw);
  // A second school passes broadside. Each silhouette can turn beneath
  // the foam and reappear tail first on the other side of the shaft.
  t.fins=[];
  for(const side of [-1,1]){
    const a=group(t.surface,side*5,0,-1.13),tail=group(a);
    tideMesh(tail,maulFish,"scales",0,-.47,0,1.16,1.55,2.03).rotation.y=side*pi/2;
    tideMesh(tail,maulFin,"scales",0,.15,0,1.66,1.96,2.12).rotation.y=side*pi/2;
    const fin=group(tail,-side*2.35,.04,0);
    for(const s of [-1,1])
      tideMesh(fin,maulFin,"scales",-.44*side,.61,0,1.46,s===1?2.16:1.55,1.13)
        .rotation.set(0,side*pi/2,s*side*.66,"ZYX");
    for(let i=0;i<3;i++)ball(tail,0xff6524,side*(.91+i*.23),.02-i*.036,.34,.15,.13,.12,false);
    const wake=group(a);
    for(let i=0;i<9;i++)
      mesh(wake,gem,0x86d7d2,side*(i*.55-2.54),.08+.11*sin(i*7),.58,.81,.091,.18,false);
    batch(tail);batch(wake);
    t.fins.push({side,a,tail});
  }
}
function floodHunt(t,dt,sink){
  const sea=t.stalker;
  const lastPhase=t.hunt*2.12;
  t.hunt+=dt*(1+.004*t.best);
  const phase=t.hunt*2.12;
  const danger=clamp(1-(p.y-pitY)/5,0,1);
  if(!sink && danger>.14 && Math.floor(phase/(2*pi))!==Math.floor(lastPhase/(2*pi))){
    noiseSweep(2100,140,.43,.21*danger);
    strikeSound("bone",.42+.18*danger,.35*danger,.14);
  }
  const lunge=sink?sin(pi*sink):max(0,cos(phase))**3;
  const target=clamp(p.x+sin(phase*.93)*(1-danger)*3.7,-6.2,6.2);
  sea.position.x+=((sink?p.x:target)-sea.position.x)*(1-Math.exp(-dt*(sink?19:3+danger*3)));
  sea.position.y=-.49+.15*sin(phase*2)+lunge*(1.09+danger*.44);
  sea.rotation.y=clamp((p.x-sea.position.x)*.11,-.51,.51);
  const bite=sink?sin(pi*min(1,sink*1.44)):lunge;
  t.skull.position.y=bite*.65;
  t.jaw.position.y=-bite*.52;
  t.jaw.rotation.x=.22*bite;
  if(sink && sink>.63 && !t.snapped){
    t.snapped=true;
    strikeSound("bone",.56,.59);
    blood(p,13);
  }
  for(const {a,tail,side} of t.fins){
    const cycle=t.hunt*(side>0?.94:1.18)+side*.37;
    a.position.x=side*6.37*sin(cycle+1.69);
    tail.position.y=.35*sin(cycle*3.48)-.32;
    tail.rotation.z=side*.29*cos(cycle*3.48);
    tail.rotation.y=.35*sin(cycle*5.42);
  }
}

function resetFlood(t){
  t.clock=t.chain=t.rest=0;
  t.peal=-4;
  t.snapped=false;
  t.wall=t.kick=t.hunt=t.contact=0;t.kicked=t.held=false;
  t.stalker.position.x=0;
  t.last=-10;
  t.cam=checkpoint.y;
  t.best=checkpoint.rung;
  pitY=checkpoint.y-3.85;
  for(const q of platforms)if(q.rotten){
    q.crack=null;q.submerged=false;
    q.a.position.y=q.y;q.a.rotation.z=0;
  }
}
function floodClock(t,dt){
  t.clock+=dt;
  t.rest=floor?t.rest+dt:0;
  if(t.clock-t.last>1.63)t.chain=0;
  t.held=floodHeld();
  t.kick=max(0,t.kick-dt);
  t.contact=max(0,t.contact-dt);
  if(floor && floor!==goal && t.rest>.065 && t.held)buffer=.14;
  // The tide gains on a fast climber but never snaps to the camera. A
  // missed rung can be saved by an air jump or a dash back onto a ledge.
  if(t.clock>1.8){
    const rise=1.76+.019*t.best+clamp((t.best*floodPitch-pitY-2.1)*1.74,0,8.2);
    pitY+=rise*dt;
  }
  t.surface.position.y=pitY;
  floodHunt(t,dt,0);
  const age=t.clock-t.peal;
  for(const [i,b] of t.bells.entries()){
    b.visible=abs(b.position.y-p.y)<35;
    b.rotation.z=i*12===checkpoint.rung && age<3 ? .49*sin(age*6)*Math.exp(-age) : 0;
  }
  for(const [i,s] of t.swells.entries()){
    s.position.x=.72*sin(t.clock*(1.9+i*.51)+i*4.86);
    s.position.y=.12*sin(t.clock*4.2+i*2.56);
  }
  for(const q of platforms)if(q.rotten && q.crack!=null && !q.submerged){
    const age=t.clock-q.crack;
    q.a.rotation.z=age<.56?.036*sin(age*61):age-.56;
    if(age>=.56){
      q.a.position.y=q.y-14*(age-.56)**2;
      if(floor===q)floor=null;
      if(age>.57)q.submerged=true;
    }
  }
}
function floodHeld(){
  if(pcInput.jump || keys.has("Space"))return true;
  for(const node of gameplayPointers.values())if(node===$("jump"))return true;
  return false;
}
const floodLimit=7.55;
function floodGlide(t,x,dt){
  // Wet timber keeps a landing's horizontal momentum. Lean against it
  // to brake. Air steering stays quick enough to catch a moving shelf.
  if(t.kick>.24){
    lastX=-t.wall;
    return;
  }
  const brake=abs(x)<.1;
  const response=floor ? (brake?3.05:vx*x<0?7.4:9.1) : (brake?7.8:12.5);
  vx+=(15.8*x-vx)*(1-Math.exp(-response*dt));
  if(brake && abs(vx)<.08)vx=0;
}
function floodWall(t){
  if(abs(p.x)<floodLimit)return;
  const side=Math.sign(p.x);
  p.x=side*floodLimit;
  if(side*vx<0)return;
  vx=0;
  if(floor || t.kicked)return;
  // Sliding down the chain gives a short recovery window. A held jump
  // also works at contact so a thumb can stay on the button throughout.
  if(!t.held && buffer<=0){
    t.contact=.105;
    vy=max(vy,-5.7);
    return;
  }
  floodKick(t,side);
}
function floodKick(t,side){
  t.contact=0;
  t.kicked=true;t.wall=side;t.kick=.43;
  dash=roll=buffer=grace=0;
  lastX=-side;
  jumps=max(1,jumps);
  vx=-side*18.6;
  vy=max(18.35,vy+1.6);
  strikeSound("iron",1.24,.23);
  noiseSweep(310,2130,.14,.12);
  blood(p,7,0xacebfb);
}
function floodJump(t){
  t.rest=0;
  if(jumps===2){
    // A quick second tap mustn't kill the upward speed of a launch.
    // Time it near the apex to add two more floors to the arc.
    return max(17.6,vy+2.35);
  }
  if(t.chain>=2 && abs(vx)>5.2){
    ring(p,0xf6c776,1.22);
    return 17.65;
  }
  return 13.42;
}
function floodLanding(t){
  if(!floor || floor.y<=pitY)return;
  t.kicked=false;t.kick=t.contact=0;
  if(floor.rotten && floor.crack==null){
    floor.crack=t.clock;
    strikeSound("wood",.82,.38);
  }
  const i=floor.rung;
  if(i<=t.best)return;
  const skipped=i-t.best-1;
  t.chain=t.clock-t.last<1.63?t.chain+1:1;
  t.last=t.clock;
  t.best=i;
  dc=0;
  // Credit each new height only once, even after a checkpoint restart.
  if(i>t.high){
    goldCount+=(i-t.high)*5+min(10,t.chain)*2+skipped*15+(floor===goal?300:0);
    t.high=i;
    hud();
  }
  const bell=platforms[Math.floor(i/12)*12];
  if(bell!==checkpoint || floor.save){
    checkpoint=bell;t.peal=t.clock;
    knell(110*2**(bell.rung/goal.rung),.68,1.47);
    ring(p,light,2.25);
  }else if(skipped)strikeSound("bellPlate",.8+.05*min(8,t.chain),.15);
}
function floodHint(t){
  if(sinking)return "Dragged under";
  if(!t.best && t.clock<3.1)return "Hold Jump · Steer left / right";
  if(t.kick>0)return "Wall kick!";
  if(t.best>0 && t.best<=3 && t.clock<5)return "Hold Jump against a wall to kick";
  if(t.best>=4 && t.best<8 && t.clock<8)return "Tap again at the apex";
  const lead=p.y-pitY;
  return t.best+" / "+goal.rung+(lead<1.75?"  ·  ↑ TIDE":t.chain>1?"  ·  ×"+t.chain:"")+
    (lead>=1.75?"  ·  ↑ "+Math.floor(lead)+" m":"")+
    (checkpoint.rung && t.best===checkpoint.rung?"  ·  Saved":"");
}
function floodTrack(t,dt){
  // Ease toward the last landing, ignoring the crest of ordinary hops.
  const base=t.best*floodPitch;
  const target=clamp(base,p.y-3.6,p.y+1.5);
  t.cam+=(target-t.cam)*(1-Math.exp(-dt*8));
  t.cam=clamp(t.cam,p.y-4.1,p.y+1.8);
}
function floodView(t){
  const h=max(19.2,17.55/camera.aspect);
  const d=h/(2*Math.tan(49*pi/360)), y=t.cam+h*(camera.aspect<1?.16:.046);
  camera.position.set(0,y+d*.058,d);
  camera.lookAt(0,y,0);
  for(const q of platforms)if(q.type==="move" || q.rotten)
    q.a.visible=q.y>pitY-1 && q.y<t.cam+h*.76;
}
