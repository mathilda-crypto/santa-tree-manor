# The garden in Blender (5 Dec): the path lantern, the decorated snowy spruce, the stone urn with winter flowers and the
# Christmas wreath, after Mathilda's picture of the snowy manor. Built in garden/garden.blend (metres, Z up, fronts towards −Y)
# and exported one by one as GLB for the web (garden/*.glb), where they replace the simple shapes in the garden.
import bpy, bmesh, math, random, os
from mathutils import Vector
exec(open('/Users/mathildaklingberg/3D Manor House/scripts/furn_lib.py').read())
GROOT = '/Users/mathildaklingberg/3D Manor House/garden'
os.makedirs(GROOT, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=GROOT + '/garden.blend')
for o in list(bpy.data.objects):
    if o.type in ('MESH', 'CURVE', 'EMPTY'): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
R = random.Random(12)

def gmat(name, color, rough=0.6, metal=0.0, emit=None, strength=0.0, sheen=0.0):
    m = material(name, color, rough=rough, metal=metal, sheen=sheen)
    if emit:
        b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = strength
    return m
IRON = gmat('Lantern_Iron', (0.025, 0.025, 0.03), rough=0.45, metal=0.7)
GLASSL = gmat('Lantern_Glass', (1.0, 0.72, 0.38), rough=0.2, emit=(1.0, 0.68, 0.32), strength=3.0)
WAX = gmat('Candle_Wax', (0.95, 0.92, 0.85), rough=0.5)
FLAME = gmat('Candle_Flame', (1, 0.8, 0.4), emit=(1, 0.75, 0.35), strength=8)
SNOW = gmat('Snow', (0.92, 0.94, 0.98), rough=0.85)
def cardmat(name, tex, color=(1, 1, 1), rough=0.85):
    # a cut-out card: the picture's alpha cuts the outline (alpha clip is set again in the browser)
    m = material(name, color, rough=rough, tex=tex); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = [n for n in nt.nodes if n.type == 'TEX_IMAGE'][0]; nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
    try: m.blend_method = 'CLIP'
    except Exception: pass
    return m
NEEDLE = cardmat('Spruce_Needles', 'needles.png')
SNOWC = cardmat('Snow_Card', 'snowcard.png', rough=0.8)
NEEDLE_D = gmat('Spruce_Dark', (0.02, 0.05, 0.03), rough=0.9)
BARK = gmat('Spruce_Bark', (0.12, 0.07, 0.04), rough=0.9)
STONE = gmat('Urn_Stone', (0.55, 0.52, 0.47), rough=0.85)
SOIL = gmat('Urn_Soil', (0.05, 0.035, 0.025), rough=1.0)
RED = gmat('Poinsettia_Red', (0.26, 0.004, 0.01), rough=0.55)
BERRY = gmat('Holly_Berry', (0.6, 0.01, 0.02), rough=0.25)
YELLOW = gmat('Flower_Heart', (0.8, 0.6, 0.1), rough=0.5)
CONE = gmat('Pine_Cone', (0.2, 0.11, 0.05), rough=0.8)
RIBBON_R = gmat('Velvet_Ribbon', (0.38, 0.008, 0.02), rough=0.75)
GOLDB = gmat('Gold_Bauble', (0.9, 0.65, 0.3), rough=0.2, metal=1.0)

# ---------------------------------------------------------------- mesh builders (per-material vertex/face lists)
class Mesh:
    def __init__(self): self.parts = {}
    def get(self, mat): return self.parts.setdefault(mat, ([], [], []))[:2]
    def uv(self, mat): return self.parts.setdefault(mat, ([], [], []))[2]
    def build(self, name, parent):
        for mat, (V, F, U) in self.parts.items():
            if not V: continue
            o = mesh_obj(name + '_' + mat.name, V, F, parent, mat)
            for f in o.data.polygons: f.use_smooth = True
            U = U + [(0, 0)] * (len(V) - len(U)); lay = o.data.uv_layers.new(name='UVMap')
            for lp in o.data.loops: lay.data[lp.index].uv = U[lp.vertex_index]
Vn = lambda *a: Vector(a)

def strip(M, mat, p0, d, up, L, w0, segs=5, droop=None, ridge=0.35, taper=0.78, jit=0.0, wmin=0.006):
    # a tapered leafy strip: a shallow tent in cross-section; droop(u) offsets it along `up`
    V, F = M.get(mat); UV = M.uv(mat); UV.extend([(0, 0)] * (len(V) - len(UV))); d = d.normalized(); n = (up - d * up.dot(d)).normalized(); s = d.cross(n).normalized()
    base = len(V)
    for k in range(segs + 1):
        u = k / segs; c = p0 + d * (L * u) + n * (droop(u) if droop else 0)
        w = w0 * (1 - taper * u) + wmin; j = 1 + jit * (R.random() - 0.5)
        for p, uu in ((c + s * w * j, 0.0), (c + n * w * ridge, 0.5), (c - s * w * j, 1.0)): V.append(tuple(p)); UV.append((uu, u))
    for k in range(segs):
        a = base + k * 3
        F.append((a, a + 3, a + 4, a + 1)); F.append((a + 1, a + 4, a + 5, a + 2))

def blob(M, mat, c, r, sc=(1, 1, 1), segs=8, rings=5):
    V, F = M.get(mat); base = len(V)
    for i in range(rings + 1):
        th = math.pi * i / rings
        for j in range(segs):
            ph = 2 * math.pi * j / segs
            V.append((c[0] + r * sc[0] * math.sin(th) * math.cos(ph), c[1] + r * sc[1] * math.sin(th) * math.sin(ph), c[2] + r * sc[2] * math.cos(th)))
    for i in range(rings):
        for j in range(segs):
            a = base + i * segs + j; b = base + i * segs + (j + 1) % segs
            F.append((a, a + segs, b + segs, b))

def turn(M, mat, profile, c=(0, 0, 0), steps=24, scale=(1, 1)):
    V, F = M.get(mat); base = len(V); n = len(profile)
    for st in range(steps):
        a = 2 * math.pi * st / steps
        for r, z in profile: V.append((c[0] + r * scale[0] * math.cos(a), c[1] + r * scale[1] * math.sin(a), c[2] + z))
    for st in range(steps):
        s2 = (st + 1) % steps
        for i in range(n - 1): F.append((base + st * n + i, base + s2 * n + i, base + s2 * n + i + 1, base + st * n + i + 1))

def cone_pt(M, mat, c, r, h, segs=10):   # a pine cone or a closed cone
    turn(M, mat, [(0.0001, 0), (r * 0.8, h * 0.12), (r, h * 0.45), (r * 0.6, h * 0.85), (0.0001, h)], c, steps=segs)

# ================================================================= 1. the path lantern (2.0 m), an iron post with a six-sided lantern
lan = empty('Lantern_Post'); lan.location = (0, 0, 0)
M = Mesh()
turn(M, IRON, [(0.0001, 0), (0.15, 0), (0.15, 0.04), (0.12, 0.06), (0.12, 0.1), (0.085, 0.14), (0.07, 0.22), (0.055, 0.26), (0.0001, 0.26)], steps=20)
turn(M, IRON, [(0.048, 0.25), (0.04, 0.7), (0.036, 1.12), (0.06, 1.14), (0.06, 1.18), (0.04, 1.2), (0.0001, 1.2)], steps=16)   # the shaft with a collar
for k in range(8):      # flutes
    a = k * math.pi / 4; strip(M, IRON, Vn(0.043 * math.cos(a), 0.043 * math.sin(a), 0.3), Vn(0, 0, 1), Vn(math.cos(a), math.sin(a), 0), 0.75, 0.006, segs=1, ridge=0.8, taper=0)
for k in range(4):      # scroll brackets under the lantern
    a = k * math.pi / 2 + math.pi / 4
    pts = [(0.045 * math.cos(a), 0.045 * math.sin(a), 1.0), (0.13 * math.cos(a), 0.13 * math.sin(a), 1.08), (0.15 * math.cos(a), 0.15 * math.sin(a), 1.2), (0.1 * math.cos(a), 0.1 * math.sin(a), 1.26)]
    tube('Scroll', pts, 0.012, lan, IRON, res=6)
# the lantern: base plate, six glass panes, corner bars, roof, crown, finial
HR, Z0, Z1 = 0.15, 1.3, 1.66
turn(M, IRON, [(0.0001, 1.22), (0.09, 1.22), (0.175, 1.28), (0.175, 1.3), (0.0001, 1.3)], steps=6)
V, F = M.get(GLASSL); b = len(V)
for k in range(6):
    a = k * math.pi / 3 + math.pi / 6; V.append((HR * math.cos(a), HR * math.sin(a), Z0)); V.append((HR * 1.12 * math.cos(a), HR * 1.12 * math.sin(a), Z1))
for k in range(6):
    k2 = (k + 1) % 6; F.append((b + 2 * k, b + 2 * k2, b + 2 * k2 + 1, b + 2 * k + 1))
for k in range(6):
    a = k * math.pi / 3 + math.pi / 6
    strip(M, IRON, Vn(HR * math.cos(a), HR * math.sin(a), Z0), Vn(HR * 0.12 * math.cos(a), HR * 0.12 * math.sin(a), Z1 - Z0), Vn(math.cos(a), math.sin(a), 0), Z1 - Z0 + 0.01, 0.011, segs=1, ridge=1.0, taper=0)
turn(M, IRON, [(0.18, 1.655), (0.2, 1.67), (0.2, 1.69), (0.12, 1.79), (0.05, 1.84), (0.04, 1.88), (0.0001, 1.88)], steps=6)
turn(M, SNOW, [(0.0001, 1.9), (0.06, 1.86), (0.15, 1.75), (0.19, 1.705), (0.14, 1.735), (0.0001, 1.8)], steps=12)
blob(M, IRON, (0, 0, 1.92), 0.035); turn(M, IRON, [(0.012, 1.95), (0.0001, 2.02)], steps=6)
turn(M, IRON, [(0.02, 1.66), (0.02, 1.75), (0.0001, 1.75)], steps=6)
for k in range(6):     # little top hoops
    a = k * math.pi / 3; strip(M, IRON, Vn(0.2 * math.cos(a), 0.2 * math.sin(a), 1.69), Vn(-math.cos(a), -math.sin(a), 0.9), Vn(math.cos(a), math.sin(a), 0), 0.12, 0.006, segs=1, ridge=1.0, taper=0)
turn(M, WAX, [(0.0001, 1.3), (0.028, 1.3), (0.028, 1.42), (0.0001, 1.425)], steps=12)
blob(M, FLAME, (0, 0, 1.455), 0.016, sc=(1, 1, 2.0))
M.build('Lantern', lan)

# ================================================================= 2. the decorated snowy spruce (1 m tall, scaled per tree)
tree = empty('Spruce_Hero'); tree.location = (2, 0, 0)
M = Mesh()
turn(M, BARK, [(0.0001, 0), (0.04, 0), (0.03, 0.18), (0.0001, 0.18)], steps=8)
turn(M, NEEDLE_D, [(0.0001, 0.1), (0.15, 0.12), (0.11, 0.4), (0.06, 0.7), (0.0001, 1.0)], steps=10)   # the dark heart of the tree
N = 20
for i in range(N):
    t = i / (N - 1); z = 0.12 + t * 0.8; Rr = 0.43 * (1 - t) ** 0.92 + 0.035
    nb = max(6, round(12 - 6 * t)); off = i * 0.71
    for k in range(nb):
        a = off + k * 2 * math.pi / nb + (R.random() - 0.5) * 0.35; L = Rr * (0.85 + 0.3 * R.random())
        d = Vn(math.cos(a), math.sin(a), 0.18); up = Vn(0, 0, 1)
        dr = lambda u, L=L: L * (0.05 * u - 0.32 * u * u)
        strip(M, NEEDLE, Vn(0, 0, z), d, up, L, 0.11 + Rr * 0.3, segs=6, droop=dr, ridge=0.3, jit=0.5)
        # side shoots for a fuller, ragged silhouette
        for sd in (-1, 1):
            u0 = 0.35 + 0.3 * R.random(); p = Vn(0, 0, z) + d.normalized() * (L * u0) + Vn(0, 0, dr(u0))
            sdv = d.normalized().cross(up) * sd + d.normalized() * 0.8
            strip(M, NEEDLE, p, sdv, up, L * 0.4, 0.05 + Rr * 0.12, segs=3, droop=lambda u, L=L: -0.12 * L * u * u, ridge=0.3, jit=0.6)
        # snow lying on the upper side of the branch
        if R.random() < 0.92:
            cov = 0.65 + 0.3 * R.random()
            strip(M, SNOWC, Vn(0, 0, z + 0.012), d, up, L * cov, (0.11 + Rr * 0.3) * 0.72, segs=6, droop=lambda u, L=L, cov=cov: L * (0.05 * u * cov - 0.32 * (u * cov) ** 2) + 0.01, ridge=0.5, taper=0.85, jit=0.3)
cone_pt(M, NEEDLE, (0, 0, 0.9), 0.05, 0.14, segs=8)
turn(M, SNOW, [(0.0001, 1.03), (0.03, 1.0), (0.05, 0.95), (0.0001, 0.96)], steps=8)
M.build('Spruce', tree)

# ================================================================= 3. the stone urn with spruce sprigs, red poinsettias, berries and cones
urn = empty('Garden_Urn'); urn.location = (4, 0, 0)
M = Mesh()
turn(M, STONE, [(0.0001, 0), (0.2, 0), (0.2, 0.06), (0.16, 0.075), (0.1, 0.11), (0.08, 0.18), (0.085, 0.22), (0.13, 0.25), (0.2, 0.3),
                (0.28, 0.38), (0.32, 0.47), (0.33, 0.53), (0.37, 0.56), (0.37, 0.6), (0.34, 0.61), (0.31, 0.58), (0.0001, 0.56)], steps=32)
turn(M, SOIL, [(0.0001, 0.6), (0.33, 0.6), (0.0001, 0.61)], steps=16)
for k in range(56):    # spruce sprigs: out over the rim and up in the middle
    a = R.random() * 2 * math.pi; out = R.random()
    p = Vn(0.12 * out * math.cos(a), 0.12 * out * math.sin(a), 0.62)
    d = Vn(math.cos(a), math.sin(a), 0.9 - out * 1.2)
    strip(M, NEEDLE, p, d, Vn(0, 0, 1), 0.3 + 0.2 * R.random(), 0.12, segs=4, droop=lambda u: -0.08 * u * u, ridge=0.35, jit=0.5)
    if R.random() < 0.5: strip(M, SNOWC, p + Vn(0, 0, 0.012), d, Vn(0, 0, 1), 0.2, 0.04, segs=3, droop=lambda u: -0.05 * u * u + 0.01, ridge=0.5)
for k in range(5):     # poinsettias: two rings of red bracts and a yellow heart
    a = k * 2 * math.pi / 5 + 0.3; c = Vn(0.15 * math.cos(a), 0.15 * math.sin(a), 0.78 + 0.06 * R.random())
    if k == 4: c = Vn(0, 0, 0.9)
    for ring, (n, L, lift) in enumerate([(6, 0.11, 0.25), (6, 0.08, 0.5)]):
        for j in range(n):
            b = j * 2 * math.pi / n + ring * 0.5
            strip(M, RED, c + Vn(0, 0, ring * 0.01), Vn(math.cos(b), math.sin(b), lift), Vn(0, 0, 1), L, 0.025, segs=3, droop=lambda u, L=L: L * 0.25 * math.sin(math.pi * u) * 0.4, ridge=0.25, taper=0.9, wmin=0.002)
    for j in range(5): blob(M, YELLOW, tuple(c + Vn((R.random() - 0.5) * 0.02, (R.random() - 0.5) * 0.02, 0.018)), 0.006, segs=6, rings=4)
for k in range(5):     # red berry clusters
    a = R.random() * 6.28; c = Vn(0.25 * math.cos(a), 0.25 * math.sin(a), 0.68)
    for j in range(6): blob(M, BERRY, tuple(c + Vn((R.random() - 0.5) * 0.05, (R.random() - 0.5) * 0.05, (R.random() - 0.5) * 0.03)), 0.014, segs=6, rings=4)
for k in range(3):     # pine cones
    a = k * 2.1 + 1; cone_pt(M, CONE, (0.22 * math.cos(a), 0.22 * math.sin(a), 0.62), 0.03, 0.08, segs=8)
for k in range(10):    # a dusting of snow on top
    a = R.random() * 6.28; r = R.random() * 0.28
    blob(M, SNOW, (r * math.cos(a), r * math.sin(a), 0.63 + 0.04 * R.random()), 0.03, sc=(1.4, 1.4, 0.3), segs=7, rings=4)
turn(M, SNOW, [(0.37, 0.6), (0.37, 0.615), (0.34, 0.625), (0.31, 0.61)], steps=32)   # snow on the rim
M.build('Urn', urn)

# ================================================================= 4. the Christmas wreath (1 m across), hanging on a wall, facing −Y
wr = empty('Christmas_Wreath'); wr.location = (6, 0, 1)
M = Mesh(); RW = 0.36
turn(M, NEEDLE_D, [(0.07 * math.cos(t) + RW, 0.07 * math.sin(t)) for t in [i * math.pi / 5 for i in range(11)]], c=(0, 0, 0), steps=40)   # core ring (lies in XY)
# turned in XY; rotate later. Sprigs along the ring, lying on the front, pointing round the ring and outwards
for k in range(240):
    th = k / 120 * 2 * math.pi + R.random() * 0.05; rr = RW + (R.random() - 0.5) * 0.12
    p = Vn(rr * math.cos(th), rr * math.sin(th), 0.0 + 0.1 * R.random())
    tang = Vn(-math.sin(th), math.cos(th), 0); outw = Vn(math.cos(th), math.sin(th), 0)
    d = tang + outw * ((R.random() - 0.5) * 1.6) + Vn(0, 0, 0.15)
    strip(M, NEEDLE, p, d, Vn(0, 0, 1), 0.16 + 0.1 * R.random(), 0.075, segs=3, droop=lambda u: -0.02 * u * u, ridge=0.35, jit=0.6)
    if math.sin(th) > 0.35 and R.random() < 0.5: strip(M, SNOWC, p + Vn(0, 0, 0.012), d, Vn(0, 0, 1), 0.12, 0.05, segs=2, ridge=0.5)
for k in range(9):     # berries
    th = R.random() * 6.28; c = Vn(RW * math.cos(th), RW * math.sin(th), 0.09)
    for j in range(5): blob(M, BERRY, tuple(c + Vn((R.random() - 0.5) * 0.05, (R.random() - 0.5) * 0.05, 0)), 0.014, segs=6, rings=4)
for th in (0.5, 2.6, 4.1, 5.4): blob(M, GOLDB, (RW * math.cos(th), RW * math.sin(th), 0.1), 0.035, segs=10, rings=7)
for th in (1.2, 3.3, 5.0): V0 = len(M.get(CONE)[0]); cone_pt(M, CONE, (RW * math.cos(th), RW * math.sin(th), 0.07), 0.025, 0.07, segs=8)
# the velvet bow at the bottom with two long tails
bc = Vn(0, -RW - 0.02, 0.12)
for sd in (-1, 1):     # loops
    pts = [tuple(bc), tuple(bc + Vn(sd * 0.1, 0.07, 0.03)), tuple(bc + Vn(sd * 0.2, 0.03, 0.02)), tuple(bc + Vn(sd * 0.17, -0.06, 0.01)), tuple(bc)]
    tube('Bow_Loop', pts, 0.022, wr, RIBBON_R, res=8).data.bevel_resolution = 1
    pts = [tuple(bc), tuple(bc + Vn(sd * 0.05, -0.12, -0.01)), tuple(bc + Vn(sd * 0.1, -0.28, 0.0)), tuple(bc + Vn(sd * 0.12, -0.42, -0.01))]
    strip(M, RIBBON_R, bc, Vn(sd * 0.28, -1, 0), Vn(0, 0, 1), 0.42, 0.035, segs=6, droop=lambda u: 0.015 * math.sin(u * 7), ridge=0.15, taper=0.0)
blob(M, RIBBON_R, tuple(bc + Vn(0, 0, 0.01)), 0.04, sc=(1, 0.8, 0.7))
M.build('Wreath', wr)
# the wreath was made lying flat (XY, front +Z): stand it up so its front faces −Y
wr.rotation_euler = (math.pi / 2, 0, 0)
for c in wr.children:
    if c.type == 'CURVE':   # bevelled ribbon curves get the flat ribbon look
        c.data.bevel_depth = 0.045; c.scale = (1, 1, 0.3)

bpy.ops.wm.save_mainfile()
# ---------------------------------------------------------------- export, previews
vl = bpy.context.view_layer; sizes = {}
for root in ['Lantern_Post', 'Spruce_Hero', 'Garden_Urn', 'Christmas_Wreath']:
    r = bpy.data.objects[root]; keep = r.location.copy(); r.location = (0, 0, 0) if root != 'Christmas_Wreath' else (0, 0, 0)
    for o in bpy.data.objects: o.select_set(False)
    r.select_set(True)
    for c in r.children_recursive: c.select_set(True)
    vl.objects.active = r
    bpy.ops.export_scene.gltf(filepath=GROOT + '/' + root + '.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
    r.location = keep; sizes[root] = os.path.getsize(GROOT + '/' + root + '.glb')
cam = bpy.data.objects.get('Preview_Cam')
if cam is None:
    cd = bpy.data.cameras.new('Preview_Cam'); cam = bpy.data.objects.new('Preview_Cam', cd); sc.collection.objects.link(cam)
sc.camera = cam
w = sc.world or bpy.data.worlds.new('World'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.02, 0.03, 0.07, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.6
if 'Key' not in bpy.data.objects:
    ld = bpy.data.lights.new('Key', 'SUN'); ld.energy = 2.5; lo = bpy.data.objects.new('Key', ld); sc.collection.objects.link(lo); lo.rotation_euler = (0.9, 0.2, 0.6)
sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'
sc.render.resolution_x, sc.render.resolution_y = 700, 700
for n, (pos, tgt) in {'lantern': ((0.9, -2.2, 1.6), (0, 0, 1.1)), 'spruce': ((2 + 1.5, -2.2, 0.9), (2, 0, 0.5)), 'urn': ((4 + 0.9, -1.3, 1.1), (4, 0, 0.55)), 'wreath': ((6 + 0.2, -1.4, 1.1), (6, 0, 1))}.items():
    cam.location = pos; cam.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 50
    sc.render.filepath = GROOT + '/preview_' + n + '.png'; bpy.ops.render.render(write_still=True)
result = sizes
