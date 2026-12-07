// The stone fireplace in the hall (5 Dec), after Mathilda's picture but neater: dressed stone in regular courses, a
// weathered oak beam for a mantel, a pale stone hearth, a black steel frame round the firebox, and a fire that flickers.
// It stands against the side of the right-hand staircase, facing into the hall.
import * as THREE from 'three';
import * as Lights from './lights.js';

import * as Fire from './meshyfire.js';   // 5 Dec (evening): the Meshy fireplace (stonefire.js was the one before)
import { obstacles } from './siderooms.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
let bowl = null, bowlMix = null, lastT = 0, wreath = null;
export const santaRef = { g: null };
export const SANTA = { x: -5.35, z: -2.05, ry: Math.PI / 2, s: 1.0 };   // 6 Dec: by the sofa (the sofa stands at x -5.2, z -3.6)
export function bowlAt() { return bowl ? { x: bowl.position.x, z: bowl.position.z } : null; }
const WREATH = { x: -0.02, y: 1.62, s: 0.8 };   // in the fireplace's own metres: over the painted willow wreath
// 6 Dec (7 Dec: shared with the salon's fireplace): the spruce wreath with a red bow, and a second ring inside, over the Meshy fireplace's willow wreath
export function hangWreath(fp, k = 1) {   // k: this fireplace's size / the hall's (1.1)
  return fp.ready.then(() => fetch('st/garden/Christmas_Wreath.json')).then(r => r.json()).then(j => new Promise(ok => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => {
      const w = gl.scene; w.traverse(o => { if (o.isMesh && o.material) { o.material = o.material.clone(); if (o.material.emissive) o.material.emissive.setHex(0x141a12); } });
      // find the face of the chimney breast where the willow wreath hangs: a ray straight at it from the front
      fp.group.updateWorldMatrix(true, true); const ray = new THREE.Raycaster(), o = new THREE.Vector3(0, (WREATH.y * k), 3).applyMatrix4(fp.group.matrixWorld), tgt = new THREE.Vector3(0, (WREATH.y * k), 0).applyMatrix4(fp.group.matrixWorld);
      ray.set(o, tgt.clone().sub(o).normalize()); const hit = ray.intersectObject(fp.group, true)[0];
      const zf = hit ? fp.group.worldToLocal(hit.point.clone()).z : 0.5;
      w.position.set((WREATH.x * k), (WREATH.y * k), zf + 0.12);   /* in front of the willow wreath, which stands off the stone */ w.scale.setScalar((WREATH.s * k)); fp.group.add(w);
      const inner = w.clone(true); inner.scale.setScalar((WREATH.s * k) * 0.68); inner.position.z -= 0.012; inner.position.y += 0.01; inner.traverse(o => { if (o.isMesh && /bow|ribbon|red/i.test((o.material && o.material.name || '') + o.name)) o.visible = false; }); fp.group.add(inner); ok(w); }); }))   // a second, smaller ring of spruce inside: thick and full, no willow showing
  .catch(e => console.warn('fire wreath', e));
}
// a glow under a door on a side wall of the hall (x = the wall, z = the door's middle, dir = +1 if the hall is towards +x)
const glows = [];
function doorLight(scene, x, z, dir, col, w) {
  const k = document.createElement('canvas'); k.width = 256; k.height = 128; const q = k.getContext('2d'), gr = q.createRadialGradient(128, 0, 4, 128, 0, 128);
  gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 256, 128);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.5, 1.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: col.clone().multiplyScalar(2.2) }));
  pool.rotation.x = -Math.PI / 2; pool.rotation.z = dir > 0 ? Math.PI / 2 : -Math.PI / 2; pool.position.set(x + dir * 0.65, 0.012, z); scene.add(pool);
  const line = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, 0.05), new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(1.8), toneMapped: false })); line.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; line.position.set(x + dir * 0.13, 0.025, z); scene.add(line);
  const light = new THREE.PointLight(col, 1.2, 4, 1.6); light.position.set(x + dir * 0.6, 0.4, z); scene.add(light);
  glows.push({ pool, line, light, ph: Math.random() * 6 });
}
let fp = null, light = null, on = true;
function tex(src, rx, ry, rot = 0) { const t = new THREE.TextureLoader().load(src); t.colorSpace = THREE.SRGBColorSpace; t.rotation = rot; t.center.set(0.5, 0.5); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
// a box whose uvs are in metres (so the stone keeps its size on every face)
function boxM(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const [a, b] = ax > 0.5 ? [d, h] : ay > 0.5 ? [w, d] : [w, h]; uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b); }
  return g;
}
export function build({ scene, env, colliders }) {
  // 5 Dec (evening): Mathilda's 3D stone fireplace (stonefire.js) in place of the built one, sized to fit under the stairs
  const X = 6.92, Z = -5.45, S = 1.1;
  const g = new THREE.Group(); g.position.set(X, 0, Z); g.rotation.y = -Math.PI / 2; scene.add(g);   // local +z faces into the hall (-x)
  fp = Fire.place(g, S);
  obstacles.push({ x0: X - fp.frontZ + 0.05, x1: X, z0: Z - fp.width / 2, z1: Z + fp.width / 2, level: 0 });
  light = new THREE.PointLight(0xff8a3a, 3, 6, 1.8); light.position.set(X - 1.3, 0.75, Z); scene.add(light);
  // 6 Dec: a dog's water bowl on the floor beside the hearth (Mathilda's model, st/hall/Dog_Bowl.json)
  fetch('st/hall/Dog_Bowl.json').then(r => r.json()).then(j => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => {
      const b = gl.scene; b.position.set(X - 0.5, 0.005, Z + fp.width / 2 + 0.28); b.rotation.y = -0.6; b.scale.setScalar(1.38);   /* 6 Dec: 20% bigger */ scene.add(b); bowl = b;
      b.traverse(o => { if (!o.isMesh) return; const n = o.material.name || '';
        if (/water/i.test(n)) { o.material = new THREE.MeshPhongMaterial({ color: 0x9cc9dd, transparent: true, opacity: 0.55, shininess: 120, specular: 0xffffff, depthWrite: false }); o.renderOrder = 2; }
        else if (o.material.emissive) o.material.emissive.setHex(0x222222); });
      if (gl.animations[0]) { bowlMix = new THREE.AnimationMixer(b); bowlMix.clipAction(gl.animations[0]).play(); }
    }); }).catch(e => console.warn('dog bowl', e));
  // 6 Dec: the Nordic Santa and his teddy (Mathilda's model, st/hall/Nordic_Santa.json) beside the velvet sofa, facing the hall
  fetch('st/hall/Nordic_Santa.json').then(r => r.json()).then(j => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => {
      const m = gl.scene; m.position.set(SANTA.x, 0.005, SANTA.z); m.rotation.y = SANTA.ry; m.scale.setScalar(SANTA.s); scene.add(m);
      m.traverse(o => { if (o.isMesh && o.material.emissive) o.material.emissive.setHex(0x1c1814); });
      santaRef.g = m;   // 7 Dec: movable now (furniture.js), so it blocks the way wherever it stands
    }); }).catch(e => console.warn('nordic santa', e));
  // 6 Dec: spruce branches instead of the willow wreath: the garden's Christmas wreath (Blender), hung over the painted one
  hangWreath(fp).then(w => { wreath = w; });
  doorLight(scene, -9.375, -7.97, 1, new THREE.Color(1.0, 1.0, 0.97), 2.14);   // 6 Dec: white light under the kitchen doors
  doorLight(scene, 9.375, 0.38, -1, new THREE.Color(1.0, 0.68, 0.16), 2.4);    // and warm yellow under the Christmas salon's
  Lights.register({ id: 'hallFire', name: 'the fire', scene: 'boutique', meshes: Lights.hits(scene, [[X - 0.8, 0.45, Z, 0.6]]), set: v => { on = v; Fire.flicker(fp, 0, v); light.intensity = v ? 3 : 0; } });
  return g;
}
export function tick(t) {
  for (const g of glows) { const tw = 0.9 + 0.1 * Math.sin(t * 1.3 + g.ph); g.pool.material.opacity = tw; g.light.intensity = 1.8 * tw; }
  if (bowlMix) { bowlMix.update(Math.min(0.1, Math.max(0, t - lastT))); } lastT = t;
  if (!on || !fp) return;
  Fire.flicker(fp, t);
  if (light) light.intensity = 2.6 + 0.9 * Math.sin(t * 8.1) * Math.sin(t * 3.3);
}
