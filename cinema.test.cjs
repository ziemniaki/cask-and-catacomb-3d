const assert=require("node:assert/strict");
const { chromium }=require("playwright");
async function check(webgl){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:[webgl?"--enable-unsafe-swiftshader":"--disable-webgl"]});
  try{
    const page=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true});
    const errors=[];
    page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
    page.setDefaultTimeout(7500);
    // Drive the render loop explicitly, including the silent playback fallback.
    await page.addInitScript(()=>{window.requestAnimationFrame=()=>{};});
    await page.goto(process.argv[2]||"http://localhost:8000/");
    const shot=async label=>{
      if(process.env.SHOTS)await page.screenshot({path:"/tmp/"+label+webgl+".jpg"});
    };
    assert.equal(await page.textContent("#buildVersion"),"v145");
    await page.evaluate(()=>display());
    await shot("title");
    await page.tap("#openFilms");
    assert.equal(await page.locator("#filmList button:disabled").count(),18);
    await shot("locked");
    await page.tap("#film-wall");
    await page.keyboard.press("Escape");
    assert(await page.evaluate(()=>$("cinema").open && mode==="menu" && !localStorage.getItem("cask-wall-seen")));
    await page.keyboard.press("Escape");
    await page.tap("#go");
    await page.tap("#skipWall");
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Bargain");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>mode==="play" && !run && level===0));
    // A save from before the Tavern reel must get the promise once.
    await page.evaluate(()=>localStorage.removeItem("cask-bargain-seen"));
    await page.reload();
    await page.tap("#go");
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Bargain");
    await page.tap("#skipWall");
    // Previously skipped films unlock even with a damaged level record.
    await page.evaluate(()=>localStorage.setItem("cask-general-seen","1"));
    await page.reload();
    await page.tap("#go");
    await page.evaluate(()=>{
      load(2);p.set(0,0,-94);
      goldCount=93;health=8;clockAt=performance.now()-12800;
      menu("pause");display();
    });
    const state=()=>page.evaluate(()=>[mode,run,time,level,health,goldCount,checkpoint.x,checkpoint.z,...p.toArray()]);
    const before=await state();
    await page.tap("#openFilms");
    assert.equal(await page.locator("#filmList button:enabled").count(),3);
    await page.tap("#film-general");
    await page.keyboard.press("p");
    assert.equal(await page.textContent("#wallPause"),"Resume");
    await page.setViewportSize({width:812,height:375});
    await page.keyboard.press("p");
    await page.keyboard.press("m");
    await page.evaluate(()=>frame(performance.now()+50));
    await page.tap("#skipWall");
    assert.deepEqual(await state(),before);
    await page.tap("#filmBack");
    await page.evaluate(()=>furthestReached=9);
    await page.tap("#openFilms");
    assert.equal(await page.locator("#filmList button:enabled").count(),17);
    await page.waitForFunction(()=>[...document.querySelectorAll("#filmList img")].every(i=>i.naturalWidth>0),null,{polling:100});
    assert(await page.isDisabled("#film-lastlife"));
    await page.tap("#filmBack");
    await page.evaluate(()=>furthestReached=10);
    await page.tap("#openFilms");
    await page.tap("#film-lastlife");
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Last Life");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>!localStorage.getItem("cask-lastlife-seen")));
    assert(await page.isDisabled("#film-jewel"));
    assert(await page.isDisabled("#film-majesty"));
    await page.tap("#filmBack");
    await page.evaluate(()=>courtReached=true);
    await page.tap("#openFilms");
    await page.tap("#film-majesty");
    assert.equal(await page.getAttribute("#opening","aria-label"),"His Majesty");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>!prologue.seenOrder(15)));
    await page.tap("#film-jewel");
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Crown Jewel");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>!localStorage.getItem("cask-jewel-seen")));
    await shot("films");
    await page.setViewportSize({width:375,height:812});
    await shot("portrait");
    for(const id of ["pretender","fracture"]){
      await page.tap("#film-"+id);
      await page.tap("#skipWall");
      assert(await page.evaluate(id=>!localStorage.getItem("cask-"+id+"-seen"),id));
    }
    await page.tap("#film-first");
    assert.equal(await page.getAttribute("#opening","aria-label"),"The First Machine");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>!prologue.seenOrder(7)));
    await page.tap("#film-acquaintance");
    assert.equal(await page.getAttribute("#opening","aria-label"),"An Old Acquaintance");
    await page.tap("#skipWall");
    await page.tap("#film-eleven");
    assert.equal(await page.getAttribute("#opening","aria-label"),"Eleven Lives");
    await page.tap("#skipWall");
    await page.tap("#film-sealed");
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Sealed Bottles");
    await page.tap("#skipWall");
    await page.tap("#film-escapement");
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Escapement");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>!prologue.seenOrder(2)));
    await page.tap("#film-grave");
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Wrong Grave");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>!prologue.seenOrder(1)));
    await page.tap("#film-tide");
    await page.tap("#skipWall");
    await page.tap("#filmBack");
    assert.deepEqual(await state(),before);
    await page.keyboard.press("Escape");
    // Only the camera and dialogue should advance during an interrupt.
    await page.evaluate(()=>{
      window.doneCount=0;window.disposals=0;
      window.short={id:"test-reaction",name:"Reaction",length:1.75,
        build:()=>({draw(){},dispose(){disposals++}}),lines:[[.1,1.5,"Listen.","Ash"]]};
      if(!prologue.interrupt(short,()=>doneCount++))throw Error("interrupt not queued");
      frame(last+30);
    });
    const paused=await state();
    assert.equal(paused[0],"opening");
    await page.evaluate(()=>{for(let i=0;i<4;i++)frame(last+200)});
    assert.equal(await page.textContent("#wallSpeaker"),"Ash");
    assert.deepEqual(await state(),paused);
    await page.evaluate(()=>{for(let i=0;i<6;i++)frame(last+200)});
    assert.deepEqual(await page.evaluate(()=>[mode,doneCount,disposals,prologue.interrupt(short)]),["play",1,1,false]);
    assert.deepEqual((await state()).slice(1),paused.slice(1));
    await page.evaluate(()=>{load(1);prologue.queueEntry(1);frame(last+50)});
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Wrong Grave");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>mode==="play" && prologue.seenOrder(1) && !prologue.queueEntry(1)));
    await page.evaluate(()=>{load(2);prologue.queueEntry(2);frame(last+50)});
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Escapement");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>{
      if(!prologue.seenOrder(2)||prologue.queueEntry(2)||keepsakes.companion(world,0,0,0,1))return false;
      p.set(0,0,-5);floor=platforms.find(q=>q.y===0 && inside(q,0,-5));
      for(let i=0;i<165;i++)step(.01);
      attackQueue=.17;for(let i=0;i<48;i++)step(.01);
      load(3);const saved=!!world.getObjectByName("The red-thread bird");
      load(0);return saved && !keepsakes.companion(world,0,0,0,1);
    }));
    await page.evaluate(()=>{load(3);prologue.afterVesper();frame(last+50)});
    assert.equal(await page.getAttribute("#opening","aria-label"),"Seventy-Three");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>mode==="play" && !prologue.afterVesper()));
    await page.evaluate(()=>{
      load(5);const f=world.userData.foundry,r=f.halls[2];
      floor=r.bank;p.set(0,r.bank.y,r.bank.z);r.started=true;boneStep(f,0);
      if(world.userData.reel)throw Error("Locked gate started film");
      r.open=true;boneStep(f,0);frame(last+20);
    });
    assert.equal(await page.getAttribute("#opening","aria-label"),"Eleven Lives");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>mode==="play" && !prologue.afterSaint()));
    await page.evaluate(()=>{
      load(6);const e=enemies.find(e=>e.command);
      floor=goal;p.copy(e.a.position);e.command.phase=3;e.hp=1;e.exposed=time+2;dashWindow=.4;
      slam(goal);frame(last+12);
    });
    assert.equal(await page.getAttribute("#opening","aria-label"),"An Old Acquaintance");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>mode==="play" && loot.some(l=>l.kind==="gift")));
    // A repeat kill gets the short execution, even on a pre-v142 save.
    await page.evaluate(()=>{
      load(6);const e=enemies.find(e=>e.command);
      floor=goal;p.copy(e.a.position);e.command.phase=3;e.hp=1;e.exposed=time+2;dashWindow=.4;
      slam(goal);frame(last+12);
    });
    assert.equal(await page.getAttribute("#opening","aria-label"),"An Old Acquaintance");
    await page.tap("#wallPause");
    assert.match(await page.textContent("#filmTime"),/0:06$/);
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>mode==="play" && loot.some(l=>l.kind==="gift")));
    await page.evaluate(()=>{load(7);prologue.queueEntry(7);frame(last+12)});
    assert.equal(await page.getAttribute("#opening","aria-label"),"The First Machine");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>mode==="play" && prologue.seenOrder(7) && !prologue.queueEntry(7)));
    await page.evaluate(()=>{
      load(8);
      const h=world.userData.engine;
      floor=h.pier;p.set(floor.x,floor.y,floor.z);millStep(h,.01);frame(last+12);
    });
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Pretender");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>mode==="play" && !prologue.atMill()));
    await page.evaluate(()=>{
      const h=world.userData.engine;
      h.boss.hp=0;millDeath(h.boss);frame(last+12);
    });
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Fracture");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>mode==="play" && loot.some(l=>l.kind==="key") && !prologue.afterClock()));
    await page.evaluate(()=>{
      load(9);
      const s=wharfBattle;
      floor=s.deck;p.set(floor.x,floor.y,floor.z);
      s.openAt=time-1;wharfStep();frame(last+12);
    });
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Last Life");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>mode==="play" && wharfBattle.open && !prologue.afterWharf()));
    await page.evaluate(()=>{
      load(10);
      const r=reliquaryWing;
      floor=r.court;p.set(0,floor.y,floor.z-10.36);
      wardens=0;for(const l of [...loot])if(l.kind==="key")loot.splice(loot.indexOf(l),1);
      step(.01);
      if(!loot.some(l=>l.kind==="vault")||world.userData.reel)throw Error("unguarded theft");
      enemies.splice(0,enemies.length);
      frame(last+32);
    });
    assert.equal(await page.getAttribute("#opening","aria-label"),"The Crown Jewel");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>{
      step(.01);display();
      return mode==="play" && !locked() && !prologue.stolen() && objective()[1]==="Reach the King’s Court";
    }));
    await page.evaluate(()=>{load(15);prologue.queueEntry(15);frame(last+12)});
    assert.equal(await page.getAttribute("#opening","aria-label"),"His Majesty");
    await page.tap("#skipWall");
    assert(await page.evaluate(()=>{
      if(mode!=="play"||prologue.queueEntry(15))return false;
      for(const w of court.wards){
        floor=w.q;p.set(floor.x,0,floor.z);step(.01);
        if(!w.taken||!$("memory").textContent.includes(w.name))return false;
        court.clock+=3.5;resetView();display();
      }
      return !locked();
    }));
    assert.deepEqual(errors,[]);
    console.log(webgl?"WebGL":"Canvas","film locks, legacy saves, rotation, paused replay and one-shot interruption passed");
  }finally{await browser.close()}
}
(async()=>{await check(false);await check(true)})().catch(err=>{console.error(err);process.exitCode=1});
