// The garden water pump (6 Dec): Mathilda's antique green hand pump, rebuilt in Blender from her Winter-Garden-Pump page
// (3D Manor House/pump3d/water_pump.blend: painted cast iron with a hammered, slightly rusty finish, brass rings, iron bolts,
// snow on the top, the spout and the foot). It stands by the garden path, just right of a lantern. Press E or click it to
// pump: the handle swings, the piston rod follows, and a little water runs out of the spout – even in winter – splashing on
// the snow and leaving a wet patch. The first time, a flyer glides by: 1 in 4 people in the world still lack safe drinking water.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as Music from './music.js';
import { showFlyer } from './jet.js';

export const AT = { x: 14.6, z: 30.8, ry: 0, s: 0.85 };   // 6 Dec (night): moved again, to the open snow in front of the Valkyrie and the helipad;   // 6 Dec: moved over by the helipad (it stood by the path lantern at (2.3, 30))   // just right of the path lantern at (2.3, 30), towards the gate
const PIVOT = new THREE.Vector2(0.15, 1.49), TOP = new THREE.Vector2(0, 1.66), FOOT = new THREE.Vector2(0, 1.265);
const SPOUT = new THREE.Vector3(-0.306, 0.9, 0);
const STROKE = 1.12;
const WATER = {
  en: ['1 in 4 people', 'in the world still lack safe drinking water.'], sv: ['1 av 4 människor', 'i världen saknar fortfarande säkert dricksvatten.'],
  de: ['Jeder vierte Mensch', 'auf der Welt hat noch immer kein sicheres Trinkwasser.'], fi: ['Joka neljänneltä ihmiseltä', 'maailmassa puuttuu yhä turvallinen juomavesi.'],
  nb: ['1 av 4 mennesker', 'i verden mangler fortsatt trygt drikkevann.'], da: ['1 ud af 4 mennesker', 'i verden mangler stadig sikkert drikkevand.'],
  es: ['1 de cada 4 personas', 'en el mundo aún no tiene agua potable segura.'], pt: ['1 em cada 4 pessoas', 'no mundo ainda não tem água potável segura.']
};
let P = null;

export function build(scene, opts = {}) {
  const g = new THREE.Group(); g.name = 'WaterPump'; g.position.set(AT.x, 0, AT.z); g.rotation.y = AT.ry; g.scale.setScalar(AT.s); scene.add(g);
  if (opts.collide) opts.collide(AT.x, AT.z, 0.32);
  // water: drops and splashes as small glowing points, and a wet patch on the snow
  const N = 260, pos = new Float32Array(N * 3).fill(-999), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 32; { const c = dot.getContext('2d'), r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(235,250,255,1)'); r.addColorStop(0.5, 'rgba(150,205,225,.8)'); r.addColorStop(1, 'rgba(150,205,225,0)'); c.fillStyle = r; c.fillRect(0, 0, 32, 32); }
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.035, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, color: 0xcfeefa })); pts.frustumCulled = false; scene.add(pts);
  const wet = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshLambertMaterial({ color: 0x8fa3b3, transparent: true, opacity: 0, depthWrite: false })); wet.rotation.x = -Math.PI / 2;
  const sp = SPOUT.clone().multiplyScalar(AT.s).applyAxisAngle(new THREE.Vector3(0, 1, 0), AT.ry); wet.position.set(AT.x + sp.x - 0.03, 0.014, AT.z + sp.z); scene.add(wet);
  P = { g, handle: null, rod: null, model: null, pts, pos, parts: [], wet, wetA: 0, t0: -9, queued: false, released: 0, flyerAt: -1e9, t: 0, say: opts.say || (() => {}) };
  fetch('st/garden/Water_Pump.json').then(r => r.json()).then(j => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => {
      const m = gl.scene; g.add(m); P.model = m;
      m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.pump = true; if (o.material && /Snow/.test(o.material.name)) o.material.emissive = new THREE.Color(0x3a4252); if (o.material && /Paint/.test(o.material.name)) o.material.emissive = new THREE.Color(0x061209); } });
      P.handle = m.getObjectByName('Pump_handle'); P.rod = m.getObjectByName('Pump_rod');
      pose(0);
    });
  }).catch(e => console.warn('pump', e));
}
function pose(a) {   // the handle turns about its pivot; the rod goes from its foot to the pin at the handle's top
  if (!P.handle) return;
  P.handle.rotation.z = a;
  const d = TOP.clone().sub(PIVOT).rotateAround(new THREE.Vector2(), a).add(PIVOT), v = d.clone().sub(FOOT);
  P.rod.position.set(FOOT.x, FOOT.y, 0); P.rod.scale.set(1, v.length(), 1); P.rod.rotation.z = -Math.atan2(v.x, v.y);
}
export function showFact() { showFlyer(WATER, 'water', 'drop'); }
export function near(x, z) { return P && P.model && Math.hypot(x - AT.x, z - AT.z) < 2.4; }
export function hits(ray) { return P && P.model ? ray.intersectObject(P.model, true)[0] : null; }
export function pump() {
  if (!P || !P.model) return;
  if (P.t - P.t0 < STROKE) { P.queued = true; return; }
  P.t0 = P.t; P.released = 0; sound();
  /* 7 Dec: the water flyer opens from its bulb beside the pump now */
}
export function update(dt) {
  if (!P || !P.model) return;
  P.t += dt;
  if (P.queued && P.t - P.t0 >= STROKE) { P.queued = false; pump(); }
  const age = P.t - P.t0, a = age < STROKE ? 0.77 * Math.sin(Math.PI * age / STROKE) ** 2 : 0;
  pose(a);
  // water comes as the handle goes down
  const want = Math.floor(Math.min(0.67, Math.max(0, age - 0.29)) * 110);
  if (age < 1.5) while (P.released < want) { P.released++; P.parts.push({ x: SPOUT.x + (Math.random() - 0.5) * 0.01, y: SPOUT.y, z: (Math.random() - 0.5) * 0.014, v: 0.4 + Math.random() * 0.15, vx: -0.04, vz: 0, splash: false }); }
  for (const d of P.parts) {
    if (d.splash) { d.x += d.vx * dt; d.z += d.vz * dt; d.y += d.v * dt; d.v -= 2.7 * dt; }
    else { d.y -= d.v * dt; d.v += 4.5 * dt; d.x += d.vx * dt; if (d.y <= 0.01) { d.dead = true; P.wetA = Math.min(0.55, P.wetA + 0.006); for (let k = 0; k < 2; k++) P.parts.push({ x: d.x, y: 0.012, z: d.z, vx: (Math.random() - 0.5) * 0.5, vz: (Math.random() - 0.5) * 0.5, v: 0.17 + Math.random() * 0.28, splash: true }); } }
    if (d.splash && d.y < 0) d.dead = true;
  }
  P.parts = P.parts.filter(d => !d.dead).slice(-260);
  // model space → world (the group is placed, turned and scaled)
  const c = Math.cos(AT.ry), s = Math.sin(AT.ry);
  for (let i = 0; i < 260; i++) { const d = P.parts[i];
    if (d) { const x = d.x * AT.s, z = d.z * AT.s; P.pos[i * 3] = AT.x + x * c + z * s; P.pos[i * 3 + 1] = d.y * AT.s; P.pos[i * 3 + 2] = AT.z - x * s + z * c; }
    else P.pos[i * 3 + 1] = -999; }
  P.pts.geometry.attributes.position.needsUpdate = true;
  P.wetA = Math.max(0, P.wetA - dt * 0.012); P.wet.material.opacity = P.wetA; P.wet.scale.setScalar(0.6 + P.wetA * 1.2);
}
// the handle's creak and the water: made in the browser, like the car and the jet
function sound() {
  const S = Music.sfx(1.6); if (!S) return;
  const { ctx, out } = S, t = ctx.currentTime;
  const nb = ctx.createBuffer(1, ctx.sampleRate * 1.6, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  // creak: a rough squeak that bends with the handle
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(620, t); o.frequency.linearRampToValueAtTime(410, t + 0.5); o.frequency.linearRampToValueAtTime(560, t + 1.0);
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 6;
  const cg = ctx.createGain(); cg.gain.setValueAtTime(0, t); cg.gain.linearRampToValueAtTime(0.05, t + 0.08); cg.gain.linearRampToValueAtTime(0.012, t + 0.5); cg.gain.linearRampToValueAtTime(0.04, t + 0.75); cg.gain.linearRampToValueAtTime(0, t + 1.1);
  const trem = ctx.createOscillator(); trem.frequency.value = 23; const tg = ctx.createGain(); tg.gain.value = 0.02; trem.connect(tg); tg.connect(cg.gain);
  o.connect(bp); bp.connect(cg); cg.connect(out); o.start(t); trem.start(t); o.stop(t + 1.15); trem.stop(t + 1.15);
  // water: a gush, then splashing
  const n = ctx.createBufferSource(); n.buffer = nb; const lp = ctx.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 1400; lp.Q.value = 0.7;
  const wg = ctx.createGain(); wg.gain.setValueAtTime(0, t + 0.3); wg.gain.linearRampToValueAtTime(0.22, t + 0.45); wg.gain.linearRampToValueAtTime(0.16, t + 0.9); wg.gain.linearRampToValueAtTime(0, t + 1.5);
  const am = ctx.createOscillator(); am.frequency.value = 9; const ag = ctx.createGain(); ag.gain.value = 0.06; am.connect(ag); ag.connect(wg.gain);
  n.connect(lp); lp.connect(wg); wg.connect(out); n.start(t); am.start(t); n.stop(t + 1.6); am.stop(t + 1.6);
}
