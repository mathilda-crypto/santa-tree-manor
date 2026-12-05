import asyncio, time
from playwright.async_api import async_playwright
async def walk(pg, x, z, secs=40):
    path = await pg.evaluate(f"(p=>p&&p.map(q=>[+q.x.toFixed(1),+q.z.toFixed(1)]))(__manor.goTest({x},{z}))")
    for i in range(secs):
        await pg.wait_for_timeout(1000)
        st = await pg.evaluate("[__manor.player.x.toFixed(1),__manor.player.z.toFixed(1),document.querySelector('#hint')?.textContent||'']")
        if abs(float(st[0])-x)<0.6 and abs(float(st[1])-z)<0.6: return path, 'ARRIVED', st, i+1
    return path, 'NOT', st, secs
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':900,'height':560})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(10000); await pg.mouse.click(450,280)
        await pg.evaluate("__manor.jumpTo('boutique','Entrance')"); await pg.wait_for_timeout(20000)
        t=time.time(); print('dining', await walk(pg, -11.2, 0.4), round(time.time()-t,1))
        t=time.time(); print('library', await walk(pg, 11.0, -4.0, 60), round(time.time()-t,1))
        await pg.evaluate("__manor.jumpTo('garden','Garden gate')"); await pg.wait_for_timeout(5000)
        t=time.time(); print('carport', await walk(pg, -26, 17, 40), round(time.time()-t,1))
        print(errs); await b.close()
if __name__ == "__main__": asyncio.run(main())
