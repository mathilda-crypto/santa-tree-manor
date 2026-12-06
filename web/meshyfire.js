// Mathilda's Meshy fireplace (5 Dec evening): stacked slate, a raised hearth, a rough oak mantel with candles and a willow
// wreath; the fire is painted into its texture, with a warm flickering light in front of it.
// Made with Meshy (1.8 M triangles → 62 k, textures 1024 px). Blender: fire3d/meshy_fireplace.blend → st/hall/Meshy_Fireplace.json.
// The model is centred on 0 (1.37 wide, 1.90 tall, 0.73 deep), its front towards +z.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

let src = null;
const load = () => src || (src = fetch('st/hall/Meshy_Fireplace.json').then(r => r.json()).then(j => new Promise((ok, no) => {
  const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => ok(g.scene), no);
})));
export const W = 1.372, H = 1.904, D = 0.73;
// the firebox, in model units from the floor and the back: centre x, bottom y, top y, z of the fire
export const BOX = { x: -0.03, y0: 0.5, y1: 0.95, z: 0.38 };

// place(parent, s): the fireplace at scale s, standing on y = 0 with its back at z = 0 of the parent
export function place(parent, s) {
  const g = new THREE.Group(); parent.add(g);
  const flames = [];
  const ready = load().then(scn => {
    const m0 = scn.clone(true); m0.scale.setScalar(s); m0.position.set(0, 0.952 * s, 0.366 * s); g.add(m0);
    m0.traverse(m => { if (!m.isMesh) return; const o = m.material; if (o.map) o.map.colorSpace = THREE.SRGBColorSpace;
      m.material = new THREE.MeshLambertMaterial({ map: o.map, normalMap: o.normalMap || null, emissive: 0xffffff, emissiveMap: o.map, emissiveIntensity: 0.4 }); });
    // 5 Dec (evening): no added flames (they looked like paper over the painted fire); only the warm light flickers
  }).catch(e => console.warn('meshy fireplace', e));
  return { group: g, flames, ready, frontZ: D * s, width: W * s };
}
export function flicker(f, t, on = true) {
  for (const { o, base, ph } of f.flames) { o.visible = on; if (!on) continue; const k = 0.75 + 0.3 * Math.sin(t * (6.1 + ph) + ph) + 0.1 * Math.sin(t * 13.3 + ph * 2); o.scale.y = k; o.position.y = base + 0.11 * (k - 1) * 0.5; }
}
