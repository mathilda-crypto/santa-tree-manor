# The Spruce House Helicopter in Blender (5 Dec): the shapes are taken exactly from Mathilda's animated helicopter
# (Spruce-House-Helicopter-3D.html) — the smooth fuselage drawn through its fourteen rings, the glass bubble with platinum
# frames, the cream seats, the crystal studs along the window belt, the spruce badge, the green and red lights, the
# platinum skids, the three-blade main rotor and the tail rotor — and finished as in her picture of the pearl-white
# helicopter: pearl paint with a clear coat, polished platinum, tinted glass and cream leather. Life size (x 1.45).
# The parts Rotor_Main and Rotor_Tail spin in the walkthrough. Nose towards Blender +Y, skids on the ground at z = 0.
import bpy, bmesh, math, os
from mathutils import Vector
P = '/Users/mathildaklingberg/3D Manor House/'
os.makedirs(P + 'heli', exist_ok=True)
bpy.ops.wm.read_homefile(use_empty=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
S, LIFT = 1.45, 1.282
tau = 2 * math.pi
def mat(name, col, rough, metal=0.0, coat=0.0, alpha=1.0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    if alpha < 1: b.inputs['Alpha'].default_value = alpha; m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 4
    return m
M = {'white': mat('Heli_Pearl', (0.93, 0.94, 0.96), 0.18, coat=1.0), 'pearl': mat('Heli_PearlShade', (0.78, 0.83, 0.88), 0.22, coat=0.8),
     'platinum': mat('Heli_Chrome', (0.72, 0.78, 0.84), 0.14, metal=1.0), 'dark': mat('Heli_Dark', (0.05, 0.07, 0.09), 0.55),
     'cream': mat('Heli_Leather', (0.86, 0.79, 0.66), 0.55), 'crystal': mat('Heli_Crystal', (0.75, 0.9, 1.0), 0.02, alpha=0.7),
     'glass': mat('Heli_Glass', (0.16, 0.33, 0.47), 0.04, alpha=0.31), 'green': mat('Heli_NavGreen', (0.2, 0.8, 0.5), 0.3, emit=(0.2, 1, 0.5)),
     'red': mat('Heli_NavRed', (0.9, 0.1, 0.15), 0.3, emit=(1, 0.1, 0.12))}
buckets = {}   # (group, material) -> [verts, faces]
group = 'fixed'
def B(p, offset=True): x, y, z = p; return (-z * S, -x * S, (y + (LIFT if offset else 0)) * S)
def add(a, b): return [a[i] + b[i] for i in range(3)]
def sub(a, b): return [a[i] - b[i] for i in range(3)]
def mul(a, k): return [v * k for v in a]
def cross(a, b): return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
def unit(a): l = math.sqrt(sum(v * v for v in a)) or 1; return [v / l for v in a]
def mix(a, b, t): return a + (b - a) * t
def clamp(x, n=0, m=1): return min(m, max(n, x))
def bucket(m): return buckets.setdefault((group, m), [[], []])
def emit_grid(rows, cols, point, m):
    V, F = bucket(m); base = len(V); off = group == 'fixed' or group == 'glass'
    for i in range(rows + 1):
        for j in range(cols + 1): V.append(B(point(i / rows, j / cols), off))
    for i in range(rows):
        for j in range(cols): a = base + i * (cols + 1) + j; F.append((a, a + cols + 1, a + cols + 2, a + 1))
def tri(a, b, c, m):
    V, F = bucket(m); base = len(V); off = group == 'fixed' or group == 'glass'
    V.extend([B(a, off), B(b, off), B(c, off)]); F.append((base, base + 1, base + 2))
def patch(rows, cols, point, m): emit_grid(rows, cols, point, m)
def oval(c, r, m, count=22):
    patch(16, count, lambda u, v: add(c, [r[0] * math.sin(.0001 + (math.pi - .0002) * u) * math.cos(tau * v), r[1] * math.cos(.0001 + (math.pi - .0002) * u), r[2] * math.sin(.0001 + (math.pi - .0002) * u) * math.sin(tau * v)]), m)
def tube(path, r, m, segments=16, sides=10):
    def pt(u, v):
        d = unit(sub(path(u + .0001), path(u - .0001))); a = unit(cross(d, [1, 0, 0] if abs(d[1]) > .9 else [0, 1, 0])); b = cross(d, a)
        return add(path(u), add(mul(a, r * math.cos(v * tau)), mul(b, r * math.sin(v * tau))))
    patch(segments, sides, pt, m)
def rod(a, b, r, m): tube(lambda u: [mix(a[i], b[i], u) for i in range(3)], r, m, 1)
def prism(outline, a, b, point, m):
    lo = [point(p, a) for p in outline]; up = [point(p, b) for p in outline]
    for i in range(1, len(outline) - 1): tri(lo[0], lo[i + 1], lo[i], m); tri(up[0], up[i], up[i + 1], m)
    for i in range(len(outline)): j = (i + 1) % len(outline); tri(lo[i], lo[j], up[j], m); tri(lo[i], up[j], up[i], m)
rings = [[-2.79, -.08, .015, .022], [-2.65, -.08, .41, .38], [-2.31, -.02, .66, .68], [-1.76, .04, .90, .86], [-1.02, .06, 1.05, .94], [-.12, .05, 1.06, .92],
         [.57, .04, .95, .79], [1.14, .02, .72, .56], [1.55, .09, .43, .38], [1.91, .20, .27, .25], [2.4, .285, .20, .195], [3.1, .37, .15, .145], [4.12, .49, .105, .115], [4.32, .52, .06, .065]]
def profile(x):
    idx = next((k for k, r in enumerate(rings) if r[0] >= x), len(rings) - 1); i = int(clamp(idx - 1, 0, len(rings) - 2))
    a, b = rings[i], rings[i + 1]; prev = rings[max(0, i - 1)]; nxt = rings[min(len(rings) - 1, i + 2)]; dx = b[0] - a[0]; t = (x - a[0]) / dx
    out = []
    for k in (1, 2, 3):
        v = a[k]; m0 = dx * (b[k] - prev[k]) / (b[0] - prev[0]); m1 = dx * (nxt[k] - v) / (nxt[0] - a[0])
        out.append((2 * t ** 3 - 3 * t * t + 1) * v + (t ** 3 - 2 * t * t + t) * m0 + (-2 * t ** 3 + 3 * t * t) * b[k] + (t ** 3 - t * t) * m1)
    return out
def skin(x, th, extra=0):
    y, ry, rz = profile(clamp(x, -2.79, 4.32)); return [x, y + (ry + extra) * math.cos(th), (rz + extra) * math.sin(th)]
start, end = -2.56, .86
glassEdge = lambda u: 1.51 + .32 * math.sin(math.pi * u)
windowPoint = lambda u, v, o=0: skin(mix(start, end, u), (v * 2 - 1) * glassEdge(u), o)
W, PE, PL, DK, CR, CY = M['white'], M['pearl'], M['platinum'], M['dark'], M['cream'], M['crystal']
patch(14, 48, lambda u, v: skin(mix(-2.79, start, u), v * tau), W)
patch(44, 40, lambda u, v: skin(mix(start, end, u), mix(glassEdge(u), tau - glassEdge(u), v)), W)
patch(52, 48, lambda u, v: skin(mix(end, 4.32, u), v * tau), W)
oval([-2.78, -.083, 0], [.045, .055, .06], PE); oval([4.32, .52, 0], [.074, .107, .095], W)
group = 'glass'; patch(60, 48, lambda u, v: windowPoint(u, v), M['glass']); group = 'fixed'
for v in (0, .5, 1): tube(lambda u, v=v: windowPoint(u, v, .014), .018 if v == .5 else .034, PL, 38)
for u in (0, .47, .77, 1): tube(lambda v, u=u: windowPoint(u, v, .017), .025 if u == .47 else .031, PE, 34)
rod([-1.96, -.5, 0], [.90, -.5, 0], .17, DK); oval([-.65, -.43, 0], [1.61, .13, .69], DK); oval([-1.97, -.14, 0], [.36, .25, .60], W)
for z in (-.35, .35):
    oval([-1.72, -.06, z], [.09, .135, .17], PE); rod([-1.49, -.40, z], [-1.58, -.045, z], .033, PL); oval([-1.583, -.04, z], [.059, .047, .046], W)
    for x in (-1.14, .11):
        oval([x, -.32, z], [.31, .10, .245], CR); oval([x + .23, -.025, z], [.105, .37, .23], CR); oval([x + .25, .34, z], [.081, .115, .132], CR)
for side in (-1, 1):
    z = side * .79
    tube(lambda u, z=z: [-2.05 + 3.68 * u, -1.23 + .28 * max(0, 1 - u * 5) ** 2 + .067 * u ** 8, z], .052, PL, 38)
    for x in (-1.31, .96): tube(lambda u, x=x, side=side: [x - .13 * math.sin(u * math.pi), -.51 - .71 * u, side * (.42 + .37 * u)], .061, PL)
    oval([-.16, -.28, side * .862], [.132, .028, .022], PL)
    for i in range(8):
        p = windowPoint(.07 + i * .119, 1 if side == 1 else 0, .046); top = add(p, [0, .05, 0]); bot = add(p, [0, -.041, 0])
        belt = [add(p, [.047 * math.cos(j * tau / 6), 0, .047 * math.sin(j * tau / 6)]) for j in range(6)]
        for j in range(6): tri(top, belt[j], belt[(j + 1) % 6], W if j % 2 else CY); tri(bot, belt[(j + 1) % 6], belt[j], CY)
    bz = side * .556
    for i in range(3):
        y = .10 + i * .10; w = .12 - i * .027; tri([1.13 - w, y, bz], [1.13 + w, y, bz], [1.13, y + .19, bz], PL)
    oval([1.13, .084, bz], [.020, .067, .017], PL)
    oval([.94, .37, side * .58], [.038, .036, .048], M['green'] if side == 1 else M['red'])
    for i in range(6): oval([.69 + i * .077, .69 - i * .039, side * (.47 - i * .034)], [.024, .047, .014], DK, 10)
prism([[3.62, .49], [4.37, .47], [4.20, 1.49], [3.94, 1.38]], -.058, .058, lambda p, z: [p[0], p[1], z], W)
prism([[3.89, .56], [4.35, .53], [4.19, -.18], [4.02, -.16]], -.047, .047, lambda p, z: [p[0], p[1], z], PE)
prism([[3.30, -.60], [3.99, -.75], [4.08, .75], [3.66, .63]], .365, .424, lambda p, y: [p[0], y, p[1]], PE)
oval([.13, .87, 0], [.72, .26, .45], W); rod([.13, .96, 0], [.13, 1.44, 0], .084, PL); oval([.13, 1.44, 0], [.225, .075, .19], PL)
rod([4.13, .60, .04], [4.13, .60, .205], .075, PL)
mainPivot, tailPivot = [.13, 1.47, 0], [4.13, .60, .20]
group = 'main'
for i in range(3):
    ang = i * tau / 3; ca, sa = math.cos(ang), math.sin(ang)
    build = lambda p, y, ca=ca, sa=sa: [p[0] * ca - p[1] * sa, y, p[0] * sa + p[1] * ca]
    prism([[.13, -.09], [.56, -.155], [3.64, -.17], [3.81, -.085], [3.78, .075], [.66, .09]], -.025, .025, build, PL)
    prism([[3.44, -.161], [3.65, -.17], [3.81, -.085], [3.78, .075], [3.44, .076]], .026, .03, build, W)
group = 'tail'
for s in (-1, 1): prism([[.06, -.045], [.55, -.075], [.65, -.035], [.62, .07], [.10, .04]], -.018, .018, lambda p, z, s=s: [s * p[1], s * p[0], z], PL)
oval([0, 0, .03], [.09, .09, .065], PL)
# build the objects
root = bpy.data.objects.new('Helicopter', None); sc.collection.objects.link(root)
rm = bpy.data.objects.new('Rotor_Main', None); sc.collection.objects.link(rm); rm.parent = root; rm.location = B(mainPivot)
rt = bpy.data.objects.new('Rotor_Tail', None); sc.collection.objects.link(rt); rt.parent = root; rt.location = B(tailPivot)
parents = {'fixed': root, 'glass': root, 'main': rm, 'tail': rt}
for (g, m), (V, F) in buckets.items():
    me = bpy.data.meshes.new(g + '_' + m.name); me.from_pydata(V, [], F); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = m not in (PL,) or g != 'main'
    o = bpy.data.objects.new(g + '_' + m.name, me); sc.collection.objects.link(o); o.parent = parents[g]; o.data.materials.append(m)
    o.modifiers.new('ws', 'WEIGHTED_NORMAL') if g in ('main', 'tail') else None
bpy.ops.wm.save_as_mainfile(filepath=P + 'heli/heli.blend')
result = {'objects': len(bpy.data.objects), 'verts': sum(len(v[0]) for v in buckets.values())}
