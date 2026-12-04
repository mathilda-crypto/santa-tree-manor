# The Santa Tree Manor

A walkable 3D experience for The Santa Tree: a snowy night garden, the manor front, and the
Santa Tree Hall (twin staircases, curved balcony, chandelier, lit shelf niches, the Santa Tree).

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
| `web/index.html`, `web/app.js` | The walkthrough (garden, transitions, hall walking model with stairs and balcony) |
| `web/model/hall.json`, `web/model/h_tex_*.jpg` | The baked hall (geometry + baked lighting textures) |
| `web/decorate.js` | Step 1 of the game: every Santa Tree decoration stands on the niche shelves; take one and hang it on the hall tree (taking it off puts it back). Hidden quote cards, quote book, the wish pedestal. Saved in the visitor's browser only |
| `web/st/` | Reused from The Santa Tree: decoration catalogue and day plan (`deco*.js`), quote bank in 8 languages (`quotes.js`), photo cut-outs |
| `web/lib/` | Three.js and the add-ons it uses |
| `scripts/blender/helpers.py` | Building blocks used to script the hall in Blender (walls with openings, doors, mouldings) |
| `scripts/tools/glb_to_json.py` | Converts an exported .glb into the .json + .jpg form the page loads |

## Update pipeline
1. Edit the room in `manor_hall.blend` (kept in the 3D Manor House folder, not in git: large binary).
2. Bake and export to `hall.glb` (Claude runs this through the Blender MCP add-on).
3. `npx gltf-transform weld hall.glb a.glb && npx gltf-transform quantize a.glb b.glb`
4. `python3 scripts/tools/glb_to_json.py b.glb web/model/hall.json h_tex_`
5. Commit and publish.

## Coordinates
Blender (x, y, z) → Three.js (x, z, −y). The hall's front wall is at three z = +5.8, the rear
wall under the balcony at −10.05, balcony floor height 3.6 m.
