// Light switches (5 Dec). Click a light to turn it off or on.
// In the hall the light is baked into the walls, so each light has a share of it: turning the chandelier off puts out its
// candles and dims the whole hall a good deal; a wall sconce or a candelabra puts out its own flames and dims it a little.
// In the garden the lanterns along the path go off and on together; in the card room the pendant and the table lamp.
import * as THREE from 'three';

const KEY = 'stm-manor-lights';
let hall = [], baked = [], reflect = [], garden = null, extra = [], state = {};
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

// the lights in the hall, in Three.js coordinates, with their share of the hall's light
function hallAnchors() {
  const a = [{ id: 'chandelier', name: 'the chandelier', p: [0, 5.4, -0.6], r: 2.2, hit: 1.25, w: 0.5 }];
  for (const x of [-8.3, -4.65, -1.68, 1.68, 4.65, 8.3]) a.push({ id: 'sc' + x, name: 'the wall sconce', p: [x, 5.45, -12.35], r: 0.6, hit: 0.38, w: 0.045 });
  for (const s of [-1, 1]) a.push({ id: 'fs' + s, name: 'the wall sconce', p: [s * 5.575, 2.15, 5.7], r: 0.6, hit: 0.38, w: 0.06 });
  for (const s of [-1, 1]) a.push({ id: 'cd' + s, name: 'the candelabra', p: [s * 5.575, 1.25, 5.45], r: 0.55, hit: 0.35, w: 0.05 });
  return a;
}

export function hallReady({ scene, meshes }) {
  state = load();
  const flame = meshes.find(m => m.userData.matName === 'Candle_Flame');
  baked = meshes.filter(m => m.material && m.material.isMeshBasicMaterial && m.material.map).map(m => m.material);
  reflect = meshes.filter(m => m.material && m.material.isMeshStandardMaterial && m.material.emissiveMap).map(m => m.material);
  hall = hallAnchors();
  // split the flames among the lights they belong to
  if (flame && flame.geometry.index) {
    flame.updateWorldMatrix(true, false);
    const g = flame.geometry, pos = g.attributes.position, idx = g.index.array, keep = [], groups = hall.map(() => []);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < idx.length; i += 3) {
      a.fromBufferAttribute(pos, idx[i]).applyMatrix4(flame.matrixWorld); b.fromBufferAttribute(pos, idx[i + 1]).applyMatrix4(flame.matrixWorld); c.fromBufferAttribute(pos, idx[i + 2]).applyMatrix4(flame.matrixWorld);
      const m = a.add(b).add(c).multiplyScalar(1 / 3);
      let best = -1, bd = 1e9;
      hall.forEach((h, k) => { const d = m.distanceTo(new THREE.Vector3(...h.p)); if (d < h.r && d < bd) { bd = d; best = k; } });
      (best < 0 ? keep : groups[best]).push(idx[i], idx[i + 1], idx[i + 2]);
    }
    g.setIndex(keep);
    hall.forEach((h, k) => {
      if (!groups[k].length) return;
      const ng = new THREE.BufferGeometry(); ng.setAttribute('position', pos); ng.setIndex(groups[k]);
      h.flames = new THREE.Mesh(ng, flame.material); h.flames.matrixAutoUpdate = false; h.flames.matrix.copy(flame.matrixWorld); scene.add(h.flames);
    });
  }
  baked.forEach(m => m.userData.base = m.color.clone());
  reflect.forEach(m => m.userData.base = m.emissiveIntensity);
  const hm = new THREE.MeshBasicMaterial({ visible: false });
  hall.forEach(h => { h.hitMesh = new THREE.Mesh(new THREE.SphereGeometry(h.hit, 10, 8), hm); h.hitMesh.position.set(...h.p); h.hitMesh.userData.light = h; scene.add(h.hitMesh); });
  applyHall();
}
function applyHall() {
  let on = 0, all = 0;
  for (const h of hall) { const lit = state[h.id] !== false; if (h.flames) h.flames.visible = lit; on += lit ? h.w : 0; all += h.w; }
  const f = 0.3 + 0.7 * (on / all);           // the hall never goes fully dark: moonlight and the tree
  baked.forEach(m => { m.color.copy(m.userData.base).multiplyScalar(f); if (m.userData.tint) m.color.multiply(m.userData.tint); });
  reflect.forEach(m => m.emissiveIntensity = m.userData.base * f);
}
// the garden lanterns: { glass material, point lights, extra glowing meshes }
export function refreshHall() { applyHall(); }
export function gardenReady({ glass, lights, hits }) {
  garden = { glass, lights, hits, base: glass.color.clone(), li: lights.map(l => l.intensity) };
  state = Object.keys(state).length ? state : load();
  applyGarden();
}
function applyGarden() {
  if (!garden) return;
  const lit = state.lanterns !== false;
  garden.glass.color.copy(lit ? garden.base : new THREE.Color(0.12, 0.11, 0.1));
  garden.lights.forEach((l, i) => l.intensity = lit ? garden.li[i] : 0);
}
// other rooms register their own switches: { meshes (click targets), set(on), id }
// invisible click targets round a lamp: [[x, y, z, radius], ...]
const hitMat = new THREE.MeshBasicMaterial({ visible: false });
export function hits(parent, pts) { return pts.map(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), hitMat); m.position.set(x, y, z); parent.add(m); return m; }); }
export function register(sw) { extra.push(sw); sw.set(state[sw.id] !== false); }

// 6 Dec: the hint that floats by the lamp nearest to you
const _sp = new THREE.Vector3();
export function spots(out, scene, cam) {
  const see = (x, y, z, top) => { if (Math.hypot(x - cam.x, y - cam.y, z - cam.z) < 3.8) out.push({ key: 'lamp', text: 'Click the lamp to turn it off or on', x, y: y + top, z, range: 3.6 }); };
  if (scene === 'boutique') hall.forEach(h => h.hitMesh && h.id !== 'chandelier' && see(h.p[0], h.p[1], h.p[2], h.hit * 0.8));
  if (scene === 'garden' && garden) garden.hits.forEach(m => { m.getWorldPosition(_sp); see(_sp.x, _sp.y, _sp.z, 0.3); });
  extra.forEach(sw => sw.scene === scene && sw.meshes.forEach(m => { m.getWorldPosition(_sp); see(_sp.x, _sp.y, _sp.z, (m.geometry.parameters && m.geometry.parameters.radius || 0.3) * 0.8); }));
}
export function handleClick(ray, scene) {
  const targets = [];
  if (scene === 'boutique') hall.forEach(h => h.hitMesh && targets.push(h.hitMesh));
  if (scene === 'garden' && garden) garden.hits.forEach(m => targets.push(m));
  extra.forEach(sw => sw.scene === scene && sw.meshes.forEach(m => { m.userData.sw = sw; targets.push(m); }));
  const hit = ray.intersectObjects(targets, false)[0];
  if (!hit || hit.distance > 9) return null;
  const o = hit.object;
  if (o.userData.light) { const h = o.userData.light; state[h.id] = state[h.id] === false; save(); applyHall(); return (state[h.id] ? 'You lit ' : 'You put out ') + h.name + '.'; }
  if (o.userData.sw && o.userData.sw.cycle) { const sw = o.userData.sw, msg = sw.cycle(); state[sw.id] = sw.isOn(); save(); return msg; }   // 9 Dec: the dining lamps step through moods
  if (o.userData.sw) { const sw = o.userData.sw; state[sw.id] = state[sw.id] === false; save(); sw.set(state[sw.id]); return (state[sw.id] ? 'You turned on ' : 'You turned off ') + sw.name + '.'; }
  state.lanterns = state.lanterns === false; save(); applyGarden(); return state.lanterns ? 'The lanterns are lit.' : 'The lanterns are out.';
}
// the remote control: everything in one room on or off
export function allLights(scene, on) {
  if (scene === 'boutique') hall.forEach(h => state[h.id] = on);
  if (scene === 'garden') state.lanterns = on;
  extra.forEach(sw => { if (sw.scene === scene) { state[sw.id] = on; sw.set(on); } });
  save(); applyHall(); applyGarden();
}
export function anyOn(scene) {
  if (scene === 'boutique') return hall.some(h => state[h.id] !== false) || extra.some(sw => sw.scene === scene && state[sw.id] !== false);
  if (scene === 'garden') return state.lanterns !== false || extra.some(sw => sw.scene === scene && state[sw.id] !== false);
  return extra.some(sw => sw.scene === scene && state[sw.id] !== false);
}
export function hasLights(scene) { return scene === 'boutique' || scene === 'garden' || extra.some(sw => sw.scene === scene);
}
