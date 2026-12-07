// The snowball pile (7 Dec): Mathilda's Manor Snowball Pile (Blender: rooms/snowballs_7dec/Manor_Snowball_Pile_3D.blend) lies by the
// decorated spruce near the glade. Click a snowball and it flies in a high arc to the wishing well and bursts there in a puff
// of snow. When every one has been thrown, the pile is gone for two minutes and then lies there again.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
const K = { root: null, balls: [], flying: [], puffs: [], target: null, left: 0, away: -1, scene: null, at: null };
let puffTex = null;
function puffTexture() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function build(scene, x, z, ry, target) {
  K.scene = scene; K.target = target; K.at = new THREE.Vector3(x, 0, z);
  fetch('st/rooms/Snowball_Pile.json').then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', ok, no);
  })).then(gl => {
    const o = gl.scene; o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(1.15); scene.add(o); K.root = o; o.updateMatrixWorld(true);
    o.traverse(m => { if (m.isMesh) { m.material.emissive = new THREE.Color(0.32, 0.34, 0.4); m.material.emissiveMap = m.material.map; } });   // it reads at night
    K.balls = o.children.filter(c => /Snowball/.test(c.name)).map(b => ({ b, pos: b.position.clone(), quat: b.quaternion.clone(), thrown: false }));
    K.left = K.balls.length;
  }).catch(e => console.warn('snowballs', e));
}
export function handleClick(ray) {
  if (!K.root || !K.root.visible) return null;
  const h = ray.intersectObject(K.root, true)[0]; if (!h || h.distance > 8) return null;
  let n = h.object; while (n && n.parent !== K.root) n = n.parent;
  const s = K.balls.find(q => q.b === n); if (!s || s.thrown) return null;
  s.thrown = true; K.left--;
  const from = s.b.getWorldPosition(new THREE.Vector3()), a = Math.random() * 6.28, r = Math.random() * 0.7;
  const to = new THREE.Vector3(K.target.x + Math.cos(a) * r, 0.95, K.target.z + Math.sin(a) * r);   // into the well
  K.scene.attach(s.b);
  K.flying.push({ s, from, to, t: 0, T: 1.2 + from.distanceTo(to) * 0.035, H: 5 + Math.random() * 2, spin: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8) });
  return K.left ? 'Splash! Into the wishing well' : 'All the snowballs are in the well · a new pile in two minutes';
}
function puff(p) {
  if (!puffTex) puffTex = puffTexture();
  const N = 40, pos = new Float32Array(N * 3), vel = []; for (let i = 0; i < N; i++) { pos.set([p.x, p.y, p.z], i * 3); vel.push(new THREE.Vector3((Math.random() - 0.5) * 2.4, Math.random() * 2.2, (Math.random() - 0.5) * 2.4)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: puffTex, size: 0.22, transparent: true, depthWrite: false, color: 0xeef4ff })); pts.frustumCulled = false; K.scene.add(pts); K.puffs.push({ pts, vel, life: 1 });
}
export function tick(dt) {
  for (let i = K.flying.length - 1; i >= 0; i--) {
    const f = K.flying[i]; f.t += dt; const k = Math.min(1, f.t / f.T);
    f.s.b.position.lerpVectors(f.from, f.to, k); f.s.b.position.y += Math.sin(k * Math.PI) * f.H;
    f.s.b.rotation.x += f.spin.x * dt; f.s.b.rotation.y += f.spin.y * dt; f.s.b.rotation.z += f.spin.z * dt;
    if (k >= 1) { f.s.b.visible = false; puff(f.to); K.flying.splice(i, 1); if (!K.left && !K.flying.length) { K.root.visible = false; K.away = 0; } }
  }
  for (let i = K.puffs.length - 1; i >= 0; i--) {
    const q = K.puffs[i], pa = q.pts.geometry.attributes.position; q.life -= dt * 1.1;
    for (let j = 0; j < q.vel.length; j++) { q.vel[j].y -= 4 * dt; pa.setXYZ(j, pa.getX(j) + q.vel[j].x * dt, Math.max(0.05, pa.getY(j) + q.vel[j].y * dt), pa.getZ(j) + q.vel[j].z * dt); }
    pa.needsUpdate = true; q.pts.material.opacity = Math.max(0, q.life);
    if (q.life <= 0) { K.scene.remove(q.pts); q.pts.geometry.dispose(); q.pts.material.dispose(); K.puffs.splice(i, 1); }
  }
  if (K.away >= 0) { K.away += dt; if (K.away > 120) {   // a new pile
    K.away = -1; for (const s of K.balls) { K.root.add(s.b); s.b.position.copy(s.pos); s.b.quaternion.copy(s.quat); s.b.visible = true; s.thrown = false; } K.left = K.balls.length; K.root.visible = true; } }
}
export function hintSpots(out, px, pz) { if (K.root && K.root.visible && Math.hypot(px - K.at.x, pz - K.at.z) < 5) out.push({ key: 'snowballs', text: 'Click a snowball to throw it into the wishing well', x: K.at.x, y: 1.0, z: K.at.z, range: 5 }); }
export const _state = () => ({ left: K.left, flying: K.flying.length, away: K.away });
