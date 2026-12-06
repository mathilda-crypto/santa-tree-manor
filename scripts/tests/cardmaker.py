import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':1100,'height':900})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(12000); await pg.mouse.click(500,320)
        await pg.evaluate("__manor.Cards.openMaker()"); await pg.wait_for_timeout(1500)
        await pg.click('.pics button[data-k="st11"]'); await pg.fill('#cmMsg', 'Hej allihop! Vi ses vid granen.\nKram, Anna och Etzia'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/home/claude/cm1.jpg', type='jpeg', quality=80)
        await pg.click('.pics button[data-k="st9"]'); await pg.wait_for_timeout(1200)
        await pg.evaluate("document.querySelector('.cm-acts, .acts').scrollIntoView()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/home/claude/cm2.jpg', type='jpeg', quality=80)
        pops=[]; pg.context.on('page', lambda np: pops.append(np))
        async with pg.expect_popup() as pi: await pg.click('.cm-x2')
        pp = await pi.value; print('X →', pp.url[:160])
        print(errs[:5]); await b.close()
asyncio.run(main())
