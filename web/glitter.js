// 6 Dec (evening): now and then a spruce in the garden glitters: frost sparks flicker over it for a few seconds, one tree here,
// another there. One cloud of points for all the trees; only the glittering trees' sparks are touched each frame.
import * as THREE from 'three';
let pts = null, col = null, trees = [], t = 0, acc = 0;
function starTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,250,230,.8)'); r.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 2); g.lineTo(32, 62); g.moveTo(2, 32); g.lineTo(62, 32); g.stroke();
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
// list: [x, z, h, n] (n sparks on that tree); spread: the cone's base radius as a share of the height
export function build(scene, list, spread = 0.38) {
  const pos = [], ph = []; let s = 91;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const [x, z, h, n] of list) {
    const T = { from: pos.length / 3, n, until: -1, next: 2 + rnd() * 40 }; trees.push(T);
    for (let i = 0; i < n; i++) { const f = 0.1 + rnd() * 0.82, r = h * spread * (1 - f) * (0.85 + rnd() * 0.2), a = rnd() * Math.PI * 2;
      pos.push(x + Math.cos(a) * r, h * f, z + Math.sin(a) * r); ph.push(rnd() * 6.28, 6 + rnd() * 9); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  col = new Float32Array(pos.length); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.userData.ph = ph;
  pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.22, map: starTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.frustumCulled = false; scene.add(pts);
}
export function tick(dt) {
  if (!pts) return; t += dt; acc += dt; if (acc < 1 / 30) return; acc = 0;
  const ph = pts.geometry.userData.ph; let dirty = false;
  for (const T of trees) {
    if (T.until < 0 && t > T.next) { T.start = t; T.until = t + 2.5 + Math.random() * 2; }   // its turn to glitter
    if (T.until < 0) continue;
    const left = T.until - t, env = Math.min(1, left / 0.8, (t - T.start) / 0.6);
    for (let i = T.from; i < T.from + T.n; i++) {
      const v = left > 0 ? Math.max(0, env) * Math.max(0, Math.sin(t * ph[i * 2 + 1] + ph[i * 2])) ** 10 * 2.2 : 0;
      col[i * 3] = v; col[i * 3 + 1] = v * 0.96; col[i * 3 + 2] = v * 0.86;
    }
    dirty = true;
    if (left <= 0) { T.until = -1; T.next = t + 12 + Math.random() * 40; }
  }
  if (dirty) pts.geometry.attributes.color.needsUpdate = true;
}
