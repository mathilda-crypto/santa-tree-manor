// The furniture sets made in Blender for the side rooms (5 Dec): st/rooms/Kitchen_Set.json and Salon_Set.json. Each piece is a
// named node; place() clones it into the room and gives each part the room's own material by name (K_oak -> M.oak, S_cover ->
// M.cover), so the fabrics, woods and stone keep the textures and colours drawn in the browser.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
const cache = {};
export function load(name, dir = 'rooms') {
  return cache[name] || (cache[name] = fetch(`st/${dir}/${name}.json`).then(r => r.json()).then(j => new Promise((res, rej) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => res(g.scene), rej);
  })));
}
// returns place(piece, x, y, z, ry = 0, scale = 1, over = {}): a promise of the placed copy
export function placer(set, parent, M) {
  return (piece, x, y, z, ry = 0, s = 1, over = {}) => load(set).then(sc => {
    const src = sc.getObjectByName(piece); if (!src) { console.warn('missing piece', piece); return null; }
    const o = src.clone(true); o.position.set(x, y, z); o.rotation.set(0, ry, 0);
    if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s);
    o.traverse(m => { if (!m.isMesh) return; const k = (m.material.name || '').replace(/^[KS]_/, ''); m.material = over[k] || M[k] || m.material; });
    parent.add(o); return o;
  });
}
