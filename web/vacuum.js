// 9 Dec: a bright red robot vacuum that potters about the kitchen floor (Mathilda), with LOVE YOU in big white letters on its lid.
// It drives straight, turns when it meets a cupboard, the island or a wall, and gives a happy little spin if you click it.
import * as THREE from 'three';
import { obstacles } from './siderooms.js';
import { chairs } from './kitchen.js';   // the stools and chairs can be moved, so it looks where they are now
const AREA = { x0: -17.55, x1: -10.15, z0: -10.75, z1: -2.45 };   // the kitchen floor (west back room), a little in from the walls
const R = 0.23;
const V = { g: null, body: null, brush: null, label: null, x: -12.2, z: -3.6, dir: 2.2, speed: 0.32, turn: 0, spin: 0, hit: null, t: 0 };
function blocked(x, z) {
  if (x - R < AREA.x0 || x + R > AREA.x1 || z - R < AREA.z0 || z + R > AREA.z1) return true;
  for (const o of obstacles) if (o.level === 0 && x > o.x0 - R && x < o.x1 + R && z > o.z0 - R && z < o.z1 + R) return true;
  for (const c of chairs) { const p = c.o ? c.o.position : c.def; if (Math.abs(x - p.x) < (c.hx || 0.27) + R + 0.05 && Math.abs(z - p.z) < (c.hz || 0.27) + R + 0.05) return true; }   /* 9 Dec: round the stools and chairs, not through them */
  return false;
}
function topTex() {   // 9 Dec (later): the words on its lid: LOVE / YOU in fat white letters with a deep shadow, and a white heart
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#e0111c'; g.fillRect(0, 0, 512, 512);
  const word = (t, x, y, fs) => { g.font = `900 ${fs}px "Arial Black", "Helvetica Neue", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let k = 14; k > 0; k -= 2) { g.fillStyle = `rgba(90,0,8,${0.5 - k * 0.02})`; g.fillText(t, x + k, y + k); }
    g.fillStyle = '#ffffff'; g.fillText(t, x, y); };
  word('LOVE', 236, 205, 150); word('YOU', 266, 340, 150);
  g.save(); g.translate(400, 120); g.rotate(0.35); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -20, -30, -70, 0, -38); g.bezierCurveTo(30, -70, 60, -20, 0, 30); g.fill(); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// 9 Dec (later): a click sends up a little cloud of red hearts as it spins
const hearts = []; let heartMat = null, sceneRef = null;
function heartTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#e8001f'; g.strokeStyle = '#8a0010'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 54); g.bezierCurveTo(-6, 28, 12, 0, 32, 18); g.bezierCurveTo(52, 0, 70, 28, 32, 54); g.fill(); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function burst() {
  if (!heartMat) heartMat = new THREE.SpriteMaterial({ map: heartTex(), transparent: true, depthWrite: false, toneMapped: false });
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Sprite(heartMat.clone()), a = Math.random() * 6.28, sp = 0.25 + Math.random() * 0.45;
    m.position.set(V.x + Math.cos(a) * 0.1, 0.15, V.z + Math.sin(a) * 0.1); const sz = 0.07 + Math.random() * 0.07; m.scale.set(sz, sz, 1); sceneRef.add(m);
    hearts.push({ m, vx: Math.cos(a) * sp * 0.6, vz: Math.sin(a) * sp * 0.6, vy: 0.7 + Math.random() * 0.6, t: 0, life: 1.6 + Math.random() * 0.9, ph: Math.random() * 6, sz });
  }
}
export function build(scene) {
  if (V.g) return; sceneRef = scene;
  const g = V.g = new THREE.Group(); g.name = 'Red_Robot_Vacuum'; scene.add(g);
  const red = new THREE.MeshPhysicalMaterial({ color: 0xe0111c, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1, emissive: 0x3a0004 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.5 }), chrome = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.2 });
  const body = V.body = new THREE.Group(); g.add(body);
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.075, 40), red); shell.position.y = 0.05; body.add(shell);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.92, R, 0.012, 40), red); top.position.y = 0.093; body.add(top);
  const lid = new THREE.Mesh(new THREE.CircleGeometry(R * 0.9, 48), new THREE.MeshPhysicalMaterial({ map: topTex(), roughness: 0.25, clearcoat: 1, emissive: 0x220002 })); lid.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); lid.position.y = 0.1; body.add(lid);   /* the words read from the back, the way it drives */
  const bump = new THREE.Mesh(new THREE.TorusGeometry(R + 0.004, 0.012, 8, 40, Math.PI * 1.1), dark); bump.rotation.set(Math.PI / 2, 0, -Math.PI * 0.05 - Math.PI * 0.5); bump.position.y = 0.04; body.add(bump);   // the bumper at the front (+x)
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2, 0.6), toneMapped: false })); led.position.set(R - 0.025, 0.098, 0); body.add(led);
  const brush = V.brush = new THREE.Group(); brush.position.set(R * 0.7, 0.012, R * 0.55); body.add(brush);   // the spinning side brush
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.003, 0.006), dark); b.rotation.y = i * 2.094; b.position.set(Math.cos(i * 2.094) * 0.04, 0, -Math.sin(i * 2.094) * 0.04); brush.add(b); }
  V.hit = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.05, R + 0.05, 0.3, 12), new THREE.MeshBasicMaterial({ visible: false })); V.hit.position.y = 0.1; g.add(V.hit);
  if (blocked(V.x, V.z)) for (let i = 0; i < 200; i++) { const x = AREA.x0 + Math.random() * (AREA.x1 - AREA.x0), z = AREA.z0 + Math.random() * (AREA.z1 - AREA.z0); if (!blocked(x, z)) { V.x = x; V.z = z; break; } }
  g.position.set(V.x, 0.002, V.z);
}
export function click(ray) {
  if (!V.hit) return null; const h = ray.intersectObject(V.hit, false)[0]; if (!h || h.distance > 7) return null;
  V.spin = 1.4; burst(); return 'The little red vacuum does a happy spin – Love You!';
}
export function tick(dt, here) {
  if (!V.g) return; V.t += dt;
  V.brush.rotation.y += dt * 18;
  for (let i = hearts.length - 1; i >= 0; i--) { const h = hearts[i]; h.t += dt; const k = h.t / h.life;   /* they float up, wobble and fade */
    h.m.position.x += (h.vx + Math.sin(h.t * 6 + h.ph) * 0.15) * dt; h.m.position.z += h.vz * dt; h.m.position.y += h.vy * dt; h.vy *= 1 - dt * 0.6;
    const pop = Math.min(1, h.t * 6), s = h.sz * pop * (1 + 0.15 * Math.sin(h.t * 10)); h.m.scale.set(s, s, 1); h.m.material.opacity = k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) / 0.4);
    if (k >= 1) { sceneRef.remove(h.m); h.m.material.dispose(); hearts.splice(i, 1); } }
  if (!here) return;
  if (V.spin > 0) { V.spin -= dt; V.dir += dt * 9; }
  else if (V.turn !== 0) { const st = Math.sign(V.turn) * Math.min(Math.abs(V.turn), dt * 2.2); V.dir += st; V.turn -= st; }
  else {
    const nx = V.x + Math.cos(V.dir) * V.speed * dt, nz = V.z - Math.sin(V.dir) * V.speed * dt;
    if (blocked(nx, nz)) V.turn = (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 1.6);   // bump: turn away by some way
    else { V.x = nx; V.z = nz; if (Math.random() < dt * 0.06) V.turn = (Math.random() - 0.5) * 1.6; }   // now and then it wanders off on a new line
  }
  V.g.position.set(V.x, 0.002, V.z); V.body.rotation.y = V.dir;
}
export const where = () => V.g ? { x: +V.x.toFixed(2), z: +V.z.toFixed(2) } : null;
