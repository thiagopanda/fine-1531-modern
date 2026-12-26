# Finé's 1531 world map, redrawn for today

Oronce Finé's double-heart world map of 1531, redrawn with modern coastlines in the same projection and inside the same ornamental frame.

**See it live: https://thiagopanda.github.io/fine-1531-modern/**

![Modern world map in Finé's double-heart projection](hearts.jpg)

The page also folds the two hearts into a turning globe, with today's map or the 1531 one on it.

![The modern map as a globe](globe-still.jpg)

## Files

| File | What it is |
| --- | --- |
| `index.html` | The comparison page |
| `world-today-hearts.png` | Finished double-heart map, 4500 px wide |
| `hearts-today.svg` | Double-heart map as vector, without the frame |
| `world-today-familiar.png`, `familiar-today.svg` | The same data in the Equal Earth projection |
| `globe.js` | The folding globe, plain WebGL2 with no libraries |
| `globe-today.jpg`, `globe-still.jpg` | Label-free map for the globe, and a still for browsers without WebGL2 |
| `original-1531.webp` | The 1531 print used for the frame and comparison |
| `source/` | Script and data that generate the SVGs |

## Rebuild the SVGs

```bash
cd source
npm install
npm run build
```

`source/sheet.html` layers the double-heart SVG over the 1531 print. The build also writes `globe-today.svg`, the source of `globe-today.jpg`. The PNGs and JPGs are browser renders and are not produced by the script.

## Notes

- The fold bends the paper onto a sphere of curvature k, giving each parallel its true length: angle = λ·sin(c)·k / sin(k·c), where c is the distance from the pole. At k = 0 that is Finé's projection, at k = 1 the globe, and areas stay true in between.
- Each hemisphere uses a Werner (heart-shaped, equal-area) projection, centred on 48°E.
- Coastlines, borders, lakes, rivers and ice shelves come from [Natural Earth](https://www.naturalearthdata.com/), public domain. Borders follow its de facto lines, and some are disputed.
- Mountain marks are decorative and only roughly placed.
- The 73 million km² figure for the 1531 southern continent comes from a hand-traced outline and is approximate.
