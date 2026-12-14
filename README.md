# Cask & Catacomb 3D — The Astral Heist

[Play in your browser](https://ziemniaki.github.io/cask-and-catacomb-3d/)

A single-player, third-person platform adventure. Start at the Tavern, greet Marmalade and Cinder, then follow the floating coins across ten depths. Steal the Clockwork Astral Reliquary and escape through the Royal Portal, the Last Crossing and the Tavern for 5,000 gold.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | WASD or arrows | Left stick |
| Jump again in the air | Space twice | Tap Jump twice |
| Swing the Iron Sword | Hold J or X | Hold Slash |
| Dash | Shift or K | Dash |
| Pause | Escape | II |

Use your shadow to judge landings. Red floors mark incoming attacks. Jump clear or dash through them, then close in during recovery for 1.5× damage. Walk onto each blue relic to unlock the portal. A fall costs 2 HP. Side islands hold optional 500-gold diamonds. The best successful haul stays in this browser.

## Time trials

The clock starts at the first gate, stops while paused and ends at the final Tavern door. Each gate shows your cumulative time and the difference from the same split in your fastest completed run on this browser. The timer uses elapsed real time, including stage loads after the first gate. Pause and choose Restart (or press R while paused) for another attempt.

Keep moving to accelerate from 8.35 to 10.5 units per second in about 1.28 seconds. A dash gives full momentum immediately. Land with downward velocity above 5 units per second to shave 0.32 seconds off the dash recovery. You can skip landings by delaying your second jump. Walk slightly past an edge and the game still accepts a first jump for 115 ms.

## The house menu

Walk to one of the two bottles on the Tavern casks to take a single House Pour. Stay on the carpet to skip both.

- Black Bile on the left dims the light on the first floor and doubles gold pickups and bat rewards on depths 1–3.
- Fermented Rage on the right adds 2 damage to each hit on depth 1.
- Ghostraffe waits on the first side island at depth 2. This long-necked spectral melee weapon replaces the sword for the run. It deals 5.5 base damage every 0.44 seconds. Face your opponent for the extended reach.

The crypt contains blood, skulls and brief combat splatter.

## Adaptation

Based on [Cask & Catacomb](https://github.com/ziemniaki/cask-and-catacomb/tree/5eebd7b) including original HUD images. The 3D game preserves 12 starting HP, Iron Sword damage 3 and 0.30 s cooldown, 1.05 s base dash cooldown, 4 HP bats worth 7 gold and the three stacking tower rewards.

| Depth | Duel | Reward |
| --- | --- | --- |
| −3 | Dame Vesper | Spur, +8% speed and −15% dash cooldown |
| −6 | Ash the Unbound | Sash, +12% dash speed |
| −9 | Sister Meridian | Lens, +4% speed and −12% attack cooldown |

The original optional tower becomes three compulsory encounters. Each relic also restores up to four HP. The Reliquary fills 13 HP and adds one sword damage. Routes are authored, with moving platforms and rotating hazards. Combat and progression are separate from the original game's saves and rankings.

## Development

Open index.html in a modern browser or serve this directory with python3 -m http.server. WebGL is preferred. A lower-resolution CPU renderer takes over if WebGL fails to initialize. No build step or external runtime requests. GitHub Pages serves main at the root. Three.js r160 is vendored under the MIT license (THREE-LICENSE.txt).

Run **node test.cjs** from this directory. The test drives the actual simulation through all stages without teleporting the character, verifies the bounty and relics, then checks dash, pause, death and replay. It uses a stub renderer. Check rendering and multi-touch separately on a browser.

World geometry, character rigs, level layout, encounters, physics, audio and input live in game.js. The responsive HUD is in index.html.
