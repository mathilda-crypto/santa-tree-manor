// The white 911 (5 Dec evening), Mathilda's model ("Vintage white 911"), under a snowy steel carport on the left of the garden,
// opposite the helipad, on a silver spot in the snow. "Drive the Porsche (E)": down the road through the woods, over the bridge
// and into the city, where you can turn in the streets and drive back. Built like the helicopter (heli.js): a chase camera you
// can turn by dragging, a dark panel you can drag about, "Faster" and "Take me home". The world beside the road is kept simple.
// Carport: Blender (car3d/carport.blend → st/garden/Carport.json). Car: st/garden/Porsche_911.json.
import * as THREE from 'three';
import { startSound, drive as engineDrive, stopDrive } from './engine.js';   // 5 Dec (night): the engine starting
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

export const PORT = { x: -23.5, z: 17 };   // 7 Dec: 3.5 m further out towards the path, so the car shows past the spruce   // 6 Dec: 4 m further forward, clear of the hangar                 // the carport (its open side faces east, towards the path)
const PARK = { x: PORT.x + 0.3, z: PORT.z, h: Math.PI / 2 };   // where the car stands, nose out (6 Dec: under the roof again, now the carport has moved forward)
const C = { mode: 'parked', x: PARK.x, z: PARK.z, y: 0, h: PARK.h, v: 0, steer: 0, camYaw: 0, camPitch: 0.16, spin: 0, t: 0 };
export const state = C;
export function testOk(x, z) { return allowed(x, z); }
export function _pos() { return { x: +C.x.toFixed(2), z: +C.z.toFixed(2), v: +C.v.toFixed(2), mode: C.mode }; }   // for tests
export function testAt(x, z, h) { C.mode = 'driving'; C.x = x; C.z = z; C.h = h; C.v = 0; C.camYaw = h; if (hud) hud.hidden = false; place(); }   // for testing
export function busy() { return C.mode !== 'parked'; }
let model = null, wheels = [], hud = null, fastOn = false, opts = {};

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------------------------------------------------------------- the way to the city
// from the woods road (app.js roadX) east through the forest, up a ramp onto the bridge over the river, down into the city
const ROUTE = [];
export function buildRoute(roadX) {
  for (let z = 36; z <= 104; z += 2) ROUTE.push([roadX(z), z]);
  for (const p of [[16, 114], [30, 124], [60, 132], [110, 134], [170, 124], [230, 100], [285, 58], [322, 22], [346, 6], [370, 0], [490, 0], [530, 4], [580, 7], [1340, 7]]) ROUTE.push(p);
}
function nearRoute(x, z) {   // distance to the route and the nearest point on it
  let best = 1e9;
  for (let i = 1; i < ROUTE.length; i++) {
    const [ax, az] = ROUTE[i - 1], [bx, bz] = ROUTE[i], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)) : 0, d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < best) best = d;
  }
  return best;
}
export const routeDist = nearRoute;
// 5 Dec (night): road assist: where along the route you are, and a point a little ahead in the way you are facing
let CUM = null;
function routeAt(x, z) {
  if (!CUM) { CUM = [0]; for (let i = 1; i < ROUTE.length; i++) CUM.push(CUM[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1])); }
  let best = 1e9, bs = 0;
  for (let i = 1; i < ROUTE.length; i++) {
    const [ax, az] = ROUTE[i - 1], [bx, bz] = ROUTE[i], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)) : 0, d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < best) { best = d; bs = CUM[i - 1] + Math.sqrt(L) * t; }
  }
  return { d: best, s: bs };
}
function routePoint(s) {
  s = Math.max(0, Math.min(CUM[CUM.length - 1], s));
  let i = 1; while (i < CUM.length - 1 && CUM[i] < s) i++;
  const t = (s - CUM[i - 1]) / Math.max(1e-6, CUM[i] - CUM[i - 1]);
  return [ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * t, ROUTE[i - 1][1] + (ROUTE[i][1] - ROUTE[i - 1][1]) * t];
}
function assistHeading(x, z, h, v) {   // the heading that follows the road, or null when you are not on it
  if (!ROUTE.length) return null;
  const r = routeAt(x, z), inG = opts.gardenOk && opts.gardenOk(x, z);
  const look = 7 + Math.abs(v) * 0.45, [ax, az] = routePoint(r.s + 2), [bx, bz] = routePoint(r.s - 2);
  const along = Math.atan2(ax - bx, -(az - bz)), fwd = Math.cos(wrap(along - h)) >= 0;   // which way along the road you face
  if (r.d > 9 || (inG && !fwd && r.s < 14)) {   // in the garden: towards the gate and the road, or home to the carport, whichever you are facing
    if (!inG) return null;
    const [gx, gz] = routePoint(6), toGate = Math.atan2(gx - x, -(gz - z)), toHome = Math.atan2(PARK.x + 3 - x, -(PARK.z - z));
    if (!(r.s < 14 && !fwd && r.d < 9) && Math.abs(wrap(toGate - h)) < 1.3) return toGate;
    if (Math.abs(wrap(toHome - h)) < 1.6 && Math.hypot(x - PARK.x, z - PARK.z) > 3) return toHome;
    return null;
  }
  const [px, pz] = routePoint(r.s + (fwd ? look : -look));
  return Math.atan2(px - x, -(pz - z));
}
const CITY = { x0: 490, x1: 1350, z0: -650, z1: 650 };
const inStreet = (x, z) => x > CITY.x0 && x < CITY.x1 && z > CITY.z0 && z < CITY.z1 && (((x % 60) + 60) % 60 > 1.4 && ((x % 60) + 60) % 60 < 12.6 || ((z % 60) + 60) % 60 > 1.4 && ((z % 60) + 60) % 60 < 12.6);
// the ramps up to the bridge deck (9.8 m) and down again
const deckY = (x, z) => (x > 300 && x < 570 && z > -8 && z < 16) ? 9.8 * Math.max(0, Math.min(1, (x - 300) / 70, 1 - (x - 490) / 80)) : 0;
function bodyOk(x, z, h) {   // 5 Dec (night): the whole car, nose and tail, not just its middle
  const sx = Math.sin(h) * 1.9, sz = -Math.cos(h) * 1.9;
  const end = (ex, ez) => (opts.gardenEnd && opts.gardenEnd(ex, ez)) || allowed(ex, ez);   // the ends keep a smaller margin
  return allowed(x, z) && end(x + sx, z + sz) && end(x - sx, z - sz) && !portHit(x, z, h);
}
// 7 Dec (evening): the carport's slatted back wall and its four posts are solid: the car can't be reversed (or driven) into them
function portHit(x, z, h) {
  if (Math.abs(x - PORT.x) > 7 || Math.abs(z - PORT.z) > 6) return false;
  const fx = Math.sin(h), fz = -Math.cos(h), rx = -fz, rz = fx, W0 = PORT.x - 3.05, Z0 = PORT.z - 1.8, Z1 = PORT.z + 1.8;
  for (const [a, b] of [[2.25, 0.9], [2.25, -0.9], [-2.25, 0.9], [-2.25, -0.9], [-2.25, 0], [2.25, 0], [0, 0.9], [0, -0.9]]) {
    const px = x + fx * a + rx * b, pz = z + fz * a + rz * b;
    if (px < W0 + 0.15 && px > W0 - 0.6 && pz > Z0 - 0.2 && pz < Z1 + 0.2) return true;   // the back wall
    for (const [qx, qz] of [[W0, Z0], [W0, Z1], [PORT.x + 3.05, Z0], [PORT.x + 3.05, Z1]]) if (Math.hypot(px - qx, pz - qz) < 0.22) return true;   // the posts
  }
  return false;
}
function allowed(x, z) {
  if (opts.gardenOk && opts.gardenOk(x, z)) return true;
  if (x > 368 && x < 492) return Math.abs(z) < 5.6;          // on the bridge
  const d = nearRoute(x, z); if (d < (z < 106 && x < 20 ? 3.6 : 5.4)) return true;   // a little wider (5 Dec night)
  return inStreet(x, z);
}

// ---------------------------------------------------------------- build
function loadJSON(url) { return fetch(url).then(r => r.json()).then(j => new Promise((ok, no) => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */ new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => ok(g.scene), no); })); }
export function setup(o) {
  opts = o; const scene = o.scene, env = o.env;
  // the silver spot in the snow
  { const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 20, 128, 128, 128);
      gr.addColorStop(0, 'rgba(235,240,248,1)'); gr.addColorStop(0.72, 'rgba(205,212,224,1)'); gr.addColorStop(0.9, 'rgba(225,230,240,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.8})`; g.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const pad = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ map: tex, transparent: true, metalness: 0.85, roughness: 0.22, envMap: env || null, envMapIntensity: 1.3, color: 0xdfe5ee, emissive: 0x3a414e, depthWrite: false }));
    pad.rotation.x = -Math.PI / 2; pad.scale.set(5.2, 3.6, 1); pad.position.set(PORT.x + 0.6, (o.floor ? o.floor(PORT.x, PORT.z) : 0) + 0.025, PORT.z); scene.add(pad); }
  loadJSON('st/garden/Carport.json').then(cp => {
    cp.traverse(m => { if (!m.isMesh) return; const s = m.material, c = s.color.clone(), n = s.name || '';
      m.material = /Steel/.test(n) ? new THREE.MeshStandardMaterial({ color: 0x1a1c20, metalness: 0.7, roughness: 0.4, envMap: env || null, emissive: 0x08090b })
        : /Lamp/.test(n) ? new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.25, 0.8) })
        : new THREE.MeshLambertMaterial({ color: c, emissive: c.clone().multiplyScalar(/Snow/.test(n) ? 0.45 : 0.3) }); });
    cp.position.set(PORT.x, o.floor ? o.floor(PORT.x, PORT.z) : 0, PORT.z); scene.add(cp);
    const l = new THREE.PointLight(0xffd9a0, 1.2, 7, 1.6); l.position.set(PORT.x + 0.6, 2.3, PORT.z); scene.add(l);
  }).catch(e => console.warn('carport', e));
  loadJSON('st/garden/Porsche_911.json').then(car => {
    model = new THREE.Group(); model.name = 'Porsche'; scene.add(model); model.add(car);
    car.traverse(m => { if (!m.isMesh) return; const s = m.material, n = s.name || '', c = s.color.clone();
      m.material = /glass|window|lens|Mirror glass/i.test(n) ? new THREE.MeshStandardMaterial({ color: c, metalness: 0.2, roughness: 0.08, envMap: env || null, envMapIntensity: 1.4, emissive: /lens/i.test(n) ? 0x404040 : 0x000000 })
        : /alloy|rim|polished|nut|cap|Exhaust/i.test(n) ? new THREE.MeshStandardMaterial({ color: c, metalness: 0.9, roughness: 0.25, envMap: env || null })
        : /turn signal/i.test(n) ? new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(1.2) })
        : /red rear light/i.test(n) ? new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 0.08, 0.06) })
        : new THREE.MeshStandardMaterial({ color: c, metalness: /body|roof|painted|White mirror/i.test(n) ? 0.25 : 0.05, roughness: /body|roof|painted|White mirror/i.test(n) ? 0.28 : 0.6, envMap: env || null, envMapIntensity: 0.9, emissive: c.clone().multiplyScalar(0.12) }); });
    // the four wheels: every part within the tyre's reach turns about the wheel's centre
    car.updateMatrixWorld(true);
    const centres = [[-1.23, -0.745], [-1.23, 0.745], [1.10, -0.745], [1.10, 0.745]];
    const parts = []; car.traverse(m => { if (m.isMesh) parts.push(m); });
    for (const [cx, cz] of centres) {
      const steerG = new THREE.Group(); steerG.position.set(cx, 0.325, cz); model.add(steerG);
      const spinG = new THREE.Group(); steerG.add(spinG);
      for (const m of parts) { const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
        if (Math.abs(c.x - cx) < 0.36 && Math.abs(c.z - cz) < 0.2 && c.y < 0.7 && s.x < 0.75) spinG.attach(m); }
      wheels.push({ steerG, spinG, front: cx < 0 });
    }
    // 6 Dec (evening): the lights were meant for the name sign over the car, not the car (app.js)
    place();
  }).catch(e => console.warn('porsche', e));
  buildHud();
  // the road on to the city: asphalt with a white edge line; ramps up to the bridge on banks of snow
  { const pos = [], idx = [], N = ROUTE.length; let start = ROUTE.findIndex(p => p[1] >= 104);
    const pts = []; for (let i = start; i < N - 1; i++) { const [ax, az] = ROUTE[i], [bx, bz] = ROUTE[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 4)); for (let k = 0; k < n; k++) pts.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); }
    pts.push(ROUTE[N - 1]);
    for (let i = 0; i < pts.length; i++) {
      const [x, z] = pts[i], [x2, z2] = pts[Math.min(pts.length - 1, i + 1)], [x1, z1] = pts[Math.max(0, i - 1)], dx = x2 - x1, dz = z2 - z1, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
      const w = x > 360 && x < 500 ? 5.4 : 3.8, y = deckY(x, z) + 0.04 + (x < 368 || x > 492 ? 0 : 0.02);
      pos.push(x + nx * w, y, z + nz * w, x - nx * w, y, z - nz * w, x + nx * (w + 1.6), Math.max(0, y - 1.6), z + nz * (w + 1.6), x - nx * (w + 1.6), Math.max(0, y - 1.6), z - nz * (w + 1.6));
      if (i) { const a = (i - 1) * 4, b = i * 4; idx.push(a, b, a + 1, b, b + 1, a + 1, a + 2, b + 2, a, b + 2, b, a, a + 1, b + 1, a + 3, b + 1, b + 3, a + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const cols = []; for (let i = 0; i < pts.length; i++) cols.push(0.2, 0.21, 0.24, 0.2, 0.21, 0.24, 0.82, 0.85, 0.9, 0.82, 0.85, 0.9); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    const road = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x121418, side: THREE.DoubleSide })); road.name = 'Road_to_the_city'; scene.add(road);
    // the avenue into the city
    const av = new THREE.Mesh(new THREE.PlaneGeometry(860, 13), new THREE.MeshLambertMaterial({ color: 0x2c2f36, emissive: 0x101216 })); av.rotation.x = -Math.PI / 2; av.position.set(920, 0.03, 7); scene.add(av);
    // headlight-coloured street lamps along the forest road
    const lp = []; for (let i = 0; i < pts.length; i += 6) { const [x, z] = pts[i]; if (x > 360 && x < 500) continue; lp.push(x, deckY(x, z) + 5, z); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'), gr = q.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,230,170,1)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
    scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ map: glow, size: 2.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); }
}
function place() {
  if (!model) return;
  model.position.set(C.x, C.y, C.z); model.rotation.set(0, -C.h - Math.PI / 2, 0);
  for (const w of wheels) { w.spinG.rotation.z = C.spin; if (w.front) w.steerG.rotation.y = -C.steer; }
}
export function hits(ray) { return model ? ray.intersectObject(model, true)[0] : null; }
export function near(x, z) { return C.mode === 'parked' && Math.hypot(x - C.x, z - C.z) < 10; }

// ---------------------------------------------------------------- the panel (as the helicopter's)
let say = () => {}, mini = null;
// 6 Dec (evening): a string of Christmas lights round the roof, so the Snowcrawler is easy to see in the dark. The bulbs sit on
// the roof itself (found by dropping a ray onto the car) and twinkle slowly.
let lights = null, lightCols = [], lt = 0;
const LCOL = [[2.2, 0.25, 0.2], [2.2, 1.6, 0.4], [0.35, 1.9, 0.5], [0.45, 0.8, 2.4], [2.1, 2.0, 1.7]];
function roofLights(car) {
  const ms = []; car.traverse(m => { if (m.isMesh) ms.push(m); }); car.updateMatrixWorld(true);
  const rc = new THREE.Raycaster(), inv = new THREE.Matrix4().copy(model.matrixWorld).invert(), pts = [];
  const N = 34, cx = 0.08, hx = 0.62, hz = 0.5;
  for (let i = 0; i < N; i++) {   // round the roof: a rounded rectangle, walked at an even pace
    const a = i / N * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), k = 1 / Math.pow(Math.abs(c) ** 4 + Math.abs(sn) ** 4, 0.25);
    const lx = cx + c * k * hx, lz = sn * k * hz, o = new THREE.Vector3(lx, 3, lz).applyMatrix4(model.matrixWorld);
    rc.set(o, new THREE.Vector3(0, -1, 0)); const h = rc.intersectObjects(ms, false)[0]; if (!h) continue;
    const p = h.point.applyMatrix4(inv); if (p.y < 0.9) continue; p.y += 0.02; pts.push(p);
  }
  if (!pts.length) return;
  lights = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), pts.length);
  const M = new THREE.Matrix4(), col = new THREE.Color();
  pts.forEach((p, i) => { M.makeTranslation(p.x, p.y, p.z); lights.setMatrixAt(i, M); lightCols.push(LCOL[i % LCOL.length]); col.setRGB(...lightCols[i]); lights.setColorAt(i, col); });
  lights.frustumCulled = false; model.add(lights);
  const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...pts, pts[0]].map(p => p.clone().setY(p.y - 0.012))), new THREE.LineBasicMaterial({ color: 0x14301c })); model.add(wire);
}
function twinkle(dt) {
  if (!lights) return; lt += dt; if (lt % 0.12 > dt) return;   // a few times a second is plenty
  const col = new THREE.Color();
  for (let i = 0; i < lightCols.length; i++) { const f = 0.55 + 0.45 * Math.max(0, Math.sin(lt * 1.7 + i * 2.39)); const [r, g, b] = lightCols[i]; lights.setColorAt(i, col.setRGB(r * f, g * f, b * f)); }
  lights.instanceColor.needsUpdate = true;
}
function buildHud() {
  say = opts.say || say;
  hud = document.createElement('section'); hud.className = 'panel heli-hud car-hud'; hud.hidden = true; hud.setAttribute('aria-label', 'The Porsche');
  hud.innerHTML = `<b class="hh-read">The Porsche</b><div class="hh-row"><button type="button" class="hh-fast" aria-pressed="false">⏩ Faster</button><button type="button" class="hh-turn">↺ Turn around</button><button type="button" class="hh-land">Take me home</button></div><small>Hold ↑ and the car follows the road · ↓ brake and reverse · ← → steer yourself · drag the screen to look around</small><button type="button" class="hh-x" aria-label="Hide the panel">×</button><span class="hh-grip" aria-hidden="true">⠿</span>`;
  document.body.appendChild(hud);
  const st = document.createElement('style'); st.textContent = 'body.car-on header.panel{display:none}.car-hud{left:50%;transform:translateX(-50%);top:14px;padding:10px 14px 9px;z-index:3;display:flex;flex-direction:column;align-items:center;gap:6px;max-width:calc(100vw - 20px)}.car-hud[hidden]{display:none}.car-hud button{min-height:44px}.car-hud small{font-size:11.5px}@media(max-width:650px){.car-hud{top:auto;bottom:calc(var(--navh,150px) + 160px)}}'; document.head.appendChild(st);
  hud.addEventListener('pointerdown', e => e.stopPropagation());
  const fb = hud.querySelector('.hh-fast'); fb.onclick = () => { fastOn = !fastOn; fb.setAttribute('aria-pressed', fastOn); fb.textContent = fastOn ? '⏩ Faster: on' : '⏩ Faster'; };
  hud.querySelector('.hh-turn').onclick = () => { if (Math.abs(C.v) > 6) { say('Slow down first'); return; } C.v = 0; C.turn = { left: Math.PI / 2, t: 0, dir: 0 };   /* 9 Dec: a quarter turn at a time (Mathilda) */ };
  hud.querySelector('.hh-land').onclick = () => home(true);   // 8 Dec: the button takes you to the garden gate
  mini = document.createElement('button'); mini.type = 'button'; mini.className = 'panel hh-mini'; mini.hidden = true; mini.textContent = '🚗 Car panel'; document.body.appendChild(mini);
  hud.querySelector('.hh-x').onclick = () => { hud.hidden = true; if (C.mode !== 'parked') mini.hidden = false; };
  mini.onclick = () => { mini.hidden = true; if (C.mode !== 'parked') hud.hidden = false; };
  mini.addEventListener('pointerdown', e => e.stopPropagation());
  { let d = null;   // drag the panel about by its frame
    hud.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); const r = hud.getBoundingClientRect(); d = { dx: e.clientX - r.left, dy: e.clientY - r.top }; hud.classList.add('dragging'); hud.setPointerCapture(e.pointerId); });
    hud.addEventListener('pointermove', e => { if (!d) return; const r = hud.getBoundingClientRect(); Object.assign(hud.style, { left: Math.max(4, Math.min(innerWidth - r.width - 4, e.clientX - d.dx)) + 'px', top: Math.max(4, Math.min(innerHeight - r.height - 4, e.clientY - d.dy)) + 'px', bottom: 'auto', transform: 'none' }); });
    const end = () => { d = null; hud.classList.remove('dragging'); }; hud.addEventListener('pointerup', end); hud.addEventListener('pointercancel', end); hud.addEventListener('lostpointercapture', end); }
}
export function start() { if (C.mode !== 'parked') return; C.mode = 'driving'; C.left = false; C.turn = null; C.t = 0; C.v = 0; C.camYaw = C.h + 2.3; C.camPitch = 0.22;   /* you see the car from the side front first; the camera swings behind as you drive */ hud.hidden = false; mini.hidden = true; say('The engine starts. Hold ↑ and it follows the road · ← → to steer yourself'); try { startSound(); } catch (e) {} }
function home(btn) { const done = () => { abort(); if (opts.onDone) opts.onDone(!!btn); }; if (opts.fade) opts.fade(done, btn ? 'Home again – the garden gate' : 'Back home under the carport'); else done(); }
export function abort() { stopDrive(); document.body.classList.remove('car-on'); if (hud) hud.hidden = true; if (mini) mini.hidden = true; C.mode = 'parked'; C.turn = null; C.x = PARK.x; C.z = PARK.z; C.h = PARK.h; C.v = 0; C.steer = 0; C.y = opts.floor ? opts.floor(C.x, C.z) : 0; place(); }

// ---------------------------------------------------------------- driving
export function update(dt, want, joy, dragging) {
  document.body.classList.toggle('car-on', C.mode !== 'parked');
  twinkle(dt);
  if (C.mode === 'parked') return;
  C.t += dt;
  if (C.turn) {   // turning round (a three-point turn): one way round, edging back or forward where it is tight
    const T = C.turn, step = Math.min(T.left, 2.4 * dt); T.t += dt; C.v = 0; T.ok = false;
    if (!T.dir) { let best = 1, bestN = -1; for (const d of [1, -1]) { let n = 0; for (let a = 0.2; a <= Math.PI; a += 0.2) { if (!bodyOk(C.x, C.z, C.h + d * a)) break; n++; } if (n > bestN) { bestN = n; best = d; } } T.dir = best; }
    const h2 = wrap(C.h + T.dir * step), sx = Math.sin(C.h), sz = -Math.cos(C.h);
    for (const m of [0, -0.12, 0.12, -0.25, 0.25]) {   // turn on the spot, or with a little roll back / forward
      const x2 = C.x + sx * m, z2 = C.z + sz * m;
      if (bodyOk(x2, z2, h2) || (!bodyOk(C.x, C.z, C.h) && allowed(x2, z2))) { C.x = x2; C.z = z2; C.h = h2; T.left -= step; T.ok = true; break; }
      T.ok = false;
    }
    if (!T.ok) {   // no room to turn: roll back (or forward) a little, then try again
      T.roll = T.roll || -1;
      for (let k = 0; k < 2; k++) { const r = T.roll * 3 * dt, x3 = C.x + sx * r, z3 = C.z + sz * r; if (bodyOk(x3, z3, C.h)) { C.x = x3; C.z = z3; break; } T.roll = -T.roll; }
    }
    if (!T.ok && T.t > 1.5 && !T.spot) {   // still no room: find the nearest place where the car can turn right round
      const free = (x, z) => { for (let a = 0; a <= Math.PI * 2; a += 0.3) if (!bodyOk(x, z, C.h + a)) return false; return true; };
      let best = null; for (let r = 1; r <= 12 && !best; r += 1) for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) { const x = C.x + Math.sin(a) * r, z = C.z - Math.cos(a) * r; if (free(x, z)) { best = { x, z }; break; } }
      T.spot = best || 'none';
    }
    if (T.spot && T.spot !== 'none' && !T.ok) { const dx = T.spot.x - C.x, dz = T.spot.z - C.z, d = Math.hypot(dx, dz), k = Math.min(1, 4 * dt / Math.max(d, 1e-3)); C.x += dx * k; C.z += dz * k; if (d < 0.05) T.spot = null; }
    if (T.left <= 0.001) { C.turn = null; C.camYaw = C.h; say('Turned around'); }
    else if (T.t > 9) { C.turn = null; say('No room to turn here · back out with ↓ first'); }
    try { engineDrive(0, 0.15, dt); } catch (e) {}
    place(); return;
  }
  const f = (want.has('forward') ? 1 : 0) - (want.has('back') ? 1 : 0) - joy.y, s = (want.has('right') || want.has('turnR') ? 1 : 0) - (want.has('left') || want.has('turnL') ? 1 : 0) + joy.x;
  const inGarden = opts.gardenOk && opts.gardenOk(C.x, C.z);
  const nearGate = !inGarden && ROUTE.length && C.x < 40 && routeAt(C.x, C.z).s < 45;   // slow down before the garden
  const dHome = Math.hypot(C.x - PARK.x, C.z - PARK.z); if (dHome > 12) C.left = true;
  if (C.left && inGarden && dHome < 3.2) { C.left = false; C.v = 0; home(); return; }   // back at the carport: it parks itself
  const top = C.left && inGarden && dHome < 22 ? Math.max(4, dHome * 0.9) : inGarden || nearGate ? 20 : (fastOn || want.has('fast') ? 80 : 61.2);   // in the garden it rolls; out on the road it is fast (7 Dec: 220 km/h, 288 with Faster)
  if (f > 0.05) C.v += (C.v < 0 ? 30 : 34 * (1 - Math.max(0, C.v) / top) + 4) * f * dt;   // 5 Dec (night): arrows only, and it picks up speed quickly
  else if (f < -0.05) C.v += (C.v > 0.5 ? -30 : -10) * -f * dt * (C.v < -12 ? 0 : 1);
  else C.v -= Math.sign(C.v) * Math.min(Math.abs(C.v), (3 + Math.abs(C.v) * 0.09) * dt);
  if (C.v > top) C.v += (top - C.v) * Math.min(1, dt * 2);
  const maxSteer = 0.55 / (1 + Math.abs(C.v) * 0.07);
  let sIn = Math.max(-1, Math.min(1, s));
  const touchOn = document.body.classList.contains('touchui');   // 8 Dec: with the joystick the road keeps helping while you steer, and a stuck car is set back on the road
  const inG = opts.gardenOk && opts.gardenOk(C.x, C.z), ah = (touchOn ? Math.abs(sIn) < 0.75 : Math.abs(sIn) < 0.05) && C.v > 1 && !C.turn && !(inG && Math.hypot(C.x - PORT.x, C.z - PORT.z) < (touchOn ? 6 : 14)) ? assistHeading(C.x, C.z, C.v < 0 ? wrap(C.h + Math.PI) : C.h, C.v) : null;
  if (ah !== null) { const want = C.v < 0 ? wrap(ah + Math.PI) : ah, as = Math.max(-1, Math.min(1, wrap(want - C.h) * 2.2 * Math.sign(C.v)));
    sIn = touchOn ? Math.max(-1, Math.min(1, as * (1 - Math.min(1, Math.abs(sIn) * 1.3)) + sIn)) : as; }   // hands off the arrows: the car follows the road
  C.steer += (sIn * maxSteer - C.steer) * Math.min(1, dt * 6);
  C.h = wrap(C.h + C.v * Math.tan(C.steer) / 2.33 * dt);
  const fx = Math.sin(C.h), fz = -Math.cos(C.h), st = C.v * dt, nx = C.x + fx * st, nz = C.z + fz * st;
  const stuck = !bodyOk(C.x, C.z, C.h);   // already wedged in: any move whose middle is free gets you out
  const fits = (x, z, h) => stuck ? allowed(x, z) : bodyOk(x, z, h);
  if (fits(nx, nz, C.h)) { C.x = nx; C.z = nz; }
  else if (Math.abs(nx - C.x) > 0.004 * Math.abs(st) + 1e-4 && fits(nx, C.z, C.h)) { C.x = nx; C.v *= 0.97; }   /* 7 Dec (evening): only a real slide along the wall counts, */
  else if (Math.abs(nz - C.z) > 0.004 * Math.abs(st) + 1e-4 && fits(C.x, nz, C.h)) { C.z = nz; C.v *= 0.97; }   /* so against a wall the speed drops to 0 */
  else if ((() => { for (const dh of [0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.25, -1.25]) { const hx = C.x + Math.sin(C.h + dh) * st, hz = C.z - Math.cos(C.h + dh) * st; if (fits(hx, hz, C.h + dh * Math.min(1, dt * 5))) { C.x = hx; C.z = hz; C.h = wrap(C.h + dh * Math.min(1, dt * 5)); C.v *= 0.985; return true; } } return false; })()) {}   // slide round a post or a corner
  else { C.v *= 0.3; if (Math.abs(C.v) < 0.3) C.v = 0; }   // the wall: stop (back out with ↓)
  if (touchOn) {   // 8 Dec: pushing the joystick but going nowhere for over a second: back on the road, facing the way you were heading
    if (Math.abs(f) > 0.3) { C.stT = (C.stT || 0) + dt; C.stD = (C.stD || 0) + Math.hypot(C.x - (C.px === undefined ? C.x : C.px), C.z - (C.pz === undefined ? C.z : C.pz)); } else { C.stT = 0; C.stD = 0; }
    C.px = C.x; C.pz = C.z;
    if (C.stT > 1.2) { if (C.stD < 0.5 && ROUTE.length) rescue(f < 0); C.stT = 0; C.stD = 0; }
  }
  const ground = opts.gardenOk && opts.gardenOk(C.x, C.z) && opts.floor ? opts.floor(C.x, C.z) : deckY(C.x, C.z);
  C.y += (ground - C.y) * Math.min(1, dt * 10);
  C.spin -= st / 0.325;
  try { engineDrive(C.v, Math.max(0, Math.min(1, Math.abs(f))) * (f * C.v >= 0 || Math.abs(C.v) < 0.5 ? 1 : 0), dt); } catch (e) {}   // the engine sound follows the speed and the throttle
  place();
  if (!dragging) C.camYaw += wrap(C.h - C.camYaw) * Math.min(1, dt * Math.min(2.2, 0.05 + Math.abs(C.v) * 0.35));
  hud.querySelector('.hh-read').textContent = `${Math.round(Math.abs(C.v) * 3.6)} km/h${C.v < -0.5 ? ' · reverse' : ''}${C.x > CITY.x0 ? ' · in the city' : C.x > 300 ? ' · over the bridge' : !inGarden ? ' · on the road' : ''}`;
}
function rescue(reversing) {   // the nearest free place on the road, the nose the way you were going
  const r = routeAt(C.x, C.z), goH = reversing ? wrap(C.h + Math.PI) : C.h;
  for (const ds of [0, 3, -3, 6, -6, 10, -10, 16, -16, 24, -24]) {
    const s = Math.max(4, r.s + ds), [px, pz] = routePoint(s), [ax, az] = routePoint(s + 2), [bx, bz] = routePoint(s - 2);
    let hh = Math.atan2(ax - bx, -(az - bz)); if (Math.cos(wrap(hh - goH)) < 0) hh = wrap(hh + Math.PI);
    if (bodyOk(px, pz, hh)) { C.x = px; C.z = pz; C.h = hh; C.v = 0; C.steer = 0; C.px = px; C.pz = pz; say('Back on the road – push the joystick to drive on'); return true; }
  }
  return false;
}
// the chase camera: behind and a little above, turned by dragging
export function camera(cam, look) {
  C.camYaw += look.dyaw; C.camPitch = Math.max(-0.1, Math.min(0.9, C.camPitch + look.dpitch));
  const dist = 7.2 + Math.abs(C.v) * 0.04, back = new THREE.Vector3(-Math.sin(C.camYaw), 0, Math.cos(C.camYaw));
  const pos = new THREE.Vector3(C.x, C.y + 1.1, C.z).addScaledVector(back, dist * Math.cos(C.camPitch)); pos.y += dist * Math.sin(C.camPitch) + 0.8;
  cam.position.copy(pos); cam.lookAt(C.x + Math.sin(C.h) * 2, C.y + 1.0, C.z - Math.cos(C.h) * 2);
}
