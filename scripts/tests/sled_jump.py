import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':1000,'height':640})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(12000); await pg.mouse.click(500,320); await pg.wait_for_timeout(500)
        D = await pg.evaluate("__manor.Sled.DRIFTS.map(d=>[+d.x.toFixed(1),+d.z.toFixed(1),+d.dir.toFixed(2)])"); print('drifts', D)
        d = D[0]
        # sit 14 m before the drift, facing up it, at speed
        await pg.evaluate(f"(()=>{{const d={json.dumps(d)}; const fx=Math.sin(d[2]), fz=-Math.cos(d[2]); __manor.Sled.testAt(d[0]-fx*16, d[1]-fz*16, d[2], 22)}})()")
        await pg.keyboard.down('ArrowUp')
        ys=[]
        for i in range(14):
            await pg.wait_for_timeout(250); ys.append(await pg.evaluate("[+__manor.Sled.state.y.toFixed(2), __manor.Sled.state.air, +__manor.Sled.state.v.toFixed(1)]"))
            if i==5: await pg.screenshot(path='/home/claude/j1.jpg', type='jpeg', quality=80)
            if i==8: await pg.screenshot(path='/home/claude/j2.jpg', type='jpeg', quality=80)
        print(ys)
        await pg.keyboard.up('ArrowUp')
        # a wide view of the hills from a crest
        await pg.evaluate("__manor.Sled.testAt(20, -105, 0.4, 0)"); await pg.wait_for_timeout(500)
        await pg.evaluate("__manor.Sled.state.camPitch=0.35"); await pg.wait_for_timeout(2000)
        await pg.screenshot(path='/home/claude/j3.jpg', type='jpeg', quality=80)
        await pg.evaluate("__manor.Sled.testAt(40, -40, -0.7, 0)"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/home/claude/j4.jpg', type='jpeg', quality=80)
        print(errs[:5]); await b.close()
asyncio.run(main())
