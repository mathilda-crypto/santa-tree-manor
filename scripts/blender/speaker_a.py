# The white design speaker in the Christmas salon (8 Dec): a pearl-white orb on a slim brass tripod. Its front is cut open
# to a round recess with a soft grille that dishes gently inwards, held by a gold ring with a thin ring of light behind it;
# in the middle sits a small gold-rimmed dome, the button that turns the music on and off ("Cap"). A gold seam runs round
# the orb, a gold collar joins it to the tripod, and a bass port opens at the back. Origin: on the floor, in the middle;
# the front faces -Y; Z up. Run with: SPEAKER_OUT=/path/ python3 speaker_a.py  (Blender as a Python module, no window)
import bpy, bmesh, math, os
from mathutils import Vector
P = os.environ.get('SPEAKER_OUT', '/tmp/speaker/'); os.makedirs(P, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
tau = 2 * math.pi
def mat(name, col, rough=0.5, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; return m
M = {k: mat('SP_' + k, *v) for k, v in {
    'White': ((0.93, 0.92, 0.89), 0.18), 'Inner': ((0.82, 0.8, 0.76), 0.5), 'Grille': ((0.86, 0.85, 0.81), 0.85), 'Gold': ((0.9, 0.7, 0.3), 0.22, 1.0),
    'Glow': ((1.0, 0.85, 0.55), 0.3), 'Cap': ((0.97, 0.96, 0.93), 0.1), 'Dark': ((0.05, 0.05, 0.05), 0.6)}.items()}
def link(bm, name, m, parent=None, smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(m)
    if parent: o.parent = parent
    return o
def lathe(name, prof, m, seg=64, parent=None, loc=(0, 0, 0), axis='Z', sc=None):
    # a surface of revolution round Z from (radius, height) points; with axis 'Y' it lies along Y, height running backwards
    bm = bmesh.new(); rings = []
    for (r, h) in prof: rings.append([bm.verts.new((r * math.cos(i * tau / seg), r * math.sin(i * tau / seg), h)) for i in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg): j = (i + 1) % seg; bm.faces.new((a[i], a[j], b[j], b[i]))
    if axis == 'Y': bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=__import__('mathutils').Matrix.Rotation(-math.pi / 2, 3, 'X'))   # height then runs towards the back (+Y)
    if sc: bmesh.ops.scale(bm, vec=sc, verts=bm.verts)   # scaled about its own middle, before it is moved into place
    bmesh.ops.translate(bm, verts=bm.verts, vec=loc)
    return link(bm, name, m, parent)
root = bpy.data.objects.new('Salon_Speaker', None); bpy.context.scene.collection.objects.link(root)
R, CZ, OPEN = 0.36, 1.02, 0.255   # orb radius, centre height, radius of the front opening
FY = -math.sqrt(R * R - OPEN * OPEN)   # where the opening is cut
# the shell: a sphere cut open at the front, with a rounded lip curling into the recess
prof = []
a0 = math.asin(OPEN / R)   # angle from the front axis to the lip
for k in range(0, 49):
    a = a0 + (math.pi - a0) * k / 48   # from the lip round to the back pole
    prof.append((R * math.sin(a) if k < 48 else 0.0005, -R * math.cos(a)))
shell = lathe('Shell', [(r, h) for r, h in prof], M['White'], 96, root, (0, 0, CZ), 'Y', sc=(1, 0.94, 1.06))

lip = lathe('Lip', [(OPEN, 0), (OPEN - 0.004, 0.02), (OPEN - 0.012, 0.045), (OPEN - 0.02, 0.06)], M['Inner'], 96, root, (0, FY * 0.94, CZ), 'Y', sc=(1, 1, 1.06))
# the grille, dishing gently inwards, and the back of the recess round it
gr = [(0.0, 0.07), *[(OPEN * 0.94 * k / 10, 0.07 - 0.018 * (k / 10) ** 2) for k in range(1, 11)]]
grille = lathe('Grille', [(r, h) for r, h in reversed(gr)], M['Grille'], 96, root, (0, FY * 0.94, CZ), 'Y', sc=(1, 1, 1.06))
# the gold ring and the ring of light just inside it
ring = lathe('Rim', [(OPEN + 0.006, -0.004), (OPEN + 0.014, 0.004), (OPEN + 0.006, 0.014), (OPEN - 0.006, 0.012), (OPEN - 0.008, 0.002), (OPEN + 0.006, -0.004)], M['Gold'], 96, root, (0, FY * 0.94 + 0.003, CZ), 'Y', sc=(1, 1, 1.06))
glow = lathe('Glow', [(OPEN - 0.012, 0.03), (OPEN - 0.02, 0.032), (OPEN - 0.02, 0.036), (OPEN - 0.012, 0.034), (OPEN - 0.012, 0.03)], M['Glow'], 96, root, (0, FY * 0.94, CZ), 'Y', sc=(1, 1, 1.06))
# the button in the middle: a soft dome in a gold collar
capd = [(0.062, 0.0), (0.06, -0.008), (0.05, -0.02), (0.034, -0.029), (0.016, -0.033), (0.0, -0.034)]
cap = lathe('Cap', capd, M['Cap'], 48, root, (0, FY * 0.94 + 0.068, CZ), 'Y')
lathe('CapRim', [(0.07, 0.006), (0.072, -0.002), (0.066, -0.006), (0.06, -0.002), (0.062, 0.006), (0.07, 0.006)], M['Gold'], 48, root, (0, FY * 0.94 + 0.068, CZ), 'Y')
# the gold seam round the orb, a little below the middle, and the bass port at the back
rs = R * math.sqrt(1 - (0.16 / 1.06 / R) ** 2); seam = lathe('Seam', [(rs - 0.003, -0.004), (rs + 0.002, 0.0), (rs - 0.003, 0.004)], M['Gold'], 96, root, (0, 0, CZ - 0.16), sc=(1, 0.94, 1))
lathe('PortRim', [(0.055, 0), (0.06, 0.006), (0.052, 0.012), (0.045, 0.006), (0.055, 0)], M['Gold'], 48, root, (0, R * 0.94 - 0.012, CZ + 0.04), 'Y')
lathe('Port', [(0.046, 0.0), (0.046, -0.06), (0.0, -0.06)], M['Dark'], 32, root, (0, R * 0.94 - 0.004, CZ + 0.04), 'Y')
# the collar under the orb and the brass tripod with ball feet
lathe('Collar', [(0.0, 0.0), (0.075, 0.0), (0.082, 0.02), (0.06, 0.05), (0.045, 0.07), (0.0, 0.07)], M['Gold'], 48, root, (0, 0, CZ - R * 1.06 - 0.03))
top = Vector((0, 0, CZ - R * 1.06 - 0.02))
for i in range(3):
    a = i * tau / 3 + math.pi / 2; foot = Vector((math.cos(a) * 0.3, math.sin(a) * 0.3, 0.018)); st = top + Vector((math.cos(a) * 0.035, math.sin(a) * 0.035, 0))
    d = foot - st; L = d.length
    leg = lathe('Leg%d' % i, [(0.012, 0.0), (0.0095, L * 0.5), (0.007, L), (0.0, L + 0.001)], M['Gold'], 16, root)
    leg.location = st; leg.rotation_mode = 'QUATERNION'; leg.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=0.018); bmesh.ops.translate(bm, verts=bm.verts, vec=foot)
    link(bm, 'Foot%d' % i, M['Gold'], root)
for o in list(bpy.context.scene.objects): o.select_set(o.type == 'MESH' or o is root)
bpy.ops.export_scene.gltf(filepath=P + 'Salon_Speaker.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
bpy.ops.wm.save_as_mainfile(filepath=P + 'Salon_Speaker.blend')
print('speaker', len(bpy.context.scene.objects), 'objects')
