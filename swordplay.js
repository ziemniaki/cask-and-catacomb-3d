// The Answering Blade. Use the same two-link limb solver as the vine ride.
// Only the rehearsal uses vectors and matrices. Both renderers sample the
// resulting rig, including its two hand sockets, from the same clock.
let bladeForms;
function rehearseBlade(){
  const rig=rootRidePoses??=bakeRootRide();
  const low=[.30,.24,.31],back=[-.34,.24,-.31];
  function form(height,lean,twist,tilt,feet,free,elbow,wrist,hip=.26){
    return rig.poseRide(0,0,null,{
      body:[height,lean,hip,feet,[free.slice(0,3),elbow],[free.slice(3),wrist]],
      twist,tilt
    });
  }
  const coiled=form(.66,.38,-.72,.15,[low,back],
    [.09,.01,.16,-.05,.08,.19],[-.18,-.07,-.12],[-.11,.07,-.1]);
  const reach=form(.69,.46,.49,-.13,[[.27,.24,.42],[-.29,.24,-.32]],
    [.12,-.04,-.16,.11,-.11,-.13],[-.07,-.08,.16],[.09,.025,.18]);
  const folded=form(.72,.31,1.08,-.21,[[.34,.24,.34],[-.35,.24,-.22]],
    [.04,.08,-.19,.12,-.06,-.1],[.14,-.11,.11],[.17,.04,.04],.52);
  const draw=form(.56,.71,-.84,.26,[[.31,.24,.47],[-.28,.25,-.41]],
    [.1,.07,.17,.01,.04,.2],[-.08,-.09,-.16],[-.08,-.13,-.09]);
  const lunge=form(.59,.62,.65,-.27,[[.27,.24,.48],[-.25,.25,-.42]],
    [.17,.01,-.14,.11,.08,-.1],[-.05,-.05,.2],[.02,-.02,.18]);
  const high=form(.84,-.13,-.14,.09,[[.23,.24,.21],[-.28,.24,-.16]],
    [.04,.11,.15,-.11,.17,.06],[-.04,.17,.1],[.1,.15,.07]);
  const cleave=form(.56,.68,.26,.11,[[.31,.24,.41],[-.31,.24,-.41]],
    [.08,.12,-.13,.14,.08,-.13],[.05,-.12,.14],[.04,-.09,.17]);
  const turn=form(.71,.34,.12,.19,[[.34,.23,.22],[-.27,.32,-.34]],
    [.16,.01,-.15,.18,-.02,-.05],[-.18,-.02,.08],[-.18,.01,.06],.08);
  const pounce=form(.86,.43,.27,.12,[[.22,.61,.41],[-.23,.32,-.42]],
    [.11,.09,.16,.03,.13,.16],[-.12,-.12,-.13],[-.08,-.09,-.17]);
  const arc=form(.83,.31,.48,.21,[[.32,.68,.26],[-.33,.42,-.33]],
    [.14,.025,.13,-.02,.09,.18],[-.16,-.02,-.1],[-.08,-.12,-.15]);
  const fall=form(.90,.23,-.33,-.12,[[.28,.35,-.32],[-.27,.23,.28]],
    [.14,.12,.04,.04,.14,.08],[-.14,-.06,-.08],[-.06,-.16,-.05]);
  return {coiled,reach,folded,draw,lunge,high,cleave,turn,pounce,arc,fall};
}

function blendFrame(out,a,b,t,first=0,end=out.length){
  for(let i=first;i<end;i++)out[i]=a[i]+(b[i]-a[i])*t;
}
function leapFrame(out){
  const r=bladeForms;
  if(roll>0){
    const t=clamp(1-roll/.45,0,1);
    blendFrame(out,r.arc,rootRidePoses.curl,smooth(t*6)*(1-smooth((t-.65)/.35)));
  }else if(vy>0)blendFrame(out,r.pounce,r.arc,smooth(1-vy/10));
  else blendFrame(out,r.arc,r.fall,smooth(-vy/9));
}
// Shared progress for the body, steel, trace and return stroke.
function bladeBeat(m,t){
  return clamp((t-m.wind)/(m.cut-m.wind),0,1);
}
function bladePoseHero(m,t,dt,pace,air){
  const r=bladeForms, buf=rootRideMix;
  const f=bladeBeat(m,t),back=m.twin && f>=.5;
  const u=m.twin?(back?2*f-1:2*f):f;
  const k=.48*u+.52*smooth(u), s=back || m.side<0 ? 1-k : k;
  const start=smooth(t/m.wind),finish=smooth((t-m.cut)/(1-m.cut));
  const strength=start*(1-finish);
  let yaw=0,pitch=0,turn=0,bank=0;
  if(m.spin){
    // Pivot through the planted foot. The sword stays extended on the
    // outside of the turn instead of rotating a second time in the wrist.
    turn=-.53*start+2*pi*k+.53*finish;
    yaw=-1.24;pitch=.28-.61*k;
    blendFrame(buf,r.draw,r.turn,smooth(f*3));
    if(f>.72)blendFrame(buf,buf,r.coiled,smooth((f-.72)/.28));
  }else if(m.vertical){
    blendFrame(buf,r.high,r.cleave,k);
    yaw=-.19+.44*k;pitch=-1.53+2.01*k;bank=1.5;
  }else if(m.thrust){
    blendFrame(buf,r.draw,r.lunge,smooth(f*1.65));
    yaw=-.16+.25*k;pitch=.15-.32*k;
  }else if(m.draw){
    blendFrame(buf,r.draw,r.lunge,k);
    yaw=-1.75+3.26*k;pitch=.23-.46*k;
  }else{
    const reverse=m.side<0 || back;
    if(s<.5)blendFrame(buf,r.coiled,r.reach,s*2);
    else blendFrame(buf,r.reach,r.folded,(s-.5)*2);
    yaw=(s*2-1)*(m.glaive?1.87:1.66);
    const reset=m.twin?smooth((f-.416)/.168):0;
    pitch=m.twin?-.52+.97*(k+(back?1:0)-reset):reverse?.36-.85*k:-.49+.87*k;
    bank=(m.twin?1-2*reset:reverse?-1:1)*.52;
  }
  if(air){
    const a=bladeAirMix;
    leapFrame(a);
    blendFrame(buf,buf,a,.94,15*12,23*12);
  }
  const body=hero.model;
  body.custom(buf,min(1,dt*84)*(.46+.54*strength));
  if(!air && pace>.25 && !m.spin)body.sample("sprint",(stride/(2*pi))%1,.69*pace,true);
  if(finish>0){
    if(air)body.custom(bladeAirMix,finish);
    else body.sample(pace>.25?"sprint":"guard",(stride/(2*pi))%1,finish);
  }
  m.turn=turn+m.fromTurn*(1-start);
  m.pitch=pitch;m.yaw=yaw;m.bank=bank;
  m.weight=strength;
}
let bladeAirMix;

// Two future button edges at most. A held key repeats only once the
// deliberate taps are exhausted. Hit-stop doesn't age the queue.
const cuts=[];
let pattern=0,patternTime=0;
function cancelStroke(){
  pending=focus=null;
  attack=0;
}
function pressBlade(heavy){
  if(dash>0 && pending && !pending.burst)cancelStroke();
  if(cuts.length<(attack>0?2:3))cuts.push({heavy,life:.49+.45*cuts.length});
}
function clearCuts(){
  cuts.length=0;
  pattern=patternTime=0;
  attackQueue=heavyQueue=0;
}
function readBlade(dt){
  for(let i=cuts.length-1;i>=0;i--)if((cuts[i].life-=dt)<=0)cuts.splice(i,1);
  if(court || tribunal?.tower || frogTime>0 || plunge){
    cuts.length=0;
    return;
  }
  const tap=cuts[0],strong=tap?tap.heavy:heavyQueue>0;
  const repeat=held || pcInput.hit || keys.has("KeyJ") || keys.has("KeyX");
  if(!tap && !strong && !repeat && attackQueue<=0)return;
  // Never interrupt an active edge, including the second half of a crosscut.
  const link=pending?.link??1;
  if(attack>0 && 1-attack/swingDuration<link)return;
  if(tap)cuts.shift();
  if(strong && !floor && (jumps>0 || vy<0)){
    clearCuts();
    plunge=true;attack=roll=dash=0;pending=focus=null;vy=-22;
  }else slash(strong);
}
function nextForm(special,burst){
  if(patternTime<=0 || burst)pattern=0;
  pattern=(pattern%100)*10+(special?2:1);
  patternTime=.77;
  if(!awakened || burst)return "";
  const form=pattern===111?"Twin Fang":pattern===212?"Gravewind":"";
  if(form){
    pattern=0;
    $("technique").textContent=form;
    artTime=.62;
  }
  return form;
}

let awakened=false,artTime=0;
const bladeKey="cask-answering-blade";
function knowBlade(){
  try{return localStorage.getItem(bladeKey)==="1";}catch{return false;}
}
function awakenBlade(){
  awakened=true;
  if(!knowBlade()){
    world.userData.revelation=true;
    try{localStorage.setItem(bladeKey,"1");}catch{}
  }
}
function revealBlade(){
  world.userData.revelation=false;
  syncClock();
  labResetInput();
  clearCuts();
  mode="awakening";
  if(!touch){$("fangKeys").textContent="J · J · J";$("windKeys").textContent="L · J · L";}
  $("awakening").hidden=false;
  $("ui").hidden=$("icons").hidden=true;
  $("acceptBlade").focus?.({preventScroll:true});
  strikeSound("iron",.55,.29);
  strikeSound("bellPlate",.67,.31,.14);
}
function acceptBlade(){
  if(mode!=="awakening")return;
  $("awakening").hidden=true;
  $("ui").hidden=$("icons").hidden=false;
  labResetInput();
  mode="play";last=performance.now();clockAt=last-run*1000;
}

// One short-lived crescent per room. It shares the final swing's hit list
// and cannot operate puzzle switches, parry missiles or bypass boss armour.
function castGravewind(m){
  let w=world.userData.gravewind;
  if(!w){
    const a=windMesh(world,"sweep",0xffba70,true);
    const echo=windMesh(a,"sweep",0xb51b12,true);
    echo.position.set(0,-.17,-.48);
    echo.scale.set(.85,1.3,1);
    w=world.userData.gravewind={a,from:new T.Vector3(),left:new T.Vector3(),right:new T.Vector3()};
  }
  w.from.copy(p);w.from.y+=.87;
  w.a.position.copy(w.from);
  w.a.rotation.y=m.aim;w.a.scale.set(1.9,.68,1.04);
  w.a.visible=true;
  w.x=sin(m.aim);w.z=cos(m.aim);
  w.travel=0;
  w.move={wave:true,origin:w.from,hit:m.hit,heavy:true,aim:m.aim,spin:true};
  noiseSweep(2520,140,.34,.28);
  strikeSound("iron",.44,.19);
}
function advanceGravewind(w,dt){
  if(!w?.a.visible)return;
  const b=w.a.position;
  w.travel+=dt*24;
  b.set(w.from.x+w.x*w.travel,w.from.y,w.from.z+w.z*w.travel);
  if(w.travel>7.5 || !clearRay(w.from,b)){
    w.a.visible=false;return;
  }
  const span=1.86*(1-.66*smooth((w.travel-6.15)/1.35));
  w.a.scale.x=span;
  w.a.rotation.z=.16*sin(w.travel*1.35);
  w.left.set(b.x-w.z*span,b.y,b.z+w.x*span);
  w.right.set(b.x+w.z*span,b.y,b.z-w.x*span);
  contact(w.move,w.left,w.right);
}
