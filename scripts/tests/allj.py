import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**(dict(channel="chrome", args=["--use-angle=metal","--enable-gpu","--ignore-gpu-blocklist"]) if __import__("os").environ.get("MANOR_CHROME") else dict(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])))
        pg = await b.new_page(viewport={"width":900,"height":600})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append("c:"+m.text) if m.type=="error" else None)
        fails=[]; pg.on("requestfailed", lambda r: fails.append(r.url)); pg.on("response", lambda r: fails.append(f"{r.status} {r.url}") if r.status>=400 else None)
        await pg.goto("http://localhost:8765/index.html"); await pg.wait_for_timeout(4000)
        await pg.evaluate("__manor.jumpTo('boutique','Entrance')")
        for i in range(60):
            if await pg.evaluate("!!document.querySelector('#paintPanel')"): break
            await pg.wait_for_timeout(1000)
        opts = await pg.evaluate("[...document.querySelectorAll('#jump option')].map(o=>o.value).filter(v=>v)")
        print(len(opts), 'jumps')
        for v in opts:
            if v.startswith('fly|'): continue   # 'Fly away' starts a flight (tested in the jet tests), it doesn't change scene
            await pg.select_option("#jump", v); await pg.wait_for_timeout(3000)
            for i in range(8):   # a change of scene fades over; the first one may still be waiting for the hall's own fade
                if await pg.evaluate("__manor.active") == v.split('|')[0]: break
                await pg.wait_for_timeout(1000)
            st = await pg.evaluate("[__manor.active, __manor.player.x.toFixed(1), __manor.player.z.toFixed(1)]")
            if st[0] != v.split('|')[0]: print('MISMATCH', v, st)
        print('errors', errs[:5]); print('failed', fails[:5]); await b.close()
asyncio.run(main())
