# Shared helpers and materials for the furniture scripts (exec'd by furniture_b.py)
# Real furniture for the hall (5 Dec): the sapphire velvet sofa, the Santa sleigh glass table and the blue velvet prayer book,
# after Mathilda's three 3D viewers and her picture of the book. Built in its own file (furniture/furniture.blend), metres, Z up.
# Materials are physically based (velvet with sheen, glass with transmission, brass and gold metal, walnut) so they keep
# working in the browser after export to glTF.
import bpy, bmesh, math, os
from mathutils import Vector

ROOT = '/Users/mathildaklingberg/3D Manor House/furniture'
TEX = ROOT + '/tex/'
sc = bpy.context.scene

# ---------------------------------------------------------------- materials
def image(name):
    p = TEX + name
    return bpy.data.images.load(p, check_existing=True)

def material(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, sheen=0.0, sheen_tint=(1, 1, 1), sheen_rough=0.4,
             tex=None, tex_scale=1.0, transmission=0.0, ior=1.45, clearcoat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = sheen
    b.inputs['Sheen Roughness'].default_value = sheen_rough
    b.inputs['Sheen Tint'].default_value = (*sheen_tint, 1)
    b.inputs['Transmission Weight'].default_value = transmission
    b.inputs['IOR'].default_value = ior
    b.inputs['Coat Weight'].default_value = clearcoat
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = image(tex)
        if tex_scale != 1.0:
            uv = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
            mp.inputs['Scale'].default_value = (tex_scale, tex_scale, 1)
            nt.links.new(uv.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t.inputs['Vector'])
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m

VELVET = material('Sapphire_Velvet', (0.03, 0.09, 0.26), rough=0.9, sheen=0.55, sheen_tint=(0.35, 0.5, 0.9), sheen_rough=0.45, tex='velvet_sofa.png', tex_scale=3)
BUTTON = material('Velvet_Button', (0.02, 0.06, 0.17), rough=0.6, sheen=0.6, sheen_tint=(0.5, 0.65, 1))
WALNUT = material('Carved_Walnut', (0.25, 0.12, 0.06), rough=0.35, tex='walnut.png', tex_scale=2, clearcoat=0.4)
BRASS = material('Brass_Studs', (0.78, 0.55, 0.25), rough=0.28, metal=1.0)
GOLD = material('Sleigh_Gold', (0.86, 0.62, 0.31), rough=0.24, metal=1.0)
GOLD_PALE = material('Sleigh_Gold_Pale', (0.93, 0.8, 0.58), rough=0.3, metal=1.0)
GLASS = material('Table_Glass', (0.88, 0.97, 0.95), rough=0.02, transmission=1.0, ior=1.5)
PINE = material('Pine_Sprig', (0.06, 0.16, 0.08), rough=0.7)
BOOK_VELVET = material('Book_Velvet', (0.55, 0.55, 0.6), rough=0.85, sheen=0.5, sheen_tint=(0.45, 0.55, 1.0), sheen_rough=0.3, tex='velvet_book.png', tex_scale=1)
BOOK_COVER = material('Book_Cover', (0.75, 0.75, 0.8), rough=0.85, sheen=0.5, sheen_tint=(0.45, 0.55, 1.0), sheen_rough=0.3, tex='cover.png')
GILT = material('Gilt_Edges', (1, 1, 1), rough=0.3, metal=1.0, tex='gilt.png')
RIBBON = material('Satin_Ribbon', (1, 1, 1), rough=0.3, sheen=0.4, tex='ribbon.png')

def link(o, parent, mat=None):
    for c in o.users_collection: c.objects.unlink(o)
    sc.collection.objects.link(o)
    o.parent = parent
    if mat: o.data.materials.clear(); o.data.materials.append(mat)
    return o

def empty(name):
    e = bpy.data.objects.new(name, None); sc.collection.objects.link(e); return e

def mesh_obj(name, verts, faces, parent, mat):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent
    o.data.materials.append(mat); return o

# meshes are built with bmesh (no operators: they need a window context)
def bm_obj(name, build, parent, mat, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=True):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new(); build(bm)
    for v in bm.verts: v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent
    o.location = loc; o.rotation_euler = rot; o.data.materials.append(mat)
    if smooth:
        for f in me.polygons: f.use_smooth = True
    return o

def box(name, size, loc, parent, mat, bevel=0.0, segs=3, subsurf=0, rot=(0, 0, 0)):
    o = bm_obj(name, lambda bm: bmesh.ops.create_cube(bm, size=1, calc_uvs=True), parent, mat, loc, rot, size)
    if bevel: m = o.modifiers.new('bevel', 'BEVEL'); m.width = bevel; m.segments = segs; m.limit_method = 'NONE'; m.harden_normals = False
    if subsurf: s = o.modifiers.new('sub', 'SUBSURF'); s.levels = subsurf; s.render_levels = subsurf
    return o

def sphere(name, r, loc, parent, mat, scale=(1, 1, 1), segs=16, rings=10):
    return bm_obj(name, lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=r, calc_uvs=True), parent, mat, loc, (0, 0, 0), scale)

def cylinder(name, r, depth, loc, parent, mat, rot=(0, 0, 0), segs=32, scale=(1, 1, 1)):
    return bm_obj(name, lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=r, radius2=r, depth=depth, calc_uvs=True), parent, mat, loc, rot, scale)

def plane(name, w, l, loc, parent, mat):
    def b(bm):
        vs = [bm.verts.new((x * w / 2, y * l / 2, 0)) for x, y in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
        f = bm.faces.new(vs); uv = bm.loops.layers.uv.active
        for lp, c in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]): lp[uv].uv = c
    return bm_obj(name, b, parent, mat, loc, smooth=False)

def tube(name, pts, radius, parent, mat, res=12, taper=None):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = radius; cu.bevel_resolution = 4; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    sp.order_u = min(4, len(pts)); sp.use_endpoint_u = True; sp.resolution_u = res
    o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); o.parent = parent
    o.data.materials.append(mat); return o

def studs(name, pts, r, parent):
    bm = bmesh.new()
    for p in pts:
        m = bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=r)
        bmesh.ops.translate(bm, verts=m['verts'], vec=Vector(p))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent; o.data.materials.append(BRASS)
    for f in o.data.polygons: f.use_smooth = True
    return o

def lathe(name, profile, loc, parent, mat, steps=28):
    # profile: list of (radius, z); turned around Z
    verts = []; faces = []; n = len(profile)
    for s in range(steps):
        a = 2 * math.pi * s / steps
        for r, z in profile: verts.append((loc[0] + r * math.cos(a), loc[1] + r * math.sin(a), loc[2] + z))
    for s in range(steps):
        s2 = (s + 1) % steps
        for i in range(n - 1): faces.append((s * n + i, s2 * n + i, s2 * n + i + 1, s * n + i + 1))
    o = mesh_obj(name, verts, faces, parent, mat)
    for f in o.data.polygons: f.use_smooth = True
    return o

