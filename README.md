# Moonrift Hunter

An open-world samurai action game that runs in the browser, on Windows and on Android. The island is shaped from real elevation data. Ten clockwork war machines guard the road north, and two more are hidden.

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

## Work on it
- `www/` is the game, in plain JavaScript modules with three.js. Serve it with `python3 -m http.server -d www` and open `index.html`.
- `CONTRACT.md` explains how the parts fit together.
- `hero/` sculpts every character. `dem/bake.py` shapes the island from elevation tiles.
- `tools/bundle.py www "dist/Moonrift Hunter.html"` makes the single Windows file (needs `npm i esbuild`).
- `android/` is the Android app. It loads the same `www/` folder.

## Credits
Terrain from NASA SRTM, courtesy of the U.S. Geological Survey, through Terrain Tiles on AWS. three.js (MIT). Zen Antique and Zen Kaku Gothic New (SIL Open Font License). Licences are in `licenses/`.
