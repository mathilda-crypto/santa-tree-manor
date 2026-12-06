// Mathilda's stone fireplace (5 Dec evening): fieldstone chimney breast, oak beam mantel, a wide low firebox with
// split logs and flames. Blender: fire3d/fireplace.blend → st/hall/Stone_Fireplace.json. Used in the hall and the salon.
// The model stands on y = 0, its back at z = -0.9 and its front (the hearth) towards +z; it is 3.35 m wide and 3.85 m tall.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

let src = null;
const load = () => src || (src = fetch('st/hall/Stone_Fireplace.json').then(r => r.json()).then(j => new Promise((ok, no) => {
  const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => ok(g.scene), no);
})));
export const BACK = 0.9, MANTEL = 1.726, FRONT = 1.07;

// place(parent, s, top): the fireplace at scale s with its back at z = 0 of the parent; top (m, optional) stretches or
// squeezes the stone above the mantel so the chimney breast ends there (under a stair, or at the ceiling).
export function place(parent, s, top) {
  const g = new THREE.Group(); g.scale.setScalar(s); g.position.z = BACK * s; parent.add(g);
  const flames = [];
  const ready = load().then(scn => {
    scn.updateMatrixWorld(true);
    const k = top ? (top / s - 1.8) / (3.85 - 1.8) : 1;
    scn.traverse(m => {
      if (!m.isMesh) return;
      const a = m.geometry.attributes.position, n = m.geometry.attributes.normal, P = new Float32Array(a.count * 3), N = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++) { P.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3); if (n) N.set([n.getX(i), n.getY(i), n.getZ(i)], i * 3); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); if (n) geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      if (m.geometry.index) geo.setIndex(m.geometry.index.clone());
      geo.applyMatrix4(m.matrixWorld);
      if (k !== 1) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 1.8) p.setY(i, 1.8 + (y - 1.8) * k); } }
      const name = m.material.name || '', c = m.material.color.clone().multiplyScalar(/Firebrick/i.test(name) ? 0.45 : 1), fire = /flame/i.test(name);
      const mat = fire ? new THREE.MeshBasicMaterial({ color: c.multiplyScalar(/core/i.test(name) ? 1.6 : 1.3), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
        : new THREE.MeshLambertMaterial({ color: c, emissive: c.clone().multiplyScalar(/Firebrick|Charred|iron/i.test(name) ? 0.15 : 0.42) });
      const o = new THREE.Mesh(geo, mat); o.name = name; g.add(o);
      if (fire) { geo.computeBoundingBox(); flames.push({ o, base: geo.boundingBox.min.y, ph: flames.length * 1.7 }); }
    });
  }).catch(e => console.warn('stone fireplace', e));
  return { group: g, flames, ready, mantelY: MANTEL * s, frontZ: (BACK + FRONT) * s };
}
// the flames flicker (and can be put out)
export function flicker(f, t, on = true) {
  for (const { o, base, ph } of f.flames) { o.visible = on; if (!on) continue; const k = 0.82 + 0.18 * Math.sin(t * (6.1 + ph) + ph) + 0.07 * Math.sin(t * 13.3 + ph * 2); o.scale.y = k; o.position.y = base * (1 - k); }
}
