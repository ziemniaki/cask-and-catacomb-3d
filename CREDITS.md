# Character assets

Kay Lousberg's KayKit packs are released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

- [Adventurers 1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/tree/672074b73ba276876a19e8816ecdc5241817ab47/addons/kaykit_character_pack_adventures/Characters/gltf) supplies Rogue_Hooded.glb, Rogue.glb and rogue_texture.png. The hooded rogue plays the explorer. The unhooded model supplies the zombie body.
- [Skeletons 1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0/tree/15b62b9bad122f72926c10fb14d622c73819fa54/addons/kaykit_character_pack_skeletons/Characters/gltf) supplies Skeleton_Minion.glb and skeleton_texture.png.

The game uses edited proportions, vertex colours sampled from the original gradient textures, additional joint geometry, retimed clips and a custom pose blend. The game positions the blade and samples contact using the animated wrist. The original Cask & Catacomb rig remains on the three armoured wardens.

## Rebuilding the character bundle

The game serves actors.js directly. Rebuilding is optional. Place the five source assets listed above in a temporary directory, copy pack-actors.mjs there and run the following with Node 22 or later and ImageMagick installed.

```sh
npm install three@0.160.1
node pack-actors.mjs
```

Copy actors.js back into the game directory. No source GLBs, package manager or external services are needed in the browser.

## Environment assets

Kay Lousberg’s [KayKit Dungeon Remastered](https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0/tree/b0ca9bd96a8072ab36a3a5464f00ed1e06a16d07/addons/kaykit_dungeon_remastered/Assets/gltf) supplies 14 CC0 models including furniture, bottles, banners, candles and masonry. The game uses quantized geometry and sampled vertex colours with a darker palette. The new chapel.jpg atlas contains original AI-generated textures for timber, stained glass, skull niches and an overgrown tomb.

To rebuild props.js with the dependencies above, place pack-props.mjs in the game directory and run the following there, substituting the path to the downloaded pack.

```sh
node pack-props.mjs /path/to/addons/kaykit_dungeon_remastered/Assets/gltf
```

## Undead textures and level design references

The four original AI-generated tiles in dead.jpg depict skull and zombie faces, bone and torn burial linen. The runtime projects these onto the articulated heads and bodies of the undead. The KayKit animation sources above still drive the poses.

- [The Level Design Book, Verticality](https://book.leveldesignbook.com/process/layout/flow/verticality) informed the use of distinct elevations to orient the player.
- [Mark Haigh-Hutchinson, Fundamentals of Real-Time Camera Design](https://media.gdcvault.com/gdc05/slides/GD_Haigh-Hutchinson_FundamentalsReal-TimeCameraDesign2.pdf) informed the treatment of jumps and obstructed views.

## The underworld

The original [enemy roster](https://github.com/ziemniaki/cask-and-catacomb/blob/5eebd7b3246f7c19cabbd0f7e4cd6543c29af114/src/content.js) and [combat logic](https://github.com/ziemniaki/cask-and-catacomb/blob/5eebd7b3246f7c19cabbd0f7e4cd6543c29af114/src/combat.js) inform the Ash Wraith’s flank attack and the Minotaur’s charge and wall stun.

The AI-generated atlas `underworld.jpg` supplies sixteen tiles for the pits, animals, creatures, clothing and architecture. The game builds and animates the new creatures in code.

## The city above

The AI-generated texture atlas `city.jpg` supplies the riverside city, the aqueduct, the astronomical dial and the cat-and-keys heraldry. Each tile loads at 128 × 128. The carpet, clock inlay and embroidered back panel share those textures. The game draws the lamp halos and builds the lanterns and clock hands in code.

## The king’s mint

The generated atlas `mint.jpg` supplies the crowned skull coin, wet quay slate, dock boards and shield. `crown.jpg` uses its first tile for the gold counter. The new melee poses come from the KayKit assets credited above. The game synthesizes the Tavern keyboard and impact sounds locally.

## The Black Office

The original score uses edited CC0 recordings by Versilian Studios in `consort.mp3`.

- [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e) — Rode Man3Open organ 13 and 25, cello section susvib C1, trem C1/C3 and spic C1, tenor trombone A♯0, LDFlute susNV C4, gongHit f, gongscrape mf, metal_hit10, Anvil Hit1, timpsnare fff and susCymb1 hitstick f.
- [Versilian Community Sample Library](https://github.com/sgossner/VCSL/tree/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e) — Flemish harpsichord Low D3 and High D4 and BDrumNew hit.

The bank includes filtered, retuned and reversed recordings alongside synthesized choir vowels, bowed tones, distorted plucked strings, tolling bells, sub bass and clipped kicks. The game generates a stereo room response and sequences the music at runtime.

## The gallows atlas

`gallows.jpg` is an original generated 4×4 atlas. Its sixteen tiles supply the explorer’s mask and hood, Slime and Tick-Drone skins, organs and teeth, the hanging prisoners, launch seals, furnace masonry, crates, strongboxes, banners and blade embers.

## Packed textures

The game loads `sheet.webp`, a compressed derivative of vault, depths, chapel, dead, underworld, city, mint and gallows. Both renderers use the same 32, 64 and 128 pixel tiles. The original JPEGs remain available for rebuilding the sheet. The standalone Choir Loft also uses `underworld.jpg` as its backdrop.

The Hollow Canopy uses an original AI-generated texture sheet, `votive.webp`,
for the carved mask and court ornament. The game slices it into four
low-resolution textures shared by WebGL and Canvas.

The original AI-generated sheets `thicket.webp` and `brood.webp` supply
forest soil, bark, foliage, carved ruins and insect textures in the Hollow
Canopy. Each sheet loads on first entry and supplies four 128 or 256 pixel
maps. Both renderers use the same cutout mask for the fern leaves.

### The Unseeing King

Original AI-generated artwork for the throne room includes the king and
apse (`sovereign.webp`), the side windows (`casement.webp`) and the
masonry, iron and bloodied mechanism textures (`tribunal.webp`).
The king is mapped onto a sculpted relief shared by both renderers.

### The Court of Teeth

The new AI-generated texture sheet `regalia.webp` supplies the skull,
gilt armour, velvet and bone surfaces. The seated lich, sceptre, throne,
hanging figures and moving mechanisms use original in-engine geometry.
The court also uses `casement.webp` and `tribunal.webp` from Bonus 1.


## The Wall

The prologue uses the game's own meshes and texture atlases, with new articulated models for the thieves and mechanical bird. The original instrumental bed was generated with OpenAI Sound. The clockwork, chamber echoes, knocks and four-note bell responses were synthesized and mixed for this sequence. The opening mix is distributed as wall.mp3.

The AI-generated texture atlas `keepsakes.webp` supplies the wedding portrait, the skull lock, the captive soul and the illuminated register. The animated prisoner, cage, ferry, hanging books and writing desk use original in-engine geometry. The bird shares its model with the prologue.

## Dame Vesper · Registrar of the Dead

The film uses the in-game doll, metalwork, skulls and bell tower materials. The press, bound soul and articulated jaw were made for this scene. The original wordless performances and clockwork effects were generated with OpenAI Sound. The film mix in `registrar.mp3` adds layered pitch shifts, mechanical repeats, resonant bell strikes and room reflections. `vesper.mp3` holds the short gameplay cues.

Vesper’s Bindery reuses the film’s press and the clockwork sounds from `vesper.mp3`. The conveyors, skull lifts and sealed volumes use original in-engine geometry and the existing Belfry textures.

## The Dowager and the Red Gallery

The three coronation portraits and the eagle in `dynasty.webp` were generated with OpenAI image generation for this game. The Mint and the Gallery use the same four-panel atlas. Blood Money and The King’s Hand use real-time scene geometry, the original wedding figures, the game’s knight and locally synthesized sound effects.

Ash’s eagle cheek guards and weathered steel use only the metal tiles of `ash.webp`, generated with OpenAI image generation. His mask, jaw, teeth and bell are modelled in the engine.
