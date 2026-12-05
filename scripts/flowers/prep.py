# cut each arrangement into the flowers (a picture card) and the vase (a turned profile + the picture to wrap round it)
from PIL import Image
import numpy as np, json
from scipy.ndimage import median_filter
SRC = '/mnt/user-data/uploads/'
A = [  # key, file, rim fraction, bottom fraction, total height in metres, name, square vase
 ('blush', '8e7f2a6a', 0.52, 0.965, 1.25, 'Blush roses and copper beech', False),
 ('crimson', 'e5610e49', 0.69, 0.993, 1.05, 'Crimson amaryllis in stone', True),
 ('ice', '6b82e546', 0.59, 0.98, 1.2, 'Ice-blue delphiniums in glass', False),
 ('spruce', 'c456800e', 0.65, 0.955, 0.95, 'Norway spruce in a mossy pot', False),
 ('white', '54965888', 0.64, 0.99, 1.25, 'White amaryllis urn', False),
 ('plum', '016df531', 0.56, 0.99, 1.35, 'Plum callas in amber glass', False)]
out = []
for key, f, rim, bot, H, name, square in A:
    im = Image.open(SRC + f + '-image.png').convert('RGBA'); a = np.array(im); al = a[:, :, 3] > 40
    Hh, W = al.shape; r0, r1 = int(rim * Hh), int(bot * Hh)
    ys, xs = np.nonzero(al); top = ys.min(); bottom = ys.max()
    # the vase's centre: middle of the bottom rows
    br = al[bottom - 15:bottom - 5]; cx = int(np.nonzero(br.any(0))[0].mean())
    widths = []
    for y in range(r0, bottom + 1):
        row = al[y]; 
        if not row[cx]: widths.append(0); continue
        l = cx; 
        while l > 0 and row[l - 1]: l -= 1
        r = cx
        while r < W - 1 and row[r + 1]: r += 1
        widths.append(min(cx - l, r - cx))   # the narrower side: leaves hanging over one side do not count
    w = median_filter(np.array(widths, float), size=21)
    k = H / (bottom - top)   # metres per pixel
    prof = [(round(float(w[i]) * k, 4), round((bottom - (r0 + i)) * k, 4)) for i in range(0, len(w), 6)][::-1]
    prof = [(0.0, 0.0)] + [p for p in prof if p[1] >= 0] 
    # the pictures: the vase (cropped round its centre) and the flowers (top down to a little below the rim)
    vw = int(max(widths) * 1.05) + 2
    vase = im.crop((cx - vw, r0, cx + vw, bottom + 1)); vase.save(f'{key}_vase.png')
    fl = im.crop((0, top, W, r0 + int(0.06 * Hh))); 
    fa = np.array(fl); fa[-int(0.03 * Hh):, :, 3] = (fa[-int(0.03 * Hh):, :, 3] * np.linspace(1, 0, int(0.03 * Hh))[:, None]).astype(np.uint8)   # fade into the vase
    Image.fromarray(fa).save(f'{key}_flowers.png')
    out.append(dict(key=key, name=name, square=square, k=k, cx=(cx - W / 2) * k, flowersW=W * k, flowersH=(r0 + int(0.06 * Hh) - top) * k, flowersY=(bottom - (r0 + int(0.06 * Hh))) * k, rimY=(bottom - r0) * k, vaseW=2 * vw * k, profile=prof))
    print(key, 'top', top, 'bottom', bottom, 'cx', cx, 'max half-width m', round(max(w) * k, 3), 'rim y', round((bottom - r0) * k, 3))
json.dump(out, open('arrangements.json', 'w'))
