# Browser tests (Playwright)
Serve the site first: `cd web && python3 -m http.server 8765` (keep it running), then from here:
- `python3 allj.py` – every "Jump to" place loads without errors
- `python3 navt2.py` – 12 walking routes (slow machines: dining→kitchen may need `navt3.py`, which gives it more time)
- `python3 sw.py '[{"jump":"boutique|The travel room","x":-11,"z":1.9,"yaw":-1.57}]'` – screenshots to ~/v0.jpg …
- `galw.py` gallery walk, `doorw.py` doors open as you walk, `kit.py` the kitten, `lang.py` the language button
- `horses.py` – the picture horses in the stable: all three there, every pose loads (screenshot to ~/horses.jpg)
- `labels.py` – the prompt sits at the thing it belongs to, falls back to the bottom centre, and the click hints show

By default the tests run in Playwright's own Chromium with SwiftShader (no graphics card needed, slow).
On a Mac with Google Chrome installed, `MANOR_CHROME=1 python3 allj.py` uses Chrome and the real graphics card instead (fast, 60 fps).
Coordinates: forward = (sin yaw, −cos yaw); Blender (x, y, z) = three (x, z, −y).
