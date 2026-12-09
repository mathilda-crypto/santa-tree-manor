// The Christmas salon and the library (5 Dec), after Mathilda's mock-up and her two pictures: the east ground-floor rooms,
// to the right as you come into the hall, opposite the kitchen. In front, the salon: a marble fireplace with a fire, a
// gilded winter painting and a garland with candles on the mantel, a decorated Christmas tree with presents, two linen
// sofas facing each other over a walnut coffee table, two red armchairs, a big cream rug, and paper stars glowing in the
// windows. Through the wide opening, the library: a tall walnut bookcase full of books, a linen sofa under the windows,
// a red and a green armchair, a coffee table with candles, lamps, amaryllis on the sills, and more paper stars.
import * as THREE from 'three';
import * as LibCab from './libcab.js';
import * as Advice from './advice.js';
import * as Wonder from './wonderland.js';
import { chesterfield } from './chesterfield.js';
import * as Cushions from './cushions.js';   // 7 Dec: Chesterfield club chairs
import * as Piano from './piano.js';   // 7 Dec: the grand piano in the library   // 7 Dec: the Alice page wall in the library   // 7 Dec: the Worst Advise AI laptop and the Be Kind poster
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import { obstacles } from './siderooms.js';
import * as Fire from './meshyfire.js';
import { hangWreath } from './hallfire.js';
import { placer } from './roomsets.js';
import * as Lights from './lights.js';
import * as Wings from './siderooms.js';

let sfp = null, fire = [], fireLight = null, glowMat = null, fireOn = true, ember = null;
export const floorMats = {};
export const chairs = [], tables = [], bigTables = [];   // 9 Dec (later): the two coffee tables too
export let blanket = null, floorLampG = null, laptop = null;   // 9 Dec (later): the library plaid and the brass floor lamp can be moved   // 9 Dec: the four Chesterfields, moved by furniture.js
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
  Object.assign(M, { cover: M.linen, pillowA: M.red, pillowB: M.green, log: L(0x6a4a30, 0x2a1a0a), petal: M.berry });
  glowMat = M.candle;
  const box = (m, w, h, d, x, y, z, ry = 0, parent = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; parent.add(o); return o; };
  const cyl = (m, r0, r1, h, x, y, z, seg = 24, parent = g) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); parent.add(o); return o; };
  const ob = (x0, x1, z0, z1) => obstacles.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), level: 0 });
  const put = placer('Salon_Set', g, M);   // the furniture modelled in Blender
  const grp = (x, z, ry) => { const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o; };
  let floorBulb = null;
  // the herringbone parquet over both rooms
  floorMats.salon = M.floor; floorMats.library = M.floor.clone();
  for (const [z0, z1] of [[-2.0, 5.8], [-11.4, -2.2], [-2.2, -2.0]]) { const fl = new THREE.Mesh(new THREE.PlaneGeometry(9.0, z1 - z0), z0 < -3 ? floorMats.library : floorMats.salon); fl.rotation.x = -Math.PI / 2; fl.position.set(14, 0.004, (z0 + z1) / 2); fl.material.map.repeat.set(9 / 1.6, 1); g.add(fl);
    const u = fl.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 9 / 2.2, u.getY(i) * (z1 - z0) / 2.2); }
  M.floor.map.repeat.set(1, 1);
  const shag = (() => {   // 7 Dec: the shaggy pile: one fibre texture; each shell keeps fewer, longer tips, so it reads as thick and soft
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 5200; i++) { const v = 0.4 + Math.random() * 0.6, r = 0.8 + Math.random() * 1.6, px = Math.random() * 256, py = Math.random() * 256, sh = 236 + Math.random() * 19;
      x.fillStyle = `rgba(${sh},${sh - 4},${sh - 12},${v})`; x.beginPath(); x.ellipse(px, py, r, r * (1 + Math.random()), Math.random() * 3, 0, 7); x.fill(); }
    const tips = new THREE.CanvasTexture(c); tips.colorSpace = THREE.SRGBColorSpace; tips.wrapS = tips.wrapT = THREE.RepeatWrapping; tips.repeat.set(5, 5);
    const bc = document.createElement('canvas'); bc.width = bc.height = 128; const b = bc.getContext('2d'); b.fillStyle = '#ece6da'; b.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) { const v = 200 + Math.random() * 55; b.fillStyle = `rgb(${v},${v - 5},${v - 14})`; b.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5); }
    const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(6, 6);
    const base = new THREE.MeshLambertMaterial({ color: 0xffffff, map: bt, emissive: 0x6a645a });
    const layers = new Map();
    return { base, layer: k => { const key = Math.round(k * 12); if (layers.has(key)) return layers.get(key);
      const m = new THREE.MeshLambertMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(0.86 + 0.14 * k), map: tips, alphaTest: 0.25 + 0.6 * k, transparent: false, emissive: new THREE.Color(0x6a645a).multiplyScalar(0.85 + 0.25 * k), side: THREE.DoubleSide });
      layers.set(key, m); return m; } };
  })();

  // ---- furniture builders (local: front of the piece towards +z)
  const sofa = (x, z, ry, w, mat = M.linen, pillows = []) => put(w > 2.55 ? 'Linen_Sofa_Long' : 'Linen_Sofa', x, 0, z, ry, 1, { cover: mat, pillowA: pillows[0] && pillows[0][1], pillowB: pillows[1] && pillows[1][1] })
    .then(o => { if (o) { const pm = pillows.map(p => p[1]), ms = []; o.traverse(m => { if (m.isMesh && pm.includes(m.material)) ms.push(m); }); Cushions.lift(g, o, ms, 0, w / 2 - 0.3); } return o; });   // 9 Dec: the cushions can be moved (cushions.js)
  const armchair = (x, z, ry, mat, name) => { const c = chesterfield(mat === M.green ? 0x2c5a3a : 0x9a2a22, env); c.position.set(x, 0, z); c.rotation.y = ry; c.scale.setScalar(0.92); g.add(c); chairs.push({ o: c, name, def: { x, z, r: ry } }); return c; };   // 9 Dec: they can be moved like the hall furniture (drag; double-click turns)   // 7 Dec: cosy leather Chesterfields instead of the wooden armchairs
  const coffeeTable = (x, z, w, d, name) => { const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t); put(w > 1.6 ? 'Coffee_Table' : 'Coffee_Table_Small', x, 0, z).then(o => { if (o) t.attach(o); });
    bigTables.push({ o: t, name, def: { x, z, r: 0 }, hx: w / 2, hz: d / 2 }); return t; };   // 9 Dec (later): movable (furniture.js), with what stands on it
  const onTop = (t, from) => { for (const o of g.children.slice(from)) if (o !== t) t.attach(o); };
  const candle = (x, y, z, h = 0.22, brass = true) => { if (brass) { cyl(M.brass, 0.035, 0.045, 0.02, x, y + 0.01, z, 14); cyl(M.brass, 0.012, 0.012, 0.12, x, y + 0.08, z, 8); cyl(M.brass, 0.025, 0.02, 0.02, x, y + 0.15, z, 12); y += 0.16; }
    cyl(M.white, 0.012, 0.012, h, x, y + h / 2, z, 10); const f = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), M.candle); f.scale.y = 1.8; f.position.set(x, y + h + 0.02, z); g.add(f); };
  const votive = (x, y, z) => { cyl(M.glass, 0.04, 0.04, 0.08, x, y + 0.04, z, 14); cyl(M.candle, 0.018, 0.018, 0.02, x, y + 0.03, z, 10); };
  const amaryllis = () => {};   // 7 Dec: the amaryllis are gone: flowers.js puts the balcony's arrangements in their places, and you can change them
  const tableLamp = (x, y, z, on = null) => { put('Table_Lamp', x, y, z).then(o => { if (o && on) on.attach(o); }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M.glow); bulb.position.set(x, y + 0.45, z); g.add(bulb); if (on) on.attach(bulb); return bulb; };   // on: the side table it stands on, so it moves with it
  const sideTable = (x, z, name) => { const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t); put('Side_Table', x, 0, z).then(o => { if (o) t.attach(o); }); tables.push({ o: t, name, def: { x, z, r: 0 } }); return t; };   // 9 Dec: the side tables can be moved (furniture.js); what stands on them goes with them
  const rug = (m, x, z, w, d) => {   // 7 Dec: a white shaggy rug with a long, thick pile: a soft base and twelve shells of fibre tips above it
    const base = new THREE.Mesh(new THREE.PlaneGeometry(w, d), shag.base); base.rotation.x = -Math.PI / 2; base.position.set(x, 0.006, z); g.add(base);
    for (let i = 1; i <= 12; i++) { const k = i / 12, sh = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.06 * k, d + 0.06 * k), shag.layer(k)); sh.rotation.x = -Math.PI / 2; sh.position.set(x + Math.sin(i) * 0.004, 0.006 + k * 0.045, z + Math.cos(i * 1.3) * 0.004); g.add(sh); }
  };
  // paper stars in every window of both rooms
  const star = (x, y, z, ry, s = 0.62) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(s, s), M.star); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); cyl(M.white, 0.003, 0.003, 3.45 - y - s / 2, x, (3.45 + y + s / 2) / 2, z, 4); };
  for (const dx of [-2.7, 0, 2.7]) { star(14 + dx, 2.35, 5.8 - 0.35, 0); star(14 + dx, 2.35, -11.4 + 0.35, 0); }
  for (const dz of [-1.95, 1.95]) star(18.5 - 0.35, 2.35, -6.8 + dz, Math.PI / 2);

  // ================================================================ the Christmas salon (front room, x 9.5..18.5, z -2.0..5.8)
  rug(M.rug, 15.2, 1.9, 5.2, 4.2);
  // the marble fireplace on the outer wall, between its two windows
  { const fx = 18.5, fz = 1.9, o = grp(fx, fz, -Math.PI / 2);   // local +z faces into the room
    // 5 Dec (evening): Mathilda's 3D stone fireplace (stonefire.js) instead of the marble one, the chimney breast up to the cornice
    const SF = 1.5; sfp = Fire.place(o, SF); hangWreath(sfp, SF / 1.1);   /* 7 Dec: the same spruce wreath with its red bow as on the fireplace in the hall */   // 5 Dec (evening): the Meshy fireplace with its own wreath and candles (no painting or garland now)
    fireLight = new THREE.PointLight(0xff8a3a, 3.2, 6, 1.8); fireLight.position.set(fx - 0.9, 0.8, fz); g.add(fireLight);
    ob(fx - sfp.frontZ + 0.05, fx, fz - sfp.width / 2, fz + sfp.width / 2);
  }
  // two linen sofas facing each other over the coffee table, two red armchairs facing the fire
  sofa(15.3, 3.65, Math.PI, 2.5, M.linen, [[-0.8, M.red], [0.8, M.green]]); ob(14.0, 16.6, 3.15, 4.15);
  sofa(15.3, 0.15, 0, 2.5, M.linen, [[-0.8, M.plaid], [0.8, M.red]]); ob(14.0, 16.6, -0.35, 0.65);
  const salonTable = coffeeTable(15.3, 1.9, 1.7, 0.95, 'salon coffee table');
  const fireChair = armchair(12.9, 2.75, Math.PI / 2 + 0.25, M.red, 'red armchair by the window');
  armchair(12.9, 1.05, Math.PI / 2 - 0.25, M.red, 'red armchair by the fire');
  { const th = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.6, 0.03), M.plaid); th.position.set(12.62, 0.72, 2.85); th.rotation.set(0, Math.PI / 2 + 0.25, -0.2); g.add(th); fireChair.attach(th); }   // the throw moves with its chair
  const sT0 = g.children.length;
  // on the coffee table: a bowl of nuts, a vase of red amaryllis, candles, books
  cyl(M.walnutD, 0.16, 0.1, 0.07, 15.0, 0.5, 1.8, 20); for (let i = 0; i < 9; i++) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), L(0x8a5a30, 0x3a2410)); n.position.set(15.0 + Math.cos(i) * 0.07, 0.54, 1.8 + Math.sin(i) * 0.07); g.add(n); }
  candle(15.85, 0.465, 1.75); candle(15.95, 0.465, 1.85); votive(15.4, 0.465, 1.6);
  box(M.red, 0.26, 0.04, 0.2, 14.75, 0.485, 2.15); box(M.linen, 0.24, 0.04, 0.18, 14.75, 0.525, 2.15);
  onTop(salonTable, sT0); { const n0 = g.children.length; Advice.build(g, env); laptop = { o: g.children[n0], t: salonTable, dx: 15.2 - 15.3, dz: 2.18 - 1.9, ry: g.children[n0] && g.children[n0].rotation.y }; } Wonder.build(g);   // 7 Dec: and the Wonderland screen in the library   // 7 Dec: Mathilda's laptop on the coffee table, her poster on the wall
  // the Christmas tree in the corner by the windows, with baubles, lights, a star and presents
  { const tx = 17.2, tz = 4.6, th = 2.75;
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    fetch('st/garden/Spruce_Hero.json').then(r => r.json()).then(j => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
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
  const salonLamp = tableLamp(17.6, 0.62, 0.15, sideTable(17.6, 0.15, 'side table with the lamp'));

  // ================================================================ the library (back room, z -11.4..-2.2)
  rug(M.rug2, 14, -7.9, 5.0, 3.6);
  // the tall walnut bookcase along the inner wall, between the opening and the door to the hall
  { const bx = 9.5, z0 = -6.65, z1 = -2.75, o = grp(bx, (z0 + z1) / 2, Math.PI / 2), w = z1 - z0, H = 2.95, D = 0.45;
    put('Bookcase', bx, 0, (z0 + z1) / 2, Math.PI / 2);   // carcass, cornice, panelled doors and shelves
    LibCab.build(o, M, env);   // 7 Dec: the cupboards under the shelves open (on old phones)
    for (let r = 0; r < 5; r++) { const y = 0.85 + r * 0.42;
      for (let c = 0; c < 3; c++) { const cw = w / 3 - 0.08, cx = -w / 2 + w / 3 * (c + 0.5);
        const bk = new THREE.Mesh(new THREE.PlaneGeometry(cw, 0.36), M.books); bk.position.set(cx, y + 0.195, D - 0.12); o.add(bk);
        const tx = M.books.map.clone(); tx.needsUpdate = true; tx.offset.set(rnd(), 0); tx.repeat.set(cw / 1.4, 1); bk.material = M.books.clone(); bk.material.map = tx; } }
    for (const [cx, y] of [[-0.9, 1.27], [0.6, 2.11]]) votive(bx - 0.25, y + 0.02, (z0 + z1) / 2 + cx);
    ob(bx, bx + D + 0.05, z0, z1);
  }
  // the linen sofa under the back windows, a coffee table, a red and a green armchair, lamps either side
  sofa(14, -10.45, 0, 2.6, M.linen, [[-0.85, L(0xffffff, 0x3a2a2a, { map: knit('#5a4a3a') })], [0.85, M.red]]); ob(12.65, 15.35, -10.95, -9.95);
  { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.9), M.plaid); pl.position.set(0, 0.47, 0); pl.rotation.set(-0.08, 0.15, 0.04); const bg = new THREE.Group(); bg.position.set(14.9, 0, -10.3); bg.add(pl); g.add(bg); blanket = { o: bg, pl, name: 'plaid blanket', def: { x: 14.9, z: -10.3, r: 0 } }; }   // 9 Dec (later): it can be moved; on a sofa it lies on the seat, elsewhere on the floor   // 7 Dec: the plaid lies on the seat, no longer floating
  const libTable = coffeeTable(14, -8.6, 1.5, 0.75, 'library coffee table');
  armchair(12.5, -7.85, Math.PI / 2 + 0.35, M.red, 'red library armchair');   // 7 Dec: a step away from the piano bench
  armchair(15.8, -8.4, -Math.PI / 2 - 0.35, M.green, 'green library armchair');
  // 7 Dec: the plant on the coffee table gave way to a flower arrangement you can change (flowers.js)
  const lT0 = g.children.length; candle(14.15, 0.465, -8.65, 0.22); candle(14.28, 0.465, -8.55, 0.2); votive(14.0, 0.465, -8.45);
  box(M.red, 0.24, 0.04, 0.17, 14.45, 0.485, -8.6); box(M.green, 0.22, 0.04, 0.16, 14.45, 0.525, -8.6); onTop(libTable, lT0);
  const libLamp = tableLamp(12.3, 0.62, -10.55, sideTable(12.3, -10.55, 'library side table with the lamp'));
  sideTable(15.75, -10.55, 'library side table with the flowers'); amaryllis(15.75, 0.62, -10.55, true);   // the arrangement on it follows it (flowers.js follow)
  // a brass floor lamp by the red armchair
  { const lx = 16.95, lz = -9.25, fg = new THREE.Group(); fg.position.set(lx, 0, lz); g.add(fg); put('Floor_Lamp', lx, 0, lz).then(o => { if (o) fg.attach(o); });   // 7 Dec: moved to the green chair, the corner is the piano's now
    const bb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M.glow); floorBulb = bb; bb.position.set(0.36, 1.36, 0); fg.add(bb); floorLampG = { o: fg, name: 'floor lamp', def: { x: lx, z: lz, r: 0 } }; }   // 9 Dec (later): it can be moved
  // white amaryllis and votives on the library sills
  for (const dx of [-2.7, 2.7]) { amaryllis(14 + dx, 0.8, -11.4 + 0.12, false); votive(14 + dx - 0.35, 0.8, -11.4 + 0.12); votive(14 + dx + 0.35, 0.8, -11.4 + 0.12); }
  // 7 Dec: a black grand piano in the corner by the hall door, lid open, in a warm orange glow
  Piano.build(g, 11.55, -9.55, Math.PI / 4, env, [{ x: 9.52, y: 1.5, z: -10.3, ry: Math.PI / 2, w: 2.6, h: 2.6 }, { x: 10.9, y: 1.5, z: -11.38, ry: 0, w: 2.6, h: 2.6 }]);
  ob(9.6, 12.1, -10.9, -9.0);
  const libLight = new THREE.PointLight(0xffd2a0, 3.2, 7, 1.6); libLight.position.set(14, 2.2, -8.4); g.add(libLight);
  const salonLight = new THREE.PointLight(0xffd2a0, 2.6, 7, 1.6); salonLight.position.set(14.5, 2.4, 1.9); g.add(salonLight);
  // the light switches (9 Dec: their click spots ride on the tables)
  const follow = (ms, name) => { const t = tables.find(c => c.name === name); if (t) ms.forEach(m => t.o.attach(m)); return ms; };
  const candleOn = M.candle.color.clone(), candleOff = new THREE.Color(0.85, 0.82, 0.76), starOn = M.star.color.clone();
  Lights.register({ id: 'sFire', name: 'the fire', scene: 'boutique', meshes: Lights.hits(g, [[18.2, 0.55, 1.9, 0.6]]), set: on => { fireOn = on; fire.forEach(f => f.visible = on); if (sfp) Fire.flicker(sfp, 0, on); if (ember) ember.visible = on; if (fireLight) fireLight.intensity = on ? 3.2 : 0; } });
  // 5 Dec: the salon's lights: the lamp by the window (or the switch by the door) dims the whole room – walls, floor, furniture
  const dimmed = [], seen = new Set();
  const dim = on => { const rm = Wings.matsOf('salon'); [rm && rm.wall, rm && rm.floor, ...Object.values(M)].forEach(m => { if (m && m.emissive && !seen.has(m)) { seen.add(m); dimmed.push({ m, e: m.emissive.clone() }); } });
    dimmed.forEach(d => d.m.emissive.copy(d.e).multiplyScalar(on ? 1 : 0.32)); };
  const sw = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.09), L(0xf4efe4, 0x7a766e)); sw.position.set(9.52, 1.25, 1.85); g.add(sw);
  Lights.register({ id: 'sLamp', name: 'the lights in the salon', scene: 'boutique', meshes: [...follow(Lights.hits(g, [[17.6, 1.1, 0.15, 0.3]]), 'side table with the lamp'), sw], set: on => { salonLamp.visible = on; salonLight.intensity = on ? 2.6 : 0.25; dim(on); } });
  Lights.register({ id: 'sTree', name: 'the candles and the lights on the tree', scene: 'boutique', meshes: Lights.hits(g, [[17.2, 1.7, 4.6, 1.0], [18.2, 1.75, 1.9, 0.35]]), set: on => { M.candle.color.copy(on ? candleOn : candleOff); M.star.color.copy(on ? starOn : new THREE.Color(0.75, 0.7, 0.62)); } });
  Lights.register({ id: 'lLamps', name: 'the lamps in the library', scene: 'boutique', meshes: [...follow(Lights.hits(g, [[12.3, 1.1, -10.55, 0.3]]), 'library side table with the lamp'), ...Lights.hits(floorLampG.o, [[0.36, 1.38, 0, 0.3]])], set: on => { libLamp.visible = on; floorBulb.visible = on; libLight.intensity = on ? 3.2 : 0.5; } });
  return g;
}
const SOFAS = [[12.65, 15.35, -10.95, -9.95], [14.0, 16.6, -0.35, 0.65], [14.0, 16.6, 3.15, 4.15]];
export function tick(t) {
  if (laptop && laptop.o) { const T = laptop.t, c = Math.cos(T.rotation.y), s = Math.sin(T.rotation.y); laptop.o.position.x = T.position.x + laptop.dx * c + laptop.dz * s; laptop.o.position.z = T.position.z - laptop.dx * s + laptop.dz * c; laptop.o.rotation.y = laptop.ry + T.rotation.y; }   // 9 Dec (later): the laptop rides on its coffee table
  if (blanket) { const p = blanket.o.position, on = SOFAS.some(q => p.x > q[0] && p.x < q[1] && p.z > q[2] && p.z < q[3]); p.y = on ? 0 : -0.415; blanket.pl.rotation.x = on ? -0.08 : 0; blanket.pl.rotation.z = on ? 0.04 : 0; }
  if (!fireOn) return;
  if (sfp) Fire.flicker(sfp, t);
  for (let i = 0; i < fire.length; i++) { const f = fire[i], k = 0.7 + 0.4 * Math.sin(t * (5.5 + i * 0.8) + i * 1.9) + 0.15 * Math.sin(t * 13 + i); f.scale.set(1, k, 1); f.position.y = 0.16 + 0.2 * k; }
  if (fireLight) fireLight.intensity = 2.8 + 0.9 * Math.sin(t * 8.3) * Math.sin(t * 3.1);
}
