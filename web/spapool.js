// The spa pool in the gym house (7 Dec): walk into the water and it splashes; a green and a red button on a little brass post by
// the pool start and stop big bubbles rising through the water.
import * as THREE from 'three';
import { POOL } from './houses.js';
import * as Music from './music.js';
const S = { built: false, inside: false, drops: [], bubbles: [], on: false, rate: 0, btn: [], dropTex: null, stepT: 0, rings: [] };
function soft() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const rect = () => ({ x0: POOL.wx0 ?? POOL.x0, x1: POOL.wx1 ?? POOL.x1, z0: POOL.wz0 ?? POOL.z0, z1: POOL.wz1 ?? POOL.z1 });
export function inPool(x, z) { if (!POOL.ready) return false; const r = rect(); return x > r.x0 + 0.05 && x < r.x1 - 0.05 && z > r.z0 + 0.05 && z < r.z1 - 0.05; }
export const floor = () => POOL.y - 0.62;   // where you stand in the water: waist deep
let bubbleGeo = null, bubbleMat = null, ringGeo = null;
function build() {
  if (S.built || !POOL.loaded || !POOL.scene) return; S.built = true;   // once the spa is in, so the buttons stand at the water's height
  S.dropTex = soft();
  bubbleGeo = new THREE.SphereGeometry(1, 16, 12);
  bubbleMat = new THREE.MeshStandardMaterial({ color: 0xe8fbff, depthTest: false, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.5, emissive: 0x7fd8e4, emissiveIntensity: 0.7, depthWrite: false });
  ringGeo = new THREE.RingGeometry(0.8, 1, 32); ringGeo.rotateX(-Math.PI / 2);
  // the buttons, on a brass post at the pool's corner nearest the gym
  const r = rect(), px = r.x0 - 0.35, pz = r.z0 + 0.35, brass = new THREE.MeshStandardMaterial({ color: 0xd9b067, metalness: 0.85, roughness: 0.3, emissive: 0x4a3410 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.0, 12), brass); post.position.set(px, POOL.y - 0.5 + 0.5, pz); POOL.scene.add(post);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.16), brass); plate.position.set(px, POOL.y + 0.02, pz); POOL.scene.add(plate);
  for (const [dx, col, on] of [[-0.06, 0x18c040, true], [0.06, 0xd01818, false]]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.04, 20), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.6, roughness: 0.3 }));
    b.position.set(px + dx, POOL.y + 0.06, pz); b.userData.poolBtn = on; POOL.scene.add(b); S.btn.push(b);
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
  // big bubbles from the bottom while the green button is on
  const home = active && p.x > -29.6 && p.x < -16.6 && p.z > -10.3 && p.z < 0.4;   // only while you are in the gym house (the bubbles show through the water)
  if (S.on && home) { S.rate += dt * 14; const r = rect(); while (S.rate > 1) { S.rate--; const sz = 0.12 + Math.random() * 0.22, m = new THREE.Mesh(bubbleGeo, bubbleMat); m.scale.setScalar(sz);
    m.position.set(r.x0 + 0.45 + Math.random() * (r.x1 - r.x0 - 0.9), POOL.y - 0.3, r.z0 + 0.45 + Math.random() * (r.z1 - r.z0 - 0.9)); m.renderOrder = 6; POOL.scene.add(m); S.bubbles.push({ m, sz, v: 0.4 + Math.random() * 0.5, w: Math.random() * 6 }); } }
  for (let i = S.bubbles.length - 1; i >= 0; i--) { const b = S.bubbles[i]; b.v += dt * 0.3; if (b.m.position.y > POOL.y - b.sz) b.v *= 1 - dt * 2.2;   // it slows as it bulges up through the surface b.m.position.y += b.v * dt; b.w += dt * 3; b.m.position.x += Math.sin(b.w) * 0.002;
    const grow = 1 + (b.m.position.y - (POOL.y - 0.3)) * 0.8; b.m.scale.set(b.sz * grow, b.sz * grow * 0.9, b.sz * grow);
    if (!home) b.m.position.y = 99;
    if (b.m.position.y >= POOL.y + b.sz * 0.75) { ring(b.m.position.x, b.m.position.z, b.sz, b.sz * 5); if (Math.random() < 0.5) splash(b.m.position.x, b.m.position.z, 10, 0.6); POOL.scene.remove(b.m); S.bubbles.splice(i, 1); } }   // pop at the surface
  for (let i = S.drops.length - 1; i >= 0; i--) { const q = S.drops[i], pa = q.pts.geometry.attributes.position; q.life -= dt;
    for (let j = 0; j < q.vel.length; j++) { q.vel[j].y -= 9.8 * dt; const y = pa.getY(j) + q.vel[j].y * dt; pa.setXYZ(j, pa.getX(j) + q.vel[j].x * dt, Math.max(POOL.y - 0.02, y), pa.getZ(j) + q.vel[j].z * dt); }
    pa.needsUpdate = true; q.pts.material.opacity = Math.min(1, q.life * 1.5);
    if (q.life <= 0) { POOL.scene.remove(q.pts); q.pts.geometry.dispose(); q.pts.material.dispose(); S.drops.splice(i, 1); } }
  for (let i = S.rings.length - 1; i >= 0; i--) { const r = S.rings[i]; r.t += dt; const k = Math.min(1, r.t / 1.1); r.m.scale.setScalar(r.r0 + (r.r1 - r.r0) * k); r.m.material.opacity = 0.6 * (1 - k);
    if (k >= 1) { POOL.scene.remove(r.m); r.m.material.dispose(); S.rings.splice(i, 1); } }
}
export function hintSpots(out, px, pz) { if (S.btn.length && Math.hypot(px - S.btn[0].position.x, pz - S.btn[0].position.z) < 3) out.push({ key: 'poolbtn', text: 'Green: bubbles on · red: off', x: S.btn[0].position.x + 0.06, y: POOL.y + 0.35, z: S.btn[0].position.z, range: 3 }); }
export const _state = () => ({ ready: POOL.ready, y: POOL.y, rect: rect(), inside: S.inside, bubbles: S.bubbles.length, on: S.on });
