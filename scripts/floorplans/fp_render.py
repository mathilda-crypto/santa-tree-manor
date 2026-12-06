import asyncio, json, base64
from playwright.async_api import async_playwright
PPM = 90   # pixels per metre
M = 0.7    # margin round each room (m)
ROOMS = [  # id, title, level, x0, z0, x1, z1, floor y, cut height above floor
 ('hall', 'The hall (ground floor)', 0, -9.5, -10.4, 9.5, 6.2, 0, 3.25),
 ('dining', 'The dining room', 0, -18.5, -2.0, -9.5, 5.8, 0, 3.2),
 ('kitchen', 'The kitchen', 0, -18.5, -11.4, -9.5, -2.2, 0, 3.2),
 ('salon', 'The Christmas salon', 0, 9.5, -2.0, 18.5, 5.8, 0, 3.2),
 ('library', 'The library', 0, 9.5, -11.4, 18.5, -2.2, 0, 3.2),
 ('studio', 'The studio (Christmas cards)', 0, -8.9, -14.2, -1.45, -10.3, 0, 2.75),
 ('stones', 'The stone room', 0, 3.25, -13.25, 6.13, -10.3, 0, 2.75),
 ('upper', 'Upstairs: the balcony and the galleries', 1, -11.0, -12.8, 11.0, 6.2, 3.6, 2.9),
 ('bedroom', 'The white bedroom', 1, -18.5, -11.4, -10.9, -2.2, 3.6, 3.45),
 ('travel', 'The travel room', 1, -18.5, -2.0, -10.9, 5.8, 3.6, 3.45),
 ('xin', 'The X-In room', 1, 10.9, -11.4, 18.5, -2.2, 3.6, 3.45),
 ('tfd', 'The Think, Feel & Dream room', 1, 10.9, -2.0, 18.5, 5.8, 3.6, 3.45),
 ('ground_all', 'Ground floor', 0, -18.7, -14.4, 18.7, 6.2, 0, 3.2),
 ('upper_all', 'Upstairs', 1, -18.7, -14.4, 18.7, 6.2, 3.6, 3.45),
]
JS = """async ([x0,z0,x1,z1,yTop,yFloor,W,H]) => {
  const T = __manor.THREE, S = __manor.boutique;
  if (!window.__fpR) { const c = document.createElement('canvas'); window.__fpR = new T.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true }); window.__fpR.outputColorSpace = T.SRGBColorSpace; window.__fpR.toneMapping = T.ACESFilmicToneMapping; window.__fpR.toneMappingExposure = 1.05; }
  const R = window.__fpR; R.setPixelRatio(1); R.setSize(W, H, false);
  const cam = new T.OrthographicCamera(x0, x1, -z0, -z1, 0.01, yTop - yFloor + 0.4);   // looking straight down: +x right, +z (the front garden) at the bottom
  cam.position.set(0, yTop, 0); cam.up.set(0, 0, -1); cam.lookAt(0, yFloor - 1, 0); cam.updateProjectionMatrix();
  // with up = -z, screen up is -z (the back of the house) and the frustum's top/bottom are in camera space: top = -z0? use explicit bounds below
  cam.left = x0; cam.right = x1; cam.top = -z0; cam.bottom = -z1; cam.updateProjectionMatrix();
  const fog = S.fog; S.fog = null; const bg = S.background; S.background = new T.Color(0xf4f1ea);
  const amb = new T.AmbientLight(0xffffff, 0.9); S.add(amb);
  // rooms that only switch on when you are inside: show what lies in this box for the picture
  const shown = [], bb = new T.Box3();
  for (const c of S.children) { if (c.visible) continue; bb.setFromObject(c); if (!isFinite(bb.min.x)) continue; const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2; if (cx > x0 && cx < x1 && cz > z0 && cz < z1 && bb.max.y > yFloor) { c.visible = true; shown.push(c); } }
  const hid = []; S.traverse(o => { if (o.visible && /^(Canopy|Drapes|Crown|Chandelier|TFD_Chandelier|Woven_Pendant|Glass_Pendant)$/.test(o.name)) { o.visible = false; hid.push(o); } });   // overhead things that would hide the floor
  R.render(S, cam); S.remove(amb); shown.forEach(c => c.visible = false); hid.forEach(o => o.visible = true); S.fog = fog; S.background = bg;
  return R.domElement.toDataURL('image/png'); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={"width":800,"height":500})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto("http://localhost:8765/index.html"); await pg.wait_for_timeout(4000)
        await pg.evaluate("__manor.jumpTo('boutique','Entrance')")
        for i in range(90):
            if await pg.evaluate("!!document.querySelector('#paintPanel')"): break
            await pg.wait_for_timeout(1000)
        await pg.wait_for_timeout(15000)   # every room's models loaded
        import sys
        only = sys.argv[1:]
        meta = json.load(open('/home/claude/fp/meta.json')) if only else {}
        for rid, title, lv, x0, z0, x1, z1, fy, cut in ROOMS:
            if only and rid not in only: continue
            X0, Z0, X1, Z1 = x0 - M, z0 - M, x1 + M, z1 + M
            ppm = 45 if rid.endswith('_all') else PPM
            W, H = round((X1 - X0) * ppm), round((Z1 - Z0) * ppm)
            await pg.evaluate(f"__manor.hall.level = {lv}")
            url = await pg.evaluate(JS, [X0, Z0, X1, Z1, fy + cut, fy, W, H])
            open(f'/home/claude/fp/{rid}.png','wb').write(base64.b64decode(url.split(',')[1]))
            meta[rid] = dict(title=title, level=lv, box=[X0, Z0, X1, Z1], room=[x0, z0, x1, z1], floor=fy, ppm=ppm, size=[W, H]); print(rid, W, H)
        json.dump(meta, open('/home/claude/fp/meta.json','w'), indent=1); print(errs[:3]); await b.close()
asyncio.run(main())
