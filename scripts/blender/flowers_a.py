# Flower arrangements (5 Dec), from Mathilda's six pictures: blush roses and copper beech in a terracotta urn, crimson
# amaryllis in a rough stone block, ice-blue delphiniums in textured glass, Norway spruce in a mossy pot, a white amaryllis
# urn, and plum callas in amber glass. Each vase is a real turned shape whose outline was measured from the picture, with
# the picture wrapped round it; the flowers are the picture itself on three crossed cards standing in the vase.
# Data (profiles, sizes) come from flowers/arrangements.json; pictures from flowers/tex/. Exported as flowers/Flower_Set.glb.
import bpy, bmesh, math, os, json
P = '/Users/mathildaklingberg/3D Manor House/'
D = P + 'flowers/'
bpy.ops.wm.read_homefile(use_empty=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
def picmat(name, img, clip):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(D + 'tex/' + img, check_existing=True)
    nt.links.new(t.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.7
    if clip:
        nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
        try: m.blend_method = 'CLIP'
        except Exception: pass
    return m
def obj(name, verts, faces, uvs, parent, mat):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    lay = me.uv_layers.new(name='UVMap')
    for f in me.polygons:
        for li, vi in zip(f.loop_indices, f.vertices): lay.data[li].uv = uvs[vi]
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent; o.data.materials.append(mat)
    for f in me.polygons: f.use_smooth = True
    return o
roots = []
for A in json.load(open(D + 'arrangements.json')):
    key = A['key']; root = bpy.data.objects.new('Flowers_' + key, None); sc.collection.objects.link(root); roots.append(root)
    # the vase: turned from the measured outline (four flat sides for the stone block), the picture projected from the front
    prof = [tuple(p) for p in A['profile']]; rimR, rimY = prof[-1]
    prof += [(rimR * 0.9, rimY), (rimR * 0.86, rimY - 0.04), (0.0, rimY - 0.04)]   # the lip and the inside
    steps = 4 if A['square'] else 48; rot = math.pi / 4 if A['square'] else 0
    verts, faces, uvs = [], [], []; n = len(prof)
    for s in range(steps + 1):
        a = rot + 2 * math.pi * s / steps; ca, sa = math.cos(a), math.sin(a)
        for r, z in prof:
            rr = r * (math.sqrt(2) if A['square'] else 1)
            x, y = rr * sa, -rr * ca
            verts.append((x, y, z)); uvs.append((0.5 + x / A['vaseW'], min(1, z / A['rimY'])))
    for s in range(steps):
        for i in range(n - 1): a0 = s * n + i; b0 = (s + 1) * n + i; faces.append((a0, b0, b0 + 1, a0 + 1))
    vo = obj('vase', verts, faces, uvs, root, picmat('Vase_' + key, key + '_vase.png', False))
    if A['square']:
        for f in vo.data.polygons: f.use_smooth = False
    # the flowers: three cards crossed at 60 degrees, the picture cut out by its own transparency
    fm = picmat('Flowers_' + key, key + '_flowers.png', True)
    w, h, y0, cx = A['flowersW'], A['flowersH'], A['flowersY'], A['cx']
    for k in range(3):
        a = k * math.pi / 3; ca, sa = math.cos(a), math.sin(a)
        corners = [(-w / 2 - cx, y0), (w / 2 - cx, y0), (w / 2 - cx, y0 + h), (-w / 2 - cx, y0 + h)]
        vs = [(u * ca, u * sa, z) for u, z in corners]
        obj('card', vs, [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], root, fm)
for i, r in enumerate(roots): r.location = (i * 1.2, 0, 0)
bpy.ops.wm.save_as_mainfile(filepath=D + 'flowers.blend')
result = {'made': [r.name for r in roots]}
