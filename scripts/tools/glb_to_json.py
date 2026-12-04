"""Convert a .glb into a glTF .json (geometry embedded as base64) plus separate .jpg textures.

The claude.ai artifact host does not serve .glb/.bin files, so the walkthrough loads
model/<name>.json and decodes the geometry itself (see fetchWithProgress/toGLB in web/app.js).

Usage: python3 glb_to_json.py input.glb web/model/hall.json h_tex_
Tip: run `npx gltf-transform weld in.glb a.glb && npx gltf-transform quantize a.glb b.glb` first.
"""
import json, struct, base64, os, sys

src, dst, prefix = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else "tex_")
outdir = os.path.dirname(dst) or "."
b = open(src, "rb").read()
assert b[:4] == b"glTF", "not a GLB file"
off, chunks = 12, []
while off < len(b):
    ln, typ = struct.unpack("<II", b[off:off + 8]); chunks.append((typ, b[off + 8:off + 8 + ln])); off += 8 + ln
j = json.loads(chunks[0][1]); bin_ = chunks[1][1]; bvs = j["bufferViews"]; img_bv = set()
for i, im in enumerate(j.get("images", [])):
    bv = bvs[im["bufferView"]]; s = bv.get("byteOffset", 0); data = bin_[s:s + bv["byteLength"]]
    ext = "jpg" if im.get("mimeType") == "image/jpeg" else "png"
    name = f"{prefix}{i}.{ext}"; open(os.path.join(outdir, name), "wb").write(data)
    img_bv.add(im["bufferView"]); del im["bufferView"]; im.pop("mimeType", None); im["uri"] = name
newbin, remap, newbvs = bytearray(), {}, []
for i, bv in enumerate(bvs):
    if i in img_bv: continue
    s = bv.get("byteOffset", 0); data = bin_[s:s + bv["byteLength"]]
    while len(newbin) % 4: newbin.append(0)
    nbv = dict(bv); nbv["byteOffset"] = len(newbin); newbin += data; remap[i] = len(newbvs); newbvs.append(nbv)
for a in j["accessors"]:
    if "bufferView" in a: a["bufferView"] = remap[a["bufferView"]]
j["bufferViews"] = newbvs
j["buffers"] = [{"byteLength": len(newbin), "uri": "data:application/octet-stream;base64," + base64.b64encode(bytes(newbin)).decode()}]
open(dst, "w").write(json.dumps(j, separators=(",", ":")))
print("wrote", dst, round(os.path.getsize(dst) / 1e6, 2), "MB")
