# The last rooms (5 Dec), after Mathilda's three pictures:
#  * the gym & spa in the west side house: a walnut curved treadmill, an exercise bike, a walnut water rower, a dumbbell rack
#    on slatted walnut with light strips, a climbing wall with green mats, a blue aerial-yoga hammock and a leather punching
#    bag hanging from the ceiling, a yoga mat with cork blocks, a bench; behind a brass-framed glass wall the spa: a raised
#    marble pool with lit steps, two white loungers, a cedar sauna with a glass door and a towel shelf.
#  * the stable in the east side house: three stalls of dark oak with black iron bars and brass knobs and name plates,
#    a chestnut mare with her foal and a dapple-grey horse looking out over his door, lanterns, a halter on a hook, a tartan
#    blanket, hay bales, a wicker basket with a little spruce, rough oak ceiling beams.
#  * the travel room upstairs: a great black and gold globe on a white marble pedestal, and a long lit glass case of white
#    and gold scale models: a private jet, a sports car, a helicopter, a motorbike, a racing bike and a rocket.
# Each piece has its origin on the floor (hanging things: at the ceiling); things face -Y unless said.
import bpy, math, os, random
from mathutils import Vector
P = '/Users/mathildaklingberg/3D Manor House/'
os.makedirs(P + 'final', exist_ok=True)
bpy.ops.wm.read_homefile(use_empty=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
exec(open(P + 'scripts/final_lib.py').read())
R = random.Random(5)
M = {k: mat('FN_' + k, *v) for k, v in {
    'Walnut': ((0.22, 0.1, 0.045), 0.35), 'Black': ((0.03, 0.03, 0.03), 0.5), 'Steel': ((0.55, 0.55, 0.55), 0.3, 1.0), 'Brass': ((0.86, 0.66, 0.32), 0.25, 1.0),
    'Leather': ((0.28, 0.13, 0.06), 0.45), 'Glass': ((0.9, 0.95, 0.95), 0.03, 0.0, 0.25), 'Water': ((0.35, 0.75, 0.78), 0.03, 0.0, 0.7),
    'Ply': ((0.78, 0.6, 0.38), 0.7), 'HoldBlue': ((0.2, 0.32, 0.42), 0.6), 'HoldGrey': ((0.4, 0.42, 0.42), 0.6), 'HoldGreen': ((0.25, 0.32, 0.2), 0.6),
    'MatGreen': ((0.2, 0.28, 0.22), 0.8), 'Sling': ((0.18, 0.27, 0.38), 0.85, 0.0, 1.0, 0.5), 'Cork': ((0.72, 0.52, 0.32), 0.9),
    'Cream': ((0.92, 0.88, 0.8), 0.6), 'Marble': ((0.88, 0.84, 0.78), 0.18), 'Glow': ((1.0, 0.85, 0.6), 0.5), 'Cedar': ((0.55, 0.3, 0.14), 0.6),
    'Towel': ((0.96, 0.95, 0.92), 0.95), 'Cushion': ((0.95, 0.93, 0.88), 0.8), 'Leaf': ((0.12, 0.26, 0.1), 0.7),
    'Oak': ((0.23, 0.13, 0.07), 0.6), 'Iron': ((0.04, 0.04, 0.04), 0.45, 0.6), 'Hay': ((0.78, 0.64, 0.32), 0.95), 'Wicker': ((0.55, 0.38, 0.18), 0.9),
    'Plaid': ((1, 1, 1), 0.9, 0.0, 1.0, 0.0, P + 'final/tartan.png'), 'Chestnut': ((0.33, 0.12, 0.045), 0.55, 0.0, 1.0, 0.3),
    'ChestnutDark': ((0.16, 0.06, 0.025), 0.6), 'Foal': ((0.45, 0.2, 0.08), 0.6, 0.0, 1.0, 0.4), 'Grey': ((0.7, 0.7, 0.68), 0.6, 0.0, 1.0, 0.3),
    'GreyDark': ((0.42, 0.42, 0.42), 0.6), 'WhiteHair': ((0.92, 0.9, 0.86), 0.7), 'Hoof': ((0.07, 0.06, 0.05), 0.4), 'Eye': ((0.02, 0.015, 0.01), 0.1),
    'White': ((0.95, 0.94, 0.9), 0.3), 'Gold': ((0.9, 0.7, 0.35), 0.25, 1.0), 'Rubber': ((0.04, 0.04, 0.04), 0.7), 'Red': ((0.55, 0.05, 0.05), 0.4),
    'Earth': ((1, 1, 1), 0.15, 0.2, 1.0, 0.0, P + 'final/globe_gold.png'), 'Flame': ((1.0, 0.8, 0.45), 0.5)}.items()}

# ======================================================================== GYM
tm = root('GY_Treadmill')   # 2.0 long along X, front (console) at +X
for s in (-1, 1):
    tube('Rail', [(-0.95, s * 0.4, 0.12), (-0.98, s * 0.4, 0.3), (-0.6, s * 0.4, 0.33), (0.6, s * 0.4, 0.3), (0.9, s * 0.4, 0.2), (0.98, s * 0.4, 0.08)], 0.045, M['Walnut'], tm, 10)
    tube('Post', [(0.85, s * 0.38, 0.22), (0.72, s * 0.38, 0.75), (0.6, s * 0.38, 1.05), (0.4, s * 0.38, 1.12)], 0.035, M['Walnut'], tm, 10)
box('Belt', (1.7, 0.6, 0.06), (0.0, 0, 0.27), M['Rubber'], tm, bevel=0.02)
box('Deck', (1.85, 0.7, 0.12), (0.0, 0, 0.16), M['Black'], tm, bevel=0.03)
tube('Bar', [(0.6, -0.38, 1.05), (0.6, 0.38, 1.05)], 0.025, M['Walnut'], tm, 8)
box('Screen', (0.04, 0.42, 0.28), (0.62, 0, 1.28), M['Black'], tm, rot=(0, math.radians(-18), 0), bevel=0.01)
bk = root('GY_Bike')        # along X, rider faces +X
lathe('Fly', [(0.0, -0.04), (0.26, -0.04), (0.28, -0.02), (0.28, 0.02), (0.26, 0.04), (0.0, 0.04)], (0.22, 0, 0.36), M['Walnut'], bk, 32, rot=(math.pi / 2, 0, 0))
lathe('Hub', [(0.0, -0.06), (0.06, -0.06), (0.06, 0.06), (0.0, 0.06)], (0.22, 0, 0.36), M['Black'], bk, 16, rot=(math.pi / 2, 0, 0))
for p in ([(-0.45, 0, 0.04), (0.5, 0, 0.04)], [(-0.45, -0.25, 0.04), (-0.45, 0.25, 0.04)], [(0.5, -0.25, 0.04), (0.5, 0.25, 0.04)], [(-0.4, 0, 0.04), (-0.15, 0, 0.55), (-0.2, 0, 0.82)], [(0.45, 0, 0.04), (0.38, 0, 0.6), (0.3, 0, 1.02)], [(-0.15, 0, 0.55), (0.3, 0, 0.6)]):
    tube('Frame', p, 0.032, M['Black'], bk, 8)
box('Saddle', (0.26, 0.16, 0.06), (-0.22, 0, 0.86), M['Leather'], bk, bevel=0.025)
tube('Handle', [(0.24, -0.22, 1.05), (0.3, 0, 1.02), (0.24, 0.22, 1.05)], 0.018, M['Leather'], bk, 8)
for s in (-1, 1): box('Pedal', (0.1, 0.04, 0.02), (0.22, s * 0.12, 0.3 + s * 0.08), M['Black'], bk, bevel=0.005)
ro = root('GY_Rower')       # 2.3 along X, the water tank at +X
box('Beam', (2.1, 0.14, 0.06), (0, 0, 0.32), M['Walnut'], ro, bevel=0.01)
for x in (-1.05, 0.75):
    box('Foot', (0.08, 0.6, 0.08), (x, 0, 0.05), M['Walnut'], ro, bevel=0.01)
    box('Leg', (0.08, 0.1, 0.3), (x, 0, 0.18), M['Walnut'], ro, bevel=0.01)
for s in (-1, 1): box('Side', (0.06, 0.04, 0.6), (0.75, s * 0.25, 0.55), M['Walnut'], ro, rot=(0, math.radians(-20), 0), bevel=0.005)
lathe('Tank', [(0.0, -0.13), (0.3, -0.13), (0.3, 0.13), (0.0, 0.13)], (0.9, 0, 0.42), M['Glass'], ro, 32, rot=(math.pi / 2, 0, 0))
lathe('TankWater', [(0.0, -0.12), (0.28, -0.12), (0.28, 0.12), (0.0, 0.12)], (0.9, 0, 0.38), M['Water'], ro, 24, rot=(math.pi / 2, 0, 0))
box('Seat', (0.3, 0.28, 0.08), (-0.4, 0, 0.42), M['Black'], ro, bevel=0.02)
for s in (-1, 1): box('Footrest', (0.2, 0.12, 0.04), (0.48, s * 0.12, 0.42), M['Black'], ro, rot=(0, math.radians(-40), 0), bevel=0.005)
tube('Grip', [(0.62, -0.18, 0.6), (0.62, 0.18, 0.6)], 0.02, M['Black'], ro, 8)
ra = root('GY_Rack')        # a slatted walnut wall 1.4 wide x 3.6 high with two light strips, the dumbbell rack and two balls, front -Y
for i in range(14): box('Slat', (0.07, 0.05, 3.6), (-0.65 + i * 0.1, 0.03, 1.8), M['Walnut'], ra, bevel=0.005)
box('SlatBack', (1.4, 0.02, 3.6), (0, 0.07, 1.8), M['Black'], ra, bevel=0)
for x in (-0.6, 0.6): box('Strip', (0.04, 0.03, 1.3), (x, -0.02, 2.4), M['Glow'], ra, bevel=0)
box('Shelf', (1.0, 0.3, 0.04), (0, -0.15, 2.3), M['Walnut'], ra, bevel=0.005)
for x in (-0.22, 0.12): blob('Ball', (x, -0.15, 2.47), (0.15, 0.15, 0.15), M['Leather'], ra, 16)
for z in (0.35, 0.75, 1.15):
    for s in (-1, 1): box('RackSide', (0.04, 0.32, 0.04), (s * 0.48, -0.18, z), M['Black'], ra, bevel=0)
    box('RackBar', (1.0, 0.04, 0.04), (0, -0.3, z), M['Black'], ra, bevel=0)
    for k in range(6):
        x = -0.4 + k * 0.16
        tube('DB', [(x, -0.06, z + 0.06), (x, -0.32, z + 0.06)], 0.015, M['Steel'], ra, 6)
        for yy in (-0.08, -0.3): lathe('DBEnd', [(0.0, -0.025), (0.05 + 0.005 * (z > 1), -0.025), (0.05 + 0.005 * (z > 1), 0.025), (0.0, 0.025)], (x, yy, z + 0.06), M['Black'], ra, 14, rot=(math.pi / 2, 0, 0))
for x in (-0.6, 0.6): box('RackLeg', (0.04, 0.04, 1.2), (x * 0.8, -0.32, 0.6), M['Black'], ra, bevel=0)
cl = root('GY_Climb')       # a plywood climbing wall 3.2 wide x 3.9 high, holds, green mats in front, front -Y
box('Board', (3.2, 0.06, 3.9), (0, 0, 1.95), M['Ply'], cl, bevel=0.01)
hm = [M['HoldBlue'], M['HoldGrey'], M['HoldGreen']]
for i in range(46):
    x, z = R.uniform(-1.45, 1.45), R.uniform(0.4, 3.7); s = R.uniform(0.04, 0.11)
    blob('Hold%d' % i, (x, -0.04, z), (s, s * 0.5, s * R.uniform(0.6, 1.0)), hm[i % 3], cl, 8, rot=(0, R.uniform(0, 3), 0))
for k in range(3): box('MatG', (1.05, 1.1, 0.22), (-1.06 + k * 1.06, -0.62, 0.11), M['MatGreen'], cl, bevel=0.04)
ha = root('GY_Hammock')     # hangs from the ceiling: two brass chains to a blue sling, its bottom 3.0 below the ceiling
for s in (-1, 1):
    tube('Chain', [(s * 0.45, 0, 0), (s * 0.45, 0, -0.9)], 0.012, M['Brass'], ha, 6)
U = [(s * 0.45 * math.cos(a), 0, -0.9 - 2.1 * math.sin(a)) for s, a in [(-1, 0.0)] for _ in [0]]
pts = [(0.45 * math.cos(a), 0, -0.9 - 2.0 * math.sin(a)) for a in [i * math.pi / 16 for i in range(17)]]
tube('Sling', pts, 0.11, M['Sling'], ha, 12)
for k in (-1, 1): tube('Sling2', [(p[0] * 0.92, k * 0.08, p[2] + 0.04) for p in pts], 0.07, M['Sling'], ha, 10)
bg = root('GY_Bag')         # hangs from the ceiling: a brass chain and a leather punching bag
tube('Chain', [(0, 0, 0), (0, 0, -1.6)], 0.012, M['Brass'], bg, 6)
for s in (-1, 1): tube('Strap', [(0, 0, -1.6), (s * 0.15, 0, -1.85)], 0.01, M['Brass'], bg, 6)
lathe('Bag', [(0.0, -1.85), (0.16, -1.86), (0.2, -1.95), (0.21, -2.4), (0.2, -2.85), (0.15, -2.92), (0.0, -2.93)], (0, 0, 0), M['Leather'], bg, 24)
for z in (-2.0, -2.8): lathe('Seam', [(0.212, z - 0.01), (0.215, z), (0.212, z + 0.01)], (0, 0, 0), M['Black'], bg, 24)
ym = root('GY_Mat')
box('Mat', (0.65, 1.85, 0.008), (0, 0, 0.004), M['MatGreen'], ym, bevel=0.002)
for k in range(2): box('Block', (0.23, 0.15, 0.1), (0.25, -0.75 + k * 0.03, 0.05 + k * 0.1), M['Cork'], ym, rot=(0, 0, k * 0.4), bevel=0.01)
be = root('GY_Bench')       # 1.6 along X
box('Seat', (1.6, 0.45, 0.14), (0, 0, 0.44), M['Cushion'], be, bevel=0.04, segs=3, soft=True)
for sx in (-1, 1):
    for sy in (-1, 1): box('Leg', (0.05, 0.05, 0.38), (sx * 0.72, sy * 0.17, 0.19), M['Walnut'], be, bevel=0.005)
box('Throw', (0.4, 0.47, 0.03), (0.45, 0, 0.53), M['Plaid'], be, bevel=0.01)
pl = root('GY_Plant')
lathe('Pot', [(0.0, 0), (0.16, 0), (0.2, 0.32), (0.0, 0.32)], (0, 0, 0), M['Brass'], pl, 20)
tube('Stem', [(0, 0, 0.3), (0.02, 0, 0.8), (0, 0, 1.1)], 0.02, M['Walnut'], pl, 6)
for i in range(26):
    a = R.uniform(0, tau); h = R.uniform(0.75, 1.35); r = R.uniform(0.08, 0.3) * (1.4 - h / 1.35)
    blob('Leaf%d' % i, (r * math.cos(a), r * math.sin(a), h), (0.08, 0.06, 0.05), M['Leaf'], pl, 6)

# ======================================================================== SPA
po = root('SP_Pool')        # a raised marble pool 2.6 (X) x 3.4 (Y), 0.55 high, steps and light along its front (-Y)
box('RimN', (2.6, 0.25, 0.55), (0, 1.575, 0.275), M['Marble'], po, bevel=0.01)
box('RimS', (2.6, 0.25, 0.55), (0, -1.575, 0.275), M['Marble'], po, bevel=0.01)
for s in (-1, 1): box('RimEW', (0.25, 3.4, 0.55), (s * 1.175, 0, 0.275), M['Marble'], po, bevel=0.01)
box('Water', (2.1, 2.9, 0.02), (0, 0, 0.45), M['Water'], po, bevel=0)
box('Floor', (2.1, 2.9, 0.02), (0, 0, 0.05), M['Marble'], po, bevel=0)
for k in range(2):
    box('Step%d' % k, (1.6, 0.36, 0.18 * (k + 1)), (0, -1.88 - 0.36 * (1 - k), 0.09 * (k + 1)), M['Marble'], po, bevel=0.008)
    box('StepLight%d' % k, (1.55, 0.02, 0.02), (0, -1.88 - 0.36 * (1 - k) - 0.17, 0.18 * (k + 1) - 0.03), M['Glow'], po, bevel=0)
lo = root('SP_Lounger')     # 1.9 along X, head at +X
box('Base', (1.9, 0.72, 0.2), (0, 0, 0.12), M['Walnut'], lo, bevel=0.02)
box('Cushion', (1.3, 0.68, 0.14), (-0.3, 0, 0.29), M['Cushion'], lo, bevel=0.05, segs=3, soft=True)
box('Back', (0.62, 0.68, 0.14), (0.62, 0, 0.5), M['Cushion'], lo, rot=(0, math.radians(-38), 0), bevel=0.05, segs=3, soft=True)
lathe('Roll', [(0.0, -0.3), (0.07, -0.3), (0.07, 0.3), (0.0, 0.3)], (0.88, 0, 0.75), M['Towel'], lo, 14, rot=(math.pi / 2, 0, 0))
sa = root('SP_Sauna')       # a cedar cabin 1.8 (X) x 2.2 (Y) x 2.4, glass door in its front (-Y)
for s in (-1, 1): box('SideW', (0.08, 2.2, 2.4), (s * 0.86, 0, 1.2), M['Cedar'], sa, bevel=0.01)
box('BackW', (1.8, 0.08, 2.4), (0, 1.06, 1.2), M['Cedar'], sa, bevel=0.01)
box('Roof', (1.8, 2.2, 0.08), (0, 0, 2.36), M['Cedar'], sa, bevel=0.01)
for i in range(10): box('Plank%d' % i, (1.64, 0.02, 0.04), (0, 1.0, 0.25 + i * 0.22), M['Walnut'], sa, bevel=0)
box('Front', (0.9, 0.08, 2.4), (-0.45, -1.06, 1.2), M['Cedar'], sa, bevel=0.01)
box('GlassDoor', (0.82, 0.02, 2.2), (0.41, -1.06, 1.12), M['Glass'], sa, bevel=0)
tube('Handle', [(0.1, -1.1, 0.95), (0.1, -1.1, 1.35)], 0.015, M['Brass'], sa, 6)
box('Bench1', (1.64, 0.5, 0.06), (0, 0.7, 0.45), M['Cedar'], sa, bevel=0.01)
box('Bench2', (1.64, 0.5, 0.06), (0, 0.3, 0.9), M['Cedar'], sa, bevel=0.01)
box('Strip', (1.6, 0.02, 0.02), (0, 0.95, 0.42), M['Glow'], sa, bevel=0); box('Strip2', (1.6, 0.02, 0.02), (0, 0.55, 0.87), M['Glow'], sa, bevel=0)
lathe('Bucket', [(0.0, 0), (0.12, 0), (0.14, 0.18), (0.0, 0.18)], (-0.5, 0.3, 0.93), M['Walnut'], sa, 16)
tw = root('SP_Towels')      # a walnut shelf 1.0 wide, rolled towels, a robe on a hook, front -Y
box('Case', (1.0, 0.4, 2.1), (0, 0, 1.05), M['Walnut'], tw, bevel=0.01)
box('Inner', (0.92, 0.36, 1.98), (0, -0.03, 1.05), M['Black'], tw, bevel=0)
for k, z in enumerate((0.4, 0.85, 1.3, 1.75)):
    box('Board%d' % k, (0.92, 0.36, 0.03), (0, -0.03, z), M['Walnut'], tw, bevel=0)
    box('Light%d' % k, (0.85, 0.02, 0.01), (0, -0.18, z + 0.4), M['Glow'], tw, bevel=0)
    for j in range(3):
        for i in range(2): lathe('Towel', [(0.0, -0.12), (0.055, -0.12), (0.055, 0.12), (0.0, 0.12)], (-0.28 + j * 0.28, -0.05, z + 0.07 + i * 0.11), M['Towel'], tw, 12, rot=(math.pi / 2, 0, 0))
tube('Hook', [(0.65, -0.05, 1.7), (0.65, -0.15, 1.7)], 0.012, M['Brass'], tw, 6)
box('Robe', (0.42, 0.14, 1.05), (0.65, -0.12, 1.15), M['Towel'], tw, bevel=0.06, segs=3, soft=True)
gw = root('SP_Glass')       # a glass wall along Y, 4.8 long x 3.7 high, brass frame every 1.2 m
box('Pane', (0.02, 4.8, 3.7), (0, 0, 1.85), M['Glass'], gw, bevel=0)
for k in range(5): box('Mullion', (0.05, 0.04, 3.7), (0, -2.4 + k * 1.2, 1.85), M['Brass'], gw, bevel=0)
for z in (0.02, 3.68): box('Rail', (0.06, 4.8, 0.04), (0, 0, z), M['Brass'], gw, bevel=0)
cn = root('SP_Candle')
lathe('Glass', [(0.0, 0), (0.06, 0), (0.065, 0.14), (0.0, 0.14)], (0, 0, 0), M['Glass'], cn, 16)
lathe('Wax', [(0.0, 0.005), (0.04, 0.005), (0.04, 0.07), (0.0, 0.07)], (0, 0, 0), M['White'], cn, 12)
blob('Flame', (0, 0, 0.085), (0.008, 0.008, 0.018), M['Flame'], cn, 8)

# ======================================================================== STABLE
def stall(name, open_top):   # 3.0 wide (X) x 3.0 deep (Y); the front (corridor side) at -Y; one side partition at +X
    st = root(name)
    # front: oak boards up to 1.35, iron bars to 2.4 (the door's top open on the 'open' stall), posts, rails
    for x0, x1, gate in [(-1.5, -0.55, False), (-0.55, 0.65, True), (0.65, 1.5, False)]:
        w = x1 - x0; cx = (x0 + x1) / 2
        for i in range(int(w / 0.15)): box('Board', (0.14, 0.06, 1.3), (x0 + 0.08 + i * 0.15, -1.5, 0.67), M['Oak'], st, bevel=0.006)
        box('Cap', (w, 0.1, 0.06), (cx, -1.5, 1.35), M['Oak'], st, bevel=0.01)
        if not (gate and open_top):
            for i in range(int(w / 0.11)): tube('Bar', [(x0 + 0.06 + i * 0.11, -1.5, 1.38), (x0 + 0.06 + i * 0.11, -1.5, 2.4)], 0.012, M['Iron'], st, 6)
        if gate:
            box('Plate', (0.3, 0.02, 0.12), (cx, -1.54, 1.05), M['Brass'], st, bevel=0.005)
            box('Latch', (0.18, 0.04, 0.05), (x1 - 0.15, -1.55, 0.95), M['Brass'], st, bevel=0.005)
    box('TopRail', (3.0, 0.08, 0.08), (0, -1.5, 2.42), M['Iron'], st, bevel=0.005)
    for x in (-1.5, -0.55, 0.65, 1.5):
        box('Post', (0.08, 0.08, 2.45), (x, -1.5, 1.22), M['Iron'], st, bevel=0.005)
        blob('Knob', (x, -1.5, 2.5), (0.05, 0.05, 0.05), M['Brass'], st, 10)
    # side partition at +X: boards to 1.35, bars above to 2.4
    for i in range(20): box('SBoard', (0.06, 0.14, 1.3), (1.5, -1.42 + i * 0.15, 0.67), M['Oak'], st, bevel=0.006)
    box('SCap', (0.1, 3.0, 0.06), (1.5, 0, 1.35), M['Oak'], st, bevel=0.01)
    for i in range(26): tube('SBar', [(1.5, -1.4 + i * 0.11, 1.38), (1.5, -1.4 + i * 0.11, 2.4)], 0.012, M['Iron'], st, 6)
    box('STop', (0.08, 3.0, 0.08), (1.5, 0, 2.42), M['Iron'], st, bevel=0.005)
    # straw on the floor, a corner of the manger
    for i in range(14): blob('Straw%d' % i, (R.uniform(-1.3, 1.3), R.uniform(-1.2, 1.3), 0.03), (R.uniform(0.3, 0.6), R.uniform(0.2, 0.45), 0.06), M['Hay'], st, 8)
    box('Manger', (0.8, 0.45, 0.35), (-1.0, 1.2, 0.9), M['Oak'], st, bevel=0.02)
    blob('MangerHay', (-1.0, 1.2, 1.08), (0.35, 0.2, 0.1), M['Hay'], st, 8)
    return st
stall('ST_Stall', False); stall('ST_StallOpen', True)
bm_ = root('ST_Beam')       # one rough oak beam, 7.0 along Y, 0.26 x 0.3
box('Beam', (0.26, 7.0, 0.3), (0, 0, -0.15), M['Oak'], bm_, bevel=0.02)
box('Ridge', (0.2, 7.0, 0.22), (0, 0, -0.11), M['Oak'], bm_, rot=(0, 0.03, 0), bevel=0.015)
la = root('ST_Lantern')     # a wall lantern; its back on the wall at -Y... origin at the wall bracket
box('Bracket', (0.04, 0.3, 0.04), (0, 0.15, 0), M['Iron'], la, bevel=0)
box('Cap', (0.22, 0.22, 0.06), (0, 0.3, 0.0), M['Iron'], la, bevel=0.01)
lathe('Top', [(0.0, 0.03), (0.13, 0.03), (0.0, 0.16)], (0, 0.3, 0), M['Iron'], la, 4, rot=(0, 0, math.pi / 4))
box('Lamp', (0.17, 0.17, 0.26), (0, 0.3, -0.16), M['Glass'], la, bevel=0)
for sx in (-1, 1):
    for sy in (-1, 1): box('Edge', (0.015, 0.015, 0.28), (sx * 0.09, 0.3 + sy * 0.09, -0.16), M['Iron'], la, bevel=0)
lathe('Candle', [(0.0, -0.29), (0.03, -0.29), (0.03, -0.14), (0.0, -0.14)], (0, 0.3, 0), M['White'], la, 10)
blob('Flame', (0, 0.3, -0.11), (0.014, 0.014, 0.03), M['Flame'], la, 8)
hl = root('ST_Halter')      # hooks and a halter, on a wall (front -Y)
for x in (-0.15, 0.15): tube('Hook', [(x, 0, 0), (x, -0.08, 0), (x, -0.1, 0.05)], 0.012, M['Brass'], hl, 6)
tube('Halter', [(-0.15, -0.08, 0), (-0.2, -0.1, -0.25), (-0.12, -0.1, -0.45), (0.0, -0.1, -0.42), (-0.05, -0.1, -0.2), (-0.15, -0.08, 0)], 0.018, M['Leather'], hl, 6)
tube('Rope', [(0.15, -0.08, 0), (0.18, -0.1, -0.5), (0.12, -0.1, -0.6)], 0.015, M['Leather'], hl, 6)
bl = root('ST_Blanket')     # a tartan blanket over a brass rail, 0.6 wide, falling 1.0 down both sides (rail along X)
tube('Rail', [(-0.45, 0, 0), (0.45, 0, 0)], 0.02, M['Brass'], bl, 8)
box('Front', (0.55, 0.03, 1.0), (0, -0.04, -0.5), M['Plaid'], bl, rot=(0.06, 0, 0), bevel=0.01)
box('Back', (0.55, 0.03, 0.7), (0, 0.04, -0.35), M['Plaid'], bl, rot=(-0.06, 0, 0), bevel=0.01)
for i in range(8): box('Fringe', (0.01, 0.01, 0.08), (-0.25 + i * 0.07, -0.1, -1.04), M['Red'], bl, bevel=0)
hb = root('ST_Hay')         # three bales
for i, (x, y, z) in enumerate([(0, 0, 0.22), (0.95, 0, 0.22), (0.45, 0, 0.66)]):
    box('Bale%d' % i, (0.9, 0.48, 0.44), (x, y, z), M['Hay'], hb, bevel=0.04, segs=2)
    for k in (-0.22, 0.22): box('Twine', (0.92, 0.01, 0.46), (x, y + k * 0.8, z), M['Wicker'], hb, bevel=0)
ba = root('ST_Basket')
lathe('Basket', [(0.0, 0), (0.25, 0), (0.3, 0.38), (0.32, 0.4), (0.0, 0.4)], (0, 0, 0), M['Wicker'], ba, 20)
for i in range(30):
    a = R.uniform(0, tau); h = R.uniform(0.45, 0.95); r = R.uniform(0.05, 0.3) * (1.1 - h)
    blob('Spruce%d' % i, (r * math.cos(a), r * math.sin(a), h), (0.11, 0.08, 0.05), M['Leaf'], ba, 6)
sd = root('ST_Saddle')      # a saddle on a wall rack, front -Y
box('Rack', (0.1, 0.5, 0.08), (0, -0.25, 0), M['Oak'], sd, bevel=0.01)
blob('Seat', (0, -0.3, 0.1), (0.2, 0.3, 0.12), M['Leather'], sd, 14)
for s in (-1, 1): box('Flap', (0.03, 0.3, 0.4), (s * 0.18, -0.3, -0.12), M['Leather'], sd, rot=(0, s * 0.25, 0), bevel=0.02)

def horse(name, coat, dark, socks=None, blaze=True, scale=1.0):   # stands on the floor, faces +X
    h = root(name); h.scale = (scale, scale, scale)
    blob('Body', (0, 0, 1.25), (0.78, 0.31, 0.36), coat, h, 18)
    blob('Chest', (0.58, 0, 1.2), (0.32, 0.28, 0.36), coat, h, 14)
    blob('Rump', (-0.6, 0, 1.3), (0.38, 0.32, 0.38), coat, h, 14)
    blob('Withers', (0.42, 0, 1.48), (0.28, 0.18, 0.16), coat, h, 12)
    blob('Belly', (0, 0, 1.08), (0.6, 0.28, 0.22), coat, h, 14)
    for x, y, back in [(0.55, 0.15, 0), (0.55, -0.15, 0), (-0.62, 0.16, 1), (-0.62, -0.16, 1)]:
        if back:
            blob('Thigh', (x + 0.05, y * 0.95, 1.05), (0.22, 0.12, 0.3), coat, h, 12)
            pts = [(x, y, 1.0), (x - 0.12, y, 0.68), (x - 0.05, y, 0.48), (x + 0.0, y, 0.14), (x + 0.02, y, 0.07)]
        else:
            blob('Arm', (x + 0.02, y * 0.95, 0.95), (0.13, 0.1, 0.22), coat, h, 12)
            pts = [(x, y, 0.95), (x + 0.02, y, 0.6), (x + 0.0, y, 0.32), (x + 0.03, y, 0.14), (x + 0.04, y, 0.07)]
        tube('Leg', pts, 0.07, coat, h, 10, r1=0.042)
        blob('Fetlock', (pts[-2][0], y, 0.15), (0.055, 0.05, 0.05), coat, h, 8)
        if socks: blob('Sock', (pts[-2][0], y, 0.16), (0.058, 0.053, 0.09), socks, h, 8)
        lathe('Hoof', [(0.0, 0.0), (0.065, 0.0), (0.05, 0.08), (0.0, 0.08)], (pts[-1][0] + 0.01, y, 0), M['Hoof'], h, 12)
    # the neck and head turn about the base of the neck (JS nods it)
    nk = root('Neck', h, (0.72, 0, 1.42))
    a = Vector((0.5, 0, 0.86)); L = 0.78
    tube('NeckT', [tuple(a * (L * i / 6)) for i in range(7)], 0.21, coat, nk, 14, r1=0.13)
    blob('NeckBase', (0.05, 0, 0.02), (0.26, 0.2, 0.26), coat, nk, 12)
    bk_ = Vector((-0.86, 0, 0.5))
    for i in range(9):
        p = a * (0.08 + L * i / 9) + bk_ * (0.12 - 0.04 * i / 9)
        blob('Mane%d' % i, tuple(p), (0.07, 0.035, 0.11), dark, nk, 8, rot=(0, math.radians(-30), 0))
    hd = root('Head', nk, tuple(a * L))
    d = Vector((0.62, 0, -0.78)).normalized(); n_ = Vector((0.78, 0, 0.62))
    tube('HeadT', [tuple(d * (0.56 * i / 5)) for i in range(6)], 0.13, coat, hd, 14, r1=0.075)
    blob('Jaw', tuple(d * 0.08 - n_ * 0.05), (0.14, 0.1, 0.14), coat, hd, 12)
    blob('Muzzle', tuple(d * 0.56), (0.09, 0.08, 0.075), coat, hd, 12)
    for s in (-1, 1):
        blob('Nostril', tuple(d * 0.6 + n_ * 0.02 + Vector((0, s * 0.045, 0))), (0.015, 0.012, 0.012), M['Eye'], hd, 6)
        blob('Eye', tuple(d * 0.12 + n_ * 0.06 + Vector((0, s * 0.105, 0))), (0.022, 0.012, 0.02), M['Eye'], hd, 8)
        lathe('Ear', [(0.0, 0.0), (0.035, 0.0), (0.025, 0.08), (0.0, 0.13)], (-0.04, s * 0.06, 0.1), coat, hd, 8, rot=(s * -0.25, -0.35, 0))
    blob('Forelock', (0.0, 0, 0.1), (0.06, 0.05, 0.09), dark, hd, 8, rot=(0, 0.6, 0))
    if blaze: blob('Blaze', tuple(d * 0.3 + n_ * 0.1), (0.035, 0.045, 0.21), M['WhiteHair'], hd, 10, rot=(0, math.atan2(d.x, d.z), 0))
    tl = root('Tail', h, (-0.96, 0, 1.42))
    tube('TailT', [(0, 0, 0), (-0.12, 0, -0.12), (-0.17, 0, -0.45), (-0.14, 0, -0.85), (-0.1, 0, -1.0)], 0.075, dark, tl, 10, r1=0.045)
    blob('TailTuft', (-0.15, 0, -0.75), (0.08, 0.07, 0.25), dark, tl, 10)
    return h
horse('HR_Mare', M['Chestnut'], M['ChestnutDark'], socks=M['WhiteHair'])
horse('HR_Foal', M['Foal'], M['ChestnutDark'], blaze=False, scale=0.6)
horse('HR_Grey', M['Grey'], M['GreyDark'], blaze=False)

# ======================================================================== TRAVEL ROOM
gl = root('TR_Globe')       # a 1.7 m globe on a white marble pedestal; the sphere 'Globe' turns in its tilted ring
lathe('Plinth', [(0.0, 0), (1.0, 0), (1.02, 0.03), (1.0, 0.12), (0.0, 0.12)], (0, 0, 0), M['Marble'], gl, 48)
lathe('Column', [(0.0, 0.12), (0.4, 0.12), (0.38, 1.05), (0.0, 1.05)], (0, 0, 0), M['Marble'], gl, 40)
lathe('Collar', [(0.0, 1.05), (0.2, 1.05), (0.16, 1.18), (0.06, 1.24), (0.0, 1.24)], (0, 0, 0), M['Gold'], gl, 28)
tilt = root('GlobeTilt', gl, (0, 0, 2.15)); tilt.rotation_euler = (math.radians(23.4), 0, 0)
uvsphere('Globe', 0.85, (0, 0, 0), M['Earth'], tilt, 96)
torus('Meridian', 0.92, 0.028, (0, 0, 0), M['Gold'], tilt, rot=(math.pi / 2, 0, 0), seg=72, sides=10)
tube('Axis', [(0, 0, -0.96), (0, 0, 0.96)], 0.018, M['Gold'], tilt, 8)
tube('Stand', [(0, 0, 1.2), (0, 0, 1.3)], 0.05, M['Gold'], gl, 10)
ca = root('TR_Case')        # a long lit glass case 4.8 wide x 0.6 deep x 2.8 high, cream cabinet below, front -Y
box('Cabinet', (4.8, 0.62, 0.72), (0, 0, 0.36), M['Cream'], ca, bevel=0.01)
for i in range(4): box('Panel%d' % i, (1.05, 0.01, 0.46), (-1.8 + i * 1.2, -0.315, 0.36), M['Cream'], ca, bevel=0.004)
box('GoldBand', (4.82, 0.64, 0.03), (0, 0, 0.73), M['Gold'], ca, bevel=0)
box('Back', (4.8, 0.03, 2.05), (0, 0.29, 1.77), M['Cream'], ca, bevel=0)
box('GlassF', (4.76, 0.01, 2.0), (0, -0.3, 1.76), M['Glass'], ca, bevel=0)
for s in (-1, 1): box('GlassS', (0.01, 0.58, 2.0), (s * 2.39, 0, 1.76), M['Glass'], ca, bevel=0)
box('Top', (4.84, 0.66, 0.06), (0, 0, 2.8), M['Gold'], ca, bevel=0.005)
for x in (-2.4, -0.8, 0.8, 2.4): box('Frame', (0.03, 0.03, 2.05), (x, -0.31, 1.77), M['Gold'], ca, bevel=0)
for z in (1.45, 2.12):
    box('Shelf', (4.7, 0.5, 0.012), (0, 0, z), M['Glass'], ca, bevel=0)
    box('ShelfGold', (4.7, 0.01, 0.02), (0, -0.25, z), M['Gold'], ca, bevel=0)
for z in (1.4, 2.07, 2.75): box('Light', (4.6, 0.02, 0.012), (0, 0.24, z), M['Glow'], ca, bevel=0)
def model(name):   # a scale model, standing on its own origin, facing +X
    return root(name)
je = model('TR_Jet')        # 0.9 long
tube('Fuse', [(-0.45, 0, 0.18), (-0.3, 0, 0.17), (0.25, 0, 0.17), (0.4, 0, 0.165), (0.47, 0, 0.16)], 0.05, M['White'], je, 14, r1=0.012)
blob('Nose', (0.42, 0, 0.165), (0.07, 0.04, 0.035), M['White'], je, 12)
for s in (-1, 1):
    box('Wing', (0.18, 0.34, 0.012), (0.02, s * 0.2, 0.15), M['White'], je, rot=(0, 0, s * -0.4), bevel=0.003)
    box('Tailplane', (0.08, 0.13, 0.008), (-0.4, s * 0.07, 0.31), M['White'], je, rot=(0, 0, s * -0.4), bevel=0.002)
    lathe('Engine', [(0.0, -0.06), (0.022, -0.06), (0.022, 0.06), (0.0, 0.06)], (-0.28, s * 0.075, 0.2), M['White'], je, 12, rot=(0, math.pi / 2, 0))
box('Fin', (0.12, 0.01, 0.14), (-0.38, 0, 0.25), M['White'], je, rot=(0, -0.4, 0), bevel=0.002)
box('Stripe', (0.7, 0.102, 0.008), (0.0, 0, 0.16), M['Gold'], je, bevel=0)
tube('StandJ', [(0, 0, 0), (0, 0, 0.13)], 0.008, M['Gold'], je, 6); lathe('BaseJ', [(0.0, 0), (0.06, 0), (0.06, 0.01), (0.0, 0.01)], (0, 0, 0), M['Gold'], je, 16)
cr = root('TR_Car')         # a white sports car, 0.75 long
blob('CBody', (0, 0, 0.09), (0.37, 0.15, 0.07), M['White'], cr, 20)
blob('CCabin', (-0.04, 0, 0.14), (0.18, 0.11, 0.06), M['Glass'], cr, 16)
blob('CRoof', (-0.06, 0, 0.16), (0.14, 0.105, 0.04), M['White'], cr, 14)
for x in (-0.22, 0.23):
    for s in (-1, 1): lathe('Wheel', [(0.0, -0.025), (0.06, -0.025), (0.06, 0.025), (0.0, 0.025)], (x, s * 0.13, 0.06), M['Gold'], cr, 18, rot=(math.pi / 2, 0, 0))
hc = root('TR_Heli')        # a white and gold helicopter, 0.7 long
blob('HBody', (0.05, 0, 0.16), (0.2, 0.11, 0.1), M['White'], hc, 16)
blob('HBubble', (0.16, 0, 0.17), (0.1, 0.09, 0.08), M['Glass'], hc, 14)
tube('Boom', [(-0.12, 0, 0.18), (-0.45, 0, 0.21)], 0.03, M['White'], hc, 10, r1=0.015)
box('HFin', (0.06, 0.008, 0.08), (-0.45, 0, 0.25), M['White'], hc, bevel=0.002)
box('Blade1', (0.75, 0.03, 0.006), (0.04, 0, 0.29), M['Gold'], hc, bevel=0); box('Blade2', (0.03, 0.75, 0.006), (0.04, 0, 0.29), M['Gold'], hc, bevel=0)
tube('Mast', [(0.04, 0, 0.25), (0.04, 0, 0.29)], 0.012, M['Gold'], hc, 6)
for s in (-1, 1): tube('Skid', [(-0.14, s * 0.1, 0.02), (0.2, s * 0.1, 0.02), (0.24, s * 0.1, 0.05)], 0.008, M['Gold'], hc, 6)
mo = root('TR_Moto')        # a white and gold motorbike, 0.55 long
for x in (-0.19, 0.2): torus('MWheel', 0.09, 0.022, (x, 0, 0.11), M['Black'], mo, rot=(math.pi / 2, 0, 0), seg=24, sides=8); torus('MRim', 0.065, 0.008, (x, 0, 0.11), M['Gold'], mo, rot=(math.pi / 2, 0, 0), seg=20, sides=6)
blob('Tank', (0.04, 0, 0.24), (0.11, 0.06, 0.05), M['White'], mo, 14)
blob('Engine', (0.0, 0, 0.13), (0.08, 0.05, 0.06), M['Gold'], mo, 10)
box('MSeat', (0.16, 0.06, 0.025), (-0.1, 0, 0.26), M['Black'], mo, bevel=0.01)
tube('Fork', [(0.2, 0, 0.11), (0.15, 0, 0.3)], 0.01, M['Gold'], mo, 6); tube('Bars', [(0.14, -0.08, 0.31), (0.14, 0.08, 0.31)], 0.008, M['Black'], mo, 6)
tube('MFrame', [(-0.19, 0, 0.11), (-0.05, 0, 0.2), (0.15, 0, 0.28)], 0.01, M['Gold'], mo, 6)
cy = root('TR_Bike')        # a gold racing bike, 0.75 long
for x in (-0.25, 0.27): torus('BWheel', 0.17, 0.008, (x, 0, 0.18), M['Black'], cy, rot=(math.pi / 2, 0, 0), seg=32, sides=6)
for p in ([(-0.25, 0, 0.18), (-0.02, 0, 0.18), (0.18, 0, 0.42), (-0.1, 0, 0.42), (-0.02, 0, 0.18)], [(-0.25, 0, 0.18), (-0.12, 0, 0.44)], [(0.27, 0, 0.18), (0.2, 0, 0.48)]):
    tube('BFrame', p, 0.008, M['Gold'], cy, 6)
box('BSeat', (0.08, 0.025, 0.012), (-0.13, 0, 0.47), M['Black'], cy, bevel=0.004)
tube('BBar', [(0.2, 0, 0.48), (0.24, 0, 0.49), (0.26, 0, 0.45)], 0.007, M['Black'], cy, 6)
rk = root('TR_Rocket')      # a white and gold rocket on a stand, 1.6 tall
lathe('RBody', [(0.0, 0.18), (0.09, 0.18), (0.09, 1.25), (0.075, 1.4), (0.04, 1.52), (0.0, 1.6)], (0, 0, 0), M['White'], rk, 28)
for z in (0.4, 0.9, 1.25): lathe('RBand', [(0.0915, z), (0.093, z + 0.01), (0.093, z + 0.035), (0.0915, z + 0.045)], (0, 0, 0), M['Gold'], rk, 28)
for s in (-1, 1): lathe('Booster', [(0.0, 0.12), (0.05, 0.12), (0.05, 0.75), (0.0, 0.9)], (s * 0.14, 0, 0), M['White'], rk, 18)
for i in range(4): a = i * tau / 4; box('RFin', (0.14, 0.012, 0.2), (0.12 * math.cos(a), 0.12 * math.sin(a), 0.28), M['Gold'], rk, rot=(0, 0, a), bevel=0.003)
lathe('Nozzle', [(0.0, 0.18), (0.06, 0.18), (0.08, 0.1), (0.0, 0.1)], (0, 0, 0), M['Gold'], rk, 18)
lathe('RStand', [(0.0, 0), (0.22, 0), (0.22, 0.03), (0.04, 0.05), (0.04, 0.1), (0.0, 0.1)], (0, 0, 0), M['Black'], rk, 24)
bpy.ops.wm.save_as_mainfile(filepath=P + 'final/final.blend')
result = {'objects': len(bpy.data.objects)}
