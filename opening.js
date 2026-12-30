"use strict";

// The Wall. One short reel, staged in world units. The actors, scenery and
// camera belong only to the reel. The waiting Tavern never advances a tick.
const prologue = (() => {
  const lines=[
    [1,4.7,"Morrow made this bird for our wedding."],
    [5.35,9.65,"We stole the gold together."],
    [10.45,14.4,"A gentleman hired us to open his cellar."],
    [15,18.3,"He paid us in Amontillado."],
    [21.15,25.6,"When I woke, the chains were already cold."],
    [26,29.4,"“Have a pleasant evening.”","The gentleman"],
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
    function player(g,kind,era="wedding"){
      const {ring,stud}=clockwork([]);
      const a=group(g), torso=group(a,0,1.04,0), head=group(torso,0,.56,.05);
      const m=kind==="morrow", host=kind==="host", cloak=m?0x510c14:0x343542;
      ball(torso,cloak,0,.128,0,.63,.77,.41);
      ball(torso,cloak,0,.332,0,.79,.34,.45);
      const short=m&&era==="thief";
      tip(torso,cloak,0,short?-.074:-.335,-.068,.92,short?.92:1.6,.59);
      cyl(torso,m?brass:hide,0,m?.304:.389,.036,m?.394:.51,m?.079:.144,m?.346:.48);
      for(const s of [-1,1]){
        ball(torso,cloak,s*.28,.195,.024,.241,.412,.267).rotation.z=s*.31;
        box(torso,brass,s*.132,.22,.191,.035,.444,.033).rotation.z=-s*.63;
        mesh(torso,gem,steel,s*.33,.3,.06,.254,.123,.423);
      }
      stud(torso,0,.129,.232,.124);
      if(m)return storyCast.dress({a,torso,head},era);
      const mask=group(head);
      ball(mask,cloak,0,.07,-.055,.563,.641,.519);
      ball(mask,ink,0,.045,.089,.445,.507,.315);
      if(host){
        muzzle(mask,skullTone,boneTone,0,.04,.148,.39,.488,.33);
        for(let i=-3;i<=3;i++){
          tip(mask,brass,i*.072,.373,.196-.013*i*i,.068,.36-.041*abs(i)).rotation.z=-i*.16;
          stud(mask,i*.072,.554-.021*abs(i),.196-.013*i*i,.045);
        }
      }else{
        const metal=steel;
        for(const s of [-1,1]){
          mesh(mask,gem,metal,s*.108,.115,.218,.323,.187,.134).rotation.z=s*.26;
          ball(mask,ink,s*.091,.094,.267,.119,.052,.025).rotation.z=s*.23;
          ball(mask,0xffcd86,s*.085,.091,.279,.024,.014,.014,false);
          ring(mask,brass,s*.215,-.04,.094,.069);
        }
        mesh(mask,gem,ink,0,-.019,.244,.349,.28,.092);
        stud(mask,0,.173,.257,.065);
      }
      batch(mask);
      return {a,torso,head};
    }
  function survivor(set){
    const {ring}=clockwork([]);
    const wake=group(set), catHead=group(wake,0,1.5,0);
    muzzle(catHead,veilFace,stitched,0,0,0,.465,.505,.487);
    for(const s of [-1,1]){
      const a=group(catHead,s*.138,.189,-.03);
      a.rotation.z=-s*(s>0?.48:.23);
      tip(a,stitched,0,.072,0,.194,s>0?.26:.34,.16);
      tip(a,hide,0,.067,.039,.127,.212,.088);

    }
    ring(catHead,gold,.225,.228,-.037,.091);
    cyl(wake,0x781223,0,1.247,0,.461,.14,.461);
    ball(wake,stitched,0,1.024,-.015,.798,.43,.472);
    return {wake,catHead};
  }
  const bargainLines=[
    [.55,3.8,"“Where’s my wife? Where’s Morrow?”"],
    [4,8.35,"“You both drank the same wine. We had time to save one of you.”","Brother Seam"],
    [8.7,11.45,"“Then how do I bring her back?”"],
    [11.9,15.95,"“Steal the Astral Reliquary from the Lich King.”","Senior monk"],
    [16.2,19.65,"“Bring it here and we’ll bring Morrow back.”","Senior monk"],
    [20,22.15,"“You promise?”"],
    [22.65,24.65,"“I promise.”","Senior monk"],
    [26,29.3,"I took her bird. I left the gold."]
  ];
  function bargain(){
    const set=new T.Scene(),room=group(set),shot=filmCamera(.89);
    set.background=new T.Color(0x100b12);
    set.fog=new T.FogExp2(0x1d0d15,.124);
    const fire=new T.PointLight(0xffaa62,6,6),rim=new T.DirectionalLight(0x8dbbfa,2.1);
    rim.position.set(1,3,-4);
    set.add(new T.HemisphereLight(0xffddbe,0x79394a,.81),fire,rim);
    fire.position.set(-.34,1.98,.83);
    const {ring}=clockwork([]);
    for(let i=-6;i<=6;i++){
      box(room,oak,.77*i,-.06,0,.758,.119,9);
      for(let j=0;j<9;j++)box(room,j%3?0x443336:0x503d3c,.79*i+.395*(j%2),j*.46,-3,.776,.447,.42);
      box(room,oak,.29*i,.94,.18,.283,.14,1.18);
    }
    for(const s of [-1,1]){
      arch(room,s*1.72,0,-2.61,1.21,2.42);
      box(room,oak,s*2.85,1.9,-1.47,.31,4,.34);
      for(let i=0;i<5;i++){
        const x=s*(1.3+.116*i),h=.14+.26*abs(sin(i+1));
        cyl(room,ivory,x,1.01+h/2,.08,.094,h);
        tip(room,0xffca71,x,1.09+h,.08,.066,.176,.066,false);
        for(let j=0;j<=i;j++)cyl(room,brass,s*(.63+i*.096),1.024+j*.023,.49,.108,.021);
      }
    }
    box(room,0x6b1421,0,1.012,.18,1.18,.014,1.176);
    box(room,oak,0,.59,.65,3.55,.59,.11);
    for(const s of [-1,1])box(room,oak,s*1.52,.46,.54,.23,.92,.26);
    for(let i=0;i<3;i++)for(let j=0;j<=i*2;j++){
      const x=.21+i*.13,z=.19+.037*(i%2),y=1.035+j*.027;
      cyl(room,gold,x,y,z,.126,.024);
      ring(room,0xffca64,x,y+.013,z,.097).rotation.x=pi/2;
    }
    ring(room,gold,.34,1.047,.36,.105).rotation.x=pi/2;
    batch(room);
    const {wake,catHead}=survivor(set);
    wake.position.set(-.81,.12,-.33);wake.rotation.y=.62;

    const seam=storyCast.brother(set),elder=storyCast.make(set,"elder");
    seam.a.position.set(.03,-.05,-1.32);
    elder.a.position.set(.89,0,-.52);elder.a.rotation.y=-.63;
    const {bird,body,beak,winder,wings,gears}=songbird(set);
    const vision=group(set,0,8,0);
    for(let i=0;i<3;i++)relicPart(vision,hoop,"iron",0,0,0,1.72,1.72,1.72).rotation.y=i*pi/3;
    relicPart(vision,gem,"amber",0,0,0,.84,1.46,.84);
    relicPart(vision,gem,"nick",0,.08,.31,.12,.86,.21);
    for(let i=0;i<32;i++){
      const a=i*pi/16;
      mesh(vision,gem,brass,1.13*sin(a),1.13*cos(a),-.4,.046,i%4?.14:.47,.06).rotation.z=-a;
    }
    batch(vision);
    const paw=group(set);
    ball(paw,stitched,0,0,0,.25,.13,.21);
    for(let i=0;i<4;i++)ball(paw,hide,.05+i*.039,0,.084,.053,.069,.17).rotation.y=.52;
    cyl(paw,stitched,-.21,0,-.16,.172,.56).rotation.set(.63,0,-1.19);
    batch(paw);
    return {draw(t){
      const cut=t>=11.68&&t<16.1;
      vision.visible=cut;
      vision.rotation.y=.44+(t-12)*(calmCamera?0:.68);
      fire.position.y=cut?8.6:1.98;
      fire.intensity=5.4+.22*sin(t*16);
      catHead.rotation.set(.28-.46*ease(t,.51,2)+.24*ease(t,24,26),-.32+.53*ease(t,8,10),.07);
      seam.head.rotation.y=-.47+.93*ease(t,10,12);
      seam.head.rotation.x=.52*ease(t,16.9,19.65);
      elder.head.rotation.y=-.36+.44*ease(t,21.5,23);
      elder.head.rotation.x=.09+.32*(ease(t,22.55,23.14)-ease(t,23.14,24));
      const lift=ease(t,26.61,27.75),reach=ease(t,25.46,26.61);
      bird.position.set(-.09-.76*lift,1.021+.22*lift,.27-.47*lift);
      paw.position.set(bird.position.x-.113-.53*(1-reach),bird.position.y+.085,bird.position.z-.074);
      paw.visible=t>=25;
      const tap=[.32,.82,1.32,27.95].reduce((v,a)=>v+Math.exp(-((t-a)**2)/.008),0);
      body.rotation.z=.25*tap;beak.rotation.z=.37*tap;
      wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(.39+.41*tap));
      winder.rotation.y=t*1.7;
      gears.forEach(([g,r])=>g.rotation.z=r*t);
      if(t<4)shot.move(t,0,4,[.18,1.45,3.8,0,1.52,-.32,41],[-.27,1.48,3.32,-.13,1.52,-.32,41]);
      else if(t<8.55)shot(-.37,1.62,.9,.03,1.66,-1.25,36);
      else if(t<11.68 || t>=19.86&&t<22.41)shot(.14,1.56,.932,-.81,1.58,-.32,33);
      else if(cut)shot.move(t,11.68,16.1,[0,8,4.87,0,8,0,38],[.32,8.15,4.14,0,8,0,38]);
      else if(t<19.86)shot(-.18,1.68,1.86,.51,1.69,-.74,39);
      else if(t<25)shot(.17,1.74,.81,.89,1.91,-.52,36);
      else shot(.61,1.67,1.84,.18,1.14,.25,36);
      renderer.render(set,camera);
    },dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}};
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
    // The pair of clasped hands below takes the place of her winding hand.
    morrow.glove.visible=false;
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
    const ash=storyCast.make(set,"executioner");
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
      storyCast.insignia(monk,s<0,1.74,.407);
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
    const {wake,catHead}=survivor(set);
    for(let i=0;i<66;i++){
      const o=mesh(sparks,gem,i%3?0xbc7544:0xf5c898,0,0,0,.003+i%5*.0016,.009,.004,false);
      soot.push(o);
    }
    // Candle bases and the dust are static meshes or single instance buffers.
    const dust=new T.InstancedMesh(gem,surfaceMaterial(0xe4ab69,false),soot.length);
    sparks.clear();sparks.add(dust);dust.frustumCulled=false;
    const shot=filmCamera(1.18);
    function draw(t){
      const narrow=camera.aspect<1.2;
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
      morrow.wind(calmCamera||t>=10?0:t);
      ash.a.visible=t>=27.43 && t<30;
      const shift=ease(t,27.43,28.27);
      ash.a.position.set(-.84*(1-shift),.092,-.64);
      ash.head.rotation.x=.22*ease(t,28.27,29.3);
      if(t>=26)host.a.visible=t<28.27;
      host.a.position.set(0,t<21?0:.092+.88*shift,t<21?-1.35:-.581);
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
    [4.57,7.99,"Vesper stamped each new body with the King’s seal."],
    [8.52,11.65,"Each life went under the same name."],
    [19.57,21.76,"“You. I crossed you out.”","Dame Vesper"],
  ];
  const cellarLines=[
    [.85,4.19,"The whole cellar breathed in its sleep."],
    [4.85,6.54,"Morrow. In Vesper’s hand."],
    [7.03,9.12,"Are you there?","The cask"],
    [11.53,14.61,"“Don’t teach her the answer.”","Brother Seam"],
    [18.06,19.5,"Always.","My bird"],
    [19.72,22.17,"Always.","Every cask"],
    [22.65,26.82,"For a moment I’d heard my wife. Then I saw what had answered."],
  ];
  // Build descriptors lazily. Several stage factories load after this file.
  function catalogue(){
    return [
      {id:"wall",name:"The Wall",heading:"Cask & Catacomb",subtitle:"The Astral Heist",
        length:56,lines,build:stage,sound:()=>new Audio("wall.mp3"),
        fadeIn:.8,fadeOut:.27,card:[51.52,51.53,52.74,54.86,55.94],
        blackout:f=>max(f(20.33,21)*(1-f(21,21.98)),f(29.52,29.92)*(1-f(30.22,31)),
          f(39.88,41.55)*(1-f(42.4,42.95)),f(47.59,48)*(1-f(48,48.55)))},
      {id:"bargain",name:"The Bargain",place:"Tavern",length:30,lines:bargainLines,
        build:bargain,sound:()=>audio?warrantFoley({id:"bargain",length:30}):null,
        fadeOut:.67,blackout:f=>max(f(11.44,11.68)*(1-f(11.68,12)),f(15.85,16.1)*(1-f(16.1,16.33)))},
      {id:"grave",name:"The Wrong Grave",level:1,entry:true,place:"The Ossuary",
        length:28,build:()=>keepsakes.graveStage(survivor),
        sound:()=>audio?warrantFoley({id:"grave",length:28}):null,fadeOut:.72,
        lines:[
          [.54,4.62,"A copper for every man they put back together."],
          [5.06,7.89,"I asked the sorter for my wife."],
          [8.14,11.31,"“Morrow. Year 317.”","On the stone"],
          [11.69,15.46,"Three hundred years before I met her."],
          [15.86,18.75,"The grave was empty."],
          [19.25,22.94,"I wound the bird and waited for the fourth knock."],
          [23.67,27.56,"What if she’d already found a way out?"]
        ]},
      {id:"escapement",name:"The Escapement",level:2,entry:true,place:"Smuggler’s Vault",
        length:28,build:()=>keepsakes.escapementStage(survivor),
        sound:()=>audio?warrantFoley({id:"escapement",length:28}):null,fadeOut:.55,
        lines:[
          [.46,4.16,"They kept the confiscated clockwork here."],
          [4.57,8.48,"Eleven teeth alike. The twelfth filed short."],
          [8.93,12.76,"Morrow did that so our bird would hesitate."],
          [13.03,15.46,"I wound ours."],
          [15.89,18.64,"Dust lay thick on the other bird."],
          [19.25,20.68,"Always.","The caged bird"],
          [21,24.38,"“Morrow? Can you hear me?”"],
          [24.9,27.54,"Then it asked me the question."]
        ]},
      {id:"registrar",name:"Dame Vesper",subtitle:"Registrar of the Dead",heading:"Dame Vesper",
        level:3,entry:true,place:"Last Belfry",length:24,lines:registerLines,
        build:()=>registrarStage(clockwork),sound:()=>audio?registrar.soundtrack():new Audio("registrar.mp3"),
        fadeIn:.62,fadeOut:.06,card:[21.86,21.92,22.26,23.41,23.98]},
      {id:"seventy",name:"Seventy-Three",level:3,place:"After Vesper",length:29,
        build:()=>seventyStage(survivor),sound:()=>audio?warrantFoley({id:"seventy",length:29}):null,
        fadeIn:.47,fadeOut:.85,lines:[
          [.58,3.98,"Vesper’s book opened by itself. My name was there once."],
          [4.5,7.77,"Morrow’s took a hundred pages."],
          [8.14,11.38,"A locksmith. A bell founder. A ferryman."],
          [11.77,15.29,"Different bodies, centuries apart. All my Morrow."],
          [15.65,20.42,"“Morrow, you complained about these very teeth three bodies ago.”","Vesper’s hand"],
          [20.94,23.48,"The last order. Return seventy-three."],
          [23.67,26.06,"No body assigned."],
          [26.41,28.64,"There was still time."]
        ]},
      {id:"tasting",name:"The Tasting",level:4,entry:true,place:"Barrel Rot",length:30,lines:cellarLines,
        build:()=>tastingStage(player,songbird),sound:()=>audio?tastingFoley():null,
        fadeIn:.81,fadeOut:.1,card:[27.14,27.22,27.73,29.28,29.96]},
      {id:"sealed",name:"The Sealed Bottles",level:4,place:"After the Cask Mother",length:32,
        build:()=>sealedStage(survivor),sound:()=>audio?warrantFoley({id:"sealed",length:32}):null,
        fadeOut:.84,lines:[
          [.58,4.23,"Behind the Mother’s cage I found a locked ward."],
          [4.57,8.52,"“They keep spare bodies here. See where the ribs open?”","Brother Seam"],
          [8.92,12.74,"“The common wine carries memories into the new flesh.”","Brother Seam"],
          [13.14,16.91,"A whole cellar of that. And just three bottles under lock."],
          [17.21,20.72,"“A private vintage. One name to a bottle.”","Brother Seam"],
          [21,24.76,"“For those who come back after the King executes them.”","Brother Seam"],
          [25.01,27.94,"Amontillado. Morrow’s bird in the wax."],
          [28.26,31.52,"“Seam. We both drank it.”"]
        ]},
      {id:"eleven",name:"Eleven Lives",level:5,place:"Beyond the Wrong Saint",length:33,
        build:()=>elevenStage(songbird),sound:()=>audio?warrantFoley({id:"eleven",length:33}):null,
        fadeOut:.76,lines:[
          [.5,4.23,"The Dowager kept her old bodies in the vault."],
          [4.57,8.27,"Five on either side. Each with a groove round the neck."],
          [8.68,12.37,"The eleventh was wearing the pearls."],
          [12.73,16.06,"“You paid a hundred crowns for my wife’s death.”"],
          [16.38,19.37,"“And yet here you are, asking for change.”","The Dowager"],
          [19.78,22.07,"My wedding bird wound itself."],
          [23.68,26.06,"“Stop it. Where did you get that?”","The Dowager"],
          [26.4,28.46,"“Morrow made it for me.”"],
          [28.85,32.31,"“She was still making them?”","The Dowager"]
        ]},
      {id:"acquaintance",name:"An Old Acquaintance",level:6,place:"After Ash",length:49,encore:42.75,
        build:()=>acquaintanceStage(survivor),sound:(offset=0)=>audio?warrantFoley({id:"acquaintance",length:49,offset}):null,
        fadeOut:.92,lines:[
          [.54,3.8,"“How many times did you kill her?”"],
          [4.08,7.44,"“I stopped counting when she started greeting me by name.”","Ash"],
          [7.82,11.31,"“Once she came up the steps with a little pot of oil.”","Ash"],
          [11.69,15.46,"“She couldn’t bear the squeak of the trapdoor.”","Ash"],
          [15.92,18.75,"“You knew her before the scaffold?”"],
          [19.08,22.64,"“We drew our wages at the same window.”","Ash"],
          [23,26.83,"“I kept the poor away from the King’s machines.”","Ash"],
          [27.15,29.52,"“She helped build them.”","Ash"],
          [30.02,33.81,"“Did the King himself order you to kill her?”"],
          [34.14,37.76,"“I’ve hardly heard him speak in three hundred years.”","Ash"],
          [40.35,42.57,"“He doesn’t need to.”","Ash"]
        ]},
      {id:"first",name:"The First Machine",level:7,place:"The Shadow Steps",entry:true,length:44,
        build:()=>firstMachineStage(clockwork),sound:()=>audio?warrantFoley({id:"first",length:44}):null,
        fadeIn:.58,fadeOut:.85,lines:[
          [.6,4.27,"Long before the King, the dead were born again."],
          [4.57,8.48,"Something beneath the old sanctuary tended to each return."],
          [8.82,12.67,"The King was young when Morrow brought him here."],
          [13.02,16.56,"“I can catch one as it passes. Tell me who.”","Morrow"],
          [16.96,19.86,"“A woman upstairs has lost her brother.”","The young King"],
          [20.18,24.41,"Morrow turned a little brass wheel. I knew those teeth."],
          [24.77,28.35,"She drew him into a body they had made ready."],
          [28.72,31.66,"His sister put two bowls of soup on the table."],
          [32.01,35.18,"He blew on hers first."],
          [35.64,38.93,"The next family brought gold."],
          [39.31,43.46,"The King took half. Morrow counted the rest into her purse."]
        ]},
      ...Object.entries(warrants).flatMap(([level,film])=>{
        const cut=film.length-2.85;
        const entrance={...film,level:Number(level),entry:true,build:()=>warrantStage(film,player,songbird),
          sound:()=>audio?warrantFoley(film):null,card:[cut,cut,cut+.47,cut+2.17,cut+2.82]};
        if(entrance.level===9)return [entrance,{
          id:"lastlife",name:"The Last Life",level:9,place:"Loading Wharf",length:47,fadeOut:.85,
          build:()=>lastLifeStage(player,songbird),sound:()=>audio?warrantFoley({id:"lastlife",length:47}):null,
          lines:[
            [.43,3.98,"I gave the bell its fourth knock."],
            [4.23,8.52,"The Crown shipped the body in oak and the soul in glass."],
            [8.78,12.58,"After the King took part of her, Morrow came down to these docks."],
            [12.83,16.51,"Her last bit of royal gold went into the sea."],
            [16.83,20.56,"We met that evening. We were robbing the same man."],
            [20.83,23.44,"“You take the purse.”","Morrow"],
            [23.68,26.61,"“I’ll take you to supper.”","Morrow"],
            [26.91,30.71,"By winter we were married. She made me a bird."],
            [30.96,34.32,"We spent a whole evening trying to mend a table."],
            [34.59,37.34,"“One leg’s still too short.”","Morrow"],
            [37.57,40.46,"Our last gold piece was just thick enough."],
            [40.78,43.23,"“What shall we do tomorrow?”"],
            [43.56,46.47,"“This. Can we do this again?”","Morrow"]
          ]}];
        if(entrance.level!==8)return [entrance];
        const memory=(id,name,place,length,lines)=>({id,name,place,length,lines,level:8,
          build:()=>engineMemory(id,clockwork),sound:()=>audio?warrantFoley({id,length}):null});
        return [entrance,
          memory("pretender","The Pretender","Planetary Mill",39,[
            [.51,3.98,"“Morrow built this little reader.”","The Horologist"],
            [4.1,7.85,"“It finds your name in the red book and draws you out.”","The Horologist"],
            [8.04,11.76,"“Here we cut out the memory of your death.”","The Horologist"],
            [11.92,15.77,"“You go to the body your family paid for.”","The Horologist"],
            [16.01,19.84,"“The old one goes down the chute.”","The Horologist"],
            [20.05,23.89,"“And if we couldn’t pay?”","The Thief"],
            [24.07,27.87,"“You waited. Until she broke the locks.”","The Horologist"],
            [28.06,31.76,"“I let them all through. I’d do it again.”","Morrow"],
            [32.01,35.18,"“When we take the King down, who decides?”","The Horologist"],
            [35.34,38.71,"“I do. I remember what it costs.”","Morrow"]
          ]),
          memory("fracture","The Fracture","After the Horologist",29,[
            [.58,4.11,"In the sun I saw her again, wearing a crown."],
            [4.38,8.52,"She turned the Engine on the King. She meant to take his place."],
            [8.81,12.24,"The reader found her name first."],
            [12.56,16.81,"Something tore loose. It had her face."],
            [17.02,21.21,"I watched it go into the King."],
            [21.54,24.83,"Morrow lay breathing on the floor."],
            [25.01,28.59,"“I can still see through his eyes.”","Morrow"]
          ])];
      }),
      {id:"jewel",name:"The Crown Jewel",level:10,place:"Eclipse Court",length:43,fadeOut:.72,
        build:()=>jewelStage(survivor,clockwork,songbird),sound:()=>audio?warrantFoley({id:"jewel",length:43}):null,
        lines:[
          [.46,4.23,"Each Blackwatch knight wore two names under his armour."],
          [4.52,8.17,"His own, and the name of someone the King promised to bring back."],
          [8.44,12.77,"With this little wheel the King chose where the dead were born."],
          [13.03,16.54,"I took the Reliquary. Every star went out."],
          [16.87,20.36,"The Engine stopped. The dead slipped through its teeth."],
          [20.71,23.91,"I turned the wheel and asked for Morrow."],
          [24.19,27.61,"It found the engineer. It found the rebel."],
          [27.86,31.54,"Where my wife should have been, the needle shook."],
          [31.82,35.42,"Then I felt a second pulse beneath my feet."],
          [35.73,39.46,"The part of her I’d seen go into the King. Could I reach it?"],
          [39.76,42.71,"The roots led straight to his Court."]
        ]},
      {id:"majesty",name:"His Majesty",level:15,place:"The Court of Teeth",entry:true,length:46,
        build:()=>majestyStage(survivor),sound:()=>audio?warrantFoley({id:"majesty",length:46}):null,
        fadeOut:.76,lines:[
          [.51,4.27,"It took me a while to see the King."],
          [4.57,8.35,"I’d mistaken his boot for the wall."],
          [8.64,12.77,"The skull was older than the city. The jaw was three days old."],
          [13.03,16.76,"A clerk sat beneath his hand with a book of decrees."],
          [17.02,19.86,"“How long since he spoke?”"],
          [20.12,23.71,"“We stopped waiting in my grandfather’s time.”","Clerk of the Hand"],
          [26.17,29.28,"“Second finger. Close the west passage.”","Clerk of the Hand"],
          [29.51,32.71,"“That was a spasm.”"],
          [32.93,35.87,"“I’ve already put it in the book.”","Clerk of the Hand"],
          [36.13,39.31,"“Let me out. I can hear my son.”","A voice beneath the ribs"],
          [39.52,42.71,"A hundred mouths answered. He never looked down."],
          [42.91,45.68,"I had to get through the maze and reach the throne."]
        ]}
    ];
  }
  return {...createCinema(catalogue),songbird,player,clockwork};
})();
