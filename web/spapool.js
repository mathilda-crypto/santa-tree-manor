// The spa pool in the gym house (7 Dec): walk into the water and it splashes; a green and a red button on a little brass post by
// the pool start and stop big bubbles rising through the water.
import * as THREE from 'three';
import { POOL } from './houses.js';
import * as Music from './music.js';
const MAXB = 460;
const S = { inst: null, built: false, inside: false, drops: [], bubbles: [], on: false, rate: 0, btn: [], dropTex: null, stepT: 0, rings: [] };
function soft() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const rect = () => ({ x0: POOL.wx0 ?? POOL.x0, x1: POOL.wx1 ?? POOL.x1, z0: POOL.wz0 ?? POOL.z0, z1: POOL.wz1 ?? POOL.z1 });
export function inPool(x, z) { if (!POOL.ready) return false; const r = rect(); return x > r.x0 + 0.05 && x < r.x1 - 0.05 && z > r.z0 + 0.05 && z < r.z1 - 0.05; }
export const floor = () => POOL.y - 0.62;   // where you stand in the water: waist deep
let bubbleGeo = null, bubbleMat = null, ringGeo = null;
function build() {
  if (S.built || !POOL.loaded || !POOL.scene) return; S.built = true;   // once the spa is in, so the buttons stand at the water's height
  S.dropTex = soft();
  bubbleGeo = new THREE.SphereGeometry(1, 16, 12);
  bubbleMat = new THREE.MeshStandardMaterial({ color: 0xe8fbff, depthTest: true,   /* 7 Dec (evening): hidden behind the glass frames and walls, not drawn over them */ roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.5, emissive: 0x7fd8e4, emissiveIntensity: 0.7, depthWrite: false });
  ringGeo = new THREE.RingGeometry(0.8, 1, 32); ringGeo.rotateX(-Math.PI / 2);
  // the buttons, on a brass post at the pool's corner nearest the gym
  const r = rect(), px = r.x0 - 0.62, pz = r.z0 + 0.3,   /* 9 Dec: a step nearer the glass door, and turned a quarter: the buttons one behind the other as you come in */ brass = new THREE.MeshStandardMaterial({ color: 0xd9b067, metalness: 0.85, roughness: 0.3, emissive: 0x4a3410 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.0, 12), brass); post.position.set(px, POOL.y - 0.5 + 0.5, pz); POOL.scene.add(post);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.26), brass); plate.position.set(px, POOL.y + 0.02, pz); POOL.scene.add(plate);
  for (const [dx, col, on] of [[-0.06, 0x18c040, true], [0.06, 0xd01818, false]]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.04, 20), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.6, roughness: 0.3 }));
    b.position.set(px, POOL.y + 0.06, pz + dx); b.userData.poolBtn = on; POOL.scene.add(b); S.btn.push(b);
  }
}
function splash(x, z, n = 70, up = 2.6) {
  const pos = new Float32Array(n * 3), vel = []; for (let i = 0; i < n; i++) { pos.set([x, POOL.y + 0.02, z], i * 3); const a = Math.random() * 6.28, s = 0.4 + Math.random() * 1.4; vel.push(new THREE.Vector3(Math.cos(a) * s, 1.2 + Math.random() * up, Math.sin(a) * s)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: S.dropTex, size: 0.09, transparent: true, depthWrite: false, color: 0xdff6ff })); pts.frustumCulled = false; POOL.scene.add(pts); S.drops.push({ pts, vel, life: 1.3 });
  ring(x, z, 0.1, 1.4);
}
function ring(x, z, r0, r1) { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); m.position.set(x, POOL.y + 0.012, z); m.scale.setScalar(r0); POOL.scene.add(m); S.rings.push({ m, r0, r1, t: 0 }); }
function splashSound(big) {
  const S2 = Music.sfx(1); if (!S2) return; const { ctx, out } = S2, t = ctx.currentTime, len = ctx.sampleRate * 0.8, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const src = ctx.createBufferSource(); src.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(big ? 2600 : 1600, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.7);
  const g = ctx.createGain(); g.gain.value = big ? 0.9 : 0.35; src.connect(f); f.connect(g); g.connect(out); src.start(t);
}
export function handleClick(ray) {
  if (!S.btn.length) return null; const h = ray.intersectObjects(S.btn, false)[0]; if (!h || h.distance > 5) return null;
  S.on = h.object.userData.poolBtn; S.btn.forEach(b => { b.position.y = POOL.y + (b === h.object ? 0.045 : 0.06); });
  return S.on ? 'Bubbles on' : 'Bubbles off';
}
export function tick(dt, p, active) {
  if (!POOL.ready) return; build(); if (!S.built) return;
  const inside = active && inPool(p.x, p.z);
  if (inside && !S.inside) { splash(p.x, p.z); splashSound(true); }   // in you go
  if (inside) { S.stepT -= dt; const moved = S.last ? Math.hypot(p.x - S.last.x, p.z - S.last.z) : 0; if (moved > 0.002 && S.stepT <= 0) { S.stepT = 0.45; splash(p.x, p.z, 14, 0.8); ring(p.x, p.z, 0.2, 0.9); } }
  if (!inside && S.inside) splashSound(false);
  S.inside = inside; S.last = { x: p.x, z: p.z };
  // 7 Dec: big bubbles from the pool while the green button is on: they rise out of the water and keep coming until they fill
  // the whole spa room (not the gym); red stops them, and they slowly sink back into the pool
  const home = active && p.x > -29.6 && p.x < -16.6 && p.z > -10.3 && p.z < 0.4;   // only while you are in the gym house (the bubbles show through walls)
  if (!S.inst) { S.inst = new THREE.InstancedMesh(bubbleGeo, bubbleMat, MAXB); S.inst.count = 0; S.inst.frustumCulled = false; S.inst.renderOrder = 6; POOL.scene.add(S.inst); }
  const r = rect(), RM = POOL.room || { y0: POOL.y - 0.6, y1: POOL.y + 2.5 }, R = { x0: r.x0 + 0.06, x1: r.x1 - 0.06, z0: r.z0 + 0.06, z1: r.z1 - 0.06, y0: POOL.y + 0.1, y1: RM.y1 };   // 7 Dec (evening): they stay over the pool, within its edges (and well inside the glass)
  if (S.on && home && S.bubbles.length < MAXB) { S.rate += dt * 7; while (S.rate > 1 && S.bubbles.length < MAXB) { S.rate--; const n = S.bubbles.length, sz = 0.14 + Math.random() * 0.26;
    S.bubbles.push({ x: r.x0 + 0.45 + Math.random() * (r.x1 - r.x0 - 0.9), y: POOL.y - 0.3, z: r.z0 + 0.45 + Math.random() * (r.z1 - r.z0 - 0.9), sz, s: 0.2, w: Math.random() * 6,
      // where it comes to rest: higher bubbles first, so the room fills from the ceiling down
      rx: R.x0 + sz + Math.random() * (R.x1 - R.x0 - 2 * sz), rz: R.z0 + sz + Math.random() * (R.z1 - R.z0 - 2 * sz), ry: R.y1 - sz - (n / MAXB) * (R.y1 - R.y0 - 0.2) * (0.85 + Math.random() * 0.3), t: 0 }); } }
  const M4 = S.m4 || (S.m4 = new THREE.Matrix4()), Q = S.q || (S.q = new THREE.Quaternion()), V = S.v || (S.v = new THREE.Vector3()), SC = S.sc || (S.sc = new THREE.Vector3());
  for (let i = S.bubbles.length - 1; i >= 0; i--) { const b = S.bubbles[i]; b.t += dt; b.w += dt * 1.3;
    if (S.on) { const k = Math.min(1, dt * 0.35); if (b.t < 1.4) b.y += dt * 0.8; else { b.x += (b.rx - b.x) * k; b.z += (b.rz - b.z) * k; b.y += (b.ry - b.y) * k; } b.s = Math.min(1, b.s + dt * 0.8); }
    else { const k = Math.min(1, dt * 0.25), cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2; b.x += (cx + (b.rx - cx) * 0.25 - b.x) * k; b.z += (cz + (b.rz - cz) * 0.25 - b.z) * k; b.y += (POOL.y - 0.2 - b.y) * k; b.s -= dt * 0.12;   // slowly back into the pool
      if (b.s <= 0 || (b.y < POOL.y && b.s < 0.6)) { S.bubbles.splice(i, 1); continue; } }
    V.set(b.x + Math.sin(b.w) * 0.03, b.y + Math.sin(b.w * 0.7) * 0.03, b.z + Math.cos(b.w) * 0.03); const d = b.sz * Math.max(0.05, b.s); SC.set(d, d * 0.94, d);
    M4.compose(V, Q, SC); S.inst.setMatrixAt(i, M4); }
  if (!home && S.bubbles.length && !S.on) S.bubbles.length = 0;
  S.inst.count = home ? S.bubbles.length : 0; S.inst.instanceMatrix.needsUpdate = true;
  bubbleMat.opacity = 0.42 - 0.22 * Math.min(1, S.bubbles.length / MAXB);   // fainter as the room fills, so you can still find the red button
  for (let i = S.drops.length - 1; i >= 0; i--) { const q = S.drops[i], pa = q.pts.geometry.attributes.position; q.life -= dt;
    for (let j = 0; j < q.vel.length; j++) { q.vel[j].y -= 9.8 * dt; const y = pa.getY(j) + q.vel[j].y * dt; pa.setXYZ(j, pa.getX(j) + q.vel[j].x * dt, Math.max(POOL.y - 0.02, y), pa.getZ(j) + q.vel[j].z * dt); }
    pa.needsUpdate = true; q.pts.material.opacity = Math.min(1, q.life * 1.5);
    if (q.life <= 0) { POOL.scene.remove(q.pts); q.pts.geometry.dispose(); q.pts.material.dispose(); S.drops.splice(i, 1); } }
  for (let i = S.rings.length - 1; i >= 0; i--) { const r = S.rings[i]; r.t += dt; const k = Math.min(1, r.t / 1.1); r.m.scale.setScalar(r.r0 + (r.r1 - r.r0) * k); r.m.material.opacity = 0.6 * (1 - k);
    if (k >= 1) { POOL.scene.remove(r.m); r.m.material.dispose(); S.rings.splice(i, 1); } }
}
export function hintSpots(out, px, pz) { if (S.btn.length && Math.hypot(px - S.btn[0].position.x, pz - S.btn[0].position.z) < 3) out.push({ key: 'poolbtn', text: 'Green: bubbles on · red: off', x: S.btn[0].position.x + 0.06, y: POOL.y + 0.35, z: S.btn[0].position.z, range: 3 }); }
export const _on = v => { S.on = v; };   // for tests
export const _state = () => ({ ready: POOL.ready, y: POOL.y, rect: rect(), inside: S.inside, bubbles: S.bubbles.length, on: S.on });
