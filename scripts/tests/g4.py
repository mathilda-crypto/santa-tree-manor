import asyncio
from g1 import walk
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':900,'height':560})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(10000); await pg.mouse.click(450,280)
        await pg.evaluate("__manor.jumpTo('boutique','Balcony')"); await pg.wait_for_timeout(20000)
        print('bedroom', await walk(pg, -11.7, -9.0, 60))
        print('travel room', await walk(pg, -11.5, 0.5, 60))
        print(errs); await b.close()
asyncio.run(main())
