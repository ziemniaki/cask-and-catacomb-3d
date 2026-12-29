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
