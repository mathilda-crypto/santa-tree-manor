// The travel room (5 Dec), after Mathilda's picture: upstairs on the left, through the door off the balcony. A great black
// and gold globe turns slowly on a white marble pedestal under a coffered ceiling; twelve travel pictures in gold frames hang
// on one wall, and a long lit glass case holds white and gold models of a private jet, a sports car, a helicopter, a
// motorbike and a racing bike; a white and gold rocket stands beside it. It is a travel planner: click a picture to put
// the place on your trip list (kept on this device), click the globe to spin it for an idea where to go next.
// Furniture made in Blender (scripts/final_a.py → st/final/Travel_Set.json); the pictures are the painted views (screens.js).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as Screens from './screens.js';
import { obstacles } from './siderooms.js';
import * as Dots from './globedots.js';   // 8 Dec: planes in the air and where people live, on the globe

const ROOM = { x0: -18.5, x1: -10.9, z0: -2.0, z1: 5.8, y0: 3.6, h: 3.7 }, C = { x: -14.0, z: 1.9 };
const PICS = [0, 1, 2, 4, 5, 6, 8, 9, 10, 11, 12, 13];   // which of the painted views hang here (7 Dec: + Stockholm, Santa Monica, Zermatt, Bondi Beach)
const KEY = 'stm-manor-trips';
let consoleObj = null, wasIn = false, globe = null, spin = 0.12, pics = [], hitGlobe = [], panel = null, trips = [], t = 0, built = false;
try { trips = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(trips)); } catch (e) {} };

function showPanel(on) {
  if (!panel) {
    panel = document.createElement('div'); panel.className = 'trip-ui';
    const st = document.createElement('style');
    st.textContent = `.trip-ui{position:fixed;right:12px;top:64px;z-index:4;width:min(250px,60vw);background:rgba(250,244,232,.94);border:1px solid #c9b48f;border-radius:12px;padding:12px 14px;font:14px Georgia,serif;color:#33281f;box-shadow:0 8px 24px #0004}
.trip-ui h3{margin:0 0 6px;font:italic 600 18px Georgia,serif}.trip-ui p{margin:0 0 8px;font-size:12.5px;opacity:.8}.trip-ui ol{margin:0;padding-left:20px}.trip-ui li{margin:3px 0}
.trip-ui .gm{display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 10px}.trip-ui .gm button{margin:0;min-height:32px;padding:0 8px;font-size:12px}.trip-ui .gm button[aria-pressed=true]{background:#c99a3e;color:#fff;border-color:#a07a2a}.trip-ui .gl{font-size:12px;margin:-4px 0 8px}
.trip-ui button{margin-top:8px;min-height:34px;border-radius:7px;border:1px solid #a79c8e;background:#e9dfcf;padding:0 10px;font:13px system-ui,sans-serif;cursor:pointer}`;
    document.head.appendChild(st); document.body.appendChild(panel);
    panel.addEventListener('click', e => { if (e.target.dataset.clear !== undefined) { trips = []; save(); draw(); } if (e.target.dataset.gmode) { setMode(e.target.dataset.gmode); } });
  }
  panel.hidden = !on; if (on) draw();
}
function draw() {
  if (!panel) return;
  const gm = Dots.get(), ml = Dots.MODES.find(m => m.key === gm);
  panel.innerHTML = `<h3>✈ Santa travel plan</h3><div class="gm" role="group" aria-label="The globe">${Dots.MODES.map(m => `<button type="button" data-gmode="${m.key}" aria-pressed="${m.key === gm}">${m.key === 'planes' ? '🔴 ' : m.key === 'people' ? '🔵 ' : '🌍 '}${m.name}</button>`).join('')}</div>${gm !== 'globe' ? `<p class="gl">${ml.line}</p>` : ''}<p>Click a picture to add it · click the globe to spin it</p>${trips.length ? `<ol>${trips.map(n => `<li>${n}</li>`).join('')}</ol><button data-clear>Clear the list</button>` : '<p><em>No trips planned yet.</em></p>'}`;
}

export function build({ scene, env }) {
  const g = new THREE.Group(); g.name = 'Travel_Room'; scene.add(g);
  const y0 = ROOM.y0, top = y0 + ROOM.h;
  const L = (c, k = 0.55) => new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c).multiplyScalar(k) });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9b067, metalness: 0.85, roughness: 0.28, envMap: env || null, emissive: 0x4a3410 });
  const cream = L(0xf4ecdd, 0.62), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.4, 1.0) });
  // the coffered ceiling and warm light round its edges
  for (let x = ROOM.x0 + 1.5; x < ROOM.x1 - 0.5; x += 1.5) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, ROOM.z1 - ROOM.z0 - 0.4), cream); b.position.set(x, top - 0.11, (ROOM.z0 + ROOM.z1) / 2); g.add(b); }
  for (let z = ROOM.z0 + 1.3; z < ROOM.z1 - 0.5; z += 1.3) { const b = new THREE.Mesh(new THREE.BoxGeometry(ROOM.x1 - ROOM.x0 - 0.4, 0.22, 0.2), cream); b.position.set((ROOM.x0 + ROOM.x1) / 2, top - 0.11, z); g.add(b); }
  for (const [w, d, x, z] of [[ROOM.x1 - ROOM.x0 - 0.3, 0.03, (ROOM.x0 + ROOM.x1) / 2, ROOM.z0 + 0.2], [ROOM.x1 - ROOM.x0 - 0.3, 0.03, (ROOM.x0 + ROOM.x1) / 2, ROOM.z1 - 0.2], [0.03, ROOM.z1 - ROOM.z0 - 0.3, ROOM.x0 + 0.2, (ROOM.z0 + ROOM.z1) / 2], [0.03, ROOM.z1 - ROOM.z0 - 0.3, ROOM.x1 - 0.2, (ROOM.z0 + ROOM.z1) / 2]]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), glow); s.position.set(x, top - 0.3, z); g.add(s); }
  const main = new THREE.PointLight(0xffe0b0, 3.0, 13, 1.3); main.position.set(C.x, y0 + 3.0, C.z); g.add(main);
  const wallL = new THREE.PointLight(0xffd9a8, 1.4, 6, 1.5); wallL.position.set(C.x, y0 + 2.4, ROOM.z1 - 1.4); g.add(wallL);
  // twelve travel pictures in gold frames on the front wall, six by two (7 Dec: were eight, four by two)
  const FW = 0.95, FH = 1.25, COLS = 6, STEP = 1.18, CX = (ROOM.x0 + ROOM.x1) / 2;
  PICS.forEach((vi, k) => {
    const col = k % COLS, row = Math.floor(k / COLS), x = CX + (col - (COLS - 1) / 2) * STEP, y = y0 + (row ? 1.15 : 2.55), z = ROOM.z1 - 0.04;
    const p = Screens.picture(vi); let tex; tex = typeof p === 'string' ? new THREE.TextureLoader().load(p, () => fit()) : new THREE.CanvasTexture(p);
    tex.colorSpace = THREE.SRGBColorSpace;
    const fit = () => { const im = tex.image; if (!im || !im.width) return; const a = im.width / im.height, want = FW / FH; tex.repeat.set(want / a, 1); tex.offset.set((1 - want / a) / 2, 0); tex.needsUpdate = true; };
    fit();
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH), new THREE.MeshBasicMaterial({ map: tex, color: 0xf2f2f2 })); pic.position.set(x, y, z - 0.03); pic.rotation.y = Math.PI; g.add(pic);
    for (const [w, h, dx, dy] of [[FW + 0.16, 0.08, 0, FH / 2 + 0.04], [FW + 0.16, 0.08, 0, -FH / 2 - 0.04], [0.08, FH, FW / 2 + 0.04, 0], [0.08, FH, -FW / 2 - 0.04, 0]]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), gold); f.position.set(x + dx, y + dy, z - 0.02); g.add(f); }
    pic.userData.place = Screens.VIEWS[vi].name; pics.push(pic);
  });
  fetch('st/final/Travel_Set.json').then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => ok(gl.scene), no);
  })).then(set => {
    const mats = {};
    const own = m => { const n = (m.name || '').replace(/^FN_/, ''); if (mats[n]) return mats[n]; let out;
      if (n === 'Glass') out = new THREE.MeshStandardMaterial({ color: 0xeef6f4, roughness: 0.03, transparent: true, opacity: 0.07, envMap: env || null, envMapIntensity: 0.25, depthWrite: false });
      else if (n === 'Gold' || n === 'Brass') out = gold;
      else if (n === 'Glow') out = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.7, 1.25) });
      else if (n === 'Earth') out = new THREE.MeshStandardMaterial({ map: m.map, roughness: 0.25, metalness: 0.3, envMap: env || null, envMapIntensity: 0.8, emissive: 0xffffff, emissiveMap: m.map, emissiveIntensity: 0.28 });
      else if (n === 'White') out = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, envMap: env || null, envMapIntensity: 0.7, emissive: 0x9a9893 });
      else if (n === 'Marble') out = L(0xf2efe9, 0.6);
      else out = new THREE.MeshLambertMaterial({ color: m.color, emissive: m.color.clone().multiplyScalar(0.45) });
      return (mats[n] = out); };
    const put = (name, x, z, ry = 0, y = y0) => { const src = set.getObjectByName(name); if (!src) return null; const o = src.clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.traverse(m => { if (m.isMesh) m.material = own(m.material); }); g.add(o); return o; };
    const gObj = put('TR_Globe', C.x, C.z); obstacles.push({ x0: C.x - 1.0, x1: C.x + 1.0, z0: C.z - 1.0, z1: C.z + 1.0, level: 1 });
    globe = gObj.getObjectByName('Globe');
    consoleObj = Dots.console3d({ parent: g, x: C.x + 1.35, y: y0, z: C.z, ry: Math.PI / 2, env }); obstacles.push({ x0: C.x + 1.05, x1: C.x + 1.7, z0: C.z - 0.45, z1: C.z + 0.45, level: 1 });   /* 8 Dec: the three buttons, facing the door */
    { // its picture mapping (equirectangular, north up, east going round anticlockwise seen from above), rebuilt here
      const geo = globe.geometry, pos = geo.attributes.position, uv = new Float32Array(pos.count * 2), v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).normalize(); uv[2 * i] = 0.5 + Math.atan2(-v.z, v.x) / (2 * Math.PI); uv[2 * i + 1] = 0.5 - Math.asin(Math.max(-1, Math.min(1, v.y))) / Math.PI; }
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); } gObj.traverse(m => { if (m.isMesh) hitGlobe.push(m); }); Dots.attach(globe);
    const cz = ROOM.z0 + 0.33; put('TR_Case', C.x, cz); obstacles.push({ x0: C.x - 2.45, x1: C.x + 2.45, z0: ROOM.z0, z1: ROOM.z0 + 0.7, level: 1 });
    // 5 Dec (later): the models bigger, a little forward and lit inside the case, against a darker back so the white and gold show
    const M15 = (o, k) => { if (o) o.scale.setScalar(k); return o; };
    M15(put('TR_Bike', C.x - 1.45, cz - 0.04, 0, y0 + 0.745), 1.35); M15(put('TR_Moto', C.x + 0.25, cz - 0.04, 0.2, y0 + 0.745), 1.6); M15(put('TR_Heli', C.x + 1.55, cz - 0.04, -0.3, y0 + 0.745), 1.35);
    M15(put('TR_Jet', C.x - 1.15, cz - 0.04, 0.15, y0 + 1.462), 1.4); M15(put('TR_Car', C.x + 1.05, cz - 0.04, 0.25, y0 + 1.462), 1.5);
    { const back = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 1.95), new THREE.MeshLambertMaterial({ color: 0x5a4a3a, emissive: 0x2a2018 })); back.position.set(C.x, y0 + 1.76, ROOM.z0 + 0.05); g.add(back);
      for (const yy of [1.15, 1.85]) { const l = new THREE.PointLight(0xfff0d8, 1.6, 2.6, 1.5); l.position.set(C.x, y0 + yy, cz + 0.05); g.add(l); } }
    put('TR_Rocket', C.x + 2.75, ROOM.z0 + 0.45); obstacles.push({ x0: C.x + 2.45, x1: C.x + 3.05, z0: ROOM.z0, z1: ROOM.z0 + 0.8, level: 1 });
  }).catch(e => console.warn('travel set', e));
  built = true;
  return g;
}
// 6 Dec: the hints that float by the globe and the nearest picture while you are in the room
const _sp = new THREE.Vector3(), _bb = new THREE.Box3();
export function spots(out, px, pz) {
  if (!built || !wasIn) return;
  if (consoleObj) { consoleObj.group.getWorldPosition(_sp); out.push({ key: 'tr-gbtn', text: 'Press a button: planes in the air, or where people live', x: _sp.x, y: _sp.y + 1.25, z: _sp.z, range: 4 }); }
  if (globe) { _bb.setFromObject(globe); out.push({ key: 'tr-globe', text: 'Click the globe to spin it', x: (_bb.min.x + _bb.max.x) / 2, y: _bb.max.y, z: (_bb.min.z + _bb.max.z) / 2, range: 5 }); }
  for (const p of pics) { if (!p.userData.top) { _bb.setFromObject(p); p.userData.top = { x: (_bb.min.x + _bb.max.x) / 2, y: _bb.max.y, z: (_bb.min.z + _bb.max.z) / 2 }; }
    out.push({ key: 'tr-pic', text: 'Click a picture to put it on your travel plan', ...p.userData.top, range: 5.5 }); }
}
export function handleClick(ray) {
  if (!built || !panel || panel.hidden) return null;
  const hits = ray.intersectObjects([...pics, ...hitGlobe, ...(consoleObj ? consoleObj.hits : [])], false); const h = hits[0]; if (!h || h.distance > 9) return null;
  if (h.object.userData.globeMode) return setMode(h.object.userData.globeMode);
  if (pics.includes(h.object)) {
    const n = h.object.userData.place, i = trips.indexOf(n);
    if (i >= 0) trips.splice(i, 1); else trips.push(n); save(); draw();
    return i >= 0 ? `${n} is off your travel plan` : `${n} is on your travel plan ✈`;
  }
  spin = 5.5;   // the globe: a good spin, and an idea
  const names = PICS.map(v => Screens.VIEWS[v].name), pick = names[Math.floor(Math.random() * names.length)];
  return `The globe spins… and stops at: ${pick}. Click its picture to put it on your plan.`;
}
function setMode(k) { const line = Dots.set(k); if (consoleObj) consoleObj.paint(); draw(); return line; }
export const globeMode = k => setMode(k);   // for tests
export function tick(dt, x, z, level, active) {
  if (!built) return; t += dt;
  const inside = active && level === 1 && x < ROOM.x1 - 0.1 && z > ROOM.z0 && z < ROOM.z1;
  if (inside !== wasIn) { wasIn = inside; showPanel(inside); }
  if (!globe || !active) return;
  spin += (0.12 - spin) * Math.min(1, dt * 0.6);
  globe.rotation.y += spin * dt; Dots.tick(dt);
}
