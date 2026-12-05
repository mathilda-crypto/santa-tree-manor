# Real furniture, part C (5 Dec): the reclaimed-oak block coffee table that replaces the glass sleigh table in the hall,
# after Mathilda's picture: a low, heavy slab made of six weathered oak blocks side by side, on a dark recessed plinth.
# Runs in furniture/furniture.blend; shares furn_lib.py. 1.3 x 0.8 m, 0.34 m high; long side along X, front towards -Y.
import bpy, bmesh, math, random, os
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath='/Users/mathildaklingberg/3D Manor House/furniture/furniture.blend')
exec(open('/Users/mathildaklingberg/3D Manor House/scripts/furn_lib.py').read())
if 'Plank_Table' in bpy.data.objects:
    r = bpy.data.objects['Plank_Table']
    for c in list(r.children_recursive) + [r]: bpy.data.objects.remove(c, do_unlink=True)
R = random.Random(8)
DARK = material('Plinth_Dark', (0.035, 0.03, 0.028), rough=0.7)
def plank_mat(i):
    m = material('Reclaimed_Oak_%d' % i, (1, 1, 1), rough=0.75, tex='reclaimed.png')
    nt = m.node_tree; mp = [n for n in nt.nodes if n.type == 'MAPPING']
    if not mp:   # give each block its own piece of the grain
        t = [n for n in nt.nodes if n.type == 'TEX_IMAGE'][0]; uv = nt.nodes.new('ShaderNodeTexCoord'); mpn = nt.nodes.new('ShaderNodeMapping')
        nt.links.new(uv.outputs['UV'], mpn.inputs['Vector']); nt.links.new(mpn.outputs['Vector'], t.inputs['Vector']); mp = [mpn]
    mp[0].inputs['Location'].default_value = (R.random(), R.random(), 0)
    b = nt.nodes['Principled BSDF']; tint = 0.85 + 0.3 * R.random()
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 1.0
    t = [n for n in nt.nodes if n.type == 'TEX_IMAGE'][0]
    nt.links.new(t.outputs['Color'], mix.inputs[6]); mix.inputs[7].default_value = (tint, tint * (0.97 + 0.05 * R.random()), tint * (0.93 + 0.06 * R.random()), 1)
    nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    return m
tab = empty('Plank_Table'); tab.location = (10, 0, 0)
L, D, H, PH = 1.3, 0.8, 0.26, 0.08
n = 6; bw = L / n
for i in range(n):
    x = -L / 2 + bw * (i + 0.5)
    o = box('Block', (bw - 0.004, D, H), (x, 0, PH + H / 2), tab, plank_mat(i), bevel=0.006, segs=2)
    # world-sized uvs: one picture is 0.25 x 0.5 m of wood, the grain running across the table (along Y)
    me = o.data; uvl = me.uv_layers.active
    for f in me.polygons:
        nrm = f.normal
        for li in f.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co
            if abs(nrm.z) > 0.5: u, w = v.x * (bw - 0.004) / 0.25, v.y * D / 0.5
            elif abs(nrm.x) > 0.5: u, w = v.y * D / 0.25, v.z * H / 0.5
            else: u, w = v.x * (bw - 0.004) / 0.25, v.z * H / 0.5
            uvl.data[li].uv = (u + 0.5, w + 0.5)
box('Plinth', (L * 0.72, D * 0.62, PH + 0.01), (-0.08, 0.02, PH / 2), tab, DARK, bevel=0.004)
bpy.ops.wm.save_mainfile()
out = '/Users/mathildaklingberg/3D Manor House/furniture/'
vl = bpy.context.view_layer
r = tab; r.location = (0, 0, 0)
for o in bpy.data.objects: o.select_set(False)
r.select_set(True)
for c in r.children_recursive: c.select_set(True)
vl.objects.active = r
bpy.ops.export_scene.gltf(filepath=out + 'Plank_Table.glb', export_format='GLB', use_selection=True, export_apply=True, export_image_format='WEBP', export_yup=True)
r.location = (10, 0, 0)
sc = bpy.context.scene; cam = bpy.data.objects.get('Preview_Cam'); sc.camera = cam
cam.location = (10 + 1.4, -1.7, 1.0); cam.rotation_euler = (Vector((10, 0, 0.2)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 50
sc.render.filepath = out + 'preview_plank_table.png'; bpy.ops.render.render(write_still=True)
result = {'size': os.path.getsize(out + 'Plank_Table.glb')}
