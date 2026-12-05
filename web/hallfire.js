// The stone fireplace in the hall (5 Dec), after Mathilda's picture but neater: dressed stone in regular courses, a
// weathered oak beam for a mantel, a pale stone hearth, a black steel frame round the firebox, and a fire that flickers.
// It stands against the side of the right-hand staircase, facing into the hall.
import * as THREE from 'three';
import * as Lights from './lights.js';

import * as Stone from './stonefire.js';
import { obstacles } from './siderooms.js';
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
  const X = 6.92, Z = -5.45, S = 0.65;
  const g = new THREE.Group(); g.position.set(X, 0, Z); g.rotation.y = -Math.PI / 2; scene.add(g);   // local +z faces into the hall (-x)
  fp = Stone.place(g, S, 2.15);
  obstacles.push({ x0: X - fp.frontZ + 0.05, x1: X, z0: Z - 1.67 * S, z1: Z + 1.67 * S, level: 0 });
  // three pillar candles on the oak mantel
  const wax = new THREE.MeshLambertMaterial({ color: 0xf2ead8, emissive: 0x6a6252 }), flame = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.2, 0.45) });
  const put = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  const my = fp.mantelY, mz = (Stone.BACK + 0.83) * S;
  for (const [x, h] of [[-0.75, 0.22], [-0.62, 0.16], [0.7, 0.2]]) { put(new THREE.CylinderGeometry(0.04, 0.04, h, 16), wax, x, my + h / 2, mz); const f = put(new THREE.SphereGeometry(0.014, 8, 6), flame, x, my + h + 0.02, mz); f.scale.y = 1.8; }
  light = new THREE.PointLight(0xff8a3a, 3, 6, 1.8); light.position.set(X - 1.2, 0.6, Z); scene.add(light);
  Lights.register({ id: 'hallFire', name: 'the fire', scene: 'boutique', meshes: Lights.hits(scene, [[X - 0.8, 0.45, Z, 0.6]]), set: v => { on = v; Stone.flicker(fp, 0, v); light.intensity = v ? 3 : 0; } });
  return g;
}
export function tick(t) {
  if (!on || !fp) return;
  Stone.flicker(fp, t);
  if (light) light.intensity = 2.6 + 0.9 * Math.sin(t * 8.1) * Math.sin(t * 3.3);
}
