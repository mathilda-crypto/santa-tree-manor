# The picture horses in the stable (6 Dec): all three are there, their pictures load, and each can take every pose.
import asyncio, os
from playwright.async_api import async_playwright
ARGS = dict(channel="chrome", args=["--use-angle=metal","--enable-gpu","--ignore-gpu-blocklist"]) if os.environ.get("MANOR_CHROME") else dict(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
POSES = {"mare": ["stand","front","walk","graze","lie"], "foal": ["stand","front","step","sniff","jump","sleep"], "grey": ["front","stand","back","lie"]}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**ARGS)
        pg = await b.new_page(viewport={"width":900,"height":600})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://localhost:8765/index.html"); await pg.wait_for_timeout(4000)
        await pg.evaluate("__manor.jumpTo('garden','The east side house')"); await pg.wait_for_timeout(5000)
        await pg.evaluate("Object.assign(__manor.player,{x:21.7,z:-1.0,yaw:0})"); await pg.wait_for_timeout(3000)
        st = await pg.evaluate("__manor.Houses.horseState()"); ok = len(st) == 3
        for h in st:
            good = h["loaded"] == len(POSES[h["who"]]) and h["pose"] in POSES[h["who"]]; ok = ok and good
            print(("PASS " if good else "FAIL ") + h["who"], h)
        for who, poses in POSES.items():
            for q in poses:
                r = await pg.evaluate(f"__manor.Houses.horsePose('{who}','{q}')"); await pg.wait_for_timeout(250)
                if not r: ok = False; print("FAIL pose", who, q)
        await pg.evaluate("__manor.Houses.horsePose('grey','front')"); await pg.wait_for_timeout(600)
        await pg.screenshot(path=os.path.expanduser("~/horses.jpg"), type="jpeg", quality=80)
        print("ALL PASS" if ok and not errs else "FAILED", errs[:3]); await b.close()
asyncio.run(main())
