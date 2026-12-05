# Real furniture for the hall (5 Dec): the sapphire velvet sofa, the Santa sleigh glass table and the blue velvet prayer book,
# after Mathilda's three 3D viewers and her picture of the book. Built in its own file (furniture/furniture.blend), metres, Z up.
# Materials are physically based (velvet with sheen, glass with transmission, brass and gold metal, walnut) so they keep
# working in the browser after export to glTF.
import bpy, bmesh, math, os
from mathutils import Vector

ROOT = '/Users/mathildaklingberg/3D Manor House/furniture'
TEX = ROOT + '/tex/'
bpy.ops.wm.read_homefile(use_empty=True)
bpy.ops.wm.save_as_mainfile(filepath=ROOT + '/furniture.blend')
sc = bpy.context.scene

# ---------------------------------------------------------------- materials
def image(name):
    p = TEX + name
    return bpy.data.images.load(p, check_existing=True)

def material(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, sheen=0.0, sheen_tint=(1, 1, 1), sheen_rough=0.4,
             tex=None, tex_scale=1.0, transmission=0.0, ior=1.45, clearcoat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = sheen
    b.inputs['Sheen Roughness'].default_value = sheen_rough
    b.inputs['Sheen Tint'].default_value = (*sheen_tint, 1)
    b.inputs['Transmission Weight'].default_value = transmission
    b.inputs['IOR'].default_value = ior
    b.inputs['Coat Weight'].default_value = clearcoat
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = image(tex)
        if tex_scale != 1.0:
            uv = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
            mp.inputs['Scale'].default_value = (tex_scale, tex_scale, 1)
            nt.links.new(uv.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t.inputs['Vector'])
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m

VELVET = material('Sapphire_Velvet', (0.03, 0.09, 0.26), rough=0.9, sheen=0.55, sheen_tint=(0.35, 0.5, 0.9), sheen_rough=0.45, tex='velvet_sofa.png', tex_scale=3)
BUTTON = material('Velvet_Button', (0.02, 0.06, 0.17), rough=0.6, sheen=0.6, sheen_tint=(0.5, 0.65, 1))
WALNUT = material('Carved_Walnut', (0.25, 0.12, 0.06), rough=0.35, tex='walnut.png', tex_scale=2, clearcoat=0.4)
BRASS = material('Brass_Studs', (0.78, 0.55, 0.25), rough=0.28, metal=1.0)
GOLD = material('Sleigh_Gold', (0.86, 0.62, 0.31), rough=0.24, metal=1.0)
GOLD_PALE = material('Sleigh_Gold_Pale', (0.93, 0.8, 0.58), rough=0.3, metal=1.0)
GLASS = material('Table_Glass', (0.88, 0.97, 0.95), rough=0.02, transmission=1.0, ior=1.5)
PINE = material('Pine_Sprig', (0.06, 0.16, 0.08), rough=0.7)
BOOK_VELVET = material('Book_Velvet', (0.55, 0.55, 0.6), rough=0.85, sheen=0.5, sheen_tint=(0.45, 0.55, 1.0), sheen_rough=0.3, tex='velvet_book.png', tex_scale=1)
BOOK_COVER = material('Book_Cover', (0.75, 0.75, 0.8), rough=0.85, sheen=0.5, sheen_tint=(0.45, 0.55, 1.0), sheen_rough=0.3, tex='cover.png')
GILT = material('Gilt_Edges', (1, 1, 1), rough=0.3, metal=1.0, tex='gilt.png')
RIBBON = material('Satin_Ribbon', (1, 1, 1), rough=0.3, sheen=0.4, tex='ribbon.png')

def link(o, parent, mat=None):
    for c in o.users_collection: c.objects.unlink(o)
    sc.collection.objects.link(o)
    o.parent = parent
    if mat: o.data.materials.clear(); o.data.materials.append(mat)
    return o

def empty(name):
    e = bpy.data.objects.new(name, None); sc.collection.objects.link(e); return e

def mesh_obj(name, verts, faces, parent, mat):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent
    o.data.materials.append(mat); return o

# meshes are built with bmesh (no operators: they need a window context)
def bm_obj(name, build, parent, mat, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=True):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new(); build(bm)
    for v in bm.verts: v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent
    o.location = loc; o.rotation_euler = rot; o.data.materials.append(mat)
    if smooth:
        for f in me.polygons: f.use_smooth = True
    return o

def box(name, size, loc, parent, mat, bevel=0.0, segs=3, subsurf=0, rot=(0, 0, 0)):
    o = bm_obj(name, lambda bm: bmesh.ops.create_cube(bm, size=1, calc_uvs=True), parent, mat, loc, rot, size)
    if bevel: m = o.modifiers.new('bevel', 'BEVEL'); m.width = bevel; m.segments = segs; m.limit_method = 'NONE'; m.harden_normals = False
    if subsurf: s = o.modifiers.new('sub', 'SUBSURF'); s.levels = subsurf; s.render_levels = subsurf
    return o

def sphere(name, r, loc, parent, mat, scale=(1, 1, 1), segs=16, rings=10):
    return bm_obj(name, lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=r, calc_uvs=True), parent, mat, loc, (0, 0, 0), scale)

def cylinder(name, r, depth, loc, parent, mat, rot=(0, 0, 0), segs=32, scale=(1, 1, 1)):
    return bm_obj(name, lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=r, radius2=r, depth=depth, calc_uvs=True), parent, mat, loc, rot, scale)

def plane(name, w, l, loc, parent, mat):
    def b(bm):
        vs = [bm.verts.new((x * w / 2, y * l / 2, 0)) for x, y in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
        f = bm.faces.new(vs); uv = bm.loops.layers.uv.active
        for lp, c in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]): lp[uv].uv = c
    return bm_obj(name, b, parent, mat, loc, smooth=False)

def tube(name, pts, radius, parent, mat, res=12, taper=None):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = radius; cu.bevel_resolution = 4; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    sp.order_u = min(4, len(pts)); sp.use_endpoint_u = True; sp.resolution_u = res
    o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); o.parent = parent
    o.data.materials.append(mat); return o

def studs(name, pts, r, parent):
    bm = bmesh.new()
    for p in pts:
        m = bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=r)
        bmesh.ops.translate(bm, verts=m['verts'], vec=Vector(p))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent; o.data.materials.append(BRASS)
    for f in o.data.polygons: f.use_smooth = True
    return o

def lathe(name, profile, loc, parent, mat, steps=28):
    # profile: list of (radius, z); turned around Z
    verts = []; faces = []; n = len(profile)
    for s in range(steps):
        a = 2 * math.pi * s / steps
        for r, z in profile: verts.append((loc[0] + r * math.cos(a), loc[1] + r * math.sin(a), loc[2] + z))
    for s in range(steps):
        s2 = (s + 1) % steps
        for i in range(n - 1): faces.append((s * n + i, s2 * n + i, s2 * n + i + 1, s * n + i + 1))
    o = mesh_obj(name, verts, faces, parent, mat)
    for f in o.data.polygons: f.use_smooth = True
    return o

# ================================================================= the sofa (1.9 m wide, front towards +Y)
sofa = empty('Sofa')
box('Sofa_Base', (1.72, 0.70, 0.16), (0, 0.0, 0.30), sofa, VELVET, bevel=0.035)
box('Sofa_Seat', (1.58, 0.64, 0.13), (0, 0.03, 0.43), sofa, VELVET, bevel=0.055, segs=5)
# the tufted camel back: a sheet shaped to the crest, pressed in at the buttons, then given thickness
crest = lambda x: 0.40 + 0.17 * math.exp(-x * x * 8) + 0.045 * math.exp(-((abs(x) - 0.6) / 0.16) ** 2) - 0.05 * (abs(x) / 0.84) ** 8
rows = [0.22, 0.45, 0.68]
buttons = []
for j, f in enumerate(rows):
    nb = 7 if j % 2 else 8
    for i in range(nb): buttons.append(((-0.735 + i * 0.21 + (0.105 if j % 2 else 0)), f))
NX, NV = 110, 44
verts = []; faces = []
def backpt(x, v):
    h = crest(x); z = 0.47 + v * h; y = -0.27 - v * 0.09
    d = 0.0
    for bx, bv in buttons:
        dx = x - bx; dz = (v - bv) * h
        d += 0.032 * math.exp(-(dx * dx / 0.0011 + dz * dz / 0.0016))
        # soft diamond pleats between the buttons
    puff = 0.012 * math.sin(math.pi * v) * (1 - (abs(x) / 0.84) ** 6)
    return (x, y - d + puff, z)
for i in range(NX + 1):
    x = -0.84 + 1.68 * i / NX
    for k in range(NV + 1): verts.append(backpt(x, k / NV))
for i in range(NX):
    for k in range(NV):
        a = i * (NV + 1) + k; faces.append((a, a + NV + 1, a + NV + 2, a + 1))
back = mesh_obj('Sofa_Back', verts, faces, sofa, VELVET)
for f in back.data.polygons: f.use_smooth = True
so = back.modifiers.new('thick', 'SOLIDIFY'); so.thickness = 0.13; so.offset = 1.0; so.use_even_offset = True
ss = back.modifiers.new('sub', 'SUBSURF'); ss.levels = 1; ss.render_levels = 1
for bx, bv in buttons:
    p = backpt(bx, bv); sphere('Btn', 0.011, (p[0], p[1] + 0.006, p[2]), sofa, BUTTON, scale=(1, 0.55, 1), segs=10, rings=6)
# carved walnut frame along the crest, the scrolled cartouche at the top, and the back's side posts
top = [(x, -0.27 - 0.09 - 0.065, 0.47 + crest(x) + 0.012) for x in [i / 20 * 1.72 - 0.86 for i in range(21)]]
tube('Crest_Rail', top, 0.024, sofa, WALNUT, res=6)
tube('Crest_Bead', [(x, y + 0.035, z - 0.012) for x, y, z in top], 0.008, sofa, WALNUT, res=6)
studs('Crest_Studs', [(x, y + 0.05, z - 0.03) for x, y, z in [(i / 90 * 1.66 - 0.83, top[0][1], 0.47 + crest(i / 90 * 1.66 - 0.83) + 0.012) for i in range(91)]], 0.0055, sofa)
for s in (-1, 1):
    for k in range(4):
        d = k * 0.03
        pts = [(s * (0.02 + d), -0.385, 1.06 - d * 0.4), (s * (0.07 + d), -0.385, 1.11 - d * 0.5), (s * (0.15 + d * 0.6), -0.38, 1.08 - d * 0.6), (s * (0.19 + d * 0.3), -0.375, 1.02 - d * 0.5)]
        tube('Crest_Scroll', pts, 0.011 - k * 0.0012, sofa, WALNUT, res=8)
sphere('Crest_Finial', 0.03, (0, -0.385, 1.12), sofa, WALNUT, scale=(0.8, 0.8, 1.3))
# rolled arms with carved scroll faces and brass nails
for s in (-1, 1):
    x = s * 0.86
    box('Arm_Panel', (0.16, 0.66, 0.28), (x, 0.0, 0.42), sofa, VELVET, bevel=0.05, segs=4)
    arm = cylinder('Arm_Roll', 0.12, 0.72, (x + s * 0.02, -0.01, 0.6), sofa, VELVET, rot=(math.pi / 2, 0, 0), segs=40)
    bv = arm.modifiers.new('bevel', 'BEVEL'); bv.width = 0.05; bv.segments = 6; bv.limit_method = 'ANGLE'
    face = lathe('Arm_Scroll', [(0, 0.012), (0.06, 0.02), (0.1, 0.012), (0.12, 0.0)], (0, 0, 0), sofa, VELVET, steps=40)
    face.rotation_euler = (-math.pi / 2, 0, 0); face.location = (x + s * 0.02, 0.355, 0.6)
    studs('Arm_Studs', [(x + s * 0.02 + (0.115 - 0.085 * a / 11) * math.cos(a * s), 0.372, 0.6 + (0.115 - 0.085 * a / 11) * math.sin(a * s)) for a in [i / 36 * 11 for i in range(37)]], 0.0055, sofa)
    sphere('Arm_Button', 0.016, (x + s * 0.02, 0.375, 0.6), sofa, BUTTON, scale=(1, 0.5, 1))
# the serpentine apron rail with brass nails, and turned walnut legs on brass cups
apron = [(i / 24 * 1.8 - 0.9, 0.365, 0.235 - 0.03 * math.exp(-((i / 24 * 1.8 - 0.9) ** 2) * 10) + 0.02 * ((i / 24 * 1.8 - 0.9) / 0.9) ** 8) for i in range(25)]
tube('Apron_Rail', apron, 0.03, sofa, WALNUT, res=6)
tube('Apron_Bead', [(x, y + 0.02, z - 0.03) for x, y, z in apron], 0.009, sofa, WALNUT, res=6)
studs('Apron_Studs', [(i / 70 * 1.7 - 0.85, 0.385, 0.27 - 0.03 * math.exp(-((i / 70 * 1.7 - 0.85) ** 2) * 10) + 0.02 * ((i / 70 * 1.7 - 0.85) / 0.9) ** 8) for i in range(71)], 0.0055, sofa)
box('Back_Rail', (1.76, 0.05, 0.07), (0, -0.33, 0.24), sofa, WALNUT, bevel=0.015)
leg = [(0.0, 0.0), (0.022, 0.0), (0.024, 0.02), (0.02, 0.03), (0.026, 0.06), (0.034, 0.09), (0.03, 0.12), (0.022, 0.14), (0.03, 0.16), (0.042, 0.19), (0.044, 0.215), (0.0, 0.222)]
for sx in (-0.8, 0.8):
    for sy in (-0.29, 0.29):
        lathe('Leg', leg, (sx, sy, 0.0), sofa, WALNUT)
        lathe('Leg_Cup', [(0, 0), (0.026, 0), (0.026, 0.02), (0, 0.021)], (sx, sy, -0.0), sofa, BRASS, steps=20)
# ================================================================= the Santa sleigh glass table (1.15 × 0.6 m, 0.45 m high)
table = empty('Sleigh_Table'); table.location = (2.4, 0, 0)
k = 0.4
for z in (-0.2, 0.2):
    run = [(-1.39, -.10), (-1.50, -.22), (-1.40, -.43), (-.9, -.51), (.70, -.51), (1.37, -.43), (1.57, -.16), (1.50, .01), (1.35, .04), (1.28, -.055)]
    tube('Runner', [(x * k, z, (y + 0.51) * k + 0.012) for x, y in run], 0.014, table, BRASS, res=10)
    tube('Runner_Trim', [(x * k, z + (0.016 if z > 0 else -0.016), (y + 0.545) * k + 0.012) for x, y in run], 0.005, table, GOLD_PALE, res=10)
    tube('Strut', [(-1.28 * k, z, 0.08 * k), (-1.08 * k, z, 0.35 * k), (-.92 * k, z, .59 * k), (-.74 * k, z, .52 * k)], 0.022, table, GOLD)
    tube('Strut', [(.35 * k, z, .03 * k), (.81 * k, z, .15 * k), (1.11 * k, z, .35 * k), (1.18 * k, z, .46 * k)], 0.019, table, GOLD)
sphere('Sleigh_Body', 1, (-0.25 * k, 0, 0.16 * k), table, GOLD, scale=(0.85 * k, 0.36 * k, 0.08 * k), segs=40, rings=20)
sphere('Sleigh_Seat', 1, (-0.78 * k, 0, 0.43 * k), table, GOLD, scale=(0.17 * k, 0.45 * k, 0.37 * k), segs=24, rings=14)
# Santa at the reins: coat, head, hat, beard, arms
sphere('Santa_Coat', 1, (-0.45 * k, 0, 0.52 * k), table, GOLD, scale=(0.3 * k, 0.29 * k, 0.33 * k), segs=28, rings=16)
sphere('Santa_Head', 1, (-0.5 * k, 0, 0.8 * k), table, GOLD_PALE, scale=(0.11 * k, 0.12 * k, 0.12 * k))
bm_obj('Santa_Hat', lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=0.15 * k, radius2=0.01, depth=0.3 * k), table, GOLD, (-0.55 * k, 0, 0.98 * k), (0, -0.5, 0))
sphere('Santa_Pompom', 0.025 * k * 2, (-0.67 * k, 0, 1.08 * k), table, GOLD_PALE)
sphere('Santa_Beard', 1, (-0.41 * k, 0, 0.7 * k), table, GOLD_PALE, scale=(0.09 * k, 0.1 * k, 0.13 * k))
for s in (-1, 1):
    tube('Santa_Arm', [(-0.58 * k, s * 0.2 * k, 0.62 * k), (-0.43 * k, s * 0.29 * k, 0.48 * k), (-0.2 * k, s * 0.27 * k, 0.47 * k)], 0.07 * k, table, GOLD)
    tube('Reins', [(-0.18 * k, s * 0.27 * k, 0.47 * k), (0.4 * k, s * 0.2 * k, 0.3 * k), (1.2 * k, s * 0.15 * k, 0.35 * k)], 0.006, table, GOLD_PALE)
# four brass posts with little discs under the glass, and the glass top with its green edge
for sx in (-1.12 * k, 1.12 * k):
    for sy in (-0.16, 0.16):
        tube('Post', [(sx, sy, 0.0), (sx, sy, 0.2), (sx, sy, 0.425)], 0.014, table, BRASS)
        lathe('Post_Cap', [(0, 0), (0.03, 0), (0.032, 0.006), (0, 0.008)], (sx, sy, 0.418), table, BRASS, steps=20)
box('Glass_Top', (1.18, 0.62, 0.016), (0, 0, 0.434), table, GLASS, bevel=0.005, segs=2)
# pine sprigs on the sleigh
for x, y, s in [(-0.73, 0.2, 1), (-0.4, -0.2, -1), (0.72, 0.19, 1)]:
    st = (x * k, y, 0.03); en = ((x + 0.31 * s) * k, y + 0.03 * s, 0.07)
    tube('Sprig', [st, en], 0.003, table, BRASS)
    for i in range(1, 12):
        t = i / 12; p = [st[j] + (en[j] - st[j]) * t for j in range(3)]
        for side in (-1, 1):
            tube('Needle', [tuple(p), (p[0] + 0.025 * s, p[1] + side * (0.04 - i * 0.002), p[2] + 0.01)], 0.0022, table, PINE)
# ================================================================= the blue velvet prayer book (15 × 23 cm, 4 cm thick)
book = empty('Prayer_Book'); book.location = (4.3, 0, 0)
W, L, T = 0.155, 0.235, 0.042
box('Book_Back', (W, L, 0.006), (0, 0, 0.003), book, BOOK_VELVET, bevel=0.0025)
box('Book_Pages', (W - 0.008, L - 0.008, T - 0.012), (0.003, 0, T / 2), book, GILT, bevel=0.001, segs=2)
box('Book_Front', (W, L, 0.006), (0, 0, T - 0.003), book, BOOK_VELVET, bevel=0.0025)
# the title face on top of the front cover
plane('Book_Title', W - 0.004, L - 0.004, (0, 0, T + 0.0003), book, BOOK_COVER)
# the rounded spine
cylinder('Book_Spine', T / 2, L, (-W / 2 + 0.004, 0, T / 2), book, BOOK_VELVET, rot=(math.pi / 2, 0, 0), segs=24, scale=(0.45, 1, 1))
# the ribbon marker coming out at the bottom, curling over the table: a strip with "Whispers" on it
pts = [(-0.03, -L / 2 + 0.01, T * 0.55), (-0.035, -L / 2 - 0.02, 0.012), (-0.045, -L / 2 - 0.05, 0.002), (-0.03, -L / 2 - 0.09, 0.0015), (0.0, -L / 2 - 0.12, 0.002)]
verts = []; faces = []; uvs = []
N = 24; w = 0.009
def bez(t):
    n = len(pts) - 1; q = [list(p) for p in pts]
    for r in range(1, n + 1):
        for i in range(n - r + 1): q[i] = [q[i][j] * (1 - t) + q[i + 1][j] * t for j in range(3)]
    return q[0]
for i in range(N + 1):
    p = bez(i / N); verts += [(p[0] - w, p[1], p[2]), (p[0] + w, p[1], p[2])]
for i in range(N): faces.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
rb = mesh_obj('Book_Ribbon', verts, faces, book, RIBBON)
uvl = rb.data.uv_layers.new()
for poly in rb.data.polygons:
    for li in poly.loop_indices:
        vi = rb.data.loops[li].vertex_index; uvl.data[li].uv = (vi % 2, 1 - (vi // 2) / N)
sol = rb.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.0008
# a soft floor and light just for checking the look
bpy.ops.wm.save_mainfile()
result = {'objects': len(bpy.data.objects)}
