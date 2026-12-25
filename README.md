<div align="center">

# Slay Bells: New York

**A 3D open-world Santa game that runs in the browser.**

![three.js r160](https://img.shields.io/badge/three.js-r160-000000?logo=threedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20modules-F7DF1E?logo=javascript&logoColor=black)
![Platforms: desktop and mobile](https://img.shields.io/badge/platforms-desktop%20%7C%20mobile-2ea44f)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[![Play now](https://img.shields.io/badge/%E2%96%B6%20PLAY%20NOW-e3352b?style=for-the-badge)](https://slay-bells.vercel.app)

[![Slay Bells: New York trailer preview](docs/media/trailer-preview.gif)](docs/media/trailer.mp4)

**[Watch the full trailer](docs/media/trailer.mp4)** (40 seconds, with sound)

**[Read how it was made](https://thedeveloperstory.com/2026/12/26/i-built-a-3d-santa-game-with-claude-opus-5-6/)** on The Developer Story

</div>

## Overview

It is Christmas Eve in a snowy New York, and Santa has ten doors to visit before sunrise. Check the list at each one: good neighbors get a gift, and drug lords get a slap.

Travel on foot, by car or by flying sleigh through Harlem, Midtown, Central Park and Brooklyn. A full night lasts about 14 minutes of play.

## Screenshots

| | |
|:---:|:---:|
| ![Santa's sleigh flying over Manhattan](docs/media/sleigh.jpg) | ![Santa giving a present to a neighbor](docs/media/gift.jpg) |
| ![A taxi chased by police cars](docs/media/chase.jpg) | ![The sleigh crossing a bridge in a blizzard](docs/media/bridge.jpg) |

## Features

- **Ten deliveries:** six nice and four naughty residents, each with their own story and dialogue.
- **Open city:** traffic, pedestrians, breakable street furniture, and railings and car hoods to vault.
- **Flying sleigh:** fly on magic, which recharges on the ground and with cookies.
- **Police heat:** a five-star wanted level that fades once you get out of sight.
- **Winter survival:** blizzards cut visibility and drain warmth. Street fires restore it.
- **Synthesized audio:** the carols and sound effects are generated in the browser.

## Getting started

Play online at **[slay-bells.vercel.app](https://slay-bells.vercel.app)**, or run the game locally.

Clone or download this repository and start a local web server in its folder. With Python 3:

```bash
python3 -m http.server
```

Then open <http://localhost:8000> in a recent browser with WebGL 2. Opening `index.html` directly does not work, because browsers block JavaScript modules on `file://` pages.

An internet connection is required, because three.js and the fonts load from public CDNs.

If the game runs slowly, choose **Low** graphics on the title or pause screen. Settings and your best score are saved in the browser.

## Controls

| Input | Action |
|---|---|
| <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | Move or drive |
| Mouse | Look around |
| <kbd>Shift</kbd> | Sprint, vault or boost |
| <kbd>Space</kbd> | Jump, fly up or handbrake |
| <kbd>C</kbd> | Fly down |
| <kbd>E</kbd> | Knock, ride or drive |
| Left click | Throw a snowball |
| <kbd>F</kbd> or right click | Slap |
| <kbd>G</kbd> | Whistle for the sleigh |
| <kbd>Tab</kbd> | Switch to the next stop |
| <kbd>M</kbd> | Open the city map |
| <kbd>R</kbd> | Turn the radio on or off |
| <kbd>P</kbd> or <kbd>Esc</kbd> | Pause |

On-screen touch controls appear on phones and tablets.

## Development

The game is plain HTML, CSS and JavaScript modules, with no build step or package manager. Edit a file and reload the page to see the change. `src/main.js` is the entry point.

### Project structure

| Path | Contents |
|---|---|
| `index.html` | Page markup and three.js import map |
| `css/style.css` | Styles for the HUD, menus and screens |
| `data/` | Motion clips and photo textures |
| `docs/media/` | Trailer and README images |
| `src/core.js` | Renderer, quality settings, geometry helpers |
| `src/map.js` | City layout, collisions, route finding |
| `src/chars.js`, `src/outfits.js` | Characters, poses, clothes |
| `src/materials.js` | Shaders and generated textures |
| `src/world.js` | Buildings, park, bridge, street furniture |
| `src/vehicles.js` | Cars, sleigh, reindeer |
| `src/fx.js`, `src/real.js` | Snow, lights, motion blur, breakable props, vaulting |
| `src/audio.js` | Music and sound effects |
| `src/game.js` | Gameplay, deliveries, police, NPCs |
| `src/ui.js`, `src/main.js` | HUD, menus, input, main loop |

## Deployment

The game is a static site and has no build step. Any static host can serve it. On Vercel, import the repository and choose **Other** as the framework preset.

## Credits

- [three.js](https://threejs.org) r160 (MIT), loaded from jsDelivr.
- Brick and water textures come from the three.js examples.
- Walk, run and gesture motion is converted from the Mixamo characters in the three.js examples.
- *Jingle Bells*, *Deck the Halls* and *Carol of the Bells* are played by the game's own synthesizer.

## License

The code is released under the [MIT License](LICENSE). The third-party motion data and textures in `data/`, listed under [Credits](#credits), remain under their original terms.
