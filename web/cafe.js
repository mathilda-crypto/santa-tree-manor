// The café corner under the red parasol (5 Dec): the marble table with its parasol and the two bistro chairs can be
// arranged. Press on a chair or the table and drag it over the snow. A chair near the table turns to face it. The places
// are kept on this device.
import * as THREE from 'three';
const KEY = 'stm-manor-cafe';
const pieces = [];    // {name, obj, r, x, z, ry, r0, a0}
let table = null, drag = null;
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
// colliders for the walk (getters, so they follow the pieces); before the model is in, the set's spot
export function gates(spot) {
  const g = [{ get x() { return table ? table.x : spot.x; }, get z() { return table ? table.z : spot.z; }, r: 0.45, cafe: 'table' }];
  for (let i = 0; i < 2; i++) g.push({ get x() { const p = pieces[i + 1]; return p ? p.x : spot.x + (i ? 0.75 : -0.75); }, get z() { const p = pieces[i + 1]; return p ? p.z : spot.z; }, r: 0.34, cafe: 'chair' + i });
  return g;
}
export function setup(src, garden, spot, onAdded) {
  const set = src.clone(true); set.position.set(spot.x, 0, spot.z); set.rotation.y = 0.3; garden.add(set); set.updateMatrixWorld(true);
  const chairs = ['Chair', 'Chair001', 'Chair.001'].map(n => set.getObjectByName(n)).filter((c, i, a) => c && a.indexOf(c) === i);
  for (const c of chairs) garden.attach(c);   // the chairs stand on their own now
  table = { name: 'table', obj: set, r: 0.45, x: spot.x, z: spot.z, ry: 0.3 }; pieces.push(table);
  for (const [i, c] of chairs.entries()) {
    const p = { name: 'chair' + i, obj: c, r: 0.34, x: c.position.x, z: c.position.z, ry: c.rotation.y };
    p.r0 = c.rotation.y; p.a0 = Math.atan2(spot.x - p.x, spot.z - p.z); pieces.push(p);
  }
  // 5 Dec: a nicer start: the two chairs either side of the table, both facing it
  pieces.slice(1).forEach((p, i) => { const a = 0.3 + (i ? Math.PI * 0.62 : -Math.PI * 0.38); p.x = spot.x + Math.sin(a) * 0.85; p.z = spot.z + Math.cos(a) * 0.85; face(p, true); });
  for (const p of pieces) p.home = { x: p.x, z: p.z, ry: p.ry };
  try { const sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) for (const p of pieces) if (sv[p.name]) Object.assign(p, sv[p.name]); } catch (e) {}
  for (const p of pieces) { p.obj.position.x = p.x; p.obj.position.z = p.z; p.obj.rotation.y = p.ry; onAdded(p.obj); }
}
function face(p, force) {   // a chair close to the table turns towards it (5 Dec: the right way round – its seat to the table)
  if (p === table || p.r0 === undefined) return;
  const d = Math.hypot(table.x - p.x, table.z - p.z); if (d > 3 && !force) return;
  p.ry = p.r0 + (Math.atan2(table.x - p.x, table.z - p.z) - p.a0) + FLIP; p.obj.rotation.y = p.ry;
}
const FLIP = Math.PI;
// 5 Dec: Reset puts the table and chairs back where they started
export function reset() {
  for (const p of pieces) if (p.home) { Object.assign(p, p.home); p.obj.position.x = p.x; p.obj.position.z = p.z; p.obj.rotation.y = p.ry; }
  try { localStorage.removeItem(KEY); } catch (e) {}
}
export function grab(ray) {
  if (!pieces.length) return false;
  let best = null;
  for (const p of pieces) { const h = ray.intersectObject(p.obj, true)[0]; if (h && h.distance < 12 && (!best || h.distance < best.h.distance)) best = { p, h }; }
  if (!best || !ray.ray.intersectPlane(plane, hit)) return false;
  drag = { p: best.p, dx: best.p.x - hit.x, dz: best.p.z - hit.z }; return best.p === table ? 'Move the table and the parasol' : 'Move the chair where you like it';
}
export const dragging = () => !!drag;
export const _pieces = pieces;
// ok(x, z, gateName): may it stand here (the walk's colliders, the garden's edge, not on top of you)
export function move(ray, ok) {
  if (!drag || !ray.ray.intersectPlane(plane, hit)) return;
  const p = drag.p, nx = hit.x + drag.dx, nz = hit.z + drag.dz;
  if (Math.hypot(nx - p.x, nz - p.z) > 3 || !ok(nx, nz, p.name, p.r)) return;
  p.x = nx; p.z = nz; p.obj.position.x = nx; p.obj.position.z = nz;
  if (p === table) pieces.forEach(face); else face(p);
}
export function drop() {
  if (!drag) return; drag = null;
  try { const sv = {}; for (const p of pieces) sv[p.name] = { x: p.x, z: p.z, ry: p.ry }; localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) {}
}
