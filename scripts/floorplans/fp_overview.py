import json
from PIL import Image, ImageDraw
from fp_draw import font, NAVY, GOLD, GREY, INK
FP='/home/claude/fp/'; meta=json.load(open(FP+'meta.json'))
ROOMS = {'ground_all': [('The hall', -9.25, -10.05, 9.25, 5.8), ('Dining room', -18.5, -2.0, -9.5, 5.8), ('Kitchen', -18.5, -11.4, -9.5, -2.2), ('Christmas salon', 9.5, -2.0, 18.5, 5.8), ('Library', 9.5, -11.4, 18.5, -2.2), ('Studio', -8.9, -14.2, -1.45, -10.3), ('Lift', -1.2, -12.2, 1.2, -10.3), ('Stone room', 3.25, -13.25, 6.13, -10.3)],
         'upper_all': [('Balcony and galleries (open to the hall)', -10.69, -12.43, 10.69, 5.8), ('White bedroom', -18.5, -11.4, -10.9, -2.2), ('Travel room', -18.5, -2.0, -10.9, 5.8), ('X-In room', 10.9, -11.4, 18.5, -2.2), ('Think, Feel & Dream room', 10.9, -2.0, 18.5, 5.8)]}
TITLE = {'ground_all': 'Ground floor – overview', 'upper_all': 'Upstairs – overview'}
for rid, rooms in ROOMS.items():
    m = meta[rid]; X0, Z0, X1, Z1 = m['box']; img = Image.open(FP+rid+'.png').convert('RGB'); k = 1.3; img = img.resize((round(img.width*k), round(img.height*k)), Image.LANCZOS); ppm = m['ppm']*k
    PL, PT = 120, 210; S = Image.new('RGB', (img.width+2*PL, img.height+PT+160), (250,247,240)); S.paste(img, (PL, PT))
    ov = Image.new('RGBA', S.size, (0,0,0,0)); od = ImageDraw.Draw(ov); P = lambda x, z: (PL+(x-X0)*ppm, PT+(z-Z0)*ppm)
    for name, a, b, c, d in rooms:
        (x0, y0), (x1, y1) = P(a, b), P(c, d); od.rectangle([x0, y0, x1, y1], outline=(22,32,58,255), width=5)
    S = Image.alpha_composite(S.convert('RGBA'), ov).convert('RGB'); D = ImageDraw.Draw(S)
    for name, a, b, c, d in rooms:
        (x0, y0), (x1, y1) = P(a, b), P(c, d); cx, cy = (x0+x1)/2, (y0+y1)/2
        if name.startswith('Balcony'): cy = P(0, -9.4)[1]
        if name == 'The hall': cy = P(0, 3.5)[1]
        f = font(30 if (c-a) > 6 else 22, True, serif=True); tw = D.textlength(name, font=f)
        D.rounded_rectangle([cx-tw/2-14, cy-24, cx+tw/2+14, cy+24], 10, fill=(250,247,240), outline=GOLD, width=3); D.text((cx, cy), name, font=f, fill=NAVY, anchor='mm')
    D.text((PL, 50), TITLE[rid], font=font(48, True, serif=True), fill=NAVY)
    D.text((PL, 118), 'The Santa Tree Manor, seen from above with the ceilings removed. Back of the house at the top, front garden at the bottom, west on the left.', font=font(22), fill=GREY)
    yb = PT+img.height+60; D.rectangle([PL, yb, PL+5*ppm, yb+12], fill=INK); D.text((PL+5*ppm+14, yb+6), '5 m', font=font(22), fill=INK, anchor='lm'); D.text((PL+5*ppm+100, yb+6), '↓ Front garden', font=font(22, True), fill=NAVY, anchor='lm')
    S.save(FP+'plan-'+rid+'.png', optimize=True); print(rid, S.size)
