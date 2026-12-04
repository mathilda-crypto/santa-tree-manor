# The Santa Tree Manor

A walkable 3D experience for The Santa Tree: a snowy night garden, the manor front, and the
Santa Tree Hall (twin staircases, curved balcony, crystal chandelier, lit cabinets, the Santa Tree), styled as a Swedish manor house (herrgård).

- **Live preview:** https://claude.ai/artifact/TQvhGkm8KTr9m3Qa3XCJ8G (private until shared)
- **Engine:** Three.js 0.170 (bundled in `web/lib`, no CDN needed)
- **Rooms:** modelled in Blender 5.3, lighting baked into textures, exported as glTF

## Run locally
Browsers will not load the model from a file opened directly, so serve the folder:

```
npx serve web
```
then open the address it prints.

## Controls
Drag to look · WASD / arrow keys to walk · Shift (or "Fast walk") to go faster · E or the
on-screen button to open doors · "Jump to" for quick viewpoints. Every door and the forest
edge fade to black before the next place.

## Folder layout
| Path | What it is |
|---|---|
| `web/index.html`, `web/app.js` | The walkthrough (garden, transitions, hall walking model with stairs and balcony, swinging doors) |
| `web/model/hall.json`, `web/model/h_tex_*.webp` | The baked hall: compressed geometry + baked lighting textures (about 9 MB together) |
| `web/decorate.js` | Step 1 of the game: every Santa Tree decoration stands in the cabinets; take one and hang it on the hall tree (taking it off puts it back). Hidden quote cards, quote book, the wish pedestal. Saved in the visitor's browser only |
| `web/dove.js` | The dove globe on the wish pedestal: the glass cracks and bursts, the dove flies up into the dome (from Dove-Globe-Flight-3D.html) |
| `web/furniture.js` | Sapphire velvet sofa and Santa sleigh glass table (drag them round the ground floor, double-click turns them), the velvet prayer book with its page viewer, balcony bouquets, walnut chest |
| `web/bookcases.js` | The eight Swedish manor bookcases: glass door and two drawers that open; decorations on the shelves, hidden quote cards in some drawers |
| `web/lift.js` | The lift behind the middle doors (olive cabin, slow ride) and Santa's private gift room below (photo room from thesantatree.com, `web/st/giftroom/`) |
| `web/st/` | Reused from The Santa Tree: decoration catalogue (`deco*.js`), quote bank in 8 languages (`quotes.js`), photo cut-outs |
| `web/lib/` | Three.js, the add-ons it uses, and the geometry decoder (`meshopt_decoder_reference.js`, plain JavaScript) |
| `scripts/blender/helpers.py` | Building blocks used to script the hall in Blender (boxes, walls with openings, mouldings) |
| `scripts/blender/herrgard_a.py`, `herrgard_b.py` | The Swedish manor (herrgård) restyle: sage walls with white panels and gold lines, blue frieze, one-piece walls/floor/balcony (no seams), front wall with eight windows and gold curtains, green cabinets, stair spandrels, crystal chandelier with candles, ceiling rose, sconces, mirrors, consoles, benches |
| `scripts/blender/herrgard_c.py` | Review changes: plain walls (panels removed), grey-blue doors |
| `scripts/blender/herrgard_d.py` | Even light in every cabinet (a soft light per compartment) |
| `scripts/blender/herrgard_e.py` | The old cabinets and the glass cloche leave the baked room (the bookcases and the dove globe live in the page) |
| `scripts/blender/bake_web.py` | Merges the hall per material, removes faces nobody can see, unwraps, bakes the light and exports `hall.glb` |
| `scripts/tools/pack.mjs` | Cleans the baked textures, compresses geometry (meshopt) and textures (WebP) and writes `web/model` |

## Update pipeline
1. Edit the room in `manor_hall.blend` (kept in the 3D Manor House folder, not in git: large binary).
2. In Blender, run `scripts/blender/bake_web.py` (about 10 minutes on an M-series Mac). It writes `web_export/hall.glb`
   and saves the baked copy as `manor_hall_web.blend`. Claude runs this through the Blender MCP add-on.
3. `cd scripts/tools && npm install && node pack.mjs /path/to/hall.glb ../../web/model`
4. Commit and publish.

## Hosting
Upload the whole `web/` folder. Nothing needs a server-side language. First visit downloads about 12 MB
(hall 9 MB, decoration catalogue 1.2 MB, Three.js 1.3 MB); with gzip/brotli switched on at the host the
text files shrink further.

## Coordinates
Blender (x, y, z) → Three.js (x, z, −y). The hall's front wall is at three z = +5.8, the rear
wall under the balcony at −10.05, balcony floor height 3.6 m.
