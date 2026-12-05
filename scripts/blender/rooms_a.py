# The kitchen, dining room, Christmas salon and library furniture in Blender (5 Dec). The pieces that were simple boxes and
# cylinders in the browser are modelled here with rounded edges, soft cushions, turned legs and real cabinet doors, then
# exported as two sets (rooms/Kitchen_Set.glb, rooms/Salon_Set.glb). Each piece is one named empty; the browser clones it
# into place and gives it the room's own materials by name (K_* and S_*), so the colours and fabrics stay the same.
# Coordinates are written as in the browser (x, y up, z towards the viewer) through B(), which turns them into Blender's.
import bpy, bmesh, math, random, os
from mathutils import Vector
P = '/Users/mathildaklingberg/3D Manor House/'
os.makedirs(P + 'rooms', exist_ok=True)
F = P + 'rooms/rooms.blend'
if os.path.exists(F): bpy.ops.wm.open_mainfile(filepath=F)
else:
    bpy.ops.wm.read_homefile(use_empty=True); bpy.ops.wm.save_as_mainfile(filepath=F)
exec(open(P + 'scripts/furn_lib.py').read())
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
R = random.Random(5)
B = lambda x, y, z: (x, -z, y)
def mat(name, color, rough=0.6, metal=0.0):
    return bpy.data.materials.get(name) or material(name, color, rough=rough, metal=metal)
K = {k: mat('K_' + k, c, r, m) for k, c, r, m in [
    ('oak', (0.4, 0.2, 0.07), 0.5, 0), ('boucle', (0.8, 0.75, 0.66), 0.95, 0), ('greige', (0.32, 0.29, 0.24), 0.6, 0), ('greigeD', (0.26, 0.23, 0.19), 0.6, 0),
    ('olive', (0.1, 0.1, 0.06), 0.6, 0), ('oliveD', (0.08, 0.08, 0.05), 0.6, 0), ('marble', (0.84, 0.82, 0.78), 0.25, 0), ('brass', (0.78, 0.55, 0.25), 0.3, 1),
    ('steel', (0.55, 0.56, 0.57), 0.3, 1), ('black', (0.02, 0.02, 0.022), 0.5, 0.5), ('slate', (0.05, 0.05, 0.055), 0.8, 0), ('weave', (0.6, 0.38, 0.14), 0.9, 0),
    ('glass', (1, 1, 1), 0.05, 0), ('log', (0.25, 0.13, 0.05), 0.9, 0), ('logEnd', (0.65, 0.45, 0.25), 0.9, 0), ('stoneware', (0.48, 0.42, 0.34), 0.8, 0),
    ('green', (0.03, 0.09, 0.03), 0.7, 0), ('red', (0.26, 0.005, 0.015), 0.4, 0)]}
S = {k: mat('S_' + k, c, r, m) for k, c, r, m in [
    ('cover', (0.8, 0.75, 0.66), 0.9, 0), ('pillowA', (0.3, 0.03, 0.04), 0.9, 0), ('pillowB', (0.15, 0.18, 0.1), 0.9, 0), ('walnut', (0.19, 0.08, 0.03), 0.45, 0),
    ('walnutD', (0.1, 0.05, 0.015), 0.45, 0), ('marble', (0.84, 0.81, 0.76), 0.3, 0), ('brass', (0.78, 0.55, 0.25), 0.3, 1), ('black', (0.01, 0.01, 0.01), 0.5, 0.3),
    ('shade', (0.9, 0.82, 0.66), 0.8, 0), ('pot', (0.48, 0.42, 0.34), 0.8, 0), ('green2', (0.03, 0.09, 0.03), 0.7, 0), ('petal', (0.3, 0.01, 0.02), 0.6, 0),
    ('log', (0.17, 0.1, 0.05), 0.9, 0)]}

def muv(o, s=1.0):   # uvs in metres, projected along each face's main axis, so fabric and stone keep their size
    if o.type != 'MESH': return
    me = o.data; uvl = me.uv_layers.active or me.uv_layers.new(name='UVMap')
    for f in me.polygons:
        n = f.normal
        for li in f.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co + o.location
            if abs(n.z) >= max(abs(n.x), abs(n.y)): uvl.data[li].uv = (v.x / s, v.y / s)
            elif abs(n.x) >= abs(n.y): uvl.data[li].uv = (v.y / s, v.z / s)
            else: uvl.data[li].uv = (v.x / s, v.z / s)
def root(name): return empty(name)
def bx(r, m, w, h, d, x, y, z, bev=0.008, segs=2, ry=0.0, rx=0.0, sub=0):
    return box('b', (w, d, h), B(x, y, z), r, m, bevel=bev, segs=segs, subsurf=sub, rot=(rx, 0, ry))
def cy(r, m, r0, r1, h, x, y, z, segs=32, rx=0.0, rz=0.0):   # r0 top, r1 bottom, as in three.js
    return bm_obj('c', lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=r1, radius2=r0, depth=h, calc_uvs=True), r, m, B(x, y, z), (rx, rz, 0))
def rod(r, m, a, b, rad):   # a straight round rod between two points
    a, b = Vector(B(*a)), Vector(B(*b)); d = b - a
    o = bm_obj('rod', lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=rad, radius2=rad * 0.8, depth=d.length), r, m, tuple((a + b) / 2))
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); return o
def lth(r, m, prof, x, y, z, steps=32, sc=(1, 1)):   # a turned shape, profile [(radius, height)]
    return lathe('l', [(p[0], p[1]) for p in prof], B(x, y, z), r, m, steps) if sc == (1, 1) else _lth(r, m, prof, x, y, z, steps, sc)
def _lth(r, m, prof, x, y, z, steps, sc):
    o = lathe('l', prof, (0, 0, 0), r, m, steps)
    for v in o.data.vertices: v.co.x *= sc[0]; v.co.y *= sc[1]
    o.location = B(x, y, z); return o
def shell(r, m, rad, y0, y1, a0, a1, th, zoff=0.0, zs=1.0, cx=0.0, cz=0.0, n=20):
    # a curved shell (a chair back): angles as in three.js cylinders (x = r sin a, z = r cos a)
    def build(bm):
        rows = []
        for rr in (rad, rad - th):
            ring = []
            for i in range(n + 1):
                a = a0 + (a1 - a0) * i / n
                ring.append([bm.verts.new(B(cx + rr * math.sin(a), y, cz + zoff + zs * rr * math.cos(a))) for y in (y0, y1)])
            rows.append(ring)
        o, i_ = rows
        for k in range(n):
            bm.faces.new((o[k][0], o[k + 1][0], o[k + 1][1], o[k][1])); bm.faces.new((i_[k][1], i_[k + 1][1], i_[k + 1][0], i_[k][0]))
            bm.faces.new((o[k][1], o[k + 1][1], i_[k + 1][1], i_[k][1])); bm.faces.new((i_[k][0], i_[k + 1][0], o[k + 1][0], o[k][0]))
        bm.faces.new((o[0][0], o[0][1], i_[0][1], i_[0][0])); bm.faces.new((i_[n][0], i_[n][1], o[n][1], o[n][0]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = bm_obj('shell', build, r, m)
    bv = ob.modifiers.new('bevel', 'BEVEL'); bv.width = th * 0.45; bv.segments = 3; bv.limit_method = 'ANGLE'
    return ob
def frustum(r, m, bw, bd, tw, td, y0, y1, x, z):   # a tapered box (the range hood)
    def build(bm):
        vs = [bm.verts.new(B(x + sx * w, y, z + sz * d)) for (w, d, y) in ((bw, bd, y0), (tw, td, y1)) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for f in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)): bm.faces.new([vs[i] for i in f])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = bm_obj('hood', build, r, m, smooth=False); bv = o.modifiers.new('bevel', 'BEVEL'); bv.width = 0.01; bv.segments = 2; return o
def shaker(r, body, frame, w, h, x, y, z, t=0.02, fw=0.06, ry=0.0):   # a door: flat panel with a raised frame (front +z)
    bx(r, body, w, h, t, x, y, z, bev=0.003)
    for (ww, hh, dx, dy) in ((w, fw, 0, h / 2 - fw / 2), (w, fw, 0, -h / 2 + fw / 2), (fw, h, -w / 2 + fw / 2, 0), (fw, h, w / 2 - fw / 2, 0)):
        bx(r, frame, ww, hh, 0.012, x + dx, y + dy, z + t / 2 + 0.006, bev=0.003)
def bar(r, m, x0, x1, y, z, out=0.035):   # a bar handle on two little posts (along x)
    rod(r, m, (x0, y, z + out), (x1, y, z + out), 0.008)
    for x in (x0 + 0.02, x1 - 0.02): rod(r, m, (x, y, z), (x, y, z + out), 0.006)

# ======================================================================== KITCHEN AND DINING ROOM
def dining_table():
    r = root('Dining_Table')
    bx(r, K['oak'], 3.1, 0.08, 1.08, 0, 0.76, 0, bev=0.015, segs=3)
    for dx in (-1.15, 1.15):
        bx(r, K['oak'], 0.12, 0.62, 0.62, dx, 0.38, 0, bev=0.01)
        bx(r, K['oak'], 0.16, 0.07, 0.95, dx, 0.035, 0, bev=0.02, segs=3)
        bx(r, K['oak'], 0.16, 0.06, 0.9, dx, 0.69, 0, bev=0.01)
    bx(r, K['oak'], 2.3, 0.09, 0.07, 0, 0.3, 0, bev=0.012)
    return r
def boucle_chair():
    r = root('Boucle_Chair')
    bx(r, K['boucle'], 0.5, 0.11, 0.47, 0, 0.475, 0, bev=0.045, segs=4)
    shell(r, K['boucle'], 0.31, 0.5, 0.95, math.pi * 0.6, math.pi * 1.4, 0.06, zoff=0.06, zs=0.78)
    for sx in (-1, 1):
        for sz in (-1, 1): rod(r, K['oak'], (sx * 0.18, 0.43, sz * 0.16), (sx * 0.23, 0.0, sz * 0.21), 0.019)
    return r
def woven_pendant():
    r = root('Woven_Pendant')
    prof = [(0.34 * math.sin(a) * 1.0, 0.85 * 0.34 * math.cos(a)) for a in [i / 12 * math.pi / 2 for i in range(13)]][::-1]
    lth(r, K['weave'], [(p[0], p[1]) for p in prof], 0, 2.18, 0, steps=36)
    rod(r, K['brass'], (0, 2.47, 0), (0, 3.45, 0), 0.005); cy(r, K['brass'], 0.05, 0.05, 0.03, 0, 3.43, 0, 20)
    cy(r, K['brass'], 0.035, 0.04, 0.06, 0, 2.48, 0, 16)
    return r
def wood_stove():   # the opening faces +z; the fire, its window and the log store's back stay in the browser
    r = root('Wood_Stove')
    bx(r, K['slate'], 1.35, 0.04, 1.35, 0, 0.02, 0, bev=0.008)
    lth(r, K['black'], [(0.0, 0.06), (0.36, 0.06), (0.4, 0.1), (0.4, 1.55), (0.42, 1.57), (0.42, 1.63), (0.3, 1.64), (0.0, 1.64)], 0, 0, 0, steps=48)
    lth(r, K['black'], [(0.085, 0), (0.085, 3.45 - 1.64), (0.11, 3.45 - 1.66), (0.11, 3.45 - 1.62)], 0, 1.64, 0, steps=20)
    for y, h in ((1.27, 0.035), (0.73, 0.035)): bx(r, K['black'], 0.56, h, 0.04, 0, y, 0.405, bev=0.006)
    for x in (-0.26, 0.26): bx(r, K['black'], 0.035, 0.58, 0.04, x, 1.0, 0.405, bev=0.006)
    bx(r, K['steel'], 0.02, 0.22, 0.03, 0.27, 1.0, 0.43, bev=0.006)
    for rr in range(3):
        for k in range(4 - (1 if rr == 2 else 0)):
            x, y = -0.19 + k * 0.125 + (rr % 2) * 0.06, 0.14 + rr * 0.1
            o = cy(r, K['log'], 0.055, 0.055, 0.3, x, y, 0.3, 10); o.rotation_euler = (math.pi / 2, 0, 0)   # lying along the room's z
            o = cy(r, K['logEnd'], 0.05, 0.05, 0.004, x, y, 0.451, 10); o.rotation_euler = (math.pi / 2, 0, 0)
    return r
def kitchen_base():   # one 80 cm base cabinet; origin at the wall, front towards +z
    r = root('Kitchen_Base')
    bx(r, K['greige'], 0.78, 0.8, 0.6, 0, 0.5, 0.32, bev=0.004)
    shaker(r, K['greigeD'], K['greige'], 0.74, 0.74, 0, 0.49, 0.63)
    bar(r, K['brass'], -0.11, 0.11, 0.78, 0.66)
    return r
def kitchen_upper():   # a glass-fronted wall cabinet over lit shelves
    r = root('Kitchen_Upper')
    bx(r, K['greige'], 0.78, 1.3, 0.38, 0, 2.2, 0.19, bev=0.004)
    for dx in (-0.37, 0.0, 0.37): bx(r, K['greige'], 0.05 if dx else 0.035, 1.26, 0.03, dx, 2.2, 0.405, bev=0.004)
    for y in (1.585, 2.815): bx(r, K['greige'], 0.78, 0.06, 0.03, 0, y, 0.405, bev=0.004)
    bx(r, K['glass'], 0.74, 1.18, 0.004, 0, 2.2, 0.402, bev=0)
    for x in (-0.04, 0.04): rod(r, K['brass'], (x, 2.05, 0.425), (x, 2.2, 0.425), 0.006)
    return r
def kitchen_range():   # the range under its brass hood; origin at the wall, centred on the range
    r = root('Kitchen_Range')
    bx(r, K['black'], 1.1, 0.88, 0.62, 0, 0.44, 0.32, bev=0.008)
    bx(r, K['steel'], 1.12, 0.04, 0.66, 0, 0.9, 0.32, bev=0.008)
    shaker(r, K['black'], K['black'], 0.9, 0.44, 0, 0.42, 0.635, fw=0.05)
    rod(r, K['steel'], (-0.4, 0.72, 0.69), (0.4, 0.72, 0.69), 0.012)
    for x in (-0.38, 0.38): rod(r, K['steel'], (x, 0.72, 0.64), (x, 0.72, 0.69), 0.008)
    for i in range(5): o = cy(r, K['brass'], 0.026, 0.026, 0.035, -0.4 + i * 0.2, 0.82, 0.66, 16); o.rotation_euler = (math.pi / 2, 0, 0)
    for dx in (-0.25, 0.25):
        for dz in (-0.13, 0.13): cy(r, K['black'], 0.09, 0.09, 0.02, dx, 0.93, 0.32 + dz, 20)
    frustum(r, K['brass'], 0.58, 0.42, 0.24, 0.17, 1.8, 2.36, 0, 0.32)
    bx(r, K['brass'], 1.2, 0.06, 0.52, 0, 1.79, 0.32, bev=0.012, segs=3)
    bx(r, K['brass'], 0.52, 0.95, 0.36, 0, 2.86, 0.2, bev=0.008)
    for y in (2.4, 3.3): bx(r, K['brass'], 0.56, 0.03, 0.4, 0, y, 0.2, bev=0.006)
    return r
def island():
    r = root('Kitchen_Island')
    bx(r, K['olive'], 2.9, 0.78, 0.93, 0, 0.49, 0, bev=0.006)
    bx(r, K['oliveD'], 2.8, 0.1, 0.85, 0, 0.05, 0, bev=0.004)
    for dx in (-1.08, -0.36, 0.36, 1.08):
        for sz in (-1, 1):
            shaker(r, K['oliveD'], K['olive'], 0.66, 0.66, dx, 0.5, sz * 0.475, ry=0) if sz > 0 else None
            if sz < 0:
                bx(r, K['oliveD'], 0.66, 0.66, 0.02, dx, 0.5, -0.475, bev=0.003)
                for (ww, hh, ddx, ddy) in ((0.66, 0.06, 0, 0.3), (0.66, 0.06, 0, -0.3), (0.06, 0.66, -0.3, 0), (0.06, 0.66, 0.3, 0)): bx(r, K['olive'], ww, hh, 0.012, dx + ddx, 0.5 + ddy, -0.491, bev=0.003)
                bar(r, K['brass'], dx - 0.09, dx + 0.09, 0.78, -0.485, out=-0.035)
            else: bar(r, K['brass'], dx - 0.09, dx + 0.09, 0.78, 0.485)
    bx(r, K['marble'], 3.25, 0.05, 1.3, 0, 0.905, 0.1, bev=0.006)
    return r
def counter_stool():   # the back is away from the island (+z)
    r = root('Counter_Stool')
    lth(r, K['boucle'], [(0.0, 0.0), (0.19, 0.0), (0.215, 0.02), (0.22, 0.06), (0.205, 0.1), (0.0, 0.105)], 0, 0.65, 0, steps=32)
    shell(r, K['boucle'], 0.22, 0.73, 0.98, -math.pi * 0.36, math.pi * 0.36, 0.05)
    for a in (0.7, 2.3, 3.9, 5.5): rod(r, K['brass'], (math.cos(a) * 0.12, 0.66, math.sin(a) * 0.12), (math.cos(a) * 0.18, 0.0, math.sin(a) * 0.18), 0.011)
    pts = [(0.165 * math.cos(t), 0.25, 0.165 * math.sin(t)) for t in [i / 24 * 2 * math.pi for i in range(25)]]
    for i in range(24): rod(r, K['brass'], pts[i], pts[i + 1], 0.008)
    return r
def glass_pendant():
    r = root('Glass_Pendant')
    cy(r, K['brass'], 0.04, 0.04, 0.02, 0, 3.44, 0, 16); rod(r, K['brass'], (0, 2.42, 0), (0, 3.44, 0), 0.004)
    lth(r, K['brass'], [(0.0, 0.0), (0.035, 0.0), (0.035, 0.04), (0.02, 0.06), (0.0, 0.06)], 0, 2.37, 0, steps=16)
    o = sphere('globe', 0.12, B(0, 2.25, 0), r, K['glass'], scale=(1, 1, 1.3), segs=24, rings=14)
    return r
def greenery_vase():
    r = root('Greenery_Vase')
    lth(r, K['stoneware'], [(0.001, 0), (0.09, 0), (0.13, 0.08), (0.14, 0.17), (0.1, 0.26), (0.065, 0.3), (0.07, 0.32), (0.06, 0.32), (0.055, 0.29)], 0, 0, 0, steps=28)
    rr = random.Random(9)
    for i in range(16):
        a = i * 2.4; l = 0.25 + rr.random() * 0.22; tip = (math.cos(a) * (0.12 + l * 0.5), 0.3 + l, math.sin(a) * (0.12 + l * 0.5))
        rod(r, K['green'], (math.cos(a) * 0.03, 0.28, math.sin(a) * 0.03), tip, 0.004)
        for k in range(5):   # little needle sprays along each stem
            t = 0.35 + k * 0.14; p = (math.cos(a) * 0.03 * (1 - t) + tip[0] * t, 0.28 * (1 - t) + tip[1] * t, math.sin(a) * 0.03 * (1 - t) + tip[2] * t)
            for side in (-1, 1):   # a pair of needle sprigs angled out from the stem
                d = Vector(B(*tip)) - Vector(B(math.cos(a) * 0.03, 0.28, math.sin(a) * 0.03)); d.normalize()
                sd = d.cross(Vector((0, 0, 1))); sd = sd.normalized() if sd.length > 1e-4 else Vector((1, 0, 0))
                ax = (d * 0.6 + sd * side * 0.8).normalized(); L = 0.05 * (1.15 - t * 0.5)
                o = sphere('spray', 1.0, tuple(Vector(B(*p)) + ax * L * 0.8), r, K['green'], segs=6, rings=4)
                o.scale = (0.012, 0.012, L); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = ax.to_track_quat('Z', 'Y')
    for i in range(10):
        a = rr.random() * 6.3; d = 0.1 + rr.random() * 0.12
        sphere('berry', 0.018, B(math.cos(a) * d, 0.45 + rr.random() * 0.2, math.sin(a) * d), r, K['red'], segs=8, rings=6)
    return r

# ======================================================================== CHRISTMAS SALON AND LIBRARY
def sofa(name, w):
    r = root(name); d = 0.95
    for sx in (-1, 1):
        for sz in (-1, 1): cy(r, S['walnut'], 0.026, 0.017, 0.12, sx * (w / 2 - 0.1), 0.06, sz * (d / 2 - 0.1), 12)
    bx(r, S['cover'], w, 0.28, d, 0, 0.26, 0, bev=0.04, segs=3)
    bx(r, S['cover'], w, 0.56, 0.22, 0, 0.62, -d / 2 + 0.11, bev=0.07, segs=4)
    for sx in (-1, 1): bx(r, S['cover'], 0.2, 0.34, d, sx * (w / 2 - 0.1), 0.56, 0, bev=0.08, segs=4)
    n = 3 if w > 1.8 else 1; cw = (w - 0.42) / n
    for i in range(n):
        cx = -w / 2 + 0.21 + cw * (i + 0.5)
        bx(r, S['cover'], cw - 0.02, 0.15, d - 0.28, cx, 0.48, 0.08, bev=0.05, segs=4)
        bx(r, S['cover'], cw - 0.04, 0.44, 0.18, cx, 0.77, -d / 2 + 0.3, bev=0.07, segs=4, rx=-0.12)
    for px, m, k in ((-0.8, S['pillowA'], 0), (0.8, S['pillowB'], 1)):
        o = bx(r, m, 0.42, 0.38, 0.12, px, 0.76, -d / 2 + 0.43, bev=0.05, segs=4, rx=-0.25, ry=(0.15 if k else -0.15))
        o.rotation_euler[1] = (-0.08 if k else 0.08)
    return r
def armchair():
    r = root('Armchair')
    for sx in (-1, 1):
        rod(r, S['walnut'], (sx * 0.33, 0.4, 0.23), (sx * 0.34, 0.0, 0.3), 0.022)
        rod(r, S['walnut'], (sx * 0.33, 0.42, -0.22), (sx * 0.34, 0.0, -0.34), 0.022)
        bx(r, S['walnut'], 0.06, 0.04, 0.72, sx * 0.35, 0.6, 0.02, bev=0.015, segs=3)
        rod(r, S['walnut'], (sx * 0.35, 0.4, 0.28), (sx * 0.35, 0.6, 0.3), 0.016)
        rod(r, S['walnut'], (sx * 0.34, 0.4, -0.25), (sx * 0.34, 0.62, -0.3), 0.016)
    bx(r, S['walnut'], 0.66, 0.05, 0.6, 0, 0.36, 0.0, bev=0.01)
    bx(r, S['cover'], 0.62, 0.14, 0.62, 0, 0.44, 0.03, bev=0.05, segs=4)
    bx(r, S['cover'], 0.6, 0.64, 0.14, 0, 0.8, -0.27, bev=0.06, segs=4, rx=-0.22)
    return r
def coffee_table(name, w, d):
    r = root(name)
    o = cy(r, S['walnut'], 0.5, 0.5, 0.045, 0, 0.44, 0, 64)
    for v in o.data.vertices: v.co.x *= w; v.co.y *= d
    bv = o.modifiers.new('bevel', 'BEVEL'); bv.width = 0.012; bv.segments = 3; bv.limit_method = 'ANGLE'
    for sx in (-1, 1):
        for sz in (-1, 1): rod(r, S['walnut'], (sx * w * 0.32, 0.42, sz * d * 0.26), (sx * w * 0.38, 0.0, sz * d * 0.33), 0.022)
    o = cy(r, S['walnutD'], 0.5, 0.5, 0.02, 0, 0.16, 0, 48)   # a lower shelf ring for the legs
    for v in o.data.vertices: v.co.x *= w * 0.72; v.co.y *= d * 0.62
    return r
def side_table():
    r = root('Side_Table')
    lth(r, S['walnut'], [(0.0, 0.0), (0.255, 0.0), (0.262, 0.012), (0.26, 0.03), (0.0, 0.035)], 0, 0.583, 0, steps=40)
    for k in range(3):
        a = k * 2.094; rod(r, S['walnut'], (math.cos(a) * 0.13, 0.59, math.sin(a) * 0.13), (math.cos(a) * 0.19, 0.0, math.sin(a) * 0.19), 0.017)
    return r
def table_lamp():   # the bulb (a light) stays in the browser
    r = root('Table_Lamp')
    lth(r, S['brass'], [(0.0, 0.0), (0.1, 0.0), (0.1, 0.02), (0.07, 0.035), (0.06, 0.04), (0.09, 0.08), (0.11, 0.14), (0.1, 0.2), (0.06, 0.24), (0.025, 0.26), (0.02, 0.27), (0.0, 0.27)], 0, 0, 0, steps=32)
    rod(r, S['brass'], (0, 0.27, 0), (0, 0.42, 0), 0.01)
    lth(r, S['shade'], [(0.2, 0.0), (0.12, 0.22), (0.115, 0.22), (0.195, 0.0)], 0, 0.39, 0, steps=40)
    return r
def floor_lamp():
    r = root('Floor_Lamp')
    lth(r, S['brass'], [(0.0, 0.0), (0.17, 0.0), (0.17, 0.015), (0.15, 0.03), (0.02, 0.04), (0.0, 0.04)], 0, 0, 0, steps=36)
    rod(r, S['brass'], (0, 0.03, 0), (0, 1.47, 0), 0.012)
    pts = [(0.0, 1.47, 0), (0.12, 1.53, 0), (0.28, 1.52, 0), (0.36, 1.46, 0)]
    for i in range(3): rod(r, S['brass'], pts[i], pts[i + 1], 0.01)
    prof = [(0.16 * math.sin(a), 0.16 * math.cos(a)) for a in [i / 10 * math.pi / 2 for i in range(11)]][::-1]
    lth(r, S['shade'], prof, 0.36, 1.3, 0, steps=36)
    return r
def fireplace():   # the marble chimneypiece; the fire, its soot-dark back, the painting and the garland stay in the browser
    r = root('Marble_Fireplace')
    bx(r, S['marble'], 1.95, 0.06, 0.75, 0, 0.03, 0.37, bev=0.01)
    for sx in (-1, 1):
        bx(r, S['marble'], 0.34, 1.12, 0.32, sx * 0.78, 0.62, 0.18, bev=0.008)
        bx(r, S['marble'], 0.22, 1.0, 0.04, sx * 0.78, 0.6, 0.355, bev=0.012, segs=3)
        bx(r, S['marble'], 0.26, 0.06, 0.06, sx * 0.78, 0.09, 0.36, bev=0.01)
        bx(r, S['marble'], 0.26, 0.06, 0.06, sx * 0.78, 1.12, 0.36, bev=0.01)
    bx(r, S['marble'], 1.9, 0.3, 0.32, 0, 1.31, 0.18, bev=0.008)
    bx(r, S['marble'], 2.12, 0.05, 0.46, 0, 1.47, 0.22, bev=0.012, segs=3)
    bx(r, S['marble'], 2.06, 0.03, 0.42, 0, 1.44, 0.21, bev=0.01)
    bx(r, S['marble'], 0.6, 0.12, 0.03, 0, 1.31, 0.35, bev=0.012, segs=3)   # a carved tablet in the frieze
    for i in range(4):
        o = cy(r, S['log'], 0.05, 0.05, 0.6, (i - 1.5) * 0.12, 0.13 + (i % 2) * 0.06, 0.2, 10); o.rotation_euler = (0, math.pi / 2, (i - 1.5) * 0.25)
    for i in range(-4, 5): rod(r, S['black'], (i * 0.12, 0.06, 0.48), (i * 0.12, 0.38, 0.48), 0.008)
    rod(r, S['black'], (-0.52, 0.38, 0.48), (0.52, 0.38, 0.48), 0.012); rod(r, S['black'], (-0.52, 0.08, 0.48), (0.52, 0.08, 0.48), 0.01)
    for x in (-0.48, 0.48): sphere('finial', 0.022, B(x, 0.4, 0.48), r, S['brass'], segs=10, rings=8)
    return r
def bookcase():   # 3.9 m long, 2.95 m tall; origin at the back, front towards +z; the book rows stay in the browser
    r = root('Bookcase'); w, H, D = 3.9, 2.95, 0.45
    bx(r, S['walnut'], w, H, 0.04, 0, H / 2, 0.02, bev=0.003)
    for sx in (-1, -1 / 3, 1 / 3, 1): bx(r, S['walnut'], 0.05, H, D, sx * (w / 2 - 0.025), H / 2, D / 2, bev=0.006)
    bx(r, S['walnutD'], w + 0.1, 0.1, D + 0.06, 0, H + 0.05, D / 2 + 0.02, bev=0.015, segs=3)
    bx(r, S['walnutD'], w + 0.06, 0.04, D + 0.04, 0, H - 0.01, D / 2 + 0.01, bev=0.008)
    bx(r, S['walnutD'], w, 0.12, D + 0.03, 0, 0.06, D / 2, bev=0.008)
    for k in range(6):
        x = -w / 2 + w / 6 * (k + 0.5)
        shaker(r, S['walnut'], S['walnutD'], w / 6 - 0.02, 0.68, x, 0.47, D - 0.01, fw=0.05)
        sphere('knob', 0.014, B(x + (0.25 if k % 2 == 0 else -0.25), 0.62, D + 0.03), r, S['brass'], segs=10, rings=8)
    for rr in range(5):
        bx(r, S['walnut'], w - 0.06, 0.03, D, 0, 0.85 + rr * 0.42, D / 2, bev=0.004)
    return r
def amaryllis():
    r = root('Amaryllis')
    lth(r, S['pot'], [(0.0, 0.0), (0.07, 0.0), (0.09, 0.14), (0.095, 0.15), (0.085, 0.15), (0.08, 0.13), (0.0, 0.13)], 0, 0, 0, steps=24)
    for i in range(3):
        a = i * 2.1; top = (math.cos(a) * 0.04, 0.56 + (i % 2) * 0.05, math.sin(a) * 0.04)
        rod(r, S['green2'], (math.cos(a) * 0.015, 0.13, math.sin(a) * 0.015), top, 0.007)
        for k in range(4):
            b = k * math.pi / 2 + a + 0.4
            c = Vector(top) + Vector((math.cos(b) * 0.04, 0.02, math.sin(b) * 0.04)); tip = Vector(top) + Vector((math.cos(b) * 0.11, 0.07, math.sin(b) * 0.11))
            o = bm_obj('petal', lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=1, calc_uvs=True), r, S['petal'])
            d = Vector(B(*tip)) - Vector(B(*top)); o.location = tuple((Vector(B(*top)) + Vector(B(*tip))) / 2); o.scale = (0.035, 0.012, d.length / 2)
            o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    for k in range(2):   # two strap leaves
        a = k * 3.1 + 0.6; rod(r, S['green2'], (0, 0.13, 0), (math.cos(a) * 0.12, 0.42, math.sin(a) * 0.12), 0.012)
    return r

kit = [dining_table(), boucle_chair(), woven_pendant(), wood_stove(), kitchen_base(), kitchen_upper(), kitchen_range(), island(), counter_stool(), glass_pendant(), greenery_vase()]
sal = [sofa('Linen_Sofa', 2.5), sofa('Linen_Sofa_Long', 2.6), armchair(), coffee_table('Coffee_Table', 1.7, 0.95), coffee_table('Coffee_Table_Small', 1.5, 0.75), side_table(), table_lamp(), floor_lamp(), fireplace(), bookcase(), amaryllis()]
for rt in kit + sal:
    for c in rt.children_recursive: muv(c)
# lay the pieces out in rows for viewing in Blender, then export each set at the origin
for i, rt in enumerate(kit): rt.location = (i * 3.5, 0, 0)
for i, rt in enumerate(sal): rt.location = (i * 3.5, 6, 0)
bpy.ops.wm.save_mainfile()
result = {'kitchen': len(kit), 'salon': len(sal), 'objects': len(bpy.data.objects)}
