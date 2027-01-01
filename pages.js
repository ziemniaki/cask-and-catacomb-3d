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

A nail through his boot had caught between two boards. I had it out with the point of my sword. Down he went.`},
    {id:"masonry",level:7,refuge:0,x:2.55,kind:"letter",
      author:"Anonymous fragments",title:"The mason’s plumb line",
      text:`The red root came through six courses of stone while we slept.

The master told us to build round it. He said the root had been there first.

This morning I found a wet green leaf folded inside my boot. There is snow on every step up here.`},
    {id:"escapement",level:7,refuge:6,x:-1.64,kind:"diary",
      author:"Morrow’s diaries",title:"One tooth filed short",
      text:`At first I let the wheel spin freely. The man woke up knowing every word of a lullaby and none of the people who had sung it to him.

I filed one tooth short. In the pause between clicks he remembered a kitchen.

Tomorrow I shall try for the woman standing in it.`},
    {id:"eight",level:7,refuge:18,x:-3.1,kind:"order",
      author:"The Order’s letters",title:"Before the brass",
      text:`Under the oldest gear we uncovered eight mouths cut into the same stone.

We took the gear away. The mouths went on breathing.

At dusk the youngest of us pressed his ear to one. He says he heard rain in the leaves and a great voice counting very softly.`},
    {id:"halves",level:7,refuge:27,x:1.75,kind:"register",
      author:"The Royal Register",title:"The first tariff",
      text:`Six crowns received from the second household.

Three to the royal purse. Three to the artificer Morrow.

The first household brought only broth. His Majesty asks that the bowls be returned before anyone mistakes this for an accepted form of payment.`},
    {id:"milk",level:8,x:3,y:0,z:-9,kind:"diary",author:"Morrow’s diaries",title:"Milk teeth",
      text:`I saw my mother buying pears. She had a gap between her teeth where the new one had yet to come in.

I bought her a pear. She ran to her mother and pointed at me.

I remember that woman too.`},
    {id:"cut",level:8,x:-3,y:4.5,z:-52,kind:"register",author:"The Royal Register",title:"A narrow cut",
      text:`The widow asks why her husband has forgotten her.

The last sight before he drowned was his wife leaning over the rail. The cutter took her with the water.

Remit the fee for the second cut.`},
    {id:"bolts",level:8,x:3,y:12.9,z:-162,kind:"letter",author:"Anonymous fragments",title:"The night the bolts came out",
      text:`There were people at the gate who had waited so long they had forgotten how to ask.

Morrow knocked the pins out with a hammer. We stood aside. Nobody moved.

Then she took the first man by the hand and walked through with him.`},
    {id:"chair",level:8,x:43,y:12,z:-119,kind:"diary",author:"Morrow’s diaries",title:"The chair",
      text:`We voted to burn the chair. I put up both hands.

Tonight I measured the distance from the seat to the pedals.

I shall need a shorter chain.`},
    {id:"consignment",level:9,x:2.4,y:6.18,z:93,kind:"register",author:"The Royal Register",title:"A pair of sevens",
      text:`Tie the same number to the jar and to the toe. Keep the glass upright. Send both to the Engine.

Two sevens came loose in the crossing. One of the men has written to say the hands are right but his wife is a stranger.

I have asked the other seven to write.`},
    {id:"pockets",level:9,x:2.31,y:0,z:-2.1,kind:"diary",author:"Morrow’s diaries",title:"An honest division",
      text:`I found his hand in the merchant’s pocket. He shook mine.

I had picked a room with two doors and counted the steps to the quay, in case Ash came.

By the time the soup arrived I had told him my real name.`},
    {id:"room",level:9,x:.96,y:0,z:-26.6,kind:"letter",author:"Anonymous fragments",title:"To the two upstairs",
      text:`I can hear every stroke of that saw through my ceiling.

If you must have a shorter table, take the little one outside my door. I left it there an hour ago.

And take the chairs. You will see why.`},
    {id:"level",level:9,x:1.55,y:.12,z:-50.53,kind:"diary",author:"Morrow’s diaries",title:"A full cup",
      text:`He fell asleep with his cheek on the table. I lay down opposite him.

For years I had gone to bed hoping to remember more in the morning. Tonight I tried to forget a little, to make room for this.

There is a crescent on his cheek where he slept on the rim of the cup.`},
    {id:"ninegraves",level:10,wing:"landing",x:-3,kind:"letter",author:"Anonymous fragments",title:"A recruit’s first watch",
      text:`Our captain took us out to the nine graves and asked which of them we would open for a hundred crowns.

The new boy said he would open any of them.

He got the post. The rest of us got shovels.`},
    {id:"socket",level:10,wing:"split",x:3,kind:"diary",author:"Morrow’s diaries",title:"Small enough to steal",
      text:`The King grew tired of climbing the stairs to the Engine. Could I give him a little wheel he could turn from his bed?

I made one that fits in his hand.

Now a man can go to sleep in the palace and wake up with a thousand people’s lives caught between his fingers.`},
    {id:"relief",level:10,wing:"gallery",x:6.25,kind:"register",author:"The Royal Register",title:"Blackwatch pay",
      text:`Each knight may reserve one place in the next procession for a member of his household.

Should the Jewel leave its socket, all reservations lapse.

The men have asked to be paid in gold again. Refused.`},
    {id:"wild",level:10,wing:"court",x:-5.2,kind:"letter",author:"Correspondence of the Order",title:"Instructions for the bearer",
      text:`Take the Reliquary straight back to us.

Should you hear anything beneath the stones, keep walking. The roots reach all the way to the King’s Court, and there is a voice there that knows how to call you by name.

Do not answer it.`},
    {id:"finger",level:15,cell:[0,0],kind:"register",author:"The Royal Register",title:"A correction in the margin",
      text:`I recorded the movement of the second finger as a pardon.

The senior clerk turned my book round. From where he sits it is the fourth finger.

I ran all the way to the yard. They had already taken the man down.`},
    {id:"ribs",level:15,cell:[-9,1],kind:"letter",author:"Physicians’ notes",title:"Marrow · The night shift",
      text:`We chalk the date on each new rib before we slide it under the old one. By dawn the old bone comes away in our hands.

The white dust on the west staircase is His Majesty. Please ask the boys to stop making little men of it.`},
    {id:"orchard",level:15,cell:[10,6],kind:"register",author:"The Royal Register",title:"Gall · The orchard",
      text:`Received into His Majesty the entire winter campaign of the Third Army.

Displaced into the green cistern, one afternoon in an orchard.

There is a boy in the water who keeps trying to show us how high he can climb. Nobody here remembers the King as a boy.`},
    {id:"choirroll",level:15,cell:[-9,26],kind:"letter",author:"Anonymous fragments",title:"Heart · The roll call",
      text:`We used to count the mouths. Now we call the names.

Today a woman answered from behind the seventh rib. She gave us her street and the colour of her front door. She asked if her son was still waiting outside.

I went out to look. There is an old man there with a stool.`}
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

  // One shared low-resolution print per binding. Both renderers sample
  // the same fibres, ragged lines of ink and red illuminated initial.
  const prints=new Map();
  let block;
  function illuminated(kind){
    if(!prints.has(kind)){
      block??=new T.PlaneGeometry();
      const n=32,pixels=new Uint8Array(n*n*4),royal=kind==="register";
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        const grain=(x*29+y*53+x*y*7)%27-13;
        const edge=Math.min(x,y,31-x,31-y);
        const initial=x<11 && y>18;
        const rune=initial && (x===4 || x===9 || y===27 || y===20 || x+y===30);
        const gutter=(x===2 || x===29 || y===1 || y===30);
        const stroke=x>3 && x<28-(y%4) && y>3 && y<28 && !initial &&
          (y%4===0 || y%4===1 && grain<2 || y%4===3 && grain>5);
        const rgb=gutter||rune?(royal?[234,154,52]:[137,30,17]):
          stroke?(royal?[247,194,97]:[69,33,19]):
          royal?[86,30,36]:kind==="diary"?[248,184,99]:[241,211,148];
        for(let i=0;i<3;i++)pixels[(y*n+x)*4+i]=Math.max(0,Math.min(255,rgb[i]+grain-(edge?0:39)));
        pixels[(y*n+x)*4+3]=255;
      }
      const map=new T.DataTexture(pixels,n,n);
      map.colorSpace=T.SRGBColorSpace;map.magFilter=map.minFilter=T.NearestFilter;map.needsUpdate=true;
      const mat=new T.MeshBasicMaterial({map});
      mat.userData.pixels=pixels;mat.userData.patina=true;mat.onBeforeCompile=radialFog;
      prints.set(kind,mat);
    }
    const front=new T.Mesh(block,prints.get(kind));
    front.position.z=.021;front.scale.set(.68,.62,1);
    return front;
  }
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
    leaf.add(illuminated(s.kind));
    // Folded ends, two ribbon tails and a faceted sealing-wax rosette.
    for(const side of [-1,1]){
      const flap=tips[side>0?1:0];
      cyl(flap,paper,0,side*.164,.031,.072,.69).rotation.z=pi/2;
      box(leaf,0x851421,.177+.047*side,-.377,.054,.066,.31,.028).rotation.z=side*.19;
    }
    cyl(leaf,0x9b1612,.177,-.264,.081,.192,.055).rotation.x=pi/2;
    mesh(leaf,gem,0xffac43,.177,-.261,.119,.084,.11,.029,false);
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
  let latest=null,until=0;
  function dismiss(){
    latest=null;
    $("quickLeaf").hidden=true;
  }
  function quickRead(){
    if(!latest || mode!=="play" || time>=until || sinking || bonusPortal || health<=0)return false;
    const s=latest;
    menu("pause");
    $("veil").hidden=true;
    returnToPlay=true;
    browsing=false;
    view(s);
    return true;
  }
  function dress(n) {
    dismiss();
    world.userData.folios=sheets.filter(s=>s.level===n && !found.has(s.id)).map(s=>{
      if(s.cell){
        const q=court.tile(...s.cell);
        return model({...s,x:q.x-1.28,y:q.y,z:q.z+.85});
      }
      if(s.wing){
        const q=reliquaryWing[s.wing];
        return model({...s,x:q.x+s.x,y:q.y,z:q.z+(s.wing==="court"?-8.3:1.04)});
      }
      if(s.refuge!==undefined){
        const q=platforms.find(q=>q.needleIndex===s.refuge);
        return model({...s,x:q.x+s.x,z:q.z-.46,y:q.y});
      }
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
    if(latest && time>=until)dismiss();
    const items = world.userData.folios;
    if(!items?.length || mode!=="play" || sinking || bonusPortal || health<=0)return;
    for(const item of items) {
      const {s,root}=item;
      item.animate(time);
      if(abs(p.y-s.y)>.99 || gap(s)>.97)continue;
      world.remove(root);
      items.splice(items.indexOf(item),1);
      save(s.id);
      tone(584,233,.1,"triangle",.024);
      tone(1190,710,.18,"sine",.018);
      latest=s;until=time+4;
      const tab=$("quickLeaf");
      tab.hidden=false;
      tab.textContent=touch?"Read":"Read · "+pcInput.label("read");
      tab.onclick=quickRead;
      break;
    }
  }

  let returnToPlay=false;
  function show(kicker,title,body,buttons){
    const reader=$("folio");
    reader.dataset.view=browsing && !body?"index":"page";
    $("folioSource").textContent=kicker;
    $("folioTitle").textContent=title;
    $("folioText").textContent=body;
    $("folioText").tabIndex=body?0:-1;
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
    $("folioText").scrollTop=0;
  }
  function close(){
    $("folio").close();
    if(!returnToPlay)$("veil").hidden=false;
    if(returnToPlay){
      returnToPlay=false;
      if(document.hidden || !document.hasFocus())$("veil").hidden=false;
      else start();
    }
  }
  // The reader borrows the same atlas cells as the cast and the gallery.
  function portrait(author){
    const face=document.createElement("span");
    face.className="leafPortrait";
    face.setAttribute("aria-hidden","true");
    const [atlas,column,row]=({
      "Morrow’s diaries":["voices",0,0],
      "Ash’s campaign journal":["ash",0,0],
      "The Dowager’s accounts":["dynasty",1,0],
      "The Royal Register":["dynasty",1,1],
      "Physicians’ notes":["regalia",0,0],
      "Anonymous fragments":["keepsakes",0,1],
      "Dame Vesper":["keepsakes",1,1],
      "Petitions":["voices",1,1],
      "Smuggling records":["ash",1,0]
    })[author]||["keepsakes",1,0];
    face.style.backgroundImage="url("+atlas+".webp)";
    face.style.backgroundPosition=column*100+"% "+row*100+"%";
    return face;
  }
  // Low-resolution vellum. Fibre, stains, creases and torn edges are baked
  // once per opening, independently of the resolution of the text.
  function parchment(seed){
    const canvas=document.createElement("canvas"),w=192,h=256;
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext("2d"),im=ctx.createImageData(w,h);
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const scars=Array.from({length:12},(_,i)=>[rand()*w,i%2?rand()*24:h-rand()*24,4+rand()*22]);
    const top=Array.from({length:w},()=>rand()*2);
    for(let y=0;y<h;y++){
      const rag=rand()*1.8;
      for(let x=0;x<w;x++){
        const edge=Math.min(x-rag-1.6*Math.sin(y*.19),w-1-x-rag+Math.cos(y*.25),
          y-top[x]-2*Math.sin(x*.17),h-1-y-top[w-x-1]+Math.sin(.21*x));
        if(edge<1)continue;
        let v=rand()*15-8+4*Math.sin(y*.143+x*.09)+3*Math.sin(x*.4+y*.11);
        v-=94*Math.exp(-edge/5)+26*Math.exp(-edge/23);
        for(const [a,b,r] of scars){
          const d=((a-x)**2+(b-y)**2)/(r*r);
          if(d<1)v-=9+14*d;
        }
        if(Math.abs(y-132-.019*x)<1)v-=13;
        if(Math.abs(x-94+.017*y)<1)v-=8;
        const k=(y*w+x)*4;
        im.data.set([225+v,190+v*1.14,130+v*.93,255],k);
      }
    }
    ctx.putImageData(im,0,0);
    return "url("+canvas.toDataURL()+")";
  }
  let browsing=false,scroll=0;
  function view(s){
    save(s.id,true);
    menuButton(true);
    show(s.author+"   ·   "+number(s),s.title,s.text,
      browsing?[["All pages",list]]:[["Continue",close]]);
    $("folio").style.setProperty("--vellum",parchment(sheets.findIndex(item=>item.id===s.id)+87));
    $("leafCrest").replaceChildren(portrait(s.author));
  }
  function number(s){
    return "Leaf "+String(sheets.findIndex(item=>item.id===s.id)+1).padStart(2,"0");
  }
  function list(){
    browsing=true;
    $("veil").hidden=true;
    const unread=found.size-read.size;
    show(found.size+" / "+sheets.length+" kept"+(unread?"   ·   "+unread+" unread":""),"Library of the Unreturned","",
      [[returnToPlay?"Leave desk":"Back to pause",close]]);
    $("leafCrest").replaceChildren(portrait("Physicians’ notes"));
    const index=document.createElement("div");
    index.id="folioIndex";
    // Show only the player's collection. Preserve discovery order this run.
    if(!found.size)index.textContent="The shelves are empty.";
    for(const id of [...found].reverse()){
      const s=sheets.find(item=>item.id===id);
      const button=document.createElement("button"),label=document.createElement("span");
      label.textContent=s.title;
      const by=document.createElement("em");
      by.textContent=s.author;
      label.appendChild(by);
      button.append(portrait(s.author),label);
      if(!read.has(id)){
        const flag=document.createElement("small");
        flag.textContent="Unread";button.appendChild(flag);
      }
      button.onclick=()=>{scroll=$("folioText").scrollTop;view(s)};
      index.appendChild(button);
    }
    $("folioText").appendChild(index);
    $("folioText").scrollTop=scroll;
    const focus=index.querySelector("button");
    if(focus && !scroll)focus.focus({preventScroll:true});
  }
  function atDesk(){
    menu("pause");
    returnToPlay=true;scroll=0;
    list();
  }
  function menuButton(paused) {
    dismiss();
    const b=$("folioShelf");
    b.hidden=!paused;
    b.textContent="Pages · "+found.size+"/"+sheets.length+(found.size>read.size?" ✦":"");
    b.onclick=()=>{scroll=0;list()};
    $("folio").oncancel=e=>{e.preventDefault();close();};
  }
  return {dress,step,menuButton,quickRead,atDesk,sheets,has:id=>found.has(id)};
})();
