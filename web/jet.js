// The Gulfstream (5 Dec, night): Mathilda's white jet on a snowy airstrip west of the garden, past the carport (the hangar
// comes later). Walk up and board it (E or a click), choose where to fly – Santa Monica (Los Angeles), Bondi Beach
// (Sydney) or Nigeria – and it taxis, rolls down the runway, lifts off and folds its gear away. The flight itself plays
// above the clouds in the light of where you are going (over Nigeria: the candlelight film below), and you come in to land
// in the picture of the place. From there you fly on, or home to Sweden: the jet comes in low over the forest, lands on
// the runway and rolls back to the apron. The jet's sound is jetsound.js; the model is Mathilda's (gear folded in code).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import { jet as jetSound, stopJet } from './jetsound.js';

export const RW = { z: 17, x0: -98, x1: -660, w: 30 };          // the runway runs west from the apron
export const APRON = { x0: -98, x1: -33, z0: 1, z1: 33 };
const PARK = { x: -66, z: 9, h: -2.15 };                          // parked on the apron, nose to the south-west
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = k => k * k * (3 - 2 * k);
export const DEST = {
  la: { key: 'la', name: 'Santa Monica', place: 'Los Angeles, USA', km: 8880, sky: ['#27306b', '#c2577e', '#ffaf66'], cloud: '#f1c3b4',
    arrive: 'st/jet/santa-monica-above.webp', land: [0.6, 0.74], welcome: 'st/jet/santa-monica-pier.webp', thumb: 'st/jet/t-santa-monica-pier.webp',
    line: 'The pier, the big wheel and the Pacific at sunset.' },
  bondi: { key: 'bondi', name: 'Bondi Beach', place: 'Sydney, Australia', km: 15600, sky: ['#2f62a8', '#94c1e8', '#ffe2b0'], cloud: '#ffffff',
    arrive: 'st/jet/bondi.webp', land: [0.33, 0.36], welcome: 'st/jet/bondi.webp', thumb: 'st/jet/t-bondi.webp',
    line: 'Sunrise over the sand, the surf and the Icebergs pool.' },
  ng: { key: 'ng', name: 'Nigeria', place: 'West Africa', km: 5300, sky: ['#04050d', '#10142e', '#3a2635'], cloud: null, video: 'st/jet/candlelight.mp4',
    arrive: 'st/jet/nigeria-night.webp', land: [0.55, 0.47], welcome: 'st/jet/nigeria-night.webp', thumb: 'st/jet/t-nigeria-night.webp',
    line: 'Candlelight scattered across the African night.' },
  home: { key: 'home', name: 'Home', place: 'Sweden', sky: ['#040a1c', '#163056', '#2f7f74'], cloud: '#c9d6ea' }
};
const J = { mode: 'parked', x: PARK.x, z: PARK.z, y: 0, h: PARK.h, pitch: 0, bank: 0, v: 0, t: 0, gear: 0, camYaw: 0, camPitch: 0.18, dest: null, at: 'home', from: null };
export const state = J;
let opts = {}, model = null, gears = [], group = null, hud = null, say = () => {};
export function busy() { return J.mode !== 'parked'; }
export function near(x, z) { return J.mode === 'parked' && model && Math.hypot(x - J.x, z - J.z) < 24; }
export function hits(ray) { return model && J.mode === 'parked' ? ray.intersectObject(model, true)[0] : null; }
export function walkable(x, z) { return x > APRON.x0 && x < APRON.x1 && z > APRON.z0 && z < APRON.z1 && !(J.mode === 'parked' && Math.hypot(x - J.x, z - J.z) < 11); }
export function clears(x, z, pad = 0) { return x < -28 && x > RW.x1 - 900 && Math.abs(z - RW.z) < 26 + pad; }   // keep trees off the airstrip and its approach

function loadJSON(url) { return fetch(url).then(r => r.json()).then(j => new Promise((ok, no) => { const bin = atob(j.glb), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); L.parse(u8.buffer, '', ok, no); })); }
function setGear(m, k) {   // 0 = down, 1 = folded away
  m.traverse(o => { if (/^(Nose|Main)[ _]gear(_\d+)?$/.test(o.name)) { o.rotation.z = -1.6 * k; o.scale.setScalar(Math.max(0.01, 1 - 0.99 * k)); } });
}
function pose(m, x, y, z, h, pitch, bank) {   // the model's nose is +x: turn it to heading h (forward = sin h, -cos h)
  m.position.set(x, y, z); m.rotation.set(0, 0, 0); m.rotateY(Math.PI / 2 - h); m.rotateZ(pitch); m.rotateX(bank);
}

// ---------------------------------------------------------------- the airstrip
export function build(scene, o) {
  opts = o || {}; say = opts.say || say;
  group = new THREE.Group(); group.name = 'Airstrip'; scene.add(group);
  const snow = new THREE.MeshLambertMaterial({ color: 0xdfe6f2, emissive: 0x2a3040 });
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(RW.x1) + 900, 160), snow); strip.rotation.x = -Math.PI / 2; strip.position.set((RW.x1 - 900 - 120) / 2, -0.04, RW.z); group.add(strip);
  const asphalt = new THREE.MeshLambertMaterial({ color: 0x2c313b, emissive: 0x0c0e13 });
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(RW.x0 - RW.x1, RW.w), asphalt); rw.rotation.x = -Math.PI / 2; rw.position.set((RW.x0 + RW.x1) / 2, 0.02, RW.z); group.add(rw);
  const ap = new THREE.Mesh(new THREE.PlaneGeometry(APRON.x1 - APRON.x0, APRON.z1 - APRON.z0), asphalt); ap.rotation.x = -Math.PI / 2; ap.position.set((APRON.x0 + APRON.x1) / 2, 0.025, (APRON.z0 + APRON.z1) / 2); group.add(ap);
  const paint = new THREE.MeshBasicMaterial({ color: 0xeef1f6 }), gold = new THREE.MeshBasicMaterial({ color: 0xd8b25e });
  const dash = new THREE.PlaneGeometry(12, 0.9); dash.rotateX(-Math.PI / 2);
  for (let x = RW.x0 - 20; x > RW.x1 + 20; x -= 24) { const d = new THREE.Mesh(dash, paint); d.position.set(x, 0.04, RW.z); group.add(d); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(RW.x0 - RW.x1, 0.6), paint); e.rotation.x = -Math.PI / 2; e.position.set((RW.x0 + RW.x1) / 2, 0.04, RW.z + s * (RW.w / 2 - 1)); group.add(e); }
  for (const xe of [RW.x0 - 6, RW.x1 + 6]) for (let i = -5; i <= 5; i++) { if (!i) continue; const b = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.2), paint); b.rotation.x = -Math.PI / 2; b.position.set(xe - Math.sign(xe - (RW.x0 + RW.x1) / 2) * 7, 0.04, RW.z + i * 2.3); group.add(b); }
  // a gold line from the apron to the runway, and the parking mark
  { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1), gold); ln.rotation.x = -Math.PI / 2; ln.scale.y = 10; ln.position.set(PARK.x, 0.045, (PARK.z + RW.z) / 2); group.add(ln);
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.7, 40), gold); ring.rotation.x = -Math.PI / 2; ring.position.set(PARK.x, 0.045, PARK.z); group.add(ring); }
  // runway lights: white along the edges, green at the ends
  { const pos = [], col = [], cw = new THREE.Color(0xfff2d0), cg = new THREE.Color(0x7dffb0);
    for (let x = RW.x0; x >= RW.x1; x -= 30) for (const s of [-1, 1]) { pos.push(x, 0.5, RW.z + s * (RW.w / 2 + 1)); col.push(cw.r, cw.g, cw.b); }
    for (const xe of [RW.x0, RW.x1]) for (let i = -6; i <= 6; i++) { pos.push(xe, 0.5, RW.z + i * 2.4); col.push(cg.r, cg.g, cg.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const glow = document.createElement('canvas'); glow.width = glow.height = 64; { const c = glow.getContext('2d'), r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); }
    group.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, map: new THREE.CanvasTexture(glow), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))); }
  loadJSON('st/jet/Gulfstream.json').then(gl => {
    model = gl.scene; model.name = 'Gulfstream';
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.jet = true; if (o.material && o.material.name === 'Pearl enamel') { o.material.envMapIntensity = 1; o.material.emissive = new THREE.Color(0x2a2e38); } } });
    group.add(model); park();
  }).catch(e => console.warn('jet', e));
  buildHud();
}
function park() { J.mode = 'parked'; J.x = PARK.x; J.z = PARK.z; J.y = 0; J.h = PARK.h; J.pitch = J.bank = J.v = 0; J.gear = 0; J.at = 'home'; if (model) { model.visible = true; setGear(model, 0); pose(model, J.x, 0, J.z, J.h, 0, 0); } }

// ---------------------------------------------------------------- the panel while flying (like the car's)
function buildHud() {
  hud = document.createElement('section'); hud.className = 'panel heli-hud jet-hud'; hud.hidden = true; hud.setAttribute('aria-label', 'The Gulfstream');
  hud.innerHTML = `<b class="hh-read">The Gulfstream</b><div class="hh-row"><button type="button" class="jh-skip">⏭ Skip ahead</button><button type="button" class="jh-home">Take me home</button></div><small>Drag the screen to look around</small>`;
  document.body.appendChild(hud);
  hud.addEventListener('pointerdown', e => e.stopPropagation());
  hud.querySelector('.jh-skip').onclick = () => skip();
  hud.querySelector('.jh-home').onclick = () => { closeOverlay(); stopJet(true); park(); hud.hidden = true; if (opts.onHome) opts.onHome(); };
  const st = document.createElement('style'); st.textContent = `
.jet-hud{left:50%!important;transform:translateX(-50%);top:14px;padding:10px 14px 9px;z-index:40!important;position:fixed;display:flex;flex-direction:column;align-items:center;gap:6px}.jet-hud[hidden]{display:none}.jet-hud button{min-height:40px}
body.jet-on header.panel{display:none}
.jet-ov{position:fixed;inset:0;width:100vw;height:100vh;z-index:30;display:none;background:#000}.jet-ov.on{display:block}
.jet-cap{position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:35;text-align:center;color:#f6e7c1;font:600 15px/1.35 Georgia,serif;text-shadow:0 1px 8px #000;pointer-events:none;opacity:0;transition:opacity .6s}.jet-cap.on{opacity:1}
.jet-cap b{display:block;font-size:26px;letter-spacing:.02em}.jet-cap .bar{width:240px;height:3px;margin:8px auto 0;background:rgba(255,255,255,.2);border-radius:2px;overflow:hidden}.jet-cap .bar i{display:block;height:100%;width:0;background:#d8b25e}
.jet-pick,.jet-hello{position:fixed;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;background:rgba(5,8,18,.55);backdrop-filter:blur(3px)}
.jet-pick[hidden],.jet-hello[hidden]{display:none}
.jet-card{background:linear-gradient(#141a2c,#0b0f1c);border:1px solid rgba(216,178,94,.55);border-radius:18px;padding:18px 18px 14px;color:#f3e6c4;max-width:min(720px,94vw);box-shadow:0 20px 60px rgba(0,0,0,.6);font-family:system-ui,sans-serif}
.jet-card h2{margin:0 0 2px;font:600 22px Georgia,serif;color:#f6dc9a}.jet-card p{margin:0 0 12px;font-size:13px;color:rgba(243,230,196,.75)}
.jet-dests{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
.jet-dest{all:unset;cursor:pointer;border-radius:12px;overflow:hidden;border:1px solid rgba(216,178,94,.35);background:#0d1220;display:flex;flex-direction:column}
.jet-dest:hover,.jet-dest:focus-visible{border-color:#f6dc9a;box-shadow:0 0 0 2px rgba(246,220,154,.35)}
.jet-dest img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:#05070d}.jet-dest span{padding:8px 10px 10px;font:600 15px Georgia,serif;color:#f6dc9a}.jet-dest small{display:block;font:12px system-ui,sans-serif;color:rgba(243,230,196,.7);margin-top:2px}
.jet-dest.homecard img{background:linear-gradient(160deg,#0a1630,#1d5a5a 60%,#e9eef7)}
.jet-x{all:unset;cursor:pointer;float:right;font-size:20px;color:#f6dc9a;padding:0 4px}
.jet-hello{align-items:flex-end;padding-bottom:110px;background:none;backdrop-filter:none;pointer-events:none}.jet-hello .jet-card{pointer-events:auto;max-width:min(560px,94vw)}
.jet-hello .row{display:flex;flex-wrap:wrap;gap:8px}.jet-hello .row button{all:unset;cursor:pointer;padding:9px 14px;border-radius:999px;border:1px solid rgba(216,178,94,.55);color:#f3e6c4;font:600 13px system-ui,sans-serif}
.jet-hello .row button:hover{background:rgba(246,220,154,.15)}.jet-hello .row button.home{background:#d8b25e;color:#111;border-color:#d8b25e}
.jet-bg{position:fixed;inset:0;z-index:31;object-fit:cover;width:100vw;height:100vh;opacity:0;transition:opacity 1.2s;pointer-events:none}.jet-bg.on{opacity:1}`;
  document.head.appendChild(st);
}

// ---------------------------------------------------------------- choosing where to fly
let pickEl = null;
export function board() {
  if (J.mode !== 'parked' && J.mode !== 'away') return;
  showPick(J.at);
}
function showPick(at) {
  if (!pickEl) { pickEl = document.createElement('div'); pickEl.className = 'jet-pick'; pickEl.hidden = true; document.body.appendChild(pickEl);
    pickEl.addEventListener('pointerdown', e => e.stopPropagation()); pickEl.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') pickEl.hidden = true; }); }
  const list = ['la', 'bondi', 'ng'].filter(k => k !== at).map(k => DEST[k]);
  pickEl.innerHTML = `<div class="jet-card" role="dialog" aria-label="Where to?"><button type="button" class="jet-x" aria-label="Close">×</button><h2>Where shall we fly?</h2><p>The Gulfstream is ready. Choose a destination.</p><div class="jet-dests">`
    + list.map(d => `<button type="button" class="jet-dest" data-k="${d.key}"><img src="${d.thumb}" alt=""><span>${d.name}<small>${d.place}${at === 'home' ? ' · ' + d.km.toLocaleString('en-GB') + ' km' : ''}</small></span></button>`).join('')
    + (at !== 'home' ? `<button type="button" class="jet-dest homecard" data-k="home"><img alt=""><span>Home<small>Sweden · back to the manor</small></span></button>` : '') + `</div></div>`;
  pickEl.hidden = false;
  pickEl.querySelector('.jet-x').onclick = () => { pickEl.hidden = true; };
  pickEl.querySelectorAll('.jet-dest').forEach(b => b.onclick = () => { pickEl.hidden = true; go(b.dataset.k); });
  const f = pickEl.querySelector('.jet-dest'); if (f) f.focus();
}
function go(k) {
  J.dest = DEST[k];
  if (J.at === 'home') { J.mode = 'taxi'; J.t = 0; J.from = { x: J.x, z: J.z, h: J.h }; J.camYaw = J.h + 2.5; J.camPitch = 0.16; hud.hidden = false; say('The engines start… taxiing to the runway'); }
  else { hideHello(); flight(J.dest); }
}

// ---------------------------------------------------------------- take-off and landing at the manor
export function update(dt) {
  document.body.classList.toggle('jet-on', J.mode !== 'parked');
  if (!model || J.mode === 'parked' || J.mode === 'away' || J.mode === 'flight') return;
  J.t += dt;
  const rwStart = { x: RW.x0 - 14, z: RW.z, h: -Math.PI / 2 };
  if (J.mode === 'taxi') {   // a slow curve from the apron onto the runway
    const k = ease(Math.min(1, J.t / 9));
    J.x = J.from.x + (rwStart.x - J.from.x) * k; J.z = J.from.z + (rwStart.z - J.from.z) * k; J.h = J.from.h + wrap(rwStart.h - J.from.h) * k; J.v = 6;
    jetSound(0.3, 6, true, dt);
    if (J.t > 9) { J.mode = 'roll'; J.t = 0; J.v = 0; say('Take-off: full power'); }
  } else if (J.mode === 'roll') {
    J.v += (J.v < 30 ? 6.5 : 5) * dt; J.x -= J.v * dt; J.z += (RW.z - J.z) * Math.min(1, dt * 2); J.h = -Math.PI / 2;
    if (J.v > 62) J.pitch = Math.min(0.17, J.pitch + dt * 0.12);
    jetSound(1, J.v, true, dt);
    if (J.v > 72) { J.mode = 'climb'; J.t = 0; }
  } else if (J.mode === 'climb') {
    J.v = Math.min(95, J.v + 3 * dt); J.pitch += (0.2 - J.pitch) * Math.min(1, dt); J.y += J.v * Math.sin(J.pitch) * dt; J.x -= J.v * Math.cos(J.pitch) * dt;
    J.gear = Math.min(1, Math.max(0, (J.t - 1.2) / 3)); J.bank = Math.sin(Math.min(1, J.t / 8) * Math.PI) * 0.12;
    jetSound(0.9, J.v, false, dt);
    if (J.t > 9) { J.mode = 'flight'; model.visible = false; flight(J.dest); }
  } else if (J.mode === 'approach') {   // home: in low over the forest, from the west, and down onto the runway
    const tdX = RW.x1 + 70;
    J.v = Math.max(68, J.v - 2 * dt); J.x += J.v * dt; J.h = Math.PI / 2; J.z += (RW.z - J.z) * Math.min(1, dt);
    const dist = tdX - J.x; J.y = Math.max(0, dist * Math.tan(0.06)); J.pitch = J.y < 6 ? 0.08 : 0.04; J.gear = 0; J.bank = 0;
    jetSound(0.4, J.v, false, dt);
    if (J.y <= 0.01) { J.mode = 'rollout'; J.t = 0; J.pitch = 0.06; say('Touchdown – welcome home'); }
  } else if (J.mode === 'rollout') {
    J.pitch = Math.max(0, J.pitch - dt * 0.08); J.v = Math.max(0, J.v - 8.5 * dt); J.x += J.v * dt; J.h = Math.PI / 2;
    jetSound(J.t < 4 ? 0.62 : 0.28, J.v, true, dt);   // reverse thrust, then idle
    if (J.v <= 0.5) { J.mode = 'taxihome'; J.t = 0; J.from = { x: J.x, z: J.z, h: J.h }; }
  } else if (J.mode === 'taxihome') {   // back along the runway (quicker than real life) and round onto the stand
    const k = ease(Math.min(1, J.t / 10));
    J.x = J.from.x + (PARK.x - J.from.x) * k; J.z = J.from.z + (PARK.z - J.from.z) * k; J.h = J.from.h + wrap(PARK.h - J.from.h) * Math.max(0, (k - 0.6) / 0.4); J.v = 10;
    jetSound(k < 0.95 ? 0.3 : 0, 8, true, dt);
    if (J.t > 10.5) { jetSound(0, 0, true, dt); stopJet(); park(); hud.hidden = true; say('The Gulfstream is back on its stand'); if (opts.onHome) opts.onHome(); return; }
  }
  setGear(model, J.gear); pose(model, J.x, J.y, J.z, J.h, J.pitch, J.bank);
  hud.querySelector('.hh-read').textContent = J.mode === 'taxi' ? 'Taxiing to the runway' : J.mode === 'roll' ? `Take-off roll · ${Math.round(J.v * 3.6)} km/h` : J.mode === 'climb' ? `Climbing · ${Math.round(J.y)} m` : J.mode === 'approach' ? `Landing at home · ${Math.round(J.y)} m` : J.mode === 'rollout' ? `Touchdown · ${Math.round(J.v * 3.6)} km/h` : 'Back to the stand';
}
export function camera(cam, look, dragging) {
  if (!model || J.mode === 'parked') return;
  J.camYaw += look.dyaw; J.camPitch = Math.max(-0.05, Math.min(1.0, J.camPitch + look.dpitch));
  if (!dragging) J.camYaw += wrap(J.h - J.camYaw) * Math.min(1, (J.mode === 'taxi' ? 0.25 : 0.9) / 60);
  const dist = 44, back = new THREE.Vector3(-Math.sin(J.camYaw), 0, Math.cos(J.camYaw));
  cam.position.set(J.x, J.y + 3, J.z).addScaledVector(back, dist * Math.cos(J.camPitch)); cam.position.y += dist * Math.sin(J.camPitch) + 4;
  cam.lookAt(J.x + Math.sin(J.h) * 6, J.y + 3, J.z - Math.cos(J.h) * 6);
}
export function abort() { closeOverlay(); hideHello(); if (pickEl) pickEl.hidden = true; stopJet(true); if (hud) hud.hidden = true; document.body.classList.remove('jet-on'); park(); }
function skip() {
  if (J.mode === 'taxi' || J.mode === 'roll' || J.mode === 'climb') { J.mode = 'flight'; if (model) model.visible = false; flight(J.dest); }
  else if (J.mode === 'approach' || J.mode === 'rollout' || J.mode === 'taxihome') { J.mode = 'taxihome'; J.t = 10; J.from = { x: PARK.x, z: PARK.z, h: PARK.h }; }
  else if (O && O.phase) O.skip = true;
}

// ---------------------------------------------------------------- the flight and the arrival (a second, simple picture)
let O = null;
export function overlayOn() { return !!(O && O.on); }
function overlay() {
  if (O) return O;
  const c = document.createElement('canvas'); c.className = 'jet-ov'; document.body.appendChild(c);
  const r = new THREE.WebGLRenderer({ canvas: c, antialias: true }); r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(48, 1, 0.5, 9000);
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a3040, 1.6)); const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-300, 400, 200); scene.add(sun);
  // the sky: a gradient dome
  const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(6000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: skyU,
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying vec3 p; void main(){ float h = p.y; vec3 c = h > 0.0 ? mix(mid, top, pow(clamp(h,0.0,1.0),0.6)) : mix(mid, low, clamp(-h*3.0,0.0,1.0)); gl_FragColor = vec4(c,1.0); }' }));
  scene.add(sky);   // (hidden while the picture of the place fills the view)
  // the cloud sea
  const ct = document.createElement('canvas'); ct.width = ct.height = 512; { const g = ct.getContext('2d'); g.clearRect(0, 0, 512, 512); let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) { const x = rnd() * 512, y = rnd() * 512, rr = 20 + rnd() * 70, a = 0.05 + rnd() * 0.12; for (const [dx, dy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rr); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x + dx - rr, y + dy - rr, rr * 2, rr * 2); } } }
  const cloudTex = new THREE.CanvasTexture(ct); cloudTex.wrapS = cloudTex.wrapT = THREE.RepeatWrapping; cloudTex.repeat.set(10, 10);
  const clouds = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0.95, fog: false }));
  clouds.rotation.x = -Math.PI / 2; clouds.position.y = -90; scene.add(clouds);
  const clouds2 = clouds.clone(); clouds2.material = clouds.material.clone(); clouds2.position.y = -140; clouds2.material.opacity = 0.7; scene.add(clouds2);
  // the ground at night (the candlelight film)
  const video = document.createElement('video'); video.muted = true; video.loop = true; video.playsInline = true; video.crossOrigin = 'anonymous';
  const vtex = new THREE.VideoTexture(video); vtex.colorSpace = THREE.SRGBColorSpace;
  const groundV = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1350), new THREE.MeshBasicMaterial({ map: vtex, toneMapped: false })); groundV.rotation.x = -Math.PI / 2; groundV.position.y = -260; groundV.visible = false; scene.add(groundV);
  // the picture of the place you land in
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false, depthWrite: false })); back.visible = false; back.renderOrder = -1; scene.add(back);
  const jetM = model ? model.clone(true) : new THREE.Group(); setGear(jetM, 1); scene.add(jetM);
  const cap = document.createElement('div'); cap.className = 'jet-cap'; cap.innerHTML = '<b></b><span></span><div class="bar"><i></i></div>'; document.body.appendChild(cap);
  O = { c, r, scene, cam, sky, skyU, clouds, clouds2, cloudTex, video, vtex, groundV, back, jetM, cap, on: false, phase: null, t: 0, texs: {} };
  addEventListener('resize', () => size());
  return O;
}
function size() { if (!O) return; const w = innerWidth, h = innerHeight; O.r.setSize(w, h, false); O.cam.aspect = w / h; O.cam.updateProjectionMatrix(); }
function tex(url) { if (!O.texs[url]) { const t = new THREE.TextureLoader().load(url); t.colorSpace = THREE.SRGBColorSpace; O.texs[url] = t; } return O.texs[url]; }
function openOverlay() { overlay(); if (!O.jetM.children.length && model) { O.scene.remove(O.jetM); O.jetM = model.clone(true); O.jetM.visible = true; setGear(O.jetM, 1); O.scene.add(O.jetM); } O.on = true; O.c.classList.add('on'); size(); hud.hidden = false; if (!O.raf) loop(); }
function closeOverlay() { if (!O) return; O.on = false; O.c.classList.remove('on'); O.cap.classList.remove('on'); O.phase = null; try { O.video.pause(); } catch (e) {} if (O.bgEl) O.bgEl.classList.remove('on'); }
let last = 0;
function loop() {
  O.raf = requestAnimationFrame(loop);
  if (!O.on) { cancelAnimationFrame(O.raf); O.raf = 0; return; }
  const now = performance.now(), dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
  O.t += dt; if (O.phase) O.phase(dt);
  O.r.render(O.scene, O.cam);
}
// above the clouds, towards d
function flight(d) {
  openOverlay(); J.mode = 'flight'; J.dest = d;
  if (d.arrive) { tex(d.arrive); tex(d.welcome); }   // ready by the time we land
  const from = J.at, cs = d.sky.map(c => new THREE.Color(c)); O.skyU.top.value.copy(cs[0]); O.skyU.mid.value.copy(cs[2]); O.skyU.low.value.copy(cs[1]);
  const night = d.key === 'ng' || d.key === 'home';
  O.clouds.visible = O.clouds2.visible = !!d.cloud; if (d.cloud) { O.clouds.material.color.set(d.cloud); O.clouds2.material.color.set(d.cloud); }
  O.groundV.visible = !!d.video; if (d.video) { O.video.src = d.video; O.video.play().catch(() => {}); }
  O.back.visible = false; O.sky.visible = true; O.jetM.visible = true; setGear(O.jetM, 1);
  hud.querySelector('.hh-read').textContent = d.key === 'home' ? 'Flying home' : `Flying to ${d.name}`;
  O.cap.querySelector('b').textContent = d.key === 'home' ? 'Flying home to Sweden' : `Flying to ${d.name}`;
  O.cap.querySelector('span').textContent = d.key === 'home' ? 'Back to the manor in the snow' : d.place + (from === 'home' ? ` · ${d.km.toLocaleString('en-GB')} km` : '');
  O.cap.classList.add('on'); const bar = O.cap.querySelector('.bar i');
  const T = 10; O.t = 0; O.skip = false;
  O.phase = dt => {
    const k = Math.min(1, O.t / T);
    O.cloudTex.offset.x -= dt * 0.035; O.clouds2.material.map && (O.clouds2.material.map.offset.x -= dt * 0.02);
    if (O.groundV.visible) O.groundV.position.x = 300 - O.t * 50;
    const a = O.t * 0.18 + 0.6, rr = 52;
    O.cam.position.set(Math.cos(a) * rr, 9 + Math.sin(O.t * 0.3) * 4, Math.sin(a) * rr); O.cam.lookAt(0, 0, 0);
    pose(O.jetM, 0, Math.sin(O.t * 0.9) * 0.6, 0, -Math.PI / 2, 0.02, Math.sin(O.t * 0.5) * 0.06);
    jetSound(0.72, 230, false, dt); bar.style.width = (k * 100) + '%';
    if (k >= 1 || O.skip) { O.cap.classList.remove('on'); if (d.key === 'home') comeHome(); else arrive(d); }
  };
}
// coming in to land in the picture of the place
function arrive(d) {
  O.clouds.visible = O.clouds2.visible = false; O.groundV.visible = false;
  const t = tex(d.arrive); O.back.material.map = t; O.back.material.needsUpdate = true; O.back.visible = true; O.sky.visible = false;
  hud.querySelector('.hh-read').textContent = `Landing · ${d.name}`;
  O.cam.position.set(0, 0, 0); O.cam.rotation.set(0, 0, 0); O.cam.fov = 48; O.cam.updateProjectionMatrix();
  const D = 2400, vh = 2 * D * Math.tan(THREE.MathUtils.degToRad(O.cam.fov / 2)), vw = vh * O.cam.aspect;
  const img = t.image, ar = img && img.width ? img.width / img.height : 2;
  let pw = vw, ph = vw / ar; if (ph < vh) { ph = vh; pw = vh * ar; }   // cover the view
  O.back.scale.set(pw, ph, 1); O.back.position.set(0, 0, -D);
  const target = new THREE.Vector3((d.land[0] - 0.5) * pw * 0.985, (0.5 - d.land[1]) * ph * 0.985, -D * 0.985);
  const start = new THREE.Vector3(10, 3, -26), T = 11; O.t = 0; O.skip = false;
  O.cap.querySelector('b').textContent = d.name; O.cap.querySelector('span').textContent = 'Coming in to land · ' + d.place; O.cap.querySelector('.bar i').style.width = '100%'; O.cap.classList.add('on');
  O.phase = dt => {
    const k = Math.min(1, O.t / T), R = D / 26, e = (Math.pow(R, k) - 1) / (R - 1);   // even shrinking: it stays big for a while, then fades into the picture
    const p = start.clone().lerp(target, e), ahead = start.clone().lerp(target, Math.min(1, e + 0.02));
    const dir = ahead.sub(p); const h = Math.atan2(dir.x, -dir.z), pitch = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
    setGear(O.jetM, Math.max(0, 1 - k * 3)); pose(O.jetM, p.x, p.y, p.z, h, pitch * 0.5, Math.sin(k * Math.PI) * -0.12);
    jetSound(0.4 - k * 0.15, 120 - k * 50, false, dt);
    if (k >= 1 || O.skip) { O.jetM.visible = false; O.cap.classList.remove('on'); landed(d); }
  };
}
let helloEl = null;
function landed(d) {
  O.phase = null; J.at = d.key; J.mode = 'away'; stopJet();
  if (d.welcome !== d.arrive) { O.back.material.map = tex(d.welcome); O.back.material.needsUpdate = true; }
  if (d.video) { O.back.material.map = O.vtex; O.back.material.needsUpdate = true; O.video.src = d.video; O.video.play().catch(() => {}); }
  if (!helloEl) { helloEl = document.createElement('div'); helloEl.className = 'jet-hello'; document.body.appendChild(helloEl); helloEl.addEventListener('pointerdown', e => e.stopPropagation()); }
  const others = ['la', 'bondi', 'ng'].filter(k => k !== d.key).map(k => DEST[k]);
  helloEl.innerHTML = `<div class="jet-card" role="dialog" aria-label="Welcome to ${d.name}"><h2>Welcome to ${d.name}</h2><p>${d.place} · ${d.line}</p><div class="row">`
    + others.map(o => `<button type="button" data-k="${o.key}">✈ Fly on to ${o.name}</button>`).join('') + `<button type="button" class="home" data-k="home">Fly home to Sweden</button></div></div>`;
  helloEl.hidden = false; hud.querySelector('.hh-read').textContent = `Landed · ${d.name}`;
  helloEl.querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.k));
}
function hideHello() { if (helloEl) helloEl.hidden = true; }
function comeHome() {   // back over the forest at the manor, gear down, onto the runway
  closeOverlay(); J.at = 'home'; J.dest = null;
  J.mode = 'approach'; J.t = 0; J.x = RW.x1 - 900; J.z = RW.z; J.h = Math.PI / 2; J.v = 75; J.gear = 0; J.camYaw = J.h; J.camPitch = 0.12;
  if (model) model.visible = true; say('Home: coming in to land at the manor');
}
// for testing
export function test(k) { if (k === 'pick') return board(); if (DEST[k]) { hud.hidden = false; return go(k); } }
