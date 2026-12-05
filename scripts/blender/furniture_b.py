# Real furniture, part B (5 Dec): the open walnut chest on the balcony and the Gustavian chairs of the card room.
# Runs in furniture/furniture.blend after furniture_a.py; shares furn_lib.py (helpers and materials).
import bpy, bmesh, math
exec(open('/Users/mathildaklingberg/3D Manor House/scripts/furn_lib.py').read())
for n in ['Walnut_Chest', 'Gustavian_Chair']:
    if n in bpy.data.objects:
        r = bpy.data.objects[n]
        for c in list(r.children_recursive) + [r]: bpy.data.objects.remove(c, do_unlink=True)
CHECK = material('Check_Linen', (1, 1, 1), rough=0.85, tex='check.png', tex_scale=2.5)
PAINT = material('Gustavian_Grey', (0.74, 0.73, 0.69), rough=0.55)
LEATHER = material('Strap_Leather', (0.3, 0.12, 0.05), rough=0.55)
CVEL = material('Chest_Velvet', (0.025, 0.05, 0.16), rough=0.9, sheen=0.6, sheen_tint=(0.4, 0.5, 0.9))

# ================================================================= the open walnut chest (1.2 × 0.46 m), front towards −Y
chest = empty('Walnut_Chest'); chest.location = (6, 0, 0)
L, D, H, B, t = 1.2, 0.46, 0.44, 0.08, 0.03
for sx in (-1, 1):
    for sy in (-1, 1): sphere('Bun_Foot', 0.042, (sx * (L / 2 - 0.06), sy * (D / 2 - 0.05), 0.036), chest, WALNUT, scale=(1, 1, 0.85))
box('Plinth', (L + 0.05, D + 0.05, 0.05), (0, 0, 0.085), chest, WALNUT, bevel=0.012, segs=3)
y0 = B + 0.03; yc = y0 + H / 2
box('Front', (L, t, H), (0, -D / 2 + t / 2, yc), chest, WALNUT, bevel=0.004)
box('Back', (L, t, H), (0, D / 2 - t / 2, yc), chest, WALNUT, bevel=0.004)
for sx in (-1, 1): box('End', (t, D - 2 * t, H), (sx * (L / 2 - t / 2), 0, yc), chest, WALNUT, bevel=0.004)
for sy in (-1, 1): box('Rim', (L + 0.03, t + 0.03, 0.025), (0, sy * (D / 2 - t / 2 + 0.0075), y0 + H - 0.0125), chest, WALNUT, bevel=0.008)   # a frame round the opening
for sx in (-1, 1): box('Rim', (t + 0.03, D - 2 * t, 0.025), (sx * (L / 2 - t / 2 + 0.0075), 0, y0 + H - 0.0125), chest, WALNUT, bevel=0.008)
# raised panels on the front and the ends
pw = (L - 0.16) / 3
for i in range(3):
    x = -L / 2 + 0.08 + pw / 2 + i * pw
    box('Panel', (pw - 0.05, 0.014, H - 0.13), (x, -D / 2 - 0.006, yc - 0.005), chest, WALNUT, bevel=0.007, segs=3)
for sx in (-1, 1): box('End_Panel', (0.014, D - 0.14, H - 0.13), (sx * (L / 2 + 0.006), 0, yc - 0.005), chest, WALNUT, bevel=0.007, segs=3)
# velvet lining
box('Lining_Floor', (L - 2 * t, D - 2 * t, 0.02), (0, 0, y0 + 0.03), chest, CVEL)
for sy in (-1, 1): box('Lining', (L - 2 * t, 0.004, H - 0.04), (0, sy * (D / 2 - t - 0.002), yc + 0.01), chest, CVEL)
for sx in (-1, 1): box('Lining', (0.004, D - 2 * t, H - 0.04), (sx * (L / 2 - t - 0.002), 0, yc + 0.01), chest, CVEL)
# brass: corner mounts, the escutcheon, side handles
for sx in (-1, 1):
    for z in (y0 + 0.035, y0 + H - 0.05):
        box('Corner_Mount', (0.07, 0.008, 0.07), (sx * (L / 2 - 0.03), -D / 2 - 0.006, z), chest, BRASS, bevel=0.003)
    tube('Handle', [(sx * (L / 2 + 0.01), -0.045, y0 + H - 0.1), (sx * (L / 2 + 0.035), 0, y0 + H - 0.15), (sx * (L / 2 + 0.01), 0.045, y0 + H - 0.1)], 0.006, chest, BRASS)
cylinder('Escutcheon', 0.035, 0.006, (0, -D / 2 - 0.016, y0 + H - 0.085), chest, BRASS, rot=(math.pi / 2, 0, 0), segs=24, scale=(1.4, 1, 1))
# the lid, hinged at the back and standing open
hinge = empty('Lid_Hinge'); hinge.parent = chest; hinge.location = (0, D / 2, y0 + H); hinge.rotation_euler = (-1.45, 0, 0)
LD, LT = D + 0.02, 0.045
box('Lid', (L + 0.03, LD, LT), (0, -LD / 2, LT / 2), hinge, WALNUT, bevel=0.012, segs=3)
box('Lid_Panel', (L - 0.14, LD - 0.12, 0.012), (0, -LD / 2, LT + 0.005), hinge, WALNUT, bevel=0.006, segs=3)
box('Lid_Lining', (L - 0.06, LD - 0.06, 0.004), (0, -LD / 2, -0.002), hinge, CVEL)
for x in (-L * 0.32, L * 0.32):
    box('Strap', (0.05, 0.24, 0.006), (x, -0.13, -0.006), hinge, LEATHER, bevel=0.002)
    sphere('Strap_Stud', 0.008, (x, -0.24, -0.01), hinge, BRASS)

# ================================================================= the Gustavian chair (seat 0.46 m), front towards −Y
chair = empty('Gustavian_Chair'); chair.location = (8, 0, 0)
leg = lambda h: [(0.0, 0.0), (0.014, 0.0), (0.016, 0.02), (0.019, h * 0.55), (0.021, h * 0.85), (0.024, h * 0.9), (0.02, h * 0.95), (0.023, h), (0.0, h + 0.002)]
for sx in (-1, 1):
    lathe('Front_Leg', leg(0.43), (sx * 0.2, -0.19, 0), chair, PAINT, steps=16)
    sphere('Rosette', 0.022, (sx * 0.2, -0.205, 0.405), chair, PAINT, scale=(1, 0.5, 1))
    # back posts: one piece from the floor to the top rail, leaning back a little
    tube('Back_Post', [(sx * 0.2, 0.19, 0), (sx * 0.2, 0.2, 0.45), (sx * 0.195, 0.23, 0.75), (sx * 0.19, 0.25, 0.98)], 0.017, chair, PAINT, res=6)
    sphere('Finial', 0.022, (sx * 0.19, 0.25, 1.0), chair, PAINT)
for y in (-0.19, 0.19): box('Seat_Rail', (0.42, 0.025, 0.07), (0, y, 0.395), chair, PAINT, bevel=0.004)
for sx in (-1, 1): box('Seat_Rail', (0.025, 0.36, 0.07), (sx * 0.2, 0, 0.395), chair, PAINT, bevel=0.004)
box('Seat_Board', (0.44, 0.42, 0.02), (0, 0, 0.44), chair, PAINT, bevel=0.005)
box('Seat_Cushion', (0.43, 0.41, 0.055), (0, -0.005, 0.475), chair, CHECK, bevel=0.022, segs=4)
# the back: a curved top rail with a carved ribbon, a lower rail and five spindles
top = [(x, 0.25 + 0.012 * (1 - (x / 0.19) ** 2), 0.95 + 0.015 * (1 - (x / 0.19) ** 2)) for x in [i / 10 * 0.38 - 0.19 for i in range(11)]]
tube('Top_Rail', top, 0.026, chair, PAINT, res=6)
tube('Ribbon_Bow', [(-0.06, 0.24, 0.985), (0, 0.235, 1.01), (0.06, 0.24, 0.985)], 0.009, chair, PAINT)
tube('Low_Rail', [(-0.2, 0.215, 0.6), (0, 0.222, 0.6), (0.2, 0.215, 0.6)], 0.014, chair, PAINT)
for i in range(5):
    x = -0.12 + i * 0.06
    tube('Spindle', [(x, 0.218, 0.6), (x, 0.235, 0.78), (x, 0.252, 0.95)], 0.008, chair, PAINT, res=4)

bpy.ops.wm.save_mainfile()
# export both for the web
out = '/Users/mathildaklingberg/3D Manor House/furniture/'
vl = bpy.context.view_layer; sizes = {}
import os
for root in ['Walnut_Chest', 'Gustavian_Chair']:
    r = bpy.data.objects[root]; keep = r.location.copy(); r.location = (0, 0, 0)
    for o in bpy.data.objects: o.select_set(False)
    r.select_set(True)
    for c in r.children_recursive: c.select_set(True)
    vl.objects.active = r
    bpy.ops.export_scene.gltf(filepath=out + root + '.glb', export_format='GLB', use_selection=True, export_apply=True, export_image_format='WEBP', export_yup=True)
    r.location = keep; sizes[root] = os.path.getsize(out + root + '.glb')
# previews
sc = bpy.context.scene; cam = bpy.data.objects.get('Preview_Cam')
from mathutils import Vector
for n, (pos, tgt) in {'chest': ((6 + 1.3, -1.6, 1.1), (6, 0, 0.35)), 'chair': ((8 + 0.9, -1.2, 0.9), (8, 0, 0.5))}.items():
    cam.location = pos; cam.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 50
    sc.render.filepath = out + 'preview_' + n + '.png'; bpy.ops.render.render(write_still=True)
result = sizes
