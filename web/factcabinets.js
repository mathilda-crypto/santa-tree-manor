// 6 Dec (evening): two cabinets upstairs, after Mathilda's models: a Nordic medicine cabinet on the X-In room's back wall,
// beside the vanity, and a crystal "venom" cabinet in the Think, Feel & Dream room, against the wall by the arch. Each has
// a fact flyer (roomfacts.js) and a yellow bulb (flyerbulbs.js).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import { obstacles } from './siderooms.js';
const Y1 = 3.6;   // the upstairs floor
export const MED = { x: 16.9, z: -10.95, level: 1 }, VEN = { x: 16.95, z: -1.7, level: 1 };
function load(url) {
  return fetch(url).then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => ok(g.scene), no);
  }));
}
function dress(o, env) {   // keep the model's colours; glass and metal get a little shine, everything a little light of its own
  o.traverse(m => { if (!m.isMesh) return; const s = m.material, n = s.name || '';
    if (/glass|crystal/i.test(n)) { s.transparent = true; s.opacity = Math.min(s.opacity ?? 1, 0.55); s.depthWrite = false; s.envMap = env || null; s.envMapIntensity = 1.2; }
    else if (/brass|gold/i.test(n)) { s.envMap = env || null; s.envMapIntensity = 1.0; s.emissive = new THREE.Color(0x3a2a10); }
    else if (/light|lamp/i.test(n)) { m.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.6, 1.0) }); }
    else if (s.color) { s.emissive = s.color.clone().multiplyScalar(0.28); s.envMap = env || null; s.envMapIntensity = 0.4; } });
}
export function build({ scene, env }) {
  // the medicine cabinet: 0.65 m wide as made; a little bigger, hung on the wall with its bottom at 1.2 m
  load('st/rooms/Medicine_Cabinet.json').then(o => { dress(o, env); const s = 1.25;
    o.scale.setScalar(s); o.position.set(MED.x - 0.105 * s, Y1 + 1.2, -11.4 + 0.085 * s); scene.add(o);
    const h = o.getObjectByName('Right_hand_door_hinge'); if (h) cabs.push({ box: o, k: 1, target: 1, doors: [{ n: h, q0: new THREE.Quaternion(), q1: h.quaternion.clone() }], say: ['The cabinet door swings open', 'The cabinet door closes'] });   // 7 Dec: the door opens and closes
  }).catch(e => console.warn('medicine cabinet', e));
  obstacles.push({ x0: MED.x - 0.5, x1: MED.x + 0.5, z0: -11.4, z1: -10.65, level: 1 });
  // the venom cabinet: 2.7 m wide as made, scaled to fit between the arch and the corner
  load('st/rooms/Venom_Cabinet.json').then(o => { dress(o, env); const s = 0.62;   // clear of the desk in front of it
    o.scale.setScalar(s); o.position.set(VEN.x, Y1, -2.2 + 0.455 * s + 0.02); scene.add(o);
    const l = o.getObjectByName('Left_door'), r = o.getObjectByName('Right_door');   // 7 Dec: the two crystal doors open outwards
    if (l && r) cabs.push({ box: o, k: 0, target: 0, doors: [{ n: l, q0: l.quaternion.clone(), q1: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -1.75) }, { n: r, q0: r.quaternion.clone(), q1: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 1.75) }], say: ['The crystal doors open', 'The crystal doors close'] });
  }).catch(e => console.warn('venom cabinet', e));
  obstacles.push({ x0: VEN.x - 0.86, x1: VEN.x + 0.86, z0: -2.2, z1: -1.55, level: 1 });
}

// 7 Dec: click a cabinet to open or close its doors (k: 0 closed, 1 open)
const cabs = [];
export function handleClick(ray, active, level) {
  if (active !== 'boutique' || level !== 1) return null;
  for (const c of cabs) { const h = ray.intersectObject(c.box, true)[0]; if (!h || h.distance > 4.5) continue;
    c.target = c.target ? 0 : 1; return c.say[c.target ? 0 : 1]; }
  return null;
}
export function tick(dt) {
  for (const c of cabs) { if (c.k === c.target) continue;
    c.k += Math.sign(c.target - c.k) * Math.min(Math.abs(c.target - c.k), dt * 1.8);
    const e = c.k * c.k * (3 - 2 * c.k); for (const d of c.doors) d.n.quaternion.slerpQuaternions(d.q0, d.q1, e); }
}
export function _dbg() { return cabs.map(c => { const b = new THREE.Box3().setFromObject(c.box); return [b.min.toArray().map(v => +v.toFixed(2)), b.max.toArray().map(v => +v.toFixed(2))]; }); }   // for tests
