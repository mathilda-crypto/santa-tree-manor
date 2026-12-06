import asyncio
from playwright.async_api import async_playwright
ST = "JSON.stringify((s=>({m:s.mode,x:Math.round(s.x),z:Math.round(s.z),y:Math.round(s.y),v:Math.round(s.v),thr:+(s.thr||0).toFixed(2)}))(__manor.Jet.state))"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':1000,'height':620})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(10000); await pg.mouse.click(500,320)
        await pg.evaluate("__manor.jumpTo('garden','The Gulfstream')"); await pg.wait_for_timeout(4000)
        await pg.keyboard.press('e'); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/home/claude/n0.jpg', type='jpeg', quality=70)
        await pg.click('.jet-dest[data-k=ng]'); await pg.wait_for_timeout(500)
        await pg.evaluate("Object.assign(__manor.Jet.state,{t:6.9})"); await pg.wait_for_timeout(1500); print('after taxi', await pg.evaluate(ST))
        # steer off the runway on purpose
        await pg.keyboard.down('ArrowUp'); await pg.keyboard.down('ArrowLeft'); await pg.wait_for_timeout(9000); await pg.keyboard.up('ArrowLeft'); await pg.keyboard.up('ArrowUp'); await pg.keyboard.down('ArrowUp')
        print('steered', await pg.evaluate(ST), await pg.evaluate("document.querySelector('#hint').textContent"))
        await pg.wait_for_timeout(3000)
        for i in range(8):
            await pg.wait_for_timeout(2500); r = await pg.evaluate(ST); print('run', r)
            if '"air"' in r: break
        await pg.screenshot(path='/home/claude/n1.jpg', type='jpeg', quality=70)
        await pg.wait_for_timeout(4000); await pg.keyboard.up('ArrowUp'); print('climbed', await pg.evaluate(ST))
        await pg.keyboard.down('ArrowRight'); await pg.wait_for_timeout(3000); await pg.keyboard.up('ArrowRight')
        await pg.screenshot(path='/home/claude/n2.jpg', type='jpeg', quality=70)
        await pg.keyboard.down('ArrowDown'); await pg.wait_for_timeout(6000); await pg.keyboard.up('ArrowDown'); print('descended (floor?)', await pg.evaluate(ST))
        await pg.evaluate("Object.assign(__manor.Jet.state,{y:9000,pitch:0.2})"); await pg.keyboard.down('ArrowUp'); await pg.wait_for_timeout(3000); await pg.keyboard.up('ArrowUp')
        print('space', await pg.evaluate(ST)); await pg.screenshot(path='/home/claude/n3.jpg', type='jpeg', quality=70)
        await pg.click('.jet-hud .jh-pick'); await pg.wait_for_timeout(800); await pg.click('.jet-dest[data-k=la]'); await pg.wait_for_timeout(2500)   # 6 Dec: the air panel has 'Fly somewhere' (and 'To space')
        await pg.screenshot(path='/home/claude/n4.jpg', type='jpeg', quality=70)
        await pg.click('.jet-hud .jh-skip'); await pg.wait_for_timeout(5000)
        await pg.screenshot(path='/home/claude/n5.jpg', type='jpeg', quality=70)
        await pg.wait_for_timeout(5000); await pg.screenshot(path='/home/claude/n6.jpg', type='jpeg', quality=70)
        await pg.click('.jet-hud .jh-skip'); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/home/claude/n7.jpg', type='jpeg', quality=70)
        print('card', await pg.evaluate("document.querySelector('.jet-hello')?.textContent"))
        await pg.wait_for_timeout(14000); print('after countdown', await pg.evaluate(ST))
        print(errs); await b.close()
asyncio.run(main())
