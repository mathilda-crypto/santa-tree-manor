# The garden in Blender, part B (5 Dec): the kick-sled with a red wool blanket, the round red parasol over a bistro table with
# two chairs and sheepskins, the evergreen garland round the front doors, and the window box with greenery and berries.
# Runs in garden/garden.blend after garden_a.py; shares garden_lib.py. Metres, Z up; fronts towards −Y (= +Z in the browser).
import bpy, bmesh, math, random, os
from mathutils import Vector
exec(open('/Users/mathildaklingberg/3D Manor House/scripts/garden_lib.py').read())
ROOTS = ['Kick_Sled', 'Parasol_Set', 'Door_Garland', 'Window_Box']
for n in ROOTS:
    if n in bpy.data.objects:
        r = bpy.data.objects[n]
        for c in list(r.children_recursive) + [r]: bpy.data.objects.remove(c, do_unlink=True)
R = random.Random(21)
OAK = gmat('Sled_Oak', (0.32, 0.18, 0.09), rough=0.5)
STEEL = gmat('Runner_Steel', (0.5, 0.5, 0.52), rough=0.3, metal=1.0)
WOOL = gmat('Red_Wool', (0.36, 0.012, 0.02), rough=0.95, sheen=0.5)
WOOL_W = gmat('Wool_Stripe', (0.85, 0.82, 0.75), rough=0.95)
CANVAS = gmat('Parasol_Red', (0.4, 0.015, 0.025), rough=0.8)
PAINT_W = gmat('Box_White', (0.85, 0.84, 0.8), rough=0.6)
FLEECE = gmat('Sheepskin', (0.88, 0.85, 0.78), rough=1.0)
BISTRO = gmat('Bistro_Iron', (0.03, 0.03, 0.035), rough=0.5, metal=0.6)
MARBLE = gmat('Table_Marble', (0.86, 0.85, 0.82), rough=0.25)
JAR = gmat('Lantern_Glass', (1.0, 0.72, 0.38), rough=0.2, emit=(1.0, 0.55, 0.15), strength=3.0)

def flat_tube(name, pts, w, t, parent, mat, res=10):
    o = tube(name, pts, w, parent, mat, res=res); o.data.bevel_resolution = 2; return o

# ================================================================= 1. the kick-sled (spark): steel runners, oak seat and handle, a red blanket
sled = empty('Kick_Sled'); sled.location = (0, 6, 0)
M = Mesh()
for sx in (-0.22, 0.22):
    # a flat steel runner, 1.9 m, curling up at the front (−Y)
    pts = [(sx, 0.95, 0.012), (sx, 0.0, 0.012), (sx, -0.8, 0.012), (sx, -0.98, 0.06), (sx, -1.02, 0.16), (sx, -0.97, 0.22)]
    tube('Runner', pts, 0.012, sled, STEEL, res=8)
    # the legs: two front, two rear, from the runner up to the seat
    for (y0, y1) in [(-0.62, -0.58), (-0.08, -0.12)]:
        tube('Leg', [(sx, y0, 0.02), (sx * 0.95, (y0 + y1) / 2, 0.25), (sx * 0.92, y1, 0.48)], 0.018, sled, OAK, res=4)
    # handle uprights rising from the back of the seat
    tube('Upright', [(sx * 0.92, -0.1, 0.48), (sx * 0.9, 0.0, 0.75), (sx * 0.88, 0.1, 1.05)], 0.02, sled, OAK, res=4)
box('Seat', (0.5, 0.56, 0.04), (0, -0.34, 0.5), sled, OAK, bevel=0.01)
box('Seat_Rail', (0.5, 0.04, 0.06), (0, -0.62, 0.47), sled, OAK, bevel=0.008)
box('Back_Slat', (0.46, 0.03, 0.1), (0, -0.05, 0.68), sled, OAK, bevel=0.01)
tube('Handle', [(-0.26, 0.1, 1.05), (-0.13, 0.11, 1.07), (0.13, 0.11, 1.07), (0.26, 0.1, 1.05)], 0.022, sled, OAK, res=6)
# the red wool blanket: over the seat, down over the front and folded over the back slat
def cloth(M, mat, path, width, segs_w=6, wave=0.015):
    V, F = M.get(mat); UV = M.uv(mat); UV.extend([(0, 0)] * (len(V) - len(UV))); base = len(V); n = len(path)
    for i, (y, z, xs) in enumerate(path):
        for k in range(segs_w + 1):
            x = (k / segs_w - 0.5) * width * xs
            V.append((x, y + wave * math.sin(k * 2.1 + i), z + wave * 0.6 * math.sin(k * 1.7 + i * 0.9))); UV.append((k / segs_w, i / (n - 1)))
    for i in range(n - 1):
        for k in range(segs_w):
            a = base + i * (segs_w + 1) + k; F.append((a, a + 1, a + segs_w + 2, a + segs_w + 1))
cloth(M, WOOL, [(-0.7, 0.2, 1.05), (-0.7, 0.34, 1.05), (-0.66, 0.48, 1.04), (-0.6, 0.53, 1.02), (-0.34, 0.535, 1.0), (-0.1, 0.535, 1.0), (-0.06, 0.6, 1.0), (-0.03, 0.75, 1.02), (0.02, 0.76, 1.02), (0.06, 0.66, 1.02), (0.08, 0.55, 1.03)], 0.62)
for z in (0.21, 0.27): cloth(M, WOOL_W, [(-0.712, z, 1.06), (-0.712, z + 0.025, 1.06)], 0.62, wave=0.0)
for k in range(9):      # tassels along the front edge
    x = -0.28 + k * 0.07; tube('Tassel', [(x, -0.71, 0.2), (x + 0.01, -0.715, 0.12)], 0.006, sled, WOOL, res=2)
for k in range(14):     # a light dusting of snow on the blanket
    blob(M, SNOW, ((R.random() - 0.5) * 0.4, -0.5 + R.random() * 0.35, 0.538), 0.015, sc=(1.4, 1.2, 0.3), segs=6, rings=3)
M.build('Sled', sled)

# ================================================================= 2. the parasol over a bistro table with two chairs
ps = empty('Parasol_Set'); ps.location = (4, 6, 0)
M = Mesh()
turn(M, BISTRO, [(0.0001, 0), (0.34, 0), (0.34, 0.04), (0.28, 0.07), (0.06, 0.09), (0.0001, 0.09)], steps=32)           # base
turn(M, BISTRO, [(0.03, 0.08), (0.03, 2.42), (0.0001, 2.42)], steps=10)                                                   # pole
# the canopy: one smooth dome with ONE soft rolled hem all the way round (no points)
RC = 1.45
prof = [(0.0001, 2.8), (0.12, 2.78), (0.4, 2.7), (0.75, 2.56), (1.05, 2.43), (1.3, 2.32), (RC, 2.25)]
hem = [(RC + 0.055 * math.sin(a), 2.25 - 0.055 + 0.055 * math.cos(a)) for a in [i * math.pi / 6 for i in range(1, 12)]]
turn(M, CANVAS, prof + hem + [(RC - 0.06, 2.2)], steps=64)
turn(M, SNOW, [(0.0001, 2.83), (0.12, 2.81), (0.4, 2.725), (0.75, 2.585), (1.05, 2.455), (1.2, 2.39), (1.24, 2.365), (1.2, 2.36)], steps=48)   # a snow shell lying on the canopy
turn(M, BISTRO, [(0.0001, 2.82), (0.03, 2.84), (0.04, 2.9), (0.0001, 2.96)], steps=10)                                   # finial
for k in range(8):      # ribs under the canopy
    a = k * math.pi / 4; tube('Rib', [(0, 0, 2.5), (0.6 * math.cos(a), 0.6 * math.sin(a), 2.6), (1.35 * math.cos(a), 1.35 * math.sin(a), 2.28)], 0.008, ps, BISTRO, res=4)
# the table: a round marble top on an iron pedestal (the pole runs through it)
turn(M, BISTRO, [(0.0001, 0.08), (0.24, 0.08), (0.05, 0.14), (0.04, 0.7), (0.1, 0.72), (0.0001, 0.72)], steps=24)
turn(M, MARBLE, [(0.035, 0.72), (0.42, 0.72), (0.43, 0.735), (0.42, 0.75), (0.035, 0.75)], steps=40)
turn(M, SNOW, [(0.04, 0.751), (0.33, 0.751), (0.3, 0.765), (0.04, 0.762)], steps=24)
# a little candle jar on the table
turn(M, JAR, [(0.0001, 0.75), (0.05, 0.75), (0.055, 0.85), (0.045, 0.88), (0.0001, 0.88)], c=(0.18, -0.1, 0), steps=16)
# two bistro chairs with sheepskins, facing the table
for side in (-1, 1):
    ch = empty('Chair'); ch.parent = ps; ch.location = (side * 0.78, 0.0, 0); ch.rotation_euler = (0, 0, side * math.pi / 2 + (0.15 if side > 0 else -0.1))
    C = Mesh()
    for lx in (-0.2, 0.2):
        for ly in (-0.2, 0.2): tube('Leg', [(lx * 1.15, ly * 1.15, 0.0), (lx, ly, 0.46)], 0.014, ch, BISTRO, res=2)
    turn(C, BISTRO, [(0.0001, 0.45), (0.24, 0.45), (0.25, 0.47), (0.0001, 0.47)], steps=24)
    for lx in (-0.2, 0.2): tube('Back_Post', [(lx, 0.2, 0.46), (lx * 1.05, 0.25, 0.75), (lx * 1.1, 0.29, 0.92)], 0.014, ch, BISTRO, res=3)
    tube('Back_Rail', [(-0.22, 0.29, 0.92), (0, 0.31, 0.94), (0.22, 0.29, 0.92)], 0.016, ch, BISTRO, res=4)
    tube('Back_Rail', [(-0.21, 0.26, 0.74), (0, 0.28, 0.75), (0.21, 0.26, 0.74)], 0.012, ch, BISTRO, res=4)
    # the sheepskin: a shaggy cushion over the seat and up the back
    box('Fleece_Seat', (0.5, 0.5, 0.06), (0, 0.0, 0.5), ch, FLEECE, bevel=0.025, segs=3, subsurf=2)
    box('Fleece_Back', (0.46, 0.06, 0.42), (0, 0.27, 0.74), ch, FLEECE, bevel=0.025, segs=3, subsurf=2, rot=(-0.12, 0, 0))
    for k in range(40):   # shaggy tufts
        x = (R.random() - 0.5) * 0.46; y = (R.random() - 0.5) * 0.46
        blob(C, FLEECE, (x, y, 0.53 + 0.01 * R.random()), 0.022, sc=(1, 1, 0.7), segs=5, rings=3)
    if side > 0:   # a red wool blanket folded over one chair back
        cloth(C, WOOL, [(0.28, 0.6, 1.0), (0.3, 0.9, 1.0), (0.31, 0.95, 1.0), (0.33, 0.9, 1.0), (0.34, 0.55, 1.0)], 0.4)
    C.build('Chair', ch)
M.build('Parasol', ps)

# ================================================================= 3. the evergreen garland round the front doors
# The points are the browser's own curve (facade.js), converted: browser (x, y, z) -> Blender (x, -z, y)
GP = [[-2.35,0.9,0.95],[-2.355,1.041,0.95],[-2.363,1.181,0.95],[-2.373,1.322,0.949],[-2.385,1.462,0.949],[-2.398,1.602,0.949],[-2.411,1.742,0.948],[-2.424,1.882,0.948],[-2.437,2.023,0.948],[-2.448,2.163,0.947],[-2.456,2.303,0.947],[-2.462,2.444,0.947],[-2.464,2.585,0.947],[-2.461,2.725,0.947],[-2.453,2.866,0.948],[-2.437,3.006,0.949],[-2.413,3.144,0.949],[-2.379,3.281,0.951],[-2.341,3.417,0.953],[-2.299,3.551,0.955],[-2.253,3.684,0.957],[-2.202,3.815,0.959],[-2.145,3.944,0.962],[-2.082,4.07,0.965],[-2.013,4.192,0.968],[-1.936,4.31,0.97],[-1.851,4.422,0.973],[-1.755,4.525,0.976],[-1.648,4.616,0.979],[-1.529,4.691,0.981],[-1.4,4.746,0.984],[-1.264,4.782,0.986],[-1.125,4.805,0.989],[-0.985,4.818,0.991],[-0.844,4.823,0.993],[-0.703,4.823,0.995],[-0.563,4.819,0.997],[-0.422,4.813,0.998],[-0.281,4.807,0.999],[-0.141,4.802,1],[0,4.8,1],[0.141,4.802,1],[0.281,4.807,0.999],[0.422,4.813,0.998],[0.563,4.819,0.997],[0.703,4.823,0.995],[0.844,4.823,0.993],[0.985,4.818,0.991],[1.125,4.805,0.989],[1.264,4.782,0.986],[1.4,4.746,0.984],[1.529,4.691,0.981],[1.648,4.616,0.979],[1.755,4.525,0.976],[1.851,4.422,0.973],[1.936,4.31,0.97],[2.013,4.192,0.968],[2.082,4.07,0.965],[2.145,3.944,0.962],[2.202,3.815,0.959],[2.253,3.684,0.957],[2.299,3.551,0.955],[2.341,3.417,0.953],[2.379,3.281,0.951],[2.413,3.144,0.949],[2.437,3.006,0.949],[2.453,2.866,0.948],[2.461,2.725,0.947],[2.464,2.585,0.947],[2.462,2.444,0.947],[2.456,2.303,0.947],[2.448,2.163,0.947],[2.437,2.023,0.948],[2.424,1.882,0.948],[2.411,1.742,0.948],[2.398,1.602,0.949],[2.385,1.462,0.949],[2.373,1.322,0.949],[2.363,1.181,0.95],[2.355,1.041,0.95],[2.35,0.9,0.95]]
gl = empty('Door_Garland'); gl.location = (0, 0, 0)
M = Mesh()
P = [Vector((x, -z, y)) for x, y, z in GP]
FRONT = Vector((0, -1, 0))
for i in range(len(P)):
    p = P[i]; t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
    side = t.cross(FRONT).normalized()
    for k in range(12):
        a = R.random() * 2 * math.pi; rr = 0.04 + 0.12 * R.random()
        q = p + side * (math.cos(a) * rr) + FRONT * (abs(math.sin(a)) * rr * 0.8)
        d = t * (1 if R.random() < 0.5 else -1) + side * ((R.random() - 0.5) * 1.6) + FRONT * (0.3 * R.random())
        strip(M, NEEDLE, q, d, FRONT, 0.22 + 0.1 * R.random(), 0.1, segs=3, droop=lambda u: -0.02 * u * u, ridge=0.35, jit=0.6)
    if i % 3 == 0:
        q = p + FRONT * 0.14 + side * ((R.random() - 0.5) * 0.2)
        for j in range(4): blob(M, BERRY, tuple(q + Vector(((R.random() - 0.5) * 0.06, 0, (R.random() - 0.5) * 0.06))), 0.016, segs=6, rings=4)
    if i % 9 == 4: cone_pt(M, CONE, tuple(p + FRONT * 0.12 + side * 0.08), 0.03, 0.08, segs=8)
    if i % 11 == 6: blob(M, GOLDB, tuple(p + FRONT * 0.15 - side * 0.06), 0.04, segs=10, rings=7)
    if P[i].z > 4.3 and R.random() < 0.6: strip(M, SNOWC, p + Vector((0, -0.05, 0.13)), t + side * 0.3, Vector((0, 0, 1)), 0.18, 0.06, segs=2, ridge=0.5)
M.build('Garland', gl)

# ================================================================= 4. the window box (1.85 m) with greenery, berries, cones and snow
wb = empty('Window_Box'); wb.location = (0, 9, 0)
M = Mesh()
box('Box', (1.85, 0.4, 0.26), (0, 0, 0.13), wb, PAINT_W, bevel=0.012)
box('Box_Rim', (1.9, 0.44, 0.035), (0, 0, 0.26), wb, PAINT_W, bevel=0.008)
box('Box_Panel', (1.7, 0.012, 0.16), (0, -0.205, 0.13), wb, PAINT_W, bevel=0.004)
turn(M, SOIL, [(0.0001, 0.25), (0.2, 0.25), (0.0001, 0.251)], c=(0, 0, 0), steps=4, scale=(4.4, 0.95))
for k in range(150):    # sprigs out of the box, many spilling over the front
    x = (R.random() - 0.5) * 1.7; p = Vector((x, (R.random() - 0.5) * 0.25, 0.26))
    d = Vector(((R.random() - 0.5) * 0.8, -0.4 - R.random() * 0.8, 0.4 + R.random() * 0.8))
    strip(M, NEEDLE, p, d, Vector((0, 0, 1)), 0.24 + 0.16 * R.random(), 0.12, segs=4, droop=lambda u: -0.08 * u * u, ridge=0.35, jit=0.6)
    if R.random() < 0.3: strip(M, SNOWC, p + Vector((0, 0, 0.015)), d, Vector((0, 0, 1)), 0.15, 0.06, segs=3, droop=lambda u: -0.05 * u * u + 0.01, ridge=0.5)
for k in range(8):
    q = Vector(((R.random() - 0.5) * 1.6, -0.12 + R.random() * 0.1, 0.33 + 0.08 * R.random()))
    for j in range(5): blob(M, BERRY, tuple(q + Vector(((R.random() - 0.5) * 0.05, (R.random() - 0.5) * 0.04, (R.random() - 0.5) * 0.04))), 0.016, segs=6, rings=4)
for x in (-0.6, 0.05, 0.7): cone_pt(M, CONE, (x, -0.12, 0.3), 0.032, 0.085, segs=8)
M.build('WindowBox', wb)

bpy.ops.wm.save_mainfile()
vl = bpy.context.view_layer; sizes = {}
for root in ROOTS:
    r = bpy.data.objects[root]; keep = r.location.copy(); r.location = (0, 0, 0)
    for o in bpy.data.objects: o.select_set(False)
    r.select_set(True)
    for c in r.children_recursive: c.select_set(True)
    vl.objects.active = r
    bpy.ops.export_scene.gltf(filepath=GROOT + '/' + root + '.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
    r.location = keep; sizes[root] = os.path.getsize(GROOT + '/' + root + '.glb')
cam = bpy.data.objects['Preview_Cam']; sc.camera = cam
for n, (pos, tgt) in {'sled': ((1.8, 6 - 2.0, 1.2), (0, 6 - 0.2, 0.45)), 'parasol': ((4 + 2.6, 6 - 3.6, 2.0), (4, 6, 1.2)), 'garland': ((0, -8.5, 3.0), (0, 0, 2.9)), 'windowbox': ((0.6, 9 - 2.2, 1.0), (0, 9, 0.25))}.items():
    cam.location = pos; cam.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 50
    sc.render.filepath = GROOT + '/preview_' + n + '.png'; bpy.ops.render.render(write_still=True)
result = sizes
