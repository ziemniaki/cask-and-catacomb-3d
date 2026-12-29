// Optional development check. See README for the static server and Playwright.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
async function check(webgl) {
  const args = webgl ? ["--enable-unsafe-swiftshader"] : ["--disable-webgl"];
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 800, height: 450 },
      hasTouch: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && (webgl || !/WebGL context/i.test(m.text())))
        errors.push(m.text());
    });
    await page.addInitScript(() => (window.requestAnimationFrame = () => {}));
    await page.goto(process.argv[2] || "http://localhost:8000/");
    await page.waitForFunction(
      () => swatches.filter(Boolean).length === 56,
      null,
      { polling: 100, timeout: 10000 },
    );
    assert.equal(await page.locator("#buildVersion").textContent(),"v138");
    assert.ok(await page.locator("#buildVersion").isVisible(),"build number on the title screen");
    await page.waitForFunction(()=>{
      const mat=masonry.find(bin=>bin.mesh.material.name==="Wall panel")?.mesh.material;
      return mat?.map?.image.width===256 && mat.userData.patina && mat.userData.pixels.length===256*256*4;
    },null,{polling:100});
    const result = await page.evaluate(() => {
      start();
      muted = true;
      for (let n = 0; n < 14; n++) {
        load(n);
        step(0.01);
        display();
        if (renderer.isWebGLRenderer && renderer.getContext().getError())
          throw Error("GL error at stage " + n);
      }
      load(1);
      spawnFoe(checkpoint, "s", false, -2, -2);
      spawnFoe(checkpoint, "z", false, 2, -2);
      step(0.01);
      display();
      const rigs = [
        hero.model,
        ...enemies.filter((e) => e.model?.root.visible).map((e) => e.model),
      ];
      return {
        gpu: !!renderer.isWebGLRenderer,
        hasNormal: rigs.map((r) => !!r.skin.geometry.attributes.normal),
        halo: !!haloMap,
      };
    });
    assert.equal(result.gpu, webgl);
    assert.equal(result.halo, webgl);
    assert.ok(
      result.hasNormal.length >= 3 &&
        result.hasNormal.every((n) => n === !webgl),
    );
    if (webgl) {
      // Render the same frozen scene twice, with and without vertex normals.
      const identical = await page.evaluate(() => {
        const gl = renderer.getContext();
        function pixels() {
          renderer.render(scene, camera);
          const data = new Uint8Array(
            gl.drawingBufferWidth * gl.drawingBufferHeight * 4,
          );
          gl.readPixels(
            0,
            0,
            gl.drawingBufferWidth,
            gl.drawingBufferHeight,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            data,
          );
          return data;
        }
        const before = pixels();
        for (const m of [
          hero.model,
          ...enemies.map((e) => e.model).filter(Boolean),
        ])
          m.skin.geometry.computeVertexNormals();
        const after = pixels();
        return (
          before.some((x, i) => i % 4 !== 3 && x > 100) &&
          before.every((x, i) => x === after[i])
        );
      });
      assert.ok(identical, "flat shading pixel comparison");
    }
    // Render the crowded die, including the serpent, using both renderers.
    const mint=await page.evaluate(()=>{
      load(5);
      const f=world.userData.foundry;
      const out=[];
      for(const r of f.halls.slice(0,3)){
        checkpoint=r.q;respawn();p.z+=5;
        for(let i=0;i<95;i++)step(.01);
        display();
        const active=f.rack.children.filter(m=>m.visible);
        const valid=active.every(m=>m.count<=m.instanceMatrix.count &&
          m.instanceMatrix.array.subarray(0,m.count*16).every(Number.isFinite));
        out.push([r.live.length,valid,active.length,!!f.reveal,!!renderer.isWebGLRenderer && renderer.getContext().getError()]);
      }
      load(1);
      return out;
    });
    assert.deepEqual(mint.map(a=>a[0]),[12,15,1]);
    assert.ok(mint.every(a=>a[1] && a[2]>3 && a[2]<=22 && !a[4]) && mint[2][3]);
    console.log("Bone mint · visible batches",mint.map(a=>a[2]));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => {
      resize();
      display();
    });
    await page.tap("#jump");
    await page.evaluate(() => {
      for (let i = 0; i < 12; i++) step(0.01);
    });
    await page.tap("#heavy");
    assert.ok(
      await page.evaluate(() => {
        for (let i = 0; i < 23 && !plunge; i++) step(0.01);
        return plunge;
      }),
    );
    await page.keyboard.down("w");
    const paused = await page.evaluate(() => {
      function visibility(hidden) {
        Object.defineProperty(document, "hidden", {
          configurable: true,
          value: hidden,
        });
        document.dispatchEvent(new Event("visibilitychange"));
      }
      visibility(true);
      if (mode !== "pause") return false;
      const frozen = run;
      window.dispatchEvent(new Event("blur"));
      visibility(false);
      delete document.hidden;
      return (
        mode === "pause" && !keys.size && !held && !score && run === frozen
      );
    });
    assert.ok(paused);
    await page.keyboard.up("w");
    await page.tap("#go");
    assert.ok(await page.evaluate(() => mode === "play" && level === 1));
    for (const viewport of [
      { width: 320, height: 650 },
      { width: 390, height: 844 },
      { width: 844, height: 390 },
      { width: 1170, height: 800 },
    ]) {
      await page.setViewportSize(viewport);
      assert.ok(await page.evaluate(() => {
        load(4);
        const e = enemies.find((v) => v.boss === 4);
        p.copy(e.a.position);
        floor = goal;
        e.phase = 2;
        e.frenzy = true;
        e.state = "volley";
        e.sub = 1;
        e.timer = 0;
        duelStep(e, 0.01);
        resize();
        display();
        const hud = document.getElementById("boss");
        const box = hud.getBoundingClientRect();
        return (
          !hud.hidden && hud.dataset.coreOpen === "yes" &&
          hud.textContent.includes("CORE OPEN: DASH + ATTACK · 3s") &&
          e.openSignal.visible && box.left >= 0 && box.right <= innerWidth
        );
      }), "Broodmother core cue fits " + viewport.width);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const quietHud = await page.evaluate(() => {
      load(0);
      display();
      const title = document.getElementById("place");
      const hint = document.getElementById("hint");
      const toast = document.getElementById("toast");
      const memory = document.getElementById("memory");
      const catsFramed = tavernCats.every(({name}) => {
        const cat = world.getObjectByName(name);
        const point = cat.position.clone();
        point.y += 2.8;
        point.project(camera);
        return cat.scale.x >= 2.8 && Math.abs(point.x) < 0.9 && Math.abs(point.y) < 0.95;
      });
      const initial = !title.hidden && hint.hidden && catsFramed;
      for (let i = 0; i < 123; i++) step(0.01);
      display();
      const quick = title.hidden;
      for (let i = 0; i < 165; i++) { step(0.01); display(); }
      const calm = hint.hidden;
      const monk = places.find((v) => v.words.startsWith("Brother Flint"));
      p.set(monk.x, monk.y, monk.z);
      say("Test simultaneous pickup");
      step(0.01);
      display();
      const onePrompt = !memory.hidden && toast.hidden && hint.hidden &&
        memory.textContent.includes("new bricks");
      const r = memory.getBoundingClientRect();
      return initial && quick && calm && onePrompt && r.left >= 0 &&
        r.right <= innerWidth && r.top > innerHeight / 2;
    });
    assert.ok(quietHud, "mobile title expires and minor prompts do not stack");
    assert.ok(await page.evaluate(() => {
      load(2);
      display();
      const pavers = surfaceMaterial(vaultPaving);
      const floodedFloor = surfaceMaterial(vaultFlood);
      return pavers.map === swatches[0].map && !pavers.emissiveMap &&
        !floodedFloor.emissiveMap &&
        masonry.some(({ mesh, parts }) => mesh.material === pavers && parts.length > 10 && mesh.count > 0) &&
        rim.color.r >= rim.color.g && rim.color.g >= rim.color.b;
    }), "Vault uses the original grey atlas tile under neutral lighting");
    assert.ok(await page.evaluate(() => {
      const maps = new Set();
      for (const n of [1, 2, 4, 5, 9]) {
        load(n);
        display();
        const pool = world.getObjectByName("Lethal floor");
        const material = pool.children[0].material;
        maps.add(material.map);
        if (!material.isMeshPhongMaterial || pool.children.length > 2 ||
            (pool.children[1]?.count || 0) > 9) return false;
        if (n === 5 && (material !== surfaceMaterial(pits[2]) ||
          material.map !== swatches[18].map || material.emissiveMap !== material.map)) return false;
      }
      return maps.size === 5;
    }), "original atlas floor materials including the emissive lava");
    if(webgl)assert.ok(await page.evaluate(async () => {
      load(7);
      const old=[audio,master,muted,orchestra];
      const ctx=new OfflineAudioContext(2,24000*17,24000);
      audio=ctx;master=ctx.createGain();master.connect(ctx.destination);
      muted=false;
      orchestra=await ctx.decodeAudioData(await (await fetch("consort.mp3?v=16")).arrayBuffer());
      newScore(0);score.salt=2;
      scoreTick(score,7,1,.1,soundNote);
      const live=[...score.active];
      const organ=score.organ && live.length===3 && live.every(s=>s.loop &&
        (s.buffer===needlePipes[0] || s.buffer===needlePipes[1]));
      const clip=await ctx.startRendering(), samples=clip.getChannelData(0), right=clip.getChannelData(1);
      const rms=(a,b)=>Math.sqrt(samples.slice(a*24000,b*24000).reduce((sum,v)=>sum+v*v,0)/((b-a)*24000));
      const clean=rms(3,5)>.005 && rms(9,11)>.004 && rms(16,17)<.002 &&
        samples.every(v=>Number.isFinite(v) && Math.abs(v)<.88) && samples.some((v,i)=>Math.abs(v-right[i])>.001);
      score=null;[audio,master,muted,orchestra]=old;
      return organ && clean;
    }), "Needle Maze renders sustained organ pipes, stereo room, and a quiet tail");
    if (webgl) assert.ok(await page.evaluate(async () => {
      load(1);
      const old = [audio, master, muted, next, orchestra];
      const ctx = new OfflineAudioContext(1, 48000 * 1.5, 48000);
      audio = ctx;
      master = audio.createGain();
      master.connect(ctx.destination);
      muted = false;
      orchestra = null;
      next = time + 2;
      timbres.delete("bellPlate");
      floor = platforms.find(q => q.bell);
      p.set(floor.x, floor.y, floor.z);
      grace = 0.12;
      action("jump");
      step(0.01);
      const launch = vy > 14 && timbres.has("bellPlate");
      timbres.delete("bellPlate");
      [audio, master, muted, next, orchestra] = old;
      const samples = (await ctx.startRendering()).getChannelData(0);
      const rms = (lo, hi) => Math.sqrt(
        samples.slice(lo * 48000, hi * 48000).reduce((sum, v) => sum + v * v, 0) /
        ((hi - lo) * 48000),
      );
      return launch && rms(0, 0.1) > 0.018 && rms(0.24, 0.48) > 0.004 &&
        rms(1.3, 1.45) < 0.00001;
    }), "bell launches play a weighty strike with a decaying metal tail");
    if (webgl) assert.ok(await page.evaluate(async () => {
      const previous = [audio, master, muted];
      const ctx = new OfflineAudioContext(1, 96000, 48000);
      audio = ctx;
      master = ctx.createGain();
      master.connect(ctx.destination);
      muted = false;
      const examples = [
        {kind:"s"}, {kind:"reaper"}, {kind:"guard"}, {kind:"z"},
        {kind:"z",porter:true}, {}, {kind:"p"}, {kind:"mini"}, {beast:"ash"},
        {tick:true}, {beast:"bull"}, {boss:1}, {boss:2}, {boss:3}, {boss:4},
        {tide:{role:"veil"}}, {tide:{role:"gill"}},
      ];
      const signatures = new Set();
      for (const sample of examples)
        for (const death of [false, true]) {
          const key = monsterVoice(sample);
          const clip = monsterSample(key, death);
          const data = clip.getChannelData(0);
          if (clip !== monsterSample(key, death) || clip.sampleRate !== 12000 ||
            !data.every(Number.isFinite) || !data.some(x => Math.abs(x) > 0.6)) return false;
          signatures.add(data.length + ":" + data.reduce((a,x,i) => a + x * (i % 31), 0).toFixed(4));
        }
      monsterBank.delete("zombie:hit");
      monsterBank.delete("zombie:die");
      load(0);
      const foe = spawnFoe(checkpoint, "z", false, 0, -2);
      function swing() {
        contact({ hit: new Set(), aim: Math.PI }, new T.Vector3(0, 1, 0), new T.Vector3(0, 1, -2));
      }
      swing();
      const stagger = monsterBank.has("zombie:hit") && !monsterBank.has("zombie:die");
      foe.hp = 1;
      swing();
      const killed = monsterBank.has("zombie:die") && !enemies.includes(foe);
      [audio, master, muted] = previous;
      const mix = (await ctx.startRendering()).getChannelData(0);
      return stagger && killed && signatures.size === examples.length * 2 &&
        mix.some(x => Math.abs(x) > 0.12);
    }), "all enemy voices are distinct and cached, with separate playable hit and death clips");
    assert.ok(await page.evaluate(() => {
      load(6);
      const ash = enemies.find(e => e.boss === 2);
      const b = ash.a.position;
      p.set(b.x, b.y, b.z + 3);
      floor = goal;
      ash.a.rotation.y = 0;
      ash.timer = 0;
      ashStep(ash, 0.01);
      resize();
      display();
      const mark = ash.mark;
      const rest=ash.mask.jaw.rotation.x;
      if(ashSteel[0] || !ash.mask.bell.parent)return false;
      const wind = mark?.userData.wind === "lane" && mark.geometry.attributes.position.count < 320 &&
        (renderer.isWebGLRenderer ? mark.material.map === swatches[54].map : !!mark.geometry.userData.rgb);
      const readable = document.getElementById("boss").textContent.includes("Dodge sideways");
      ash.timer = 0;
      ashStep(ash, 0.01);
      display();
      if(ash.mask.jaw.rotation.x<=rest)return false;
      const sweep = bossWakes.length === 1 && bossWakes[0].a.userData.wind === "lane";
      ash.hp=42;ashStep(ash,.01);display();
      const c=ash.command,r=world.userData.gallery;
      checkpoint=r.under;respawn();display();if(r.portraits.visible)return false;
      checkpoint=r.path.find(q=>q.springDeck);respawn();display();if(!r.portraits.visible)return false;
      if(c.escort.length!==2 || !galleryPaint[3].map)return false;
      checkpoint=r.pad;respawn();p.z+=2;
      for(let j=0;j<30;j++)step(.01);
      display();
      const feet=p.clone().project(camera), axle=r.roller.position.clone().project(camera);
      if(!r.run || axle.y<=feet.y || axle.y>1.02 || !r.roller.visible)return false;
      load(4);
      const queen = enemies.find(e => e.boss === 4);
      return wind && readable && sweep && !bossWakes.length &&
        queen.snapRing.children[0].userData.wind === "circle";
    }), "Ash's textured telegraph and released wake render with a bounded mesh");
    assert.ok(await page.evaluate(()=>{
      load(8);
      const h=world.userData.engine;
      checkpoint=h.pier;respawn();display();
      const island=h.rings[0][0],z=island.z;
      for(let j=0;j<48;j++)step(.01);
      display();
      if(island.z===z || !island.a.visible || !h.wheels.some(a=>a.visible))return false;
      checkpoint=h.top;respawn();p.z+=2.71;step(.01);display();
      if(!h.alarm || !h.saw.visible)return false;
      checkpoint=goal;respawn();step(.01);display();
      if(!h.boss.awake || $("boss").hidden || door.visible || !h.sun.parent.visible)return false;
      load(0);
      return !world.userData.engine;
    }),"Astral Engine · islands, grinder, Black Meridian and scene cleanup");
    await page.evaluate(() => {
      load(0);
      localStorage.removeItem(reachedKey);
      furthestReached=loadReached();
      floor = platforms.find(q => q.hubRoom === "Cooper’s Wake");
      p.set(cooperLatch.x, floor.y, cooperLatch.z);
      goldCount = 91;
      resize();
      display();
    });
    assert.ok(await page.evaluate(() => !labHall && !labGates.length &&
      document.getElementById("labLeave").hidden &&
      document.getElementById("heavy").textContent === "ENTER" &&
      document.querySelector("#modeHelp").textContent.includes("Speedrun")));
    await page.tap("#heavy");
    assert.ok(await page.evaluate(() => labHall && labGates.length === 17 &&
      !labGates.some(g=>g.available) && !launchLab(9,true)));
    await page.evaluate(() => {
      floor=goal;
      const gate=labGates[0];
      p.set(gate.x,gate.y,gate.z);
      display();
    });
    await page.tap("#heavy");
    assert.ok(await page.evaluate(() => labHall && furthestReached===0 && !$("casualExit").hidden));
    await page.tap("#casualExit");
    assert.ok(await page.evaluate(() => {
      floor=goal;
      p.set(door.position.x,goal.y,door.position.z+.41);
      step(.01);
      return level===1 && casualAvailable(1) && !casualAvailable(2) &&
        localStorage.getItem(reachedKey)==="1" && loadReached()===1;
    }), "crossing the Speedrun gate persistently unlocks just level 1");
    await page.evaluate(() => {
      // Use a persisted late-game progress value to test return-leg and boss controls.
      localStorage.setItem(reachedKey,"13");
      furthestReached=loadReached();
      load(0);
      floor=platforms.find(q=>q.hubRoom==="Cooper’s Wake");
      p.set(cooperLatch.x,floor.y,cooperLatch.z);
      goldCount=91;
      display();
    });
    await page.tap("#heavy");
    await page.evaluate(() => {
      floor = goal;
      const gate = labGates[5];
      p.set(gate.x,gate.y,gate.z);
      display();
    });
    await page.tap("#hit");
    assert.ok(await page.evaluate(() => level === 6 && labSession.boss && checkpoint === goal));
    await page.tap("#pause");
    await page.tap("#labBack");
    assert.ok(await page.evaluate(() => {
      const current = [localStorage.getItem("astral-clock-v13"), localStorage.getItem("astral-best-v9"), best, recordSplits];
      launchLab(13);
      goldCount = 10000000;
      p.set(door.position.x, goal.y, door.position.z + 0.4);
      floor = goal;
      step(0.01);
      return labHall && current[0] === localStorage.getItem("astral-clock-v13") &&
        current[1] === localStorage.getItem("astral-best-v9") && current[2] === best && current[3] === recordSplits;
    }), "Casual finishes cannot overwrite Speedrun records");
    await page.tap("#pause");
    await page.tap("#labLeave");
    assert.ok(await page.evaluate(() => level === 0 && !labHall && !labSession &&
      goldCount === 91 && floor.hubRoom === "Cooper’s Wake"));
    assert.ok(await page.evaluate(() => {
      load(7);
      const q = platforms.find(q => q.needleIndex === 12);
      floor = q;
      p.set(q.x, q.y, q.z);
      resetView();
      resize();
      display();
      const frame = new THREE.Vector3(q.x, q.y + 0.9, q.z).project(camera);
      const far = goal.a.position.clone().project(camera);
      const mover = needleMotion.find(q => q.needleIndex === 15);
      const y = mover.y, angle = mover.yaw;
      step(0.01);
      display();
      return Math.abs(frame.x) < 0.86 && Math.abs(frame.y) < 0.89 &&
        camera.position.y > 30 && goal.y - pitY > 50 &&
        Number.isFinite(far.y) && mover.y !== y && mover.yaw !== angle &&
        scene.fog.density < 0.08 && (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }), "portrait camera, tall void, and rotating deck render on Level 7");
    assert.ok(await page.evaluate(() => {
      const q = platforms.find(q => q.needleIndex === 12);
      checkpoint = q;
      health = 2;
      const tile = surfaceMaterial(widowStar);
      if (!q.a.children.some(o => o.material === tile) ||
        tile.map !== widowStarSwatch.map || widowStarSwatch.map === swatches[7].map) return false;
      p.set(q.x + 3, pitY - 0.02, q.z);
      step(0.01);
      for (let i=0; i<100; i++) step(0.01);
      display();
      if (!(Number($("fallShade").style.opacity) > 0 && scene.fog.density > 0.10 &&
        $("ui").style.opacity === "0" && !shadow.visible)) return false;
      for (let i=0; i<65 && mode === "play"; i++) step(0.01);
      display();
      const concealed = mode === "lost" && Number($("fallShade").style.opacity) === 1 &&
        !$("veil").hidden;
      start();
      display();
      return concealed && Number($("fallShade").style.opacity) === 0 &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }), "abyss fades on both renderers, defeat stays dark, and replay clears the fade");
    assert.ok(await page.evaluate(() => {
      load(7);
      const q = platforms.find(q => q.needleIndex === 27);
      const lift = platforms.find(q => q.counterweight);
      const height = lift.y;
      floor = q;
      p.set(q.x, q.y, q.z);
      resetView();
      display();
      for (let i=0; i<10; i++) step(0.01);
      display();
      const f = new THREE.Vector3(q.x, q.y + 0.9, q.z).project(camera);
      return goal.y > 53 && goal.z < q.z - 20 && lift.y !== height &&
        Math.abs(f.x) < 0.8 && Math.abs(f.y) < 0.88 &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }), "portrait Observatory, moving counterweight and elevated exit render");
    assert.ok(await page.evaluate(() => {
      load(9);
      const h=harborTeeth[0], q=platforms.find(q => q.harbor==="Mooring");
      display();
      const poolAtStart=world.getObjectByName("Lethal floor");
      const tileAtStart=new THREE.Matrix4();
      let rearWater=-Infinity;
      for(let i=0;i<poolAtStart.children[0].count;i++){
        poolAtStart.children[0].getMatrixAt(i,tileAtStart);
        rearWater=Math.max(rearWater,tileAtStart.elements[14]);
      }
      const indoors=harborMist.value===0 && checkpoint.coastZone==="gate" &&
        p.z>110 && rearWater<43 && q.z<0 && wharfBattle.deck.w>24 && !wharfBattle.open;
      floor=wharfBattle.deck;
      p.set(0,0,wharfBattle.deck.z);
      resetView();
      wharfStep();
      display();
      if(enemies.filter(e=>e.wharfCrew).length!==4 || !fixtures.includes(wharfBattle.blocker))return false;
      floor=q;
      p.set(q.x,q.y,q.z);
      resetView();
      time=.70-h.offset;
      harborSharks();
      display();
      const warns=h.wake.visible && !h.a.visible && harborMist.value===1 &&
        scene.fog.color.getHex()===0xa4afb1 && scene.fog.density>0.10;
      time=1.54-h.offset;
      harborSharks();
      display();
      const pool=world.getObjectByName("Lethal floor");
      const glOk=!renderer.isWebGLRenderer || !renderer.getContext().getError();
      return indoors && warns && glOk && !blocks.length &&
        pool.children[0].material.map===swatches[19].map && h.a.visible && !h.wake.visible;
    }), "Drowned Docks water, pale fog and shark breach render in portrait");
    assert.ok(await page.evaluate(() => {
      const q=platforms.find(q=>q.harbor==="Winch Refuge");
      floor=q;
      p.set(q.x,q.y,q.z);
      resetView();
      display();
      const screen = p.clone().add(new THREE.Vector3(0,1,0)).project(camera);
      const upper=platforms.find(q=>q.harbor==="Crossbeam");
      const cage=platforms.find(q=>q.harbor==="Salvage Cage");
      const above=upper.a.position.clone().project(camera);
      const nearCage=cage.a.position.clone().project(camera);
      const paths=cage.hoistCable.visible && q.links.includes(cage) && q.climbNext===cage &&
        cage.links.includes(upper) && Math.abs(nearCage.x)<.88 && Math.abs(nearCage.y)<.96;
      const wide = view.wall>.8 && Math.abs(above.x)<.92 && Math.abs(above.y)<.96;
      const lip=platforms.find(q=>q.harbor==="Under the Chute");
      p.set(lip.x,lip.y,lip.z);
      floor=lip;
      resetView();
      const hazard=saltWallTraps[0];
      time=hazard.period+.64-hazard.offset;
      saltWallStep();
      display();
      const cue=hazard.chalk.find(a=>a.visible && Math.abs(a.position.y-lip.y)<.12);
      const aboveLip=platforms.find(q=>q.harbor==="West Shoulder").a.position.clone().project(camera);
      const mark=cue?.position.clone().project(camera);
      const readable=!!mark && Math.abs(mark.x)<.93 && Math.abs(mark.y)<.96 &&
        Math.abs(aboveLip.x)<.93 && Math.abs(aboveLip.y)<.96;
      floor=goal;
      p.set(0,goal.y,goal.z+6.6);
      resetView();
      display();
      return wide && paths && readable && goal.y>42 && view.wall<.002 && harborMist.value===1 && goal.coastZone==="court" &&
        Math.abs(screen.x)<.8 && Math.abs(screen.y)<.8 &&
        door.position.y===goal.y && !$("boss").hidden &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }), "cliff camera, visible Salt Court boss, and high gate on both renderers");
    assert.ok(await page.evaluate(() => {
      load(9);
      display();
      const medusas=enemies.filter(e=>e.tide?.small && e.q.coastZone==="gate");
      const entry=medusas.find(e=>e.q===checkpoint);
      if (!entry || medusas.length!==2 || !entry.a.visible || entry.a.scale.x!==.63 ||
          enemies.some(e=>e.tide && e.q===goal))return false;
      const front=entry.a.position.clone().add(new THREE.Vector3(0,.64,0)).project(camera);
      floor=wharfBattle.deck;
      p.set(0,0,floor.z-1.6);
      wharfBattle.wave=1;
      beginWharfWave(wharfBattle);
      resetView();
      display();
      const duo=enemies.filter(e=>e.tide && e.wharfCrew);
      const art=[entry,...duo].every(e=>{
        const skins=new Set();
        e.a.traverse(o=>{
          if(o.isMesh && o.material.map?.image?.width===32 && o.material.userData.pixels?.length===4096 &&
            o.geometry.attributes.uv)skins.add(o.material.map);
        });
        return skins.size>=2;
      });
      const positioned=duo.every(e=>e.a.visible && e.q===floor);
      const veil=duo.find(e=>e.tide.role==="veil");
      tideWind(veil);
      display();
      const showsAsMobs=$("boss").hidden && veil.mark.visible;
      floor=goal;
      p.set(0,goal.y,goal.z+7.7);
      resetView();
      display();
      return Math.abs(front.x)<.94 && Math.abs(front.y)<.94 && duo.length===2 &&
        positioned && art && showsAsMobs && $("boss").textContent.includes("The Brine Maul") &&
        !$("boss").textContent.includes("Drowned hunters") &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }), "portrait entry Medusas, mixed wharf encounter, and the Brine Maul without tide guards");
    assert.ok(await page.evaluate(() => {
      load(9);
      const q=platforms.find(q=>q.harbor==="The Net House");
      floor=q;
      p.set(q.x,q.y,q.z+2.7);
      resetView();
      display();
      const mixed=q.save && enemies.some(e=>e.q===q && e.tide?.small && e.a.visible) &&
        enemies.some(e=>e.q===q && e.kind==="s" && e.a.visible) && $("boss").hidden;
      const bay=platforms.find(q=>q.harbor==="Sounding Posts");
      floor=bay;
      p.set(bay.x,bay.y,bay.z+.3);
      resetView();
      const shark=harborTeeth.find(h=>h.dz);
      time=shark.period+.78-shark.offset;
      harborSharks(); display();
      const warning=shark.wake.visible && !shark.a.visible;
      time=shark.period+1.54-shark.offset;
      harborSharks(); display();
      return mixed && warning && shark.a.visible &&
        Math.abs(shark.a.position.x-shark.x)<.001 &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }), "portrait Net House mixed fight and longitudinal shark on both renderers");
    assert.ok(await page.evaluate(() => {
      load(9);
      const e=enemies.find(e=>e.maul), t=e.maul;
      floor=e.q;
      p.set(0,goal.y,goal.z+6.6);
      resetView();
      display();
      const quiet=!t.fish.visible && !$("boss").hidden && $("boss").dataset.coreOpen==="no";
      const full=e.hp;
      maulGather(e);
      brineMaulStep(e,.67);
      p.set(-5.7,goal.y,goal.z+3.4);
      brineMaulStep(e,.30);
      resetView();
      display();
      const airborne=e.mark.visible && e.a.position.y>goal.y+3 && !t.fish.visible;
      brineMaulStep(e,.48);
      brineMaulStep(e,.24);
      resetView();
      display();
      const materials=new Set();
      let layeredStone=false;
      e.a.traverse(o=>{
        const w=o.material?.map?.image?.width;
        if(o.isMesh && (w===32 || w===64) && o.material.userData.pixels?.length===w*w*4){
          materials.add(o.material.map);
          if(w===64 && o.geometry.attributes.position.count>=120)layeredStone=true;
        }
      });
      const fullArt=materials.size>=5 && layeredStone && t.plates.every(plate=>plate.children.length>0);
      const screenBoss=$("boss").getBoundingClientRect();
      return full===e.hp && fullArt && quiet && airborne &&
        t.fish.visible && $("boss").dataset.coreOpen==="yes" && $("boss").textContent.includes("Fish exposed") &&
        screenBoss.bottom<innerHeight*.17 &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }), "portrait Brine Maul renders textured shell, locked ascent, and exposed fish in both renderers");
    assert.ok(await page.evaluate(() => {
      load(3);
      const {rack,lines,period}=belfryHall.bindery;
      const press=lines.find(l=>l.model.name==="press" && l.x===-6.98);
      const faces=rack.children.find(o=>o.geometry===binderyFaces[0]);
      const pages=rack.children.find(o=>o.geometry===cube && o.material.userData.belfry==="tooth");
      const at=(x,z,phase)=>{
        p.set(x,0,z);floor=platforms.find(q=>q.y===0 && inside(q,x,z));
        time=(phase+1-press.offset)*period;resetView();display();
      };
      at(-6,-53,.37);
      const cargo=faces.count===3 && pages.count===2;
      at(-6,-53,.61);
      const books=faces.count===2 && pages.count===3;
      at(0,-201,.45);
      const moving=rack.children.filter(m=>m.visible);
      return cargo && books && moving.length<=18 && moving.length>0 &&
        moving.every(m=>m.isInstancedMesh && m.count<=m.instanceMatrix.count) &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }), "The Bindery transports skulls and bound registers in both renderers");
    assert.ok(await page.evaluate(() => {
      load(3);
      const h=belfryHall, b=h.blades.find(b=>b.q===h.main[1]), s=h.shutters[0], r=h.rocks[0];
      const stand=(q,x,z)=>{
        floor=q;p.set(x,q.y,z);immune=10;resetView();
      };
      stand(b.q,b.q.x,b.z+2.2);
      time=(4*pi-b.phase)*b.period/(2*pi);
      belfryMoveShutters();belfryStep();display();
      const cut=b.a.visible && b.warn.visible && Math.abs(b.a.rotation.z)<.001 && view.trapHall===1;
      const finish=(group,kind)=>{
        let found=false;
        group.traverse(o=>{if(o.isMesh && o.material.userData.belfry===kind)found=true;});
        return found;
      };
      const aged=belfryPaint.get("oldCut");
      let dry=0,bright=0;
      const px=aged.userData.pixels;
      for(let i=0;i<px.length;i+=4){
        dry+=Number(px[i]>px[i+1]*1.6 && px[i+1]<69 && px[i]>px[i+2]+13);
        bright+=Number(px[i+1]>105 && Math.abs(px[i]-px[i+1])<12);
      }
      const weather=aged.map.image.width===64 && dry>100 && bright>20 &&
        finish(b.a,"oldCut") && finish(s.a,"fang") && finish(r.a,"granite") &&
        finish(h.blades[0].a,"forge") &&
        finish(enemies.find(e=>e.boss===1).a,"verde") &&
        [...belfryPaint.values()].every(m=>[32,64].includes(m.map.image.width));
      stand(s.q,s.q.x,s.z+2.1);
      time=s.period+.30-s.offset;
      belfryMoveShutters();belfryStep();display();
      const signal=s.warn.visible && s.shell.x===s.out;
      stand(h.main[4],h.main[4].x,r.z+1.6);
      time=r.period+r.cue+.19-r.offset;
      belfryMoveShutters();belfryStep();display();
      const track=r.warn.visible && r.a.visible;
      const tile=belfrySlabs[0];
      stand(tile.q,tile.q.x,tile.q.z);
      belfrySlabStep(.01);
      belfrySlabStep(tile.delay*.34);
      display();
      const cracked=tile.state==="cracking" && tile.q.a.visible && tile.chips.every(g=>g.a.geometry.attributes.uv);
      belfrySlabStep(tile.delay);
      belfrySlabStep(.73);
      display();
      const open=tile.down && !tile.q.a.visible && !belfrySupport(tile.q,tile.q.x,tile.q.z,.109);
      const mimic=enemies.find(e=>e.mimic && e.q.mimicCourt);
      const pos=mimic.a.position;
      stand(mimic.q,pos.x,pos.z+2.49);
      display();
      const closed=mimic.a.visible && mimic.mimic.mode==="dormant" && !mimic.mimic.art;
      wakeBelfryMimic(mimic);
      belfryMimicStep(mimic,.2);
      display();
      const monster=mimic.a.visible && mimic.mimic.art.eyes.length===2 &&
        mimic.mimic.chest.lid.rotation.x<-.3;
      const scrap=masonry.find(bin=>bin.mesh.geometry===wreckShell);
      const oldPropsGone=scrap?.parts.length===2 && scrap.mesh.material.userData.pixels &&
        !furnishing.has("barrel_small_stack") && !furnishing.has("box_stacked");
      return oldPropsGone && cut && weather && signal && track && cracked && open && closed && monster && h.end===goal && !($("boss").textContent.includes("Vesper") && !$("boss").hidden) &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }), "portrait Belfry moving traps, collapsing slabs and the mimic render in both modes");
    assert.ok(await page.evaluate(() => {
      load(3);
      const h=belfryHall.stalk;
      h.seed=94103;h.spell=1;
      for(let i=0;i<80;i++)vesperStalkStep(.01);
      display();
      const head=h.a.position.clone().add(new T.Vector3(0,2.1,0)).project(camera);
      const opening=h.a.visible && Math.abs(head.x)<.97 && Math.abs(head.y)<.96 && $("boss").hidden;
      floor=belfryHall.rest;p.set(floor.x,floor.y,floor.z);resetView();h.cool=0;
      for(let i=0;i<235 && !h.wind;i++)vesperStalkStep(.01);
      display();
      const wind=h.wind>0 && h.shots[1].mark.visible && !$("hint").hidden &&
        $("hint").textContent.includes("Compass bolt");
      for(let i=0;i<92 && h.wind;i++)vesperStalkStep(.01);
      display();
      const bolt=h.life>0 && h.shots[1].a.visible && !h.shots[1].mark.visible;
      const back=belfryHall.stage;
      p.set(0,back.y,back.z+4);floor=back;vesperStalkStep(.01);display();
      return opening && wind && bolt && h.done && !h.a.visible && !h.shots[1].a.visible &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }), "portrait Vesper stalks the entrance and fires a visible, telegraphed bolt");

    assert.ok(await page.evaluate(() => {
      load(3);
      const e=enemies.find(e=>e.vesper),v=e.vesper,h=belfryHall;
      floor=e.q;p.set(0,0,e.q.z+3.1);resetView();
      vesperStep(e,.01);
      display();
      const hex=v.hex.visible && v.hexIntro && $("boss").textContent.includes("Opening hex");
      const iris=v.doll.eyes.map(o=>o.rotation.z);
      time+=.34;vesperDollPose(e,0,.7,.53,.2);display();
      const eyed=v.doll.eyes.length===2 && v.doll.eyes.every((o,i)=>o.rotation.z!==iris[i]);
      p.y=1.9;immune=3;dash=.13;
      vesperStep(e,v.timer+.01);
      display();
      p.y=e.q.y;floor=e.q;
      for(let i=0;i<38;i++)track(.02);
      display();
      const frogPoint=p.clone().add(new T.Vector3(0,.35,0)).project(camera);
      const frog=frogSpan===5.2 && frogTime===frogSpan && frogForm.visible && !hero.a.visible &&
        $("boss").dataset.frog==="yes" && view.frog>.99 && camera.position.y-p.y<2.1 &&
        camera.position.z-p.z<6.0 && camera.fov>71 && Math.abs(frogPoint.y)<.8;
      clearFrog();p.y=e.q.y;immune=dash=0;resetView();
      vesperStep(e,v.timer+.01);
      for(let i=0;i<50;i++)track(.02);
      display();
      const low=camera.position.y;
      const aim=v.aim.visible && $("boss").textContent.includes("Parry");
      vesperStep(e,v.timer+.01);
      vesperStep(e,v.timer+.01);
      vesperStep(e,.34);
      display();
      const leap=v.landing.visible && e.a.position.y>3;
      vesperStep(e,.52);
      for(let i=0;i<46;i++)track(.02);
      display();
      const checkFrame=point=>{
        const screen=point.clone().project(camera);
        return Math.abs(screen.x)<.98 && Math.abs(screen.y)<.82;
      };
      const crane=camera.position.y>low+4 && checkFrame(p) &&
        checkFrame(v.armed.warning.position) && v.armed.warning.visible &&
        $("boss").textContent.includes("Jump the lit track");
      vesperStep(e,v.timer+.01);vesperStep(e,.18);
      display();
      const armed=v.armed.rack.visible;
      vesperStep(e,.59);
      for(let i=0;i<45;i++)track(.02);
      display();
      const open=v.cue.visible && $("boss").dataset.coreOpen==="yes" && camera.position.y<low+1.4;
      vesperRaise(e);vesperLiftStep(1.3);vesperStep(e,1.6);
      floor=goal;p.set(0,goal.y,goal.z+8);resetView();
      vesperStep(e,.016);
      for(let i=0;i<3;i++)vesperStep(e,v.timer+.01);
      p.copy(v.hex.position);p.y=goal.y;immune=dash=0;vesperStep(e,v.timer+.01);
      display();
      const frogAim=p.clone().add(new T.Vector3(0,.41,0)).project(camera);
      const throughHerEyes=v.state==="gaze" && camera.position.distanceTo(dollEye)<.01 &&
        Math.abs(frogAim.x)<.05 && Math.abs(frogAim.y)<.05 &&
        !e.a.visible && $("boss").textContent.includes("VESPER’S EYES");
      vesperStep(e,v.timer+.01);vesperStep(e,v.timer+.01);
      const press=v.press;
      const shadow=press.root.visible && press.warning.visible && !press.head.visible;
      carillonPressStep(e,1.14);
      const slam=press.head.position.y===0 && !press.warning.visible &&
        goal.y<h.basin.middle.y && carillonPaints.get("boltstone").map.image.width===128;
      const terrace=h.basin.middle;
      floor=terrace;p.set(0,terrace.y,terrace.z-.50);resetView();
      vesperHexPlayer(true);
      for(let i=0;i<42;i++)track(.02);
      display();
      const ledge= camera.position.z-p.z<5.9 && camera.position.y-p.y>2.0 && camera.position.y-p.y<4.25 &&
        checkFrame(p.clone().add(new T.Vector3(0,.33,0)));
      const lowEye=camera.position.y;
      clearFrog();
      for(let i=0;i<54;i++)track(.02);
      display();
      const returned=hero.a.visible && !frogForm.visible && camera.position.y>lowEye+4;
      const full=e.hp===76;
      e.hp=e.total*.50;carillonLightingStep(.8);time=v.alarmAt+.6;carillonLightingStep(.8);
      display();
      const colors=carillonAir.alarm===1 && carillonAir.fog>.99 && scene.fog.density>.172 &&
        carillonMist.value.w>.9 && carillonAir.rgb[0]>carillonAir.rgb[1]+35;
      time=v.alarmAt+2.9;carillonLightingStep(.6);display();
      const noStrobe=carillonAir.alarm===0 && carillonAir.fog>.99 && $("boss").dataset.alarm==="no";
      vesperCurseCast(e,"compass");vesperCurseHit(e,"compass");display();
      const curse=$("boss").dataset.hex==="compass" && $("boss").textContent.includes("COMPASS");
      const paving=boltPaving.attributes.uv.array.some(n=>n===4);
      // The former 3x17 painted rugs hovered 2.7 m above this floor.
      const legacyRug=masonry.some(bin=>bin.mesh.material.color?.getHex()===0x351b26 &&
        bin.parts.some(({bounds})=>Math.abs(bounds.center.z-goal.z)<.1));
      const extra=enemies.filter(e=>e.mimic && e.q===h.stage).length===2;
      return aim && hex && eyed && leap && frog && crane && armed && open && ledge && returned &&
        h.lift.open && e.q===goal && full && shadow && slam && colors && noStrobe && throughHerEyes && curse && paving && !legacyRug && extra &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }), "portrait Vesper keeps the runner and trap in frame in both renderers");

    assert.ok(await page.evaluate(() => {
      load(10);
      const r=reliquaryWing;
      floor=r.gallery;
      p.set(0,r.gallery.y,r.gallery.z+4.15);
      resetView();
      display();
      const rooms= r.edge-r.court.z>120 && r.court.w*r.court.d>1100 && r.hand.spireMotion.spin &&
        r.lift.spireMotion.x && r.hook.links.includes(r.lift) && r.ledge.links.includes(r.hand);
      const roles=r.officers.every(e=>e.a.visible && e.blackKnight &&
        e.a.children.some(c=>c.isGroup)) && $("boss").hidden && fixtures.includes(r.gate.blocker);
      const [outrider,wardblade]=r.officers.map(e=>e.blackKnight.rig);
      const first=outrider.head.children[0], second=wardblade.head.children[0];
      const atlas=first.material;
      const painted=first.material===second.material && first.geometry!==second.geometry &&
        atlas.map.image.width===128 && atlas.userData.pixels.length===128*128*4 &&
        r.officers.every(({blackKnight:{rig}})=>{
          let links=0, triangles=0;
          rig.b.parent.traverse(o=>{
            if(o.isMesh && o.material===atlas){links++; triangles+=o.geometry.index.count/3;}
          });
          return links===11 && triangles<=1500;
        });
      const ready=r.officers[0];
      ready.a.position.set(-.55,r.gallery.y,r.gallery.z+.15);
      p.set(0,r.gallery.y,r.gallery.z+3.45);
      ready.a.rotation.y=Math.atan2(.55,3.3);
      ready.cd=0;
      blackKnightStep(ready,.01);
      display();
      const cue=ready.mark?.visible && ready.blackKnight.state==="wind";
      floor=r.court;
      p.set(0,r.court.y,r.court.z+9);
      resetView();
      display();
      const window=masonry.some(bin=>bin.mesh.material.color?.getHex()===0x8c6b51 &&
        bin.parts.some(({bounds})=>Math.abs(bounds.center.x)<.12 && bounds.center.y>r.court.y+7.5 &&
          Math.abs(bounds.center.z-door.position.z)<1.3));
      return rooms && roles && painted && cue && window && !$("boss").textContent.includes("Blackwatch") &&
        scene.fog.density<.063 && $("boss").hidden && reliquaryGuarded() &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }), "portrait Eclipse Court, rotating route, and Blackwatch guard cues in both renderers");
    await page.setViewportSize({width:375,height:812});
    await page.evaluate(()=>{
      load(11);resize();
      joyZ=-1;
      for(let i=0;i<200 && !rootfall.ride;i++)step(.01);
      joyZ=0;joyX=.56;
      for(let i=0;i<44;i++)step(.01);
      joyX=0;display();
    });
    assert.ok(await page.evaluate(()=>{
      const r=rootfall, avatar=p.clone().add(new T.Vector3(0,.71,0)).project(camera);
      const next=r.s+14;
      const path=new T.Vector3(rootX(next),rootY(next)+.15,rootZ(next)).project(camera);
      return r.ride && abs(r.lane)>1.05 && Math.abs(avatar.x)<.80 && Math.abs(avatar.y)<.8 &&
        Math.abs(path.x)<.89 && Math.abs(path.y)<.86 &&
        $("pad").dataset.vine==="yes" && !$("hint").hidden &&
        $("hint").textContent.includes("Steer") && scene.fog.density<.074;
    }),"portrait Rootfall shows both runner and track ahead while steering");
    await page.tap("#jump");
    assert.ok(await page.evaluate(()=>{
      for(let i=0;i<22;i++)step(.01);
      display();
      return rootfall.ride && rootfall.hop>1.0 && camera.fov>=73 &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"mobile jump throws the runner off the vine and into the air");
    await page.tap("#jump");
    assert.ok(await page.evaluate(()=>{
      for(let i=0;i<12;i++)step(.01);
      const r=rootfall;
      if(!(r.ride && r.leaps===2 && r.hop>2.3 && r.up>6))return false;
      for(let i=0;i<10;i++)step(.01);
      display();
      const m=hero.model.root,phi=m.rotation.x;
      const waist=p.clone().add(new T.Vector3(0,rootWaist,0)).project(camera);
      return cos(phi)<-.99 && abs(m.position.y+rootWaist*cos(phi)-rootWaist)<.00001 &&
        abs(m.position.z+rootWaist*sin(phi))<.00001 &&
        Math.abs(waist.x)<.8 && Math.abs(waist.y)<.8;
    }),"second touch jump somersaults around a visible, steady waist");
    assert.ok(await page.evaluate(()=>{
      load(11);
      const r=rootfall,s=6;
      p.set(rootX(s),rootY(s),rootZ(s));beginRootfall(r,s);resetView();
      for(let i=0;i<8;i++)step(.01);
      const ankle=(j)=>rootRideMix[j*12+4]*.1299*(j===17?1:-1)+
        rootRideMix[j*12+5]*.2556+rootRideMix[j*12+6]*-.0151+rootRideMix[j*12+7];
      const riding=ankle(17);
      buffer=.1;
      for(let i=0;i<23;i++)step(.01);
      const rising=ankle(17)-riding>.25 && ankle(17)-ankle(21)>.16 && r.leaps===1 &&
        abs(r.hop-(.012+10.65*.23-25.8*.0001*23*24/2))<.002;
      for(let i=0;i<46;i++)step(.01);
      const reaching=ankle(17)-riding<.14 && r.up< -6 && r.hop>.8;
      for(let i=0;i<55 && r.hop>0;i++)step(.01);
      const caught=r.ride && r.hop===0 && r.rideSettle>.9 && abs(ankle(17)-riding)<.05;
      for(let i=0;i<28;i++)step(.01);
      const settled=r.rideSettle===0 && abs(ankle(17)-riding)<.003;
      display();
      return rising && reaching && caught && settled;
    }),"Rootfall jumps have a lead knee, a reach and a soft catch without changing their trajectory");
    assert.ok(await page.evaluate(()=>{
      const r=rootfall,s=rootLoops[0].from+rootLoops[0].len*.49;
      p.set(rootX(s),rootY(s),rootZ(s));beginRootfall(r,s);resetView();
      for(let i=0;i<41;i++)step(.01);
      display();
      const f=rootFrame(r.s,{}),screen=p.clone().add(new T.Vector3(0,.66,0)).project(camera);
      // The chase camera turns with the vine, even when it runs back toward the entrance.
      const turn=f.tz>.66 && camera.position.z<p.z && Math.abs(screen.x)<.86 && Math.abs(screen.y)<.81;
      const h=r.sharks[0],water=rootFloodY,approach=h.s-40;
      p.set(rootX(approach),rootY(approach),rootZ(approach));
      beginRootfall(r,approach);resetView();
      let tell=false;
      for(let i=0;i<350 && h.frame.u<.49;i++){
        step(.01);
        tell ||= h.cue.visible && h.s-r.s>21;
      }
      display();
      const breach=h.a.position.clone().project(camera);
      const flood=tell && h.a.visible && h.wake.visible && h.frame.active &&
        h.a.position.y>water+2 && Math.abs(breach.x)<.8 && Math.abs(breach.y)<.8;
      return turn && flood && (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"the spiral camera turns with the runner, and flooded sharks visibly break the surface");
    assert.ok(await page.evaluate(()=>{
      load(11);
      const r=rootfall,h=r.hazards.find(h=>h.kind==="sweep"),s=h.s-17;
      p.set(rootX(s),rootY(s),rootZ(s));beginRootfall(r,s);resetView();
      time=(1.34-h.s*.39+pi*26)/2.3-.39;
      joyX=.52;joyZ=0;for(let i=0;i<39;i++)step(.01);joyX=0;display();
      const f=h.swing;
      f.floorBar.updateMatrixWorld(true);
      const screen=f.lead.getWorldPosition(new T.Vector3()).project(camera);
      // The forecast sits on the visible vine, not way ahead in the fog or offscreen.
      return h.a.visible && f.floorBar.visible && f.lead.visible &&
        abs(screen.x)<.75 && abs(screen.y)<.8 && abs(f.now.position.x-f.lead.position.x)>.55 &&
        abs(rootSwingLength*sin(f.arm.rotation.z)-f.now.position.x)<.01 &&
        r.carve>.28 && abs(hero.a.rotation.z)>.07 &&
        $("hint").textContent.includes("brass") && (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"portrait spike crossing shows the actual cage, its footprint and its predicted lane while carving");
    assert.ok(await page.evaluate(()=>{
      const r=rootfall,s=rootDropIn-3.4;
      p.set(rootX(s),rootY(s),rootZ(s));beginRootfall(r,s);resetView();
      for(let i=0;i<12;i++)step(.01);display();
      return r.ride && $("hint").textContent.includes("drop");
    }),"the spillway tells portrait players to jump");
    await page.tap("#jump");
    assert.ok(await page.evaluate(()=>{
      const r=rootfall;
      for(let i=0;i<140 && r.s<rootDropOut+1;i++)step(.01);
      display();
      const rider=p.clone().add(new T.Vector3(0,.72,0)).project(camera);
      // The jump stays visible while still well above the lower vine.
      return r.ride && r.drop && r.s>rootDropOut && p.y>rootY(r.s)+3 &&
        abs(rider.x)<.8 && abs(rider.y)<.84 &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"portrait touch jump clears the spill lip into a visible air drop");
    assert.ok(await page.evaluate(()=>{
      load(11);
      const r=rootfall,launch=(s,lane=0)=>{
        if(r.fall)respawn();
        const f=rootFrame(s,{});
        p.set(f.x+f.rx*lane,f.y+f.bank*lane,f.z+f.rz*lane);
        beginRootfall(r,s);resetView();
      };
      const to=(s)=>{for(let i=0;i<350 && r.ride && r.s<s;i++)step(.01);};
      const count=(a,b)=>r.trail.filter(l=>l.taken && l.s>=a && l.s<=b).length;
      launch(0);to(21);
      const opening=count(8,21)>=4 && r.trail.filter(l=>l.a.visible).length<20 &&
        !r.trail.at(-1).a.visible;
      const cash=goldCount;
      launch(0);to(21);
      const sharedRetry=goldCount===cash;
      launch(79);buffer=.1;to(90);
      const firstArc=count(80,90)>=3 && r.ride;
      const high=r.trail.find(l=>l.kind==="diamond" && l.s>290 && l.s<300);
      launch(262,-.46);to(282);buffer=.1;to(303);
      const short=!high.taken;
      launch(262,-.46);to(282);buffer=.1;
      for(let i=0;i<54;i++)step(.01);
      buffer=.1;to(303);
      const twice=high.taken && r.ride;
      launch(1431);to(1457.75);buffer=.1;to(1477);
      const spill=r.trail.some(l=>l.s>1460 && l.s<1473 && l.kind==="diamond" && l.taken) && r.ride;
      const heal=r.trail.find(l=>l.s===1602);
      health=13;launch(1597,-1.22);to(1605);
      const reserved=!heal.taken && health===13;
      health=11;launch(1597,-1.22);to(1605);display();
      const spare=r.trail.find(l=>l.s===1510);
      const oldHeal=heal.taken && !heal.a.visible;
      health=8;launch(1505,.96);r.speed=25;to(1514);display();
      return spare.taken && health===10 && !spare.a.visible && opening && sharedRetry && firstArc && short && twice && spill &&
        reserved && oldHeal;
    }),"Rootfall trails guide real jumps; double-jump diamond, spill diamond and reserve cordial collect only once");
    assert.ok(await page.evaluate(()=>{
      load(11);
      const r=rootfall,s=rootRun-2.7;
      p.set(rootX(s),rootY(s),rootZ(s));beginRootfall(r,s);resetView();
      for(let i=0;i<36;i++)step(.01);
      if(r.ride || floor!==rootSwamp.landing || checkpoint!==floor)return false;
      const all=rootSwamp.q,split=rootSwamp.split;
      p.set(split.x,split.y,split.z);floor=split;resetView();
      for(let i=0;i<75;i++)track(.01);
      display();
      const nearTree=masonry.some(bin=>bin.mesh.material.userData.belfry==="root" &&
        bin.parts.some(({bounds})=>bounds.center.y>2 && Math.abs(bounds.center.z-split.z)<12));
      const ledges=[all[2],all[7]].map(q=>
        new T.Vector3(q.x-Math.sign(q.x)*(q.w*.5-.25),q.y+.12,q.z).project(camera));
      return ledges.every(v=>Math.abs(v.x)<.99 && Math.abs(v.y)<.79) &&
        nearTree && view.wide>.65 && scene.fog.density<.07 && !blocks.length &&
        goal===rootSwamp.goal && pitY===swampWaterY &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"the vine hands off to the wall-free Witchmire; both routes are visible at the portrait fork");
    assert.ok(await page.evaluate(()=>{
      load(11);
      const maze=rootSwamp.maze,e=enemies.find(e=>e.mimic?.mire);
      const q=maze.nodes.get("-1:2");
      p.set(q.x,q.y,q.z);floor=q;resetView();
      for(let i=0;i<35;i++)track(.01);
      levelBanner=0;display();
      const concealed=$("bearing").hidden && scene.fog.density>.15 &&
        q.links.length>=3 && maze.ends.length===10 && !blocks.length;
      const pad=e.q;
      p.set(pad.x,pad.y,pad.z+2.25);floor=pad;resetView();display();
      const asleep=e.a.visible && e.mimic.mode==="dormant";
      p.z=pad.z+1.50;step(.01);display();
      const awakened=e.a.visible && e.mimic.mode==="rise" && !!e.mimic.art;
      const exit=maze.threshold;
      p.set(exit.x,exit.y,exit.z);floor=exit;resetView();display();
      return concealed && asleep && awakened && !$("bearing").hidden &&
        scene.fog.density<.096 && (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"the portrait maze conceals the bearing without hiding local junctions, wakes its mimics, and restores bearings at the far bank");
    assert.ok(await page.evaluate(()=>{
      load(11);
      const bug=enemies.find(e=>e.mire?.kind==="beetle"),h=bug.mire;
      const bats=enemies.filter(e=>e.mire?.kind==="bat");
      floor=bug.q;p.set(bug.a.position.x,bug.q.y,bug.a.position.z+3.1);resize();resetView();
      h.timer=0;vx=vz=0;step(.01);display();
      const bugScreen=bug.a.position.clone().add(new T.Vector3(0,.82,0)).project(camera);
      const warning=bug.mark.visible && h.mode==="wind" && abs(bugScreen.x)<.80 && abs(bugScreen.y)<.8;
      const wingTextures=bats.every(e=>e.wings.every(w=>w.children.some(m=>m.material.userData.belfry==="mireWing")));
      for(let i=0;i<103;i++){time+=.01;mireHunterStep(bug,.01);}
      display();
      return warning && wingTextures && !bug.mark.visible && h.mode==="rest" && h.beetle.belly.visible &&
        bats.length===6 && !locked() && (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"portrait Witchmire hunters have textured wings, a visible charge warning and an exposed recovery");
    assert.ok(await page.evaluate(()=>{
      load(11);
      const mire=rootSwamp,put=q=>{
        p.set(q.x,q.y,q.z);floor=q;resetView();display();
      };
      put(mire.maze.nodes.get("-1:2"));const waterFog=scene.fog.density;
      put(mire.maze.threshold);const shoreFog=scene.fog.density,shoreKey=sun.intensity;
      put(mire.q[29]);const forestKey=sun.intensity;
      const e=enemies.find(e=>e.threadbound && e.q===floor),h=e.threadbound;
      p.set(e.a.position.x,e.q.y,e.a.position.z+3.1);resetView();
      h.t=0;vx=vz=0;duelStep(e,.01);display();
      const on=e.a.position.clone().add(new T.Vector3(0,1.3,0)).project(camera);
      const textured=masonry.some(bin=>bin.mesh.material.userData.belfry==="mireFrond" && bin.mesh.visible) &&
        masonry.some(bin=>bin.mesh.material.userData.belfry==="jungleLoam" && bin.mesh.visible);
      return waterFog>shoreFog+.055 && shoreKey>forestKey+.23 && textured && h.mode==="stitch" &&
        e.mark.visible && abs(on.x)<.80 && abs(on.y)<.8 && mire.goal.z<mire.maze.threshold.z-65 && !locked() &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"the portrait jungle fringe clears swamp fog, layers textured foliage, and shows the Threadbound attack tell");
    // The figure stays in world space while the camera crosses the court.
    await page.evaluate(()=>load(15));
    await page.waitForFunction(()=>regalia[0].map?.image.width && mortuary[1].map?.image.width &&
      regalia.glass.map?.image.width,null,{polling:100,timeout:10000});
    for(const viewport of [{width:812,height:375},{width:1440,height:900},{width:375,height:812}]){
      await page.setViewportSize(viewport);
      await page.waitForFunction(()=>Math.abs(camera.aspect-innerWidth/innerHeight)<.001,null,{polling:50});
      assert.ok(await page.evaluate(()=>{
        const throne=court.throne.position.clone();
        let left,right;
        let firstSlope,lastSlope;
        for(const [x,j] of [[0,0],[-12,5],[6,9],[13,12],[3,14],[-7,20],[0,23],[-12,30],[4,36],[0,42]]){
          floor=court.tile(x,j);p.set(floor.x,0,floor.z);
          court.clock=7;windCourt(0);resetView();display();
          const eye=court.neck.localToWorld(new T.Vector3(0,0,6));
          const physical=court.nave.worldToLocal(eye.clone());
          const observer=court.lowEye.position;
          const angle=Math.atan2(observer.x-physical.x,observer.z-physical.z);
          if(x===-12)left=angle;
          if(x===13)right=angle;
          const slope=(physical.y-observer.y)/(observer.z-physical.z);
          if(j===0)firstSlope=slope;
          if(j===42)lastSlope=slope;
          eye.project(camera);
          const hero=p.clone().add(new T.Vector3(0,1.1,0)).project(camera);
          const boot=court.nave.localToWorld(court.feet[0].clone()).project(camera);
          if(abs(hero.x)>.72 || abs(hero.y)>.82 || eye.y<.24 || eye.y>.89 || abs(eye.x)>.71 ||
            abs(boot.x)>.86 || abs(boot.y)>.22 || boot.y-hero.y<.26 || eye.y-boot.y<.33 ||
            !court.throne.position.equals(throne) || renderer.isWebGLRenderer && renderer.getContext().getError())return false;
        }
        return right-left>.40 && firstSlope>.21 && lastSlope>firstSlope*2 && !tribunal;
      }),"the court crosses the fixed king's line of sight at "+viewport.width+"px");
    }
    assert.ok(await page.evaluate(()=>{
      load(2);
      const source=world, coin=loot.find(l=>l.bonus), cash=goldCount;
      floor=coin.q;p.set(floor.x,floor.y,floor.z);joyX=1;joyZ=-1;
      for(let i=0;i<120;i++){if(i===0||i===56)action("jump");step(.01);}
      const point=p.clone(), hp=health;
      if(!bonusPortal || !$("bonusIris").getClientRects().length)return false;
      for(let i=0;i<90 && bonusPortal;i++)step(.01);
      display();
      if(level!==14 || !bonusTrip || localStorage.getItem(coin.bonus.key)!=="1")return false;
      floor=goal;p.copy(door.position);step(.01);
      for(let i=0;i<90 && bonusPortal;i++)step(.01);
      display();
      return level===2 && world===source && !loot.includes(coin) && p.equals(point) &&
        health===hp && cash===goldCount && $("bonusIris").hidden &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"the crown iris opens and closes over the same paused Vault");
    // Keep the entire route readable across a rotation, including the two
    // switchbacks where the camera has to fit three decks and the king.
    await page.evaluate(()=>load(14));
    await page.waitForFunction(()=>sovereignSkin.map?.image.width && royalStone[3].map?.image.width &&
      lancetSkin.map?.image.width,null,{polling:100,timeout:10000});
    for(const viewport of [{width:812,height:375},{width:375,height:812}]){
      await page.setViewportSize(viewport);
      await page.waitForFunction(()=>Math.abs(camera.aspect-innerWidth/innerHeight)<.001,null,{polling:50});
      assert.ok(await page.evaluate(()=>{
        tribunal.clock=6;
        return [[0,0],[64,3.12],[121,5.69],[138,7.96],[184,3.04],[232,0],[228,3.95],[245,7.9],[318,0]].every(([x,y])=>{
          p.set(x,y,0);
          floor=platforms.find(q=>q.y===y && inside(q,x,0));
          royalClock(0);resetView();
          for(let i=0;i<60;i++)track(.016);
          display();
          const head=p.clone().add(new T.Vector3(0,1.1,0)).project(camera);
          const eye=tribunal.eyes[0].getWorldPosition(new T.Vector3()).project(camera);
          return floor && abs(head.x)<.8 && abs(head.y)<.8 && abs(eye.x)<.8 && eye.y>.25 && eye.y<.96 &&
            getComputedStyle($("hit")).display==="none" && (!renderer.isWebGLRenderer || !renderer.getContext().getError());
        });
      }),"the thief and the king stay in frame at "+viewport.width+"px");
    }
    for(const viewport of [{width:812,height:375},{width:375,height:812}]){
      await page.setViewportSize(viewport);
      await page.waitForFunction(()=>Math.abs(camera.aspect-innerWidth/innerHeight)<.001,null,{polling:50});
      assert.ok(await page.evaluate(()=>{
        load(16);
        const r=tribunal.rooms[0];
        floor=r.q;p.set(r.q.x,0,0);
        for(let i=0;i<110;i++)step(.01);
        display();
        const pos=p.clone().project(camera);
        return abs(pos.x)<.65 && abs(pos.y)<.8 && p.z===0 && enemies.length===3 &&
          getComputedStyle($("hit")).display!=="none" && getComputedStyle($("heavy")).display!=="none" &&
          (!renderer.isWebGLRenderer || !renderer.getContext().getError());
      }),"Flensing Gallery shows both attacks and keeps the hero on the side rail at "+viewport.width+"px");
      assert.ok(await page.evaluate(()=>{
        load(17);labResetInput();
        const t=tribunal,sea=pitY;
        keys.add("Space");joyX=1;
        for(let i=0;i<94;i++){
          if(p.x>3)joyX=0;
          step(.01);
        }
        labResetInput();display();
        const feet=p.clone().project(camera);
        const left=new T.Vector3(-7.55,p.y,0).project(camera);
        const right=new T.Vector3(7.55,p.y,0).project(camera);
        const lip=new T.Vector3(0,sea,0).project(camera);
        return t.best===1 && !floor && vy>0 && abs(feet.y)<.8 && left.x>-.98 && right.x<.98 &&
          lip.y> -1 && getComputedStyle($("hit")).display==="none" &&
          getComputedStyle($("jump")).display!=="none" &&
          (!renderer.isWebGLRenderer || !renderer.getContext().getError());
      }),"Drowning Bell held jumps, shaft and waterline stay in frame at "+viewport.width+"px");
      assert.ok(await page.evaluate(()=>{
        respawn();
        const t=tribunal;
        display();
        const purse=goldCount;
        const eye=t.stalker.localToWorld(new T.Vector3(0,1.3,1.1)).project(camera);
        keys.add("Space");joyX=1;
        for(let i=0;i<80 && !t.kicked;i++)step(.01);
        labResetInput();display();
        const boot=p.clone().project(camera);
        return abs(eye.x)<.94 && abs(eye.y)<.96 && abs(boot.x)<.95 && abs(boot.y)<.95 &&
          t.kick>0 && vx<0 && goldCount===purse+500 && t.fins.length===2 && (!renderer.isWebGLRenderer || !renderer.getContext().getError());
      }),"Drowning Bell stalking jaws and wall rebound at "+viewport.width+"px");
    }
    assert.ok(await page.evaluate(()=>{
      load(12);
      const put=(q,dz=0)=>{floor=q;p.set(q.x,q.y,q.z+dz);resetView();display();};
      const j=jungle;
      put(j.q[2]);const low=scene.fog.density;
      put(j.q[13]);const high=scene.fog.density;
      const player=p.clone().add(new T.Vector3(0,1.05,0)).project(camera);
      const cap=masonry.reduce((n,b)=>n+b.mesh.count,0);
      const tiled=masonry.some(b=>b.mesh.material.userData.belfry==="heartFibre" && b.mesh.visible);
      const end=j.court;
      put(end,5.5); const e=j.boss;
      choirCue(e,"lane");display();
      const warns=!$("boss").hidden && $("boss").textContent.includes("Leave the lane") && e.mark.visible;
      e.choir.state="open"; e.choir.t=2.1; choirStep(e,.01);display();
      const throat=e.choir.throat.visible && $("boss").textContent.includes("Strike the throat");
      return low>high+.012 && abs(player.x)<.74 && abs(player.y)<.8 && cap>30 && cap<680 &&
        tiled && warns && throat && locked() && goal.villageRadius>17 &&
        !inside(goal,goal.x+16,goal.z+16,0) && j.districts.length===6 &&
        j.dartTotems.length>=18 && j.braziers.filter(f=>f.a.visible).length>=8 &&
        masonry.every(b=>b.sectors instanceof Map) &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"Hollow Canopy portrait framing, culled bark, charged lane and throat cue work on both renderers");
    await page.waitForFunction(()=>rainforest[3].alphaTest>0 && rainforest[6].map.image.width===256,null,{polling:100});
    assert.ok(await page.evaluate(()=>{
      const q=jungle.maze.get("41");
      p.set(q.x,q.y,q.z);floor=q;resetView();display();
      const cutout=rainforest[3].userData.pixels;
      let leaves=0;
      for(let i=3;i<cutout.length;i+=4)if(cutout[i]>0)leaves++;
      const visible=i=>masonry.some(o=>o.mesh.material===rainforest[i] && o.mesh.visible && o.mesh.count>0);
      return leaves>2000 && leaves<128*128 && visible(0) && visible(3) && visible(6) &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"The maze uses masked leaves, leaf litter and a carved guardian at the first fork");
    assert.ok(await page.evaluate(()=>{
      const j=jungle,b=j.bridge,branch=j.q.find(q=>q.jungle==="Twisted Crown · Fork");
      const render=(q,z)=>{floor=q;p.set(q.x,q.y,z);resetView();display();
        return masonry.reduce((n,bin)=>n+bin.mesh.count,0);};
      const bridgeCount=render(b,b.z+2.6), water=villageWaterHeight(j,b.x,b.z);
      const boughCount=render(branch,branch.z+.5),
        player=p.clone().add(new T.Vector3(0,1.05,0)).project(camera);
      const market=j.districts[1].route[1];
      floor=market;p.set(market.x+market.w*.32,market.y,market.z+market.d*.47);resetView();display();
      const stalks=masonry.some(bin=>bin.mesh.material.userData.belfry==="bambooSkin" && bin.mesh.count>=8);
      return water===j.creek.y && b.y-water>2 && bridgeCount>100 && bridgeCount<680 &&
        boughCount>100 && boughCount<680 && abs(player.x)<.76 && abs(player.y)<.8 && stalks &&
        enemies.some(e=>e.mire?.kind==="bat") && enemies.some(e=>e.mire?.kind==="beetle") &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"the flooded sluice, climbable boughs and bamboo read in the portrait camera");
    assert.ok(await page.evaluate(()=>{
      load(12);
      const q=jungle.districts[0].route[0], e=enemies.find(v=>v.q===q && v.mire?.kind==="beetle"),
        h=e.mire, bug=h.beetle, b=e.a.position;
      p.set(b.x,q.y,b.z+3.91);floor=q;resetView();
      h.mode="patrol";h.timer=.82;mireHunterStep(e,.01);display();
      const around=b.clone().add(new T.Vector3(0,1.03,0)).project(camera);
      const closed=bug.halves[1].position.x-bug.halves[0].position.x;
      let caps=0;
      for(const wing of bug.halves)wing.traverse(o=>{
        if(o.material?.userData.belfry==="graveshellCarapace")caps+=o.count??1;
      });
      if(!e.a.visible || caps!==2 || Math.abs(around.x)>.70 || Math.abs(around.y)>.82 || bug.belly.visible)return false;
      h.mode="rest";h.timer=.91;mireHunterStep(e,.01);display();
      return bug.belly.visible && bug.halves[1].position.x-bug.halves[0].position.x>closed+.45 &&
        e.a.name==="Graveshell" && (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"the Graveshell is framed in portrait and its two armor plates peel apart on recovery");
    assert.ok(await page.evaluate(()=>{
      load(12);
      const t=jungle.dartTotems[0],q=t.q;
      p.set(q.x,q.y,t.z+5.9);floor=q;vx=0;vz=-8.5;
      for(let i=0;i<24;i++)step(.01);
      resetView();display();
      const f=new T.Vector3(t.x,t.q.y+1.55,t.z).project(camera);
      const warning=t.state==="tell" && t.mark.visible && t.mouth.visible &&
        abs(f.x)<.98 && abs(f.y)<.98;
      p.set(q.x,q.y,t.z+2.5);
      const nearDart=()=>t.darts.find(d=>d.visible && abs(d.position.x-p.x)<.88);
      for(let i=0;i<200 && !nearDart();i++)step(.01);
      resetView();display();
      const dart=nearDart(),flight=dart?.position.clone().project(camera);
      return warning && t.state==="fire" && t.mark.visible && flight &&
        abs(flight.x)<.9 && abs(flight.y)<.9 &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"the hamlet jaw, warning lane and dart are visible in portrait play");
    assert.ok(await page.evaluate(()=>{
      load(12);
      const j=jungle,h=j.sluice;
      floor=h.q;p.set(h.q.x,h.y,h.z+4.8);resetView();
      for(let i=0;i<88;i++){time+=.01;sluiceStep(j,.01);}
      display();
      const paddle=h.beam.position.clone().setX(h.q.x).project(camera);
      const visible=h.state==="sweep" && h.beam.visible && h.mark.visible &&
        abs(paddle.x)<.80 && abs(paddle.y)<.91;
      const roof=j.rooftops[0],diamond=loot.find(l=>l.q===j.rooftops[1] && l.kind==="diamond");
      p.set(roof.x,roof.y,roof.z+.29);floor=roof;resetView();display();
      const gem=diamond.a.position.clone().project(camera);
      return visible && abs(gem.x)<.91 && abs(gem.y)<.91 &&
        masonry.reduce((n,bin)=>n+bin.mesh.count,0)<680 &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"the moving paddle and offset roof reward are both visible in portrait play");
    {
      await page.evaluate(()=>{
        load(12);
        const j=jungle,from=j.ashStair[0],to=j.ashStair[1];
        const gate=j.sealGates.at(-1);
        openVillageSeal(gate);
        const seam=j.walkJoins.find(o=>o.front===from && o.back===to);
        floor=checkpoint=from;health=13;immune=9999;vx=vy=vz=hitStop=0;
        p.set(seam.x,from.y,seam.near+1.68);resetView();display();
      });
      const stick=await page.locator("#stick").boundingBox(), cdp=await page.context().newCDPSession(page);
      const thumb={id:1,x:Math.round(stick.x+stick.width/2),y:Math.round(stick.y+stick.height/2)};
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[thumb]});
      await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{...thumb,y:thumb.y-40}]});
      assert.ok(await page.evaluate(()=>{
        const to=jungle.ashStair[1];
        if(joyZ>-.45)return false;
        for(let i=0;i<58 && floor!==to;i++){
          step(.01);if(!floor || jumps || sinking)return false;
        }
        display();
        return floor===to && p.y===to.y &&
          (!renderer.isWebGLRenderer || !renderer.getContext().getError());
      }),"portrait thumbstick walks up the original Ash Switchback seam without Jump");
      await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      await cdp.detach();
    }
    assert.ok(await page.evaluate(()=>{
      load(12);
      const j=jungle,grin=enemies.find(e=>e.folk && e.q===j.districts[0].route[2]),
        caster=enemies.find(e=>e.threadbound && e.q===j.districts[3].route[3]);
      const renders=(e,look)=>{
        p.set(e.a.position.x,e.q.y,e.a.position.z+3.75);floor=e.q;
        e.a.rotation.y=0;resetView();display();
        const face=e.a.localToWorld(new T.Vector3(0,look,0)).project(camera);
        return e.a.visible && Math.abs(face.x)<.72 && Math.abs(face.y)<.79;
      };
      let eyes=0,quills=0,hollows=0;
      grin.folk.head.traverse(o=>{if(o.material?.userData.belfry==="grinEye")eyes+=o.count??1;});
      caster.threadbound.face.traverse(o=>{
        if(o.geometry===villageQuill)quills+=o.count??1;
        if(o.material?.userData.belfry==="effigyVoid")hollows+=o.count??1;
      });
      grin.folk.mode="wind";grin.folk.t=.11;villageFolkPose(grin);const wind=grin.folk.jaw.rotation.x;
      grin.folk.mode="lunge";villageFolkPose(grin);
      const snap=grin.folk.jaw.rotation.x;
      if(!renders(grin,1.98) || eyes!==9 || wind-snap<.34)return false;
      if(!renders(caster,2.1) || !caster.threadbound.village || quills<14 || hollows!==2 ||
        !threadFrostCue(caster) || !caster.threadbound.frost.glint.visible)return false;
      load(11);
      return enemies.some(e=>e.threadbound && !e.threadbound.village) &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"readable nine-eyed Grinfolk and hollow-masked Threadbound in the mobile chase camera");
    assert.ok(await page.evaluate(()=>{
      load(12);
      const q=jungle.districts[0].route[2],e=enemies.find(v=>v.q===q && v.threadbound),
        h=e.threadbound,f=h.frost,b=e.a.position;
      p.set(b.x,q.y,b.z+5.25);floor=checkpoint=q;health=13;immune=0;
      vx=vy=vz=dash=dc=jumps=buffer=0;
      resetView();
      if(!threadFrostCue(e))return false;
      for(let i=0;i<30;i++){time+=.01;threadboundStep(e,.01);frostFloorStep(jungle,.01);}
      display();
      const glint=f.glint.position.clone().project(camera);
      if(!f.glint.visible || f.bolt.visible || Math.abs(glint.x)>.95 || Math.abs(glint.y)>.98)return false;
      for(let i=0;i<65;i++){time+=.01;threadboundStep(e,.01);frostFloorStep(jungle,.01);}
      display();
      return jungle.chill.time>.54 && jungle.chill.crust.visible && h.partner.folk.pounceBeat>0 && health===13;
    }),"the frost tell is in the portrait camera and the biter follows a visible, non-damaging curse");
    await page.tap("#jump");
    assert.ok(await page.evaluate(()=>{
      step(.01);display();
      return vy>0 && jungle.chill.time===0 && !jungle.chill.crust.visible &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"touch Jump breaks the Level 12 freezing curse");
    assert.ok(await page.evaluate(()=>{
      load(12);
      const q=jungle.ashStair[0],land=jungle.landscape;
      p.set(q.x,q.y,q.z+.87);floor=q;resetView();display();
      const sectors=[...land.sectors.values()],near=sectors.filter(g=>g.visible);
      const wall=new T.Raycaster(new T.Vector3(q.x-q.w*.5-2.44,q.y-3.05,q.z),new T.Vector3(1,0,0));
      const hit=wall.intersectObjects(near,true).find(h=>h.object.geometry.userData.landscape);
      const untouchable=near.every(g=>g.children.every(o=>!landings.some(pad=>pad.a===o)));
      return near.length<=7 && near.length>=5 && sectors.length>24 && !!hit && hit.distance<3.6 &&
        hit.point.y<q.y-3 && untouchable &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"the Ash Switchback is backed by textured rock in both renderers, not by new collision");
    {
      await page.evaluate(()=>{
        load(12);wardens=0;
        const j=jungle,e=j.boss;
        e.choir.phase=2;e.choir.entered=true;e.choir.state="listen";e.choir.t=10;
        enterChoirRealm(e);fallFade=0;
        for(let i=0;i<40;i++)track(.015);
        display();
      });
      const cdp=await page.context().newCDPSession(page);
      const touch=async (type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
      const stick=await page.locator("#stick").boundingBox(), jumping=await page.locator("#jump").boundingBox();
      const finger={id:1,x:Math.round(stick.x+stick.width/2),y:Math.round(stick.y+stick.height/2)};
      const forward={...finger,y:finger.y-48};
      const jumper={id:2,x:Math.round(jumping.x+jumping.width/2),y:Math.round(jumping.y+jumping.height/2)};
      await touch("touchStart",[finger]);
      await touch("touchMove",[forward]);
      assert.ok(await page.evaluate(()=>{
        const r=jungle.rain.realm,b=jungle.boss.a.position;
        const crown=b.clone().add(new T.Vector3(0,7.3,0)).project(camera);
        const landing=new T.Vector3(r.heart.x,r.heart.y,r.heart.z+5.25).project(camera);
        if(!r.active || stat.visible || Math.abs(crown.y)>.85 || Math.abs(landing.y)>.88 || joyZ>-.45)return false;
        for(let i=0;i<95 && p.z>r.entry.z-r.entry.d*.5+1.12;i++)step(.01);
        return floor===r.entry;
      }),"portrait camera shows the crown and the literal island gap");
      await touch("touchStart",[forward,jumper]);
      assert.ok(await page.evaluate(()=>{
        const r=jungle.rain.realm;
        let air=false;
        for(let i=0;i<112 && floor!==r.heart;i++){step(.01);air ||= !floor;}
        display();
        return air && floor===r.heart && r.active && !sinking &&
          (!renderer.isWebGLRenderer || !renderer.getContext().getError());
      }),"two-thumb touch jump crosses the Transcendent Court gap onto solid stone");
      await touch("touchEnd",[]);await cdp.detach();
      assert.ok(await page.evaluate(()=>{
        const r=jungle.rain.realm,e=jungle.boss,c=e.choir;
        p.set(r.heart.x-.2,r.heart.y,r.heart.z+1.6);floor=r.heart;
        c.lastSide=-1;choirUnveiling(e,r);resetView();
        for(let i=0;i<96;i++){choirStep(e,.01);track(.01);}
        display();
        const face=e.a.position.clone().add(new T.Vector3(0,3.8,0)).project(camera);
        const runner=p.clone().add(new T.Vector3(0,.84,0)).project(camera);
        return c.state==="open" && r.focusPad===r.right && r.beacon.visible &&
          Math.abs(face.x)<.8 && Math.abs(runner.x)<.88 && Math.abs(face.y)<.8;
      }),"portrait side-opening camera keeps the mask, the player and the next landing in view");
    }
    await page.waitForFunction(()=>wrathPaint[0].map?.image.width===384,null,{polling:100});
    assert.ok(await page.evaluate(()=>{
      const e=jungle.boss,r=jungle.rain.realm;
      e.choir.state="open";e.choir.t=.001;e.hp=e.total*.235;
      choirStep(e,.01);
      const h=r.grasp;
      if(!h?.active || r.a.visible || !h.a.visible || !floor.grasp)return false;
      const seal=h.seals[0];
      p.set(seal.x,seal.y,seal.z);floor=seal;resetView();
      for(let n=0;n<65;n++){choirStep(e,.01);track(.01);}
      display();
      const rider=p.clone().project(camera);
      if(h.lock!==seal || !h.edge.visible || abs(rider.y)>.9)return false;
      p.x+=3.1;
      for(let n=0;n<55;n++)choirStep(e,.01);
      if(h.beat!=="pinned" || e.a.position.x!==seal.x)return false;
      graspBreak(e);respawn();display();
      return floor===seal && h.cuts===1 && landings.includes(h.wrists[0]) &&
        !landings.includes(h.wrists[1]) && $("boss").textContent.includes("Grasp") &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"The Grasp locks the seal, exposes one wrist and keeps it after a fall");
    await page.evaluate(()=>{
      const e=jungle.boss,h=jungle.rain.realm.grasp;
      h.cuts=2;enterViscera(e,h);fallFade=0;
    });
    for(const i of [0,1,2]){
      assert.ok(await page.evaluate(i=>{
        const h=jungle.rain.realm.grasp,v=h.organs;
        const goal=[v.mirrors[1].pos,v.bells[0].pos,v.veins[0].pos][i];
        p.copy(goal);floor=v.rooms.find(q=>inside(q,p.x,p.z));
        resetView();
        for(let n=0;n<63;n++){visceraStep(v,.01);track(.01);}
        display();
        const body=p.clone().project(camera);
        return abs(body.x)<.85 && abs(body.y)<.8 && v.room===i &&
          $("boss").textContent.includes(["Eye","Choir","Veins"][i]) &&
          (!renderer.isWebGLRenderer || !renderer.getContext().getError());
      },i),"Organ wing frames the player and shows its instruction");
    }
    await page.tap("#dash");
    assert.ok(await page.evaluate(()=>{
      step(.01);display();
      const v=jungle.rain.realm.grasp.organs;
      return v.charge===1 && !v.veins[0].g.visible && v.veins[1].lit.visible;
    }),"Touch dash activates the vein and lights the next gate");
    for(const jump of [false,true]){
      await page.evaluate(()=>{
        load(12);
        const e=jungle.boss,q=e.q;
        e.choir.phase=2;e.choir.entered=true;e.a.position.set(q.x,q.y,q.z);
        floor=q;health=13;immune=0;vx=vy=vz=hitStop=0;p.set(q.x,q.y,q.z+8);
        choirCue(e,"ring");resetView();
        for(let i=0;i<112;i++)step(.01);display();
      });
      if(jump)await page.tap("#jump");
      assert.ok(await page.evaluate(jump=>{
        for(let i=0;i<38;i++)step(.01);
        display();
        const c=jungle.boss.choir;
        const edge=c.aim.clone().add(new T.Vector3(0,.14,c.ringRadius)).project(camera);
        return (jump?health===13 && !c.hit:health===12 && c.hit) &&
          c.waveLine.visible && c.reedWave.visible && c.state==="strike" && abs(edge.x)<.80 &&
          abs(edge.y)<.96 && $("boss").textContent.includes("Jump the passing wave") &&
          (!renderer.isWebGLRenderer || !renderer.getContext().getError());
      },jump),"the continuous Choir wave is framed, hits a grounded player, and clears with touch Jump");
    }
    await page.evaluate(()=>{
      load(12);
      const h=jungle.loom,q=h.car;
      floor=q;health=13;immune=9999;vx=vy=vz=hitStop=0;joyX=joyZ=0;
      p.set(q.x,q.y,q.z-.91);resetView();
      for(let i=0;i<226;i++)step(.01);
      display();
    });
    assert.ok(await page.evaluate(()=>{
      const h=jungle.loom;
      const rider=p.clone().add(new T.Vector3(0,1.04,0)).project(camera);
      const exit=new T.Vector3(h.high.x,h.high.y+.11,h.high.z).project(camera);
      return h.state==="crest" && floor===h.car && abs(p.y-h.upper)<.06 &&
        h.crest.visible && abs(rider.y)<.8 && abs(exit.x)<.8 && abs(exit.y)<.8 &&
        (!renderer.isWebGLRenderer || !renderer.getContext().getError());
    }),"the rope hoist carries the rider and frames the upper landing in portrait");
    await page.tap("#jump");
    assert.ok(await page.evaluate(()=>{
      const h=jungle.loom;
      joyZ=-1;
      for(let i=0;i<91;i++){
        step(.01);
        if(floor===h.high)break;
      }
      joyZ=0;display();
      return floor===h.high && health===13 && mode==="play";
    }),"touch Jump delivers the player from the hoist to the drying roofs");
    for(const jump of [false,true]){
      await page.evaluate(()=>{
        load(12);health=13;immune=dash=hitStop=0;vx=vy=vz=0;joyX=joyZ=0;
        const e=jungle.boss,q=e.q;
        floor=q;p.set(q.x,q.y,q.z+5.25);
        e.choir.phase=2;e.choir.entered=true;
        choirCue(e,"steps");resetView();
        for(let i=0;i<108;i++)step(.01);display();
      });
      if(jump)await page.tap("#jump");
      assert.ok(await page.evaluate(jump=>{
        for(let i=0;i<33;i++)step(.01);
        display();
        const c=jungle.boss.choir,s=c.steps,m=s.marks[2],pos=m.a.position.clone().project(camera);
        return (jump?health===13 && !s.hit:health===11 && s.hit) &&
          s.index===2 && m.a.visible && m.throat.visible && abs(pos.x)<.84 && abs(pos.y)<.91 &&
          $("boss").textContent.includes("Leave your old steps") &&
          (!renderer.isWebGLRenderer || !renderer.getContext().getError());
      },jump),"readable copied steps replay in reverse and can be evaded with touch Jump");
    }
    assert.deepEqual(errors, []);
    console.log(webgl ? "WebGL" : "Canvas", "passed", result);
  } finally {
    await browser.close();
  }
}
async function checkQuietJump() {
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--disable-webgl"]});
  try {
    const page=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,reducedMotion:"reduce"});
    await page.addInitScript(()=>(window.requestAnimationFrame=()=>{}));
    await page.goto(process.argv[2]||"http://localhost:8000/");
    await page.waitForFunction(()=>swatches.filter(Boolean).length===56,null,{polling:100});
    await page.evaluate(()=>{
      start();muted=true;load(11);resize();
      p.set(rootX(6),rootY(6),rootZ(6));beginRootfall(rootfall,6);resetView();
    });
    await page.tap("#jump");
    await page.evaluate(()=>{for(let i=0;i<21;i++)step(.01);});
    await page.tap("#jump");
    assert.ok(await page.evaluate(()=>{
      for(let i=0;i<14;i++)step(.01);
      const ankle=j=>rootRideMix[j*12+4]*.1299*(j===17?1:-1)+
        rootRideMix[j*12+5]*.2556+rootRideMix[j*12+6]*-.0151+rootRideMix[j*12+7];
      display();
      return calmCamera && rootfall.leaps===2 && rootfall.hop>2.7 && hero.model.root.rotation.x===0 &&
        ankle(17)>.48 && ankle(21)>.43;
    }),"reduced-motion second touch jump tucks both feet without rolling");
    console.log("Reduced-motion tuck passed");
  } finally {await browser.close();}
}
async function checkFallenTouch() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--disable-webgl"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true,
    });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.addInitScript(() => (window.requestAnimationFrame = () => {}));
    await page.goto(process.argv[2] || "http://localhost:8000/");
    await page.waitForFunction(() => swatches.filter(Boolean).length === 56, null, { polling: 100 });
    await page.tap("#go");
    assert.ok(await page.evaluate(()=>mode==="opening" && run===0 && $("ui").hidden));
    await page.tap("#wallMute");
    assert.ok(await page.evaluate(()=>muted && $("wallMute").textContent==="Sound on"));
    await page.evaluate(()=>window.dispatchEvent(new Event("blur")));
    assert.equal(await page.locator("#wallPause").textContent(),"Resume");
    await page.tap("#wallPause");
    await page.tap("#skipWall");
    await page.tap("#skipWall");
    assert.ok(await page.evaluate(()=>mode==="play" && level===0 && !run && $("opening").hidden));
    await page.reload();
    await page.tap("#openFilms");
    await page.tap("#film-wall");
    await page.keyboard.press("Escape");
    assert.ok(await page.evaluate(()=>mode==="menu" && $("cinema").open && !run && level===0));
    await page.reload();
    await page.tap("#go");
    assert.ok(await page.evaluate(()=>mode==="play" && !run && level===0));
    await page.evaluate(() => {
      muted = true;
      localStorage.setItem(reachedKey, "11");
      furthestReached = loadReached();
      floor = platforms.find(q => q.hubRoom === "Cooper’s Wake");
      p.set(cooperLatch.x, floor.y, cooperLatch.z);
    });
    await page.tap("#heavy");
    await page.evaluate(() => {
      const gate = labGates[10];
      floor = goal;
      p.set(gate.x, gate.y, gate.z);
    });
    await page.tap("#heavy");
    const cdp = await page.context().newCDPSession(page);
    const point = async (id, selector) => {
      const {x, y, width, height} = await page.locator(selector).boundingBox();
      return {id, x: Math.round(x + width / 2), y: Math.round(y + height / 2)};
    };
    const finger = await point(1,"#stick");
    const touch = (type,touchPoints) => cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
    const lose = () => page.evaluate(() => {
      immune = dash = 0;
      hurt(health);
      display();
      return mode === "lost" && $("title").textContent === "Fallen";
    });
    await touch("touchStart",[finger]);
    assert.ok(await page.evaluate(() => gameplayPointers.size === 1 && stickId != null));
    assert.ok(await lose());
    assert.ok(await page.evaluate(() => !gameplayPointers.size && stickId == null && !held));
    // Lift both after tapping Retry with the free thumb. A non-primary finger
    // need not produce a synthesized click while the gameplay finger is down.
    await touch("touchStart",[finger,await point(2,"#go")]);
    await touch("touchEnd",[]);
    assert.ok(await page.evaluate(() => mode === "play" && level === 11 && health === 13),
      "Retry works before the old joystick touch is lifted");
    assert.ok(await lose());
    await page.tap("#labBack");
    assert.ok(await page.evaluate(() => mode === "play" && labHall));
    await page.evaluate(() => launchLab(11));
    assert.ok(await lose());
    await page.setViewportSize({ width: 812, height: 375 });
    await page.tap("#labLeave");
    assert.ok(await page.evaluate(() => mode === "play" && !labSession &&
      floor.hubRoom === "Cooper’s Wake" && localStorage.getItem(reachedKey) === "11"));
    await page.evaluate(() => {
      p.set(cooperLatch.x, floor.y, cooperLatch.z);
      useCooperDoor();
      launchLab(11);
    });
    assert.ok(await lose());
    await page.locator("#labBack").focus();
    await page.keyboard.press("Enter");
    assert.ok(await page.evaluate(() => mode === "play" && labHall),
      "Enter activates the focused menu button instead of Retry");
    await page.setViewportSize({ width: 375, height: 812 });
    const approachChoirPortal = () => page.evaluate(() => {
      const gate=labGates[11];
      floor=goal;
      p.set(gate.x,gate.y,gate.z);
      display();
    });
    const bossButton=page.getByRole("button",{name:"Start boss fight",exact:true});
    await approachChoirPortal();
    assert.equal(await bossButton.count(),0,"Level 12 boss shortcut stays locked");
    await page.evaluate(() => {
      localStorage.setItem(reachedKey,"12");furthestReached=loadReached();
      openLab();
    });
    await approachChoirPortal();
    assert.ok(await bossButton.isVisible());
    await page.tap("#heavy");
    assert.ok(await page.evaluate(() => level===12 && !labSession.boss &&
      checkpoint===jungle.start && wardens>0 && $("labBossStart").hidden));
    await page.tap("#pause");
    await page.tap("#labBack");
    await approachChoirPortal();
    await bossButton.tap();
    assert.ok(await page.evaluate(() => level===12 && labSession.boss && floor===jungle.court &&
      checkpoint===floor && !wardens && jungle.boss.choir.phase===1 && $("labBossStart").hidden));
    assert.ok(await lose());
    assert.match(await page.locator("#go").textContent(),/Retry boss/);
    await page.tap("#go");
    assert.ok(await page.evaluate(() => mode==="play" && labSession.boss &&
      floor===jungle.court && health===13 && jungle.boss.hp===jungle.boss.total));
    assert.deepEqual(errors, []);
    console.log("Casual defeat and Hollow Choir shortcut: portrait tap, lockout, full level, and boss retry passed");
  } finally { await browser.close(); }
}
async function checkRegistrar(){
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,
    args:["--disable-webgl"]
  });
  try {
    const page=await browser.newPage({viewport:{width:812,height:375},hasTouch:true});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.addInitScript(()=>{
      window.requestAnimationFrame=()=>{};
      const begin=AudioBufferSourceNode.prototype.start;
      window.voices=[];
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.buffer?.duration>15.9 && this.buffer.duration<16.1)voices.push(args[1]);
        return begin.apply(this,args);
      };
    });
    await page.goto(process.argv[2]||"http://localhost:8000/");
    // An older save can have unlocked the levels before the films existed.
    await page.evaluate(()=>furthestReached=9);
    await page.tap("#openFilms");
    for(const [id,n,title] of [["film-mint",5,"Blood Money"],["film-general",6,"The King’s Hand"],["film-lens",8,"The Lens"],["film-tide",9,"Low Tide"]]){
      await page.tap("#"+id);
      assert.ok(await page.evaluate(title=>mode==="opening" && $("wallTitle").textContent.includes(title),title));
      await page.waitForFunction(()=>galleryPaint.every(m=>m.map && m.userData.pixels),null,{polling:100});
      await page.tap("#skipWall");
      assert.ok(await page.evaluate(n=>mode==="menu" && !prologue.seenOrder(n),n));
    }
    await page.tap("#film-tasting");
    assert.ok(await page.evaluate(()=>mode==="opening" && $("wallTitle").textContent.includes("The Tasting")));
    await page.tap("#skipWall");
    assert.ok(await page.evaluate(()=>mode==="menu" && !prologue.seenTasting() && !prologue.seenVesper()));
    await page.tap("#film-registrar");
    assert.ok(await page.evaluate(()=>mode==="opening" && $("wallTitle").textContent.includes("Vesper")));
    await page.tap("#skipWall");
    assert.ok(await page.evaluate(()=>mode==="menu" && !prologue.seenVesper()));
    await page.tap("#filmBack");
    await page.tap("#go");
    await page.tap("#skipWall");
    await page.tap("#skipWall");
    await page.evaluate(()=>{
      load(2);
      health=9;goldCount=117;
      clockAt=performance.now()-42000;
      p.copy(door.position); floor=goal;
      enemies=[];loot=[];wardens=0;
      frame(last+12);
    });
    const guard=await page.evaluate(()=>[mode,level,health,goldCount,run,time,p.toArray()]);
    assert.deepEqual(guard.slice(0,4),["opening",3,9,117]);
    await page.waitForFunction(()=>{
      frame(performance.now());
      return $("wallLine").textContent.includes("dead came");
    },null,{polling:100});
    await page.tap("#wallPause");
    await page.tap("#wallMute");
    await page.evaluate(()=>frame(performance.now()+16000));
    assert.deepEqual(await page.evaluate(()=>[mode,level,health,goldCount,run,time,p.toArray()]),guard);
    await page.tap("#wallMute");
    await page.tap("#wallPause");
    await page.keyboard.press("Escape");
    assert.ok(await page.evaluate(()=>mode==="play" && level===3 && prologue.seenVesper() &&
      !$("ui").hidden && !muted && $("opening").hidden && Math.abs(run-splits[2])<.001));
    await page.waitForFunction(()=>registrar.cry("stalk",p),null,{polling:100});
    assert.ok(await page.evaluate(()=>{
      const e=enemies.find(e=>e.vesper);
      monsterCry(e,true,true);
      const played=voices.length>=7 && voices.includes(10.61);
      menu("pause");
      return played && !registrar.cry("entry");
    }));
    await page.evaluate(()=>{
      mode="play";$("veil").hidden=true;
      p.copy(door.position);floor=goal;enemies=[];loot=[];wardens=0;
      clockAt=performance.now()-51000;
      frame(last+12);
    });
    const under=await page.evaluate(()=>[mode,level,health,goldCount,run,time,p.toArray()]);
    assert.deepEqual(under.slice(0,4),["opening",4,9,117]);
    await page.waitForFunction(()=>{
      frame(performance.now());
      return $("wallLine").textContent.includes("cellar breathed");
    },null,{polling:100});
    await page.tap("#wallPause");
    await page.evaluate(()=>frame(performance.now()+30000));
    assert.deepEqual(await page.evaluate(()=>[mode,level,health,goldCount,run,time,p.toArray()]),under);
    await page.tap("#wallPause");
    await page.tap("#skipWall");
    assert.ok(await page.evaluate(()=>mode==="play" && level===4 && prologue.seenTasting() &&
      prologue.seenVesper() && world.userData.vat.active && Math.abs(run-splits[3])<.001));
    // First kill opens the lesson once. Time, pending taps and the actual
    // save flag are exercised in a browser with the normal touch handlers.
    assert.ok(await page.evaluate(()=>{
      if(awakened)return false;
      const e=enemies.find(e=>e.boss===4);
      floor=goal;p.copy(e.a.position);e.state="open";e.phase=2;e.hp=1;dashWindow=.4;
      slam(goal);
      frame(last+12);
      return mode==="opening" && $("opening").getAttribute("aria-label")==="The Sealed Bottles" && !enemies.includes(e);
    }));
    await page.tap("#skipWall");
    assert.ok(await page.evaluate(()=>{
      const e=enemies.find(e=>e.boss===4);
      frame(last+12);
      return mode==="awakening" && awakened && knowBlade() && !e && !prologue.afterMother();
    }));
    const atReveal=await page.evaluate(()=>[time,run,health,goldCount]);
    await page.keyboard.press("j");
    await page.evaluate(()=>frame(last+12000));
    assert.deepEqual(await page.evaluate(()=>[time,run,health,goldCount]),atReveal);
    for(const viewport of [{width:375,height:812},{width:812,height:375}]){
      await page.setViewportSize(viewport);
      assert.ok(await page.evaluate(()=>{
        const r=$("acceptBlade").getBoundingClientRect();
        return r.top>0 && r.bottom<=innerHeight && $("awakening").scrollWidth<=innerWidth;
      }));
    }
    await page.tap("#acceptBlade");
    assert.ok(await page.evaluate(()=>mode==="play" && !held && !cuts.length && $("awakening").hidden));
    for(const n of [5,6,8,9]){
      if(n===8)await page.evaluate(()=>load(7));
      await page.evaluate(()=>{
        floor=goal;p.copy(door.position);enemies=[];loot=[];wardens=hitStop=0;
        frame(last+12);
      });
      const before=await page.evaluate(()=>[mode,level,time,run,goldCount,health]);
      assert.deepEqual(before.slice(0,2),["opening",n]);
      await page.tap("#wallPause");
      await page.evaluate(()=>frame(performance.now()+60000));
      assert.deepEqual(await page.evaluate(()=>[mode,level,time,run,goldCount,health]),before);
      await page.tap("#wallPause");await page.tap("#skipWall");
      assert.ok(await page.evaluate(n=>mode==="play" && prologue.seenOrder(n),n));
      assert.deepEqual(await page.evaluate(()=>[level,time,run,goldCount,health]),before.slice(1));
    }
    console.log("The Mint, Ash, Lens and Low Tide · title preview, entry, seen flags, pause and skip passed");
    await page.evaluate(()=>{load(1);enemies.length=0;});
    for(const k of ["heavy","hit","heavy"])await page.tap("#"+k);
    assert.ok(await page.evaluate(()=>{
      for(let i=0;i<73;i++)step(.01);
      display();
      return pending?.windfall && world.userData.gravewind?.a.visible;
    }));
    await page.reload();
    assert.ok(await page.evaluate(()=>awakened && !world.userData.revelation));
    await page.evaluate(()=>{
      localStorage.removeItem(bladeKey);
      localStorage.setItem(reachedKey,"5");
    });
    await page.reload();
    assert.ok(await page.evaluate(()=>{
      start();load(1);enemies.length=0;
      return awakened && !knowBlade();
    }));
    for(let i=0;i<3;i++)await page.keyboard.press("j");
    assert.ok(await page.evaluate(()=>{
      for(let i=0;i<45;i++)step(.01);
      display();
      return pending?.twin && trail.some(e=>e.visible);
    }));
    console.log("The Answering Blade · first kill, frozen clock, portrait, touch combo, keyboard and old saves passed");
    assert.deepEqual(errors,[]);
    console.log("The Registrar · preview, Vault crossing, pause, skip, clock and voice playback passed");
  }finally{await browser.close();}
}
(async () => {
  await checkRegistrar();
  await checkFallenTouch();
  if (process.env.FALLEN_ONLY) return;
  await check(true);
  await check(false);
  await checkQuietJump();
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
