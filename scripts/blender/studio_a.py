# The studio (5 Dec), after Mathilda's two pictures: a wooden studio easel (H-frame base, centre mast, canvas ledge and top
# clamp) holding a canvas with a pencil drawing of a snowy landscape, and a small pine side table with a drawer and turned
# legs, a stoneware jar of brushes, a palette with dabs of paint and a linen cloth over the edge. Each piece has its origin on
# the floor: Easel, Side_Table. The drawing is mapped 0..1 on the material ST_Drawing, so the walkthrough can paint on it.
import bpy, bmesh, math, os
from mathutils import Vector, Euler, noise as NZ
P = '/Users/mathildaklingberg/3D Manor House/'
os.makedirs(P + 'studio', exist_ok=True)
bpy.ops.wm.read_homefile(use_empty=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene; tau = 2 * math.pi
def mat(name, col, rough=0.7, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; return m
M = {k: mat('ST_' + k, *v) for k, v in {'Wood': ((0.42, 0.24, 0.11), 0.55), 'Pine': ((0.62, 0.42, 0.24), 0.6), 'Drawing': ((0.9, 0.88, 0.84), 0.9), 'Linen': ((0.78, 0.7, 0.58), 0.95),
    'Stone': ((0.82, 0.78, 0.7), 0.5), 'Brass': ((0.8, 0.62, 0.32), 0.3, 1.0), 'Iron': ((0.12, 0.12, 0.13), 0.5, 0.8), 'Cloth': ((0.9, 0.87, 0.8), 0.95),
    'Palette': ((0.7, 0.52, 0.32), 0.5), 'PaintRed': ((0.6, 0.06, 0.06), 0.4), 'PaintBlue': ((0.1, 0.18, 0.4), 0.4), 'PaintWhite': ((0.95, 0.94, 0.9), 0.4),
    'PaintOchre': ((0.75, 0.52, 0.15), 0.4), 'PaintGreen': ((0.12, 0.3, 0.18), 0.4), 'Bristle': ((0.35, 0.25, 0.16), 0.9)}.items()}
def root(n): e = bpy.data.objects.new(n, None); sc.collection.objects.link(e); return e
def link(bm, name, m, parent, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent; o.data.materials.append(m); return o
def box(name, size, loc, m, parent, rot=(0, 0, 0), bevel=0.004):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    if bevel: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=2, affect='EDGES')
    o = link(bm, name, m, parent); o.location = loc; o.rotation_euler = rot; return o
def lathe(name, prof, loc, m, parent, steps=24, rot=(0, 0, 0)):
    bm = bmesh.new(); rings = []
    for r, z in prof: rings.append([bm.verts.new((r * math.cos(i * tau / steps), r * math.sin(i * tau / steps), z)) for i in range(steps)])
    for a, b in zip(rings, rings[1:]):
        for i in range(steps): j = (i + 1) % steps; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = link(bm, name, m, parent, True); o.location = loc; o.rotation_euler = rot; return o
def blob(name, c, r, m, parent, segs=10):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=segs // 2 + 1, radius=1)
    for v in bm.verts: v.co = Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2]))
    o = link(bm, name, m, parent, True); o.location = c; return o
def stick(name, a, b, w, d, m, parent):   # a square timber from a to b
    a, b = Vector(a), Vector(b); L = (b - a).length; o = box(name, (w, d, L), (a + b) / 2, m, parent, bevel=0.003)
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (b - a).to_track_quat('Z', 'Y'); return o

# ---------------------------------------------------------------- Easel (the canvas faces -Y)
ea = root('Easel')
for s in (-1, 1):
    box('BaseRail%d' % s, (0.07, 0.9, 0.06), (s * 0.34, 0, 0.03), M['Wood'], ea)
    stick('FrontLeg%d' % s, (s * 0.34, 0.02, 0.06), (s * 0.06, 0.02, 1.75), 0.045, 0.045, M['Wood'], ea)
box('BaseCross', (0.75, 0.07, 0.06), (0, 0.05, 0.09), M['Wood'], ea)
box('BaseCross2', (0.62, 0.06, 0.05), (0, 0.02, 0.27), M['Wood'], ea)
box('Mast', (0.07, 0.05, 2.05), (0, 0.0, 1.02), M['Wood'], ea)
stick('BackLeg', (0, 0.45, 0.06), (0, 0.03, 1.55), 0.045, 0.045, M['Wood'], ea)
box('Ledge', (0.86, 0.11, 0.035), (0, -0.07, 0.78), M['Wood'], ea)
box('LedgeLip', (0.86, 0.02, 0.05), (0, -0.12, 0.81), M['Wood'], ea)
box('Clamp', (0.18, 0.08, 0.05), (0, -0.05, 1.56), M['Wood'], ea)
box('ClampBlock', (0.09, 0.07, 0.07), (0, -0.04, 1.9), M['Wood'], ea)
lathe('Knob', [(0.0, 0), (0.025, 0), (0.025, 0.03), (0.0, 0.03)], (0.0, 0.025, 1.2), M['Iron'], ea, 12, (-math.pi / 2, 0, 0))
# the canvas: linen-wrapped stretcher with the drawing on its front, mapped 0..1
CW, CH, CZ0 = 0.82, 0.7, 0.8
box('CanvasBody', (CW, 0.025, CH), (0, -0.075, CZ0 + CH / 2), M['Linen'], ea, bevel=0.002)
bm = bmesh.new(); uv = bm.loops.layers.uv.new()
vs = [bm.verts.new(v) for v in [(-CW / 2, -0.0885, CZ0), (CW / 2, -0.0885, CZ0), (CW / 2, -0.0885, CZ0 + CH), (-CW / 2, -0.0885, CZ0 + CH)]]
f = bm.faces.new(vs)
for l, t in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]): l[uv].uv = t
f.normal_update()
if f.normal.y > 0: f.normal_flip()
link(bm, 'CanvasFront', M['Drawing'], ea)

# ---------------------------------------------------------------- Side_Table (top 0.56 x 0.42 at 0.72)
st = root('Side_Table'); TOP = 0.72
box('Top', (0.58, 0.44, 0.03), (0, 0, TOP - 0.015), M['Pine'], st, bevel=0.006)
box('Apron', (0.5, 0.36, 0.1), (0, 0, TOP - 0.08), M['Pine'], st)
box('Drawer', (0.3, 0.012, 0.075), (0, -0.183, TOP - 0.08), M['Pine'], st)
blob('DrawerKnob', (0, -0.195, TOP - 0.08), (0.012, 0.012, 0.012), M['Wood'], st)
for sx in (-1, 1):
    for sy in (-1, 1):
        lathe('Leg', [(0.012, 0), (0.016, 0.02), (0.014, 0.1), (0.02, 0.18), (0.017, 0.3), (0.022, 0.42), (0.018, 0.5), (0.026, 0.56), (0.026, 0.62), (0.0, 0.62)], (sx * 0.23, sy * 0.16, 0), M['Pine'], st, 16)
# the stoneware jar of brushes
lathe('Jar', [(0.0, 0), (0.05, 0), (0.06, 0.04), (0.062, 0.1), (0.052, 0.15), (0.055, 0.17), (0.05, 0.172), (0.045, 0.16), (0.0, 0.16)], (-0.14, 0.06, TOP), M['Stone'], st, 24)
for i in range(9):
    a = i * tau / 9; r = 0.022; tilt = 0.12 + 0.08 * math.sin(i * 1.7)
    base = Vector((-0.14 + r * math.cos(a), 0.06 + r * math.sin(a), TOP + 0.05)); d = Vector((math.cos(a) * tilt, math.sin(a) * tilt, 1)).normalized()
    L = 0.24 + 0.05 * math.sin(i * 2.3)
    stick('Brush%d' % i, base, base + d * L, 0.007, 0.007, M['Wood'], st)
    stick('Ferrule%d' % i, base + d * L, base + d * (L + 0.03), 0.009, 0.009, M['Brass'], st)
    stick('Bristle%d' % i, base + d * (L + 0.03), base + d * (L + 0.06), 0.008 if i % 2 else 0.012, 0.006, M['Bristle'], st)
# the palette with a thumb hole and dabs of paint
bm = bmesh.new(); n = 40; ring = []
for i in range(n):
    a = i * tau / n; r = 0.15 * (1 + 0.12 * math.cos(a) - 0.1 * math.exp(-((a - 2.6) / 0.25) ** 2))
    ring.append((0.12 + r * math.cos(a), -0.05 + r * 0.72 * math.sin(a)))
top = [bm.verts.new((x, y, TOP + 0.008)) for x, y in ring]; bot = [bm.verts.new((x, y, TOP + 0.002)) for x, y in ring]
bm.faces.new(top); bm.faces.new(bot[::-1])
for i in range(n): j = (i + 1) % n; bm.faces.new((bot[i], bot[j], top[j], top[i]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
o = link(bm, 'Palette', M['Palette'], st); o.rotation_euler = (0, 0, 0.3)
for k, (c, x, y) in enumerate([('PaintWhite', 0.2, -0.02), ('PaintRed', 0.16, 0.03), ('PaintBlue', 0.08, 0.04), ('PaintOchre', 0.03, 0.01), ('PaintGreen', 0.05, -0.08), ('PaintWhite', 0.14, -0.09)]):
    blob('Dab%d' % k, (x, y, TOP + 0.011), (0.016, 0.013, 0.006), M[c], st, 8)
# a linen cloth folded over the front edge
bm = bmesh.new(); W, D = 0.22, 0.32; nu, nv = 14, 18; grid = []
for j in range(nv + 1):
    row = []
    for i in range(nu + 1):
        u, v = i / nu, j / nv; x = 0.16 + (u - 0.5) * W; t = v * D
        if t < 0.18: y, z = -0.04 - t, TOP + 0.004 + 0.012 * NZ.noise(Vector((u * 3, v * 3, 1)))
        else: k = t - 0.18; y, z = -0.22 - 0.02 * math.sin(k * 6), TOP - k * 0.95
        row.append(bm.verts.new((x + 0.01 * NZ.noise(Vector((u * 5, v * 5, 2))), y + 0.008 * math.sin(u * 12), z)))
    grid.append(row)
for j in range(nv):
    for i in range(nu): bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
link(bm, 'Cloth', M['Cloth'], st, True)
bpy.ops.wm.save_as_mainfile(filepath=P + 'studio/studio.blend')
result = {'objects': len(bpy.data.objects)}
