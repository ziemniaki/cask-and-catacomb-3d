"use strict";

// Film actors have no simulation state. Feet at the local origin, faces toward +Z.
// The director owns the root and head. pose(seconds) animates secondary parts.
const storyCast=(()=>{
  const sides=[-1,1],wine=0x6e101c,night=0x1e1623,peacock=0x235055;
  const ring=(g,c,x,y,z,d)=>mesh(g,hoop,c,x,y,z,d);
  const cut=(g,c,x,y,z,w,h,d,r=0)=>{
    const part=mesh(g,gem,c,x,y,z,w,h,d);
    part.rotation.z=r;
    return part;
  };
  function figure(parent,y=1.6){
    const a=group(parent),torso=group(a,0,y-.56),head=group(torso,0,.56,.05);
    return {a,torso,head};
  }
  // Twin prongs, red tie and an off-centre escapement. Her thumb tests it
  // twice, then lets it unwind. The wheel uses the wedding bird's own tooling.
  function clasp(actor){
    const pin=group(actor.torso,-.19,.24,.259);
    const cog=prologue.clockwork([]).wheel(pin,0,0,.014,.096,12,1);
    for(const s of sides){
      cut(pin,ivory,.046*s,-.11,0,.032,.24,.029,s*.24);
      cyl(pin,wine,.048*s,-.19,0,.031,.33).rotation.z=s*.16;
    }
    ring(pin,0xf2bc59,0,0,.022,.171);
    ball(pin,0xffac43,0,0,.042,.044,.044,.028,false);
    const glove=group(actor.torso,-.307,-.091,.284);
    ball(actor.torso,hide,-.321,-.038,.191,.157,.161,.233);
    ring(glove,0xce9347,0,.046,.054,.091);
    ball(glove,hide,0,.116,0,.134,.31,.11);
    for(let i=0;i<4;i++)ball(glove,brass,.019+i*.025,.258-.012*i,.041,.028,.102,.049).rotation.z=-.42;
    ball(glove,ivory,.089,.21,.03,.045,.116,.044).rotation.z=-.71;
    function wind(t){
      const u=t%4.8,lift=smooth(u/.6)-smooth((u-1.42)/.55);
      const turn=smooth((u-.56)/.17)+smooth((u-1.08)/.17);
      glove.rotation.z=.87-1.18*lift+.112*sin(12*u)*lift;
      cog.rotation.z=(turn-2*smooth((u-1.5)/2.8))*pi/6;
    }
    return tailored(Object.assign(actor,{glove,wind,pose:wind}),.795);
  }
  function dress(actor,era){
    const {torso,head}=actor;
    features(head,era,0x191523);
    head.position.set(0,.622,.091);
    head.scale.set(1.11,1.08,1.04);
    if(era==="wedding"){
      for(const s of sides){
        for(let i=0;i<5;i++)
          ball(torso,0xffde9c,s*(.03+.032*i),.117+.011*i*i,.235,.029);
        cut(head,0xbe9776,s*.319,-.172,.019,.101,.98,.081,s*.194);
      }
      for(let i=-5;i<=5;i++){
        const a=i*.218;
        cut(head,i%2?0xb2846a:0xe9ce9d,.296*sin(a),-.258,-.31*cos(a),
          .119,1.08-.04*abs(i),.068,a*.12).rotation.x=.23;
      }
    }else{
      // The same woman out working. A lock pick, a short travelling hood,
      // trousers and high boots replace the train.
      for(const s of sides){
        cyl(torso,night,s*.155,-.64,0,.235,.77);
        ball(torso,hide,s*.155,-.947,.07,.247,.199,.39);
      }
      for(let i=0;i<4;i++)cut(head,night,.244+i*.074,-.197-i*.073,-.16,.135,.468,.096,.76);
      for(let i=0;i<3;i++)box(torso,brass,.28+i*.038,.03,.219,.019,.41,.023).rotation.z=.22*i;
      ball(torso,hide,.302,-.039,.212,.211,.218,.193);
      cyl(torso,hide,0,-.077,0,.67,.092,.529);
    }
    return clasp(actor);
  }
  // Painted tiles use the same flipped, nearest-sampled pixels on both renderers.
  // Shared resources survive replays. Only the actor's instances are disposable.
  let backing,pigments,cloth,lining,pleats,oculus,eyePaint;
  const profiles=new Map();
  function wardrobe(){
    if(pigments)return;
    const paint=color=>{
      const mat=new T.MeshPhongMaterial({color,flatShading:true,shininess:7,specular:0x191414});
      mat.userData.crypt=true;
      mat.onBeforeCompile=radialFog;
      return mat;
    };
    // A stroke carries the expression. Let the hollow beneath it turn with
    // the head, without adding a glossy second eye or a second set of lips.
    pigments=[0xfff8ec,0xe4eeff,0xfff6fb,0xffe6d9].map(paint);
    for(const surface of pigments){
      surface.flatShading=false;
      surface.specular.setHex(0);
      surface.emissive.setHex(0x736974);
    }
    backing=new T.MeshLambertMaterial({color:0x41242c,side:T.DoubleSide});
    backing.onBeforeCompile=radialFog;
    jungleAtlas("memories.webp?v=130",pigments,[128,128,128,128]);
    lining=[0xffedcd,0xffdda3,0xffb3bc,0xe3cfb6].map(paint);
    cloth=new Map();
    function dye(c,source,tint){
      const m=paint(tint);
      // The atlas may still be loading when the first shot begins.
      if(c===0xece5d2)m.emissive.setHex(0x756775);
      m.userData.source=source;
      cloth.set(surfaceMaterial(c,true),m);
    }
    for(const c of [wine,0x510c14])dye(c,lining[2],0xffcac1);
    for(const c of [night,0x343338,ink])dye(c,lining[1],0x827c98);
    for(const c of [peacock,0x538580])dye(c,lining[3],0x55a7a4);
    dye(0xece5d2,lining[3],0xf3edff);
    for(const c of [0xd5b794,0xe9ce9d,0xbe9776])dye(c,lining[3],0xffebcc);
    for(const c of [0x631c0b,0x351b1b,0x261e28,0x361a1a])dye(c,lining[2],0xb58d62);
    jungleAtlas("regalia.webp",lining,[128,128,128,128],source=>{
      for(const m of cloth.values())if(m.userData.source===source){
        m.map=source.map;
        m.userData.pixels=source.userData.pixels;
        m.needsUpdate=true;
      }
    });
    pleats=grid(36,5,(u,v,i)=>{
      const a=pi*(2*u-1),r=(.505-.47*v)*(i%2?.925:1.04);
      return [r*sin(a),v-.5,r*cos(a),u,v];
    });
  }
  function grid(cols,rows,sample){
    const xyz=[],uv=[],faces=[],g=new T.BufferGeometry();
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const [x,y,z,u,v]=sample(i/cols,j/rows,i,j);
      const n=xyz.length/3;
      xyz.push(x,y,z);uv.push(u,v);
      if(i&&j)faces.push(n-cols-2,n-cols-1,n,n-cols-2,n,n-1);
    }
    g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    g.setIndex(faces);g.computeVertexNormals();
    return g;
  }
  function tailored(actor,width){
    wardrobe();
    actor.torso.scale.x*=width;
    actor.torso.scale.z*=.88;
    actor.a.traverse(o=>{
      if(!o.isMesh)return;
      const dyed=cloth.get(o.material);
      if(dyed){
        o.material=dyed;
        if(o.geometry===cone)o.geometry=pleats;
      }
    });
    return actor;
  }
  // Hard edges and shallow relief keep the silhouettes readable at game scale.
  // The face tiles carry brushwork. The beak, feathers, inner faces and peeled
  // layers have their own depth and outline, even at grazing angles.
  let feather,voices;
  function plume(g,color,x,y,z,w,h,d,r,twist=0){
    feather??=grid(8,6,(u,v)=>{
      const a=2*pi*u,r=.5*(1-v)*(.11+1.94*Math.sqrt(v));
      return [r*sin(a)+.32*v*v,v-.5,r*cos(a)-.36*v*v,u,v];
    });
    const o=mesh(g,feather,color,x,y,z,w,h,d);
    o.rotation.set(0,twist,r);
    return o;
  }
  function nightbird(g,era){
    const dark=0x17121c,blue=0x292335;
    // The bird looks towards the surviving eye. Keep the gold pivot and
    // three diagonal flecks legible across the different periods.
    const bird=group(g,-.11,.083,.167);
    ball(bird,0x100d15,-.011,0,0,.207,.153,.113);
    cut(bird,0x100d15,-.046,-.057,0,.127,.225,.081,-.38);
    const beak=tip(bird,0x100d15,.089,-.033,.036,.061,.14,.065);
    beak.rotation.set(0,-.32,-1.85);
    ball(bird,0xefaf48,.012,.008,.063,.043,.043,.024,false);
    ball(bird,0xffedac,.018,.014,.076,.013,.013,.01,false);
    for(let i=0;i<6;i++){
      const tilt=.81+i*.342;
      plume(g,i%2?dark:blue,-.249-.026*sin(tilt),.072+.151*cos(tilt),.082-i*.023,
        .169,.383+.072*cos(i*3),.119,tilt,.25);
    }
    for(const s of sides)for(let i=0;i<4;i++){
      const a=s*(.218+i*.02);
      plume(g,i%2?blue:dark,a,.058-.034*i,-.126+i*.031,.179,.49-i*.014,.165,pi-s*(.18+i*.102),s*.32);
    }
    for(let i=0;i<3;i++){
      const x=.164-i*.033;
      cut(g,0xe6b553,x,.006-.029*i,.132+i*.019,.024,.029,.015,-.17);
    }
    if(era==="wedding")for(let i=0;i<5;i++)
      plume(g,i%2?0xd4a652:0xffdd94,-.223,.232+i*.017,.094,.069,.33+i*.029,.058,.61+i*.172);
    if(era==="engineer"||era==="thief"){
      const goggles=group(g,0,.247,.115);
      goggles.rotation.z=.123;
      for(const s of sides){
        const lens=group(goggles,.128*s,0,0);
        lens.rotation.y=s*.34;
        ball(lens,dark,0,0,0,.244,.212,.163);
        ring(lens,0xac7025,0,0,.081,.19);
        ring(lens,0xedd17d,0,0,.092,.166);
        ball(lens,0x51573e,0,0,.073,.155,.137,.029);
        cut(lens,0xe8c578,-.037,.033,.091,.012,.068,.009,-.58);
      }
      box(goggles,brass,0,.006,.097,.073,.033,.042);
    }
  }
  function witnesses(g,era){
    if(!voices){
      voices=sides.map(s=>{
        const mat=new T.MeshLambertMaterial({color:0xffdfce,emissive:0x73656e,side:T.DoubleSide});
        mat.userData.crypt=true;mat.onBeforeCompile=radialFog;
        // A stepped contour follows the nose, lips and chin in each tile.
        const profile=s<0?[.424,.426,.407,.38,.395,.306,.348,.372,.38,.377,.407,.46]:
          [.582,.588,.605,.621,.634,.718,.669,.632,.592,.58,.555,.537];
        const geo=grid(7,11,(u,v,i,j)=>{
          const border=profile[j],k=s<0?u:1-u;
          const x=border*(1-k)+(s<0?.703:.263)*k;
          const z=.032*sin(pi*k)+.009*cos(v*5*pi)-.034*k;
          return [(x-.5)*.274,(v-.5)*.202,z,x,.156+.798*v];
        });
        return {mat,geo};
      });
      jungleAtlas("voices.webp",[,,voices[0].mat,voices[1].mat],[0,0,96,96]);
    }
    for(const [i,s] of sides.entries()){
      const old=era==="decay"||era==="throne";
      const recess=group(g,s*.159,old?-.119:-.105,.056);
      recess.scale.set(.73,.71,.83);
      recess.rotation.y=s*.49;
      recess.rotation.z=-s*(old?.25:.088);
      const {geo,mat}=voices[i];
      ball(recess,0x140c19,0,-.012,0,.159,.294,.096);
      effigy(recess,geo,mat,0,-.011,.069);
      // The bright lip of the fracture rises in front of the smaller face.
      for(let j=0;j<3;j++)
        cut(recess,j===1?0xceb581:0x997651,s*(.081+.008*sin(j*3)),.092-.089*j,.038,
          .019,.153,.039,s*(j===0?.09:-.42));
      cut(recess,0x511725,-s*.029,.122,.063,.012,.157,.022,s*.18);
    }
  }
  function coronet(head,n){
    const g=group(head,0,.221,0);
    const h=.198+n*.056;
    for(let i=0;i<10;i++){
      const a=i*pi/5,branch=group(g,.228*sin(a),0,.211*cos(a));
      branch.rotation.y=a;
      const height=h*(i%2?.84:1.26);
      const spike=tip(branch,0xc89542,0,.44*height,.034,.094,height,.047);
      spike.rotation.x=.27;
      cut(branch,0xf6d084,0,.753*height,.061,.056,.147,.033);
      for(const s of sides){
        cut(branch,0xdda744,s*.041,.053,0,.047,.16,.037,s*.527);
        cut(branch,0xbe8939,s*.057,.007,-.009,.105,.038,.06,s*.11);
      }
    }
    cut(g,0x8e2220,0,-.017,.252,.047,.175,.038);
    batch(g);
  }
  function dowagerMasks(head,n){
    wardrobe();
    const g=group(head);
    // Each shell has a painted front, a dark lining and an independent
    // pivot. The receding faces stay visible under the raised cheek edge.
    const layers=n===0?2:3;
    for(let i=layers-1;i>=0;i--){
      const mask=group(g,-.097+.143*i,.039-.037*i,.112-.115*i);
      mask.rotation.set(.016*i,-.454+.19*i,-.011-.112*i);
      if(n===2&&i===2){
        boneHead(mask,.015,-.006,.014,.854);
        continue;
      }
      const old=i>0;
      const shell=profile(old?"ruff":"veil");
      const size=1-i*.077;
      effigy(mask,shell,pigments[old?3:2],0,0,0,size,size,1);
      effigy(mask,shell,backing,0,0,-.018,size*1.056,size*1.024,1);
      if(i===0){
        cyl(mask,0x821524,.113,-.171,.166,.012,.274,.012);
        ball(mask,0x8d1221,.113,-.317,.166,.053,.079,.053);
        ball(mask,0xffd5a5,.106,-.303,.193,.013,.013,.008,false);
      }
    }
    ball(g,0xece5d2,.048,.161,-.126,.645,.516,.522);
    for(let i=0;i<6;i++){
      const lock=group(g,.054+.19*sin(i*1.19),.238+.141*cos(i*1.19),-.082-.032*i);
      lock.rotation.z=i*1.14;
      ball(lock,0xece5d2,0,.082,-.016,.364,.326,.298);
      plume(lock,0xece5d2,0,.135,.117,.291,.488,.122,-1.178);
    }
    const crown=group(g,-.074,.243,.141);
    crown.rotation.z=.193;
    for(let i=-3;i<=3;i++){
      const a=i*.417;
      const t=tip(crown,0xd9a549,.217*sin(a),.046+.023*cos(a),.153*cos(a),.059,.208-.024*abs(i));
      t.rotation.z=-a*.588;
      cut(crown,0xcea252,.217*sin(a),.004,.162*cos(a),.136,.045,.047);
    }
    ball(crown,0x891627,0,.053,.189,.067,.108,.055);
    batch(g);
  }
  function profile(era){
    const [tile,jaw,nose,hollow,cheek]={
      wedding:[0,.84,.9,.82,.78],thief:[0,.84,.9,.82,.78],
      engineer:[0,.90,.85,.67,.67],artisan:[0,.77,1.12,.93,1],
      rebel:[0,1.08,.93,1.1,1.14],pretender:[0,.85,1.23,1.31,1.34],
      veil:[2,.88,.95,.77,1.04],ruff:[3,.76,1.22,1.41,1.28]
    }[era];
    if(!profiles.has(era)){
      // From chin to brow. The tip of the nose, lip ridges and brow project
      // beyond the eye line even when viewed in silhouette.
      const rows=[
        [-.225,.083,.101,.991],[-.201,.122,.166,.932],[-.161,.149,.158,.858],
        [-.14,.156,.163,.814],[-.126,.161,.165,.774],[-.113,.165,.164,.749],
        [-.09,.164,.161,.699],[-.064,.174,.159,.64],[-.042,.185,.164,.587],
        [-.008,.204,.174,.482],[.027,.211,.174,.382],[.052,.207,.167,.304],
        [.077,.207,.165,.241],[.098,.213,.174,.19],[.123,.217,.202,.131],
        [.164,.213,.19,.05],[.21,.198,.171,.009]
      ];
      profiles.set(era,grid(24,rows.length-1,(u,v,i,j)=>{
        const [y,w,d,t]=rows[j];
        const x=u*2-1,q=abs(x);
        const mound=(at,spread)=>Math.exp(-(((q-at)/spread)**2));
        const bone=1+(jaw-1)*clamp((.02-y)*4,0,1);
        let z=.014+(d-.014)*Math.sqrt(1-q*q);
        z+=.42*mound(0,.45)*[0,0,0,.014,.006,.02,.004,0,0,0,0,0,0,0,0,0,0][j];
        z+=.79*nose*[0,0,0,0,0,0,.019,.083,.086,.061,.039,.028,.022,.018,.009,0,0][j]*mound(0,j<9?.191:.139);
        z+=cheek*.026*mound(.59,.312)*Math.exp(-((y-.011)**2)/.0012);
        z-=hollow*.015*mound(.49,.317)*Math.exp(-((y-.077)**2)/.00044);
        z-=hollow*.012*mound(.71,.193)*Math.exp(-((y+.086)**2)/.0025);
        if(era==="rebel"&&x<0)z-=.022*mound(.38,.31);
        // Morrow's left contour recedes into the blue ground. The Dowager's
        // older face sags slightly along the direction of the painted tear.
        if(tile===0&&x<0)z-=.016*mound(.54,.32);
        const fall=tile===3?.021*mound(.59,.26)*sin(pi*v):0;
        const mouth=Math.exp(-((y+.132)**2)/.003);
        const fitted=x*(1-.241*mouth*(1-q*q));
        if(tile>1){
          z+=(tile===2?.063:.022)*mound(0,.154)*Math.exp(-((y+.049)**2)/.0012);
          z+=.031*mound(0,.376)*Math.exp(-((y+.201)**2)/.00078);
        }
        return [x*w*bone,y-fall,z,.5+fitted*.494,1-t];
      }));
    }
    return profiles.get(era);
  }
  function features(head,era,hair){
    wardrobe();
    const king=["young","sovereign","decay","throne"].includes(era);
    const face=group(head);
    if(king){
      sculptLichSkull();
      // The same carved sockets and nasal cavity as the giant in the court.
      // Keep the smaller faces tucked under the zygomatic arches.
      const late=era==="decay"||era==="throne";
      const gap=late?.043:.009;
      const skull=group(face,0,.048,0);
      effigy(skull,lichSkull,lining[0],0,0,0,.024,.027,.024);
      effigy(skull,round,lining[3],0,.027,-.078,.419,.443,.316);
      ball(skull,0x140e18,0,-.165,.009,.247,.249,.274);
      for(const s of sides){
        ball(skull,0x0d0911,s*.107,.009,.084,.129,.107,.101);
        ball(skull,0xb32c13,s*.105,.01,.139,.027,.034,.018,false);
        ball(skull,0xffbb4e,s*.105,.011,.149,.011,.021,.009,false);
        cut(skull,0x8e2220,s*.029,.171,.171,.009,.14,.012,-s*.42);
        cut(skull,0xcea252,s*.203,-.099,.02,.034,.273,.064,-s*.149);
        effigy(skull,gem,lining[3],s*.111,-.202-gap/2,.081,.05,.255+gap,.073).rotation.x=-.68;
      }
      effigy(skull,round,lining[3],0,-.285-gap,.16,.205,.084,.103);
      for(let j=-3;j<=3;j++){
        if(late&&j===-2)continue;
        effigy(skull,cone,lining[3],j*.026,-.244-gap,.193-.003*j*j,
          .024,.063+.012*cos(j*4),.031).rotation.z=-j*.056;
      }
      witnesses(face,era);
      batch(face);
      return;
    }
    effigy(face,profile(era),pigments[0],0,0,0);
    nightbird(face,era);
    ball(face,hair,0,.054,-.096,.485,.585,.389);
    ball(face,hair,0,.22,-.028,.457,.246,.414);
    cyl(face,hide,0,-.183,.025,.253,.25,.209);
    for(const s of sides){
      ball(face,hide,s*.202,.014,-.011,.052,.125,.076);
      ring(face,brass,s*.211,-.051,.012,.057);
    }
    for(let i=0;i<4;i++){
      const bang=plume(face,i%2?0x231e29:0x191522,-.065-i*.046,.202-i*.021,.146-i*.026,.126,.31,.095,1.097);
      bang.rotation.x=-.096;
    }
    if(era==="artisan"){
      for(let j=0;j<3;j++){
        const plait=group(face,-.201,.071,-.116);
        plait.rotation.z=-.071*j;
        for(let i=0;i<8;i++)ball(plait,hair,-.014*j+.009*sin(3*i+j),-i*.069,-j*.047,.104,.131,.099);
        cyl(plait,brass,-.014*j,-.461,-j*.047,.117,.037);
      }
    }
    if(era==="pretender"||era==="artisan"){
      for(const s of sides)for(let i=0;i<5;i++)
        ring(face,i%2?gold:brass,s*(.197-i*.015),-.073-i*.031,.036+.023*i,.039);
    }
    batch(face);
  }
  function mantle(torso,color,span=.43,short=false){
    ball(torso,color,0,.09,0,span*1.54,.786,.462);
    if(short||color===0x243b36)tip(torso,color,0,short?-.093:-.313,-.05,span*2.31,short?.911:1.49,.756);
    for(const s of sides){
      ball(torso,color,s*span,.124,0,.314,.62,.416).rotation.z=s*.36;
      ball(torso,hide,s*span,-.125,.144,.172,.241,.179);
      cut(torso,brass,s*span,.31,.01,.46,.184,.546,s*.19);
      cut(torso,brass,s*.162,.192,.227,.072,.571,.052,-s*.64);
    }
  }
  // Embroidered gores follow the slope of each court robe.
  function brocade(torso,y,r,h,d,color){
    const panels=group(torso,0,y,0);
    for(let i=0;i<18;i++){
      const u=i*pi/9;
      const seam=group(panels,r*.5*sin(u),0,d*.5*cos(u));
      seam.rotation.y=u;
      const slope=Math.atan2(Math.hypot(r*sin(u),d*cos(u)),h);
      cut(seam,i%3?color:0xc0853d,0,0,.014,i%3?.055:.029,h*1.03,.04).rotation.x=-slope;
      cut(seam,0xd39853,0,-h*.385,.385*Math.tan(slope)*h+.016,.06,.139,.043).rotation.x=-slope;
    }
    batch(panels);
  }
  function diadem(head,n,height){
    const crown=group(head,0,.222,0);
    cyl(crown,brass,0,.015,0,.563,.118,.537);
    for(let i=0;i<n;i++){
      const u=i*2*pi/n,x=.259*sin(u),z=.256*cos(u),h=height*(i%2?.62:1);
      const tine=tip(crown,i%2?brass:gold,x,h/2,z,.085,h,.084);
      tine.rotation.set(.24*cos(u),0,-.24*sin(u));
      cut(crown,i%2?ink:wine,x*1.07,.009,z*1.07,.067,.117,.057);
    }
    batch(crown);
  }
  function morrow(parent,era){
    if(era==="wedding"||era==="thief")return prologue.player(parent,"morrow",era);
    const young=era==="engineer",royal=era==="artisan",rebel=era==="rebel",shards=era==="fragment";
    const actor=figure(parent,young?1.39:royal?1.75:rebel?1.54:1.9);
    const {torso,head}=actor;
    if(shards){
      const splinters=[];
      for(let i=-4;i<=4;i++){
        const shard=group(torso,i*.108,.27-.047*abs(i),0);
        cut(shard,i%2?brass:tendon,0,0,0,.123,1.42-.15*abs(i),.224,-.06*i);
        cyl(shard,wine,0,-.59,0,.017,1.55);
        if(i%2===0)muzzle(shard,iris,tendon,0,-.22,.14,.125,.213,.118);
        splinters.push(shard);
      }
      features(head,"pretender",0x211920);
      for(const s of sides){
        const half=group(head,s*.221,.065,.17);
        cut(half,ivory,0,0,0,.097,.292,.061,s*.31);
        cut(half,gold,-s*.018,-.122,.023,.042,.207,.051,-s*.19);
        splinters.push(half);
      }
      clasp(actor);
      actor.pose=t=>{
        actor.wind(t);
        splinters.forEach((g,i)=>{g.rotation.y=.33*sin(i+t);
          g.position.z=(i<9?0:.17)+.068*cos(i*2+t*1.3);});
      };
      return actor;
    }
    if(young){
      head.scale.set(1.09,1,.97);
      features(head,era,0x191521);
      for(const s of sides){
        cyl(torso,night,s*.144,-.499,0,.224,.635);
        ball(torso,hide,s*.144,-.747,.061,.291,.205,.38);
        ball(torso,stitched,s*.301,.161,0,.261,.589,.246).rotation.z=s*.29;
      }
      ball(torso,peacock,0,.148,0,.604,.666,.422);
      box(torso,hide,0,-.038,.171,.484,.644,.095);
      for(let i=0;i<3;i++){
        cyl(torso,steel,.033+i*.056,.015,.248,.021,.205+i*.065);
        ring(torso,gold,.033+i*.056,.129+i*.033,.245,.052);
      }
      const wrench=group(torso,.367,-.031,.126);
      ball(wrench,hide,0,0,0,.15);
      cyl(wrench,brass,.09,0,.039,.052,.704).rotation.z=-.38;
      ring(wrench,brass,.215,.338,.039,.158);
    }else if(royal){
      features(head,era,0x241c29);
      head.scale.set(.967,1.063,1);
      mantle(torso,peacock,.37);
      tip(torso,peacock,0,-.616,0,1.06,1.17,.77);
      brocade(torso,-.616,.53,1.17,.385,0x538580);
      for(let i=-6;i<=6;i++){
        const u=.246*i;
        cut(torso,i%2?brass:ivory,.516*sin(u),.572,-.27*cos(u),.135,.895,.08,-u*.53);
      }
      for(let i=0;i<5;i++)ball(head,0x241c29,.204,.248+i*.066,-.114,.43-i*.043,.218,.37);
      for(let i=0;i<9;i++)ring(head,brass,.208,.004-i*.045,.028,.071);
      const caliper=group(torso,.422,.024,.27);
      for(const s of sides)cut(caliper,brass,.093*s,0,0,.057,.816,.06,-s*.28);
      ring(caliper,gold,0,.377,0,.133);
    }else if(rebel){
      features(head,era,0x261e28);
      head.scale.set(1.14,.91,1);
      mantle(torso,0x343338,.444,true);
      for(const s of sides){
        cyl(torso,hide,s*.192,-.642,.064,.224,.588);
        ball(torso,ink,s*.192,-.892,.131,.253,.16,.347);
      }
      ball(head,wine,0,-.204,.052,.548,.161,.342);
      for(let i=0;i<8;i++){
        ball(head,ivory,-.198,.209-.09*i,-.107,.194-.012*i,.171,.179);
        cut(torso,wine,.166+i*.059,.14-.109*i,-.254,.34,.587,.084,-.53);
      }
      box(torso,hide,.368,.273,-.099,.062,1.73,.063).rotation.z=-.62;
      cut(torso,steel,.921,1.018,-.09,.24,.604,.097,-.62);
      for(const s of sides)cut(torso,hide,s*.238,-.474,.167,.234,.676,.133,s*.196);
      for(let i=0;i<4;i++)box(torso,steel,.346-i*.056,.196-i*.049,.239,.04,.258,.035).rotation.z=.43;
    }else{
      features(head,era,ink);
      mantle(torso,wine,.58);
      tip(torso,night,0,-.5,-.05,1.73,1.73,1.16);
      diadem(head,14,.651);
      for(const s of sides){
        for(let i=0;i<7;i++){
          cut(torso,i%2?brass:night,s*(.302+i*.078),.577-i*.034,-.162,.184,1.287-i*.12,.196,-s*(.12+i*.141));
          cut(torso,brass,s*(.164+i*.077),-.662,.443-.009*i*i,.059,1.037,.064,s*.162);
        }
        cut(head,brass,s*.189,-.106,.084,.031,.246,.044,-s*.36);
      }
    }
    return clasp(actor);
  }
  function general(set){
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
    return {a:ash,rig,e,mask,torso:rig.body,head:rig.head,pose(t){
      for(const l of rig.limbs)l.shoulder.rotation.x=-.83;
      e.spear.rotation.x=-1.42;
      e.shield.position.set(-.86,1.54,.93);
      giveOrder(mask,t,.26+.24*sin(t*2));
    }};
  }
  function brother(parent){
    const seam=group(parent),mask=group(seam,0,1.81,.16);
    tip(seam,stitched,0,.85,0,1.5,1.91,1.2);
    muzzle(mask,maw,tendon,0,0,0,.72,.93,.69);
    for(const s of [-1,1])tip(mask,ivory,s*.22,.47,0,.14,.6).rotation.z=-s*.39;
    muzzle(seam,iris,tendon,0,1,.37,.52,.48,.39);
    insignia(mask,true,0,.418);
    for(const s of sides)ball(seam,peacock,s*.356,1.219,.071,.226,.582,.34).rotation.z=s*.413;
    ball(seam,peacock,0,1.42,.013,.926,.481,.674);
    return {a:seam,torso:seam,head:mask};
  }
  function insignia(parent,seam,y,z){
    const g=group(parent,0,y,z);
    if(seam){
      for(let i=-3;i<=3;i++){
        box(g,brass,-.136+i*.019,i*.061,-.005,.147,.019,.027).rotation.z=i%2?.24:-.39;
      }
      cyl(g,wine,-.128,0,.011,.029,.447).rotation.z=-.29;
      cut(g,steel,-.276,-.261,-.101,.045,.53,.05,-.28);
      ring(g,gold,-.203,-.013,-.106,.084);
      for(let i=0;i<5;i++)ball(g,wine,-.205-i*.039,-.05-i*.022,-.11,.048);
    }else{
      for(let i=-1;i<=1;i++){
        const key=group(g,i*.121,.19,-.015);
        ring(key,brass,0,0,0,.109);
        cyl(key,gold,0,-.214,0,.029,.361+(i?0:.16));
        for(let j=0;j<2;j++)box(key,brass,.029,-.308-j*.058+(i?0:-.08),0,.085,.029,.04);
      }
    }
  }
  function elder(parent){
    const actor=figure(parent,1.92),{torso,head}=actor;
    mantle(torso,0x243b36,.447);
    tip(torso,0x193432,0,-.55,0,1.23,1.633,1.004);
    ball(head,0x345348,0,.051,-.091,.796,.995,.752);
    ball(head,ink,0,0,.211,.537,.713,.273,false);
    tip(head,peacock,0,.431,-.213,.62,.676).rotation.x=-.528;
    insignia(head,false,0,.369);
    for(const s of sides)for(let i=0;i<9;i++){
      ring(torso,brass,s*(.024+i*.041),.051+.004*i*i,.272,.096);
    }
    const book=group(torso,.17,-.138,.322);
    book.rotation.z=.19;
    box(book,ivory,0,0,0,.426,.577,.132);
    for(const s of sides)box(book,wine,0,0,.071*s,.455,.611,.032);
    for(const s of sides)box(book,brass,0,s*.175,.095,.46,.031,.018);
    cut(book,gold,0,0,.108,.122,.231,.059);
    return actor;
  }
  function executioner(parent){
    const actor=figure(parent,1.69),{torso,head}=actor;
    mantle(torso,night,.399);
    for(const s of sides){
      cyl(torso,hide,s*.185,-.73,0,.224,.729);
      ball(torso,ink,s*.185,-1.03,.077,.257,.185,.411);
    }
    head.scale.setScalar(.81);
    ball(head,night,0,.093,-.064,.836,.831,.773);
    tip(head,night,0,.407,-.257,.684,.748).rotation.x=-.54;
    ashFace(head);
    const mask=ashJaw(head);
    const axe=group(torso,.514,-.138,.134);
    cyl(axe,hide,0,.082,0,.086,1.78);
    for(let i=0;i<6;i++)cyl(axe,steel,0,.498+i*.081,0,.109,.029);
    cut(axe,steel,.23,.728,0,.759,.428,.114);
    cut(axe,ivory,.495,.705,.003,.198,.689,.077,-.09);
    ring(axe,brass,.235,.727,.07,.159);
    return {...actor,pose:t=>giveOrder(mask,t,.16)};
  }
  function king(parent,era){
    const n=["young","sovereign","decay","throne"].indexOf(era);
    const actor=figure(parent,1.59+.097*n),{a,head,torso}=actor;
    mantle(torso,wine,.375+.082*n,n===0);
    features(head,era,ink);
    coronet(head,n);
    head.scale.set(1+n*.044,1+n*.023,1);
    if(n===0){
      for(const s of sides){
        cyl(torso,night,s*.152,-.647,0,.234,.708);
        ball(torso,hide,s*.152,-.943,.07,.283,.18,.42);
      }
    }
    if(n>0&&n<3)brocade(torso,-.48,.5+n*.165,1.48+n*.102,.55,0x370b18);
    const seal=group(torso,0,.185,.283);
    ring(seal,gold,0,0,0,.256);
    for(const s of sides){
      cut(seal,brass,.051*s,0,0,.051,.23,.068,-s*.44);
      for(let i=0;i<4+n;i++){
        cut(torso,i%2?brass:night,s*(.289+i*.036),.363,.017,.089,.51+.097*n,.452,-s*(.22+i*.17));
        ring(torso,gold,s*(.082+i*.065),.092+.007*i*i,.261,.079);
      }
    }
    if(n>0)tip(torso,wine,0,-.48,0,1+n*.33,1.48+n*.102,1.1);
    if(n===1){
      for(const s of sides){
        for(let i=0;i<6;i++)ball(torso,0xc1894a,s*(.057+i*.062),-.023+.006*i*i,.288,.061);
        cut(torso,night,s*.317,-.369,-.198,.517,1.674,.456,s*.391);
      }
      cyl(torso,gold,.521,.048,.193,.054,1.774);
      ring(torso,0xd8a949,.521,.861,.193,.244);
      cut(torso,wine,.521,.861,.193,.132,.297,.132);
    }
    if(n>=2){
      for(const s of sides)for(let i=0;i<3;i++){
        const x=s*(.157+i*.129);
        cyl(torso,brass,x,-.332,.251,.04,1.56).rotation.z=s*.163;
        muzzle(torso,iris,tendon,x,-.137-i*.154,.368,.179,.251,.155);
      }
    }
    if(n===3){
      // Seated scale, with a stair and tiny petitioners below the hands.
      const seat=group(a),fingers=[];
      box(seat,basalt,0,1.143,-.557,2.273,2.63,.536);
      for(let i=-7;i<=7;i++){
        const h=3.64-.142*abs(i);
        cyl(seat,steel,i*.174,h*.5,-.711,.151,h);
        tip(seat,brass,i*.174,h,-.711,.163,.579);
      }
      for(let i=0;i<4;i++)box(seat,basalt,0,.07*i,.416,3.012-i*.224,.09,2.69-i*.395);
      for(const s of sides){
        box(seat,steel,1.043*s,.61,.296,.456,.892,1.312);
        ball(torso,wine,.862*s,-.006,.189,.779,.739,1.15);
        ball(torso,brass,.947*s,-.131,.731,.491,.392,.63);
        ball(torso,steel,.494*s,-.631,.435,.684,1.062,.971);
        for(let i=0;i<4;i++){
          const finger=group(torso,s*(.762+.121*i),-.176,.834);
          fingers.push(finger);
          cyl(finger,brass,0,-.129,.071,.104,.371).rotation.x=-.393;
          cut(finger,ivory,0,-.364,.135,.091,.204,.091);
        }
        for(let i=0;i<3;i++){
          const x=s*(.128+i*.147);
          tip(seat,night,x,.116,1.66,.089,.141);
          ball(seat,ivory,x,.191,1.66,.045);
        }
      }
      batch(seat);
      actor.pose=t=>{fingers[1].rotation.x=-.32*Math.pow(max(0,sin(t*.83)),10);};
    }
    return tailored(actor,n===3?.91:.765);
  }
  function dowager(parent,era){
    const n=["veil","ruff","bone"].indexOf(era);
    const actor=figure(parent,[1.533,1.62,1.544][n]),{torso,head}=actor;
    const silk=[0xd5b794,wine,night][n];
    mantle(torso,silk,[.301,.482,.343][n]);
    tip(torso,silk,0,-.514,0,[1.179,1.514,.94][n],1.203,1.026);
    brocade(torso,-.514,[.5895,.757,.47][n],1.203,.513,n===0?0xfcdeaa:0x391923);
    dowagerMasks(head,n);
    if(n===0){
      for(const s of sides)for(let i=0;i<5;i++){
        cut(head,i%2?ivory:silk,s*(.244+i*.023),-.163,-.112+i*.041,.109,1.167-i*.084,.144,s*.194);
      }
    }else{
      for(let i=-9;i<=9;i++){
        const r=i*.175;
        cut(torso,i%2?wine:brass,.531*sin(r),.418+.091*abs(r),-.33*cos(r),.182,n===1?.554:.687,.133,-r*.55);
      }
    }

    for(let strand=0;strand<3;strand++)for(let i=-9;i<=9;i++){
      const u=i*.136;
      ball(torso,ivory,.329*sin(u),.296-(.258+.066*strand)*cos(u),.314*cos(u)+.015,.043);
    }
    cut(torso,wine,0,-.129,.356,.092,.183,.081);
    return tailored(actor,.762);
  }
  function keeper(parent){
    const a=group(parent),{pilot,head,key}=horologistFigure(a);
    key.scale.setScalar(.712);
    const gears=[],clock=prologue.clockwork(gears);
    for(const s of sides)clock.wheel(pilot,s*.356,.883,-.202,.253,15,s);
    return {a,torso:pilot,head,pose(t){
      key.rotation.y=t;
      for(const [g,s] of gears)g.rotation.z=s*t*.53;
    }};
  }
  // Beneath the eight voices a single eye strains against a ring of teeth.
  // The socket stays rigid as the eye contracts. No change to the eight heads.
  function throatEye(head){
    wardrobe();
    const well=group(head,0,0,1.04),eye=group(well,0,0,.108),lips=[];
    oculus??=grid(24,24,(u,v)=>{
      const x=u*2-1,y=v*2-1;
      const r=x*x+y*y;
      return [2.023*x*Math.sqrt(1-.48*y*y),1.807*y*Math.sqrt(1-.48*x*x),
        .813-.777*r,.5+.483*x,.5+.483*y];
    });
    if(!eyePaint){
      eyePaint=new T.MeshPhongMaterial({color:0xffe8ce,shininess:7,specular:0x191414,emissive:0x573736});
      eyePaint.userData.crypt=true;
      eyePaint.onBeforeCompile=radialFog;
      // Only the fourth tile is in use. The other three are the retired faces.
      jungleAtlas("effigies.webp",[,,,eyePaint],[0,0,0,192]);
    }
    effigy(eye,oculus,eyePaint,0,0,0);
    ball(eye,0xffe6a3,-.24,.33,.803,.109,.123,.065,false);
    ball(eye,0xffb565,-.156,.22,.821,.037,.044,.035,false);
    for(let i=0;i<32;i++){
      const u=i*pi/16,s=sin(u),c=cos(u);
      const rib=group(well,2.073*s,1.815*c,.024);
      rib.rotation.z=-u;
      const length=1.156+.283*cos(8*u)+.119*sin(5*u);
      effigy(rib,gem,lining[1],0,.256,-.071,.656,length,.598);
      ball(rib,tendon,0,-.077,.091,.433,.676,.598).rotation.z=.22;
      const fang=effigy(rib,cone,lining[3],0,-.391,.412,.169,
        .416+.23*cos(i*2.35)+.198*abs(c),.183);
      fang.rotation.set(-.392,0,pi+.172*sin(i*3.769));
      if(i%4===0){
        ring(rib,brass,0,.344,.324,.425);
        muzzle(rib,iris,tendon,0,.344,.265,.321,.391,.347);
      }
      if(i%2===0)ball(rib,gold,.021,.131,.455,.12);
    }
    for(const s of sides){
      const lip=group(head,0,s*1.63,1.63);
      for(let i=-6;i<=6;i++){
        const u=i*.239;
        ball(lip,tendon,u,-s*.198*u*u,.028,.421,.269,.324).rotation.z=-s*.39*u;
        effigy(lip,gem,lining[1],u,s*(.092-.198*u*u),.179,.274,.296,.203);
      }
      batch(lip);
      lips.push({s,lip});
    }
    well.remove(eye);
    batch(well);
    well.add(eye);
    return t=>{
      const pulse=Math.pow(max(0,cos(1.47*t+1.6)),32);
      eye.scale.y=1-.59*pulse;
      eye.rotation.y=.126*sin(.82*t);
      for(const {s,lip} of lips)lip.position.y=s*(1.63-.77*pulse+.044*sin(t*3));
    };
  }
  function choir(parent,era){
    const a=group(parent);
    if(era==="mask"){
      const c=choirFigure(a);
      c.hands=sides.map(s=>choirHand(a,s));
      c.state="listen";
      return {a,head:c.keel,torso:c.body,pose(t){
        c.split=.247+.215*sin(t*1.35);
        choirMasks(c,0);
      }};
    }
    const final=era==="mouth",torso=group(a,0,5),head=group(torso);
    const rim=graspWheel(torso,0,0,-2.16,9,16);
    const mouths=[];
    if(final)wrathSkull(head);
    else muzzle(head,iris,tendon,0,0,0,4.87,5.44,3.41);
    for(let i=0;i<8;i++){
      const u=i*pi/4,socket=group(torso,3.61*sin(u),3.61*cos(u),.41);
      if(final){
        muzzle(socket,maw,tendon,0,0,0,1.52,2.07,1.17);
        for(const s of sides)tip(socket,ivory,.54*s,-.519,.286,.274,1.56).rotation.z=-s*.22;
      }else{
        const hand=choirHand(socket,i%2?1:-1);
        hand.rotation.z=-u;
      }
      mouths.push(socket);
    }
    const pulse=final?throatEye(head):null;
    return {a,head,torso,pose(t){
      pulse?.(t);
      rim.rotation.z=t*.16;
      mouths.forEach((g,i)=>{
        g.position.z=.809+.64*sin(i+t*1.23);
        g.scale.y=1+.184*sin(i*1.6+t*3.1);
        g.rotation.y=.27*sin(i+t);
      });
    }};
  }
  const roles=[
    ["Morrow",morrow,{wedding:"Wedding",thief:"Thief",engineer:"Young engineer",artisan:"Royal artisan",rebel:"Rebel",pretender:"Pretender",fragment:"Fragment"}],
    ["Lich King",king,{young:"Young monarch",sovereign:"Sovereign",decay:"The failing body",throne:"The living throne"}],
    ["Ash",(g,id)=>id==="general"?general(g):executioner(g),{executioner:"Executioner",general:"General"}],
    ["Dowager",dowager,{veil:"The veil",ruff:"The ruff",bone:"The last pearls"}],
    ["Brother Seam",brother,{seam:"Witness"}],
    ["Senior monk",elder,{elder:"Keeper of accounts"}],
    ["Horologist",keeper,{keeper:"Chief engineer"}],
    ["Hollow Choir",choir,{mask:"The first mask",grasp:"The Grasp",mouth:"Eightfold Mouth"}]
  ];
  const entries=roles.flatMap(([name,build,eras])=>Object.entries(eras).map(([id,title])=>({
    id,name,title,make:parent=>build(parent,id)
  })));
  function make(parent,id){return entries.find(f=>f.id===id).make(parent);}
  return {entries,make,general,brother,dress,insignia};
})();

// A separate, unrecorded exhibition. Only the displayed actor is mounted.
function portraitStage(){
  const set=new T.Scene(),stand=group(set),turntable=group(set);
  set.background=new T.Color(0x100b12);
  set.fog=new T.FogExp2(0x1d1018,.043);
  const key=new T.DirectionalLight(0xffdfb8,3.8),rim=new T.DirectionalLight(0x93c8ff,4.7);
  key.position.set(-3,4,4);
  rim.position.set(3,3,-4);
  set.add(new T.HemisphereLight(0xffe6d3,0x956167,1.15),key,rim);
  cyl(stand,0x1e1623,0,-2.364,0,1.82,4.16);
  for(let i=0;i<12;i++){
    const u=i*pi/6;
    cyl(stand,hide,.949*sin(u),-2.364,.949*cos(u),.162,4.16);
    mesh(stand,gem,brass,.949*sin(u),-.83,.949*cos(u),.27,1.02,.27);
  }
  for(let i=0;i<3;i++)cyl(stand,i===1?brass:basalt,0,-.076-.111*i,0,2.16+.183*i,.15);
  box(stand,0x230f18,0,1.5,-3,27,19,.17);
  for(let i=-9;i<=9;i++){
    box(stand,0x3f1220,i*.87,1.5,-2.83,.819,18,.163);
    cyl(stand,hide,i*.87+.425,1.5,-2.69,.122,17);
  }
  for(const d of [4.1,4.32,4.92])mesh(stand,hoop,d===4.32?brass:hide,0,1.78,-2.32,d,d,.53);
  for(let i=0;i<48;i++){
    const u=i*pi/24;
    mesh(stand,gem,i%3?brass:gold,2.24*sin(u),1.78+2.24*cos(u),-2.27,
      .133,i%3?.412:1.034,.112).rotation.z=-u;
  }
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const x=s*(1.243+i*.39),y=1.177+cos(i*1.72)*.32;
    cyl(stand,basalt,x,y/2-.631,-1,.214,y+1);
    cyl(stand,brass,x,y-.166,-1,.319,.09);
    cyl(stand,ivory,x,y,-1,.104,.275);
    mesh(stand,gem,0xffab42,x,y+.202,-1,.089,.215,.081,false);
    mesh(stand,gem,0xfff3c6,x,y+.178,-.971,.05,.108,.05,false);
  }
  batch(stand);
  const select=$("castChoice"),drag=$("castDrag"),zoom=$("castZoom");
  const {entries}=storyCast,shot=filmCamera(0);
  let actor,angle,index,close=false,touch=null,focus,fullHeight,fullWidth,faceHeight;
  const target=new T.Vector3();
  const dispose=o=>{if(o.isInstancedMesh)o.dispose();};
  function show(i){
    turntable.traverse(dispose);
    turntable.clear();
    index=(i+entries.length)%entries.length;
    const entry=entries[index];
    select.selectedIndex=index;
    const caption=$("castNote");
    caption.textContent=({
      veil:"The Dowager bankrolled the King’s trade in new bodies.",
      ruff:"Elected for life eleven times. Always the same pearls.",
      bone:"She paid a hundred crowns to have Morrow killed."
    })[entry.id]||"";
    caption.hidden=!caption.textContent;
    $("castIndex").textContent=String(index+1).padStart(2,"0")+" / "+entries.length;
    angle=-.2;
    turntable.rotation.y=0;
    actor=entry.make(turntable);
    actor.pose?.(0);
    const bounds=new T.Box3().setFromObject(actor.a);
    const size=bounds.getSize(new T.Vector3());
    const scale=3/max(size.y,size.x*.74);
    actor.a.scale.multiplyScalar(scale);
    actor.a.position.y=-bounds.min.y*scale;
    fullHeight=size.y*scale;
    fullWidth=max(3.13,size.x*scale*1.14);
    faceHeight=clamp(fullHeight*.484,.76,1.6);
    focus=actor.head;
    if(entry.name==="Hollow Choir")faceHeight=2.16;
    if(entry.id==="throne")faceHeight=1.134;
  }
  select.replaceChildren(...entries.map(f=>new Option(f.name+" · "+f.title,f.id)));
  select.onchange=()=>show(select.selectedIndex);
  $("castPrev").onclick=()=>show(index-1);
  $("castNext").onclick=()=>show(index+1);
  zoom.onclick=()=>{close=!close;zoom.textContent=close?"Full figure":"Close-up";};
  zoom.textContent="Close-up";
  drag.onpointerdown=e=>{
    drag.setPointerCapture(e.pointerId);
    touch={id:e.pointerId,x:e.clientX,angle};
  };
  drag.onpointermove=e=>{
    if(e.pointerId===touch?.id)angle=touch.angle+(e.clientX-touch.x)*2*pi/min(innerWidth,740);
  };
  drag.onlostpointercapture=()=>{touch=null;};
  drag.onkeydown=e=>{
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
      e.preventDefault();
      angle+=e.key==="ArrowLeft"?-.27:.27;
    }
  };
  show(0);
  return {draw(t){
    if(calmCamera)t=0;
    actor.pose?.(t);
    // Keep the sovereign unnervingly still. Only one finger issues orders.
    if(entries[index].id!=="throne" && entries[index].name!=="Hollow Choir"){
      actor.head.rotation.y=.126*sin(t*.891);
      actor.head.rotation.x=.037*sin(t*1.43)+.079*Math.pow(max(0,sin(t*.914)),6);
    }
    turntable.rotation.y=angle;
    if(close)focus.getWorldPosition(target);
    else target.set(0,fullHeight*.5,0);
    const h=close?faceHeight:fullHeight+.363;
    const available=clamp(1-116/innerHeight,.51,.89);
    const w=close?faceHeight:fullWidth;
    const dist=max(h/available,w/camera.aspect)*1.81;
    shot(target.x,target.y+dist*.041,target.z+dist,target.x,target.y,target.z,33);
    renderer.render(set,camera);
  },dispose(){
    set.traverse(dispose);
    select.onchange=drag.onpointerdown=drag.onpointermove=drag.onlostpointercapture=drag.onkeydown=null;
    zoom.onclick=$("castPrev").onclick=$("castNext").onclick=null;
    select.replaceChildren();
  }};
}
