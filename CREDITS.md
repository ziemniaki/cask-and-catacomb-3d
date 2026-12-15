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

The AI-generated atlas `underworld.jpg` supplies sixteen tiles sampled at 128 × 128 for the pits, animals, creatures, clothing and architecture. The game builds and animates the new creatures in code.

## The city above

The AI-generated texture atlas `city.jpg` supplies the riverside city, the aqueduct, the astronomical dial and the cat-and-keys heraldry. Each tile loads at 256 × 256. The carpet, clock inlay and embroidered back panel share those textures. The game draws the lamp halos and builds the lanterns and clock hands in code.

## The king’s mint

The generated atlas `mint.jpg` supplies the crowned skull coin, wet quay slate, dock boards and shield. `crown.jpg` uses its first tile for the gold counter. The new melee poses come from the KayKit assets credited above. The game synthesizes the Tavern keyboard and impact sounds locally.

## Dungeon ensemble

`consort.mp3` contains edited recordings by Versilian Studios, released under CC0.

- [Versilian Community Sample Library](https://github.com/sgossner/VCSL/tree/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e) — Flemish harpsichord (HarpsiRH Far round robin 1, Low C2, E2, A♯2, D3, G♯3, C4, E4, A♯4, C5 and High C♯3, E3, D4, G♯4, C5, E5, A♯5, C6), French Harpsi2 C4 main mic release, Tamb1 hit and shake, BDrumNew hit.
- [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e) — LDFlute non-vibrato sustains C4 and C5 and Cello Section pizzicato C1.

The edits include trimming, fades, mono conversion, gain matching and resampling. The keyboard combines the low and high stops at octave spacing with a 4 ms offset and a brighter attack. A second version of the drum combines saturation with a descending synthesized pitch. The game sequences individual notes at runtime.
