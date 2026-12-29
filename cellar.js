// Barrel Rot. The ropes, the wedding signal and the mouths recur in all three rooms.
function rotCask(parent,x,y,z,size,hung=true){
  const g=group(parent,x,y,z);
  g.scale.setScalar(size);
  cask(g,0,0);
  if(hung){
    for(const s of [-1,1]){
      cyl(g,steel,s*.35,2.4,0,.052,2.62);
      mesh(g,hoop,brass,s*.35,1.19,0,.19,.28,.18);
    }
    muzzle(g,maw,tendon,0,.59,.483,.55,.44,.28);
  }
  return g;
}

function rotWorks(edge){
  world.userData.rotEdge=edge;
  for(const s of [-1,1]){
    const ward=group(stat,s*8,0,edge-9);
    ward.rotation.y=-s*.48;
    spareFrame(ward);
    const vat=group(stat,s*4,0,edge-62);
    vat.rotation.y=-s*.28;
    memoryTun(vat);
  }
  place(0,0,edge-57,4,"The receiving ward • A different face in every tun.");
  // Depth from the lip of the vestibule. Both banks rejoin at the decanting table.
  function deck(x,start,end,w,y=0,type="stone"){
    const q=platform(x,y,edge-(start+end)/2,w,end-start,type);
    q.vintage=true;
    if(type==="wood")for(const s of [-1,1]){
      box(q.a,brass,s*(w/2-.09),.014,0,.13,.033,end-start);
      for(const dz of [1,-1])cyl(q.a,steel,s*(w/2-.19),.14,dz*((end-start)/2-.2),.24,.34);
    }
    return q;
  }
  function flight(q,n=3){
    for(let i=0;i<n;i++)pickup(q,"coin",0,(.5-i/(n-1))*q.d*.66);
    return q;
  }
  function cistern(x,z,r,h,side){
    const g=group(stat,x,h,edge-z);
    cyl(g,oak,0,-5,0,r,10);
    for(const y of [-.22,-1.14,-3.3,-5.5])cyl(g,steel,0,y,0,r*1.05,.34);
    cyl(g,pits[1],0,-.02,0,r*.958,.18,r*.958);
    for(let j=0;j<10;j++){
      const a=j*2*pi/10;
      ball(g,sludge,r*.39*sin(a),.04,r*.39*cos(a),r*.19,.39,r*.19);
    }
    g.rotation.y=side*.98;
    muzzle(g,skullTone,ivy,0,-1.24,r*.47,2.34,2.47,1.84);
    for(const i of [-1,0,1]){
      const k=i?.23:.55;
      cyl(g,pits[1],i*.35,-4.76,r*.57,k,6.35,k);
    }
    lightPool(x+side*r*.48,h-.66,edge-z,0xb9ed37,13,8);
  }
  // Corkscrew walk, timed gas grates and a shorter, higher run on the right.
  const quay=deck(0,0,11,21);
  quay.save=true;
  place(0,0,quay.z,4,"The Breathing Tuns • Left for the walk. Right for the rafters.");
  flight(deck(-7,11,22,5,0,"wood"));
  vent(deck(-8,22,30,7));
  flight(deck(-8,31.5,40,4,0,"wood"));
  const cellar=deck(-7,40,51,10);
  spawnFoe(cellar,"p");pickup(cellar,"heal",-3,2);
  flight(deck(6,11,17,5,1.3,"wood"),2);
  flight(deck(7,19,24,4,2.7,"wood"),2);
  flight(deck(7,26.4,33,3.8,4,"move"),2);
  const perch=deck(7,35,41,4,3.5,"wood");
  pickup(perch,"diamond");
  flight(deck(6,43,51,5,1.75,"wood"));
  cistern(0,23,8,2.45,-1);cistern(-.5,37,8.2,2.9,1);
  const joint=deck(0,51,63,23);
  joint.save=true;
  spawnFoe(joint,"s",false,-7,joint.z-3);
  pickup(joint,"heal",7,1);
  // A traverse across the open fermenters, followed by a descending sluice.
  flight(deck(-7,63,75,5,0,"wood"));
  const turn=deck(-7,76.5,84,7,1.2);
  pickup(turn);spawnFoe(turn,"p",false,-9,turn.z-1);
  for(const x of [-1,4,9]){
    const q=deck(x,77,83,4,2.45,x===4?"move":"wood");
    pickup(q,x===4?"diamond":"coin");
  }
  const bank=deck(9,84,97,5.5,2.45);
  bank.save=true;pickup(bank,"heal",2,4);
  vent(bank);
  place(9,2.45,bank.z+4.4,3,"The Widow’s Press • Three knocks in the pipes.");
  flight(deck(9,99,107,4,1.25,"wood"));
  const rack=deck(5,108.5,120,15);
  spawnFoe(rack,"p",false,9,rack.z);
  vent(rack);
  cistern(3,69,8.4,2,-1);cistern(-2,94,9.5,3.45,1);
  const landing=deck(0,120,127,7,0,"wood");
  landing.save=true;
  pickup(landing,"heal");
  const walk=deck(0,129,140,4.6,0,"wood");
  flight(walk,4);vent(walk);
  const lip=deck(0,141.8,152,13);
  pickup(lip,"diamond");
  place(0,0,lip.z,4.8,"Brother Seam • Cut the golden catches. Let her drink her own.");
  for(const s of [-1,1]){
    cistern(s*8,131,7,2.4,-s);
    for(let j=0;j<16;j++){
      const z=edge-4-j*9.5,x=s*(j>12?12:15);
      const rack=group(stat,x,0,z);
      rack.rotation.y=-s*pi*.5;
      box(rack,prison,0,2,-1.6,9.6,13,.85);
      box(rack,ivy,-4.6,3,-.88,1.3,15,1.25);
      for(let k=-1;k<=1;k++){
        rotCask(rack,2.86*k,.3+1.12*sin(j*6.2+k*2+s),.48,2.18);
        rotCask(rack,2.86*k,4.34+.5*cos(j+k),.45,2.16);
      }
      if(!(j%3))lightPool(x-s*2,2.9,z,0xff6820,20,10);
    }
    for(const z of [8,55,115,148]){
      const x=s*(z===148?6:10);
      box(stat,ivy,x,3,edge-z,1.05,9,1.05);
      box(stat,oak,x,10.36,edge-z,4,.65,.78);
      for(const i of [.9,1.22])rotCask(stat,x*i,8.65+.45*s,edge-z,1.64);
      lightPool(x*.78,3.3,edge-z,0xe29b32,16,8);
    }
  }
  return edge-152;
}

// The abbess wears a cooper's cage. Separate jaw, mitre and needle legs keep
// their pivots after batching. The same puppet hangs upside down in the film.
function motherEffigy(root){
  const cage=group(root),head=group(root,0,7.85,.54),jaw=group(head,0,-1.07,1.1),legs=[];
  ball(cage,sludge,0,3.68,0,8.3,7.3,6.8);
  ball(cage,tendon,0,6.15,.42,5.4,3.86,4.64);
  for(let i=0;i<16;i++){
    const a=group(cage);
    a.rotation.y=i*pi/8;
    const h=4.5+.54*cos(i*9);
    box(a,oak,0,3,3.51,1.38,h,.44).rotation.x=.1;
    tip(a,ivory,0,5.63,3.75,.48,1.45).rotation.x=.34;
    for(const y of [1.64,4.04]){
      box(a,steel,0,y,3.75,1.55,.47,.29);
      ball(a,brass,0,y,3.94,.24);
    }
    muzzle(a,maw,tendon,0,2.87,3.78,1.39,1.82,.85);
    for(const s of [-1,1])tip(a,sludge,s*.24,1.91,4,.16,1.4).rotation.x=pi;
  }
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const leg=group(root,s*2.35,5.45-j*.97,-1.5+j*1.35);
      legs.push({leg,s,j});
      const a=group(leg);
      a.rotation.z=s*(.75-j*.18);
      cyl(a,tendon,s*2,0,0,.64,4.43).rotation.z=pi/2;
      for(let i=0;i<4;i++)cyl(a,ivory,s*(1+i*.66),0,0,.81,.24).rotation.z=pi/2;
      const knee=group(a,s*4.1,0,0);
      knee.rotation.z=-s*(.36-j*.09);
      muzzle(knee,iris,sludge,0,0,0,1.39,1.59,1.42);
      tip(knee,ivory,0,-3.15,0,.93,6.5).rotation.x=pi;
      tip(knee,brass,0,.96,0,.44,1.75);
      batch(leg);
    }
    for(let j=0;j<3;j++){
      const part=group(cage,s*(2.3+j*.97),5.62+.49*j,-1.38-j*.39);
      part.rotation.z=-s*(.45+.16*j);
      rotCask(part,0,0,0,1.48,false);
      muzzle(part,maw,tendon,0,.86,.75,1.35,1.16,.72);
    }
  }
  batch(cage);
  const mask=group(head);
  mesh(mask,hoop,brass,0,.32,-1.72,7.45);
  mesh(mask,hoop,0xe49736,0,.32,-1.69,6.68,6.68,1,false);
  for(let j=-7;j<=7;j++){
    const spoke=group(mask,0,.32,-1.72);
    spoke.rotation.z=j*pi/10;
    tip(spoke,j%2?ivory:brass,0,4.18,0,.54,j%2?1.58:2.33);
    muzzle(spoke,skullTone,boneTone,0,3.55,.21,.76,.9,.74);
  }
  ball(mask,hide,0,.58,-.54,4.36,4.48,3.86);
  muzzle(mask,skullTone,boneTone,0,.32,.5,3.34,3.59,2.91);
  for(const s of [-1,1]){
    ball(mask,ink,s*.78,.53,1.72,1.19,.86,.54).rotation.z=s*.28;
    for(let i=0;i<3;i++)ball(mask,0xffbb39,s*(.52+i*.23),.53+.077*i,2,.19,.29,.12,false);
    tip(mask,ivory,s*1.28,-1.11,1.8,.46,1.56).rotation.z=pi+s*.21;
    for(let i=0;i<4;i++){
      const x=s*(.14+i*.28);
      tip(mask,ivory,x,-.69,2.03,.22,.46+i*.106).rotation.x=pi;
      tip(jaw,ivory,x,-.19,1.02,.21,.5+i*.12);
    }
    for(let j=0;j<3;j++)cyl(mask,s<0?sludge:tendon,s*(1.54+j*.18),-1.6,.64-j*.21,.19,4.6+.7*sin(j*5));
  }
  ball(mask,0x510c14,0,-.79,1.69,2.45,1.63,.67);
  muzzle(mask,iris,tendon,0,1.57,1.64,1.12,1.46,.86);
  ball(jaw,boneTone,0,-.48,.57,2.53,.61,1.26);
  muzzle(jaw,maw,tendon,0,-.38,1.08,1.19,.64,.59);
  batch(mask);batch(jaw);
  return (t,scream=0,aim=0)=>{
    head.rotation.y=aim;
    head.rotation.z=.12*sin(t*1.65)+scream*.24;
    head.rotation.x=.22+.14*cos(t*1.93)-.54*scream;
    jaw.rotation.x=.21+.23*sin(t*4.6)+.86*scream;
    cage.scale.y=1+.046*sin(t*2.85)-.12*scream;
    for(const {leg,s,j} of legs)leg.rotation.z=s*(.13*sin(t*2.65+j*1.73+s)-.27*scream);
  };
}

function hangMother(e){
  const q=e.q, rig=group(world), animate=motherEffigy(e.shell);
  const vat=world.userData.vat=e.vat={rig,animate,locks:[],drops:[],marks:[],cut:0,fall:0,beat:0,tick:1.55,
    wave:0,spent:false,active:true};
  // The press opens the back half of the room when the cage comes down.
  const dam=group(rig,0,0,q.z-1.07);
  vat.limit=dam.position.z+.61;
  for(let i=-8;i<=8;i++){
    box(dam,oak,i*2,.4,0,1.98,.8,.6);
    cyl(dam,steel,i*2,.64,0,.32,1.36);
    mesh(dam,hoop,brass,i*2,1.28,0,.4,.52,.33);
    if(i===8)continue;
    for(let j=0;j<5;j++)mesh(dam,hoop,steel,i*2+.23+j*.38,1.26-.29*sin(j*pi/4),0,.57,.29,.26).rotation.x=j%2;
    box(dam,pits[1],i*2+1,.83,0,2,.09,.6);
  }
  batch(dam);
  e.a.position.z=q.z-5;
  e.shell.position.y=0;
  e.body.visible=false;
  for(const [x,z] of [[-8,3],[8,3],[0,10.6]]){
    const mount=group(rig,x,0,q.z+z);
    cyl(mount,oak,0,.63,0,.87,1.26);
    for(const y of [.15,1.27])cyl(mount,steel,0,y,0,1.16,.19);
    muzzle(mount,skullTone,hide,0,.8,.42,.66,.82,.6);
    batch(mount);
    vat.locks.push(mount);
    const drop=group(rig,x*.45,11.3,q.z-4);
    rotCask(drop,0,0,0,2.38);
    batch(drop);
    vat.drops.push(drop);
    const mark=group(rig);
    mesh(mark,hoop,0xe37535,0,0,0,3.8,3.8,.47,false).rotation.x=pi/2;
    muzzle(mark,maw,tendon,0,.03,0,2.17,2.17,.16).rotation.x=-pi/2;
    mark.visible=false;
    vat.marks.push(mark);
  }
  const cue=vat.cue=group(rig);
  mesh(cue,hoop,0xffbd32,0,-1.03,0,3.24,3.24,.4,false).rotation.x=pi/2;
  for(let i=0;i<3;i++)mesh(cue,hoop,0xffdf82,0,.06*i,0,1.67,1.67,.43,false).rotation.x=pi/2;
  mesh(cue,gem,0xffc442,0,1.17,0,.75,1.21,.75,false);
  tip(cue,0xfff2c0,0,.55,0,.54,.67,.54,false).rotation.z=pi;
  batch(cue);
  vat.target=new T.Vector3().copy(vat.locks[0].position);vat.target.y=1.15;
  cue.position.copy(vat.target);
  const wash=vat.wash=group(rig,0,.13,e.a.position.z);
  for(const c of [0xe8ec6a,sludge])mesh(wash,hoop,c,0,0,0,1,1,.6,false).rotation.x=pi/2;
  wash.children[1].scale.set(.91,.91,1);
  wash.visible=false;
  rig.visible=false;
  motion.push(t=>{
    rig.visible=vat.active && abs(p.z-q.z)<32;
    if(!rig.visible)return;
    cue.rotation.y=t*3;
    cue.scale.setScalar(1+.082*sin(t*7));
    const scream=vat.fall?sin(pi*vat.fall/.85):vat.wave*.76;
    animate(t,scream,clamp(p.x*.069,-.79,.79));
    for(let i=vat.cut;i<3;i++)vat.drops[i].rotation.z=.095*sin(t*1.6+i*2);
  });
}

function strikeCatch(v,m,shaft,near){
  if(!v.active || v.fall || v.wave || !inside(goal,p.x,p.z,.25) || m.hit.has(v))return;
  const b=v.target;
  if(m.radial ? gap(b)>3.15 || abs(p.y-b.y)>1.64 :
    gap(b)>4.4 || shaft.closestPointToPoint(b,true,near).distanceToSquared(b)>1.95)return;
  m.hit.add(v);
  v.fall=.85;
  v.cue.visible=v.locks[v.cut].visible=false;
  dc=0;hitStop=.045;
  strikeSound("iron",.78,.74);
  blood(b,9,brass);
  for(const m of v.marks)m.visible=false;
  v.beat=0;v.tick=1.18;
}

function vintageStep(e,b,dt){
  const v=e.vat;
  if(v.fall){
    v.fall=max(0,v.fall-dt);
    const f=1-v.fall/.85,drop=v.drops[v.cut];
    drop.position.y=11.3-7.65*f*f;
    drop.position.x=v.locks[v.cut].position.x*.45*(1-f);
    drop.position.z=b.z+1+2*f;
    if(v.fall)return;
    drop.visible=false;
    v.cut++;
    shock=.32;hitStop=.07;
    blood(drop.position,24,sludge);blood(drop.position,16,boards);
    strikeSound("body",.51,.85);strikeSound("groan",.49,.86,.06);
    e.hp=max(1,e.total-v.cut*14);
    if(v.cut===3){
      v.active=v.rig.visible=false;
      e.body.visible=true;
      startBroodTransform(e,b);
      return;
    }
    v.wave=1;v.spent=false;v.wash.visible=true;
    v.target.copy(v.locks[v.cut].position);v.target.y=1.15;
    v.cue.position.copy(v.target);
    return;
  }
  if(v.wave){
    v.wave=max(0,v.wave-dt*.72);
    const r=(1-v.wave)*25;
    v.wash.scale.set(r*2,1,r*2);
    if(!v.spent && abs(gap(b)-r)<.89 && p.y<.83 && dash<=0){
      v.spent=true;hurt(1);
    }
    if(!v.wave){v.wash.visible=false;v.cue.visible=true;}
    return;
  }
  // Three remembered footfalls, then all three mouths answer together.
  v.tick-=dt;
  if(v.tick>0)return;
  if(v.beat<3){
    const mark=v.marks[v.beat++];
    mark.position.set(p.x,.093,p.z);mark.visible=true;
    strikeSound("bone",.78-v.beat*.11,.55);
    v.tick=v.beat===3?.89:.53-v.cut*.065;
  }else{
    for(const m of v.marks){
      m.visible=false;
      blood(m.position,8,sludge);
      bile(m.position);
      if(gap(m.position)<1.9 && p.y<1.32 && dash<=0)hurt(1);
    }
    strikeSound("gurgle",.67,.67);
    if(v.cut)broodSpit(e,b,1+2*v.cut,.56,10);
    v.beat=0;v.tick=1.55-.24*v.cut;
  }
}
function vintageCue(v){
  return v.fall?"Cask falling!":v.wave?"Jump the bile wave!":
    "Cut "+["left","right","centre"][v.cut]+" catch · "+v.cut+"/3";
}

// The Tasting. Three close knocks, one stray peck, a cellar answering as one.
// Render the foley only when the reel plays. Its clock pauses with the film.
function tastingFoley(){
  const sr=16000,track=audio.createBuffer(1,sr*30,sr),out=track.getChannelData(0);
  let seed=263,low=0,air=0;
  const noise=()=>((seed=seed*16807%2147483647)/1073741824)-1;
  for(let i=0;i<out.length;i++){
    const t=i/sr,n=noise();
    low+=.014*(n-low);air+=.33*(n-air);
    const breath=.5+.5*sin(1.81*t+sin(t*.72));
    const level=(.25+breath)*(.65-.65*smooth((t-11)/2.8)+2*smooth((t-19)/6));
    out[i]=level*(air*.029+low*.34+.029*sin(288*t+2.7*sin(t*3.1)))*(1-smooth((t-26.7)/.43));
  }
  function knock(at,f,g,d){
    const a=pi*2*f;
    for(let i=0;i<sr*d && i+Math.round(at*sr)<out.length;i++){
      const t=i/sr,w=a*t+.32*sin(48*t);
      out[i+Math.round(at*sr)]+=g*Math.exp(-6*t/d)*
        (.46*sin(w)+.26*sin(w*1.73)+.21*sin(w*3.19)+.58*noise()*Math.exp(-174*t));
    }
  }
  for(const at of [6.8,7.44,8.08]){
    knock(at,157,.66,.54);knock(at+.18,154,.094,.86);
  }
  knock(11.04,89,.47,.29);
  for(let j=0;j<19;j++)knock(14.86+j*.137,720+410*noise(),.089,.049);
  knock(17.92,417,.58,.35);knock(17.927,165,.31,.52);
  // The casks repeat the brass bird’s exact attack, then fall out of tune.
  for(let i=0;i<6;i++)knock(19.62+i*.071,417-i*i*8,.37,.45);
  knock(19.62,62,.59,1.98);
  for(let j=0;j<64;j++)knock(19.64+(j/64)**2*1.2,110+77*noise(),.077,1.31);
  for(let j=0;j<32;j++)knock(22.8+j*.123,82+43*noise(),.14,.8);
  knock(27.1,49,.73,1.54);
  return filmTrack(track);
}
function filmTrack(track){
  let source=null,base=0,offset=0;
  const level=audio.createGain();level.connect(master);
  return {
    get currentTime(){return source?audio.currentTime-base:offset;},
    set muted(v){level.gain.setTargetAtTime(v?0:.75,audio.currentTime,.009);},
    async play(){
      if(source)return;
      source=audio.createBufferSource();source.buffer=track;source.connect(level);
      base=audio.currentTime-offset;source.start(0,offset);
    },
    pause(){
      if(!source)return;
      offset=this.currentTime;source.stop();source.disconnect();source=null;
    },
    dispose(){level.disconnect();}
  };
}

function splitSeal(seal){
  // A broken wax impression of the wedding bird.
  mesh(seal,gem,0xffbc53,0,0,.077,.2,.11,.041,false);
  ball(seal,0xffbc53,.072,.054,.072,.088,.084,.033,false);
  mesh(seal,gem,0xffbc53,-.068,.046,.078,.073,.15,.043,false).rotation.z=.62;
  for(const k of [-1,1])box(seal,ink,-.042,k*.087,.099,.022,.202,.015).rotation.z=k*.32;
}

function tastingStage(player,songbird){
  const set=new T.Scene(),hall=group(set),rows=[];
  set.background=new T.Color(0x07080a);set.fog=new T.FogExp2(0x111309,.087);
  const lamp=new T.PointLight(0xffa64c,5,8),red=new T.PointLight(0xff3814,0,20),
    rim=new T.DirectionalLight(0x91bc95,2.38);
  rim.position.set(-4,5,-4);
  set.add(new T.HemisphereLight(0xffedd5,0x773131,.56),lamp,red,rim);
  for(let i=-5;i<=5;i++){
    box(hall,oak,i*.68,-.14,0,.667,.27,20);
    for(const s of [-1,1]){
      box(hall,steel,3.54*s,.02,i*1.8,.26,.18,1.8);
      box(hall,ivy,s*9,4,i*1.8,1,13,1.8);
    }
  }
  batch(hall);
  for(let i=0;i<6;i++){
    const row=group(set,0,0,-1.7*i);
    for(const s of [-1,1])for(let j=0;j<3;j++){
      rotCask(row,s*(3.32+1.79*j),.51+.65*sin(i*3+j),0,1.43);
      rotCask(row,s*(3.4+1.79*j),3.14+.59*cos(i+j),0,1.52);
    }
    if(i>2)for(let k=-1;k<=1;k++)rotCask(row,k*1.94,.37,-.42,1.57);
    batch(row);rows.push(row);
  }
  const tun=group(set,.81,.11,-.42),label=group(tun,0,1.43,1.089);
  rotCask(tun,0,0,0,2.03,false);
  for(const s of [-1,1]){
    cyl(tun,steel,s*.61,4.87,0,.07,5.25);
    for(let j=0;j<8;j++)mesh(tun,hoop,brass,s*.61,2.43+j*.37,0,.23,.49,.26).rotation.y=j%2;
    ball(label,brass,s*.66,0,.046,.057);
  }
  box(label,brass,0,0,-.013,1.49,.48,.06);
  box(label,hide,0,0,.019,1.41,.4,.036);
  // Raised strokes stay readable in the software renderer as well.
  const glyphs={M:[0,0,0,3,1,1,2,3,2,0],O:[0,0,0,3,2,3,2,0,0,0],
    R:[0,0,0,3,2,3,2,1.6,0,1.6,2,0],W:[0,3,0,0,1,1.65,2,0,2,3]};
  [..."MORROW"].forEach((ch,j)=>{
    const g=glyphs[ch];
    for(let i=2;i<g.length;i+=2){
      const dx=g[i]-g[i-2],dy=g[i+1]-g[i-1];
      box(label,0xffdb94,(j-2.5)*.198+(g[i]+g[i-2]-2)*.034,(g[i+1]+g[i-1]-3)*.039,
        .048,hypot(dx*.068,dy*.078)+.012,.022,.013,false).rotation.z=Math.atan2(dy*.078,dx*.068);
    }
  });
  const wax=group(label,.48,-.21,.09);
  wax.scale.setScalar(.79);
  ball(wax,0xa01421,0,0,0,.39,.384,.1);
  splitSeal(wax);
  batch(tun);
  const thief=player(set,"thief"),{a:seam,head:mask}=storyCast.brother(set);
  thief.a.rotation.y=1.21;
  const hand=group(set),grip=group(set),arm=cyl(set,hide,0,0,0,.18),
    sleeve=cyl(set,stitched,0,0,0,.24),up=new T.Vector3(0,1,0),delta=new T.Vector3();
  ball(hand,steel,0,0,0,.23,.22,.21);
  for(let j=0;j<4;j++){
    ball(hand,brass,.086,.055-j*.043,.061,.092,.049,.112);
    cyl(grip,tendon,.009+j*.047,.02,.061,.049,.224).rotation.x=.36;
  }
  ball(grip,tendon,.089,.092,-.008,.24,.14,.25);
  function reach(part,x,y,z,target){
    delta.set(x,y,z);part.position.copy(delta).lerp(target,.5);
    delta.sub(target);part.scale.y=delta.length();
    part.quaternion.setFromUnitVectors(up,delta.normalize());
  }
  const guide=keepsakes.companion(set,0,0,0,1.03);
  const bird=songbird(set),mother=group(set,0,18,-5.7);
  mother.rotation.z=pi;
  const breathe=motherEffigy(mother);
  const E=(t,a,b)=>smooth((t-a)/(b-a));
  const shot=filmCamera(1.16);
  function draw(t){
    const walk=E(t,.16,4.46),reachOut=E(t,8.8,11.06),grab=E(t,10.72,11.04),pull=E(t,11,11.44),
      pop=E(t,14.85,16.71),peck=E(t,17.73,17.92)*(1-E(t,17.94,18.3)),
      reply=E(t,19.61,19.69)*(1-E(t,19.7,20.67)),reveal=E(t,20.29,26.67);
    const sway=calmCamera?0:1;
    let knock=0;
    for(const at of [6.8,7.44,8.08])knock+=E(t,at,at+.069)*(1-E(t,at+.074,at+.32));
    tun.rotation.z=.013*knock-.016*peck;
    tun.position.z=-.42+.049*knock-.045*peck+.023*sin(t*1.89);
    thief.a.position.set(-.84,.041*(1-walk)*abs(sin(t*7)),3.43-2.58*walk);
    thief.a.rotation.y=2.82-1.42*walk-.24*pull;
    thief.head.rotation.x=.25*pop-.58*reveal;
    thief.head.rotation.y=-.63*pull+.63*pop;
    hand.position.set(-.68+.56*reachOut-.14*pull,.85+.69*reachOut-.14*pull,thief.a.position.z-.28);
    reach(arm,-.83,1.32,thief.a.position.z-.26,hand.position);
    seam.position.set(-1.32,.05,-1.12+1.04*grab);
    mask.rotation.z=.17*sin(3*t)+.34*grab;
    mask.rotation.x=.39*grab-.97*reveal;
    grip.position.set(-1.16+.69*grab,1.06+.35*grab,.05+.53*grab);
    reach(sleeve,-1.26,1.22,seam.position.z,grip.position);
    if(guide){
      guide.bird.visible=t<4.64;
      guide.bird.position.set(-.54+.81*walk,1.87+.31*sin(walk*pi),thief.a.position.z-.53*walk);
      guide.bird.rotation.y=1.04*walk;
      guide.animate(t,0,1);
    }
    bird.bird.visible=t>=14.84;
    bird.bird.position.set(-.64+.47*pop+.12*peck,1.19+.306*pop+.24*sin(pop*pi),.94-.22*pop);
    bird.bird.scale.setScalar(1.36);bird.body.rotation.z=.07*sin(t*13)-.75*peck;
    bird.winder.rotation.y=t*6;
    for(const [wheel,rate] of bird.gears)wheel.rotation.z=t*rate;
    bird.wings.forEach((wing,i)=>wing.rotation.x=(i?1:-1)*(.13+.51*sin(pop*pi)*sin(t*35)));
    for(let i=0;i<rows.length;i++){
      rows[i].position.y=.103*sin(1.89*t-.12*i)+reply*.37;
      rows[i].rotation.z=.011*sin(2*t+i)+.061*reply*(i%2?1:-1);
    }
    mother.visible=t>19;
    breathe(t,.84*reply+.6*reveal+.25*sin(14*t),.11*sin(t*2));
    lamp.position.set(-.28,2.35,1.94);lamp.intensity=4.75+knock*3+peck*2+12*reply;
    red.position.set(.66,8.97,.87);red.intensity=5+reveal*132;
    set.fog.density=.092-.055*reveal;
    if(t<4.64)shot(1.31-.97*walk,3.53-1.76*walk,8.7-5.31*walk,0,1.37,-.43,46);
    else if(t<8.76)shot(.4+.37*E(t,4.64,8)*sway,1.62,2.52-.26*walk,.81,1.54,.6,32);
    else if(t<11.38)shot(-.28,1.34,2.64-.32*reachOut,0,1.47,.56,39);
    else if(t<14.77)shot(-1.68,1.96,1.47,-1.31,1.86,.19,47);
    else if(t<19.59)shot(-.36,1.92,2.38-.37*pop,-.3+.32*pop,1.74,.55,38);
    else if(t<25.5)shot(.24+1.1*sway*reveal,1.22+.81*reveal,5.31+5.25*reveal,0,1.82+6.46*reveal,-2.14,49+9*reveal);
    else shot(.27,5.99,4.84-2.21*E(t,25.5,27.1)*sway,0,9.82,-4.24,39);
    renderer.render(set,camera);
  }
  return {draw,dispose(){set.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}};
}

// A receiving ward. The same hinged skeleton and brass anatomy plate
// stand on the walk into the fermenters and inside the locked room.
function spareFrame(g){
  box(g,oak,0,1.94,-.44,2.01,3.88,.23);
  mesh(g,hoop,brass,0,3,-.25,1.38,1.48,.65);
  muzzle(g,skullTone,stitched,0,3.1,0,.68,.86,.61);
  cyl(g,tendon,0,1.98,0,.18,1.84);
  mesh(g,gem,0x821724,0,2.14,.11,.44,.69,.36);
  ball(g,stitched,0,1.32,0,.73,.43,.48);
  for(const s of [-1,1]){
    cyl(g,stitched,s*.2,.75,0,.26,1.18).rotation.z=.085*s;
    cyl(g,stitched,s*.67,1.97,0,.18,1.34).rotation.z=.12*s;
    for(const y of [1.32,2.52])mesh(g,hoop,brass,s*.66,y,0,.31,.38,.38).rotation.x=pi/2;
    for(let i=0;i<6;i++){
      const h=2.54-.15*i;
      box(g,ivory,s*.31,h,.16,.53-.043*i,.066,.09).rotation.z=s*.32;
      mesh(g,gem,brass,s*(.56-.022*i),h+.08,.19,.085,.14,.12);
    }
    for(let j=0;j<4;j++)cyl(g,ivory,s*(.64+.055*j),1.2,0,.04,.32-.038*j);
  }
  // An engraved diagram with the incision and three reference marks.
  box(g,brass,1.55,2.35,-.3,1.11,1.91,.12);
  box(g,0xe3bd81,1.55,2.35,-.21,1,1.8,.064);
  mesh(g,hoop,ink,1.55,2.95,-.14,.23,.29,.12);
  for(const s of [-1,1]){
    box(g,ink,1.55+s*.13,1.93,-.14,.039,.62,.03).rotation.z=s*.14;
    box(g,ink,1.55+s*.23,2.48,-.14,.039,.58,.03).rotation.z=s*.27;
    for(let j=0;j<5;j++)box(g,ink,1.55+s*.093,2.71-.091*j,-.14,.15,.035,.03).rotation.z=s*.31;
  }
  for(let i=0;i<4;i++)box(g,0x9a1820,1.55,2.77-i*.18,-.11,.043,.115,.036);
  for(let i=0;i<3;i++)box(g,ink,1.93,2.76-i*.29,-.13,.14,.024,.027);
}
function memoryTun(g){
  rotCask(g,0,0,0,2.26,false);
  mesh(g,hoop,brass,0,1.34,1.13,1.49,1.49,.68);
  ball(g,0x401124,0,1.34,1.11,1.46,1.46,.3);
  for(let i=-1;i<=1;i++){
    const face=muzzle(g,i?skullTone:deadTone,stitched,i*.384,1.37-.19*i*i,1.26,.48,.74,.43);
    face.rotation.z=-i*.42;
  }
  cyl(g,brass,0,.51,1.3,.14,.53).rotation.x=pi/2;
}

// The sealed stock is staged apart from the common tuns. Only the central
// bottle turns far enough to identify the person it was made for.
function sealedStage(survivor){
  const set=new T.Scene(),shot=filmCamera(.93),room=group(set);
  set.background=new T.Color(0x0d0710);
  set.fog=new T.FogExp2(0x190b13,.065);
  const amber=new T.PointLight(0xff9b54,8,7),rim=new T.DirectionalLight(0x89d7be,2.4);
  rim.position.set(-4,6,-3);
  set.add(amber,rim,new T.HemisphereLight(0xffe6ce,0x87314b,.87));
  for(let i=-9;i<=9;i++){
    box(room,oak,i*.62,-.13,0,.61,.26,9);
    box(room,ivy,i*.62,2.8,-3.3,.61,6,.45);
  }
  for(const s of [-1,1]){
    const frame=group(room,s*2.7,0,-1.62);
    frame.rotation.y=-s*.27;
    if(s<0)spareFrame(frame);else memoryTun(frame);
    for(let i=0;i<5;i++){
      const chain=group(room,s*(1.85+i*.59),4,-2.36);
      for(let j=0;j<7;j++)mesh(chain,hoop,brass,0,.39*j+.18*sin(i),0,.29,.51,.36).rotation.y=j%2;
    }
  }
  box(room,oak,0,.64,-1.54,3.54,1.29,1.51);
  for(const y of [.13,1.22])box(room,brass,0,y,-.77,3.61,.086,.093);
  for(let i=-4;i<=4;i++)mesh(room,gem,brass,i*.386,.66,-.771,.16,.63,.084);
  batch(room);
  const gate=group(set,0,0,.31);
  for(let i=-10;i<=10;i++)cyl(gate,steel,i*.47,2,0,.11,4.7);
  for(const y of [.32,1.94,3.65])box(gate,steel,0,y,0,10,.21,.18);
  mesh(gate,hoop,brass,0,2.14,.21,.61,.79,.28);
  box(gate,brass,0,1.76,.24,.63,.53,.26);
  mesh(gate,gem,ink,0,1.76,.39,.17,.32,.045);
  batch(gate);
  const {wake,catHead}=survivor(set);
  wake.position.set(.03,.11,1.67);wake.rotation.y=3.23;
  const back=group(set);
  for(let i=-5;i<=5;i++)box(back,oak,i*.63,2.1,3.8,.61,4.2,.36);
  batch(back);
  const bubbles=Array.from({length:15},()=>mesh(set,gem,0xffac65,0,0,0,.039,.066,.039,false));
  const rack=group(set,0,1.31,-1.35);
  const flasks=[-1,0,1].map(s=>{
    const a=group(rack,s*1.04,0,0),glass=s?0x28493e:0x452332;
    cyl(a,glass,0,.53,0,.77,1.04);
    ball(a,glass,0,1.01,0,.77,.53,.77);
    cyl(a,glass,0,1.39,0,.25,.61);
    for(const y of [.06,.21,.92,1.64])cyl(a,brass,0,y,0,y>1?.33:.79,.055);
    cyl(a,0x9d1928,0,1.74,0,.32,.18);
    for(let i=-2;i<=2;i++)mesh(a,gem,0x951420,.053*i,1.64,.123,.062,.27+.12*cos(i*4),.072);
    for(const k of [-1,1]){
      box(a,brass,k*.108,1.21,.31,.023,.55,.033).rotation.z=k*.34;
      box(a,0x936140,k*.319,.568,.277,.047,.61,.04);
    }
    const seal=group(a,0,1.03,.403);
    ball(seal,0x961325,0,0,0,.39,.384,.1);
    mesh(seal,hoop,0xe95239,0,0,.047,.303,.302,.073);
    if(!s){
      splitSeal(seal);
    }else mesh(seal,s<0?gem:hoop,brass,0,0,.073,.13,.21,.044);
    if(s){
      box(a,0xc1a478,0,.56,.395,.62,.56,.024);
      for(const y of [.33,.77])box(a,ink,0,y,.411,.56,.017,.012);
      for(let j=-2;j<=2;j++){
        box(a,ink,j*.091,.51,.415,.021,.12+.065*sin(j+s),.013).rotation.z=.28*s;
        box(a,ink,j*.091,.55,.416,.075,.016,.013).rotation.z=s*.62;
      }
      mesh(a,gem,0x781223,0,.686,.42,.072,.089,.02);
    }
    batch(a);
    return a;
  });
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext("2d");
  ctx.translate(0,256);ctx.scale(1,-1);
  ctx.fillStyle="#e9c48e";ctx.fillRect(0,0,256,256);
  for(let i=0;i<3400;i++){
    ctx.fillStyle=i%2?"#52142a13":"#fff7dd29";
    ctx.fillRect(128+128*sin(i*31),128+128*cos(i*i*3),3,3);
  }
  ctx.strokeStyle="#682630";ctx.lineWidth=3;
  ctx.strokeRect(6,7,244,242);ctx.strokeRect(11,12,234,232);
  ctx.textAlign="center";ctx.fillStyle="#561926";
  ctx.font="bold 33px serif";ctx.fillText("Amontillado",128,70,215);
  ctx.fillRect(47,94,162,3);ctx.fillStyle="#2e1821";
  ctx.font="bold 48px serif";ctx.fillText("MORROW",128,159,216);
  ctx.font="bold 24px serif";ctx.fillText("◆   I   ◆",128,217);
  const px=new Uint8Array(ctx.getImageData(0,0,256,256).data.buffer);
  const map=new T.DataTexture(px,256,256);
  map.colorSpace=T.SRGBColorSpace;map.magFilter=map.minFilter=T.NearestFilter;map.needsUpdate=true;
  const mat=new T.MeshBasicMaterial({map});
  mat.userData.pixels=px;mat.userData.patina=true;
  const label=new T.Mesh(new T.PlaneGeometry(.66,.592),mat);
  label.position.set(0,.558,.402);flasks[1].add(label);
  return {draw(t){
    gate.position.y=4.8*smooth((t-.86)/2.54);
    back.visible=t>=28;
    wake.visible=t<4.42 || t>=28;
    catHead.rotation.x=.22-.33*smooth((t-28)/2);
    catHead.rotation.y=.39*smooth((t-28)/2);
    amber.position.set(t<4.42?-.8:t<8.72?-2: t<12.97?2:.5,2.82,t>=28?.25:.63);
    for(const [i,b] of bubbles.entries()){
      const u=(i*.373+t*.39)%1;
      b.position.set(2.42+.41*sin(37*i+u*3),.86+u*1.28,-.04+.12*cos(3*u+i));
      b.scale.setScalar(.061*sin(pi*u));
    }
    flasks[0].rotation.y=-.59;flasks[2].rotation.y=.59;
    flasks[1].rotation.y=pi*(1-smooth((t-21.4)/3.35));
    if(t<4.42)shot.move(t,0,4.42,[1.52,2.41,6.12,0,1.8,.34,41],[.58,2.26,4.4,0,1.9,0,45]);
    else if(t<8.72)shot.move(t,4.42,8.72,[-1.88,2.71,4,-2.16,2,-1.62,42],[-2.55,2.58,2.18,-2.27,2.4,-1.48,39]);
    else if(t<12.97)shot.move(t,8.72,12.97,[1.42,1.93,2.97,2.46,1.48,-.5,39],[2.25,1.31,2,2.36,1.4,-.48,38]);
    else if(t<21)shot.move(t,13,21,[.65,2.98,3.88,0,2.19,-1.35,40],[-.25,2.38,3.41,0,2.15,-1.35,39]);
    else if(t<28)shot.move(t,21,28,[-.14,2.21,1.43,0,2.17,-1,36],[0,2.04,.97,0,2.09,-1,32]);
    else shot.move(t,28,32,[-.57,1.73,.12,.02,1.61,1.67,39],[-.48,1.82,.48,.02,1.65,1.67,38]);
    renderer.render(set,camera);
  },dispose(){
    label.geometry.dispose();map.dispose();mat.dispose();
    set.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
  }};
}
