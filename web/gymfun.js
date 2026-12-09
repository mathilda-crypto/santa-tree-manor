// 9 Dec: two things in the gym (Mathilda):
//  * an oak step ladder on the green mat in front of the Cheat Wall: drag it about the gym, click it to turn it;
//  * click the dumbbells: a red cloud bursts out with "OMG Heavy!" in it, swells, and glitters away.
import * as THREE from 'three';
const KEY = 'stm-manor-gymladder';
const L = { g: null, col: null, drag: null, area: null, scene: null, down: new THREE.Raycaster(), plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5) };
const FX = { scene: null, dbs: null, t: -1, puffs: [], word: null, glit: null, gp: [], at: new THREE.Vector3() };

// ----------------------------------------------------------------- the ladder (after the oak step ladder in her picture)
function ladder() {   // local +z is the front you climb; about 1.62 m tall, 0.46 m wide
  const g = new THREE.Group(); g.name = 'Gym_Step_Ladder';
  const oak = new THREE.MeshStandardMaterial({ color: 0xd9b88a, roughness: 0.72, emissive: 0x2c2216 });
  const bar = (w, h, d, x, y, z, rx = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), oak); o.position.set(x, y, z); o.rotation.x = rx; g.add(o); return o; };
  const H = 1.62, F0 = 0.25, F1 = -0.05, fz = y => F0 + (F1 - F0) * y / H, fa = Math.atan2(F0 - F1, H);
  for (const sx of [-0.21, 0.21]) bar(0.034, Math.hypot(H, F0 - F1), 0.045, sx, H / 2, (F0 + F1) / 2, -fa);   // the front rails
  bar(0.454, 0.034, 0.045, 0, H - 0.017, fz(H - 0.017));                                                   // the handle at the top
  for (const [y, d] of [[0.3, 0.15], [0.58, 0.14], [0.86, 0.13]]) bar(0.42, 0.024, d, 0, y, fz(y) - d / 2 + 0.02);   // three treads
  const py = 0.88, pz = fz(py) - 0.05, foot = -0.45, ba = Math.atan2(pz - foot, py);
  for (const sx of [-0.19, 0.19]) bar(0.03, Math.hypot(py, pz - foot), 0.04, sx, py / 2, (pz + foot) / 2, ba);   // the back legs
  bar(0.38, 0.028, 0.03, 0, 0.15, foot + (pz - foot) * 0.15 / py);                                         // and the bar between them
  return g;
}
export function build({ scene, colliders, room, at }) {
  L.scene = FX.scene = scene; L.area = room;
  const g = L.g = ladder(); let p = { x: at.x, z: at.z, r: at.r || 0 };
  try { const q = JSON.parse(localStorage.getItem(KEY) || 'null'); if (q && isFinite(q.x) && inRoom(q.x, q.z)) p = q; } catch (e) {}
  g.position.set(p.x, 0.5, p.z); g.rotation.y = p.r; scene.add(g);
  L.col = { x: p.x, z: p.z, r: 0.34 }; colliders.push(L.col);
  setTimeout(settle, 4000); setTimeout(settle, 15000); setTimeout(settle, 30000);   // stand it on the mat once the gym has loaded
}
function inRoom(x, z) { const a = L.area; return a && x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1; }
const _o = new THREE.Vector3(), _d = new THREE.Vector3(0, -1, 0);
let floorMeshes = null;
function settle() {   // stand on whatever is under it: the floor or the mat
  if (!L.g) return;
  if (!floorMeshes || !floorMeshes.length) { floorMeshes = []; L.scene.traverse(o => { if (o.isMesh && /^GY_(Floor|ClimbMat)/.test(o.name)) floorMeshes.push(o); }); }
  _o.set(L.g.position.x, 2.5, L.g.position.z); L.down.set(_o, _d); const h = L.down.intersectObjects(floorMeshes, false)[0]; if (h) L.g.position.y = h.point.y;
}
export function grab(ray) {
  if (!L.g) return false; const h = ray.intersectObject(L.g, true)[0]; if (!h || h.distance > 6) return false;
  L.plane.constant = -L.g.position.y; const p = new THREE.Vector3(); if (!ray.ray.intersectPlane(L.plane, p)) return false;
  L.drag = { dx: L.g.position.x - p.x, dz: L.g.position.z - p.z, moved: false }; return true;
}
const _p = new THREE.Vector3();
export function move(ray) {
  if (!L.drag || !ray.ray.intersectPlane(L.plane, _p)) return; const x = _p.x + L.drag.dx, z = _p.z + L.drag.dz;
  if (!inRoom(x, z)) return;
  L.g.position.x = L.col.x = x; L.g.position.z = L.col.z = z; L.drag.moved = true; settle();
}
export function drop() {
  if (!L.drag) return null; const m = L.drag.moved; L.drag = null;
  if (!m) L.g.rotation.y += Math.PI / 4;   // a click: turn it
  try { localStorage.setItem(KEY, JSON.stringify({ x: L.g.position.x, z: L.g.position.z, r: L.g.rotation.y })); } catch (e) {}
  return m ? 'The ladder stands here now · click it to turn it' : 'Drag the ladder to move it · click to turn it';
}

// ----------------------------------------------------------------- the red cloud bomb
function puffTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,90,80,1)'); r.addColorStop(0.45, 'rgba(225,30,40,.85)'); r.addColorStop(1, 'rgba(170,10,25,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function wordTex() { const c = document.createElement('canvas'); c.width = 1024; c.height = 400; const g = c.getContext('2d');
  g.font = '900 170px "Arial Black", Impact, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 34; g.strokeStyle = '#5a0008'; g.strokeText('OMG', 512, 120); g.strokeText('Heavy!', 512, 290);
  g.fillStyle = '#fff3d8'; g.fillText('OMG', 512, 120); g.fillText('Heavy!', 512, 290); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function glitTex() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, 'rgba(255,255,240,1)'); r.addColorStop(0.3, 'rgba(255,215,120,.9)'); r.addColorStop(1, 'rgba(255,180,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function click(ray) {
  if (!FX.scene) return null;
  if (!FX.dbs || !FX.dbs.length) { FX.dbs = []; FX.scene.traverse(o => { if (o.isMesh && /^GY_DB/.test(o.name)) FX.dbs.push(o); }); }
  const h = ray.intersectObjects(FX.dbs, false)[0]; if (!h || h.distance > 7) return null;
  if (FX.t >= 0 && FX.t < 1.2) return 'OMG Heavy!';
  FX.at.copy(h.point); const d = ray.ray.direction; FX.at.x -= d.x * 0.3; FX.at.z -= d.z * 0.3;
  if (!FX.word) {
    const tex = puffTex();
    for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); s.renderOrder = 30; FX.scene.add(s); FX.puffs.push({ s, v: new THREE.Vector3(), r: 0 }); }
    FX.word = new THREE.Sprite(new THREE.SpriteMaterial({ map: wordTex(), transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); FX.word.renderOrder = 32; FX.scene.add(FX.word);
    const N = 260, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    FX.glit = new THREE.Points(geo, new THREE.PointsMaterial({ map: glitTex(), size: 0.07, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); FX.glit.frustumCulled = false; FX.scene.add(FX.glit);
    FX.gp = Array.from({ length: N }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3() }));
  }
  FX.puffs.forEach(q => { q.v.set(Math.random() - 0.5, Math.random() * 0.8 - 0.2, Math.random() - 0.5).normalize().multiplyScalar(0.5 + Math.random() * 0.9); q.r = 0.25 + Math.random() * 0.3; q.s.position.copy(FX.at); q.s.visible = true; });
  FX.gp.forEach(q => { q.p.copy(FX.at).add(new THREE.Vector3((Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.6)); q.v.set((Math.random() - 0.5) * 0.4, 0.15 + Math.random() * 0.5, (Math.random() - 0.5) * 0.4); });
  FX.t = 0; FX.word.visible = true; FX.glit.visible = false;
  return 'OMG Heavy!';
}
export function tick(dt) {
  if (FX.t < 0) return; FX.t += dt; const t = FX.t;
  const grow = Math.min(1, t / 0.45), boom = 1 - Math.pow(1 - grow, 3), fade = t < 1.7 ? 1 : Math.max(0, 1 - (t - 1.7) / 0.6);
  FX.puffs.forEach(q => { q.s.position.copy(FX.at).addScaledVector(q.v, boom * 1.1 + t * 0.08); const sc = q.r * (0.4 + 1.8 * boom) * (t > 1.7 ? 1 + (t - 1.7) * 0.6 : 1); q.s.scale.set(sc, sc, 1); q.s.material.opacity = 0.92 * fade; q.s.visible = fade > 0; });
  const ws = 0.3 + 1.0 * boom * (1 + 0.04 * Math.sin(t * 14)); FX.word.position.copy(FX.at).add(new THREE.Vector3(0, 0.15 + t * 0.05, 0)); FX.word.scale.set(1.3 * ws, 0.51 * ws, 1); FX.word.material.opacity = fade;
  if (t > 1.5) {   // and it all glitters away
    FX.glit.visible = true; const pos = FX.glit.geometry.attributes.position, k = Math.max(0, 1 - (t - 1.5) / 2.2);
    FX.gp.forEach((q, i) => { q.p.addScaledVector(q.v, dt); q.v.y -= 0.12 * dt; pos.setXYZ(i, q.p.x, q.p.y, q.p.z); }); pos.needsUpdate = true;
    FX.glit.material.opacity = k * (0.7 + 0.3 * Math.sin(t * 30)); FX.glit.material.size = 0.05 + 0.04 * Math.abs(Math.sin(t * 9));
  }
  if (t > 3.8) { FX.t = -1; FX.puffs.forEach(q => q.s.visible = false); FX.word.visible = false; FX.glit.visible = false; }
}
