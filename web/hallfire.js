// The stone fireplace in the hall (5 Dec), after Mathilda's picture but neater: dressed stone in regular courses, a
// weathered oak beam for a mantel, a pale stone hearth, a black steel frame round the firebox, and a fire that flickers.
// It stands against the side of the right-hand staircase, facing into the hall.
import * as THREE from 'three';
import * as Lights from './lights.js';

let flames = [], glow = null, light = null, on = true;
function tex(src, rx, ry, rot = 0) { const t = new THREE.TextureLoader().load(src); t.colorSpace = THREE.SRGBColorSpace; t.rotation = rot; t.center.set(0.5, 0.5); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
// a box whose uvs are in metres (so the stone keeps its size on every face)
function boxM(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const [a, b] = ax > 0.5 ? [d, h] : ay > 0.5 ? [w, d] : [w, h]; uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b); }
  return g;
}
export function build({ scene, env }) {
  const X = 6.92, Z = -5.45, W = 1.45, H = 2.0, D = 0.5;            // back against the staircase side (x 6.92), centred at z -5.45
  const g = new THREE.Group(); g.position.set(X, 0, Z); g.rotation.y = -Math.PI / 2; scene.add(g);   // local +z faces into the hall (-x)
  const stone = new THREE.MeshLambertMaterial({ map: tex('st/hall/stone_neat.webp', 1 / 0.95, 1 / 0.95), color: 0xffffff, emissive: 0x2a241e });
  const hearthM = new THREE.MeshStandardMaterial({ color: 0xb9b0a2, roughness: 0.8, emissive: 0x26221c });
  const oak = new THREE.MeshLambertMaterial({ map: tex('st/hall/reclaimed.webp', 1 / 0.5, 1 / 0.3, Math.PI / 2), emissive: 0x1c1610 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x15151a, metalness: 0.6, roughness: 0.4, envMap: env });
  const soot = new THREE.MeshBasicMaterial({ color: 0x140d09 });
  const put = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  const HB = 0.16, OW = 0.86, OH = 0.66, OY = HB + 0.16;                 // hearth height; the firebox opening
  // the chimney breast in pieces round the opening
  put(boxM(W, OY, D), stone, 0, OY / 2, D / 2);
  for (const s of [-1, 1]) put(boxM((W - OW) / 2, OH, D), stone, s * (OW / 2 + (W - OW) / 4), OY + OH / 2, D / 2);
  put(boxM(W, H - OY - OH, D), stone, 0, OY + OH + (H - OY - OH) / 2, D / 2);
  // the hearth slab, the steel frame and the dark firebox behind it
  put(boxM(W + 0.3, HB, D + 0.35), hearthM, 0, HB / 2, (D + 0.35) / 2);
  for (const [w, h, x, y] of [[OW + 0.08, 0.04, 0, OY + OH + 0.02], [OW + 0.08, 0.04, 0, OY - 0.02], [0.04, OH + 0.08, -OW / 2 - 0.02, OY + OH / 2], [0.04, OH + 0.08, OW / 2 + 0.02, OY + OH / 2]]) put(new THREE.BoxGeometry(w, h, 0.03), steel, x, y, D + 0.01);
  put(new THREE.BoxGeometry(OW, OH, 0.02), soot, 0, OY + OH / 2, 0.12);
  for (const s of [-1, 1]) put(new THREE.BoxGeometry(0.02, OH, D - 0.12), soot, s * (OW / 2 - 0.01), OY + OH / 2, 0.12 + (D - 0.12) / 2);
  put(new THREE.BoxGeometry(OW, 0.02, D - 0.12), soot, 0, OY + OH - 0.01, 0.12 + (D - 0.12) / 2);
  // logs, embers and flames
  const logM = new THREE.MeshLambertMaterial({ color: 0x4a3626, emissive: 0x1a0c04 });
  for (let i = 0; i < 4; i++) { const l = put(new THREE.CylinderGeometry(0.045, 0.05, 0.62, 8), logM, (i - 1.5) * 0.06, OY + 0.05 + (i % 2) * 0.07, 0.3 + (i % 2) * 0.04); l.rotation.z = Math.PI / 2 + (i - 1.5) * 0.12; }
  glow = put(new THREE.BoxGeometry(0.6, 0.03, 0.22), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 0.3, 0.03) }), 0, OY + 0.02, 0.3);
  for (let i = 0; i < 6; i++) { const f = put(new THREE.ConeGeometry(0.055, 0.3, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.42 + i * 0.05, 0.06), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }), -0.25 + i * 0.1, OY + 0.2, 0.3); flames.push(f); }
  // the oak beam mantel with three pillar candles
  put(boxM(W + 0.22, 0.17, 0.26), oak, 0, 1.22, D + 0.11);
  const wax = new THREE.MeshLambertMaterial({ color: 0xf2ead8, emissive: 0x6a6252 }), flame = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.2, 0.45) });
  for (const [x, h] of [[-0.55, 0.22], [-0.42, 0.16], [0.5, 0.2]]) { put(new THREE.CylinderGeometry(0.04, 0.04, h, 16), wax, x, 1.305 + h / 2, D + 0.12); const f = put(new THREE.SphereGeometry(0.014, 8, 6), flame, x, 1.305 + h + 0.02, D + 0.12); f.scale.y = 1.8; }
  light = new THREE.PointLight(0xff8a3a, 3, 6, 1.8); light.position.set(X - 0.9, 0.7, Z); scene.add(light);
  Lights.register({ id: 'hallFire', name: 'the fire', scene: 'boutique', meshes: Lights.hits(scene, [[X - 0.5, 0.65, Z, 0.55]]), set: v => { on = v; flames.forEach(f => f.visible = v); glow.visible = v; light.intensity = v ? 3 : 0; } });
  return g;
}
export function tick(t) {
  if (!on) return;
  for (let i = 0; i < flames.length; i++) { const f = flames[i], k = 0.7 + 0.4 * Math.sin(t * (5.7 + i * 0.7) + i * 1.9) + 0.15 * Math.sin(t * 12 + i); f.scale.set(1, k, 1); f.position.y = 0.32 + 0.16 * k; }
  if (light) light.intensity = 2.6 + 0.9 * Math.sin(t * 8.1) * Math.sin(t * 3.3);
}
