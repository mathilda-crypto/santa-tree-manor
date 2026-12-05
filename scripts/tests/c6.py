import asyncio
from playwright.async_api import async_playwright
async def st(pg): return await pg.evaluate("(s=>[s.mode,+s.x.toFixed(1),+s.z.toFixed(1),+s.v.toFixed(1),+s.h.toFixed(2)])(__manor.Car.state)")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':800,'height':500})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(10000); await pg.mouse.click(400,250)
        await pg.evaluate("__manor.jumpTo('garden','The carport')"); await pg.wait_for_timeout(3000)
        await pg.evaluate("__manor.Car.testAt(94, 132.6, -1.56)"); await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(300); print('turned', await st(pg))
        await pg.keyboard.down('ArrowUp')
        for i in range(24):
            await pg.wait_for_timeout(2000); s = await st(pg); print(i, s)
        await pg.keyboard.up('ArrowUp'); await pg.wait_for_timeout(2500); print('stopped', await st(pg))
        await pg.screenshot(path='/home/claude/c5.jpg', type='jpeg', quality=80)
        print(errs); await b.close()
asyncio.run(main())
