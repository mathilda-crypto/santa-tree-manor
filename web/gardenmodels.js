// The garden pieces modelled in Blender (5 Dec, scripts/blender/garden_a.py): the iron path lantern, the decorated snowy
// spruce, the stone urn with winter flowers and the Christmas wreath. They replace the simple shapes in the garden.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as Cafe from './cafe.js';

function load(name) {
  return fetch('st/garden/' + name + '.json').then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => ok(g.scene), no);
  }));
}
// cut-out cards (needles, snow) want alpha clipping, not blending
function tune(root, { glass } = {}) {
  root.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material, n = m.name || '';
    if (glass && n.startsWith('Lantern_Glass')) { o.material = glass; return; }
    if (m.map) { m.alphaTest = 0.5; m.transparent = false; m.side = THREE.DoubleSide; }
    if (n.startsWith('Snow')) { m.color.multiplyScalar(1.05); m.emissive = new THREE.Color(0x1a2030); }
    if (n.startsWith('Spruce_Needles')) m.emissive = new THREE.Color(0x020604);
    if (n.startsWith('Candle_Flame')) m.emissiveIntensity = 3;
    if (n.startsWith('Lantern_Glass') && !glass) { m.emissive = new THREE.Color(1.0, 0.42, 0.06); m.emissiveIntensity = 2.2; }
  });
  return root;
}
const place = (src, parent, x, y, z, s = 1, ry = 0, sy = s) => { const g = src.clone(); g.position.set(x, y, z); g.scale.set(s, sy, s); g.rotation.y = ry; parent.add(g); return g; };

// lanterns: [Vector3 of the glass]; trees: [[x, z, h]]; spots: from buildFacade
export function build(garden, { lanterns, glass, trees, spots, rnd, onAdded }) {
  load('Lantern_Post').then(src => { tune(src, { glass }); for (const v of lanterns) onAdded(place(src, garden, v.x, 0, v.z, 1, rnd() * 6, v.tall || 1));   /* 11 Dec: v.tall – the pair before the mailbox and the sign stands twice as tall */ }).catch(e => console.warn('lantern', e));
  load('Spruce_Hero').then(src => { tune(src); for (const [x, z, h] of trees) onAdded(place(src, garden, x, 0, z, h, rnd() * 6)); }).catch(e => console.warn('spruce', e));
  load('Garden_Urn').then(src => { tune(src); for (const u of spots.urns) onAdded(place(src, garden, u.x, u.y, u.z, u.s, rnd() * 6)); }).catch(e => console.warn('urn', e));
  load('Window_Box').then(src => { tune(src); for (const b of spots.boxes) onAdded(place(src, garden, b.x, b.y, b.z, 1, b.ry || 0)); }).catch(e => console.warn('box', e));
  if (spots.garland) load('Door_Garland').then(src => { tune(src); onAdded(place(src, garden, 0, 0, 0, 1)); }).catch(e => console.warn('garland', e));
  if (spots.sled) load('Kick_Sled').then(src => { tune(src); const o = place(src, garden, spots.sled.x, 0, spots.sled.z, 1, spots.sled.ry ?? 0.12); spots.sledObj = o; onAdded(o); }).catch(e => console.warn('sled', e));
  if (spots.parasol) load('Parasol_Set').then(src => { tune(src); Cafe.setup(src, garden, spots.parasol, onAdded); }).catch(e => console.warn('parasol', e));   // 5 Dec: chairs and table can be arranged (cafe.js)
  load('Christmas_Wreath').then(src => { tune(src); for (const w of spots.wreaths) { const g = place(src, w.parent, w.x, w.y, w.z, w.s); if (w.parent === garden) onAdded(g); } }).catch(e => console.warn('wreath', e));
}
