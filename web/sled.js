// Valkyrie, the snowmobile (6 Dec). Mathilda's model ("Pearl Touring Drive"), parked on the right of the path by the
// lanterns. "Ride Valkyrie (E)": out through the forest round the garden and on into the snowy hills beyond, up and down
// the slopes, and off the snow drifts in the air. Built like the Porsche (car.js): a chase camera you can turn by dragging,
// a dark panel you can drag about, "Faster" and "Take me home". The hills, the drifts and the trees on them are made here.
import * as THREE from 'three';
import * as Music from './music.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

export const PARK = { x: 9.2, z: 24.6, h: -0.4 + Math.PI };   // 6 Dec (evening): turned round, nose to the gate, and half way nearer the path   // nose towards the house, on the right of the path (6 Dec: out in the open, past the spruce)
const C = { mode: 'parked', x: PARK.x, z: PARK.z, y: 0, vy: 0, h: PARK.h, v: 0, steer: 0, pitch: 0, roll: 0, air: false, camYaw: 0, camPitch: 0.2, t: 0, airT: 0 };
export const state = C;
const R_MAX = 128, G = 9.8;
let model = null, opts = {}, hud = null, mini = null, fastOn = false, lamp = null, say = () => {};
const trees = [];   // [x, z, r] what you can hit
// 6 Dec: the trees bow aside for the Valkyrie: those near the line from the camera to a little ahead of her lean away from it,
// each to its own side, and stand up again when she has passed. A group: {x, y, z, inst: [[mesh, index, matrix]], a, dx, dz}
const bendG = [], bendM = new Set(), _M = new THREE.Matrix4(), _T = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _ax = new THREE.Vector3();
function bendSet(G) {
  _ax.set(G.dz, 0, -G.dx).normalize(); _Q.setFromAxisAngle(_ax, G.a);
  for (const [m, i, M0] of G.inst) { _M.makeTranslation(-G.x, -G.y, -G.z).premultiply(_T.makeRotationFromQuaternion(_Q)); _M.premultiply(_T.makeTranslation(G.x + G.dx * G.s, G.y, G.z + G.dz * G.s)).multiply(M0); m.setMatrixAt(i, _M); bendM.add(m); }
}
function bendTick(dt, cx, cz) {
  const fx = Math.sin(C.h), fz = -Math.cos(C.h), ax = C.x + fx * 7, az = C.z + fz * 7, sx = ax - cx, sz = az - cz, L = sx * sx + sz * sz || 1, k = Math.min(1, dt * 3);
  for (const G of bendG) {
    let want = 0, wantS = 0; const R = G.r0 + 3;   // reach: the tree's own spread and 3 m more
    if (cx !== null && Math.abs(G.x - C.x) < 30 && Math.abs(G.z - C.z) < 30) {
      const t = Math.max(0, Math.min(1, ((G.x - cx) * sx + (G.z - cz) * sz) / L)), nx = cx + sx * t, nz = cz + sz * t; let dx = G.x - nx, dz = G.z - nz; const d = Math.hypot(dx, dz);
      if (d < R) { want = 0.55 * (1 - d / R) ** 0.7; wantS = Math.max(0, G.r0 * 0.9 + 1.3 - d);   // bow, and step aside far enough to clear the way
        if (d < 0.05) { dx = fz; dz = -fx; } const l = Math.hypot(dx, dz); G.dx = dx / l; G.dz = dz / l; }
    }
    if (Math.abs(want - G.a) < 0.002 && Math.abs(wantS - G.s) < 0.01 && !(want === 0 && (G.a > 0 || G.s > 0))) continue;
    const up = want > G.a || wantS > G.s;
    G.a += (want - G.a) * (up ? k * 2.2 : k * 0.6); G.s += (wantS - G.s) * (up ? k * 2.2 : k * 0.6);
    if (G.a < 0.004 && want === 0) G.a = 0; if (G.s < 0.01 && wantS === 0) G.s = 0; bendSet(G);
  }
  for (const m of bendM) m.instanceMatrix.needsUpdate = true; bendM.clear();
}
function straighten() { for (const G of bendG) if (G.a || G.s) { G.a = 0; G.s = 0; bendSet(G); } for (const m of bendM) m.instanceMatrix.needsUpdate = true; bendM.clear(); }

// ---------------------------------------------------------------- the ground
const sm = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
// snow drifts to jump from: a long gentle ramp up to a lip, then a short steep drop. dir = the way you ride up them
export const DRIFTS = [];
// (placed in setup, where the hills are: along the ring of hills, so you ride round it from one to the next)
function mask(x, z) {   // where the hills may rise: beyond the forest, away from the runway and the road
  const r = Math.hypot(x, z + 6); let m = sm(84, 98, r);
  if (m === 0) return 0;
  m *= 1 - (1 - sm(-34, -18, x)) * (1 - sm(-36, -54, z));   // the apron and runway in the west
  if (opts.routeDist) m *= sm(9, 24, opts.routeDist(x, z));   // the road to the city
  return m;
}
function hills(x, z) {
  const n = 0.55 * Math.sin(x * 0.043 + 1.3) * Math.cos(z * 0.051 - 0.7) + 0.3 * Math.sin(x * 0.097 + z * 0.071 + 2.1) + 0.15 * Math.cos(x * 0.19 - z * 0.16);
  return 7.5 * Math.pow(Math.max(0, n * 0.5 + 0.5), 1.4);
}
function drift(x, z) {
  let h = 0;
  for (const D of DRIFTS) {
    const dx = x - D.x, dz = z - D.z; if (dx * dx + dz * dz > 100) continue;
    const fx = Math.sin(D.dir), fz = -Math.cos(D.dir), u = dx * fx + dz * fz, v = dx * fz - dz * fx;   // u along the ride, v across
    const side = 1 - sm(D.w, D.w + 1.6, Math.abs(v)); if (side <= 0) continue;
    let p = 0; const L = D.len / 2;
    if (u > -L && u <= L - 0.4) p = Math.pow((u + L) / (D.len - 0.4), 1.6);
    else if (u > L - 0.4 && u < L + 1.1) p = 1 - sm(L - 0.4, L + 1.1, u);
    h = Math.max(h, D.hi * p * side);
  }
  return h;
}
export function height(x, z) { const m = mask(x, z); return m ? m * hills(x, z) + drift(x, z) : 0; }

function buildTerrain(scene) {
  // a ring of snow from the forest edge out past the end of the garden's ground, raised into hills where they may be
  const R0 = 82, R1 = 140, NR = 46, NA = 720, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NR; i++) {
    const r = R0 + (R1 - R0) * Math.pow(i / NR, 1.15);
    for (let j = 0; j <= NA; j++) { const a = j / NA * Math.PI * 2, x = Math.sin(a) * r, z = -6 + Math.cos(a) * r; pos.push(x, height(x, z) + 0.015, z); uv.push((x + 130) / 260, 1 - (z + 130) / 260); }
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const x = n.getX(i), y = n.getY(i) + 1.6, z = n.getZ(i), l = Math.hypot(x, y, z); n.setXYZ(i, x / l, y / l, z / l); } }   // soft shading: steep snow stays bright in the moonlight
  const mesh = new THREE.Mesh(g, opts.groundMat || new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 })); mesh.name = 'Hills'; mesh.receiveShadow = false; scene.add(mesh);
  // spruces on the hills (kept off the drifts and where you land after them)
  const cone = new THREE.ConeGeometry(1, 1, 8); cone.translate(0, 0.5, 0);
  const N = 240, tr = new THREE.InstancedMesh(cone, new THREE.MeshLambertMaterial({ color: 0x2a4a38, emissive: 0x0c1a14 }), N * 2), cap = new THREE.InstancedMesh(cone, new THREE.MeshLambertMaterial({ color: 0xeef3fb, emissive: 0x2a3040 }), N);
  let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); let n = 0, tries = 0;
  while (n < N && tries++ < 6000) {
    const a = rnd() * Math.PI * 2, r = 88 + rnd() * 50, x = Math.sin(a) * r, z = -6 + Math.cos(a) * r;
    if (mask(x, z) < 0.5) continue;
    if (DRIFTS.some(D => { const fx = Math.sin(D.dir), fz = -Math.cos(D.dir), u = (x - D.x) * fx + (z - D.z) * fz, v = (x - D.x) * fz - (z - D.z) * fx; return u > -18 && u < 34 && Math.abs(v) < 9; })) continue;
    if (trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 5)) continue;
    const h = 6 + rnd() * 7, y = height(x, z) - 0.3; Q.setFromAxisAngle(up, rnd() * 6);
    const G = { x, y, z, a: 0, s: 0, r0: h * 0.36, dx: 1, dz: 0, inst: [] }; bendG.push(G);
    M.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(h * 0.36, h * 0.62, h * 0.36)); tr.setMatrixAt(n * 2, M); G.inst.push([tr, n * 2, M.clone()]);
    M.compose(new THREE.Vector3(x, y + h * 0.4, z), Q, new THREE.Vector3(h * 0.27, h * 0.6, h * 0.27)); tr.setMatrixAt(n * 2 + 1, M); G.inst.push([tr, n * 2 + 1, M.clone()]);
    M.compose(new THREE.Vector3(x, y + h * 0.62, z), Q, new THREE.Vector3(h * 0.17, h * 0.4, h * 0.17)); cap.setMatrixAt(n, M); G.inst.push([cap, n, M.clone()]);
    trees.push([x, z, 1.1]); n++;
  }
  tr.count = n * 2; cap.count = n; tr.name = 'HillSpruces'; scene.add(tr, cap);
}
// ---------------------------------------------------------------- snow spray
function dot() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); }
const SP = 500; let spray = null, sp = null;
function buildSpray(scene) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SP * 3).fill(-999), 3));
  spray = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xf4f8ff, size: 0.2, map: dot(), alphaTest: 0.02, transparent: true, opacity: 0.9, depthWrite: false, fog: true }));
  spray.frustumCulled = false; spray.visible = false; scene.add(spray);
  sp = Array.from({ length: SP }, () => ({ x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0 }));
}
let spI = 0;
function puff(x, y, z, vx, vy, vz) { const p = sp[spI = (spI + 1) % SP]; Object.assign(p, { x, y, z, vx, vy, vz, life: 0.7 + Math.random() * 0.6 }); }
function updateSpray(dt) {
  const a = spray.geometry.attributes.position.array;
  for (let i = 0; i < SP; i++) { const p = sp[i]; if (p.life > 0) { p.life -= dt; p.vy -= 6 * dt; p.vx *= 0.97; p.vz *= 0.97; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.life <= 0) p.y = -999; } a[i * 3] = p.x; a[i * 3 + 1] = p.y; a[i * 3 + 2] = p.z; }
  spray.geometry.attributes.position.needsUpdate = true;
}
// ---------------------------------------------------------------- the engine: a light two-stroke buzz and the track's hiss
let S = null;
function soundOn() {
  if (S) return; const B = Music.bus(); if (!B) return;
  const { ctx, out } = B, t = ctx.currentTime, fade = ctx.createGain(); fade.gain.setValueAtTime(0, t); fade.gain.linearRampToValueAtTime(0.9, t + 0.6); fade.connect(out);
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(); o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = 42; o2.frequency.value = 84.6;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 3;
  const eg = ctx.createGain(); eg.gain.value = 0.28; const g2 = ctx.createGain(); g2.gain.value = 0.1;
  o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(eg); eg.connect(fade);
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const nz = ctx.createBufferSource(); nz.buffer = buf; nz.loop = true; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.6; const ng = ctx.createGain(); ng.gain.value = 0;
  nz.connect(bp); bp.connect(ng); ng.connect(fade);
  // 7 Dec (evening): the icy crunch under the track: sparse crisp crackles (frozen crust breaking) and a bright scrape of ice
  const sr = ctx.sampleRate, cb = ctx.createBuffer(1, sr * 2, sr), cd = cb.getChannelData(0);
  for (let i = 0; i < cd.length; i++) { if (Math.random() < 0.0016) { const a = 0.3 + Math.random() * 0.7, n = (sr * (0.0015 + Math.random() * 0.006)) | 0; for (let k = 0; k < n && i + k < cd.length; k++) cd[i + k] += a * (Math.random() * 2 - 1) * Math.exp(-k / (n * 0.3)); } }
  const ice = ctx.createBufferSource(); ice.buffer = cb; ice.loop = true; const ihp = ctx.createBiquadFilter(); ihp.type = 'highpass'; ihp.frequency.value = 2200;
  const ipk = ctx.createBiquadFilter(); ipk.type = 'peaking'; ipk.frequency.value = 5200; ipk.Q.value = 1.2; ipk.gain.value = 7; const ig = ctx.createGain(); ig.gain.value = 0;
  ice.connect(ihp); ihp.connect(ipk); ipk.connect(ig); ig.connect(fade);
  const sc = ctx.createBufferSource(); sc.buffer = buf; sc.loop = true; sc.playbackRate.value = 0.93; const shp = ctx.createBiquadFilter(); shp.type = 'highpass'; shp.frequency.value = 6500; const sg = ctx.createGain(); sg.gain.value = 0;
  sc.connect(shp); shp.connect(sg); sg.connect(fade);
  [o1, o2, nz, ice, sc].forEach(o => o.start(t));
  S = { ctx, fade, o1, o2, lp, ng, ice, ig, sg, nodes: [o1, o2, nz, ice, sc] };
}
function soundOff() { if (!S) return; const s = S, now = s.ctx.currentTime; S = null; s.fade.gain.cancelScheduledValues(now); s.fade.gain.setTargetAtTime(0, now, 0.2); s.nodes.forEach(o => { try { o.stop(now + 1.2); } catch (e) {} }); }
function sound(thr) {
  if (!S) return; const now = S.ctx.currentTime, sp = Math.abs(C.v), rpm = 40 + sp * 3.4 + thr * 22 + (C.air ? 30 * thr : 0);
  S.o1.frequency.setTargetAtTime(rpm, now, 0.08); S.o2.frequency.setTargetAtTime(rpm * 2.01, now, 0.08);
  S.lp.frequency.setTargetAtTime(500 + rpm * 9, now, 0.1); S.ng.gain.setTargetAtTime(C.air ? 0 : Math.min(0.22, sp * 0.012), now, 0.06);
  S.ice.playbackRate.setTargetAtTime(0.6 + Math.min(1.6, sp * 0.05), now, 0.1); S.ig.gain.setTargetAtTime(C.air ? 0 : Math.min(0.5, sp * 0.03), now, 0.06);   // 7 Dec (evening): the ice crunch, faster and louder with speed
  S.sg.gain.setTargetAtTime(C.air ? 0 : Math.min(0.12, sp * 0.004 * (1 + 2.5 * Math.abs(C.steer || 0))), now, 0.08);   // and the bright scrape of ice, more in the turns
}
function thump(k) { const B = Music.sfx(0.6); if (!B) return; const { ctx, out } = B, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.25); g.gain.setValueAtTime(0.7 * k, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.4); }
// ---------------------------------------------------------------- setup
function loadJSON(url) { return fetch(url).then(r => r.json()).then(j => new Promise((ok, no) => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })(); new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => ok(g.scene), no); })); }
export function setup(o) {
  opts = o; say = o.say || say; const scene = o.scene;
  for (const [x, z, h] of (o.trees || [])) trees.push([x, z, 0.55 + h * 0.07]);
  (o.trees || []).forEach(([x, z, h], i) => { const G = { x, y: 0, z, a: 0, s: 0, r0: h * 0.47, dx: 1, dz: 0, inst: [] }; for (const m of (o.bend || [])) { const M0 = new THREE.Matrix4(); m.getMatrixAt(i, M0); G.inst.push([m, i, M0]); } if (G.inst.length) bendG.push(G); });   // 6 Dec: the forest bows too
  for (let a = 0, k = 0; a < Math.PI * 2 && DRIFTS.length < 12; a += 0.13) {
    const r = k % 2 ? 100 : 110, x = Math.sin(a) * r, z = -6 + Math.cos(a) * r, dir = -a + (k % 2 ? 0 : Math.PI) + Math.PI / 2, fx = Math.sin(dir), fz = -Math.cos(dir);
    if ([-14, -6, 0, 8, 18, 28].some(u => mask(x + fx * u, z + fz * u) < 0.95 || Math.hypot(x + fx * u, z + fz * u + 6) > R_MAX - 3)) continue;
    if (DRIFTS.some(D => Math.hypot(D.x - x, D.z - z) < 30)) continue;
    DRIFTS.push({ x, z, dir, len: 10, hi: 1.7, w: 3.2 }); k++;
  }
  buildTerrain(scene); buildSpray(scene);
  model = new THREE.Group(); model.name = 'Valkyrie'; scene.add(model);
  lamp = new THREE.SpotLight(0xfff2dc, 0, 38, 0.5, 0.6, 1.2); lamp.position.set(0, 1.0, -1.6); lamp.target.position.set(0, -1.5, -14); model.add(lamp, lamp.target);
  loadJSON('st/garden/Valkyrie.json').then(m => {
    m.rotation.y = -Math.PI / 2;   // the model's nose is -x: turn it to -z (heading 0)
    m.position.x = 0.17;            // its middle over the place it stands
    m.traverse(c => { if (c.isMesh) { c.castShadow = false; c.receiveShadow = false;
      if (c.material && /Pearl enamel/.test(c.material.name)) { const w = new THREE.Color(0xfcfeff); c.material.color.copy(w); c.material.metalness = 0.25; c.material.roughness = 0.28; c.material.emissive = w.clone().multiplyScalar(0.12); } } });   /* 11 Dec: the same white as the Snowcrawler and the helicopter (Mathilda) */
    model.add(m); place();
  }).catch(e => console.warn('Valkyrie', e));
  // the panel
  hud = document.createElement('section'); hud.className = 'panel heli-hud car-hud sled-hud'; hud.hidden = true; hud.setAttribute('aria-label', 'Valkyrie');
  hud.innerHTML = `<b class="hh-read">Santa’s Valkyrie 1984</b><div class="hh-row"><button type="button" class="hh-fast" aria-pressed="false">⏩ Faster</button><button type="button" class="hh-land">Take me home</button></div><small>↑ throttle · ↓ brake and reverse · ← → steer · ride up the snow drifts to jump · drag the screen to look around</small><button type="button" class="hh-x" aria-label="Hide the panel">×</button><span class="hh-grip" aria-hidden="true">⠿</span>`;
  document.body.appendChild(hud);
  const st = document.createElement('style'); st.textContent = 'body.sled-on header.panel{display:none}'; document.head.appendChild(st);
  hud.addEventListener('pointerdown', e => e.stopPropagation());
  const fb = hud.querySelector('.hh-fast'); fb.onclick = () => { fastOn = !fastOn; fb.setAttribute('aria-pressed', fastOn); fb.textContent = fastOn ? '⏩ Faster: on' : '⏩ Faster'; };
  hud.querySelector('.hh-land').onclick = () => home();
  mini = document.createElement('button'); mini.type = 'button'; mini.className = 'panel hh-mini'; mini.hidden = true; mini.textContent = '🛷 Santa’s Valkyrie panel'; document.body.appendChild(mini);
  hud.querySelector('.hh-x').onclick = () => { hud.hidden = true; if (C.mode !== 'parked') mini.hidden = false; };
  mini.onclick = () => { mini.hidden = true; if (C.mode !== 'parked') hud.hidden = false; };
  mini.addEventListener('pointerdown', e => e.stopPropagation());
  place();
}
function place() {
  if (!model) return;
  model.position.set(C.x, C.y, C.z);
  model.rotation.set(0, 0, 0, 'YXZ'); model.rotation.order = 'YXZ'; model.rotation.y = -C.h; model.rotation.x = C.pitch; model.rotation.z = C.roll;
}
export function hits(ray) { return model ? ray.intersectObject(model, true)[0] : null; }
export function near(x, z) { return C.mode === 'parked' && Math.hypot(x - C.x, z - C.z) < 4.5; }
export function busy() { return C.mode !== 'parked'; }
export function start() {
  if (C.mode !== 'parked') return; C.mode = 'riding'; C.t = 0; C.v = 0; C.vy = 0; C.air = false; C.camYaw = C.h + 2.2; C.camPitch = 0.2;
  hud.hidden = false; mini.hidden = true; lamp.intensity = 40; spray.visible = true; soundOn(); Music.scene('sled');   // the ride has its own happy disco tune
  say('Santa’s Valkyrie 1984 is running · ride out through the forest to the hills');
}
function home() { const done = () => { abort(); if (opts.onDone) opts.onDone(); }; if (opts.fade) opts.fade(done, 'Home again – the garden gate'); else done(); }
export function abort() {
  if (C.mode !== 'parked') Music.scene('garden');
  soundOff(); document.body.classList.remove('sled-on'); if (hud) hud.hidden = true; if (mini) mini.hidden = true;
  Object.assign(C, { mode: 'parked', x: PARK.x, z: PARK.z, h: PARK.h, v: 0, vy: 0, steer: 0, pitch: 0, roll: 0, air: false }); C.y = height(C.x, C.z);
  if (lamp) lamp.intensity = 0; if (spray) spray.visible = false; place(); straighten();
}
export function testFree(x, z, h) { return body(x, z, h); }
export function testAt(x, z, h, v = 0) { if (C.mode === 'parked') start(); C.x = x; C.z = z; C.h = h; C.v = v; C.y = height(x, z); C.air = false; place(); }   // for testing
// ---------------------------------------------------------------- riding
function free(x, z) {
  if (Math.hypot(x, z + 6) > R_MAX) return false;
  if (x < -30 && z > -36 && z < 44) return false;               // not onto the apron, the runway or into the hangar
  // 6 Dec (evening): no more stops at trees: they step aside and bow for her (bendTick), so she never gets stuck among them
  if (opts.blocked && Math.hypot(x, z + 6) < 46 && opts.blocked(x, z)) return false;   // the house, the lanterns, the things in the garden
  return true;
}
const body = (x, z, h, dir = 0) => { const fx = Math.sin(h), fz = -Math.cos(h); return free(x, z) && (dir < 0 || free(x + fx * 1.5, z + fz * 1.5)) && (dir > 0 || free(x - fx * 1.4, z - fz * 1.4)); };   // 6 Dec (evening): only the end she is moving towards has to be clear
export function update(dt, want, joy) {
  document.body.classList.toggle('sled-on', C.mode !== 'parked');
  if (!spray) return;
  if (spray.visible) updateSpray(dt);
  if (C.mode === 'parked') return;
  dt = Math.min(dt, 0.05); C.t += dt;
  const f = (want.has('forward') ? 1 : 0) - (want.has('back') ? 1 : 0) - joy.y, s = (want.has('right') || want.has('turnR') ? 1 : 0) - (want.has('left') || want.has('turnL') ? 1 : 0) + joy.x;
  const top = fastOn || want.has('fast') ? 30 : 20, thr = Math.max(0, Math.min(1, f));
  // speed: throttle, brake, reverse, the drag of the snow, and the hills (faster downhill, slower uphill)
  if (!C.air) {
    if (f > 0.05) C.v += (C.v < 0 ? 14 : 7.5 * (1 - Math.max(0, C.v) / top)) * f * dt;
    else if (f < -0.05) C.v += (C.v > 0.5 ? -16 : -4 * (1 + Math.min(0, C.v) / 6)) * -f * dt;
    else C.v -= Math.sign(C.v) * Math.min(Math.abs(C.v), 2.2 * dt);
    const fx = Math.sin(C.h), fz = -Math.cos(C.h), slope = (height(C.x + fx * 0.8, C.z + fz * 0.8) - height(C.x - fx * 0.8, C.z - fz * 0.8)) / 1.6;
    C.v -= slope * G * 0.55 * dt; C.v = Math.max(-6, Math.min(top + 4, C.v));
  }
  // steering: sharper when slow, gentler when fast; in the air you only lean
  C.steer += (Math.max(-1, Math.min(1, s)) - C.steer) * Math.min(1, dt * 6);
  if (!C.air) C.h += C.steer * dt * (Math.abs(C.v) < 0.3 ? 0.6 : (1.5 / (1 + Math.abs(C.v) * 0.05)) * Math.sign(C.v));
  // move, and stop at trees and walls
  const nx = C.x + Math.sin(C.h) * C.v * dt, nz = C.z - Math.cos(C.h) * C.v * dt;
  if (body(nx, nz, C.h, Math.sign(C.v))) { C.x = nx; C.z = nz; }
  else {   // 6 Dec (evening): blocked (the end of the hills, the apron and runway by the hangar, the house): she never stops dead,
    // she swings towards the nearest open way and carries on
    if (Math.abs(C.v) > 6 && (!C.bumpAt || C.t - C.bumpAt > 1.5)) { C.bumpAt = C.t; thump(Math.min(1, Math.abs(C.v) / 20)); }
    let best = null; for (const d of [0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75, 2.1, -2.1, 2.6, -2.6, 3.14]) { const h = C.h + d, ax = C.x + Math.sin(h) * 1.2, az = C.z - Math.cos(h) * 1.2; if (free(ax + Math.sin(h) * 1.5, az - Math.cos(h) * 1.5) && free(ax, az)) { best = d; break; } }
    if (best !== null) { C.h += Math.sign(best) * Math.min(Math.abs(best), dt * 2.4); C.v = Math.sign(C.v || 1) * Math.min(Math.abs(C.v) * (1 - dt * 1.5), 8); }
    else { C.v *= -0.25; const r = Math.hypot(C.x, C.z + 6) || 1, px = C.x - C.x / r * 0.08, pz = C.z - (C.z + 6) / r * 0.08; if (free(px, pz)) { C.x = px; C.z = pz; } }   // wedged: ease back towards the garden
    if (!C.edgeSaid || C.t - C.edgeSaid > 6) { C.edgeSaid = C.t; say(Math.hypot(C.x, C.z + 6) > R_MAX - 4 ? 'The hills end here – Santa’s Valkyrie 1984 swings round' : C.x < -26 ? 'The airfield is for the Falcon – Valkyrie swings round' : 'Bump! Valkyrie swings round'); }
  }
  // up and down: follow the snow, or fly when the snow falls away faster than you do (the lip of a drift, a crest)
  const g = height(C.x, C.z);
  if (C.air) {
    C.vy -= G * dt; C.y += C.vy * dt; C.airT += dt;
    if (C.y <= g) {   // landing
      const hard = Math.min(1, -C.vy / 9); C.y = g; C.air = false; C.vy = 0; thump(0.4 + hard * 0.6);
      for (let i = 0; i < 60 + hard * 120; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 4 * (0.4 + hard); puff(C.x + Math.sin(a) * 0.8, g + 0.1, C.z + Math.cos(a) * 0.8, Math.sin(a) * v, 1 + Math.random() * 3.5 * (0.4 + hard), Math.cos(a) * v); }
      if (C.airT > 0.7) say(`What a jump! ${C.airT.toFixed(1)} s in the air`);
    }
  } else {
    const fall = C.y + C.vy * dt - 0.5 * G * dt * dt;
    if (g < fall - 0.06 && Math.abs(C.v) > 7) { C.air = true; C.airT = 0; C.vy -= G * dt; C.y = fall; }
    else { C.vy = (g - C.y) / Math.max(dt, 1e-3); C.vy = Math.max(-20, Math.min(20, C.vy)); C.y = g; }
  }
  // the body: nose up and down with the slope (and gently down in the air), lean into the turns
  { const fx = Math.sin(C.h), fz = -Math.cos(C.h), rx = -fz, rz = fx;
    const p = C.air ? Math.max(-0.5, Math.min(0.45, C.vy * 0.04)) : Math.atan2(height(C.x + fx * 1.4, C.z + fz * 1.4) - height(C.x - fx * 1.4, C.z - fz * 1.4), 2.8);
    const rl = Math.atan2(height(C.x + rx * 0.6, C.z + rz * 0.6) - height(C.x - rx * 0.6, C.z - rz * 0.6), 1.2) - C.steer * Math.min(1, Math.abs(C.v) / 14) * 0.22;
    C.pitch += (p - C.pitch) * Math.min(1, dt * (C.air ? 2.5 : 10)); C.roll += (rl - C.roll) * Math.min(1, dt * 6);
    // the spray from the track
    if (!C.air && Math.abs(C.v) > 2) { const n = Math.min(10, Math.abs(C.v) * 0.45 * (1 + Math.abs(C.steer))) * dt * 30; for (let i = 0; i < n; i++) { const sd = (Math.random() - 0.5) * 1.1; puff(C.x - fx * 1.7 + rx * sd, C.y + 0.15, C.z - fz * 1.7 + rz * sd, -fx * C.v * 0.25 + rx * C.steer * 3 + (Math.random() - 0.5) * 1.5, 1.2 + Math.random() * 1.8 + Math.abs(C.v) * 0.06, -fz * C.v * 0.25 + rz * C.steer * 3 + (Math.random() - 0.5) * 1.5); } } }
  place(); sound(thr);
  const r = Math.hypot(C.x, C.z + 6);
  hud.querySelector('.hh-read').textContent = `Santa’s Valkyrie 1984 · ${Math.round(Math.abs(C.v) * 3.6)} km/h${C.air ? ' · airborne!' : C.v < -0.5 ? ' · reverse' : r > 84 ? ' · in the hills' : r > 42 ? ' · in the forest' : ' · in the garden'}`;
}
export function camera(cam, look) {
  C.camYaw += look.dyaw; C.camPitch = Math.max(-0.1, Math.min(0.9, C.camPitch + look.dpitch));
  if (!look.dyaw && Math.abs(C.v) > 1) { let d = C.h - C.camYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); C.camYaw += d * Math.min(1, 0.04 + Math.abs(C.v) * 0.004); }
  const dist = 6 + Math.abs(C.v) * 0.05, back = new THREE.Vector3(-Math.sin(C.camYaw), 0, Math.cos(C.camYaw));
  const pos = new THREE.Vector3(C.x, C.y + 1.1, C.z).addScaledVector(back, dist * Math.cos(C.camPitch)); pos.y += dist * Math.sin(C.camPitch) + 0.7;
  pos.y = Math.max(pos.y, height(pos.x, pos.z) + 0.8);
  { const now = performance.now(); bendTick(Math.min(0.1, (now - (bendTick.at || now - 16)) / 1000), pos.x, pos.z); bendTick.at = now; }   // 6 Dec
  cam.position.copy(pos); cam.lookAt(C.x + Math.sin(C.h) * 2, C.y + 1.0, C.z - Math.cos(C.h) * 2);
}
