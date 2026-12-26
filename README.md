# Finé's 1531 world map, redrawn for today

Oronce Finé's double-heart world map of 1531, redrawn with modern coastlines in the same projection and inside the same ornamental frame.

**See it live: https://thiagopanda.github.io/fine-1531-modern/**

![Modern world map in Finé's double-heart projection](hearts.jpg)

## Files

| File | What it is |
| --- | --- |
| `index.html` | The comparison page |
| `world-today-hearts.png` | Finished double-heart map, 4500 px wide |
| `hearts-today.svg` | Double-heart map as vector, without the frame |
| `world-today-familiar.png`, `familiar-today.svg` | The same data in the Equal Earth projection |
| `original-1531.webp` | The 1531 print used for the frame and comparison |
| `source/` | Script and data that generate the two SVGs |

## Rebuild the SVGs

```bash
cd source
npm install
npm run build
```

`source/sheet.html` layers the double-heart SVG over the 1531 print. The PNGs and JPG are browser renders and are not produced by the script.

## Notes

- Each hemisphere uses a Werner (heart-shaped, equal-area) projection, centred on 48°E.
- Coastlines, borders, lakes, rivers and ice shelves come from [Natural Earth](https://www.naturalearthdata.com/), public domain. Borders follow its de facto lines, and some are disputed.
- Mountain marks are decorative and only roughly placed.
- The 73 million km² figure for the 1531 southern continent comes from a hand-traced outline and is approximate.
