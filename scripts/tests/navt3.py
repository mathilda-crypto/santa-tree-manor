import asyncio, json
from playwright.async_api import async_playwright
TESTS = [  # name, scene jump, start (x,z,yaw,level), seconds forward, check js
 #("hall -> dining room", "boutique|Entrance", (-7.5, 0.4, -1.5708, 0), 3.5, "__manor.player.x < -10"),
 #("hall -> salon", "boutique|Entrance", (7.5, 0.4, 1.5708, 0), 3.5, "__manor.player.x > 10"),
 ("dining -> kitchen", "boutique|Entrance", (-14.0, 0.6, 0, 0), 5.0, "__manor.player.z < -2.6"),
 #("kitchen -> dining", "boutique|Entrance", (-14.0, -3.2, 3.1416, 0), 3.0, "__manor.player.z > -1.5"),
 #("salon -> library", "boutique|Entrance", (13.6, -1.0, 0, 0), 3.0, "__manor.player.z < -2.6"),
 #("library -> hall door", "boutique|Entrance", (11.5, -7.97, -1.5708, 0), 3.5, "__manor.player.x < 9.3"),
 #("hall: past the fireplace to the back", "boutique|Entrance", (4.5, -2.0, 0, 0), 3.0, "__manor.player.z < -5"),
 #("upstairs: balcony -> west rooms", "boutique|Balcony", (-7.5, -9.3, -1.5708, 1), 3.5, "__manor.player.x < -10"),
 #("upstairs: balcony -> east rooms", "boutique|Balcony", (7.5, -9.3, 1.5708, 1), 3.5, "__manor.player.x > 10"),
 #("garden -> west side house", "garden|Main path", (-23.1, 2.8, 0, 0), 3.0, "__manor.player.z < -1"),
 #("garden -> east side house", "garden|Main path", (23.1, 2.8, 0, 0), 3.0, "__manor.player.z < -1"),
 #("garden path -> front doors", "garden|Main path", (0, 12, 0, 0), 6.0, "__manor.player.z < 8"),
]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**(dict(channel="chrome", args=["--use-angle=metal","--enable-gpu","--ignore-gpu-blocklist"]) if __import__("os").environ.get("MANOR_CHROME") else dict(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])))
        pg = await b.new_page(viewport={"width":800,"height":500})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://localhost:8765/index.html"); await pg.wait_for_timeout(4000)
        await pg.evaluate("__manor.jumpTo('boutique','Entrance')")
        for i in range(60):
            if await pg.evaluate("!!document.querySelector('#paintPanel')"): break
            await pg.wait_for_timeout(1000)
        await pg.wait_for_timeout(2000)
        ok = 0
        for name, jump, (x,z,yaw,lv), sec, check in TESTS:
            sc = jump.split('|')[0]
            if await pg.evaluate("__manor.active") != sc:
                await pg.select_option("#jump", jump); await pg.wait_for_timeout(6000)
            await pg.evaluate(f"Object.assign(__manor.player,{{x:{x},z:{z},yaw:{yaw}}}); __manor.hall.level={lv}; __manor.hall.onStair=false;")
            await pg.wait_for_timeout(800)
            await pg.focus("#c"); await pg.keyboard.down("KeyW"); await pg.wait_for_timeout(int(sec*1000)); await pg.keyboard.up("KeyW")
            res = await pg.evaluate(check); pos = await pg.evaluate("[__manor.player.x.toFixed(2), __manor.player.z.toFixed(2)]")
            ok += res; print(('PASS ' if res else 'FAIL ') + name, pos)
        print(f"{ok}/{len(TESTS)}", errs[:3]); await b.close()
asyncio.run(main())
