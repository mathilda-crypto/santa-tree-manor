# The white bedroom (5 Dec), after Mathilda's picture: the west back room upstairs, with the view to the back of the house.
# A huge round white "jumphouse" bed: an upholstered base with channel quilting, a fat padded rim all round and a soft
# quilted trampoline mat that sags a little in the middle, heaped with white duvets and pillows; sheer white drapes falling
# from a crown ring in the ceiling to the floor all round the bed, open towards the door; and a white and gold crystal
# chandelier with candle lights, festoons and drops hanging in the middle of the crown. Two tufted white poufs.
# Each piece is a named empty with its origin on the floor at the centre: Bed, Canopy, Chandelier, Pouf. Sizes in metres.
import bpy, bmesh, math, os
from mathutils import Vector
P = '/Users/mathildaklingberg/3D Manor House/'
os.makedirs(P + 'bedroom', exist_ok=True)
bpy.ops.wm.read_homefile(use_empty=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene; tau = 2 * math.pi
def mat(name, col, rough=0.8, metal=0.0, alpha=1.0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 6
    return m
M = {k: mat('BR_' + k, *v) for k, v in {
    'Linen': ((0.93, 0.92, 0.9), 0.85), 'Quilt': ((0.95, 0.94, 0.92), 0.9), 'Duvet': ((0.97, 0.97, 0.96), 0.9), 'Pillow': ((0.96, 0.95, 0.93), 0.85),
    'Sheer': ((0.97, 0.97, 0.98), 0.6, 0.0, 0.32), 'Gold': ((0.85, 0.68, 0.36), 0.3, 1.0), 'White': ((0.95, 0.94, 0.92), 0.35),
    'Crystal': ((0.9, 0.95, 1.0), 0.03, 0.0, 0.6), 'Bulb': ((1.0, 0.85, 0.6), 0.4, 0.0, 1.0, (1.0, 0.78, 0.45))}.items()}
def root(name):
    e = bpy.data.objects.new(name, None); sc.collection.objects.link(e); return e
def surf(name, f, nu, nv, m, parent, wrap_u=False, smooth=True):
    bm = bmesh.new(); vs = []
    for j in range(nv + 1):
        row = []
        for i in range(nu + 1): row.append(bm.verts.new(f(i / nu, j / nv)))
        vs.append(row)
    for j in range(nv):
        for i in range(nu):
            q = [vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]]
            try: bm.faces.new(q)
            except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    for fc in list(bm.faces):
        if fc.calc_area() < 1e-9: bm.faces.remove(fc)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent; o.data.materials.append(m); return o
def disc_field(name, R, h, m, parent, n=80):   # a height field over a disc, as polar rings
    return surf(name, lambda u, v: (R * v * math.cos(u * tau), R * v * math.sin(u * tau), h(R * v * math.cos(u * tau), R * v * math.sin(u * tau), v)), n, 30, m, parent)
def torus(name, Rm, rr, z, m, parent, bump=lambda th, ph: 0, nu=96, nv=20, sz=1.0):
    return surf(name, lambda u, v: ((Rm + rr * (1 + bump(u * tau, v * tau)) * math.cos(v * tau)) * math.cos(u * tau), (Rm + rr * (1 + bump(u * tau, v * tau)) * math.cos(v * tau)) * math.sin(u * tau), z + sz * rr * (1 + bump(u * tau, v * tau)) * math.sin(v * tau)), nu, nv, m, parent)
def tube(name, pts, r, m, parent, sides=10):
    pts = [Vector(p) for p in pts]; n = len(pts) - 1
    def f(u, v):
        i = min(n - 1, int(u * n)); t = u * n - i; p = pts[i].lerp(pts[i + 1], t); d = (pts[i + 1] - pts[i]).normalized()
        a = d.cross(Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))).normalized(); b = d.cross(a)
        return tuple(p + (a * math.cos(v * tau) + b * math.sin(v * tau)) * r)
    return surf(name, f, n * 3, sides, m, parent)
def lathe(name, prof, m, parent, x=0, y=0, steps=40):
    n = len(prof) - 1
    def f(u, v):
        i = min(n - 1, int(v * n)); t = v * n - i; r = prof[i][0] + (prof[i + 1][0] - prof[i][0]) * t; z = prof[i][1] + (prof[i + 1][1] - prof[i][1]) * t
        return (x + r * math.cos(u * tau), y + r * math.sin(u * tau), z)
    return surf(name, f, steps, n * 4, m, parent)
def blob(name, c, r, m, parent, segs=14):   # an ellipsoid
    return surf(name, lambda u, v: (c[0] + r[0] * math.sin(math.pi * v) * math.cos(u * tau), c[1] + r[1] * math.sin(math.pi * v) * math.sin(u * tau), c[2] - r[2] * math.cos(math.pi * v)), segs, segs // 2 + 2, m, parent)
from mathutils import noise as NZ, Euler
def crumple(p, k=1.0, seed=0.0):   # soft wrinkles: two scales of noise, stronger in the small one
    v = Vector(p) * 2.2 + Vector((seed, seed * 0.7, seed * 1.3))
    return 0.035 * k * NZ.noise(v) + 0.012 * k * NZ.noise(v * 4.1) + 0.004 * k * NZ.noise(v * 11)
def pillow(name, W, H, T, m, parent, loc, rot_z, tilt, seed=0.0):
    # a plump, soft pillow: a rounded-square outline, both faces puffed up from the seam, soft creases all over
    def face(sg):
        def f(u, v):
            ph = u * tau; rho = v
            c, sn = math.cos(ph), math.sin(ph); rr = (abs(c) ** 3.2 + abs(sn) ** 3.2) ** (-1 / 3.2)
            x = W * rho * c * rr; z = H * rho * sn * rr
            body = max(0.0, 1 - rho ** 2.4) ** 0.5
            y = sg * (T * body + body * crumple((x, z, sg), 1.1, seed))
            x += body * crumple((z, x, 3), 0.5, seed + 2); z += body * crumple((x, sg, z), 0.5, seed + 5) - 0.04 * body * (1 - abs(sn))
            p = Vector((x, y, z)); p.rotate(Euler((tilt, 0, rot_z))); return tuple(p + Vector(loc))
        return f
    a = surf(name, face(1), 40, 12, m, parent); b = surf(name + 'b', face(-1), 40, 12, m, parent); return a, b

R = 2.6           # the bed's outer radius
# ---------------------------------------------------------------- Bed
bed = root('Bed')
surf('BedBase', lambda u, v: ((2.5 + 0.08 * math.sin(math.pi * v) + 0.018 * abs(math.cos(18 * u * tau)) ** 0.4) * math.cos(u * tau), (2.5 + 0.08 * math.sin(math.pi * v) + 0.018 * abs(math.cos(18 * u * tau)) ** 0.4) * math.sin(u * tau), 0.06 + 0.4 * v), 216, 8, M['Linen'], bed)
lathe('BedPlinth', [(0, 0.0), (2.42, 0.0), (2.42, 0.07), (2.5, 0.07)], M['White'], bed, steps=96)
torus('BedRim', 2.4, 0.26, 0.66, M['Linen'], bed, bump=lambda th, ph: 0.05 * abs(math.cos(16 * th)) ** 0.5 - 0.025, nu=192, nv=22, sz=0.9)
disc_field('BedMat', 2.25, lambda x, y, v: 0.5 - 0.1 * (1 - v * v) + 0.014 * abs(math.sin(x * 5.5 + y * 5.5) * math.sin(x * 5.5 - y * 5.5)) ** 0.5, M['Quilt'], bed, 120)
# the duvets: two soft heaps, one draped over the rim at the front, one folded at the back
def heap(name, cx, cy, R0, thick, base, seed, n=96):
    # a soft duvet heaped on the mat: a wobbly outline tucked down at the edge, rolling heaps, folds and creases
    def f(u, v):
        ph = u * tau; out = R0 * (1 + 0.1 * math.sin(3 * ph + seed) + 0.06 * math.sin(7 * ph + 2 * seed))
        x = cx + out * v * math.cos(ph); y = cy + out * v * math.sin(ph)
        body = max(0.0, 1 - v ** 3) ** 0.6
        h = base + thick * body * (0.75 + 0.25 * math.sin(x * 2.3 + seed) * math.cos(y * 1.9 - seed))
        h += body * (0.05 * math.sin(x * 4.6 - y * 3.1 + seed) + 0.03 * math.sin(y * 8 + x * 2.5))
        h += body * crumple((x, y, seed), 1.7, seed)
        return (x + body * crumple((y, x, 1), 0.6, seed + 3), y + body * crumple((x, 2, y), 0.6, seed + 4), h)
    return surf(name, f, n, 34, M['Duvet'], bed)
heap('Duvet1', 0.25, -0.2, 1.8, 0.24, 0.44, 1.0, 140)
heap('Duvet2', -0.55, 0.75, 0.95, 0.3, 0.52, 4.0)
heap('Duvet3', 0.9, 0.9, 0.7, 0.22, 0.5, 7.5)
# the pillows: a big row standing against the back half of the rim, a smaller row in front
ang = [math.radians(d) for d in range(60, 301, 20)]          # from the back right round to the back left (the door is at angle 0)
for i, a in enumerate(ang):
    rr = 1.88; loc = (rr * math.cos(a), rr * math.sin(a), 0.98)
    pillow('PillowA%d' % i, 0.44, 0.35, 0.19, M['Pillow'], bed, loc, a + math.pi / 2 + 0.12 * math.sin(i * 2.3), math.radians(-16 + 6 * math.sin(i * 1.7)), seed=i * 3.1)
for i, a in enumerate(ang[1:-1:1]):
    a2 = a + math.radians(10); rr = 1.5; loc = (rr * math.cos(a2), rr * math.sin(a2), 0.84)
    pillow('PillowB%d' % i, 0.32, 0.25, 0.15, M['Pillow'], bed, loc, a2 + math.pi / 2 + 0.2 * math.sin(i * 3.1), math.radians(-24 + 8 * math.sin(i * 2.2)), seed=50 + i * 2.7)
# ---------------------------------------------------------------- Canopy (open towards +x: the door)
can = root('Canopy'); GAP = math.radians(34); TOP = 3.5
def drape(u, v):
    th = GAP + (tau - 2 * GAP) * u; edge = min(u, 1 - u)
    r = 1.48 + (2.9 - 1.48) * v ** 0.85 + (0.015 + 0.08 * v) * math.sin(62 * th)
    tie = math.exp(-((v - 0.5) / 0.12) ** 2) * math.exp(-edge / 0.05) * 0.55          # the edges by the opening are tied back
    th2 = th + (tie * (1 if u < 0.5 else -1)) * 0.25
    return (r * (1 - 0.18 * tie) * math.cos(th2), r * (1 - 0.18 * tie) * math.sin(th2), TOP - (TOP - 0.02) * v)
surf('Drapes', drape, 260, 24, M['Sheer'], can)
torus('Crown', 1.5, 0.05, TOP + 0.02, M['White'], can, nu=96, nv=10)
surf('Valance', lambda u, v: ((1.53 + 0.02 * math.sin(48 * u * tau)) * math.cos(u * tau), (1.53 + 0.02 * math.sin(48 * u * tau)) * math.sin(u * tau), TOP + 0.18 - (0.42 + 0.08 * abs(math.sin(8 * u * math.pi * 2))) * v), 192, 4, M['Sheer'], can)
lathe('CrownDisc', [(0, 3.69), (1.58, 3.69), (1.58, 3.7)], M['White'], can, steps=64)
# ---------------------------------------------------------------- Chandelier (hanging from the ceiling at 3.7)
ch = root('Chandelier')
tube('ChRod', [(0, 0, 3.7), (0, 0, 3.2)], 0.018, M['Gold'], ch)
lathe('ChCanopy', [(0, 3.7), (0.13, 3.7), (0.1, 3.64), (0.02, 3.6)], M['Gold'], ch)
lathe('ChColumn', [(0.02, 3.22), (0.07, 3.18), (0.04, 3.1), (0.09, 3.02), (0.05, 2.92), (0.12, 2.82), (0.15, 2.76), (0.06, 2.7), (0.11, 2.62), (0.02, 2.5)], M['White'], ch)
lathe('ChBowl', [(0.02, 2.66), (0.26, 2.62), (0.22, 2.5), (0.1, 2.42), (0.0, 2.4)], M['Crystal'], ch)
tips = []
for tier, (n, r0, z, cz) in enumerate([(8, 0.66, 2.76, 2.88), (6, 0.4, 3.0, 3.1)]):
    for i in range(n):
        a = i * tau / n + (0 if tier == 0 else tau / 12); c, s = math.cos(a), math.sin(a)
        pts = [(0.1 * c, 0.1 * s, z), (r0 * 0.45 * c, r0 * 0.45 * s, z - 0.08), (r0 * 0.8 * c, r0 * 0.8 * s, z - 0.05), (r0 * c, r0 * s, cz - 0.04)]
        tube('ChArm%d_%d' % (tier, i), pts, 0.012, M['Gold'], ch, 8)
        lathe('ChCup%d_%d' % (tier, i), [(0.0, cz - 0.05), (0.05, cz - 0.03), (0.035, cz)], M['Gold'], ch, r0 * c, r0 * s, 16)
        lathe('ChCandle%d_%d' % (tier, i), [(0.018, cz), (0.018, cz + 0.11), (0.0, cz + 0.11)], M['White'], ch, r0 * c, r0 * s, 12)
        blob('ChFlame%d_%d' % (tier, i), (r0 * c, r0 * s, cz + 0.15), (0.018, 0.018, 0.035), M['Bulb'], ch, 10)
        if tier == 0: tips.append((r0 * c, r0 * s, cz - 0.06))
        # a drop of crystals under each arm
        for k, rr in enumerate((0.014, 0.014, 0.012)): blob('ChBead%d_%d_%d' % (tier, i, k), (r0 * c, r0 * s, cz - 0.1 - k * 0.04), (rr, rr, rr * 1.3), M['Crystal'], ch, 8)
        blob('ChDrop%d_%d' % (tier, i), (r0 * c, r0 * s, cz - 0.24), (0.022, 0.022, 0.05), M['Crystal'], ch, 8)
for i in range(len(tips)):   # festoons of crystal beads from arm to arm
    a, b = Vector(tips[i]), Vector(tips[(i + 1) % len(tips)])
    tube('ChSwag%d' % i, [tuple(a.lerp(b, t) - Vector((0, 0, 0.16 * math.sin(math.pi * t)))) for t in [k / 8 for k in range(9)]], 0.01, M['Crystal'], ch, 6)
    tube('ChSwagIn%d' % i, [tuple((a.lerp(b, t) * 0.55) - Vector((0, 0, 0.1 + 0.12 * math.sin(math.pi * t)))) for t in [k / 8 for k in range(9)]], 0.008, M['Crystal'], ch, 6)
# ---------------------------------------------------------------- Pouf
pf = root('Pouf')
surf('PoufSide', lambda u, v: ((0.38 + 0.04 * math.sin(math.pi * v) + 0.01 * abs(math.cos(10 * u * tau)) ** 0.4) * math.cos(u * tau), (0.38 + 0.04 * math.sin(math.pi * v) + 0.01 * abs(math.cos(10 * u * tau)) ** 0.4) * math.sin(u * tau), 0.03 + 0.38 * v), 120, 8, M['Linen'], pf)
disc_field('PoufTop', 0.4, lambda x, y, v: 0.41 + 0.04 * (1 - v * v) - 0.012 * (abs(math.cos(math.atan2(y, x) * 5)) < 0.15) * (0.3 < v < 0.8), M['Linen'], pf, 60)
lathe('PoufFoot', [(0, 0.0), (0.3, 0.0), (0.33, 0.03)], M['Gold'], pf, steps=48)
bpy.ops.wm.save_as_mainfile(filepath=P + 'bedroom/bedroom.blend')
result = {'objects': len(bpy.data.objects), 'verts': sum(len(o.data.vertices) for o in bpy.data.objects if o.type == 'MESH')}
