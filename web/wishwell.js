// The wishing well (7 Dec): Mathilda's Manor Wishing Well (Blender: rooms/well_7dec/Manor_Wishing_Well_3D.blend), at the end of a
// glade that opens off the garden behind the decorated spruce. Its own 6-second loop plays: the bucket swings, ice and snow
// float on the water, golden ripples travel and little wish lights rise.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
let mixer = null;
export function build(scene, x, z, ry) {
  fetch('st/rooms/Wishing_Well.json').then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', ok, no);
  })).then(gl => {
    const o = gl.scene; o.name = 'Wishing_Well'; o.position.set(x, 0, z); o.rotation.y = ry; scene.add(o);
    o.traverse(m => { if (!m.isMesh) return; const mt = m.material;   // lit a little from within, so it reads at night like the rest of the garden
      if (!mt.emissive || mt.emissive.getHex() === 0) { if (mt.emissive) mt.emissive = mt.color.clone().multiplyScalar(0.22); } });
    const glow = new THREE.PointLight(0xffc477, 5, 9, 1.6); glow.position.set(x, 2.4, z); scene.add(glow);   // the lantern under its roof
    if (gl.animations[0]) { mixer = new THREE.AnimationMixer(o); mixer.clipAction(gl.animations[0]).play(); }
  }).catch(e => console.warn('wishing well', e));
}
export function tick(dt) { if (mixer) mixer.update(dt); }
