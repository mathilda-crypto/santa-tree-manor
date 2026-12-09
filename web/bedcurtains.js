// 9 Dec: the sheer drapes round the white bed can be drawn aside (Mathilda): at the opening, two arrows on the edges of the
// drapes; drag an arrow and that half slides round towards the side of the bed, gathering into soft folds about 30 cm wide.
// The drapes are the Blender canopy (st/bedroom/Bedroom_Set.json, mesh "Drapes"): their vertices are moved here, in code.
import * as THREE from 'three';
const KEY = 'stm-manor-bedcurtains';
const S = { mesh: null, base: null, th: null, band: null, eL: [], eR: [], k: [0, 0], arrows: [], drag: null, R: 2.8, y0: 0, ry: 0, cx: 0, cz: 0, dirty: true, plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0) };
const SIDE = Math.PI / 2, BAND = 0.1, AY = 1.15;   // where each half gathers (the side of the bed), band height, arrow height
try { const q = JSON.parse(localStorage.getItem(KEY) || 'null'); if (q && q.length === 2) S.k = q.map(v => Math.max(0, Math.min(1, +v || 0))); } catch (e) {}
function arrowTex(dir) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,250,240,.92)'; g.strokeStyle = '#c9a24e'; g.lineWidth = 6; g.beginPath(); g.roundRect(6, 14, 244, 100, 50); g.fill(); g.stroke();
  g.save(); g.translate(128, 64); g.scale(dir, 1); g.fillStyle = '#b8903e'; g.beginPath(); g.moveTo(70, 0); g.lineTo(18, -36); g.lineTo(18, -14); g.lineTo(-70, -14); g.lineTo(-70, 14); g.lineTo(18, 14); g.lineTo(18, 36); g.closePath(); g.fill(); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// canopy: the cloned "Canopy" group (at the bed, turned ry); drapes: its "Drapes" mesh
export function setup(canopy, scene) {
  const m = canopy.getObjectByName('Drapes'); if (!m) return;
  canopy.updateMatrixWorld(true); S.ry = canopy.rotation.y; S.cx = canopy.position.x; S.cz = canopy.position.z; S.y0 = canopy.position.y;
  // positions into plain floats in the canopy's own space (the packed ones are quantised), the mesh's own transform folded in
  m.updateMatrix(); const src = m.geometry.attributes.position, n = src.count, base = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(src, i).applyMatrix4(m.matrix); base[i * 3] = v.x; base[i * 3 + 1] = v.y; base[i * 3 + 2] = v.z; }
  const geo = m.geometry.clone(); geo.setAttribute('position', new THREE.BufferAttribute(base.slice(), 3)); m.geometry = geo; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);
  const th = new Float32Array(n), band = new Int16Array(n), r = new Float32Array(n); let ymax = 0;
  for (let i = 0; i < n; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2]; th[i] = Math.atan2(-z, x); band[i] = Math.max(0, Math.floor(y / BAND)); r[i] = Math.hypot(x, z); ymax = Math.max(ymax, y); }
  const NB = Math.floor(ymax / BAND) + 1; const eL = new Array(NB).fill(Math.PI), eR = new Array(NB).fill(-Math.PI), rb = new Array(NB).fill(0), cnt = new Array(NB).fill(0);
  for (let i = 0; i < n; i++) { const b = band[i]; if (th[i] >= 0) eL[b] = Math.min(eL[b], th[i]); else eR[b] = Math.max(eR[b], th[i]); rb[b] += r[i]; cnt[b]++; }
  for (let b = 0; b < NB; b++) { rb[b] = cnt[b] ? rb[b] / cnt[b] : S.R; if (eL[b] > 1.2) eL[b] = 0; if (eR[b] < -1.2) eR[b] = 0; }
  Object.assign(S, { mesh: m, base, th, band, r, eL, eR, rb, ymax, dirty: true });
  S.floorEdge = eL[0] || 0.55; S.floorR = rb[Math.round(AY / BAND)] || 2.7;
  for (const s of [1, -1]) {   // the two arrows, flat on the drapes' edge, facing out
    const a = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshBasicMaterial({ map: arrowTex(s > 0 ? 1 : -1), transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    a.renderOrder = 6; a.userData.side = s; canopy.add(a); S.arrows.push(a);
  }
  apply();
}
const smooth = t => t * t * (3 - 2 * t);
function apply() {
  if (!S.mesh) return; const pos = S.mesh.geometry.attributes.position, A = pos.array, n = S.th.length;
  for (let i = 0; i < n; i++) {
    const t0 = S.th[i], s = t0 >= 0 ? 1 : -1, k = S.k[s > 0 ? 0 : 1], b = S.band[i], y = S.base[i * 3 + 1];
    const top = Math.max(0, Math.min(1, (S.ymax - 0.12 - y) / 0.5));   // the very top stays on the crown ring
    const e = Math.abs(s > 0 ? S.eL[b] : S.eR[b]), a0 = Math.abs(t0), R = S.rb[b] || S.R, w = Math.min(0.3 / R, SIDE - e - 0.01);
    let a = a0, fold = 0;
    if (k > 0 && a0 >= e && a0 <= SIDE) { const kk = smooth(k) * top, edge = e + kk * (SIDE - w - e), f = (SIDE - edge) / (SIDE - e); a = edge + (a0 - e) * f; fold = 1 - f; }
    const rr = S.r[i] * (1 + 0.05 * fold * Math.sin(a0 * 140)), ang = s * a;
    A[i * 3] = Math.cos(ang) * rr; A[i * 3 + 2] = -Math.sin(ang) * rr;
  }
  pos.needsUpdate = true; S.mesh.geometry.computeBoundingSphere();
  for (const ar of S.arrows) {   // each arrow rides on its half's edge, at chest height
    const s = ar.userData.side, k = S.k[s > 0 ? 0 : 1], b = Math.round(AY / BAND), e = Math.abs(s > 0 ? S.eL[b] : S.eR[b]) || S.floorEdge, R = S.rb[b] || S.R;
    const edge = e + smooth(k) * (SIDE - Math.min(0.3 / R, 0.5) - e) + 0.06, ang = s * edge, r = R + 0.06;
    ar.position.set(Math.cos(ang) * r, AY, -Math.sin(ang) * r); ar.rotation.set(0, ang + Math.PI / 2, 0);
  }
}
// the opening at the floor, as half-angles round the bed from the middle of the opening (for walking in and out)
export function opening() { if (!S.mesh) return [0.5, -0.5]; const e = S.eL[0] || 0.55, f = S.eR[0] || -0.55;
  return [e + smooth(S.k[0]) * (SIDE - 0.11 - e) - 0.05, f - smooth(S.k[1]) * (SIDE - 0.11 + f) + 0.05]; }
export function grab(ray) {
  if (!S.arrows.length) return false; const h = ray.intersectObjects(S.arrows, false)[0]; if (!h || h.distance > 7) return false;
  S.drag = { s: h.object.userData.side, moved: false }; S.plane.constant = -(S.y0 + AY); return true;
}
const _p = new THREE.Vector3();
export function move(ray) {
  if (!S.drag || !ray.ray.intersectPlane(S.plane, _p)) return;
  const dx = _p.x - S.cx, dz = _p.z - S.cz; let a = Math.atan2(-dz, dx) - S.ry; a = Math.atan2(Math.sin(a), Math.cos(a));
  const s = S.drag.s, b = Math.round(AY / BAND), e = Math.abs(s > 0 ? S.eL[b] : S.eR[b]) || S.floorEdge, w = Math.min(0.3 / (S.rb[b] || S.R), 0.5);
  const t = Math.max(0, Math.min(1, (s * a - e) / (SIDE - w - e))), k = t <= 0 ? 0 : t >= 1 ? 1 : (() => { let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (smooth(m) < t) lo = m; else hi = m; } return lo; })();
  S.k[s > 0 ? 0 : 1] = k; S.drag.moved = true; apply();
}
export function drop() { if (!S.drag) return null; const m = S.drag.moved; S.drag = null; if (!m) return 'Drag the arrow to draw the drapes aside';
  try { localStorage.setItem(KEY, JSON.stringify(S.k)); } catch (e) {} return 'The drapes stay where you drew them'; }
export const state = () => S.k.slice();
