# Cask & Catacomb 3D — The Astral Heist

[Play in your browser](https://ziemniaki.github.io/cask-and-catacomb-3d/)

A single-player, third-person platform adventure. Start at the Tavern, greet Frida and Zuza, then follow the compass across ten depths. Steal the Clockwork Astral Reliquary and escape the Court of Teeth, ride down Rootfall and cross the Hollow Canopy. Bring it back to the Tavern for 5,000 gold.

Open **Controls** on the PC title or pause screen. Connect a controller by USB or Bluetooth and press a button with the game in focus. Check the name under **Gamepad**. Click a binding and press the new button or key. Assigning an occupied input swaps the two actions. Changes save in this browser. **Restore defaults** resets the selected tab.

| Action | Keyboard | Standard gamepad | Touch |
| --- | --- | --- | --- |
| Move | WASD or arrows | Left stick or D-pad | Left stick |
| Look | — | Right stick | Drag |
| Double jump | Space twice | A / ✕ twice | Tap Jump twice |
| Slash | Hold J or X | Hold X / □ | Hold Slash |
| Heavy attack, plunge or use | L or C | Y / △ | Heavy |
| Dash | Shift or K | B / ○ | Dash |
| Read a new page | F | LB / L1 | Read |
| Pause | Escape | Start / Options | II |

Raise the stick dead zone if the cat drifts at rest. In menus, navigate with the left stick or D-pad, select with A / ✕ and go back with B / ○. These menu bindings stay fixed. Disconnecting the pad pauses play.

Use your shadow to judge landings. Red floors mark incoming attacks. Jump clear or dash through them, then close in during recovery for 1.5× damage. Walk onto each blue relic to unlock the portal. A fall into a dungeon pit costs 2 HP. Landing on a lower deck is free. Side passages hold optional 500-gold diamonds. The best successful haul stays in this browser.

## Library of the Unreturned · v125

In the Tavern, follow the little open books left, past the bar. At the end of the wooden passage turn towards the bottom of the screen and follow the curved stairs around the eye. Walk up the red carpet. Tap **Read** or press **L** beside the chained book. The shelf behind the desk fills as you recover pages. Empty catalogue entries give the level where you can look for each missing leaf.

To leave, follow the carpet back down the screen, walk around the stair and turn right into the Tavern. You can also use Pause → Return to checkpoint. The library and its route are optional. No jumps, spending or unlocks are required.

## Loose pages

Walk up to a floating sheet to keep it. Look just behind you on the left in the Tavern, then explore the first side landings in the Ossuary, Smuggler’s Vault and Last Belfry. Fifty pages are available, including four in the Court of Teeth. Look on both sides of the Tavern, the Ossuary and the Smuggler’s Vault.

Every pickup goes straight to the library without interrupting play. Tap **Read** or press **F** within four seconds to read the latest page. Continue returns you to the action. Open **Pause → Pages** anywhere, including back at the Tavern. The shelf shows collected pages with unread entries marked. Use Tab and Enter or tap an action. Escape closes the reader. Collection progress stays in this browser across modes, deaths and restarts. If storage is unavailable, the reader warns that progress lasts only for this session.

Run `node library.test.cjs` and `node pages.test.cjs` with the same server and Playwright setup as the browser tests.

## Cast portraits · v131

The three Dowager studies follow one patron through different bodies. Her pearls and the blood beneath one eye connect the portraits hanging in the Vaults. The Level 5 film **Blood Money** explains what she sells and who paid for the murder.

The Unremembered uses sculpted profiles with 128-pixel face textures from `memories.webp`. Morrow’s bird has a projecting beak and swept feathers. Two smaller 96-pixel profiles from `voices.webp` sit at the sides of the King’s skull. The skull shares its sculpted shape and painted bone with the giant in the court. The Dowager wears successive shells of her face behind the red tear. The wedding portrait, the throne relief and the Vault paintings use `keepsakes.webp`, `sovereign.webp` and `dynasty.webp`. The last tile of `effigies.webp` wraps the eye at the centre of the Eightfold Mouth. The garment folds use `regalia.webp`.

Choose **Film Gallery → Cast (spoilers)** on the title or pause screen. The exhibition reveals all 22 designs immediately. Drag to turn a figure, switch to **Close-up**, or choose a different era from the list. Keyboard users can focus the figure and turn it with the arrow keys. Escape returns to the films. Viewing the cast leaves film unlocks and the current run intact.

For film scenes, call `storyCast.make(parent, id)` with an id from `storyCast.entries`. Stage the root `a`, direct the head and torso, and call `pose?.(seconds)` for the moving parts. Each actor belongs to its own scene. Dispose of its instanced meshes when the scene ends. The models reuse the game's materials and share the wedding bird's gears, Ash's regalia, the Horologist's key and the Choir's mask with their existing scenes. Run `node cast.test.cjs` with the browser test setup below.

## Film Gallery · v126

Open **Film Gallery** on the title screen or from Pause. The Wall and The Bargain are always available. Ten films unlock as you reach their levels. Seventy-Three unlocks after Vesper or with an existing save at Level 4 or beyond. The Sealed Bottles unlocks after the Cask Mother or with a save at Level 5 or beyond. Eleven Lives unlocks beyond the Wrong Saint’s gate or with a save at Level 6 or beyond. An Old Acquaintance unlocks after Ash or with a save at Level 7 or beyond. The gallery honours earlier level progress and films already watched or skipped in the campaign. Replaying a film returns you to the gallery. Close it to return to the title or the same paused run.

Tap the playback controls or press P to pause, M to mute and Escape to skip. Space skips unless a playback button has focus. Switching apps pauses the film. The line above each subtitle identifies the speaker. Pause to see the elapsed time. The campaign clock excludes cinematics.

The gallery loads small WebP stills captured from the game. A single stage is built on demand. The catalogue in `opening.js` supplies cues, stage and audio factories to `cinema.js`. For a brief in-level scene queue `prologue.interrupt(film, done)` during a simulation step. Give the scene a stable id, name, length in seconds, a build function returning draw and dispose, and optional timed lines with speaker names. The callback runs on completion or skip. A previously completed scene returns false. Keep mandatory rewards and checkpoints independent of that callback. Run `node cinema.test.cjs` with the same setup as the browser tests.

## His Majesty · v145

On first entry to 10A, the Court of Teeth, watch the Clerk of the Hand turn a twitch into a royal decree. Replay **His Majesty** in the Film Gallery after reaching the Court.

The King towers above the maze. Collect all three keys to escape. Marrow reveals his replacement ribs, Gall shows how old memories drain away, and Heart lets you see who else lives inside him. Each revelation plays while you move. Four loose pages tell the story from inside the Court.

## The Crown Jewel · v144

In Level 10, defeat the Blackwatch and take the Astral Reliquary in Eclipse Court. The Crown Jewel plays once at the theft. Follow the pulse in the roots to the King’s Court, even if you skip the film. The Film Gallery also recognises saves that reached the Court of Teeth or Level 11. Find pages at Nine Graves, the Split Seal, Blackwatch Gallery and Eclipse Court.

## The Last Life · v143

Level 9 still opens with Low Tide. Clear both waves at the Loading Wharf to see The Last Life when the gate lifts. The film also unlocks for saves at Level 10 and beyond. Find pages in Tally Hall, at Arrival, on Lantern Quay and at Wreckers’ Rest. Watch the Brine Maul’s shell snap shut on its last hit. The blue relic is collectible immediately.

## The Pretender and The Fracture · v141

Level 8 still opens with The Lens. Watch the reader on the right at the Sorting House. The Pretender plays on the Planetary Mill landing, with a second trigger at the Aviary if you bypass the first. The Fracture follows the Horologist. Both films are skippable and unlock in the Film Gallery on discovery or with a save at Level 9 or beyond. Four pages lie at the Receiving Mouth, Sorting House, Aviary and Black Meridian.

## The First Machine · v140

Enter Level 7 from the start or replay **The First Machine** in the Film Gallery once you reach the Shadow Steps. Watch what happens to the brother from the Level 3 petition. Four loose pages trace the machine from the Needle Maze entrance through the first refuge, the Cracked Observatory and the Meridian. Red roots have split the stone along the way.

## Ash’s last order · v142

The full film now ends with the execution. A repeat victory plays just the last six seconds. Skip either and collect the blue relic as usual. The Film Gallery always plays the full version.

## An Old Acquaintance · v138

The King’s Hand plays on entering the Red Gallery. Look for two pages on the parade ground, two at the ends of the portrait bridge and one in the underpass. Defeat Ash to hear his testimony. The blue relic remains in the arena when the film ends.

## Eleven Lives · v137

In the Crown Vaults, search both ends of the Rattle Tax and the Long Spine for four pages. Pass the Wrong Saint’s gate to meet the Dowager and look to the right for the fifth page. The wedding bird appears even if the second bird remains caged.

## The Sealed Bottles · v136

Enter Barrel Rot to hear the casks imitate the bird. Search the first quay, the two branches and the receiving ward for four pages. Defeat the Cask Mother to see the locked stockroom. On a first victory the sword lesson follows the film.

## Seventy-Three · v135

Defeat Dame Vesper in the Last Belfry to open the register. The film plays once, then the fight’s rewards and exit remain in place. Replay it in the Film Gallery. Four new sheets are on the left landing, the central path beyond the moving slab and the two raised side routes.

## The Escapement · v134

The first full entry to Level 2 plays The Escapement. The wedding bird makes the call. A captive with a red ribbon replies, then calls to you in the playable room. Strike the cage to free it or keep moving. In the same run the rescued bird visits the press in Dame Vesper and flies ahead in The Tasting. Both films also work without the rescue. Look beside the permits and the occupied coffin for the diary and two smuggling records.

## The Wrong Grave · v133

The film runs once on first full entry to the Ossuary and unlocks in the Film Gallery. The grave sits on the east ledge in the entrance hall, opposite the sorting rack. Look either side of the prisoner for two loose pages, **In the pocket of an apron** and **A room above the ovens**. Listen at the wet mortar in the east aisle farther down. All three encounters are optional.

## The Wall · opening film

Choose **Enter the Tavern** to see the 56-second prologue followed by The Bargain, a 30-second conversation with the monks on your first visit. Use **Skip**, Space or Esc at any point. Pause and mute are available during the film. Switching away pauses it. Your browser remembers each film separately. Older saves that saw The Wall start with The Bargain. Select **The Wall** in the gallery to watch it again. The clock stays at zero until you cross the Tavern gate.

The prologue runs locally in the same Three.js and Canvas renderers as the game. The camera, cast and stage are in opening.js. The film only requests wall.mp3 on playback. Its four-note call uses the three bells of the Bone Choir, with the first pitch repeated as an answer. The gameplay and Tavern scores are unchanged.

## Dame Vesper · Registrar of the Dead

Choose **Dame Vesper** in the gallery to replay the 24-second film. It plays automatically on first entering the full Last Belfry, including through Casual. A boss shortcut goes straight to the fight. Pause, mute and skip work as in the opening. The run clock, inventory and enemies wait for the film. Watching the preview leaves the automatic showing intact.

Listen for Vesper in the shafts. The sound of her winding up follows her position. The film and the climb share her laugh, vocal breaks and the clanks of the press. The game slices and repitches the calls independently of gameplay randomness. The Vault preloads the two small audio files for the crossing. The film can continue silently if decoding fails.

### Vesper’s Bindery

Look to the right of the first pendulum. A skull slides under the teeth of the press from the film. A red book comes out the other side. Follow the left fork to the chapel for a closer look. Farther up, chains carry the dead through the walls of the Iron Choir. These machines leave the jumping routes and trap timings alone.

`bindery.js` shares two animated rigs across the level. It only poses nearby machines inside the camera’s view, then batches their parts by geometry and material for both renderers.

## Barrel Rot · The Tasting

Choose **The Tasting** in the gallery to replay the 30-second film. It plays once on the first full entry to Barrel Rot in either mode. The boss shortcut skips it. The game freezes the run clock and inventory while it plays. The knocks and the bird’s escapement are generated locally when the film starts.

The two banks of the Breathing Tuns meet at the decanting table. Follow the left walkway over the gas grates or double-jump across the right rafters for a diamond. Turn right above the open vats and follow the coins down to the Widow’s Press.

The Mother remembers where you stood on each of three knocks. Leave those spots before the mouths answer. Slash the glowing catch to drop a cask on her. Jump or dash through the wave and move to the next catch. The third impact breaks the cage and opens the back of the arena. Dodge the leap, then dash-strike the exposed core. Below half health, expect a second wave. Break a crate for a cordial if you need it.

## Crown Vaults · The Wrong Saint

**Blood Money** opens depth 5. At the Dowager’s mint, a silver coin, a line in a ledger and a brick tell you who paid for the wedding.

The Mother used to count them. Now they weigh them.

Three skull gates interrupt the furnace route. Each hall has a checkpoint at the entrance. Kills survive a fall. Once the gate sinks you can run for the next landing, or finish the room for 90 extra gold.

- **The Rattle Tax** takes ten skulls. Line up the two ranks and use Gravewind (Heavy, Slash, Heavy) before the hopping jaws get behind you.
- **The Long Spine** takes eighteen, including the Tithe Snake. Strike any vertebra to hurt it. Heavy interrupts a rush. Jump across the moving tail and watch for the four-handed sextons winding up a sweep.
- **The Wrong Saint** rises under the rib vault. You keep control through the reveal. Jump the expanding ring, break the Saint apart and kill eleven of the thirteen things inside him, including the crowned serpent.

Beyond the Brass Throat, draw the Minotaur into a charge through the eight drovers. The bull can earn you their gold.

## The Red Gallery · The King’s Hand

Ash escorted the lovers into the cellar. The King’s executioner has since made general. Every soldier in the Gallery once faced him on the scaffold.

Choose **Blood Money** or **The King’s Hand** in the gallery. Each plays once on first full entry to its level, including in Casual. You can pause, mute or skip. Previews leave the first viewing intact. The boss shortcut goes straight to the ring.

Take the left bridge after the Scalding Mile. The first three ranks guard the western stair. Red pikes commit to a narrow lane. Kiln shields mark a wider one and can throw you into the lava. Dash past them or jump the charge and attack their backs.

Climb the staggered balconies, cross the portraits and drop to the eastern track. **Run down the screen.** Follow the coins through nineteen sections. Jump five brass bars, hop the broken spans and steer around the skull barricades. The roller costs two hearts. At the halfway checkpoint your dash recharges. After a retry, move down to restart the roller. At the bottom, turn left and take the stepped central aisle beneath the portrait bridge.

Ash fights in three stages.

1. Flank his shield, or dash through a thrust, sweep or shield rush just as it lands. Ash can pivot to catch a flank. Expect a return sweep at close range or another thrust farther out. A perfect dodge interrupts the combination and opens his front for a counter.
2. Break the two lieutenants protecting him. Stand level with one until the pikes lock onto your row, then jump. A caught lieutenant drops his guard.
3. Ash attacks again while the side ranks keep firing. The outer ledges hold cordials and diamonds. Claim his blue sash when he falls.

## Things the wall gave back

Look above the Tavern hearth, listen to the prisoner in the Ossuary and watch the fresh mortar on the east side. At the entrance to the Smuggler’s Vault, the caged bird repeats the three-note call. Strike its cage to answer. You can also keep running. This changes neither your inventory nor the route.

Look down from the Drowned Quay and up beside the high crossing in the Last Belfry. When Vesper falls, her register opens beside the exit. A freed bird remembers the way there and back to the final Tavern for the rest of the run. Taking the crowned door preserves the cage exactly as you left it. Starting a new run resets the rescue.

The room props and interactions live in `keepsakes.js`. They share the mechanical bird in `opening.js` and use one four-panel atlas in both renderers. Only the simulation advances the call, answer and reveal.

## Choose a mode in the Tavern

- **Speedrun:** Take the main crypt gate for the full timed campaign. The clock starts when you enter Level 1. Your best time and haul are kept in this browser.
- **Casual:** Follow the lit right-hand stairs to the big cask. Press **Heavy** on mobile (or **L** on keyboard) to enter the Level Gallery and replay a level untimed. Each main level unlocks when you first reach it in Speedrun. At a portal with a boss shortcut, choose **Start boss fight** (or press **J**); Level 12 starts at the first act of the Hollow Choir and skips the village seals. Casual preserves your campaign progress, Speedrun records and Tavern inventory. Bonus coins count in both modes.

At an unlocked portal, use **Heavy** to start the level. Some portals also offer **Slash** to jump directly to a boss or a platforming section. Pause to return to the Level Gallery or the Tavern.

## Crowned coins

In Casual and Speedrun, touching a crowned coin opens a short portal straight into the bonus. Clear it to return to the exact pickup point with your current gold and hearts. Time spent inside counts toward your Speedrun. The original floor waits for you, including its enemies, loot and checkpoint. You get a fresh dash and an air jump on return.

Each coin appears once per visit to its level. Collecting it also permanently unlocks a crowned replay door on the back wall of the Level Gallery. A replay started at a door ends in the Gallery.

## Bonus 1 · The Unseeing King

You took his Reliquary. He never looks down.

Move left and right with A/D, the arrow keys or the touch stick. Watch the red marks under the presses. Jump the teeth and dash through openings with Shift, K or Dash. Closed stone stops a dash. The candlelit landings save your progress. Getting crushed costs 2 HP and sends you to the last landing if you survive.

Take the upper ledges for diamonds or slip beneath the rams. Ride the coffin, then double jump back to the left. In the three-storey passage, reverse direction each time you climb. Beyond the last candles the roof comes down behind you.

Find the crowned bonus coin hidden in Level 2, the Smuggler’s Vault. Its replay door is the crowned 1 to the right of 10A.

## Bonus 2 · The Flensing Gallery

In Level 6, the Red Gallery, launch from the bell seal towards the high western stair. Double jump to catch the crowned coin. Its replay door is the crowned 2 to the left of 10A. You can earn it independently of Bonus 1.

Four portraits of Ash's court demand fresh paint. Hold Slash to carve through the jaws, catch the flying eyes in the air and use Heavy to cut through a crowd. Kills refresh Dash. Chain five kills with less than 2.2 seconds between them to recover a heart. Each cleared frame releases the iron bars. Jump the gap to the next painting. When the last sitter flashes red, jump the blood tide.

## Bonus 3 · The Drowning Bell

In Level 9, the Drowned Docks, climb the ledges on the left of Tally Hall. From the upper Toll Gallery, double jump right and slightly forward to catch the crowned coin. For replays, use crowned door 3 at the far right of the Gallery’s back wall.

Climb **84 landings** before the tide catches you. Hold **Jump** or **Space** and steer left or right. Wet boards carry you past the spot where you released the stick. Steer against the slide to brake.

- **Double jump.** Release and tap again near the top of your jump to clear three floors. After two quick landings, take off at a run and double jump for a fourth.
- **Wall kick.** Hold Jump as you hit either chain, or tap while sliding down it. You get one kick per flight. If you saved your air jump, tap again at the top of the rebound to reach the fifth floor above takeoff.
- **Scoring.** Dash refreshes at each new height. Linked jumps and skipped floors earn extra gold, with 300 more at the summit.

Each bell starts a trail of five coins. For the 500-gold diamond, jump from the bell toward the wall on the same side as the first plank. Kick off the chain to keep climbing. The seven diamonds and 35 coins are worth up to **3,850 extra gold** per visit.

Blue platforms slide and red timbers collapse shortly after you land. The swinging bells mark checkpoints every 12 floors. Watch the six eyes in the foam. The jaws snap shut when the water catches you, costing 2 HP and returning you to the last bell. Repeating a climb after a fall cannot earn the same gold twice.

## Escape I · The Court of Teeth (10A)

You stole the Reliquary. The figure on the throne has yet to look down.

Steer in both axes. The view looks down into the maze and up at the king from the floor. Look for three keys in the side aisles. One ivory stone marks Marrow, two green stones mark Gall, and three red stones mark Heart. Match the stones on the paving to the grilles. A key opens the north gate and a shortcut back, even if you get crushed on the way. Follow the brass chevrons onward, or risk a blind alley for a diamond.

In the Court, loose planks open over a spike bed. Green pressure plates click before firing a volley of poison darts. Run straight through either one, jump, or skirt the edges. On single brass tracks, step around the sliding saw or vault it. Each of these traps costs one heart. Look for chained bones in the west, rusted links in the east, and ferns near the moonlit breach to Rootfall.

The red rails fill before a pair of walls slams shut. Jump the low spiked rollers between amber lines. At the long left turn, the wall itself gives chase. The candlelit corners are checkpoints. A crush costs 2 HP and returns you to the last one if you survive.

In Casual, go straight to the door marked 10A on the far wall of the Level Gallery. It opens on reaching the court in Speedrun. Players who previously reached Rootfall or beyond already have access. Bonus 1 keeps its separate crowned door and coin. Version 105 keeps times for the longer course separate from earlier runs. Existing level unlocks carry over.

## Escape II · Rootfall (Level 11)

Walk onto the giant vine to start sliding. Let it carry you downhill, steer with A/D, Left/Right, or the touch stick, and use W/Up to tuck in for speed or S/Down to brake. Tap Jump again in the air for a forward somersault. The opening teaches one hazard at a time: steer past the first briars, jump at the amber markers, then learn to brake for the first blade before the long double-jump breaks. Bank through the S-bends and jump off the marked Spill Lip onto the lower vine. Watch the pale wakes in the flooded stretch: sharks breach as you approach, not on a background timer. The Belfry’s crescent blades return between the spike cages. The red footprint tracks the swinging spike cage, and brass brackets predict the lane it will cross when you reach it at your current speed. At a neutral pace the ride runs about two minutes, with checkpoints along the way. A fall costs 2 HP. The original Royal Portal route continues at the bottom.

## A room for the living

The cat was lured below with a promise of wine and bricked in alive. The Faceless heard the scratching, broke the wall, and gave the survivor a place by the fire. What the cat does with the blade is their own choice. The setup takes its cue from Edgar Allan Poe’s *The Cask of Amontillado*. The rest is in small scraps of conversation off the Tavern’s main floor.

The Tavern’s west gallery climbs from the ledger loft to the Night Watch, an overlook above the cats. The east arch leads down to a cooper’s wake room. Both detours are optional. The Smuggler’s Vault uses plum slate, old copper, and amber lights. Beyond the drowned quay, the Lantern Spillway gives you five long run-ups separated by four jumps; follow the coins and jump at the brass lip. The same key still opens the gate at the far end.

## The Astral Engine · Depth 8

The Lens plays on first entry to the Engine. Low Tide follows on first entry to the Drowned Docks. Both films are skippable and replayable in the gallery.

The dead enter in Vesper’s red books. The Engine keeps their names in circulation. Watch for Morrow’s wedding bird on the upper line.

1. **Receiving Mouth.** Jump from the bell. The horns of each brass crescent point in the direction of travel. Jump with it to keep some of that speed.
2. **Sorting House.** Cross three alternating lanes. Watch for pressing dies, coffins and scissors. You can lure the Unfinished into the presses. Parry the Enumerator’s volleys.
3. **Planetary Mill.** Seven outer platforms, five counter-rotating platforms and three inner ones circle the spindle. Stay on the outer ring to bypass the spindle, or cross the two inner rings for a checkpoint and a memory. The two lower spring decks can rescue a missed transfer.
4. **Aviary.** Climb past the hanging cages. Two narrow lifts shortcut the bends. Shake off an Escapement with a slash or double jump. Leave the Astronomer’s target under an enemy. Strike the Centrifuge when it slows.
5. **Great Descent.** Run down the screen over twelve descending sections. After a crush, move off the middle refuge to restart the shredder.
6. **Black Meridian.** Jump the red hand, stay below the blue hand and strike the exposed axle. Follow the Horologist onto the five detached plates. The ratchet warns of a reversal. Catch the pilot and pick up his key before entering the Docks.

The route, machinery, actors and their local clock live in `astral.js`. The Engine uses the existing floor score. No extra downloads for audio or models are needed.

## The King’s tithe

The kilns span lava and the Engine shaft. Raised paths and dangerous side belts hold treasure. Finish without a fall before the timer expires for 350 bonus gold. The exit stays open if you miss the bonus. The longer route uses a separate personal-best clock so earlier times stay in browser storage.

| Depth | Kiln | Time |
| --- | --- | --- |
| −5 | The Brass Throat | 17 s |
| −8 | The Sorting House | 15 s |
| −12 | The Last Tax | 13 s |

Strike a crate or plunge beside it for 35 gold and a fresh dash. Walk close to a strongbox to open its lid, recover one HP, recharge your dash and take 175 base gold. Brother Seam waits on the west side of the Ossuary and Barrel Rot. The wall prisoners once served his abbess.

## The iron teeth

A pressure grate flashes for 440 ms before the spikes rise. Keep running, jump or dash. In Barrel Rot, the Shadow Steps and the Royal Portal, a giant Pallbearer carries a coffin through the court. Its warning circle contracts, then a shockwave travels outwards. Jump over it and strike during recovery for double damage. You can also lure the giant onto a grate to interrupt the slam and stun it. The giant is optional.

## The archer runs

Follow the skull coins along the Bell Road, Vesper’s Viaduct, the Scalding Mile, the Flood Gates and the King’s Flight. Take a running start along the brass strips. You can deflect a shot or dash between volleys. Jump sideways to raid an archer’s perch for a diamond. The start and midpoint of each run are checkpoints.

Darkness spreads outward from the explorer. Lanterns bring the next span and distant archers into view. The Smuggler’s Vault has wet blue slate and timber quays. The coins carry the dead king’s profile.

## Lamplighters and lost districts

Look beside the healing checkpoints for a brass lantern. It stays lit until you leave the depth, including after a fall. It extends your light from 7.6 to 15 world units. Jump, dash, then jump again to recharge your dash once before landing. An unlocked portal accepts a dash through its opening even in midair.

| Depth | Route |
| --- | --- |
| 2 · The Drowned Quay | Cross the broken western dock or climb the eastern quay for a diamond. |
| 5 · The Hanging Mint | Turn across the furnace on raised galleries. The clock marks the highest landing. |
| 7 · The Widow’s Stair | Beyond the broken bridge, climb five steps above the ghosts, cross at the top and descend toward the gate. |
| 10 · The Procession | Take the elevated western aisle for treasure or run the lower eastern aisle under skeleton fire. |

Each district has an entrance checkpoint and another on the central landing. Three larger duel spaces keep the bells, royal carpet and astronomical clock in view during combat. The Red Gallery is the long arena. The Starless Orrery gives you the most lateral space.

## Broken bridges

Follow the coins over the bone pit in the Ossuary. Jump near the lip and save your second jump for the crest. In Barrel Rot, wait for the skeleton to fire before committing to the turn. Shadow Steps adds a rising zigzag. On the return journey, line up with the ferry at the Royal Portal and watch the volleys over the lava at the Last Crossing.

Each of the five crossings saves your progress on the bank. If you miss a landing, the bones, bile, fire or ghosts below catch you and send you back to your checkpoint if you survive. In the Tavern, Frida fishes you out of the cellar for free.

## Looking around on a phone

Drag across the open play area with a spare finger to look around. Release to centre the camera. The movement stick stays aligned with the screen. The camera follows the takeoff floor through short jumps, opens up for bell launches and looks toward the next landing. Sprint and dash keep the same field of view.

## Above and below the crypt

Every depth has terraces. Keep steering into a ledge when you come up just short. The explorer can kick up once per flight to save a near miss. A gold double chevron marks a lower sling deck. Jump anywhere on it to spring back up, then steer or dash to a new landing.

Jump forward from the round bell seal and follow the coins. Wick’s wings restore a spent air jump and dash. In the Ossuary, Last Belfry, Barrel Rot, Red Gallery, Shadow Steps, Orrery, Royal Portal and Last Crossing, you can land on a suspended platform. Turn toward the bat and jump across for another diamond, or drop back into the maze and use Heavy to plunge.

Skeletons can shoot up and down the galleries. Watch the red line while they draw. Zombies can follow you across neighbouring steps. Strike as they land. A swelling blob is about to spill poison. Red bottles restore 2 HP and winged blue relics reward a duel.

## Three empty chairs

Turn right at the Tavern hearth to find the table set for Sir Cask, Old Maren and Wick. Climb the east gallery for a clue or hop across the kegs on the west side for treasure. You can still run straight up the middle to the gate.

One blue tankard waits on a high route in each of the first three depths. Each pays 150 gold. Check the pause menu for whose cup you have. Finish with all three for another 1,000 gold. Look at the table again when you return.

## The twelve routes

The compass tracks a path to the next objective. Kill enemies with a floating ward, collect brass keys, then take the relic after duels. Each floor has its own layout. Crossed boards with a glowing orange seal break when struck. Jump onto the gold-edged masonry. Its sides block passage below the rim. You can cross the top or drop into the next aisle. The orange boarded seals still require a strike to break them.

- In the Ossuary, double jump onto the stained-glass pier beyond the first zombie. Follow the gold edges across the spine or take the lower aisle. The Smuggler’s Vault has a raised western quay and a low ferry approach. The Smuggler’s Vault and Crown Vaults hide keys behind turns.
- The Last Belfry opens with swinging blades, retractable spikes and cracked slabs that fall after you land on them. Beyond the viaduct, the Hall of Traps combines the new gaps with shutters and boulders. The keeper’s high perch is an optional route and hides a diamond.
- The Red Gallery doubles back through the parade ground. In the Orrery, jump between moving lifts, avoid the rotating bars and use the outer walkways.
- Barrel Rot mixes poison and ranged attacks. Take the high path through the Shadow Steps. Look for a luminous gold crown and a ring at the warden’s feet. The nameplate tracks distance and health. The Reliquary requires both wardens and the key.
- On the way home, the Royal Portal and Last Crossing reward skipping landings with the double jump.

## Combat

Tap Slash for a diagonal cut. Tap again to cut back, or hold to chain. Each stroke follows the weapon from hand to tip and can hit a whole crowd once. You can queue two follow-up taps during a swing, including during the brief pause on impact. Dash out of recovery to reposition.

| Move | Keyboard | Touch | Effect |
| --- | --- | --- | --- |
| Draw cut | Shift, then J | Dash, then Slash | Cut low during the dash for 3 extra damage. Available from the start. |
| Turning sweep | L | Heavy | Spin all the way around with the sword. Heavy adds 4 damage. |
| Plunge | L in the air | Heavy in the air | Strike the ground and refresh Dash. |
| Twin Fang | J, J, J | Slash three times | After awakening, the third attack crosses back for two hits worth 4 and 6 base damage. Holding Slash also works. |
| Gravewind | L, J, L | Heavy, Slash, Heavy | After awakening, cleave down and send a crescent through the ranks. The wave deals 10 damage to ordinary foes the final cut missed. Walls stop it and bosses and wardens require direct contact. |

Defeat the Cask Mother at depth 4 to awaken **The Answering Blade**. The lesson pauses the run clock. Techniques persist across runs on the same browser. Saves that reached depth 5 or later already have them. Pause for a reminder. Keep successive attacks within 0.77 seconds of one another.

Before the awakening the Iron Sword cuts twice for 3 damage, then brings down a 6-damage overhead strike. The Grave Glaive opens with a thrust, then a sweep, then a spin for 4, 4 and 7 base damage. Look for it to the right of the entrance at depths 1, 4 and 9. The Ice Hammer in the east passages of depths 5 and 8 hits for 8.5 and freezes surviving ordinary ground foes for 1.55 seconds. Pickups replace the weapon in hand.

Finish a regular enemy with a heavy or dash attack to refresh Dash. Parry a skeleton shot to open a 0.76-second window for a riposte worth 6 extra damage.

| Enemy | HP | Gold | Tactic |
| --- | --- | --- | --- |
| Skeleton archer | 7 | 12 | Step off its sight line or start a swing within 115 ms before contact to deflect the shot and recover your dash. |
| Reaper | 8 | 17 | Sidestep the approach, then jump the wide slash or interrupt it. |
| Shield bearer | 13 | 24 | Front hits do no damage. Dash past the shield and strike from behind. |
| Zombie | 9 | 10 | Step aside during the wind-up. A heavy attack can interrupt its lunge. |
| Sludge | 8 | 11 | Leave the pool and finish the two smaller blobs. Jump or dash to avoid the poison. |
| Tick-Drone | 6 | 32 | It rises and clicks before a straight dive. Sidestep after the click. |
| Ash Wraith | 15 | 29 | Watch your flank. It takes 0.3 seconds to materialize after a blink. Turn and strike before it rakes you. |
| Minotaur | 34 | 50 | Lure it toward masonry. Dodge sideways once the red lane locks. A wall collision gives you 1.5 seconds of double damage. |

The Chief Horologist holds the ward at depth 8. His pilot carries the Docks key.

## Chaining combat and traversal

- Slash as you descend. The first airborne hit on the way down rebounds the runner, restores the second jump and clears dash recovery.
- Face a skeleton and parry to send its bolt back. Dash through a zombie lunge, a bolt or a duel strike at the moment of contact to earn a riposte. The red lane shows where the zombie commits.
- Connect hits within 1.38 seconds of one another. Every third hit triggers Blood Rush, refreshing the dash and shortening attack cycles by 17% for 2.3 seconds. Damage breaks the chain.
- Jump from the centre of a gold bell seal and run north along the airborne coins for a diamond. All twelve routes have a seal. Strike marked casks to earn 35 base gold and refresh your dash.
- Watch the grates. Small jets warn before poison vents in the mossy vaults and fire vents in the foundry erupt. Jump over them or dash through.

## Time trials

The expanded routes use a separate personal best for time and gold. Earlier records remain in browser storage.

The clock starts at the first gate, stops while paused and ends at the final Tavern door. Each gate shows your cumulative time and the difference from the same split in your fastest completed run on this browser. The timer uses elapsed real time, including stage loads after the first gate. Pause and choose Restart (or press R while paused) for another attempt.

Keep moving to accelerate from 8.35 to 10.5 units per second in about 1.28 seconds. A dash gives full momentum immediately. Land with downward velocity above 5 units per second to shave 0.32 seconds off the dash recovery. You can skip landings by delaying your second jump. Walk slightly past an edge and the game still accepts a first jump for 115 ms.

## The house menu

Walk to one of the two bottles on the Tavern casks to take a single House Pour. Stay on the carpet to skip both.

- Black Bile on the left dims the light on the first floor and doubles gold pickups and enemy rewards on depths 1–3.
- Fermented Rage on the right adds 2 damage to each hit on depth 1.
- Ghostraffe waits on the western side of the Smuggler’s Vault at depth 2. This long-necked spectral melee weapon replaces the sword until you collect another weapon. It deals 5.5 base damage every 0.385 seconds. Face your opponent for the extended reach.

The crypt contains body horror, chained skeletons, blood and brief combat splatter.

## Adaptation

Based on [Cask & Catacomb](https://github.com/ziemniaki/cask-and-catacomb/tree/5eebd7b) including original HUD images. The 3D game preserves 12 starting HP, Iron Sword opening hit of 3, 1.05 s base dash cooldown, 4 HP bats worth 7 gold and the three stacking tower rewards.

| Depth | Duel | Reward |
| --- | --- | --- |
| −3 | Dame Vesper | Spur, +8% speed and −15% dash cooldown |
| −4 | The Cask Mother | The Answering Blade, 450 gold and a strongbox |
| −6 | Ash the Unbound | Sash, +12% dash speed |
| −9 | The Brine Maul | Brine Lens, +4% speed and −12% attack cooldown |

The original optional tower becomes three compulsory encounters. Each relic also restores up to four HP. The Reliquary fills 13 HP and adds one sword damage. Routes are authored, with moving platforms and rotating hazards. Combat and progression are separate from the original game's saves and rankings.

## The Black Office

[Enter the Choir Loft](https://ziemniaki.github.io/cask-and-catacomb-3d/?music) for the 12 floor movements and three duels. Choose an action during playback. New variation reseeds the next section. Use `?music=1` through `?music=15` to open a particular piece. The Tavern and Homecoming keep their original theme and synthesis.

In the Ossuary, organ and voices hold a dissonance over a slow procession. The Smuggler’s Vault rocks in compound time. The Needle Maze has an unmetered, organ-only ambient score. The Astral Engine cycles five bass pitches against seven upper steps. A descending bass under the Reliquary returns with different upper voices. Later the opening lament surfaces in the sprint home.

Each movement has a harmonic ground, rhythmic grid, opening statement, answer, development and cadence. The form controls instrumental entries, breaks and returns. The sequencer can invert the melody, displace the answering line or ornament it. A scraped gong signals nearby major threats. Sprinting adds subdivisions and a hit streak brings in distorted strings. Vesper has a triple bell figure, Ash a broken five-beat cycle and the Drowned Docks use an acoustic flute and harpsichord consort. Below 42% boss health the music accelerates by 22 BPM and the kick breaks into rapid triplets.

Web Audio decodes a 673 kB local bank and sends selected voices through a shared 1.83-second stereo impulse response. The scheduler looks ahead 119 ms and limits overlapping voices to 36. A sparse synthesized pedal covers decoding failures. Combat effects run on a separate dry path.

## Development

Serve this directory with `python3 -m http.server` and open http://localhost:8000. Opening the file directly skips the packed texture sheet. WebGL is preferred. A lower-resolution CPU renderer takes over if WebGL fails to initialize. No build step or external runtime requests. GitHub Pages serves main at the root. Three.js r160 is vendored under the MIT license (THREE-LICENSE.txt).

Run **node test.cjs** from this directory. The tests cover timed kiln crossings, the Abbess, Tick-Drone dives, crates and strongboxes, approach density, warden tracking, score instrumentation and tempo, melee skeletons, the glaive, Vault tile separation, the six archer runs, airborne portal entry, locked gates, lanterns, the four new routes, all five broken bridges, pit recovery, the Tavern rescue, Wraith blinks, Minotaur stuns, column landings, mobile camera framing, all bell jumps, combat timing, projectile return, casks and vents. The campaign test drives the actual simulation through all stages without teleporting the character, verifies the bounty and relics, then checks dash, pause, death and replay. It uses a stub renderer. Check rendering and multi-touch separately on a browser.

World geometry, character rigs, level layout, encounters, physics, audio and input live in game.js. Bonus 2 and Bonus 3 share the side-view controls and use flensing.js and flood.js, loaded before game.js. The responsive HUD is in index.html.

## The hooded explorer

The explorer, skeleton and zombie use the local animation pack in [actors.js](actors.js). See [character sources and rebuild steps](CREDITS.md). A normal strike slows forward movement briefly at close range. Sidestep or dash to pass a foe. Turn during recovery to aim the next swing.

The player slides along walls, including during dashes and ferry travel. Pause and choose **Return to checkpoint** to return to the last landing with current health, loot and floor progress.

### Rendering on older machines

WebGL limits the initial buffer to 1.152 million pixels and skips multisample antialiasing. During play the renderer checks average frame time over windows of at least 1.2 seconds. It reduces the 3D resolution above 21 ms and restores it in smaller steps after eight good windows below 17.75 ms. The HUD, camera aspect, touch coordinates, simulation ticks and race clock stay independent of that scale.

The renderer groups masonry by geometry and material and culls individual pieces against the camera and fog range. Only changed batches need new transforms. The same geometry drives the visible pier caps and their camera cutaways. Both scarf strips retain seven animated joints each and share two draw calls.

The checked-in `sheet.webp` holds 56 textures. Use `node pack-textures.mjs` with ImageMagick 6 installed to rebuild it from the eight original JPEGs. The `atlasRows` table in `game.js` lists the size and tile IDs in each band. Nearest sampling preserves individual pixels up close. WebGL uses mipmaps in the distance.

For a quick rendering regression check, use a fixed 800 × 450 viewport at 1× pixel ratio. Inspect `renderer.info.render` after loading these views at the spawn or specified checkpoint. Counts depend on pose and camera position.

| View | Draw calls before → after | Triangles before → after |
| --- | ---: | ---: |
| Ossuary entrance | 359 → 164 | 132,453 → 65,673 |
| Abbess arena | 256 → 197 | 111,583 → 35,055 |
| First kiln platform on depth 5 | 186 → 109 | 115,929 → 32,153 |
| Astral Engine entrance (before the six-room rebuild) | 376 → 198 | 125,997 → 50,119 |

### Animation and browser regression checks

The WebGL path uses the face normals calculated by Three.js r160's flat Phong shader. Canvas and smooth materials still compute vertex normals after deformation. If a custom vertex shader starts using animated normals, revisit this condition in `actor().deform()`. Collision sampling keeps the previous endpoints on each swing and reuses temporary vectors only inside the current sample.

Hiding the game tab pauses the run, clears held controls and fades the score. Resume manually after returning. The separate Choir Loft keeps its own visibility handler.

Run `node test.cjs` for the campaign, including simultaneous kills, splitting slimes and pause checks. For an optional browser check, install Playwright in the development environment with `npm install --no-save --package-lock=false playwright` and `npx playwright install chromium`. Start the static server above and run `node browser.test.cjs http://localhost:8000/`. To use a local Chromium executable, set `CHROMIUM_PATH`. The shipped game needs none of these tools.

The browser test renders all stages in Chromium with WebGL enabled and disabled, compares pixels in a frozen WebGL scene before and after adding vertex normals, and checks touch jump, plunge, simulated visibility changes and manual resume. Test real screen locking separately on mobile.

### Escape III · The Hollow Canopy

Level 12 begins at the Wicker Threshold. Follow the warm lanterns through the
Ossuary for shelter and supplies, or follow the pale knots over the running
roots. Both paths meet at the Heartroot and climb to the Crooked Crown. The
Hanging Cache is a short optional detour. The Mouth of Rain opens onto the
Tavern once the Hollow Choir falls; its throat opens after one attack, then
after two once it reaches half health.

Beyond the Crooked Crown, the Drowned Teeth turn the trail sideways.
Follow amber lights to the Husk Pit or look for gold trails to two hidden
hearts. Each heart taken from a chest removes 22 of the Queen's 88 HP.
The Queen locks her charge before moving. Jump or sidestep it and move
off the egg marks as you attack her exposed abdomen. At half health she
lays five eggs instead of three.

The trail then winds through Ash Rope Hamlet, the Shutter Market,
Blackwater Weirs, the Thread Houses, the Roof of Teeth and Ember Steps.
Three side loops offer caches. Three Grinfolk wardens each seal a district
exit and restore two health when defeated. Watch for the ivory arcs of
the sixteen rotating traps. Jump the blade or dash through it.
Listen for the totem rattle and watch the marked line before its dart volley.
The Grinfolk and their rituals are fictional. The final sanctuary's split
gate and tiered roof silhouettes take architectural inspiration from
[Bali’s temple architecture](https://www.indonesia.travel/us/en/travel-ideas/pilgrimage/pura-besakih).

The village lies under the banyans at the edge of a ravine.
A plank bridge over the Blackwater Sluice has a stepping-stone alternative;
pale knots mark a separate climb through the boughs at the Roof of Teeth.
The front of a Grinfolk is not a safe place to spam light attacks: let it
commit, dodge the marked bite, then attack during recovery or use a heavy.
Marsh Razors coordinate dives; the Graveshell's shell protects it from light
frontal attacks until it finishes charging.

The follow-up village pass adds three exposed Rafter Teeth crossings with
knots and a diamond, a timed mechanical paddle at the Blackwater Sluice
(jump it or take the stones), shuttered market stalls, and a funeral
procession of braziers up the Ember Steps. The three existing district seals
and the Choir stay in place; the new pace comes from the route, not more HP.

At the Mouth of Rain the hanging masks lead into a short, controllable
awakening. Halfway through the fight the Choir reforms at the center and
sends an ember wave out across the court. Jump when the wave reaches you,
then read the answering attack. The mask halves visibly peel apart on
offense and the lit throat gives the opening. The phase change does not add
health, more enemies, or a full-screen flash.

A route audit found too many same-width pads and interchangeable fights
between the water and the court. The Thread Houses now fork: the lower
workyard introduces a Threadbound, while a counterweight platform takes
players up the Loom Walk to a higher, more exposed route over the drying
roofs. Both ways rejoin before the district seal. Ember Steps now turns
up a narrow stone switchback rather than joining two flat approaches.

On the way to the Mouth of Rain two stone porches demonstrate the Choir's
call and response. The first takes three samples of the player's footsteps
and plays them back harmlessly in reverse. The second uses the same timing
and pale paw marks, but each returning footprint rises into a brief bite.
After the Choir's ember wave, it records a new trail with the same rules.
The positions stop tracking once marked: leave the trail, jump a beat,
or dash through it using the ordinary controls. No extra gate or mandatory
wait was added, and each sequence hits at most once.

Walkable joins in the village now have closed thresholds or shallow stone
treads. Their collision follows the visible tops in both directions. The
root ascent and stone ford have walkable connections too. The Rafter
Teeth keep their jumps. Outside the Choir encounter a fall returns you
to your last safe footing. The maze lifts the camera above the trail. Foreground
branches lower as you pass. Watch the red circle under a Widow Pitcher.
Step away before the jaws close, or jump, dash or slash to escape.

The Canopy adds a 64-bar cycle of synthesized bronze, gongs, low drums,
insect calls and sampled flute. Choose Gamelan · All depths in the pause
menu to layer the percussion into other dungeon scores. The setting
persists across visits.

The jungle soundscape falls away at the Choir. One continuous pulse
accelerates through the court, ascent, Grasp, Still Heart and Eightfold
Mouth (80, 94, 109, 122 and 146 BPM). The Bone Choir leaves only a quiet
drum beneath the playable bells. Their four-note sequence returns in the
final bass line. Calm Camera skips the low-angle reveal.

The Hollow Canopy's surroundings now use continuous banks and terraced
ravine rock beneath the route. Stone footings, traceable roots and a
layered canopy replace the disconnected scenery pads. Only nearby 32 m
sections are rendered; the scenery adds no walls, platforms or pickups.

Level 12's two villager silhouettes are deliberately different: the
limbless, hopping Grinfolk is a knot of eyes around a broad, hinged bite, and
the local Threadbound wears a hollow carved mask, dry rushes and a skull
staff. Witchmire
still has the older reed effigies.

In Ash Rope Hamlet and the Thread Houses, the mage and biter hunt together.
The Threadbound backs away at close range and fires a fan of three
ice needles. They chill movement without dealing damage. Jump or dash
to break the ice.
The Grinfolk closes in on the casting beat. The older Witchmire effigies
keep their stake attack.

Level 12’s beetles are Graveshells: forked mandibles, six scuttling legs
and chipped shell plates over folded wings. The shell opens after a
charge to expose the soft back. The Witchmire’s Mire Stags are unchanged.

The Hollow Choir now wears a monumental black-lacquer, vermilion and
chased-gold mask in an open temple court. At half health the floor gives
way to the Transcendent Court: five island platforms, a new seven-beat
score, and two telegraphed palms that strike in sequence. Cross to the
lit side island when the mask opens. A missed jump costs two health and
returns you to the Witness Stone without replaying the first phase.
In the Thousand Eyes, clearing the wave in midair buys another 1.2
seconds to strike.

At 23.5% health the Choir raises **The Grasp**. Climb either tusk and
stand inside a seal. Jump or dash clear when the ring contracts, then
strike the trapped hand. The ivory seal on your left extends your first
final opening by 1.2 seconds. The red one restores two health. Use
the recoil to reach the wrist, outrun the teeth and pin the second
hand at the summit. Gravity is weaker here and an air dash gives lift.
The severed wrist and upper landings serve as checkpoints.

### The Still Heart

The second hand opens a sanctuary with three connected wings. Choose
their order. Each organ you silence restores one health and disables
its attack. Completed organs survive a fall. The Casual boss shortcut
starts at the temple and includes all five acts.

- **Eye, west.** Line the gaze up with a mask. Move sideways at the
  lock chime. The beam can also stun the hunter for six seconds.
- **Veins, east.** Dash through the five lit gates in sequence. Each
  gate refills Dash and gives you 3.55 seconds to reach the next.
  A sword hit repels the hunter. A heavy hit keeps it down longer.
  Finishing this wing banishes it from the entire sanctuary.
- **Choir, north.** Read the tally marks or listen to the four notes.
  Jump and use Heavy in midair to play each floor bell. A wrong note
  replays the phrase. The order depends on your earlier choices.
  Answering the phrase stops the waves from the central heart.

Plunge onto the exposed heart to return to the five islands.

### The Eightfold Mouth

The Eightfold Mouth locks eight
burning spokes onto your position. Watch the sparks converge, jump
or step between the spokes, then move again as the second pattern
bisects the first. Follow the horns to the exposed throat. The other
island holds a false face that bites once per opening. Reduced motion
keeps the normal camera angle and stills the turning galleries.
The original temple and its exit return after victory.

Seven optional runs of three hanging sun seals lead through the Canopy and
its six districts. Jump for a seal to recharge your dash. Collect all three
in a run for 250 gold in total and up to two health. Watch for spring teeth
under the last seal in each district.

In the temple, step out of the marked lane once the Choir commits. Jump
over the spreading teeth to regain your dash, then close the distance
and strike the glowing throat between the moving jaws.
