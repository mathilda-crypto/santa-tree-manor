# The doors in Blender (5 Dec), after Mathilda's two pictures: a panelled double door (a tall raised upper panel and a lower
# one, each in a moulded frame) and a French glazed door (two by five panes over a raised bottom panel, a half-round
# astragal where the leaves meet, a lever handle with a round rose and a keyhole). One leaf is made for each size of door
# in the house and exported together (doors/Door_Set.glb). Each leaf: the hinge edge at x = 0, the leaf running along +x,
# height up, the faces front and back. The browser mirrors the second leaf of a pair and gives the parts the room's own
# colours by name (D_leaf, D_mould, D_glass, D_iron, D_dark).
import bpy, bmesh, math, os
from mathutils import Vector
P = '/Users/mathildaklingberg/3D Manor House/'
os.makedirs(P + 'doors', exist_ok=True)
F = P + 'doors/doors.blend'
if os.path.exists(F): bpy.ops.wm.open_mainfile(filepath=F)
else:
    bpy.ops.wm.read_homefile(use_empty=True); bpy.ops.wm.save_as_mainfile(filepath=F)
exec(open(P + 'scripts/furn_lib.py').read())
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
def mat(name, color, rough=0.5, metal=0.0):
    return bpy.data.materials.get(name) or material(name, color, rough=rough, metal=metal)
LEAF = mat('D_leaf', (0.24, 0.29, 0.3), 0.55); MOULD = mat('D_mould', (0.3, 0.36, 0.37), 0.5)
GLASS = mat('D_glass', (0.02, 0.03, 0.06), 0.05); IRON = mat('D_iron', (0.02, 0.02, 0.022), 0.35, 0.8); DARK = mat('D_dark', (0.005, 0.005, 0.005), 0.8)
def muv(o):
    if o.type != 'MESH': return
    me = o.data; uvl = me.uv_layers.active or me.uv_layers.new(name='UVMap')
    for f in me.polygons:
        n = f.normal
        for li in f.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co + o.location
            if abs(n.z) >= max(abs(n.x), abs(n.y)): uvl.data[li].uv = (v.x, v.y)
            elif abs(n.x) >= abs(n.y): uvl.data[li].uv = (v.y, v.z)
            else: uvl.data[li].uv = (v.x, v.z)
# boxes in leaf coordinates: u along the leaf, v up, t through the leaf (Blender y = -t)
def bx(r, m, u0, u1, v0, v1, t0, t1, bev=0.004, segs=2):
    return box('b', (u1 - u0, t1 - t0, v1 - v0), ((u0 + u1) / 2, -(t0 + t1) / 2, (v0 + v1) / 2), r, m, bevel=bev, segs=segs)
def raised(r, u0, u1, v0, v1, th):
    # a fielded panel in an opening: the thin panel, a raised field with bevelled edges and a moulded frame, on both faces
    bx(r, LEAF, u0 - 0.01, u1 + 0.01, v0 - 0.01, v1 + 0.01, -th * 0.22, th * 0.22, bev=0.002)
    ins = min(0.07, (u1 - u0) * 0.14)
    for s in (-1, 1):
        t = s * th * 0.22
        bx(r, LEAF, u0 + ins, u1 - ins, v0 + ins, v1 - ins, min(t, t + s * 0.022), max(t, t + s * 0.022), bev=0.016, segs=3)   # the raised field
        mw, mt = 0.03, th / 2 + 0.012   # the bolection moulding round the opening, standing proud of the frame
        for (a0, a1, b0, b1) in ((u0 - mw, u1 + mw, v1 - 0.002, v1 + mw), (u0 - mw, u1 + mw, v0 - mw, v0 + 0.002), (u0 - mw, u0 + 0.002, v0, v1), (u1 - 0.002, u1 + mw, v0, v1)):
            bx(r, MOULD, a0, a1, b0, b1, min(s * th * 0.22, s * mt), max(s * th * 0.22, s * mt), bev=0.008, segs=3)
def handle(r, w, th, h):
    u = w - 0.085; v = 1.05
    for s in (-1, 1):
        t = s * (th / 2)
        o = cylinder('rose', 0.028, 0.01, (u, -(t + s * 0.005), v), r, IRON, rot=(math.pi / 2, 0, 0), segs=24)
        a, b = Vector((u, -(t + s * 0.05), v)), Vector((u, -(t + s * 0.01), v))
        rod_ = bm_obj('neck', lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=0.009, radius2=0.009, depth=0.045, calc_uvs=True), r, IRON, tuple((a + b) / 2))
        rod_.rotation_euler = (math.pi / 2, 0, 0)
        lever = box('lever', (0.13, 0.018, 0.016), (u - 0.06, -(t + s * 0.055), v), r, IRON, bevel=0.007, segs=3)
        cylinder('esc', 0.019, 0.008, (u, -(t + s * 0.004), v - 0.11), r, IRON, rot=(math.pi / 2, 0, 0), segs=20)
        box('keyhole', (0.006, 0.004, 0.016), (u, -(t + s * 0.009), v - 0.113), r, DARK)
def leaf(name, w, h, kind, th=0.06):
    r = empty(name)
    sw, tr, br, mr = min(0.13, w * 0.12), 0.13, 0.22, 0.16
    bx(r, LEAF, 0, sw, 0, h, -th / 2, th / 2); bx(r, LEAF, w - sw, w, 0, h, -th / 2, th / 2)   # stiles
    bx(r, LEAF, sw, w - sw, h - tr, h, -th / 2, th / 2); bx(r, LEAF, sw, w - sw, 0, br, -th / 2, th / 2)   # top and bottom rails
    if kind == 'panel':
        m0 = h * 0.33; bx(r, LEAF, sw, w - sw, m0, m0 + mr, -th / 2, th / 2)   # middle rail
        raised(r, sw, w - sw, br, m0, th); raised(r, sw, w - sw, m0 + mr, h - tr, th)
    else:
        m0 = h * 0.24; bx(r, LEAF, sw, w - sw, m0, m0 + mr, -th / 2, th / 2)
        raised(r, sw, w - sw, br, m0, th)
        g0, g1, u0, u1 = m0 + mr, h - tr, sw, w - sw
        bx(r, GLASS, u0, u1, g0, g1, -0.004, 0.004, bev=0)
        bar = 0.032
        for k in range(1, 5):   # glazing bars: one upright, four across, chamfered, standing out on both faces
            v = g0 + (g1 - g0) * k / 5; bx(r, LEAF, u0, u1, v - bar / 2, v + bar / 2, -th * 0.4, th * 0.4, bev=0.009, segs=2)
        cols = 3 if w > 1.4 else 2   # wide leaves get three columns, so the panes keep the tall shape of the picture
        for k in range(1, cols):
            uc = u0 + (u1 - u0) * k / cols; bx(r, LEAF, uc - bar / 2, uc + bar / 2, g0, g1, -th * 0.4, th * 0.4, bev=0.009, segs=2)
        for s in (-1, 1):   # a small ovolo bead round the glass on both faces
            t0, t1 = sorted((s * th / 2, s * (th / 2 + 0.006)))
            for (a0, a1, b0, b1) in ((u0, u1, g1 - 0.02, g1), (u0, u1, g0, g0 + 0.02), (u0, u0 + 0.02, g0, g1), (u1 - 0.02, u1, g0, g1)):
                bx(r, MOULD, a0, a1, b0, b1, t0, t1, bev=0.005)
    handle(r, w, th, h)
    return r
def astragal():
    r = empty('Astragal')   # 1 m tall: the browser stretches it to the door's height; its centre line is the meeting edge
    for s in (-1, 1):
        o = cylinder('bead', 0.02, 1.0, (0, -s * 0.03, 0.5), r, LEAF, segs=16); o.scale = (1, 0.55, 1)
    box('core', (0.03, 0.06, 1.0), (0, 0, 0.5), r, LEAF)
    return r
# every size of leaf (two columns of panes, three on the wide ones) in the house: (kind, width, height, thickness)
SIZES = [('glazed', 1.762, 3.679, 0.06), ('panel', 1.178, 2.8, 0.06), ('panel', 1.198, 2.77, 0.06), ('panel', 1.068, 2.72, 0.06), ('panel', 1.188, 2.72, 0.06),
         ('panel', 1.178, 2.72, 0.06), ('panel', 1.22, 2.82, 0.06), ('glazed', 1.76, 3.6, 0.1), ('glazed', 1.5, 3.3, 0.1), ('glazed', 1.24, 3.2, 0.1)]
roots = [leaf('Leaf_%s_%dx%d' % (k, round(w * 1000), round(h * 1000)), w, h, k, th) for k, w, h, th in SIZES] + [astragal()]
for rt in roots:
    for c in rt.children_recursive: muv(c)
for i, rt in enumerate(roots): rt.location = (i * 2.2, 0, 0)
bpy.ops.wm.save_mainfile()
for o in bpy.data.objects: o.select_set(False)
for rt in roots:
    rt.location = (0, 0, 0); rt.select_set(True)
    for c in rt.children_recursive: c.select_set(True)
bpy.context.view_layer.objects.active = roots[0]
result = {'leaves': [r.name for r in roots]}
