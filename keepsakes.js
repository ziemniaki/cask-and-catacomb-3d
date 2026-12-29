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
  function perch(g,x,y,z,scale){
    const {bird,body,beak,wings,winder,gears}=prologue.songbird(g);
    // The in-game bird is far smaller on screen than in the prologue.
    // Keep an amber glint without changing the film's shared materials.
    if(!gilt){
      gilt=new T.MeshLambertMaterial({color:0xb27b39,emissive:0x733306,flatShading:true});
      gilt.onBeforeCompile=radialFog;
    }
    bird.traverse(o=>{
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
      const b=perch(world,3.47,2.14,-3.55,2.25);
      motion.push(t=>b.animate(t,0));
    }
  }
  function ossuary(){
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
    place(0,0,-10.51,2.39,"He still turns the key. Someone stole it years ago.");
    let beat=0;
    world.userData.keepsake={step(dt){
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
  function vault(){
    const a=group(world,0,0,-7.78), cage=group(a);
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
    const b=perch(a,0,.53,0,3.48), pos=new T.Vector3(0,1.12,-7.21);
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
    const b=rescued?perch(desk,-1.76,3.55,-.72,2.6):null;
    let rise=0, read=false;
    desk.visible=false;
    world.userData.keepsake={step(dt){
      if(p.z>z+20 || enemies.some(e=>e.vesper))return;
      rise=min(1,rise+dt*.71);
      if(!read && p.z<z+11 && abs(p.x-2)<6){
        read=true;
        story("My name was crossed out. Morrow’s filled the next hundred pages.");
        knell(bonePitches[0],.55,1.6);
      }
    }};
    motion.push(t=>{
      desk.visible=rise>0 && p.z<z+26;
      if(!desk.visible)return;
      desk.position.y=y-4.3*(1-smooth(rise*1.78));
      leaves.forEach((leaf,i)=>leaf.rotation.y=(i?1:-1)*(-1.48+1.39*smooth((rise-.32)/.68)));
      nib.visible=rise===1;
      nib.position.x=1.38+.31*sin(3*t);
      nib.rotation.z=.13*sin(15*t);
      b?.animate(t,.32*abs(sin(t*4)));
    });
  }
  // Two fresh niches above the bridge. Someone has bricked in
  // the occupants with their wine. Only the eyes in the eastern slit move.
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
    place(8.8,1.22,-58.97,2.1,"The same wine. The mortar is still wet.");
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
  }
  return {dress,soulWindow};
})();
