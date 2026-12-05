import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**(dict(channel="chrome", args=["--use-angle=metal","--enable-gpu","--ignore-gpu-blocklist"]) if __import__("os").environ.get("MANOR_CHROME") else dict(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]))); pg = await b.new_page(viewport={'width':900,'height':560})
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(9000)
        await pg.mouse.click(450,280)
        await pg.evaluate("__manor.jumpTo('boutique','Balcony')"); await pg.wait_for_timeout(6000)
        async def walk(x,z,yaw,ms):
            await pg.evaluate(f"Object.assign(__manor.player,{{x:{x},z:{z},yaw:{yaw}}})"); await pg.wait_for_timeout(500)
            await pg.keyboard.down('ArrowUp'); await pg.wait_for_timeout(ms); await pg.keyboard.up('ArrowUp'); await pg.wait_for_timeout(300)
            return await pg.evaluate("[+__manor.player.x.toFixed(2),+__manor.player.z.toFixed(2),__manor.hall.level, document.querySelector('#action').hidden?'':document.querySelector('#action').textContent]")
        print('east room', await walk(8.2,0.38,1.5708,5000))
        print('west room', await walk(-8.2,0.38,-1.5708,5000))
        print('bedroom', await walk(-10.0,-9.3,-1.5708,4000))
        d=await pg.evaluate("__manor.hallDoors.filter(d=>d.target).map(d=>d.name)"); print('open now', d)
        await b.close()
asyncio.run(main())
