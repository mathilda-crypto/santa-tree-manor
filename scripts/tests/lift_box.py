import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':900,'height':560})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='warning' and 'gift' in m.text else None)
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(12000)
        await pg.select_option("#jump", "boutique|The lift"); await pg.wait_for_timeout(8000)
        await pg.evaluate("document.activeElement && document.activeElement.blur(); document.querySelector('canvas').focus()")
        await pg.keyboard.press('e'); await pg.wait_for_timeout(2000); await pg.keyboard.press('e'); await pg.wait_for_timeout(9000)
        await pg.evaluate("Object.assign(__manor.player,{x:0,z:-10.75,yaw:0,pitch:0.02})"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/home/claude/lb_sign.jpg', type='jpeg', quality=80)
        await pg.evaluate("Object.assign(__manor.player,{x:0,z:-11.3,yaw:0,pitch:-0.75})"); await pg.wait_for_timeout(1500)
        await pg.mouse.click(450, 380); await pg.wait_for_timeout(3000)
        print(await pg.inner_text('#hint'))
        await pg.evaluate("Object.assign(__manor.player,{x:0.2,z:-10.75,yaw:0,pitch:-0.62})"); await pg.wait_for_timeout(1500); await pg.screenshot(path='/home/claude/lb_open.jpg', type='jpeg', quality=80)
        print(errs[:5]); await b.close()
asyncio.run(main())
