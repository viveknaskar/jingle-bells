# Slay Bells: New York

A 3D open-world Santa game that runs in the browser. It is Christmas Eve in a snowy New York. You have ten doors and one night. Good neighbors get a gift. Drug lords get a slap.

## Play

Open `index.html` in a recent browser. It needs internet to load three.js and the fonts.

## Controls

| Key | Action |
|---|---|
| WASD, mouse | Move or drive, look |
| Shift | Sprint, vault, boost |
| Space / C | Jump or fly up / fly down |
| E | Knock, ride, drive |
| F | Slap |
| Click | Throw a snowball |
| G | Whistle for the sleigh |
| Tab / M | Switch stop / city map |
| R | Radio |

Touch controls appear on phones.

## Change the game

The code is in `src/`. `index.html` is built from it, so edit `src/` and then run:

```bash
python3 build.py
```

| File | What it holds |
|---|---|
| `00_core.js` | Renderer, quality settings, geometry helpers |
| `05_map.js` | City layout, collisions, route finding |
| `10_chars.js`, `11_outfits.js` | Characters, poses, clothes |
| `20_materials.js` | Shaders and generated textures |
| `30_world.js` | Buildings, park, bridge, street furniture |
| `40_vehicles.js` | Cars, sleigh, reindeer |
| `45_fx.js`, `48_real.js` | Snow, lights, motion blur, breakable props, vaulting |
| `47_audio.js` | Music and sound effects |
| `50_game.js` | Gameplay, deliveries, police, NPCs |
| `60_ui.js`, `90_main.js` | HUD, menus, input, main loop |

## Deploy

It is a static site with no build step on the server. On Vercel, import the repo and choose "Other" as the framework.

## Credits

- [three.js](https://threejs.org) r160 (MIT), loaded from jsDelivr
- Brick and water textures come from the three.js examples
- Walk, run and gesture motion is converted from the Mixamo characters in the three.js examples
- Jingle Bells, Deck the Halls and Carol of the Bells are played by the game's own synth
