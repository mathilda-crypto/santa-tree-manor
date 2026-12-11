// 9 Dec: the hatch in the dining room is now a water slide (Mathilda): you drop through it into a see-through blue tube that
// spirals down through the aquarium, water rushing with you and ball-pit balls tumbling ahead, and shoot out with a splash into
// the ball pit. Built in code; the camera rides the tube (ride/camera), app.js hands back the walk when it is over.
import * as THREE from 'three';
import * as Music from './music.js';
const S = { g: null, curve: null, water: null, balls: [], t: -1, dur: 6.2, sound: null, up: false };
const PAL = [0xff5a5a, 0xffd23f, 0x3fb6ff, 0x6ee26e, 0xff8ad8, 0xffa040];
function stripes() {   // water streaks running along the tube, with white foam bands that rush towards you
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = 'rgba(70,170,255,.18)'; g.fillRect(0, 0, 128, 64);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(20, 0); g.bezierCurveTo(34, 20, 6, 44, 22, 64); g.stroke();
  g.strokeStyle = 'rgba(190,235,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(80, 0); g.bezierCurveTo(92, 22, 70, 42, 84, 64); g.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function build(scene) {
  if (S.g) return; const g = S.g = new THREE.Group(); g.name = 'Water_Slide'; scene.add(g);
  const pts = [], C = { x: 0, z: 9.0 }, R = 3.3, turns = 1.75, top = 6.0, low = 1.45, N = 60;
  pts.push(new THREE.Vector3(0, top + 0.9, C.z - R - 0.9));   // where you come in, from above
  for (let i = 0; i <= N; i++) { const k = i / N, a = Math.PI + k * turns * Math.PI * 2; pts.push(new THREE.Vector3(Math.sin(a) * R * -1, top - (top - low) * k, C.z + Math.cos(a) * R)); }
  const last = pts[pts.length - 1]; pts.push(new THREE.Vector3(last.x * 0.4, 1.3, last.z + 2.2), new THREE.Vector3(0, 1.25, last.z + 4.2));   // 11 Dec: the mouth sits up above the balls, so you can tell it from them
  S.curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(S.curve, 320, 0.62, 18, false), new THREE.MeshPhysicalMaterial({ color: 0x5fc3ff, transparent: true, opacity: 0.16, roughness: 0.1, metalness: 0, side: THREE.DoubleSide, depthWrite: false, emissive: 0x0a3a66 }));
  tube.renderOrder = 3; g.add(tube);
  const map = stripes(); map.repeat.set(70, 3);
  S.water = new THREE.Mesh(new THREE.TubeGeometry(S.curve, 320, 0.6, 18, false), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.8, side: THREE.BackSide, depthWrite: false, toneMapped: false }));
  S.water.renderOrder = 4; g.add(S.water);
  for (let i = 0; i <= 12; i++) { const p = S.curve.getPointAt(i / 12), r = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.035, 6, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, emissive: 0x334455 }));   // white rings round the tube
    r.position.copy(p); r.lookAt(S.curve.getPointAt(Math.min(1, i / 12 + 0.01))); g.add(r); }
  { const e = S.curve.getPointAt(1), d = S.curve.getTangentAt(1);   // a bright rim round the mouth, so it reads as a way in
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.06, 10, 36), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, emissive: 0x6fd0ff, emissiveIntensity: 0.9 }));
    rim.position.copy(e); rim.lookAt(e.clone().add(d)); g.add(rim);
    for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, e.y, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })); leg.position.set(e.x + sx * 0.5, e.y / 2 - 0.3, e.z - 0.3); g.add(leg); } }   // on two white legs
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshStandardMaterial({ color: PAL[i % PAL.length], roughness: 0.35, emissive: new THREE.Color(PAL[i % PAL.length]).multiplyScalar(0.25) }));
    b.visible = false; g.add(b); S.balls.push({ m: b, off: 0.035 + i * 0.022, side: (i % 3 - 1) * 0.22, out: null }); }
}
export const end = () => S.curve ? S.curve.getPointAt(1) : new THREE.Vector3(0, 0.7, 16);
export const active = () => S.t >= 0;
// 11 Dec: you can crawl back up it from the ball pit: about five seconds on hands and knees, up and round, and out through the hatch
export function nearExit(x, z) { if (!S.curve) return false; const e = S.curve.getPointAt(1); return Math.hypot(x - e.x, z - e.z) < 2.2; }
export const upProgress = () => S.up && S.t >= 0 ? S.t / 5 : (S.t < 0 ? 1 : 0);
export function crawl() { if (!S.curve) return false; S.t = 0; S.up = true; S.balls.forEach(b => b.m.visible = false); return true; }
export function ride() {
  if (!S.curve) return false; S.t = 0; S.balls.forEach(b => { b.m.visible = true; b.out = null; });
  const s = Music.sfx(S.dur + 1); if (s) {   // the rush of water, rising, and a splash at the end
    const { ctx, out } = s, n = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = n; src.loop = true; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8; bp.frequency.setValueAtTime(500, ctx.currentTime); bp.frequency.linearRampToValueAtTime(1600, ctx.currentTime + S.dur);
    const gn = ctx.createGain(); gn.gain.setValueAtTime(0.001, ctx.currentTime); gn.gain.exponentialRampToValueAtTime(0.7, ctx.currentTime + 0.5); gn.gain.setValueAtTime(0.7, ctx.currentTime + S.dur - 0.3); gn.gain.exponentialRampToValueAtTime(1.2, ctx.currentTime + S.dur); gn.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + S.dur + 0.9);
    src.connect(bp); bp.connect(gn); gn.connect(out); src.start(); src.stop(ctx.currentTime + S.dur + 1); }
  return true;
}
const _p = new THREE.Vector3(), _a = new THREE.Vector3(), _u = new THREE.Vector3(0, 1, 0), _side = new THREE.Vector3();
const ease = k => k < 0.12 ? 0.5 * k * k / 0.12 : 0.06 + (k - 0.12) * (0.94 / 0.88) * (0.85 + 0.15 * k);   // a slow start, then faster
// every frame of the ride: returns false when it is over
export function camera(cam, dt) {
  if (S.t < 0) return false;
  if (S.up) {   // crawling up: slow and steady, with a bob for each hand and knee
    S.t += dt; const k = Math.min(1, S.t / 5), u = Math.max(0.001, 1 - (k * k * (3 - 2 * k)) * 0.999);
    S.water.material.map.offset.x += dt * 0.6;
    S.curve.getPointAt(u, _p); S.curve.getPointAt(Math.max(0, u - 0.03), _a);
    const bob = Math.abs(Math.sin(S.t * 7)) * 0.05;
    cam.position.copy(_p).add(new THREE.Vector3(0, 0.08 + bob, 0)); cam.up.set(Math.sin(S.t * 3.5) * 0.05, 1, 0).normalize(); cam.lookAt(_a.x, _a.y + 0.12, _a.z); cam.up.set(0, 1, 0);
    if (k >= 1) { S.t = -1; S.up = false; return false; }
    return true;
  }
  S.t += dt; const k = Math.min(1, S.t / S.dur), u = Math.min(0.999, ease(k));
  S.water.material.map.offset.x -= dt * 3.5;
  S.curve.getPointAt(u, _p); S.curve.getPointAt(Math.min(1, u + 0.035), _a);
  const bank = Math.sin(u * 40) * 0.08;   // a little sway from side to side
  cam.position.copy(_p).add(new THREE.Vector3(0, 0.22, 0)); cam.up.set(Math.sin(bank), 1, 0).normalize(); cam.lookAt(_a.x, _a.y + 0.05, _a.z); cam.up.set(0, 1, 0);
  for (const b of S.balls) {   // the balls tumble ahead, then fly out into the pit
    const bu = u + b.off;
    if (bu < 1) { S.curve.getPointAt(bu, _p); S.curve.getTangentAt(bu, _a); _side.crossVectors(_a, _u).normalize(); b.m.position.copy(_p).addScaledVector(_side, b.side).add(new THREE.Vector3(0, -0.38, 0)); b.m.rotation.x += dt * 9; }
    else { if (!b.out) { S.curve.getTangentAt(1, _a); b.out = { v: _a.clone().multiplyScalar(6).add(new THREE.Vector3((Math.random() - 0.5) * 2, 2.5 + Math.random() * 2, 0)) }; }
      b.out.v.y -= 9.8 * dt; b.m.position.addScaledVector(b.out.v, dt); if (b.m.position.y < 0.2) { b.m.position.y = 0.2; b.out.v.y = Math.abs(b.out.v.y) * 0.4; b.out.v.x *= 0.7; b.out.v.z *= 0.7; } }
  }
  if (k >= 1) { S.t = -1; setTimeout(() => S.balls.forEach(b => b.m.visible = false), 2500); return false; }
  return true;
}
