"use strict";

// The two reels meet at the eagle seal. Use the same meshes, portraits,
// camera and light falloff as the playable rooms, in a disposable scene.
const warrants={
  5:{name:"Blood Money",place:"Crown Vaults",id:"mint",length:30,lines:[
    [1,4.2,"A year of life cost a silver penny."],
    [4.6,8.35,"A whole new body cost somebody else’s."],
    [8.78,12.41,"The Dowager had bought eleven."],
    [12.93,16.54,"I found our wedding date in her accounts."],
    [16.97,20.55,"One hundred crowns for the death of Morrow."],
    [20.84,23.22,"And me?"],
    [23.49,26.75,"I was in the price of the bricks."],
  ]},
  6:{name:"The King’s Hand",place:"The Red Gallery",id:"general",length:46,lines:[
    [.72,4.12,"I knew that walk. I’d followed it down to the cellar."],
    [4.58,8.44,"Ash the Unbound. The King’s executioner."],
    [8.8,12.66,"Every man he hanged came back under his command."],
    [13.02,16.35,"That was how he made general."],
    [17.02,19.65,"“You kept her bird.”"],
    [20.4,23.63,"“You carried the bricks.”"],
    [24.12,27.56,"“I gave you three nights to get out.”"],
    [28.2,31.43,"“What did she open, Ash?”"],
    [31.99,35.63,"“The door the dead come back through.”"],
    [36.1,40.93,"“She opened it once before. That’s why they wanted her dead.”"],
    [41.09,43.04,"“First rank. Kneel.”"],
  ]}
};

function warrantFoley(film){
  const sr=16000,track=audio.createBuffer(1,sr*film.length,sr),out=track.getChannelData(0);
  let seed=381,lo=0,air=0;
  const noise=()=>((seed=seed*16807%2147483647)/1073741824)-1;
  for(let i=0;i<out.length;i++){
    const t=i/sr,n=noise();
    lo+=.016*(n-lo);air+=.21*(n-air);
    out[i]=(.71+.31*sin(.91*t))*(.36*lo+.035*air+.018*sin(251*t+sin(t*.72)*3));
  }
  function strike(at,f,d,g,rasp=0){
    const first=Math.round(sr*at);
    for(let i=0;i<d*sr && i+first<out.length;i++){
      const t=i/sr,u=2*pi*f*t+.44*sin(30*t);
      out[first+i]+=g*Math.exp(-6*t/d)*(.46*sin(u)+.28*sin(2.87*u)+.18*sin(u*4.74)+noise()*(rasp+.41*Math.exp(-128*t)));
    }
  }
  const clang=t=>{
    strike(t,64,1.73,.63,.1);
    strike(t+.026,482,.88,.18);
    strike(t+.25,81,1.33,.16,.13);
  };
  if(film===warrants[5]){
    for(let i=0;i<10;i++)strike(.44+i*.43,1030+210*noise(),.48,.21,.17);
    for(const t of [4.74,6.12,7.50,23.45,27.03])clang(t);
    for(let i=0;i<26;i++)strike(12.55+i*.062,120+80*noise(),.16,.071,.68);
    for(let i=0;i<9;i++)strike(20.36+i*.14,376+196*noise(),.24,.146,.26);
  }else{
    for(let i=0;i<8;i++){
      const at=.61+i*.72;
      strike(at,85,.72,.44,.15);strike(at+.073,596,.32,.12);
    }
    for(const t of [8.7,12.88,41.49,43.1])clang(t);
    for(let i=0;i<31;i++)strike(15.96+.094*i,880+620*noise(),.067,.103);
    for(const t of [24.48,25.17,25.86,28.07])strike(t,144,.57,.45,.16);
    for(let i=0;i<76;i++)strike(31.3+.067*i,64+22*noise(),.38,.074,.29);
    for(let i=0;i<15;i++)strike(41.47+i*.055,344+381*noise(),.44,.14,.12);
  }
  for(let i=0;i<sr*.67;i++)out[out.length-1-i]*=i/(sr*.67);
  return filmTrack(track);
}

function warrantStage(film,player,songbird){
  const set=new T.Scene(),hall=group(set),aim=new T.Vector3(),mint=film===warrants[5];
  set.background=new T.Color(0x0b0406);set.fog=new T.FogExp2(0x180708,.06);
  const lamp=new T.PointLight(0xff9a52,8,11),back=new T.PointLight(0xff1a0c,33,19),
    rim=new T.DirectionalLight(0xffd5a5,2.1);
  rim.position.set(-4,7,3);back.position.set(1,4,-3.6);
  set.add(new T.HemisphereLight(0xebd2c2,0xa4482b,.97),lamp,back,rim);
  for(let i=-5;i<=5;i++){
    box(hall,basalt,0,-.17,i*2,16,.32,1.996);
    box(hall,carpet,0,.001,i*2,3.8,.025,1.999);
    for(const s of [-1,1]){
      box(hall,brass,s*1.98,.014,i*2,.083,.045,2);
      if(i%2===0){
        cyl(hall,basalt,s*6.6,3,i*2,1.5,10);
        galleryStandard(hall,s*5.36,i*2,s);
      }
    }
  }
  for(const s of [-1,0,1]){
    box(hall,basalt,s*5,3,-7.3,5,11,1);
    royalPanel(hall,1+s,s*5,3.8,-6.69,4.3,5.08,true);
  }
  const E=(t,a,b)=>smooth((t-a)/(b-a)),motion=calmCamera?0:1;
  function shot(x,y,z,tx,ty,tz,fov){
    camera.fov=360/pi*Math.atan(Math.tan(fov*pi/360)*max(1,1.14/camera.aspect));
    camera.position.set(x,y,z);camera.updateProjectionMatrix();aim.set(tx,ty,tz);
    camera.lookAt(aim);originLight.value.copy(aim);
  }
  const actor=mint?bloodMoney():kingsHand();
  batch(hall);
  return {draw(t){actor(t);renderer.render(set,camera);},dispose(){
    set.traverse(a=>{if(a.isInstancedMesh)a.dispose();});
  }};
  function bloodMoney(){
    const table=group(hall,0,.93,0),hammer=group(set),press=group(set);
    box(table,oak,0,0,0,5.76,.39,2.82);
    for(const s of [-1,1]){
      cyl(table,brass,s*2.15,1.97,-.55,.31,6.33);
      for(let j=0;j<7;j++)cyl(table,steel,s*2.15,.62+j*.44,-.55,.46,.17);
      box(table,steel,s*2,-.54,0,.4,.7,1.84);
    }
    cyl(hammer,steel,0,1.43,0,1.15,2.77);
    cyl(hammer,brass,0,.16,0,1.95,.32);
    royalPanel(hammer,3,0,.87,.61,1.08,1.01,true);
    batch(hammer);
    const head=boneHead(press,0,.43,0,2.86);
    const pile=[];
    for(let i=0;i<10;i++){
      const c=group(set);
      relicPart(c,tube,"nick",0,0,0,.72,.084,.72);
      relicPart(c,tube,"iron",0,.044,0,.61,.013,.61);
      mesh(c,gem,gold,0,.067,0,.27,.055,.52);
      batch(c);pile.push(c);
    }
    const register=group(set,0,1.16,.54);
    register.rotation.x=-1.24;
    for(const s of [-1,1]){
      box(register,hide,s*.86,0,0,1.78,1.67,.17);
      box(register,ivory,s*.82,0,.101,1.59,1.53,.042);
      for(let j=-5;j<=5;j++)
        box(register,0x51331f,s*.82,j*.12,.127,1.32-.12*sin(j*6),.018,.005);
    }
    const stamp=group(register,1.17,-.41,.2);
    cyl(stamp,0x750f09,0,0,0,.45,.11).rotation.x=pi/2;
    royalPanel(stamp,3,0,0,.063,.32,.32);
    // One entry crosses the spine of the book. Its second line has no name.
    const plate=group(register,0,.158,.17);
    box(plate,0x210b09,0,0,0,2.86,.52,.034);
    const glyphs={M:[0,0,0,3,1,1,2,3,2,0],O:[0,0,0,3,2,3,2,0,0,0],
      R:[0,0,0,3,2,3,2,1.6,0,1.6,2,0],W:[0,3,0,0,1,1.65,2,0,2,3]};
    [..."MORROW"].forEach((ch,j)=>{
      const points=glyphs[ch];
      for(let i=2;i<points.length;i+=2){
        const dx=points[i]-points[i-2],dy=points[i+1]-points[i-1];
        box(plate,0xffd89e,(j-2.5)*.331+(points[i]+points[i-2]-2)*.054,
          (points[i+1]+points[i-1]-3)*.06,.029,hypot(dx*.108,dy*.12)+.016,.031,.013,false).rotation.z=Math.atan2(dy*.12,dx*.108);
      }
    });
    batch(register);
    const brick=group(set,0,0,1.04);
    relicPart(brick,cube,"wax",0,0,0,2.08,.44,.69);
    box(brick,0xbc9876,0,-.21,0,2.16,.07,.74);
    for(let i=-1;i<=1;i++)box(brick,ink,i*.3,.03,.35,.041,.19,.023).rotation.z=.22;
    batch(brick);
    return t=>{
      const open=E(t,12.55,14.01),drop=E(t,22.94,23.46);
      lamp.position.set(-1.6,3.7,2.25);lamp.intensity=8+2*sin(9*t);
      for(const [i,c] of pile.entries()){
        const k=E(t,.16+i*.43,.49+i*.43);
        c.position.set(-1.3-.94*open+.18*sin(i),1.2+.102*i+(1-k)*2.21,.69);
        c.rotation.x=2.3*(1-k);c.rotation.y=i+.6*t;
      }
      let hit=0;
      for(const at of [4.74,6.12,7.50])hit+=E(t,at-.33,at)*(1-E(t,at+.08,at+.81));
      hammer.position.set(0,2.95-1.76*hit+2*open,-.33);
      press.position.set(0,1.18,-.33);press.scale.y=1-.96*hit;
      press.visible=t<7.61;head.rotation.y=.27*sin(t*4);
      back.intensity=19+66*hit;
      register.visible=t>=12.48;
      register.position.y=1.48+.38*(1-open);
      register.rotation.x=-.31-.91*open;
      brick.visible=t>=20.72;
      brick.position.x=-.22;brick.position.y=1.96+3.1*(1-drop);
      if(t<4.29)shot(-.34,2.17+.35*motion,2.91-.28*t*motion,-1.27,1.44+.137*t,.69,37);
      else if(t<8.55)shot(1.05-.96*motion*E(t,4.3,8.4),1.81,3.74,0,2.06,-.31,46);
      else if(t<12.48){
        const x=5*(Math.floor((t-8.55)/1.31)-1);
        shot(x,3.04,-.48,x,3.71,-6.64,50);
      }else if(t<20.74){
        const near=E(t,13,19)*motion;
        shot(.31*(1-near),5.96-near*1.53,2.43-.78*near,0,1.53,.44,39);
      }else if(t<25.26)shot(-.78,2.58,3.82,0,1.8,.98,36);
      else shot(1.37,3.82,2.43-.39*E(t,25.27,27)*motion,1.18,1.63,.98,22);
    };
  }
  function kingsHand(){
    const ash=group(set),rig=knight(ash,0x4c2025,0x3f3b39),e={a:ash};
    ashKnight(e,rig,true);batch(rig.head);
    const mask=ashJaw(rig.head);
    // Sabatons for the low tracking shot. The left spur is a nail from the wall.
    for(const {foot,knee,s} of rig.limbs){
      foot.clear();
      relicPart(foot,round,"iron",0,-.01,.047,.263,.194,.403);
      for(let j=0;j<4;j++){
        relicPart(foot,round,j===1?"amber":"iron",0,.023-.02*j,.11+.059*j,
          .287-.038*j,.164-.017*j,.215);
      }
      relicPart(foot,gem,"nick",0,-.015,.332,.105,.069,.235);
      relicPart(foot,cone,"amber",0,.022,-.195,.089,s>0?.31:.11,.089).rotation.x=-pi/2;
      for(let i=0;i<3;i++){
        relicPart(knee,tube,"amber",0,-.107-.105*i,0,.24,.048,.24);
        relicPart(knee,gem,"nick",s*.119,-.107-.105*i,.031,.047,.073,.06);
      }
      batch(foot);
    }
    const bird=songbird(set),thief=player(set,"thief"),morrow=player(set,"morrow");
    const ranks=[];
    for(const s of [-1,1])for(let j=0;j<5;j++){
      const troop=group(set,3.36*s,0,6.66-j*2.48);
      troop.rotation.y=-s*1.05;
      boneHead(troop,0,2,0,1.42);
      for(const k of [-1,1]){
        relicPart(troop,tube,"bone",k*.26,.56,0,.136,1.12,.14);
        relicPart(troop,round,"iron",k*.26,.13,.06,.33,.23,.46);
        relicPart(troop,round,"iron",k*.46,1.55,0,.47,.29,.45);
      }
      for(let i=0;i<5;i++)relicPart(troop,round,"bone",0,.8+i*.18,0,.63+i*.067,.14,.52);
      royalPanel(troop,3,-.17,1.12,.54,1.07,1.51,true);
      batch(troop);
      const pike=group(troop,.65,1.42,.45);
      relicPart(pike,tube,"oak",0,.24,0,.118,4.6,.118);
      relicPart(pike,gem,"nick",0,2.74,0,.36,1.1,.24);
      batch(pike);
      ranks.push({troop,pike,j});
    }
    const doors=[];
    for(const s of [-1,1]){
      const door=group(set,s*1.64,0,-2.14);
      box(door,oak,-s*.81,2.56,0,1.63,5.12,.41);
      for(let i=0;i<5;i++)box(door,brass,-s*.83,i+ .57,.21,1.68,.125,.11);
      mesh(door,hoop,brass,-s*.24,1.92,.34,.36,.51,.28);
      batch(door);doors.push(door);
    }
    const fire=mesh(set,cube,0xeb320b,0,2.31,-3.16,3.37,5.71,.1,false);
    return t=>{
      const march=clamp(t/5.96,0,1),bow=E(t,12.87,13.43),call=E(t,15.92,17.87),
        recall=t>=23.98 && t<31.75,doorway=t>=31.75 && t<35.98,kneel=E(t,41.27,41.67);
      const pace=1-E(t,5.51,6.11),stride=(t-.61)*pi/.72,
        walk=pace*cos(stride);
      ash.position.set(0,-.028*abs(walk),recall?-.85:doorway?-6:-3.24+4.4*march);
      ash.visible=!doorway;
      ash.rotation.y=recall?-.12:-.17*call;
      for(const l of rig.limbs){
        const lift=pace*max(0,-l.s*sin(stride));
        l.hip.rotation.x=-.078-.195*l.s*walk-.56*lift;
        l.knee.rotation.x=.156+.86*lift;
        l.foot.rotation.x=.39*lift-l.hip.rotation.x-l.knee.rotation.x;
        l.shoulder.rotation.x=-.83+l.s*.18*walk;
      }
      giveOrder(mask,t*motion,motion*(.82*call+.69*E(t,36,39)));
      rig.head.rotation.x=.24*bow+.35*call-.41*E(t,35,36.6);
      rig.head.rotation.y=-.34*call+.23*E(t,36,39);
      e.shield.position.set(-.31-.49*call,1.54-.25*call,.93);
      e.spear.rotation.x=-1.36+.44*bow+.97*kneel;
      e.spear.position.y=1.46+.47*E(t,40.6,41.12)-.73*kneel;
      for(const {troop,pike,j} of ranks){
        const down=E(t,41.29+j*.073,41.64+j*.073);
        troop.position.y=-.62*down;
        pike.rotation.x=.26*E(t,8.65+j*.065,8.81+j*.065)+1.23*down;
      }
      lamp.position.set(-1.34,3.4,4.65);
      lamp.intensity=12+1.5*sin(5*t);
      if(t<4.41)lamp.position.set(1.71,1.16,ash.position.z+1.21);
      thief.a.visible=recall || t>=15.8 && t<24;
      thief.a.position.set(recall?.86:-.78,0,recall?1.18:4.19);
      thief.a.rotation.y=recall?0:2.79;
      thief.head.rotation.x=recall?0:-.32;
      morrow.a.visible=recall || doorway;
      morrow.a.position.set(-.66,0,doorway?1:1.04);
      morrow.a.rotation.y=doorway?pi:0;
      morrow.head.rotation.y=-.59*E(t,25,28);
      bird.bird.visible=t>=15.8 && t<31.75;
      bird.bird.scale.setScalar(recall?1:1.47);
      bird.bird.position.set(-.53,1.54+.71*call+.082*sin(t*5),recall?1.5:4.23-1.58*call);
      bird.body.rotation.z=.16*sin(t*11);
      bird.winder.rotation.y=t*8;
      for(const [g,v] of bird.gears)g.rotation.z=t*v;
      for(let j=0;j<2;j++)bird.wings[j].rotation.x=(j?1:-1)*(.46+.44*sin(t*32));
      const opening=E(t,32,35.7);
      for(let j=0;j<2;j++){
        doors[j].visible=doorway;
        doors[j].rotation.y=(j?-1:1)*1.32*opening;
      }
      fire.visible=doorway;back.intensity=doorway?18+85*opening:34;
      if(t<4.41)shot(3.13,.53,ash.position.z+1.21,0,.77,ash.position.z,39);
      else if(t<8.6)shot(1.46-.87*motion*E(t,4.42,8.6),1.24,7.25,0,2.61,ash.position.z,43);
      else if(t<12.84)shot(0,4.61,10.5-2.51*motion*E(t,8.7,12.83),0,1.37,.1,62);
      else if(t<15.88)shot(-.91,2.23,4.57,0,3.63,1.31,35);
      else if(t<19.94)shot(1.18,2.05,4.08,-.41,2.4,2.53,41);
      else if(t<23.99)shot(-1.86,1.69,2.57,-.78,1.67,4.07,34);
      else if(t<28.04)shot(1.94,2.01,6.17,0,2.14,.28,47);
      else if(t<31.75)shot(-1.97,1.57,3.26,-.59,1.56,1.06,36);
      else if(t<35.98)shot(.27,2.53,5.52,0,2.29,-1.96,48);
      else if(t<41.04)shot(-.83+.91*motion*E(t,36,41),3.12,6.23-.67*motion*E(t,36,41),0,3.29,1.5,36);
      else shot(0,.93,9.97-2.1*kneel*motion,0,1.86,.62,60);
    };
  }
}
