
import bpy, bmesh, math
from mathutils import Matrix, Vector
Mt=bpy.data.materials
def coll(name):
    c=bpy.data.collections.get(name)
    if not c:
        c=bpy.data.collections.new(name); bpy.data.collections["Hall"].children.link(c)
    return c
def mk(name,bm,mat,col,bevel=0.0,smooth=False):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if mat: me.materials.append(Mt[mat])
    if smooth:
        for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new(name,me); coll(col).objects.link(o)
    if bevel>0:
        m=o.modifiers.new("Bevel","BEVEL"); m.width=bevel; m.segments=2; m.limit_method='ANGLE'
    return o
def box(name,c,s,mat,col="Shell",bevel=0.0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1.0); bmesh.ops.scale(bm,vec=s,verts=bm.verts); bmesh.ops.translate(bm,vec=c,verts=bm.verts)
    return mk(name,bm,mat,col,bevel)
def boxlh(name,x0,x1,y0,y1,z0,z1,mat,col="Shell",bevel=0.0):
    return box(name,((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),(abs(x1-x0),abs(y1-y0),abs(z1-z0)),mat,col,bevel)
def cyl(name,c,r,h,mat,col="Props",seg=48,r2=None,caps=True,bevel=0.0):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=caps,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)
    bmesh.ops.translate(bm,vec=c,verts=bm.verts); return mk(name,bm,mat,col,bevel,smooth=True)
def sph(name,c,r,mat,col="Props",seg=24):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=r); bmesh.ops.translate(bm,vec=c,verts=bm.verts)
    return mk(name,bm,mat,col,smooth=True)
def beam(name,a,b,w,h,mat,col="Stairs"):
    a=Vector(a); b=Vector(b); d=b-a
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1.0); bmesh.ops.scale(bm,vec=(w,h,d.length),verts=bm.verts)
    q=d.to_track_quat('Z','Y'); bmesh.ops.transform(bm,matrix=q.to_matrix().to_4x4(),verts=bm.verts)
    bmesh.ops.translate(bm,vec=(a+b)/2,verts=bm.verts); return mk(name,bm,mat,col)
# wall along an axis with rectangular openings. axis 'x' => wall runs along X at y=at ; axis 'y' => runs along Y at x=at
def wall(tag,axis,at,lo,hi,z0,z1,openings,t=0.25,mat="Cream_Lacquer",col="Shell"):
    def piece(i,a,b,c,d):
        if b-a<0.001 or d-c<0.001: return
        if axis=='x': boxlh(f"{tag}_{i}",a,b,at-t/2,at+t/2,c,d,mat,col)
        else: boxlh(f"{tag}_{i}",at-t/2,at+t/2,a,b,c,d,mat,col)
    cur=lo; i=0
    for (cc,w,b,top) in sorted(openings):
        l,h=cc-w/2,cc+w/2
        piece(i,cur,l,z0,z1); i+=1
        piece(i,l,h,z0,b); i+=1
        piece(i,l,h,top,z1); i+=1
        cur=h
    piece(i,cur,hi,z0,z1)
# rectangular moulding frame on a wall face. face: 'x+' etc gives normal direction
def frame(tag,axis,at,normal,c,w,z0,z1,t=0.07,d=0.04,mat="Moulding_White",brass=True,col="Trim"):
    pts=[]
    def seg(n,a,b,za,zb):
        off=at+normal*d/2
        if axis=='x': boxlh(n,a,b,off-d/2,off+d/2,za,zb,mat,col,bevel=0.008)
        else: boxlh(n,off-d/2,off+d/2,a,b,za,zb,mat,col,bevel=0.008)
    seg(tag+"_T",c-w/2,c+w/2,z1-t,z1); seg(tag+"_B",c-w/2,c+w/2,z0,z0+t)
    seg(tag+"_L",c-w/2,c-w/2+t,z0,z1); seg(tag+"_R",c+w/2-t,c+w/2,z0,z1)
    if brass:
        i=t+0.025; bt=0.008; off=at+normal*0.006
        def bseg(n,a,b,za,zb):
            if axis=='x': boxlh(n,a,b,off-0.004,off+0.004,za,zb,"Brushed_Brass",col)
            else: boxlh(n,off-0.004,off+0.004,a,b,za,zb,"Brushed_Brass",col)
        bseg(tag+"_bT",c-w/2+i,c+w/2-i,z1-i-bt,z1-i); bseg(tag+"_bB",c-w/2+i,c+w/2-i,z0+i,z0+i+bt)
        bseg(tag+"_bL",c-w/2+i,c-w/2+i+bt,z0+i,z1-i); bseg(tag+"_bR",c+w/2-i-bt,c+w/2-i,z0+i,z1-i)
# door casing (architrave) around an opening, on one face
def casing(tag,axis,at,normal,c,w,b,top,col="Trim"):
    off=at+normal*0.14
    def s(n,a,bb,za,zb,dd=0.05):
        if axis=='x': boxlh(n,a,bb,off-dd/2,off+dd/2,za,zb,"Moulding_White",col,bevel=0.01)
        else: boxlh(n,off-dd/2,off+dd/2,a,bb,za,zb,"Moulding_White",col,bevel=0.01)
    s(tag+"_cL",c-w/2-0.16,c-w/2,b,top+0.16); s(tag+"_cR",c+w/2,c+w/2+0.16,b,top+0.16)
    s(tag+"_cT",c-w/2-0.22,c+w/2+0.22,top+0.16,top+0.3,0.07)
# double door leaves (closed) in an opening
def double_door(tag,axis,at,c,w,b,top,glazed=False,col="Doors"):
    lw=w/2-0.01; th=0.07
    for k,s in enumerate((-1,1)):
        cc=c+s*(w/4)
        def p(n,a,bb,za,zb,dd,m):
            if axis=='x': boxlh(n,a,bb,at-dd/2,at+dd/2,za,zb,m,col,bevel=0.006)
            else: boxlh(n,at-dd/2,at+dd/2,a,bb,za,zb,m,col,bevel=0.006)
        if not glazed:
            p(f"{tag}_leaf{k}",cc-lw/2,cc+lw/2,b,top,th,"Door_Cream")
            for pz in ((b+0.25,b+(top-b)*0.42),(b+(top-b)*0.5,top-0.25)):
                p(f"{tag}_pan{k}_{pz[0]:.2f}",cc-lw/2+0.14,cc+lw/2-0.14,pz[0],pz[1],th+0.03,"Moulding_White")
                p(f"{tag}_pin{k}_{pz[0]:.2f}",cc-lw/2+0.19,cc+lw/2-0.19,pz[0]+0.05,pz[1]-0.05,th+0.045,"Door_Cream")
        else:
            gb=b+(top-b)*0.36
            p(f"{tag}_leafB{k}",cc-lw/2,cc+lw/2,b,gb,th,"Door_Cream")
            p(f"{tag}_glass{k}",cc-lw/2+0.1,cc+lw/2-0.1,gb,top-0.1,0.03,"Night_Glass")
            for zz in (gb, gb+(top-gb)/3, gb+2*(top-gb)/3, top-0.05):
                p(f"{tag}_mz{k}_{zz:.2f}",cc-lw/2,cc+lw/2,zz-0.035,zz+0.035,th+0.01,"Door_Cream")
            for xx in (cc-lw/2+0.05,cc,cc+lw/2-0.05):
                p(f"{tag}_mx{k}_{xx:.2f}",xx-0.04,xx+0.04,gb,top,th+0.01,"Door_Cream")
            p(f"{tag}_kick{k}",cc-lw/2+0.12,cc+lw/2-0.12,b+0.12,gb-0.12,th+0.03,"Moulding_White")
        # brass handle
        hx=c+s*0.12; hz=b+1.05
        p(f"{tag}_hdl{k}",hx-0.02,hx+0.02,hz-0.25,hz+0.25,th+0.1,"Brushed_Brass")
