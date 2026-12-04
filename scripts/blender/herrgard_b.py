# Herrgård restyle, part B: windows, curtains, cabinets, stair spandrels, chandelier, ceiling rose, sconces, mirrors, furniture
import bpy, bmesh, math
from mathutils import Matrix, Vector, Quaternion
exec(bpy.data.texts["helpers.py"].as_string())
D=bpy.data
def kill(pred):
    for o in list(D.objects):
        if pred(o.name): D.objects.remove(o,do_unlink=True)
kill(lambda n:n.startswith(("Ch_","HG_","EntranceMedallion")))
class G:
    """collects primitives per material, in a local frame: u = along the wall, d = out from the wall, z = up"""
    def __init__(s,name,col,origin=(0,0,0),r=(1,0,0),n=(0,1,0)):
        s.name=name; s.col=col; s.b={}
        s.M=Matrix(((r[0],n[0],0,origin[0]),(r[1],n[1],0,origin[1]),(0,0,1,origin[2]),(0,0,0,1)))
    def _add(s,t,mat,smooth):
        bmesh.ops.transform(t,matrix=s.M,verts=t.verts)
        for f in t.faces: f.smooth=smooth
        me=D.meshes.new("tmp"); t.to_mesh(me); t.free()
        s.b.setdefault(mat,bmesh.new()).from_mesh(me); D.meshes.remove(me)
    def box(s,u0,u1,d0,d1,z0,z1,mat):
        t=bmesh.new(); bmesh.ops.create_cube(t,size=1.0)
        bmesh.ops.scale(t,vec=(abs(u1-u0),abs(d1-d0),abs(z1-z0)),verts=t.verts); bmesh.ops.translate(t,vec=((u0+u1)/2,(d0+d1)/2,(z0+z1)/2),verts=t.verts); s._add(t,mat,False)
    def _axis(s,t,axis,scale,c):
        if scale: bmesh.ops.scale(t,vec=scale,verts=t.verts)
        if axis=='d': bmesh.ops.rotate(t,cent=(0,0,0),matrix=Matrix.Rotation(-math.pi/2,3,'X'),verts=t.verts)
        elif axis=='u': bmesh.ops.rotate(t,cent=(0,0,0),matrix=Matrix.Rotation(math.pi/2,3,'Y'),verts=t.verts)
        bmesh.ops.translate(t,vec=c,verts=t.verts)
    def cyl(s,c,r,h,mat,axis='z',r2=None,seg=16,scale=None,smooth=True):
        t=bmesh.new(); bmesh.ops.create_cone(t,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)
        s._axis(t,axis,scale,c); s._add(t,mat,smooth)
    def sph(s,c,r,mat,scale=None,seg=10,rings=6):
        t=bmesh.new(); bmesh.ops.create_uvsphere(t,u_segments=seg,v_segments=rings,radius=r)
        s._axis(t,'z',scale,c); s._add(t,mat,True)
    def seg(s,a,b,r,mat,n=8):
        a=Vector(a); b=Vector(b); d=b-a
        t=bmesh.new(); bmesh.ops.create_cone(t,cap_ends=True,segments=n,radius1=r,radius2=r,depth=d.length)
        bmesh.ops.rotate(t,cent=(0,0,0),matrix=Vector((0,0,1)).rotation_difference(d.normalized()).to_matrix(),verts=t.verts)
        bmesh.ops.translate(t,vec=(a+b)/2,verts=t.verts); s._add(t,mat,True)
    def path(s,pts,r,mat,n=8):
        for a,b in zip(pts,pts[1:]): s.seg(a,b,r,mat,n)
        for p in pts[1:-1]: s.sph(p,r*1.02,mat,seg=n,rings=4)
    def ann(s,c,r0,r1,h,mat,axis='z',seg=48,scale=None,half=False):
        t=bmesh.new(); rows=[]
        m=seg//2+1 if half else seg
        for i in range(m):
            a=(math.pi if half else 2*math.pi)*i/((m-1) if half else seg); ca,sa=math.cos(a),math.sin(a)
            rows.append([t.verts.new((rr*ca,rr*sa,zz)) for rr,zz in((r0,-h/2),(r1,-h/2),(r1,h/2),(r0,h/2))])
        for i in range(m-1 if half else m):
            A=rows[i]; B=rows[(i+1)%m]
            for j in range(4): t.faces.new((A[j],A[(j+1)%4],B[(j+1)%4],B[j]))
        if half:
            t.faces.new(rows[0]); t.faces.new(rows[-1])
        bmesh.ops.recalc_face_normals(t,faces=t.faces); s._axis(t,axis,scale,c); s._add(t,mat,True)
    def sheet(s,fn,nu,nz,mat):
        """fn(a,b) -> local point, a,b in 0..1; faces look out along +d"""
        t=bmesh.new(); V=[[t.verts.new(fn(i/nu,j/nz)) for j in range(nz+1)] for i in range(nu+1)]
        for i in range(nu):
            for j in range(nz): t.faces.new((V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]))
        t.normal_update()
        if sum(f.normal.y for f in t.faces)<0: bmesh.ops.reverse_faces(t,faces=t.faces)
        s._add(t,mat,True)
    def done(s):
        for mat,bm in s.b.items():
            me=D.meshes.new(f"{s.name}_{mat}"); bm.to_mesh(me); bm.free(); me.materials.append(D.materials[mat])
            o=D.objects.new(f"{s.name}_{mat}",me); coll(s.col).objects.link(o)
def candle(g,u,d,z,wax_h=0.13,r=0.015):
    g.cyl((u,d,z+0.006),r*2.6,0.012,"Brushed_Brass",seg=12); g.cyl((u,d,z+0.012+wax_h/2),r,wax_h,"Candle_Wax",seg=10)
    g.sph((u,d,z+0.012+wax_h+0.03),0.016,"Candle_Flame",scale=(1,1,2.0),seg=8,rings=5)

# =========================================================== front wall: windows, door surround, medallion
fw=G("HG_Front","Trim",(0,-5.8,0)); wn=G("HG_Windows","Trim",(0,-5.8,0)); cu=G("HG_Curtains","Trim",(0,-5.8,0))
WX=(4.15,7.0); HW=0.65
def window(c,z0,z1,rows,lower):
    wn.box(c-HW,c+HW,-0.14,-0.12,z0,z1,"Night_Glass")
    f=0.06
    for a,b,za,zb in((c-HW,c-HW+f,z0,z1),(c+HW-f,c+HW,z0,z1),(c-HW+f,c+HW-f,z0,z0+f),(c-HW+f,c+HW-f,z1-f,z1)): wn.box(a,b,-0.17,-0.09,za,zb,"Moulding_White")
    wn.box(c-0.025,c+0.025,-0.165,-0.095,z0+f,z1-f,"Moulding_White")
    for k in range(1,rows):
        zz=z0+f+(z1-z0-2*f)*k/rows
        wn.box(c-HW+f,c-0.025,-0.16,-0.10,zz-0.016,zz+0.016,"Moulding_White"); wn.box(c+0.025,c+HW-f,-0.16,-0.10,zz-0.016,zz+0.016,"Moulding_White")
    for sg in(-1,1): fw.box(c+sg*HW,c+sg*(HW+0.14),0,0.045,z0,z1,"Moulding_White")
    fw.box(c-HW-0.14,c+HW+0.14,0,0.045,z1,z1+0.14,"Moulding_White")
    if lower: fw.box(c-HW-0.2,c+HW+0.2,0,0.085,z1+0.14,z1+0.2,"Moulding_White")
    fw.box(c-HW-0.05,c+HW+0.05,-0.1,0.08,z0-0.05,z0,"Moulding_White")
def drape(c,sg,ztop,zbot,ztie):
    xo=c+sg*0.98; w0,wt,wb=0.56,0.24,0.40
    def w(z):
        if z>ztie: k=(z-ztie)/(ztop-ztie); return wt+(w0-wt)*(0.5-0.5*math.cos(math.pi*k))
        k=(ztie-z)/(ztie-zbot); return wt+(wb-wt)*(0.5-0.5*math.cos(math.pi*min(1,k*1.3)))
    def fn(a,b):
        z=zbot+(ztop-zbot)*b; ww=w(z); amp=0.022+0.03*(1-ww/w0)
        return (xo-sg*a*ww,0.125+amp*math.sin(a*math.pi*9),z)
    cu.sheet(fn,36,26,"Curtain_Gold")
    cu.box(xo-sg*0.27,xo+sg*0.005,0.07,0.19,ztie-0.02,ztie+0.02,"Brushed_Brass")
def valance(c,ztop,h):
    def fn(a,b):
        sc=0.5+0.5*abs(math.sin(a*math.pi*3))            # three swags
        z=ztop-h*(0.55+0.45*sc)*(1-b)
        return (c-0.93+1.86*a,0.165+0.028*math.sin(a*math.pi*15)*(1-b*0.5),z)
    cu.sheet(fn,60,6,"Curtain_Gold")
    cu.cyl((c,0.15,ztop+0.02),0.02,1.96,"Brushed_Brass",axis='u',seg=10)
    for sg in(-1,1): cu.sph((c+sg*1.0,0.15,ztop+0.02),0.04,"Brushed_Brass")
for sg in(-1,1):
    for c in WX:
        window(sg*c,0.9,3.4,4,True); window(sg*c,4.6,6.75,3,False)
        for d in(-1,1): drape(sg*c,d,3.74,0.03,1.3)
        valance(sg*c,3.74,0.42); valance(sg*c,7.02,0.36)
# door surround with a cornice, and the ST medallion on a blue ground above it
for sg in(-1,1): fw.box(sg*1.764,sg*1.94,0,0.05,0,3.68,"Moulding_White")
fw.box(-1.94,1.94,0,0.05,3.68,3.86,"Moulding_White"); fw.box(-2.0,2.0,0,0.075,3.86,3.92,"Moulding_White"); fw.box(-2.08,2.08,0,0.11,3.92,3.98,"Moulding_White")
fw.cyl((0,0.012,5.72),0.72,0.012,"Frieze_Blue",axis='d',seg=64); fw.ann((0,0.02,5.72),0.72,0.79,0.03,"Brushed_Brass",axis='d',seg=64)
fw.cyl((0,0.022,5.72),0.46,0.02,"Brushed_Brass",axis='d',seg=48); fw.ann((0,0.03,5.72),0.5,0.53,0.02,"Moulding_White",axis='d',seg=48)
for k in range(24):
    a=2*math.pi*k/24; fw.sph((0.625*math.cos(a),0.024,5.72+0.625*math.sin(a)),0.03,"Moulding_White",scale=(1,0.4,1),seg=8,rings=4)
st=D.objects.get("Ent_ST")
if st: st.location=(0,-5.765,5.72)
fw.done(); wn.done(); cu.done()

# =========================================================== cabinets (green painted, wood inside, lights kept)
def cabinet(tag,origin,r,n):
    g=G("HG_Cab"+tag,"Niches",origin,r,n); W=1.5
    g.box(-0.01,W+0.01,0,0.44,0,0.10,"Cabinet_Green"); g.box(0,W,0,0.42,0.10,0.46,"Cabinet_Green")
    for a,b in((0.09,W/2-0.035),(W/2+0.035,W-0.09)):
        g.box(a,b,0.42,0.432,0.16,0.41,"Panel_Field"); g.box(a+0.05,b-0.05,0.432,0.44,0.21,0.36,"Cabinet_Green")
    for sg in(-1,1): g.sph((W/2+sg*0.075,0.45,0.3),0.016,"Brushed_Brass")
    g.box(-0.025,W+0.025,0,0.465,0.46,0.50,"Cabinet_Wood"); g.box(-0.025,W+0.025,0.465,0.469,0.468,0.492,"Brushed_Brass")
    for a,b,la,lb in((0,0.07,0.07,0.076),(W-0.07,W,W-0.076,W-0.07)):
        g.box(a,b,0,0.42,0.50,2.82,"Cabinet_Green"); g.box(la,lb,0.012,0.40,0.50,2.81,"Cabinet_Wood")
    g.box(0.07,W-0.07,0,0.012,0.50,2.82,"Cabinet_Wood")
    g.box(0,W,0,0.42,2.82,2.92,"Cabinet_Green"); g.box(0.07,W-0.07,0.385,0.42,2.765,2.82,"Cabinet_Green")
    g.box(-0.03,W+0.03,0,0.45,2.92,2.97,"Cabinet_Green"); g.box(-0.03,W+0.03,0.45,0.454,2.935,2.955,"Brushed_Brass")
    g.box(-0.06,W+0.06,0,0.48,2.97,3.03,"Cabinet_Green"); g.done()
for i,x0 in enumerate((-8.05,-3.1,1.6,6.55)): cabinet(f"R{i}",(x0+1.5,10.05,0),(-1,0,0),(0,-1,0))
for i,y0 in enumerate((-5.35,-3.7)):
    cabinet(f"SL{i}",(-9.25,y0+1.5,0),(0,-1,0),(1,0,0)); cabinet(f"SR{i}",(9.25,y0,0),(0,1,0),(-1,0,0))

# =========================================================== stairs: close the underside with a spandrel and a soffit
for s,tag in((-1,"St-1"),(1,"St1")):
    bodies=sorted([o for o in D.objects if o.name.startswith(tag+"_body")],key=lambda o:min((o.matrix_world@Vector(c)).y for c in o.bound_box))
    K=[]
    for o in bodies:
        cs=[o.matrix_world@Vector(c) for c in o.bound_box]
        xin=max(c.x for c in cs) if s<0 else min(c.x for c in cs)
        K.append((min(c.y for c in cs),max(c.y for c in cs),min(c.z for c in cs),xin))
    ys=[k[0] for k in K]+[K[-1][1]]; zt=[k[2] for k in K]+[K[-1][2]]; xi=[k[3] for k in K]+[K[-1][3]]
    xi=[xi[0]]+[(xi[i-1]+xi[i])/2 for i in range(1,len(xi)-1)]+[xi[-1]]
    xi=[x+s*0.012 for x in xi]          # tuck it just behind the edge of the steps
    bm=bmesh.new(); lo=[bm.verts.new((xi[i],ys[i],0)) for i in range(len(ys))]; hi=[bm.verts.new((xi[i],ys[i],max(zt[i],0.0))) for i in range(len(ys))]
    # the soffit runs along the lowest corner of each step, so no step pokes through it when seen from the cellar stair
    zl=[0.0]+[max(z,0.0) for z in zt[:-1]]
    sl=[bm.verts.new((xi[i],ys[i],zl[i])) for i in range(len(ys))]; wl=[bm.verts.new((s*9.25,ys[i],zl[i])) for i in range(len(ys))]
    for i in range(len(ys)-1):
        if hi[i+1].co.z>0.001: bm.faces.new((lo[i],lo[i+1],hi[i+1],hi[i]) if hi[i].co.z>0.001 else (lo[i],lo[i+1],hi[i+1]))
        if sl[i+1].co.z>0.001: bm.faces.new((sl[i],sl[i+1],wl[i+1],wl[i]))
    bm.normal_update()
    for f in bm.faces:
        c=f.calc_center_median()
        want=Vector((-s,0,0)) if abs(f.normal.x)>0.5 else Vector((0,0,-1))
        if f.normal.dot(want)<0: f.normal_flip()
    mk("HG_Spandrel"+tag,bm,"Moulding_White","Stairs")
    # floor between the stairwell edge and the spandrel
    bm=bmesh.new(); pts=[(ys[i],xi[i]) for i in range(len(ys)) if 3.0<ys[i]]
    a=[bm.verts.new((s*6.54,max(y,3.06),0)) for y,x in pts]; b=[bm.verts.new((x if abs(x)>6.54 else s*6.54,max(y,3.06),0)) for y,x in pts]
    for i in range(len(pts)-1):
        f=bm.faces.new((a[i],a[i+1],b[i+1],b[i]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.0005); bm.normal_update()
    for f in bm.faces:
        if f.normal.z<0: f.normal_flip()
    mk("HG_StairFloor"+tag,bm,"Oak_Floor","Floor")

# =========================================================== chandelier: Gustavian crystal crown with candles
ch=G("HG_Chandelier","Chandelier",(0,0.6,0)); S=1.45; Z0=5.45
P=lambda r,a,z:(S*r*math.cos(a),S*r*math.sin(a),Z0+S*(z-Z0))
ch.seg((0,0,P(0,0,6.72)[2]),(0,0,8.6),0.012,"Brushed_Brass"); ch.seg(P(0,0,4.95),P(0,0,6.75),0.016*S,"Brushed_Brass")
ch.ann(P(0,0,6.62),0.2*S,0.235*S,0.03*S,"Brushed_Brass",seg=32); ch.sph(P(0,0,6.74),0.05*S,"Brushed_Brass")
for z,r,sc in((6.36,0.085,1.35),(6.02,0.12,1.0),(5.66,0.095,1.2),(5.2,0.075,1.3)): ch.sph(P(0,0,z),r*S,"Crystal",scale=(1,1,sc),seg=14,rings=8)
for z in(6.2,5.84,5.45,5.32): ch.cyl(P(0,0,z),0.045*S,0.04*S,"Brushed_Brass",seg=14)
ch.ann(P(0,0,5.45),0.86*S,0.9*S,0.035*S,"Brushed_Brass",seg=64)
for k in range(4):
    a=math.pi/4+k*math.pi/2; ch.seg(P(0.04,a,5.45),P(0.86,a,5.45),0.008*S,"Brushed_Brass",6)
def prism(p,h=0.07,r=0.02): ch.sph(p,r*S,"Crystal",scale=(1,1,h/r),seg=6,rings=4); ch.sph((p[0],p[1],p[2]+h*S+0.012*S),0.011*S,"Crystal",seg=6,rings=4)
def chain(a0,r0,z0,a1,r1,z1,n,sag):
    for i in range(1,n):
        t=i/n; ch.sph(P(r0+(r1-r0)*t,a0+(a1-a0)*t,z0+(z1-z0)*t-sag*math.sin(math.pi*t)),0.015*S,"Crystal",seg=6,rings=4)
for k in range(8):
    a=2*math.pi*k/8
    ch.path([P(0.05,a,5.32),P(0.45,a,5.16),P(0.9,a,5.17),P(1.12,a,5.33),P(1.18,a,5.5)],0.011*S,"Brushed_Brass")
    p=P(1.18,a,5.5); candle(ch,p[0],p[1],p[2],0.17*S,0.017*S); ch.cyl((p[0],p[1],p[2]-0.004),0.075*S,0.008,"Crystal",seg=14)
    prism(P(1.18,a,5.33)); chain(a,0.22,6.6,a,1.16,5.5,13,0.16); chain(a,0.88,5.42,a,0.06,4.93,10,-0.1)
    a2=a+math.pi/8; prism(P(0.88,a2,5.26),0.085,0.022); prism(P(0.88,a,5.3),0.06,0.018)
    prism(P(0.22,a2,6.5),0.05,0.016)
for k in range(4):
    a=math.pi/4+k*math.pi/2
    ch.path([P(0.05,a,5.86),P(0.3,a,5.78),P(0.5,a,5.86),P(0.55,a,6.0)],0.01*S,"Brushed_Brass")
    p=P(0.55,a,6.0); candle(ch,p[0],p[1],p[2],0.15*S,0.016*S); prism(P(0.55,a,5.86),0.05,0.016)
ch.sph(P(0,0,4.86),0.07*S,"Crystal",seg=12,rings=8); prism(P(0,0,4.66),0.08,0.024)
ch.done()
# ceiling rose (takrosett) round the dome
cr=G("HG_Rose","Trim",(0,0.6,0))
cr.ann((0,0,7.625),2.82,3.0,0.05,"Moulding_White",seg=72); cr.ann((0,0,7.635),3.42,3.52,0.03,"Moulding_White",seg=72); cr.ann((0,0,7.64),3.6,3.63,0.012,"Brushed_Brass",seg=72)
for k in range(32):
    a=2*math.pi*k/32; g2=G("x","Trim",(0,0.6,0),(math.cos(a),math.sin(a),0),(-math.sin(a),math.cos(a),0)); g2.b=cr.b
    g2.sph((3.21,0,7.645),0.19,"Moulding_White",scale=(1.0,0.34,0.16),seg=10,rings=6)
cr.done()

# =========================================================== sconces, mirrors, consoles, benches
def sconce(g,u,z):
    g.ann((u,0.012,z),0.11,0.145,0.024,"Brushed_Brass",axis='d',seg=32,scale=(1,1.5,1)); g.cyl((u,0.008,z),0.112,0.008,"Mirror_Glass",axis='d',seg=32,scale=(1,1.5,1))
    g.sph((u,0.02,z+0.235),0.03,"Brushed_Brass"); g.sph((u,0.02,z-0.235),0.022,"Brushed_Brass")
    for sg in(-1,1):
        g.path([(u,0.02,z-0.2),(u+sg*0.07,0.1,z-0.25),(u+sg*0.15,0.15,z-0.2),(u+sg*0.165,0.15,z-0.12)],0.008,"Brushed_Brass",6)
        candle(g,u+sg*0.165,0.15,z-0.12,0.12,0.013); g.sph((u+sg*0.165,0.15,z-0.2),0.014,"Crystal",scale=(1,1,3),seg=6,rings=4)
def mirror(g,u,z,rx=0.42,rz=0.62):
    k=rz/rx
    g.ann((u,0.02,z),rx,rx+0.07,0.04,"Brushed_Brass",axis='d',seg=56,scale=(1,k,1)); g.cyl((u,0.012,z),rx+0.005,0.012,"Mirror_Glass",axis='d',seg=56,scale=(1,k,1))
    g.sph((u,0.035,z+rz+0.11),0.05,"Brushed_Brass")
    for sg in(-1,1): g.sph((u+sg*0.1,0.035,z+rz+0.09),0.07,"Brushed_Brass",scale=(1.3,0.35,0.5)); g.path([(u+sg*0.06,0.035,z+rz+0.06),(u+sg*0.14,0.035,z+rz-0.06)],0.012,"Brushed_Brass",6)
def console(g,u):
    g.ann((u,0,0.815),0.0,0.42,0.035,"Marble_Top",seg=40,half=True); g.ann((u,0,0.75),0.0,0.38,0.1,"Moulding_White",seg=40,half=True)
    g.ann((u,0,0.705),0.375,0.388,0.012,"Brushed_Brass",seg=40,half=True)
    for a in(22,90,158):
        ca,sa=math.cos(math.radians(a)),math.sin(math.radians(a)); g.cyl((u+0.33*ca,0.33*sa,0.35),0.016,0.7,"Moulding_White",r2=0.032,seg=10); g.cyl((u+0.33*ca,0.33*sa,0.02),0.022,0.04,"Brushed_Brass",seg=10)
    # three-armed candelabra with crystal drops
    g.cyl((u,0.2,0.845),0.07,0.025,"Brushed_Brass"); g.seg((u,0.2,0.85),(u,0.2,1.16),0.011,"Brushed_Brass"); g.sph((u,0.2,0.98),0.03,"Crystal"); candle(g,u,0.2,1.16,0.13)
    for sg in(-1,1):
        g.path([(u,0.2,1.0),(u+sg*0.08,0.2,0.97),(u+sg*0.15,0.2,1.02),(u+sg*0.16,0.2,1.1)],0.008,"Brushed_Brass",6); candle(g,u+sg*0.16,0.2,1.1,0.12)
        g.sph((u+sg*0.16,0.2,1.03),0.014,"Crystal",scale=(1,1,3),seg=6,rings=4)
def bench(g,u,z,W=1.8):
    for uu in(-W/2+0.04,0,W/2-0.04):
        g.cyl((u+uu,0.5,z+0.19),0.018,0.38,"Pearl_Grey",r2=0.03,seg=10); g.box(u+uu-0.03,u+uu+0.03,0.03,0.09,z,z+1.0,"Pearl_Grey")
    g.box(u-W/2,u+W/2,0.03,0.54,z+0.38,z+0.44,"Pearl_Grey"); g.box(u-W/2+0.03,u+W/2-0.03,0.07,0.52,z+0.44,z+0.52,"Check_Blue")
    g.box(u-W/2,u+W/2,0.03,0.08,z+0.94,z+1.0,"Pearl_Grey"); g.box(u-W/2,u+W/2,0.035,0.075,z+0.58,z+0.62,"Pearl_Grey")
    n=15
    for i in range(1,n):
        uu=-W/2+W*i/n
        if abs(uu)>0.05: g.cyl((u+uu,0.055,z+0.78),0.011,0.32,"Pearl_Grey",seg=8)
    for sg in(-1,1):
        g.box(u+sg*(W/2-0.05),u+sg*W/2,0.08,0.5,z+0.66,z+0.70,"Pearl_Grey"); g.cyl((u+sg*(W/2-0.025),0.47,z+0.55),0.014,0.22,"Pearl_Grey",seg=8)
        g.cyl((u+sg*(W/2-0.025),0.28,z+0.55),0.011,0.22,"Pearl_Grey",seg=8)
f=G("HG_FrontDeco","Props",(0,-5.8,0))
for sg in(-1,1): sconce(f,sg*5.575,2.15); console(f,sg*5.575)
f.done()
u=G("HG_UpperDeco","Props",(0,12.43,0),(-1,0,0),(0,-1,0))
for sg in(-1,1):
    mirror(u,sg*3.1,5.75); bench(u,sg*3.1,3.6); sconce(u,sg*4.65,5.45); sconce(u,sg*1.68,5.45); mirror(u,sg*6.2,5.75,0.34,0.5); sconce(u,sg*8.3,5.45)
u.done()
for s,r,n in((-1,(0,-1,0),(1,0,0)),(1,(0,1,0),(-1,0,0))):
    g=G("HG_SideDeco"+("L" if s<0 else "R"),"Props",(s*9.25,0,0),r,n)
    # local u runs along the wall: u = -s*y
    for y in(-3.775,-0.38): mirror(g,-y if s<0 else y,5.5,0.36,0.52)
    g.done()
# thresholds in every doorway, so no floor is missing between the door and the room
T=[(-1.764,1.764,-6.05,-5.8,0),(-5.87,-3.51,10.05,10.3,0),(-1.18,1.18,10.05,10.3,0),(3.51,5.87,10.05,10.3,0),(-1.18,1.18,12.43,12.68,3.6)]
for s in(-1,1):
    a,b=sorted((s*9.25,s*9.5)); T+=[(a,b,-1.58,0.82,0),(a,b,6.9,9.04,0),(a,b,8.11,10.49,3.6)]
for i,(x0,x1,y0,y1,z) in enumerate(T): boxlh(f"HG_Thr{i}",x0,x1,y0,y1,z-0.1,z+0.01,"Pearl_Grey","Trim")
# cellar stairs: nothing of theirs may sit in the floor plane, and they get a light of their own
for o in D.objects:
    if o.name.startswith("Bs") and o.name.endswith("_dark"):
        for v in o.data.vertices:
            if v.co.z>-0.05: v.co.z=-0.11
for s in(-1,1):
    n="HG_BsLight"+("L" if s<0 else "R")
    if n in D.objects: D.objects.remove(D.objects[n],do_unlink=True)
    l=D.lights.new(n,'POINT'); l.energy=160; l.color=(1.0,0.86,0.7); l.shadow_soft_size=0.5
    o=D.objects.new(n,l); o.location=(s*7.9,4.4,-0.55); coll("Lights").objects.link(o)
result={"objects":len(D.objects)}
