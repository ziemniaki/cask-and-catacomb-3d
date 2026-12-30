"use strict";

// The two reels meet at the eagle seal. Use the same meshes, portraits,
// camera and light falloff as the playable rooms, in a disposable scene.
const warrants={
  5:{name:"Blood Money",place:"Crown Vaults",id:"mint",length:30,lines:[
    [1,4.2,"The Dowager financed the King’s trade in lives."],
    [4.6,8.35,"Pay her, and you were reborn ahead of the poor."],
    [8.78,12.41,"She’d bought eleven bodies for herself."],
    [12.93,16.54,"She signed the contract on our wedding day."],
    [16.97,20.55,"She paid a hundred crowns to have Morrow killed."],
    [20.84,23.22,"And me?"],
    [23.49,26.75,"I was in the price of the bricks."],
  ]},
  6:{name:"The King’s Hand",place:"The Red Gallery",id:"general",length:46,lines:[
    [.72,4.12,"I knew that walk. I’d followed it down to the cellar."],
    [4.58,8.44,"Ash the Unbound. The King’s executioner."],
    [8.8,12.66,"The men he hanged still marched at his command."],
    [13.02,16.35,"That was how he made general."],
    [17.02,19.65,"“You kept her bird.”","Ash"],
    [20.4,23.63,"“You carried the bricks.”","The thief"],
    [24.12,27.56,"“I left a pin loose. You had three nights.”","Ash"],
    [28.2,31.43,"“Why did they want her dead?”","The thief"],
    [31.99,35.63,"“She opened the King’s gate to the dead.”","Ash"],
    [36.1,40.93,"“Anyone could come back. Even those who couldn’t pay.”","Ash"],
    [41.09,43.04,"“First rank. Kneel.”","Ash"],
  ]},
  8:{name:"The Lens",place:"Astral Engine",id:"lens",length:25,lines:[
    [.72,4.2,"At the top of the observatory, the stairs ran out."],
    [4.6,7.63,"Morrow used to knock three times."],
    [8.36,11.51,"I always knocked once in reply."],
    [12,15.32,"This time the glass answered."],
    [16,21.64,"All those stars we’d counted. They were teeth on a wheel."],
  ]},
  9:{name:"Low Tide",place:"Drowned Docks",id:"tide",length:32,lines:[
    [.71,4.02,"Three knocks from inside the sun."],
    [4.54,8.29,"The little man’s key was wet."],
    [9.01,12.65,"I could taste the salt through my teeth."],
    [13.3,17.4,"The tide came in through the lock."],
    [18.12,22.58,"Every coffin had a bell, in case the passenger woke."],
    [23.07,25.86,"Only one was ringing."],
    [26.1,28.96,"Three times. Then it waited."],
  ]}
};

function warrantFoley(film){
  const sr=16000,track=audio.createBuffer(1,sr*(film.length-(film.offset||0)),sr),out=track.getChannelData(0);
  let seed=381,lo=0,air=0;
  const noise=()=>((seed=seed*16807%2147483647)/1073741824)-1;
  for(let i=0;i<out.length;i++){
    const t=i/sr,n=noise();
    lo+=.016*(n-lo);air+=.21*(n-air);
    out[i]=(.71+.31*sin(.91*t))*(.36*lo+.035*air+.018*sin(251*t+sin(t*.72)*3));
  }
  function strike(at,f,d,g,rasp=0){
    const first=Math.round(sr*(at-(film.offset||0)));
    if(first<0)return;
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
  if(film.id==="majesty"){
    for(const t of [.74,1.42,2.1,2.78,3.46])strike(t,75,.39,.19,.51);
    for(const t of [4.57,8.67,12.76,21.13,36.16,40.31])strike(t,38,3.5,.58,.21);
    for(let i=0;i<5;i++)strike(10.08+i*.38,96+i*7,.43,.28,.33);
    for(const t of [15.21,17.4,22.72,24.49,25.24])strike(t,416,.66,.24,.31);
    for(let i=0;i<21;i++)strike(26.29+i*.119,133+noise()*39,.16,.134,.98);
    clang(29.33);strike(29.39,46,2.1,.68,.37);
    for(let i=0;i<47;i++)strike(36.15+i*.132,78+noise()*42,.71,.084,.5);
  }else if(film.id==="jewel"){
    strike(.26,74,1.16,.41,.27);
    for(const t of [3.42,4.59,6.12])strike(t,522,.62,.18,.23);
    for(let i=0;i<27;i++)strike(8.42+i*.18,99+i%2*71,.28,.18,.19);
    clang(13.18);
    for(let i=0;i<38;i++)strike(13.28+i*.056,811+noise()*420,.52,.085,.38);
    for(let i=0;i<6;i++)strike(16.87+i*i*.103,137-i*16,.65,.32,.11);
    for(let i=0;i<14;i++)strike(21.22+i*.147,428,.18,.17,.28);
    for(let i=0;i<27;i++)strike(28.16+i*.106,615+i%2*128,.09,.13,.33);
    for(let i=0;i<9;i++){
      strike(31.87+i*1.22,54,.74,.48,.12);
      strike(32.12+i*1.22,78,.49,.26,.1);
    }
  }else if(film.id==="lastlife"){
    strike(.84,112,.53,.42,.26);
    for(const t of [1.32,1.94,2.56])strike(t,811,1.23,.23,.08);
    strike(13.18,1016,.58,.29,.12);
    for(let i=0;i<16;i++)strike(15.28+i*.032,75+noise()*48,.23,.11,.73);
    for(const t of [18.5,20.6,24.3,25.1,27.35,27.63])strike(t,576+noise()*170,.46,.17,.22);
    for(let i=0;i<23;i++)strike(31+i*.113,93+noise()*41,.17,.096,.76);
    strike(34.15,78,.47,.29,.21);strike(38.91,767,.52,.21,.08);
    for(const t of [40.91,41.27,41.63,43.43])strike(t,117,.37,.31,.15);
  }else if(film.id==="pretender" || film.id==="fracture"){
    const coup=film.id==="fracture";
    for(let i=0;i<(coup?22:47);i++)strike(.24+i*.51,106+i%2*41,.32,.19,.24);
    for(const t of coup?[4.4,8.81,12.56,19.52]:[4.1,8.04,16,24.1,24.31,24.6,32])clang(t);
    if(coup)for(let i=0;i<34;i++)strike(12.56+i*.13,330-i*8,.54,.15,.46);
  }else if(film.id==="first"){
    for(let i=0;i<6;i++){
      strike(.81+i*1.29,53,.81,.39,.09);
      strike(1.05+i*1.29,76,.56,.23,.12);
    }
    for(let i=0;i<20;i++)strike(20.36+i*.155,737+(i%2)*111,.13,.18,.29);
    clang(23.61);
    strike(26.65,98,1.87,.47,.14);
    strike(29.35,677,.67,.23,.05);strike(30.28,569,.61,.21,.04);
    for(let i=0;i<13;i++)strike(32.4+i*.076,69,.31,.05,.97);
    for(const t of [36.31,36.49,36.73,37.01,39.58,40.08,40.58,41.08,41.58,42.08])
      strike(t,923+noise()*192,.61,.26,.23);
  }else if(film.id==="acquaintance"){
    strike(.17,84,1.52,.38,.16);
    for(const t of [8.14,8.98,9.82])strike(t,101,.71,.22,.21);
    for(let i=0;i<16;i++)strike(11.84+.038*i,413+12*i,.15,.058,.28);
    strike(14.03,838,.41,.13);
    for(const t of [19.44,20.06,20.35])strike(t,980,.48,.21,.23);
    for(let i=0;i<19;i++)strike(23+i*.288,124+(i%3)*13,.19,.16,.34);
    strike(38.56,697,.39,.19,.18);
    for(let i=0;i<8;i++)strike(39.35+.062*i,73+14*i,1,.29,.26);
    for(let i=0;i<11;i++)strike(43.19+i*.029,91+37*i,.24,.13,.51);
    strike(43.76,75,.38,.38,.37);
    for(let i=0;i<12;i++)strike(44.27+i*.019,202-i*12,.29,.12,.87);
    strike(44.5,72,.72,.69,.38);strike(44.51,953,.94,.33,.23);
    for(let i=0;i<27;i++)strike(44.54+i*.034,53+48*noise(),.21,.17-.004*i,.79);
    clang(45.65);
    for(const [t,g] of [[45.94,.52],[46.37,.32],[46.61,.14]]){
      strike(t,58,.68,g,.51);strike(t+.04,1381,1.66,g*.59);
    }
    strike(47.16,1381,1.12,.084);
  }else if(film.id==="eleven"){
    for(let i=0;i<10;i++)strike(.65+.73*i,109+4*i,.81,.21,.23);
    for(let i=0;i<13;i++)strike(19.79+i*.099,683+231*(i%2),.08,.14,.35);
    for(const t of [21.37,21.98,22.59])strike(t,417,.38,.46,.12);
    for(let i=0;i<11;i++)strike(22.84+i*.094,1100-31*i,.23,.145,.12);
    strike(29.04,61,2.1,.24,.1);
  }else if(film.id==="sealed"){
    clang(.82);
    for(let i=0;i<13;i++)strike(1+i*.17,113+i*6,.46,.19,.52);
    for(let i=0;i<17;i++)strike(8.9+i*.21,318+91*sin(i*8),.18,.13);
    for(const t of [14.2,14.48,14.77,17.4,21.5,24.55])strike(t,704,.88,.22);
    strike(27.93,58,2.1,.58,.06);
  }else if(film.id==="seventy"){
    clang(.18);
    for(const t of [4,7.84,10.43,15.25,20.47]){
      for(let j=0;j<6;j++)strike(t+j*.055,142+23*j,.17,.12,.97);
      strike(t+.44,71,.52,.34,.23);
    }
    for(const t of [23.3,23.55,24.38])strike(t,573,.17,.17,.61);
  }else if(film.id==="escapement"){
    for(let i=0;i<12;i++)strike(4.4+.231*i,893+71*(i%2),.12,.21,.23);
    strike(7.46,410,.32,.28,.15);
    for(let i=0;i<8;i++)strike(12.96+i*.071,854,.089,.147,.45);
    for(const [i,t] of [13.63,14.26,14.89,19.12].entries()){
      strike(t,bonePitches[i%3]*4,i===3?1.62:.79,.49);
    }
  }else if(film.id==="grave"){
    for(let i=0;i<11;i++)strike(.34+i*.29,280+noise()*165,.35,.29,.26);
    strike(4.04,81,1.43,.34,.19);
    for(let i=0;i<67;i++)strike(11.45+i*.04,63+noise()*25,.19,.079,.77);
    strike(14.2,46,2.4,.51,.26);
    for(let i=0;i<8;i++)strike(19.22+.073*i,943,.084,.147,.45);
    for(const t of [20.1,20.64,21.18])strike(t,617,.39,.39,.14);
  }else if(film.id==="bargain"){
    for(const t of [.32,.82,1.32,27.95])strike(t,617,.39,.39,.14);
    for(let i=0;i<18;i++)strike(11.72+i*.24,112+8*i,.46,.17,.24);
    strike(16.08,54,2.1,.42,.1);
    strike(26.63,153,.44,.28,.41);
    strike(26.74,748,.64,.19);
  }else if(film===warrants[8]||film===warrants[9]){
    const sea=film===warrants[9],at=sea?1.26:5.22,open=sea?8.7:11.86;
    for(let i=0;i<3;i++)strike(at+.52*i,sea?76:454,.61,.54,.16);
    if(!sea)strike(8.81,91,2.4,.74,.07);
    for(let i=0;i<17;i++)strike(open-1.6+i*.094,290-9*i,.28,.16,.13);
    clang(open);
    if(sea){
      for(let i=0;i<sr*20;i++){
        const t=i/sr;
        air+=.11*(noise()-air);
        out[11*sr+i]+=air*(.21+.18*sin(1.7*t-1.57)+.4*Math.exp(-((t-4)**2)));
      }
      for(const t of [26.26,26.86,27.46])strike(t,663,1.66,.47);
    }else for(let i=0;i<13;i++)strike(14+i*.59,52,1.14,.36,.15);
  }else if(film===warrants[5]){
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
  const set=new T.Scene(),hall=group(set),mint=film===warrants[5];
  set.background=new T.Color(0x0b0406);set.fog=new T.FogExp2(0x180708,.06);
  const lamp=new T.PointLight(0xff9a52,8,11),back=new T.PointLight(0xff1a0c,33,19),
    rim=new T.DirectionalLight(0xffd5a5,2.1);
  rim.position.set(-4,7,3);back.position.set(1,4,-3.6);
  set.add(new T.HemisphereLight(0xebd2c2,0xa4482b,.97),lamp,back,rim);
  const priorMist=harborMist.value;
  const passage=film===warrants[8]||film===warrants[9];
  if(!passage)for(let i=-5;i<=5;i++){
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
  if(!passage)for(const s of [-1,0,1]){
    box(hall,basalt,s*5,3,-7.3,5,11,1);
    royalPanel(hall,1+s,s*5,3.8,-6.69,4.3,5.08,true);
  }
  const E=(t,a,b)=>smooth((t-a)/(b-a)),motion=calmCamera?0:1;
  const shot=filmCamera(1.14);
  const actor=passage?crossing():mint?bloodMoney():kingsHand();
  batch(hall);
  return {draw(t){actor(t);renderer.render(set,camera);},dispose(){
    if(passage)harborMist.value=priorMist;
    set.traverse(a=>{if(a.isInstancedMesh)a.dispose();});
  }};
  function crossing(){
    const sea=film===warrants[9],unlock=sea?8.7:11.86;
    const thief=player(set,"thief"),bird=songbird(set),key=millKey(set);
    const arch=group(hall),dial=group(set,0,3.3,0),shutters=[],beyond=group(set);
    const iris=millEye(set,0,3.3,.14,2.38),wheels=[],rafts=[];
    set.background.setHex(0x080516);set.fog.color.setHex(0x120e25);set.fog.density=.039;
    rim.color.setHex(0xabbaff);back.color.setHex(sea?0x55bbff:0xff3209);
    for(let i=0;i<8;i++){
      box(hall,i%2?widowStar:basalt,0,-.17,i*1.7+.85,6,.34,1.699);
      for(const s of [-1,1])box(hall,brass,s*2.7,.01,i*1.7+.85,.1,.06,1.69);
    }
    for(const s of [-1,1]){
      box(arch,basalt,s*9,4,0,9,23,1);
      cyl(arch,steel,s*4.74,4,.65,1.14,18);
      for(let j=0;j<7;j++){
        cyl(arch,brass,s*4.74,j*1.4,.65,1.46,.28);
        boneHead(arch,s*4.74,j*1.4+.58,1.18,1.46);
      }
    }
    for(let i=0;i<24;i++){
      const a=i*pi/12,x=sin(a),y=cos(a);
      box(arch,basalt,7.17*x,3.3+7.17*y,0,2.1,7.58,.92).rotation.z=-a;
      relicPart(dial,gem,i%3?"amber":"bone",3.44*x,3.44*y,.76,.19,i%3?.55:1.04,.28).rotation.z=-a;
      if(i%2)continue;
      const petal=group(set,0,3.3,0);
      relicPart(petal,cone,"iron",0,1.68,.17,2.04,3.74,.58).rotation.z=pi;
      relicPart(petal,gem,"amber",0,2.55,.53,.27,1.38,.14);
      batch(petal);shutters.push(petal);
    }
    for(const r of [6.24,7.46,8.35])relicPart(arch,hoop,r>8?"iron":"amber",0,3.3,.49,r,r,5);
    batch(dial);
    const swell=group(beyond),surf=group(beyond),foam=group(beyond),moon=group(beyond,0,5,-29);
    const flash=group(beyond);
    const disc=cyl(moon,sea?0xffead1:0xff651e,0,0,0,8,.6,8,false);
    disc.rotation.x=pi/2;
    if(sea){
      moon.position.set(1,6,-23);
      mesh(moon,hoop,0xe2cbae,0,0,.33,8.5,8.5,.4,false);
      for(let i=0;i<42;i++){
        const a=i*2*pi/42;
        mesh(flash,gem,i%3?0x729ba0:0xcad4c4,sin(a)*2.65,3+cos(a)*2.65,-i%5,.13,.25,1.9,false);
      }
      batch(flash);
    }
    if(!sea){
      ball(moon,0x100718,.41,.42,.3,8.64,8.64,1,false);
      for(let i=0;i<11;i++){
        const s=i%2?1:-1;
        wheels.push(millWheel(beyond,s*(5+i%3*3),i%4*3-2,-6-i*2.3,3+i%3));
      }
      for(let j=0;j<3;j++){
        const orbit=group(beyond,0,-1+j*2,-20);
        for(let i=0;i<9;i++){
          const a=i*pi*2/9,r=7+3*j,g=group(orbit,r*cos(a),0,r*sin(a));
          box(g,widowStar,0,0,0,3.6,.64,3.6);
          relicPart(g,cone,"iron",0,-1.85,0,3.4,3.22,3.4).rotation.x=pi;
          boneHead(g,0,.79,0,1.8);
        }
        batch(orbit);rafts.push(orbit);
      }
      box(surf,basalt,0,-.3,-4,5,.6,8.1);
      for(let i=0;i<210;i++)ball(surf,0xf5c880,24*sin(i*31),13*cos(i*7),-20-i%16,.057,.057,.057,false);
    }else{
      box(swell,0x193446,0,-1.04,-18,75,.62,53);
      for(let i=0;i<80;i++)box(foam,i%4?0x4f7681:0xabc5bd,13*sin(i*17),-.67+(i%7)*.016,-i*.34,1+i%4,.028,.076);
      for(let j=0;j<12;j++){
        box(surf,boards,0,-.19,-.75-j*1.5,3.53,.39,1.47);
        for(const s of [-1,1])cyl(surf,oak,s*1.81,-.55,-.75-j*1.5,.34,2.65);
      }
      const fleet=group(surf,0,1.65,0);
      harborWreck(-10,-16,1.11,true,1.28,fleet);
      harborWreck(10,-18,-1.06,false,1.59,fleet);
      harborWreck(-7,-27,.76,false,1.84,fleet);
      for(let n=0;n<28;n++){
        const x=(n%2?1:-1)*(3+n%6),z=-13-n*.62;
        cyl(surf,oak,x,.1,z,.23,2.1+sin(n)*1.62).rotation.z=.22*cos(n);
      }
      for(let i=0;i<8;i++){
        const c=group(beyond,(i%2?1:-1)*(3.45+i%3),-.24,-8-i*1.76);
        box(c,oak,0,0,0,1.31,.68,2.81);
        box(c,boards,0,.38,0,1.42,.13,2.93);
        for(const s of [-1,1])box(c,brass,0,.08,s*.86,1.44,.78,.12);
        cyl(c,steel,0,1,-.82,.076,1.28);
        box(c,brass,0,1.6,-.54,.1,.11,.68);
        const bell=group(c,0,1.56,-.27);
        relicPart(bell,cone,"amber",0,-.22,0,.46,.54,.46);
        relicPart(bell,round,"nick",0,-.5,0,.15,.15,.15);
        relicPart(bell,hoop,"amber",0,-.449,0,.49,.49,.8).rotation.x=pi/2;
        mesh(bell,gem,0xffac43,0,-.52,0,.11,.22,.11,false);
        if(!i){
          boneHead(c,0,.47,.74,.72);
          for(let k=0;k<4;k++)relicPart(c,tube,"bone",-.48+k*.087,.46,.31,.06,.37,.06).rotation.x=-.48;
        }
        c.userData.bell=bell;rafts.push(c);
      }
    }
    batch(surf);batch(foam);
    return t=>{
      const open=E(t,unlock,unlock+3),go=E(t,sea?13:15,sea?20:21.8);
      const turn=E(t,7.1,8.7),pull=E(t,unlock,unlock+1.6);
      const hit=max(0,1-abs(t-(sea?1.78:5.74)-.52*clamp(Math.round((t-(sea?1.78:5.74))/.52),-1,1))*6);
      iris.parent.visible=pull<1;iris.parent.scale.setScalar(1-.999*pull);
      iris.scale.y=.12+.88*E(t,sea?1:8.81,sea?2:9.23);
      iris.parent.position.z=.14+.095*hit;
      dial.rotation.z=.12*t+open*pi;
      shutters.forEach((g,i)=>{
        const a=i*pi/6+open*.52;
        g.rotation.z=-a;g.position.set(3.75*open*sin(a),3.3+3.75*open*cos(a),0);
      });
      key.visible=sea&&t>3.99&&pull<1;
      key.rotation.set(1.36,-1.23+turn*pi*.68,0,"XYZ");
      key.position.set(0,3.31,5.2-2.1*E(t,4,7)-2*pull);
      thief.a.position.set(-.71+.44*go,.04+sin(go*pi)*.47,5.8-2.27*E(t,0,4)-10.06*go);
      thief.a.rotation.y=pi+.22*motion*sin(t*2)*(1-open);
      thief.head.rotation.x=-.44+.49*open;
      thief.torso.rotation.x=.17*sin(go*pi);
      bird.bird.position.set(-.39+.65*open,1.76+1.52*E(t,2,5)+.1*sin(t*6),4.82-2.55*E(t,1,5)-hit*.18-10.7*go);
      bird.bird.position.x+=sea?-1.07*(1-go):0;
      bird.bird.rotation.y=1.28;bird.beak.rotation.z=-.42*hit;
      bird.winder.rotation.y=t*6;
      bird.wings.forEach((g,i)=>g.rotation.x=(i?1:-1)*(.87+.77*sin(28*t)));
      for(const [g,v] of bird.gears)g.rotation.z=t*v;
      lamp.position.set(-1,4,4-9*go);lamp.intensity=11+4*hit+22*sin(open*pi);
      back.position.set(1,3,-2-7*go);
      wheels.forEach((g,i)=>g.rotation.z=t*(i%2?-.15:.23));
      rafts.forEach((g,i)=>{
        if(!sea){g.rotation.y=t*(i%2?-.18:.16);return;}
        g.position.y=-.23+.082*sin(2*t+i);g.rotation.z=.07*sin(t*2+i);
        g.userData.bell.rotation.z=i===0&&t>26.12?.91*sin((t-26.12)*pi/.6)*Math.exp(-max(0,t-27.52)*3):0;
      });
      if(sea){
        const tide=E(t,10,16);
        harborMist.value=tide*.89;
        const surge=E(t,11.1,15.8);
        flash.visible=surge>0&&surge<1;
        flash.position.z=surge*11;flash.position.y=-3.6*surge*surge;
        flash.scale.setScalar(.24+surge*1.23);
        flash.rotation.z=surge;
        lamp.position.lerp(rafts[0].position,E(t,21,24));
        lamp.position.y+=2.1*E(t,21,24);
        // Keep the pier fixed as the breakers overtop the gate.
        swell.position.y=1.58*sin(tide*pi);
        foam.position.set(.56*sin(t),swell.position.y+.06*sin(t*2),3.8*tide);
        set.fog.color.setRGB(.012+.23*tide,.007+.31*tide,.028+.33*tide);
        set.background.copy(set.fog.color);
        set.fog.density=.039+.026*tide;
      }
      if(t<4)shot(2.7*motion,1.12,12-t*.58,0,3.1,0,51);
      else if(sea && t<9)shot(-4.3,4.27,5.84,0,3.32,key.position.z+.13,37);
      else if(t<8.35)shot(-2.51,3.86,4,-.23,3.31,2,24);
      else if(t<unlock+1.1)shot(.3,3.45,6.54,0,3.3,.7,41);
      else if(t<(sea?18:19))shot(-1.25*motion*(1-go),2.27+go,9.3-11*go,0,2.48,-3-8*go,53);
      else if(!sea)shot(2+motion*(t-19),3.4+motion*(t-19)*1.13,-1.14,0,1,-17,62);
      else if(t<23)shot(1.13,1.12+(t-18)*.49,-1.6,0,1,-13,55);
      else shot(-1.23,1.63,-5.7,-3.45,1.01,-8,40-14*E(t,23,28)*motion);
    };
  }
  function bloodMoney(){
    // Cut on the pearls. The original camera could put a standard between
    // the viewer and the portraits. Keep this alcove behind the mint.
    const alcove=group(set,0,2.2,-4.47);
    const lives=["veil","ruff","bone"].map(id=>{
      const actor=storyCast.make(alcove,id);
      actor.a.position.y=1.6-actor.torso.position.y-actor.head.position.y;
      return actor;
    });
    box(alcove,0x1d060c,0,1.58,-.59,6,4,.09);
    mesh(alcove,hoop,brass,0,1.6,-.445,1.564,1.564,.42);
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
      alcove.visible=t>=8.55&&t<12.48;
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
        const i=min(2,Math.floor((t-8.55)/1.31));
        lives.forEach(({a,head},j)=>{
          a.visible=j===i;
          head.rotation.y=motion*(-.32+.51*E(t,8.55,12.45));
        });
        lamp.position.set(-1.16,4.38,-3.22);
        lamp.intensity=3.65;
        back.intensity=3.2;
        shot(.09,3.76,-2.324,0,3.73,-4.41,34);
      }else if(t<20.74){
        const near=E(t,13,19)*motion;
        shot(.31*(1-near),5.96-near*1.53,2.43-.78*near,0,1.53,.44,39);
      }else if(t<25.26)shot(-.78,2.58,3.82,0,1.8,.98,36);
      else shot(1.37,3.82,2.43-.39*E(t,25.27,27)*motion,1.18,1.63,.98,22);
    };
  }
  function kingsHand(){
    const {a:ash,rig,e,mask}=storyCast.general(set);
    const bird=songbird(set),thief=player(set,"thief"),morrow=player(set,"morrow","thief");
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
      thief.head.rotation.set(recall?0:-.32,0,0);
      thief.torso.rotation.z=morrow.torso.rotation.z=0;
      filmReaction(thief,t,19.5,-.29,.21);
      filmReaction(thief,t,27.62,.39,-.16,.94);
      morrow.a.visible=recall || doorway;
      morrow.a.position.set(-.66,0,doorway?1:1.04);
      morrow.a.rotation.y=doorway?pi:0;
      morrow.wind(t*motion);
      morrow.head.rotation.set(0,-.59*E(t,25,28),0);
      filmReaction(morrow,t,28.27,-.28,.19,1.42);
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
      else if(t<19.94)shot.move(t,15.88,19.94,[1.18,2.05,4.08,-.41,2.4,2.53,41],[.84,2.24,3.83,-.53,2.38,2.65,33]);
      else if(t<23.99)shot.move(t,19.94,23.6,[-1.86,1.69,2.57,-.78,1.67,4.07,34],[-1.42,1.68,2.89,-.78,1.64,4.14,29]);
      else if(t<28.04)shot(1.94,2.01,6.17,0,2.14,.28,47);
      else if(t<31.75)shot.move(t,28.04,31.75,[-1.97,1.57,3.26,-.59,1.56,1.06,36],[-1.73,1.65,2.74,-.65,1.66,1.07,29]);
      else if(t<35.98)shot(.27,2.53,5.52,0,2.29,-1.96,48);
      else if(t<41.04)shot(-.83+.91*motion*E(t,36,41),3.12,6.23-.67*motion*E(t,36,41),0,3.29,1.5,36);
      else shot(0,.93,9.97-2.1*kneel*motion,0,1.86,.62,60);
    };
  }
}

// Ten still bodies and one living creditor. The bird belongs to the thief
// regardless of whether he rescued the other bird in the Smuggler’s Vault.
function elevenStage(songbird){
  const set=new T.Scene(),hall=group(set),shot=filmCamera(.91);
  set.fog=new T.FogExp2(0x140913,.093);
  set.background=new T.Color(0x10070d);
  const key=new T.PointLight(0xffbb75,7,5),rim=new T.DirectionalLight(0xa6c6d9,1.42);
  rim.position.set(1,4,-3);
  set.add(key,rim,new T.HemisphereLight(0xffe6da,0x762832,1.04));
  for(let i=-5;i<=5;i++){
    box(hall,oak,.59*i,-.12,-2,.58,.24,15);
    box(hall,0x420f20,i*.56,2,-8.6+.1*cos(i*4),.6,5,.31);
  }
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const cabinet=group(hall,s*2.15,0,-1.55*i);
      cabinet.rotation.y=-s*1.35;
      vaultCase(cabinet,i+(s>0?5:0));
    }
    for(let j=0;j<4;j++)cyl(hall,brass,s*(1.49+.15*j),2,-7.96,.094,4.7);
    box(hall,brass,s*1.43,.006,-2,.052,.026,14.4);
  }
  mesh(hall,hoop,brass,0,1.8,-8.19,2.51,2.92,.85);
  for(let i=0;i<27;i++){
    const a=pi*2*i/27;
    mesh(hall,gem,i%3?brass:ivory,1.11*sin(a),1.8+1.29*cos(a),-8.14,.083,.32,.067).rotation.z=-a;
  }
  const lady=storyCast.make(set,"bone");
  lady.a.position.set(0,.15,-7.42);
  const desk=group(hall,0,.92,-6.61);
  box(desk,oak,0,-.52,0,2.65,.99,.96);
  box(desk,brass,0,-.052,0,2.81,.074,1.08);
  box(desk,0x48111f,0,0,0,2.85,.052,1.11);
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)cyl(desk,brass,s*1.08,.06+.049*i,-.14,.26,.046);
    box(desk,ivory,s*.25,.039,0,.48,.019,.53);
    for(let i=0;i<7;i++)box(desk,ink,s*.25,.054,.06*i-.2,.37,.009,.012);
  }
  batch(hall);
  const {bird,body,gears,wings,winder}=songbird(set);
  bird.position.set(-.56,.958,-6.29);bird.scale.setScalar(1.37);
  // One loose column of coins falls when her hand jerks back.
  const coins=Array.from({length:11},()=>cyl(set,0xe9a838,0,0,0,.145,.026));
  const arm=group(set),sleeve=cyl(set,0x310c1b,0,0,0,.187),
    shoulder=new T.Vector3(),axis=new T.Vector3(),up=new T.Vector3(0,1,0);
  ball(arm,0x310c1b,.05,.06,-.13,.24,.21,.38);
  for(let i=0;i<4;i++)cyl(arm,ivory,.046*i-.056,0,.069,.036,.219-.019*i).rotation.x=1.38;
  const E=(t,a,b)=>smooth((t-a)/(b-a));
  return {draw(t){
    const jolt=E(t,22.64,22.91),settle=E(t,23.05,24.09),lean=E(t,28.22,30.77);
    const fear=jolt-.48*settle;
    key.position.set(-.56,2.46,t<8.5?-.44-5*E(t,0,8.5):-5.71);
    key.intensity=t<8.5?7:4.7+fear;
    lady.torso.rotation.x=-.26*fear+.26*lean;
    lady.head.rotation.y=.35+.09*sin(t*1.47)-.85*E(t,20.8,22.72)+.35*lean;
    lady.head.rotation.x=.12+.08*sin(t*1.9)+.25*settle-.19*lean;
    lady.head.rotation.z=.049*sin(t*1.53)+.22*fear-.19*lean;
    arm.position.set(.366+.31*fear,1.02+.47*fear,-6.56-.34*fear);
    arm.rotation.z=-fear;
    shoulder.set(.25,1.42,-7.32-.09*fear+.09*lean);
    axis.subVectors(shoulder,arm.position);
    sleeve.position.copy(arm.position).addScaledVector(axis,.5);
    sleeve.scale.y=axis.length();
    sleeve.quaternion.setFromUnitVectors(up,axis.normalize());
    coins.forEach((c,i)=>{
      const u=max(0,t-22.69-i*.012),slide=E(u,0,.42+.024*i);
      c.position.set(.27+slide*(.34+.42*sin(i*8)),.968+.029*i*(1-slide)+abs(sin(u*14))*.24*Math.exp(-u*3),
        -6.38+slide*(.09+.13*cos(i*2)));
      c.rotation.z=slide*(1-slide)*5;
      c.rotation.y=i*1.7;
    });
    let tap=0;
    for(const at of [21.37,21.98,22.59])tap+=E(t,at-.14,at)-E(t,at,at+.19);
    const wind=E(t,19.65,21.2);
    winder.rotation.y=wind*18;
    for(const [wheel,rate] of gears)wheel.rotation.z=wind*rate*1.9+tap;
    body.rotation.z=-.96*tap+.16*wind;
    wings.forEach((wing,i)=>wing.rotation.x=(i?1:-1)*(.13+.8*tap));
    if(t<4.4)shot.move(t,0,4.4,[0,1.48,4.2,0,1.58,-4,52],[0,1.62,1.93,0,1.63,-5,52]);
    else if(t<6.56)shot.move(t,4.4,6.56,[.51,2.01,-.53,-2.14,1.91,-1.57,41],[-.26,1.8,-1.1,-2.14,1.89,-1.55,39]);
    else if(t<8.5)shot.move(t,6.56,8.5,[-.27,1.92,-3.8,2.14,1.9,-4.65,39],[.53,1.85,-4.12,2.14,1.82,-4.65,38]);
    else if(t<12.5)shot.move(t,8.5,12.5,[.34,1.42,-5.24,0,1.47,-7.42,37],[.05,1.65,-5.78,0,1.61,-7.42,37]);
    else if(t<19.64)shot.move(t,12.5,19.64,[-.78,1.51,-3.79,0,1.53,-7.37,39],[.27,1.55,-4.54,0,1.54,-7.37,39]);
    else if(t<22.65)shot(-.52,1.38,-5.01,-.57,1.19,-6.29,38);
    else if(t<26.28)shot.move(t,22.65,26.28,[.24,1.35,-4.48,0,1.5,-7.13,38],[-.21,1.55,-4.85,0,1.5,-7.13,38]);
    else shot.move(t,26.28,33,[-.57,1.72,-5.32,0,1.72,-7.42,36],[-.19,1.76,-5.7,0,1.77,-7.18,38]);
    renderer.render(set,camera);
  },dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}};
}

// Ash's testimony. Three rooms share a clock, but no actors or props from
// the live fight. Cut from the trap hinge to the artisan’s brass escapement.
function acquaintanceStage(survivor){
  const set=new T.Scene(),shot=filmCamera(.96);
  set.background=new T.Color(0x100710);
  set.fog=new T.FogExp2(0x130813,.062);
  const lamp=new T.PointLight(0xffaf69,7,9),rim=new T.DirectionalLight(0xc3caed,1.77);
  rim.position.set(-3,6,2);
  set.add(lamp,rim,new T.HemisphereLight(0xfde5cb,0x752039,1.01));
  const arena=group(set),memory=group(set),court=group(set);
  const floorboards=group(arena);
  for(let i=-6;i<=6;i++){
    box(floorboards,basalt,.69*i,-.13,0,.68,.26,11);
    box(floorboards,0x511320,i*.69,4,-2.62+.09*sin(i),.71,10,.24);
  }
  for(const s of [-1,1])royalPanel(floorboards,3,2.52*s,2.58,-2.31,2.28,3.54,true);
  batch(floorboards);
  const ash=storyCast.general(arena),{wake,catHead}=survivor(arena);
  ash.a.rotation.y=-.32;
  ash.e.spear.visible=ash.e.shield.visible=false;
  wake.position.set(-1.23,.1,2.13);wake.rotation.y=2.58;
  const lastOrder=ashExecution(arena,ash,wake,catHead,shot,lamp);
  const planks=group(memory);
  for(let i=-5;i<=5;i++){
    box(planks,oak,i*.47,-.12,0,.456,.23,4);
    box(planks,steel,i*.48,2,-1.62,.092,4.2,.12);
  }
  for(const s of [-1,1])box(planks,oak,s*1.72,1.68,-.52,.25,3.8,.31);
  box(planks,oak,0,3.44,-.52,4.14,.29,.34);
  cyl(planks,hide,-.91,2.94,-.52,.054,1.04);
  mesh(planks,hoop,hide,-.91,2.03,-.52,.56,.91,.74);
  const hatch=group(planks,0,.036,1.38);
  box(hatch,ink,0,0,0,2.56,.065,1.2);
  for(let i=-3;i<=3;i++)box(hatch,oak,i*.34,.046,0,.315,.046,1.04);
  for(let i=-2;i<=2;i++){
    cyl(hatch,i%2?steel:brass,i*.142,.106,-.53,.125,.129).rotation.z=pi/2;
    box(hatch,brass,i*.142,.079,-.53+.129*(i%2?1:-1),.101,.031,.32);
  }
  batch(planks);
  const worker=storyCast.make(memory,"engineer"),oil=group(memory);
  worker.a.position.set(-.19,0,-.08);
  cyl(oil,brass,0,.095,0,.228,.186);
  ball(oil,0x42594e,0,.184,0,.229,.147,.225);
  mesh(oil,hoop,brass,.112,.129,0,.152,.156,.085);
  tip(oil,brass,-.153,.211,0,.097,.349,.089).rotation.z=1.42;
  const drop=mesh(memory,gem,0xffb637,0,0,0,.045,.086,.045,false);
  const workshop=group(set),wall=group(workshop);
  royalPanel(wall,3,0,1.96,-1.57,2.96,3.58,true);
  const maker=storyCast.make(workshop,"artisan");
  const wheels=[];
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)cyl(wall,steel,s*(.67+i*.24),1.81,-.97,.156,4.26);
    for(let i=0;i<3;i++){
      const wheel=group(workshop,s*(.93+.26*(i%2)),.49+i*.91,-.44);
      mesh(wheel,hoop,brass,0,0,0,.887,.887,.44);
      for(let j=0;j<12;j++){
        const a=pi*j/6;
        box(wheel,brass,.47*sin(a),.47*cos(a),0,.081,.121,.136).rotation.z=-a;
        if(j<3)box(wheel,steel,0,0,.03,.063,.87,.067).rotation.z=a*2;
      }
      mesh(wheel,gem,0xb41f28,0,0,.08,.23,.23,.13);
      batch(wheel);wheels.push({wheel,rate:s*(i%2?1:-1)});
    }
  }
  const till=group(wall,0,.79,.53);
  box(till,oak,0,-.17,0,3.76,.36,.78);
  for(const s of [-1,1])for(let i=0;i<5;i++)
    cyl(till,s<0?brass:gold,s*.38,.049+i*.042,.15,.279,.041);
  batch(wall);
  const king=storyCast.make(court,"throne");
  king.a.scale.setScalar(4);
  box(court,basalt,0,-.18,7,21,.36,28);
  const ranks=[];
  for(let i=0;i<4;i++)for(const s of [-1,1]){
    const trooper=group(court,s*(1.53+.16*i),0,7.63+i*1.55);
    trooper.rotation.y=pi+.29*s;
    const trunk=group(trooper,0,1.01,0);
    boneHead(trunk,0,.96,0,1.27);
    for(let j=0;j<5;j++)ball(trunk,boneTone,0,.13+j*.128,0,.53+.065*j,.105,.44);
    box(trunk,0x751727,0,.32,-.29,.87,1.1,.053);
    mesh(trunk,gem,brass,0,.36,-.336,.24,.63,.1);
    cyl(trunk,steel,.51,.74,0,.083,3.44);
    tip(trunk,brass,.51,2.55,0,.21,.56,.2);
    batch(trunk);
    const legs=[-1,1].map(side=>{
      const hip=group(trooper,side*.174,1.01,0),knee=group(hip,0,-.48,0);
      cyl(hip,boneTone,0,-.24,0,.135,.48);
      cyl(knee,steel,0,-.24,0,.144,.48);
      ball(knee,steel,0,-.48,.06,.22,.14,.31);
      return {hip,knee,side};
    });
    ranks.push({trunk,legs,i});
  }
  const E=(t,a,b)=>smooth((t-a)/(b-a));
  return {draw(t){
    memory.visible=t>=7.65&&t<15.72;
    workshop.visible=t>=18.96&&t<29.79;
    court.visible=t>=33.98&&t<42.75;
    arena.visible=!(memory.visible||workshop.visible||court.visible);
    lamp.position.set(-.42,arena.visible?3.6:2.1,arena.visible?3.03:1.88);
    lamp.intensity=arena.visible?10:4;
    ash.pose(t);ash.rig.body.rotation.x=.22+.093*sin(t*1.25);
    ash.head.rotation.y=-.13+.16*sin(.68*t);
    ash.head.rotation.x=.23-.23*E(t,4.06,5.2);
    giveOrder(ash.mask,t,t>4&&t<7.54?.54+.35*sin(t*15):0);
    catHead.rotation.x=-.46+.15*sin(t*2);
    const bend=E(t,8.36,11.44),pour=E(t,12.32,13.87)-E(t,14.4,15.46);
    worker.a.position.y=-.29*bend;worker.torso.rotation.x=.75*bend;
    worker.wind(t);worker.head.rotation.x=.22;
    oil.position.set(.38-.11*bend,.88-.43*bend,.36+.51*bend);
    oil.rotation.z=.92*pour;
    drop.visible=t>=13.86&&t<14.22;
    drop.position.set(-.075,.34-.171*E(t,13.86,14.22),.87);
    maker.wind(t-18.96);maker.head.rotation.y=.43*sin(t*.72);
    for(const {wheel,rate} of wheels)wheel.rotation.z=t*.86*rate;
    if(court.visible){
      lamp.position.set(-3.16,4.53,5.25);lamp.intensity=17;
      king.pose(1.893*E(t,37.83,38.69)+1.893*E(t,38.78,39.12));
      for(const {trunk,legs,i} of ranks){
        const down=E(t,39.01+i*.063,39.41+i*.063);
        trunk.rotation.x=down*.68;trunk.position.y=1.01-.46*down;
        for(const {hip,knee,side} of legs){
          hip.position.y=trunk.position.y;
          hip.rotation.x=side<0?-1.52*down:0;knee.rotation.x=1.52*down;
        }
      }
    }
    if(t>=42.75)lastOrder(t);
    else if(t<3.96||t>=15.72&&t<18.96||t>=29.79&&t<33.98)
      shot(-.44,1.96,.79,-1.23,1.67,2.13,39);
    else if(t<7.65)shot.move(t,4,7.65,[-2.13,2.28,4.42,-.19,3.14,.72,37],[-1.53,2.69,3.53,-.19,3.14,.74,37]);
    else if(t<11.63)shot.move(t,7.65,11.63,[-1.24,1.74,4.24,0,1.32,0,45],[.32,1.44,3.36,0,.96,.29,41]);
    else if(t<15.72)shot(.52,.61,1.95,.1,.38,.86,39);
    else if(t<22.84)shot.move(t,18.96,22.84,[.2,1.23,2.49,0,.93,.58,36],[0,1.18,2.13,0,.93,.58,38]);
    else if(t<29.79)shot.move(t,22.84,29.79,[0,1.36,3.96,0,1.41,0,42],[.44,1.65,2.21,0,1.65,0,39]);
    else if(t<37.8)shot.move(t,34,37.8,[0,1.57,17.2,0,5.2,0,45],[-.65,2.51,13.7,0,6.49,0,43]);
    else if(t<39.05)shot(-1.72,3.64,4.83,-3.15,3.41,3.24,38);
    else shot(0,1.44,18.4,0,3.8,1.6,45);
    renderer.render(set,camera);
  },dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}};
}

// The first intervention. Follow one light out of the old orbit and into
// a waiting chest. Only the brasswork belongs to the two inventors.
function firstMachineStage(clockwork){
  const set=new T.Scene(),shot=filmCamera(.98),gears=[],{wheel}=clockwork(gears);
  const chapel=group(set),stone=group(chapel),kitchen=group(set),sale=group(set);
  set.background=new T.Color(0x0b080f);
  set.fog=new T.FogExp2(0x110813,.063);
  const fire=new T.PointLight(0xffbd76,6,7),spark=new T.PointLight(0x72ffcf,2,4),
    rim=new T.DirectionalLight(0xc9d2fa,1.61);
  rim.position.set(-4,6,3);
  set.add(fire,spark,rim,new T.HemisphereLight(0xffebcc,0x74332e,1.16));
  for(let i=-6;i<=6;i++){
    box(stone,shrineStone,i*.86,-.18,0,.846,.36,9);
    box(stone,nightstone,i*.86,2.1,-3.18,.85,6,.6);
  }
  for(const s of [-1,1]){
    const pier=group(stone,s*2.85,.56,-1.44);
    pier.rotation.y=-s*.32;
    sanctuaryRoot(pier,s);
  }
  const orbit=group(stone,0,2.37,-1.83);
  for(const d of [2.41,3.54,4.14])mesh(orbit,hoop,d===3.54?ivory:brass,0,0,0,d,d,.89);
  for(let i=0;i<8;i++){
    const a=pi*i/4,mask=group(orbit,1.51*sin(a),1.51*cos(a),.13);
    mask.rotation.z=-a;
    mesh(mask,gem,0x510c14,0,0,0,.69,1.27,.45);
    muzzle(mask,maw,tendon,0,0,.24,.55,.72,.28);
  }
  muzzle(orbit,iris,basalt,0,0,.19,1.64,1.58,.81);
  const bench=group(stone,0,.77,.1);
  box(bench,oak,0,-.46,0,4,.9,1.04);
  for(const y of [-.79,-.08])box(bench,brass,0,y,.52,4.08,.067,.088);
  for(const s of [-1,1]){
    cyl(bench,steel,s*.91,.49,0,.14,1.26);
    mesh(bench,hoop,brass,s*.91,1.11,0,.43,.43,.37);
  }
  wheel(chapel,-.55,1.13,.53,.446,18,1);
  wheel(chapel,.169,1.13,.52,.279,12,-1.5);
  const catchArm=group(chapel,.17,1.13,.67);
  box(catchArm,brass,0,.396,0,.066,.83,.089);
  mesh(catchArm,gem,0xb63b25,0,.8,0,.21,.31,.16);
  const paths=[];
  for(let j=0;j<9;j++){
    const a=group(chapel),n=1-j*.078;
    mesh(a,gem,j?0x83e7cb:0xf5ffd9,0,0,0,.19*n,.31*n,.17*n,false);
    paths.push(a);
  }
  batch(stone);
  const morrow=storyCast.make(set,"engineer"),king=storyCast.make(set,"young");
  // The face and its stitches are identical in the cradle and at supper.
  function sibling(parent,sister){
    const a=group(parent),torso=group(a,0,.82,0),head=group(torso,0,.63,.017);
    const cloth=sister?0x510c14:0x314942;
    tip(torso,cloth,0,-.27,0,.87,1.11,.58);
    ball(torso,cloth,0,.13,0,.72,.55,.45);
    cyl(torso,brass,0,.386,0,.35,.085);
    muzzle(head,sister?ragTone:deadTone,stitched,0,0,0,.48,.59,.47);
    for(const s of [-1,1]){
      ball(torso,cloth,s*.303,.061,0,.207,.63,.254).rotation.z=s*.19;
      if(sister)mesh(head,gem,0x78222b,s*.211,-.014,-.044,.18,.79,.27).rotation.z=s*.18;
    }
    if(!sister)for(let i=-2;i<=2;i++)
      box(head,brass,.135,.046*i,.199,.086,.013,.024).rotation.z=.39;
    return {a,torso,head};
  }
  const vessel=sibling(chapel,false);
  vessel.a.position.set(1.38,.79,.28);
  const heart=mesh(vessel.torso,gem,0x77ffd4,0,.106,.251,.18,.255,.112,false);
  const brother=sibling(kitchen,false),sister=sibling(kitchen,true);
  brother.a.position.set(-.521,0,0);sister.a.position.set(.521,0,0);
  const table=group(kitchen,0,.848,.54);
  for(let i=-4;i<=4;i++)box(table,oak,i*.29,-.094,0,.284,.19,1.07);
  for(let i=-5;i<=5;i++)box(table,oak,i*.33,.56,-1.68,.321,3.47,.31);
  const steam=[];
  for(const s of [-1,1]){
    const bowl=group(table,s*.41,.036,.016);
    ball(bowl,0x913521,0,.059,0,.504,.271,.504);
    cyl(bowl,brass,0,.138,0,.489,.043);
    cyl(bowl,0xd78e33,0,.163,0,.431,.016);
    for(let i=0;i<6;i++)steam.push({s,i,m:mesh(kitchen,gem,0xffdda8,0,0,0,.017,.043,.013,false)});
  }
  batch(table);
  // Six coins. Three stay under the crown, three vanish into Morrow's bag.
  const counter=group(sale);
  box(counter,oak,0,.668,.51,3.6,.38,1.32);
  for(let j=-4;j<=4;j++)box(counter,0x510c14,j*.5,1.51,-1.29,.52,4,.34);
  ball(counter,hide,-.894,.994,.68,.513,.324,.41);
  cyl(counter,ink,-.894,1.126,.68,.29,.084);
  mesh(counter,hoop,brass,-.894,1.169,.68,.303,.303,.44).rotation.x=pi/2;
  for(let j=0;j<4;j++)box(counter,brass,.886,.883,.71,.039,.036,.71).rotation.y=j*pi/4;
  batch(counter);
  const coins=Array.from({length:6},()=>{
    const c=group(sale);
    cyl(c,gold,0,0,0,.218,.048);
    mesh(c,gem,brass,0,.029,0,.153,.026,.076);
    return c;
  });
  const E=(t,a,b)=>smooth((t-a)/(b-a));
  return {draw(t){
    chapel.visible=t<28.59;kitchen.visible=t>=28.59&&t<35.5;sale.visible=t>=35.5;
    const turn=E(t,20.31,23.61),wake=E(t,26.49,28.28);
    fire.position.set(-.54,2.37,2.37);fire.intensity=kitchen.visible?3.2:6;
    morrow.a.visible=king.a.visible=t>=8.64&&!kitchen.visible;
    vessel.a.visible=t>=20.03;
    if(t>=20.03&&chapel.visible)king.a.visible=false;
    morrow.a.position.set(sale.visible?-.81:-1.38,0,sale.visible?0:.79);
    king.a.position.set(sale.visible?.81:1.26,0,sale.visible?0:1.04);
    morrow.a.rotation.y=sale.visible?.24:.57;
    king.a.rotation.y=sale.visible?-.27:-.58;
    morrow.wind(t-8.64);morrow.head.rotation.x=.15+.29*turn;
    king.head.rotation.y=.23*sin(t*.94);
    king.head.rotation.x=.08+.21*E(t,17.4,19.5);
    for(const [w,rate] of gears)w.rotation.z=turn*rate*pi*2;
    catchArm.rotation.z=.92-1.74*turn;
    for(const [j,m] of paths.entries()){
      const u=t-j*.044,a=1.27*(u-23.61),v=E(u,23.61,26.65);
      m.position.set((1-v)*1.51*sin(a)+v*1.38,(1-v)*(2.37+1.51*cos(a))+v*1.716,
        -1.16+1.7*v+1.34*sin(pi*v));
      m.visible=u<26.69;
    }
    spark.position.copy(paths[0].position);spark.position.z+=.29;
    spark.intensity=chapel.visible?1.86+.81*sin(4*t):0;
    vessel.head.rotation.x=.71-.79*wake;
    vessel.head.rotation.y=-.63*wake;
    heart.visible=t>26.47;heart.scale.setScalar(.156+.041*sin(t*9));
    const bow=E(t,30.77,32.51)-E(t,33.62,35.42);
    brother.torso.rotation.set(.63*bow,1.04*bow,-.38*bow);
    brother.head.rotation.x=.16+.096*bow;
    sister.head.rotation.set(.43-.53*E(t,32.76,34.49),-.94*E(t,31,34),.096);
    for(const {s,i,m} of steam){
      const u=(t*.93+i/6)%1,air=s>0?E(t,32.2,32.62)-E(t,33.37,34.14):0;
      m.position.set(s*.41+.052*sin(6*u+i)+.46*u*air,1.046+u*(.29-.18*air),.556);
      m.scale.set(.014,.046,.017).multiplyScalar(sin(u*pi));
      m.rotation.z=-air*1.21;
    }
    coins.forEach((c,i)=>{
      const start=i<3?39.58+i*.5:41.08+(i-3)*.5;
      const drop=E(t,35.76+i*.21,36.31+i*.21),u=E(t,start-.45,start),s=i<3?1:-1;
      c.position.set(s*(.161+.728*u),.888+(1-drop)*1.96+u*(s<0?.29:(i%3)*.06)+.43*sin(pi*u),.69+(i%3-1)*.239*(1-u));
      c.rotation.x=3*(1-drop);c.visible=s>0||u<1;
    });
    if(t<8.64)shot.move(t,0,8.64,[.32,2.54,7.53,0,2.18,-1,48],[.08,2.61,3.59,0,2.43,-1.69,43]);
    else if(t<12.93)shot.move(t,8.64,12.93,[.11,1.84,6.11,0,1.38,.48,44],[.03,1.94,5.48,0,1.32,.42,44]);
    else if(t<16.82)shot(-.62,1.62,2.32,-1.38,1.42,.8,39);
    else if(t<20.03)shot(.59,1.74,2.89,1.26,1.67,1.04,38);
    else if(t<23.62)shot(-.46,1.52,2.42,-.22,1.21,.56,45);
    else if(t<26.41)shot(.29,2.47,5.72,.57,2.62,-.52,43);
    else if(t<28.59)shot(2.42,2.48,2.22,1.38,2.02,.37,38);
    else if(t<35.5)shot.move(t,28.59,35.5,[.09,1.67,3.43,0,1.23,.31,38],[.13,1.49,2.68,.09,1.23,.32,37]);
    else if(t<39)shot(.05,1.83,3.77,0,1.22,.3,42);
    else shot.move(t,39,44,[.03,2.44,3.55,0,1.02,.66,42],[-.44,1.85,2.73,-.45,1.03,.69,39]);
    renderer.render(set,camera);
  },dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}};
}

// The succession. Repeat the reader's amber cut at human scale.
function engineMemory(id,clockwork){
  const coup=id==="fracture",set=new T.Scene(),gears=[],shot=filmCamera(1.02);
  const {wheel}=clockwork(gears),stone=group(set);
  set.background=new T.Color(0x100817);
  set.fog=new T.FogExp2(0x100817,.068);
  const fire=new T.PointLight(0xffb675,6,9),rim=new T.DirectionalLight(0x88cfff,1.64);
  fire.position.set(.66,2.34,2.05);rim.position.set(-4,5,2);
  set.add(fire,rim,new T.HemisphereLight(0xffedcc,0x82222a,1.36));
  for(let i=-6;i<=6;i++){
    box(stone,nightstone,i*.87,2,-3,.86,6,.57);
    box(stone,shrineStone,i*.87,-.19,0,.85,.36,9);
  }
  for(const s of [-1,1]){
    wheel(set,s*2.35,1.56,-2,1.38,26,-.43);
    for(let j=0;j<7;j++)tip(stone,brass,s*(1.71+j*.27),2.2,-2.46,.17,4+.74*sin(j),.17);
  }
  wheel(set,0,2.53,-1.89,1.12,18,.61);
  muzzle(stone,iris,tendon,0,2.53,-1.41,.84,.84,.36);
  batch(stone);
  function cast(role,x,z,turn){
    const actor=storyCast.make(set,role);
    actor.a.position.set(x,0,z);actor.a.rotation.y=turn;
    return actor;
  }
  let act;
  if(!coup){
    const reader=returnReader(set),maker=cast("artisan",-1.92,.1,.69);
    const rebel=cast("rebel",-.97,.51,.51),queen=cast("pretender",-.97,.51,.51);
    const keeper=cast("keeper",1.01,.31,-.61);
    const bars=Array.from({length:7},(_,i)=>cyl(set,steel,(i-3)*.33,1.22,-.36,.096,2.54));
    const crowd=bars.map(()=>group(set));
    crowd.forEach((g,i)=>{
      boneHead(g,0,.32,0,1.12);
      tip(g,i%2?0x264545:0x5b1228,0,-.27,0,.61,.98,.46);
      batch(g);
    });
    act=(t,E)=>{
      maker.a.visible=t<4;reader.a.visible=t<20;
      if(reader.a.visible)reader.run(t);
      rebel.a.visible=t>=20&&t<35.25;queen.a.visible=t>=35.25;
      keeper.a.visible=t>=20;
      for(const actor of [maker,rebel,queen,keeper])if(actor.a.visible)actor.pose?.(t);
      bars.forEach((b,i)=>{
        const u=E(24+i*.085,25.17+i*.085);
        b.visible=t>=20&&u<1;b.position.y=1.22+3.1*u;
        const g=crowd[i],v=E(25+i*.49,27.33+i*.49);
        g.visible=t>=20&&v<1;
        g.position.set(.27*(i%3-1)+v*1.1,.89+.07*sin(8*t+i),-1.11-.13*i+v*5.31);
      });
      if(t<4)shot.move(t,0,4,[-.54,2.08,5.63,-.58,1.4,0,43],[-.8,1.92,4.52,-.72,1.42,0,43]);
      else if(t<8)shot(-.51,1.51,2.61,-.39,1.55,0,42);
      else if(t<12)shot(.27,2.11,1.94,0,1.91,.25,35);
      else if(t<16)shot(.35,1.57,2.91,.31,1.52,0,41);
      else if(t<20)shot(-.57,.71,2.97,-.67,.66,0,43);
      else if(t<28)shot(0,1.46,4.54,0,1.22,0,42);
      else if(t<32)shot(-.18,1.71,2.21,-.97,1.47,.51,39);
      else if(t<35.25)shot(.18,1.47,2.49,1.01,1.08,.31,41);
      else shot.move(t,35.25,39,[-.16,1.9,2.86,-.97,1.99,.51,38],[-.38,1.9,2.05,-.97,1.92,.51,37]);
    };
  }else{
    const queen=cast("pretender",-1.02,.16,.53),king=cast("sovereign",1.02,.16,-.51);
    const shard=cast("fragment",-1,.31,0);
    const dial=wheel(set,0,1.12,.58,.48,14,0);
    const cut=mesh(set,gem,0xffbe38,0,0,.73,.11,.25,.13,false);
    const pulse=mesh(king.torso,gem,0x76ffe6,0,.19,.41,.13,.22,.11,false);
    act=(t,E)=>{
      const split=E(12.52,15.82),enter=E(16.19,19.52),fall=E(19.62,21.5);
      queen.pose?.(t);king.pose?.(t);shard.pose(t);
      dial.rotation.z=-5*E(4.6,8.61)+8*E(8.81,12.41);
      cut.visible=t>8.81&&t<12.62;
      cut.position.set(-1.01*E(8.81,10.45),1.18+.82*E(8.81,10.45)-1.22*E(10.49,12.6),.74);
      shard.a.visible=t>=12.52&&enter<1;
      const k=.97-.94*enter;
      shard.a.scale.setScalar(k);
      shard.a.position.set(-1.02+.91*split+1.01*enter,1.9+.43*split-.96*enter-1.9*k,.36+.5*sin(pi*enter));
      shard.a.rotation.y=.56+enter*.39;
      pulse.visible=t>=19.47;
      king.head.rotation.y=.42*E(19.52,20.86);
      queen.a.rotation.order="ZYX";queen.a.rotation.y=.53*(1-fall);queen.a.rotation.z=1.36*fall;
      queen.a.position.y=fall*(.11+.024*sin(t*4));
      queen.head.rotation.x=.37*split-.37*fall-.12*E(24,26);
      if(t<4.32)shot(-.16,2.11,2.21,-1.02,1.93,.16,39);
      else if(t<8.81)shot(0,1.43,4.69,0,1.38,0,42);
      else if(t<12.56)shot(-.31,1.51,3.04,-.59,1.52,.31,42);
      else if(t<17)shot(-.43,1.92,3.26,-.53,1.88,.18,42);
      else if(t<21.34)shot(.19,1.9,3.14,.66,1.66,.25,43);
      else shot.move(t,21.34,29,[-2.35,1.48,2.83,-2.48,.47,.18,43],[-2.84,.77,2.29,-2.81,.53,.21,40]);
    };
  }
  return {draw(t){
    for(const [w,r] of gears)w.rotation.z=t*r;
    act(t,(a,b)=>smooth((t-a)/(b-a)));
    renderer.render(set,camera);
  },dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}};
}

// His last order. One timebase for blade contact, the helmet's two bounces
// and the bell under the jaw. All poses are sampled, including slow frames.
function ashExecution(arena,ash,wake,catHead,shot,lamp){
  const coat=group(wake),effects=group(arena);
  for(const s of [-1,1])box(effects,basalt,s*4.56,4,0,.24,10,9);
  const flash=new T.PointLight(0xff4021,0,6);
  flash.position.set(0,3.8,1.56);effects.add(flash);
  const streaks=Array.from({length:11},(_,i)=>
    mesh(effects,gem,i<3?0xfff8d8:0xe37539,0,0,0,.16,.03,.044,false));
  effects.visible=coat.visible=false;
  tip(coat,0x431221,0,.73,-.04,.83,.88,.51);
  cyl(coat,hide,0,.83,0,.54,.16);
  mesh(coat,gem,brass,0,.82,.26,.16,.17,.047);
  const legs=[-1,1].map(s=>{
    const leg=group(coat,.16*s,.66,0);
    cyl(leg,ink,0,-.27,0,.22,.52);
    ball(leg,hide,0,-.54,.06,.24,.21,.38);
    return leg;
  });
  const arm=group(coat,-.31,1.14,0),grip=group(arm,0,0,.58);
  cyl(arm,stitched,0,0,.3,.187,.61).rotation.x=pi/2;
  ball(grip,hide,0,0,0,.225,.21,.238);
  ball(coat,stitched,.31,1.02,-.16,.22,.32,.49);
  cyl(grip,hide,0,0,-.04,.09,.56).rotation.x=pi/2;
  cyl(grip,brass,0,0,.2,.29,.056).rotation.x=pi/2;
  for(let i=0;i<8;i++){
    const z=.31+i*.207,y=.003*i*i;
    box(grip,steel,0,y,z,.114,.044,.22).rotation.x=-i*.029;
    box(grip,0xfff3cf,-.056,y,z,.029,.048,.22,false).rotation.x=-i*.029;
  }
  mesh(grip,gem,ivory,0,.19,1.96,.14,.05,.33).rotation.x=-.21;
  const stump=group(ash.torso,0,.87,0);
  stump.visible=false;
  cyl(stump,tendon,0,0,0,.55,.13);
  for(let i=0;i<5;i++)tip(stump,i===0?boneTone:0x971230,.14*sin(i*2),.086,.1*cos(i*2),.16,.27-.029*i,.12);
  const pool=ball(effects,0x750919,1.94,.019,1.67,1,.04,1);
  const spray=Array.from({length:67},(_,i)=>{
    const bone=i%9===0,a=i*2.4;
    const m=mesh(effects,gem,bone?boneTone:i%3?0x9a071b:0xe1221e,0,0,0);
    return {m,bone,delay:.007*i,vx:2.86*sin(a)+.77,vy:1.55+(i*19%29)*.179,vz:2.46*cos(a)+.9};
  });
  const E=(u,a,b)=>smooth((u-a)/(b-a));
  return t=>{
    const u=t-44.5,leap=E(u,-.76,-.07),land=E(u,.13,.89),air=leap-land;
    const crouch=E(u,-1.23,-.76)-leap+land-E(u,.89,1.46);
    coat.visible=effects.visible=true;
    wake.position.set(-1.28+4.39*E(u,-.42,.96),.05+1.97*air-.22*crouch,1.64-.42*air-.88*land);
    wake.rotation.y=2.57+.42*E(u,-1.61,-.87)-1.38*E(u,-.18,.34)+2.1*land;
    wake.rotation.x=.39*crouch;
    catHead.rotation.x=-.44+.48*leap+.23*land;
    legs[0].rotation.x=-.73*air;legs[1].rotation.x=1.04*air;
    arm.rotation.x=.85-.92*E(u,-1.28,-.48)+.56*land;
    arm.rotation.y=1.16-2.11*E(u,-.18,.18);
    grip.rotation.y=.35-.62*E(u,-.14,.21);
    flash.intensity=calmCamera?0:8*(1-E(abs(u),0,.19));
    streaks.forEach((m,i)=>{
      const v=u-i*.013,angle=4.5-3.57*E(v,-.18,.18);
      m.visible=v>-.16&&v<.17;
      m.position.set(-.37+2.35*sin(angle),3.29+.018*i,1.23+2.35*cos(angle));
      m.rotation.y=angle;m.scale.x=.41*(1-i/12);
    });
    const kneel=E(u,.23,1.15);
    ash.rig.a.position.y=-.79*kneel;
    ash.torso.rotation.x=.22+.93*kneel;
    for(const l of ash.rig.limbs){
      l.hip.rotation.x=-1.49*kneel;l.knee.rotation.x=1.49*kneel;
      l.shoulder.rotation.x=-.83-.34*kneel;
    }
    ash.head.rotation.x=.06;ash.head.rotation.y=-.31;
    giveOrder(ash.mask,t,.7*E(u,-1.52,-.72));
    stump.visible=u>=0;
    if(u>=0){
      // Preserve the actual helmet, articulated jaw and bell through the cut.
      if(ash.head.parent!==arena)arena.add(ash.head);
      ash.head.scale.copy(ash.rig.a.scale);
      const f=min(1,u/1.44),b=E(u,1.44,2.25);
      const rebound=(start,d,h)=>{const v=clamp((u-start)/d,0,1);return 4*h*v*(1-v)};
      ash.head.position.set(-.13+2.39*f-.12*b,3.514+4.71*f-7.40*f*f+
        rebound(1.44,.43,.32)+rebound(1.87,.24,.086),.38+1.27*f+.21*b);
      ash.head.rotation.set(.265+2*pi*f-.41*b,-.63+.93*f-.17*b,-.08-.48*f+.32*b);
      const bell=ash.mask.bell;
      bell.rotation.z=1.13*sin(21*u);
      if(u>=1.44){
        if(bell.parent!==arena)arena.add(bell);
        const v=clamp((u-1.44)/1.22,0,1);
        bell.scale.setScalar(2.07);
        bell.position.set(2.27-.07*v,.84+1.53*v-2.27*v*v,2.52+.56*v);
        bell.rotation.set(.4,0,-.7+5.42*v+.18*sin(22*u)*Math.exp(-5*max(0,u-2.66)));
      }
      ash.mask.jaw.rotation.x=.04+.37*Math.exp(-3*max(0,u-1.44));
    }
    pool.visible=u>1.44;pool.scale.set(2.42*E(u,1.44,3.6),.037,1.54*E(u,1.44,3.21));
    for(const {m,bone,delay,vx,vy,vz} of spray){
      const v=u-delay;
      m.visible=v>=0;
      if(!m.visible)continue;
      const y=3.22+vy*v-8.8*v*v,d=min(v,(vy+Math.sqrt(vy*vy+35.2*3.22))/17.6);
      m.position.set(-.08+d*vx,max(.033,y),.31+d*vz);
      m.rotation.z=-vx*d*3;
      m.scale.set(y<0?.21:.082,y<0?.032:bone?.16:.26,y<0?.29:.094);
    }
    if(u<-.77)shot(-.68,1.39,.31,-1.28,1.23,1.64,48);
    else if(u<.77)shot(-.94,2.59,6.66,-.13,2.2+1.02*leap,.47,45);
    else if(u<1.46)shot(2.62,1.26,6.34,1,1.98,.56,48);
    else{
      lamp.position.set(1.57,2.31,3.36);lamp.intensity=4.7;
      shot.move(t,45.96,48.33,[3.06,.56,5.51,1.67,.95,1.6,42],[2.48,.46,5.21,2.09,.63,1.89,39]);
    }
  };
}

// A fourth knock brings the memory back. The two thieves still have their
// original bodies here. Their own table is much lower than the host's.
function lastLifeStage(player,songbird){
  const set=new T.Scene(),shot=filmCamera(.98),port=group(set),room=group(set);
  set.background=new T.Color(0x15222e);
  set.fog=new T.FogExp2(0x132331,.102);
  const fire=new T.PointLight(0xffad59,6,8),moon=new T.DirectionalLight(0x92cafa,1.71);
  moon.position.set(-4,5,1);
  set.add(fire,moon,new T.HemisphereLight(0xffedd7,0x854438,1.27));
  const pier=group(port),water=group(port),walls=group(room);
  for(let i=-7;i<=7;i++){
    box(pier,boards,i*.47,-.12,-1.62,.45,.24,4.6);
    box(walls,oak,i*.47,-.13,0,.46,.25,6);
    box(walls,i%3?timber:boards,i*.47,1.58,-1.77,.45,3.26,.19);
  }
  for(const s of [-1,1]){
    cyl(pier,oak,s*2.35,.1,.38,.38,3.18);
    harborCord(pier,s*2.35,1.28,.38,s*3.71,5,-4);
    for(let i=0;i<5;i++)cyl(pier,hide,s*2.35,1+i*.054,.38,.058);
    for(let i=0;i<5;i++)cyl(pier,oak,s*(2.88+i*.63),1,-5-i,.37,8);
    box(walls,brass,s*1.52,1.08,-1.54,.12,2.38,.13);
    for(let i=0;i<3;i++){
      const x=s*(1.34+.23*i),h=1.12+.19*i;
      cyl(walls,ivory,x,h,-1.22,.11,.44);
      mesh(walls,gem,0xff9638,x,h+.32,-1.22,.097,.23,.102,false);
    }
  }
  box(water,0x173544,0,-.8,2,43,.23,34);
  for(let i=0;i<65;i++)box(water,i%2?0x536d78:0x27475a,4*sin(i*7),-.661+.012*sin(i),i*.19-3,1.01,.021,.12);
  batch(water);batch(walls);batch(pier);
  const {g:raft,bell,soul}=dockCoffin(port);
  const girl=player(port,"morrow","thief"),man=player(port,"thief");
  const pin=group(port),rings=[];
  mesh(pin,hoop,brass,0,0,0,.29,.29,.52);
  for(let i=-2;i<=2;i++)tip(pin,gold,i*.047,.06,.02,.048,.24-.06*abs(i),.046).rotation.z=-i*.19;
  mesh(pin,gem,0xe73929,0,-.04,.052,.095,.15,.07,false);
  for(let i=0;i<3;i++){
    const ring=mesh(port,hoop,0x94b6bf,0,-.64,1.08,1,1,.44,false);
    ring.rotation.x=pi/2;rings.push(ring);
  }
  const merchant=group(port);
  tip(merchant,0x263e39,0,.57,.17,.89,1.58,.65);
  ball(merchant,0x263e39,0,1.38,.14,.67,.91,.56);
  cyl(merchant,hide,0,1.15,.16,.757,.16,.65);
  for(const s of [-1,1])box(merchant,brass,s*.14,1.15,.51,.051,.17,.054);
  ball(merchant,hide,0,1.22,.39,.45,.11,.27);
  ball(merchant,stitched,0,1.97,.14,.53,.59,.56);
  cyl(merchant,ink,0,2.13,.14,.96,.08);
  cyl(merchant,ink,0,2.36,.14,.49,.43);
  batch(merchant);
  const purse=group(port,0,1.01,.58);
  ball(purse,hide,0,0,0,.39,.39,.34);
  cyl(purse,brass,0,.15,0,.17,.066);
  tip(purse,hide,0,.23,0,.25,.19,.25).rotation.x=pi;
  const hands=[-1,1].map(s=>{
    const hand=group(port);
    cyl(hand,s<0?0x510c14:0x343542,s*.245,0,0,.164,.49).rotation.z=pi/2;
    ball(hand,stitched,0,0,0,.19,.17,.19);
    return hand;
  });
  const wife=player(room,"morrow"),husband=player(room,"thief");
  const table=group(room,0,.98,.46),legs=[],cups=[];
  for(let i=-2;i<=2;i++)box(table,boards,0,0,i*.214,2.14,.095,.209);
  for(const s of [-1,1]){
    for(const z of [-.38,.38]){
      const leg=group(table,s*.88,-.039,z);
      box(leg,oak,0,-.5,0,.152,1,.15);
      legs.push({leg,short:s===1&&z>0});
    }
    const cup=group(table);
    cyl(cup,brass,0,.052,0,.19,.034);
    cyl(cup,steel,0,.147,0,.047,.18);
    cyl(cup,brass,0,.28,0,.31,.16,.15);
    cyl(cup,0x790d23,0,.362,0,.283,.009);
    cups.push({cup,s});
  }
  const saw=group(room);
  box(saw,steel,0,0,0,.81,.037,.13);
  box(saw,hide,-.56,0,0,.33,.079,.093);
  ball(saw,stitched,-.57,.026,0,.21,.17,.19);
  cyl(saw,0x510c14,-.83,.08,-.03,.16,.41).rotation.z=1.28;
  for(let i=0;i<13;i++)tip(saw,ivory,i*.06-.35,0,.081,.063,.071,.036).rotation.x=pi/2;
  batch(saw);
  const coin=group(room);
  cyl(coin,0xffbb39,0,0,0,.29,.055);
  mesh(coin,hoop,0xffce68,0,.024,0,.27,.27,.21,false).rotation.x=pi/2;
  mesh(coin,gem,brass,0,.029,0,.15,.017,.09);
  const {bird,wings,beak,winder,gears}=songbird(table);
  bird.position.set(0,.058,0);bird.scale.setScalar(1.13);
  function pose(a,x,y,z,yaw){a.a.position.set(x,y,z);a.a.rotation.y=yaw;}
  return {draw(t){
    const E=(a,b)=>smooth((t-a)/(b-a)),home=t>=26.8,meet=t>=16.7;
    port.visible=!home;room.visible=home;
    fire.position.set(-.42,home?1.93:2.33,home?1.02:2.79);
    fire.intensity=home?5.4:3.37;
    if(t>=37.4&&t<39.96){fire.position.set(1.5,.51,1.51);fire.intensity=1.55;}
    set.fog.density=home?.045:.102;
    moon.intensity=home?.47:1.71;
    raft.visible=t<8.64;raft.position.set(0,-.31+.048*sin(2*t),2.51);
    bell.rotation.z=.92*sin(5.1*t)*E(.84,1.29)*(1-E(2.66,4.27));
    soul.position.y=.76+.052*sin(4*t);water.position.x=.17*sin(t);
    girl.a.visible=t>=8.64;man.a.visible=purse.visible=meet;
    pose(girl,meet?-.65:0,0,meet?0:.21,meet?.63:.14);
    pose(man,.65,0,0,-.66);girl.wind(t-9.83);
    girl.head.rotation.x=.37-.35*E(19.21,20.52);
    girl.head.rotation.z=.17*E(23.23,24.51);
    man.head.rotation.x=.43-.51*E(19.83,20.94);
    const fall=E(13.13,15.28);
    pin.visible=t>=8.64&&t<15.28;
    pin.position.set(-.14+.14*fall,1.32-2*fall*fall,.56+.52*fall);
    pin.rotation.y=fall*pi*4;
    rings.forEach((g,i)=>{const u=E(15.27+i*.16,16.58+i*.21);g.visible=u>0&&u<1;g.scale.set(1.34*u,1.34*u,.35)});
    const take=E(21.54,23.41);
    purse.position.x=.42*take;
    merchant.visible=meet&&t<20.64;
    merchant.position.z=-2.21*E(19.51,20.64);
    for(const [i,g] of hands.entries()){
      const s=i?1:-1;
      g.visible=meet;
      g.position.set(s*(.19+(i?.42:.14)*take+.23*(1-E(16.74+i*.62,18.42+i*.24))),1.11+.046*sin(t*9)*E(18.86,19.1)*(1-E(19.78,20.1)),.53);
    }
    const low=(E(31,31.28)+E(31.87,32.15)+E(32.76,33.04)+E(33.65,33.98))/4;
    const shim=E(38.26,38.94),lean=E(40.43,44.82);
    table.position.y=.98-.56*low;
    table.rotation.z=-.048*(1-shim)+.054*sin(t*10)*low*(1-E(34,34.8));
    for(const {leg,short} of legs)leg.scale.y=table.position.y-.039-(short?.055:0);
    saw.visible=t>=30.85&&t<34.05;
    saw.position.set(.88+.21*sin(21*t),.166,.81+.127*((t-30.86)% .89));
    coin.visible=t>=37.41;coin.position.set(1.46-.58*shim,.029,.84);
    for(const {cup,s} of cups)cup.position.set(.56*s+.28*(E(30.88,33.64)-E(39.19,40.5)),0,.16);
    pose(wife,-.52+.22*lean,-.65*low,-.11,.48);
    pose(husband,.52-.22*lean,-.65*low,-.11,-.48);
    wife.wind(t-27);wife.head.rotation.z=-.14*lean;husband.head.rotation.z=.14*lean;
    wife.head.rotation.x=.38-.39*lean;husband.head.rotation.x=.32-.31*lean;
    winder.rotation.y=t*4;beak.rotation.z=-.33*sin(8*t);
    wings.forEach((g,i)=>g.rotation.x=(i?1:-1)*(.51+.39*sin(t*9)));
    for(const [g,r] of gears)g.rotation.z=r*t;
    if(t<4.17)shot(.62,1.31,3.91,0,.97,2.24,40);
    else if(t<8.64)shot.move(t,4.17,8.64,[2.2,2.53,6.21,0,.46,2.52,43],[1.04,1.07,4.38,.28,.34,2.87,41]);
    else if(t<12.78)shot(-.19,1.76,2.29,0,1.45,.31,38);
    else if(t<16.7)shot(.54,1.46-1.42*fall,1.89+.65*fall,0,1.27-1.91*fall,.6+.49*fall,39);
    else if(t<20.64)shot(.06,1.31,2.14,0,1.13,.53,39);
    else if(t<23.55)shot(0,1.57,3.26,0,1.41,.08,41);
    else if(t<26.8)shot(.14,1.71,1.71,-.65,1.6,.05,37);
    else if(t<30.85)shot.move(t,26.8,30.85,[.05,1.35,1.69,0,1.23,.46,36],[.21,1.74,2.99,0,1.39,.14,41]);
    else if(t<33.7)shot(1.34,.42,2.38,.67,.29,.86,39);
    else if(t<37.4)shot(.1,1.29,3.47,0,1.11-.48*low,.32,43);
    else if(t<39.96)shot(1.42,.24,1.91,1.12,.13,.86,39);
    else shot.move(t,39.96,47,[.11,1.39,3.36,0,.85,.23,42],[.04,1.12,2.01,0,.92,0,38]);
    renderer.render(set,camera);
  },dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}};
}

// The Crown Jewel. The brass apparatus and the living roots keep separate time.
function jewelStage(survivor,clockwork,songbird){
  const set=new T.Scene(),shot=filmCamera(1.02),gears=[],{wheel}=clockwork(gears);
  const hall=group(set),watch=group(set),dais=group(set),dial=group(set),road=group(set);
  set.fog=new T.FogExp2(0x140c19,.067);set.background=new T.Color(0x120b17);
  const torch=new T.PointLight(0xffaf63,5,8),sky=new T.PointLight(0x6eefff,9,10);
  const rim=new T.DirectionalLight(0xadc2ed,1.44);
  rim.position.set(-4,6,2);
  set.add(torch,sky,rim,new T.HemisphereLight(0xfde5cb,0x762031,1.17));
  sky.position.set(0,3,-.67);
  for(let i=-7;i<=7;i++){
    box(hall,shrineStone,i*.86,-.18,0,.849,.36,12);
    box(hall,nightstone,i*.86,3,-6,.849,7,.64);
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      cyl(hall,basalt,s*3.48,2.4,2-i*2.31,.88,6);
      cyl(hall,brass,s*3.48,.61,2-i*2.31,1.03,.22);
    }
    const a=group(watch,s*1.52,0,-.96),rig=blackKnightRig(a,s>0);
    a.rotation.y=-s*.51;rig.head.rotation.x=.44;
    for(const {arm} of rig.arms)arm.rotation.x=-.38;
    wheel(dais,2.53*s,2.58,-3.22,1.62,24,s*.77);
    wheel(dais,1.11*s,.91,-3.22,.63,10,-s*1.87);
  }
  const fallen=group(watch,0,.71,1.54),guard=blackKnightRig(fallen,true);
  fallen.rotation.x=-pi/2;
  guard.head.rotation.y=-.44;
  for(const {arm,s} of guard.arms)arm.rotation.z=s*.62;
  const tags=group(watch,1.27,.047,1.19);
  for(const s of [-1,1]){
    const tag=group(tags,s*.178,0,.24*s);
    tag.rotation.y=-s*.38;
    box(tag,brass,0,0,0,.33,.043,.62);
    mesh(tag,hoop,gold,0,.032,-.26,.136,.152,.27).rotation.x=pi/2;
    for(let j=0;j<7;j++)box(tag,ink,.024*sin(j),.024,-.1+.05*j,.14+.099*sin(j*3+s),.013,.018);
    mesh(tag,gem,s<0?0xaf1726:0x84ffdb,0,.036,.217,.092,.026,.067,false);
  }
  const stars=group(dais,0,2.43,-2.14),rotate=captiveSky(stars);
  const stand=group(dais);
  cyl(stand,nightstone,0,.53,0,.83,1.06);
  for(const y of [.14,.91,1.05])cyl(stand,brass,0,y,0,.97,.069);
  const jewel=group(dais);crownInstrument(jewel);jewel.scale.setScalar(.52);
  const {wake,catHead}=survivor(dais);
  wake.position.set(-1.06,.04,.48);wake.rotation.y=1.79;
  tip(wake,0x431221,0,.61,0,.86,1.17,.54);
  const hand=group(dais);
  ball(hand,stitched,0,0,0,.229,.161,.218);
  for(let i=0;i<4;i++)ball(hand,hide,.063,.029,i*.04-.062,.154,.117,.037);
  const arm=cyl(dais,stitched,0,0,0,.182,1),origin=new T.Vector3(-1,1.16,.47);
  const axis=new T.Vector3(),up=new T.Vector3(0,1,0);
  const souls=Array.from({length:26},(_,i)=>{
    const g=group(dais);
    mesh(g,gem,0x79ffdf,0,0,0,.19,.31,.16,false);
    for(let j=1;j<=3;j++)mesh(g,gem,0x68d3cd,.043*sin(i+j),-.115*j,0,.08/j,.13,.076/j,false);
    return g;
  });
  const reader=group(dial,0,1.47,.12);
  crownInstrument(reader);reader.scale.setScalar(.72);
  const needle=group(dial,0,1.47,.84);
  tip(needle,gold,0,.39,0,.078,.81,.062);
  ball(needle,0xbd2236,0,0,0,.13);
  const engineer=storyCast.make(dial,"engineer"),rebel=storyCast.make(dial,"rebel");
  const bird=songbird(dial);
  bird.bird.position.set(0,1.37,.32);bird.bird.scale.setScalar(1.55);
  const beats=[],path=group(road);
  for(const s of [-1,1]){
    let prev=[0,0,4];
    for(let i=0;i<22;i++){
      const point=[s*(.47+.086*i+.16*sin(i*1.73)),.09+max(0,i-16)*.69,4-min(i,16)*.54];
      sinew(path,surfaceMaterial(0x741422),prev,point,.25);
      beats.push({i,m:mesh(road,gem,0xf13822,...point,.19,.15,.25,false)});
      prev=point;
    }
    for(let j=0;j<6;j++)tip(path,ivory,s*(.29+j*.41),3.7,-4.47,.41,.97+.67*sin(j*2),.36).rotation.z=pi;
  }
  box(path,ink,0,1.82,-4.89,4.74,4.21,.26);
  muzzle(path,iris,tendon,0,3.98,-4.18,1.37,1.53,.61);
  const shard=storyCast.make(road,"fragment");
  shard.a.position.set(0,.22,-4.02);
  batch(hall);batch(path);batch(tags);batch(stand);
  return {draw(t){
    const E=(a,b)=>smooth((t-a)/(b-a)),pull=E(12.46,13.89),off=E(13.19,14.18);
    watch.visible=t<8.3;dais.visible=t>=8.3&&t<20.56;
    dial.visible=t>=20.56&&t<31.76;road.visible=t>=31.76;
    sky.intensity=9*(1-off);
    torch.position.set(-.51,2.42,2.37);
    torch.intensity=road.visible?2.45:5.81;
    if(dais.visible){
      rotate(t,13.18);
      for(const [w,r] of gears)w.rotation.z=r*(min(t,16.87)+1.58*(1-Math.exp(-max(0,t-16.87)/1.58)));
      jewel.position.set(-.53*pull,1.68+.37*sin(pi*pull)-.23*pull,.42*pull);
      jewel.rotation.y=(t-10)*.34+.16;
      catHead.rotation.x=-.27+.54*pull;
      const reach=E(10.47,12.41);
      hand.position.set(-.82+.76*reach-.53*pull,1.01+.19*reach+.37*sin(pi*pull)-.23*pull,.45-.42*reach+.42*pull);
      axis.subVectors(hand.position,origin);
      arm.position.copy(hand.position).lerp(origin,.5);
      arm.scale.y=axis.length();arm.quaternion.setFromUnitVectors(up,axis.normalize());
      souls.forEach((g,i)=>{
        const u=(t-16.8-.075*i)/2.07;
        g.visible=u>=0&&u<1;
        g.position.set((i%2?1:-1)*(1.31-1.25*u)+.33*sin(i+6*u),1.41+u*3.64+.46*cos(i),-3.02+6.78*u);
        g.rotation.z=.51*sin(i+6*u);
      });
    }
    if(dial.visible){
      const lost=t>=27.73;
      reader.rotation.y=2*pi*E(20.8,24)+.84*(1-E(20.9,22.17));
      reader.position.z=t>=24.07?-.67:.12;
      needle.visible=t<24.07||lost;
      needle.position.y=lost?.96:1.47;
      needle.scale.setScalar(lost?.72:1);
      needle.rotation.z=lost?.54*sin(31*t):5.51*E(20.93,24.07)-2.51*E(25.71,26);
      engineer.a.visible=t>=24.07&&t<25.81;
      rebel.a.visible=t>=25.81&&!lost;
      for(const actor of [engineer,rebel])if(actor.a.visible){
        actor.a.position.set(0,-.04,.55);actor.pose?.(t);
      }
      bird.bird.visible=lost;
      bird.winder.rotation.y=t*4;
      bird.wings.forEach((g,i)=>g.rotation.x=(i?1:-1)*.47*E(27.84,28.28));
      needle.position.z=lost?.49:.84;
    }
    if(road.visible){
      const u=t-31.76;
      for(const {i,m} of beats)m.scale.setScalar(.1+.31*max(0,cos(4.5*u-.49*i))**4);
      shard.a.visible=t>35.67&&t<39.46;
      shard.pose(t);
      torch.position.set(0,1.7,2.91-6.02*E(31.76,36.16));torch.intensity=3.54+.77*sin(5*t);
    }
    if(t<4.4)shot.move(t,0,4.4,[1.26,2.16,4.26,0,1.07,0,47],[.42,1.51,2.68,0,.64,.04,45]);
    else if(t<8.3)shot(1.47,1.45,1.66,1.27,0,1.19,47);
    else if(t<13)shot.move(t,8.3,13,[1.46,2.05,3.93,-.33,1.53,0,39],[.57,1.79,2.41,-.29,1.55,0,39]);
    else if(t<16.75)shot(0,2.1,5.17,0,2.14,-1.45,46);
    else if(t<20.56)shot(.21,2.67,1.61,0,2.72,-2.56,54);
    else if(t<24.07)shot(.18,1.61,2.56,0,1.47,.18,39);
    else if(t<27.73)shot(.08,1.67,1.89,0,1.46,.53,43);
    else if(t<31.76)shot(.21,1.61,2.59,0,1.39,.14,41);
    else if(t<35.67)shot.move(t,31.76,35.67,[.15,.42,5.22,0,.13,2.44,49],[.19,.57,.53,0,.21,-2.59,51]);
    else if(t<39.46)shot(.47,1.91,-1.71,0,1.89,-4.04,41);
    else shot.move(t,39.46,43,[0,1.38,.47,0,1.94,-4.36,51],[0,1.33,3.21,0,2.17,-4.41,47]);
    renderer.render(set,camera);
  },dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}};
}

// An isolated instance of the maze's King. The close-ups use the same bones
// and skin as the distant figure, without the gameplay camera's second view.
function majestyStage(survivor){
  courtMaterials();
  const set=new T.Scene(),king={},shot=filmCamera(.98);
  set.background=new T.Color(0x110a16);set.fog=new T.FogExp2(0x140917,.047);
  const fire=new T.PointLight(0xff973d,4,6),side=new T.DirectionalLight(0xc9d1ff,1.38);
  side.position.set(-5,7,3);
  set.add(fire,side,new T.HemisphereLight(0xffebcc,0x69223a,1.07));
  enthrone(king,set);
  king.throne.position.set(0,9.2,0);king.throne.scale.setScalar(.1);
  const organs=throneAnatomy(king);
  const floor=group(set),office=group(set),gate=group(set);
  for(let i=-8;i<=8;i++)box(floor,basalt,i*.82,-.15,10,.812,.29,10);
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const post=group(floor,s*(i%2?4.7:5.16),0,7+i*1.28);
      cyl(post,nightstone,0,1.63,0,.42,3.26);
      tip(post,ivory,0,3.45,0,.37,.74,.36);
      mesh(post,gem,0xff6824,0,2.3,.22,.11,.44,.12,false);
    }
    const rail=group(gate,s*1.73,0,0);
    box(rail,basalt,0,1.54,0,.54,3.08,.72);
    for(let j=0;j<5;j++)box(rail,brass,0,.14+j*.71,0,.62,.11,.85);
  }
  batch(floor);
  gate.position.set(-1.6,0,9.36);
  box(gate,steel,0,3.11,0,4,.32,.6);
  const teeth=group(gate);
  for(let i=-4;i<=4;i++){
    cyl(teeth,steel,i*.33,1.95,0,.16,3.32);
    tip(teeth,ivory,i*.33,.28,0,.288,.64,.28).rotation.z=pi;
  }
  box(teeth,brass,0,.79,0,3,.17,.22);batch(teeth);
  const {wake,catHead}=survivor(set);
  tip(wake,0x511123,0,.62,0,.84,1.19,.56);
  wake.scale.setScalar(.52);wake.rotation.y=pi+.19;
  // A single digit can twitch independently of the rest of the hand.
  const finger=king.finger;
  effigy(finger,hoop,regalia[1],-.08,-3,1,2.38,2.38,2.7).rotation.x=1.25;

  office.position.set(3.21,0,6.45);
  const clerk=group(office,0,0,-.48),desk=group(office);
  tip(clerk,0x522036,0,.68,0,.86,1.52,.68);
  for(let j=0;j<5;j++)cyl(clerk,ivory,0,1.21+j*.032,0,.53+j*.061,.038);
  const skull=boneHead(clerk,0,1.61,.062,1.24);
  mesh(skull,hoop,brass,-.107,.046,.262,.245,.245,.47);
  for(let i=0;i<4;i++)mesh(skull,hoop,gold,-.23,-.047*i,.22,.052,.09,.16).rotation.y=(i%2)*1.17;
  cyl(skull,ink,0,.29,-.06,.87,.073);
  tip(skull,0x49132a,0,.53,-.06,.59,.63,.54).rotation.z=.28;
  box(desk,oak,0,.48,0,2.13,.96,.72);
  for(let i=-2;i<=2;i++)box(desk,boards,i*.47,.982,0,.46,.085,.94);
  for(const s of [-1,1]){
    box(desk,0x630919,s*.269,1.04,0,.57,.047,.69);
    box(desk,ivory,s*.264,1.103,.01,.51,.092,.62).rotation.z=-s*.069;
    cyl(desk,brass,s*.88,1.08,-.24,.19,.15);
    cyl(desk,ivory,s*.88,1.27,-.24,.107,.36);
    mesh(desk,gem,0xffac43,s*.88,1.56,-.24,.094,.222,.103,false);
  }
  for(let j=0;j<10;j++)box(desk,ink,-.246,1.168,.24-.053*j,.31+.057*sin(j),.012,.013);
  batch(desk);
  const pen=group(office),marks=[];
  cyl(pen,brass,0,.31,0,.027,.63);
  mesh(pen,gem,0xa03c2c,0,.68,0,.14,.58,.057);
  ball(pen,hide,0,.24,0,.146,.15,.13);
  for(let j=0;j<4;j++)cyl(pen,boneTone,0,.18+.037*j,.051,.035,.16).rotation.z=pi/2;
  for(let j=0;j<4;j++)marks.push(box(office,0x6d0e0a,.24,1.17,-.16+.066*j,.29,.012,.02));
  return {draw(t){
    const E=(a,b)=>smooth((t-a)/(b-a)),spasm=E(24.4,24.58)-E(24.65,25.25);
    const writing=E(26.1,28.96),drop=E(28.96,29.35);
    wake.visible=t<8.48 || t>=42.84;
    wake.position.set(t<8.48?2.36:0,.02,t<8.48?9.11-1.12*E(0,3.8):11.73);
    catHead.rotation.x=-.69;
    gate.visible=t>=28.88&&t<32.88;
    teeth.position.y=2.78*(1-drop);
    office.visible=t>=12.91&&t<35.99;
    fire.position.set(3.29,1.92,7.65);
    if(gate.visible)fire.position.set(-1.71,2.38,11);
    if(t<8.48)fire.position.set(2.94,1.46,8.28);
    skull.rotation.x=.24-.62*E(17,19)+.76*E(25.31,26.36)-.56*E(32.83,33.84);
    skull.rotation.y=-.25+.17*sin(2*t);
    pen.position.set(.103+.29*((writing*4)%1),1.179+.052*abs(sin(t*16)),.066*Math.floor(writing*3.999)-.16);
    pen.rotation.z=-.49+.12*sin(12*t);pen.rotation.x=-.38;
    marks.forEach((g,i)=>{const u=clamp(writing*4-i,0,1);g.visible=u>0;g.scale.x=.29*u;g.position.x=.103+.145*u});
    king.neck.rotation.set(-.081+.026*sin(t*.71),-.123+.04*sin(t*.43),-.093);
    king.jaw.rotation.x=.067+.053*sin(t*2.56)+.19*E(10.1,11.31);
    king.hands[1].rotation.x=-.14*spasm;
    finger.rotation.x=-.74*spasm;
    organs(t,[t-8.51,t-10,t-35.84]);
    if(t<4.42)shot.move(t,0,4.42,[2.08,.51,10.96,2.72,.92,6.42,39],[2.31,.47,9.56,2.77,.91,6.14,41]);
    else if(t<8.48)shot.move(t,4.42,8.48,[.27,.51,16.3,0,5.63,1.41,47],[.19,1.1,14.61,0,6.51,.91,48]);
    else if(t<12.91)shot.move(t,8.48,12.91,[-1.41,7.21,5.28,0,9.19,0,41],[-.89,8.37,3.77,0,8.86,.51,39]);
    else if(t<16.93)shot.move(t,12.91,16.93,[3.07,1.03,13,3.21,3.23,5.08,44],[3.3,1.27,11.71,3.21,2.96,5,45]);
    else if(t<23.96)shot(2.91,1.51,7.97,3.21,1.53,6.01,39);
    else if(t<26.05)shot(4.21,5.41,6.7,3.33,5.86,3.76,43);
    else if(t<28.88)shot(3.57,2.29,7.37,3.28,1.16,6.45,39);
    else if(t<32.88)shot(-1.21,1.13,13.67,-1.62,1.41,9.42,49);
    else if(t<35.99)shot(3.75,1.42,7.59,3.21,1.56,6.06,36);
    else if(t<39.44)shot(.31,6.26,4.31,.63,6.18,1.51,32);
    else if(t<42.84)shot.move(t,39.44,42.84,[-.28,5.34,7.81,0,6.7,1.07,39],[.57,6.58,8.76,0,7.63,1.06,44]);
    else shot(.26,.65,16.04,0,5.39,1.78,49);
    renderer.render(set,camera);
  },dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}};
}
