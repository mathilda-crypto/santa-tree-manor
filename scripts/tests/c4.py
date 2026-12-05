import asyncio
from playwright.async_api import async_playwright
async def st(pg): return await pg.evaluate("(s=>[+s.x.toFixed(1),+s.z.toFixed(1),+s.v.toFixed(1),+s.h.toFixed(2)])(__manor.Car.state)")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':800,'height':500})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(10000); await pg.mouse.click(400,250)
        await pg.evaluate("__manor.jumpTo('garden','The carport')"); await pg.wait_for_timeout(4000)
        await pg.keyboard.press('e'); await pg.wait_for_timeout(500)
        await pg.keyboard.down('ArrowUp')
        for i in range(12):
            await pg.wait_for_timeout(2000); print(i, await st(pg))
            if i == 6: await pg.screenshot(path='/home/claude/c4a.jpg', type='jpeg', quality=80)
        await pg.screenshot(path='/home/claude/c4b.jpg', type='jpeg', quality=80)
        await pg.keyboard.up('ArrowUp')
        print(errs); await b.close()
asyncio.run(main())
