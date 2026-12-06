import asyncio, sys
from playwright.async_api import async_playwright
TAG = sys.argv[1] if len(sys.argv) > 1 else 'a'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':800,'height':500})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(12000)
        await pg.select_option("#jump", "boutique|The lift"); await pg.wait_for_timeout(8000)
        await pg.evaluate("document.activeElement && document.activeElement.blur(); document.querySelector('canvas').focus()")
        await pg.add_style_tag(content=".jet-flyer{display:none!important}")
        # frame timer
        await pg.evaluate("window.__ft=[];(function f(t){window.__ft.push(t);requestAnimationFrame(f)})(performance.now())")
        await pg.keyboard.press('e'); 
        for i in range(6): await pg.wait_for_timeout(400); await pg.screenshot(path=f'/home/claude/L{TAG}_open{i}.jpg', type='jpeg', quality=70)
        await pg.keyboard.press('e'); await pg.wait_for_timeout(4500)
        await pg.keyboard.press('e'); await pg.wait_for_timeout(1000)
        await pg.evaluate("window.__ft=[]")
        await pg.click('.lift-pick [data-d="space"]')
        for i in range(14): await pg.wait_for_timeout(350); await pg.screenshot(path=f'/home/claude/L{TAG}_ride{i:02d}.jpg', type='jpeg', quality=70)
        for i in range(30):
            if await pg.evaluate("!!document.querySelector('.space-ov.on')"): break
            await pg.wait_for_timeout(300)
        await pg.wait_for_timeout(2500); await pg.screenshot(path=f'/home/claude/L{TAG}_space.jpg', type='jpeg', quality=70)
        ft = await pg.evaluate("(()=>{const f=window.__ft,d=[];for(let i=1;i<f.length;i++)d.push(f[i]-f[i-1]);d.sort((a,b)=>b-a);return {n:d.length, worst:d.slice(0,6).map(x=>Math.round(x)), median:Math.round(d[d.length>>1])}})()")
        print('frames during ride+arrival', ft)
        await pg.evaluate("window.__ft=[]"); await pg.click('.sp-back')
        for i in range(14): await pg.wait_for_timeout(350); await pg.screenshot(path=f'/home/claude/L{TAG}_back{i:02d}.jpg', type='jpeg', quality=70)
        await pg.wait_for_timeout(3000)
        ft = await pg.evaluate("(()=>{const f=window.__ft,d=[];for(let i=1;i<f.length;i++)d.push(f[i]-f[i-1]);d.sort((a,b)=>b-a);return {n:d.length, worst:d.slice(0,6).map(x=>Math.round(x)), median:Math.round(d[d.length>>1])}})()")
        print('frames back', ft, await pg.inner_text('#hint'))
        print(errs[:5]); await b.close()
asyncio.run(main())
