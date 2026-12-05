// Curtain colours (5 Dec): gold as standard and five more, chosen in the remote for the whole house. The side rooms' curtains
// get a new pleated fabric drawn in the colour; the hall's curtains are baked with their light, so they are tinted towards
// the colour instead (the tint is measured against the gold in the baked picture).
import * as THREE from 'three';
const KEY = 'stm-manor-curtains';
export const COLOURS = [
  { key: 'red', name: 'Deep red', hex: '#8e1f2a' }, { key: 'sage', name: 'Sage green', hex: '#7f9a76' }, { key: 'blue', name: 'Midnight blue', hex: '#2b4272', k: 0.55 },
  { key: 'rose', name: 'Dusty rose', hex: '#c98f93' }, { key: 'ivory', name: 'Cream', hex: '#efe6d2' }];
let cur = ''; try { cur = localStorage.getItem(KEY) || ''; } catch (e) {}
let sides = [], hall = [], hallAvg = null, refresh = () => {};
function fabric(hex) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'), col = new THREE.Color(hex);
  const dk = col.clone().multiplyScalar(0.72).getStyle(), lt = col.clone().lerp(new THREE.Color(1, 1, 1), 0.22).getStyle();
  const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, dk); gr.addColorStop(0.5, lt); gr.addColorStop(1, dk); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,245,230,${rnd() * 0.06})`; g.fillRect(rnd() * 64, rnd() * 256, 1, 4 + rnd() * 10); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function get() { return cur; }
export function set(k) { cur = k; try { localStorage.setItem(KEY, k); } catch (e) {} apply(); }
function apply() {
  const c = COLOURS.find(x => x.key === cur);
  for (const { mat: side, std: sideStd } of sides) { if (side.map && side.map !== sideStd.map) side.map.dispose(); if (c) { side.map = fabric(c.hex); side.color.set(0xffffff); side.emissive.set(new THREE.Color(c.hex).multiplyScalar(0.45)); } else { side.map = sideStd.map; side.color.copy(sideStd.color); side.emissive.copy(sideStd.emissive); }
    if (side.userData.sheer) side.opacity = c ? 0.9 : 0.5; side.needsUpdate = true; }
  if (hall.length && hallAvg) {
    const t = new THREE.Color(1, 1, 1);
    if (c) { const want = new THREE.Color(c.hex); t.setRGB(Math.min(8, want.r / hallAvg.r), Math.min(8, want.g / hallAvg.g), Math.min(8, want.b / hallAvg.b)).multiplyScalar(0.85 * (c.k || 1)); }
    hall.forEach(m => m.userData.tint = t); refresh();
  }
}
export function sideReady(mat) { sides.push({ mat, std: { map: mat.map, color: mat.color.clone(), emissive: mat.emissive.clone() } }); apply(); }
// the hall's baked curtain materials; refresh() re-applies the hall's light (lights.js multiplies in the tint)
export function hallReady(mats, refreshFn) {
  hall = mats; refresh = refreshFn; if (!mats.length) return;
  const img = mats[0].map && mats[0].map.image;
  const measure = () => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; let r = 0, gg = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; hallAvg = new THREE.Color().setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace); apply(); };
  if (img && (img.complete || img.width)) { try { measure(); } catch (e) { hallAvg = new THREE.Color(0.6, 0.4, 0.12); apply(); } } else { hallAvg = new THREE.Color(0.6, 0.4, 0.12); apply(); }
}
