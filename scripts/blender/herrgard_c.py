# Herrgård restyle, part C (after review): plain walls (no moulded panels anywhere, front wall included),
# doors in a warm grey-blue that sits with the sage walls, and the hairline brass strips under the cornice removed.
import bpy
D=bpy.data
def srgb(r,g,b):
    f=lambda c:(c/255/12.92) if c/255<=0.04045 else ((c/255+0.055)/1.055)**2.4
    return (f(r),f(g),f(b),1)
gone=[]
for o in list(D.objects):
    n=o.name
    panel = n.startswith(("PF","PSU","PUB")) and "_" in n          # panel frames, gold lines, fields, window aprons
    strip = n in ("CrF_b","CrB_b","CrL_b","CrR_b")
    if panel or strip: gone.append(n); D.objects.remove(o,do_unlink=True)
D.materials["Door_Cream"].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value=srgb(128,149,156)
result={"removed":len(gone),"sample":sorted(gone)[:6]}
