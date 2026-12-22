"use strict";
// Bonus II. Ash commissioned four portraits. Each one needs fresh paint.
// Share the throne room's side-on controls, rails and checkpoint semantics.
function flensingGallery(){
  royalMaterials();courtMaterials();
  const t=tribunal={mass:true,clock:0,cam:0,lead:0,jolt:0,rams:[],index:0,kills:0,
    rooms:[],fragments:[],cuts:0,fever:0,bolts:[],start:royalRail(0,0,8)};
  // Maws spring low, choristers dive, executioners take a running swing.
  // Short intervals let the packs overlap if the player is slow.
  const plates=[
    ["The Hunt",0,["mmm","mmmm","mxm"]],
    ["The Choir",1.24,["ccm","mcmc","xcm"]],
    ["The Block",-.6,["xx","mmcmm","xcxm"]],
    ["The Last Sitting",.82,["mcmcm","xmcx","K"]]
  ];
  for(const [i,[name,y,packs]] of plates.entries()){
    const x=16+i*28,q=royalRail(x,y,24);
    const r={i,name,q,packs,left:x-12,right:x+12,next:0,at:0,open:0};
    t.rooms.push(r);
    // Each kill leaves one broad smear and three droplets for this visit.
    const marks=r.marks=new T.InstancedMesh(round,mortuary.blood,packs.join("").length*4);
    marks.count=0;marks.frustumCulled=false;world.add(marks);
    const backdrop=group(stat,x,y,-6.5);
    // Scaffold, crimson velvet, brocade and a ribbed frame.
    courtStone(backdrop,0,0,4,-3,27.98,22,1);
    for(let k=-7;k<=7;k++){
      const h=14+.86*cos(k*4);
      effigy(backdrop,tube,regalia[2],k*1.72,7.8,.15,h*.156,h,1.76);
      effigy(backdrop,cone,mortuary.blood,k*1.72,1.14+.59*sin(k*2),.49,1.45,3.8,1).rotation.z=pi;
    }
    for(const s of [-1,1]){
      const pillar=group(backdrop,s*10.4,0,2.1);
      effigy(pillar,tube,mortuary[2],0,5,0,1.57,16,1.57);
      for(const h of [0,1.2,8.5,9,11])effigy(pillar,tube,regalia[1],0,h,0,2.03,.39,2.03);
      for(let j=0;j<4;j++)sinew(pillar,regalia[1],[0,8.6+j*.4,0],[-s*5,12+j*.35,0],.31);
      for(let j=0;j<9;j++)effigy(pillar,hoop,regalia[1],s*2,9-j*.86,.64,.76,1.36,2).rotation.y=j%2;
      effigy(pillar,lichSkull,regalia[0],s*2,1.47,.66,.126);
      // Backlit candles in front of the frames.
      for(let k=0;k<8;k++){
        const h=.55+.47*sin(k*3.86);
        relicPart(pillar,tube,"wax",s*(k*.33-1),h/2,1.45,.21,h,.23);
        mesh(pillar,gem,0xffa52f,s*(k*.33-1),h+.21,1.45,.15,.46,.15,false);
      }
    }
    for(let j=-4;j<=4;j++){
      const a=group(stat,x+j*2.6,y-.9,1.7);
      courtStone(a,1,0,0,0,2.55,1.72,.31);
      effigy(a,cone,regalia[2],0,-1.7,.1,2.56,4.14,.33).rotation.z=pi;
      effigy(a,hoop,regalia[1],0,-.18,.24,.87,1.05,1.32);
      if(j%2===0)effigy(a,lichSkull,regalia[0],0,-.18,.29,.045);
    }
    box(stat,carpet,x,y+.015,0,23.96,.03,2.4);
    for(const z of [-1.23,1.23])box(stat,inlay,x,y+.018,z,23.97,.036,.13);
    const panel=group(world,x,y+6.95,-4.88);
    r.panel=panel;
    const frame=group(panel);
    effigy(frame,tube,mortuary.blood,0,0,0,9.3,.5,9.3).rotation.x=pi/2;
    for(const d of [8.78,10.3,11.21])effigy(frame,hoop,regalia[1],0,0,.1,d,d,3);
    for(let k=0;k<24;k++){
      const pivot=group(frame);pivot.rotation.z=k*pi/12;
      effigy(pivot,cone,regalia[1],0,5.46,.21,.6,k%2?1.87:3.34,.57);
      if(k%3===0)effigy(pivot,lichSkull,regalia[0],0,4.86,.51,.076);
    }
    batch(frame);r.frame=frame;
    const face=r.face=group(panel,0,0,1);
    if(i===1){
      flayEye(face,5.9);
      for(let j=0;j<12;j++){
        const spur=group(face);spur.rotation.z=j*pi/6;
        effigy(spur,cone,regalia[3],0,3.55,-.15,.42,1.77,.41);
      }
    }else if(i===2){
      for(const s of [-1,1]){
        const axe=group(face);axe.rotation.z=s*.74;
        effigy(axe,tube,regalia[1],0,0,0,.37,8,.35);
        relicPart(axe,crescentSteel(),"nick",0,-3.18,.3,2.1,2.1,1.6);
      }
      effigy(face,lichSkull,regalia[0],0,0,1,.21);
    }else{
      for(let j=0;j<=i;j++){
        const skull=group(face,(j-i*.5)*1.59,abs(j-i*.5)*.8,abs(j-i*.5)*-.93);
        skull.rotation.z=(j-i*.5)*-.46;
        effigy(skull,lichSkull,regalia[0],0,0,0,i?.177:.28);
        for(const s of [-1,1]){
          mesh(skull,gem,0xff3916,s*(i?.76:1.24),.03,i?1.24:1.98,.22,.52,.18,false);
          effigy(skull,cone,regalia[1],s*1.09,1.79,-.08,.54,3.68,.64).rotation.z=-s*.32;
        }
      }
    }
    batch(face);
    const bars=r.bars=group(world,r.right-.38,y,0);
    for(let j=-3;j<=3;j++){
      courtStone(bars,2,0,3.6,j*.54,.38,6.45,.26);
      effigy(bars,cone,mortuary.blood,0,.51,j*.54,.46,1.04,.39).rotation.z=pi;
    }
    for(const h of [1.32,4])courtStone(bars,1,0,h,0,.54,.39,3.91);
    batch(bars);
    // The seals in the ironwork count down the remaining packs.
    r.seals=packs.map((_,j)=>mesh(bars,gem,0xff541d,0,2+j*.59,1.87,.32,.49,.25,false));
    if(i){
      // A bed of teeth under the three cuts in the gallery.
      for(let k=0;k<8;k++){
        const x=r.left-3.75+k*.5;
        effigy(stat,cone,mortuary.blood,x,-3.8,0,.52,3.8+sin(k*3.86),.51);
        mesh(stat,gem,0xf64e13,x,-2.36+cos(k),-.14,.035,.28,.05,false);
      }
      pickup(q,"heal",-10,0).reserveAtFull=true;
      for(let j=-1;j<=1;j++){
        const coin=pickup(q,"coin",-14+j*1.4);
        coin.lift=1.38-.4*abs(j)+max(0,t.rooms[i-1].q.y-y);
      }
    }
    lightPool(x,y+3,-2.3,0xff1607,22,10,false);
  }
  const exit=royalRail(117,.82,10);portal(exit);door.position.z=0;
  door.rotation.y=pi*.17;
  pitY=-5;pitKind=0;
  sun.color.setHex(0xffdcc2);sun.intensity=1.76;
  rim.color.setHex(0xff082e);rim.intensity=3.3;
  vaultLight.color.setHex(0xe98e94);vaultLight.groundColor.setHex(0x730915);vaultLight.intensity=.93;
  torch.color.setHex(0xff994a);scene.fog.color.setHex(0x30030d);
  return t.start;
}

function flayEye(g,size){
  const eye=group(g);
  eye.scale.setScalar(size);
  belfryPart(eye,round,"grinEye",0,0,0,1,.84,.64);
  effigy(eye,hoop,mortuary.blood,0,0,.14,.95,.8,1.63);
  mesh(eye,round,0xbd340b,0,0,.29,.49,.51,.12,false);
  for(let k=0;k<16;k++){
    const spoke=group(eye);spoke.rotation.z=k*pi/8;
    mesh(spoke,gem,k%2?0xe3420b:0xfe871e,0,.167,.349,.067,.18,.036,false);
  }
  mesh(eye,gem,0x140209,0,0,.36,.19,.46,.085,false);
  mesh(eye,round,0xffebbe,-.05,.08,.39,.066,.059,.046,false);
}
function flaySpawn(r,role,x,delay){
  const king=role==="K",wing=role==="c",maw=role==="m",big=king||role==="x";
  const a=group(world,x,r.q.y,0),body=group(a),head=group(body);
  const flesh=belfryFinish("grinGum"),bone=relicMaterial("bone"),golden=regalia[1];
  const hp=king?108:big?16:wing?7:4;
  const e={a,body,head,flay:role,room:r,q:r.q,hp,total:hp,flash:0,coins:king?500:15,
    phase:x*2,cd:delay,mode:"birth",face:Math.sign(p.x-x)||-1,king,big,wing,arms:[],legs:[],turn:0};
  enemies.push(e);
  // A set of hinged butcher's jaws on a raw, unskinned pelvis.
  body.scale.setScalar(king?1.57:big?1.13:wing?.86:.77);
  head.position.y=big?1.91:1.02;
  const skull=group(head);
  effigy(skull,round,flesh,0,.08,0,1.54,1.01,1.1);
  if(wing){
    flayEye(skull,1.44);
    for(let k=-2;k<=2;k++)
      sinew(skull,mortuary.blood,[.2*k,-.22,.04],[.37*k,-1.37+.22*sin(k*9),.31],.13,true);
  }else if(maw){
    effigy(skull,round,mortuary.blood,.06,.22,0,1.79,.93,1.18);
    for(let i=-1;i<=1;i++)
      effigy(skull,cone,bone,i*.34-.24,.64,0,.28,.95,.26).rotation.z=.73;
  }else effigy(skull,lichSkull,regalia[0],0,.31,.25,.081);
  const jaw=e.jaw=group(head,-.54,-.27,0);
  effigy(jaw,round,flesh,.66,0,.06,1.67,.46,1);
  for(let k=0;k<7;k++){
    const x=k*.21-.56;
    effigy(jaw,cone,bone,x+.58,.23,.38,.16,k%2?.61:.36,.18);
    effigy(skull,cone,bone,x,-.16,.41,.17,k%2?.34:.53,.19).rotation.z=pi;
  }
  for(const s of [-1,1]){
    if(!wing)mesh(skull,gem,0xff5211,s*.31,.31,maw?.59:.84,.17,.22,.15,false);
    if(big)effigy(skull,cone,golden,.24*s,.99,.08,.51,king?2:1.06,.56).rotation.z=-s*.42;
    if(!wing){
      const leg=group(body,.36*s,big?.99:.51,0);e.legs.push(leg);
      sinew(leg,flesh,[0,0,0],[.22,-.34,.06],.34);
      sinew(leg,bone,[.22,-.34,.06],[0,big?-.92:-.53,.1],.21);
      effigy(leg,cone,bone,.09,big?-.93:-.51,.1,.24,.59,.22).rotation.z=-pi/2;
    }
    if(wing){
      const fin=group(body,s*.42,1,-.25);e.arms.push(fin);
      belfryPart(fin,wingSkin,"mireWing",0,0,0,s*1.52,1.76,1);
      sinew(fin,bone,[0,0,0],[s*1.06,1.04,0],.12);
      sinew(fin,bone,[s*1.06,1.04,0],[s*1.95,.49,-.13],.13,true);
    }
    if(big){
      for(let j=0;j<(king?3:1);j++){
        const arm=group(body,s*.48,1.59+j*.16,-.12*j);e.arms.push(arm);
        arm.userData.side=s;arm.userData.lift=j;
        sinew(arm,flesh,[0,0,0],[s*.73,-.28,0],.38);
        sinew(arm,bone,[s*.73,-.28,0],[s*1.13,-.78,.2],.23);
        const edge=group(arm,s*1.16,-.8,.18);edge.rotation.z=s*.67;
        relicPart(edge,tube,"iron",0,-.33,0,.15,1.65,.16);
        relicPart(edge,crescentSteel(),"nick",0,-.95,.14,.71,.88,.81);
        effigy(edge,round,golden,0,-.85,.22,.28,.32,.14);
        for(const x of [-.22,.36])
          effigy(edge,cone,mortuary.blood,x,-1.26,.23,.15,.46,.12).rotation.z=pi;
        batch(arm);
      }
    }
  }
  if(big){
    if(king){
      for(let j=-2;j<=2;j++){
        relicPart(skull,cone,"iron",j*.32,1.04,.22,.47,1.72-abs(j)*.34,.74);
        mesh(skull,gem,0xff6911,j*.32,.82,.59,.074,.29,.08,false);
      }
      relicPart(skull,round,"iron",0,.53,.45,1.54,.59,1.03);
      for(const s of [-1,1])mesh(skull,gem,0xff8a19,s*.26,.35,.92,.4,.11,.08,false);
    }
    effigy(skull,round,regalia[2],0,-.71,-.19,1.8,1.81,1.1);
    for(let k=0;k<5;k++)
      effigy(skull,hoop,bone,0,-.45-k*.17,.14,1.42-.12*k,.69,1.96);
  }
  batch(skull);batch(jaw);
  e.tell=mesh(a,gem,0xffcb45,0,king?5:big?3.5:2,0,.49,.84,.42,false);
  e.tell.visible=false;
  a.scale.setScalar(.01);
}

function flayStep(e,dt){
  const r=e.room,b=e.a.position,t=tribunal;
  const delta=p.x-b.x,d=abs(delta),y=r.q.y;
  e.cd-=dt;e.phase+=dt*(e.big?8:17);
  const rage=e.king && e.hp<=e.total*.5;
  if(e.mode==="birth"){
    e.a.scale.setScalar(smooth(clamp(1-e.cd/.43,.01,1)));
    if(e.cd<=0)e.mode="hunt";
    else return;
  }
  const reach=e.king?3.68:e.big?2.45:1.25;
  if(e.mode==="hunt"){
    e.face=Math.sign(delta)||e.face;
    if(d<(e.wing?7:e.big?reach+.95:4)){
      e.mode="wind";e.cd=e.wind=rage?.35:e.king?.63:e.big?.47:e.wing?.36:.24;
      e.from=b.x;e.to=clamp(p.x+e.face*(e.wing?2:1),r.left+.52,r.right-.52);
      e.sweep=e.king && ++e.turn%2===0;
      if(e.big)strikeSound("iron",e.king?.5:1.2,.26);
    }else b.x+=e.face*dt*(e.wing?6:e.big?(rage?7:4.7):7.5);
  }else if(e.mode==="wind"){
    if(e.cd<=0){
      e.mode="strike";e.cd=e.duration=e.big?.25:e.wing?.45:.31;e.spent=false;
      if(e.sweep){
        for(const sign of [-1,1]){
          const a=group(world,b.x,y,0);
          for(let k=0;k<4;k++)effigy(a,cone,mortuary.blood,-sign*.29*k,.5-k*.1,0,.43,1.34-.28*k,.58).rotation.z=-sign*.31;
          t.bolts.push({a,sign});
        }
        knell(41.2,.6);
      }
    }
  }else if(e.mode==="strike"){
    const f=clamp(1-e.cd/e.duration,0,1);
    if(!e.big){
      b.x=e.from+(e.to-e.from)*smooth(f);
      b.y=y+(e.wing?2.33*(1-sin(pi*f)):.74*sin(pi*f));
    }else b.x+=e.face*dt*3;
    if(!e.spent && abs(p.x-b.x)<reach && (p.x-b.x)*e.face>-.65 &&
       p.y-b.y<(e.sweep?1.08:e.king?2.42:e.big?1.83:1.32) && p.y-b.y> -1.32){
      e.spent=true;hurt(e.big?2:1);
    }
    if(e.cd<=0){e.mode="rest";e.cd=rage?.27:e.big?.55:.39;}
  }else if(e.cd<=0)e.mode="hunt";
  if(e.mode!=="strike")b.y=y+(e.wing?2.33+.18*sin(e.phase*.53):0);
  if(e.recoil){
    b.x+=e.recoil.x*e.recoil.speed*dt*(e.king?.12:.86);
    e.recoil.speed*=Math.exp(-dt*10);
  }
  b.x=clamp(b.x,r.left+.44,r.right-.63);
  const warn=e.mode==="wind",cut=e.mode==="strike",walk=e.mode==="hunt";
  e.tell.visible=warn;e.tell.material=surfaceMaterial(e.sweep?0xff2914:0xffcb45,false);
  e.body.rotation.y=e.face*.42;
  e.body.scale.x=abs(e.body.scale.x)*e.face;
  e.head.rotation.z=warn?.22:cut?-.24:.07*sin(e.phase);
  e.jaw.rotation.z=warn?-1.03:cut?-.11:(e.big?-.22:-.47)+.13*sin(e.phase);
  e.legs.forEach((v,i)=>v.rotation.z=(i?1:-1)*sin(e.phase)*(walk?.62:.13));
  for(const arm of e.arms){
    const {side,lift}=arm.userData;
    arm.rotation.z=e.wing?Math.sign(arm.position.x)*.78*sin(e.phase):
      side*(lift*.58+(warn?1.64:cut?.32:.88)+.10*sin(e.phase+lift));
  }
}

function flayImpact(e,b,heavy,kill,m){
  const t=tribunal;
  if(!kill){
    if(!e.king && (heavy||m.burst||e.wing)){e.mode="rest";e.cd=.38;}
    return;
  }
  t.kills++;dc=0;
  const marks=e.room.marks,matrix=new T.Matrix4();
  for(let k=0;k<4;k++){
    const size=k===0?(heavy?2.54:1.75):.71/k;
    matrix.makeScale(size,.071,size*.55).setPosition(
      b.x+e.recoil.x*k*.47,e.q.y+.042+.003*k,.85*sin(t.kills*8+k*.82));
    marks.setMatrixAt(marks.count++,matrix);
  }
  marks.instanceMatrix.needsUpdate=true;
  t.cuts=t.fever>0?t.cuts+1:1;t.fever=2.2;
  if(t.cuts%5===0){
    health=min(lifeLimit(),health+1);knell(164.8,.52);say("Five in blood · +1 HP");
  }
  strikeSound("gurgle",e.king?.5:1.04,.43);
  // Kick the exposed jaw, ribs and teeth out along the direction of the cut.
  for(let i=0;i<(e.king?15:6) && t.fragments.length<44;i++){
    const a=effigy(world,i===0?lichSkull:i%2?cone:round,i===0?regalia[0]:i%2?relicMaterial("bone"):mortuary.blood,
      b.x,b.y+1,b.z+.41,i===0?.033:.21,i===0?.033:.44,i===0?.033:.17);
    t.fragments.push({a,x:(heavy?9:5)*sin(i*4.18+t.clock)+e.recoil.x*4,y:3+i%6,life:1.37,floor:e.q.y});
  }
}
function flayClock(t,dt){
  t.clock+=dt;t.fever=max(0,t.fever-dt);
  for(let i=t.fragments.length-1;i>=0;i--){
    const v=t.fragments[i],a=v.a;
    v.life-=dt;v.y-=19*dt;
    a.position.x+=v.x*dt;a.position.y+=v.y*dt;
    if(a.position.y<v.floor){a.position.y=v.floor;v.y*=-.23;v.x*=.43;}
    a.rotation.z+=dt*v.x*2;
    if(v.life<=0){world.remove(a);t.fragments.splice(i,1);}
  }
  for(const r of t.rooms){
    r.panel.visible=abs(r.q.x-p.x)<36;
    r.marks.visible=r.panel.visible && r.marks.count>0;
    r.frame.rotation.z=t.clock*(r.i%2?-.12:.12);
    r.face.rotation.z=.12*sin(t.clock*.79);
    r.face.rotation.y=.35*sin((p.x-r.q.x)*.11);
    r.face.position.y=-smooth(clamp((t.clock-(r.cleared??t.clock))*1.6,0,1))*2;
    r.face.rotation.x=r.face.position.y*.66;
    if(r.done){
      r.open=min(1,r.open+dt*2.35);
      r.bars.position.y=r.q.y+7*smooth(r.open);
      r.bars.visible=r.open<1;
    }else r.bars.visible=abs(r.right-p.x)<28;
  }
  const r=t.rooms[t.index];
  for(let i=t.bolts.length-1;i>=0;i--){
    const v=t.bolts[i],b=v.a.position;
    b.x+=v.sign*dt*12;
    if(!r || b.x<r.left || b.x>r.right || abs(b.x-p.x)<.68 && p.y<b.y+1.15){
      if(r && abs(b.x-p.x)<.68 && p.y<b.y+1.15)hurt(1);
      world.remove(v.a);t.bolts.splice(i,1);
    }
  }
  if(!r)return;
  if(!r.active){
    if(floor!==r.q || p.x<r.left+.52)return;
    checkpoint=r.q;r.active=true;r.at=t.clock;
    say(r.name+" · "+(r.i===3?"Ash hung his double here":"Paint the walls"));
  }
  if(!enemies.length && r.next===r.packs.length){
    r.done=true;r.cleared=t.clock;t.index++;
    strikeSound("iron",.44,.55);knell(98,.6);
    say(t.index===4?"The frame is empty · Leave →":"Gallery open · Jump right →");
    return;
  }
  if(r.next<r.packs.length && (!enemies.length || t.clock>r.at && enemies.length<=2 && r.packs[r.next]!=="K")){
    const pack=r.packs[r.next++];
    r.at=t.clock+4.8;
    for(const [j,role] of [...pack].entries()){
      const side=(j+r.next)%2?1:-1;
      let x=clamp(p.x+side*(5.6+j*.96),r.left+1,r.right-1);
      if(abs(x-p.x)<4)x=clamp(p.x-side*(6+j*1.3),r.left+1,r.right-1);
      flaySpawn(r,role,x,.46+j*.19);
    }
    r.seals[r.next-1].visible=false;
    strikeSound("last",.55+r.next*.08,.32);
  }
}
function flayHint(t){
  const r=t.rooms[t.index],king=enemies.find(e=>e.king);
  if(!r)return "The last sitting · "+t.kills+" slain →";
  if(!r.active)return t.index?"Jump the break →":"Kills restore dash · Five quick kills heal";
  if(king)return king.sweep && king.mode==="wind"?"Jump the blood tide":"Ash’s Double · "+Math.ceil(king.hp)+" / "+king.total;
  return r.name+" · "+r.next+"/3"+(t.fever>0?"   ×"+t.cuts:"");
}
function flayView(t){
  const thin=clamp((1-camera.aspect)/.55,0,1);
  const height=12.1+thin*10.5+1.5*(t.index===3);
  const range=height/(2*Math.tan(49*pi/360));
  const tremor=calmCamera?0:kick*.14;
  const x=p.x+t.lead+sin(t.clock*76)*tremor;
  camera.position.set(x,t.cam+height*.32+tremor,range);
  camera.lookAt(x,t.cam+height*.19,0);
}
function flayScore(t){
  if(!audio||muted)return;
  if(!score)newScore(2);
  const s=score;
  s.at=max(s.at,audio.currentTime+.008);
  // Sixteenths in 3+3+2. The bass moves under a fixed E pedal.
  while(s.at<audio.currentTime+.117){
    const i=s.index++,k=i%16,at=s.at,bar=(i>>4)%8;
    const root=41.2*2**([0,0,1,-2,0,6,5,1][bar]/12);
    const hot=t.index===3||rush>0;
    if(k===0)bronzeVoice(s,at,0,root/68,.115);
    if(orchestra){
      if(!k || k===8)soundNote(s,at,1,root/tuning[1],.22,.84);
      if(k%4===0 || hot && k%2===0)soundNote(s,at,16,.91,.21,.23);
      if(k===4||k===12)soundNote(s,at,19,.78,.115,.26);
      if(k%8===0||k%8===3||k%8===6)soundNote(s,at,4,root*3/tuning[4],.17,.23);
      if(t.index>0 && (hot||i%2)){
        const note=[0,12,7,0,13,7,0,12,0,15,7,0,13,12,7,1][(k+bar*2)%16];
        soundNote(s,at,8,164.8*2**(note/12)/tuning[8],.09,.135);
      }
    }
    s.at+=15/(hot?186:154+t.index*5);
  }
}
