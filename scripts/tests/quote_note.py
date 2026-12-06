import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':900,'height':560})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(9000)
        await pg.select_option("#jump", "boutique|Entrance"); await pg.wait_for_timeout(9000)
        # stand in front of the newel-post card (6.03, 1.36, -1.84) facing it
        await pg.evaluate("Object.assign(__manor.player,{x:6.03,z:-0.6,yaw:0,pitch:-0.12})"); await pg.wait_for_timeout(3000)
        await pg.screenshot(path='/home/claude/note0.jpg', type='jpeg', quality=75)
        await pg.evaluate("document.querySelectorAll('.jet-flyer .x').forEach(b=>b.click())"); await pg.wait_for_timeout(800); p = await pg.evaluate("(()=>{const m=__manor.Deco.quoteMeshes().map(c=>{const v=c.getWorldPosition(new __manor.THREE.Vector3()).project(__manor.camera);return [v.x,v.y,v.z]});return m})()"); print('proj', p)
        best = [v for v in p if abs(v[0])<1 and abs(v[1])<1 and v[2]<1]
        if best: await pg.mouse.click(450*(1+best[0][0]), 280*(1-best[0][1])); print('clicked', best[0])
        await pg.wait_for_timeout(2000)
        print('sheet', await pg.evaluate("(document.querySelector('.deco-sheet-card')||{}).innerText"))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/home/claude/note1.jpg', type='jpeg', quality=75)
        print('visible after click', await pg.evaluate('__manor.Deco.quoteMeshes().length'))
        await pg.screenshot(path='/home/claude/note2.jpg', type='jpeg', quality=75)
        print(errs[:4]); await b.close()
asyncio.run(main())
