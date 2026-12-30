"use strict";

// Film stages share the game's camera, but never borrow actors from the run.
// A shot is eye XYZ, target XYZ and vertical field of view. A new shot cuts
// immediately. Travel within a shot eases to rest at both ends.
function filmCamera(frameWidth=1.16){
  const aim=new T.Vector3();
  function shot(x,y,z,tx,ty,tz,fov){
    camera.fov=360/pi*Math.atan(Math.tan(fov*pi/360)*max(1,frameWidth/camera.aspect));
    camera.position.set(x,y,z);
    camera.updateProjectionMatrix();
    aim.set(tx,ty,tz);
    camera.lookAt(aim);
    originLight.value.copy(aim);
  }
  shot.move=(t,from,to,left,right)=>{
    const u=calmCamera?0:smooth((t-from)/(to-from));
    shot(...left.map((v,i)=>v+(right[i]-v)*u));
  };
  return shot;
}

// Absolute poses also work on the first frame after a pause or resize.
function filmReaction(actor,t,start,turn,nod,hold=.66){
  const u=smooth((t-start)/.37)-smooth((t-start-.37-hold)/.61);
  actor.head.rotation.y+=turn*u;
  actor.head.rotation.x+=nod*u;
  actor.torso.rotation.z+=turn*.13*u;
}

function createCinema(catalogue){
  let films, take=null, track=null;
  const seen=new Set(), discovered=new Set();
  const pad=n=>String(n).padStart(2,"0");
  const duration=t=>Math.floor(t/60)+":"+pad(Math.floor(t%60));
  function all(){return films??=catalogue();}
  function entry(n){return all().find(f=>f.level===n && f.entry);}
  function flag(id,kind){
    try{return localStorage.getItem("cask-"+id+"-"+kind)==="1";}catch{return false;}
  }
  function mark(id,kind){
    (kind==="seen"?seen:discovered).add(id);
    try{localStorage.setItem("cask-"+id+"-"+kind,"1");}catch{}
  }
  function watched(id){return seen.has(id)||flag(id,"seen");}
  function available(f){
    return f.id==="wall" || f.id==="bargain" || discovered.has(f.id) || watched(f.id) ||
      flag(f.id,"discovered") || ((f.id==="jewel" || f.id==="majesty") && casualAvailable(15)) || (f.id==="lastlife" && furthestReached>=10) || (f.level===8 && furthestReached>=9) || (f.id==="acquaintance" && furthestReached>=7) ||
       (f.id==="eleven" && furthestReached>=6) || (f.id==="sealed" && furthestReached>=5) || (f.id==="seventy" && furthestReached>=4) || (f.entry && f.level<=furthestReached);
  }
  function gallery(focusId){
    if(mode!=="menu" && mode!=="pause")return;
    const dialog=$("cinema"), grid=$("filmList");
    const previous=focusId ? grid.scrollTop : 0;
    grid.replaceChildren();
    let unlocked=0, focus;
    for(const [index,f] of all().entries()){
      const button=document.createElement("button"), open=available(f);
      const number=document.createElement("small"), title=document.createElement("strong");
      const badge=document.createElement("span"), detail=document.createElement("span");
      button.disabled=!open;
      button.id="film-"+f.id;
      number.textContent=(f.level?"Level "+(f.level===15?"10A":f.level):f.place||"Prologue")+(open && f.level?"  ·  "+f.place:"");
      title.textContent=open?f.name:"Undiscovered";
      detail.append(number,title);
      if(open){
        unlocked++;
        const image=document.createElement("img");
        image.src="stills/"+f.id+".webp";
        image.alt="";
        button.appendChild(image);
        badge.textContent=duration(f.length)+"  ▸";
        button.onclick=()=>{
          dialog.close();
          play(f,"gallery");
        };
        if(f.id===focusId)focus=button;
      }else{
        const seal=document.createElement("span");
        seal.className="filmSeal";
        seal.textContent=pad(index+1);
        button.appendChild(seal);
        badge.textContent="◇";
      }
      button.append(detail,badge);
      grid.appendChild(button);
    }
    $("filmCount").textContent=unlocked+" / "+all().length+" available";
    $("filmBack").textContent=mode==="pause"?"Back to pause":"Back to title";
    dialog.showModal();
    grid.scrollTop=previous;
    if(focusId==="cast")focus=$("openCast");
    (focus||grid.firstChild).focus({preventScroll:true});
  }
  function caption(t){
    const cue=take.film.lines?.find(([a,b])=>t>=a && t<b);
    if(take.line!==cue){
      $("wallLine").textContent=cue?.[2]||"";
      $("wallSpeaker").textContent=cue ? (cue[3]||"The thief") : "";
      take.line=cue;
    }
    $("filmCaption").style.opacity=cue?min(smooth((t-cue[0])/.18),smooth((cue[1]-t)/.19)):0;
  }
  function draw(){
    const {film,t}=take;
    if(film.id==="cast"){take.stage.draw(t);take.rendered=t;return;}
    const fade=(a,b)=>smooth((t-a)/(b-a));
    // Short, titleless encounters can supply just a stage and a duration.
    const end=film.card?.[0]??film.length;
    if(t<end)take.stage.draw(t);
    const blackout=film.blackout?.(fade)||0;
    $("wallFade").style.opacity=max(blackout,1-fade(0,film.fadeIn??.61),fade(end-(film.fadeOut??.16),end));
    $("wallTitle").style.opacity=film.card ? fade(film.card[1],film.card[2])*(1-fade(film.card[3],film.card[4])) : 0;
    caption(t);
    $("filmProgress").style.transform="scaleX("+t/film.length+")";
    $("filmTime").textContent=duration(t)+" / "+duration(film.length);
    take.rendered=t;
  }
  function finish(){
    if(!take)return;
    const {film,source,previous,stage,done,mist,light,takeFog,priorSeed}=take;
    take=null;
    track?.pause();
    track?.dispose?.();
    if(track?.removeAttribute){track.removeAttribute("src");track.load();}
    track=null;
    stage.dispose?.();
    harborMist.value=mist;
    carillonMist.value.w=takeFog;
    seed=priorSeed;
    originLight.value.copy(light);
    $("portraits").hidden=$("opening").hidden=true;
    $("icons").hidden=false;
    mode=previous;
    labResetInput();
    last=performance.now();
    if(source==="gallery"){
      $("veil").hidden=false;
      gallery(film.id);
      return;
    }
    mark(film.id,"seen");
    if(source==="intro"){enter();return;}
    $("ui").hidden=$("pause").hidden=false;
    clockAt=last-run*1000;
    done?.();
  }
  function resumeTrack(){
    if(!track || take.silent)return;
    const current=take;
    audio?.resume();
    track.play().catch(()=>{if(take===current && !current.paused)current.silent=true;});
  }
  function pause(value){
    if(!take || take.film.id==="cast" || take.paused===value)return;
    take.paused=value;
    take.last=null;
    $("wallPause").textContent=value?"Resume":"Pause";
    $("filmTime").hidden=!value;
    if(value)track?.pause();
    else resumeTrack();
  }
  function play(film,source,done){
    if(take || !film)return false;
    if(mode==="menu" || mode==="pause")openAudio();
    else {finishPhrase();registrar.stop();stopHarborSurf();}
    const previous=mode,mist=harborMist.value,light=originLight.value.clone();
    const takeFog=carillonMist.value.w,priorSeed=seed;
    harborMist.value=carillonMist.value.w=0;
    // Construct one scene on demand. No preview scene is retained by the list.
    const stage=film.build();
    take={film,source,previous,stage,done,mist,light,takeFog,priorSeed,last:null,t:0,stall:0,rendered:-1,paused:false};
    if(source!=="gallery")mark(film.id,"discovered");
    labResetInput();
    mode="opening";
    $("ui").hidden=$("pause").hidden=$("icons").hidden=$("veil").hidden=true;
    if(film.id==="cast"){
      $("portraits").hidden=false;
      $("castBack").focus({preventScroll:true});
      take.silent=true;
      draw();
      return true;
    }
    $("opening").hidden=false;
    $("opening").setAttribute?.("aria-label",film.name);
    $("wallTitle").textContent=film.heading||film.place||"";
    const sub=document.createElement("small");
    sub.textContent=film.subtitle||film.name;
    $("wallTitle").appendChild(sub);
    $("wallPause").textContent="Pause";
    $("wallMute").textContent=muted?"Sound on":"Mute";
    $("filmTime").hidden=true;
    $("wallLine").textContent=$("wallSpeaker").textContent="";
    $("opening").focus({preventScroll:true});
    draw();
    track=film.sound?.()||null;
    take.silent=!track;
    if(track){track.muted=muted;resumeTrack();}
    return true;
  }
  function frame(now){
    if(!take || take.paused)return;
    const dt=take.last===null?0:clamp((now-take.last)/1000,0,.25);
    take.last=now;
    // Sound is the master while available. A stalled or unavailable decoder
    // must never strand a run in a film.
    if(!take.silent){
      if(track.currentTime>take.t){take.t=track.currentTime;take.stall=0;}
      else take.stall+=dt;
      if(take.stall>1.5 || track.error || track.ended){
        track.pause();take.silent=true;
      }
    }
    if(take.silent)take.t+=dt;
    if(take.t>=take.film.length-.025){finish();return;}
    if(take.t-take.rendered>=1/30-.001)draw();
  }
  function enter(){
    const next=mode==="menu" && all().find(f=>(f.id==="wall"||f.id==="bargain") && !watched(f.id));
    if(next)play(next,"intro");
    else start();
  }
  function wire(){
    $("openFilms").onclick=()=>gallery();
    $("openCast").onclick=()=>{
      $("cinema").close();
      play({id:"cast",length:Infinity,build:portraitStage},"gallery");
    };
    $("castBack").onclick=finish;
    $("filmBack").onclick=()=>$("cinema").close();
    $("skipWall").onclick=finish;
    $("wallPause").onclick=()=>pause(!take.paused);
    $("wallMute").onclick=()=>{
      $("sound").onclick();
      if(track)track.muted=muted;
      $("wallMute").textContent=muted?"Sound on":"Mute";
    };
  }
  // Queue at the simulation boundary, after the triggering action resolves.
  // Entry shots preserve the split. Mid-level shots sample the active clock.
  function queue(film,done){
    if(!film || world.userData.reel)return false;
    if(watched(film.id)){
      if(!film.encore)return false;
      // Repeat victories use only the last shot sequence. Keep gallery timing intact.
      const full=film,offset=full.encore;
      film={...full,length:full.length-offset,lines:[],fadeIn:.12,
        sound:()=>full.sound(offset),build:()=>{
          const stage=full.build();
          return {draw:t=>stage.draw(offset+t),dispose:()=>stage.dispose?.()};
        }};
    }
    world.userData.reel={film,done};
    return true;
  }
  function consume(){
    const {film,done}=world.userData.reel;
    world.userData.reel=null;
    if(!film.entry && !labSession && level)syncClock();
    play(film,"story",done);
  }
  return {wire,frame,finish,pause,enter,consume,queueEntry:n=>queue(entry(n)),
    afterVesper:()=>queue(all().find(f=>f.id==="seventy")),
    afterMother:()=>queue(all().find(f=>f.id==="sealed")),
    afterSaint:()=>queue(all().find(f=>f.id==="eleven")),
    atMill:()=>queue(all().find(f=>f.id==="pretender")),
    afterClock:()=>queue(all().find(f=>f.id==="fracture")),
    afterWharf:()=>queue(all().find(f=>f.id==="lastlife")),
    stolen:()=>queue(all().find(f=>f.id==="jewel")),
    afterAsh:()=>queue(all().find(f=>f.id==="acquaintance")),
    interrupt:(film,done)=>mode==="play" && queue(film,done),
    seenVesper:()=>watched("registrar"),seenTasting:()=>watched("tasting"),
    seenOrder:n=>watched(entry(n).id),redraw:()=>{if(take)draw();}};
}
