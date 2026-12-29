"use strict";

// Vesper binds each of the dead into a separate volume. The presses sit in
// open shafts and wall recesses. They have no floor, damage or navigation data.
let binderyFaces;
const binderyEnamel=new Map();
function pressFinish(material){
  const kind=material.userData.belfry;
  if(!kind)return material;
  if(!binderyEnamel.has(kind)){
    // Pick out the raised brass and lacquer even in the unlit shafts.
    // Share the original 32px maps without tinting the traps or the film.
    const m=new T.MeshLambertMaterial({map:material.map,flatShading:true});
    m.userData={...material.userData};
    m.emissiveMap=m.map;
    m.emissive.setHex(({maw:0xe4785f,verde:0xffc997,tooth:0xffd0a6,forge:0x857784})[kind]??0x986252);
    m.onBeforeCompile=radialFog;
    binderyEnamel.set(kind,m);
  }
  return binderyEnamel.get(kind);
}
function buildBindery(hall){
  const pitch=1.27, dieX=.42, period=2.36, part=belfryPart;
  const lines=[], pools=new Map();
  const rack=group(world);
  rack.name="Vesper’s Bindery";

  // Build just two local rigs. Only the instance buffers enter the scene.
  // Mesh children are rigid in their pivot frames, so cache those transforms.
  function rig(name){
    const root=new T.Group();
    root.matrixAutoUpdate=false;
    return {name,root,copies:0};
  }
  function compile(model){
    model.root.traverse(o=>{
      if(!o.isMesh)return;
      o.updateMatrix();o.matrixAutoUpdate=false;
      const key=o.geometry.id+":"+o.material.id;
      let pool=pools.get(key);
      if(!pool){
        pool={geometry:o.geometry,material:pressFinish(o.material),capacity:0};
        pool.name="Bindery · "+(o.material.userData.belfry || o.geometry.type);
        pools.set(key,pool);
      }
      pool.capacity+=model.copies;
      o.userData.pool=pool;
    });
  }
  function site(model,x,y,z,yaw,size,offset){
    const base=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(size,size,size));
    base.setPosition(x,y,z);
    const extent=model===press?new T.Vector3(4.29,4.2,1.4):new T.Vector3(1.11,4,1.61);
    const bounds=new T.Box3(extent.clone().negate(),extent).applyMatrix4(base);
    const die=new T.Vector3(dieX,0,0).applyMatrix4(base);
    lines.push({model,base,die,offset,bounds,x,y,z,beat:-1});
    model.copies++;
  }
  function iron(g,x,y,z,w,h,d){
    return part(g,cube,"forge",x,y,z,w,h,d);
  }
  function seal(g,x,y,z,w,h,d){
    return part(g,cube,"maw",x,y,z,w,h,d);
  }
  function roller(g,x,y,z,r){
    const a=group(g,x,y,z);
    part(a,tube,"forge",0,0,0,r,.38,r).rotation.x=pi/2;
    for(let i=0;i<4;i++)part(a,cube,"verde",0,0,.203,r*.94,.077,.081).rotation.z=i*pi/4;
    part(a,gem,"maw",0,0,.27,.25,.25,.15);
    return a;
  }
  function skull(g){
    const head=group(g);
    binderyFaces??=[deathMask(true,true),deathMask(false,true)];
    const shell=group(head,0,.509,0);
    shell.scale.set(2.18,2.12,2.12);
    mesh(shell,binderyFaces[0],skullTone,0,-1.85,0);
    mesh(shell,binderyFaces[1],boneTone,0,-1.85,0);
    for(const s of [-1,1])
      mesh(head,gem,0xffab5b,s*.189,.702,.43,.079,.088,.079,false);
    return head;
  }

  const press=rig("press"), frame=press.root;
  // A red enamel throat at either end hides the return run of the belt.
  iron(frame,0,-.52,0,8.12,.94,1.05);
  for(let i=-6;i<=6;i++)
    part(frame,gem,"verde",i*.495,-.48,.63,.126,.25,.13);
  seal(frame,0,-.48,.55,7.89,.44,.07);
  for(const s of [-1,1]){
    part(frame,cube,"verde",0,-.48+s*.24,.59,7.82,.066,.094);
    const x=s*3.68;
    iron(frame,x,.36,0,.91,3.54,1.48);
    part(frame,cube,"verde",x,1.55,0,.93,.21,1.72);
    part(frame,cone,"forge",x,2.01,0,.85,.86,.92);
    part(frame,cube,"pall",x,-2.36,0,.39,3.55,.47);
    iron(frame,x-.39*s,.6,0,.06,1.38,1.25);
    for(let i=0;i<4;i++)part(frame,cone,"maw",x-s*.44,1.32,-.47+i*.31,.19,.39,.2).rotation.z=pi;
    const upright=dieX+s*.94;
    part(frame,tube,"verde",upright,1.04,-.56,.18,3.67,.18);
    part(frame,cone,"forge",upright,3.13,-.56,.27,.6,.27);
    iron(frame,upright,-1.23,0,.14,1.71,.19).rotation.z=-s*.85;
  }
  iron(frame,dieX,2.52,0,2.34,.4,1.11);
  part(frame,cube,"verde",dieX,2.51,.59,2.46,.11,.14);
  part(frame,tube,"forge",dieX,3.07,0,.58,1.04,.58);
  const ram=registrarRam(frame);
  ram.position.x=dieX;
  const wheels=[roller(frame,-3.68,-.46,.79,1.06),roller(frame,3.68,-.46,.79,1.06),
    roller(frame,dieX,2.58,.71,.83)];
  // Backlit sight slits and solidified run-off below the die.
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)mesh(frame,gem,0xffab5b,s*(3.46+.22*i),.71,.754,.079,.76,.089,false);
    part(frame,cone,"maw",dieX+s*.28,-1.22,.69,.19,1.55+s*.61,.13).rotation.x=pi;
  }
  mesh(ram,gem,0xffab5b,0,.24,.782,.23,.27,.09,false);
  const pallets=[];
  for(let i=-1;i<=4;i++){
    const a=group(frame);
    iron(a,0,-.09,0,1.221,.184,1.22);
    part(a,cube,"verde",0,-.117,.636,1.13,.124,.082);
    const head=i<=1?skull(a):null, book=i>=1?group(a):null;
    if(book){
      book.rotation.x=.13;
      part(book,cube,"tooth",0,.242,0,.84,.252,1.03);
      for(const y of [.09,.39])seal(book,0,y,0,.97,.078,1.1);
      seal(book,-.44,.248,0,.09,.31,1.11);
      part(book,cube,"verde",0,.25,0,.12,.395,1.12);
      part(book,gem,"maw",0,.47,0,.33,.13,.38);
    }
    pallets.push({i,a,head,book});
  }
  const mist=group(frame,dieX,0,0), drops=[];
  for(let i=0;i<15;i++)drops.push(part(mist,gem,i%5?"maw":"tooth",0,0,0,.09,.205,.103));
  // A second die brands the outgoing volume one station past the binder.
  const brand=group(frame,dieX+pitch,0,0);
  iron(frame,dieX+pitch,1.22,-.69,.2,2.77,.2);
  iron(frame,dieX+pitch,2.47,-.27,.45,.26,1.16);
  part(brand,tube,"verde",0,.92,0,.19,1.78,.19);
  seal(brand,0,.13,0,.81,.19,.81);
  for(let i=-1;i<=1;i++)
    part(brand,gem,"verde",i*.225,.29,.39,.2,i?.4:.64,.17);
  press.pose=(phase)=>{
    const stamp=smooth((phase-.68)/.065)-smooth((phase-.8)/.18);
    brand.position.y=1.28-.78*stamp;
    const advance=smooth(phase/.37);
    const down=smooth((phase-.43)/.069)*(1-smooth((phase-.617)/.195));
    const bound=phase>=.497;
    ram.position.y=1.53-.96*down;
    for(const wheel of wheels)wheel.rotation.z=-advance*pi*.75;
    for(const {a,i,head,book} of pallets){
      const x=dieX+pitch*(i-2+advance);
      a.position.x=x;
      a.visible=abs(x)<3.71;
      if(head){
        head.visible=i!==1 || !bound;
        head.scale.y=i===1?1-.69*down:1;
        head.rotation.x=-.19+.108*sin(advance*pi*4);
        head.rotation.z=.082*sin(x*3.1);
      }
      if(book)book.visible=i!==1 || bound;
    }
    const age=(phase-.49)*period;
    mist.visible=age>=0 && age<.64;
    if(mist.visible)for(let i=0;i<drops.length;i++){
      const v=drops[i];
      v.position.set(sin(14*i)*age*2.6,.24+age*(1.3+i%5-11*age),.42+age*(.49+i%4*.67));
      v.rotation.z=i+age*7;
      v.scale.y=.26*(1-age/.65);
      v.updateMatrix();
    }
  };

  const lift=rig("chain"), shaft=lift.root;
  iron(shaft,0,0,-.32,1.94,7.71,.56);
  seal(shaft,0,0,.002,1.36,7.54,.12);
  for(const s of [-1,1]){
    part(shaft,cube,"verde",s*.86,0,0,.134,7.82,.21);
    iron(shaft,0,s*3.3,.44,2.05,1.22,1.48);
    for(const k of [-1,1])mesh(shaft,gem,0xffab5b,k*.77,s*3.3,1.19,.13,.63,.11,false);
    for(const k of [-1,1])part(shaft,cube,"verde",0,s*3.3+k*.57,.44,2.18,.104,1.54);
  }
  const drums=[roller(shaft,0,-3.27,1.22,1.05),roller(shaft,0,3.27,1.22,1.05)];
  const hooks=[];
  for(let i=0;i<5;i++){
    const hook=group(shaft);
    iron(hook,0,0,.29,1.41,.138,.41);
    for(const k of [-1,1])part(hook,cube,"verde",k*.56,.33,.35,.06,.64,.065);
    for(const k of [-1,1])part(hook,gem,"verde",k*.56,0,.55,.171,.293,.154);
    const head=skull(hook);
    head.position.set(0,-.531,.52);
    head.rotation.x=-.17;
    hooks.push(hook);
  }
  lift.pose=phase=>{
    const f=smooth(phase/.68);
    for(let i=0;i<hooks.length;i++){
      hooks[i].position.y=(i-2.5+f)*pitch;
      hooks[i].rotation.z=.064*sin(i+pi*2*f)*sin(pi*f);
    }
    for(const drum of drums)drum.rotation.z=f*pi*.75;
  };

  // Infeed and binding run along the old spire, then the open viaduct.
  site(press,6.67,.43,-10.97,-.072,.964,.27);
  site(lift,-4.58,1.13,-11.88,.37,1.12,.44);
  site(press,-6.59,.48,-22.72,.24,.944,.63);
  site(lift,10.06,3.54,-28.3,-.48,1.31,.34);
  site(press,-6.98,1.46,-56.14,0,.91,.18);
  site(lift,20.72,10.15,-61.36,-.79,1.36,.06);
  site(lift,-13.7,11.38,-73.72,.61,1.12,.29);
  site(press,4.84,12.9,-92.54,-.22,1.09,.38);
  site(lift,-4.83,11.1,-104,.16,1.01,.71);
  site(press,6.48,1.36,-146.4,-.14,.91,.32);
  site(lift,-9.41,.31,-161.6,.4,1.18,.53);
  site(press,2.24,.12,-170.28,-.38,.95,.16);

  // The press fits between the ribs of the Iron Choir. Vertical chains
  // rise in the next bays, ending before the silent boss threshold.
  const [,choir,rest,jaws,stones,gallery]=hall.main;
  for(const [q,side,z] of [[choir,-1,0],[rest,1,-.38],[jaws,-1,-1.96],
    [stones,1,1.79],[gallery,1,2.03],[gallery,-1,-3.39]]){
    site(lift,q.x+side*(q.w*.5-.022),3.49,q.z+z,-side*pi/2,.878,z*.09+.53);
  }
  site(press,choir.x+choir.w*.5-.21,1.84,choir.z, -pi/2,1.04,.47);
  place(-6.86,0,-55.29,1.95,"One skull to a volume. One life to a page.");

  compile(press);compile(lift);
  for(const pool of pools.values()){
    const mesh=pool.mesh=new T.InstancedMesh(pool.geometry,pool.material,pool.capacity);
    mesh.name=pool.name;
    mesh.frustumCulled=false; // Culled by machine, before posing.
    mesh.matrixAutoUpdate=false;
    rack.add(mesh);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    // Keep a single reusable range for the visible prefix of the pool.
    mesh.userData.range={start:0,count:0};
    mesh.count=0;
  }
  function write(o){
    if(!o.isMesh)return;
    const mesh=o.userData.pool.mesh;
    mesh.setMatrixAt(mesh.count++,o.matrixWorld);
  }
  function draw(t,frustum){
    const stopped=!enemies.some(e=>e.vesper);
    for(const mesh of rack.children)mesh.count=0;
    for(const line of lines){
      const {model,base,die,bounds,offset}=line;
      if(rangeXZ(line)>16 || abs(p.y-line.y)>10 || !frustum.intersectsBox(bounds))continue;
      const beat=stopped?.84:t/period+offset,phase=beat-Math.floor(beat);
      model.pose(phase);
      model.root.matrix.copy(base);
      model.root.updateMatrixWorld(true);
      model.root.traverseVisible(write);
      if(model===press){
        const hit=Math.floor(beat-.48);
        if(!stopped && hit!==line.beat && phase>=.48 && phase<.57){
          const strength=1-hypot(die.x-p.x,die.y-p.y,die.z-p.z)/11;
          if(strength>0)registrar.stamp(die.x-p.x,strength*.19);
        }
        line.beat=hit;
      }
    }
    for(const mesh of rack.children){
      mesh.visible=mesh.count>0;
      if(mesh.visible){
        const buffer=mesh.instanceMatrix;
        mesh.userData.range.count=mesh.count*16;
        buffer.clearUpdateRanges();
        buffer.updateRanges.push(mesh.userData.range);
        buffer.needsUpdate=true;
      }
    }
  }
  return {draw,lines,rack,period};
}
