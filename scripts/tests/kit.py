import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**(dict(channel="chrome", args=["--use-angle=metal","--enable-gpu","--ignore-gpu-blocklist"]) if __import__("os").environ.get("MANOR_CHROME") else dict(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]))); pg = await b.new_page(viewport={'width':1000,'height':620})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(4000)
        await pg.screenshot(path=__import__("os").path.expanduser('~/k0.png'))
        await pg.mouse.click(500,300); await pg.wait_for_timeout(1500)
        await pg.evaluate("Object.assign(__manor.player,{x:0,z:16,yaw:0,pitch:-0.25}); __manor.Kitten.comeOut(0.6,12.5)"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path=__import__("os").path.expanduser('~/k1.png')); print(await pg.evaluate("__manor.Kitten.state()"))
        await pg.evaluate("Object.assign(__manor.player,{z:14.5})"); await pg.wait_for_timeout(1200)
        print(await pg.evaluate("__manor.Kitten.state()")); await pg.screenshot(path=__import__("os").path.expanduser('~/k2.png'))
        await pg.wait_for_timeout(2500); print(await pg.evaluate("__manor.Kitten.state()"))
        print(errs); await b.close()
asyncio.run(main())
