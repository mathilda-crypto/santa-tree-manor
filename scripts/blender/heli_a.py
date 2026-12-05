# The helicopter (5 Dec), after Mathilda's picture of the pearl-white helicopter: a rounded cabin with a big glass bubble,
# cream leather seats, a slim tail boom with a fin and tail rotor, a four-blade main rotor on a polished hub and silver
# skids. It is a stand-in until the finished 3D helicopter arrives: the browser looks for the parts named Rotor_Main and
# Rotor_Tail to spin them, so a new model with the same two names drops straight in. Nose towards Blender +Y (the
# walkthrough's forward), skids on the ground at z = 0, metres.
import bpy, bmesh, math, os
from mathutils import Vector
P = '/Users/mathildaklingberg/3D Manor House/'
os.makedirs(P + 'heli', exist_ok=True)
bpy.ops.wm.read_homefile(use_empty=True)
exec(open(P + 'scripts/furn_lib.py').read())
PEARL = material('Heli_Pearl', (0.92, 0.92, 0.93), rough=0.22, clearcoat=0.8)
GLASS = material('Heli_Glass', (0.55, 0.68, 0.8), rough=0.05, transmission=0.0)
CHROME = material('Heli_Chrome', (0.85, 0.86, 0.88), rough=0.15, metal=1.0)
GREY = material('Heli_Grey', (0.25, 0.26, 0.28), rough=0.5, metal=0.4)
LEATHER = material('Heli_Leather', (0.82, 0.78, 0.7), rough=0.6)
DARK = material('Heli_Dark', (0.03, 0.03, 0.035), rough=0.6)
root = empty('Helicopter')
def ell(name, c, s, m, segs=40, rings=22):
    o = sphere(name, 1.0, c, root, m, scale=s, segs=segs, rings=rings); return o
# cabin: an egg, and the glass bubble over the front half
ell('cabin', (0, 0.25, 1.45), (0.95, 2.15, 0.95), PEARL)
ell('canopy', (0, 1.0, 1.62), (0.9, 1.45, 0.82), GLASS)
ell('roof', (0, -0.55, 2.05), (0.62, 1.4, 0.45), PEARL)
box('engine', (0.9, 1.9, 0.55), (0, -1.0, 2.35), root, PEARL, bevel=0.2, segs=4)
for s in (-1, 1): box('grille', (0.02, 0.5, 0.22), (s * 0.45, -1.2, 2.35), root, DARK, bevel=0.02)
# seats seen through the glass
for y in (0.95, -0.15):
    for x in (-0.42, 0.42):
        box('seat', (0.46, 0.45, 0.14), (x, y, 1.0), root, LEATHER, bevel=0.05, segs=3)
        box('back', (0.46, 0.12, 0.62), (x, y - 0.24, 1.36), root, LEATHER, bevel=0.05, segs=3)
box('floor', (1.5, 3.0, 0.06), (0, 0.4, 0.82), root, DARK)
box('panel', (1.3, 0.35, 0.3), (0, 1.75, 1.15), root, DARK, bevel=0.05)
# tail boom, fin, stabiliser
o = bm_obj('boom', lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=0.34, radius2=0.13, depth=4.6, calc_uvs=True), root, PEARL, (0, -4.0, 1.95), (math.radians(-87), 0, 0))
for f in o.data.polygons: f.use_smooth = True
def slab(name, pts, th, m):
    def build(bm):
        top = [bm.verts.new((x, y, z)) for (x, y, z) in pts]; bot = [bm.verts.new((x + th, y, z)) for (x, y, z) in pts]
        bm.faces.new(top); bm.faces.new(bot[::-1])
        for i in range(len(pts)): j = (i + 1) % len(pts); bm.faces.new((top[i], top[j], bot[j], bot[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = bm_obj(name, build, root, m, smooth=False); bv = o.modifiers.new('b', 'BEVEL'); bv.width = 0.02; bv.segments = 2; return o
slab('fin', [(-0.04, -5.7, 2.05), (-0.04, -6.35, 2.05), (-0.04, -6.55, 3.25), (-0.04, -6.2, 3.25)], 0.08, PEARL)
slab('fin_low', [(-0.04, -5.9, 2.0), (-0.04, -6.3, 2.0), (-0.04, -6.35, 1.45), (-0.04, -6.15, 1.45)], 0.08, PEARL)
box('stab', (1.5, 0.42, 0.06), (0, -5.55, 2.05), root, PEARL, bevel=0.02)
# tail rotor (spins about X)
tr = empty('Rotor_Tail'); tr.parent = root; tr.location = (0.2, -6.35, 2.45)
cylinder('hub_t', 0.08, 0.14, (0.05, 0, 0), tr, CHROME, rot=(0, math.pi / 2, 0), segs=16)
for k in range(2):
    a = k * math.pi
    box('tblade', (0.03, 0.12, 0.72), (0.1, 0.36 * math.sin(a), 0.36 * math.cos(a)), tr, GREY, bevel=0.01, rot=(a, 0, 0))
# main rotor mast, hub and four blades (spins about Z)
cylinder('mast', 0.09, 0.5, (0, -0.25, 2.85), root, CHROME, segs=20)
mr = empty('Rotor_Main'); mr.parent = root; mr.location = (0, -0.25, 3.15)
cylinder('hub', 0.32, 0.12, (0, 0, 0), mr, CHROME, segs=28); cylinder('cap', 0.22, 0.14, (0, 0, 0.12), mr, CHROME, segs=28)
for k in range(4):
    a = k * math.pi / 2; d = Vector((math.cos(a), math.sin(a), 0))
    b = box('blade', (5.0, 0.28, 0.035), tuple(d * 2.8), mr, GREY, bevel=0.012, rot=(0, 0.04, a))
    box('tip', (0.18, 0.29, 0.04), tuple(d * 5.35), mr, CHROME, bevel=0.01, rot=(0, 0, a))
    box('arm', (0.6, 0.12, 0.08), tuple(d * 0.45), mr, CHROME, bevel=0.02, rot=(0, 0, a))
# skids: two long tubes with turned-up noses and two cross tubes
for s in (-1, 1):
    tube('skid', [(s * 1.08, -1.7, 0.06), (s * 1.08, 1.4, 0.06), (s * 1.08, 1.85, 0.14), (s * 1.06, 2.0, 0.32)], 0.05, root, CHROME)
for y in (-0.9, 1.0):
    tube('cross', [(-1.08, y, 0.06), (-0.95, y, 0.55), (-0.6, y, 0.9), (0.6, y, 0.9), (0.95, y, 0.55), (1.08, y, 0.06)], 0.045, root, CHROME)
# door line, handle, a little spruce on the side (as in the picture) and lights
for s in (-1, 1):
    box('handle', (0.02, 0.18, 0.03), (s * 0.95, 0.1, 1.45), root, CHROME, bevel=0.01)
    box('logo', (0.01, 0.12, 0.22), (s * 0.66, -1.75, 2.05), root, GREY)
sphere('beacon', 0.06, (0, -1.6, 2.65), root, material('Heli_Red', (0.8, 0.02, 0.02), rough=0.3))
bpy.ops.wm.save_as_mainfile(filepath=P + 'heli/heli.blend')
for o in bpy.data.objects: o.select_set(o == root or root in o.parents if hasattr(o, 'parents') else False)
for o in bpy.data.objects: o.select_set(False)
root.select_set(True)
for c in root.children_recursive: c.select_set(True)
bpy.context.view_layer.objects.active = root
import io, contextlib, logging
logging.disable(logging.CRITICAL)
with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
    bpy.ops.export_scene.gltf(filepath=P + 'heli/Helicopter.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
logging.disable(logging.NOTSET)
# a preview
sc = bpy.context.scene
w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.8, 0.82, 0.86, 1)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (9, 7, 4.2); cam.rotation_euler = (Vector((0, -1.2, 1.6)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 35
L = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); L.data.energy = 3; L.rotation_euler = (0.7, 0.3, 0.8); sc.collection.objects.link(L)
sc.render.resolution_x, sc.render.resolution_y = 1200, 700; sc.render.filepath = P + 'heli/preview_heli.png'; bpy.ops.render.render(write_still=True)
result = {'glb': os.path.getsize(P + 'heli/Helicopter.glb')}
