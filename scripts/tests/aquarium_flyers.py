import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':900,'height':560})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(12000)
        await pg.select_option("#jump", "aquarium|The aquarium ball pit")
        for i in range(90):
            await pg.wait_for_timeout(1000)
            if i == 12: await pg.evaluate('__manor.player.z += 4')
            v = await pg.evaluate("(()=>{const f=document.querySelector('.jet-flyer'); return f ? f.innerText.slice(0,40)+' | '+getComputedStyle(f).display+' '+f.style.transform : 'none'})()"); print(i, await pg.evaluate('__manor.active'), v)
        print(await pg.evaluate("(document.querySelector('.jet-flyer')||{}).innerText"))
        await pg.screenshot(path='/home/claude/aqf.jpg', type='jpeg', quality=80)
        print(errs[:5]); await b.close()
asyncio.run(main())
