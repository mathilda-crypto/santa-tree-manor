# The X-In room (5 Dec), after Mathilda's picture: a room for skin refreshment and for watching films. White leather
# treatment loungers on white plinths edged in gold, a long cream marble vanity with gold taps, bottles and a vase of white
# hydrangeas, a crystal chandelier with tiers of drops, cream pilasters with carved capitals, an olive tree in a cream pot and
# a round marble side table with a candle glass. Each piece has its origin on the floor; the loungers face +X (the screen).
import bpy, bmesh, math, os
from mathutils import Vector
P = '/Users/mathildaklingberg/3D Manor House/'
os.makedirs(P + 'xin', exist_ok=True)
bpy.ops.wm.read_homefile(use_empty=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene; tau = 2 * math.pi
def mat(name, col, rough=0.5, metal=0.0, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    return m
M = {k: mat('XI_' + k, *v) for k, v in {'Leather': ((0.93, 0.9, 0.84), 0.45), 'Base': ((0.95, 0.93, 0.89), 0.3), 'Gold': ((0.86, 0.68, 0.36), 0.25, 1.0),
    'Marble': ((0.93, 0.9, 0.85), 0.15), 'Cream': ((0.92, 0.88, 0.8), 0.5), 'Crystal': ((0.95, 0.97, 1.0), 0.02, 0.0, 0.65), 'Glass': ((0.9, 0.95, 0.95), 0.05, 0.0, 0.35),
    'Bloom': ((0.97, 0.95, 0.9), 0.8), 'Leaf': ((0.32, 0.4, 0.26), 0.7), 'Bark': ((0.35, 0.28, 0.2), 0.8), 'Basin': ((0.8, 0.78, 0.74), 0.2), 'Flame': ((1.0, 0.8, 0.45), 0.5)}.items()}
def root(n): e = bpy.data.objects.new(n, None); sc.collection.objects.link(e); return e
def link(bm, name, m, parent, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent; o.data.materials.append(m); return o
def box(name, size, loc, m, parent, rot=(0, 0, 0), bevel=0.01, segs=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    if bevel: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size) * 0.45), segments=segs, affect='EDGES')
    o = link(bm, name, m, parent, bevel > 0.02); o.location = loc; o.rotation_euler = rot
    if m is M['Leather']:   # soft upholstery: a light bevel, then smoothed
        md = o.modifiers.new('soft', 'SUBSURF'); md.levels = md.render_levels = 2
        for p in o.data.polygons: p.use_smooth = True
    return o
def lathe(name, prof, loc, m, parent, steps=28):
    bm = bmesh.new(); rings = []
    for r, z in prof: rings.append([bm.verts.new((r * math.cos(i * tau / steps), r * math.sin(i * tau / steps), z)) for i in range(steps)])
    for a, b in zip(rings, rings[1:]):
        for i in range(steps): j = (i + 1) % steps; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = link(bm, name, m, parent, True); o.location = loc; return o
def blob(name, c, r, m, parent, segs=10):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=max(4, segs // 2 + 1), radius=1)
    for v in bm.verts: v.co = Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2]))
    o = link(bm, name, m, parent, True); o.location = c; return o
def tube(name, pts, r, m, parent, sides=8):
    bm = bmesh.new(); pts = [Vector(p) for p in pts]; rings = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); a = d.cross(Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))).normalized(); b = d.cross(a)
        rings.append([bm.verts.new(p + (a * math.cos(k * tau / sides) + b * math.sin(k * tau / sides)) * r) for k in range(sides)])
    for A, B in zip(rings, rings[1:]):
        for k in range(sides): bm.faces.new((A[k], A[(k + 1) % sides], B[(k + 1) % sides], B[k]))
    return link(bm, name, m, parent, True)

# ---------------------------------------------------------------- Lounger (head at -X, feet towards +X)
lo = root('Lounger')
box('Plinth', (1.0, 0.62, 0.3), (-0.05, 0, 0.17), M['Base'], lo, bevel=0.015)
box('GoldBand', (1.08, 0.7, 0.03), (-0.05, 0, 0.015), M['Gold'], lo, bevel=0.005)
box('Pedestal', (0.78, 0.5, 0.2), (-0.05, 0, 0.42), M['Base'], lo, bevel=0.015)
box('Seat', (0.86, 0.76, 0.2), (0.0, 0, 0.62), M['Leather'], lo, bevel=0.03, segs=1)
for i in range(3): box('Leg%d' % i, (0.33, 0.74, 0.19), (0.62 + i * 0.335, 0, 0.6 - i * 0.025), M['Leather'], lo, rot=(0, math.radians(-4), 0), bevel=0.03, segs=1)
box('Back', (0.78, 0.76, 0.2), (-0.7, 0, 0.88), M['Leather'], lo, rot=(0, math.radians(38), 0), bevel=0.03, segs=1)
box('Head', (0.28, 0.62, 0.17), (-1.0, 0, 1.17), M['Leather'], lo, rot=(0, math.radians(30), 0), bevel=0.03, segs=1)
for s in (-1, 1): box('Arm', (0.55, 0.13, 0.26), (-0.3, s * 0.43, 0.78), M['Leather'], lo, bevel=0.03, segs=1)
# ---------------------------------------------------------------- Vanity (3.2 m along X, front towards -Y)
va = root('Vanity')
box('Cabinet', (3.2, 0.58, 0.82), (0, 0, 0.41), M['Marble'], va, bevel=0.008)
box('Top', (3.28, 0.64, 0.05), (0, 0, 0.845), M['Marble'], va, bevel=0.008)
for k in range(4): box('Door%d' % k, (0.74, 0.01, 0.66), (-1.2 + k * 0.8, -0.293, 0.43), M['Marble'], va, bevel=0.004)
for x in (-0.8, 0.8):
    lathe('Basin', [(0.0, 0.84), (0.2, 0.845), (0.22, 0.872), (0.23, 0.872)], (x, 0.02, 0), M['Basin'], va)
    tube('Tap', [(x, 0.24, 0.87), (x, 0.24, 1.05), (x, 0.16, 1.1), (x, 0.11, 1.06)], 0.014, M['Gold'], va)
    for j, dx in enumerate((0.38, 0.47, 0.55)): lathe('Bottle', [(0.0, 0.87), (0.03, 0.87), (0.03, 1.0 + j * 0.02), (0.012, 1.02 + j * 0.02), (0.012, 1.05 + j * 0.02), (0.0, 1.05 + j * 0.02)], (x + dx, 0.12, 0), M['Base'], va, 12)
lathe('Vase', [(0.0, 0.87), (0.07, 0.87), (0.09, 0.95), (0.06, 1.12), (0.07, 1.16), (0.0, 1.16)], (-1.45, 0.05, 0), M['Glass'], va, 16)
for i in range(9):
    a = i * tau / 9; r = 0.09 + 0.04 * (i % 2)
    blob('Hydrangea%d' % i, (-1.45 + r * math.cos(a), 0.05 + r * math.sin(a), 1.25 + 0.05 * math.sin(i * 1.7)), (0.09, 0.09, 0.08), M['Bloom'], va, 8)
blob('HydrangeaTop', (-1.45, 0.05, 1.33), (0.1, 0.1, 0.09), M['Bloom'], va, 8)
# ---------------------------------------------------------------- Chandelier (hangs from 0; drops reach about -1.0)
ch = root('Chandelier')
tube('Rod', [(0, 0, 0), (0, 0, -0.35)], 0.015, M['Gold'], ch)
lathe('Canopy', [(0.0, 0), (0.14, 0), (0.1, -0.05), (0.0, -0.06)], (0, 0, 0), M['Gold'], ch)
for t, (r, z, n) in enumerate([(0.62, -0.45, 40), (0.5, -0.62, 32), (0.36, -0.8, 24), (0.2, -0.95, 14)]):
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=False, radius=r, segments=48); link(bm, 'RingWire%d' % t, M['Gold'], ch).location = (0, 0, z)
    lathe('Ring%d' % t, [(r - 0.02, z - 0.01), (r + 0.02, z - 0.01), (r + 0.02, z + 0.01), (r - 0.02, z + 0.01), (r - 0.02, z - 0.01)], (0, 0, 0), M['Gold'], ch, 40)
    for i in range(n):
        a = i * tau / n
        for k, L in enumerate((0.0, 0.06, 0.13)): blob('Drop%d_%d_%d' % (t, i, k), (r * math.cos(a), r * math.sin(a), z - 0.04 - L), (0.012, 0.012, 0.02 if k < 2 else 0.04), M['Crystal'], ch, 6)
    if t < 3:
        for i in range(6): a = i * tau / 6; tube('Spoke%d_%d' % (t, i), [(0, 0, -0.35), (r * math.cos(a), r * math.sin(a), z)], 0.008, M['Gold'], ch, 6)
blob('Centre', (0, 0, -1.02), (0.06, 0.06, 0.12), M['Crystal'], ch, 10)
# ---------------------------------------------------------------- Pilaster (3.6 high, against a wall at -Y)
pi = root('Pilaster')
box('PBase', (0.5, 0.18, 0.22), (0, 0.09, 0.11), M['Cream'], pi, bevel=0.01)
box('Shaft', (0.38, 0.12, 2.95), (0, 0.06, 1.7), M['Cream'], pi, bevel=0.005)
for i in range(5): box('Flute%d' % i, (0.03, 0.01, 2.6), (-0.14 + i * 0.07, 0.125, 1.7), M['Base'], pi, bevel=0)
box('Neck', (0.44, 0.15, 0.06), (0, 0.075, 3.2), M['Cream'], pi, bevel=0.01)
box('Bell', (0.5, 0.17, 0.22), (0, 0.085, 3.34), M['Cream'], pi, bevel=0.03)
for s in (-1, 1): blob('Volute', (s * 0.22, 0.16, 3.44), (0.06, 0.04, 0.06), M['Cream'], pi, 10)
for i in range(4): blob('Leafc%d' % i, (-0.15 + i * 0.1, 0.17, 3.27), (0.035, 0.025, 0.07), M['Cream'], pi, 8)
box('Abacus', (0.58, 0.2, 0.08), (0, 0.1, 3.5), M['Cream'], pi, bevel=0.01)
# ---------------------------------------------------------------- Olive tree in a cream pot
ol = root('Olive_Tree')
lathe('Pot', [(0.0, 0), (0.2, 0), (0.28, 0.12), (0.3, 0.45), (0.26, 0.62), (0.28, 0.66), (0.0, 0.66)], (0, 0, 0), M['Cream'], ol, 28)
tube('Trunk', [(0, 0, 0.6), (0.03, 0.02, 1.0), (-0.02, 0.0, 1.4), (0.02, -0.02, 1.7)], 0.035, M['Bark'], ol)
import random; random.seed(4)
for i in range(46):
    a = random.random() * tau; h = 1.45 + random.random() * 0.75; r = 0.12 + random.random() * 0.3 * (1 - abs(h - 1.8) / 0.6)
    blob('Leaves%d' % i, (r * math.cos(a), r * math.sin(a), h), (0.09, 0.07, 0.06), M['Leaf'], ol, 6)
# ---------------------------------------------------------------- Side table: round marble top, pedestal, candle glass, hydrangeas
st = root('Side_Table')
lathe('TTop', [(0.0, 0.7), (0.42, 0.7), (0.44, 0.72), (0.44, 0.75), (0.0, 0.75)], (0, 0, 0), M['Marble'], st, 40)
lathe('TFoot', [(0.0, 0), (0.25, 0), (0.25, 0.03), (0.08, 0.08), (0.06, 0.66), (0.12, 0.7), (0.0, 0.7)], (0, 0, 0), M['Gold'], st, 28)
lathe('CandleGlass', [(0.0, 0.75), (0.06, 0.75), (0.065, 0.86), (0.0, 0.86)], (0.15, -0.1, 0), M['Glass'], st, 20)
blob('CandleFlame', (0.15, -0.1, 0.82), (0.012, 0.012, 0.025), M['Flame'], st, 8)
lathe('TVase', [(0.0, 0.75), (0.07, 0.75), (0.09, 0.85), (0.06, 1.0), (0.0, 1.0)], (-0.12, 0.08, 0), M['Glass'], st, 16)
for i in range(7): a = i * tau / 7; blob('TBloom%d' % i, (-0.12 + 0.1 * math.cos(a), 0.08 + 0.1 * math.sin(a), 1.08), (0.08, 0.08, 0.07), M['Bloom'], st, 8)
blob('TBloomTop', (-0.12, 0.08, 1.15), (0.09, 0.09, 0.08), M['Bloom'], st, 8)
bpy.ops.wm.save_as_mainfile(filepath=P + 'xin/xin.blend')
result = {'objects': len(bpy.data.objects)}
