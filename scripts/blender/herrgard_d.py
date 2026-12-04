# Herrgård restyle, part D: even light in every cabinet. Each of the four compartments gets its own soft
# light under the shelf above it, and the strong top strip is turned down to the same soft strip as the shelves.
import bpy, math
D=bpy.data
E=float(globals().get("CAB_W",14.0))
def coll(n):
    c=D.collections.get(n)
    if not c: c=D.collections.new(n); D.collections["Hall"].children.link(c)
    return c
for o in list(D.objects):
    if o.name.startswith("HG_CabLight"): D.objects.remove(o,do_unlink=True)
for l in list(D.lights):
    if l.name.startswith("HG_CabLight") and l.users==0: D.lights.remove(l)
for o in D.objects:
    if o.name.endswith("_TopLED") and o.name[:2] in("NR","NS"): o.data.materials[0]=D.materials["LED_Soft"]
TOPS=[1.13,1.73,2.33,2.80]             # just under each shelf / the cabinet top
cabs=[]                                 # (centre x, centre y, along-axis, inward normal)
for x0 in(-8.05,-3.1,1.6,6.55): cabs.append((x0+0.75,10.05-0.2,'x'))
for s in(-1,1):
    for y0 in(-5.35,-3.7): cabs.append((s*(9.25-0.2),y0+0.75,'y'))
n=0
for i,(cx,cy,ax) in enumerate(cabs):
    for j,z in enumerate(TOPS):
        l=D.lights.new(f"HG_CabLight{i}_{j}",'AREA'); l.shape='RECTANGLE'
        l.size,l.size_y=(1.3,0.3) if ax=='x' else (0.3,1.3)
        l.energy=E*(0.8 if j==3 else 1.0); l.color=(1.0,0.88,0.72)
        o=D.objects.new(l.name,l); o.location=(cx,cy,z); coll("Lights").objects.link(o); n+=1
result={"lights":n,"watts_each":E}
