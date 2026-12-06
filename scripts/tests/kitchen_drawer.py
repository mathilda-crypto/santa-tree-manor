import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':1000,'height':640})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(13000); await pg.mouse.click(500,320)
        await pg.evaluate("__manor.jumpTo('boutique','The kitchen')"); await pg.wait_for_timeout(9000)
        await pg.add_style_tag(content=".jet-flyer{display:none!important}")
        # the run with the drawer, from the island
        await pg.evaluate("Object.assign(__manor.player,{x:-15.9,z:-8.6,yaw:-1.35,pitch:-0.28})"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/home/claude/k_run.jpg', type='jpeg', quality=82)
        # click the drawer: find it on screen by raycast from the centre
        await pg.mouse.click(265, 428); await pg.wait_for_timeout(1800)
        print('drawer', await pg.evaluate("JSON.stringify(__manor.Kitchen.drawerState())"), await pg.evaluate("document.querySelector('#hint') ? document.querySelector('#hint').textContent : ''"))
        await pg.screenshot(path='/home/claude/k_open.jpg', type='jpeg', quality=82)
        # walk: from the hall into the kitchen, round the island, into the dining room
        r = []
        for x, z in [(-8.0, -7.97), (-11.0, -7.97), (-14.0, -8.0), (-16.6, -6.3), (-14.0, -4.5), (-11.6, -6.3), (-14.0, -1.0), (-14.0, 1.0)]:
            r.append(await pg.evaluate(f"(()=>{{const p=__manor.findPath({x},{z}); return p? p.length : -1}})()"))
        print('paths', r)
        print(errs[:5]); await b.close()
asyncio.run(main())
