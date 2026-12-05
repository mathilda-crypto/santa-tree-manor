# Export doors/Door_Set.glb from doors/doors.blend (run after doors_a.py, in its own call)
import bpy, os, math
P = '/Users/mathildaklingberg/3D Manor House/doors/'
roots = [o for o in bpy.data.objects if o.parent is None]
keep = {o.name: tuple(o.location) for o in roots}
for o in bpy.data.objects: o.select_set(False)
for r in roots:
    r.location = (0, 0, 0); r.select_set(True)
    for c in r.children_recursive: c.select_set(True)
bpy.context.view_layer.objects.active = roots[0]
bpy.ops.export_scene.gltf(filepath=P + 'Door_Set.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
for n, l in keep.items(): bpy.data.objects[n].location = l
# a preview render of three leaves side by side
sc = bpy.context.scene
cam = bpy.data.objects.get('Prev_Cam') or bpy.data.objects.new('Prev_Cam', bpy.data.cameras.new('Prev_Cam'))
if cam.name not in sc.collection.objects: sc.collection.objects.link(cam)
sun = bpy.data.objects.get('Prev_Sun') or bpy.data.objects.new('Prev_Sun', bpy.data.lights.new('Prev_Sun', 'SUN'))
if sun.name not in sc.collection.objects: sc.collection.objects.link(sun)
sun.rotation_euler = (0.9, 0.2, 0.5); sun.data.energy = 3
sc.camera = cam; cam.location = (3.3, -7.5, 1.8); cam.rotation_euler = (1.5, 0, 0); cam.data.lens = 30
sc.render.resolution_x, sc.render.resolution_y = 1400, 800
sc.render.filepath = P + 'preview_doors.png'; bpy.ops.render.render(write_still=True)
result = {'glb': os.path.getsize(P + 'Door_Set.glb')}
