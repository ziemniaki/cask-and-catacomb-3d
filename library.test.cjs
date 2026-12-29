const assert=require("node:assert/strict");
const {chromium}=require("playwright");
async function check(webgl){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:[webgl?"--enable-unsafe-swiftshader":"--disable-webgl"]});
  try {
    const page=await browser.newPage({viewport:webgl?{width:800,height:450}:{width:375,height:812},hasTouch:true});
    const errors=[];
    page.on("pageerror",err=>{errors.push(err.message);console.error(err.message)});
    page.setDefaultTimeout(5000);
    await page.addInitScript(()=>{window.requestAnimationFrame=()=>{};localStorage.setItem("cask-folio-v1-dust","kept")});
    await page.goto(process.argv[2]||"http://localhost:8000/");
    await page.evaluate(()=>start());
    const walk=async(x,z,id)=>{
      const state=await page.evaluate(([x,z])=>{
        for(let i=0;i<280;i++){
          const dx=x-p.x,dz=z-p.z;
          keys.clear();
          if(Math.abs(dx)<.12 && Math.abs(dz)<.12)break;
          if(Math.abs(dx)>=.12)keys.add(dx>0?"KeyD":"KeyA");
          if(Math.abs(dz)>=.12)keys.add(dz>0?"KeyS":"KeyW");
          step(.01);
        }
        keys.clear();
        for(let i=0;i<28;i++)step(.01);
        display();
        return [p.x,p.z,p.y,floor?.hubRoom,mode,sinking];
      },[x,z]);
      if(id && process.env.SHOTS)await page.screenshot({path:"/tmp/"+id+webgl+".jpg"});
      assert(Math.hypot(x-state[0],z-state[1])<.6 && !state[5] && state[4]==="play",
        JSON.stringify({target:[x,z],state}));
    };
    const path=[[-7.75,.41,"bar"],[-8.35,2.48],[-12.6,2.48,"gate"],[-18.5,2.48,"top"]];
    for(let i=0;i<=12;i++)path.push([-22+3.5*Math.cos(Math.PI*i/12),3.3+3.5*Math.sin(Math.PI*i/12),i===6?"arc":null]);
    path.push([-25.5,.4,"hall"],[-25.5,-4.7,"desk"]);
    for(const entry of path)await walk(...entry);
    assert(await page.evaluate(()=>archiveRoom.near()));
    if(webgl)await page.keyboard.press("l");else await page.tap("#heavy");
    if(process.env.SHOTS)await page.screenshot({path:"/tmp/index"+webgl+".jpg"});
    assert.equal(await page.locator("#folioIndex button:disabled").count(),24);
    await page.tap("#folioIndex button:enabled");
    assert.match(await page.innerText("#folioText"),/lantern/);
    await page.getByText("All pages",{exact:true}).tap();
    assert.equal(await page.locator("#folioIndex small").count(),0);
    await page.getByText("Leave desk",{exact:true}).tap();
    for(const [x,z] of path.reverse())await walk(x,z);
    await walk(-2.4,.48);
    await walk(0,0);
    assert.deepEqual(errors,[]);
    console.log(webgl?"WebGL":"Canvas","walk to desk, index, return to Tavern passed");
  }finally{await browser.close()}
}
(async()=>{await check(false);await check(true)})().catch(err=>{console.error(err);process.exitCode=1});
