// Pack web_export/hall.glb for the walkthrough: drop what the page never uses, compress the geometry (meshopt)
// and the baked textures (WebP), and write model/hall.json (+ .webp files).
// The claude.ai artifact host does not serve .glb/.bin, so the geometry sits base64-encoded inside the JSON;
// web/app.js turns it back into a GLB in memory.
// Usage: node pack.mjs hall.glb ../../web/model [quality=80] [maxTexture=4096]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, dedup, prune, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs'; import path from 'path';

const [src, outDir, q = '80', maxTex = '4096'] = process.argv.slice(2);
// materials the page lights itself (reflections): they keep their normals. Keep in step with REFLECT in web/app.js.
const KEEP_NORMALS = new Set(['Oak_Floor', 'Marble_Floor', 'Marble_Top', 'Santa_Red_Lacquer', 'Walnut', 'Inlay_Burgundy']);
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(src);
for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) {
  const mat = prim.getMaterial(), name = mat ? mat.getName().replace(/\.\d+$/, '') : '';
  const baked = !!(mat && mat.getBaseColorTexture());
  if (baked && !KEEP_NORMALS.has(name)) prim.setAttribute('NORMAL', null);     // shown unlit: the light is in the texture
  if (!baked) prim.setAttribute('TEXCOORD_0', null);
  for (const sem of prim.listSemantics()) if (/^(TANGENT|COLOR_|TEXCOORD_[1-9])/.test(sem)) prim.setAttribute(sem, null);
}
// The parts of a baked texture that no surface uses are black. Fill them with the colours next to them (push-pull),
// so thin pieces such as glazing bars and bevels never pick up black when the texture is filtered or seen from far away.
function fillEmpty(px, w, h, dark = 3) {
  const valid = new Uint8Array(w * h); let any = false, all = true;
  for (let i = 0; i < w * h; i++) { const v = px[i * 3] > dark || px[i * 3 + 1] > dark || px[i * 3 + 2] > dark; valid[i] = v ? 1 : 0; any ||= v; all &&= v; }
  if (!any || all || w < 2 || h < 2) return valid;
  const w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2), small = new Uint8Array(w2 * h2 * 3);
  for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      const X = x * 2 + dx, Y = y * 2 + dy; if (X >= w || Y >= h) continue; const i = Y * w + X;
      if (valid[i]) { r += px[i * 3]; g += px[i * 3 + 1]; b += px[i * 3 + 2]; n++; }
    }
    if (n) { const o = (y * w2 + x) * 3; small[o] = Math.max(dark + 1, r / n); small[o + 1] = g / n; small[o + 2] = b / n; }
  }
  fillEmpty(small, w2, h2, dark);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (valid[i]) continue; const o = ((y >> 1) * w2 + (x >> 1)) * 3;
    px[i * 3] = small[o]; px[i * 3 + 1] = small[o + 1]; px[i * 3 + 2] = small[o + 2];
  }
  return valid;
}
// Small holes first: let the surrounding colour grow into them a pixel at a time, so a pinhole in a bright surface
// is patched from that surface and not from whatever lies further away in the texture.
function growInto(px, w, h, dark, passes) {
  let valid = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) valid[i] = (px[i * 3] > dark || px[i * 3 + 1] > dark || px[i * 3 + 2] > dark) ? 1 : 0;
  for (let p = 0; p < passes; p++) {
    const next = valid.slice(); let changed = 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (valid[i]) continue;
      let r = 0, g = 0, b = 0, n = 0;
      for (const j of [i - 1, i + 1, i - w, i + w]) if (valid[j]) { r += px[j * 3]; g += px[j * 3 + 1]; b += px[j * 3 + 2]; n++; }
      if (n) { px[i * 3] = Math.max(dark + 1, r / n); px[i * 3 + 1] = g / n; px[i * 3 + 2] = b / n; next[i] = 1; changed++; }
    }
    valid = next; if (!changed) break;
  }
}
// Hairline shadows and stray dark texels (a few pixels wide) turn into black dashes and blobs once the texture is filtered.
// Find them with a morphological closing of the brightness and blank them, so growInto() patches them from their surroundings.
// Shadows wider than the window are left exactly as they were.
function dropThinDark(px, w, h, r, minDiff) {
  const n = w * h, lum = new Uint8Array(n), a = new Uint8Array(n), b = new Uint8Array(n);
  for (let i = 0; i < n; i++) lum[i] = Math.max(px[i * 3], px[i * 3 + 1], px[i * 3 + 2]);
  const pass = (src, dst, horizontal, isMax) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let m = isMax ? 0 : 255;
      for (let k = -r; k <= r; k++) {
        const X = horizontal ? Math.min(w - 1, Math.max(0, x + k)) : x, Y = horizontal ? y : Math.min(h - 1, Math.max(0, y + k));
        const v = src[Y * w + X]; if (isMax ? v > m : v < m) m = v;
      }
      dst[y * w + x] = m;
    }
  };
  pass(lum, a, true, true); pass(a, b, false, true); pass(b, a, true, false); pass(a, b, false, false);   // b = closing(lum)
  let cut = 0;
  for (let i = 0; i < n; i++) if (lum[i] > 0 && b[i] - lum[i] > minDiff) { px[i * 3] = px[i * 3 + 1] = px[i * 3 + 2] = 0; cut++; }
  return cut;
}
// baked light is smooth: take the render grain out of the plain-coloured surfaces (it also makes the files much smaller),
// but leave the surfaces that carry a real pattern alone
const DETAIL = new Set(['Oak_Floor', 'Check_Blue', 'Marble_Top', 'Marble_Floor', 'Fir_Green', 'Fir_Green_Light']);
for (const mat of doc.getRoot().listMaterials()) {
  const tex = mat.getBaseColorTexture(); if (!tex) continue;
  const name = mat.getName().replace(/\.\d+$/, '');
  const { data, info } = await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  // surfaces shut in behind others bake (near) black; nothing you can see in this bright hall is that dark, so treat them as empty too
  const dark = /^Fir_/.test(name) ? 3 : 26;
  if (!DETAIL.has(name)) dropThinDark(data, info.width, info.height, 3, 34);
  growInto(data, info.width, info.height, dark, 8);
  fillEmpty(data, info.width, info.height, dark);
  let im = sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } });
  if (info.width > +maxTex) im = im.resize(+maxTex, +maxTex);
  if (!DETAIL.has(name)) im = im.median(3).blur(0.8);
  tex.setImage(new Uint8Array(await im.webp({ quality: DETAIL.has(name) ? +q : Math.max(60, +q - 8), effort: 6 }).toBuffer())).setMimeType('image/webp');
}
await doc.transform(
  weld(), dedup(), prune(),
  meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 15, quantizeTexcoord: 13, quantizeNormal: 8 })
);
const { json, resources } = await io.writeJSON(doc, { basename: 'hall' });
fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) if (/^(h_tex_|hall).*\.(jpg|png|webp|json)$/.test(f)) fs.unlinkSync(path.join(outDir, f));
let texBytes = 0, binBytes = 0;
json.images?.forEach((im, i) => {
  const ext = path.extname(im.uri), name = `h_tex_${i}${ext}`;
  fs.writeFileSync(path.join(outDir, name), resources[im.uri]); texBytes += resources[im.uri].byteLength; im.uri = name;
});
for (const b of json.buffers) if (b.uri) { binBytes += resources[b.uri].byteLength; b.uri = 'data:application/octet-stream;base64,' + Buffer.from(resources[b.uri]).toString('base64'); }
if (!json.buffers[0].uri) throw new Error('expected the geometry in buffer 0');
fs.writeFileSync(path.join(outDir, 'hall.json'), JSON.stringify(json));
console.log(`geometry ${(binBytes / 1e6).toFixed(2)} MB (hall.json ${(fs.statSync(path.join(outDir, 'hall.json')).size / 1e6).toFixed(2)} MB), textures ${(texBytes / 1e6).toFixed(2)} MB in ${json.images?.length || 0} files`);
