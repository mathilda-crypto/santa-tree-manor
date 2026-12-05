# Shared helpers and materials for the garden scripts (garden_b.py and later). From garden_a.py.
# The garden in Blender (5 Dec): the path lantern, the decorated snowy spruce, the stone urn with winter flowers and the
# Christmas wreath, after Mathilda's picture of the snowy manor. Built in garden/garden.blend (metres, Z up, fronts towards −Y)
# and exported one by one as GLB for the web (garden/*.glb), where they replace the simple shapes in the garden.
import bpy, bmesh, math, random, os
from mathutils import Vector
exec(open('/Users/mathildaklingberg/3D Manor House/scripts/furn_lib.py').read())
GROOT = '/Users/mathildaklingberg/3D Manor House/garden'
os.makedirs(GROOT, exist_ok=True)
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

