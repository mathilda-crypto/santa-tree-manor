# Labels next to things (6 Dec): the action prompt sits at the thing it belongs to (class "at"), falls back to the bottom
# centre when the thing is behind you or the screen is very small, and hints float by the things you can click.
import asyncio, os
from playwright.async_api import async_playwright
ARGS = dict(channel="chrome", args=["--use-angle=metal","--enable-gpu","--ignore-gpu-blocklist"]) if os.environ.get("MANOR_CHROME") else dict(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
ACT = "(()=>{const a=document.querySelector('#action');const r=a.getBoundingClientRect();return {hidden:a.hidden,text:a.textContent,at:a.classList.contains('at'),x:Math.round(r.left+r.width/2),y:Math.round(r.top),w:Math.round(r.width),vw:innerWidth,vh:innerHeight}})()"
HINTS = "[...document.querySelectorAll('.spot.on')].map(e=>e.textContent)"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**ARGS)
        pg = await b.new_page(viewport={"width":1100,"height":700})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://localhost:8765/index.html"); await pg.wait_for_timeout(4000); await pg.mouse.click(550, 350)
        await pg.evaluate("__manor.jumpTo('boutique','Entrance')")
        for i in range(90):
            if await pg.evaluate("!!document.querySelector('#paintPanel')"): break
            await pg.wait_for_timeout(1000)
        await pg.wait_for_timeout(2000); res = []
        def check(name, good, info): res.append(good); print(("PASS " if good else "FAIL ") + name, info)
        # the helicopter: the prompt is at the helicopter, in the upper half of the screen, not at the bottom centre
        await pg.evaluate("__manor.jumpTo('garden','The helipad')")
        for i in range(20):
            await pg.wait_for_timeout(1000)
            if await pg.evaluate("Math.hypot(__manor.player.x-17.5,__manor.player.z-17.6)<0.3"): break
        await pg.wait_for_timeout(3500); a = await pg.evaluate(ACT)
        check("prompt at the helicopter", (not a["hidden"]) and a["at"] and a["y"] < a["vh"] * 0.6, a)
        # turn your back to it: back at the bottom centre
        await pg.evaluate("__manor.player.x = 23; __manor.player.yaw += Math.PI"); await pg.wait_for_timeout(1200); a = await pg.evaluate(ACT)   # close to the pad (the jump spot is 13 m away since 5 Dec evening)
        check("behind you: bottom centre", (not a["hidden"]) and not a["at"] and abs(a["x"] - a["vw"] / 2) < 4 and a["y"] > a["vh"] * 0.6, a)
        # the front doors
        await pg.evaluate("__manor.jumpTo('garden','Front steps')"); await pg.wait_for_timeout(3000); a = await pg.evaluate(ACT)
        check("prompt at the front doors", (not a["hidden"]) and a["at"], a)
        # always inside the screen
        check("inside the screen", a["x"] - a["w"] / 2 >= 0 and a["x"] + a["w"] / 2 <= a["vw"] and a["y"] > 60, a)
        # hints by the things you can click
        await pg.evaluate("__manor.jumpTo('boutique','The X-In room')"); await pg.wait_for_timeout(6000); h = await pg.evaluate(HINTS)
        check("X-In: a hint by the screen or a lounger", any("screen" in t or "lounger" in t for t in h), h)
        await pg.evaluate("__manor.jumpTo('boutique','The travel room')"); await pg.wait_for_timeout(3000)
        await pg.evaluate("Object.assign(__manor.player,{x:-12.5,z:1.9,yaw:-1.9,pitch:0.1})"); await pg.wait_for_timeout(1500); h = await pg.evaluate(HINTS)
        check("travel room: a hint by the globe or a picture", any("globe" in t or "picture" in t for t in h), h)
        await pg.evaluate("__manor.jumpTo('boutique','Balcony')"); await pg.wait_for_timeout(3000)
        await pg.evaluate("Object.assign(__manor.player,{x:-2.7,z:-8.2,yaw:3.14,pitch:-0.25})"); await pg.wait_for_timeout(1500); h = await pg.evaluate(HINTS)
        check("balcony: a hint by the flowers", any("flowers" in t for t in h), h)
        # a click says what it did where you clicked
        await pg.evaluate("__manor.jumpTo('boutique','The X-In room')"); await pg.evaluate("__manor.player.pitch=0.1"); await pg.wait_for_timeout(6000); await pg.mouse.click(700, 360); await pg.wait_for_timeout(600)
        s = await pg.evaluate("(()=>{const e=document.querySelector('.spot.say.on');if(!e)return null;const r=e.getBoundingClientRect();return {t:e.textContent,x:Math.round(r.left+r.width/2),y:Math.round(r.bottom)}})()")
        check("click on the screen: said where you clicked", bool(s) and abs(s["x"] - 700) < 140 and abs(s["y"] - 360) < 60, s)
        # a very small screen: the prompt is back at the bottom centre
        await pg.set_viewport_size({"width":400,"height":640}); await pg.evaluate("__manor.jumpTo('garden','The helipad')"); await pg.wait_for_timeout(5000); a = await pg.evaluate(ACT)
        check("small screen: bottom centre", (not a["hidden"]) and not a["at"] and abs(a["x"] - a["vw"] / 2) < 4, a)
        print(f"{sum(res)}/{len(res)}", errs[:3]); await b.close()
asyncio.run(main())
