# The olive tree in an antique gold urn (5 Dec), after Mathilda's picture: a rounded stone urn with a gilded rim, neck band
# and foot, mottled gold over grey-beige stone; a slim trunk that forks into a light crown of narrow grey-green leaves with
# a few olives. One piece, Flowers_olive, origin on the floor, for the flower places in the hall (flowers.js).
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix
P = '/Users/mathildaklingberg/3D Manor House/'
bpy.ops.wm.read_homefile(use_empty=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene; tau = 2 * math.pi; random.seed(11)
def mat(name, col, rough=0.6, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; return m
M = {'urn': mat('Olive_Urn', (0.72, 0.64, 0.5), 0.7), 'gold': mat('Olive_Gold', (0.85, 0.66, 0.32), 0.3, 1.0), 'bark': mat('Olive_Bark', (0.45, 0.38, 0.3), 0.85),
     'leaf': mat('Olive_Leaf', (0.33, 0.42, 0.27), 0.6), 'leaf2': mat('Olive_LeafSilver', (0.55, 0.6, 0.5), 0.6), 'fruit': mat('Olive_Fruit', (0.22, 0.24, 0.12), 0.4), 'soil': mat('Olive_Soil', (0.18, 0.13, 0.09), 0.95)}
root = bpy.data.objects.new('Flowers_olive', None); sc.collection.objects.link(root)
def link(bm, name, m, smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = root; o.data.materials.append(m); return o
def lathe(name, prof, m, steps=40):
    bm = bmesh.new(); rings = [[bm.verts.new((r * math.cos(i * tau / steps), r * math.sin(i * tau / steps), z)) for i in range(steps)] for r, z in prof]
    for a, b in zip(rings, rings[1:]):
        for i in range(steps): j = (i + 1) % steps; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv = bm.loops.layers.uv.new()
    for f in bm.faces:
        for l in f.loops: c = l.vert.co; l[uv].uv = ((math.atan2(c.y, c.x) / tau + 0.5) * 2, c.z * 2)
    return link(bm, name, m)
# the urn (0.72 tall): foot, swelling body, shoulder, neck and rolled rim
lathe('UrnBody', [(0.0, 0.05), (0.17, 0.05), (0.2, 0.08), (0.25, 0.2), (0.27, 0.34), (0.25, 0.48), (0.19, 0.58), (0.16, 0.62), (0.165, 0.66), (0.0, 0.66)], M['urn'])
lathe('UrnFoot', [(0.0, 0.0), (0.19, 0.0), (0.2, 0.03), (0.18, 0.055), (0.0, 0.055)], M['gold'])
lathe('UrnBand', [(0.164, 0.6), (0.172, 0.605), (0.172, 0.615), (0.164, 0.62)], M['gold'])
lathe('UrnRim', [(0.15, 0.66), (0.19, 0.665), (0.2, 0.69), (0.19, 0.715), (0.15, 0.715), (0.15, 0.66)], M['gold'])
lathe('Soil', [(0.0, 0.69), (0.155, 0.69), (0.155, 0.695), (0.0, 0.7)], M['soil'])
# trunk and branches as tapering tubes
def tube(name, pts, r0, r1, m, sides=7):
    bm = bmesh.new(); pts = [Vector(p) for p in pts]; rings = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); a = d.cross(Vector((0, 0, 1)) if abs(d.z) < 0.95 else Vector((1, 0, 0))).normalized(); b = d.cross(a)
        r = r0 + (r1 - r0) * i / (len(pts) - 1)
        rings.append([bm.verts.new(p + (a * math.cos(k * tau / sides) + b * math.sin(k * tau / sides)) * r) for k in range(sides)])
    for A, B in zip(rings, rings[1:]):
        for k in range(sides): bm.faces.new((A[k], A[(k + 1) % sides], B[(k + 1) % sides], B[k]))
    return link(bm, name, m)
tube('Trunk', [(0, 0, 0.69), (0.01, 0.0, 1.0), (-0.01, 0.01, 1.25), (0.0, 0.0, 1.38)], 0.026, 0.017, M['bark'])
tips = []
for i, (a, rise, L) in enumerate([(0.3, 0.55, 0.42), (2.4, 0.5, 0.38), (4.3, 0.62, 0.45), (1.3, 0.75, 0.32), (3.4, 0.7, 0.3), (5.4, 0.68, 0.36)]):
    base = Vector((0, 0, 1.33 + 0.02 * i)); d = Vector((math.cos(a) * (1 - rise), math.sin(a) * (1 - rise), rise)).normalized()
    mid = base + d * L * 0.5 + Vector((0, 0, 0.04)); tip = base + d * L
    tube('Branch%d' % i, [base, mid, tip], 0.014, 0.004, M['bark'], 5); tips.append((base, tip))
    for k in range(2):   # twigs
        tb = base + (tip - base) * (0.45 + 0.25 * k); td = (d + Vector((random.uniform(-.6, .6), random.uniform(-.6, .6), 0.4))).normalized(); tt = tb + td * 0.18
        tube('Twig%d_%d' % (i, k), [tb, tt], 0.006, 0.002, M['bark'], 4); tips.append((tb, tt))
# leaves: narrow lance shapes along the branches and in a light crown, some silvery underneath
bm1, bm2 = bmesh.new(), bmesh.new()
def leaf(bm, at, dirv, L=0.075, W=0.012):
    up = Vector((0, 0, 1)); side = dirv.cross(up).normalized() if abs(dirv.z) < 0.95 else Vector((1, 0, 0)); nrm = side.cross(dirv).normalized()
    tw = random.uniform(-0.6, 0.6); side = side * math.cos(tw) + nrm * math.sin(tw)
    pts = [at, at + dirv * L * 0.35 + side * W, at + dirv * L, at + dirv * L * 0.35 - side * W]
    vs = [bm.verts.new(p) for p in pts]; bm.faces.new(vs)
for base, tip in tips:
    n = 26 if (tip - base).length > 0.25 else 12
    for k in range(n):
        t = random.uniform(0.25, 1.0); at = base + (tip - base) * t + Vector((random.uniform(-.03, .03), random.uniform(-.03, .03), random.uniform(-.02, .03)))
        dv = ((tip - base).normalized() + Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-0.3, 0.9)))).normalized()
        leaf(bm1 if random.random() < 0.75 else bm2, at, dv, random.uniform(0.06, 0.095))
for k in range(260):   # the crown
    a = random.uniform(0, tau); r = random.uniform(0.05, 0.36) ** 0.9; h = 1.45 + random.uniform(-0.12, 0.42) * (1 - r)
    at = Vector((r * math.cos(a), r * math.sin(a), h)); dv = Vector((math.cos(a) + random.uniform(-.8, .8), math.sin(a) + random.uniform(-.8, .8), random.uniform(-0.2, 1.0))).normalized()
    leaf(bm1 if random.random() < 0.7 else bm2, at, dv, random.uniform(0.06, 0.1))
o1 = link(bm1, 'Leaves', M['leaf'], False); o2 = link(bm2, 'LeavesSilver', M['leaf2'], False)
bmf = bmesh.new()
for k in range(11):
    a = random.uniform(0, tau); r = random.uniform(0.08, 0.28); c = Vector((r * math.cos(a), r * math.sin(a), random.uniform(1.42, 1.7)))
    g = bmesh.ops.create_uvsphere(bmf, u_segments=8, v_segments=5, radius=0.012)
    for v in g['verts']: v.co = Vector((v.co.x, v.co.y, v.co.z * 1.4)) + c
link(bmf, 'Olives', M['fruit'])
os.makedirs(P + 'flowers', exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=P + 'flowers/olive.blend')
result = {'objects': len(bpy.data.objects)}
