"use strict";

// The Wall, continued in the rooms. Each room owns its clocks, including
// while the Vault is suspended for a trip through the crowned door.
const keepsakes = (() => {
  let panel, paint, rescued=false;
  function picture(g,id,x,y,z,w,h){
    if(!paint){
      panel=new T.PlaneGeometry();
      paint=[0xfff1de,0xdac6b9,0xaccaae,0xffebce].map(color=>{
        const mat=new T.MeshBasicMaterial({color});
        mat.userData.patina=true; // Canvas reads DataTexture rows from the bottom.
        mat.name="Wall panel";
        mat.onBeforeCompile=radialFog;
        return mat;
      });
      jungleAtlas("keepsakes.webp?v=130",paint,[256,128,128,256]);
    }
    const a=new T.Mesh(panel,paint[id]);
    g.add(a);a.position.set(x,y,z);a.scale.set(w,h,1);
    return a;
  }
  function frame(g,id,w,h){
    box(g,oak,0,0,-.116,w+.24,h+.24,.2);
    picture(g,id,0,0,0,w,h);
    for(const s of [-1,1]){
      box(g,brass,s*(w+.07)/2,0,.006,.09,h+.14,.12);
      box(g,brass,0,s*(h+.07)/2,.006,w+.14,.09,.12);
      for(const k of [-1,1])
        mesh(g,gem,gold,s*w/2,k*h/2,.081,.21,.33,.15);
    }
  }
  let gilt;
  function perch(g,x,y,z,scale,lit=false){
    const {bird,body,beak,wings,winder,gears}=prologue.songbird(g);
    // The in-game bird is far smaller on screen than in the prologue.
    // Keep an amber glint without changing the film's shared materials.
    if(!gilt){
      gilt=new T.MeshLambertMaterial({color:0xb27b39,emissive:0x733306,flatShading:true});
      gilt.onBeforeCompile=radialFog;
    }
    if(!lit)bird.traverse(o=>{
      if(o.isMesh && (o.material===surfaceMaterial(gold) || o.material===surfaceMaterial(brass)))
        o.material=gilt;
    });
    bird.name="Morrow’s songbird";
    bird.position.set(x,y,z);bird.scale.setScalar(scale);
    return {bird,animate(t,sing,flight=0){
      body.rotation.z=.06*sin(3*t)+.21*sing;
      beak.rotation.z=.36*sing;
      winder.rotation.y=t*1.6;
      gears[0][0].rotation.z=t*2.6;
      wings.forEach((wing,i)=>wing.rotation.x=(i?1:-1)*(.18*sin(5*t)+flight*1.35*sin(t*24)));
    }};
  }
  function hearth(home){
    const a=group(stat,3.47,3.45,-3.84);
    frame(a,0,2.29,2.29);
    for(const s of [-1,1]){
      const cup=group(a,s*.56,-1.31,.16);
      cyl(cup,brass,0,.03,0,.27,.055);
      cyl(cup,steel,0,.125,0,.065,.19);
      ball(cup,brass,0,.27,0,.29,.24,.29);
      cyl(cup,gold,0,.352,0,.31,.095);
      cyl(cup,s<0?ink:red,0,.403,0,.275,.015);
      mesh(a,hoop,gold,s*.12,1.34,.04,.39);
    }
    place(2.28,0,-3.94,1.09,home?"The second cup is still warm.":"We sat for the portrait. Then we stole the frame.");
    if(home && rescued){
      const b=companion(world,3.47,2.14,-3.55,2.25);
      motion.push(t=>b.animate(t,0));
    }
  }
  // Stone lettering is built from the same blocks as the tomb. Both
  // renderers can show the inscription at any angle without a font atlas.
  function tomb(parent){
    const a=group(parent),stone=group(a),lid=group(a);
    const glyph={
      M:[17,27,21,17,17,17,17],O:[14,17,17,17,17,17,14],
      R:[30,17,17,30,20,18,17],W:[17,17,17,17,21,27,17],
      3:[30,1,1,14,1,1,30],1:[4,12,4,4,4,4,14],7:[31,1,2,4,8,8,8]
    };
    function carve(word,y,d){
      [...word].forEach((letter,k)=>glyph[letter].forEach((row,j)=>{
        for(let i=0;i<5;i++)if(row&(16>>i)){
          const start=i;
          while(i<4 && row&(8>>i))i++;
          box(stone,0xffd68c,((k-(word.length-1)/2)*6+(start+i)/2-2)*d,
            y+(3-j)*d,-.965,d*(i-start+1),d,.022,false);
        }
      }));
    }
    box(stone,0x735e4e,0,1.27,-1.23,2.24,2.51,.34);
    box(stone,0x231821,0,1.83,-1.03,2.15,1.06,.105);
    carve("MORROW",1.995,.053);carve("317",1.59,.036);
    for(const s of [-1,1]){
      box(stone,brass,0,1.83+s*.513,-.947,2.26,.051,.056);
      box(stone,0x514c4c,.733*s,.451,0,.183,.9,2.38);
      box(stone,0x514c4c,0,.451,1.105*s,1.33,.9,.173);
      box(stone,brass,.731*s,.87,0,.212,.064,2.39);
      box(stone,0x373439,s*1.11,1.25,-1.16,.172,2.6,.47);
      tip(stone,brass,s*1.11,2.66,-1.16,.194,.44);
      mesh(stone,hoop,brass,s*.47,.55,1.209,.208);
    }
    box(stone,0x100b11,0,.067,0,1.36,.129,2.17);
    box(stone,0x34212a,0,.14,0,.87,.024,1.91);
    // The stone beneath the missing occupant is lighter.
    for(let i=0;i<7;i++)box(stone,0x594541,0,.162,.72-.24*i,.42+.066*i,.025,.225);
    box(lid,0x686668,0,0,0,1.71,.198,2.44);
    for(let i=-1;i<=1;i++)mesh(lid,hoop,brass,0,.109,.15*i,.61,.72,.75).rotation.x=pi/2;
    batch(stone);batch(lid);
    function open(u){lid.position.set(-1.48*u,1.008+.097*sin(pi*u)-.122*u,.19*u);lid.rotation.z=.92*u;}
    open(1);
    return {a,open};
  }
  // Tongs sort a bone into either tray. The next frame is laced together
  // in the rack, held for inspection, then drops back into the bins.
  function sorting(parent){
    const a=group(parent),rack=group(a),bones=[],claw=group(a);
    for(const s of [-1,1]){
      box(rack,oak,s*1.28,1.26,0,.146,2.52,.244);
      box(rack,oak,s*.638,.27,.12,1.23,.54,.91);
      box(rack,brass,s*.638,.46,.59,1.23,.055,.049);
      for(let i=0;i<5;i++){
        const x=s*(.21+i*.201);
        if(s<0)muzzle(rack,skullTone,ivory,x,.65,.25,.23,.27,.264).rotation.y=i*.46;
        else cyl(rack,ivory,x,.623,.173,.1,.76).rotation.set(1.31,0,.235*i);
      }
    }
    box(rack,steel,0,2.52,0,2.82,.18,.33);
    cyl(claw,brass,0,0,0,.065,1.82);
    for(const s of [-1,1])box(claw,steel,s*.092,-.982,0,.056,.285,.063).rotation.z=s*.43;
    cyl(claw,ivory,0,-1.08,0,.077,.59).rotation.z=1.27;
    function limb(x,y){
      const o=group(a,x,y,.095);
      bones.push({o,x,y});return o;
    }
    cyl(limb(0,1.23),ivory,0,0,0,.107,1.13);
    for(const s of [-1,1]){
      for(let i=0;i<2;i++)cyl(limb(s*.447,1.47-.43*i),ivory,0,0,0,.082,.452).rotation.z=s*(i?.33:-.31);
    }
    for(let i=0;i<5;i++)mesh(limb(0,1.29+i*.11),hoop,ivory,0,0,0,.51+i*.079,.6,.65).rotation.x=1.32;
    muzzle(limb(0,2.11),skullTone,ivory,0,0,0,.548,.59,.521);
    batch(rack);batch(claw);
    return {a,pose(t){
      const phase=t%6;
      for(const [i,{o,x,y}] of bones.entries()){
        const u=smooth((phase-i*.291)/1.06)-smooth((phase-5.2)/.71);
        o.position.set(x*u+(i%2?.64:-.64)*(1-u),.48+(y-.48)*u,.095);
        o.rotation.z=(1-u)*(i%2?1:-1)*1.84;
      }
      claw.position.set(.84*cos(t*pi/3),2.86-.75*cos(t*pi/3)**6,.51);
    }};
  }
  function graveStage(survivor){
    const set=new T.Scene(),stone=group(set),shot=filmCamera(.92);
    set.background=new T.Color(0x0b0912);
    set.fog=new T.FogExp2(0x19111c,.114);
    const fire=new T.PointLight(0xffad59,8,7),moon=new T.DirectionalLight(0x94bcff,2.37);
    moon.position.set(-3,6,-3);set.add(fire,moon,new T.HemisphereLight(0xffdfcc,0x836270,.64));
    for(let j=-5;j<=5;j++){
      box(stone,0x514c4c,j*1.26,-.1,0,1.245,.19,11);
      for(let i=0;i<10;i++)box(stone,0x373439,j*1.26+(i%2)*.63,.24+i*.5,-3.3,1.245,.487,.5);
    }
    for(let i=-1;i<=1;i++)arch(stone,i*3.51,0,-2.61,1.58,2.63);
    for(const s of [-1,1])for(let i=0;i<6;i++){
      const h=.29+.21*cos(i*4);
      cyl(stone,ivory,s*(1.37+i*.129),h/2,-.63,.109,h);
      tip(stone,0xffc072,s*(1.37+i*.129),h+.084,-.63,.081,.22,.076,false);
    }
    batch(stone);
    const grave=tomb(set),machine=sorting(set);
    machine.a.position.set(-3.64,0,-1.74);
    const {wake,catHead}=survivor(set);
    wake.position.set(1.19,.047,.147);wake.rotation.y=-1.42;
    cyl(wake,stitched,0,.57,0,.579,.936);
    const {bird,body,winder,wings}=prologue.songbird(set);
    bird.position.set(0,.902,1.123);
    const glove=group(set);
    ball(glove,hide,0,0,0,.24,.137,.22);
    for(let i=0;i<4;i++)ball(glove,stitched,-.139,0,.062*i-.093,.208,.075,.057);
    cyl(glove,stitched,.287,.056,0,.147,.513).rotation.z=-1.37;
    batch(glove);
    return {draw(t){
      const u=smooth((t-11.45)/2.75);
      grave.open(u);
      machine.pose(t+.53);
      wake.visible=t>=4.92;
      catHead.rotation.set(.16+.51*u,-.53+.93*u,-.12);
      glove.visible=t>10.9&&t<14.34 || t>=19;
      glove.position.set(t<19?.692-.887*u:.54+.47*smooth((t-19)/.9),1.152+.089*sin(pi*u),t<19?.72:1.13);
      bird.visible=t>=19;
      const ask=[20.1,20.64,21.18].reduce((a,b)=>a+Math.exp(-((t-b)**2)/.011),0);
      body.rotation.z=.29*ask;winder.rotation.y=t*3.5;
      wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(.35+ask*.57));
      fire.position.set(t<4.92?-3.26:.45,t<4.92?1.83:2.38,1.42);
      fire.intensity=8+.32*sin(21*t);
      if(t<4.92)shot.move(t,0,4.92,[-4.8,1.38,2.79,-3.64,1.4,-1.74,39],[-3.38,1.7,1.66,-3.64,1.58,-1.74,38]);
      else if(t<8)shot.move(t,4.92,8,[-1.95,2.4,4.44,.15,1.24,0,37],[-1.49,2.46,3.54,.2,1.39,0,37]);
      else if(t<11.45)shot(0,1.92,2.29,0,1.83,-.96,41);
      else if(t<14.34)shot(.42,2.36,3.85,.13,1.22,.18,43);
      else if(t<19)shot.move(t,14.34,19,[0,4.78,.93,0,.14,.12,41],[.18,3.87,.39,0,.14,0,41]);
      else if(t<23.1)shot(.24,1.39,2.17,0,1.091,1.13,38);
      else shot(-.03,1.47,1.2,1.19,1.55,.147,32);
      renderer.render(set,camera);
    },dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}};
  }
  function ossuary(){
    const grave=tomb(world),machine=sorting(world);
    grave.a.position.set(10.03,elevation(1,1,4),-10.55);grave.a.rotation.y=-1.24;grave.a.scale.setScalar(.62);
    machine.a.position.set(-10.35,elevation(1,1,0),-10.6);machine.a.rotation.y=1.27;
    place(8.27,elevation(1,1,4),-10.42,2.1,"MORROW · 317. The lid was heavier than I expected.");
    place(-8.22,0,-10.51,2.04,"Skulls on the left. Long bones on the right. A copper a head.");
    motion.push(t=>{
      machine.a.visible=grave.a.visible=p.z>-16;
      if(machine.a.visible)machine.pose(t);
    });
    // The relief and the prisoner are flush against the first central pier.
    const a=group(world,0,0,-12.63), stone=group(a);
    frame(group(stone,0,1.77,0),1,3.22,3.17);
    const dead=group(stone,-1.04,.04,.29);
    ball(dead,ivory,0,.52,0,.54,.23,.39);
    cyl(dead,skullTone,0,.99,0,.13,1.04);
    for(let i=0;i<6;i++)mesh(dead,hoop,ivory,0,1.39-i*.114,0,.78-i*.046,.57,.65).rotation.x=1.38;
    for(const s of [-1,1]){
      cyl(dead,ivory,s*.26,.48,.26,.12,.68).rotation.x=1.55;
      ball(dead,skullTone,s*.26,.5,.56,.18);
      cyl(dead,ivory,s*.31,.26,.65,.1,.56).rotation.x=-.42;
      box(dead,skullTone,s*.32,.056,.88,.17,.1,.36);
    }
    const head=muzzle(dead,skullTone,ivory,.13,1.76,0,.57,.68,.56);
    head.rotation.set(.08,1,-.28);
    cyl(dead,ivory,-.39,.99,.1,.111,.87).rotation.z=-.22;
    cyl(dead,ivory,-.39,.55,.37,.09,.54).rotation.x=1.55;
    cyl(dead,ivory,.48,1.21,.1,.13,.61).rotation.z=.91;
    for(let i=0;i<5;i++)
      box(stone,ink,.05+i*.064,1.23,.032,.029,.28+.06*sin(i),.027).rotation.z=-.24;
    batch(stone);
    const arm=group(a,-.34,1.055,.4);
    cyl(arm,ivory,.145,.28,-.091,.102,.66).rotation.set(-.34,0,-.47);
    ball(arm,skullTone,.29,.57,-.19,.21);
    for(let i=0;i<3;i++)cyl(arm,ivory,.29+i*.052,.62,-.261,.046,.23).rotation.x=-1.05;
    batch(arm);
    place(0,0,-10.51,2.39,"He still turns the key. “How many times do I have to die before they let me out?”");
    let beat=0,scrape=4.8;
    world.userData.keepsake={step(dt){
      if(p.z < -48 && p.z > -62 && p.x>3){
        const prev=scrape;
        scrape=(prev+dt)%4.8;
        if(scrape<1.78 && (prev>scrape || Math.floor(prev/.61)!==Math.floor(scrape/.61)))
          strikeSound("scratch",.91+.08*scrape,.18);
      }else scrape=4.8;
      if(gap(a.position)>7.5 || p.z<a.position.z)return;
      const prev=beat;
      beat=(beat+dt)%4;
      if(beat<1.6 && (prev>beat || Math.floor(prev/.55)!==Math.floor(beat/.55)))
        strikeSound("iron",.44,.19);
    }};
    motion.push(()=>{
      a.visible=p.z>-12.85 && p.z<4;
      arm.rotation.z=beat<1.65?-.34*abs(sin(pi*beat/.55)):0;
    });
  }
  function soulWindow(g){
    const a=group(g,0,1.62,.02);
    frame(a,2,1.87,2.97);
    for(const s of [-1,1]){
      cyl(a,steel,s*.86,.12,.11,.08,3.16);
      for(let j=0;j<3;j++)cyl(a,brass,s*.86,j*1.27-1.11,.11,.16,.12);
    }
  }
  // Distinguish the confiscated bird from the wedding present even in profile.
  function ribbon(b){
    const tie=group(b,-.154,.181,0);
    tie.name="The red-thread bird";
    for(const s of [-1,1]){
      mesh(tie,hoop,0xe42924,0,0,s*.081,.11,.13,.099,false);
      mesh(tie,gem,0xc41526,-.097,-.039,s*.09,.26,.061,.043,false).rotation.z=s*.31;
    }
  }
  function companion(parent,x,y,z,size){
    if(!rescued)return null;
    const b=perch(parent,x,y,z,size);
    ribbon(b.bird);
    return b;
  }
  function freight(parent){
    const a=group(parent),wood=group(a);
    // The customs tag conceals an older seal. The occupant is packed upright.
    box(wood,oak,0,1.27,-.286,1.29,2.52,.184);
    const dead=group(wood,0,.026,-.036);
    muzzle(dead,deadTone,stitched,0,2.052,.106,.57,.67,.584).rotation.z=-.36;
    ball(dead,stitched,0,1.297,0,.829,1.11,.575);
    for(const s of [-1,1]){
      box(wood,oak,s*.594,1.27,0,.122,2.55,.716);
      box(wood,steel,s*.594,1.27,.356,.071,2.55,.034);
      box(wood,oak,0,1.27+s*1.214,0,1.3,.119,.712);
      cyl(dead,hide,s*.163,.572,0,.29,1.05);
      cyl(dead,ivory,s*.168,1.41,.271,.111,.665).rotation.z=-s*.959;
    }
    for(let i=0;i<5;i++)box(wood,boards,0,.22+i*.291,.39,1.31,.282,.088);
    for(const y of [.35,1.13,1.66])box(wood,brass,0,y,.459,1.35,.072,.054);
    for(const s of [-1,1]){
      const tag=group(wood,.12*s,1.14+.24*s,.544+.078*s);
      tag.rotation.z=.21*s;
      box(tag,ivory,0,0,0,.809,.366,.029);
      for(let j=0;j<3;j++)box(tag,ink,-.105,j*.067,.022,.32+.115*sin(s+j),.027,.013);
      mesh(tag,gem,s<0?0x1b8c81:0xb81928,.239,-.067,.041,.197,.224,.088);
    }
    batch(wood);return a;
  }
  function customs(){
    const coffin=freight(world);coffin.position.set(9.93,0,-10.65);coffin.rotation.y=-1.24;
    const desk=group(world,-5.95,0,-11.86);desk.rotation.y=.62;
    box(desk,boards,0,.405,0,1.27,.81,.774);
    for(let i=-1;i<=1;i++){
      const paper=group(desk,i*.327,1.11+i*.06,.155);
      paper.rotation.x=-.58;paper.rotation.z=i*.16;
      box(paper,ivory,0,0,0,.46,.697,.029);
      for(let j=0;j<4;j++)box(paper,ink,0,.204-.079*j,.019,.306,.032,.01);
      cyl(paper,red,.062,-.173,.054,.188,.067).rotation.x=pi/2;
      mesh(paper,gem,gold,.062,-.173,.093,.092,.13,.047);
    }
    batch(desk);
    place(-4.75,0,-10.72,1.77,"Permits for a second life. Three different names. The same thumbprint.");
    place(8.63,0,-10.72,1.83,"The coffin says Orrel. The tag on his wrist says Linn.");
    const wares=group(world,5.97,0,-15.39);
    box(wares,boards,0,.228,0,.614,.456,1.44);
    for(let i=-1;i<=1;i++){
      const jar=group(wares,0,.46,.452*i);
      cyl(jar,steel,0,.31,0,.39,.62);
      picture(jar,2,-.164,.31,.116,.277,.47).rotation.y=-.95;
      for(const y of [.04,.59])cyl(jar,brass,0,y,0,.432,.072);
      cyl(jar,red,0,.691,0,.229,.149);
    }
    batch(wares);
    place(4.4,0,-15.08,1.88,"The jars are priced by the hour. “I buy memories. Cash on waking.”");
    motion.push(()=>{desk.visible=coffin.visible=p.z>-16;wares.visible=p.z>-21;});
  }
  function escapementStage(survivor){
    const set=new T.Scene(),fixed=group(set),shot=filmCamera(.89);
    set.background=new T.Color(0x080716);
    set.fog=new T.FogExp2(0x18111b,.103);
    const key=new T.PointLight(0xffbf76,7,6),rim=new T.DirectionalLight(0x83aacc,2.9);
    rim.position.set(-2,3,-4);set.add(key,rim,new T.HemisphereLight(0xffdbac,0x522854,.66));
    for(let i=-5;i<=5;i++){
      box(fixed,boards,i*.88,-.067,0,.867,.13,9);
      for(let j=0;j<9;j++)box(fixed,0x514c4c,i*.91+.455*(j%2),j*.47,-3,.9,.455,.54);
    }
    for(const s of [-1,1]){
      arch(fixed,s*2.15,0,-2.36,1.72,2.8);
      const cargo=freight(set);
      cargo.position.set(s*2.58,0,-1.62);cargo.rotation.y=-s*.47;
    }
    const {b:captive}=birdcage(set,true);
    const {wake,catHead}=survivor(set);
    wake.position.set(-1.41,.14,.67);wake.rotation.y=1.28;
    cyl(wake,stitched,0,.56,0,.58,.933);
    box(fixed,oak,0,.391,1.69,3.98,.787,.999);
    const own=perch(set,-.616,.79,1.73,1.27,true);
    const gears=[],{wheel}=prologue.clockwork(gears);
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const part=wheel(set,s*(1.17+.28*i),1.31+.413*(i%2),-.78,.35+i*.021,14+i,.3*s);
      part.rotation.y=-s*.33;
    }
    // A clipped tooth hangs on the pallet for one extra beat.
    const dial=group(set,.615,1.18,1.63);
    cyl(fixed,ink,.615,1.18,1.544,.728,.044).rotation.x=pi/2;
    mesh(fixed,hoop,brass,.615,1.18,1.581,.718);
    cyl(fixed,steel,.615,.981,1.51,.091,.388);
    mesh(dial,hoop,brass,0,0,0,.507);
    mesh(dial,hoop,steel,0,0,0,.35);
    for(let i=0;i<12;i++){
      const angle=i*pi/6;
      box(dial,i?0xc68a44:0xffe6a3,.259*sin(angle),.259*cos(angle),0,.052,i?.118:.05,.071).rotation.z=-angle;
      if(i%2===0)box(dial,gold,.122*sin(angle),.122*cos(angle),0,.023,.24,.046).rotation.z=-angle;
    }
    mesh(dial,gem,red,0,0,.043,.126,.126,.067);
    const pallet=group(set,.873,1.533,1.663);
    box(pallet,steel,-.13,0,0,.343,.032,.042);
    mesh(pallet,gem,ivory,-.258,-.032,0,.057,.118,.049);
    batch(fixed);batch(dial);batch(pallet);
    const beat=(t,at)=>Math.exp(-((t-at)**2)/.012);
    return {draw(t){
      const ticks=clamp((t-4.4)/.231,0,12),answer=beat(t,19.12);
      const call=beat(t,13.63)+beat(t,14.26)+beat(t,14.89);
      dial.rotation.z=(Math.floor(ticks)+smooth((ticks%1)*3))*pi/6;
      pallet.rotation.z=.16*abs(sin(ticks*pi))+.26*smooth((t-7.18)/.2);
      for(const [g,r] of gears)g.rotation.z=t*r;
      own.animate(t,call);captive.animate(max(0,t-19),answer);
      captive.bird.rotation.y=pi+.39+.42*smooth((t-18.89)/.44);
      catHead.rotation.set(.46-.42*smooth((t-15)/3),-.61*smooth((t-19.2)/1.07),-.124*answer);
      key.position.set(-.37,1.92,t>=4.4 && t<8.72?2.61:2.24);
      key.intensity=(t>=4.4 && t<8.72?5:9)+.19*sin(18*t)+answer*2;
      if(t<4.4)shot.move(t,0,4.4,[-1.28,2.43,6.42,0,1.27,0,44],[.71,1.91,4.94,0,1.23,.56,44]);
      else if(t<8.72)shot(.827,1.52,2.77,.615,1.246,1.63,42);
      else if(t<12.93)shot(.69,1.62,4.44,-.25,1.03,.82,39);
      else if(t<15.52)shot(-.43,1.266,2.94,-.616,1.03,1.73,37);
      else if(t<20.74)shot.move(t,15.52,20.74,[.11,1.35,2.54,0,.976,0,41],[.02,1.22,2.31,0,.974,0,43]);
      else if(t<24.65)shot(-.57,1.74,1.77,-1.41,1.613,.67,33);
      else shot(-.86,1.83,4.8,0,1.11,.44,41);
      renderer.render(set,camera);
    },dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}};
  }
  function birdcage(parent,film=false){
    const a=group(parent), cage=group(a);
    for(const y of [.23,2.09]){
      if(y<1)cyl(cage,oak,0,y,0,2.29,.19);
      mesh(cage,hoop,brass,0,y,0,2.16,1.48,1.21).rotation.x=pi/2;
    }
    for(let i=-4;i<=4;i++){
      const angle=i*pi/6;
      cyl(cage,brass,1.08*sin(angle),1.16,-.66*cos(angle),.066,1.85);
    }
    box(cage,ink,0,1.16,-.54,2.15,1.79,.11);
    mesh(cage,hoop,brass,0,1.13,-.46,1.57);
    box(cage,steel,0,.47,0,1.7,.11,.17);
    batch(cage);
    const doors=[-1,1].map(s=>{
      const door=group(a,s*1.03,1.15,.42);
      for(let i=0;i<2;i++)cyl(door,brass,-s*(.11+i*.5),0,.09,.049,1.75);
      for(const k of [-1,1])box(door,brass,-s*.515,k*.815,.09,1.03,.089,.08);
      mesh(door,gem,gold,-s*1.02,-.55,.09,.144,.51,.19);
      batch(door);return door;
    });
    const b=perch(a,0,.53,0,film?2.45:3.48,film);
    ribbon(b.bird);
    return {a,doors,b};
  }
  function vault(){
    customs();
    const {a,doors,b}=birdcage(world);
    a.position.z=-7.78;
    const pos=new T.Vector3(0,1.12,-7.21);
    lightPool(0,1.34,-6.55,0xffbb69,4.4,4.6,false);
    let elapsed=0, pulse=0, note=0, flight=0, open=false;
    world.userData.keepsake={
      strike(m,shaft,nearest){
        if(open || p.z<-8.35 || p.y>1.8 || gap(pos)>4.4)return;
        if(m.radial ? gap(pos)>3.58 : shaft.closestPointToPoint(pos,true,nearest).distanceTo(pos)>1.04)return;
        open=rescued=true;
        strikeSound("iron",1.3,.28);
        knell(bonePitches[0]*4,.62,1.21);
        ring(pos,0xffd67b,1.35);
        story("“Always.” The bird makes for the Belfry.");
      },
      step(dt){
        pulse=max(0,pulse-dt*3.2);
        if(open){flight=min(1,flight+dt/2.5);return;}
        if(p.z<-8.4 || gap(pos)>8)return;
        elapsed+=dt;
        if(note<3 && elapsed>=.2+.63*note){
          knell(bonePitches[note]*4,.49,.79);
          pulse=1;
          ring(pos,0xffdd85,.55+.13*note);
          if(++note===1)story("Three notes. Strike the birdcage to answer.");
        }
      }
    };
    motion.push(t=>{
      a.visible=(p.z>-8.46 || (open && flight<1)) && p.z<9;
      if(!a.visible)return;
      const f=smooth((flight-.09)/.91);
      doors.forEach((o,i)=>o.rotation.y=(i?1:-1)*1.95*smooth(flight*6));
      b.bird.visible=flight<1;
      b.bird.position.set(6*f*f,.53+7*f*f+.57*sin(pi*f),2.35*sin(f*pi)-3*f*f);
      b.bird.rotation.y=f*1.22;
      b.animate(t,pulse,open?1:0);
    });
  }
  function belfry(){
    // The register unfolds only once the second court has fallen silent.
    const {x,y,z}=door.position, desk=group(world,x+4.69,y,z+.25);
    desk.name="Vesper’s register";
    const stand=group(desk), binding=group(desk,0,2.27,0);
    binding.rotation.x=-.57;
    binding.rotation.y=-.19;
    box(stand,boards,0,.98,-.53,4.55,2.02,.52);
    for(const s of [-1,1]){
      cyl(stand,steel,s*1.95,.88,0,.36,1.76);
      for(const h of [.22,1.39])cyl(stand,brass,s*1.95,h,0,.54,.19);
      for(let i=0;i<8;i++){
        const link=mesh(stand,hoop,brass,s*(.42+.2*i),.71+.1*(i-4)**2*.38,.86,.27,.39,.39);
        link.rotation.set(0,i%2*.91,s*1.2);
      }
    }
    box(stand,oak,0,1.08,.44,4.99,.18,1.19);
    muzzle(stand,skullTone,ivory,0,.82,.96,.78,.87,.71);
    batch(stand);
    const leaves=[-1,1].map(s=>{
      const leaf=group(binding);
      box(leaf,crest,s*1.13,0,0,2.26,2.89,.24);
      box(leaf,ivory,s*1.094,0,.18,2.16,2.71,.19);
      if(s>0)picture(leaf,3,1.1,0,.29,2.09,2.68);
      else {
        for(let i=0;i<11;i++){
          for(let j=0;j<3;j++)
            box(leaf,ink,-1.84+j*.55,i*.18-.91,.28,.31+.19*sin(i+7*j),.051,.017);
        }
        for(const k of [-1,1])box(leaf,red,-1.13,0,.31,.12,2.73,.038).rotation.z=k*.61;
      }
      for(const k of [-1,1])mesh(leaf,gem,gold,s*2.15,k*1.31,.28,.31,.43,.12);
      batch(leaf);return leaf;
    });
    const nib=group(binding,1.3,-1.09,.34);
    cyl(nib,brass,.3,.49,0,.06,1.26).rotation.z=-.55;
    mesh(nib,gem,ink,.68,1.14,0,.29,1.12,.18).rotation.z=-.55;
    const b=companion(desk,-1.76,3.55,-.72,2.6);
    let rise=0, read=false;
    desk.visible=false;
    world.userData.keepsake={step(dt){
      if(p.z>z+20 || enemies.some(e=>e.vesper))return;
      rise=min(1,rise+dt*.71);
      if(!read && p.z<z+11 && abs(p.x-2)<6){
        read=true;
        story("One line for me. A hundred pages of returns, claims and corrections for Morrow.");
        knell(bonePitches[0],.55,1.6);
      }
    }};
    motion.push(t=>{
      desk.visible=rise>0 && p.z<z+26;
      if(!desk.visible)return;
      desk.position.y=y-4.3*(1-smooth(rise*1.78));
      leaves.forEach((leaf,i)=>leaf.rotation.y=(i?1:-1)*(-1.48+1.39*smooth((rise-.32)/.68)));
      nib.visible=rise>.62;
      nib.position.x=1.38+.31*sin(3*t)*(1-smooth(rise));
      nib.rotation.z=.13*sin(15*t)*(1-smooth(rise));
      b?.animate(t,.32*abs(sin(t*4)));
    });
  }
  // Two fresh niches above the bridge. Someone has bricked in
  // the occupants with their wine. Nails rake the mortar below the eastern slit.
  function niches(){
    for(const s of [-1,1]){
      const x=s*8.8;
      const wall=group(stat,x,1.22,-61.04);
      wall.scale.y=.48;
      box(wall,ink,0,1.16,0,3.8,2.24,.15);
      for(let j=0;j<5;j++)for(let i=-1;i<=1;i++){
        if(j===3 && !i)continue;
        box(wall,(i+j)%3?0x514c4c:0x373439,1.17*i+.18*(j%2),.24+.44*j,.12,1.14,.42,.24);
      }
      for(const k of [-1,1]){
        box(wall,steel,k*1.72,1.18,.24,.12,2.29,.09);
        mesh(wall,hoop,brass,k*.59,1.05,.29,.26);
        for(let i=0;i<5;i++)
          mesh(wall,hoop,steel,k*(.58-.075*i),.91-i*.153,.31,.16,.23,.22).rotation.y=i%2;
      }
      const bottle=group(wall,1.13,.052,.47);
      bottle.rotation.z=.14*s;
      cyl(bottle,0x354932,0,.39,0,.38,.76);
      ball(bottle,0x354932,0,.75,0,.36,.33,.36);
      cyl(bottle,0x354932,0,.97,0,.15,.41);
      cyl(bottle,red,0,1.18,0,.19,.16);
      cyl(bottle,ivory,0,.42,0,.395,.27);
      mesh(bottle,gem,red,0,.42,.21,.17,.22,.11);
      if(s>0){
        const nails=group(world,x+.18,1.97,-60.72);
        for(let i=0;i<3;i++){
          tip(nails,ivory,i*.081-.09,0,0,.063,.272,.088).rotation.x=.64;
          box(wall,0x601422,.09+i*.081,1.19,.25,.037,.67,.021).rotation.z=-.064;
        }
        batch(nails);
        motion.push(t=>{
          nails.visible=p.z>-61 && p.z<-42;
          nails.position.y=1.97-.183*abs(sin(t*5.15));
        });
        const gaze=group(world,x+.18,1.97,-60.93);
        for(const k of [-1,1]){
          ball(gaze,0xffddb4,k*.2,0,0,.15,.073,.059,false);
          ball(gaze,ink,k*.2,0,.031,.048,.077,.031);
        }
        motion.push(t=>{
          gaze.visible=p.z>-61 && p.z<-42;
          gaze.scale.y=clamp(23*(1+sin(t*2.7)),.02,1);
          gaze.position.x=x+.18+.16*sin(t*1.9);
        });
      }
    }
    place(8.8,1.22,-58.97,2.1,"The same wine. Wet mortar. Someone is scratching from inside.");
  }
  function ferry(){
    // In the cut beside the Drowned Quay, never on a landing.
    const boat=group(world,-4.47,-1.16,-117.85);
    for(let i=-3;i<=3;i++){
      const w=2.84-.20*i*i;
      box(boat,boards,0,.046*i*i,i*.92,w,.27,.96);
      for(const s of [-1,1])
        box(boat,oak,w*.48*s,.41+.046*i*i,i*.92,.17,.82,1.25).rotation.set(0,-s*i*.2,-s*.2);
    }
    for(const x of [-.97,.97])cyl(boat,oak,x,1.93,0,.16,3.91);
    box(boat,oak,0,3.61,0,2.92,.17,.2);
    for(let i=-2;i<=2;i++){
      const a=group(boat,i*.41,3.61,0);
      a.rotation.z=.09*sin(i*7);
      const h=.63+.31*((i+2)%3);
      cyl(a,steel,0,-h/2,0,.044,h);
      mesh(a,hoop,gold,0,-h,0,.39);
      cyl(a,brass,0,-h-.56,0,.081,.79);
      for(const k of [0,1])box(a,gold,.089,-h-.89+k*.16,0,.25,.08,.105);
    }
    for(let i=0;i<3;i++){
      const jar=group(boat,(i-1)*.52,.23,1.1+(i%2)*.71);
      cyl(jar,steel,0,.45,0,.66,1);
      picture(jar,2,0,.46,.34,.61,.88);
      for(const y of [0,.91])cyl(jar,brass,0,y,0,.75,.115);
      cyl(jar,oak,0,1.04,0,.29,.27);
    }
    mesh(boat,gem,0xffb15a,0,3.87,0,.19,.53,.19,false);
    lightPool(-4.37,1.45,-115.3,0xffb55b,12,6.42,false);
    batch(boat);
    motion.push(t=>{
      boat.visible=abs(p.z+117.85)<23;
      boat.rotation.set(.04*sin(1.7*t),-.34,.048*sin(2*t));
      boat.position.y=-1.16+.19*sin(1.46*t);
    });
  }
  function archive(){
    // The volumes hang in the open shafts beside the high crossing.
    for(const s of [-1,1]){
      const rack=group(stat,s*5.36,13.42,-78.95);
      box(rack,oak,0,6.32,0,4,.28,.41);
      for(let k=-1;k<=1;k++){
        const a=group(rack,k*1.27,1.59+.87*((k+s+3)%3),0);
        a.rotation.y=-s*.39;
        const h=6.3-a.position.y;
        cyl(a,steel,0,h/2,0,.062,h);
        mesh(a,hoop,brass,0,.92,0,.33);
        const book=group(a);
        book.rotation.z=.18*sin(k*2+s);
        box(book,ivory,0,0,0,1.02,1.54,.41);
        for(const side of [-1,1]){
          box(book,crest,0,0,.23*side,1.14,1.66,.08);
          box(book,brass,0,.55*side,0,1.16,.11,.58);
        }
        box(book,hide,-.56,0,0,.16,1.66,.51);
        mesh(book,hoop,gold,0,0,.29,.61);
        muzzle(book,skullTone,ivory,0,.025,.32,.38,.45,.32);
      }
    }
    place(0,13.42,-81,1.95,"Vesper keeps the dead in alphabetical order.");
  }
  function dress(n){
    if(n===0)rescued=false;
    if(n===0 || n===13)hearth(n===13);
    if(n===1){ossuary();niches();}
    if(n===2){vault();ferry();}
    if(n===3){belfry();archive();}
    if(n===7){
      for(const [i,side] of [[0,1],[6,-1],[12,-1],[18,1],[18,-1],[27,1],[32,-1]]){
        const q=platforms.find(q=>q.needleIndex===i);
        const g=group(stat,q.x+side*(q.w*.5+1.49),q.y,q.z-1.6);
        g.rotation.y=-side*.64;
        sanctuaryRoot(g,side);
      }
    }
  }
  return {dress,soulWindow,graveStage,escapementStage,companion};
})();

// A pierced pier is repeated in the memory and at the refuges. All branches
// sit beyond the cap rim and share the Rootfall leaf mesh.
function sanctuaryRoot(g,side){
  for(let i=0;i<6;i++){
    const block=group(g,.09*sin(i*3),i*1.02-2.61,0);
    block.rotation.z=.074*sin(i*4);
    box(block,basalt,0,0,0,1.47,.99,1.33);
    box(block,brass,0,.36,0,1.53,.053,1.4);
  }
  for(const s of [-1,1]){
    let a=[0,-4,.59];
    for(let i=0;i<10;i++){
      const b=[s*(.55+.33*sin(i*1.36)),i*.85-3.23,.71+.29*cos(i*1.37)];
      sinew(g,surfaceMaterial(0x9b1920),a,b,.42-.023*i);
      ball(g,0x861124,...b,.46-.023*i);
      if(i===5||i===8){
        for(let j=0;j<5;j++){
          const leaf=belfryPart(g,rootLeaf,"vineLeaf",...b,.94,1.32,1.56);
          leaf.rotation.set(-.76+.32*j,pi+s*(j*.56-1.09),.27*side);
        }
      }
      a=b;
    }
  }
  mesh(g,hoop,brass,0,1.67,.82,1.34,1.34,.62);
  muzzle(g,maw,tendon,0,1.67,.91,.89,.93,.53);
}

// A bell, a breathing tube and a separate glass for the intercepted return.
function dockCoffin(parent){
  const g=group(parent),wood=group(g);
  box(wood,oak,0,0,0,1.31,.68,2.81);
  box(wood,boards,0,.38,0,1.42,.13,2.93);
  for(const s of [-1,1])box(wood,brass,0,.08,s*.86,1.44,.78,.12);
  cyl(wood,steel,0,1,-.82,.076,1.28);
  box(wood,brass,0,1.6,-.54,.1,.11,.68);
  boneHead(wood,0,.47,.74,.72);
  for(let k=0;k<4;k++)relicPart(wood,tube,"bone",-.48+k*.087,.46,.31,.06,.37,.06).rotation.x=-.48;
  for(const y of [.5,1.02])cyl(wood,brass,.48,y,.08,.36,.077);
  for(const x of [.33,.63])cyl(wood,steel,x,.76,.08,.041,.53);
  batch(wood);
  const bell=group(g,0,1.56,-.27);
  relicPart(bell,cone,"amber",0,-.22,0,.46,.54,.46);
  relicPart(bell,round,"nick",0,-.5,0,.15,.15,.15);
  relicPart(bell,hoop,"amber",0,-.449,0,.49,.49,.8).rotation.x=pi/2;
  mesh(bell,gem,0xffac43,0,-.52,0,.11,.22,.11,false);
  const soul=mesh(g,gem,0x74ffe2,.48,.76,.08,.19,.33,.2,false);
  return {g,bell,soul};
}
function dockFreight(){
  const cargo=[];
  for(const s of [-1,1]){
    const crane=group(stat,s*12.98,0,12);
    cyl(crane,oak,0,.81,0,.58,9);
    box(crane,oak,s*1.52,4.92,0,4.57,.42,.49);
    for(let i=0;i<3;i++)mesh(crane,hoop,brass,s*(.42+i*1.2),4.61,.14,.74,.74,.37);
    for(let i=0;i<3;i++){
      const box=dockCoffin(world);
      const x=s*(i?6.18:15.9),z=i?2-i*9:12;
      box.g.position.set(x,0,z);
      if(!i)for(const d of [-1,1])cyl(box.g,hide,0,2.71,d*.86,.062,4.58);
      cargo.push({...box,x,z,i,s});
    }
  }
  return time=>{
    for(const {g,bell,soul,x,z,i,s} of cargo){
      g.visible=abs(p.z-z)<32;
      if(!g.visible)continue;
      g.position.y=i?harborWaterY+.31+.12*sin(time*2+i):.18+1.23*sin(time*.78+s);
      g.position.z=i?z+3.1*sin(time*.34+i+s):z;
      g.rotation.z=.065*sin(2*time+s);
      bell.rotation.z=.29*sin(time*5+i);
      soul.position.y=.76+.053*sin(time*4+s);
    }
  };
}

// The shell tries to swallow the exposed fish. Its own plates shear off the jaw.
function splitMaul(e){
  const m=e.maul,base=e.a.position.y;
  const torn=group(e.a);
  const chunks=Array.from({length:28},(_,i)=>mesh(torn,gem,i%6?0x960c23:boneTone,0,0,0,.11,.26,.12));
  strikeSound("iron",.57,.57,.37);strikeSound("gurgle",.67,.65,.42);
  return t=>{
    const shut=smooth((t-.18)/.19),burst=smooth((t-.37)/.5),sink=smooth((t-1.42)/.74);
    maulPose(e,1-.94*shut);
    m.fish.visible=true;
    m.fish.position.set(1.7*burst,1.16+1.79*sin(pi*burst)-.77*burst,2.1-.94*shut+.91*burst);
    m.fish.rotation.z=burst*4.76+.15*sin(t*24)*(1-sink);
    m.jaw.rotation.x=.43+2*burst;
    m.jaw.position.y=-.058-1.18*burst;
    m.carapace.rotation.x=-.2-1.39*burst;
    for(const [i,plate] of m.plates.entries()){
      plate.position.x+=(i?1:-1)*2.71*burst;
      plate.position.y+=1.38*sin(pi*burst)-.77*burst;
      plate.rotation.z+=(i?1:-1)*4.41*burst;
    }
    torn.visible=t>=.37;
    chunks.forEach((c,i)=>{
      const u=max(0,t-.37),v=min(u,.74+i%4*.061);
      c.position.set(3.13*sin(i*7)*v,max(.06,1.3+(3+i%5)*u-10*u*u),1.31+2.67*cos(i*7)*v);
      c.rotation.z=i+u*6;
    });
    e.a.position.y=base-3.8*sink;
  };
}

// The same nested cage in the court and in the thief's hands.
function crownInstrument(a){
  for(let i=0;i<3;i++){
    const ring=group(a);
    ring.rotation.y=i*pi/3;
    relicPart(ring,hoop,i===0?"amber":"iron",0,0,0,1.72,1.72,1.72);
    for(const s of [-1,1]){
      relicPart(ring,gem,"nick",s*.84,0,0,.19,.29,.15);
      mesh(ring,gem,0x86ffdb,s*.86,0,.074,.071,.149,.061,false);
    }
  }
  relicPart(a,gem,"amber",0,0,0,.84,1.46,.84);
  for(const s of [-1,1]){
    muzzle(a,iris,tendon,0,0,s*.31,.51,.57,.23).rotation.y=s<0?pi:0;
    for(let i=-1;i<=1;i++)
      relicPart(a,cone,"amber",i*.17,s*.83,0,.14,i?.35:.62,.14).rotation.z=(s<0?pi:0)-i*.26;
  }
  batch(a);
}

// Cut power to the brass rings. The living pulse has a separate clock.
function captiveSky(parent){
  const stars=group(parent),lights=[],bands=[];
  for(let k=0;k<3;k++){
    const ring=group(stars),r=1.28+.46*k;
    mesh(ring,hoop,brass,0,0,0,2*r,2*r,.36);
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      box(ring,steel,r*sin(a),r*cos(a),0,.085,.23,.09).rotation.z=-a;
      const light=mesh(parent,gem,0x88ffe0,0,0,0,.116,.22,.11,false);
      lights.push({light,a,k,r});
    }
    batch(ring);bands.push(ring);
  }
  return (t,cut)=>{
    const dt=cut==null?-1:t-cut;
    const turn=dt<0?t:cut+.28*(1-Math.exp(-dt*3.57));
    bands.forEach((g,k)=>g.rotation.z=(k===1?-1:1)*turn*(.33+k*.12));
    for(const {light,a,k,r} of lights){
      const theta=a-bands[k].rotation.z,u=max(0,dt-k*.21-.06*a);
      light.visible=u<1.6;
      if(light.visible)light.position.set((r+u*u*1.7)*sin(theta+u*.48),r*cos(theta)+u*u*3,.13+u*.69);
    }
  };
}
function eclipseSky(q){
  const sky=group(world,q.x,q.y,q.z),cage=group(sky,0,8.15,-16.26);
  cage.scale.setScalar(1.63);
  const rotate=captiveSky(cage),roots=group(sky),beats=[];
  for(const side of [-1,1]){
    let prev=[side*.81,.05,-9.6];
    for(let j=0;j<13;j++){
      const point=[side*(.81+.14*sin(j*1.68)+j*.134),.056+max(0,j-8)*.77,-9.6-min(8,j)*.706];
      if(j)sinew(roots,surfaceMaterial(0x711625),prev,point,.18);
      beats.push({j,m:mesh(sky,gem,0xff4832,...point,.16,.13,.23,false)});
      prev=point;
    }
  }
  batch(roots);
  sky.visible=false;
  return (t,cut)=>{
    sky.visible=rangeXZ(q)<42;
    if(!sky.visible)return;
    rotate(t,cut);
    for(const {j,m} of beats){
      m.visible=cut!=null;
      m.scale.setScalar(.095+.24*max(0,cos(5*t-j*.76))**4);
    }
  };
}

// Both cameras use the actual Court rig. Times below are seconds since
// acquisition, with a negative time for organs the player has yet to open.
function throneAnatomy(c){
  const [face,gilt,,bone]=regalia;
  const pipes=group(c.body),ribs=[],drops=[],guests=[];
  const [ivory,green,red,dark]=regalia.pulses??=[0xffdfa1,0x84f2bb,0xff4841,0x190a14]
    .map(color=>new T.MeshBasicMaterial({color,fog:false}));
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const rib=group(c.body,s*2.7,17.4-i*3.35,18);
      sinew(rib,bone,[0,0,0],[s*7,2.4,.64],1.26);
      sinew(rib,bone,[s*7,2.4,.64],[s*13,3.8,-3.9],1.22,true);
      effigy(rib,round,ivory,s*7,2.4,.64,1.67,1.42,1.5);
      batch(rib);ribs.push({rib,i,s});
    }
    const point=u=>[s*(10+14*sin(u*2.41)),32-46*u,10+6*sin(3.14*u)];
    for(let i=0;i<13;i++){
      const a=point(i/13),b=point((i+1)/13);
      sinew(pipes,gilt,a,b,1.82);
      effigy(pipes,round,dark,...a,2.21);
    }
    for(let j=0;j<4;j++)drops.push({m:effigy(c.body,gem,green,0,0,0,2.35,3.7,2.35),point,j});
    for(let i=0;i<3;i++){
      const g=group(c.body,s*(5.2+i*4.68),6.5+.96*i,19.5-.46*i);
      effigy(g,round,dark,0,0,-.52,5,5.1,3.22);
      effigy(g,lichSkull,face,0,0,0,.24);
      const mouth=effigy(g,round,red,0,-1.23,1.71,1.58,.46,.58);
      guests.push({g,mouth,i,s});
    }
  }
  batch(pipes);
  return (t,[marrow,gall,heart])=>{
    for(const {rib,i,s} of ribs){
      const u=smooth((marrow-i*.49)/1.2);
      rib.visible=u>0;
      rib.scale.x=max(.001,u);rib.rotation.z=s*.51*(1-u);
    }
    for(const {m,point,j} of drops){
      m.visible=gall>=0;
      if(m.visible)m.position.set(...point((gall*.34+j*.25)%1));
    }
    for(const {g,mouth,i,s} of guests){
      const u=smooth((heart-.31*i)/.84);
      g.visible=u>0;
      if(!g.visible)continue;
      g.scale.setScalar(u);
      g.rotation.y=.27*sin(t*1.41+i*2+s);
      g.rotation.z=s*.19*cos(t*1.68+i);
      mouth.scale.y=.39+1.62*max(0,sin(7*t+2*i+s));
    }
  };
}
