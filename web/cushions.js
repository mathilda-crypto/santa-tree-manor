// 8–9 Dec: sofa cushions you can move (Mathilda): press and drag a cushion to slide it along its sofa, or pull it down –
// it then comes forwards onto the seat, so it stays on the outside of the sofa. Used by the Think, Feel & Dream room
// (its cushions and green velvet hearts) and the Christmas salon and library (the linen sofas' cushions).
import * as THREE from 'three';
const PIL = [], plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _h = new THREE.Vector3();
let grabbed = null;
// one cushion (a mesh or a group) on a sofa (its front is the sofa's local +z); half: how far it may slide from the middle
export function add(obj, sofa, level, half = 0.95) {
  sofa.updateMatrixWorld(true);
  const along = new THREE.Vector3(1, 0, 0).applyQuaternion(sofa.getWorldQuaternion(new THREE.Quaternion())), depth = new THREE.Vector3(0, 0, 1).applyQuaternion(sofa.getWorldQuaternion(new THREE.Quaternion()));
  const sp = sofa.getWorldPosition(new THREE.Vector3());
  obj.traverse(m => { if (m.isMesh) m.userData.pillow = PIL.length; });
  PIL.push({ obj, level, half, y0: obj.position.y, b0: new THREE.Vector3().subVectors(obj.position, sp).dot(depth), sofa: sp, along, depth });
}
// lift the cushions out of a sofa model into parent, each centred on itself so it can move on its own
export function lift(parent, sofa, meshes, level, half) {
  for (const m of meshes) {
    m.updateMatrixWorld(true);
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const c = m.geometry.boundingBox.getCenter(new THREE.Vector3());
    if (c.length() > 0.02) { m.geometry = m.geometry.clone(); m.geometry.translate(-c.x, -c.y, -c.z); m.position.add(c.clone().multiply(m.scale).applyQuaternion(m.quaternion)); m.updateMatrixWorld(true); }   // the model's cushions sit at the sofa's origin
    parent.attach(m); add(m, sofa, level, half);
  }
}
export function grab(ray, level) {
  const mine = PIL.filter(p => p.level === level); if (!mine.length) return false;
  const hit = ray.intersectObjects(mine.map(p => p.obj), true)[0]; if (!hit || hit.distance > 5) return false;
  let o = hit.object; while (o && o.userData.pillow === undefined) o = o.parent; if (!o) return false;
  const p = PIL[o.userData.pillow], wp = p.obj.getWorldPosition(new THREE.Vector3());
  plane.setFromNormalAndCoplanarPoint(p.depth, wp); if (!ray.ray.intersectPlane(plane, _h)) return false;   /* an upright plane along the sofa */
  grabbed = { p, off: wp.clone().sub(_h), moved: false, sx: _h.x, sy: _h.y, sz: _h.z }; return true;
}
export function move(ray) {
  if (!grabbed || !ray.ray.intersectPlane(plane, _h)) return; const { p } = grabbed;
  if (!grabbed.moved && Math.hypot(_h.x - grabbed.sx, _h.y - grabbed.sy, _h.z - grabbed.sz) < 0.04) return; grabbed.moved = true;
  const want = _h.clone().add(grabbed.off), a = Math.max(-p.half, Math.min(p.half, want.clone().sub(p.sofa).dot(p.along)));   // along the seat …
  const y = Math.max(p.y0 - 0.2, Math.min(p.y0 + 0.06, want.y - (p.obj.parent ? p.obj.parent.getWorldPosition(_w).y : 0)));   // … and down, up to 20 cm (or a touch up)
  const b = p.b0 + Math.max(0, p.y0 - y) * 1.15;   /* lower down it comes forwards onto the seat, so it stays on the outside of the sofa */
  const pw = p.obj.parent ? p.obj.parent.getWorldPosition(_w) : _w.set(0, 0, 0);
  p.obj.position.set(p.sofa.x - pw.x, y, p.sofa.z - pw.z).addScaledVector(p.along, a).addScaledVector(p.depth, b);
}
const _w = new THREE.Vector3();
export function drop() { if (!grabbed) return null; const m = grabbed.moved; grabbed = null; return m ? '' : 'Press and drag a cushion to move it along the sofa, or down onto the seat'; }
export const state = level => PIL.filter(p => level === undefined || p.level === level).map(p => [+p.obj.position.x.toFixed(2), +p.obj.position.z.toFixed(2)]);
