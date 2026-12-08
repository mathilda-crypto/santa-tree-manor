// 8 Dec: three buttons by the globe in the travel room (Mathilda): the globe as it is, planes in the air (red lights) and
// where people live (blue lights). The dots sit on the globe and turn with it. People: every town of 100,000 or more from
// GeoNames (st/final/globe_dots.json, 6,204 towns, loaded the first time you press a button), the bigger the town the
// bigger and brighter its light. Planes: a model, not live tracking – about 1,600 planes flying between the biggest
// cities along great circles, the busier the pair the more planes, moving slowly round the world.
import * as THREE from 'three';

export const MODES = [
  { key: 'globe', name: 'Globe', line: 'The globe as it is' },
  { key: 'planes', name: 'Planes in the air', line: 'Red lights: planes in the air on the world’s busiest routes (a model, not live tracking)' },
  { key: 'people', name: 'Where people live', line: 'Blue lights: every town of 100,000 people or more, the brighter the bigger (GeoNames)' }
];
let mode = 'globe', globe = null, R = 1, earth = null, earthBase = null, data = null, loading = null;
let hubList = null, people = null, planes = null, flights = [], dummy = new THREE.Object3D();
export const get = () => mode;

// a point on the globe at latitude / longitude (degrees), in the globe's own coordinates (its picture mapping in travel.js)
function at(lat, lon, r, out = new THREE.Vector3()) {
  const la = THREE.MathUtils.degToRad(lat), lo = THREE.MathUtils.degToRad(lon);
  return out.set(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)).multiplyScalar(r);
}
export function attach(g) {
  globe = g; globe.geometry.computeBoundingSphere(); R = globe.geometry.boundingSphere.radius;
  const m = Array.isArray(globe.material) ? globe.material[0] : globe.material; earth = m;
  earthBase = { c: m.color.clone(), ei: m.emissiveIntensity, env: m.envMapIntensity };
}
function load() {
  if (!loading) loading = fetch('st/final/globe_dots.json').then(r => r.json()).then(j => {
    const bin = atob(j.d), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const dv = new DataView(u8.buffer), towns = [];
    for (let i = 0; i < j.n; i++) towns.push({ lat: dv.getInt16(i * 6, true) / 100, lon: dv.getInt16(i * 6 + 2, true) / 100, pop: dv.getUint16(i * 6 + 4, true) });   // pop in thousands
    data = towns; hubList = j.hubs || towns.slice(0, 140).map((_, i) => [i, 1]); return towns; });
  return loading;
}
function buildPeople() {
  const n = data.length, geo = new THREE.SphereGeometry(1, 6, 4), mat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  people = new THREE.InstancedMesh(geo, mat, n); people.frustumCulled = false; const col = new THREE.Color();
  data.forEach((t, i) => { const k = Math.min(1, Math.log10(t.pop / 100) / 2.3);   // 100 thousand → 0, 20 million → 1
    at(t.lat, t.lon, R * 1.006, dummy.position); dummy.scale.setScalar(R * (0.003 + 0.009 * k)); dummy.updateMatrix(); people.setMatrixAt(i, dummy.matrix);
    col.setRGB(0.08 + 0.22 * k, 0.4 + 0.6 * k, 1.5 + 1.5 * k); people.setColorAt(i, col); });
  people.visible = false; globe.add(people);
}
function buildPlanes() {
  const hubs = hubList.map(([i, f]) => ({ ...data[i], f })), rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const P = hubs.map(h => at(h.lat, h.lon, 1));
  const pairs = [];
  for (let a = 0; a < hubs.length; a++) for (let b = a + 1; b < hubs.length; b++) { const ang = P[a].angleTo(P[b]); if (ang < 0.03) continue;
    pairs.push({ a, b, ang, w: Math.sqrt(hubs[a].pop * hubs[b].pop) * hubs[a].f * hubs[b].f / (0.25 + ang) }); }   /* the hubs: the four biggest towns of each country, busier in North America and Europe (st/final/globe_dots.json) */
  pairs.sort((p, q) => q.w - p.w); const top = pairs.slice(0, 900), sum = top.reduce((s, p) => s + p.w, 0);
  for (const p of top) { const k = Math.max(1, Math.round(1600 * p.w / sum));
    for (let i = 0; i < k; i++) flights.push({ A: P[p.a], B: P[p.b], ang: p.ang, u: rnd(), dir: rnd() < 0.5 ? 1 : -1, sp: 0.018 / p.ang * (0.8 + 0.4 * rnd()) }); }
  planes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 0.06, 0.04), toneMapped: false }), flights.length);
  planes.frustumCulled = false; planes.visible = false; globe.add(planes); placePlanes(0);
}
const _v = new THREE.Vector3();
function placePlanes(dt) {
  flights.forEach((f, i) => { f.u = (f.u + f.sp * dt) % 1; const u = f.dir > 0 ? f.u : 1 - f.u;
    const s = Math.sin(f.ang), wa = Math.sin((1 - u) * f.ang) / s, wb = Math.sin(u * f.ang) / s;   // along the great circle
    _v.copy(f.A).multiplyScalar(wa).addScaledVector(f.B, wb).normalize().multiplyScalar(R * (1.018 + 0.03 * Math.sin(Math.PI * u)));
    dummy.position.copy(_v); dummy.scale.setScalar(R * 0.0105); dummy.updateMatrix(); planes.setMatrixAt(i, dummy.matrix); });
  planes.instanceMatrix.needsUpdate = true;
}
function look() {   // the earth a little darker under the lights, so they show
  if (!earth) return; const dim = mode !== 'globe';
  earth.color.copy(earthBase.c).multiplyScalar(dim ? 0.45 : 1); earth.emissiveIntensity = dim ? 0.08 : earthBase.ei; if (earthBase.env !== undefined) earth.envMapIntensity = dim ? 0.35 : earthBase.env;
  if (people) people.visible = mode === 'people'; if (planes) planes.visible = mode === 'planes';
}
export function set(k) {
  mode = k; look();
  if (k !== 'globe' && !data) load().then(() => { if (!people) buildPeople(); if (!planes) buildPlanes(); look(); });
  else if (k !== 'globe') { if (!people) buildPeople(); if (!planes) buildPlanes(); look(); }
  return MODES.find(m => m.key === k).line;
}
export function tick(dt) { if (planes && planes.visible) placePlanes(dt); }
export const counts = () => ({ towns: data ? data.length : 0, planes: flights.length });

// the brass console beside the globe with its three buttons (local +z is the front, where you stand)
export function console3d({ parent, x, y, z, ry, env }) {
  const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = ry; G.scale.setScalar(1.35); parent.add(G);   /* big enough to see from the door */
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9b067, metalness: 0.85, roughness: 0.28, envMap: env || null, emissive: 0x4a3410 });
  const marble = new THREE.MeshLambertMaterial({ color: 0xf2efe9, emissive: new THREE.Color(0xf2efe9).multiplyScalar(0.55) });
  const black = new THREE.MeshStandardMaterial({ color: 0x15130f, roughness: 0.35, metalness: 0.3, envMap: env || null });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.86, 20), gold); stem.position.y = 0.43; G.add(stem);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.05, 32), marble); foot.position.y = 0.025; G.add(foot);
  const head = new THREE.Group(); head.position.y = 0.92; head.rotation.x = -0.55; G.add(head);   // tilted towards you
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.3), black); head.add(top);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.03, 0.33), gold); rim.position.y = -0.012; head.add(rim);
  const buttons = [];
  MODES.forEach((m, i) => {
    const bx = (i - 1) * 0.2, c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d');
    g.fillStyle = '#15130f'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#f2d58a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const words = m.key === 'globe' ? ['Globe'] : m.key === 'planes' ? ['Planes', 'in the air'] : ['Where', 'people live'];
    g.font = '600 34px Georgia, serif'; words.forEach((w, k) => g.fillText(w, 128, words.length === 1 ? 48 : 30 + k * 38));
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.071), new THREE.MeshBasicMaterial({ map: tx })); lab.rotation.x = -Math.PI / 2; lab.position.set(bx, 0.019, 0.095); head.add(lab);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 32), gold); ring.position.set(bx, 0.022, -0.035); head.add(ring);
    const col = m.key === 'planes' ? [2.4, 0.35, 0.3] : m.key === 'people' ? [0.35, 0.95, 2.6] : [1.9, 1.55, 0.9];
    const capM = new THREE.MeshBasicMaterial({ color: new THREE.Color(...col).multiplyScalar(0.35), toneMapped: false });
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.043, 0.028, 32), capM); cap.position.set(bx, 0.036, -0.035); head.add(cap);
    cap.userData.globeMode = m.key; ring.userData.globeMode = m.key; lab.userData.globeMode = m.key;
    buttons.push({ key: m.key, cap, capM, col, ring, lab });
  });
  const paint = () => buttons.forEach(b => { const on = b.key === mode; b.capM.color.setRGB(...b.col).multiplyScalar(on ? 1 : 0.3); b.cap.position.y = on ? 0.028 : 0.036; });
  paint();
  return { group: G, hits: buttons.flatMap(b => [b.cap, b.ring, b.lab]), paint };
}
