"use strict";

// The crank has five teeth against seven steps of the upper voice. The
// simulation owns its own clock so a reload always gives the same crossing.
function millWheel(g,x,y,z,r,n=13){
  const a=group(g,x,y,z);
  relicPart(a,hoop,"amber",0,0,0,r*1.82,r*1.82,r*2.7);
  relicPart(a,tube,"iron",0,0,0,r*.58,r*.48,r*.58).rotation.x=pi/2;
  for(let i=0;i<n;i++){
    const t=i*2*pi/n;
    relicPart(a,cube,"iron",r*sin(t),r*cos(t),0,r*.29,r*.33,r*.24).rotation.z=-t;
    if(i%2===0)relicPart(a,gem,"amber",r*.44*sin(t),r*.44*cos(t),0,r*.16,r*1.23,r*.14).rotation.z=-t;
  }
  batch(a);return a;
}
function millEye(g,x,y,z,r){
  const a=group(g,x,y,z);
  relicPart(a,round,"iron",0,0,0,2*r,2*r,1.43*r);
  for(const s of [-1,1]){
    relicPart(a,gem,"cordial",0,s*r*.33,r*.67,2*r,.37*r,.33*r);
    for(let i=-3;i<=3;i++)
      relicPart(a,cone,"bone",i*r*.203,s*r*(.45-.05*abs(i)),.76*r,.11*r,.35*r,.1*r).rotation.z=s>0?pi:0;
  }
  const iris=group(a,0,0,r*.73);
  mesh(iris,round,0xc12d15,0,0,0,r*.84,r*.83,r*.32,false);
  mesh(iris,gem,0x100407,0,0,r*.19,r*.17,r*.72,r*.09,false);
  mesh(iris,gem,0xffdb82,-r*.15,r*.1,r*.19,r*.13,r*.15,r*.06,false);
  a.remove(iris);batch(a);a.add(iris);return iris;
}
let lunarSeal,moonGold;
function millMoon(){
  if(lunarSeal)return lunarSeal;
  const pos=[],uv=[],idx=[];
  for(let i=0;i<=12;i++){
    const t=i*pi/12,x=1.12*cos(t);
    for(const z of [.32-.83*sin(t),.32-.55*sin(t)]){
      pos.push(x,0,z);uv.push(.5+.43*x,.5+.91*z);
    }
    const j=i*2;
    if(i)idx.push(j-2,j,j-1,j,j+1,j-1);
  }
  lunarSeal=new T.BufferGeometry();
  lunarSeal.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  lunarSeal.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  lunarSeal.setIndex(idx);lunarSeal.computeVertexNormals();
  return lunarSeal;
}
function buildEngine(start){
  const h=world.userData.engine={close:0,frameX:0,frameZ:0,sample:{},dials:[],chains:[],cargo:[],high:0,t:0,carryX:0,carryZ:0,route:[start],motion:[],belts:[],traps:[],wheels:[],eyes:[],scenes:[],rings:[],birds:[],advance:0,alarm:false,finished:false};
  start.links=[];start.mill=0;
  function link(a,b){a.links.push(b);b.links.push(a);}
  function deck(x,y,z,w=6,d=6,side=false){
    const q=platform(x,y,z,w,d,"bridge");
    q.a.clear();q.links=[];q.mill=h.route.length;
    if(!side){link(h.route.at(-1),q);h.route.push(q);}
    const a=q.a;
    box(a,basalt,0,-.55,0,w-.12,.87,d-.12);
    const nx=Math.ceil(w/4.7),nz=Math.ceil(d/4.7);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
      box(a,(i+j)%3===1?widowStar:paving[2],w*((i+.5)/nx-.5),-.11,d*((j+.5)/nz-.5),w/nx-.009,.22,d/nz-.009);
    for(const s of [-1,1]){
      box(a,brass,s*(w/2-.08),.018,0,.14,.053,d);
      box(a,brass,0,.018,s*(d/2-.08),w,.053,.14);
      for(const k of [-1,1])relicPart(a,cone,"amber",s*(w*.5-.34),-1,k*(d*.5-.34),.6,1.77,.6).rotation.x=pi;
    }
    return q;
  }
  function refuge(q,label){
    q.save=true;q.label=label;
    lamp(group(stat,q.x,q.y,q.z),-q.w*.46,0);
    lightPool(q.x-2,q.y+2,q.z,0xff9941,9,10);
    pickup(q,"heal",.33,0).reserveAtFull=true;
    return q;
  }
  function belt(q,speed){
    q.belt=speed;q.track=group(world,q.x,q.y+.057,q.z);q.offset=0;
    h.belts.push(q);
    const n=Math.floor(q.d/1.2);q.pitch=q.d/n;
    for(let i=0;i<n-1;i++){
      const z=q.pitch*(i+1)-q.d/2;
      box(q.track,boards,0,0,z,q.w-.33,.09,q.pitch-.052);
      const seal=group(q.track,0,.059,z);
      seal.rotation.y=speed>0?0:pi;
      // Horns and the drop of blood point down the moving line.
      if(!moonGold){
        moonGold=relicMaterial("amber").clone();
        moonGold.emissive.setHex(0x93532c);
        moonGold.onBeforeCompile=radialFog;
      }
      seal.add(new T.Mesh(millMoon(),moonGold));
      mesh(seal,gem,0xfcac46,0,.006,-.078,.47,.02,.37,false);
      mesh(seal,gem,0x310e0a,0,.019,-.078,.099,.009,.29,false);
      mesh(seal,gem,0xdf411b,0,0,.357,.14,.018,.32,false);
    }
    batch(q.track);
    for(const s of [-1,1])relicPart(q.a,tube,"iron",0,-.29,s*q.d/2,.67,q.w,.67).rotation.z=pi/2;
    return q;
  }
  function trap(q,kind,phase){
    const a=group(world,q.x,q.y,q.z);
    const tell=mesh(q.a,hoop,0xe34919,0,.156,0,3.8,3.8,2,false);
    tell.rotation.x=pi/2;
    if(kind==="press"){
      relicPart(a,cube,"iron",0,.66,0,3.9,1.22,2.7);
      relicPart(a,tube,"amber",0,4,0,.94,7,.94);
      for(let j=-2;j<=2;j++){
        relicPart(a,cone,"bone",j*.71,0,.8,.55,.92,.6).rotation.z=pi;
        boneHead(a,j*.71,.69,1.36,.91);
      }
    }else{
      for(const s of [-1,1]){
        relicPart(a,gem,"nick",s*1.02,0,0,3.22,.45,.89);
        for(let i=1;i<6;i++)relicPart(a,cone,"cordial",s*i*.43,.21,0,.23,.54,.24);
      }
    }
    batch(a);h.traps.push({a,q,kind,tell,phase});
  }
  function drift(q,dx,dy,dz,rate,phase){
    q.travel={x:q.x,y:q.y,z:q.z,dx,dy,dz,rate,phase};q.prevY=q.y;h.motion.push(q);return q;
  }
  function orbit(x,y,z,r,n,rate,size,arena=false){
    const row=[];
    for(let i=0;i<n;i++){
      const t=2*pi*i/n,q=deck(x+r*sin(t),y,z+r*cos(t),size,size,true);
      q.travel={x,y,z,r,rate,phase:t,dy:n===5?.58:0};
      q.prevY=y;q.arena=arena;h.motion.push(q);row.push(q);
      relicPart(q.a,round,"iron",0,-1.7,0,size*.91,3.8,size*.91);
      relicPart(q.a,hoop,"amber",0,-1,0,size*1.14,size*1.14,3).rotation.x=pi/2;
      if(i%2){
        for(const s of [-1,1]){
          const g=group(q.a,s*(size*.5-.46),0,-size*.5+.52);
          g.rotation.z=s*.15;
          box(g,basalt,0,.6,0,.52,1.2,.35);box(g,basalt,0,.83,0,.9,.28,.36);
          boneHead(g,0,.83,.21,.53);
        }
      }else relicPart(q.a,hoop,"amber",0,.047,0,size*.84,size*.84,1).rotation.x=pi/2;
      if(!arena)pickup(q,i===1?"wing":i%3?"coin":"diamond");
    }
    return row;
  }
  // Receiving mouth. The first belt has an unbroken landing.
  const pad=deck(0,0,-9,10,10);bell(pad);rafters(8);
  belt(deck(0,1.1,-21,8,13),-3.5);
  belt(deck(-3,2.3,-34,6,9),-4.1);
  belt(deck(3,3.35,-43,7,8),-3.6);
  place(0,0,-4,3.5,"Receiving Mouth · Follow the crescent horns. Jump with the belt.");
  h.eyes.push(millEye(world,9,5,-29,4.7));
  const mouth=refuge(deck(0,4.5,-52,17,8),"The Sorting House");
  mouth.kiln=true;
  crucible={name:"The Sorting House",limit:15,z:-51,exit:-96,start:0,paid:false};
  const lanes=[];
  for(let j=0;j<4;j++){
    const row=[],best=[-1,0,1,0][j];
    for(const i of [best,...[-1,0,1].filter(i=>i!==best)]){
      const q=deck(6.32*i,5.5+j*1.28,-62-j*10,5.8,8.5,i!==best);
      q.kiln=true;belt(q,i===best?-4.6:i===0?-2.8:2.7);
      if(i!==best)link(q,row[0]);
      row.push(q);pickup(q,i===best?"coin":"diamond",i===best?0:i*1.72,i===best?2.41:-2.93);
      if(i===best && j===1)q.save=true;
      if(i===-best && i && j===0){vent(q,true);q.furnaceVent=true;}
      else if(i!==best||j===2)trap(q,(j+i)%2?"press":"shear",j+i*.52);
    }
    lanes.push(row);
  }
  for(let i=0;i<lanes.length;i++)returnLine(h,lanes[i][i===3?1:i%2+1],.13+i*.38);
  returnLine(h,h.route[3],.22);
  // The return belts feed the guards onto the near lip, outside the sweep.
  // Starting at centre used to shred both before the player could see them.
  for(const [q,role] of [[lanes[1][1],"unfinished"],[lanes[3][2],"enumerator"]])
    millFoe(q,role,q.x,q.z+3.26);
  h.reader=returnReader(world);
  h.reader.a.position.set(10.82,4.6,-53.8);
  h.reader.a.rotation.y=-.92;
  h.reader.a.scale.setScalar(1.43);
  const pier=h.pier=refuge(deck(0,10.36,-100,13,7),"Planetary Mill · Reach the spindle");
  pier.kiln=true;
  // Board the south rim, move inward, then leave by the north rim.
  const rings=h.rings=[orbit(0,11.6,-131,23,7,.18,6.6),orbit(0,12.95,-131,16,5,-.257,6.1),orbit(0,14.24,-131,9,3,.44,5.65)];
  const hub=h.hub=refuge(deck(0,15.8,-131,8,8,true),"Spindle · Cross to the far bank");
  const far=h.far=refuge(deck(0,12.9,-162,13,7,true),"The Aviary");
  h.route.push(hub,far);far.mill=h.route.length-1;
  for(const q of rings[0]){link(q,pier);link(q,far);}
  for(const q of rings[2])link(q,hub);
  for(let i=0;i<2;i++)for(const a of rings[i])for(const b of rings[i+1])link(a,b);
  for(const s of [-1,1]){
    const q=deck(s*14,7,-131,7,10,true);q.net=true;link(q,rings[1][0]);
    launchPlate(q.a,3.7);
  }
  millFoe(rings[0][3],"enumerator");millFoe(rings[1][2],"centrifuge");
  millFoe(rings[0][5],"escapement");
  // Counterweighted aviary, with two sets of shortcuts across the turns.
  const xs=[-5,-9,-5,1,7,11,7,2,-4,-7,-3,3,9,14,20,26,32,38,44];
  for(let i=0;i<xs.length;i++){
    const q=deck(xs[i],14.21+1.53*i,-169-min(i,12)*5.5-(i>12?sin((i-12)*.84)*4:0),i%4===3?8:5.8,6);
    if(i%4===3 || i===18)refuge(q,i===18?"The last bird":"Counterweight");
    else{
      drift(q,i<12?1.57:0,i%3===0?1.22:.51,i>=12?1.8:0,1.3,i*1.54);
      for(const s of [-1,1]){
        relicPart(q.a,tube,"iron",s*2.59,2.8,-2.62,.12,5.6,.12);
        relicPart(q.a,hoop,"amber",s*2.59,5.4,-2.62,.62,.94,1);
      }
      pickup(q,i%3?"coin":"diamond");
    }
    if(i===4||i===12)millFoe(q,"escapement");
    if(i===7)millFoe(q,"astronomer");
    if(i===10)millFoe(q,"centrifuge");
    if(i===13)h.witness=q;
  }
  h.top=h.route.at(-1);
  // Two narrow side lifts skip bends if boarded on the rising stroke.
  for(const [from,to,x,z] of [[h.route[13],h.route[16],1,-177],[h.route[17],h.route[20],1,-199]]){
    const car=drift(deck(x,from.travel.y+2.35,z,4.4,4.4,true),0,1.82,0,1.26,.2);
    car.mill=to.mill-1;link(from,car);link(car,to);
    pickup(car,"diamond");
    for(const s of [-1,1])relicPart(car.a,tube,"amber",2*s,2.6,-2,.1,5.3,.1);
  }
  const conveyor=group(world,26,35,-244);
  box(conveyor,boards,0,0,0,56,.48,6);batch(conveyor);h.scenes.push(conveyor);
  for(let k=0;k<4;k++){
    const flock=group(world,26,35,-244);
    for(let i=0;i<24;i++){
      const g=group(flock,(i%8)*6-23,.68,-2+Math.floor(i/8)*2);
      g.rotation.z=i%5===1?1.6:0;
      relicPart(g,round,"amber",0,0,0,.68,.59,.56);
      relicPart(g,cone,"bone",.42,.09,0,.23,.49,.21).rotation.z=-pi/2;
      if(i%7)for(const s of [-1,1])relicPart(g,gem,"amber",-.13,.15,s*.3,1,.33,.2).rotation.z=i%3*.45;
      relicPart(g,hoop,"amber",-.1,.4,0,.24,.31,.4);
    }
    batch(flock);h.birds.push(flock);
  }
  const bird=prologue.songbird(world).bird;
  bird.position.set(h.top.x+1.3,h.top.y+1,h.top.z-1.6);bird.scale.setScalar(.7);h.scenes.push(bird);
  // Escape back down the eastern side of the shaft.
  h.chute=[];
  for(let i=0;i<12;i++){
    const q=deck(46+[0,3,0,-4,-2,2][i%6],39.75-i*2.31,-221+i*8.46,7.6,i%3===1?6.6:7.9);
    q.chute=i+1;h.chute.push(q);
    if(i===5)refuge(q,"Ratchet refuge");
    else if(i%3===1)drift(q,2.08,.32,0,1.78,i);
    else belt(q,4.35+i*.27);
    if(i===3||i===9)trap(q,"shear",i*.44);
    if(i===7)millFoe(q,"unfinished");
    pickup(q,i%3===1?"diamond":"coin",0,1.54);
  }
  h.saw=millShredder();
  h.rest=refuge(deck(46,12,-119,14,10),"Black Meridian · Jump the low hand");
  belt(deck(46,13.3,-110,7,6),-2.7);
  const center=h.center=deck(46,14,-93,13,13);
  center.save=true;center.arena=true;
  h.sat=orbit(46,14,-93,11.65,5,.31,6.4,true);
  // Five tiles initially interlock with the dais. Separate along radial
  // rails before engaging the outer clock, without rotating the controls.
  const teeth=[[5.1,9.7],[9.7,0],[0,-9.7],[-9.7,0],[-5.1,9.7]];
  h.sat.forEach((q,i)=>{
    const [x,z]=teeth[i];
    q.travel.dock={x:center.x+x,y:q.y,z:center.z+z};
    q.travel.open=0;
    q.a.position.set(q.x=center.x+x,q.y,q.z=center.z+z);
    link(q,center);
  });
  h.sun=millEye(world,46,18,-117,7.6);
  h.crown=millWheel(world,46,18,-117,10.2,29);
  for(const q of platforms)
    if(q!==start && !q.travel && !q.belt && q!==center && !q.net)pickup(q,"coin",-.86,1);
  for(const q of platforms)if(q!==start&&!q.net){
    // Leave the pulsing warning hoops outside static batches.
    const tell=h.traps.find(v=>v.q===q)?.tell;
    if(tell)q.a.remove(tell);
    batch(q.a);
    if(tell)q.a.add(tell);
  }
  makeHorologist(h);
  furnaceWalls(h);millClockwork(h);
  return center;
}

// Deep racks and prisoner trains share one batch per bay. No per-bone updates.
function furnaceWalls(h){
  for(const [x,y,z,s] of [[-10,1,-17,1],[12,3,-41,-1],[-13,6,-65,1],[14,9,-89,-1],
    [-30,13,-128,1],[30,14,-140,-1],[-17,19,-187,1],[18,26,-199,-1],
    [-14,34,-226,1],[55,38,-211,-1],[34,26,-166,1],[58,17,-138,-1],
    [63,14,-91,-1],[28,14,-86,1]]){
    const g=group(world,x,y,z);g.rotation.y=s*1.13;
    for(let i=-2;i<=2;i++){
      const a=i*4;
      for(let j=-3;j<=3;j++)box(g,basalt,a,j*6,-3.6,3.98,5.99,3);
      relicPart(g,tube,"amber",a,0,-1.7,.45,37,.45);
      for(let j=-4;j<=4;j++)relicPart(g,hoop,"iron",a,j*3.7,-1.14,1.19,4.2,2);
      box(g,clockShell,a,6,-1.8,3.8,6,.57);
    }
    batch(g);h.scenes.push(g);
    const gear=millWheel(world,x,y+1,z,4.7);gear.rotation.y=s*1.13;h.wheels.push(gear);
    const train=group(world,x+s*2,y-6,z);
    for(let i=-6;i<=6;i++){
      const a=group(train,0,0,i*1.49);
      relicPart(a,cube,"iron",0,-1,0,1.44,.52,1.48);
      relicPart(a,round,"rag",0,0,0,.81,1.84,.61);
      boneHead(a,0,1,0,.85);
      for(const k of [-1,1])relicPart(a,tube,"bone",k*.41,.59,0,.106,1.44,.11).rotation.z=k*.31;
    }
    batch(train);h.scenes.push(train);train.userData.rail=z;
  }
  for(const r of [9,16,23]){
    const g=group(world,0,9,-131);
    for(let j=0;j<36;j++){
      const t=pi*j/18;
      relicPart(g,cube,"amber",r*sin(t),-1,r*cos(t),r*.177,.23,.43).rotation.y=t;
      if(j%3===0)relicPart(g,cone,"iron",r*sin(t),-3.5,r*cos(t),.85,5,.85).rotation.z=pi;
    }
    batch(g);h.scenes.push(g);
  }
  const column=group(world,0,0,-131);
  for(let i=0;i<5;i++){
    relicPart(column,tube,"iron",0,3*i,0,5,3,5);
    relicPart(column,hoop,"amber",0,3*i,0,5.6,5.6,3).rotation.x=pi/2;
  }
  batch(column);h.scenes.push(column);
  h.eyes.push(millEye(world,-9,34,-239,6));
  h.eyes.push(millEye(world,-10,17,-167,6.6));
}
function millPose(q,t,out={}){
  const m=q.travel;if(!m)return q;
  if(m.dock && !m.open)return m.dock;
  const a=m.rate*t+m.phase,s=sin(a);
  if(m.dock&&m.open<1){
    const u=smooth(m.open),f=m.dock;
    out.x=f.x+(m.x+m.r*s-f.x)*u;out.y=f.y;out.z=f.z+(m.z+m.r*cos(a)-f.z)*u;
    return out;
  }
  out.x=m.x+(m.r||m.dx)*s;out.y=m.y+m.dy*(m.r?sin(2*a):s);out.z=m.z+(m.r?m.r*cos(a):m.dz*s);
  return out;
}
function millMotion(h,dt){
  if(!h.dead)h.t+=dt;
  const t=h.t;
  for(const q of h.motion){
    if(q.arena&&h.boss.clock>=2&&!h.dead)q.travel.open=min(1,q.travel.open+dt/1.05);
    if(q.reverse>t&&!h.dead)q.travel.phase-=2*dt*q.travel.rate;
    const u=millPose(q,t,h.sample),x=u.x-q.x,y=u.y-q.y,z=u.z-q.z;
    q.prevY=q.y;q.bottom=u.y-1;
    q.a.position.set(q.x=u.x,q.y=u.y,q.z=u.z);
    q.vx=dt?x/dt:0;q.vz=dt?z/dt:0;
    if(floor===q){p.x+=x;p.y+=y;p.z+=z;}
    for(const e of enemies)if(e.q===q && !e.clock && e.mill!=="escapement"){
      const b=e.a.position;b.x+=x;b.y+=y;b.z+=z;
    }
  }
  for(const q of h.belts){
    q.vz=h.dead?0:q.belt*(q.reverse>t?-1:1);
    q.offset+=q.vz*dt;
    q.track.position.z=q.z+q.offset-q.pitch*Math.round(q.offset/q.pitch);
    q.track.rotation.y=q.reverse>t?pi:0;
    if(floor===q)moveAlong("z",q.vz*dt);
  }
  if(floor){
    h.carryX=clamp((floor.vx||0)*.62,-3,3);
    h.carryZ=clamp((floor.vz||0)*.62,-4,4);
  }else if(dash<=0){
    moveAlong("x",h.carryX*dt);moveAlong("z",h.carryZ*dt);
    h.carryX*=Math.exp(-1.32*dt);h.carryZ*=Math.exp(-1.32*dt);
  }
  if(h.drain>0){
    h.drain-=dt;
    if(jumps===2||attack>0){h.drain=0;dc=0;ring(p,brass,1);}
    else dc+=dt*.88;
  }
}
function millDraw(h){
  const t=h.t;
  h.reader.a.visible=rangeXZ(h.reader.a.position)<27;
  if(h.reader.a.visible)h.reader.run(t*2%20);
  for(const a of h.dials){
    a.visible=rangeXZ(a.position)<44;
    a.rotation.y=t*.102;
  }
  for(const g of h.scenes){
    g.visible=rangeXZ(g.position)<39;
    if(g.userData.rail)g.position.z=g.userData.rail+(t*2%1.49);
  }
  for(const a of h.wheels){a.visible=rangeXZ(a.position)<35;a.rotation.z=t*.53;}
  for(const q of h.belts)q.track.visible=q.a.visible;
  for(const v of h.traps)v.a.visible=v.q.a.visible && (v.kind==="shear"||p.z>v.q.z-1.6||abs(p.x-v.q.x)>3);
  for(const [i,g] of h.birds.entries()){
    g.visible=p.z<-208;g.position.x=26+(t*3+i*1.5)%6-3;g.position.y=35.8+.09*sin(i+t*4);
  }
  for(const iris of h.eyes){
    iris.parent.visible=rangeXZ(iris.parent.position)<41;
    iris.scale.y=.035+.965*smooth(min(1,abs((t+iris.parent.position.x+100)%7-3)*5));
    iris.rotation.y=.27*sin(t);
  }
  h.crown.rotation.z=-t*.18;
  h.sun.scale.y=h.dead?.01:h.boss.awake?.84+.16*sin(4*t):.046;
  h.sun.parent.visible=h.crown.visible=p.z>-107 && gap(h.center)<19;
  for(const chain of h.chains)chain.visible=h.crown.visible;
  h.sun.parent.position.y=h.crown.position.y=18-12*smooth((-p.z-100)/7);
}
function millReset(h){
  h.close=h.frameX=h.frameZ=0;
  h.takeoff=checkpoint.y;h.drain=h.carryX=h.carryZ=0;h.alarm=false;h.saw.visible=false;
  h.down=checkpoint===h.top||checkpoint===h.rest||checkpoint.chute?1:0;
  h.advance=checkpoint.mill;
  for(const e of enemies)if(e.mill==="escapement")e.attached=0;
}
function millStep(h,dt){
  const t=h.t;
  millCargo(h);
  h.high+=((h.boss.clock===2?1:0)-h.high)*(1-Math.exp(-dt*3));
  // Keep the landing in view on takeoff. Frame both fighters on solid footing.
  let nearest=6.9,target=null;
  if(floor && !calmCamera && h.down<.05 && !h.boss.awake){
    for(const e of enemies){
      if(!e.mill||e.hp<=0||e.clock||e.scrapped)continue;
      const b=e.a.position,d=gap(b);
      if(d<nearest && abs(b.y-p.y)<3.2){target=b;nearest=d;}
    }
  }
  const focus=smooth((6.9-nearest)/3.1);
  h.close+=(focus-h.close)*(1-Math.exp(-dt*(focus>h.close?5:9)));
  if(target){
    const k=1-Math.exp(-dt*8);
    h.frameX+=((target.x-p.x)*.45-h.frameX)*k;
    h.frameZ+=((target.z-p.z)*.44-h.frameZ)*k;
  }
  if(!h.testimony && (floor===h.pier || floor===h.far) && health>0){
    h.testimony=true;prologue.atMill();
  }
  if(floor===h.far && !h.touched)story("I’d slipped past the spindle. It was still turning.");
  if(floor===h.hub||floor===h.far)h.touched=true;
  if(floor?.mill!=null)h.advance=floor.mill;
  if(floor?.save && floor.label && h.last!==floor){
    h.last=floor;say(floor.label);
  }
  for(const v of h.traps){
    const {q,a,kind,tell}=v;
    const phase=(t+v.phase+8)%3.6;
    tell.visible=phase>2.32;
    const down=smooth((phase-2.95)/.24)*smooth((3.6-phase)/.24);
    a.position.y=q.y+(kind==="press"?5.35-4.91*down:.49);
    if(kind==="shear")a.rotation.y=1.6*t+v.phase;
    if(gap(q)>17)continue;
    if(down>.85&&!v.struck && gap(q)<9){strikeSound("iron",.55,.29);v.struck=true;}
    if(down<.1)v.struck=false;
    const hit=b=>{
      const x=b.x-q.x,z=b.z-q.z,y=b.y-q.y;
      return y>-.42&&(kind==="press"?abs(x)<2.06&&abs(z)<1.55&&y+1.6>a.position.y-q.y-.3:
        y<.89&&hypot(x,z)<2.85&&abs(x*sin(a.rotation.y)+z*cos(a.rotation.y))<.46);
    };
    if(hit(p))hurt(1);
    for(const e of enemies)if(e.mill&&!e.clock&&hit(e.a.position))millScrap(e);
  }
  if(!h.archive && p.z<-36){
    h.archive=true;story("Vesper’s red books came in here. Only the names came out.");
  }
  if(!h.molt && floor===h.hub){
    h.molt=true;story("The same procession, again and again. Each time in different bodies.");
  }
  if(!h.record && p.z<-218 && p.y>30 && p.x>11){
    h.record=true;story("Old order · MORROW · Return 73. Memory retained. Send her back.");
  }
  if(!h.answer && gap(h.top)<4.4){
    h.answer=true;story("She made me one bird. Who were the others for?");
    for(const delay of [0,.28,.56,1.68])strikeSound("bellPlate",delay>1?.74:1.31,.27,delay);
  }
  for(let i=enemies.length-1;i>=0;i--){
    const e=enemies[i];if(!e.scrapped)continue;
    enemies.splice(i,1);world.remove(e.a);
  }
  const descending=!h.finished&&p.x>34&&p.y>12&&p.z<-120;
  h.down+=((descending?1:!h.boss.awake&&p.x>31?smooth((-p.z-97)/15):0)-h.down)*(1-Math.exp(-dt*5));
  if(!h.alarm&&descending && p.z>(checkpoint.chute?checkpoint.z+.78:h.top.z+2.6)){
    h.alarm=true;h.head=p.z-8.9;h.saw.visible=true;
    say("DOWN · Outrun the mill");strikeSound("iron",.44,.67);
  }
  if(h.alarm){
    if(h.grind==null||h.grind<t){h.grind=t+.38;strikeSound("iron",.45+.13*sin(t),.13);}
    h.head+=dt*(7.6+clamp((p.z-h.head-7.3)*.81,0,5));
    h.saw.position.set(46,42.91-(h.head+221)*.273,h.head);
    h.saw.rotation.x=t*2.7;
    if(p.z>=-124.08 && p.y>11.5){
      h.finished=true;h.alarm=h.saw.visible=false;checkpoint=h.rest;
      strikeSound("iron",.39,.58);
    }else if(p.z-h.head<5.13){
      immune=dash=0;hurt(2);if(health)respawn();return;
    }
  }
}
function millObjective(h){
  if(h.dead){
    const key=loot.find(l=>l.kind==="key");
    return key?[key.a.position,"Claim the Docks key"]:[door.position,"Take the Docks gate"];
  }
  if(h.boss.awake)return [h.boss.a.position,h.boss.a.name];
  if(h.alarm||floor===h.top||checkpoint.chute&&!h.finished)return [h.rest,"Run down the screen"];
  if(h.advance>=h.pier.mill&&h.advance<h.far.mill)
    return [h.touched?h.far:h.hub,h.touched?"North · The Aviary":"Cross the spindle"];
  return [h.route[h.advance+1]||h.center,"The Astral Engine"];
}
function millFoe(q,role,x=q.x,z=q.z){
  const a=group(world,x,q.y,z),body=group(a);
  const hp={enumerator:7,unfinished:9,scrap:2,astronomer:11,centrifuge:8,escapement:4}[role];
  const e={q,a,body,mill:role,hp,total:hp,coins:role==="scrap"?0:16,cd:1.28,flash:0,freeze:0};
  enemies.push(e);
  if(role==="escapement"){
    relicPart(body,round,"iron",0,0,0,.98,.69,.86);
    relicPart(body,hoop,"amber",0,0,.33,.52,.52,.74);
    relicPart(body,cone,"bone",0,-.26,.49,.21,.94,.18).rotation.x=2.1;
    e.wings=[];
    for(const s of [-1,1]){
      const arm=group(a,s*.21,0,0);e.wings.push(arm);
      relicPart(arm,gem,"nick",s*.54,.07,0,1.22,.19,.56);
      for(let j=0;j<3;j++)relicPart(body,gem,"amber",s*.49,-.25,j*.26-.3,.07,.82,.08).rotation.z=s*.62;
    }
  }else if(role==="unfinished"||role==="scrap"){
    for(let i=0;i<(role==="scrap"?1:3);i++){
      const g=group(body,(i-1)*.31,.45+i*.29,0);g.rotation.z=(i-1)*1.17;
      relicPart(g,round,i?"rag":"cordial",0,0,0,.74,.87,.61);boneHead(g,0,.46,.17,1.21);
      for(const s of [-1,1]){
        relicPart(g,tube,"bone",s*.48,-.22,0,.14,.89,.16).rotation.z=s*.52;
        for(let j=-1;j<2;j++)relicPart(g,gem,"bone",s*.69+j*.081,-.61,.14,.09,.16,.41);
      }
    }
  }else if(role==="centrifuge"){
    e.rotor=group(a,0,.73,0);
    for(let j=0;j<3;j++){
      const g=group(e.rotor);g.rotation.y=j*2*pi/3;
      relicPart(g,gem,"nick",0,0,1.32,.81,.21,2.77);
      for(let i=1;i<=5;i++)relicPart(g,cone,"cordial",.27,0,i*.38,.24,.63,.24).rotation.z=-pi/2;
    }
    batch(e.rotor);
    for(const s of [-1,1])relicPart(body,tube,"bone",s*.21,.38,0,.13,.8,.13);
    boneHead(body,0,1.18,0,1.65);
  }else{
    const tall=role==="astronomer",y=tall?3.48:2.41;
    relicPart(body,cone,"rag",0,y*.46,0,1.38,y,1.1);
    relicPart(body,tube,"bone",0,y*.59,0,.21,y*.87,.2);
    boneHead(body,0,y,0,1.39);
    for(const s of [-1,1]){
      relicPart(body,gem,"bone",s*.47,y*.61,.25,.16,y*.57,.21).rotation.z=s*.23;
      relicPart(body,cone,"iron",s*.16,y+.43,0,.37,1,.48);
    }
    if(tall){
      for(let j=0;j<4;j++)relicPart(body,tube,j%2?"iron":"amber",0,y-j*.126,j*.54,.91-j*.13,.68,.91-j*.13).rotation.x=1.81;
      mesh(body,round,0xff3d13,0,y-.48,1.97,.41,.42,.18,false);
      e.sight=group(world);
      mesh(e.sight,hoop,0xff6419,0,0,0,3.8,3.8,2,false).rotation.x=pi/2;
      e.ray=mesh(e.sight,tube,0xffbf55,0,4,0,.04,8,.04,false);
      e.sight.visible=false;
    }else{
      for(let j=0;j<5;j++){
        relicPart(body,tube,"amber",0,1.19+j*.15,.42,.04,.96,.04).rotation.z=pi/2;
        for(let i=0;i<4;i++)relicPart(body,round,j%2?"cordial":"bone",i*.139-.42+(j%3)*.17,1.19+j*.15,.42,.133,.154,.139);
      }
    }
  }
  batch(body);return e;
}
function millScrap(e){
  if(e.scrapped)return;
  e.scrapped=true;blood(e.a.position,12,0x9e2611);
  e.hp=0;e.a.visible=false;if(e.sight)e.sight.visible=false;
}
function millDeath(e){
  const b=e.a.position;
  if(e.sight)e.sight.visible=false;
  if(e.mill==="unfinished")for(const s of [-1,1])millFoe(e.q,"scrap",b.x+s*.57,b.z);
  if(e.mill==="enumerator")blood(b,22,brass);
  if(e.clock){
    const h=world.userData.engine;h.dead=true;
    e.hands.visible=false;
    const key=pickup(e.q,"key",b.x-e.q.x,b.z-e.q.z);
    key.a.clear();key.a.add(e.key);e.key.position.set(0,-.17,0);e.key.scale.setScalar(.68);
    prologue.afterClock();
    story("The islands stopped. Something in the sun knocked three times.");
    for(const j of [0,.4,.8])strikeSound("iron",.44,.68,j);
  }
}
function millBolt(e,angle=0,tool=false){
  const b=e.a.position,x=p.x+vx*.31-b.x,z=p.z+vz*.31-b.z,d=max(1,hypot(x,z)),t=Math.atan2(x,z)+angle;
  const a=group(world,b.x,b.y+1,b.z);a.rotation.y=t;
  relicPart(a,gem,"amber",0,0,0,.21,.21,1);
  if(tool)relicPart(a,hoop,"nick",0,0,.32,.52,.52,.61);
  mesh(a,round,0xff4b12,0,0,.38,.26,.26,.38,false);
  missiles.push({source:e,a,x:sin(t),z:cos(t),slope:clamp((p.y-b.y)/d,-.7,.7),life:2,speed:tool?9:12});
  strikeSound("iron",1.58,.14);
}
function millFight(e,dt){
  if(e.clock)return horologistStep(e,dt);
  const b=e.a.position,q=e.q,d=gap(b),t=world.userData.engine.t;
  if(e.scrapped)return;
  if(d>16||abs(p.y-q.y)>8){if(e.sight)e.sight.visible=false;return;}
  const dx=(p.x-b.x)/max(.01,d),dz=(p.z-b.z)/max(.01,d);
  e.a.rotation.y=Math.atan2(dx,dz);
  e.cd-=dt;
  const move=s=>{
    b.x=clamp(b.x+dx*s*dt,q.x-q.w*.46,q.x+q.w*.46);
    b.z=clamp(b.z+dz*s*dt,q.z-q.d*.46,q.z+q.d*.46);
  };
  if(q.belt&&!e.transfer){
    b.z+=q.vz*dt*.69;
    if(!inside(q,b.x,b.z,.25)){millScrap(e);return;}
  }
  if(e.mill==="astronomer"){
    if(e.cd<.89&&!e.sight.visible){
      e.sight.visible=true;e.sight.position.set(p.x,floor?.y??p.y,p.z);
      e.ray.scale.x=e.ray.scale.z=.047;strikeSound("bellPlate",1.6,.24);
    }
    if(e.cd<=0){
      const o=e.sight.position;e.ray.scale.x=e.ray.scale.z=2.91;
      if(gap(o)<1.9&&abs(p.y-o.y)<3)hurt(2);
      for(const f of enemies)if(f!==e&&f.mill&&!f.clock&&f.a.position.distanceTo(o)<2.4)millScrap(f);
      shock=.13;e.cd=3.63;
    }else if(e.cd<3.41&&e.cd>1)e.sight.visible=false;
  }else if(e.mill==="enumerator"){
    move(d<4?-2.8:1.5);
    e.body.rotation.z=e.flash>0?.27*sin(t*64):0;
    if(e.flash>0)e.cd=1.24;
    if(e.cd<=0){
      millBolt(e,(e.count||0)*.087);e.count=((e.count||0)+1)%3;e.cd=e.count?.28:4.15;
    }
  }else if(e.mill==="centrifuge"){
    if(e.cd<0)e.cd=4.26;
    const spin=e.cd>1.61;
    e.body.rotation.z=spin?0:.58*sin(t*7);
    e.rotor.rotation.y+=dt*(spin?7:.6);
    if(spin){
      move(2.39);
      if(d<2.61&&abs(p.y-b.y)<.98)hurt(1);
      for(const f of enemies)if(f!==e&&f.mill&&!f.clock&&b.distanceTo(f.a.position)<2.1)millScrap(f);
    }
  }else if(e.mill==="escapement"){
    for(const [i,w] of e.wings.entries())w.rotation.z=(i?1:-1)*sin(32*t);
    if(e.attached>0){
      e.attached-=dt;b.copy(p);b.x+=.38;b.y+=.39;
      if(!world.userData.engine.drain||e.attached<=0)millScrap(e);
    }else{
      b.y+=clamp(p.y+.53-b.y,-dt*5,dt*5);
      b.x+=dx*dt*4.68;b.z+=dz*dt*4.68;
      if(d<1&&abs(b.y-p.y)<1.45&&dash<=0&&attack<=0){
        world.userData.engine.drain=e.attached=2.5;
        say("Escapement · Slash or double jump");hurt(1);
      }
    }
  }else{
    // A free hand can catch the adjoining belt and pull the assembly across.
    if(e.cd<0){
      e.cd=1.55;
      if(floor?.belt&&q!==floor&&d<8.5&&abs(floor.y-q.y)<1.6){
        e.transfer={to:floor,x:b.x,z:b.z,y:b.y,t:0};
      }
    }
    if(e.transfer){
      const v=e.transfer;
      v.t=min(1,v.t+dt*1.77);
      b.x=v.x+(v.to.x-v.x)*v.t;b.z=v.z+(v.to.z-v.z)*v.t;
      b.y=v.y+(v.to.y-v.y)*v.t+1.6*sin(pi*v.t);
      if(v.t===1){e.q=v.to;e.transfer=null;}
      return;
    }
    e.body.position.y=.69*max(0,sin(e.cd*5));
    move(e.cd<.38?7:2);
    if(d<1.17&&abs(p.y-b.y)<1.4&&attack<=0)hurt(1);
  }
}

// The room on the neck and its occupant separate in the last act.
function millKey(parent){
  const key=group(parent);
  relicPart(key,hoop,"amber",0,1.41,0,.94,.94,1.2);
  relicPart(key,tube,"amber",0,.05,0,.18,2.1,.18);
  for(let i=0;i<3;i++)relicPart(key,cube,"nick",.15,-.93+.26*i,0,.38,.14,.14);
  return key;
}
function horologistFigure(a){
  const pilot=group(a);
  const head=boneHead(pilot,0,.97,0,1.5);
  mesh(head,hoop,brass,.086,.061,.205,.168);
  mesh(head,hoop,steel,.086,.061,.253,.123);
  for(let i=0;i<6;i++)ball(head,brass,.18,.04-.052*i,.17,.027);
  relicPart(pilot,cone,"rag",0,.44,0,.81,.96,.72);
  relicPart(pilot,cone,"iron",0,1.56,0,.51,.89,.57).rotation.z=-.34;
  for(const s of [-1,1])relicPart(pilot,gem,"bone",s*.34,.57,.21,.16,.69,.15).rotation.z=s*.61;
  const key=millKey(pilot);key.position.set(.68,.73,0);
  return {pilot,key,head};
}
function makeHorologist(h){
  const q=h.center,a=group(world,q.x,q.y,q.z),frame=group(a),booth=group(frame,0,3.66,0);
  const e=h.boss={a,q,clock:1,mill:"keeper",hp:57,total:57,coins:135,ward:true,flash:0,freeze:0,frame,cd:0,age:0};
  e.a.name="Chief Horologist";
  e.wheel=millWheel(frame,0,.87,0,1.48);
  relicPart(frame,tube,"bone",0,2,0,.55,3,.54);
  for(const s of [-1,1]){
    relicPart(frame,gem,"iron",s*.93,2.37,0,.53,2.28,.6).rotation.z=s*1.12;
    relicPart(frame,cone,"bone",s*1.61,2.81,0,.58,1.26,.58).rotation.z=-s*.42;
    for(let j=0;j<4;j++)relicPart(frame,gem,"amber",s*.48,1.61+j*.29,.16,1.67,.37,.31).rotation.z=s*.18;
  }
  for(let i=-3;i<=3;i++)boneHead(frame,i*.32,2.71+.06*i*i,.53-.036*i*i,1.08);
  for(const y of [0,1.91])relicPart(booth,cube,"amber",0,y,0,2.57,.14,1.89);
  for(const x of [-1,1])for(const z of [-.77,.77])relicPart(booth,tube,"iron",x,.92,z,.14,2,.14);
  box(booth,clockShell,0,.98,-.84,2,1.85,.13);
  box(booth,oak,-.6,.49,.49,.76,.12,.43);
  box(booth,oak,-.6,.28,.49,.12,.5,.13);
  lamp(booth,.77,0);
  const {pilot,key}=horologistFigure(a);
  e.pilot=pilot;e.key=key;
  e.pilot.position.set(0,3.8,.24);
  e.key.visible=false;
  e.pend=group(frame,0,3.03,-.74);
  relicPart(e.pend,tube,"amber",0,-1.7,0,.12,3.4,.12);boneHead(e.pend,0,-3.22,0,2.12);
  e.hands=group(world,q.x,q.y,q.z);
  e.arms=[.51,2.5].map((y,i)=>{
    const g=group(e.hands,0,y,0);
    relicPart(g,gem,"amber",0,0,3.6,.59,.45,7.9);
    for(let j=1;j<=6;j++)mesh(g,gem,i?0x86caff:0xff5418,0,.13,j,.31,.23,.33,false);
    batch(g);return g;
  });
  // Batch only static parts. Nested animated wheels retain their own matrices.
  frame.remove(e.wheel,e.pend);batch(frame);frame.add(e.wheel,e.pend);
  markWarden(e);e.seal.userData.baseHeight=6.7;wardens++;enemies.push(e);
}
function clockHit(e){
  if(e.clock===1&&e.hp<=36){
    e.hp=36;e.clock=2;e.age=0;e.hands.visible=false;e.a.name="The Broken Clock";
    const h=world.userData.engine;
    for(const [i,q] of h.sat.entries())q.travel.phase=i*2*pi/5+.45-q.travel.rate*h.t;
    e.dest=h.sat[0];e.slide=1.05;e.cd=4.8;
    strikeSound("iron",.41,.63);
    say("Pursue him on the outer wheels");shock=.24;
  }else if(e.clock===2&&e.hp<=11){
    e.hp=11;e.clock=3;e.age=0;e.slide=.85;e.dest=goal;e.cd=1;
    e.frame.visible=false;e.a.rotation.y=0;e.key.visible=true;e.pilot.position.set(0,0,0);
    e.a.name="The Little Man";e.seal.userData.baseHeight=2.55;
    blood(e.a.position,30,brass);strikeSound("iron",.41,.63);shock=.32;
  }
}
function horologistStep(e,dt){
  const h=world.userData.engine,b=e.a.position;
  if(!e.awake){
    if(gap(goal)>8.9||abs(p.y-goal.y)>5)return;
    e.awake=true;strikeSound("bellPlate",.56,.54);
  }
  if(gap(goal)>19)return;
  e.age+=dt;e.cd-=dt;
  e.wheel.rotation.z=e.age*1.97;e.pend.rotation.z=.41*sin(e.age*3.1);
  if(e.clock===1){
    e.frame.rotation.y=clamp(Math.atan2(p.x-b.x,abs(p.z-b.z)+.1),-.48,.48);
    e.wheel.scale.setScalar(e.age%3.8<1.38?1.18:.82);
    e.wheel.rotation.y=e.age%3.8<1.38?0:.87;
    for(const [i,g] of e.arms.entries()){
      const t=g.rotation.y=i?pi-1.11*e.age:1.62*e.age;
      const x=p.x-b.x,z=p.z-b.z,d=x*sin(t)+z*cos(t),dy=p.y-b.y;
      if(e.age>.95&&d>.91&&d<7&&abs(x*cos(t)-z*sin(t))<.55&&
        (i?dy>.99&&dy<2.79:dy>-.33&&dy<.91))hurt(1);
    }
  }else if(e.slide>0){
    const u=e.dest,f=min(1,dt/e.slide);
    b.x+=(u.x-b.x)*f;b.z+=(u.z-b.z)*f;
    e.slide-=dt;b.y=goal.y+2*sin(pi*min(1,max(0,e.slide)/.85));
    if(e.slide<=0){e.slide=0;e.q=u;b.y=u.y;}
  }else if(e.clock===2){
    b.set(e.q.x,e.q.y,e.q.z);
    e.frame.rotation.y=0;e.a.rotation.y=Math.atan2(p.x-b.x,p.z-b.z);
    if(e.cd<1.25&&!e.warning){e.warning=true;say("Ratchet · Reverse!");strikeSound("iron",1,.34);}
    if(e.cd<=0){
      e.warning=false;e.cd=5.1;e.slide=.85;
      e.dest=e.q===goal?h.sat[Math.floor(e.age)%5]:goal;
      for(const q of h.sat)q.reverse=h.t+2.6;
      h.belts.at(-1).reverse=h.t+2.6;
      millBolt(e);millBolt(e,.34);millBolt(e,-.34);
    }
  }else{
    const t=e.age*1.64,r=e.cd<.57?3.42:4.71;
    const x=goal.x+r*sin(t),z=goal.z+r*cos(t);
    if(e.cd<=0){millBolt(e,0,true);e.cd=1.78;}
    if(e.cd>.4){
      e.a.rotation.y=Math.atan2(x-b.x,z-b.z);
      b.x+=clamp(x-b.x,-dt*7,dt*7);b.z+=clamp(z-b.z,-dt*7,dt*7);
    }
    e.pilot.position.y=.2*abs(sin(t*6));
    if(e.age>12){e.age=0;for(const q of h.sat)q.reverse=h.t+3;strikeSound("bellPlate",.79,.49);millBolt(e,-.34,true);millBolt(e,.34,true);}
  }
}
function millCue(e){
  if(e.clock===3)return "The Little Man · Catch the key";
  if(e.clock===2)return e.warning?"Ratchet · Reversing":"Broken Clock · Follow the pilot";
  return e.age%3.8<1.38?"Horologist · Jump red, stay under blue":"Horologist · Strike the axle";
}

// Coffins enter the machine feet first. The hinged lids double as hurdles.
function returnLine(h,q,index){
  const a=group(world,q.x,q.y,q.z),lid=group(a,0,.62,-.95);
  relicPart(a,cube,"oak",0,.28,0,1.44,.43,2.4);
  for(const s of [-1,1]){
    relicPart(a,cube,"iron",s*.67,.5,0,.11,.58,2.4);
    relicPart(a,cube,"amber",0,.67,s*1.1,1.44,.18,.16);
  }
  boneHead(a,0,.75,-.53,1.57);
  for(let i=0;i<5;i++)relicPart(a,round,"bone",0,.52,i*.18-.16,1-i*.1,.33,.14);
  box(lid,oak,0,0,1.08,1.36,.1,2.26);
  for(const s of [-1,1])box(lid,brass,0,.04,1+s*.68,1.41,.11,.1);
  a.remove(lid);batch(a);batch(lid);a.add(lid);
  h.cargo.push({a,q,lid,index});
}
function millCargo(h){
  for(const {a,q,lid,index} of h.cargo){
    const t=(index+q.offset/q.d+1000)%1;
    const rise=smooth(min(t,1-t)*6);
    a.position.set(q.x+1.39*sin(index*47),q.y+.12-1.6*(1-rise),q.z+(t-.5)*q.d);
    a.visible=rangeXZ(q)<26;
    lid.rotation.x=-.69*(1+sin(h.t*4+index));
    if(rise>.9&&abs(p.x-a.position.x)<.91&&abs(p.z-a.position.z)<1.21&&
      p.y>=q.y-.1&&p.y<q.y+.86)hurt(1);
  }
}
// Concentric dials, pendants and ranks of unclaimed teeth below the jump line.
function millClockwork(h){
  for(const [x,y,z,r] of [[0,-6,-29,13],[0,-3,-73,19],[0,2,-131,28],
    [0,9,-188,17],[16,23,-232,22],[46,13,-184,17],[46,2,-135,15],[46,5,-93,19]]){
    const drum=group(world,x,y,z);
    for(let i=0;i<40;i++){
      const t=pi*i/20;
      const arm=group(drum);arm.rotation.y=t;
      relicPart(arm,cube,"iron",0,-2,r,r*.154,4,r*.086);
      box(arm,i%5?0x9d541f:0xf79c45,0,.05,.95*r,.137,.1,i%5?1.38:3.72,false);
      relicPart(arm,cone,"bone",0,-.8,.85*r,.55,2.6,.64).rotation.x=.67;
      if(i%5===0){
        relicPart(arm,gem,"amber",0,0,.43*r,r*.12,1.3,.96*r);
        relicPart(arm,tube,"iron",0,-6.4,.91*r,1.68,13,1.68);
        relicPart(arm,hoop,"amber",0,0,r*.68,2.21,2.78,1.33).rotation.x=pi/2;
      }
    }
    batch(drum);h.dials.push(drum);
  }
  const clock=group(world,46,14.028,-93);
  for(let i=0;i<60;i++){
    const g=group(clock);g.rotation.y=i*pi/30;
    box(g,brass,0,.01,5.48,.105,.044,i%5?.28:1.04);
    if(!(i%5))mesh(g,gem,0xffbf62,0,.06,4.76,.21,.03,.35,false);
  }
  for(const r of [2.4,8.48,12.41])relicPart(clock,hoop,"amber",0,.012,0,r,r,.51).rotation.x=pi/2;
  batch(clock);h.scenes.push(clock);
  for(const s of [-1,1]){
    const cable=group(world,46+s*5,18,-117);
    for(let i=0;i<11;i++)relicPart(cable,hoop,"amber",s*.53*i,4+i*1.44,0,1.28,2.24,2.4).rotation.y=(i%2)*1.12;
    batch(cable);h.chains.push(cable);
  }
  for(const [x,y,z] of [[-8,3,-32],[8,7,-66],[-10,9,-89],[-6,16,-166],[12,31,-237],[42,37,-213],[53,15,-97]]){
    lightPool(x,y,z,0xff721d,19,12);
  }
}

// The shredder spans every lane. Thick ribs carry hooked, blood-black teeth.
function millShredder(){
  const drum=group(world);
  relicPart(drum,tube,"iron",0,0,0,7.8,18,7.8).rotation.z=pi/2;
  for(let j=-5;j<=5;j++){
    const a=group(drum,j*1.65,0,0);
    a.rotation.x=j*.26;
    relicPart(a,hoop,"amber",0,0,0,8.52,8.52,5.6).rotation.y=pi/2;
    for(let i=0;i<12;i++){
      const blade=group(a);blade.rotation.x=i*pi/6;
      relicPart(blade,gem,"nick",0,4.62,.26,.79,2.52,1.52).rotation.x=.45;
      relicPart(blade,cone,"cordial",0,5.37,.59,.56,1.05,.69).rotation.x=.45;
      mesh(blade,gem,0xfc5919,0,4.14,-.38,.67,.29,.26,false);
    }
  }
  batch(drum);drum.visible=false;return drum;
}

// One cycle in the Sorting House. The Horologist slows this same rig down for the film.
function returnReader(parent){
  const a=group(parent),rail=group(a),old=group(a,-.88,1,0),fresh=group(a,.89,1,0);
  for(const s of [-1,1]){
    cyl(rail,brass,s*1.41,1.31,-.42,.15,2.77);
    mesh(rail,hoop,brass,s*.88,1,-.29,1.09,1.46,.82);
    for(let i=0;i<5;i++)box(rail,steel,s*.88+.21*(i-2),.34,-.03,.15,.13,.86);
  }
  box(rail,oak,0,2.67,-.41,3.14,.28,.48);
  box(rail,0x770912,0,1.11,0,.81,.97,.18);
  for(const y of [.72,1.51])box(rail,gold,0,y,.12,.84,.053,.08);
  for(let j=0;j<7;j++)box(rail,ivory,-.052+.05*sin(j),.87+j*.08,.1,.51+.11*sin(j),.024,.034);
  for(const g of [old,fresh]){
    boneHead(g,0,.18,0,1.21);
    for(let j=0;j<4;j++)box(g,g===old?boneTone:tendon,0,-.22-j*.096,0,.57-j*.068,.073,.29);
    batch(g);
  }
  batch(rail);
  const feeler=box(a,gold,0,1.4,.175,.77,.046,.069);
  const light=mesh(a,gem,0x74ffe2,0,0,0,.222,.36,.19,false);
  const mote=mesh(a,gem,0xffb232,0,0,0,.146,.19,.15,false);
  const blade=group(a,0,2.62,.43);
  box(blade,steel,0,0,0,.18,.83,.116);
  box(blade,ivory,0,-.4,0,.47,.12,.14).rotation.z=.21;
  return {a,run(t){
    const ease=(start,end)=>smooth((t-start)/(end-start));
    feeler.position.y=1.42-.51*ease(0,4);
    const lift=ease(4.5,7.63),send=ease(12,15.34),fall=ease(16.49,18);
    light.position.set(-.88+.56*lift+1.21*send,1.14+.88*(lift-send)+.21*sin(pi*send),.39);
    light.visible=t>=4.5;
    blade.position.y=2.92-.85*(ease(8,8.4)-ease(9.2,10.36));
    mote.position.set(light.position.x+.51,light.position.y-2.7*ease(8.42,11.06),.35);
    mote.visible=t>5 && t<11.06;
    old.position.y=1-fall*3;old.rotation.z=fall*2;old.visible=t<18;
    fresh.rotation.y=-.66*ease(15.34,16.3);
  }};
}
