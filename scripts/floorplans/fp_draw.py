# Draws the annotated floor plans: the top-down render of each room with its walls, doors, windows, openings,
# dimensions and numbered furniture, plus a legend with every measurement.
import json, math, re
from PIL import Image, ImageDraw, ImageFont

FP = '/home/claude/fp/'
meta = json.load(open(FP + 'meta.json'))
data = json.load(open(FP + 'fp_data.json'))  # side rooms + hall doors
names = json.load(open(FP + 'names.json'))

F = '/usr/share/fonts/truetype/dejavu/'
def font(sz, bold=False, serif=False):
    return ImageFont.truetype(F + ('DejaVuSerif' if serif else 'DejaVuSans') + ('-Bold' if bold else '') + '.ttf', sz)
NAVY, GOLD, INK, GREY = (22, 32, 58), (184, 137, 60), (40, 36, 30), (120, 112, 100)
DOORC, WINC, OPENC, WALLC = (200, 70, 55), (60, 140, 205), (60, 150, 90), (38, 38, 42)

# ---------------------------------------------------------------- the rooms' openings
side = {r['name']: r for r in data['rooms']}
hdoors = data['doors']
PAIR = {'dining': 'kitchen', 'kitchen': 'dining', 'salon': 'library', 'library': 'salon', 'tfd': 'xin', 'xin': 'tfd', 'travel': 'bedroom', 'bedroom': 'travel'}
LABEL = {'dining': 'the dining room', 'kitchen': 'the kitchen', 'salon': 'the Christmas salon', 'library': 'the library', 'tfd': 'the Think, Feel & Dream room', 'xin': 'the X-In room', 'travel': 'the travel room', 'bedroom': 'the white bedroom'}

def wall_name(axis, at, box):
    x0, z0, x1, z1 = box
    if axis == 'z': return 'front (garden side)' if abs(at - z1) < abs(at - z0) else 'back'
    return 'west' if abs(at - x0) < abs(at - x1) else 'east'

def side_openings(r):
    box = (r['x0'], r['z0'], r['x1'], r['z1']); y0 = r['y0']; out = []
    for c in r['cuts']['window']:
        out.append(dict(kind='window', axis='z', at=c['at'], c=c['c'], w=c['w'], b=c['b'] - y0, t=c['t'] - y0))
    for c in r['cuts']['side']:
        out.append(dict(kind='window', axis='x', at=c['at'], c=c['c'], w=c['w'], b=c['b'] - y0, t=c['t'] - y0))
    for c in r['cuts']['con']:
        out.append(dict(kind='open', axis='z', at=c['at'], c=c['c'], w=c['w'], b=0, t=c['t'] - y0, to=LABEL[PAIR[r['name']]]))
    for c in r['cuts']['hall']:
        lv = r['level']
        d = min((d for d in hdoors if d['level'] == lv and d['axis'] == 'z' and abs(abs(d['x']) - abs(c['at'])) < 1.6 and abs(d['z'] - c['c']) < 0.2), key=lambda d: abs(d['z'] - c['c']), default=None)
        out.append(dict(kind='door', axis='x', at=c['at'], c=c['c'], w=(d['w'] if d else c['w']), b=0, t=(d['h'] if d else c['t'] - y0),
                        to='the hall' if lv == 0 else 'the gallery (upstairs hall)', swing='in', leaves=2))
    return box, out

def hall_openings(level):
    out = []
    for d in hdoors:
        if d['level'] != level: continue
        if d['axis'] == 'x':
            to = {'the garden': 'the front garden (glazed double doors)', 'the lift': 'the lift', 'the studio': 'the studio', 'the stone room': 'the stone room', 'the lift upstairs': 'the lift'}.get(d['name'], d['name'])
            out.append(dict(kind='door', axis='z', at=d['z'], c=d['x'], w=d['w'], b=0, t=d['h'], to=to, swing='out', leaves=2, slide='lift' in d['name']))
        else:
            to = {'the west wing': 'the dining room', 'the east wing': 'the Christmas salon', 'the room under the west stairs': 'the kitchen', 'the room under the east stairs': 'the library',
                  'the west balcony room': 'the white bedroom', 'the east balcony room': 'the X-In room', 'the west upstairs room': 'the travel room', 'the east upstairs room': 'the Think, Feel & Dream room'}.get(d['name'], d['name'])
            out.append(dict(kind='door', axis='x', at=d['x'], c=d['z'], w=d['w'], b=0, t=d['h'], to=to, swing='out', leaves=2))
    # the four tall windows in the front wall (glass from the hall model), on both floors
    for a, b in [(-7.65, -6.35), (-4.8, -3.5), (3.5, 4.8), (6.35, 7.65)]:
        out.append(dict(kind='window', axis='z', at=5.8, c=(a + b) / 2, w=b - a, b=0.9 if level == 0 else 1.0, t=3.4 if level == 0 else 3.15))
    return out

# ---------------------------------------------------------------- furniture
SKIP = re.compile(r'^(Door_|Leaf_|WEB_|Spruce_|Back$|Leg$|Btn$|Book_|Apron_|Arm_|Corner_Mount|Lid_Lining|Canopy|Drapes|Crown|Chandelier|Centre|TFD_Chandelier|TFD_Garland|Woven_Pendant|Glass_Pendant|Pilaster|slide[LR]|seatDrawer|Kitchen_Upper|Greenery_Vase|Amaryllis|Table_Lamp|TFD_Gift|TFD_Roses|TR_(Moto|Heli|Jet|Car)|CandleGlass|TBloom|TFoot|TTop|Flower_Arrangements$)')
CONTAINERS = {'Kitchen_Dining', 'Salon_Library', 'White_Bedroom', 'XIn_Room', 'TFD_Room', 'Travel_Room', '', 'Scene'}
NICE = {'Wood_Stove': 'Wood stove', 'Kitchen_Base': 'Kitchen base units', 'Kitchen_Range': 'Range cooker and hood', 'Kitchen_Island': 'Kitchen island', 'Counter_Stool': 'Counter stool',
        'Dining_Table': 'Dining table', 'Boucle_Chair': 'Bouclé chair', 'Linen_Sofa': 'Linen sofa', 'Linen_Sofa_Long': 'Long linen sofa', 'Coffee_Table': 'Coffee table', 'Coffee_Table_Small': 'Small coffee table',
        'Armchair': 'Armchair', 'Side_Table': 'Side table', 'Bookcase': 'Bookcase', 'Floor_Lamp': 'Floor lamp', 'Bed': 'Round bed (canopy and chandelier hang above it)', 'Pouf': 'Pouf', 'Lounger': 'Chaise lounger', 'Vanity': 'Vanity with basin',
        'Flowers_olive': 'Olive tree in an urn', 'TFD_Sofa': 'Sofa', 'TFD_Table': 'Coffee table', 'TFD_Niche': 'Wall niche', 'TFD_Desk': 'Writing desk', 'TFD_Chair': 'Desk chair', 'TFD_Vitrine': 'Glass vitrine',
        'TFD_Shelves': 'Shelves', 'TR_Globe': 'Giant globe', 'TR_Case': 'Display case (model car, jet, helicopter, motorbike)', 'TR_Rocket': 'Model rocket', 'Easel': 'Easel', 'Plank_Table': 'Low plank table with books'}
MANUAL = {   # pieces the hall model merges, measured from their geometry: name, [x0, z0, x1, z1], height
 'hall': [('Grand staircase (west), up to the balcony', [-8.98, -6.65, -7.12, -1.45], 3.6), ('Grand staircase (east), up to the balcony', [7.12, -6.65, 8.98, -1.45], 3.6),
          ('Christmas tree', [4.57, 1.2, 7.72, 4.31], 5.5), ('Round cream rug', [-2.4, -4.53, 2.4, 0.28], 0.01), ('Wish pedestal with the globe', [-0.37, -2.51, 0.37, -1.78], 1.9),
          ('Velvet bench', [-5.69, -4.6, -4.8, -2.6], 1.16), ('Stone fireplace', [6.12, -6.21, 6.92, -4.7], 2.09), ('Dog water bowl', [6.26, -4.58, 6.58, -4.26], 0.08),
          ('Glass display cabinet', [-8.1, -10.08, -6.5, -9.58], 2.65), ('Glass display cabinet', [-3.15, -10.08, -1.55, -9.58], 2.65), ('Glass display cabinet', [1.55, -10.08, 3.15, -9.58], 2.65), ('Glass display cabinet', [6.5, -10.08, 8.1, -9.58], 2.65),
          ('Glass display cabinet', [-9.28, 2.25, -8.78, 3.85], 2.65), ('Glass display cabinet', [-9.28, 3.95, -8.78, 5.55], 2.65), ('Glass display cabinet', [8.78, 2.25, 9.28, 3.85], 2.65), ('Glass display cabinet', [8.78, 3.95, 9.28, 5.55], 2.65)],
 'salon': [('Fireplace', [17.4, 0.87, 18.5, 2.93], 2.85), ('Christmas tree', [16.02, 3.37, 18.44, 5.8], 2.65)],
 'stones': [('Pedestal with the glass bowl of stones', [4.35, -12.49, 5.03, -11.81], 1.3)],
 'upper': [('Flower arrangements on the balcony rail', [-3.25, -6.19, 3.25, -5.91], 1.5), ('Gift chest', [-6.83, -12.4, -5.57, -11.82], 1.03)],
}
def furniture(rid, box, fy):
    x0, z0, x1, z1 = box; items = []
    for o in names:
        n, par, b = o['n'], o['d'], o['b']
        if par not in CONTAINERS or SKIP.match(n) or n not in NICE: continue
        cx, cz = (b[0] + b[3]) / 2, (b[2] + b[5]) / 2
        if not (x0 <= cx <= x1 and z0 <= cz <= z1 and fy - 0.3 <= b[1] <= fy + 1.0): continue
        items.append((NICE[n], [b[0], b[2], b[3], b[5]], round(b[4] - fy, 2)))
    items += MANUAL.get(rid, [])
    # the same piece listed once per copy, but numbered once per kind
    seen = {}; out = []
    for name, bb, h in sorted(items, key=lambda t: (t[1][1], t[1][0])):
        key = name
        if key not in seen: seen[key] = len(seen) + 1
        out.append((seen[key], name, bb, h))
    return out

# ---------------------------------------------------------------- drawing
INSIDE = {'hall': (-9.25, -10.05, 9.25, 5.8), 'upper': (-10.69, -12.43, 10.69, 5.8)}   # the hall's inside faces (the walls in the hall model)
def sheet(rid):
    m = meta[rid]; X0, Z0, X1, Z1 = m['box']; rx0, rz0, rx1, rz1 = INSIDE.get(rid, m['room']); fy = m['floor']; lv = m['level']
    img = Image.open(FP + rid + '.png').convert('RGB')
    k = max(1.0, 1000 / img.width); k = min(k, 2.6)
    if k > 1: img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    ppm = m['ppm'] * k
    if rid in side: box, ops = side_openings(side[rid]); ceil = side[rid]['h']
    elif rid == 'hall': box, ops = (rx0, rz0, rx1, rz1), hall_openings(0); ceil = 7.8
    elif rid == 'upper': box, ops = (rx0, rz0, rx1, rz1), hall_openings(1); ceil = 4.2
    else:
        box = (rx0, rz0, rx1, rz1); ceil = 2.9
        d = next(d for d in hdoors if d['name'] == ('the studio' if rid == 'studio' else 'the stone room'))
        ops = [dict(kind='door', axis='z', at=rz1, c=d['x'], w=d['w'], b=0, t=d['h'], to='the hall', swing='in', leaves=2)]
    fur = furniture(rid, box, fy)
    PADL, PADT, LEG = 215, 250, 760
    W = img.width + PADL + 90 + LEG; H = max(img.height + PADT + 170, 1250)
    S = Image.new('RGB', (W, H), (250, 247, 240)); D = ImageDraw.Draw(S)
    S.paste(img, (PADL, PADT))
    P = lambda x, z: (PADL + (x - X0) * ppm, PADT + (z - Z0) * ppm)
    bx0, bz0, bx1, bz1 = box
    # fade what lies outside the room (bits of the neighbouring rooms)
    ov = Image.new('RGBA', S.size, (0, 0, 0, 0)); od = ImageDraw.Draw(ov); (qa, qb), (qc, qd) = P(bx0, bz0), P(bx1, bz1)
    od.rectangle([PADL, PADT, PADL + img.width, PADT + img.height], fill=(250, 247, 240, 215)); od.rectangle([qa, qb, qc, qd], fill=(0, 0, 0, 0))
    S.paste(Image.alpha_composite(S.convert('RGBA'), ov).convert('RGB')); D = ImageDraw.Draw(S)
    # walls: a band 0.2 m thick outside the inside face
    t = max(5, 0.2 * ppm)
    (ax, az), (bx, bz) = P(bx0, bz0), P(bx1, bz1)
    for r in [(ax - t, az - t, bx + t, az), (ax - t, bz, bx + t, bz + t), (ax - t, az, ax, bz), (bx, az, bx + t, bz)]:
        D.rectangle(r, fill=WALLC)
    if rid == 'upper':   # the open well over the hall
        (vx0, vz0), (vx1, vz1) = P(-7.0, -5.9), P(7.0, 5.8)
        for i in range(int(vx0), int(vx1), 14): D.line([(i, vz0), (i, vz0 + 6)], fill=GREY, width=2)
        D.text(((vx0 + vx1) / 2, vz0 + 26), 'open to the hall below', font=font(22, serif=True), fill=GREY, anchor='mm')
    # openings
    tags = {'door': 0, 'window': 0, 'open': 0}; rows = []
    for o in sorted(ops, key=lambda o: ({'door': 0, 'open': 1, 'window': 2}[o['kind']], o['axis'], o['c'])):
        tags[o['kind']] += 1; tag = {'door': 'D', 'window': 'W', 'open': 'O'}[o['kind']] + str(tags[o['kind']])
        half = o['w'] / 2
        if o['axis'] == 'z':
            (p0x, p0z), (p1x, p1z) = P(o['c'] - half, o['at']), P(o['c'] + half, o['at'])
            outward = 1 if abs(o['at'] - bz1) < abs(o['at'] - bz0) else -1   # +1: the wall is at the front (bottom)
            band = (p0x, min(p0z, p0z + outward * t), p1x, max(p0z, p0z + outward * t))
        else:
            (p0x, p0z), (p1x, p1z) = P(o['at'], o['c'] - half), P(o['at'], o['c'] + half)
            outward = 1 if abs(o['at'] - bx1) < abs(o['at'] - bx0) else -1
            band = (min(p0x, p0x + outward * t), p0z, max(p0x, p0x + outward * t), p1z)
        col = {'door': DOORC, 'window': WINC, 'open': OPENC}[o['kind']]
        D.rectangle(band, fill=(250, 247, 240))
        if o['kind'] == 'window':
            D.rectangle(band, outline=WINC, width=3)
            if o['axis'] == 'z': D.line([(band[0], (band[1] + band[3]) / 2), (band[2], (band[1] + band[3]) / 2)], fill=WINC, width=3)
            else: D.line([((band[0] + band[2]) / 2, band[1]), ((band[0] + band[2]) / 2, band[3])], fill=WINC, width=3)
        elif o['kind'] == 'open':
            for edge in ([(band[0], band[1]), (band[2], band[1])], [(band[0], band[3]), (band[2], band[3])]) if o['axis'] == 'z' else ([(band[0], band[1]), (band[0], band[3])], [(band[2], band[1]), (band[2], band[3])]):
                (ex0, ey0), (ex1, ey1) = edge; n = int(max(abs(ex1 - ex0), abs(ey1 - ey0)) / 14)
                for i in range(0, n, 2): D.line([(ex0 + (ex1 - ex0) * i / n, ey0 + (ey1 - ey0) * i / n), (ex0 + (ex1 - ex0) * (i + 1) / n, ey0 + (ey1 - ey0) * (i + 1) / n)], fill=OPENC, width=3)
        else:   # a door: two leaves and their swings (a lift door slides)
            sgn = -outward if o.get('swing') == 'in' else outward
            lw = o['w'] / 2 * ppm
            if o.get('slide'):
                if o['axis'] == 'z': D.line([(p0x, p0z), (p1x, p1z)], fill=DOORC, width=6)
                else: D.line([(p0x, p0z), (p1x, p1z)], fill=DOORC, width=6)
            elif o['axis'] == 'z':
                for hx, dirx in [(p0x, 1), (p1x, -1)]:
                    tip = (hx, p0z + sgn * lw); D.line([(hx, p0z), tip], fill=DOORC, width=4)
                    a0 = 0 if dirx > 0 else 180; s0, s1 = (a0, a0 + 90) if sgn > 0 else (a0 - 90, a0)
                    if dirx < 0: s0, s1 = (90, 180) if sgn > 0 else (180, 270)
                    D.arc([hx - lw, p0z - lw, hx + lw, p0z + lw], s0, s1, fill=DOORC, width=2)
            else:
                for hz, dirz in [(p0z, 1), (p1z, -1)]:
                    tip = (p0x + sgn * lw, hz); D.line([(p0x, hz), tip], fill=DOORC, width=4)
                    if dirz > 0: s0, s1 = (0, 90) if sgn > 0 else (90, 180)
                    else: s0, s1 = (270, 360) if sgn > 0 else (180, 270)
                    D.arc([p0x - lw, hz - lw, p0x + lw, hz + lw], s0, s1, fill=DOORC, width=2)
        # the tag, just outside the wall
        cxp, czp = (band[0] + band[2]) / 2, (band[1] + band[3]) / 2
        off = t + 26
        if o['axis'] == 'z': lp = (cxp, czp + outward * off)
        else: lp = (cxp + outward * (off + 6), czp)
        D.rounded_rectangle([lp[0] - 22, lp[1] - 15, lp[0] + 22, lp[1] + 15], 8, fill=col)
        D.text(lp, tag, font=font(19, True), fill='white', anchor='mm')
        wall = wall_name(o['axis'], o['at'], box)
        pos = (o['c'] - bx0) if o['axis'] == 'z' else (o['c'] - bz0)
        frm = 'from the west wall' if o['axis'] == 'z' else 'from the back wall'
        what = {'door': 'Door to ' + o.get('to', ''), 'window': 'Window', 'open': 'Open doorway to ' + o.get('to', '')}[o['kind']]
        size = f"{o['w']:.2f} m wide" + (f", sill {o['b']:.2f} m, top {o['t']:.2f} m" if o['kind'] == 'window' else f", {o['t']:.2f} m high")
        rows.append((tag, col, what, f"{wall} wall · centre {pos:.2f} m {frm} · {size}"))
    # furniture: outline and number
    frows = {}
    for num, name, bb, h in fur:
        (fx0, fz0), (fx1, fz1) = P(bb[0], bb[1]), P(bb[2], bb[3])
        for i in range(int(fx0), int(fx1), 10): D.line([(i, fz0), (min(i + 5, fx1), fz0)], fill=GOLD, width=2); D.line([(i, fz1), (min(i + 5, fx1), fz1)], fill=GOLD, width=2)
        for i in range(int(fz0), int(fz1), 10): D.line([(fx0, i), (fx0, min(i + 5, fz1))], fill=GOLD, width=2); D.line([(fx1, i), (fx1, min(i + 5, fz1))], fill=GOLD, width=2)
        c = ((fx0 + fx1) / 2, (fz0 + fz1) / 2); r = 17
        D.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=NAVY, outline=GOLD, width=3); D.text(c, str(num), font=font(17, True), fill='white', anchor='mm')
        w, d = bb[2] - bb[0], bb[3] - bb[1]
        e = frows.setdefault(num, [name, w, d, h, 0, (bb[0] - bx0, bb[1] - bz0)]); e[4] += 1
    # dimensions: width along the top, depth down the left
    (ax, az), (bx, bz) = P(bx0, bz0), P(bx1, bz1)
    yd = az - t - 92; D.line([(ax, yd), (bx, yd)], fill=INK, width=2)
    for xx in (ax, bx): D.line([(xx, yd - 12), (xx, yd + 12)], fill=INK, width=2)
    D.rectangle([(ax + bx) / 2 - 70, yd - 16, (ax + bx) / 2 + 70, yd + 16], fill=(250, 247, 240)); D.text(((ax + bx) / 2, yd), f'{bx1 - bx0:.2f} m', font=font(24, True), fill=INK, anchor='mm')
    xd = ax - t - 105; D.line([(xd, az), (xd, bz)], fill=INK, width=2)
    for zz in (az, bz): D.line([(xd - 12, zz), (xd + 12, zz)], fill=INK, width=2)
    tx = Image.new('RGBA', (180, 40), (0, 0, 0, 0)); ImageDraw.Draw(tx).text((90, 20), f'{bz1 - bz0:.2f} m', font=font(24, True), fill=INK, anchor='mm'); tx = tx.rotate(90, expand=True)
    D.rectangle([xd - 18, (az + bz) / 2 - 70, xd + 18, (az + bz) / 2 + 70], fill=(250, 247, 240)); S.paste(tx, (int(xd - 20), int((az + bz) / 2 - 90)), tx)
    # title, orientation, scale
    D.text((PADL - 70, 40), m['title'], font=font(44, True, serif=True), fill=NAVY)
    sub = f"{'Ground floor (floor at 0.00 m)' if lv == 0 else 'Upstairs (floor at +3.60 m)'} · inside {bx1 - bx0:.2f} × {bz1 - bz0:.2f} m · ceiling about {ceil:.2f} m"
    if rid == 'hall': sub = f'Ground floor (floor at 0.00 m) · inside {bx1 - bx0:.2f} × {bz1 - bz0:.2f} m · open through both floors up to a gold-leaf dome (about 7.8 m)'
    if rid == 'upper': sub = 'Upstairs (floor at +3.60 m) · the balcony across the back, a gallery down each side, open to the hall below'
    D.text((PADL - 70, 100), sub, font=font(22), fill=GREY)
    D.text((PADL - 70, 135), 'Seen from above, ceiling removed. Back of the house at the top, front garden at the bottom, west on the left.', font=font(18), fill=GREY)
    yb = PADT + img.height + 60; sb = 1 if (bx1 - bx0) < 6 else 2
    D.rectangle([PADL, yb, PADL + sb * ppm, yb + 12], fill=INK); D.rectangle([PADL + sb * ppm / 2, yb, PADL + sb * ppm, yb + 12], fill=(250, 247, 240), outline=INK, width=2)
    D.text((PADL + sb * ppm + 14, yb + 6), f'{sb} m', font=font(20), fill=INK, anchor='lm')
    D.text((PADL + sb * ppm + 90, yb + 6), '↓ Front garden', font=font(20, True), fill=NAVY, anchor='lm')
    # legend
    lx = PADL + img.width + 90; ly = PADT - 10
    D.text((lx, ly), 'Doors, windows and openings', font=font(24, True, serif=True), fill=NAVY); ly += 40
    D.text((lx, ly), 'Positions are to the centre of each opening.', font=font(15), fill=GREY); ly += 30
    for tag, col, what, info in rows:
        D.rounded_rectangle([lx, ly, lx + 44, ly + 28], 7, fill=col); D.text((lx + 22, ly + 14), tag, font=font(16, True), fill='white', anchor='mm')
        D.text((lx + 56, ly), what, font=font(17, True), fill=INK)
        ly = wrap(D, info, lx + 56, ly + 24, LEG - 90, font(15), GREY) + 10
    ly += 16; D.text((lx, ly), 'Furniture', font=font(24, True, serif=True), fill=NAVY); ly += 40
    D.text((lx, ly), 'Footprint width (west–east) × depth (back–front), then height.', font=font(15), fill=GREY); ly += 30
    for num, (name, w, d, h, cnt, (ox, oz)) in sorted(frows.items()):
        c = (lx + 16, ly + 13); D.ellipse([c[0] - 14, c[1] - 14, c[0] + 14, c[1] + 14], fill=NAVY, outline=GOLD, width=2); D.text(c, str(num), font=font(14, True), fill='white', anchor='mm')
        label = name + (f'  ×{cnt}' if cnt > 1 else '')
        ly = wrap(D, label, lx + 44, ly, LEG - 90, font(17, True), INK)
        ly = wrap(D, f'{w:.2f} × {d:.2f} m, {h:.2f} m high' + ('' if cnt > 1 else f' · corner {ox:.2f} m from the west wall, {oz:.2f} m from the back'), lx + 44, ly + 2, LEG - 90, font(15), GREY) + 8
    if ly + 40 > H:
        S2 = Image.new('RGB', (W, ly + 60), (250, 247, 240)); S2.paste(S, (0, 0)); S = S2
    S.save(FP + 'plan-' + rid + '.png', optimize=True)
    return S.size

def wrap(D, text, x, y, w, f, fill):
    words = text.split(' '); line = ''
    for wd in words:
        t = (line + ' ' + wd).strip()
        if D.textlength(t, font=f) > w and line: D.text((x, y), line, font=f, fill=fill); y += f.size + 6; line = wd
        else: line = t
    if line: D.text((x, y), line, font=f, fill=fill); y += f.size + 6
    return y

if __name__ == '__main__':
    import sys
    for rid in (sys.argv[1:] or list(meta)):
        print(rid, sheet(rid))
