// 9 Dec: a bright red robot vacuum that potters about the kitchen floor (Mathilda), with "Love You" in big letters floating above
// it. It drives straight, turns when it meets a cupboard, the island or a wall, and gives a happy little spin if you click it.
import * as THREE from 'three';
import { obstacles } from './siderooms.js';
const AREA = { x0: -17.55, x1: -10.15, z0: -10.75, z1: -2.45 };   // the kitchen floor (west back room), a little in from the walls
const R = 0.19;
const V = { g: null, body: null, brush: null, label: null, x: -12.2, z: -3.6, dir: 2.2, speed: 0.32, turn: 0, spin: 0, hit: null, t: 0 };
function blocked(x, z) {
  if (x - R < AREA.x0 || x + R > AREA.x1 || z - R < AREA.z0 || z + R > AREA.z1) return true;
  for (const o of obstacles) if (o.level === 0 && x > o.x0 - R && x < o.x1 + R && z > o.z0 - R && z < o.z1 + R) return true;
  return false;
}
function labelTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 320; const g = c.getContext('2d');
  g.font = '900 210px "Arial Black", "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 28; g.strokeStyle = '#ffffff'; g.strokeText('Love You', 512, 168);
  g.fillStyle = '#e8101c'; g.fillText('Love You', 512, 168);
  g.lineWidth = 4; g.strokeStyle = 'rgba(120,0,0,.6)'; g.strokeText('Love You', 512, 168);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function build(scene) {
  if (V.g) return;
  const g = V.g = new THREE.Group(); g.name = 'Red_Robot_Vacuum'; scene.add(g);
  const red = new THREE.MeshPhysicalMaterial({ color: 0xe0111c, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1, emissive: 0x3a0004 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.5 }), chrome = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.2 });
  const body = V.body = new THREE.Group(); g.add(body);
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.075, 40), red); shell.position.y = 0.05; body.add(shell);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.92, R, 0.012, 40), red); top.position.y = 0.093; body.add(top);
  const bump = new THREE.Mesh(new THREE.TorusGeometry(R + 0.004, 0.012, 8, 40, Math.PI * 1.1), dark); bump.rotation.set(Math.PI / 2, 0, -Math.PI * 0.05 - Math.PI * 0.5); bump.position.y = 0.04; body.add(bump);   // the bumper at the front (+x)
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.022, 24), dark); dome.position.set(-0.03, 0.108, 0); body.add(dome);   // the laser turret
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.006, 20), chrome); btn.position.set(0.08, 0.1, 0); body.add(btn);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2, 0.6), toneMapped: false })); led.position.set(0.11, 0.101, 0); body.add(led);
  const brush = V.brush = new THREE.Group(); brush.position.set(0.13, 0.012, 0.11); body.add(brush);   // the spinning side brush
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.003, 0.006), dark); b.rotation.y = i * 2.094; b.position.set(Math.cos(i * 2.094) * 0.04, 0, -Math.sin(i * 2.094) * 0.04); brush.add(b); }
  const lbl = V.label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(), transparent: true, depthWrite: false, toneMapped: false })); lbl.scale.set(1.15, 0.36, 1); lbl.position.y = 0.95; g.add(lbl);
  V.hit = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.05, R + 0.05, 0.3, 12), new THREE.MeshBasicMaterial({ visible: false })); V.hit.position.y = 0.1; g.add(V.hit);
  if (blocked(V.x, V.z)) for (let i = 0; i < 200; i++) { const x = AREA.x0 + Math.random() * (AREA.x1 - AREA.x0), z = AREA.z0 + Math.random() * (AREA.z1 - AREA.z0); if (!blocked(x, z)) { V.x = x; V.z = z; break; } }
  g.position.set(V.x, 0.002, V.z);
}
export function click(ray) {
  if (!V.hit) return null; const h = ray.intersectObject(V.hit, false)[0]; if (!h || h.distance > 7) return null;
  V.spin = 1.4; return 'The little red vacuum does a happy spin – Love You!';
}
export function tick(dt, here) {
  if (!V.g) return; V.t += dt;
  V.brush.rotation.y += dt * 18;
  V.label.position.y = 0.95 + Math.sin(V.t * 2.2) * 0.05; const p = 1 + Math.sin(V.t * 4.4) * 0.03; V.label.scale.set(1.15 * p, 0.36 * p, 1);   // the words float and beat like a heart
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
