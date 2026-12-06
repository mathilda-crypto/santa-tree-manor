import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]); pg = await b.new_page(viewport={"width":800,"height":500})
        await pg.goto("http://localhost:8765/index.html"); await pg.wait_for_timeout(4000)
        await pg.evaluate("__manor.jumpTo('boutique','Entrance')")
        for i in range(90):
            if await pg.evaluate("!!document.querySelector('#paintPanel')"): break
            await pg.wait_for_timeout(1000)
        await pg.wait_for_timeout(15000)
        d = await pg.evaluate("""(()=>{ const T=__manor.THREE, S=__manor.boutique, box=new T.Box3(), out=[];
          S.traverse(o=>{ if(!o.name || o===S) return; if(/^(Scene|Group|Mesh|Object3D)$/.test(o.name)) return; if(o.isBone) return;
            box.setFromObject(o); if(!isFinite(box.min.x)) return; const sx=box.max.x-box.min.x, sz=box.max.z-box.min.z, sy=box.max.y-box.min.y; if(sx*sz<0.05 || sx>9 || sz>9) return;
            out.push({n:o.name, d:o.parent&&o.parent.name, b:[box.min.x,box.min.y,box.min.z,box.max.x,box.max.y,box.max.z].map(v=>+v.toFixed(2))}); });
          return out; })()""")
        json.dump(d, open('/home/claude/fp/names.json','w'), indent=0); print(len(d))
        await b.close()
asyncio.run(main())
