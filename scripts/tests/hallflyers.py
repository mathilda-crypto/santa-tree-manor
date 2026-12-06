import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':1000,'height':640})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='warning' and 'santa' in m.text.lower() else None)
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(13000); await pg.mouse.click(500,320)
        await pg.evaluate("__manor.jumpTo('boutique','Entrance')"); await pg.wait_for_timeout(9000)
        await pg.evaluate("Object.assign(__manor.player,{x:-2.6,z:-1.6,yaw:-1.75,pitch:-0.2})"); await pg.wait_for_timeout(3500)
        await pg.screenshot(path='/home/claude/santa1.jpg', type='jpeg', quality=82)
        await pg.evaluate("Object.assign(__manor.player,{x:-4.2,z:-2.0,yaw:-1.6,pitch:-0.25})"); await pg.wait_for_timeout(2500)
        print('flyer1', await pg.evaluate("(document.querySelector('.jet-flyer')||{}).innerText"))
        await pg.screenshot(path='/home/claude/santa2.jpg', type='jpeg', quality=82)
        await pg.evaluate("Object.assign(__manor.player,{x:5.0,z:-3.4,yaw:1.9,pitch:-0.35})"); await pg.wait_for_timeout(3000)
        print('flyer2', await pg.evaluate("(document.querySelector('.jet-flyer')||{}).innerText"))
        await pg.screenshot(path='/home/claude/dogf.jpg', type='jpeg', quality=82)
        print(errs[:5]); await b.close()
asyncio.run(main())
