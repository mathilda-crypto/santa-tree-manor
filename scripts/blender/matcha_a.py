# The green present on the marble table in the Think, Feel & Dream room (8 Dec): a deep green gift box with embossed stars and
# a gold satin ribbon and bow. The lid ("Lid", hinged along its back edge) opens; under it hangs a green glass heart with
# "with love" in gold. Inside, on dark green silk: a matcha ceremony set of our own - a jade celadon tea bowl with a gold rim,
# a bamboo whisk, a celadon whisk holder, a bamboo scoop, a jade lacquer tea caddy with a gold lid and leaf, a linen cloth.
# Runs inside the open Blender without touching its scene: everything is built in a temporary scene, exported, saved as a
# library .blend and removed again. Origin: bottom centre; the front of the box faces -Y; Z up.
import bpy, bmesh, math, os, random
from mathutils import Vector
P = os.environ.get('MATCHA_OUT', '/Users/mathildaklingberg/3D Manor House/tfd/')   # 8 Dec: also runs in Blender as a Python module (pip install bpy), with no window
os.makedirs(P, exist_ok=True)
wins = bpy.context.window_manager.windows; win = wins[0] if len(wins) else None
main = win.scene if win else bpy.context.scene; n_main = len(main.objects)
if not win:   # as a module: an empty file of its own, and the model is built straight in its scene
    bpy.ops.wm.read_factory_settings(use_empty=True); main = bpy.context.scene; n_main = 0
sc = bpy.data.scenes.new('MatchaTmp') if win else bpy.context.scene; OV = lambda: (dict(window=win, scene=sc, view_layer=sc.view_layers[0]) if win else {})
def show(scene):
    if win: win.scene = scene
tau = 2 * math.pi; R = random.Random(8)
_x = 0;
made_mats, made_objs = [], []
def mat(name, col, rough=0.5, metal=0.0, alpha=1.0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 1.0
    made_mats.append(m); return m
M = {k: mat('MG_' + k, *v) for k, v in {
    'Paper': ((0.03, 0.16, 0.07), 0.62), 'Star': ((0.07, 0.3, 0.12), 0.35, 0.3), 'Ribbon': ((0.83, 0.62, 0.22), 0.32, 0.85), 'Lining': ((0.9, 0.84, 0.68), 0.7),
    'Silk': ((0.02, 0.1, 0.05), 0.45), 'Gold': ((0.9, 0.7, 0.3), 0.25, 1.0), 'Celadon': ((0.55, 0.74, 0.6), 0.12), 'CeladonIn': ((0.72, 0.84, 0.72), 0.15),
    'Bamboo': ((0.78, 0.62, 0.36), 0.45), 'BambooDark': ((0.5, 0.36, 0.18), 0.5), 'Thread': ((0.03, 0.03, 0.03), 0.7), 'Lacquer': ((0.05, 0.33, 0.2), 0.08),
    'Linen': ((0.93, 0.9, 0.83), 0.85), 'Heart': ((0.1, 0.75, 0.32), 0.05, 0.0, 0.6, (0.05, 0.6, 0.2))}.items()}
def root(n, parent=None, loc=(0, 0, 0)):
    e = bpy.data.objects.new(n, None); sc.collection.objects.link(e); e.parent = parent; e.location = loc; made_objs.append(e); return e
def link(bm, name, m, parent, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent; o.data.materials.append(m); made_objs.append(o); return o
def box(name, size, loc, m, parent, bevel=0.003, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    if bevel: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size) * 0.45), segments=2, affect='EDGES')
    o = link(bm, name, m, parent); o.location = loc; o.rotation_euler = rot; return o
def lathe(name, prof, loc, m, parent, steps=40):
    bm = bmesh.new(); rings = [[bm.verts.new((r * math.cos(i * tau / steps), r * math.sin(i * tau / steps), z)) for i in range(steps)] for r, z in prof]
    for a, b in zip(rings, rings[1:]):
        for i in range(steps): j = (i + 1) % steps; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = link(bm, name, m, parent, True); o.location = loc; return o
def tube(name, pts, r, m, parent, sides=6, r1=None):
    bm = bmesh.new(); pts = [Vector(p) for p in pts]; rings = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); a = d.cross(Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))).normalized(); b = d.cross(a)
        rr = r if r1 is None else r + (r1 - r) * i / (len(pts) - 1)
        rings.append([bm.verts.new(p + (a * math.cos(k * tau / sides) + b * math.sin(k * tau / sides)) * rr) for k in range(sides)])
    for A, B in zip(rings, rings[1:]):
        for k in range(sides): bm.faces.new((A[k], A[(k + 1) % sides], B[(k + 1) % sides], B[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link(bm, name, m, parent, True)
def strip(name, pts, width, side, m, parent, thick=0.0025, taper=None):
    # a satin ribbon: a band of the given width swept along pts; side = the direction across the band
    bm = bmesh.new(); pts = [Vector(p) for p in pts]; side = Vector(side).normalized(); rows = []; n = len(pts)
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized(); nrm = d.cross(side).normalized()
        w = width * (1 if taper is None else taper(i / (n - 1))) / 2
        rows.append([bm.verts.new(p - side * w + nrm * thick / 2), bm.verts.new(p + side * w + nrm * thick / 2), bm.verts.new(p + side * w - nrm * thick / 2), bm.verts.new(p - side * w - nrm * thick / 2)])
    for A, B in zip(rows, rows[1:]):
        for k in range(4): bm.faces.new((A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k]))
    bm.faces.new(rows[0]); bm.faces.new(rows[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link(bm, name, m, parent, True)
def bez(p0, p1, p2, p3, n=14):
    p0, p1, p2, p3 = map(Vector, (p0, p1, p2, p3)); out = []
    for i in range(n + 1): t = i / n; out.append(p0 * (1 - t) ** 3 + p1 * 3 * t * (1 - t) ** 2 + p2 * 3 * t * t * (1 - t) + p3 * t ** 3)
    return out
def flat(name, outline, z, m, parent, loc, rot=(0, 0, 0), thick=0.0012):
    bm = bmesh.new(); top = [bm.verts.new((x, y, z + thick)) for x, y in outline]; bot = [bm.verts.new((x, y, z)) for x, y in outline]; n = len(outline)
    bm.faces.new(top); bm.faces.new(bot[::-1])
    for i in range(n): bm.faces.new((bot[i], bot[(i + 1) % n], top[(i + 1) % n], top[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = link(bm, name, m, parent); o.location = loc; o.rotation_euler = rot; return o
def star(r):
    return [((r if i % 2 == 0 else r * 0.42) * math.sin(i * tau / 10), (r if i % 2 == 0 else r * 0.42) * math.cos(i * tau / 10)) for i in range(10)]

W, D, H, T = 0.56, 0.44, 0.30, 0.012          # the box body; walls T thick
G = root('Matcha_Gift')
# ---- the box body: four walls and a bottom, a cream lining inside, gold ribbon bands up the middle of each side
B = root('Box', G)
box('Bottom', (W, D, T), (0, 0, T / 2), M['Paper'], B)
for nm, sz, lc in (('WallF', (W, T, H), (0, -D / 2 + T / 2, H / 2)), ('WallB', (W, T, H), (0, D / 2 - T / 2, H / 2)), ('WallL', (T, D - 2 * T, H), (-W / 2 + T / 2, 0, H / 2)), ('WallR', (T, D - 2 * T, H), (W / 2 - T / 2, 0, H / 2))):
    box(nm, sz, lc, M['Paper'], B)
for nm, sz, lc in (('LinF', (W - 2 * T, 0.002, H - 0.14), (0, -D / 2 + T + 0.001, H - (H - 0.14) / 2 - 0.004)), ('LinB', (W - 2 * T, 0.002, H - 0.14), (0, D / 2 - T - 0.001, H - (H - 0.14) / 2 - 0.004)),
                   ('LinL', (0.002, D - 2 * T, H - 0.14), (-W / 2 + T + 0.001, 0, H - (H - 0.14) / 2 - 0.004)), ('LinR', (0.002, D - 2 * T, H - 0.14), (W / 2 - T - 0.001, 0, H - (H - 0.14) / 2 - 0.004))):
    box(nm, sz, lc, M['Lining'], B, bevel=0)
RW = 0.07
box('RibF', (RW, 0.003, H), (0, -D / 2 - 0.0015, H / 2), M['Ribbon'], B, bevel=0.001); box('RibB', (RW, 0.003, H), (0, D / 2 + 0.0015, H / 2), M['Ribbon'], B, bevel=0.001)
box('RibL', (0.003, RW, H), (-W / 2 - 0.0015, 0, H / 2), M['Ribbon'], B, bevel=0.001); box('RibR', (0.003, RW, H), (W / 2 + 0.0015, 0, H / 2), M['Ribbon'], B, bevel=0.001)
# embossed stars on the sides (a touch glossier than the paper)
def stars_on(parent, count, span_u, span_v, place, lid=False):
    done = []
    for _ in range(count * 30):
        if len(done) >= count: break
        u = R.uniform(-span_u, span_u); v = R.uniform(*span_v); r = R.uniform(0.016, 0.03)
        if abs(u) < RW / 2 + r + 0.01 or (lid and abs(v) < RW / 2 + r + 0.01): continue
        if any(math.hypot(u - a, v - b) < r + c + 0.02 for a, b, c in done): continue
        done.append((u, v, r)); loc, rot = place(u, v); o = flat('Star', star(r), 0, M['Star'], parent, loc, rot); o.rotation_euler.rotate_axis('Z', R.uniform(0, tau))
stars_on(B, 7, W / 2 - 0.04, (0.04, H - 0.1), lambda u, v: ((u, -D / 2 - 0.0002, v), (math.pi / 2, 0, 0)))
stars_on(B, 7, W / 2 - 0.04, (0.04, H - 0.1), lambda u, v: ((u, D / 2 + 0.0002, v), (-math.pi / 2, 0, 0)))
stars_on(B, 5, D / 2 - 0.04, (0.04, H - 0.1), lambda u, v: ((-W / 2 - 0.0002, u, v), (0, -math.pi / 2, 0)))
stars_on(B, 5, D / 2 - 0.04, (0.04, H - 0.1), lambda u, v: ((W / 2 + 0.0002, u, v), (0, math.pi / 2, 0)))

# ---- the silk bed inside, with a gold edge, and the tea set on it
TZ = 0.17
box('Bed', (W - 2 * T - 0.004, D - 2 * T - 0.004, 0.03), (0, 0, TZ - 0.015), M['Silk'], B, bevel=0.006)
for nm, sz, lc in (('EdgeF', (W - 2 * T - 0.01, 0.006, 0.006), (0, -D / 2 + T + 0.006, TZ + 0.002)), ('EdgeB', (W - 2 * T - 0.01, 0.006, 0.006), (0, D / 2 - T - 0.006, TZ + 0.002)),
                   ('EdgeL', (0.006, D - 2 * T - 0.01, 0.006), (-W / 2 + T + 0.006, 0, TZ + 0.002)), ('EdgeR', (0.006, D - 2 * T - 0.01, 0.006), (W / 2 - T - 0.006, 0, TZ + 0.002))):
    box(nm, sz, lc, M['Gold'], B, bevel=0.002)
S = root('Tea_Set', G, (0, 0, TZ))
# the tea bowl (chawan): jade celadon outside, a paler glaze inside, a foot ring and a fine gold rim
bw = root('Bowl', S, (-0.135, 0.035, 0))
lathe('BowlOut', [(0.0, 0.006), (0.036, 0.006), (0.04, 0.0), (0.047, 0.0), (0.05, 0.012), (0.07, 0.022), (0.09, 0.045), (0.098, 0.075), (0.099, 0.098), (0.097, 0.1)], (0, 0, 0), M['Celadon'], bw, 48)
lathe('BowlIn', [(0.097, 0.1), (0.094, 0.098), (0.092, 0.075), (0.083, 0.048), (0.06, 0.028), (0.03, 0.02), (0.0, 0.019)], (0, 0, 0), M['CeladonIn'], bw, 48)
lathe('BowlRim', [(0.0995, 0.0965), (0.1003, 0.099), (0.098, 0.1012), (0.0945, 0.0995), (0.0935, 0.097)], (0, 0, 0), M['Gold'], bw, 48)
# the caddy (natsume): jade lacquer, a gold lid and a gold leaf on top
cd = root('Caddy', S, (0.065, 0.1, 0))
lathe('CaddyBody', [(0.0, 0.0), (0.038, 0.0), (0.044, 0.006), (0.046, 0.04), (0.045, 0.066), (0.0, 0.066)], (0, 0, 0), M['Lacquer'], cd, 36)
lathe('CaddyLid', [(0.0, 0.066), (0.0465, 0.066), (0.047, 0.086), (0.043, 0.096), (0.03, 0.101), (0.0, 0.102)], (0, 0, 0), M['Gold'], cd, 36)
leaf = [(0.0, -0.026)] + [(0.011 * math.sin(t * math.pi) * s, -0.026 + 0.05 * t) for s in (1,) for t in [i / 8 for i in range(1, 8)]] + [(0.0, 0.026)] + [(-0.011 * math.sin(t * math.pi), -0.026 + 0.05 * t) for t in [i / 8 for i in range(7, 0, -1)]]
flat('Leaf', leaf, 0, M['Lacquer'], cd, (0, 0, 0.1015), (0, 0, 0.6), 0.0015)
# the whisk (chasen): a bamboo handle with a node and a black thread, outer tines that open and curl in, a tight inner bunch
wk = root('Whisk', S, (0.195, 0.075, 0))
lathe('Handle', [(0.0, 0.0), (0.0125, 0.0), (0.0135, 0.004), (0.0135, 0.03), (0.0145, 0.032), (0.0145, 0.036), (0.0135, 0.038), (0.014, 0.052), (0.0, 0.052)], (0, 0, 0), M['Bamboo'], wk, 20)
lathe('Thread', [(0.0142, 0.05), (0.0158, 0.052), (0.0158, 0.058), (0.0142, 0.06)], (0, 0, 0), M['Thread'], wk, 20)
for i in range(36):
    a = i * tau / 36; c, s = math.cos(a), math.sin(a); p = lambda r, z: (r * c, r * s, z)
    tube('Tine', [p(0.0135, 0.05), p(0.02, 0.07), p(0.031, 0.092), p(0.036, 0.11), p(0.034, 0.121), p(0.029, 0.125)], 0.0013, M['Bamboo'], wk, 4, 0.0007)
for i in range(18):
    a = (i + 0.5) * tau / 18; c, s = math.cos(a), math.sin(a); p = lambda r, z: (r * c, r * s, z)
    tube('TineIn', [p(0.008, 0.05), p(0.009, 0.08), p(0.007, 0.104), p(0.003, 0.114)], 0.0011, M['BambooDark'], wk, 4, 0.0006)
# the whisk holder (kusenaoshi): a celadon tulip
hd = root('Holder', S, (0.135, -0.045, 0))
lathe('HolderBody', [(0.0, 0.0), (0.03, 0.0), (0.034, 0.004), (0.03, 0.02), (0.02, 0.034), (0.019, 0.046), (0.028, 0.062), (0.035, 0.08), (0.03, 0.093), (0.018, 0.099), (0.0, 0.1)], (0, 0, 0), M['Celadon'], hd, 36)
# the scoop (chashaku): a slim bamboo strip with a node and an upturned tip, lying along the front
sp = root('Scoop', S, (-0.03, -0.155, 0))
pts = [Vector((-0.17 + 0.3 * i / 20, 0, 0.004 + (0.0 if i < 16 else 0.012 * ((i - 16) / 4) ** 2))) for i in range(21)]
strip('ScoopBody', pts, 0.011, (0, 1, 0), M['Bamboo'], sp, 0.003, lambda t: 0.8 + 0.5 * t)
box('ScoopNode', (0.004, 0.011, 0.0042), (-0.03, 0, 0.004), M['BambooDark'], sp, bevel=0.001)
# a folded linen cloth (chakin) with a gold cord round it
cl = root('Cloth', S, (0.2, -0.13, 0))
for i in range(3): box('Fold%d' % i, (0.085 - i * 0.004, 0.06 - i * 0.003, 0.006), (0, 0, 0.003 + i * 0.006), M['Linen'], cl, bevel=0.0025)
box('Cord', (0.006, 0.064, 0.02), (0, 0, 0.0095), M['Gold'], cl, bevel=0.002)

# ---- the lid: hinged along the back edge (rotate "Lid" about its X axis to open). A top, a skirt, the ribbon cross and a big bow.
LT = 0.008; LW, LD, SK = W + 2 * LT + 0.004, D + 2 * LT + 0.004, 0.075
L = root('Lid', G, (0, D / 2 + LT, H))
cy = -(D / 2 + LT)                       # the lid's middle, seen from the hinge
box('Top', (LW, LD, LT), (0, cy, LT / 2 + 0.001), M['Paper'], L, bevel=0.003)
for nm, sz, lc in (('SkF', (LW, LT, SK), (0, cy - LD / 2 + LT / 2, LT - SK / 2)), ('SkB', (LW, LT, SK), (0, cy + LD / 2 - LT / 2, LT - SK / 2)),
                   ('SkL', (LT, LD - 2 * LT, SK), (-LW / 2 + LT / 2, cy, LT - SK / 2)), ('SkR', (LT, LD - 2 * LT, SK), (LW / 2 - LT / 2, cy, LT - SK / 2))):
    box(nm, sz, lc, M['Paper'], L, bevel=0.003)
box('LidLining', (W - 2 * T, D - 2 * T, 0.002), (0, cy, -0.0005), M['Lining'], L, bevel=0)
zt = LT + 0.0025
box('RibTopX', (LW + 0.004, RW, 0.003), (0, cy, zt), M['Ribbon'], L, bevel=0.001); box('RibTopY', (RW, LD + 0.004, 0.003), (0, cy, zt), M['Ribbon'], L, bevel=0.001)
box('RibSkF', (RW, 0.003, SK), (0, cy - LD / 2 - 0.0015, LT - SK / 2), M['Ribbon'], L, bevel=0.001); box('RibSkB', (RW, 0.003, SK), (0, cy + LD / 2 + 0.0015, LT - SK / 2), M['Ribbon'], L, bevel=0.001)
box('RibSkL', (0.003, RW, SK), (-LW / 2 - 0.0015, cy, LT - SK / 2), M['Ribbon'], L, bevel=0.001); box('RibSkR', (0.003, RW, SK), (LW / 2 + 0.0015, cy, LT - SK / 2), M['Ribbon'], L, bevel=0.001)
stars_on(L, 9, LW / 2 - 0.04, (-LD / 2 + 0.04, LD / 2 - 0.04), lambda u, v: ((u, cy + v, LT + 0.0012), (0, 0, 0)), lid=True)
# the bow: eight loops in two tiers round a knot, and two tails that fall over the lid
bow = root('Bow', L, (0, cy, zt + 0.002))
for tier, (n, ln, ht, wd, off) in enumerate(((6, 0.15, 0.075, 0.06, 0.0), (4, 0.1, 0.1, 0.052, 0.4))):
    for i in range(n):
        a = off + i * tau / n; c, s = math.cos(a), math.sin(a)
        path = bez((0, 0, 0.012), (ln * 0.9, 0, 0.0 + tier * 0.02), (ln * 1.25, 0, ht * 1.5), (ln * 0.45, 0, ht * 1.05), 10) + bez((ln * 0.45, 0, ht * 1.05), (ln * 0.2, 0, ht * 0.9), (0.03, 0, 0.05), (0, 0, 0.02), 8)[1:]
        o = strip('Loop', path, wd, (0, 1, 0), M['Ribbon'], bow, 0.002, lambda t: 0.55 + 0.45 * math.sin(t * math.pi)); o.rotation_euler = (0, 0, a)
blob = bmesh.new(); bmesh.ops.create_uvsphere(blob, u_segments=14, v_segments=8, radius=1)
for v in blob.verts: v.co = Vector((v.co.x * 0.03, v.co.y * 0.03, v.co.z * 0.022))
k = link(blob, 'Knot', M['Ribbon'], bow, True); k.location = (0, 0, 0.03)
for sgn in (-1, 1):
    path = bez((0, 0, 0.02), (sgn * 0.08, -0.05, 0.05), (sgn * 0.16, -0.14, 0.012), (sgn * 0.2, -0.2, 0.004), 12)
    strip('Tail', path, 0.05, (sgn * 0.7, 0.7, 0), M['Ribbon'], bow, 0.002, lambda t: 0.75 + 0.25 * t)
# under the lid: a puffed green glass heart, its point towards the hinge, so it stands upright when the lid is open
ht = root('Heart', L, (0, cy + 0.01, -0.002)); ht.rotation_euler = (math.pi, 0, 0)       # local +Y -> towards the front edge, local +Z -> down
N = 56; sz = 0.0085
out = [Vector((sz * 16 * math.sin(t) ** 3, sz * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) + 0.012, 0)) for t in [i * tau / N for i in range(N)]]
hb = bmesh.new(); ctr = Vector((0, 0.02, 0)); rings = []
for sK, zK in ((1.0, 0.0), (0.96, 0.014), (0.88, 0.024), (0.7, 0.03), (0.35, 0.033)):
    rings.append([hb.verts.new((ctr.x + (p.x - ctr.x) * sK, ctr.y + (p.y - ctr.y) * sK, zK)) for p in out])
for A, Bq in zip(rings, rings[1:]):
    for i in range(N): hb.faces.new((A[i], A[(i + 1) % N], Bq[(i + 1) % N], Bq[i]))
top = hb.verts.new((ctr.x, ctr.y, 0.034))
for i in range(N): hb.faces.new((rings[-1][i], rings[-1][(i + 1) % N], top))
hb.faces.new(rings[0][::-1]); bmesh.ops.recalc_face_normals(hb, faces=hb.faces)
link(hb, 'HeartGlass', M['Heart'], ht, True)
cu = bpy.data.curves.new('WithLove', 'FONT'); cu.body = 'with love'; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.size = 0.036; cu.extrude = 0.0012; cu.resolution_u = 3
to = bpy.data.objects.new('WithLoveTmp', cu); sc.collection.objects.link(to)
show(sc)
me = bpy.data.meshes.new_from_object(to)   # straight from the text, without the evaluated copy: removing an evaluated object crashed the export (and Blender) on 8 Dec
bpy.data.objects.remove(to, do_unlink=True); bpy.data.curves.remove(cu); sc.view_layers[0].update()
tx = bpy.data.objects.new('WithLove', me); sc.collection.objects.link(tx); tx.parent = ht; tx.location = (0, 0.03, 0.0335); tx.data.materials.append(M['Gold']); made_objs.append(tx)

# ---- export, keep the source as a library .blend, and clear everything away again
stats = {'objects': len(made_objs), 'tris': sum(len(o.data.polygons) for o in made_objs if o.type == 'MESH')}
# no temp_override round the export: the exporter switches the window's scene itself, and inside an override that crashed Blender (8 Dec)
show(sc); sc.view_layers[0].update()
for o in sc.objects: o.select_set(True, view_layer=sc.view_layers[0])
if True:
    bpy.ops.export_scene.gltf(filepath=P + 'Matcha_Gift.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
bpy.data.libraries.write(P + 'Matcha_Gift_source.blend', set(made_objs), fake_user=True)
show(main)
meshes = [o.data for o in made_objs if o.type == 'MESH']
for o in made_objs: bpy.data.objects.remove(o, do_unlink=True)
for m in meshes:
    if m.users == 0: bpy.data.meshes.remove(m)
for m in made_mats: bpy.data.materials.remove(m)
if win: bpy.data.scenes.remove(sc)
result = {**stats, 'glb_bytes': os.path.getsize(P + 'Matcha_Gift.glb'), 'main_scene': main.name, 'main_objects_before': n_main, 'main_objects_after': len(main.objects), 'scenes': [s.name for s in bpy.data.scenes]}
