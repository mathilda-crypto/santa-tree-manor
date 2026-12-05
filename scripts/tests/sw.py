import asyncio, sys, json
from playwright.async_api import async_playwright
SHOTS = json.loads(sys.argv[1])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**(dict(channel="chrome", args=["--use-angle=metal","--enable-gpu","--ignore-gpu-blocklist"]) if __import__("os").environ.get("MANOR_CHROME") else dict(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])))
        pg = await b.new_page(viewport={"width":1100,"height":700})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append("c:"+m.text) if m.type=="error" else None)
        await pg.goto("http://localhost:8765/index.html"); await pg.wait_for_timeout(3000)
        await pg.evaluate("__manor.jumpTo('boutique','Rear shelves')")
        for i in range(60):
            if await pg.evaluate("!!document.querySelector('#paintPanel')"): break
            await pg.wait_for_timeout(1000)
        await pg.wait_for_timeout(6000)
        for n,s in enumerate(SHOTS):
            if s.get('jump'): await pg.evaluate("([a,b])=>__manor.jumpTo(a,b)", s['jump'].split("|")); await pg.wait_for_timeout(4000)
            if s.get('js'): await pg.evaluate(s['js'])
            await pg.evaluate(f"Object.assign(__manor.player,{{x:{s['x']},z:{s['z']},yaw:{s['yaw']},pitch:{s.get('pitch',0)}}})"); await pg.wait_for_timeout(2500)
            await pg.screenshot(path=__import__("os").path.expanduser(f"~/v{n}.jpg"),type="jpeg",quality=80)
        print(errs[:8]); await b.close()
asyncio.run(main())
