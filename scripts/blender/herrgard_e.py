# Part E: the cabinets leave the baked room. The Swedish manor bookcases (glass door, two drawers) are built in the
# web page instead (web/bookcases.js) so their doors and drawers can open.
import bpy
D=bpy.data; gone=[]
for o in list(D.objects):
    n=o.name
    if n.startswith(("HG_Cab","HG_CabLight")) or (n[:2] in("NR","NS") and "_" in n):
        gone.append(n); D.objects.remove(o,do_unlink=True)
for l in list(D.lights):
    if l.users==0: D.lights.remove(l)
result={"removed":len(gone)}
