import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':1000,'height':620})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); w=[]; pg.on('console', lambda m: w.append(m.text[:120]) if m.type in ('warning','error') and 'GL' not in m.text and 'sheen' not in m.text else None)
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(10000); await pg.mouse.click(500,300)
        await pg.evaluate("Object.assign(__manor.player,{x:0.8,z:37,yaw:0.15,pitch:-0.05})"); await pg.wait_for_timeout(3000)
        await pg.screenshot(path='/home/claude/w0.jpg', type='jpeg', quality=75)
        await pg.evaluate("Object.assign(__manor.player,{x:1.6,z:32.6,yaw:0.95,pitch:-0.28})"); await pg.wait_for_timeout(2500)
        print('prompt', await pg.evaluate("document.querySelector('#action').hidden ? '' : document.querySelector('#action').textContent"))
        await pg.screenshot(path='/home/claude/w1.jpg', type='jpeg', quality=75)
        await pg.keyboard.press('e')
        for i in range(3):
            await pg.wait_for_timeout(650 if i < 2 else 900); await pg.screenshot(path=f'/home/claude/w{i+2}.jpg', type='jpeg', quality=75)
        await pg.wait_for_timeout(4000); await pg.screenshot(path='/home/claude/w5.jpg', type='jpeg', quality=75)
        print(errs, w[:4]); await b.close()
asyncio.run(main())
