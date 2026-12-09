# 9 Dec: Mathilda's Snowy Tickle Plant for the garden path. Run with bpy in the cloud (not in her open final.blend):
#   python3 scripts/blender/tickle_plant.py in.glb out.glb
# Removes the touching hand and its coat cuff (in the manor you touch it yourself), thins the snow on the leaves,
# keeps one clip ("Touch from front": the leaflets fold pairwise, the fans drop) and exports with vertex colours.
import bpy, sys
src, out = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
for o in list(bpy.data.objects):
    if o.name.startswith(('Hand with', 'Wool coat')): bpy.data.objects.remove(o, do_unlink=True)
for o in bpy.data.objects:
    if o.type != 'MESH' or (o.data.shape_keys is not None): continue
    n = len(o.data.vertices)
    r = 0.5 if o.name.startswith('Snow on foliage') else 0.3 if o.name.startswith('Snow on rim') else 1   # the snow is thinned (the planter keeps its shape); 9 Dec: the rim's snow to 30 % (compression check)
    if r < 1: m = o.modifiers.new('dec', 'DECIMATE'); m.ratio = r
for a in list(bpy.data.actions):
    print('action', a.name)
keep = [a for a in bpy.data.actions if 'front' in a.name.lower()]
print('keep', [a.name for a in keep])
for a in list(bpy.data.actions):
    if a not in keep: bpy.data.actions.remove(a)
print('verts', sum(len(o.data.vertices) for o in bpy.data.objects if o.type == 'MESH'))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_animation_mode='ACTIONS', export_morph=True, export_morph_normal=False, export_vertex_color='ACTIVE', export_all_vertex_colors=True)
