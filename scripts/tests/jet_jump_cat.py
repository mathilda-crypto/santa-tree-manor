import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':1000,'height':620})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(10000); await pg.mouse.click(500,300)
        # walk from the garden to the hangar
        await pg.evaluate("Object.assign(__manor.player,{x:-30,z:2,yaw:-1.57,pitch:0})"); await pg.wait_for_timeout(800)
        await pg.keyboard.down('ArrowUp'); await pg.keyboard.down('Shift')
        for i in range(5):
            await pg.wait_for_timeout(1500); print(await pg.evaluate("[Math.round(__manor.player.x),Math.round(__manor.player.z), getComputedStyle(document.querySelector('#fade')).opacity]"))
        await pg.keyboard.up('ArrowUp'); await pg.keyboard.up('Shift')
        await pg.evaluate("Object.assign(__manor.player,{x:-60,z:30,yaw:-2.3,pitch:0.05})"); await pg.wait_for_timeout(3000)
        await pg.screenshot(path='/home/claude/k0.jpg', type='jpeg', quality=70)
        # kitten
        await pg.evaluate("Object.assign(__manor.player,{x:4,z:20,yaw:3.14,pitch:0.45}); __manor.Kitten.comeOut(4,17)")
        for i in range(3):
            await pg.wait_for_timeout(700 if i < 2 else 2500); await pg.screenshot(path=f'/home/claude/k{i+1}.jpg', type='jpeg', quality=70); print('cat', await pg.evaluate("JSON.stringify(__manor.Kitten.state())"))
        # jump menu: fly away
        print('menu', await pg.evaluate("[...document.querySelectorAll('#jump optgroup')].map(g=>g.label+': '+[...g.children].map(o=>o.textContent).join(', ')).slice(-1)"))
        await pg.select_option('#jump', 'fly|bondi'); await pg.wait_for_timeout(5000)
        await pg.screenshot(path='/home/claude/k4.jpg', type='jpeg', quality=70)
        await pg.click('.jet-hud .jh-home'); await pg.wait_for_timeout(1500)
        await pg.select_option('#jump', 'fly|space'); await pg.wait_for_timeout(4000)
        await pg.screenshot(path='/home/claude/k5.jpg', type='jpeg', quality=70)
        print(errs); await b.close()
asyncio.run(main())
