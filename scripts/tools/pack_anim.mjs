// Pack an animated Blender GLB (no textures) for the manor: weld, dedup, prune, meshopt geometry and animation,
// then gzip and base64 it into {"gz": ...} JSON (index.html unpacks it). Prints the bounds, node names and clips.
// Usage: node pack_anim.mjs in.glb out.json
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, dedup, prune, meshopt, getBounds } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import fs from 'fs'; import zlib from 'zlib';

const [src, out] = process.argv.slice(2);
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(src);
const root = doc.getRoot();
console.log('bounds', JSON.stringify(getBounds(root.listScenes()[0])));
console.log('clips', root.listAnimations().map(a => a.getName()).join(' | '));
console.log('nodes', root.listNodes().length, 'meshes', root.listMeshes().length, 'materials', root.listMaterials().map(m => m.getName()).join(', '));
for (const mesh of root.listMeshes()) for (const prim of mesh.listPrimitives())
  for (const sem of prim.listSemantics()) if ((process.env.KEEP_COLOR ? /^(TANGENT|TEXCOORD_)/ : /^(TANGENT|COLOR_|TEXCOORD_)/).test(sem))   /* 9 Dec: KEEP_COLOR=1 keeps vertex colours (the tickle plant) */ prim.setAttribute(sem, null);
await doc.transform(dedup(), weld(), prune({ keepLeaves: true }), meshopt({ encoder: MeshoptEncoder, level: process.env.MO_LEVEL || 'medium' }));
const glb = await io.writeBinary(doc);
const gz = zlib.gzipSync(Buffer.from(glb), { level: 9 });
fs.writeFileSync(out, '{"gz":"' + gz.toString('base64') + '"}');
console.log('glb', glb.byteLength, 'gz json', fs.statSync(out).size);
