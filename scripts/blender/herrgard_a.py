# Herrgård restyle, part A: palette, watertight shell (walls, floor, balcony), front wall, skirtings, frames
import bpy, bmesh, math
from mathutils import Vector
exec(bpy.data.texts["helpers.py"].as_string())
D=bpy.data
def srgb(r,g,b): 
    f=lambda c:(c/255/12.92) if c/255<=0.04045 else ((c/255+0.055)/1.055)**2.4
    return (f(r),f(g),f(b),1)
def newmat(name,col,rough=0.5,metal=0.0,emis=None,es=0.0):
    m=D.materials.get(name) or D.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes["Principled BSDF"]; p.inputs["Base Color"].default_value=col
    p.inputs["Roughness"].default_value=rough; p.inputs["Metallic"].default_value=metal
    if emis: p.inputs["Emission Color"].default_value=emis; p.inputs["Emission Strength"].default_value=es
    return m
newmat("Wall_Sage",srgb(183,198,172),0.6)
newmat("Panel_Field",srgb(214,223,205),0.55)
newmat("Frieze_Blue",srgb(168,190,203),0.55)
newmat("Cabinet_Green",srgb(128,154,130),0.42)
newmat("Cabinet_Wood",srgb(178,131,86),0.5)
newmat("Curtain_Gold",srgb(214,168,78),0.5)
newmat("Candle_Wax",srgb(246,238,218),0.5)
newmat("Candle_Flame",srgb(255,190,110),0.5,0,(1,0.66,0.3,1),14.0)
newmat("Mirror_Glass",(0.9,0.9,0.9,1),0.04,1.0)
newmat("Pearl_Grey",srgb(214,214,204),0.4)
# softer, pearl-grey woodwork
D.materials["Door_Cream"].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value=srgb(216,215,205)
D.materials["Ceiling_Plaster"].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value=srgb(244,240,231)
# checked Gustavian cushion fabric
m=D.materials.get("Check_Blue") or D.materials.new("Check_Blue"); m.use_nodes=True; nt=m.node_tree
for n in [n for n in nt.nodes if n.bl_idname not in("ShaderNodeBsdfPrincipled","ShaderNodeOutputMaterial")]: nt.nodes.remove(n)
tc=nt.nodes.new("ShaderNodeTexCoord"); ch=nt.nodes.new("ShaderNodeTexChecker"); ch.inputs["Scale"].default_value=28
ch.inputs["Color1"].default_value=srgb(238,236,226); ch.inputs["Color2"].default_value=srgb(110,146,178)
nt.links.new(tc.outputs["Object"],ch.inputs["Vector"]); nt.links.new(ch.outputs["Color"],nt.nodes["Principled BSDF"].inputs["Base Color"])
nt.nodes["Principled BSDF"].inputs["Roughness"].default_value=0.8

def kill(pred):
    n=0
    for o in list(D.objects):
        if pred(o.name): D.objects.remove(o,do_unlink=True); n+=1
    return n
def sw(*p): return lambda n:n.startswith(p)
removed=kill(sw("WallFront_","WallSide","WallBack_","Side_glass","WinLo","WinHi","Side_dado","SideLights_","Entrance_c","PF","PSU","PUB","Sk","Floor_","Balc_slab","Balc_floor","Balc_fascia","TOrn"))
# niche props and old niche carcasses (shelves and their lights stay)
removed+=kill(lambda n:n[:2] in("NR","NS") and "_" in n and not n.split("_")[1].startswith(("Shelf","TopLED")))
# basement guard rails: the stair side is closed with a panelled spandrel instead
removed+=kill(lambda n:n.startswith("Bs") and any(k in n for k in("gbal","grail","fbal","frail","curb")))

def fuse(bm,drop=None):
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.0005)
    bm.verts.index_update(); bm.faces.ensure_lookup_table()
    seen={}
    for f in bm.faces: seen.setdefault(frozenset(v.index for v in f.verts),[]).append(f)
    dead=[f for fs in seen.values() if len(fs)>1 for f in fs]
    if drop: dead+=[f for f in bm.faces if f not in dead and drop(f.calc_center_median(),f.normal)]
    bmesh.ops.delete(bm,geom=list(set(dead)),context='FACES')
def addbox(bm,x0,x1,y0,y1,z0,z1):
    r=bmesh.ops.create_cube(bm,size=1.0)
    bmesh.ops.scale(bm,vec=(x1-x0,y1-y0,z1-z0),verts=r['verts']); bmesh.ops.translate(bm,vec=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),verts=r['verts'])
def gridwall(name,axis,a0,a1,us,zs,openings,mat="Wall_Sage",drop=None,skip=None):
    """one watertight wall: us = breakpoints along the wall, zs = heights, openings = [(u0,u1,z0,z1)]"""
    bm=bmesh.new()
    for i in range(len(us)-1):
        for j in range(len(zs)-1):
            uc=(us[i]+us[i+1])/2; zc=(zs[j]+zs[j+1])/2
            if any(o[0]<uc<o[1] and o[2]<zc<o[3] for o in openings): continue
            if skip and skip(uc,zc): continue
            if axis=='x': addbox(bm,us[i],us[i+1],a0,a1,zs[j],zs[j+1])
            else: addbox(bm,a0,a1,us[i],us[i+1],zs[j],zs[j+1])
    fuse(bm,drop); return mk(name,bm,mat,"Shell")
def breaks(lo,hi,openings,k0,k1,extra=()):
    s={lo,hi,*extra}
    for o in openings: s.add(o[k0]); s.add(o[k1])
    return sorted(v for v in s if lo<=v<=hi)

# ---- front wall (inside face y=-5.8): door, four tall windows below, four above, all on the same centre lines
WX=(4.15,7.0); WW=1.3
fo=[(-1.764,1.764,0,3.68)]
for s in(-1,1):
    for c in WX:
        fo.append((s*c-WW/2,s*c+WW/2,0.9,3.4)); fo.append((s*c-WW/2,s*c+WW/2,4.6,6.75))
gridwall("WallFront",'x',-6.05,-5.8,breaks(-9.5,9.5,fo,0,1),breaks(0,7.65,fo,2,3),fo,drop=lambda c,n:n.y<-0.5 or abs(c.x)>9.49 or c.z<0.001 or c.z>7.649)
# ---- side walls
for s,tag in((-1,"L"),(1,"R")):
    so=[(-1.58,0.82,0,2.77),(6.9,9.04,0,2.72),(8.11,10.49,3.6,6.32)]
    a0,a1=(-9.5,-9.25) if s<0 else (9.25,9.5)
    gridwall("WallSide"+tag,'y',a0,a1,breaks(-5.8,12.68,so,0,1,(10.05,)),breaks(0,7.65,so,2,3,(3.38,)),so,
             skip=lambda u,z:u>10.05 and z<3.38, drop=lambda c,n,s=s:n.x*s>0.5 or c.z<0.001 or c.z>7.649 or c.y<-5.799 or c.y>12.679)
# ---- rear wall under the balcony (stops under the balcony slab) and the upper back wall
ro=[(-5.87,-3.51,0,2.8),(-1.18,1.18,0,2.8),(3.51,5.87,0,2.8)]
gridwall("WallBackLo",'x',10.05,10.3,breaks(-9.25,9.25,ro,0,1),breaks(0,3.38,ro,2,3),ro,drop=lambda c,n:n.y>0.5 or abs(c.x)>9.249 or c.z<0.001 or c.z>3.379)
uo=[(-1.18,1.18,3.6,6.32)]
gridwall("WallBackHi",'x',12.43,12.68,breaks(-9.25,9.25,uo,0,1),breaks(3.38,7.65,uo,2,3,(3.6,)),uo,drop=lambda c,n:n.y>0.5 or abs(c.x)>9.249 or c.z<3.381 or c.z>7.649)

# ---- floor: one piece with the two basement stairwells cut out
bm=bmesh.new(); xs=[-9.25,-6.54,6.54,9.25]; ys=[-5.8,3.06,6.65,10.05]
for i in range(3):
    for j in range(3):
        if i!=1 and j==1: continue
        addbox(bm,xs[i],xs[i+1],ys[j],ys[j+1],-0.1,0)
fuse(bm,lambda c,n:n.z<-0.5 or abs(c.x)>9.249 or c.y<-5.799 or c.y>10.049); mk("Floor_main",bm,"Oak_Floor","Floor")
for o in D.objects:
    if o.name.startswith("Bs") and "_wall" in o.name:
        for v in o.data.vertices:
            if v.co.z>-0.05: v.co.z=-0.004

# ---- balcony: one smooth slab with a curved front edge
def yf(x): return 5.11+1.06*min(1,abs(x)/6.7)**2
N=96; X=[-9.25+18.5*i/N for i in range(N+1)]
def ribbon(name,prof,mat,col="Balcony",closed=True):
    """sweep a cross-section [(dy,z)] along the balcony's front edge"""
    bm=bmesh.new(); rows=[]
    for x in X: rows.append([bm.verts.new((x,yf(x)+dy,z)) for dy,z in prof])
    k=len(prof)
    for i in range(N):
        for j in range(k if closed else k-1):
            a,b=rows[i][j],rows[i][(j+1)%k]; c,d=rows[i+1][(j+1)%k],rows[i+1][j]
            bm.faces.new((a,b,c,d))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return mk(name,bm,mat,col)
def plate(name,z,mat,up,y_in=0.0):
    bm=bmesh.new(); f=[bm.verts.new((x,yf(x)+y_in,z)) for x in X]; b=[bm.verts.new((x,12.43,z)) for x in X]
    for i in range(N):
        q=(f[i],f[i+1],b[i+1],b[i]); bm.faces.new(q if up else q[::-1])
    return mk(name,bm,mat,"Balcony")
plate("Balc_floor",3.6,"Oak_Floor",True,0.02); plate("Balc_under",3.38,"Ceiling_Plaster",False,0.02)
ribbon("Balc_fascia",[(-0.06,3.30),(-0.06,3.62),(0.02,3.62),(0.02,3.30)],"Moulding_White")
ribbon("Balc_fasciaLip",[(-0.075,3.30),(-0.075,3.36),(-0.06,3.36),(-0.06,3.30)],"Moulding_White")
ribbon("Balc_fasciaB",[(-0.066,3.44),(-0.066,3.452),(-0.06,3.452),(-0.06,3.44)],"Brushed_Brass")

# ---- skirtings, broken at every door, cabinet and stair
def skirt(tag,axis,at,n,segs,z=0.0):
    for i,(a,b) in enumerate(segs):
        d=0.03; off=at+n*d/2
        if axis=='x': boxlh(f"Sk{tag}{i}",a,b,off-d/2,off+d/2,z,z+0.16,"Moulding_White","Trim"); boxlh(f"Sk{tag}{i}_b",a,b,off-d/2,off+d/2+n*0.002,z+0.16,z+0.168,"Brushed_Brass","Trim")
        else: boxlh(f"Sk{tag}{i}",off-d/2,off+d/2,a,b,z,z+0.16,"Moulding_White","Trim"); boxlh(f"Sk{tag}{i}_b",off-d/2,off+d/2+n*0.002,a,b,z+0.16,z+0.168,"Brushed_Brass","Trim")
skirt("F",'x',-5.8,1,[(-9.25,-1.94),(1.94,9.25)])
skirt("B",'x',10.05,-1,[(-9.25,-8.07),(-6.53,-6.05),(-3.33,-3.12),(-1.58,-1.36),(1.36,1.58),(3.12,3.33),(6.05,6.53),(8.07,9.25)])
for s,t in((-1,"L"),(1,"R")):
    skirt(t,'y',s*9.25,-s,[(-5.77,-5.37),(-2.18,-1.76),(1.0,1.86),(9.22,10.05)])
    skirt("U"+t,'y',s*9.25,-s,[(6.3,7.93),(10.67,12.40)],3.6)
skirt("UB",'x',12.43,-1,[(-9.22,-1.36),(1.36,9.22)],3.6)

# ---- wall panels: white moulding, thin gold line, lighter field inside
def panel(tag,axis,at,n,c,w,z0,z1,field=True):
    frame(tag,axis,at,n,c,w,z0,z1)
    if field:
        o=at+n*0.004; i=0.07
        if axis=='x': boxlh(tag+"_F",c-w/2+i,c+w/2-i,min(at,o),max(at,o),z0+i,z1-i,"Panel_Field","Trim")
        else: boxlh(tag+"_F",min(at,o),max(at,o),c-w/2+i,c+w/2-i,z0+i,z1-i,"Panel_Field","Trim")
for s in(-1,1):
    t="m" if s<0 else "p"
    panel("PF"+t+"a",'x',-5.8,1,s*2.52,0.84,0.35,3.3)          # between door and first window
    panel("PFU"+t+"a",'x',-5.8,1,s*2.52,0.84,4.42,7.0)
    panel("PFU"+t+"b",'x',-5.8,1,s*5.575,0.84,4.42,7.0)        # between the upper windows
    panel("PFU"+t+"c",'x',-5.8,1,s*8.42,0.84,4.42,7.0)
    for c in WX: panel(f"PFa{t}{c}",'x',-5.8,1,s*c,WW-0.1,0.3,0.74,False)   # apron under each window
    # side walls, upper level: one panel over the cabinets, one over the side door, two over the stair
    X0=s*9.25
    panel("PSU"+t+"a",'y',X0,-s,-3.775,3.15,4.0,7.0); panel("PSU"+t+"b",'y',X0,-s,-0.38,2.72,4.0,7.0)
    panel("PSU"+t+"c",'y',X0,-s,2.75,2.3,4.0,7.0); panel("PSU"+t+"d",'y',X0,-s,5.6,2.3,4.6,7.0)
    panel("PSU"+t+"e",'y',X0,-s,11.55,1.5,3.95,7.0)
    # side walls, ground level: a panel between front corner cabinet and the door is too narrow, so one over the door head
    for c in(3.1,6.2): panel(f"PUB{t}{c}",'x',12.43,-1,s*c,2.2,3.95,7.0)
panel("PFU0",'x',-5.8,1,0,3.88,4.42,7.0)
# ---- painted frieze under the cornice, all round the upper walls
def band(tag,axis,at,n,a,b,z0,z1,mat,d=0.006):
    o=at+n*d
    if axis=='x': boxlh(tag,a,b,min(at,o),max(at,o),z0,z1,mat,"Trim")
    else: boxlh(tag,min(at,o),max(at,o),a,b,z0,z1,mat,"Trim")
for tag,axis,at,n,a,b in(("Fz_F",'x',-5.8,1,-9.25,9.25),("Fz_B",'x',12.43,-1,-9.25,9.25),("Fz_L",'y',-9.25,1,-5.8,12.43),("Fz_R",'y',9.25,-1,-5.8,12.43)):
    band(tag,axis,at,n,a,b,7.13,7.40,"Frieze_Blue"); band(tag+"_g0",axis,at,n,a,b,7.115,7.13,"Brushed_Brass",0.009); band(tag+"_g1",axis,at,n,a,b,7.40,7.412,"Brushed_Brass",0.009)
result={"removed":removed,"objects":len(D.objects)}
