"use strict";

// V · The Crown Vaults. The Mother kept a soul to a body. Since her death
// the royal mint weighs its dead by the pound.
function boneHall(index,edge){
  const foundry=world.userData.foundry??=createFoundry();
  const [name,w,d,y,due]=[
    ["The Rattle Tax",15.4,21.6,1.22,10],
    ["The Long Spine",23,18,0,18],
    ["The Wrong Saint",24,26,0,11]
  ][index];
  const entry=platform(0,y,edge-2.2,13.2,4.4,"crypt");
  entry.save=true;
  const q=platform(0,y,edge-4.4-d/2,w,d,"crypt");
  const exit=q.z-d/2;
  const r={index,name,q,entry,due,exit,live:[],kills:0,age:0,gate:0,open:false};
  q.foundry=r;
  foundry.halls.push(r);
  const grate=r.grate=group(world,0,y,exit+.38);
  // A barrier across the landing, including its lateral dash approaches.
  const span=max(w,15.4);
  fixtures.push(r.lock={x:0,z:grate.position.z,w:30,d:.48,top:y+12,curtain:true});
  for(let i=-Math.floor(span*.5);i<=span*.5;i++){
    relicPart(grate,tube,"iron",i,2.38,0,.17,4.8,.17);
    relicPart(grate,cone,"nick",i,5.02,0,.34,.68,.34);
    if(!(i%2)){
      const seal=group(grate,i,2.46,.17);
      boneHead(seal,0,0,0,1.76);
      mesh(seal,gem,0xff5414,0,-.62,.06,.18,.48,.15,false);
    }
  }
  for(const h of [.46,2.45,4.37])relicPart(grate,cube,"iron",0,h,0,span,.25,.27);
  batch(grate);
  for(const s of [-1,1]){
    const x=s*(w/2+.24);
    const rail=group(stat,x,y,q.z);
    box(rail,brass,0,.08,0,.51,.34,d);
    for(let i=-1;i<=1;i++){
      const z=q.z+i*(d*.5-.8);
      const pier=group(stat,x,y,z);
      cyl(pier,basalt,0,3.8,0,1.4,9);
      for(const h of [.36,3.8,6.1])cyl(pier,brass,0,h,0,1.74,.26);
      const totem=group(pier,0,5.08,0);
      totem.rotation.y=-s*1.21;
      boneHead(totem,0,0,.55,4.55);
      for(const a of [-1,1])
        relicPart(totem,cone,"bone",a*.86,.92,.75,.39,1.94,.39).rotation.z=-a*.34;
      for(let j=-2;j<=2;j++){
        const ember=mesh(pier,gem,j%2?0xef3711:0xffba57,-s*.44,.93,.33*j,.36,1.21+.53*cos(i*2+j*4),.27,false);
        ember.rotation.x=.21*j;
      }
      for(let j=0;j<7;j++){
        const a=group(pier,s*.57,.23+.08*(j%3),.82*sin(j*4));
        relicPart(a,tube,"bone",0,0,0,.19,2.1,.19).rotation.set(j*.58,0,.82+j*.6);
      }
    }
    for(let i=0;i<5;i++){
      const z=q.z+(i-2)*d*.18;
      box(stat,inlay,s*(w/2-.49),y+.015,z,.13,.032,d*.16);
      if(index===1)mesh(stat,gem,0xe04413,s*9.6,y+.031,z,.43,.045,.66,false);
    }
    if(index)crate(entry,s*4.8,0,true);
  }
  // Three concentric dies in the stone, the last one large enough for a giant.
  const die=group(stat,0,y+.021,q.z);
  for(let i=0;i<3;i++){
    const c=1.44+index*.8+i*1.37;
    mesh(die,hoop,i===1?brass:ink,0,i*.006,0,c,c,.12).rotation.x=pi/2;
  }
  for(let i=0;i<18;i++){
    const a=group(die);a.rotation.y=i*pi/9;
    box(a,i%3?brass:ivory,0,0,2.89+index*.42,.082,.038,i%3?.38:1.04);
  }
  if(index===2){
    // A row of preserved bodies beyond each side of the final gate.
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const casework=group(stat,s*6.92,y,exit-.87-i*1.52);
      casework.rotation.y=-s*1.28;
      vaultCase(casework,i+(s>0?5:0));
    }
    // Rib vault over the last die. Its crown remains after the body breaks.
    for(const s of [-1,1])for(let i=0;i<6;i++){
      const rib=group(stat,s*(11-i*.44),y,exit+1.24);
      const rise=4.3+i*1.27;
      sinew(rib,relicMaterial("bone"),[0,0,0],[-s*1.85,rise,.26],.55);
      sinew(rib,relicMaterial("bone"),[-s*1.85,rise,.26],[-s*(4.4+i*.62),rise+2,1],.79,true);
    }
    const idol=group(stat,0,y+7.82,exit+.42);
    boneHead(idol,0,0,0,9);
    boneCrown(idol,0,1.7,0,3.2);
  }
  // A clear landing past the portcullis. Align the last sprint with
  // the centreline of the narrow first tile of the Brass Throat.
  const bank=r.bank=platform(0,y,exit-2.2,13.2,4.4,"crypt");
  bank.mintExit=true;
  if(index)pickup(bank,"heal").reserveAtFull=true;
  for(const s of [-1,1]){
    box(stat,brass,s*2.08,y+.017,bank.z,.11,.053,4.36);
    lamp(group(stat,0,y,0),s*2.87,bank.z);
  }
  return exit-4.4;
}
function boneCourt(q){
  const f=world.userData.foundry;
  const r={index:3,name:"The Drovers",q,live:[],age:0,kills:0,open:true};
  f.halls.push(r);
}
function createFoundry(){
  const f={halls:[],serial:0,fragments:[],reveal:0};
  // All kills leave a small, persistent wet patch. One draw call per hall.
  f.draw=boneTheatre(f);
  return f;
}
function boneObjective(f){
  for(const r of f.halls){
    if(r.open || !r.started || p.z>r.entry.z+4 || p.z<r.exit-1)continue;
    let target,rank=1e6;
    for(const e of r.live){
      const b=e.a.position,w=gap(b)-(e.cast.crowned || e.cast.type==="saint"?35:0);
      if(w<rank){rank=w;target=b;}
    }
    if(!target)continue;
    const king=r.index===2 && !r.broken;
    const task=king ? "The Wrong Saint · Break the ribs" :
      r.index===2 && !r.severed ? "Sever the crowned spine" :
      r.index===1 && !r.severed ? "Slay the bone serpent" :
      r.name+" · "+min(r.due,r.kills)+"/"+r.due;
    return [target,task];
  }
}
function boneStatus(f,tag){
  const r=f.active;
  if(!r || r.open || mode!=="play" || sinking)return false;
  const king=r.index===2 && !r.broken;
  const target=king?r.giant:r.spine;
  const ratio=target?.hp>0?target.hp/target.total:1-r.kills/r.due;
  const text=king?"The Wrong Saint":r.kills>=r.due?"Sever the spine":
    r.name+" · "+(r.due-r.kills)+" due";
  if(tag.dataset.last!==text){
    $("wardTitle").textContent=tag.dataset.last=text;
  }
  $("wardLife").style.transform="scaleX("+clamp(ratio,0,1)+")";
  tag.hidden=false;tag.style.left="50%";tag.style.top=portrait?"17%":"14%";
  return true;
}
function castBones(r,type,x,z,crowned=false){
  const f=world.userData.foundry,id=f.serial++;
  const [name,hp,coins,radius,height]={
    levy:["Penny dead",3,6,.68,.91],
    foot:["Hopping jaw",5,12,.66,.82],
    rake:["Four-handed sexton",12,24,.98,.90],
    snake:["The Tithe Snake",crowned?28:20,60,1.01,1.09],
    saint:["The Wrong Saint",22,90,2.13,1.68]
  }[type];
  const q=r.q, a=new T.Group();
  a.name=name;a.position.set(x,q.y,q.z+z);
  const h={type,r,id,radius,height,crowned,mode:"rise",span:type==="saint"?1.43:.34+.07*(id%4),
    cd:.18+.14*(id%5),phase:id*2.39,dx:0,dz:1};
  h.t=h.span;
  // Logical actors carry contact and AI. Only instanced body parts are drawn.
  const e={q,a,kind:"castoff",cast:h,hp,total:hp,coins,flash:0,freeze:0};
  if(type==="snake"){
    r.spine=e;
    h.tail=Array.from({length:crowned?16:12},(_,i)=>
      new T.Vector3(x-(x>0?1:-1)*.52*(i+1),q.y+.49,q.z+z-.58*sin(i*.45)));
  }
  if(type==="saint")r.giant=e;
  r.live.push(e);enemies.push(e);
  return e;
}
function boneMuster(r){
  r.started=true;
  if(r.index===0){
    // Two files are a clean shot for Gravewind, then the jaws flank you.
    for(let j=0;j<5;j++)for(const s of [-1,1])
      castBones(r,"levy",s*(.92+.19*(j%2)),5-j*2.23);
    for(const s of [-1,1])castBones(r,"foot",s*5.4,-3);
    say("Ten skulls for the gate · Heavy, Slash, Heavy");
  }else if(r.index===1){
    castBones(r,"snake",7,-4);
    for(const s of [-1,1]){
      castBones(r,"rake",s*6,1);
      castBones(r,"foot",s*8.6,-2.5);
      for(let j=0;j<5;j++)castBones(r,"levy",s*(2.5+(j%3)*1.13),5-j*2.41);
    }
    say("The Long Spine · Cut anywhere along its back");
  }else if(r.index===2){
    castBones(r,"saint",0,-1.7);
    strikeSound("bone",.37,.49);
    strikeSound("groan",.41,.4,.32);
    strikeSound("iron",.55,.29,.88);
    story("The Mother used to count them. Now they weigh them.");
  }else{
    for(const s of [-1,1])for(let j=0;j<4;j++)
      castBones(r,"levy",s*(2.04+1.78*(j%2)),3.6-j*1.96);
    say("Lead the bull through the dead");
  }
}
function boneStep(f,dt){
  f.active=null;f.reveal=0;
  for(const r of f.halls){
    const q=r.q,lead=p.z-q.z-q.d*.5;
    if(r.stains)r.stains.visible=abs(q.z-p.z)<q.d/2+20;
    if(!r.started && lead<(r.index===3?-.15:5.74) && lead>-q.d && abs(p.x)<q.w*.5+2)
      boneMuster(r);
    if(!r.started)continue;
    r.age+=dt;
    if(r.hatch>0 && (r.hatch-=dt)<=0)boneHatch(r);
    if(r.index===1 && r.kills>=7 && !r.reinforced){
      r.reinforced=true;
      strikeSound("bone",.62,.36);
      for(const s of [-1,1])for(let i=0;i<3;i++)
        castBones(r,"levy",s*(1.51+1.12*i),-7+.44*i);
    }
    if(lead<5.74 && lead>-q.d-1){
      f.active=r;
      if(r.index===2 && !calmCamera && !r.broken)
        f.reveal=sin(pi*clamp(r.age/1.94,0,1))**2*smooth((lead+12)/9);
    }
    if(r.index===2 && r.open && !r.visited && p.z<r.exit && health>0){
      r.visited=true;
      prologue.afterSaint();
    }
    if(r.open && r.grate && r.gate<1){
      r.gate=min(1,r.gate+dt*2.55);
      r.grate.position.y=q.y-smooth(r.gate)*5.62;
      if(r.gate===1)r.grate.visible=false;
    }
  }
  for(let i=f.fragments.length-1;i>=0;i--){
    const b=f.fragments[i];
    if((b.life-=dt)<=0){f.fragments[i]=f.fragments.at(-1);f.fragments.pop();continue;}
    b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vy-=31*dt;
    if(b.y<b.base && b.vy<0){b.y=b.base;b.vy*=-.34;b.vx*=.63;b.vz*=.63;}
  }
}
function boneScatter(b,y,n,force){
  const f=world.userData.foundry;
  for(let i=0;i<n && f.fragments.length<64;i++){
    const u=f.serial+i*2.4, speed=force*(.64+.35*sin(i*7.7));
    f.fragments.push({x:b.x,z:b.z,y:b.y+.91,base:y+.14,vx:speed*sin(u),vz:speed*cos(u),
      vy:3+(i%5)*1.73,life:.84+(i%4)*.21,skull:i%7===0,u});
  }
}
function boneDeath(e){
  const b=e.a.position,h=e.cast,r=h.r,q=e.q;
  r.live.splice(r.live.indexOf(e),1);
  boneStain(r,b,h.type==="saint"?2.42:.94);
  boneScatter(b,q.y,h.type==="saint"?30:5,h.type==="saint"?10:5.3);
  if(h.type==="snake"){
    r.severed=true;
    for(const part of h.tail)boneScatter(part,q.y,2,4);
  }else if(h.type==="saint"){
    r.broken=true;
    shock=.29;
    strikeSound("bone",.56,.54);
    strikeSound("iron",.38,.33,.13);
    // Delay the brood so the killing sweep cannot also
    // erase the contents of the rib cage.
    r.hatch=.39;
    say("The crown is moving");
    return;
  }
  r.kills++;
  if(!r.open && r.kills>=r.due && (r.index===0 || r.severed)){
    r.open=true;
    fixtures.splice(fixtures.indexOf(r.lock),1);
    strikeSound("iron",.49,.38);
    dc=0;
    ring(q,0xffc15e,3.1);
    say("Paid in bone · Gate open");
  }
  if(r.due && r.open && !r.live.length && !r.bounty){
    r.bounty=true;goldCount+=90*mult();hud();
    say("All the marrow · +90 gold");
  }
}
function boneHatch(r){
  castBones(r,"snake",.8,-5.7,true);
  for(const s of [-1,1]){
    castBones(r,"rake",s*4,-1.6);
    castBones(r,"foot",s*6,2.4);
    for(let i=0;i<4;i++)castBones(r,"levy",s*(1.34+i*1.56),2.73*cos(i*2.47)+.4);
  }
}

// A spine is one opponent with many contact points. The existing per-stroke
// hit set still prevents multiplying damage by the number of vertebrae.
function boneTailHit(e,m,shaft,near){
  if(e.cast?.type!=="snake" || m.reflected)return false;
  for(const a of e.cast.tail){
    if(m.radial ? gap(a)<3.58 && abs(a.y-p.y)<1.9 :
      shaft.closestPointToPoint(a,true,near).distanceToSquared(a)<(m.heavy?.94:.65)){
      boneScatter(a,e.q.y,2,2);
      return true;
    }
  }
  return false;
}
function boneImpact(e,m){
  const h=e.cast;
  if(h.type==="saint"){
    e.recoil.speed=e.freeze=0;
    if(e.hp>0)boneScatter(e.a.position,e.q.y,5,6.4);
  }else if(h.type==="snake"){
    e.recoil.speed*=.23;
    if(m.heavy && h.mode==="rush")boneState(h,"rest",.59);
  }else if(h.type==="rake" && (m.heavy || m.burst)){
    boneState(h,"rest",.46);
  }else if(h.mode==="leap"){
    e.a.position.y=e.q.y;
    boneState(h,"rest",.48);
  }
  if(e.hp<=0)boneDeath(e);
}
function boneState(h,mode,t){
  h.mode=mode;h.t=h.span=t;
}
function boneMove(e,x,z){
  const q=e.q,b=e.a.position,pad=e.cast.type==="saint"?1.94:.6;
  b.x=clamp(x,-q.w/2+pad,q.w/2-pad);
  b.z=clamp(z,q.z-q.d/2+pad+.34,q.z+q.d/2-pad);
}
function boneBull(f){
  const r=f.halls[3],bull=f.bull;
  if(!r.started || bull.state!=="charge")return;
  const a=bull.a.position;
  for(let i=r.live.length-1;i>=0;i--){
    const e=r.live[i],b=e.a.position;
    if(hypot(a.x-b.x,a.z-b.z)>1.52)continue;
    e.hp=0;boneDeath(e);
    enemies.splice(enemies.indexOf(e),1);
    blood(b,9,0xcdb08e);strikeSound("bone",.74,.19);
    goldCount+=e.coins*mult();hud();
  }
}
function boneDuel(e,dt){
  const h=e.cast,r=h.r,q=e.q,b=e.a.position;
  const giant=h.type==="saint",foot=h.type==="foot",rake=h.type==="rake",snake=!!h.tail;
  const active=world.userData.foundry.active===r;
  e.freeze-=dt;
  if(!active || e.freeze>0)return;
  h.t-=dt;
  const d=gap(b),x=(p.x-b.x)/(d||1),z=(p.z-b.z)/(d||1);
  const close=abs(p.y-q.y)<1.32 && inside(q,p.x,p.z,.12);
  if(h.mode==="rise"){
    if(h.t<=0)boneState(h,"hunt",0);
    return;
  }
  if(h.mode==="rest"){
    if(h.t>0)return;
    h.cd=.15;
    boneState(h,"hunt",0);
  }
  if(h.mode==="hunt"){
    h.cd-=dt;
    const reach=giant?6.6:snake?9.8:rake?3.7:foot?6.9:1.55;
    const speed=giant?2.36:snake?4.6:rake?3.74:foot?3.38:1.74+.14*(h.id%4);
    // The levy tries to surround the player, with a little repulsion at
    // shoulder distance. No colliders pin the runner against a wall.
    const flank=giant?0:snake?.73*sin(h.phase):clamp((d-1.6)*.25,0,.68)*sin(h.id*8.1);
    let dx=(x-z*flank)*speed,dz=(z+x*flank)*speed;
    if(!giant)for(const other of r.live){
      if(other===e)continue;
      const a=other.a.position,u=b.x-a.x,v=b.z-a.z,l=u*u+v*v;
      if(l<1.17){dx+=u*(1.17-l)*4.8;dz+=v*(1.17-l)*4.8;}
    }
    h.phase+=dt*(foot?12:snake?4:6.4);
    e.a.rotation.y=Math.atan2(x,z);
    if(foot)b.y=q.y+.32*abs(sin(h.phase));
    if(h.cd<=0 && d<reach && inside(q,p.x,p.z,.27)){
      h.dx=x;h.dz=z;h.spent=false;
      h.reach=min(d+.53,reach);
      boneState(h,"tell",giant?.87:snake?.59:rake?.56:foot?.31:.37);
      if(giant || snake || rake)strikeSound(giant?"groan":"bone",snake?.46:giant?.38:.73,.24);
      b.y=q.y;
    }else if(d>.88)boneMove(e,b.x+dx*dt,b.z+dz*dt);
  }else if(h.mode==="tell" && h.t<=0){
    if(giant){
      boneState(h,"quake",.79);
      strikeSound("iron",.34,.5);shock=.21;
    }else if(snake)boneState(h,"rush",.64);
    else if(foot)boneState(h,"leap",.51);
    else if(rake)boneState(h,"sweep",.66);
    else{
      if(close && d<1.92 && x*h.dx+z*h.dz>.23)hurt(1);
      boneState(h,"rest",.87);
    }
  }else if(h.mode==="leap" || h.mode==="rush"){
    const k=1-max(0,h.t)/h.span,v=snake?18:h.reach/h.span;
    boneMove(e,b.x+h.dx*v*dt,b.z+h.dz*v*dt);
    if(foot)b.y=q.y+1.86*sin(pi*k);
    if(!h.spent && gap(b)<(snake?1.18:.85) && abs(p.y-b.y)<1.23 && inside(q,p.x,p.z)){
      h.spent=true;hurt(2);
    }
    if(!snake && h.t<=0)b.y=q.y;
    if(h.t<=0)boneState(h,"rest",snake?1.15:.72);
  }else if(h.mode==="sweep" || h.mode==="quake"){
    const k=1-max(0,h.t)/h.span;
    if(rake && k<.44)boneMove(e,b.x+h.dx*dt*6.4,b.z+h.dz*dt*6.4);
    if(!h.spent && close && (giant?abs(d-11*k)<.67:gap(b)<2.13)){
      h.spent=true;hurt(giant?3:2);
    }
    if(h.t<=0)boneState(h,"rest",giant?1.34:1.03);
  }
  if(snake){
    // Position constraints, not delayed copies of the head. Corners
    // propagate down the body and leave a path that can be vaulted.
    let prev=b;
    for(let i=0;i<h.tail.length;i++){
      const a=h.tail[i],u=a.x-prev.x,v=a.z-prev.z,k=.57/max(.001,hypot(u,v));
      a.x=prev.x+u*k;a.z=prev.z+v*k;
      a.y=q.y+.51+.13*sin(h.phase+i*.86);
      if(!h.spent && h.mode==="rush" && close && p.y<q.y+.81 && gap(a)<.77){
        h.spent=true;hurt(1);
      }
      prev=a;
    }
  }
}

// Reuse the painted faces from the Bindery. A dropped mandible, lit
// sockets and a sliver of living tissue show through the old bone.
let castShaft,castRib;
function boneHead(parent,x,y,z,size){
  binderyFaces??=[deathMask(true,true),deathMask(false,true)];
  const g=group(parent,x,y,z);
  g.scale.setScalar(size);
  mesh(g,binderyFaces[0],skullTone,0,-1.85,0);
  mesh(g,binderyFaces[1],boneTone,0,-1.85,0);
  for(const s of [-1,1]){
    mesh(g,gem,0xff8421,s*.081,.066,.188,.052,.043,.045,false);
    mesh(g,gem,boneTone,s*.074,-.241,.129,.054,.123,.066);
  }
  mesh(g,gem,tendon,0,-.214,.062,.166,.142,.186);
  mesh(g,gem,boneTone,0,-.266,.138,.219,.069,.147);
  return g;
}
function boneCrown(g,x,y,z,size){
  const a=group(g,x,y,z);
  a.scale.setScalar(size);
  cyl(a,crown,0,0,0,.98,.18,.98);
  for(let i=0;i<9;i++){
    const ray=group(a);ray.rotation.y=i*2*pi/9;
    tip(ray,crown,0,.22,.46,.17,i%3?.53:.89,.17).rotation.x=.31;
    if(i%3===0)mesh(ray,gem,0xff4915,0,.11,.52,.11,.27,.11,false);
  }
}
function boneLink(g,x,y,z,x1,y1,z1,w){
  const v=new T.Vector3(x1-x,y1-y,z1-z);
  const a=mesh(g,castShaft,boneTone,(x+x1)/2,(y+y1)/2,(z+z1)/2,w,v.length(),w);
  a.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  mesh(g,gem,boneTone,x1,y1,z1,w*1.52,w*1.41,w*1.56);
}
function boneBody(kind){
  const root=new T.Group(),body=group(root),arms=[],legs=[];
  const big=kind==="saint",rake=kind==="rake",foot=kind==="foot",snake=kind==="snake";
  const height=big?2.54:rake?.71:foot?1.18:snake?.81:.98;
  if(!foot && !snake){
    const c=group(body);
    c.scale.setScalar(big?3.37:rake?1.38:1);
    boneLink(c,0,-.1,-.07,0,.61,-.04,.111);
    mesh(c,gem,tendon,0,.4,.06,.22,.46,.27);
    for(let i=0;i<4;i++){
      const rib=mesh(c,castRib,boneTone,0,.16+i*.106,-.01,.44+.084*i,.36+.041*i,.95);
      rib.rotation.set(pi/2+.24,0,.92);
    }
    boneLink(c,-.28,.51,0,.31,.52,0,.092);
    for(const s of [-1,1]){
      const arm=group(c,s*.32,.5,0);
      arms.push(arm);
      boneLink(arm,0,0,0,s*.14,-.38,-.1,.10);
      boneLink(arm,s*.14,-.38,-.1,s*.13,-.69,.13,.084);
      mesh(arm,gem,tendon,s*.13,-.71,.13,.16,.23,.17);
      if(rake || big){
        const claw=group(c,s*.19,.16,0);
        arms.push(claw);
        boneLink(claw,0,0,0,s*.48,-.18,.21,.128);
        boneLink(claw,s*.48,-.18,.21,s*.6,-.64,.52,.108);
        for(let i=-1;i<=1;i++)
          tip(claw,boneTone,s*(.63+i*.087),-.61,.66,.076,.4,.08).rotation.x=1.96;
        for(let i=-1;i<=1;i++)
          tip(arm,boneTone,s*(.14+i*.091),-.8,.36,.115,.64,.105).rotation.x=2.08;
      }else if(s<0){
        mesh(arm,gem,ivory,-.13,-.58,.51,.133,.16,1.14).rotation.x=-.41;
        boneLink(arm,-.29,-.67,.24,.02,-.67,.24,.067);
      }
    }
    if(!rake && !big)mesh(c,gem,boneTone,0,0,0,.52,.27,.38);
  }
  if(kind==="levy" || foot){
    for(const s of foot?[0]:[-1,1]){
      const leg=group(body,s*.16,0,0);
      legs.push(leg);
      if(foot)leg.scale.set(1.46,1.23,1.56);
      boneLink(leg,0,0,0,s*.04,-.43,.123,.123);
      boneLink(leg,s*.04,-.43,.123,s*.045,-.88,-.08,.085);
      mesh(leg,gem,boneTone,s*.035,-.93,.032,.17,.13,.39);
      if(foot){
        mesh(leg,gem,tendon,0,-.45,.14,.164,.19,.164);
        for(let i=-1;i<=1;i++)tip(leg,boneTone,i*.066,-.94,.26,.061,.23,.072).rotation.x=1.57;
      }
    }
  }
  const head=boneHead(body,0,big?2.58:rake?.97:foot?.17:snake?.22:.78,
    big?.59:snake?.23:.15,big?4.95:foot?2.04:rake?1.74:snake?2.83:1.26);
  if(big){
    boneCrown(head,0,.212,0,.44);
    // The failed resurrection still has sinews. Tattered stoles, iron
    // hooks, two swept horns and a second mouth inside the rib basket.
    for(const s of [-1,1]){
      const root=group(head,s*.16,.08,-.03);
      boneLink(root,0,0,0,s*.14,.12,-.054,.102);
      tip(root,ivory,s*.172,.21,-.019,.113,.29,.098).rotation.set(.27,0,-s*.31);
      for(let j=0;j<3;j++)
        tip(body,tendon,s*(1.27+.24*j),.18,-.67,.67,4.14-j*.64,.22).rotation.z=pi+.12*s;
      sinew(body,relicMaterial("cordial"),[s*.18,-1.81,.92],[s*1.41,1.55,.09],.55);
      mesh(head,gem,0xff3d12,s*.081,.064,.186,.078,.073,.04,false);
    }
    boneHead(body,0,-.55,1.78,2.52).rotation.x=-.35;
    for(let i=0;i<12;i++){
      const g=group(body);g.rotation.y=i*pi/6;
      mesh(g,gem,tendon,0,-1.46,1.35,1.32,2.41,1.29).rotation.x=.29;
    }
    // A mound of failed bodies. The axial ribs and the smaller skulls
    // separate as the Saint stands, exposing the heart below the sternum.
    for(let i=0;i<24;i++){
      const a=i*2.39,y=-2.14+i*.158,r=2.31-.04*i;
      const knot=group(body,r*sin(a),y,r*cos(a));
      knot.rotation.y=a;
      boneLink(knot,-.5,-.32,0,.51,.35,0,.22);
      if(i%2===0)boneHead(knot,0,.11,.17,1.87).rotation.z=sin(i)*.56;
      tip(knot,boneTone,0,.56,.05,.22,1.57,.22).rotation.x=.67;
    }
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const b=group(body,s*(.47+i*.43),1.81,-.38);
      tip(b,brass,0,.88,0,.27,3+i*.51,.32).rotation.z=-s*(i+1)*.18;
      boneHead(b,0,.16,.13,1.52);
    }
    mesh(body,gem,0xff3f11,0,1.12,.96,.58,1.76,.55,false);
  }
  if(foot || snake)for(const s of [-1,1]){
    const a=group(head,s*.144,.1,-.015);
    tip(a,foot?boneTone:brass,0,.09,-.063,.075,.36,.084).rotation.set(-.74,0,-s*.52);
    tip(head,boneTone,s*.101,-.228,.204,.059,.19,.061).rotation.x=pi;
  }
  const tiara=snake?group(head):null;
  if(snake)boneCrown(tiara,0,.21,0,.47);
  return {root,body,head,tiara,arms,legs,height};
}
function bonePose(v,e){
  const h=e.cast,b=e.a.position,k=h.span?clamp(1-h.t/h.span,0,1):1;
  const rise=h.mode==="rise"?smooth(k):1, tell=h.mode==="tell"?smooth(k):0;
  const swing=h.mode==="sweep"?k:0,run=h.mode==="hunt"?1:0;
  const big=h.type==="saint",foot=h.type==="foot",rake=h.type==="rake";
  const step=sin(h.phase),sway=sin(h.phase*.5),flinch=max(0,e.flash);
  v.root.position.copy(b);
  v.root.rotation.set(0,e.a.rotation.y+swing*2*pi,0);
  v.body.position.y=v.height+(big?.19:.054)*abs(step)*run-(foot?.47:.19)*tell;
  v.body.rotation.set((big?.13:rake?.42:.225)+.08*sway-.83*tell-flinch*1.72+
    (h.mode==="leap"?2*pi*k:h.mode==="quake"?.57*(1-k):0),.21*step*run,.14*sway+flinch);
  v.root.scale.set(1,rise*.89+.11,1);
  v.head.rotation.set(-.19+.23*sin(h.phase*2)+tell*.39,sin(h.phase*.53)*.29,sway*.22);
  if(v.tiara)v.tiara.visible=!!h.crowned;
  for(let j=0;j<v.arms.length;j++){
    const arm=v.arms[j],s=j<v.arms.length/2?-1:1;
    const low=v.arms.length===4 && j%2;
    const angle=low?.2*s*step:big?-.36:rake?-.89:-.75+.39*step*s*run;
    arm.rotation.x=angle-(low?.25:1.42)*tell+(h.mode==="quake"?.93*(1-k):0)
      -(rake || big?0:h.mode==="rest"?1.24*(1-k):0);
    arm.rotation.z=s*(swing?.97:low?.12:big?.91:.22);
  }
  for(let j=0;j<v.legs.length;j++)
    v.legs[j].rotation.x=foot?.37*step+(h.mode==="leap"?1.06*sin(pi*k):0):-.18+run*step*(j?.63:-.63);
}

// One articulated reference figure per species, shared across every room.
// Emit only visible poses into fixed-capacity batches, including the debris.
const bleached=new Map();
function boneTint(mat){
  if(mat!==surfaceMaterial(boneTone) && mat!==surfaceMaterial(skullTone))return mat;
  let m=bleached.get(mat);
  if(!m){
    m=new T.MeshLambertMaterial({flatShading:true,emissive:mat===surfaceMaterial(skullTone)?0xffeed9:0xe8caaa});
    m.userData.crypt=true;
    bleached.set(mat,m);
  }
  if(m.map!==mat.map){
    m.map=m.emissiveMap=mat.map;
    m.userData.pixels=mat.userData.pixels;
    m.needsUpdate=true;
  }
  return m;
}
function boneTheatre(f){
  castShaft??=new T.CylinderGeometry(.5,.46,1,5);
  castRib??=new T.TorusGeometry(.5,.042,3,8,pi*1.72);
  const figures={},pools=new Map(),rack=group(world);
  rack.name="The King's bone mint";
  const skew=new T.Matrix4();
  function compile(root,count){
    root.traverse(o=>{
      if(!o.isMesh)return;
      o.updateMatrix();o.matrixAutoUpdate=false;
      const key=o.geometry.id+":"+o.material.id;
      let pool=pools.get(key);
      if(!pool)pools.set(key,pool={source:o,capacity:0});
      pool.capacity+=count;
      o.userData.pool=pool;
    });
  }
  for(const [type,count] of [["levy",16],["foot",4],["rake",3],["snake",1],["saint",1]]){
    const v=figures[type]=boneBody(type);
    compile(v.root,count);
  }
  const knot=new T.Group();
  mesh(knot,castShaft,boneTone,0,0,0,.25,.58,.25).rotation.x=pi/2;
  mesh(knot,castRib,boneTone,0,0,0,1.22,1.12,2.1).rotation.z=.82;
  for(const s of [-1,1])mesh(knot,gem,boneTone,s*.46,.25,0,.18,1.1,.22).rotation.z=-s*.89;
  mesh(knot,gem,tendon,0,0,0,.53,.73,.68);
  tip(knot,ivory,0,.62,0,.25,.78,.27).rotation.x=-.64;
  compile(knot,16);
  const chip=new T.Group(),head=new T.Group();
  boneLink(chip,0,-.36,0,0,.31,0,.12);
  boneHead(head,0,0,0,1.27);
  compile(head,64);compile(chip,64);
  const line=mesh(new T.Group(),cube,0xff5414,0,0,0,1,1,1,false);
  const circle=mesh(new T.Group(),hoop,0xff8126,0,0,0,1,1,1,false);
  const shadow=mesh(new T.Group(),tube,0x270f0a,0,0,0,1,1,1,false);
  compile(circle,20);compile(line,8);compile(shadow,20);
  for(const pool of pools.values()){
    const s=pool.source;
    const instance=pool.mesh=new T.InstancedMesh(s.geometry,boneTint(s.material),pool.capacity);
    instance.matrixAutoUpdate=instance.frustumCulled=false;
    instance.instanceMatrix.setUsage(T.DynamicDrawUsage);
    instance.userData.range={start:0,count:0};
    instance.visible=false;instance.count=0;
    rack.add(instance);
  }
  f.rack=rack;
  function stamp(o){
    if(!o.isMesh)return;
    const a=o.userData.pool.mesh;
    a.setMatrixAt(a.count++,o.matrixWorld);
  }
  function emit(root){
    root.updateMatrixWorld(true);root.traverseVisible(stamp);
  }
  function mark(o,x,y,z,w,h,d,yaw=0){
    const a=o.userData.pool.mesh;
    if(o===circle)skew.makeRotationX(pi/2);
    else skew.makeRotationY(yaw);
    o.scale.set(w,h,d);
    skew.scale(o.scale).setPosition(x,y,z);
    a.setMatrixAt(a.count++,skew);
  }
  return function draw(){
    for(const [src,local] of bleached)if(src.map!==local.map)boneTint(src);
    for(const a of rack.children)a.count=0;
    for(const e of enemies){
      const h=e.cast;
      if(!h || !e.a.visible || gap(e.a.position)>25)continue;
      const v=figures[h.type],b=e.a.position;
      bonePose(v,e);emit(v.root);
      const y=e.q.y+.055;
      mark(shadow,b.x,y-.04,b.z,h.radius*1.6,.02,h.radius*1.18);
      if(h.tail){
        let prev=b,j=0;
        for(const a of h.tail){
          knot.position.copy(a);
          knot.rotation.set(.05,Math.atan2(prev.x-a.x,prev.z-a.z),.38*sin(j*1.3+h.phase));
          knot.scale.setScalar((1-.74*j/h.tail.length)*(h.mode==="rise"?.27+.73*smooth(1-h.t/h.span):1));
          emit(knot);prev=a;j++;
        }
      }
      if(h.mode==="tell"){
        const k=smooth(1-h.t/h.span);
        const size=h.type==="saint"?5.6:h.type==="rake"?4.3:1.55;
        const length=h.tail?11:h.type==="foot"?h.reach:0;
        if(length){
          const d=length*.5;
          mark(line,b.x+h.dx*d,y,b.z+h.dz*d,.074+.24*k,.024,length,e.a.rotation.y);
        }
        mark(circle,b.x+h.dx*length,y,b.z+h.dz*length,size,size,.32+.44*k);
      }else if(h.mode==="quake"){
        const size=22*(1-h.t/h.span);
        mark(circle,b.x,y,b.z,size,size,2.3);
      }
    }
    for(const a of f.fragments){
      const root=a.skull?head:chip;
      root.scale.setScalar(min(1,a.life*4));
      root.position.set(a.x,a.y,a.z);
      root.rotation.set(a.life*9+a.u,a.u,a.life*14);
      emit(root);
    }
    for(const a of rack.children){
      a.visible=!!a.count;
      if(!a.visible)continue;
      const buf=a.instanceMatrix;
      a.userData.range.count=a.count*16;
      buf.clearUpdateRanges();buf.updateRanges.push(a.userData.range);
      buf.needsUpdate=true;
    }
  };
}
function boneContact(e,m,shaft,near){
  const h=e.cast,b=e.a.position;
  if(m.reflected && m.reflected!==e)return false;
  if(h.mode==="rise" && h.t>h.span*.63)return false;
  if(!m.wave && !m.reflected && (gap(b)>(h.tail?13:6.5) || !clearRay(p,b)))return false;
  if(m.radial){
    if(abs(b.y-p.y)<1.6 && gap(b)<3.58)return true;
  }else{
    if(m.reflected)return true;
    const c=contactCenter.copy(b);c.y+=h.height;
    shaft.closestPointToPoint(c,true,near);
    const dy=max(0,abs(near.y-c.y)-(h.type==="saint"?1.5:.53));
    const forward=m.spin || (b.x-p.x)*sin(m.aim)+(b.z-p.z)*cos(m.aim)>=-.12;
    if(forward && hypot(c.x-near.x,c.z-near.z,dy)<h.radius+(m.hammer?.39:m.burst?.21:0))return true;
  }
  return boneTailHit(e,m,shaft,near);
}

let marrowStain;
function boneStain(r,b,size){
  if(!marrowStain){
    const skin=belfryFinish("oldCut");
    marrowStain=new T.MeshPhongMaterial({map:skin.map,color:0xda1723,emissive:0x770905,
      emissiveMap:skin.map,shininess:13,flatShading:true});
    marrowStain.userData.crypt=true;
    marrowStain.userData.pixels=skin.userData.pixels;
    marrowStain.onBeforeCompile=radialFog;
  }
  if(!r.stains){
    const marks=r.stains=new T.InstancedMesh(round,marrowStain,96);
    marks.count=0;marks.frustumCulled=false;world.add(marks);
  }
  const m=r.stains;
  for(let i=0;i<4;i++){
    const a=2.4*m.count,d=i?.38+.29*i:0;
    const w=i?.19+.08*sin(a):size;
    transform.makeScale(w*1.32,.029,w*.92);
    transform.setPosition(b.x+d*sin(a),r.q.y+.013+.001*(m.count%5),b.z+d*cos(a));
    m.setMatrixAt(m.count++,transform);
  }
  m.instanceMatrix.needsUpdate=true;
}

// The ten discarded bodies share the mark of a tight necklace.
function vaultCase(g,i){
  const dress=[0x4e202a,0x243b36,0x482843,0x64472c,0x292335][i%5];
  box(g,oak,0,1.56,-.39,1.43,3.14,.28);
  box(g,0x220e1a,0,1.56,-.23,1.22,2.89,.1);
  mesh(g,hoop,brass,0,2.26,-.1,1.06,1.36,.41);
  for(const s of [-1,1]){
    cyl(g,brass,s*.663,1.53,.1,.074,3.08);
    box(g,brass,0,1.53+s*1.45,.09,1.42,.09,.69);
  }
  const body=group(g,0,.19,.09);
  body.scale.y=.94+.055*sin(i*8);
  tip(body,dress,0,.69,0,1.09,1.38,.69);
  ball(body,dress,0,1.23,0,.81,.59,.56);
  cyl(body,boneTone,0,1.63,0,.24,.51);
  cyl(body,0x6a1016,0,1.61,0,.25,.051);
  const head=group(body,0,2.04,0);
  head.rotation.z=.24*sin(i*7+1);head.rotation.x=.22;
  muzzle(head,i%3?deadTone:skullTone,stitched,0,0,0,.56,.67,.52);
  for(const s of [-1,1]){
    mesh(head,gem,ivory,s*.25,.13,-.04,.17,.72,.21).rotation.z=s*.31;
    cyl(body,ivory,s*.16,1.06,.269,.079,.62).rotation.z=-s*.94;
  }
  for(let k=0;k<=i;k++)box(g,0xffcb70,(k-i/2)*.084,.13,.452,.032,.124,.022,false);
}
