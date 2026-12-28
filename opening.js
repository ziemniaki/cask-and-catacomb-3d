"use strict";

// The Wall. One short reel, staged in world units. The actors, scenery and
// camera belong only to the reel. The waiting Tavern never advances a tick.
const prologue = (() => {
  const length=56, seenKey="cask-wall-seen";
  let visitedBelfry=false;
  let reel=null, bed=null;
  const lines=[
    [1,4.7,"Morrow made this bird for our wedding."],
    [5.35,9.65,"We stole the gold together."],
    [10.45,14.4,"A gentleman hired us to open his cellar."],
    [15,18.3,"He paid us in Amontillado."],
    [21.15,25.6,"When I woke, the chains were already cold."],
    [26,29.4,"“Have a pleasant evening.”"],
    [30.5,34.3,"Three taps meant “Are you there?”"],
    [34.85,37.45,"One meant “Always.”"],
    [38.5,41.55,"On the third night, I stopped scratching."],
    [43.45,46.6,"Something scratched back."],
    [48.1,51.25,"They could only bring one of us back."],
  ];
  const ease=(t,a,b)=>smooth((t-a)/(b-a));
  function clockwork(gears){
    const ring=(g,c,x,y,z,d)=>mesh(g,hoop,c,x,y,z,d);
    const stud=(g,x,y,z,d)=>mesh(g,gem,brass,x,y,z,d);
    function spindle(g,c,x,y,z,w,h,d){
      const o=cyl(g,c,x,y,z,w,h,d);o.rotation.x=pi/2;return o;
    }
    function wheel(g,x,y,z,r,teeth,rate){
      const o=group(g,x,y,z);
      ring(o,brass,0,0,0,r*1.84);ring(o,steel,0,0,0,r*1.51);
      spindle(o,brass,0,0,.01,r*.44,r*.32,r*.44);
      stud(o,0,0,r*.17,r*.23);
      for(let i=0;i<teeth;i++){
        const a=i*2*pi/teeth;
        box(o,i%2?brass:gold,r*sin(a),r*cos(a),0,2.8*r/teeth,.24*r,.22*r).rotation.z=-a;
        if(i%3===0)box(o,brass,.46*r*sin(a),.46*r*cos(a),0,.1*r,.87*r,.085*r).rotation.z=-a;
      }
      batch(o); gears.push([o,rate]);return o;
    }
    return {ring,stud,spindle,wheel};
  }
  function songbird(hall,gears=[]){
    const {wheel,ring}=clockwork(gears);
    // A brass songbird with two independent escapements and folding pinions.
    const bird=group(hall,0,1.02,.16), body=group(bird,0,.17,0), beak=group(body,.108,.073,0);
    for(const s of [-1,1]){
      cyl(bird,brass,0,.067,s*.049,.017,.14).rotation.z=.15;
      box(bird,steel,.02,.01,s*.049,.117,.017,.021);
    }
    ball(body,brass,-.017,0,0,.284,.21,.159);
    ball(beak,gold,.013,.022,0,.153,.142,.133);
    tip(beak,ivory,.123,.007,0,.054,.107,.041).rotation.z=-pi/2;
    const wings=[];
    for(const s of [-1,1]){
      const wing=group(body,.042,.029,s*.073);wings.push(wing);
      for(let i=0;i<6;i++)mesh(wing,gem,i%2?steel:brass,-.093-i*.006,-.047+i*.013,s*i*.018,
        .235+i*.02,.066,.032).rotation.z=.24-i*.105;
      ball(beak,ink,.05,.033,s*.057,.039);
      ball(beak,0xffab29,.057,.036,s*.073,.017,.017,.014,false);
      mesh(body,gem,brass,-.19,.024,s*.027,.226,.059,.046).rotation.z=-.31;
      batch(wing);
    }
    wheel(body,-.024,-.017,.1,.066,15,2.6);
    const winder=group(body,-.074,.095,0);
    cyl(winder,steel,0,.045,0,.015,.1);
    for(const s of [-1,1])ring(winder,gold,s*.022,.095,0,.045);
    return {bird,body,beak,wings,winder,gears};
  }
    function player(g,kind){
      const {ring,stud}=clockwork([]);
      const a=group(g), torso=group(a,0,1.04,0), head=group(torso,0,.56,.05);
      const m=kind==="morrow", host=kind==="host", cloak=m?0x510c14:0x343542;
      ball(torso,cloak,0,.128,0,.63,.77,.41);
      ball(torso,cloak,0,.332,0,.79,.34,.45);
      tip(torso,cloak,0,-.335,-.068,.92,1.6,.59);
      cyl(torso,m?brass:hide,0,.389,.036,.51,.144,.48);
      for(const s of [-1,1]){
        ball(torso,cloak,s*.28,.195,.024,.241,.412,.267).rotation.z=s*.31;
        box(torso,brass,s*.132,.22,.191,.035,.444,.033).rotation.z=-s*.63;
        mesh(torso,gem,steel,s*.33,.3,.06,.254,.123,.423);
      }
      stud(torso,0,.129,.232,.124);
      const mask=group(head);
      ball(mask,cloak,0,.07,-.055,.563,.641,.519);
      if(m)for(let i=-4;i<=4;i++){
        const s=i*.31;
        ball(mask,hide,.231*sin(s),-.097,-.218*cos(s),.131,.641,.156);
        stud(mask,.239*sin(s),-.288,-.224*cos(s),.059);
      }
      ball(mask,ink,0,.045,.089,.445,.507,.315);
      if(host){
        muzzle(mask,skullTone,boneTone,0,.04,.148,.39,.488,.33);
        for(let i=-3;i<=3;i++){
          tip(mask,brass,i*.072,.373,.196-.013*i*i,.068,.36-.041*abs(i)).rotation.z=-i*.16;
          stud(mask,i*.072,.554-.021*abs(i),.196-.013*i*i,.045);
        }
      }else{
        // A gilt beak and long split feathers for Morrow, soot-black veil for him.
        const metal=m?0xe5cc92:steel;
        for(const s of [-1,1]){
          mesh(mask,gem,metal,s*.108,.115,.218,.323,.187,.134).rotation.z=s*.26;
          ball(mask,ink,s*.091,.094,.267,.119,.052,.025).rotation.z=s*.23;
          ball(mask,0xffcd86,s*.085,.091,.279,.024,.014,.014,false);
          ring(mask,brass,s*.215,-.04,.094,m?.116:.069);
          if(m){
            for(let i=0;i<5;i++)mesh(mask,gem,i%2?brass:ivory,s*(.173+i*.022),.163+i*.027,.187-i*.014,
              .069,.186+i*.03,.049).rotation.z=-s*(.55+i*.116);
            mesh(mask,gem,brass,s*.212,-.134,.094,.036,.088,.036);
          }
        }
        mesh(mask,gem,m?gold:ink,0,-.019,.244,m?.154:.349,m?.323:.28,m?.297:.092).rotation.x=m?-.52:0;
        stud(mask,0,.173,.257,.065);
      }
      batch(mask);
      return {a,torso,head};
    }
  function stage(){
    const set=new T.Scene();
    set.background=new T.Color(0x08070b);
    set.fog=new T.FogExp2(0x140e15,.135);
    const fill=new T.HemisphereLight(0xffdfca,0x552f42,.48),
      key=new T.PointLight(0xffa45b,9,8), back=new T.DirectionalLight(0x88bbff,2.7),
      flame=new T.PointLight(0xff6627,6,6);
    back.position.set(-2,3,-4); set.add(fill,key,back,flame);
    const hall=group(set), furniture=group(hall), prisonCell=group(set), walls=group(prisonCell);
    const sparks=group(set), fixtures=[], gears=[], soot=[];
    const {ring,stud,spindle,wheel}=clockwork(gears);
    function taper(g,x,y,z,h){
      cyl(g,ivory,x,y+h/2,z,.085,h);
      cyl(g,ink,x,y+h,z,.012,.075);
      const f=group(g,x,y+h+.035,z);
      tip(f,0xff9832,0,.065,0,.078,.2,.08,false);
      ball(f,0xfff6b2,0,.026,.008,.072,.118,.074,false);fixtures.push(f);
    }
    function goblet(g,x,y,z){
      const cup=group(g,x,y,z);
      cyl(cup,brass,0,.012,0,.22,.025);cyl(cup,steel,0,.095,0,.038,.16);
      ball(cup,brass,0,.113,0,.093);ball(cup,steel,0,.247,0,.302,.23,.302);
      cyl(cup,brass,0,.31,0,.288,.107);
      cyl(cup,0x59020a,0,.365,0,.269,.008);
      for(let i=0;i<10;i++)stud(cup,.142*sin(i*pi/5),.312,.142*cos(i*pi/5),.043);
      batch(cup);return cup;
    }
    const {bird,body,beak,wings,winder}=songbird(hall,gears);
    // The cellar, built in depth so the closer arches wipe across the lens.
    for(let i=-5;i<=5;i++){
      box(furniture,oak,i*.82,-.06,-2,.812,.12,12);
      for(let j=0;j<10;j++)box(furniture,0x373439,i*.84+(j%2)*.42,j*.51+.22,-5.7,.83,.5,.5);
    }
    for(const s of [-1,1]){
      for(let i=0;i<4;i++){
        const x=s*(2.3+i*.55);
        cask(furniture,x,-1.47-i*.76);
        for(let j=0;j<4;j++)taper(hall,x+s*.12*j,1.19,-1.44-i*.76,.13+.37*abs(sin(i+j)));
      }
      box(furniture,glass,s*1.68,2.3,-5.39,1.82,4,.09);
      prop("banner_patternA_red",s*2.85,3.8,-3.15,1.6,0,furniture);
    }
    arch(furniture,0,0,-2.61,1.65,2.4);
    arch(furniture,0,0,-5,1.22,2.78);
    box(furniture,oak,0,.91,.2,3.92,.17,1.32);
    for(let i=-6;i<=6;i++)box(furniture,boards,i*.3,1,.2,.296,.04,1.31);
    box(furniture,carpet,0,1.021,.18,1.43,.018,1.3);
    for(let i=0;i<14;i++){
      const x=1.32+sin(i*1.88)*.405;
      taper(hall,i%2?x:-x,1.02,-.31+.077*(i%9),.19+.44*abs(sin(i*22.6)));
    }
    for(let i=0;i<19;i++)cyl(furniture,brass,.58*cos(41*i),1.04+.002*i,.21+.35*sin(i),.084,.014);
    batch(furniture);
    // The invitation. Counter-rotating teeth retract the two bolts.
    const lock=group(set), plate=group(lock), bolts=[];
    for(let i=-6;i<=6;i++)box(plate,boards,i*.47,1.8,-.25,.463,4,.29);
    for(const s of [-1,1]){
      box(plate,steel,0,1.8+s*.84,-.07,6,.12,.08);
      for(let i=-5;i<=5;i++)stud(plate,i*.48,1.8+s*.84,0,.114);
      const bolt=group(lock,s*.72,1.8,0); bolts.push(bolt);
      box(bolt,steel,s*.86,0,0,1.83,.21,.15);
      for(let i=0;i<4;i++)box(bolt,brass,s*(.22+i*.23),0,0,.04,.235,.18);
      wheel(lock,s*1.08,1.8,.13,.355,21,-1.8);
      batch(bolt);
    }
    spindle(plate,dial,0,1.8,0,1.55,.19,1.55);
    wheel(lock,0,1.8,.18,.684,36,.94);
    spindle(plate,brass,0,1.8,.33,.417,.14,.417);
    spindle(plate,ink,0,1.842,.41,.109,.04,.109);
    tip(plate,ink,0,1.772,.419,.107,.174,.057);
    batch(plate);
    // Three ceremonial masks. Only the two thieves wear the little ear rings.
    const dance=group(set,0,0,-.65), thief=player(dance,"thief"), morrow=player(dance,"morrow"),
      host=player(set,"host"), left=goblet(hall,-.285,1.03,.22), right=goblet(hall,.285,1.03,.22);
    const wine=ball(hall,0x670409,0,1.044,.22,1,.006,1);
    for(const s of [-1,1]){
      const arm=group(dance,s*.32,1.22,.215);
      cyl(arm,s<0?stitched:hide,0,0,0,.129,.68).rotation.z=s*1.32;
      ball(arm,stitched,-s*.31,.071,0,.119,.14,.111);
      cyl(arm,brass,-s*.225,.055,0,.15,.046).rotation.z=s*1.32;
    }
    // The niche, seen from inside. One brick-sized slit frames the host.
    const hatch=group(set), brickwork=group(hatch), plug=group(hatch), loose=[];
    for(let i=-5;i<=5;i++)for(let j=0;j<10;j++){
      const x=(i+(j%2)*.5)*.913, y=.203+j*.4;
      box(walls,j%3?0x373439:0x514c4c,x,y,-.99,.9,.387,.58);
      if(!i && j===4)continue;
      if(abs(x)<1.02 && abs(j-4)<=1){
        const o=group(hatch,x,y,0);
        box(o,0x514c4c,0,0,0,.91,.399,.39);
        loose.push({o,x,y});
      }else box(brickwork,0x373439,x,y,0,.91,.399,.394);
    }
    box(walls,0x686668,0,-.099,0,10,.2,9);
    for(const s of [-1,1]){
      box(walls,0x514c4c,s*1.41,1.3,0,.32,3,2.4);
      ring(walls,steel,s*.81,1.94,-.66,.27);
      for(let i=0;i<18;i++){
        const a=i/17;
        const link=ring(walls,steel,s*(.81-a*.07),1.85-a*1.26,-.59+.87*a,.11);
        link.rotation.x=-.58; link.rotation.y=i%2?1.13:0;
      }
    }
    batch(walls);batch(brickwork);
    box(plug,0x514c4c,0,0,0,.915,.407,.4);
    loose.push({o:plug,x:0,y:1.81});
    // Her hand falls away from the masonry. His answers from the other side.
    function gauntlet(s){
      const o=group(hatch,s*.17,1.54,.279);
      const hand=group(o);hand.rotation.z=-s*.32;
      cyl(hand,s<0?hide:stitched,0,-.588,0,.15,1.036,.141);
      cyl(hand,brass,0,-.101,0,.155,.05,.139);
      ball(hand,s<0?hide:steel,0,0,0,.15,.198,.087);
      for(let i=0;i<4;i++){
        const l=.098-.014*abs(i-1);
        cyl(hand,s<0?hide:steel,(i-1.5)*.033,.099,0,.03,l,.037).rotation.z=(1.5-i)*.062;
        tip(hand,steel,(i-1.5)*.036,.1+l*.61,-.009,.028,.056).rotation.x=-.32;
      }
      ball(hand,stitched,-s*.079,.026,-.008,.052,.11,.056).rotation.z=s*.48;
      if(s<0)ring(hand,brass,0,-.004,.044,.052);
      batch(hand);return o;
    }
    const hands=[gauntlet(-1),gauntlet(1)];
    const scars=group(hatch);
    for(let i=0;i<4;i++)box(scars,0x510c14,.112+i*.037,-.22,.202,.012,.44,.009).rotation.z=.085;
    batch(scars);scars.position.y=1.779;
    const monks=group(hatch), brethren=[];
    for(let s of [-1,1]){
      const monk=group(monks,s*.505,0,-.9);
      tip(monk,0x254942,0,.87,0,1.04,1.84,.85);
      ball(monk,0x425e59,0,1.74,0,.76,.89,.67);
      ball(monk,ink,0,1.74,.301,.48,.63,.156,false);
      for(let i of [-1,1])cyl(monk,stitched,i*.221,1.08,.226,.194,.61).rotation.z=-i*.61;
      cyl(monk,brass,0,.87,0,.755,.073,.64);
      for(const side of [-1,1]){
        for(let i=0;i<6;i++)ring(monk,brass,side*(.04+i*.028),1.26+i*.048,.351,.059);
        ball(monk,0x32564b,side*.291,1.13,.159,.24,.46,.39).rotation.z=-side*.43;
        for(let i=0;i<8;i++){
          const a=i*pi/8;
          ball(monk,0x254942,.265*side*sin(a),1.732+.333*cos(a),.28,.116,.148,.135);
        }
      }
      stud(monk,0,1.24,.37,.14);
      mesh(monk,gem,0xffcb76,0,1.24,.412,.062,.105,.074,false);
      batch(monk);brethren.push(monk);
    }
    const chapel=group(monks);
    arch(chapel,0,0,-3.86,1.52,2.4);
    box(chapel,glass,0,1.87,-4.29,3.8,4.2,.06);
    for(let i=-6;i<=6;i++)cyl(chapel,steel,.31*i,1.87,-4.17,.064,4.2);
    batch(chapel);
    const lantern=group(monks);
    for(const s of [-1,1]){
      cyl(lantern,brass,0,s*.153,0,.24,.046);
      cyl(lantern,steel,s*.096,0,0,.018,.34);
    }
    ball(lantern,0xffcb73,0,0,0,.149,.283,.148,false);
    ring(lantern,brass,0,.24,0,.14);
    batch(lantern);
    const wake=group(set), catHead=group(wake,0,1.5,0), eyes=[];
    muzzle(catHead,veilFace,stitched,0,0,0,.465,.505,.487);
    for(const s of [-1,1]){
      const a=group(catHead,s*.138,.189,-.03);
      a.rotation.z=-s*(s>0?.48:.23);
      tip(a,stitched,0,.072,0,.194,s>0?.26:.34,.16);
      tip(a,hide,0,.067,.039,.127,.212,.088);
      const eye=mesh(catHead,gem,0xffd26a,s*.123,.117,.208,.075,.05,.014,false);
      eye.rotation.z=s*.26;
      eyes.push(eye);
    }
    ring(catHead,gold,.225,.228,-.037,.091);
    cyl(wake,0x781223,0,1.247,0,.461,.14,.461);
    ball(wake,stitched,0,1.024,-.015,.798,.43,.472);
    for(let i=0;i<66;i++){
      const o=mesh(sparks,gem,i%3?0xbc7544:0xf5c898,0,0,0,.003+i%5*.0016,.009,.004,false);
      soot.push(o);
    }
    // Candle bases and the dust are static meshes or single instance buffers.
    const dust=new T.InstancedMesh(gem,surfaceMaterial(0xe4ab69,false),soot.length);
    sparks.clear();sparks.add(dust);dust.frustumCulled=false;
    const aim=new T.Vector3();
    function draw(t){
      const narrow=camera.aspect<1.2;
      function shot(x,y,z,tx,ty,tz,fov){
        camera.fov=2*Math.atan(Math.tan(fov*pi/360)*max(1,1.18/camera.aspect))*180/pi;
        camera.updateProjectionMatrix();camera.position.set(x,y,z);
        aim.set(tx,ty,tz);camera.lookAt(aim);
        originLight.value.copy(aim);
      }
      const kiss=ease(t,6.6,9.3), fall=ease(t,22,25.9);
      hall.visible=t<10 || t>=14.5&&t<21;
      lock.visible=t>=10&&t<14.5;
      prisonCell.visible=t>=21&&t<26 || t>=48;
      hatch.visible=t>=26&&t<48;
      bird.visible=t<5.1;
      dance.visible=t>=5.1&&t<10 || t>=21&&t<26;
      host.a.visible=t>=14.5&&t<18.6 || t>=26&&t<30;
      left.visible=right.visible=wine.visible=t>=14.5;
      wake.visible=t>=48;
      monks.visible=t>=42;
      sparks.visible=t<29.8 || t>42;
      const warm=t<21;
      key.color.setHex(warm?0xffb565:0xf5804a);
      const flicker=1+.06*sin(21*t)+.042*sin(37*t);
      key.intensity=(warm?6.26:3.98)*flicker;
      key.position.set(-.71,2.1,.79);
      back.intensity=warm?3.7:2.35;
      fill.intensity=warm?.78:.48;
      flame.position.set(1.3,1.64,.12);flame.intensity=warm?3.7*flicker:0;
      for(let i=0;i<soot.length;i++){
        const o=soot[i];
        o.position.set(1.86*cos(9.61*i)+.11*sin(t*.71+i),.63+(i*.482+t*.066)%2.06,1.34*sin(i*25.4)+.26);
        o.rotation.z=t+i;o.updateMatrix();dust.setMatrixAt(i,o.matrix);
      }
      dust.instanceMatrix.needsUpdate=true;
      fixtures.forEach((f,i)=>{f.scale.y=flicker+.19*cos(i+t*17);f.rotation.z=.174*sin(t*9+i);});
      for(const [o,r] of gears)o.rotation.z=r*(r>2?t:ease(t,10.45,13.83)*2.68);
      bolts.forEach((o,i)=>o.position.x=(i?1:-1)*(.72+ease(t,13.06,13.82)*.54));
      const sing=[1.54,2.14,2.74,3.83].reduce((r,u)=>r+Math.exp(-((t-u)**2)/.013),0);
      body.rotation.z=.057*sin(t*4)+.14*sing;
      beak.rotation.z=.29*sing;
      winder.rotation.y=t*4.29;
      wings.forEach((o,i)=>o.rotation.x=(i? -1:1)*(.4+sing*.99+.16*cos(t*5)));
      dance.position.set(0,t<10?0:-.63,t<10?-.62:-.231);
      dance.rotation.y=t<10?.235*sin((t-5.3)*1.45):0;
      for(const [i,actor] of [thief,morrow].entries()){
        const s=i?1:-1;
        actor.a.position.x=s*(t<10?.415-.046*kiss:.44);
        actor.a.rotation.y=-s*(t<10?.63+kiss*.39:.22);
        actor.torso.rotation.z=s*(t<10?.04+.062*kiss:.043+i*.231*fall);
        actor.head.rotation.x=t<10?.019+.12*sin(2*t+i):.19+(i?.88*fall:.12*cos(3*t));
        actor.head.rotation.z=s*(t<10?.112*sin(t*1.2):.28*fall);
      }
      host.a.position.set(0,t<21?0:.092,t<21?-1.35:-.581);
      host.head.rotation.z=.125*sin(t*1.5);
      host.head.rotation.x=.053+.16*ease(t,27,28.6);
      const spill=ease(t,18.64,19.28);
      left.position.set(-.345+.264*spill,1.041+.131*spill,.21+.23*spill);
      left.rotation.z=spill*(-pi/2-.117);
      const stain=ease(t,19.12,20.86);wine.visible=t>=19.1;
      wine.scale.set(.85*stain,.011,.59*stain);wine.position.x=.17;wine.position.z=.483;
      plug.position.set(0,1.804+(1-ease(t,28.47,29.52))*.74,-.023-.514*(1-ease(t,29.4,29.84)));
      plug.visible=t>=28.4;
      for(const [i,h] of hands.entries()){
        h.visible=t>=30&&t<42;
        const knock=(i?[35.06]:[31.52,32.12,32.72]).reduce((r,u)=>r+Math.exp(-((t-u)**2)/.004),0);
        const sink=i?ease(t,36.46,40.46):ease(t,33.13,35.63);
        h.position.set((i?1:-1)*(.148+.065*sink),1.661-.61*sink+.009*sin(t*7),.342-.081*knock);
        h.rotation.y=i?.3:-.3;
        h.rotation.x=.24-.38*knock;h.rotation.z=(i?-1:1)*sink*.48;
      }
      for(const [i,o] of loose.entries()){
        const h=clamp(t-42.42-.094*(i%5),0,1.5);
        if(t<42)o.o.rotation.set(0,0,0);
        if(t>=42){
          o.o.position.set(o.x+h*(i%2?-1:1),o.y+.59*h-4*h*h,h*2.7);
          o.o.rotation.set(-h*4,h*sin(i)*6,0);
        }
      }
      scars.visible=t>36.46 && t<42.45;scars.scale.y=max(.001,ease(t,36.46,40.46));
      const raise=ease(t,43.1,46.84);
      lantern.position.set(.048+.096*sin(2*t),.83+raise*.76,-.28+.32*raise);
      brethren.forEach((o,i)=>{o.rotation.z=(i?1:-1)*(.015+.042*raise);o.rotation.x=.13*raise;});
      catHead.rotation.x=.62*(1-ease(t,48.48,50.48))-.12;
      catHead.rotation.y=.27*(1-ease(t,48.7,51));
      eyes.forEach(o=>o.scale.y=.001+.038*ease(t,49.94,50.22));
      const drift=calmCamera?0:1;
      if(t<5.1){
        const u=ease(t,0,5.1)*drift;
        shot(.57-.83*u,1.54-.25*u,1.12-.205*u,0,1.236,.16,32);
        key.intensity=2.65*flicker;
      }else if(t<10){
        const u=ease(t,5.1,10)*drift;
        shot(-.32+.71*u,1.72+.098*u,2.02-.94*u,0,1.61,-.6,34);
      }else if(t<14.5){
        const u=ease(t,10,14.5)*drift;
        shot(-1.48+u*1.58,1.35+.46*u,2.94-1.54*u,0,1.8,.22,39);
      }else if(t<18.6){
        const u=ease(t,14.5,18.6)*drift;
        shot(.27-.27*u,1.83-.48*u,2.21-.86*u,0,1.226+.294*u,-.35,38);
      }else if(t<21){
        shot(.66,1.482+.75*stain*drift,1.19,.02,1.17,.394,36);
      }else if(t<26){
        const u=ease(t,21,26)*drift;
        shot(-.73+.73*u,1.583-.67*u,2.43-.61*u,0,.87,-.21,44);
        key.position.set(-.68,1.62,1.232);
      }else if(t<30){
        shot(.031,1.803,1.73-ease(t,26,30)*.76*drift,0,1.803,-.3,24);
        key.position.set(-.344,1.84,-.191);key.intensity=.48*flicker;
      }else if(t<42){
        const u=ease(t,30,40)*drift;
        shot(.607-.85*u,1.809-.23*u,1.543-.21*u,0,1.657-.241*u,.23,37);
        key.position.set(-.54,1.93,.494); key.intensity=1.48*(1-.75*u);
        flame.position.set(.44,1.73,.46);flame.intensity=.63*(1-u);
      }else if(t<48){
        shot(-.2+.22*raise,1.28,2.45-.29*raise*drift,0,1.47,-.4,45);
        key.position.copy(lantern.position);key.position.z+=.31;key.intensity=4.2*flicker;
        flame.position.set(.03,1.72,-1.62);flame.intensity=15;
      }else{
        shot(.14-.14*ease(t,48,51),1.443,1.195+.517*ease(t,48,51)*drift,0,1.572,0,narrow?42:39);
        key.position.set(-.5,1.62,.65);key.intensity=(.21+ease(t,49.68,50.43))*flicker;
        back.intensity=3.51;
      }
      renderer.render(set,camera);
    }
    return {draw,dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}};
  }

  const registerLines=[
    [.65,4.24,"The dead came here to have their names struck out."],
    [4.57,7.99,"Vesper liked to hear them ask."],
    [8.52,11.65,"So she kept bringing them back."],
    [19.57,21.76,"“You. I crossed you out.”"],
  ];
  function seenVesper(){
    if(visitedBelfry)return true;
    try{return localStorage.getItem("cask-registrar-seen")==="1";}catch{return false;}
  }
  let visitedTasting=false;
  const cellarLines=[
    [.85,4.19,"The whole cellar breathed in its sleep."],
    [4.85,6.54,"Vesper’s handwriting."],
    [7.03,9.12,"Are you there?"],
    [11.53,14.61,"Brother Seam  ·  “Don’t teach her the answer.”"],
    [18.06,19.5,"Always."],
    [22.65,25.24,"She’d been practising."],
  ];
  function seenTasting(){
    if(visitedTasting)return true;
    try{return localStorage.getItem("cask-tasting-seen")==="1";}catch{return false;}
  }
  function tasting(){play("tasting");}
  const witnessed=new Set();
  function seenOrder(n){
    const id=warrants[n].id;
    if(witnessed.has(id))return true;
    try{return localStorage.getItem("cask-"+id+"-seen")==="1";}catch{return false;}
  }
  function show(t){
    if(reel.film){
      const cut=reel.film.length-2.85;
      if(t<cut)reel.stage.draw(t);
      $("wallFade").style.opacity=max(1-ease(t,0,.61),ease(t,cut-.16,cut));
      $("wallTitle").style.opacity=ease(t,cut,cut+.47)*(1-ease(t,cut+2.17,cut+2.82));
      caption(reel.film.lines,t);
      return;
    }
    if(reel.tasting){
      if(t<27.14)reel.stage.draw(t);
      $("wallFade").style.opacity=max(1-ease(t,0,.81),ease(t,27.04,27.14));
      $("wallTitle").style.opacity=ease(t,27.22,27.73)*(1-ease(t,29.28,29.96));
      caption(cellarLines,t);
      return;
    }
    if(reel.belfry){
      if(t<21.86)reel.stage.draw(t);
      $("wallFade").style.opacity=max(1-ease(t,0,.62),ease(t,21.8,21.86));
      $("wallTitle").style.opacity=ease(t,21.92,22.26)*(1-ease(t,23.41,23.98));
      caption(registerLines,t);
      return;
    }
    if(t<51.52 && (t<41.55 || t>=42.4))reel.stage.draw(t);
    caption(lines,t);
    $("wallFade").style.opacity=max(1-ease(t,0,.8),ease(t,20.33,21)*(1-ease(t,21,21.98)),
      ease(t,29.52,29.92)*(1-ease(t,30.22,31)),ease(t,39.88,41.55)*(1-ease(t,42.4,42.95)),
      ease(t,47.59,48)*(1-ease(t,48,48.55)),ease(t,51.25,51.52));
    $("wallTitle").style.opacity=ease(t,51.53,52.74)*(1-ease(t,54.86,55.94));
  }
  function caption(cues,t){
    const line=cues.find(([a,b])=>t>=a&&t<b);
    if(reel.line!==line){
      $("wallLine").textContent=line?.[2]||"";
      reel.line=line;
    }
    $("wallLine").style.opacity=line?min(ease(t,line[0],line[0]+.22),1-ease(t,line[1]-.23,line[1])):0;
  }
  function finish(){
    if(!reel)return;
    const {belfry,preview,tasting,film}=reel;
    if(!preview && film)witnessed.add(film.id);
    else if(!preview && tasting)visitedTasting=true;
    else if(!preview && belfry)visitedBelfry=true;
    if(!preview)try{localStorage.setItem(film?"cask-"+film.id+"-seen":tasting?"cask-tasting-seen":belfry?"cask-registrar-seen":seenKey,"1");}catch{}
    bed?.pause();bed?.dispose?.();bed=null;
    reel.stage.dispose();reel=null;
    $("opening").hidden=true;
    $("icons").hidden=false;
    if(belfry){
      mode=preview?"menu":"play";
      $("veil").hidden=!preview;
      $("ui").hidden=$("pause").hidden=preview;
      labResetInput();
      if(!preview){
        clockAt=performance.now()-run*1000;
        resetView();
      }
      last=performance.now();
      return;
    }
    $("replayLens").hidden=$("replayTide").hidden=$("replayAsh").hidden=$("replayMint").hidden=$("replayWall").hidden=$("replayVesper").hidden=$("replayTasting").hidden=true;
    mode="menu";
    labResetInput();
    start();
  }
  function pause(value){
    if(!reel || reel.paused===value)return;
    reel.paused=value;
    reel.last=null;
    $("wallPause").textContent=value?"Resume":"Pause";
    if(value)bed?.pause();
    else if(bed && !reel.silent){
      const take=reel;
      if(reel.belfry)audio?.resume();
      bed.play().catch(()=>{if(reel===take)reel.silent=true;});
    }
  }
  function belfry(){play(true);}
  function play(belfry=false){
    const film=warrants[belfry];
    const tasting=belfry==="tasting",preview=!!belfry && mode==="menu";
    if(reel || (mode!=="menu" && !(belfry && mode==="play")))return;
    if(mode==="menu")openAudio();
    else {finishPhrase();registrar.stop();}
    $("ui").hidden=$("pause").hidden=true;
    $("opening").setAttribute?.("aria-label",film?film.name+" · "+film.place:tasting?"The Tasting · Barrel Rot":belfry?"Dame Vesper · The Registrar":"The Wall · Opening film");
    $("wallTitle").innerHTML=film?film.place+"<small>"+film.name+"</small>":tasting?"Barrel Rot<small>The Tasting</small>":belfry?"Dame Vesper<small>Registrar of the Dead</small>":"Cask &amp; Catacomb<small>The Astral Heist</small>";
    labResetInput();
    mode="opening";
    $("opening").hidden=false;
    $("icons").hidden=$("veil").hidden=true;
    $("wallPause").textContent="Pause";
    $("wallMute").textContent=muted?"Sound on":"Mute";
    $("wallLine").textContent="";
    reel={belfry,preview,tasting,film,stage:film?warrantStage(film,player,songbird):tasting?tastingStage(player,songbird):belfry?registrarStage(clockwork):stage(),last:null,t:0,stall:0,rendered:-1,paused:false};
    show(0);
    bed=film?(audio?warrantFoley(film):null):tasting?(audio?tastingFoley():null):belfry && audio?registrar.soundtrack():new Audio(belfry?"registrar.mp3":"wall.mp3");
    if(!bed){reel.silent=true;$("go").blur();return;}
    bed.muted=muted;
    const take=reel;
    bed.play().catch(()=>{if(reel===take)take.silent=true;});
    $("go").blur();
  }
  function frame(now){
    if(!reel || reel.paused)return;
    const dt=reel.last===null?0:min(.25,(now-reel.last)/1000);
    reel.last=now;
    // Use the soundtrack as master, but don't trap the player on a stalled
    // request, a blocked decoder or a phone running without audio.
    if(!reel.silent){
      if(bed.currentTime>reel.t){reel.t=bed.currentTime;reel.stall=0;}
      else reel.stall+=dt;
      if(reel.stall>1.5 || bed.error || bed.ended){
        bed.pause();reel.silent=true;
      }
    }
    if(reel.silent)reel.t+=dt;
    if(reel.t>=(reel.film?reel.film.length:reel.tasting?30:reel.belfry?24:length)-.025){finish();return;}
    if(reel.t-reel.rendered>=1/30-.001){
      show(reel.t);reel.rendered=reel.t;
    }
  }
  function enter(){
    if(mode==="menu"){
      let seen=false;
      try{seen=localStorage.getItem(seenKey)==="1";}catch{}
      if(!seen)return play();
    }
    start();
  }
  function wire(){
    $("replayWall").onclick=()=>play();
    $("replayVesper").onclick=belfry;
    $("replayTasting").onclick=tasting;
    $("replayMint").onclick=()=>play(5);
    $("replayLens").onclick=()=>play(8);
    $("replayTide").onclick=()=>play(9);
    $("replayAsh").onclick=()=>play(6);
    $("skipWall").onclick=finish;
    $("wallPause").onclick=()=>pause(!reel.paused);
    $("wallMute").onclick=()=>{
      $("sound").onclick();
      if(bed)bed.muted=muted;
      $("wallMute").textContent=muted?"Sound on":"Mute";
    };
  }
  return {enter,frame,wire,pause,finish,play,songbird,belfry,seenVesper,tasting,seenTasting,seenOrder};
})();
