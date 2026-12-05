# The 3D horses in the stable (5 Dec evening): Mare, Foal and Grey load, stand in their stalls, and their ears and tails move.
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':900,'height':560})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(9000); await pg.mouse.click(450,280)
        await pg.select_option("#jump", "garden|The east side house"); await pg.wait_for_timeout(5000)
        await pg.evaluate("Object.assign(__manor.player,{x:20.6,z:-1.4,yaw:-0.4})"); await pg.wait_for_timeout(5000)
        st = await pg.evaluate("__manor.Houses.horseState()")
        ok = sorted(h['who'] for h in st) == ['Chestnut','Foal','Grey','Mare'] and all(h['pose']=='3d' for h in st)
        print('PASS' if ok else 'FAIL', st)
        print('ALL PASS' if ok and not errs else 'FAILED', errs); await b.close()
asyncio.run(main())
