const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function check(webgl) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: [webgl ? "--enable-unsafe-swiftshader" : "--disable-webgl"]
  });
  try {
    const page = await browser.newPage({viewport:{width:375,height:812},hasTouch:true});
    const errors=[];
    page.on("pageerror",err=>errors.push(err.message));
    page.setDefaultTimeout(5000);
    await page.addInitScript(()=>window.requestAnimationFrame=()=>{});
    await page.goto(process.argv[2] || "http://localhost:8000/");
    const tap = label=>page.getByRole("button",{name:label}).tap();
    const walk = async (n,casual=false)=>page.evaluate(({n,casual})=>{
      if(!n && mode!=="play")start();
      else if(casual){
        labSession={};furthestReached=3;launchLab(n);
      }else load(n);
      const item=world.userData.folios[0];
      if(!item)throw Error("Missing page on "+n);
      display();
      const {x,z}=item.s;
      // The starting lanes and their first side platforms must be walkable.
      for(let i=0;i<200 && item.root.parent && mode==="play";i++){
        const dx=x-p.x,dz=z-p.z;
        keys.clear();
        if(Math.abs(dx)>.2)keys.add(dx>0?"KeyD":"KeyA");
        if(Math.abs(dz)>.2)keys.add(dz>0?"KeyS":"KeyW");
        step(.01);
      }
      keys.clear();
      if(item.root.parent)throw Error("Missed page "+n+" at "+p.toArray()+" in "+mode);
      return mode;
    },{n,casual});
    assert.equal(await walk(0),"play");
    assert.equal(await page.evaluate(()=>!$("folio").open && !$("quickLeaf").hidden),true);
    await page.tap("#quickLeaf");
    assert.match(await page.innerText("#folioText"),/lantern/);
    const before=await page.evaluate(()=>[time,run,health]);
    await page.keyboard.press("r");
    await page.evaluate(()=>frame(performance.now()+1000));
    assert.deepEqual(await page.evaluate(()=>[time,run,health]),before);
    await tap("Continue");
    assert.equal(await walk(1),"play");
    assert.equal(await page.evaluate(()=>$("folio").open),false);
    assert.equal(await walk(2,true),"play");
    await page.evaluate(()=>{time+=4.2;folios.step()});
    assert(await page.evaluate(()=>$("quickLeaf").hidden && !$("folio").open));
    assert.equal(await page.evaluate(()=>mode),"play");
    await page.reload();
    await page.setViewportSize({width:812,height:375});
    await page.evaluate(()=>{start();menu("pause")});
    await page.tap("#folioShelf");
    await tap(/A small improvement/);
    assert.match(await page.innerText("#folioText"),/twelfth/);
    assert(await page.evaluate(()=>$("folio").scrollWidth<=$("folio").clientWidth));
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(()=>mode),"pause");
    await page.keyboard.press("Escape");
    assert.equal(await walk(3),"play");
    assert.equal(await walk(0),"play");
    await page.keyboard.press("f");
    assert(await page.evaluate(()=>$("folio").open));
    await tap("Continue");
    assert.equal(await walk(1),"play");
    assert.equal(await walk(2),"play");
    for(let i=0;i<3;i++)assert.equal(await walk(2),"play");
    assert.equal(await walk(1),"play");
    assert.equal(await walk(1),"play");
    assert.equal(await walk(3),"play");
    await page.evaluate(()=>{
      for(const level of [3,4,5,6,7,8,9,10,15]){
        load(level);
        for(const {s,root} of [...world.userData.folios]){
          const q=platforms.find(q=>q.y===s.y && inside(q,s.x,s.z));
          if(!q)throw Error("Unsupported "+s.id);
          floor=q;p.set(s.x,s.y,s.z);step(.01);
          if(root.parent)throw Error("Missed "+s.id);
        }
      }
    });
    assert.deepEqual(await page.evaluate(()=>{
      menu("lost"); start();
      return [0,1,2,3,4,5,6,7,8,9,10,15].map(n=>{load(n);return world.userData.folios.length});
    }),[0,0,0,0,0,0,0,0,0,0,0,0]);
    assert.deepEqual(errors,[]);
    console.log(webgl?"WebGL":"Canvas","fifty pickups, pause, touch, speedrun, Casual, reload and death passed");
  }finally{await browser.close();}
}
(async()=>{await check(false);await check(true)})().catch(err=>{console.error(err);process.exitCode=1});
