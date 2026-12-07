// 7 Dec (evening): the taps on the X-In room's vanity. Click a tap and soft white clouds with "life" written on them in black
// come out of it, drift down into the basin under it and on down into the drain. Click the tap again and it stops.
// The two taps are one mesh in the Blender set (XIn_Set.json: Vanity > Tap); they are told apart by their side.
import * as THREE from 'three';

let tapMesh = null, scene = null, taps = [], tex = null, hits = [];   // taps: { tip: Vector3, base: y of the basin, on, acc, puffs: [] }
function cloudTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(150,160,180,.45)'; g.shadowBlur = 10;
  for (const [x, y, r] of [[70, 92, 40], [112, 66, 50], [160, 72, 44], [196, 96, 36], [128, 104, 46], [86, 112, 32], [172, 114, 30]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.shadowBlur = 0; g.fillStyle = '#111111'; g.font = 'italic 700 58px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('life', 132, 92);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// find the two taps: split the tap's points by side, the spout tip is the point that reaches furthest into the room
export function setup(vanity, sc) {
  scene = sc; vanity.updateMatrixWorld(true);
  vanity.traverse(o => { if (o.isMesh && !tapMesh && /^Tap/.test(o.name)) tapMesh = o; });
  if (!tapMesh) return;
  const pos = tapMesh.geometry.attributes.position, v = new THREE.Vector3(), box = new THREE.Box3().setFromObject(tapMesh), mid = (box.min.x + box.max.x) / 2;
  const tips = [null, null], low = [Infinity, Infinity];
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(tapMesh.matrixWorld); const s = v.x < mid ? 0 : 1;
    if (!tips[s] || v.z > tips[s].z + 1e-4 || (Math.abs(v.z - tips[s].z) < 1e-4 && v.y < tips[s].y)) tips[s] = v.clone();
    low[s] = Math.min(low[s], v.y);
  }
  tex = cloudTex();
  taps = tips.filter(Boolean).map((tip, i) => ({ tip, base: low[i] - 0.03, on: false, acc: 0, puffs: [] }));   // the basin lies a little below the foot of the tap
  /* the taps are thin: a larger invisible box round each one takes the click */
  const hm = new THREE.MeshBasicMaterial({ visible: false });
  hits = taps.map(tp => { const hgt = tp.tip.y - tp.base + 0.12, b = new THREE.Mesh(new THREE.BoxGeometry(0.22, hgt, 0.3), hm);
    b.position.set(tp.tip.x, tp.base + hgt / 2, tp.tip.z - 0.08); b.userData.tap = tp; scene.add(b); return b; });
}
export function handleClick(ray) {
  if (!tapMesh) return null;
  const h = ray.intersectObjects(hits, false)[0]; if (!h || h.distance > 5) return null;
  const tp = h.object.userData.tap;
  tp.on = !tp.on; tp.acc = 0.5;
  return tp.on ? 'The tap is on · clouds of life' : 'The tap is off';
}
const DUR = 3.2;   // seconds from the spout down into the drain
export function tick(dt, visible) {
  for (const tp of taps) {
    if (tp.on && visible) { tp.acc += dt; while (tp.acc > 0.55) { tp.acc -= 0.55; spawn(tp); } }
    for (let i = tp.puffs.length - 1; i >= 0; i--) {
      const p = tp.puffs[i]; p.t += dt; const k = p.t / DUR;
      if (k >= 1) { scene.remove(p.sp); p.sp.material.dispose(); tp.puffs.splice(i, 1); continue; }
      /* out of the spout, a little forward, then down into the basin and the drain, turning slowly */
      const fall = k < 0.7 ? (k / 0.7) ** 1.4 : 1 + (k - 0.7) / 0.3 * 0.25;
      p.sp.position.set(tp.tip.x + p.dx * Math.sin(k * 2.4) * 0.07, tp.tip.y - (tp.tip.y - tp.base) * fall, tp.tip.z + 0.02 + p.dz * k * 0.05);
      const grow = k < 0.15 ? k / 0.15 : k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;   // it swells as it comes out and sinks away into the drain
      const sz = 0.04 + 0.15 * grow * p.s; p.sp.scale.set(sz * 1.6, sz, 1);
      p.sp.material.rotation = p.r + k * p.spin; p.sp.material.opacity = Math.min(1, k * 8) * (k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25);
      p.sp.visible = visible;
    }
  }
}
function spawn(tp) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false, opacity: 0 }));
  sp.renderOrder = 3; sp.position.copy(tp.tip); scene.add(sp);
  tp.puffs.push({ sp, t: 0, dx: Math.random() * 2 - 1, dz: Math.random(), s: 0.85 + Math.random() * 0.3, r: (Math.random() - 0.5) * 0.3, spin: (Math.random() - 0.5) * 0.6 });
}
export const state = () => taps.map(t => ({ on: t.on, puffs: t.puffs.length, tip: t.tip.toArray().map(v => +v.toFixed(3)), base: +t.base.toFixed(3) }));
