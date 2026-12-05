// The Christmas salon and the library (5 Dec), after Mathilda's mock-up and her two pictures: the east ground-floor rooms,
// to the right as you come into the hall, opposite the kitchen. In front, the salon: a marble fireplace with a fire, a
// gilded winter painting and a garland with candles on the mantel, a decorated Christmas tree with presents, two linen
// sofas facing each other over a walnut coffee table, two red armchairs, a big cream rug, and paper stars glowing in the
// windows. Through the wide opening, the library: a tall walnut bookcase full of books, a linen sofa under the windows,
// a red and a green armchair, a coffee table with candles, lamps, amaryllis on the sills, and more paper stars.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import { obstacles } from './siderooms.js';

let fire = [], fireLight = null, glowMat = null;
export const floorMats = {};
function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
let rs = 21; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const herringbone = () => tex(512, 512, (g, w, h) => {   // chevron parquet: columns of slanted oak planks, each column mirrored
  g.fillStyle = '#6e4a2c'; g.fillRect(0, 0, w, h);
  const cw = 128, ph = 24, sl = 0.55;
  for (let c = 0; c < w / cw; c++) { const sg = c % 2 ? 1 : -1, x0 = c * cw;
    for (let y = -cw; y < h + cw; y += ph) {
      const b = 188 + Math.floor(rnd() * 34), yl = y, yr = y + sg * cw * sl;
      g.fillStyle = `rgb(${b},${b - 40},${b - 88})`; g.beginPath(); g.moveTo(x0, yl); g.lineTo(x0 + cw, yr); g.lineTo(x0 + cw, yr + ph - 1.5); g.lineTo(x0, yl + ph - 1.5); g.closePath(); g.fill();
      for (let i = 0; i < 3; i++) { g.strokeStyle = `rgba(120,80,45,${0.08 + rnd() * 0.1})`; g.beginPath(); const o = 3 + rnd() * (ph - 6); g.moveTo(x0, yl + o); g.lineTo(x0 + cw, yr + o); g.stroke(); } } }
}, 1, 1);
const knit = (base) => tex(128, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) { g.fillStyle = (x + y) % 12 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.08)'; g.beginPath(); g.arc(x + 3, y + 3, 2.4, 0, 7); g.fill(); } }, 8, 6);
const weaveLinen = (base) => tex(128, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(90,70,50,.12)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1); } }, 3, 3);
const booksTex = () => tex(512, 256, (g, w, h) => {
  g.fillStyle = '#3a2414'; g.fillRect(0, 0, w, h);
  let x = 0; const cols = ['#7b2e2a', '#2f4a3a', '#a2754a', '#5c3b2a', '#c9b38a', '#384a63', '#6a2734', '#8a7a52', '#3f3a35'];
  while (x < w) { const bw = 9 + rnd() * 14, bh = h * (0.72 + rnd() * 0.26), c = cols[Math.floor(rnd() * cols.length)];
    g.fillStyle = c; g.fillRect(x, h - bh, bw - 1, bh); g.fillStyle = 'rgba(230,190,110,.7)'; g.fillRect(x + 2, h - bh + 10, bw - 5, 2); g.fillRect(x + 2, h - bh + 16 + rnd() * 30, bw - 5, 2);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + bw - 3, h - bh, 2, bh); x += bw; }
});
const starTex = () => tex(256, 256, (g, w, h) => {
  const cx = w / 2, cy = h / 2; g.translate(cx, cy);
  const gr = g.createRadialGradient(0, 0, 4, 0, 0, w / 2); gr.addColorStop(0, '#fff8e2'); gr.addColorStop(0.5, '#ffe7b0'); gr.addColorStop(1, '#f2c77c');
  g.fillStyle = gr; g.beginPath();
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? w * 0.17 : w * 0.48; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fill(); g.strokeStyle = 'rgba(200,150,80,.5)'; g.lineWidth = 2; g.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2; g.strokeStyle = 'rgba(210,160,90,.35)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w * 0.48, Math.sin(a) * w * 0.48); g.stroke(); }
});

export function build({ scene, env }) {
  const g = new THREE.Group(); g.name = 'Salon_Library'; scene.add(g);
  const L = (color, emissive, extra = {}) => new THREE.MeshLambertMaterial({ color, emissive, ...extra });
  const St = o => new THREE.MeshStandardMaterial({ envMap: env, ...o });
  const M = {
    floor: L(0xf2ece4, 0x3a2a1a, { map: herringbone() }),
    linen: L(0xe8e0d0, 0x857d6e, { map: weaveLinen('#ebe3d4') }), linenD: L(0xd9cfbe, 0x7a7262, { map: weaveLinen('#ddd3c2') }),
    red: L(0x8a2a30, 0x3a0c10, { map: weaveLinen('#a0353c') }), green: L(0x6a7350, 0x2a3020, { map: weaveLinen('#76805a') }),
    walnut: L(0x7a4a2a, 0x2e180a), walnutD: L(0x5a361c, 0x221208),
    rug: L(0xe4dccb, 0x7c7464, { map: knit('#e6dfcf') }), rug2: L(0xd6cbb6, 0x726a5a, { map: knit('#d8cdb8') }),
    marble: St({ color: 0xece6dc, roughness: 0.3, envMapIntensity: 0.6, emissive: 0x4a4640 }),
    brass: St({ color: 0xc9a25a, metalness: 1, roughness: 0.3, envMapIntensity: 1.2, emissive: 0x2a1a05 }),
    gold: St({ color: 0xd4a548, metalness: 1, roughness: 0.25, envMapIntensity: 1.3, emissive: 0x3a2405 }),
    black: L(0x1a1715, 0x080706), soot: new THREE.MeshBasicMaterial({ color: 0x120c08 }),
    green2: L(0x2c4a30, 0x0e1a10), berry: L(0x9a1020, 0x3a0408), white: L(0xf4f1ea, 0xa09c94),
    candle: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.3, 0.5) }), glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.15, 0.6) }),
    shade: L(0xf3e6cc, 0xc9a870), pot: L(0xb9ab96, 0x5a5040), books: L(0xffffff, 0x3a2a1a, { map: booksTex() }),
    star: new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, alphaTest: 0.1, side: THREE.DoubleSide, color: new THREE.Color(1.35, 1.2, 1.0) }),
    glass: new THREE.MeshStandardMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.35, roughness: 0.1, envMap: env, depthWrite: false }),
    plaid: L(0xffffff, 0x50403a, { map: tex(64, 64, (c, w, h) => { c.fillStyle = '#a8323a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(30,60,40,.55)'; for (let i = 0; i < w; i += 16) { c.fillRect(i, 0, 5, h); c.fillRect(0, i, w, 5); } c.fillStyle = 'rgba(240,220,180,.45)'; for (let i = 8; i < w; i += 16) { c.fillRect(i, 0, 1.5, h); c.fillRect(0, i, w, 1.5); } }, 2, 3) })
  };
  glowMat = M.candle;
  const box = (m, w, h, d, x, y, z, ry = 0, parent = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; parent.add(o); return o; };
  const cyl = (m, r0, r1, h, x, y, z, seg = 24, parent = g) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); parent.add(o); return o; };
  const ob = (x0, x1, z0, z1) => obstacles.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), level: 0 });
  const grp = (x, z, ry) => { const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o; };
  // the herringbone parquet over both rooms
  floorMats.salon = M.floor; floorMats.library = M.floor.clone();
  for (const [z0, z1] of [[-2.0, 5.8], [-11.4, -2.2], [-2.2, -2.0]]) { const fl = new THREE.Mesh(new THREE.PlaneGeometry(9.0, z1 - z0), z0 < -3 ? floorMats.library : floorMats.salon); fl.rotation.x = -Math.PI / 2; fl.position.set(14, 0.004, (z0 + z1) / 2); fl.material.map.repeat.set(9 / 1.6, 1); g.add(fl);
    const u = fl.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 9 / 2.2, u.getY(i) * (z1 - z0) / 2.2); }
  M.floor.map.repeat.set(1, 1);

  // ---- furniture builders (local: front of the piece towards +z)
  const sofa = (x, z, ry, w, mat = M.linen, pillows = []) => {
    const o = grp(x, z, ry), d = 0.95;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(M.walnut, 0.025, 0.018, 0.12, sx * (w / 2 - 0.1), 0.06, sz * (d / 2 - 0.1), 10, o); }
    box(mat, w, 0.3, d, 0, 0.27, 0, 0, o);                                       // base
    box(mat, w, 0.55, 0.22, 0, 0.62, -d / 2 + 0.11, 0, o);                       // back
    for (const sx of [-1, 1]) box(mat, 0.2, 0.32, d, sx * (w / 2 - 0.1), 0.56, 0, 0, o);   // arms
    const n = w > 1.8 ? 3 : 1, cw = (w - 0.42) / n;
    for (let i = 0; i < n; i++) { const cx = -w / 2 + 0.21 + cw * (i + 0.5);
      const seat = box(M.linenD, cw - 0.03, 0.14, d - 0.3, cx, 0.49, 0.08, 0, o); seat.material = mat;
      const back = box(mat, cw - 0.05, 0.42, 0.18, cx, 0.76, -d / 2 + 0.3, 0, o); back.rotation.x = -0.12; }
    pillows.forEach(([px, m], k) => { const p = box(m, 0.42, 0.38, 0.12, px, 0.75, -d / 2 + 0.42, 0, o); p.rotation.set(-0.25, (k % 2 ? 0.15 : -0.15), (k % 2 ? 0.08 : -0.08)); });
    return o;
  };
  const armchair = (x, z, ry, mat) => {
    const o = grp(x, z, ry);
    for (const sx of [-1, 1]) {   // the walnut frame: legs and arm rests
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.42, 8), M.walnut); fl.position.set(sx * 0.33, 0.2, 0.26); fl.rotation.x = 0.18; o.add(fl);
      const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.45, 8), M.walnut); bl.position.set(sx * 0.33, 0.21, -0.28); bl.rotation.x = -0.3; o.add(bl);
      box(M.walnut, 0.06, 0.04, 0.7, sx * 0.35, 0.6, 0.02, 0, o);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8), M.walnut); st.position.set(sx * 0.35, 0.5, 0.3); o.add(st);
    }
    box(mat, 0.6, 0.13, 0.6, 0, 0.42, 0.02, 0, o);
    const back = box(mat, 0.58, 0.62, 0.12, 0, 0.78, -0.27, 0, o); back.rotation.x = -0.22;
    return o;
  };
  const coffeeTable = (x, z, w, d) => {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.045, 40), M.walnut); top.scale.set(w, 1, d); top.position.set(x, 0.44, z); g.add(top);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.012, 0.42, 8), M.walnut); l.position.set(x + sx * w * 0.36, 0.21, z + sz * d * 0.3); l.rotation.set(-sz * 0.12, 0, sx * 0.12); g.add(l); }
    ob(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
  };
  const candle = (x, y, z, h = 0.22, brass = true) => { if (brass) { cyl(M.brass, 0.035, 0.045, 0.02, x, y + 0.01, z, 14); cyl(M.brass, 0.012, 0.012, 0.12, x, y + 0.08, z, 8); cyl(M.brass, 0.025, 0.02, 0.02, x, y + 0.15, z, 12); y += 0.16; }
    cyl(M.white, 0.012, 0.012, h, x, y + h / 2, z, 10); const f = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), M.candle); f.scale.y = 1.8; f.position.set(x, y + h + 0.02, z); g.add(f); };
  const votive = (x, y, z) => { cyl(M.glass, 0.04, 0.04, 0.08, x, y + 0.04, z, 14); cyl(M.candle, 0.018, 0.018, 0.02, x, y + 0.03, z, 10); };
  const amaryllis = (x, y, z, red) => {
    cyl(M.pot, 0.09, 0.07, 0.15, x, y + 0.075, z, 16);
    for (let i = 0; i < 3; i++) { const a = i * 2.1; const st = cyl(M.green2, 0.008, 0.01, 0.42, x + Math.cos(a) * 0.02, y + 0.36, z + Math.sin(a) * 0.02, 6);
      for (let k = 0; k < 4; k++) { const b = k * Math.PI / 2 + a; const p = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 6), red ? M.berry : M.white); p.position.set(x + Math.cos(a) * 0.05 + Math.cos(b) * 0.04, y + 0.58 + (i % 2) * 0.05, z + Math.sin(a) * 0.05 + Math.sin(b) * 0.04); p.rotation.set(Math.sin(b) * 1.1, 0, -Math.cos(b) * 1.1); g.add(p); } }
  };
  const tableLamp = (x, y, z) => { cyl(M.brass, 0.08, 0.1, 0.03, x, y + 0.015, z, 16); const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), M.brass); b.scale.y = 1.3; b.position.set(x, y + 0.14, z); g.add(b); cyl(M.brass, 0.01, 0.01, 0.2, x, y + 0.32, z, 6);
    cyl(M.shade, 0.12, 0.2, 0.22, x, y + 0.5, z, 24).material = M.shade; const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M.glow); bulb.position.set(x, y + 0.45, z); g.add(bulb); };
  const sideTable = (x, z) => { cyl(M.walnut, 0.26, 0.26, 0.035, x, 0.6, z, 28); for (let k = 0; k < 3; k++) { const a = k * 2.094; const l = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.6, 8), M.walnut); l.position.set(x + Math.cos(a) * 0.16, 0.3, z + Math.sin(a) * 0.16); g.add(l); } ob(x - 0.3, x + 0.3, z - 0.3, z + 0.3); };
  const rug = (m, x, z, w, d) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); r.rotation.x = -Math.PI / 2; r.position.set(x, 0.009, z); g.add(r); };
  // paper stars in every window of both rooms
  const star = (x, y, z, ry, s = 0.62) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(s, s), M.star); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); cyl(M.white, 0.003, 0.003, 3.45 - y - s / 2, x, (3.45 + y + s / 2) / 2, z, 4); };
  for (const dx of [-2.7, 0, 2.7]) { star(14 + dx, 2.35, 5.8 - 0.35, 0); star(14 + dx, 2.35, -11.4 + 0.35, 0); }
  for (const dz of [-1.95, 1.95]) star(18.5 - 0.35, 2.35, -6.8 + dz, Math.PI / 2);

  // ================================================================ the Christmas salon (front room, x 9.5..18.5, z -2.0..5.8)
  rug(M.rug, 15.2, 1.9, 5.2, 4.2);
  // the marble fireplace on the outer wall, between its two windows
  { const fx = 18.5, fz = 1.9, o = grp(fx, fz, -Math.PI / 2);   // local +z faces into the room
    box(M.marble, 1.95, 0.06, 0.75, 0, 0.03, 0.37, 0, o);                                  // hearth
    for (const sx of [-1, 1]) { box(M.marble, 0.34, 1.12, 0.32, sx * 0.78, 0.62, 0.18, 0, o); box(M.marble, 0.2, 1.0, 0.04, sx * 0.78, 0.6, 0.35, 0, o); }   // jambs with pilasters
    box(M.marble, 1.9, 0.3, 0.32, 0, 1.31, 0.18, 0, o); box(M.marble, 2.1, 0.07, 0.45, 0, 1.49, 0.22, 0, o);   // frieze and mantel shelf
    box(M.soot, 1.22, 1.05, 0.02, 0, 0.6, 0.03, 0, o);                                    // the dark firebox
    for (let i = 0; i < 4; i++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), L(0x6a4a30, 0x2a1a0a)); lg.rotation.z = Math.PI / 2; lg.rotation.y = (i - 1.5) * 0.25; lg.position.set((i - 1.5) * 0.12, 0.13 + (i % 2) * 0.06, 0.2); o.add(lg); }
    for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.4, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 0.32 + i * 0.04, 0.03), transparent: true, opacity: 0.9 })); f.position.set(-0.3 + i * 0.12, 0.35, 0.22); o.add(f); fire.push(f); }
    const ember = box(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 0.3, 0.03) }), 0.8, 0.04, 0.25, 0, 0.1, 0.2, 0, o);
    for (let i = -4; i <= 4; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.32, 6), M.black); b.position.set(i * 0.12, 0.22, 0.48); o.add(b); }   // fire guard
    box(M.black, 1.05, 0.02, 0.02, 0, 0.38, 0.48, 0, o);
    // the gilded winter painting over the mantel, a garland with berries and two pairs of candlesticks
    const img = new THREE.TextureLoader().load('st/hall/paint/birch-bare.webp', t => { t.colorSpace = THREE.SRGBColorSpace; });
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.85), new THREE.MeshLambertMaterial({ map: img, emissive: 0x2a2620 })); pm.position.set(0, 2.2, 0.08); o.add(pm);
    for (const [w, h, x, y] of [[1.35, 0.1, 0, 2.67], [1.35, 0.1, 0, 1.73], [0.1, 1.04, -0.62, 2.2], [0.1, 1.04, 0.62, 2.2]]) box(M.gold, w, h, 0.07, x, y, 0.08, 0, o);
    for (let i = 0; i < 26; i++) { const t = i / 25, x = -1.0 + 2.0 * t, droop = Math.abs(x) > 0.85 ? (Math.abs(x) - 0.85) * 3 : 0;
      const n = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 6), M.green2); n.position.set(x, 1.56 - droop, 0.36); n.rotation.set(1.2 + rnd() * 0.6, rnd() * 3, 0); o.add(n);
      if (i % 3 === 0) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), M.berry); b.position.set(x, 1.6 - droop, 0.42); o.add(b); } }
    for (const x of [-0.95, -0.82, 0.82, 0.95]) { const p = new THREE.Vector3(x, 1.525, 0.28).applyMatrix4(o.matrixWorld.compose(o.position, o.quaternion, o.scale)); candle(p.x, p.y, p.z, 0.2); }
    fireLight = new THREE.PointLight(0xff8a3a, 3.2, 6, 1.8); fireLight.position.set(fx - 0.9, 0.8, fz); g.add(fireLight);
    ob(fx - 0.85, fx, fz - 1.05, fz + 1.05);
  }
  // two linen sofas facing each other over the coffee table, two red armchairs facing the fire
  sofa(15.3, 3.65, Math.PI, 2.5, M.linen, [[-0.8, M.red], [0.8, M.green]]); ob(14.0, 16.6, 3.15, 4.15);
  sofa(15.3, 0.15, 0, 2.5, M.linen, [[-0.8, M.plaid], [0.8, M.red]]); ob(14.0, 16.6, -0.35, 0.65);
  coffeeTable(15.3, 1.9, 1.7, 0.95);
  armchair(12.9, 2.75, Math.PI / 2 + 0.25, M.red); ob(12.5, 13.3, 2.35, 3.15);
  armchair(12.9, 1.05, Math.PI / 2 - 0.25, M.red); ob(12.5, 13.3, 0.65, 1.45);
  { const th = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.6, 0.03), M.plaid); th.position.set(12.62, 0.72, 2.85); th.rotation.set(0, Math.PI / 2 + 0.25, -0.2); g.add(th); }
  // on the coffee table: a bowl of nuts, a vase of red amaryllis, candles, books
  cyl(M.walnutD, 0.16, 0.1, 0.07, 15.0, 0.5, 1.8, 20); for (let i = 0; i < 9; i++) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), L(0x8a5a30, 0x3a2410)); n.position.set(15.0 + Math.cos(i) * 0.07, 0.54, 1.8 + Math.sin(i) * 0.07); g.add(n); }
  amaryllis(15.6, 0.465, 2.0, true); candle(15.85, 0.465, 1.75); candle(15.95, 0.465, 1.85); votive(15.4, 0.465, 1.6);
  box(M.red, 0.26, 0.04, 0.2, 14.75, 0.485, 2.15); box(M.linen, 0.24, 0.04, 0.18, 14.75, 0.525, 2.15);
  // the Christmas tree in the corner by the windows, with baubles, lights, a star and presents
  { const tx = 17.2, tz = 4.6, th = 2.75;
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    fetch('st/garden/Spruce_Hero.json').then(r => r.json()).then(j => { const bin = atob(j.glb), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      loader.parse(u8.buffer, '', gl => { const t = gl.scene; t.traverse(o => { if (!o.isMesh) return; const m = o.material, n = m.name || '';
        if (m.map) { m.alphaTest = 0.5; m.transparent = false; m.side = THREE.DoubleSide; }
        if (n.startsWith('Snow')) o.visible = false;   // no snow indoors
        if (n.startsWith('Spruce_Needles')) m.emissive = new THREE.Color(0x0a1a0c); });
        t.position.set(tx, 0.32, tz); t.scale.set(th * 0.85, th, th * 0.85); g.add(t); }); });
    cyl(M.walnut, 0.22, 0.26, 0.32, tx, 0.16, tz, 20);   // a wooden tub
    const balls = [M.berry, M.gold, L(0xd8c49a, 0x6a5a3a)];
    for (let i = 0; i < 70; i++) { const t = i / 70, r = (0.43 * (1 - t) ** 0.92 + 0.03) * th * 0.85 * 0.92, a = i * 2.39, y = 0.32 + th * (0.12 + 0.78 * t);
      if (i % 2) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), balls[i % 3]); b.position.set(tx + Math.cos(a) * r, y - 0.05, tz + Math.sin(a) * r); g.add(b); }
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), M.candle); l.position.set(tx + Math.cos(a + 1) * r * 1.02, y, tz + Math.sin(a + 1) * r * 1.02); g.add(l); }
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), M.star); st.position.set(tx, 0.32 + th + 0.12, tz); st.rotation.y = -Math.PI / 4; g.add(st);
    for (const [dx, dz, w, h, m] of [[-0.6, -0.2, 0.36, 0.26, M.red], [-0.3, -0.65, 0.3, 0.22, M.linen], [0.2, -0.7, 0.4, 0.3, M.green], [-0.75, 0.3, 0.28, 0.36, M.linen]]) {
      box(m, w, h, w, tx + dx, h / 2, tz + dz, 0.3); box(M.gold, 0.05, h + 0.005, w + 0.005, tx + dx, h / 2, tz + dz, 0.3); }
    ob(tx - 1.0, tx + 1.0, tz - 1.0, tz + 1.0);
  }
  // amaryllis and votives on the window sills, a table lamp on a side table by the window
  for (const dx of [-2.7, 2.7]) { amaryllis(14 + dx, 0.8, 5.8 - 0.12, dx > 0); votive(14 + dx - 0.35, 0.8, 5.8 - 0.12); votive(14 + dx + 0.35, 0.8, 5.8 - 0.12); }
  sideTable(17.6, 0.15); tableLamp(17.6, 0.62, 0.15);

  // ================================================================ the library (back room, z -11.4..-2.2)
  rug(M.rug2, 14, -7.9, 5.0, 3.6);
  // the tall walnut bookcase along the inner wall, between the opening and the door to the hall
  { const bx = 9.5, z0 = -6.65, z1 = -2.75, o = grp(bx, (z0 + z1) / 2, Math.PI / 2), w = z1 - z0, H = 2.95, D = 0.45;
    box(M.walnut, w, H, 0.04, 0, H / 2, 0.02, 0, o);                                        // back
    for (const sx of [-1, -1 / 3, 1 / 3, 1]) box(M.walnut, 0.05, H, D, sx * (w / 2 - 0.025), H / 2, D / 2, 0, o);   // uprights
    box(M.walnutD, w + 0.1, 0.12, D + 0.06, 0, H + 0.06, D / 2 + 0.02, 0, o);              // cornice
    box(M.walnutD, w, 0.12, D + 0.03, 0, 0.06, D / 2, 0, o);                              // plinth
    box(M.walnut, w - 0.06, 0.7, 0.03, 0, 0.47, D - 0.01, 0, o);                         // cupboard doors below
    for (let k = 0; k < 6; k++) box(M.brass, 0.03, 0.08, 0.02, -w / 2 + w / 6 * (k + 0.5), 0.62, D + 0.01, 0, o);
    for (let r = 0; r < 5; r++) { const y = 0.85 + r * 0.42; box(M.walnut, w - 0.06, 0.03, D, 0, y, D / 2, 0, o);
      for (let c = 0; c < 3; c++) { const cw = w / 3 - 0.08, cx = -w / 2 + w / 3 * (c + 0.5);
        const bk = new THREE.Mesh(new THREE.PlaneGeometry(cw, 0.36), M.books); bk.position.set(cx, y + 0.195, D - 0.12); o.add(bk);
        const tx = M.books.map.clone(); tx.needsUpdate = true; tx.offset.set(rnd(), 0); tx.repeat.set(cw / 1.4, 1); bk.material = M.books.clone(); bk.material.map = tx; } }
    for (const [cx, y] of [[-0.9, 1.27], [0.6, 2.11]]) votive(bx - 0.25, y + 0.02, (z0 + z1) / 2 + cx);
    ob(bx, bx + D + 0.05, z0, z1);
  }
  // the linen sofa under the back windows, a coffee table, a red and a green armchair, lamps either side
  sofa(14, -10.45, 0, 2.6, M.linen, [[-0.85, L(0xffffff, 0x3a2a2a, { map: knit('#5a4a3a') })], [0.85, M.red]]); ob(12.65, 15.35, -10.95, -9.95);
  { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.9), M.plaid); pl.position.set(14.9, 0.66, -10.15); pl.rotation.z = 0.1; g.add(pl); }
  coffeeTable(14, -8.6, 1.5, 0.75);
  armchair(12.2, -8.4, Math.PI / 2 + 0.35, M.red); ob(11.8, 12.6, -8.8, -8.0);
  armchair(15.8, -8.4, -Math.PI / 2 - 0.35, M.green); ob(15.4, 16.2, -8.8, -8.0);
  { const vs = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.08, 0], [0.1, 0.1], [0.09, 0.18], [0.06, 0.2]].map(([a, b]) => new THREE.Vector2(a, b)), 20), M.pot); vs.position.set(13.75, 0.465, -8.6); g.add(vs);
    for (let i = 0; i < 9; i++) { const a = i * 2.4; const s = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.26, 5), M.green2); s.position.set(13.75 + Math.cos(a) * 0.06, 0.78, -8.6 + Math.sin(a) * 0.06); s.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); g.add(s); } }
  candle(14.15, 0.465, -8.65, 0.22); candle(14.28, 0.465, -8.55, 0.2); votive(14.0, 0.465, -8.45);
  box(M.red, 0.24, 0.04, 0.17, 14.45, 0.485, -8.6); box(M.green, 0.22, 0.04, 0.16, 14.45, 0.525, -8.6);
  sideTable(12.3, -10.55); tableLamp(12.3, 0.62, -10.55);
  sideTable(15.75, -10.55); amaryllis(15.75, 0.62, -10.55, true);
  // a brass floor lamp by the red armchair
  { const lx = 11.3, lz = -9.6; cyl(M.brass, 0.15, 0.17, 0.03, lx, 0.015, lz, 20); cyl(M.brass, 0.012, 0.012, 1.45, lx, 0.75, lz, 8);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 8), M.brass); arm.rotation.z = Math.PI / 2; arm.position.set(lx + 0.18, 1.45, lz); g.add(arm);
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.shade); sh.material = M.shade; sh.position.set(lx + 0.36, 1.38, lz); g.add(sh);
    const bb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M.glow); bb.position.set(lx + 0.36, 1.36, lz); g.add(bb); ob(lx - 0.2, lx + 0.2, lz - 0.2, lz + 0.2); }
  // white amaryllis and votives on the library sills
  for (const dx of [-2.7, 2.7]) { amaryllis(14 + dx, 0.8, -11.4 + 0.12, false); votive(14 + dx - 0.35, 0.8, -11.4 + 0.12); votive(14 + dx + 0.35, 0.8, -11.4 + 0.12); }
  const libLight = new THREE.PointLight(0xffd2a0, 3.2, 7, 1.6); libLight.position.set(14, 2.2, -8.4); g.add(libLight);
  const salonLight = new THREE.PointLight(0xffd2a0, 2.6, 7, 1.6); salonLight.position.set(14.5, 2.4, 1.9); g.add(salonLight);
  return g;
}
export function tick(t) {
  for (let i = 0; i < fire.length; i++) { const f = fire[i], k = 0.7 + 0.4 * Math.sin(t * (5.5 + i * 0.8) + i * 1.9) + 0.15 * Math.sin(t * 13 + i); f.scale.set(1, k, 1); f.position.y = 0.16 + 0.2 * k; }
  if (fireLight) fireLight.intensity = 2.8 + 0.9 * Math.sin(t * 8.3) * Math.sin(t * 3.1);
}
