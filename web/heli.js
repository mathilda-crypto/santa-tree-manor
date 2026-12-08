// The helicopter (5 Dec): Mathilda's Spruce House helicopter, modelled in Blender from her animated helicopter and her picture. It stands on the blue helipad at the edge of the forest. Press it (or E beside it) and it starts:
// the rotor speeds up, it lifts, and you fly it over the forest, the river and the city in the valley. Keys: up and down
// arrows (or W, S) forward and back, left and right turn, R or Page Up climbs, F or Page Down sinks; on a phone the
// joystick and the Up and Down buttons. "Land at the manor" flies you back and sets you down on the pad.
// The model is st/heli/Helicopter.json; the parts named Rotor_Main and Rotor_Tail spin, so a new model drops straight in.
import * as THREE from 'three';
import { heli as heliSound, stopHeli } from './helisound.js';   // 5 Dec (night): the helicopter's sound
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import { t as T } from './i18n.js';
export const PAD = { x: 31, z: 17, r: 6.2 };
let model = null, rotorM = null, rotorT = null, scene = null, hud = null, env = null;
const PARK = -Math.PI / 2;   // parked facing the garden
const H = { mode: 'parked', x: PAD.x, y: 0, z: PAD.z, yaw: PARK, speed: 0, vy: 0, rotor: 0, tilt: 0, bank: 0, t: 0, camYaw: PARK, camPitch: 0.12 };
let say = () => {}, onDone = () => {};
export const state = H;
export function busy() { return H.mode !== 'parked'; }
export function info() { return { mode: H.mode, x: Math.round(H.x), z: Math.round(H.z), y: Math.round(H.y), speed: Math.round(H.speed) }; }
export function near(x, z) { return H.mode === 'parked' && Math.hypot(x - PAD.x, z - PAD.z) < PAD.r + 2.5; }
// ---- the helipad: deep blue with a white ring and H, and lights round the edge
function buildPad() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#0000ff'; g.beginPath(); g.arc(256, 256, 254, 0, 7); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.beginPath(); g.arc(256, 256, 214, 0, 7); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(170, 140, 44, 232); g.fillRect(298, 140, 44, 232); g.fillRect(214, 236, 84, 40);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const pad = new THREE.Mesh(new THREE.CircleGeometry(PAD.r, 64), new THREE.MeshLambertMaterial({ map: t, transparent: true, emissive: 0x0a0a40 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(PAD.x, 0.04, PAD.z); scene.add(pad);
  const rim = new THREE.Mesh(new THREE.RingGeometry(PAD.r, PAD.r + 0.35, 64), new THREE.MeshLambertMaterial({ color: 0x8890a0 })); rim.rotation.x = -Math.PI / 2; rim.position.set(PAD.x, 0.03, PAD.z); scene.add(rim);
  const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.7, 2.6) }), lights = [];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), lamp); m.position.set(PAD.x + Math.cos(a) * (PAD.r + 0.18), 0.1, PAD.z + Math.sin(a) * (PAD.r + 0.18)); scene.add(m); lights.push(m); }
  return { pad, lights, lamp };
}
export function setup(o) {
  floorFn = o.floor || null;
  scene = o.scene; env = o.env; say = o.say || say; onDone = o.onDone || onDone;
  const p = buildPad();
  fetch('st/heli/Helicopter.json').then(r => r.json()).then(j => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => {
      model = gl.scene; rotorM = model.getObjectByName('Rotor_Main'); rotorT = model.getObjectByName('Rotor_Tail');
      model.traverse(m => { if (!m.isMesh) return; const n = m.material.name || '';
        if (/Glass|Crystal/.test(n)) { m.material.transparent = true; m.material.opacity = /Crystal/.test(n) ? 0.75 : 0.38; m.material.depthWrite = false; m.renderOrder = 2; }
        if (m.material.isMeshStandardMaterial) { m.material.envMap = env; m.material.envMapIntensity = 0.8; m.material.emissive = m.material.color.clone().multiplyScalar(/Pearl/.test(n) ? 0.18 : 0.05); }
        m.userData.heli = true; });
      scene.add(model); place();
    });
  });
  buildHud();
  return p;
}
function place() { if (!model) return; model.position.set(H.x, H.y, H.z); model.rotation.set(0, 0, 0); model.rotateY(-H.yaw); model.rotateX(-H.tilt); model.rotateZ(H.bank); }
export function hits(ray) { return model ? ray.intersectObject(model, true)[0] : null; }
// ---- the flight panel: altitude and speed, Up and Down, Land at the manor
const btnHeld = new Set(); let fastOn = false, floorFn = null;
function buildHud() {
  hud = document.createElement('section'); hud.className = 'panel heli-hud'; hud.hidden = true; hud.setAttribute('aria-label', 'Helicopter');
  hud.innerHTML = `<b class="hh-read">On the pad</b><div class="hh-row"><button type="button" data-h="up" aria-label="Climb">▲ Up</button><button type="button" data-h="down" aria-label="Sink">▼ Down</button><button type="button" class="hh-fast" aria-pressed="false">⏩ Faster</button><button type="button" class="hh-land">${T('Take me home')}</button></div><small>↑ ↓ fly forward and back · ← → turn · R climbs · F sinks · Shift goes faster</small>`;
  document.body.appendChild(hud);
  const st = document.createElement('style'); st.textContent = `.heli-hud{left:50%;transform:translateX(-50%);top:14px;padding:8px 12px;z-index:3;display:flex;flex-direction:column;align-items:center;gap:6px;max-width:calc(100vw - 20px)}
.heli-hud[hidden]{display:none}.heli-hud b{font:600 14px Didot,Georgia,serif}.heli-hud .hh-row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.heli-hud button{min-height:44px;touch-action:none}.heli-hud .hh-fast[aria-pressed=true]{background:#e9cf8a}
.heli-hud small{font-size:11.5px;color:#5d5045}body.touchui .heli-hud small{display:none}@media(max-width:650px){.heli-hud{top:auto;bottom:calc(var(--navh,150px) + 160px)}}
.heli-hud,.hh-mini{background:rgba(7,11,22,.9);border:1px solid rgba(227,183,91,.42);border-radius:18px;color:#f3e2b5;box-shadow:0 10px 34px rgba(0,0,0,.45)}
.heli-hud{cursor:grab;padding:10px 14px 9px}.heli-hud.dragging{cursor:grabbing}.heli-hud b{color:#f6dc9a;letter-spacing:.02em}
.heli-hud button,.hh-mini{background:rgba(255,255,255,.05);border:1px solid rgba(227,183,91,.32);color:#f3e2b5;border-radius:12px;cursor:pointer}
.heli-hud button:hover,.hh-mini:hover{background:rgba(246,220,154,.14)}.heli-hud .hh-fast[aria-pressed=true]{background:rgba(246,220,154,.28);color:#fff3cf}
.heli-hud small{color:rgba(236,217,166,.7)}.heli-hud .hh-x{position:absolute;top:6px;right:8px;min-height:30px;min-width:30px;padding:0;border:0;background:none;font-size:18px;color:#e9d9ad}
.heli-hud .hh-grip{position:absolute;left:10px;top:7px;font-size:14px;color:rgba(236,217,166,.55);pointer-events:none}
body.heli-on header.panel{display:none}`; document.head.appendChild(st);
  // 5 Dec (evening): drag the flight panel anywhere on the screen (by its frame, not the buttons)
  { const grip = document.createElement('span'); grip.className = 'hh-grip'; grip.textContent = '⠿'; grip.setAttribute('aria-hidden', 'true'); hud.appendChild(grip);
    let d = null;
    hud.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); e.stopPropagation(); const r = hud.getBoundingClientRect(); d = { dx: e.clientX - r.left, dy: e.clientY - r.top }; hud.classList.add('dragging'); hud.setPointerCapture(e.pointerId); });
    hud.addEventListener('pointermove', e => { if (!d) return; const r = hud.getBoundingClientRect(), x = Math.max(4, Math.min(innerWidth - r.width - 4, e.clientX - d.dx)), y = Math.max(4, Math.min(innerHeight - r.height - 4, e.clientY - d.dy));
      Object.assign(hud.style, { left: x + 'px', top: y + 'px', bottom: 'auto', transform: 'none' }); });
    const end = () => { d = null; hud.classList.remove('dragging'); }; hud.addEventListener('pointerup', end); hud.addEventListener('pointercancel', end); }
  hud.querySelectorAll('[data-h]').forEach(b => { const k = b.dataset.h;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); btnHeld.add(k); b.setPointerCapture?.(e.pointerId); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, () => btnHeld.delete(k))); });
  hud.querySelector('.hh-land').onclick = () => land();
  const fb = hud.querySelector('.hh-fast'); setFast = v => { fastOn = v; fb.setAttribute('aria-pressed', fastOn); fb.textContent = fastOn ? '⏩ Faster: on' : '⏩ Faster'; }; fb.onclick = () => setFast(!fastOn);
  // 5 Dec: a × to tuck the panel away while you fly; a small helicopter button brings it back
  const x = document.createElement('button'); x.type = 'button'; x.className = 'hh-x'; x.setAttribute('aria-label', 'Hide the flight panel'); x.textContent = '×'; hud.appendChild(x);
  mini = document.createElement('button'); mini.type = 'button'; mini.className = 'panel hh-mini'; mini.hidden = true; mini.textContent = '🚁 Flight panel'; document.body.appendChild(mini);
  x.onclick = () => { hud.hidden = true; if (H.mode !== 'parked') mini.hidden = false; };
  mini.onclick = () => { mini.hidden = true; if (H.mode !== 'parked') hud.hidden = false; };
  mini.addEventListener('pointerdown', e => e.stopPropagation());
  { const st2 = document.createElement('style'); st2.textContent = '.heli-hud{position:fixed}.heli-hud .hh-x{position:absolute;top:4px;right:6px;min-height:30px;min-width:30px;padding:0;border:0;background:none;font-size:20px;line-height:1;cursor:pointer}.hh-mini{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:5;min-height:40px;border-radius:20px;padding:0 14px}.hh-mini[hidden]{display:none}'; document.head.appendChild(st2); }
  hud.addEventListener('pointerdown', e => e.stopPropagation());
}
export function start() { if (H.mode !== 'parked') return; H.mode = 'spinup'; H.t = 0; H.camYaw = H.yaw + Math.PI; H.camPitch = 0.1;   /* you see its front while it starts, then the view swings round behind */ hud.hidden = false; say('The engine starts… the rotor is speeding up'); }
export function land() { if (H.mode === 'flying') { H.mode = 'landing'; H.t = 0; setFast(false); say('Flying back home to land'); } }
// 5 Dec: back on the pad at once (when you jump somewhere else, or press Reset): the panel goes away
export function abort() { stopHeli(true); document.body.classList.remove('heli-on'); if (H.mode === 'parked') return; H.mode = 'parked'; H.x = PAD.x; H.z = PAD.z; H.y = 0; H.speed = 0; H.vy = 0; H.yaw = PARK; H.rotor = 0; setFast(false); hud.hidden = true; mini.hidden = true; place(); }
let mini = null, setFast = () => {};
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// want: the set of held keys ('forward', 'back', 'turnL', 'turnR', 'left', 'right', 'up', 'down', 'fast'); joy: the joystick
export function update(dt, want, joy, dragging) {
  document.body.classList.toggle('heli-on', H.mode !== 'parked');
  if (rotorM) rotorM.rotation.y += H.rotor * 7.5 * dt;
  if (rotorT) rotorT.rotation.x += H.rotor * 16 * dt;
  if (H.mode === 'parked') { H.rotor = Math.max(0, H.rotor - dt * 0.4); if (H.rotor > 0.01) heliSound(H.rotor, 0, 0); else stopHeli(); return; }
  try { heliSound(H.rotor, H.speed, H.vy); } catch (e) {}
  H.t += dt;
  const up = want.has('up') || btnHeld.has('up'), down = want.has('down') || btnHeld.has('down');
  const touchOn = document.body.classList.contains('touchui');   // 8 Dec: on phones it starts quicker, climbs by itself to a safe height and turns more gently
  if (H.mode === 'spinup') { const su = touchOn ? 1.6 : 3; H.rotor = Math.min(1, H.t / su); if (H.t > su + 0.2) { H.mode = 'flying'; H.t = 0; H.hold = true; /* 5 Dec (evening): no 'Lift off' message */ } }
  else if (H.mode === 'flying') {
    const f = (want.has('forward') ? 1 : 0) - (want.has('back') ? 1 : 0) - joy.y, turn = (want.has('turnR') || want.has('right') ? 1 : 0) - (want.has('turnL') || want.has('left') ? 1 : 0) + (touchOn ? Math.sign(joy.x) * joy.x * joy.x * 0.85 : joy.x);
    const top = want.has('fast') || btnHeld.has('fast') || fastOn ? 140 : 92;   // 7 Dec (evening): faster, about 330 km/h (500 km/h with Faster)
    H.speed += (Math.max(-12, Math.min(1, f)) * top - H.speed) * Math.min(1, dt * 1.5);
    H.yaw += turn * 1.05 * dt;
    let vyT = up ? 9 : down ? -7 : 0; if (H.t < 4 && H.y < 14 && !down) vyT = 5;   // it lifts by itself at first
    if (touchOn) { if (down) H.hold = false; else if (up) H.hold = true;   /* ▼ Down gives you the height; ▲ Up hands it back */
      if (H.hold && !up && !down && H.y < 30) vyT = Math.max(vyT, Math.min(9, (30 - H.y) * 0.9 + 1.5)); }
    H.vy += (vyT - H.vy) * Math.min(1, dt * 2);
    H.tilt += ((f * 0.16) - H.tilt) * Math.min(1, dt * 2); H.bank += (-turn * 0.22 - H.bank) * Math.min(1, dt * 2);
  } else if (H.mode === 'landing') {
    const dx = PAD.x - H.x, dz = PAD.z - H.z, d = Math.hypot(dx, dz), want_y = d > 40 ? Math.max(H.y, 35) : 0;
    const head = Math.atan2(dx, -dz); H.yaw += wrap((d > 6 ? head : PARK) - H.yaw) * Math.min(1, dt * 1.5);
    if (d > 6) H.speed += (Math.min(90, d * 1.2) - H.speed) * Math.min(1, dt * 2.4);   /* 8 Dec: home and down in half the time */
    else { H.speed *= Math.max(0, 1 - dt * 5); const k = Math.min(1, dt * 2.4); H.x += dx * k; H.z += dz * k; }   // the last metres: hover in over the H
    H.vy += ((d < 30 ? Math.max(-22, (want_y - H.y) * 2.4 - 2) : (want_y - H.y) * 1.0) - H.vy) * Math.min(1, dt * 5);
    H.tilt *= 0.95; H.bank *= 0.95;
    if (H.t > 45) { H.x = PAD.x; H.z = PAD.z; H.y = Math.min(H.y, 3); }   // never circle for ever
    if (d < 0.6 && H.y < 0.2) { H.mode = 'spindown'; H.t = 0; H.x = PAD.x; H.z = PAD.z; H.y = 0; H.speed = 0; H.vy = 0; say('Landed. The rotor slows down…'); }
  } else if (H.mode === 'spindown') { H.rotor = Math.max(0, 1 - H.t / 1.5); H.yaw += wrap(PARK - H.yaw) * Math.min(1, dt * 4); if (H.t > 1.5) { H.mode = 'parked'; hud.hidden = true; mini.hidden = true; onDone(); } }
  // move, keep above the ground and inside the valley
  if (H.mode === 'flying' || H.mode === 'landing') {
    H.x += Math.sin(H.yaw) * H.speed * dt; H.z += -Math.cos(H.yaw) * H.speed * dt; H.y += H.vy * dt;
    const r = Math.hypot(H.x, H.z + 6); if (r > 2300) { H.x *= 2300 / r; H.z = (H.z + 6) * 2300 / r - 6; }
    if (floorFn) {   // 5 Dec: always over the houses, trees and towers: look ahead along the way and climb in time; never through them
      const fx = Math.sin(H.yaw), fz = -Math.cos(H.yaw), ahead = Math.max(0, H.speed);
      let need = 0; for (const a of [0, 8, 18, 0.6 * ahead + 10, 1.2 * ahead + 20]) need = Math.max(need, floorFn(H.x + fx * a, H.z + fz * a));
      if (need > 0) { need += 4; if (H.y < need) { H.y += Math.min(need - H.y, (need - H.y) * dt * 3 + 8 * dt); H.vy = Math.max(H.vy, 0); }
        const here = floorFn(H.x, H.z); if (here > 0) H.y = Math.max(H.y, here + 2); }
    }
    H.y = Math.max(0, Math.min(420, H.y));
    if (H.y <= 0 && H.mode === 'flying' && Math.hypot(H.x - PAD.x, H.z - PAD.z) > 8) H.y = 0;   // you may set it down anywhere
  }
  place();
  if (!dragging && H.mode !== 'spinup') { H.camYaw += wrap(H.yaw - H.camYaw) * Math.min(1, dt * (H.mode === 'flying' && H.t < 3.5 ? 0.7 : 1.6)); }
  hud.querySelector('.hh-read').textContent = H.mode === 'spinup' ? 'Starting the engine…' : H.mode === 'spindown' ? 'Landed' : `Altitude ${Math.round(H.y)} m · ${Math.round(Math.abs(H.speed) * 3.6)} km/h${H.mode === 'landing' ? ' · landing' : ''}`;
}
// the chase camera: behind and a little above, turned by dragging
export function camera(cam, look) {
  H.camYaw += look.dyaw; H.camPitch = Math.max(-0.3, Math.min(0.8, H.camPitch + look.dpitch));
  const dist = 14 + Math.abs(H.speed) * 0.08, back = new THREE.Vector3(-Math.sin(H.camYaw), 0, Math.cos(H.camYaw));
  const pos = new THREE.Vector3(H.x, H.y + 2.4, H.z).addScaledVector(back, dist * Math.cos(H.camPitch)); pos.y += dist * Math.sin(H.camPitch) + 1.5;
  pos.y = Math.max(pos.y, 1.2);
  cam.position.copy(pos); cam.lookAt(H.x, H.y + 2.2, H.z);
}
