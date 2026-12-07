// 7 Dec: the dark wood of the deck round the manor (outside in the garden, and seen through the kitchen's windows and garden doors)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
let tex = null;
export function deckTex() {
  if (tex) return tex;
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); let s = 77; const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 8; i++) { const v = 0.85 + r() * 0.3; g.fillStyle = `rgb(${62 * v | 0},${38 * v | 0},${24 * v | 0})`; g.fillRect(0, i * 32, 256, 32);   // planks of dark walnut-brown
    for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(20,10,4,${0.15 + r() * 0.2})`; g.lineWidth = 1; g.beginPath(); const y = i * 32 + 3 + r() * 26; g.moveTo(0, y); for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + Math.sin(x / 40 + k) * 1.5); g.stroke(); }
    g.fillStyle = 'rgba(10,5,2,.8)'; g.fillRect(0, i * 32, 256, 2); g.fillStyle = 'rgba(10,5,2,.7)'; g.fillRect((r() * 256) | 0, i * 32, 2, 32); }
  tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8; return tex;
}
export function deckMat(rx = 1, ry = 1) { const t = deckTex().clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, emissive: 0x2a170b }); }
// a dark wood railing from (x0,z0) to (x1,z1) on a deck at height y0: posts every ~1.2 m, a handrail and two lower rails
let railM = null;
export function railing(parent, x0, z0, x1, z1, y0 = 0) {
  if (!railM) railM = deckMat(0.3, 1);
  const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0), n = Math.max(1, Math.round(L / 1.2)), gs = [];
  const at = (g, u, y) => { g.translate(u - L / 2, y, 0); return g; };
  for (let i = 0; i <= n; i++) gs.push(at(new THREE.BoxGeometry(0.1, 1.0, 0.1), i * L / n, 0.5));
  gs.push(at(new THREE.BoxGeometry(L + 0.1, 0.07, 0.14), L / 2, 1.0), at(new THREE.BoxGeometry(L, 0.05, 0.06), L / 2, 0.62), at(new THREE.BoxGeometry(L, 0.05, 0.06), L / 2, 0.25));
  const m = new THREE.Mesh(mergeGeometries(gs), railM); m.position.set((x0 + x1) / 2, y0, (z0 + z1) / 2); m.rotation.y = -ang; parent.add(m); return m;
}
