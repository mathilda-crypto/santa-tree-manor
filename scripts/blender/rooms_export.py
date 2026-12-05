# Export the two room sets from rooms/rooms.blend (run after rooms_a.py, in its own call)
import bpy, os
P = '/Users/mathildaklingberg/3D Manor House/rooms/'
kit = ['Dining_Table', 'Boucle_Chair', 'Woven_Pendant', 'Wood_Stove', 'Kitchen_Base', 'Kitchen_Upper', 'Kitchen_Range', 'Kitchen_Island', 'Counter_Stool', 'Glass_Pendant', 'Greenery_Vase']
sal = ['Linen_Sofa', 'Linen_Sofa_Long', 'Armchair', 'Coffee_Table', 'Coffee_Table_Small', 'Side_Table', 'Table_Lamp', 'Floor_Lamp', 'Marble_Fireplace', 'Bookcase', 'Amaryllis']
out = {}
for name, roots in (('Kitchen_Set', kit), ('Salon_Set', sal)):
    keep = {n: tuple(bpy.data.objects[n].location) for n in roots}
    for o in bpy.data.objects: o.select_set(False)
    for n in roots:
        r = bpy.data.objects[n]; r.location = (0, 0, 0); r.select_set(True)
        for c in r.children_recursive: c.select_set(True)
    bpy.context.view_layer.objects.active = bpy.data.objects[roots[0]]
    bpy.ops.export_scene.gltf(filepath=P + name + '.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
    for n, l in keep.items(): bpy.data.objects[n].location = l
    out[name] = os.path.getsize(P + name + '.glb')
result = out
