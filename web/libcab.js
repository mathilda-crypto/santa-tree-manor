// The library bookcase's cupboards (7 Dec): click one of the six doors under the shelves and it swings open on a heap of
// old mobile phones, some tumbling out onto the floor, and "Easier than reading?" floats up in that cupboard's own colour.
// Click again and it closes. The doors are drawn over the Blender bookcase (Salon_Set: Bookcase), which stays as it is.
import * as THREE from 'three';

const N = 6, W = 0.65, X0 = -1.95, Y0 = 0.2, Y1 = 0.78, ZF = 0.472;   // in the bookcase's own frame: six doors, 0.65 wide, its front at z 0.47
const COLORS = ['#ff4fa3', '#36c5f0', '#ffd23f', '#6fdc8c', '#b07cff', '#ff7a3d'];
const PHONE_COLS = [0x2b2d31, 0x4a5360, 0x8d949c, 0xc8ccd0, 0x1f3f8a, 0x9a1f2a, 0x3d6b3a, 0x6b4a8a, 0xd8d2c4, 0x111214];
const cabs = [], hits = [];
let phoneMat = null, phoneGeo = null;
const rnd = Math.random;
function phoneTex() {   // an old keypad phone: grey face, a small green screen, rows of buttons
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
  const b = g.createLinearGradient(0, 0, 64, 0); b.addColorStop(0, '#9a9a9a'); b.addColorStop(0.5, '#ffffff'); b.addColorStop(1, '#a8a8a8'); g.fillStyle = b; g.fillRect(0, 0, 64, 128);
  g.fillStyle = '#20241c'; g.fillRect(9, 12, 46, 40); g.fillStyle = '#9fbf6a'; g.fillRect(12, 15, 40, 34);
  g.fillStyle = '#4c5a34'; g.fillRect(16, 20, 20, 3); g.fillRect(16, 27, 30, 3); g.fillRect(16, 34, 12, 3);
  g.fillStyle = '#3a3a3a'; for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(17 + k * 15, 64 + r * 12, 5.5, 4, 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function wordTex(col) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 220; const g = c.getContext('2d');
  g.font = '900 italic 104px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 16; g.strokeStyle = 'rgba(20,10,30,.85)'; g.strokeText('Easier than reading?', 512, 112);
  const gr = g.createLinearGradient(0, 40, 0, 180); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, col); gr.addColorStop(1, col);
  g.fillStyle = gr; g.fillText('Easier than reading?', 512, 112);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function build(o, M) {
  phoneMat = new THREE.MeshLambertMaterial({ map: phoneTex(), emissive: 0x222222 }); phoneGeo = new THREE.BoxGeometry(0.052, 0.112, 0.02);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hole = new THREE.MeshBasicMaterial({ color: 0x170d07 });
  for (let i = 0; i < N; i++) {
    const x0 = X0 + i * W + 0.012, x1 = x0 + W - 0.024, left = i % 2 === 0, hx = left ? x0 : x1, w = x1 - x0, h = Y1 - Y0;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), hitMat); hit.position.set((x0 + x1) / 2, (Y0 + Y1) / 2, ZF + 0.02); hit.userData.cab = i; o.add(hit); hits.push(hit);
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(w, h), hole); inner.position.set((x0 + x1) / 2, (Y0 + Y1) / 2, ZF + 0.004); inner.visible = false; o.add(inner);   // the dark inside
    const piv = new THREE.Group(); piv.position.set(hx, Y0, ZF + 0.006); piv.visible = false; o.add(piv);   // the door, hinged at its outer edge
    const sx = left ? 1 : -1, leaf = new THREE.Group(); piv.add(leaf);
    const bx = (m, ww, hh, d, cx, cy, cz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, d), m); b.position.set(cx, cy, cz); leaf.add(b); };
    bx(M.walnutD, w, h, 0.022, sx * w / 2, h / 2, 0.011);                               // the frame
    bx(M.walnut, w - 0.1, h - 0.1, 0.012, sx * w / 2, h / 2, 0.028);                    // the panel
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), M.brass); kn.position.set(sx * (w - 0.06), h * 0.72, 0.04); leaf.add(kn);
    // the heap of phones inside, and a few that tumble out
    const n = 70, inst = new THREE.InstancedMesh(phoneGeo, phoneMat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    const fall = [];
    for (let k = 0; k < n; k++) {
      const out = k >= n - 14, px = (x0 + x1) / 2 + (rnd() - 0.5) * (out ? w * 1.6 : w * 0.85), layer = Math.floor(k / 9);
      const p = out ? new THREE.Vector3(px, 0.02 + rnd() * 0.02, ZF + 0.12 + rnd() * 0.5) : new THREE.Vector3(px, Y0 + 0.04 + layer * 0.055 + rnd() * 0.04, ZF + 0.012 + rnd() * 0.07);
      e.set(out ? -Math.PI / 2 + (rnd() - 0.5) * 0.4 : (rnd() - 0.5) * 1.4, rnd() * 6.28, (rnd() - 0.5) * 2.4); q.setFromEuler(e);
      m4.compose(p, q, new THREE.Vector3(1, 1, 1)); inst.setMatrixAt(k, m4); inst.setColorAt(k, col.setHex(PHONE_COLS[(rnd() * PHONE_COLS.length) | 0]));
      if (out) fall.push({ k, p, q, y0: Y0 + 0.1 + rnd() * 0.3, d: rnd() * 0.5 });
    }
    inst.instanceColor.needsUpdate = true; inst.visible = false; inst.frustumCulled = false; o.add(inst);
    const word = new THREE.Sprite(new THREE.SpriteMaterial({ map: wordTex(COLORS[i]), transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 }));
    word.renderOrder = 40; word.scale.set(1.1, 0.236, 1); word.position.set((x0 + x1) / 2, Y1 + 0.35, ZF + 0.5); word.visible = false; o.add(word);
    cabs.push({ piv, inner, inst, word, fall, sx, open: 0, target: 0, t: 0 });
  }
}
export function handleClick(ray) {
  const h = ray.intersectObjects(hits, false)[0]; if (!h || h.distance > 6) return null;
  const c = cabs[h.object.userData.cab]; c.target = c.target ? 0 : 1; c.t = 0;
  if (c.target) { c.piv.visible = c.inner.visible = c.inst.visible = c.word.visible = true; return 'Easier than reading?'; }
  return 'The cupboard closes';
}
const m4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), pv = new THREE.Vector3();
export function tick(dt) {
  for (const c of cabs) {
    if (!c.piv.visible) continue; c.t += dt;
    c.open += ((c.target ? 1 : 0) - c.open) * Math.min(1, dt * 5);
    c.piv.rotation.y = -c.sx * 1.9 * c.open;
    if (c.target) {   // the phones that spill out drop to the floor; the words rise and shimmer
      for (const f of c.fall) { const k = Math.min(1, Math.max(0, (c.t - 0.25 - f.d) / 0.45)); pv.copy(f.p); pv.y = f.y0 + (f.p.y - f.y0) * k * k; pv.z = 0.47 + (f.p.z - 0.47) * Math.min(1, k * 1.3); m4.compose(pv, f.q, one); c.inst.setMatrixAt(f.k, m4); }
      c.inst.instanceMatrix.needsUpdate = true;
      const w = Math.min(1, Math.max(0, (c.t - 0.5) * 2)); c.word.material.opacity = w; c.word.position.y = Y1 + 0.3 + w * 0.15 + Math.sin(c.t * 2.2) * 0.02;
      const s = 1 + 0.04 * Math.sin(c.t * 4); c.word.scale.set(1.1 * s, 0.236 * s, 1);
    } else {
      c.word.material.opacity = Math.max(0, c.word.material.opacity - dt * 4);
      if (c.open < 0.02) { c.piv.visible = c.inner.visible = c.inst.visible = c.word.visible = false; c.open = 0; }
    }
  }
}
export const _state = () => cabs.map(c => +c.open.toFixed(2));
