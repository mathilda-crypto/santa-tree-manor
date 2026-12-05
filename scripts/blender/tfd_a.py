# The Think, Feel & Dream room (5 Dec), after Mathilda's picture: two deep green velvet sofas facing each other across a
# white marble table on a brass frame, a big lime gift with a green satin bow and red roses in a round glass vase on it,
# lit cream shelves full of wrapped gifts, a walnut desk with a brass lamp and a green leather chair, a mahogany glass
# vitrine, a brass chandelier with pleated shades, spruce garlands and candles in hurricane glasses.
# Each piece has its origin on the floor (the chandelier: at the ceiling); sofas, desk and shelves face -Y.
import bpy, bmesh, math, os, random
from mathutils import Vector
P = '/Users/mathildaklingberg/3D Manor House/'
os.makedirs(P + 'tfd', exist_ok=True)
bpy.ops.wm.read_homefile(use_empty=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene; tau = 2 * math.pi; R = random.Random(11)
def mat(name, col, rough=0.5, metal=0.0, alpha=1.0, sheen=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = sheen
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    return m
M = {k: mat('TFD_' + k, *v) for k, v in {
    'Velvet': ((0.09, 0.16, 0.07), 0.85, 0.0, 1.0, 0.6), 'Pillow': ((0.42, 0.37, 0.3), 0.9), 'Marble': ((0.93, 0.92, 0.9), 0.12),
    'Brass': ((0.86, 0.66, 0.32), 0.25, 1.0), 'Lime': ((0.5, 0.68, 0.12), 0.45), 'Satin': ((0.06, 0.3, 0.12), 0.25, 0.0, 1.0, 0.4),
    'Glass': ((0.9, 0.95, 0.95), 0.04, 0.0, 0.3), 'Rose': ((0.55, 0.02, 0.03), 0.55), 'Leaf': ((0.1, 0.25, 0.08), 0.6),
    'Walnut': ((0.24, 0.11, 0.05), 0.35), 'Leather': ((0.12, 0.2, 0.1), 0.45), 'Mahogany': ((0.2, 0.07, 0.04), 0.3),
    'Cream': ((0.93, 0.88, 0.78), 0.55), 'Glow': ((1.0, 0.9, 0.7), 0.5), 'Red': ((0.5, 0.05, 0.05), 0.4), 'Green': ((0.05, 0.28, 0.12), 0.4),
    'White': ((0.95, 0.93, 0.88), 0.45), 'Gold': ((0.9, 0.7, 0.35), 0.3, 1.0), 'Shade': ((0.97, 0.94, 0.86), 0.7), 'Flame': ((1.0, 0.8, 0.45), 0.5),
    'Book': ((0.45, 0.06, 0.05), 0.5), 'Water': ((0.85, 0.93, 0.92), 0.02, 0.0, 0.25), 'Berry': ((0.6, 0.02, 0.03), 0.3), 'Spruce': ((0.06, 0.2, 0.08), 0.8)}.items()}
def root(n): e = bpy.data.objects.new(n, None); sc.collection.objects.link(e); return e
def link(bm, name, m, parent, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent; o.data.materials.append(m); return o
def box(name, size, loc, m, parent, rot=(0, 0, 0), bevel=0.01, segs=2, soft=False):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    if bevel: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size) * 0.45), segments=segs, affect='EDGES')
    o = link(bm, name, m, parent, bevel > 0.02 or soft); o.location = loc; o.rotation_euler = rot
    if soft:   # upholstery: smoothed
        md = o.modifiers.new('soft', 'SUBSURF'); md.levels = md.render_levels = 2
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
def gift(name, w, d, h, loc, paper, ribbon, parent, bow=True):
    g = root(name); g.parent = parent; g.location = loc
    box('Paper', (w, d, h), (0, 0, h / 2), paper, g, bevel=0.004)
    box('RibX', (w + 0.004, min(0.03, d * 0.15), h + 0.004), (0, 0, h / 2), ribbon, g, bevel=0)
    box('RibY', (min(0.03, w * 0.15), d + 0.004, h + 0.004), (0, 0, h / 2), ribbon, g, bevel=0)
    if bow:
        s = min(w, d) * 0.22
        for k in (-1, 1): blob('Loop', (k * s * 0.8, 0, h + s * 0.35), (s * 0.8, s * 0.35, s * 0.4), ribbon, g, 8)
        blob('Knot', (0, 0, h + s * 0.3), (s * 0.3, s * 0.3, s * 0.25), ribbon, g, 8)
    return g

# ---------------------------------------------------------------- Sofa (2.3 m along X, seat front towards -Y)
so = root('TFD_Sofa')
box('Plinth', (2.1, 0.78, 0.07), (0, 0.04, 0.035), M['Walnut'], so, bevel=0.005)
box('Base', (2.3, 0.98, 0.3), (0, 0, 0.22), M['Velvet'], so, bevel=0.06, segs=3, soft=True)
for k in (-1, 1): box('Seat', (1.0, 0.74, 0.17), (k * 0.52, -0.08, 0.45), M['Velvet'], so, bevel=0.06, segs=3, soft=True)
box('Back', (2.3, 0.26, 0.56), (0, 0.36, 0.62), M['Velvet'], so, rot=(math.radians(-6), 0, 0), bevel=0.08, segs=3, soft=True)
for k in (-1, 1): box('Arm', (0.24, 0.98, 0.32), (k * 1.03, 0, 0.53), M['Velvet'], so, bevel=0.09, segs=3, soft=True)
for k in (-1, 1):
    box('Cushion', (0.46, 0.15, 0.44), (k * 0.68, 0.15, 0.74), M['Pillow'], so, rot=(math.radians(-14), 0, k * math.radians(8)), bevel=0.06, segs=3, soft=True)
    box('Cushion2', (0.44, 0.14, 0.42), (k * 0.85, 0.21, 0.78), M['Velvet'], so, rot=(math.radians(-10), 0, -k * math.radians(6)), bevel=0.06, segs=3, soft=True)
# ---------------------------------------------------------------- Table: white marble on a brass frame (1.5 x 0.95, 0.47 high)
ta = root('TFD_Table')
box('Top', (1.5, 0.95, 0.06), (0, 0, 0.44), M['Marble'], ta, bevel=0.008)
box('Rim', (1.46, 0.91, 0.03), (0, 0, 0.395), M['Brass'], ta, bevel=0.003)
for sx in (-1, 1):
    for sy in (-1, 1): box('Leg', (0.035, 0.035, 0.4), (sx * 0.71, sy * 0.44, 0.2), M['Brass'], ta, bevel=0.003)
for sy in (-1, 1): box('StretchX', (1.42, 0.025, 0.025), (0, sy * 0.44, 0.06), M['Brass'], ta, bevel=0)
for sx in (-1, 1): box('StretchY', (0.025, 0.86, 0.025), (sx * 0.71, 0, 0.06), M['Brass'], ta, bevel=0)
# the lime gift with a green satin bow and tails
gi = root('TFD_Gift')
box('Paper', (0.56, 0.44, 0.44), (0, 0, 0.22), M['Lime'], gi, bevel=0.006)
box('RibX', (0.565, 0.08, 0.445), (0, 0, 0.22), M['Satin'], gi, bevel=0.002)
box('RibY', (0.08, 0.445, 0.445), (0, 0, 0.22), M['Satin'], gi, bevel=0.002)
for k in (-1, 1):
    tube('Loop%d' % k, [(0, 0, 0.45), (k * 0.08, -0.03, 0.55), (k * 0.2, 0.0, 0.56), (k * 0.22, 0.04, 0.48), (k * 0.08, 0.02, 0.45)], 0.035, M['Satin'], gi, 10)
    tube('Tail%d' % k, [(0, 0, 0.45), (k * 0.08, -0.12, 0.42), (k * 0.12, -0.22, 0.3), (k * 0.1, -0.23, 0.16)], 0.025, M['Satin'], gi, 8)
blob('Knot', (0, 0, 0.46), (0.05, 0.05, 0.04), M['Satin'], gi, 10)
# red roses in a round glass vase
ro = root('TFD_Roses')
lathe('Vase', [(0.0, 0.0), (0.09, 0.0), (0.16, 0.06), (0.18, 0.15), (0.15, 0.25), (0.09, 0.3), (0.085, 0.33), (0.0, 0.33)], (0, 0, 0), M['Glass'], ro, 24)
lathe('Water', [(0.0, 0.01), (0.1, 0.01), (0.165, 0.08), (0.17, 0.16), (0.0, 0.16)], (0, 0, 0), M['Water'], ro, 20)
for i in range(23):
    a = R.random() * tau; rr = 0.04 + R.random() * 0.2 if i else 0; h = 0.62 + R.random() * 0.12 - rr * 0.4
    top = (rr * math.cos(a), rr * math.sin(a), h)
    tube('Stem%d' % i, [(0.02 * math.cos(a), 0.02 * math.sin(a), 0.05), (rr * 0.4 * math.cos(a), rr * 0.4 * math.sin(a), 0.32), top], 0.006, M['Leaf'], ro, 5)
    blob('Rose%d' % i, top, (0.05, 0.05, 0.045), M['Rose'], ro, 10)
    blob('Bud%d' % i, (top[0], top[1], top[2] + 0.02), (0.025, 0.025, 0.03), M['Rose'], ro, 8)
    if i % 2: blob('Leaf%d' % i, (top[0] * 0.8, top[1] * 0.8, top[2] - 0.09), (0.05, 0.02, 0.012), M['Leaf'], ro, 6)
# ---------------------------------------------------------------- Desk (1.3 x 0.65, front -Y), brass lamp, red book; leather chair
de = root('TFD_Desk')
box('DTop', (1.3, 0.66, 0.04), (0, 0, 0.76), M['Walnut'], de, bevel=0.008)
box('Inset', (1.0, 0.45, 0.004), (0, 0.04, 0.782), M['Leather'], de, bevel=0)
box('Apron', (1.2, 0.58, 0.14), (0, 0, 0.67), M['Walnut'], de, bevel=0.004)
for k in (-1, 0, 1):
    box('Drawer', (0.34, 0.01, 0.1), (k * 0.38, -0.292, 0.67), M['Walnut'], de, bevel=0.003)
    blob('Knob', (k * 0.38, -0.302, 0.67), (0.012, 0.012, 0.012), M['Brass'], de, 6)
for sx in (-1, 1):
    for sy in (-1, 1): lathe('DLeg', [(0.0, 0.0), (0.02, 0.0), (0.025, 0.05), (0.03, 0.55), (0.035, 0.6), (0.0, 0.6)], (sx * 0.57, sy * 0.25, 0), M['Walnut'], de, 12)
lathe('LBase', [(0.0, 0.78), (0.08, 0.78), (0.08, 0.8), (0.03, 0.82), (0.0, 0.82)], (-0.42, 0.12, 0), M['Brass'], de, 20)
tube('LStem', [(-0.42, 0.12, 0.8), (-0.42, 0.12, 1.12), (-0.33, 0.06, 1.2)], 0.01, M['Brass'], de, 8)
lathe('LShade', [(0.0, 1.21), (0.03, 1.21), (0.09, 1.15), (0.1, 1.13), (0.0, 1.13)], (-0.3, 0.04, 0), M['Brass'], de, 20)
blob('LBulb', (-0.3, 0.04, 1.14), (0.025, 0.025, 0.015), M['Glow'], de, 8)
box('Book', (0.26, 0.19, 0.04), (0.12, -0.02, 0.8), M['Book'], de, rot=(0, 0, 0.25), bevel=0.004)
box('Book2', (0.24, 0.17, 0.03), (0.13, -0.02, 0.835), M['Leather'], de, rot=(0, 0, 0.18), bevel=0.004)
ch = root('TFD_Chair')
box('CSeat', (0.52, 0.5, 0.1), (0, 0, 0.47), M['Leather'], ch, bevel=0.04, segs=3, soft=True)
box('CBack', (0.5, 0.09, 0.55), (0, 0.24, 0.82), M['Leather'], ch, rot=(math.radians(8), 0, 0), bevel=0.04, segs=3, soft=True)
box('CFrame', (0.56, 0.54, 0.05), (0, 0, 0.4), M['Walnut'], ch, bevel=0.01)
for sx in (-1, 1):
    for sy in (-1, 1): lathe('CLeg', [(0.0, 0.0), (0.018, 0.0), (0.024, 0.38), (0.0, 0.38)], (sx * 0.23, sy * 0.21, 0), M['Walnut'], ch, 10)
    box('CArm', (0.05, 0.46, 0.04), (sx * 0.28, 0.0, 0.66), M['Walnut'], ch, bevel=0.01)
    box('CArmP', (0.04, 0.04, 0.24), (sx * 0.28, -0.2, 0.54), M['Walnut'], ch, bevel=0.008)
# ---------------------------------------------------------------- Vitrine: mahogany and glass, 1.1 x 0.48 x 2.3, front -Y
vi = root('TFD_Vitrine')
W, D, H = 1.1, 0.48, 2.3
box('VBase', (W + 0.06, D + 0.04, 0.16), (0, 0, 0.08), M['Mahogany'], vi, bevel=0.01)
box('VCornice', (W + 0.12, D + 0.08, 0.12), (0, 0, H - 0.06), M['Mahogany'], vi, bevel=0.015)
box('VBack', (W, 0.03, H - 0.28), (0, D / 2 - 0.015, H / 2), M['Mahogany'], vi, bevel=0)
for sx in (-1, 1):
    for sy in (-1, 1): box('VPost', (0.05, 0.05, H - 0.28), (sx * (W / 2 - 0.025), sy * (D / 2 - 0.025), H / 2), M['Mahogany'], vi, bevel=0.005)
box('VMid', (0.04, 0.03, H - 0.28), (0, -D / 2 + 0.015, H / 2), M['Mahogany'], vi, bevel=0)
box('VFront', (W - 0.1, 0.01, H - 0.3), (0, -D / 2 + 0.02, H / 2), M['Glass'], vi, bevel=0)
for sx in (-1, 1): box('VSide', (0.01, D - 0.1, H - 0.3), (sx * (W / 2 - 0.02), 0, H / 2), M['Glass'], vi, bevel=0)
for k, z in enumerate((0.55, 1.0, 1.45, 1.88)):
    box('VShelf%d' % k, (W - 0.1, D - 0.1, 0.012), (0, 0, z), M['Glass'], vi, bevel=0)
    box('VLight%d' % k, (W - 0.2, 0.02, 0.01), (0, D / 2 - 0.06, z + 0.4), M['Glow'], vi, bevel=0)
    for j in range(3):
        x = -0.32 + j * 0.32
        if (k + j) % 2: lathe('Candle', [(0.0, 0), (0.05, 0), (0.05, 0.1 + 0.05 * j), (0.0, 0.1 + 0.05 * j)], (x, 0.02, z + 0.006), M['White'], vi, 14)
        else: gift('VBox', 0.17, 0.14, 0.12 + 0.03 * j, (x, 0.02, z + 0.006), M['White'], M['Gold'], vi, bow=False)
# ---------------------------------------------------------------- Shelves: built-in, lit, 2.6 wide, 0.38 deep, 2.75 high, front -Y
sh = root('TFD_Shelves')
SW, SD, SH = 2.6, 0.38, 2.75
box('SBack', (SW, 0.04, SH), (0, SD / 2 - 0.02, SH / 2), M['Cream'], sh, bevel=0)
for sx in (-1, 1): box('SSide', (0.06, SD, SH), (sx * (SW / 2 - 0.03), 0, SH / 2), M['Cream'], sh, bevel=0.004)
box('STop', (SW, SD, 0.06), (0, 0, SH - 0.03), M['Cream'], sh, bevel=0.004)
box('SPlinth', (SW, SD, 0.12), (0, 0, 0.06), M['Cream'], sh, bevel=0.004)
cols = [(M['Red'], M['Gold']), (M['Green'], M['Gold']), (M['White'], M['Gold']), (M['Red'], M['Green']), (M['Green'], M['Red'])]
for k, z in enumerate((0.6, 1.12, 1.64, 2.16)):
    box('SBoard%d' % k, (SW - 0.12, SD - 0.02, 0.035), (0, 0, z), M['Cream'], sh, bevel=0.003)
    box('SGlow%d' % k, (SW - 0.16, 0.02, 0.01), (0, -SD / 2 + 0.05, z + 0.47), M['Glow'], sh, bevel=0)
    x = -SW / 2 + 0.18
    while x < SW / 2 - 0.2:
        w = 0.16 + R.random() * 0.14; h = 0.12 + R.random() * 0.2
        if R.random() < 0.82:
            p, r = cols[R.randrange(len(cols))]
            gift('SGift', w, 0.2, h, (x + w / 2, 0.0, z + 0.018), p, r, sh, bow=R.random() < 0.6)
            if R.random() < 0.35: gift('SGiftTop', w * 0.7, 0.16, 0.09, (x + w / 2, 0.0, z + 0.018 + h), *cols[R.randrange(len(cols))], sh, bow=True)
        else:
            lathe('SJar', [(0.0, 0), (0.05, 0), (0.06, 0.12), (0.04, 0.16), (0.0, 0.16)], (x + 0.06, 0.0, z + 0.018), M['Gold'], sh, 14); w = 0.12
        x += w + 0.05 + R.random() * 0.06
# the niche between the windows: 1.5 wide, three lit shelves of gifts, a small vase
ni = root('TFD_Niche')
box('NBack', (1.5, 0.04, 2.3), (0, 0.14, 1.15 + 0.6), M['Cream'], ni, bevel=0)
for k, z in enumerate((0.6, 1.3, 2.0, 2.9)): box('NBoard%d' % k, (1.5, 0.32, 0.04 if k < 3 else 0.1), (0, 0, z), M['Cream'], ni, bevel=0.003)
for k, z in enumerate((0.62, 1.32, 2.02)):
    box('NGlow%d' % k, (1.4, 0.02, 0.01), (0, -0.1, z + 0.62), M['Glow'], ni, bevel=0)
    for j, (pp, rr) in enumerate([(M['Green'], M['Gold']), (M['White'], M['Gold']), (M['Red'], M['Gold'])]):
        if k == 1 and j == 1: lathe('NVase', [(0.0, 0), (0.06, 0), (0.08, 0.1), (0.05, 0.2), (0.0, 0.2)], (0, 0, z), M['Glass'], ni, 16); continue
        gift('NGift', 0.26, 0.2, 0.18 + 0.04 * ((j + k) % 2), (-0.45 + j * 0.45, 0, z), pp, rr, ni)
# ---------------------------------------------------------------- Chandelier: brass, ten arms with pleated shades (hangs from 0)
cd = root('TFD_Chandelier')
tube('Rod', [(0, 0, 0), (0, 0, -0.5)], 0.015, M['Brass'], cd)
lathe('Canopy', [(0.0, 0), (0.12, 0), (0.08, -0.05), (0.0, -0.06)], (0, 0, 0), M['Brass'], cd)
lathe('Body', [(0.0, -0.5), (0.05, -0.52), (0.09, -0.7), (0.05, -0.82), (0.07, -0.9), (0.0, -0.95)], (0, 0, 0), M['Brass'], cd, 20)
bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=False, radius=0.55, segments=48); link(bm, 'Ring', M['Brass'], cd).location = (0, 0, -0.8)
lathe('RingT', [(0.53, -0.81), (0.57, -0.81), (0.57, -0.79), (0.53, -0.79), (0.53, -0.81)], (0, 0, 0), M['Brass'], cd, 40)
for i in range(10):
    a = i * tau / 10; c, s = math.cos(a), math.sin(a); r = 0.55
    tube('Arm%d' % i, [(0.06 * c, 0.06 * s, -0.78), (0.3 * c, 0.3 * s, -0.84), (r * c, r * s, -0.8), (r * c, r * s, -0.62)], 0.011, M['Brass'], cd, 6)
    lathe('Cup%d' % i, [(0.0, -0.62), (0.035, -0.62), (0.03, -0.58), (0.0, -0.58)], (r * c, r * s, 0), M['Brass'], cd, 12)
    lathe('Candle%d' % i, [(0.0, -0.58), (0.012, -0.58), (0.012, -0.5), (0.0, -0.5)], (r * c, r * s, 0), M['Glow'], cd, 8)
    lathe('Shade%d' % i, [(0.11, -0.56), (0.12, -0.56), (0.075, -0.4), (0.065, -0.4)], (r * c, r * s, 0), M['Shade'], cd, 16)
# ---------------------------------------------------------------- Garland: 2.6 m of spruce along X with berries and little gold baubles
ga = root('TFD_Garland')
for i in range(70):
    x = -1.3 + 2.6 * i / 69; y = R.uniform(-0.06, 0.06); z = R.uniform(-0.05, 0.05)
    blob('Bough%d' % i, (x, y, z), (0.09, 0.07, 0.05), M['Spruce'], ga, 6)
    if i % 5 == 2: blob('Berry%d' % i, (x, y - 0.07, z + 0.02), (0.018, 0.018, 0.018), M['Berry'], ga, 6)
    if i % 9 == 4: blob('Bauble%d' % i, (x, y - 0.08, z - 0.03), (0.025, 0.025, 0.025), M['Gold'], ga, 8)
# ---------------------------------------------------------------- Hurricane: a candle in a tall glass on a brass foot
hu = root('TFD_Hurricane')
lathe('HFoot', [(0.0, 0), (0.07, 0), (0.07, 0.015), (0.03, 0.03), (0.0, 0.03)], (0, 0, 0), M['Brass'], hu, 16)
lathe('HCandle', [(0.0, 0.03), (0.035, 0.03), (0.035, 0.17), (0.0, 0.17)], (0, 0, 0), M['White'], hu, 14)
blob('HFlame', (0, 0, 0.19), (0.01, 0.01, 0.022), M['Flame'], hu, 8)
lathe('HGlass', [(0.05, 0.03), (0.065, 0.1), (0.06, 0.26), (0.07, 0.3)], (0, 0, 0), M['Glass'], hu, 18)
bpy.ops.wm.save_as_mainfile(filepath=P + 'tfd/tfd.blend')
result = {'objects': len(bpy.data.objects)}
