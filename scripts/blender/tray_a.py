# The silver tray (5 Dec): an oval polished-silver gallery tray with a pierced rail and two handles, after Mathilda's wish
# for "a silver tray that you collect items from the shelf on". Rendered straight from above with a see-through background
# (tray/silver_tray.png); in the walkthrough it is the tray you carry, with the pieces you have collected lying on it.
import bpy, bmesh, math, os
from mathutils import Vector
P = '/Users/mathildaklingberg/3D Manor House/'
os.makedirs(P + 'tray', exist_ok=True)
bpy.ops.wm.read_homefile(use_empty=True)
exec(open(P + 'scripts/furn_lib.py').read())
SILVER = material('Silver', (0.95, 0.95, 0.97), rough=0.1, metal=1.0)
SILVER_D = material('Silver_Brushed', (0.85, 0.86, 0.88), rough=0.32, metal=1.0)
root = empty('Silver_Tray')
A, Bv = 1.0, 0.42   # half length and half width of the oval (in tray units; scaled at the end)
def oval(t, s=1.0): return (A * s * math.cos(t), Bv * s * math.sin(t))
# the dish: a shallow oval with a raised lip
prof = [(0.0, 0.0), (0.9, 0.0), (0.97, 0.012), (1.0, 0.045), (1.02, 0.06)]
verts, faces, n = [], [], 96
for i in range(n):
    t = 2 * math.pi * i / n
    for r, z in prof: x, y = oval(t, r); verts.append((x, y, z))
m = len(prof)
for i in range(n):
    j = (i + 1) % n
    for k in range(m - 1): faces.append((i * m + k, j * m + k, j * m + k + 1, i * m + k + 1))
verts.append((0, 0, 0)); c = len(verts) - 1
for i in range(n): faces.append((c, ((i + 1) % n) * m, i * m))
dish = mesh_obj('dish', verts, faces, root, SILVER)
for f in dish.data.polygons: f.use_smooth = True
# the gallery: a pierced rail of little uprights with a rounded top rail
for i in range(n // 2):
    t = 2 * math.pi * i / (n // 2); x, y = oval(t, 1.02)
    cylinder('post', 0.008, 0.09, (x, y, 0.105), root, SILVER_D, segs=8)
for zz in (0.06, 0.15):
    pts = [(*oval(2 * math.pi * i / 64, 1.02), zz) for i in range(65)]
    cu = bpy.data.curves.new('rail', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.012 if zz > 0.1 else 0.009; cu.bevel_resolution = 4
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p_, q in zip(sp.points, pts): p_.co = (*q, 1)
    sp.use_cyclic_u = True
    o = bpy.data.objects.new('rail', cu); bpy.context.scene.collection.objects.link(o); o.parent = root; o.data.materials.append(SILVER)
# two handles at the ends
for s in (-1, 1):
    pts = [(s * (A * 1.0 - 0.03), -0.2, 0.13), (s * (A * 1.02 + 0.1), -0.17, 0.18), (s * (A * 1.02 + 0.14), 0, 0.2), (s * (A * 1.02 + 0.1), 0.17, 0.18), (s * (A * 1.0 - 0.03), 0.2, 0.13)]
    tube('handle', pts, 0.018, root, SILVER)
# a little engraved border line on the dish
pts = [(*oval(2 * math.pi * i / 80, 0.82), 0.004) for i in range(81)]
cu = bpy.data.curves.new('line', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.004
sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
for p_, q in zip(sp.points, pts): p_.co = (*q, 1)
o = bpy.data.objects.new('line', cu); bpy.context.scene.collection.objects.link(o); o.parent = root; o.data.materials.append(SILVER_D)
# light and camera: straight down, orthographic, soft studio light for the reflections
sc = bpy.context.scene
w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
# a studio sky for the silver to mirror: dark below, soft bright bands above (like softboxes)
nt = w.node_tree; bg = nt.nodes['Background']
tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
el = ramp.color_ramp.elements; el[0].position = 0.0; el[0].color = (0.05, 0.05, 0.06, 1); el[1].position = 1.0; el[1].color = (1.4, 1.38, 1.34, 1)
for pos, c in ((0.45, (0.12, 0.12, 0.13)), (0.55, (0.9, 0.9, 0.92)), (0.62, (0.25, 0.25, 0.27)), (0.75, (1.2, 1.2, 1.18)), (0.85, (0.35, 0.35, 0.36))):
    e = el.new(pos); e.color = (*c, 1)
nt.links.new(ramp.outputs['Color'], bg.inputs['Color']); bg.inputs[1].default_value = 1.0
for loc, e in (((-1.5, -1.2, 2.5), 300), ((1.8, 1.0, 2.2), 180)):
    L = bpy.data.objects.new('key', bpy.data.lights.new('key', 'AREA')); L.data.energy = e; L.data.size = 2.5; L.location = loc
    L.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(L)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.5; cam.location = (0, -0.55, 3.0); cam.rotation_euler = (math.radians(10), 0, 0)
sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = 1100, 520
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.filepath = P + 'tray/silver_tray.png'; bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=P + 'tray/tray.blend')
result = {'ok': os.path.getsize(P + 'tray/silver_tray.png')}
