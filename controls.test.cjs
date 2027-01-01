const { chromium }=require("playwright"),assert=require("node:assert/strict");
async function run(webgl){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:[webgl?"--enable-unsafe-swiftshader":"--disable-webgl"]});
  try{
    const page=await browser.newPage({viewport:{width:900,height:640}});
    const errors=[];
    page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
    page.setDefaultTimeout(30000);
    await page.addInitScript(()=>{
      window.requestAnimationFrame=()=>{};
      window.pads=[];
      navigator.getGamepads=()=>window.pads;
      window.connect=()=>pads[0]={id:"Test controller",mapping:"standard",index:0,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
      window.tick=(...pressed)=>{
        if(pads[0])pads[0].buttons.forEach((b,i)=>b.pressed=pressed.includes(i));
        frame(last+17);
      };
    });
    const check=fn=>page.evaluate(fn).then(x=>assert(x,String(fn)));
    await page.goto(process.argv[2]||"http://localhost:8000/");
    await page.evaluate(()=>tick());
    await check(()=>{connect();tick();tick(12);tick();tick(0);tick();return $("bindings").open});
    await page.evaluate(()=>{pads.length=0;tick()});
    await check(()=>$("padStatus").textContent.includes("Connect a pad"));
    await page.evaluate(()=>{connect();tick(0);tick()});
    await check(()=>$("bindings").open && $("padStatus").textContent.includes("Test controller"));
    if(process.env.SHOTS)await page.screenshot({path:"/tmp/controller.png"});
    await page.click("#bindList button");
    await page.evaluate(()=>{tick(1);tick()});
    await check(()=>$("bindList").querySelector("button").textContent.startsWith("B"));
    await page.click("#bindKeys");
    await page.click('[aria-label="Forward · W"]');
    await page.keyboard.press("i");
    await page.click('[aria-label="Jump · Space"]');
    await page.keyboard.press("j");
    await page.click("#bindDone");
    await page.reload();
    await page.evaluate(()=>{connect();tick();tick(0);tick()});
    await page.evaluate(()=>{for(let i=0;i<2 && mode==="opening";i++){tick(0);tick()}});
    await check(()=>mode==="play"&&!pcInput.jump);
    await page.keyboard.down("i");await check(()=>movementIntent().z===-1);await page.keyboard.up("i");
    await page.keyboard.down("w");await check(()=>movementIntent().z===0);await page.keyboard.up("w");
    await page.keyboard.down("j");await check(()=>keys.has("Space") && buffer>0);await page.keyboard.up("j");
    await check(()=>{pads[0].axes=[.08,0,0,0];tick();return !keys.size && movementIntent().x===0});
    await check(()=>{pads[0].axes=[.8,-.6,.6,0];tick(1);return movementIntent().x>.7&&view.peekX>1&&pcInput.jump&&jumps===2});
    await check(()=>{pads[0].axes.fill(0);tick();tick(15,0);return dash>0&&dx>0&&!pcInput.jump&&!view.peekX});
    await check(()=>{tick(2);return pcInput.hit});
    await check(()=>{tick(9);return mode==="pause"&&!pcInput.hit});
    await check(()=>{tick();tick(9);tick();return mode==="play"});
    await check(()=>{tick(2);pads.length=0;tick();return mode==="pause"&&!pcInput.hit&&!pcInput.x});
    await page.click("#openControls");await page.click("#bindReset");
    await page.click("#bindKeys");await page.click("#bindReset");await page.click("#bindDone");
    await page.keyboard.press("Escape");
    await check(()=>{connect();tick();tick(0);return mode==="play"&&pcInput.jump});
    await page.keyboard.down("w");await check(()=>movementIntent().z===-1);
    assert.deepEqual(errors,[]);
    console.log(webgl?"WebGL":"Canvas","pad, swaps, reload, keyboard, dash, jumps, pause, disconnect and defaults passed");
  }finally{await browser.close()}
}
run(false).then(()=>run(true)).catch(e=>{console.error(e);process.exitCode=1});
