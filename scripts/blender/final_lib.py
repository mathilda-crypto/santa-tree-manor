# Shared helpers for the last rooms (5 Dec): the gym & spa house, the stable, the travel room. exec'd by final_a.py.
import bpy, bmesh, math, os, random
from mathutils import Vector
tau = 2 * math.pi
sc = bpy.context.scene
def mat(name, col, rough=0.5, metal=0.0, alpha=1.0, sheen=0.0, tex=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = sheen
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if tex:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(tex, check_existing=True)
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m
def root(n, parent=None, loc=(0, 0, 0)):
    e = bpy.data.objects.new(n, None); sc.collection.objects.link(e); e.parent = parent; e.location = loc; return e
def link(bm, name, m, parent, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent; o.data.materials.append(m); return o
def box(name, size, loc, m, parent, rot=(0, 0, 0), bevel=0.01, segs=2, soft=False):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    if bevel: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size) * 0.45), segments=segs, affect='EDGES')
    o = link(bm, name, m, parent, bevel > 0.02 or soft); o.location = loc; o.rotation_euler = rot
    if soft:
        md = o.modifiers.new('soft', 'SUBSURF'); md.levels = md.render_levels = 2
    return o
def lathe(name, prof, loc, m, parent, steps=28, rot=(0, 0, 0)):
    bm = bmesh.new(); rings = []
    for r, z in prof: rings.append([bm.verts.new((r * math.cos(i * tau / steps), r * math.sin(i * tau / steps), z)) for i in range(steps)])
    for a, b in zip(rings, rings[1:]):
        for i in range(steps): j = (i + 1) % steps; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = link(bm, name, m, parent, True); o.location = loc; o.rotation_euler = rot; return o
def blob(name, c, r, m, parent, segs=10, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=max(4, segs // 2 + 1), radius=1)
    for v in bm.verts: v.co = Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2]))
    o = link(bm, name, m, parent, True); o.location = c; o.rotation_euler = rot; return o
def tube(name, pts, r, m, parent, sides=8, r1=None):
    bm = bmesh.new(); pts = [Vector(p) for p in pts]; rings = []; n = len(pts)
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized(); a = d.cross(Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))).normalized(); b = d.cross(a)
        rr = r if r1 is None else r + (r1 - r) * i / max(1, n - 1)
        rings.append([bm.verts.new(p + (a * math.cos(k * tau / sides) + b * math.sin(k * tau / sides)) * rr) for k in range(sides)])
    for A, B in zip(rings, rings[1:]):
        for k in range(sides): bm.faces.new((A[k], A[(k + 1) % sides], B[(k + 1) % sides], B[k]))
    return link(bm, name, m, parent, True)
def torus(name, R, r, loc, m, parent, rot=(0, 0, 0), seg=32, sides=8):
    bm = bmesh.new(); rings = []
    for i in range(seg):
        a = i * tau / seg; c = Vector((R * math.cos(a), R * math.sin(a), 0)); n = Vector((math.cos(a), math.sin(a), 0))
        rings.append([bm.verts.new(c + n * r * math.cos(k * tau / sides) + Vector((0, 0, r * math.sin(k * tau / sides)))) for k in range(sides)])
    for i in range(seg):
        A, B = rings[i], rings[(i + 1) % seg]
        for k in range(sides): bm.faces.new((A[k], A[(k + 1) % sides], B[(k + 1) % sides], B[k]))
    o = link(bm, name, m, parent, True); o.location = loc; o.rotation_euler = rot; return o
def uvsphere(name, r, loc, m, parent, segs=64):   # keeps its picture mapping (for the globe)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=segs // 2, radius=r, calc_uvs=True)
    o = link(bm, name, m, parent, True); o.location = loc; return o
def export(roots, path):
    for o in bpy.data.objects: o.select_set(False)
    for r in roots:
        r.select_set(True)
        for c in r.children_recursive: c.select_set(True)
    bpy.context.view_layer.objects.active = roots[0]
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_image_format='WEBP')
