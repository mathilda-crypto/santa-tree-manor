// The stone fireplace in the hall (5 Dec), after Mathilda's picture but neater: dressed stone in regular courses, a
// weathered oak beam for a mantel, a pale stone hearth, a black steel frame round the firebox, and a fire that flickers.
// It stands against the side of the right-hand staircase, facing into the hall.
import * as THREE from 'three';
import * as Lights from './lights.js';

import * as Fire from './meshyfire.js';   // 5 Dec (evening): the Meshy fireplace (stonefire.js was the one before)
import { obstacles } from './siderooms.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
let bowl = null, bowlMix = null, lastT = 0;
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
      const b = gl.scene; b.position.set(X - 0.5, 0.005, Z + fp.width / 2 + 0.28); b.rotation.y = -0.6; b.scale.setScalar(1.15); scene.add(b); bowl = b;
      b.traverse(o => { if (!o.isMesh) return; const n = o.material.name || '';
        if (/water/i.test(n)) { o.material = new THREE.MeshPhongMaterial({ color: 0x9cc9dd, transparent: true, opacity: 0.55, shininess: 120, specular: 0xffffff, depthWrite: false }); o.renderOrder = 2; }
        else if (o.material.emissive) o.material.emissive.setHex(0x222222); });
      if (gl.animations[0]) { bowlMix = new THREE.AnimationMixer(b); bowlMix.clipAction(gl.animations[0]).play(); }
    }); }).catch(e => console.warn('dog bowl', e));
  Lights.register({ id: 'hallFire', name: 'the fire', scene: 'boutique', meshes: Lights.hits(scene, [[X - 0.8, 0.45, Z, 0.6]]), set: v => { on = v; Fire.flicker(fp, 0, v); light.intensity = v ? 3 : 0; } });
  return g;
}
export function tick(t) {
  if (bowlMix) { bowlMix.update(Math.min(0.1, Math.max(0, t - lastT))); } lastT = t;
  if (!on || !fp) return;
  Fire.flicker(fp, t);
  if (light) light.intensity = 2.6 + 0.9 * Math.sin(t * 8.1) * Math.sin(t * 3.3);
}
