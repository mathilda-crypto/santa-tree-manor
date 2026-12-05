import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**(dict(channel="chrome", args=["--use-angle=metal","--enable-gpu","--ignore-gpu-blocklist"]) if __import__("os").environ.get("MANOR_CHROME") else dict(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]))); pg = await b.new_page(viewport={'width':1000,'height':600})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.evaluate("localStorage.setItem('stm-manor-lang','sv')"); await pg.reload(); await pg.wait_for_timeout(3500)
        await pg.screenshot(path=__import__("os").path.expanduser('~/l1.png')); await pg.mouse.click(500,300); await pg.wait_for_timeout(1500)
        await pg.click('.lang-pick>button'); await pg.wait_for_timeout(500); await pg.screenshot(path=__import__("os").path.expanduser('~/l2.png')); print(errs); await b.close()
asyncio.run(main())
