import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={'width':1000,'height':700})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(13000); await pg.mouse.click(500,320)
        # radial lines through the forest: how many bearings are open from r 38 to r 110 (with a little sideways freedom)
        r = await pg.evaluate("""(()=>{const S=__manor.Sled; let open=0, res=[]; for(let a=0;a<360;a+=10){const A=a*Math.PI/180; let ok=true, off=0; for(let r=38;r<=110;r+=0.5){const x=Math.sin(A)*r+Math.cos(A)*off, z=-6-Math.cos(A)*r+Math.sin(A)*off, h=Math.atan2(Math.sin(A),Math.cos(A)); if(!S.testFree(x,z,A)){ let f=false; for(const d of [0.6,-0.6,1.2,-1.2,1.8,-1.8,2.4,-2.4]){const x2=x+Math.cos(A)*d, z2=z+Math.sin(A)*d; if(S.testFree(x2,z2,A)){off+=d;f=true;break}} if(!f){ok=false;res.push(a+':'+r);break}}} if(ok)open++;} return [open, res.join(' ')]})()""")
        print('open bearings of 36:', r[0]); print('blocked at', r[1])
        # the parking spot: the prompt
        await pg.evaluate("Object.assign(__manor.player,{x:11.2,z:28.6,yaw:0.5,pitch:-0.1})"); await pg.wait_for_timeout(3000)
        await pg.screenshot(path='/home/claude/p3.jpg', type='jpeg', quality=85)
        await pg.evaluate("Object.assign(__manor.player,{x:12.5,z:25.5,yaw:0.5,pitch:-0.1})"); await pg.wait_for_timeout(1500)
        print('label', await pg.evaluate("document.querySelector('#action').hidden ? '' : document.querySelector('#action').textContent"))
        await pg.keyboard.press('e'); await pg.wait_for_timeout(1000)
        print('music', await pg.evaluate("1"))
        print(errs); await b.close()
asyncio.run(main())
