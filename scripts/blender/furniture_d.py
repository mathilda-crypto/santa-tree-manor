# Real furniture, part D (5 Dec): the reclaimed-oak block coffee table, rebuilt so it looks like Mathilda's photo.
# The wood is taken from the photo itself: its top, long front and short side, each flattened out to a straight-on
# picture (tex/oak_top.png 1300x800, oak_front.png 1300x260, oak_side.png 800x260), and laid on one heavy slab
# on a dark recessed plinth. 1.3 x 0.8 m slab, 0.26 m thick, standing 0.08 m off the floor; long side along X, front -Y.
import bpy, bmesh, os
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath='/Users/mathildaklingberg/3D Manor House/furniture/furniture.blend')
exec(open('/Users/mathildaklingberg/3D Manor House/scripts/furn_lib.py').read())
if 'Plank_Table' in bpy.data.objects:
    r = bpy.data.objects['Plank_Table']
    for c in list(r.children_recursive) + [r]: bpy.data.objects.remove(c, do_unlink=True)
DARK = material('Plinth_Dark', (0.035, 0.03, 0.028), rough=0.7)
TOP = material('Reclaimed_Top', (1, 1, 1), rough=0.72, tex='oak_top.png')
FRONT = material('Reclaimed_Front', (1, 1, 1), rough=0.78, tex='oak_front.png')
SIDE = material('Reclaimed_Side', (1, 1, 1), rough=0.78, tex='oak_side.png')
L, D, H, PH = 1.3, 0.8, 0.26, 0.08
x0, x1, y0, y1, z0, z1 = -L / 2, L / 2, -D / 2, D / 2, PH, PH + H
tab = empty('Plank_Table'); tab.location = (10, 0, 0)
me = bpy.data.meshes.new('Oak_Slab'); ob = bpy.data.objects.new('Oak_Slab', me); bpy.context.collection.objects.link(ob); ob.parent = tab
for m in (TOP, FRONT, SIDE, DARK): me.materials.append(m)
bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
def quad(pts, uvs, mi):   # pts counter-clockwise seen from outside, uvs alike
    vs = [bm.verts.new(p) for p in pts]; f = bm.faces.new(vs); f.material_index = mi; f.smooth = False
    for lp, uv in zip(f.loops, uvs): lp[uvl].uv = uv
U = [(0, 0), (1, 0), (1, 1), (0, 1)]   # bottom-left, bottom-right, top-right, top-left of each picture
quad([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], U, 0)                       # top: front edge at the picture's foot
quad([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], U, 1)                       # long front
quad([(x1, y1, z0), (x0, y1, z0), (x0, y1, z1), (x1, y1, z1)], [(0.5, 0), (1.5, 0), (1.5, 1), (0.5, 1)], 1)   # long back (another stretch of grain)
quad([(x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1)], U, 2)                       # short left side
quad([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], [(1, 0), (0, 0), (0, 1), (1, 1)], 2)   # short right side (mirrored)
quad([(x0, y1, z0), (x1, y1, z0), (x1, y0, z0), (x0, y0, z0)], U, 3)                       # underside
bm.to_mesh(me); bm.free()
mod = ob.modifiers.new('Edge', 'BEVEL'); mod.width = 0.006; mod.segments = 2; mod.limit_method = 'ANGLE'; mod.harden_normals = False
for img in ('oak_front.png', 'oak_side.png'):   # the grain repeats on the back
    bpy.data.images[img].colorspace_settings.name = 'sRGB'
FRONT.node_tree.nodes['Image Texture'].extension = 'REPEAT'
box('Plinth', (L * 0.72, D * 0.62, PH + 0.01), (-0.08, 0.02, PH / 2), tab, DARK, bevel=0.004)
bpy.ops.wm.save_mainfile()
out = '/Users/mathildaklingberg/3D Manor House/furniture/'
vl = bpy.context.view_layer
tab.location = (0, 0, 0)
for o in bpy.data.objects: o.select_set(False)
tab.select_set(True)
for c in tab.children_recursive: c.select_set(True)
vl.objects.active = tab
bpy.ops.export_scene.gltf(filepath=out + 'Plank_Table.glb', export_format='GLB', use_selection=True, export_apply=True, export_image_format='WEBP', export_yup=True)
tab.location = (10, 0, 0)
sc = bpy.context.scene; cam = bpy.data.objects.get('Preview_Cam'); sc.camera = cam
cam.location = (10 - 1.2, -1.75, 1.0); cam.rotation_euler = (Vector((10, 0, 0.2)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 50
sc.render.filepath = out + 'preview_plank_table.png'; bpy.ops.render.render(write_still=True)
result = {'size': os.path.getsize(out + 'Plank_Table.glb')}
