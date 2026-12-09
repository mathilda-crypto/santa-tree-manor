// 9 Dec: two things in the gym (Mathilda):
//  * an oak step ladder on the green mat in front of the Cheat Wall: drag it about the gym, click it to turn it;
//  * click the dumbbells: a red cloud bursts out with "OMG Heavy!" in it, swells, and glitters away.
import * as THREE from 'three';
const KEY = 'stm-manor-gymladder';
const L = { g: null, colliders: null, matDone: false, yoga: null, drag: null, area: null, scene: null, down: new THREE.Raycaster(), plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5) };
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
// 9 Dec (later): more things in the gym that can be moved: the yoga mat (with its block and its words) and the two plants
const items = [];   // { g, key, col, settle }
function addItem(g, key, r, settleIt) {
  const it = { g, key, settle: settleIt, col: { x: g.position.x, z: g.position.z, r } }; items.push(it); L.colliders.push(it.col);
  try { const q = JSON.parse(localStorage.getItem(key) || 'null'); if (q && isFinite(q.x) && inRoom(q.x, q.z)) { g.position.x = it.col.x = q.x; g.position.z = it.col.z = q.z; g.rotation.y = q.r || 0; } } catch (e) {}
  if (settleIt) settle(it); return it;
}
export function build({ scene, colliders, room, at, plants, yoga }) {
  L.scene = FX.scene = scene; L.area = room; L.colliders = colliders; L.yoga = yoga;
  const g = L.g = ladder(); g.position.set(at.x, 0.5, at.z); g.rotation.y = at.r || 0; scene.add(g);
  addItem(g, KEY, 0.34, true);
  L.plants = plants || [];
  { // 9 Dec (later): a poster on the wall you face as you come into the gym: "When was the last time?" (Mathilda)
    const c = document.createElement('canvas'); c.width = 720; c.height = 1000; const g = c.getContext('2d');
    g.fillStyle = '#f4efe6'; g.fillRect(0, 0, 720, 1000); g.strokeStyle = '#1b1b1b'; g.lineWidth = 6; g.strokeRect(36, 36, 648, 928);
    g.fillStyle = '#1b1b1b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 128px "Arial Narrow", "Helvetica Neue", Arial, sans-serif';
    ['WHEN', 'WAS THE', 'LAST', 'TIME?'].forEach((t, i) => { g.font = (i === 3 ? '900 150px ' : '800 128px ') + '"Arial Narrow", "Helvetica Neue", Arial, sans-serif'; if (i === 3) g.fillStyle = '#c8202a'; g.fillText(t, 360, 250 + i * 160); });
    g.fillStyle = '#1b1b1b'; g.fillRect(300, 880, 120, 6);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const p = new THREE.Group(); p.name = 'Gym_Poster'; p.position.set(-23.1, 2.15, -9.66); scene.add(p);
    p.add(new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.34, 0.03), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5 })));   // a thin black frame
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.25), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.z = 0.017; f.material.color.setScalar(0.92); p.add(f); }
  for (const t of [4000, 15000, 30000]) setTimeout(() => items.forEach(it => it.settle && settle(it)), t);   // once the gym has loaded
}
// cut the yoga mat and its block out of the gym's merged meshes, so they can be moved as one
function cutOut(build, nameRe, inside, cx, cz, gname) {   // take the triangles inside a box out of the gym's merged meshes, into their own group (at cx, cz)
  const grp = new THREE.Group(); grp.name = gname; grp.position.set(cx, 0, cz); L.scene.add(grp); build.updateMatrixWorld(true); const v = new THREE.Vector3();
  const meshes = []; build.traverse(o => { if (o.isMesh && nameRe.test(o.name)) meshes.push(o); });
  for (const m of meshes) {
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), src = geo.attributes.position, nrm = geo.attributes.normal, n = src.count;
    const P = new Float32Array(n * 3), N = nrm ? new Float32Array(n * 3) : null, nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(src, i).applyMatrix4(m.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; if (N) { v.fromBufferAttribute(nrm, i).applyMatrix3(nm).normalize(); N[i * 3] = v.x; N[i * 3 + 1] = v.y; N[i * 3 + 2] = v.z; } }
    const keep = [], take = []; for (let t = 0; t < n / 3; t++) { let all = true; for (let k = 0; k < 3; k++) { const i = t * 3 + k; if (!inside(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])) all = false; } (all ? take : keep).push(t); }
    if (!take.length) continue;
    const mk = (tris, ox, oz) => { const p = new Float32Array(tris.length * 9), q = N ? new Float32Array(tris.length * 9) : null; tris.forEach((t, j) => { for (let k = 0; k < 9; k++) { p[j * 9 + k] = P[t * 9 + k] - (k % 3 === 0 ? ox : k % 3 === 2 ? oz : 0); if (q) q[j * 9 + k] = N[t * 9 + k]; } });
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(p, 3)); if (q) gg.setAttribute('normal', new THREE.BufferAttribute(q, 3)); else gg.computeVertexNormals(); return gg; };
    const rest = new THREE.Mesh(mk(keep, 0, 0), m.material); rest.name = m.name; m.parent.add(rest); rest.matrixAutoUpdate = false; rest.matrix.copy(m.parent.matrixWorld).invert(); m.parent.remove(m);
    const part = new THREE.Mesh(mk(take, cx, cz), m.material); part.name = m.name + '_' + gname; grp.add(part);
  }
  return grp;
}
// 9 Dec (later): the water rower rows by itself, gently: the seat slides along its rail and the water in the tank swirls
const ROW = { seat: null, water: null, t: 0 };
function cutRower(build) {
  ROW.seat = cutOut(build, /^GY_Bike_Seat/, (x, y, z) => x > -26.9 && x < -26.34 && z > -1.9 && z < -1.5 && y > 0.74 && y < 0.9, -26.62, -1.7, 'Rower_Seat');
  ROW.water = cutOut(build, /^GY_Row_TankWater/, (x, y, z) => x > -26.95 && x < -26.3 && z > -2.95 && z < -2.3 && y < 0.75, -26.625, -2.63, 'Rower_Water');
}
function cutMat() {
  if (L.matDone || !L.yoga || L.yoga.x1 === 0) return; const build = L.scene.getObjectByName('SpaGymBuild'); if (!build) return; L.matDone = true; cutRower(build);
  const Y = L.yoga, cx = (Y.x0 + Y.x1) / 2, cz = (Y.z0 + Y.z1) / 2, grp = new THREE.Group(); grp.name = 'Gym_Yoga_Mat'; grp.position.set(cx, 0, cz); L.scene.add(grp);
  build.updateMatrixWorld(true); const v = new THREE.Vector3(), inside = (x, y, z) => x > Y.x0 && x < Y.x1 && z > Y.z0 && z < Y.z1 && y < 0.95;
  const meshes = []; build.traverse(o => { if (o.isMesh && /^GY_(ClimbMat|Bench_Base)/.test(o.name)) meshes.push(o); });
  for (const m of meshes) {
    let geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); const src = geo.attributes.position, nrm = geo.attributes.normal, n = src.count;
    const P = new Float32Array(n * 3), N = nrm ? new Float32Array(n * 3) : null, nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(src, i).applyMatrix4(m.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; if (N) { v.fromBufferAttribute(nrm, i).applyMatrix3(nm).normalize(); N[i * 3] = v.x; N[i * 3 + 1] = v.y; N[i * 3 + 2] = v.z; } }
    const keep = [], take = []; for (let t = 0; t < n / 3; t++) { let all = true; for (let k = 0; k < 3; k++) { const i = t * 3 + k; if (!inside(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])) all = false; } (all ? take : keep).push(t); }
    if (!take.length) continue;
    const mk = (tris, ox, oz) => { const p = new Float32Array(tris.length * 9), q = N ? new Float32Array(tris.length * 9) : null; tris.forEach((t, j) => { for (let k = 0; k < 9; k++) { p[j * 9 + k] = P[t * 9 + k] - (k % 3 === 0 ? ox : k % 3 === 2 ? oz : 0); if (q) q[j * 9 + k] = N[t * 9 + k]; } });
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(p, 3)); if (q) gg.setAttribute('normal', new THREE.BufferAttribute(q, 3)); else gg.computeVertexNormals(); return gg; };
    const rest = new THREE.Mesh(mk(keep, 0, 0), m.material); rest.name = m.name; m.parent.add(rest); rest.matrixAutoUpdate = false; rest.matrix.copy(m.parent.matrixWorld).invert(); m.parent.remove(m);   // the rest stays where it was
    const part = new THREE.Mesh(mk(take, cx, cz), m.material); part.name = m.name + '_Yoga'; grp.add(part);
  }
  const words = L.scene.getObjectByName('GY_MatWords'); if (words) grp.attach(words);
  addItem(grp, 'stm-manor-gymmat', 0.5, false);
}
function inRoom(x, z) { const a = L.area; return a && x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1; }
const _o = new THREE.Vector3(), _d = new THREE.Vector3(0, -1, 0);
let floorMeshes = null;
function settle(it) {   // stand on whatever is under it: the floor or the mat
  if (!floorMeshes || !floorMeshes.length) { floorMeshes = []; L.scene.traverse(o => { if (o.isMesh && /^GY_(Floor|ClimbMat)/.test(o.name)) floorMeshes.push(o); }); }
  _o.set(it.g.position.x, 2.5, it.g.position.z); L.down.set(_o, _d); const h = L.down.intersectObjects(floorMeshes, false)[0]; if (h) it.g.position.y = h.point.y;
}
export function grab(ray) {
  if (!items.length) return false; let best = null;
  for (const it of items) { const h = ray.intersectObject(it.g, true)[0]; if (h && h.distance < 6 && (!best || h.distance < best.h.distance)) best = { it, h }; }
  if (!best) return false; const it = best.it;
  L.plane.constant = -best.h.point.y; const p = new THREE.Vector3(); if (!ray.ray.intersectPlane(L.plane, p)) return false;
  L.drag = { it, dx: it.g.position.x - p.x, dz: it.g.position.z - p.z, moved: false }; return true;
}
const _p = new THREE.Vector3();
export function move(ray) {
  if (!L.drag || !ray.ray.intersectPlane(L.plane, _p)) return; const it = L.drag.it, x = _p.x + L.drag.dx, z = _p.z + L.drag.dz;
  if (!inRoom(x, z)) return;
  it.g.position.x = it.col.x = x; it.g.position.z = it.col.z = z; L.drag.moved = true; if (it.settle) settle(it);
}
export function drop() {
  if (!L.drag) return null; const { it, moved } = L.drag; L.drag = null;
  if (!moved) it.g.rotation.y += Math.PI / 4;   // a click: turn it
  try { localStorage.setItem(it.key, JSON.stringify({ x: it.g.position.x, z: it.g.position.z, r: it.g.rotation.y })); } catch (e) {}
  const what = it.key === KEY ? 'ladder' : it.key === 'stm-manor-gymmat' ? 'yoga mat' : 'plant';
  return moved ? `The ${what} stays here · click it to turn it` : `Drag the ${what} to move it · click to turn it`;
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
// 9 Dec (later): the walnut treadmill: click it and the black belt runs, with blue words running along with it
const TM = { box: new THREE.Box3(new THREE.Vector3(-28.28, 0.5, -3.56), new THREE.Vector3(-27.15, 1.97, -1.58)), belt: null, on: false, k: 0 };
function beltTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#1e1f24'; g.fillRect(0, 0, 256, 1024); g.fillStyle = 'rgba(255,255,255,.035)'; for (let y = 0; y < 1024; y += 16) g.fillRect(0, y, 256, 2);   // the belt's ribs
  g.save(); g.translate(128, 512); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3d8bff'; g.font = '600 46px "Avenir Next","Helvetica Neue",Arial,sans-serif';
  g.fillText('Put on your running shoes.', 0, -38); g.fillText('Do you know where they are?', 0, 38); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function treadmill(ray) {
  if (!ray.ray.intersectBox(TM.box, _tp) || _tp.distanceTo(ray.ray.origin) > 6) return null;
  if (!TM.belt) { TM.belt = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 1.58), new THREE.MeshBasicMaterial({ map: beltTex(), toneMapped: false }));
    TM.belt.rotation.x = -Math.PI / 2; TM.belt.position.set(-27.72, 0.795, -2.545); TM.belt.visible = false; FX.scene.add(TM.belt); }
  TM.on = !TM.on; TM.belt.visible = true;
  return TM.on ? 'The treadmill is running · put on your running shoes!' : 'The treadmill slows down and stops';
}
const _tp = new THREE.Vector3();
export function click(ray) {
  if (!FX.scene) return null;
  { const m = treadmill(ray); if (m) return m; }
  if (!FX.dbs || !FX.dbs.length) { FX.dbs = []; FX.scene.traverse(o => { if (o.isMesh && /^GY_DB/.test(o.name)) FX.dbs.push(o); }); }
  const h = ray.intersectObjects(FX.dbs, false)[0]; if (!h || h.distance > 7 || TM.box.containsPoint(h.point)) return null;   // (the treadmill's black belt is the same mesh)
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
  if (ROW.seat) { ROW.t += dt; const c = (1 - Math.cos(ROW.t * 2.4)) / 2; ROW.seat.position.z = -1.7 + 0.32 * Math.pow(c, 1.4);   // the drive back, the slower recovery
    if (ROW.water) { ROW.water.rotation.y += dt * (0.6 + 2.2 * Math.max(0, Math.sin(ROW.t * 2.4))); ROW.water.position.y = 0.006 * Math.sin(ROW.t * 4.8); } }
  if (TM.belt) { TM.k += ((TM.on ? 1 : 0) - TM.k) * Math.min(1, dt * 1.5); TM.belt.material.map.offset.y -= TM.k * dt * 0.9; if (!TM.on && TM.k < 0.01) TM.belt.visible = false; }
  if (L.scene && (L.tk = (L.tk || 0) + dt) > 1) { L.tk = 0; if (!L.matDone) cutMat();
    (L.plants || []).forEach((p, i) => { if (p && !p.userData.moverAdded) { p.userData.moverAdded = true; addItem(p, 'stm-manor-gymplant' + i, 0.3, false); } }); }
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
export const dbg = () => ({ yoga: L.yoga, done: L.matDone, items: items.length, tk: L.tk });
