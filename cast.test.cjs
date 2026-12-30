const assert=require("node:assert/strict");
const { chromium }=require("playwright");
async function check(webgl){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:[webgl?"--enable-unsafe-swiftshader":"--disable-webgl"]});
  try{
    const page=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true});
    const errors=[];
    page.on("pageerror",e=>{errors.push(e.message);console.error(e.stack)});
    page.setDefaultTimeout(12000);
    await page.addInitScript(()=>{window.requestAnimationFrame=()=>{};});
    await page.goto(process.argv[2]||"http://localhost:8000/");
    const shot=async label=>{
      if(process.env.SHOTS)await page.screenshot({path:"/tmp/portrait-"+webgl+"-"+label+".jpg"});
    };
    const step=()=>page.evaluate(()=>{frame(last+120);frame(last+100);});
    const state=()=>page.evaluate(()=>[mode,run,time,level,health,goldCount,seed,...p.toArray(),
      localStorage.getItem("cask-wall-seen"),world.children.length,enemies.length]);
    await page.evaluate(()=>display());
    assert.equal(await page.textContent("#buildVersion"),"v144");
    const menu=await state();
    await page.tap("#openFilms");
    await shot("gallery");
    const atlas=page.waitForResponse(r=>r.url().endsWith("/memories.webp?v=130"));
    await page.tap("#openCast");
    assert.ok((await atlas).ok());
    // Ensure the sculpted surfaces and the software renderer share the new paint.
    await page.waitForFunction(()=>{
      const g=new T.Group();
      storyCast.make(g,"engineer");
      let painted=false;
      g.traverse(o=>{
        if(o.isInstancedMesh)o.dispose();
        if(o.isMesh && o.geometry.attributes.position.count===25*17 &&
          o.material.userData.pixels?.length===128*128*4 && o.material.map)painted=true;
      });
      return painted;
    },null,{polling:200});
    // Count painted layers after instancing, including both profiles inside the King.
    await page.waitForFunction(()=>{
      function paintedLayers(id,size){
        const g=new T.Group();
        storyCast.make(g,id);
        let count=0;
        g.traverse(o=>{
          if(o.isMesh && o.material.map && o.material.userData.pixels?.length===size*size*4 &&
            o.geometry.attributes.position.count===(size===96?8*12:25*17))count+=o.isInstancedMesh?o.count:1;
          if(o.isInstancedMesh)o.dispose();
        });
        return count;
      }
      return paintedLayers("sovereign",96)===2 && paintedLayers("ruff",128)===3;
    },null,{polling:250});
    assert.equal(await page.locator("#castChoice option").count(),22);
    await page.tap("#castPrev");
    await step();
    assert.equal(await page.inputValue("#castChoice"),"mouth");
    await page.tap("#castNext");
    const ids=await page.locator("#castChoice option").evaluateAll(options=>options.map(o=>o.value));
    assert.equal(new Set(ids).size,ids.length);
    for(const [i,id] of ids.entries()){
      await page.selectOption("#castChoice",id);
      if(id==="mask")await page.waitForFunction(()=>offerings?.[0].userData.pixels?.length===256*256*4,null,{polling:100});
      await step();
      assert.equal(await page.isVisible("#castNote"),["veil","ruff","bone"].includes(id));
      if(id==="ruff")assert.match(await page.textContent("#castNote"),/eleven/);
      assert.equal(await page.textContent("#castIndex"),String(i+1).padStart(2,"0")+" / 22");
      assert(await page.evaluate(()=>[camera.fov,...camera.position.toArray()].every(Number.isFinite)),id);
      assert.deepEqual(errors,[],id+" "+errors);
      await shot(String(i).padStart(2,"0"));
    }
    await page.selectOption("#castChoice","wedding");
    await page.tap("#castZoom");
    await step();
    await shot("close");
    await page.mouse.move(160,280);
    await page.mouse.down();
    await page.mouse.move(220,280);
    await page.mouse.up();
    await step();
    await shot("turn");
    await page.setViewportSize({width:812,height:375});
    await page.tap("#castZoom");
    await page.selectOption("#castChoice","veil");
    await step();
    await shot("wide");
    await page.keyboard.press("Escape");
    assert.deepEqual(await state(),menu);
    await page.tap("#filmBack");
    await page.tap("#go");
    await page.tap("#skipWall");
    await page.tap("#skipWall");
    await page.evaluate(()=>{load(2);goldCount=83;health=8;menu("pause");display();});
    const pause=await state();
    await page.tap("#openFilms");
    await page.tap("#openCast");
    await page.selectOption("#castChoice","general");
    await step();
    await page.tap("#castBack");
    await page.tap("#filmBack");
    assert.deepEqual(await state(),pause);
    assert.deepEqual(errors,[]);
    console.log(webgl?"WebGL":"Canvas","22 portraits, zoom, rotation and return to menu and paused run passed");
  }finally{await browser.close();}
}
(async()=>{await check(false);await check(true)})().catch(err=>{console.error(err);process.exitCode=1});
