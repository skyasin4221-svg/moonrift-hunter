# Moonrift Hunter

You play Ren, in his Crescent armour. An open-world samurai action game that runs in the browser, on Windows and on Android. The island is shaped from real elevation data. Ten clockwork war machines guard the road north, and two more are hidden.

A story in chapters with 24 main and 12 side missions, daily and short missions, training with Master Toru, a base to build and defend, animals to tame, festival games, and online play for two. There are 14 weapons to find and compare, three skill trees, changing weather, breakable pots and grass you can cut. Everything can be played alone or as a pair.

## Play
Download `dist/Moonrift Hunter.html` and double-click it. It opens in Edge or Chrome.

| Key | Action |
| --- | --- |
| W A S D, mouse | Move, look |
| Left mouse or J | Light attack |
| Right mouse or L | Heavy attack |
| Q or K | Guard. Tap late to parry |
| Space | Dodge. Twice to roll |
| 1 to 4 | Stances |
| E, H, V, M | Use, horse, guiding wind, map |
| F, G, R | Kunai, bow, heal |
| I | Bag. Drag things to sort them or to the quick bar |

Press again just as a swing ends to strike in rhythm. Fighting speed, Full HD, graphics and difficulty are in the pause menu.

To play together, choose Play together. One player hosts and sends the six letter code, the other types it in.

## Work on it
- `www/` is the game, in plain JavaScript modules with three.js. Serve it with `python3 -m http.server -d www` and open `index.html`.
- `CONTRACT.md` explains how the parts fit together.
- `hero/` sculpts every character. `dem/bake.py` shapes the island from elevation tiles.
- `tools/bundle.py www "dist/Moonrift Hunter.html"` makes the single Windows file (needs `npm i esbuild`).
- `android/` is the Android app. It loads the same `www/` folder.

## Credits
Terrain from NASA SRTM, courtesy of the U.S. Geological Survey, through Terrain Tiles on AWS. three.js (MIT). PeerJS (MIT). Barlow and Cormorant Garamond (SIL Open Font License). Music by Kevin MacLeod and Rafael Krux from FreePD, nature recordings from Freesound (all CC0). Licences are in `licenses/`.
