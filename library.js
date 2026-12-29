"use strict";

// The west reading room stays in the Tavern scene. No level reload, inventory
// snapshot or separate clock. Only the curved flight needs custom support.
const archiveRoom = (() => {
  const cx=-22, cz=3.3, depth=2.52, count=18;
  const wax=0xffdb85, jade=0x6aebcb, wine=0x781c32, dark=0x25171f;
  const desk={x:-25.5,z:-6.35};
  function symbol(parent,x,y,z,size) {
    const sign=group(parent,x,y,z);
    sign.scale.setScalar(size);
    for(const s of [-1,1]){
      const half=group(sign,s*.24,0,0);
      half.rotation.z=s*.23;
      box(half,0x327367,0,0,0,.49,.068,.66,false);
      box(half,wax,0,.057,0,.43,.06,.57,false);
      for(let j=0;j<3;j++)box(half,0x714338,0,.092,.13*j-.15,.29,.012,.038);
    }
    box(sign,wine,0,.033,.14,.058,.035,.61);
    return sign;
  }
  function casework(g,x,y,z,yaw,rows,seed){
    const rack=group(g,x,y,z);
    rack.rotation.y=yaw;
    const leather=[0x672b33,0x385450,0x4c3546,0x815635,0x513129,0x25424b];
    box(rack,dark,0,rows*.45,-.3,3.2,rows*.9,.14);
    for(const s of [-1,1])box(rack,oak,s*1.58,rows*.45,0,.14,rows*.9+.2,.78);
    for(let i=0;i<=rows;i++){
      box(rack,timber,0,i*.9,.02,3.32,.105,.82);
      if(i===rows)break;
      for(let j=0;j<10;j++){
        const k=seed*31+i*47+j*13;
        if(k%17===2)continue;
        const h=.51+.04*(k%7),a=j*.296-1.33;
        box(rack,leather[k%6],a,.9*i+h/2+.055,0,.26,h,.52).rotation.z=.043*sin(k);
        if(k%3)box(rack,k%2?brass:0xaa8452,a,.9*i+h-.09,.268,.185,.05,.024);
      }
    }
  }
  function librarian(g,x,z,phase){
    const a=group(g,x,-depth,z);
    const head=group(a,0,.77,0);
    tip(a,0x471b2b,0,.36,0,.71,.76);
    ball(head,0xb58a67,0,0,0,.48,.53,.42);
    box(head,ink,0,.047,.097,.545,.141,.35);
    for(const s of [-1,1]){
      tip(head,ivory,s*.264,0,0,.124,.37).rotation.z=-s*1.13;
      ball(a,ivory,s*.225,.5,.24,.13);
    }
    cyl(head,brass,0,.27,0,.26,.12);
    mesh(head,gem,wax,0,.44,0,.093,.23,.093,false);
    symbol(a,0,.54,.31,.51).rotation.x=.46;
    return t=>{
      head.rotation.z=.23*sin(t*1.3+phase);
      head.rotation.y=.6*sin(.64*t+phase);
      a.position.y=-depth+.05+.05*sin(3*t+phase);
    };
  }
  function build(){
    const room=group(world), decor=group(room), stairs=group(room);
    room.name="Library of the Unreturned";
    const flight={x:cx,z:cz+2.6,w:10,d:5.2,y:0,hubRoom:"Library spiral",submerged:true};
    const hall=platform(-28,-depth,-4.85,14,16.3,"wood");
    const bridge=platform(-16,0,2.52,8,1.56,"wood");
    bridge.hubRoom="Library passage";
    hall.hubRoom=room.name;
    world.userData.library={flight,hall,bridge};
    // Keep the west turn clear of the bar and the support by the stairs.
    for(const [x,z] of [[-3.6,.48],[-5.35,.48],[-7.55,.48],[-8.37,1.44],
      [-9.13,2.44],[-10.9,2.44],[-13.6,2.44],[-16.3,2.44],[-18.45,2.44]])
      symbol(stat,x,.094,z,.68).rotation.y=-.28;
    for(let i=0;i<2;i++)casework(decor,-18.76+i*3.32,0,.81,0,4,i);
    // The librarian in the stair drum watches both entrances.
    const eye=group(stairs,cx,1.14,cz);
    cyl(eye,0x514031,0,0,0,2.32,.19);
    cyl(eye,brass,0,.108,0,1.92,.05);
    ball(eye,ivory,0,.18,0,1.72,.69,1.26);
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      mesh(eye,gem,brass,1.37*cos(a),.12,1.37*sin(a),.14,.2,.14);
    }
    const pupil=group(room,cx,1.65,cz);
    ball(pupil,0x387865,0,0,0,.69,.15,.61,false);
    ball(pupil,ink,0,.03,0,.19,.15,.54);
    ball(pupil,wax,.12,.08,.063,.096,.073,.096,false);
    for(const x of [-10.8,-14.5,-18.6]){
      box(stat,oak,x,0,1.74,.22,1.5,.22);
      mesh(stat,gem,jade,x,1.01,1.74,.19,.59,.19,false);
    }
    for(const z of [1.71,3.34])box(stat,brass,-16,.042,z,7.88,.085,.089);
    lightPool(-11,1.5,2.38,0x6bdbc9,8,4);
    place(-7.33,0,.46,1.34,"The Library of the Unreturned · Follow the open books to the left.");
    place(-25.5,-depth,1.01,2.18,"Library of the Unreturned · The little ones read by touch.");
    // Each tread follows the same angular interval as the contact calculation.
    const delta=pi/count;
    for(let i=0;i<count;i++){
      const angle=(i+.5)*delta, y=-i*depth/(count-1);
      const arm=group(stairs,cx,y,cz);
      arm.rotation.y=-angle;
      for(let j=0;j<4;j++){
        const r=2.375+.75*j;
        box(arm,timber,r,-.12,0,.752,.24,2*(r+.38)*Math.tan(delta/2));
      }
      box(arm,brass,3.5,.008,.13,2.68,.026,.057);
      for(const r of [2,5]){
        cyl(arm,oak,r,.33,0,.098,.72);
        box(arm,brass,r,.7,0,.107,.087,r*delta+.05);
        if(i%3===0)mesh(arm,gem,jade,r,.82,0,.116,.22,.116,false);
      }
    }
    cyl(stairs,dark,cx,-1.47,cz,3.85,4.6);
    for(let j=0;j<6;j++)cyl(stairs,brass,cx,-2.61+.62*j,cz,3.92,.095);
    for(const s of [-1,1]) {
      box(decor,0x28212a,-28+s*6.96,1,-4.85,.22,8,16.3);
      keepClear(-28+s*6.96,-4.85,.22,16.3,6);
      for(let i=0;i<4;i++)casework(decor,-28+s*6.45,-depth,-10.8+3.32*i,-s*pi/2,6,i+s+2);
    }
    box(decor,0x231e2b,-28,2.8,-13.03,14,12,.32);
    keepClear(-28,-12.58,14,1.14,8);
    for(let i=0;i<4;i++)casework(decor,-32.98+i*3.32,-depth,-12.37,0,9,i);
    // Short, offset stacks break up the side aisles without masking the reader.
    for(const [x,z,r] of [[-31,-8,2],[-29,-3.3,2],[-32,.12,1],[-23.08,-1.16,1]]){
      casework(decor,x,-depth,z,0,r,4);
      keepClear(x,z,3.25,.84,-depth+r*.9+.09);
    }
    for(const s of [-1,1]){
      const x=-28+s*4.6;
      for(const d of [-.38,.38])box(decor,oak,x+d,2.7,-11.63,.092,10.5,.095);
      for(let i=0;i<25;i++)box(decor,brass,x,-2.31+i*.414,-11.59,.81,.068,.104);
    }
    box(decor,wine,desk.x,-depth+.021,-1.94,2.8,.038,10.38);
    for(const s of [-1,1]){
      box(decor,brass,desk.x+s*1.28,-depth+.047,-1.94,.053,.017,10.35);
      box(decor,oak,desk.x+s*1.44,-depth+.51,desk.z,.32,1.03,1.3);
      for(let i=0;i<12;i++){
        const link=mesh(decor,hoop,brass,desk.x+s*(1.15+.095*i),-depth+1.23-.67*sin(i*.225),desk.z+.61,.19,.22,.17);
        link.rotation.y=i%2?.91:.12;
      }
    }
    box(decor,timber,desk.x,-depth+1.09,desk.z,3.66,.25,1.6);
    keepClear(desk.x,desk.z,3.66,1.6,-depth+1.22);
    const tome=symbol(room,desk.x,-depth+1.41,desk.z+.16,1.91);
    for(let i=0;i<11;i++){
      const x=(i-5)*.084;
      tip(tome,ivory,x,-.036+.22*abs(x),.31,.046,.138).rotation.x=2.57;
      if(i!==5)box(tome,0x643a28,x,.098+.22*abs(x),.155,.044,.008,.016);
    }
    const {bird,body,wings,winder}=prologue.songbird(room);
    bird.position.set(desk.x+1.27,-depth+1.22,desk.z+.29);
    bird.scale.setScalar(1.91);bird.rotation.y=pi+.48;
    lightPool(desk.x,-.14,desk.z+.57,0xffbb60,14,5.6);
    // A personal shelf just behind the desk. Empty niches stay dark.
    const bindings=[];
    const shelf=group(decor,desk.x,-depth,-9.6);
    box(shelf,dark,0,1.45,0,4.65,2.9,.27);
    const columns=10,rows=Math.ceil(folios.sheets.length/columns),pitch=4.4/columns;
    for(let i=0;i<=columns;i++)box(shelf,oak,-2.2+i*pitch,1.46,.28,.14,2.92,.68);
    for(let y=.23;y<=2.701;y+=2.47/rows)box(shelf,brass,0,y,.33,4.8,.11,.86);
    folios.sheets.forEach((s,i)=>{
      const binding=group(room,desk.x-2.2+(i%columns+.5)*pitch,-depth+.23+(Math.floor(i/columns)+.5)*2.47/rows,-9.18);
      binding.name=s.title;
      binding.scale.set(pitch/1.1,1/rows,1);
      box(binding,[0x31695c,0x985434,wine,0x41306d][i%4],0,0,0,.78,2,.56);
      for(const y of [-.83,-.65,.65,.83])box(binding,brass,0,y,.31,.77,.069,.061);
      mesh(binding,gem,wax,0,0,.34,.34,.68,.11,false);
      bindings.push([s.id,binding]);
    });
    const keepers=[librarian(room,-27.9,-4.28,1),librarian(room,-31.2,-7,4),librarian(room,-23.46,-8.6,2)];
    const lamps=[];
    for(const [x,z] of [[-30,-6],[-24,-10],[-33,-3],[-27,0],[-23,-4],[-28,-10]]){
      const lantern=group(room,x,0,z);
      for(const s of [-1,1]){
        cyl(lantern,brass,0,s*.4,0,.39,.066);
        box(lantern,0x609e93,s*.155,0,0,.034,.79,.047,false);
      }
      cyl(lantern,ivory,0,-.16,0,.143,.4);
      mesh(lantern,gem,wax,0,.145,0,.14,.29,.14,false);
      lightPool(x,.1,z,0xf6a144,7,4.7,false);
      lamps.push(lantern);
    }
    batch(decor);batch(stairs);
    motion.push(t=>{
      room.visible=p.x<-8;
      if(!room.visible)return;
      pupil.visible=stairs.visible=p.z>-.72 || p.x>-20;
      pupil.position.x=cx+.34*clamp((p.x-cx)/4,-1,1);
      pupil.position.z=cz+.21*clamp((p.z-cz)/4,-1,1);
      for(const [id,b] of bindings)b.visible=folios.has(id);
      keepers.forEach(f=>f(t));
      lamps.forEach((a,i)=>a.position.y=.6+.34*sin(t*1.52+i)+.52*(i%3));
      const breath=sin(1.9*t);
      tome.scale.y=2.1+.83*breath;
      tome.position.y=-depth+1.44+.055*breath;
      body.rotation.z=.14*sin(3*t);
      winder.rotation.y=t*1.7;
      wings.forEach((a,i)=>a.rotation.x=(i?1:-1)*.28*sin(5*t));
    });
  }
  function footing(a,oldX,oldZ){
    const q=a.flight;
    q.submerged=true;
    if(p.x>-11.96 || (p.y>2.42 && oldX>-15 && oldZ<1.7))return;

    if(p.x>-17 && p.x<-12 && oldZ<=cz)p.z=clamp(p.z,1.96,cz);
    if(p.z<=cz){
      if(oldX>=-20 && p.x<=-17){
        p.x=max(p.x,-19.8);p.z=max(p.z,1.97);
      }
      return;
    }
    if(oldZ<=cz && (p.x<-26.8 || p.x>-24.2 && p.x<-20 || p.x>-17.2)){
      p.z=cz;return;
    }
    const dx=p.x-cx,dz=p.z-cz;
    const r=hypot(dx,dz),radius=clamp(r,2.18,4.82);
    p.x=cx+dx*radius/r;p.z=cz+dz*radius/r;
    const index=Math.floor(Math.atan2(dz,dx)*count/pi);
    q.submerged=false;
    q.y=-index*depth/(count-1);
    if((floor && vy<=0) || p.y<q.y)p.y=q.y;
  }
  function near(){
    return !!world.userData.library && !!floor && abs(p.y+depth)<.18 && gap(desk)<2.57;
  }
  function hint(){
    if(!world.userData.library || p.y>1.3)return "";
    if(near())return touch?"Tap Read · Library":"L · Read at the desk";
    if(p.x<-20 && p.z<cz)return "Desk on the red carpet · Stairs south";
    if(p.x<-17 && p.x>-20 && p.z<=cz)return "↓ Library     ·     Tavern →";
    if(p.x<-12)return "Library · Follow the curved stair";
    if(p.x<-4.58 && p.z>-.85 && p.z<3.65)return "← Library · Follow the books";
    return "";
  }
  return {build,footing,near,hint};
})();
