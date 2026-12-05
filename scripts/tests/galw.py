import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**(dict(channel="chrome", args=["--use-angle=metal","--enable-gpu","--ignore-gpu-blocklist"]) if __import__("os").environ.get("MANOR_CHROME") else dict(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]))); pg = await b.new_page(viewport={'width':900,'height':560})
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(9000)
        await pg.evaluate("__manor.jumpTo('boutique','Balcony')"); await pg.wait_for_timeout(5000)
        for side in (1,-1):
            await pg.evaluate(f"Object.assign(__manor.player,{{x:{side*10.0},z:-7.5,yaw:3.1416}})"); await pg.wait_for_timeout(800)
            async def go(yaw, ms):
                await pg.evaluate(f"__manor.player.yaw={yaw}"); await pg.keyboard.down('ArrowUp'); await pg.wait_for_timeout(ms); await pg.keyboard.up('ArrowUp'); await pg.wait_for_timeout(300)
                return await pg.evaluate("[+__manor.player.x.toFixed(2),+__manor.player.z.toFixed(2),__manor.hall.level]")
            print(side, 'fwd', await go(3.1416, 7000))
            print(side, 'in', await go(-side*1.5708, 2500))
            print(side, 'fwd2', await go(3.1416, 4000))
        await pg.screenshot(path=__import__("os").path.expanduser('~/g1.png')); await b.close()
asyncio.run(main())
