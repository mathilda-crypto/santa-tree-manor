// 7 Dec: cosy Chesterfield club chairs for the Christmas salon and the library: deep-buttoned leather on the back and the
// inside of the arms, rolled arms and back at the same height, a plump seat cushion, brass nailheads and bun feet.
// chesterfield(color) returns a Group, front towards +z, standing on y = 0 (about 1.0 m wide, 0.92 deep, 0.76 high).
import * as THREE from 'three';

const texCache = new Map();
function leatherTex(hex, tufted) {   // the leather: a soft mottle, and for the buttoned parts a diamond of buttons with creases between
  const key = hex + (tufted ? 't' : 'p'); if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), col = new THREE.Color(hex);
  const css = (k, a = 1) => `rgba(${Math.round(Math.min(255, col.r * 255 * k))},${Math.round(Math.min(255, col.g * 255 * k))},${Math.round(Math.min(255, col.b * 255 * k))},${a})`;
  g.fillStyle = css(1); g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) { g.fillStyle = Math.random() < 0.5 ? css(1.25, 0.07) : css(0.7, 0.08); const r = 2 + Math.random() * 14; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, r, 0, 7); g.fill(); }   // the mottle of worn leather
  if (tufted) {
    const s = 128;   // the diamond grid of buttons
    const pts = []; for (let y = -2; y <= 10; y++) for (let x = -1; x <= 5; x++) pts.push([x * s + (Math.abs(y) % 2 ? 0 : -s / 2), y * s / 2]);
    for (const [x, y] of pts) {   // each puffed diamond: light in the middle, dark towards the buttons
      const gr = g.createRadialGradient(x + s / 2, y + s / 2, 4, x + s / 2, y + s / 2, s * 0.62); gr.addColorStop(0, css(1.35, 0.55)); gr.addColorStop(0.6, css(1.05, 0.15)); gr.addColorStop(1, css(0.45, 0.6));
      g.fillStyle = gr; g.beginPath(); g.moveTo(x + s / 2, y - s * 0.05); g.lineTo(x + s * 1.05, y + s / 2); g.lineTo(x + s / 2, y + s * 1.05); g.lineTo(x - s * 0.05, y + s / 2); g.closePath(); g.fill();
    }
    g.strokeStyle = css(0.35, 0.75); g.lineWidth = 3;   // the creases running between the buttons
    for (let k = -8; k <= 8; k++) { g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s + 512, 512); g.stroke(); g.beginPath(); g.moveTo(k * s, 512); g.lineTo(k * s + 512, 0); g.stroke(); }
    for (let y = 0; y <= 512; y += s / 2) for (let x = (y / (s / 2)) % 2 ? s / 2 : 0; x <= 512; x += s) {   // the buttons, sunk in
      g.fillStyle = css(0.3, 0.9); g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = css(1.1, 0.9); g.beginPath(); g.arc(x - 2, y - 2, 5, 0, 7); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; texCache.set(key, t); return t;
}
function rbox(w, h, d, r) {   // a box with softly rounded edges (a bevelled rounded rectangle, extruded)
  const s = new THREE.Shape(), x = -w / 2 + r, y = -h / 2 + r, W = w - 2 * r, H = h - 2 * r;
  s.moveTo(x, y - r * 0); s.lineTo(x + W, y); s.lineTo(x + W, y + H); s.lineTo(x, y + H); s.lineTo(x, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 6 });
  g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals();
  // box-like UVs from position so the leather pattern lies evenly
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const [u, v] = az >= ax && az >= ay ? [p.getX(i), p.getY(i)] : ax >= ay ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getZ(i)]; uv[i * 2] = u * 1.6; uv[i * 2 + 1] = v * 1.6; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
const mats = new Map();
function materials(hex, env) {
  const key = hex; if (mats.has(key)) return mats.get(key);
  const base = { roughness: 0.42, metalness: 0.0, envMap: env || null, envMapIntensity: 0.55 };
  const m = { tuft: new THREE.MeshStandardMaterial({ ...base, map: leatherTex(hex, true) }), plain: new THREE.MeshStandardMaterial({ ...base, map: leatherTex(hex, false) }),
    wood: new THREE.MeshStandardMaterial({ color: 0x3a2414, roughness: 0.5 }), brass: new THREE.MeshStandardMaterial({ color: 0xc9a25a, roughness: 0.3, metalness: 0.9, envMap: env || null }) };
  for (const k of ['tuft', 'plain']) { m[k].emissive = new THREE.Color(hex).multiplyScalar(0.45); m[k].emissiveMap = m[k].map; }   // keeps the leather rich in the warm room light
  mats.set(key, m); return m;
}
export function chesterfield(hex = 0x5a1612, env = null) {
  const G = new THREE.Group(), M = materials(hex, env), W = 1.0, D = 0.92, TOP = 0.76, SEAT = 0.44, AW = 0.19;
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = false; G.add(m); return m; };
  add(rbox(W, 0.3, D, 0.04), M.plain, 0, 0.27, 0);   // the base, upholstered to the floor-line
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.SphereGeometry(0.055, 16, 10), M.wood, sx * (W / 2 - 0.08), 0.07, sz * (D / 2 - 0.08)).scale.set(1, 0.95, 1);   // bun feet
  add(rbox(W - 2 * AW + 0.02, 0.15, D - 0.24, 0.06), M.plain, 0, SEAT, 0.08);   // the plump seat cushion
  const back = add(rbox(W, TOP - 0.4, 0.22, 0.05), M.tuft, 0, 0.4 + (TOP - 0.4) / 2, -D / 2 + 0.11);   // the buttoned back
  for (const sx of [-1, 1]) add(rbox(AW, TOP - 0.4, D, 0.05), M.tuft, sx * (W / 2 - AW / 2), 0.4 + (TOP - 0.4) / 2, 0);   // the buttoned arms
  // the rolled tops: arms and back roll outwards at the same height
  for (const sx of [-1, 1]) { const r = add(new THREE.CylinderGeometry(0.085, 0.085, D, 24), M.plain, sx * (W / 2 - AW / 2 + 0.02 * sx), TOP, 0); r.rotation.x = Math.PI / 2;
    const scroll = add(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 28), M.tuft, sx * (W / 2 - AW / 2 + 0.02 * sx), TOP - 0.05, D / 2 + 0.005); scroll.rotation.x = Math.PI / 2; scroll.scale.set(1, 1, 1.6);   // the pleated scroll at the front of the arm
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; add(new THREE.SphereGeometry(0.009, 8, 6), M.brass, sx * (W / 2 - AW / 2 + 0.02 * sx) + Math.cos(a) * 0.098, TOP - 0.05 + Math.sin(a) * 0.098 * 1.6 * 0.6, D / 2 + 0.02); } }   // nailheads round the scrolls
  const br = add(new THREE.CylinderGeometry(0.09, 0.09, W + 0.02, 24), M.plain, 0, TOP + 0.01, -D / 2 + 0.11); br.rotation.z = Math.PI / 2;
  for (let k = 0; k < 22; k++) add(new THREE.SphereGeometry(0.009, 8, 6), M.brass, -W / 2 + 0.04 + k * (W - 0.08) / 21, 0.165, D / 2 + 0.002);   // a row of nailheads along the front of the base
  void back; return G;
}
