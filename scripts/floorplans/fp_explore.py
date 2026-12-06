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
        await pg.wait_for_timeout(8000)
        d = await pg.evaluate("""(()=>{ const T=__manor.THREE, S=__manor.boutique; const out={rooms: __manor.Wings.planData(), doors: (__manor.hallDoors||[]).map(d=>({name:d.name,x:d.x,z:d.z,w:d.w,h:d.h,axis:d.axis,level:d.level,y0:d.y0}))};
          const glass=[]; const groups=[]; const box=new T.Box3();
          S.traverse(o=>{ if(o.isMesh && o.material && o.material.transparent && /Physical/.test(o.material.type)){ box.setFromObject(o); glass.push({n:o.name, p:o.parent&&o.parent.name, b:[box.min.x,box.min.y,box.min.z,box.max.x,box.max.y,box.max.z].map(v=>+v.toFixed(2))}); } });
          for(const c of S.children){ box.setFromObject(c); if(!isFinite(box.min.x)) continue; groups.push({n:c.name||c.type, kids:c.children.length, b:[box.min.x,box.min.y,box.min.z,box.max.x,box.max.y,box.max.z].map(v=>+v.toFixed(2))}); }
          out.glass=glass.slice(0,80); out.groups=groups; return out; })()""")
        json.dump(d, open('/home/claude/fp_data.json','w'), indent=1)
        print(len(d['rooms']), 'rooms', len(d['doors']), 'doors', len(d['glass']), 'glass', len(d['groups']), 'groups')
        await b.close()
asyncio.run(main())
