// Physical inputs feed the same actions as touch. Keep held states separate:
// releasing a gamepad button must never cancel a key on the keyboard.
function createControls(){
  const rows=[
    ["Forward","KeyW","ArrowUp"],["Back","KeyS","ArrowDown"],
    ["Left","KeyA","ArrowLeft"],["Right","KeyD","ArrowRight"],
    ["Jump","Space"],["Slash","KeyJ","KeyX"],["Heavy / use","KeyL","KeyC"],
    ["Dash","ShiftLeft","KeyK","ShiftRight"],["Read page","KeyF"],["Pause","Escape"]
  ];
  const actions=["jump","hit","heavy","dash","read","pause"];
  const defaults=rows.flatMap(r=>r.slice(1)),buttons=[0,2,3,1,4,9];
  const names=["A / ✕","B / ○","X / □","Y / △","LB / L1","RB / R1","LT / L2","RT / R2","View / Share","Start / Options","L3","R3"];
  const store="cask-controls-v1";
  let keyboard=defaults.slice(),bindings=buttons.slice(),dead=18,volatile=false;
  const validKey=k=>/^(Key[A-Z]|Digit\d|Numpad(\d|Add|Subtract|Multiply|Divide|Decimal|Enter)|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space|Enter|Backspace|Bracket(Left|Right)|Minus|Equal|Comma|Period|Slash|Semicolon|Quote|Backslash|Backquote)$/.test(k);
  try{
    const v=JSON.parse(localStorage.getItem(store));
    if(v && Array.isArray(v.keyboard) && v.keyboard.length===defaults.length &&
       new Set(v.keyboard).size===defaults.length && v.keyboard.every((k,i)=>i===defaults.length-1?k==="Escape":validKey(k)))keyboard=v.keyboard;
    if(v && Array.isArray(v.bindings) && v.bindings.length===buttons.length &&
       new Set(v.bindings).size===buttons.length && v.bindings.every(n=>Number.isInteger(n)&&n>=0&&n<32&&(n<12||n>16)))bindings=v.bindings;
    if(Number.isInteger(v?.dead)&&v.dead>=5&&v.dead<=45)dead=v.dead;
  }catch{}
  const dialog=$("bindings"),list=$("bindList"),status=$("padStatus"),hint=$("bindHint");
  const input={x:0,z:0,hit:false,jump:false,poll,key,label:actionLabel,code:k=>defaults[keyboard.indexOf(k)]};
  let device=null,previous=[],capture=null,padTab=true,dir=0,next=0,peek=false,blocked=false;
  const label=k=>k.replace(/^Key|^Digit/,"").replace(/^Arrow/,"").replace(/^Shift(Left|Right)$/,(_,s)=>s[0]+" Shift");
  const mapped=k=>label(keyboard[defaults.indexOf(k)]);
  const button=n=>device && device.mapping!=="standard"?"Button "+n:names[n]||"Button "+n;
  function actionLabel(action){
    const i=actions.indexOf(action);
    return device?button(bindings[i]):mapped(rows[i+4][1]);
  }
  function guide(){
    if(device)$("guide").innerHTML="Left stick · Move &nbsp; Right stick · Look<br>"+bindings.map((b,i)=>button(b)+" · "+["Jump","Slash","Heavy","Dash","Read","Pause"][i]).join(" &nbsp; ");
    else if(!touch)$("guide").innerHTML=["KeyW","KeyA","KeyS","KeyD"].map(mapped).join(" ")+" · Move &nbsp; "+mapped("Space")+" · Double jump<br>"+mapped("KeyJ")+" · Slash &nbsp; "+mapped("KeyL")+" · Heavy / plunge &nbsp; "+mapped("ShiftLeft")+" · Dash &nbsp; Esc · Pause";
  }
  function save(){
    try{localStorage.setItem(store,JSON.stringify({keyboard,bindings,dead}))}catch{volatile=true}
    guide();
  }
  function describe(){
    hint.textContent=capture ? (padTab?"Press a button on your pad.":"Press a letter, number, arrow or action key.")+"  Esc cancels." :
      (volatile?"Session only. ":"")+"Select a binding to change it. Shared inputs swap places.";
  }
  function draw(){
    $("bindPad").setAttribute("aria-pressed",padTab);
    $("bindKeys").setAttribute("aria-pressed",!padTab);
    $("padOptions").hidden=!padTab;
    $("drift").value=dead;
    $("driftValue").textContent=dead+"%";
    list.replaceChildren();
    for(const [i,[name,...codes]] of rows.entries()){
      if(padTab && i<4)continue;
      const line=document.createElement("div"),title=document.createElement("span");
      title.textContent=name;line.append(title);
      for(const code of padTab?[codes[0]]:codes){
        const index=padTab?i-4:defaults.indexOf(code);
        const b=document.createElement("button");
        b.textContent=padTab?button(bindings[index]):label(keyboard[index]);
        b.disabled=!padTab && code==="Escape";
        b.setAttribute("aria-label",name+" · "+b.textContent);
        b.onclick=()=>{
          if(capture?.node===b){cancel();return}
          cancel();capture={node:b,index};b.textContent="…";b.classList.add("waiting");describe();
        };
        line.append(b);
      }
      list.append(line);
    }
    describe();
  }
  function cancel(){
    if(!capture)return;
    const {node,index}=capture;
    node.classList.remove("waiting");
    node.textContent=padTab?button(bindings[index]):label(keyboard[index]);
    capture=null;describe();
  }
  function bind(value){
    const map=padTab?bindings:keyboard,{node,index}=capture,other=map.indexOf(value);
    const pos=[...list.querySelectorAll("button")].indexOf(node);
    if(other>=0)map[other]=map[index];
    map[index]=value;capture=null;save();draw();
    list.querySelectorAll("button")[pos].focus();
  }
  function tab(pad){cancel();padTab=pad;draw()}
  $("bindPad").onclick=()=>tab(true);
  $("bindKeys").onclick=()=>tab(false);
  $("bindReset").onclick=()=>{
    cancel();
    if(padTab){bindings=buttons.slice();dead=18}else keyboard=defaults.slice();
    save();draw();
  };
  $("drift").oninput=e=>{
    dead=Number(e.target.value);$("driftValue").textContent=dead+"%";save();
  };
  $("openControls").onclick=()=>{tab(true);dialog.showModal();$("bindPad").focus()};
  $("bindDone").onclick=()=>{cancel();dialog.close()};
  dialog.oncancel=e=>{if(capture){e.preventDefault();cancel()}};
  dialog.onclose=()=>{cancel();blocked=true};
  if(typeof document.querySelector==="function"){
    guide();
    status.textContent=navigator.getGamepads?"Connect a pad and press any button.":"Gamepad unavailable in this browser.";
  }
  function key(e){
    if(dialog.open){
      if(capture && e.code!=="Tab"){
        e.preventDefault();
        if(e.code==="Escape")cancel();
        else if(!padTab && !e.repeat && validKey(e.code))bind(e.code);
        else if(!padTab && !e.repeat)hint.textContent="That key is reserved. Try another, or Esc to cancel.";
      }
      return null;
    }
    if(mode!=="play")return e.code;
    const code=defaults[keyboard.indexOf(e.code)];
    if(code)e.preventDefault();
    return code;
  }
  function release(){
    input.x=input.z=0;input.hit=input.jump=false;
    if(peek && view.id==null)view.peekX=view.peekZ=0;
    peek=false;
  }
  function connected(pad){
    if(device){
      release();cancel();
      if(mode==="play" || mode==="opening")pauseIfPlaying();
    }
    device=pad;previous=[];blocked=true;dir=0;
    $("openControls").classList.toggle("paired",!!pad);
    status.textContent=pad?"Connected · "+pad.id:"Connect a pad and press any button.";
    guide();
    if(dialog.open){cancel();draw();$("bindPad").focus()}
  }
  function navigate(edge,direction){
    if(mode==="awakening"){if(edge(0))acceptBlade();return}
    if(mode==="opening"){
      if(!$("portraits").hidden){
        if(edge(1))prologue.finish();
        else if(direction)$(direction>0?"castNext":"castPrev").click();
        else if(edge(0))$("castZoom").click();
      }else if(edge(9))$("wallPause").click();
      else if(edge(0)||edge(1))prologue.finish();
      return;
    }
    const modal=document.querySelector("dialog[open]");
    if(edge(1)||edge(9)){
      if(modal===dialog)$("bindDone").click();
      else if(modal===$("folio"))modal.oncancel({preventDefault(){}});
      else if(modal)modal.close();
      else if(mode==="pause" || edge(9))$("go").click();
      return;
    }
    if(!direction&&!edge(0))return;
    const items=[...(modal||$("veil")).querySelectorAll("button:enabled,input")].filter(b=>b.getClientRects().length);
    if(!items.length)return;
    let at=items.indexOf(document.activeElement);
    if(at<0)at=Math.max(0,items.indexOf($("go")));
    if(direction){
      const target=items[at];
      if(target===$("drift") && Math.abs(dir)===2){
        direction>0?target.stepUp():target.stepDown();target.oninput({target});return;
      }
      const b=items[(at+direction+items.length)%items.length];
      b.focus();b.scrollIntoView({block:"nearest"});
    }else items[at].click();
  }
  let unavailable=false;
  function poll(now){
    if(!navigator.getGamepads || unavailable)return;
    let pads;
    try{pads=navigator.getGamepads()}catch{connected(null);unavailable=true;status.textContent="Gamepad access blocked by browser.";return}
    const pad=pads[device?.index]||Array.prototype.find.call(pads,Boolean)||null;
    if(pad?.id!==device?.id || pad?.index!==device?.index)connected(pad);
    if(!pad)return;
    const down=pad.buttons.map(b=>b.pressed||b.value>.55),old=previous;
    previous=down;
    const edge=i=>down[i]&&!old[i];
    const [x=0,y=0,rx=0,ry=0]=pad.axes;
    if(document.hidden||!document.hasFocus()){blocked=true;release();return}
    if(blocked){
      blocked=down.some(Boolean);
      release();return;
    }
    if(capture && dialog.open && !padTab && edge(1)){cancel();return}
    if(capture && dialog.open && padTab){
      const n=down.findIndex((v,i)=>edge(i));
      if(n>=0 && n<32 && (n<12||n>16))bind(n);
      else if(n>=0)hint.textContent="D-pad and system buttons are reserved. Press another button.";
      return;
    }
    if(mode!=="play"){
      release();
      const d=down[12]||y<-.55?-1:down[13]||y>.55?1:down[14]||x<-.55?-2:down[15]||x>.55?2:0;
      const move=d && (d!==dir || now>=next);
      if(move)next=now+(d!==dir?380:145);
      dir=d;navigate(edge,move?Math.sign(d):0);return;
    }
    dir=0;
    const len=Math.hypot(x,y),threshold=dead/100;
    input.x=down[14]?-1:down[15]?1:len>threshold?x/len:0;
    input.z=down[12]?-1:down[13]?1:len>threshold?y/len:0;
    if(view.id==null){
      if(peek||Math.hypot(rx,ry)>threshold){
        peek=Math.hypot(rx,ry)>threshold;
        view.peekX=peek?rx*2.16:0;view.peekZ=peek?ry*(ry<0?1.47:3):0;
      }
    }
    if(edge(bindings[5])){release();menu("pause");return}
    if(edge(bindings[4])&&folios.quickRead()){release();return}
    input.hit=!!down[bindings[1]];input.jump=!!down[bindings[0]];
    for(let i=0;i<4;i++)if(edge(bindings[i]))action(actions[i]);
  }
  return input;
}
