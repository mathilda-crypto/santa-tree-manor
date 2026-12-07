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
    words(scene, o);   // 7 Dec: The Well of Gratitude, swimming round on the water
  }).catch(e => console.warn('wishing well', e));
}
// 7 Dec: the words "The Well of Gratitude" float on the water in the golden colour of the ripple lines, swimming slowly round
// together, each letter bobbing a little on its own wave
let ring = null, letters = [], tt = 0;
function words(scene, o) {
  o.updateMatrixWorld(true);
  let water = null, best = 0, gold = null;
  o.traverse(m => { if (!m.isMesh) return; const n = (m.material.name || '') + ' ' + m.name;
    if (/water/i.test(n)) { const b = new THREE.Box3().setFromObject(m), sz = b.getSize(new THREE.Vector3()); if (sz.x * sz.z > best) { best = sz.x * sz.z; water = b; } }
    if (!gold && /ripple|gold|ring/i.test(n)) gold = m.material.color; });
  if (!water) return;
  const c = water.getCenter(new THREE.Vector3()), R = Math.min(water.max.x - water.min.x, water.max.z - water.min.z) / 2;
  const col = gold ? '#' + gold.clone().getHexString() : '#e3c27f';
  ring = new THREE.Group(); ring.position.set(c.x, water.max.y + 0.012, c.z); scene.add(ring);
  const T = 'The Well of Gratitude  ·  ', rad = R * 0.62, n = T.length, size = Math.min(0.28, (2 * Math.PI * rad / n) * 1.5);
  for (let i = 0; i < n; i++) {
    if (T[i] === ' ') continue;
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
    g.font = '600 100px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = col; g.shadowBlur = 14; g.fillStyle = col; g.fillText(T[i], 64, 70); g.shadowBlur = 0; g.fillText(T[i], 64, 70);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
    const a = -i / n * Math.PI * 2;   // round the ring with the tops of the letters inwards: upright and reading left to right on the side nearest you
    m.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad); m.rotation.set(-Math.PI / 2, 0, Math.PI / 2 - a); m.renderOrder = 4;
    ring.add(m); letters.push({ m, a, ph: i * 0.7 });
  }
}
export function tick(dt) {
  if (mixer) mixer.update(dt);
  if (!ring) return; tt += dt;
  ring.rotation.y -= dt * 0.12;   // swimming round together, slowly
  for (const L of letters) { const w = Math.sin(tt * 1.6 + L.ph); L.m.position.y = 0.006 * (1 + w); L.m.rotation.y = 0.05 * w; }   // each on its own little wave
}
export const _state = () => ring && { n: letters.length, pos: ring.position.toArray().map(v => +v.toFixed(2)) };
