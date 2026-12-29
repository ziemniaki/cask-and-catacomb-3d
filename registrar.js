"use strict";

// Vesper's offstage voice and the two pieces of her music box. The film uses
// the already unlocked game context, even when a dash triggers the cut.
const registrar=(()=>{
  let bank, track, ready, next=0;
  const live=new Set();
  function decode(file){
    return fetch(file).then(r=>r.ok?r.arrayBuffer():Promise.reject())
      .then(data=>audio.decodeAudioData(data)).catch(()=>null);
  }
  function prepare(n,unseen){
    stop();
    if(!audio || typeof fetch==="undefined")return;
    if(n===2 || n===3){
      bank??=decode("vesper.mp3").then(b=>{ready=b;if(!b)bank=null;});
      if(unseen)track??=decode("registrar.mp3");
    }
  }
  function soundtrack(){
    let source=null, startAt=0, offset=0, playing=false;
    const gain=audio.createGain();
    gain.gain.value=muted?0:.83;gain.connect(master);
    return {
      get currentTime(){return source?audio.currentTime-startAt:offset;},
      set muted(value){gain.gain.setTargetAtTime(value?0:.83,audio.currentTime,.009);},
      async play(){
        playing=true;
        const buffer=await (track??=decode("registrar.mp3"));
        if(!playing || source)return;
        if(!buffer){this.error=true;return;}
        source=audio.createBufferSource();
        source.buffer=buffer;source.connect(gain);
        startAt=audio.currentTime-offset;source.start(0,offset);
      },
      pause(){
        playing=false;
        if(source){
          offset=this.currentTime;source.stop();source.disconnect();source=null;
        }
      },
      dispose(){gain.disconnect();track=null;}
    };
  }
  function stop(){
    for(const src of live)src.stop();
    live.clear();next=0;
  }
  function piece(at,len,rate,g,delay=0,pan=0){
    if(live.size>=8)return;
    const src=audio.createBufferSource(), gain=audio.createGain();
    const t=audio.currentTime+delay, end=t+len/rate;
    src.buffer=ready;src.playbackRate.value=rate;
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(g,t+.007);
    gain.gain.setValueAtTime(g,end-.024);
    gain.gain.linearRampToValueAtTime(0,end);
    src.connect(gain);
    const stereo=pan && audio.createStereoPanner?.();
    if(stereo){stereo.pan.value=pan;gain.connect(stereo).connect(master);}
    else gain.connect(master);
    live.add(src);
    src.onended=()=>{live.delete(src);src.disconnect();gain.disconnect();if(stereo)stereo.disconnect();};
    src.start(t,at,len);
  }
  // Offsets are in source seconds. No gameplay random stream or wall timers.
  const calls={
    stalk:[[5.45,2.1],[.37,1.18],[1.33,1.43]],
    entry:[[.03,2.46]], hex:[[.18,1.26],[1.32,1.15]],
    leap:[[7.81,.8],[8.73,.73]], snap:[[8.73,.73],[9.54,.92]],
    malice:[[5.52,1.28],[2.25,1.49]], gaze:[[5.46,2.14]],
    curtain:[[.05,4.91]], hurt:[[7.82,.77],[9.55,.84],[8.75,.65]], death:[[10.61,2.92]],
  };
  function cry(kind,where){
    if(!ready || muted || level!==3 || mode!=="play" || !calls[kind])return false;
    const fatal=kind==="death", pain=kind==="hurt", far=kind==="stalk";
    if(fatal || kind==="curtain")stop();
    if(audio.currentTime<next)return true;
    const choices=calls[kind],[at,len]=choices[Math.floor(Math.random()*choices.length)];
    const rate=(fatal?.83:far?.88:.94)+.21*Math.random();
    const pan=where?clamp((where.x-p.x)*.085,-.7,.7):0;
    const volume=fatal?.52:pain?.29:far?.2:.37;
    next=audio.currentTime+(pain?.59:far?3.9:min(3.9,len/rate+.47));
    piece(at,len,rate,volume,0,pan);
    piece(Math.random()<.54?13.72:14.97,.78,.74+.5*Math.random(),volume*.49,.04,-pan);
    if(!pain && !fatal && (far || Math.random()<.64)){
      const splice=at+min(.42,len*.36);
      for(let k=0;k<3;k++)piece(splice,.105,rate*(1-.085*k),volume*.64,.42+k*.114,pan*.5);
    }
    return true;
  }
  // Use the clockwork tail of the bank. Leave space for her calls and trap cues.
  function stamp(x,gain){
    if(!ready || muted || mode!=="play" || live.size>2)return;
    const pan=clamp(x*.085,-.77,.77);
    piece(14.98,.83,.68,gain,0,pan);
    piece(13.71,.86,.81,gain*.45,.32,pan);
  }
  return {prepare,soundtrack,stop,cry,stamp};
})();

// The same toothed platen stamps the register in the film and on the line.
function registrarRam(table){
  const press=group(table),part=belfryPart;
  part(press,tube,"forge",0,1.08,0,.41,2.1,.41);
  for(const [h,r] of [[.06,1.46],[.18,1.51],[.31,1.29],[.46,.75]])part(press,tube,"verde",0,h,0,r,.14,r);
  for(let i=0;i<16;i++){
    const a=pi*i/8;
    part(press,cone,"maw",.59*sin(a),-.061,.59*cos(a),.103,.234,.103).rotation.z=pi;
    part(press,gem,"forge",.742*sin(a),.162,.742*cos(a),.117,.138,.117);
  }
  mesh(press,hoop,brass,0,.24,.715,.32);
  return press;
}

// A stamping press, an illuminated book and the actual boss on a spring.
// All choreography is a function of film time. No simulation or combat RNG.
function registrarStage(clockwork){
  const set=new T.Scene(), fixed=group(set), gears=[], {wheel}=clockwork(gears);
  set.background=new T.Color(0x060508);
  set.fog=new T.FogExp2(0x130c12,.105);
  const fill=new T.HemisphereLight(0xffded0,0x552c43,.68);
  const key=new T.PointLight(0xff984d,7,9), rim=new T.DirectionalLight(0x77bbcd,2.7);
  const redLight=new T.PointLight(0xd4160c,6,6);
  rim.position.set(1,3,-4);set.add(fill,key,rim,redLight);
  const E=(t,a,b)=>smooth((t-a)/(b-a)), part=belfryPart;
  const bell=group(set,0,6.37,-2.61);
  for(let i=0;i<8;i++){
    const r=[2.09,2.2,1.81,1.61,1.4,1.31,1.21,.86][i];
    part(bell,tube,i===1?"forge":"verde",0,-1.97+i*.267,0,r,.281,r);
  }
  mesh(bell,hoop,brass,0,.16,0,.72);
  ball(bell,steel,0,-2.22,0,.44);
  batch(bell);
  arch(fixed,0,-.8,-3.3,2.67,5.3);
  altar(fixed,0,4.27,-4.26,3.8);
  box(fixed,oak,0,-.22,0,11,.36,9);
  for(const s of [-1,1]){
    arch(fixed,s*3.89,-.27,-2.38,1.36,5.32);
    wheel(set,s*1.98,2.64,-2.86,1.31,30,s*.53);
    wheel(set,s*3.25,4.41,-2.84,.85,24,-s*.83);
    for(let i=0;i<4;i++){
      const x=s*(2.45+i*.58),h=1.6+i%3,z=-1.24-i*.39;
      cyl(fixed,steel,x,h+3,z,.039,6);
      mesh(fixed,hoop,brass,x,h+.41,z,.43);
      muzzle(fixed,skullTone,ivory,x,h,z,.55,.69,.65).rotation.set(.23,s*.62,.17*i);
      box(fixed,red,x,h-.79,z,.34,1.15,.048);
    }
    for(let i=0;i<11;i++){
      const x=s*(1.13+i*.15),z=-1.15+.18*(i%4),h=.41+.72*abs(sin(i*12.23));
      cyl(fixed,ivory,x,h/2,z,.129,h);
      tip(fixed,0xff8823,x,h+.12,z,.086,.26,.092,false);
      ball(fixed,0xffec9c,x,h+.054,z,.072,.15,.062,false);
    }
  }

  // The bound soul is forced up through the binding after each impression.
  const table=group(set,0,0,1.96), book=group(table);
  box(book,oak,0,.381,0,4.3,.77,2.16);
  for(const s of [-1,1]){
    box(book,crest,s*.811,.8,0,1.61,.12,2.14);
    box(book,ivory,s*.779,.949,0,1.51,.19,2.02);
    for(let i=0;i<13;i++)for(let j=0;j<3;j++)
      box(book,ink,s*(.29+j*.45),1.052,-.84+.137*i,.29+.09*sin(i+j),.009,.035);
    for(const z of [-.94,.94])mesh(book,gem,brass,s*1.52,1.034,z,.23,.112,.29);
    for(let i=-1;i<=1;i++)cyl(book,brass,s*1.77,2.23,i*.14,.12,3);
  }
  box(book,steel,0,3.66,0,3.88,.27,.54);
  batch(book);
  const ghost=group(table,0,1.06,0), mask=group(ghost,0,.51,0);
  muzzle(mask,skullTone,ivory,0,0,0,.83,1.06,.87);
  for(const s of [-1,1]){
    ball(mask,0xff9834,s*.184,.192,.426,.053,.047,.049,false);
    for(let i=0;i<8;i++){
      const link=mesh(mask,hoop,steel,s*(.37+i*.168),.022-.27*sin(i*pi/7),.033,.239,.167,.172);
      link.rotation.x=i%2;
    }
  }
  batch(mask);
  const press=registrarRam(table);
  batch(press);
  const spatters=[];
  for(let i=0;i<27;i++)spatters.push(mesh(table,gem,i%3?red:crest,0,0,0,.061,.17,.061));
  const stain=ball(table,0x660610,0,1.068,0,1,.028,1);

  const puppet=group(set,0,.02,0), doll=vesperDoll(puppet,false,true);
  const {head,spring,crank,lid,heart,eyes,jaw}=doll;
  const guide=keepsakes.companion(table,.693,1.055,.367,1.14);
  const strokes=[8.4,9.91,11.02];
  const shot=filmCamera(1.15);
  function draw(t){
    const drift=calmCamera?0:1, u=E(t,.32,4.3), rear=E(t,11.68,14.55);
    const rising=E(t,14.44,14.72), laugh=E(t,14.57,14.83)*(1-E(t,19.22,19.36));
    const jam=t>=16.94 && t<17.54, jerk=jam?Math.floor(t*9)%2:sin(t*19);
    const snap=E(t,21.59,21.85), look=E(t,19.28,19.64);
    table.visible=t<11.68;
    if(guide){
      const flee=E(t,7.36,8.47);
      guide.bird.position.set(.693+2.52*flee,1.055+2.86*flee,.367-.53*flee);
      guide.bird.rotation.y=pi*(1-E(t,7.06,7.53));
      guide.animate(t,.46*abs(sin(t*6)),flee>0?1:0);
    }
    bell.rotation.z=.35*sin(4*t)*Math.exp(-t*.46);
    for(const [wheel,rate] of gears)wheel.rotation.z=(t+.08*Math.floor(t*2))*rate;
    let down=0,age=-1,count=0;
    for(const at of strokes){
      down=max(down,E(t,at-.195,at)*(1-E(t,at+.087,at+.47)));
      if(t>=at){age=t-at;count++;}
    }
    press.position.y=2.67-1.59*down;
    const knock=t>=5 && t<6.4?Math.exp(-((t-5)%.47)*13):0;
    ghost.scale.y=(1-.986*down)*(1+.1*knock);
    mask.rotation.set(-.19+.13*sin(t*5),.44*sin(t*3),.16*sin(t*8));
    stain.visible=age>=0;stain.scale.x=.9+count*.48;stain.scale.z=.75+.21*count;
    spatters.forEach((v,i)=>{
      const r=age*(1.1+i%7*.63), y=1.14+age*(1+i%5)-age*age*6.8;
      v.visible=age>=0 && y>1.08;
      v.position.set(r*cos(i*7),y,r*sin(i*7));v.rotation.z=i+age*7;
    });
    head.visible=spring.visible=t>14.45;
    lid.rotation.x=-1.57*E(t,14.35,14.6);
    crank.rotation.x=-(t*1.7+rear*21+Math.floor(t*9)*.13);
    heart.visible=t>11.8 && (t>14.5 || sin(t*14)>.14);
    const lift=.12+rising*(.93+.156*jerk*laugh+.18*sin(8*t)*laugh+.21*look);
    spring.scale.y=lift;
    head.position.set(.13*sin(9*t)*laugh,.81+lift,.055+.14*look+.39*snap);
    head.rotation.set(.03+laugh*(.21*jerk-.15)-.13*look,.3*cos(6*t)*laugh,-.29+.21*jerk*laugh+.4*look);
    jaw.position.y=-.055-.23*(laugh*(.52+.46*jerk)+.73*snap);
    for(const [i,o] of eyes.entries())o.rotation.z=(i?1:-1)*t*(jam?19:3);
    const flicker=1+.05*sin(27*t)+.06*cos(32*t);
    key.position.set(-1.32,2.52,2.84);key.intensity=6*flicker;
    redLight.position.set(.9,1.82,-.53);redLight.intensity=6;
    if(t<4.3){
      key.position.set(-1,4.6,1);key.intensity=14;
      shot(-1.48+drift*u*1.64,4.21-1.11*u,4.18+.86*u,0,4.8-3.1*u,-2.3+2.42*u,42);
    }else if(t<8.05){
      const push=E(t,4.3,8.05)*drift;
      shot(.84-.73*push,2.23-.43*push,4.45-.77*push,0,1.55,1.95,41);
      key.position.set(-.68,2.5,2.78);key.intensity=2.52*flicker;
    }else if(t<11.68){
      const hit=age<0?0:Math.exp(-age*10);
      shot(-1.39+.34*count,2.34+.1*hit*drift,5.7-.41*count,0,1.78,1.93,42);
      redLight.position.set(.36,1.8,2.95);redLight.intensity=4*hit;
    }else if(t<14.55){
      key.position.set(1.13,1.32,1.51);key.intensity=3.8*flicker;
      shot(2.42-1.94*rear*drift,1.04+.56*rear,1.16+1.19*rear,.41-.41*rear,.76,0,36);
    }else if(t<19.35){
      const push=E(t,14.55,19.3)*drift;
      shot(-1.28+1.67*push,1.34+.82*push,4.63-2.26*push,0,1.83+.53*push,.21,43);
      redLight.position.set(.92,1.82,1);redLight.intensity=4+2*jerk;
    }else{
      key.position.set(-.67,2.27,1.38);key.intensity=1.38;
      shot.move(t,19.36,21.59,[.15,2.84,1.98,0,2.69,.55,39],[.05,2.76,1.76,0,2.69,.55,35]);
    }
    renderer.render(set,camera);
  }
  return {draw,dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}};
}

// A pop-up register. Only the ink is flat. Each body folds into the spine
// before the next leaf lands. The last order has no date or body.
function seventyStage(survivor){
  const set=new T.Scene(),shot=filmCamera(1.05);
  set.background=new T.Color(0x100911);
  set.fog=new T.FogExp2(0x100911,.04);
  const lamp=new T.DirectionalLight(0xffdbac,2.1);
  lamp.position.set(-3,4,4);
  set.add(lamp,new T.HemisphereLight(0xffebcc,0xa35a68,1.3));
  const book=group(set,0,1.6),gold=0xc6924a,oxblood=0x791b29,ink=0x23151b;
  book.rotation.x=-.14;
  const cover=group(book);
  for(const s of [-1,1]){
    box(cover,oxblood,s*1.09,0,-.17,2.23,2.98,.21);
    box(cover,0xd1a66e,s*1.06,0,0,2.09,2.76,.19);
    for(let i=0;i<5;i++)box(cover,0x623128,s*2.114,0,i*.035-.08,.018,2.69,.012);
    for(const k of [-1,1]){
      mesh(cover,gem,gold,s*2.14,k*1.36,.1,.29,.45,.16);
      box(cover,gold,s*1.07,k*1.39,.11,2.13,.052,.04);
    }
    for(let i=0;i<7;i++){
      const chain=group(cover,s*(2.33+.36*i),0,-1-i*.52);
      for(let j=-5;j<7;j++)mesh(chain,hoop,0x66514a,0,.51*j,.1,.35,.68,.59).rotation.y=j%2*1.18;
      mesh(chain,gem,oxblood,0,.56*sin(i*3),0,.64,1.52,.47);
    }
  }
  cyl(cover,oxblood,0,-.21,.13,.084,3.54);
  for(let i=-3;i<=3;i++)mesh(cover,hoop,gold,0,i*.41,.12,.27,.15,.29).rotation.x=.64;
  box(cover,ink,-1.07,0,.12,1.86,2.55,.038);
  mesh(cover,hoop,gold,-1.07,0,.17,1.68,2.35,.67);
  for(let i=0;i<24;i++){
    const a=pi*i/12;
    mesh(cover,gem,i%3?0xad654a:gold,-1.07+.74*sin(a),1.02*cos(a),.19,.075,.133,.036).rotation.z=-a;
  }
  batch(cover);
  const portraits=["self","engineer","artisan","thief"].map((id,i)=>{
    const stand=group(book,-1.07,0,.24);
    if(!i){
      const {wake}=survivor(stand);
      wake.position.y=-1.39;
      for(const s of [-1,1])box(stand,oxblood,0,0,.55,.09,2.27,.05,false).rotation.z=s*.54;
    }else{
      const {a}=storyCast.make(stand,id);
      a.position.y=-.97;
      a.scale.multiplyScalar([0,1,.87,.96][i]);
    }
    return stand;
  });
  const leaf=group(book,0,0,.21);
  box(leaf,0xe6c794,1.03,0,0,2.03,2.64,.024);
  for(let i=-5;i<=5;i++)box(leaf,0x8e5846,1,i*.19,.018,1.45+.23*sin(i*4),.045,.012);
  const plane=new T.PlaneGeometry(),pages=[
    ["PETITIONER","HUSBAND","ONE ENTRY","Struck out"],
    ["YEAR  317","MORROW","Locksmith","Left thumb lost"],
    ["YEAR  428","MORROW","Bell founder","Burn on cheek"],
    ["YEAR  562","MORROW","Ferryman","Hands sound"],
    ["IN THE MARGIN","Morrow,","same complaint","three bodies ago!"],
    ["ROYAL ORDER","MORROW","RETURN  73","Next body"]
  ].map(([top,name,job,note],i)=>{
    const c=document.createElement("canvas");
    c.width=c.height=256;
    const ctx=c.getContext("2d");
    ctx.translate(0,256);ctx.scale(1,-1);
    ctx.fillStyle="#efd29d";ctx.fillRect(0,0,256,256);
    for(let k=0;k<4500;k++){
      ctx.fillStyle=k%2?"#692f1810":"#fff7dd31";
      ctx.fillRect(128+127*sin(27*k*k),128+127*cos(41*k),3,2);
    }
    ctx.strokeStyle="#854831";ctx.strokeRect(6,5,244,246);ctx.strokeRect(9,8,238,240);
    ctx.textAlign="center";
    function line(text,y,size,red=false){
      ctx.font=(i===4?"italic ":"")+"bold "+size+"px serif";
      ctx.fillStyle=red?"#931528":"#311821";
      ctx.fillText(text,128,y,216);
    }
    line(top,41,20,true);line(name,93,37);line(job,139,27);line(note,180,24,i!==5);
    ctx.fillRect(36,199,184,2);
    if(i===4)line("— V.",231,25,true);
    else if(i!==5)line("◆",234,27,true);
    const pixels=new Uint8Array(ctx.getImageData(0,0,256,256).data.buffer);
    const map=new T.DataTexture(pixels,256,256);
    map.colorSpace=T.SRGBColorSpace;map.magFilter=map.minFilter=T.NearestFilter;map.needsUpdate=true;
    const mat=new T.MeshBasicMaterial({map});
    mat.userData.pixels=pixels;mat.userData.patina=true;
    const page=new T.Mesh(plane,mat);
    page.position.set(1.07,0,.134);page.scale.set(1.99,2.64,1);book.add(page);
    return page;
  });
  const quill=group(book,.51,-.72,.2);
  cyl(quill,gold,0,.66,0,.043,1.32);
  for(let i=0;i<10;i++)for(const s of [-1,1])
    mesh(quill,gem,i%2?0x362333:0x552432,s*.074,.71+.087*i,0,.139,.41,.068).rotation.z=-s*.51;
  const bird=keepsakes.companion(book,-1.68,1.43,.22,1.62);
  const flips=[4,7.84,10.43,15.25,20.47];
  return {draw(t){
    const i=flips.filter(at=>t>=at+.2).length;
    const f=flips.find(at=>t>=at && t<at+.46);
    leaf.visible=f!==undefined;
    if(leaf.visible)leaf.rotation.y=-pi*smooth((t-f)/.46);
    pages.forEach((page,j)=>page.visible=j===i);
    portraits.forEach((stand,j)=>{
      stand.visible=j===Math.min(i,3) && i<5;
      stand.rotation.y=.35*sin(t*1.53);
      stand.scale.setScalar(leaf.visible?.01:1);
    });
    quill.visible=i===5;
    quill.rotation.z=.42+.03*sin(31*t)*(1-smooth(t-24));
    quill.position.x=.49+.17*smooth((t-21)/2);
    bird?.animate(t,.32*abs(sin(t*4)));
    if(t<4)shot.move(t,0,4,[.4,2.8,7.3,0,1.6,0,37],[-.3,2.1,6.6,0,1.6,0,37]);
    else if(t<15.25)shot.move(t,4,15.25,[-.5,2.47,6.68,0,1.6,0,37],[.61,2.28,6.55,0,1.6,0,37]);
    else if(t<25.95)shot.move(t,15.25,25.95,[.67,2.37,4.41,1.05,1.61,0,38],[1.27,1.99,3.96,1.05,1.51,0,38]);
    else shot.move(t,25.95,29,[0,2.47,6.8,0,1.6,0,37],[0,2.85,8.11,0,1.6,0,37]);
    renderer.render(set,camera);
  },dispose(){
    for(const {material} of pages){material.map.dispose();material.dispose();}
    plane.dispose();
    set.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
  }};
}
