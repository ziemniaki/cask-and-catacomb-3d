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
