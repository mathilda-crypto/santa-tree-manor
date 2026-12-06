import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':1000,'height':700})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(13000); await pg.mouse.click(500,320)
        await pg.evaluate("__manor.jumpTo('boutique','The X-In room')"); await pg.wait_for_timeout(10000)
        await pg.screenshot(path='/home/claude/xinf.jpg', type='jpeg', quality=85)
        print(await pg.evaluate("(document.querySelector('.jet-flyer')||{}).innerText"))
        print(await pg.evaluate("(document.querySelector('.jet-flyer a.src')||{}).href"))
        print(errs); await b.close()
asyncio.run(main())
