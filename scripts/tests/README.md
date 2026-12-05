# Browser tests (Playwright + SwiftShader)
Serve the site first: `cd web && python3 -m http.server 8765` (keep it running), then from here:
- `python3 allj.py` – every "Jump to" place loads without errors
- `python3 navt2.py` – 12 walking routes (slow machines: dining→kitchen may need `navt3.py`, which gives it more time)
- `python3 sw.py '[{"jump":"boutique|The travel room","x":-11,"z":1.9,"yaw":-1.57}]'` – screenshots to ~/v0.jpg …
- `galw.py` gallery walk, `doorw.py` doors open as you walk, `kit.py` the kitten, `lang.py` the language button
Coordinates: forward = (sin yaw, −cos yaw); Blender (x, y, z) = three (x, z, −y).
