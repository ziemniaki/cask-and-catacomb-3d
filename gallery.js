"use strict";

// The same woman at three coronations. Her seal is on every military shield.
let galleryPaint, galleryPanel;
function royalPanel(parent,i,x,y,z,w,h,frame=false){
  if(!galleryPaint){
    galleryPanel=new T.PlaneGeometry();
    galleryPaint=[0xffe6dc,0xffebd8,0xffddd2,0xffe7d6].map(color=>{
      const mat=new T.MeshBasicMaterial({color:0x441115});
      mat.userData.dynasty=color;
      mat.userData.patina=true;
      mat.onBeforeCompile=radialFog;
      return mat;
    });
    jungleAtlas("dynasty.webp?v=130",galleryPaint,[256,256,256,128]);
  }
  const g=group(parent,x,y,z),art=new T.Mesh(galleryPanel,galleryPaint[i]);
  g.add(art);art.scale.set(w,h,1);
  if(frame){
    box(g,oak,0,0,-.16,w+.42,h+.42,.29);
    for(const s of [-1,1]){
      box(g,brass,s*(w+.13)/2,0,0,.16,h+.38,.21);
      box(g,brass,0,s*(h+.13)/2,0,w+.36,.16,.21);
      for(const j of [-1,1])mesh(g,gem,gold,j*w/2,s*h/2,.12,.19,.38,.15);
    }
    for(let j=0;j<=i;j++)mesh(g,gem,0xffae56,(j-i*.5)*.24,-h*.5-.19,.15,.13,.43,.09,false);
  }
  return g;
}

function ironRoll(parent){
  const g=group(parent);
  relicPart(g,tube,"oak",0,0,0,3.8,12.1,3.8).rotation.z=pi/2;
  for(let i=-7;i<=7;i++){
    const x=i*.8;
    relicPart(g,tube,"iron",x,0,0,4,.34,4).rotation.z=pi/2;
    if(i%3===0)mesh(g,tube,0xca370c,x,0,0,4.08,.105,4.08,false).rotation.z=pi/2;
    for(let j=0;j<10;j++){
      const row=group(g,x,0,0);
      row.rotation.x=(j+(i&1)*.5)*pi/5;
      relicPart(row,cone,"nick",0,2.38,0,.53,1.15,.54);
      belfryPart(row,cone,"oldCut",0,2.7,0,.365,.81,.365);
    }
  }
  for(const s of [-1,1]){
    relicPart(g,tube,"nick",6*s,0,0,4.35,.27,4.35).rotation.z=pi/2;
    boneHead(g,6.17*s,0,0,3.6).rotation.y=s*pi/2;
  }
  batch(g);
  return g;
}
function galleryStandard(g,x,z,side,y=0){
  const post=group(g,x,y,z);
  post.rotation.y=-side*.76;
  for(const h of [.3,5.75])relicPart(post,tube,"nick",0,h,0,.68,.44,.68);
  relicPart(post,tube,"iron",0,3,0,.23,6,.23);
  relicPart(post,cone,"nick",0,6.78,0,.44,1.81,.42);
  relicPart(post,tube,"nick",0,5.52,0,.14,2.42,.14).rotation.z=pi/2;
  relicPart(post,cube,"rag",0,3.86,.13,2.13,3.34,.16);
  royalPanel(post,3,0,4.24,.23,1.98,2.12);
  for(let j=-2;j<=2;j++)relicPart(post,gem,"rag",j*.417,2.17,.12,.48,1.51-.38*abs(j),.13);
}
function redGate(r,q,guards){
  const z=q.z-q.d/2+.24,g=group(world,q.x,q.y,z);
  const lock={x:q.x,z,w:22,d:.38,top:q.y+12,curtain:true};
  fixtures.push(lock);
  for(let j=-6;j<=6;j++){
    relicPart(g,tube,"iron",j,2.45,0,.17,4.9,.17);
    relicPart(g,cone,"nick",j,5.46,0,.34,1.44,.36);
  }
  for(const h of [.74,3.4])relicPart(g,cube,"iron",0,h,0,12.5,.27,.25);
  royalPanel(g,3,0,2.34,.18,2.18,2.65,true);
  batch(g);
  r.gates.push({q,guards,g,lock,open:false,t:0});
}
function marshalGuard(q,dx,dz,bash,lieutenant=false){
  const e=spawnFoe(q,"guard",false,q.x+dx,q.z+dz);
  e.drill={home:q,bash,lieutenant,side:dx<0?-1:1};
  e.a.name=bash?"Kiln shield":"Red pike";
  e.hp=e.total=lieutenant?11:bash?10:8;
  e.stance=bash?.76:.52;
  e.cd=dx<0?.29:.75;
  e.shield.scale.set(bash?1.34:1.04,bash?1.27:1.06,1);
  royalPanel(e.shield,3,0,.06,.265,1.16,1.33);
  e.shieldCue.position.z=.30;
  const iron=group(e.shield);
  for(const s of [-1,1]){
    relicPart(iron,cone,"nick",s*.54,.86,0,.14,.56,.14);
    if(bash)for(const y of [-.47,.53])
      relicPart(iron,cone,"iron",s*.48,y,.36,.19,.56,.19).rotation.x=pi/2;
  }
  batch(iron);
  if(!bash)e.arm.scale.z=1.41;
  return e;
}
// The western court, overhead gallery, condemned walk and central return are
// one continuous path. Down on the stick always means +Z, even in the chase.
function redGallery(edge){
  const r=world.userData.gallery={edge,gates:[],path:[],push:0,run:false,done:false,view:0};
  const W=-22,E=22;
  // The eagle is visible on the first landing, then again at the archer posts.
  for(const s of [-1,1]){
    galleryStandard(stat,s*5.87,-3,s);
    royalPanel(stat,s<0?0:1,s*6.65,3.8,-13.1,4.4,5.67,true).rotation.y=-s*.46;
  }
  for(const e of enemies){
    if(e.kind==="guard"){
      royalPanel(e.shield,3,0,.06,.265,1.16,1.33);e.shieldCue.position.z=.29;
    }
    if(e.q.runway)galleryStandard(stat,e.q.x+Math.sign(e.q.x)*2.59,e.q.z,Math.sign(e.q.x),e.q.y);
  }
  place(0,0,-1.23,2.1,"By order of General Ash, no discharge. Not even in death.");
  function lay(x,t,w,d,y=0,type="crypt"){
    const q=platform(x,y,edge-t,w,d,type);
    q.redPath=r.path.length+1;
    q.links=[];
    const last=r.path.at(-1);
    if(last){q.links.push(last);last.links.push(q);}
    r.path.push(q);
    if(type==="bridge")batch(q.a);
    else{
      for(const s of [-1,1])
        box(stat,brass,x+s*(w/2-.16),y+.025,q.z,.095,.043,d);
    }
    return q;
  }
  const start=r.start=lay(0,4,10,8);
  start.save=true;
  const approach=platforms.filter(q=>q.runway && abs(q.z-q.d/2-edge)<.01 && abs(q.x)<6);
  for(const q of approach){start.links.push(q);(q.links??=[]).push(start);}
  const left=lay(-11,4,12,5.5);
  for(const x of [-4,0,4])pickup(left,"coin",x,0);
  place(-1,0,start.z,3.6,"Ash’s parade ground · Take the left bridge");
  const foot=lay(W,4,10,8);foot.save=true;
  const school=lay(W,16,12,16);
  redGate(r,school,[marshalGuard(school,0,-1.7,false)]);
  place(W,0,foot.z,3.4,"Wait for the spear. Dash past the shield and strike his back.");
  const neck=lay(W,29,4.9,10);
  pickup(neck,"heal").reserveAtFull=true;
  const wing=lay(W,42,10,16);
  neck.save=true;
  redGate(r,wing,[marshalGuard(wing,-2.4,-2,true),marshalGuard(wing,2,1.8,false)]);
  place(W,0,neck.z,3.5,"Spiked shields shove you into the kiln. Jump or dash through.");
  for(let i=0;i<3;i++){
    const x=W+[0,2.6,-1][i],q=lay(x,53+i*6,7.6,6,(i+1)*1.22);
    pickup(q,i===1?"diamond":"coin");
  }
  const court=lay(W,77,14,18,4.88);
  r.path.at(-2).save=true;
  redGate(r,court,[marshalGuard(court,-4,-1,false),marshalGuard(court,0,2,true),marshalGuard(court,4,-3,false)]);
  for(const q of [school,wing,court]){
    const i=[school,wing,court].indexOf(q);
    for(const s of [-1,1]){
      galleryStandard(stat,q.x+s*(q.w*.5+.35),q.z+3.8,s,q.y);
      const wall=group(stat,q.x+s*(q.w*.5+1.24),q.y,q.z-4.2);
      wall.rotation.y=-s*1.1;
      box(wall,basalt,0,1.7,-.71,5.25,12,1.25);
      royalPanel(wall,i,0,4.18,0,4.55,5.51,true);
    }
  }
  // Staggered balconies climb to two exposed duelling platforms.
  for(let i=0;i<12;i++){
    const dx=[0,-3,-5,-3,1,4,4,1,-2,-5,-3,0][i];
    const y=4.88+[0,1,2,2,1,0,0,1,2,2,1,0][i]*1.12;
    const q=lay(W+dx,90+i*8,i%3===2?11:6.6,8,y);
    if(i===2||i===8)marshalGuard(q,1,0,i===8);
    if(i===5||i===10){q.save=true;pickup(q,"heal").reserveAtFull=true;}
    else pickup(q,i%3===2?"diamond":"coin",i%3===2?-3:0);
    if(i%3===2){
      galleryStandard(stat,q.x-6,q.z,-1,y);
      const pier=group(stat,q.x+7.3,y,q.z);
      cyl(pier,basalt,0,-3,0,2.4,14);
      royalPanel(pier,Math.floor(i/3),-.96,2,1,3.8,4.7,true).rotation.y=-.83;
    }
  }
  r.portraits=group(world,0,0,edge-187);
  const high=lay(W,187,9,10,4.88);high.save=true;
  pickup(high,"heal").reserveAtFull=true;
  for(let i=-2;i<=2;i++){
    const q=lay(i*7,187,7,5.6,4.88,"bridge");
    if(!i)q.springDeck=true;
    pickup(q,"coin");
    if(abs(i)<2)royalPanel(r.portraits,i+1,i*7,7.56,-3.63,4.72,5.27,true);
  }
  for(const s of [-1,1]){
    const panel=group(r.portraits,s*14,7.43,-3.6);
    panel.rotation.y=-s*.18;
    militaryPortrait(panel,s>0);
  }
  batch(r.portraits);
  place(0,4.88,edge-187,4.3,"The Dowager. Elected for life, eleven times.");
  const lip=lay(E,187,9,10,4.88);
  Object.assign(r,{foot,high,lip});
  place(E,4.88,lip.z,3.76,"Drop down · Run toward the screen");
  // A dropped flag starts the ratchet only when the runner leaves the safe end.
  const pad=r.pad=lay(E,177,12,10);
  pad.save=true;
  r.roller=ironRoll(world);
  r.roller.position.set(E,2.13,pad.z-5.3);
  r.roller.visible=false;
  r.belt=[];r.hurdles=[];
  const lanes=[0,-1,0,1,0,-1,0,0,1,0,0,-1,0,1,0,0,-1,0,0];
  for(let j=0;j<lanes.length;j++){
    const offset=3.22*lanes[j],broken=j===6||j===14;
    const q=lay(E+offset,168-j*8,offset?5.36:11.8,broken?4:8);
    r.belt.push(q);
    if(j===9)r.mid=q;
    for(const dz of [1.5,-1.5])pickup(q,"coin",0,dz);
    if(offset){
      const cut=group(stat,E-Math.sign(offset)*3.61,0,q.z);
      for(let i=-2;i<=2;i++){
        const s=group(cut,i*.73,.15,.47*sin(i*3));
        relicPart(s,cone,"iron",0,-1.2,0,.61,2.61,.62);
        belfryPart(s,cone,"oldCut",0,.01,0,.28,.69,.27);
      }
    }else if(broken){
      box(stat,brass,E,.043,q.z,11.8,.08,.2);
      pickup(q,"diamond");loot.at(-1).lift=1.5;
    }else if(j===7||j===15){
      const side=j===7?1:-1;
      const fork=platform(E-side*2.9,2.32,q.z,5.9,1.3,"bridge");
      fork.redPath=q.redPath;fork.links=[q];q.links.push(fork);
      for(let i=-2;i<=2;i++)boneHead(fork.a,i,.34,0,1.43);
      batch(fork.a);
      pickup(q,"diamond",side*3,0);
    }else if([2,4,10,12,17].includes(j)){
      r.hurdles.push(pad.z*-1+q.z);
      const block=platform(E,1.23,q.z,11.8,1.16,"bridge");
      block.redPath=q.redPath;block.links=[q];q.links.push(block);
      box(block.a,brass,0,.04,0,11.81,.078,.2);
      for(let i=-5;i<=5;i++)relicPart(block.a,gem,"nick",i,-.44,-.62,.49,.79,.13);
      batch(block.a);pickup(block,"diamond");
    }
  }
  for(let i=0;i<20;i++)for(const s of [-1,1]){
    const z=edge-173+i*8;
    box(stat,basalt,E+s*6.53,-1.33,z,.57,4.68,8);
    box(stat,brass,E+s*6.53,1.05,z,.71,.18,8);
    if(i%2===0)galleryStandard(stat,E+s*7,z,s);
  }
  const safe=r.safe=lay(E,16,12,8);
  const turn=lay(11,16,10,5.6);
  turn.save=true;
  pickup(turn,"heal").reserveAtFull=true;
  lay(0,16,12,8);
  // A tall grille stops a jump from the entrance straight onto the return.
  const fence=r.fence=group(world,0,0,edge-10);
  for(let j=-8;j<=8;j++){
    relicPart(fence,tube,"iron",j,3,0,.21,12,.21);
    relicPart(fence,cone,"nick",j,9.34,0,.34,1.48,.37);
  }
  fixtures.push({x:0,z:edge-10,w:21,d:.4,top:15,curtain:true});
  for(const y of [.66,4])box(fence,brass,0,y,0,17,.32,.32);
  batch(fence);
  lay(0,24,10,8);
  for(let j=0;j<6;j++){
    const x=[0,-2,2,0,-2,0][j],q=lay(x,33+j*10,j%2?8:9,10);
    if(j===1||j===3)marshalGuard(q,j===1?-1:2,0,j===3);
    if(j===2)q.save=true;
    for(const dz of [-3,1])pickup(q,"coin",0,dz);
    for(const s of [-1,1])if(j%2===0)galleryStandard(stat,x+s*5.7,q.z,s);
  }
  for(let j=0;j<12;j++){
    const x=[0,3,4,2,-2,-4,-1,2,4,2,-2,0][j];
    const q=lay(x,92+j*8,j%4===2?11:6,8,[0,1,2,1][j%4]*1.17);
    if(j%4===2){
      marshalGuard(q,j===6?-1:2,0,j!==6);
      galleryStandard(stat,x-6,q.z,-1,q.y);
      pickup(q,"diamond",-3.7,0);
    }else if(j===4||j===8){q.save=true;pickup(q,"heal").reserveAtFull=true;}
    else pickup(q,"coin");
  }
  const under=r.under=lay(0,190,8,12);
  under.save=true;
  // Dropping off the portraits must not bypass the eastern track. Until
  // the drum falls, this plate launches the runner back onto the bridge.
  redGate(r,under,[]);
  const lock=r.gates.at(-1);
  lock.release=true;
  lock.g.scale.y=1.61;
  r.spring=group(world,0,.057,edge-187);
  launchPlate(r.spring,3.52);batch(r.spring);
  pickup(under,"heal").reserveAtFull=true;
  const ring=r.ring=lay(0,207,15.4,22);
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const shelf=platform(s*9.1,0,ring.z+k*6.8,2.8,5.3,"crypt");
      shelf.links=[ring];shelf.redPath=ring.redPath;ring.links.push(shelf);
      pickup(shelf,k>0?"heal":"diamond").reserveAtFull=true;
      galleryStandard(stat,s*10.88,shelf.z,s);
    }
    for(let i=0;i<3;i++){
      const a=group(stat,s*12.3,0,ring.z+7-i*7);
      a.rotation.y=-s*1.21;
      box(a,basalt,0,3,-.89,6.77,14,1.6);
      royalPanel(a,i,0,5.45,0,5.8,6.79,true);
    }
  }
  for(const size of [10.8,11.2,14.4])
    mesh(stat,hoop,brass,0,.047,ring.z,size,size,.28).rotation.x=pi/2;
  for(let i=0;i<24;i++){
    const a=group(stat,0,.042,ring.z);a.rotation.y=i*pi/12;
    mesh(a,gem,i%3?brass:gold,0,0,6.37,.23,.041,i%3?.62:1.33);
  }
  for(const s of [-1,1]){
    royalPanel(stat,3,s*4.74,4.4,ring.z-11.28,4.56,6.4,true);
    galleryStandard(stat,s*2.85,ring.z-10.9,s);
  }
  return ring;
}

function galleryObjective(r){
  if(!r || p.z>r.edge+1)return;
  if(r.done){
    const c=enemies.find(e=>e.command)?.command;
    const guard=c?.phase===2 && c.escort.find(a=>a.hp>0);
    if(guard)return [guard.a.position,"Break the two shields"];
    return;
  }
  if(r.run)return [r.safe,"Down · Jump the brass bars"];
  if(floor?.redPath===r.ring.redPath)return;
  if(floor===r.under)return [r.spring.position,"Spring back up to the portraits"];
  const gate=r.gates.find(g=>!g.open);
  if(gate && !gate.release && gapAt(p,gate.q)<5){
    const enemy=gate.guards.find(e=>e.hp>0);
    if(enemy)return [enemy.a.position,enemy.drill.bash?"Vault the shield":"Get behind the pike"];
  }
  if(floor?.redPath)return [r.path[floor.redPath]||goal,
    floor===r.pad?"Run down the screen":"The Red Gallery"];
}
function galleryReset(r){
  r.push=0;r.run=false;r.view=0;r.crush=0;
  r.roller.visible=false;
  r.roller.position.set(r.pad.x,2.13,r.pad.z-5.3);
  if(checkpoint===r.mid && !r.done){
    r.travel=r.mid.z-r.pad.z-7;r.beat=0;r.view=1;
    r.roller.position.z=r.pad.z+r.travel;r.roller.visible=true;
  }
  if((checkpoint===r.pad||checkpoint===r.mid) && !r.done){
    hero.a.rotation.y=0;lastZ=1;
  }
}
function galleryStep(r,dt){
  r.spring.visible=!r.done && gap(r.spring.position)<18 && p.y<3;
  r.under.net=!r.done && floor===r.under && gap(r.spring.position)<1.86;
  // When coming back on the far side the camera passes over these bars.
  // Lower the foreground grille below eye level but keep its footing.
  r.fence.visible=abs(r.fence.position.z-p.z)<31;
  r.fence.scale.y=1-.92*smooth((r.fence.position.z+.4-p.z)/2.2);
  for(const g of r.gates){
    if(!g.open && (g.release?r.done:g.guards.every(e=>e.hp<=0))){
      g.open=true;
      fixtures.splice(fixtures.indexOf(g.lock),1);
      strikeSound("iron",.55,.45);
      say(g.release?"The middle road is open":"Rank broken · Dash ready");
      dc=0;
    }
    if(g.open && g.t<1){
      g.t=min(1,g.t+dt*2);
      g.g.position.y=g.q.y-6.7*g.g.scale.y*smooth(g.t);
    }
    g.g.visible=g.t<1 && gap(g.q)<30 && p.z>g.lock.z-.15;
  }
  if(r.done){
    r.view=max(0,r.view-1.6*dt);
    if(r.roller.visible){
      r.roller.position.y-=dt*11;
      r.roller.rotation.x+=dt*4;
      if(r.roller.position.y<-7)r.roller.visible=false;
    }
    return;
  }
  const pad=r.pad,z=p.z-pad.z,enter=abs(p.x-pad.x)<7 && z>=-5.01 && z<162;
  const target=enter||r.run?1:0;
  r.view+=(target-r.view)*(1-Math.exp(-dt*7));
  if(!r.run && enter && z<19){
    checkpoint=pad;
    r.roller.visible=true;
    if(z>1.3){
      r.run=true;r.travel=-5.4;r.beat=0;
      say("DOWN · Jump the brass bars");
      strikeSound("iron",.4,.51);
    }
  }
  // On a retry let the runner take a breath before the second ratchet trips.
  if(!r.run && checkpoint===r.mid && z>r.mid.z-pad.z+.65)r.run=true;
  if(!r.run)return;
  if(z>79 && z<86 && floor===r.mid && checkpoint!==r.mid){
    checkpoint=r.mid;dc=0;say("Halfway · Dash ready");
  }
  if(z>=157.14 && abs(p.x-pad.x)<6.16 && p.y>-.4){
    r.run=false;r.done=true;
    checkpoint=r.safe;
    strikeSound("iron",.32,.56);
    noiseSweep(830,60,.66,.23);
    shock=.25;
    story("The general has spent his last prisoners. Your turn.");
    return;
  }
  // Its ratchet accelerates on the straight. A dash buys real distance.
  r.travel+=dt*(8.92+1.07*smooth((r.travel+5)/150)+clamp((z-r.travel-6)*1.32,0,4));
  r.roller.rotation.x=(r.travel+5.4)/2.14;
  // The drum rides the rails up and over each low hurdle.
  r.roller.position.z=pad.z+r.travel;
  r.roller.position.y=2.13;
  for(const z of r.hurdles)r.roller.position.y+=1.23*smooth(1-abs(r.travel-z)/3.3);
  if((r.beat-=dt)<=0){
    r.beat=.33-.07*smooth(r.travel/50);
    strikeSound("iron",.38+.09*sin(r.travel),.19);
    noiseSweep(211,43,.26,.12);
  }
  if(z-r.travel<2.66){
    blood(p,21,0xac0712);shock=.25;
    strikeSound("body",.51,.56);
    health=max(0,health-2);hud();
    r.crush=.4;r.run=false;
    if(!health){deathLine="The Gallery has a new carpet.";menu("lost");}
  }
}
function redShove(x,z,distance,damage){
  perfect();
  if(dash>0 || immune>0)return;
  hurt(damage);
  const r=world.userData.gallery;
  r.push=.24;r.sx=x*distance;r.sz=z*distance;
  strikeSound("iron",.51,.29);
}
function redSlide(r,dt){
  if(!r.push)return;
  // Reuse body sweeps. The impulse can send you off an edge, never into
  // a solid block. A timed dash cuts the remaining slide short.
  if(dash>0){r.push=0;return;}
  const t=r.push;r.push=max(0,t-dt);
  const d=(t*t-r.push*r.push)/(.24*.24);
  moveAlong("x",r.sx*d);moveAlong("z",r.sz*d);
}
function drillStep(e,dt,b,d,seen){
  const k=e.drill,q=k.home;
  if(!seen || !inside(q,p.x,p.z,k.lieutenant?3:2) || abs(p.y-b.y)>4.4){
    if(e.warn){world.remove(e.warn);e.warn=null;}
    e.wind=e.lunge=0;
    return;
  }
  e.recovery=max(0,e.recovery-dt);
  if(e.wind>0){
    e.wind-=dt;
    if(e.wind<=0){
      world.remove(e.warn);e.warn=null;
      e.lunge=.2;e.spent=false;
      strikeSound("iron",k.bash?.67:1.04,.22);
    }
    return;
  }
  if(e.lunge>0){
    e.lunge-=dt;
    const speed=k.bash?14:7;
    walkFoe(e,b.x+e.ax*speed*dt,b.z+e.az*speed*dt);
    const along=(p.x-b.x)*e.ax+(p.z-b.z)*e.az,side=(p.x-b.x)*e.az-(p.z-b.z)*e.ax;
    if(!e.spent && abs(p.y-b.y)<1.17 && along>-.24 && along<(k.bash?1.56:3.58) && abs(side)<(k.bash?1.29:.64)){
      e.spent=true;
      if(k.bash)redShove(e.ax,e.az,5.9,1);
      else {perfect();hurt(2);}
    }
    if(e.lunge<=0){e.cd=1.38;e.recovery=k.bash?1.21:.91;}
    return;
  }
  if(e.recovery>0)return;
  const aim=Math.atan2(p.x-b.x,p.z-b.z),a=e.a.rotation.y;
  const dA=Math.atan2(sin(aim-a),cos(aim-a));
  e.a.rotation.y+=clamp(dA,-dt*1.72,dt*1.72);
  const x=sin(a),z=cos(a);
  if(abs(dA)>.28)return;
  if(d>(k.bash?2.16:3.24)){
    const flank=k.side*clamp((d-3)*.17,0,.7);
    walkFoe(e,b.x+dt*3.1*(x+flank*z),b.z+dt*3.1*(z-flank*x));
  }
  if(e.cd>0 || d>(k.bash?4.28:4.94) || abs(p.y-b.y)>1.16)return;
  e.ax=x;e.az=z;e.wind=e.stance;
  e.warn=group(world,b.x,b.y+.075,b.z);
  e.warn.rotation.y=a;
  const length=k.bash?4.36:4.98,width=k.bash?1.29:.64;
  for(const s of [-1,1]){
    box(e.warn,k.bash?0xff5420:0xffae51,s*width,0,length/2,.095,.03,length,false);
    for(let i=1;i<=3;i++)
      mesh(e.warn,gem,0xff6826,s*.16,.02,length*i/3-.36,.09,.04,.57,false).rotation.y=-s*.69;
  }
  strikeSound("iron",k.bash?.49:1.27,.14);
}

// The King took his voice. The order bell hangs inside the lower mandible.
// Keep the original knight's split mask, nasal, visor and swept crown.
let ashSteel;
function ashFace(head){
  if(!ashSteel){
    ashSteel=[,0xffdbac,0xe4c3b0].map(color=>{
      const m=new T.MeshLambertMaterial({color:0x584039,flatShading:true});
      m.userData.dynasty=color;
      m.userData.patina=true;
      m.onBeforeCompile=radialFog;
      return m;
    });
    // Skip the portrait cell. Only stamped brass and corroded iron are sampled.
    jungleAtlas("ash.webp",ashSteel,[0,128,128]);
  }
  function forge(geo,id,x,y,z,w,h,d){
    const part=new T.Mesh(geo,ashSteel[id]);
    part.position.set(x,y,z);part.scale.set(w,h,d);head.add(part);
    return part;
  }
  forge(round,2,0,.135,.04,.68,.56,.67);
  for(const s of [-1,1]){
    forge(round,1,s*.282,.015,.151,.156,.52,.414).rotation.z=-s*.18;
    forge(gem,2,s*.206,-.064,.318,.24,.46,.244).rotation.z=-s*.44;
    relicPart(head,gem,"nick",s*.211,-.06,.412,.068,.36,.078).rotation.z=-s*.53;
    relicPart(head,round,"iron",s*.139,.1,.433,.343,.193,.141).rotation.z=s*.31;
    relicPart(head,gem,"nick",s*.155,.181,.484,.396,.083,.118).rotation.z=s*.31;
    relicPart(head,gem,"amber",s*.147,.207,.471,.43,.128,.139).rotation.z=s*.31;
    // Broken upper teeth jut out under the beak.
    for(let i=0;i<3;i++){
      const fang=relicPart(head,cone,"bone",s*(.061+i*.044),-.088+i*.009,.498-i*.021,.048,.118+.053*((i+(s>0?1:0))%3),.065);
      fang.rotation.z=pi+s*.21;
    }
  }
  // Three witnesses share one socket. A pair of crossed nails seals the other.
  for(const [x,y,r] of [[-.157,.12,.038],[-.098,.097,.022],[-.192,.076,.018]]){
    relicPart(head,round,"cordial",x,y,.499,2.77*r,2.61*r,.057);
    relicPart(head,hoop,"amber",x,y,.526,2.18*r,2.18*r,.084);
    mesh(head,round,0xe7390c,x,y,.522,2*r,1.77*r,.027,false);
    mesh(head,gem,0xffeca3,x,y,.537,.57*r,1.39*r,.023,false);
  }
  for(const s of [-1,1])
    relicPart(head,gem,"nick",.141,.106,.521+s*.011,.067,.232,.053).rotation.z=s*.83;
  relicPart(head,gem,"nick",0,.109,.526,.112,.44,.157).rotation.x=-.24;
  relicPart(head,gem,"iron",0,.246,.419,.27,.39,.166);
  relicPart(head,hoop,"amber",0,.288,.494,.173,.181,.159);
  relicPart(head,gem,"cordial",0,.288,.498,.121,.157,.089);
  relicPart(head,round,"iron",0,-.157,.399,.362,.31,.173);
  mesh(head,round,0x170306,0,-.16,.464,.297,.264,.063,false);
}
function ashJaw(head,merge=true){
  const jaw=group(head,0,-.086,.164);
  for(const s of [-1,1]){
    relicPart(jaw,round,"amber",s*.286,0,0,.136,.139,.129);
    relicPart(jaw,gem,"iron",s*.202,-.081,.141,.174,.173,.53).rotation.y=-s*.56;
    for(let i=0;i<3;i++){
      const x=.056+i*.041;
      relicPart(jaw,cone,"bone",s*x,-.128,.406-i*.018,.045,.086+i*.029,.055).rotation.z=-s*.25;
    }
  }
  relicPart(jaw,round,"iron",0,-.187,.344,.353,.142,.199);
  relicPart(jaw,gem,"nick",0,-.226,.404,.267,.16,.099);
  if(merge)batch(jaw);
  const bell=group(head,0,-.062,.53);
  relicPart(bell,hoop,"amber",0,-.032,0,.056,.076,.069);
  relicPart(bell,cone,"amber",0,-.091,0,.084,.093,.083);
  mesh(bell,round,0xff6a19,0,-.147,0,.038,.045,.039,false);
  return {jaw,bell};
}
function giveOrder(mask,t,force){
  mask.jaw.rotation.x=.064+.061*sin(3*t)+force*.33;
  mask.jaw.position.z=.164+.13*force;
  mask.bell.rotation.z=(.1+.63*force)*sin(t*12);
}

// Ash's insignia: the Dowager's eagle, a split sun crest, three execution
// nails through the shield. The short mantle leaves his rear seam exposed.
function generalRegalia(e,rig){
  const helm=rig.head,shield=e.shield,spear=e.spear;
  rig.a.scale.set(2.07,1.87,1.86);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const blade=relicPart(helm,gem,i%2?"iron":"nick",s*(.28+i*.056),.18+.051*i,-.12,
        .152,.46+i*.099,.086);
      blade.rotation.z=-s*(.53+.053*i);
    }
    const plate=group(rig.body,s*.422,.6,-.04);
    for(let i=0;i<3;i++){
      relicPart(plate,round,"iron",s*.057*i,.09-i*.108,0,.68,.34,.83);
      relicPart(plate,cone,"nick",s*(.04+i*.129),.29-i*.12,0,.151,.48,.167).rotation.z=-s*(.25+.3*i);
    }
    boneHead(plate,0,.024,.313,.71);
    batch(plate);
    const flap=group(rig.body,s*.298,.43,-.31);
    for(let i=0;i<3;i++)
      relicPart(flap,gem,"rag",s*.127*i,-.39-.053*i,0,.32,1.78-.13*i,.16).rotation.x=.29;
    batch(flap);
    relicPart(spear,gem,"nick",s*.162,0,2.77,.13,.19,.88).rotation.y=s*.37;
  }
  for(let i=-2;i<=2;i++)
    relicPart(helm,gem,"rag",0,.44+.084*i,-.12-.143*i,.28,.45,.53).rotation.x=.53;

  const seal=group(rig.body,0,.46,-.39);
  mesh(seal,gem,0xff4a17,0,0,0,.23,.69,.14,false);
  mesh(seal,hoop,brass,0,0,-.055,.43,.66,.42);
  shield.scale.set(1.25,1.29,1.1);
  royalPanel(shield,3,0,.13,.237,1.29,1.38);
  for(const i of [-1,0,1]){
    relicPart(shield,cone,"nick",i*.56,.86,.27,.25,.58,.23).rotation.x=1.09;
    relicPart(shield,gem,"nick",i*.52,-.58+.21*abs(i),.21,.17,.77,.15).rotation.z=-i*.59;
  }
  e.shieldCue.position.z=.39;
  spear.scale.set(1.19,1.18,1.21);
  relicPart(spear,gem,"rag",.06,-.4,2.14,.083,1.12,.28).rotation.x=.37;
  belfryPart(spear,gem,"oldCut",0,0,3.35,.245,.14,.77);
}
function redOrder(e){
  const c=e.command;
  c.phase=2;
  c.escort=[marshalGuard(e.q,-5.7,-3.6,false,true),marshalGuard(e.q,5.7,3.6,true,true)];
  for(const unit of c.escort){
    const b=unit.a.position;
    unit.a.rotation.y=Math.atan2(p.x-b.x,p.z-b.z);
    ring(b,0xf78e49,2.4);
  }
  if(e.mark){world.remove(e.mark);e.mark.material.dispose();e.mark=null;}
  e.ash="marshal";e.timer=1.16;e.spearTravel=0;
  strikeSound("iron",.39,.55);strikeSound("iron",.45,.52,.33);
  c.wall=group(world,0,0,e.q.z);
  for(const s of [-1,1]){
    const rack=group(c.wall,s*8.27,0,0);
    rack.rotation.y=-s*pi/2;
    for(let j=-1;j<=1;j++){
      const x=j*1.14;
      relicPart(rack,tube,"iron",x,.68,-3,.16,8.35,.16).rotation.x=pi/2;
      relicPart(rack,gem,"nick",x,.68,1.47,.45,.25,1.43);
      belfryPart(rack,gem,"oldCut",x,.68,2,.19,.16,.64);
    }
    batch(rack);
  }
  c.wall.visible=false;
  c.line=windMesh(world,"lane",0xff671f);
  c.line.visible=false;
  c.line.rotation.y=pi/2;c.line.scale.set(1.76,1,15.4);
  c.wait=1.84;
}
function ashOrders(e,dt){
  const c=e.command,rig=e.a.userData.rig,b=e.a.position;
  if(c.phase===1 && e.hp<=42)redOrder(e);
  if(c.phase===1)return false;
  const escort=c.escort.some(a=>a.hp>0);
  if(c.phase===2 && !escort){
    c.phase=3;e.ash="recover";e.timer=e.recover=1.37;e.count=1;
    strikeSound("groan",.59,.47);ring(b,0xed3a19,2);
  }
  // The order fixes one rank at the player's Z. Step off it, vault the
  // converging pikes, or draw them through a lieutenant to break his guard.
  c.wait-=dt;
  if(c.wait<=0 && !c.volley){
    c.volley=true;c.wait=1.15;
    c.line.visible=c.wall.visible=true;
    const z=clamp(p.z,e.q.z-9.47,e.q.z+9.47);
    c.line.position.set(-7.7,.094,z);c.wall.position.z=z;
    strikeSound("iron",.64,.36);strikeSound("iron",.74,.34,.18);
  }
  if(c.volley){
    const k=smooth((.31-c.wait)/.16)*(1-smooth((.055-c.wait)/.19));
    for(const a of c.wall.children)a.position.x=Math.sign(a.position.x)*(9.41-7.25*k);
    if(c.wait<=.19 && c.line.visible){
      c.line.visible=false;
      bossWake(c.line.position,"lane",0xff6a32,1.76,15.4,pi/2);
      strikeSound("iron",.44,.58);
      if(abs(p.z-c.wall.position.z)<1.72 && abs(p.x)<7.93 && p.y<1.17){
        perfect();hurt(2);
      }
      for(const u of c.escort)if(u.hp>0 && abs(u.a.position.z-c.wall.position.z)<1.74){
        u.drill.stun=time+1.68;
        if(u.warn){world.remove(u.warn);u.warn=null;}
        u.wind=u.lunge=0;u.recovery=u.cd=1.68;
        ring(u.a.position,0xffc471,1.92);
      }
    }
    if(c.wait<-.17){c.wall.visible=c.volley=false;c.wait=escort?2.45:3.37;}
  }
  if(!escort)return false;
  const a=e.a;
  const d=Math.atan2(p.x-b.x,p.z-b.z)-a.rotation.y;
  a.rotation.y+=clamp(Math.atan2(sin(d),cos(d)),-dt*1.37,dt*1.37);
  e.spear.rotation.set(-1.26+.89*smooth((.42-c.wait)/.26)*(c.volley?1:0),0,0);
  e.spear.position.set(1.19,1.72,.05);
  e.shield.position.set(-.31,1.52,1);
  rig.body.rotation.x=.095;
  return true;
}
function generalCue(e){
  const c=e.command;
  if(c.volley && c.line.visible)return "Crossed pikes · Jump";
  if(c.phase===2)return "Break the guard · "+c.escort.filter(u=>u.hp>0).length+" left";
  if(e.slip>0)return "Pivot · Hold your strike";
  if(e.second && e.ash==="windup")return e.sweep?"Return sweep · Jump":"Second point · Sidestep";
  if(e.ash==="windup")return e.bash?"Shield rush · Sidestep":e.sweep?"Sweep · Jump":"Thrust · Dodge sideways";
  if(e.ash==="recover")return e.exposed>time?"Staggered · Strike now":"Flank now";
  return c.phase===3?"Last order · Watch the flanks":"Shielded · Strike his back";
}
function dismissOrder(c){
  if(c.wall){
    c.wall.traverse(a=>{if(a.isInstancedMesh)a.dispose();});
    c.line.material.dispose();world.remove(c.wall,c.line);
  }
}

// Hammered funeral portraits flanking the Dowager's painted bridge.
function militaryPortrait(g,marshal){
  box(g,oak,0,0,-.32,4.87,5.67,.42);
  box(g,marshal?0x4b1015:0x25212b,0,0,-.06,4.48,5.24,.12);
  for(const s of [-1,1]){
    box(g,brass,s*2.28,0,.03,.13,5.48,.21);
    box(g,brass,0,s*2.65,.03,4.62,.12,.21);
    for(const k of [-1,1])mesh(g,gem,ivory,s*2.28,k*2.6,.18,.27,.39,.18);
  }
  mesh(g,hoop,brass,0,.57,.07,3.48,3.72,.31);
  const bust=group(g,0,.63,.24);
  bust.scale.set(3.43,3.43,1.02);
  if(marshal){ashFace(bust);ashJaw(bust,false);}
  else{
    boneHead(bust,0,0,0,1.28);
    cyl(bust,steel,0,.26,0,.76,.26);
    for(let j=0;j<4;j++)mesh(bust,hoop,hide,0,-.34-j*.038,.02,.51,.51,.091).rotation.x=1.38;
  }
  for(const s of [-1,1]){
    ball(g,steel,s*1.03,-1.7,.32,1.91,1.31,.65);
    for(let j=0;j<3;j++)mesh(g,gem,brass,s*(.63+j*.36),-1.72,.67,.22,.66,.23);
  }
}
