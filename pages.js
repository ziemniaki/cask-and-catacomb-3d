"use strict";

// Stable IDs survive changes to the route, titles and ordering of the collection.
const folios = (() => {
  const sheets = [
    {id:"dust", level:0, x:-1.85, y:0, z:1.55, kind:"order",
      author:"Correspondence of the Order", title:"Before you sweep",
      text:`Brother,

Leave the dust by the breach until I’ve taken a rubbing. There are two sets of little paw prints in the lime. One goes straight to the wall. The other goes round and round the lantern.

I thought the smaller one had a bad foot. Looking again this morning I see it was only that he kept stepping in the larger one’s tracks.

You may take the lantern. Leave it burning.

Seam`},
    {id:"thimble", level:1, x:3.85, y:0, z:-6.15, kind:"letter",
      author:"Anonymous fragments", title:"The thimble",
      text:`Dear Father,

The men below have found Mother’s hand. They let me see it through the grille and I knew it by the brass thimble.

I asked if I might have the thimble back.

They said I should ask Mother.

I said I had been standing there since Thursday doing precisely that.

Please bring a stool.`},
    {id:"bird", level:2, x:-4.4, y:0, z:-6.4, kind:"diary",
      author:"Morrow’s diaries", title:"A small improvement",
      text:`I took the bird apart after supper. He was terribly distressed. He thought it had died.

I showed him the little wheel that governs the length of the silence between the call and the answer.

“Can you make it hesitate?” he asked.

I filed a little off one tooth. Now, once in every twelve turns, it seems to give the matter serious thought.

He has been sitting beside it all evening, waiting for the twelfth.`},
    {id:"queue", level:3, x:4.45, y:0, z:-6.15, kind:"register",
      author:"The Royal Register", title:"A place in the queue",
      text:`A petitioner who dies while waiting to have his name struck from the Register shall retain his place in the queue.

On his return he must identify the person immediately in front of him and the person immediately behind.

Where all three have died, the clerk shall accept a drawing of the back of the first gentleman’s head.

By order of Dame Vesper`},
    {id:"table",level:0,x:2.55,y:0,z:1.55,kind:"diary",
      author:"Morrow’s diaries",title:"The short leg",
      text:`We cut a little off the long leg. Then the other three were too long.

By midnight we had a very good table for sitting on the floor.

He put our last gold piece under the short leg and filled two cups to the brim. Neither spilled a drop.

Tomorrow we have to steal something. I won’t let him spend the leg.`},
    {id:"lime",level:1,x:-3.85,y:0,z:-6.15,kind:"letter",
      author:"Anonymous fragments",title:"The mason’s daughter",
      text:`My father came home with a brick in his coat.

The man with the axe had counted them twice. He made Father take one out again and leave a hole at the height of a man’s eyes.

I asked what the hole was for.

“So the gentleman could say good night.”`},
    {id:"cups",level:2,x:4.4,y:0,z:-6.4,kind:"order",
      author:"Correspondence of the Order",title:"A second place",
      text:`Brother Flint,

Set two places for him again tonight. When I took the other cup away yesterday he went down to the kitchen and washed one himself.

He has asked me to tell him what to say to his wife when we bring her back.

I said he might begin by telling her where he has been.

Seam`},
    {id:"apron",level:1,x:-4.4,y:0,z:-10.6,kind:"letter",
      author:"Anonymous fragments",title:"In the pocket of an apron",
      text:`Mam,

They pay us for whole men. On Friday I had six left hands over and a gentleman without a right.

I put him together as best I could. He sat up, took the pencil from me and signed for his wages with both hands at once.

They paid him twice. I got my copper.

I am sending you half.`},
    {id:"rent",level:1,x:4.4,y:0,z:-10.6,kind:"letter",
      author:"Anonymous fragments",title:"A room above the ovens",
      text:`To whoever comes to collect the rent,

A woman came asking after the room this morning. She knew about the loose board and the little blue cup under it. She even knew what was in the cup.

My grandmother said the last lodger left it there. I got the rent book down for her.

She ran her finger over the name Morrow until the ink came off on her glove.`},
    {id:"filings",level:2,x:-4.4,y:0,z:-10.6,kind:"diary",
      author:"Morrow’s diaries",title:"A tooth too short",
      text:`I found a brass shaving on his pillow this morning.

He had tried to make another bird while I slept. He’d copied the short tooth exactly, even the little nick where the file slipped.

He could not get it to sing.

I put the spring in for him before he woke. At breakfast he spent a very long time explaining to me how he’d done it.`},
    {id:"manifest",level:2,x:4.4,y:0,z:-10.6,kind:"register",
      author:"Smuggling records",title:"One occupied coffin",
      text:`Entered as Orrel, cooper. Delivered as Linn, widow of the same.

The body is sound. Both permits for rebirth bear the same print. Tell the man who cuts our seals to use another finger.

The wife wants her husband’s memories removed before she takes delivery. She says she has heard most of them.`},
    {id:"wares",level:2,x:8.42,y:0,z:-10.57,kind:"letter",
      author:"Smuggling records",title:"Sold by the evening",
      text:`Half a summer on the quay, rain included. Four crowns.

The first time a particular woman laughed at your joke. Six crowns. We have three copies left.

One ordinary supper for two, at a table so low you must sit on the floor.

Withdrawn. The seller came back for it.`},
    {id:"dentition",level:3,x:-4.4,y:0,z:-6.2,kind:"register",
      author:"The Royal Register",title:"On the issue of bodies",
      text:`A soul returning to the King’s service shall be entered under its first name. Allow a fresh line for each body.

Carry forward debts, sentences and length of service.

Teeth are issued by the set. Under no circumstances may a petitioner pick out the ones she remembers.`},
    {id:"relative",level:3,x:0,y:0,z:-15,kind:"letter",
      author:"Petitions",title:"Application for the return of a relative",
      text:`Relationship to the deceased? My little brother.

How will you recognise him? Put a bowl of soup in front of us. He will blow on mine before he touches his.

Will you accept him at any age?

I have crossed out my first answer. Yes. Even if I have to be the little one.`},
    {id:"margins",level:3,x:-13.2,y:2.44,z:-15,kind:"order",
      author:"Dame Vesper",title:"For the night clerk",
      text:`Do not let the locksmith near the little door in the press.

Yes, I know the locksmith is dead.

If a tall woman with a burn on her cheek asks to use the privy, go with her. Count the keys when she leaves.`},
    {id:"thumb",level:3,x:13.2,y:2.44,z:-19.4,kind:"diary",
      author:"Morrow’s diaries",title:"The wrong thumb",
      text:`317. Locksmith. Left thumb lost in a spring lock.

428. Bell founder. Left thumb sound. Could still feel the spring close on it whenever the big bell rang.

562. Ferryman. Two fine hands. Kept the left one in my pocket.

I folded the slip twice and put it back in the lining of my coat. He likes to hold that hand.`},
    {id:"sternum",level:4,x:-6,y:0,depth:5,kind:"letter",
      author:"Physicians’ notes",title:"Plate IV · The hinge",
      text:`Open the chest along the dotted line. The brass hooks go on the patient’s left. Leave room for the heart to swell.

We tried sewing them shut before the transfer.

One woke up in the night and undid all thirty stitches with his teeth. His hands were still on my table.`},
    {id:"supper",level:4,x:-4,y:0,depth:47,kind:"diary",
      author:"Morrow’s diaries",title:"The common vintage",
      text:`They gave me a spoonful to see what the cask had kept.

I was five. My father was peeling an apple in one long strip. When he reached the bottom I opened my mouth for the peel.

The physician asked for his name.

I asked for another spoonful.`},
    {id:"echo",level:4,x:7,y:3.5,depth:36.4,kind:"order",
      author:"The Order’s letters",title:"To the brother on the rafters",
      text:`A voice below may call to you in distress. Ask it a question you have never asked the dead.

I asked my sister what she thought of my new boots.

She answered with the last thing I said at her bedside. I heard my own cough at the end of it.`},
    {id:"commission",level:4,x:4,y:0,depth:59,kind:"register",
      author:"The Royal Register",title:"Account for a private vintage",
      text:`Common stock, by the tun. Charge to the receiving ward.

Private stock, by the name. Charge to the Crown. A second warrant for the same soul must accompany the first.

The headsman has submitted six warrants and a bill for six funerals. Pay him for the work. Ask him where he has put the mourners.`},
    {id:"valuation",level:5,hall:0,landing:"entry",x:-4.6,kind:"register",
      author:"The Dowager’s accounts",title:"A body, fitted",
      text:`One adult body, sound at the joints. Twelve crowns.

Hands trained to the needle. Four crowns extra.

I have declined the hands. My own maid has spent thirty years learning how I like my hair pinned. Put the four crowns towards bringing her back.`},
    {id:"auction",level:5,hall:0,landing:"bank",x:4.6,kind:"letter",
      author:"Anonymous fragments",title:"Lot nineteen",
      text:`They sold the next three lives of a boy who was asleep on his father’s knee.

The father bid for the first one. When the bidding passed eight crowns he put his hand down very slowly, so as not to wake him.

I bought the third. I had come for a horse.`},
    {id:"arrears",level:5,hall:1,landing:"entry",x:4.6,kind:"register",
      author:"The Royal Register",title:"Notice of inheritance",
      text:`Your grandfather’s debt has passed to you.

We have considered your objection that your grandfather has returned and is presently employed as a bellows boy in the mint.

He has indeed been identified. His wages are already being withheld against the debt of his own grandfather.`},
    {id:"pearls",level:5,hall:1,landing:"bank",x:-4.6,kind:"letter",
      author:"The Dowager’s accounts",title:"Instructions to my jeweller",
      text:`Take the pearls off the tenth before you lower her into the bath. The last solution ate through the silk.

Fit the clasp on the left this time. The new shoulder does not turn.

You may keep the earrings. I can still feel the weight of them.`},
    {id:"bricks",level:5,hall:2,landing:"bank",x:4.6,kind:"register",
      author:"The Dowager’s accounts",title:"A correction in red",
      text:`Sixth day of the Ash Moon. Received the wedding notice. The bride is Morrow. Release one hundred crowns for her death. Send the private vintage to the cellar.

The mason has entered the husband as a second commission.

Strike out that line. He fits behind the same wall.`},
    {id:"commissioned",level:6,post:"start",x:3.3,kind:"letter",
      author:"Ash’s campaign journal",title:"Sitting for the painter",
      text:`He asked what I wanted in the background. I said the men.

He put them on their knees, which made me look taller. I told him to stand them up.

He has painted the ropes out. Now they look like volunteers.`},
    {id:"alias",level:6,post:"foot",x:-3.3,kind:"register",
      author:"The Royal Register",title:"Executions · corrections",
      text:`Morrow, locksmith. Warrant served. Fee paid to Ash.

Morrow, bell founder. Warrant served. Fee withheld as a duplicate.

The general has sent us two sets of teeth in separate envelopes. Release the second fee.`},
    {id:"hinge",level:6,post:"high",x:-2.7,kind:"letter",
      author:"Ash’s campaign journal",title:"On the scaffold",
      text:`She asked me to hold the little pot while she worked on the hinge.

There was a queue on the stairs. I could hear the next man laughing.

I should have hurried her. Instead I moved a little to the left so she could see what she was doing.`},
    {id:"vacancy",level:6,post:"lip",x:2.8,kind:"order",
      author:"The Order’s letters",title:"A report from the cellar",
      text:`We found one pin on the floor, just under the husband’s wrist. The end was bright where something had scraped along it.

Brother Seam says it was loose enough to pull out by hand.

I asked him whether it had been loose before we took the wall down. He put it in his pocket.`},
    {id:"muster",level:6,post:"under",x:-2.6,kind:"letter",
      author:"Ash’s campaign journal",title:"The last man in the file",
      text:`The King raised a finger. The whole company knelt except the last man.

I thought, at last, one of them has refused.

A nail through his boot had caught between two boards. I had it out with the point of my sword. Down he went.`}
  ];
  const found = new Set(), read = new Set();
  const key = id => "cask-folio-v1-" + id;
  let volatile = false;
  for (const {id} of sheets) {
    try {
      const state = localStorage.getItem(key(id));
      if (state === "read" || state === "kept") found.add(id);
      if (state === "read") read.add(id);
    } catch { volatile = true; }
  }
  function save(id, opened = false) {
    found.add(id);
    if (opened) read.add(id);
    try { localStorage.setItem(key(id), read.has(id) ? "read" : "kept"); }
    catch { volatile = true; }
  }

  // A hinged triptych of paper. All pieces use the game's shared low-poly
  // geometry and palette so the software renderer sees the same silhouette.
  function model(s) {
    const root = group(world,s.x,s.y+1.06,s.z);
    const royal = s.kind==="register", diary = s.kind==="diary", order = s.kind==="order";
    const paper = royal ? 0x432431 : order ? 0xf3deb4 : diary ? 0xffca83 : 0xe9bb91;
    const mark = royal ? 0xffcd6b : diary ? 0x932126 : 0x4e3431;
    const edge = order ? 0x89e2cc : diary ? 0xff8261 : 0xffce68;
    const leaf = group(root), tips = [];
    root.name = "Loose page · "+s.title;
    box(leaf,paper,0,0,0,.68,.62,.034,false);
    for(const side of [-1,1]){
      const flap = group(leaf,0,side*.305,0);
      tips.push(flap);
      box(flap,paper,0,side*.087,0,.68,.18,.034,false);
      if(royal || order)box(flap,mark,0,side*.09,.022,.59,.024,.014,false);
      if(royal)box(flap,0xe29d43,0,side*.176,0,.76,.045,.066,false);
      if(diary)box(flap,mark,-.25,side*.09,.02,.025,.18,.02,false);
    }
    if(diary)box(leaf,mark,-.25,0,.02,.025,.62,.02,false);
    for(let i=0;i<5;i++)
      box(leaf,mark,-.025,.22-i*.086,.023,[.35,.43,.29,.44,.21][i],.027,.013,false);
    if(royal || diary) {
      box(leaf,0x972233,.18,-.34,.04,.082,.39,.032,false);
      mesh(leaf,gem,0xde3724,.18,-.23,.078,.18,.19,.09,false);
    }
    if(order)for(let i=0;i<6;i++)box(leaf,mark,-.283,.266-i*.102,.019,.082,.021,.015,false);
    const motes = [0,1,2,3].map(()=>mesh(root,gem,edge,0,0,0,.052,.095,.052,false));
    return {s,root,animate(t){
      root.position.y=s.y+1.07+.097*sin(t*2.7);
      leaf.rotation.y=.48*sin(t*1.52);
      leaf.rotation.x=-.41+.12*sin(t*2.2);
      leaf.rotation.z=.14*sin(t*1.8);
      const fold=Math.pow(max(0,sin(.91*t)),14);
      tips[0].rotation.x=-.19+.23*sin(5*t)-fold;
      tips[1].rotation.x=.34+.19*sin(6*t)+fold;
      motes.forEach((m,i)=>{
        const a=t*1.9+i*pi/2;
        m.position.set(.49*sin(a),.54*sin(a*2+i),.29*cos(a));
      });
    }};
  }
  function dress(n) {
    world.userData.folios=sheets.filter(s=>s.level===n && !found.has(s.id)).map(s=>{
      if(s.post){
        const q=world.userData.gallery[s.post];
        return model({...s,x:q.x+s.x,z:q.z,y:q.y});
      }
      if(s.hall!==undefined){
        const q=world.userData.foundry.halls[s.hall][s.landing];
        return model({...s,z:q.z,y:q.y});
      }
      return model(s.depth===undefined?s:{...s,z:world.userData.rotEdge-s.depth});
    });
  }
  function step() {
    const items = world.userData.folios;
    if(!items?.length || mode!=="play" || sinking || bonusPortal || health<=0)return;
    for(const item of items) {
      const {s,root}=item;
      item.animate(time);
      if(abs(p.y-s.y)>.99 || gap(s)>.97)continue;
      world.remove(root);
      items.splice(items.indexOf(item),1);
      save(s.id);
      tone(880,317,.115,"triangle",.047);
      tone(235,1320,.18,"sine",.038);
      if(level && !labSession) {
        say((volatile?"Session only · ":"Page kept · ")+s.title+" · Pause to read");
      } else {
        menu("pause");
        $("veil").hidden=true;
        open(s);
      }
      break;
    }
  }

  let returnToPlay=false;
  function show(kicker,title,body,buttons){
    const reader=$("folio");
    $("folioSource").textContent=kicker;
    $("folioTitle").textContent=title;
    $("folioText").textContent=body;
    $("folioWarning").hidden=!volatile;
    const actions=$("folioActions");
    // A touch on READ can release over Leave desk when the index fills the screen.
    // Only accept pointer clicks that began on this set of buttons.
    let pressed=null;
    actions.onpointerdown=e=>{pressed=e.target;};
    actions.replaceChildren();
    for(const [label,action] of buttons){
      const button=document.createElement("button");
      button.textContent=label;
      button.onclick=e=>{if(!e.detail || pressed===button)action();};
      actions.appendChild(button);
    }
    if(!reader.open)reader.showModal();
    actions.firstChild.focus({preventScroll:true});
    reader.scrollTop=0;
  }
  function close(){
    $("folio").close();
    if(returnToPlay){
      returnToPlay=false;
      if(document.hidden || !document.hasFocus())$("veil").hidden=false;
      else start();
    }
  }
  // Ink stamps from the four collections. Reuse them on the index and leaf.
  const stamps={
    order:"M5 31Q16 3 27 31L22 29Q16 25 10 29ZM10 26Q16 14 22 26Q16 32 10 26M16 3V9M10 6L12 10M22 6L20 10",
    letter:"M3 9H29V26H3ZM3 10L16 21L29 10M3 26L12 18M29 26L20 18M13 18A3 3 0 1 0 19 18A3 3 0 1 0 13 18",
    diary:"M3 24L10 15Q12 10 19 12Q22 4 26 10L31 12L26 14Q23 27 11 22ZM6 22L17 16L13 21M15 24V28M20 23V28M11 28H24M23 10V12",
    register:"M4 10L12 15L16 6L20 15L28 10L25 22H7ZM7 26H25M11 18V20M16 17V20M21 18V20"
  };
  function stamp(kind){
    const ns="http://www.w3.org/2000/svg";
    const icon=document.createElementNS(ns,"svg"), line=document.createElementNS(ns,"path");
    icon.setAttribute("viewBox","0 0 32 32");
    icon.setAttribute("aria-hidden","true");
    line.setAttribute("d",stamps[kind] || stamps.letter);
    icon.appendChild(line);
    return icon;
  }
  let browsing=false;
  function view(s){
    save(s.id,true);
    menuButton(true);
    show(s.author+" · "+number(s),s.title,s.text,
      browsing?[["All pages",list]]:[["Continue",close]]);
    $("folioTitle").prepend(stamp(s.kind));
  }
  function number(s){
    return "Leaf "+String(sheets.findIndex(item=>item.id===s.id)+1).padStart(2,"0");
  }
  function list(){
    browsing=true;
    const unread=found.size-read.size;
    show("Library of the Unreturned","Recovered pages",
      found.size+" / "+sheets.length+" collected  ·  "+unread+" unread",
      [[returnToPlay?"Leave desk":"Back to pause",close]]);
    const index=document.createElement("div");
    index.id="folioIndex";
    for(const author of new Set(sheets.map(s=>s.author))){
      const heading=document.createElement("h3");
      heading.textContent=author;
      index.appendChild(heading);
      for(const s of sheets.filter(s=>s.author===author)){
        const button=document.createElement("button"), known=found.has(s.id);
        button.disabled=!known;
        button.append(stamp(s.kind),number(s)+"  ·  "+(known?s.title:"Missing — "+names[s.level]));
        if(known && !read.has(s.id)){
          const flag=document.createElement("small");
          flag.textContent="Unread";button.appendChild(flag);
        }
        button.onclick=()=>view(s);
        index.appendChild(button);
      }
    }
    $("folioText").appendChild(index);
    index.querySelector("button:enabled")?.focus({preventScroll:true});
  }
  function atDesk(){
    menu("pause");
    $("veil").hidden=true;
    returnToPlay=true;
    list();
  }
  function open(s){
    browsing=false;
    returnToPlay=true;
    show("Page found · "+s.author,s.title,s.text.split("\n").find(line=>line.length>12),
      [["Read now",()=>view(s)],["Keep for later",close]]);
  }
  function menuButton(paused) {
    const b=$("folioShelf");
    b.hidden=!paused;
    b.textContent="Pages · "+found.size+"/"+sheets.length+(found.size>read.size?" ✦":"");
    b.onclick=list;
    $("folio").oncancel=e=>{e.preventDefault();close();};
  }
  return {dress,step,menuButton,atDesk,sheets,has:id=>found.has(id)};
})();
