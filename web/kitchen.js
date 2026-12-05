// The kitchen and the dining room (5 Dec), after Mathilda's mock-up and her picture: the west ground-floor rooms, to the left
// as you come into the hall. Dining room in front: a long oak table with eight boucle chairs on a jute rug, two woven
// pendants, candles, and a round black wood stove with a fire and a log store. Through the wide opening, the kitchen: greige
// cabinets with glass-fronted uppers lit from inside, marble worktops and splashback, a range under a brass hood, a sink
// under the window, and an olive island with a marble top, three boucle stools and three glass pendants.
import * as THREE from 'three';
import { obstacles } from './siderooms.js';

const S = -1, X = x => S * x;   // the west side: |x| from the hall wall (9.5) to the outer wall (18.5)
let flames = [], fireLight = null, fireGlow = null;

function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
let rs = 9; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const marbleTex = () => tex(512, 512, (g, w, h) => {
  g.fillStyle = '#ece8e1'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(120,118,115,${0.15 + rnd() * 0.3})`; g.lineWidth = 0.6 + rnd() * 2.4; g.beginPath(); let x = rnd() * w, y = 0; g.moveTo(x, y); while (y < h) { x += (rnd() - 0.5) * 60; y += 20 + rnd() * 40; g.lineTo(x, y); } g.stroke(); }
});
const boucleTex = () => tex(128, 128, (g, w, h) => { g.fillStyle = '#e8dfd0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { const v = rnd(); g.fillStyle = v > 0.5 ? 'rgba(255,255,250,.5)' : 'rgba(150,135,115,.35)'; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 1.6, 0, 7); g.fill(); } }, 3, 3);
const weaveTex = () => tex(128, 128, (g, w, h) => {
  g.fillStyle = '#6e4a22'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const o = ((x + y) / 8) % 2; g.fillStyle = o ? '#d6a764' : '#c08c48'; g.fillRect(x + 1, y + 1, o ? 6 : 6, o ? 6 : 6); g.fillStyle = 'rgba(255,230,170,.35)'; g.fillRect(x + 2, y + 2, o ? 4 : 2, o ? 2 : 4); }
}, 6, 3);
const juteTex = () => tex(256, 256, (g, w, h) => {
  g.fillStyle = '#b89a72'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 10) { g.fillStyle = (x / 10 + y / 6) % 2 ? 'rgba(90,65,35,.35)' : 'rgba(240,220,180,.25)'; g.beginPath(); g.ellipse(x + 5, y + 3, 5, 2.4, ((x + y) % 3) * 0.5, 0, 7); g.fill(); }
}, 4, 3);
const shelfTex = () => tex(128, 256, (g, w, h) => {   // a lit glass cabinet: warm back, shelves, white dishes
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6d9a0'); gr.addColorStop(1, '#d6a964'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (const y of [80, 160, 240]) { g.fillStyle = '#b8945e'; g.fillRect(0, y, w, 6); }
  for (const y of [80, 160, 240]) for (let i = 0; i < 4; i++) { g.fillStyle = '#fbf6ec'; if (i % 2) { g.beginPath(); g.ellipse(18 + i * 30, y - 22, 12, 20, 0, 0, 7); g.fill(); } else { g.fillRect(8 + i * 30, y - 34, 22, 34); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(8 + i * 30, y - 34, 4, 34); } }
});

export function build({ scene, env }) {
  const g = new THREE.Group(); g.name = 'Kitchen_Dining'; scene.add(g);
  const L = (color, emissive, extra = {}) => new THREE.MeshLambertMaterial({ color, emissive, ...extra });
  const St = (o) => new THREE.MeshStandardMaterial({ envMap: env, ...o });
  const M = {
    oak: L(0xa9763f, 0x4a2c10), oakDark: L(0x7a5230, 0x2e1a08),
    boucle: L(0xe9e0d0, 0x8c8474, { map: boucleTex() }),
    greige: L(0x9c9483, 0x5a5446), greigeD: L(0x8a8272, 0x4e483c),
    olive: L(0x585a45, 0x2a2b1f), oliveD: L(0x4c4e3b, 0x222318), marble: St({ map: marbleTex(), roughness: 0.25, envMapIntensity: 0.6, emissive: 0x4a4844 }),
    brass: St({ color: 0xc9a25a, metalness: 1, roughness: 0.3, envMapIntensity: 1.2, emissive: 0x2a1a05 }),
    steel: St({ color: 0xb0b2b4, metalness: 1, roughness: 0.3, envMapIntensity: 1.1, emissive: 0x1a1a1a }),
    black: St({ color: 0x1c1c1e, metalness: 0.5, roughness: 0.5, envMapIntensity: 0.5 }),
    slate: L(0x3c3d40, 0x141416), weave: L(0xd8a864, 0x6a4518, { map: weaveTex(), side: THREE.DoubleSide }),
    jute: L(0xc9ab82, 0x5a4428, { map: juteTex() }), linen: L(0xe9e0cf, 0x8a8170), plate: L(0xf3efe6, 0x9a968c), stoneware: L(0xb8ab98, 0x5e5446),
    green: L(0x2c4a30, 0x0e1a10), red: L(0x8c1020, 0x30040a), white: L(0xf4f1ea, 0xa09c94),
    glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.05, 0.5) }),
    candle: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.3, 0.5) }),
    glass: new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, envMap: env, depthWrite: false }),
    shelves: new THREE.MeshBasicMaterial({ map: shelfTex(), color: new THREE.Color(0.95, 0.85, 0.7) }),
    log: L(0x8a6440, 0x3a2410), logEnd: L(0xd8b483, 0x6a5030), wood: L(0xc8a77c, 0x5a4428)
  };
  const box = (m, w, h, d, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };   // y = centre
  const cyl = (m, r0, r1, h, x, y, z, seg = 24, open = false) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg, 1, open), m); o.position.set(x, y, z); g.add(o); return o; };
  const ob = (x0, x1, z0, z1) => obstacles.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), level: 0 });

  // ================================================================ the dining room
  const TX = X(14.3), TZ = 2.0;
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 3.5), M.jute); rug.rotation.x = -Math.PI / 2; rug.position.set(TX, 0.006, TZ); g.add(rug);
  // the oak table: a thick top on two trestle legs with a stretcher
  box(M.oak, 3.1, 0.08, 1.08, TX, 0.76, TZ);
  for (const dx of [-1.15, 1.15]) { box(M.oak, 0.14, 0.68, 0.8, TX + dx, 0.38, TZ); box(M.oak, 0.22, 0.06, 0.92, TX + dx, 0.04, TZ); box(M.oak, 0.2, 0.06, 0.9, TX + dx, 0.69, TZ); }
  box(M.oak, 2.3, 0.08, 0.08, TX, 0.28, TZ);
  ob(TX - 1.6, TX + 1.6, TZ - 1.0, TZ + 1.0);
  // the boucle chairs: a soft seat, a rounded shell back, slim oak legs
  const chair = (x, z, face) => {
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = face; g.add(c);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.46), M.boucle); seat.position.set(0, 0.47, 0); c.add(seat);
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.42, 20, 1, true, Math.PI * 0.62, Math.PI * 0.76), M.boucle); back.material.side = THREE.DoubleSide; back.position.set(0, 0.73, 0.06); back.scale.set(1, 1, 0.75); c.add(back);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.03, 8, 20, Math.PI * 0.76), M.boucle); rim.rotation.x = Math.PI / 2; rim.rotation.z = Math.PI * 0.12; rim.position.set(0, 0.94, 0.06); rim.scale.set(1, 0.75, 1); c.add(rim);
    for (const sx of [-0.2, 0.2]) for (const sz of [-0.18, 0.18]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.013, 0.43, 8), M.oak); l.position.set(sx * 1.05, 0.21, sz * 1.05); l.rotation.set(sz * 0.25, 0, -sx * 0.25); c.add(l); }
  };
  for (const dx of [-1.08, -0.36, 0.36, 1.08]) { chair(TX + dx, TZ - 0.88, Math.PI); chair(TX + dx, TZ + 0.88, 0); }
  // on the table: a linen runner, plates and bowls, glass candle holders, a stoneware vase with greenery and red berries
  box(M.linen, 2.9, 0.006, 0.36, TX, 0.803, TZ);
  for (const dx of [-1.08, -0.36, 0.36, 1.08]) for (const sz of [-1, 1]) { cyl(M.plate, 0.13, 0.11, 0.015, TX + dx, 0.808, TZ + sz * 0.34, 28); cyl(M.stoneware, 0.08, 0.05, 0.05, TX + dx, 0.84, TZ + sz * 0.34, 20); }
  for (const dx of [-0.95, -0.45, 0.45, 0.95]) { cyl(M.glass, 0.045, 0.045, 0.09, TX + dx, 0.85, TZ); cyl(M.candle, 0.018, 0.018, 0.03, TX + dx, 0.84, TZ); }
  const vase = (x, y, z, sc = 1) => {
    const v = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.09, 0], [0.13, 0.08], [0.14, 0.17], [0.1, 0.26], [0.065, 0.3], [0.07, 0.32]].map(([a, b]) => new THREE.Vector2(a * sc, b * sc)), 24), M.stoneware); v.position.set(x, y, z); g.add(v);
    for (let i = 0; i < 14; i++) { const a = i * 2.4, l = (0.25 + rnd() * 0.2) * sc; const st = new THREE.Mesh(new THREE.ConeGeometry(0.05 * sc, l, 5), M.green); st.position.set(x + Math.cos(a) * 0.08 * sc, y + 0.3 * sc + l / 2, z + Math.sin(a) * 0.08 * sc); st.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); g.add(st); }
    for (let i = 0; i < 9; i++) { const a = rnd() * 6.3, r = 0.1 + rnd() * 0.12; const b = new THREE.Mesh(new THREE.SphereGeometry(0.018 * sc, 8, 6), M.red); b.position.set(x + Math.cos(a) * r * sc, y + (0.45 + rnd() * 0.2) * sc, z + Math.sin(a) * r * sc); g.add(b); }
  };
  vase(TX, 0.8, TZ);
  // two woven pendants over the table
  for (const dx of [-0.8, 0.8]) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.34, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.weave); sh.position.set(TX + dx, 2.18, TZ); sh.scale.set(1, 0.85, 1); g.add(sh);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), M.glow); bulb.position.set(TX + dx, 2.14, TZ); g.add(bulb);
    cyl(M.brass, 0.006, 0.006, 3.45 - 2.47, TX + dx, (3.45 + 2.47) / 2, TZ, 6); cyl(M.brass, 0.05, 0.05, 0.03, TX + dx, 3.43, TZ, 16);
  }
  const tableLight = new THREE.PointLight(0xffc27a, 4.5, 7, 1.6); tableLight.position.set(TX, 2.0, TZ); g.add(tableLight);
  // a seven-candle advent candlestick on the middle front window sill
  { const cz = 5.8 - 0.12, cx = X(14), y = 0.8;
    const base = new THREE.Shape(); base.moveTo(-0.32, 0); base.lineTo(0.32, 0); base.lineTo(0, 0.18); base.closePath();
    const bg = new THREE.ExtrudeGeometry(base, { depth: 0.05, bevelEnabled: false }); const bm = new THREE.Mesh(bg, M.brass); bm.position.set(cx, y, cz - 0.025); g.add(bm);
    for (let i = -3; i <= 3; i++) { const hgt = 0.18 - Math.abs(i) * 0.05; cyl(M.white, 0.012, 0.012, 0.14, cx + i * 0.09, y + hgt + 0.07, cz, 8); const f = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), M.candle); f.scale.y = 1.8; f.position.set(cx + i * 0.09, y + hgt + 0.16, cz); g.add(f); } }
  // the wood stove: a round black stove on a slate hearth with a log store, the fire behind glass, a flue to the ceiling
  { const sx = X(17.45), sz = -0.9;
    box(M.slate, 1.35, 0.04, 1.35, sx, 0.02, sz);
    cyl(M.black, 0.4, 0.4, 1.55, sx, 0.04 + 0.775, sz, 32);
    cyl(M.black, 0.42, 0.42, 0.04, sx, 1.61, sz, 32); cyl(M.black, 0.085, 0.085, 3.45 - 1.62, sx, (3.45 + 1.62) / 2, sz, 16);
    // the opening faces the room (towards +x on the west side), the log store below it
    const face = new THREE.Group(); face.position.set(sx, 0, sz); face.rotation.y = S < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(face);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.06, 0.03, 0.02) })); win.position.set(0, 1.0, 0.405); face.add(win);
    fireGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.18), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.8, 0.15) })); fireGlow.position.set(0, 0.84, 0.41); face.add(fireGlow);
    for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 0.32 + i * 0.04, 0.03), transparent: true, opacity: 0.9 })); f.position.set(-0.16 + i * 0.08, 0.95, 0.41); face.add(f); flames.push(f); }
    const glassF = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.52), M.glass); glassF.position.set(0, 1.0, 0.412); face.add(glassF);
    const hdl = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.03), M.steel); hdl.position.set(0.27, 1.0, 0.43); face.add(hdl);
    const store = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), new THREE.MeshBasicMaterial({ color: 0x141210 })); store.position.set(0, 0.3, 0.402); face.add(store);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - (r === 2 ? 1 : 0); k++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.3, 8), M.log); lg.rotation.x = Math.PI / 2; lg.position.set(-0.19 + k * 0.125 + (r % 2) * 0.06, 0.14 + r * 0.1, 0.3); face.add(lg);
      const end = new THREE.Mesh(new THREE.CircleGeometry(0.05, 8), M.logEnd); end.position.set(lg.position.x, lg.position.y, 0.451); face.add(end); }
    fireLight = new THREE.PointLight(0xff8a3a, 3, 5, 1.8); fireLight.position.set(sx + S * -0.7, 1.0, sz); g.add(fireLight);
    ob(sx - 0.7, sx + 0.7, sz - 0.7, sz + 0.7);
    vase(sx + S * -0.9, 0.02, sz + 0.75, 1.6);   // a big stoneware pot with spruce by the hearth
  }

  // ================================================================ the kitchen
  const OW = X(18.5), RUN_D = 0.64, CT = 0.92;
  // the long run on the outer wall: base cabinets, marble worktop and splashback, glass-fronted uppers lit from inside, the range and hood
  const runZ0 = -10.85, runZ1 = -2.75, rangeZ = -6.7;
  const xb = OW - S * RUN_D / 2;   // centre line of the base cabinets
  for (let z = runZ0; z < runZ1 - 0.01; z += 0.8) {
    const zc = z + 0.4; if (Math.abs(zc - rangeZ) < 0.6) continue;
    box(M.greige, RUN_D - 0.04, CT - 0.12, 0.78, xb, 0.1 + (CT - 0.12) / 2, zc);
    box(M.greigeD, 0.02, CT - 0.3, 0.64, xb - S * (RUN_D / 2 - 0.01), 0.1 + (CT - 0.3) / 2 + 0.05, zc);
    box(M.brass, 0.03, 0.02, 0.22, xb - S * (RUN_D / 2 + 0.01), CT - 0.2, zc);
    // uppers: glass doors over lit shelves
    const ux = OW - S * 0.2;
    box(M.greige, 0.4, 1.3, 0.78, ux, 2.2, zc);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 1.12), M.shelves); sh.position.set(ux - S * 0.205, 2.2, zc); sh.rotation.y = S < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(sh);
    for (const dz of [-0.36, 0, 0.36]) box(M.greige, 0.03, 1.26, 0.05, ux - S * 0.215, 2.2, zc + dz);
    for (const y of [1.6, 2.8]) box(M.greige, 0.03, 0.06, 0.78, ux - S * 0.215, y, zc);
  }
  box(M.greige, RUN_D, 0.1, runZ1 - runZ0, xb + S * 0.02, 0.05, (runZ0 + runZ1) / 2);   // plinth
  box(M.marble, RUN_D + 0.04, 0.04, runZ1 - runZ0, xb - S * 0.02, CT + 0.02, (runZ0 + runZ1) / 2);
  box(M.marble, 0.02, 0.62, runZ1 - runZ0, OW - S * 0.01, CT + 0.35, (runZ0 + runZ1) / 2);
  box(M.greige, 0.42, 0.12, runZ1 - runZ0, OW - S * 0.21, 2.91, (runZ0 + runZ1) / 2);   // crown over the uppers
  // the range and its brass hood
  box(M.black, RUN_D, CT - 0.04, 1.1, xb, (CT - 0.04) / 2, rangeZ);
  box(M.steel, RUN_D + 0.02, 0.04, 1.12, xb, CT - 0.02, rangeZ);
  box(M.black, 0.02, 0.42, 0.9, xb - S * (RUN_D / 2 + 0.01), 0.42, rangeZ);
  box(M.steel, 0.025, 0.025, 0.8, xb - S * (RUN_D / 2 + 0.04), 0.72, rangeZ);
  for (let i = 0; i < 5; i++) cyl(M.brass, 0.025, 0.025, 0.03, xb - S * (RUN_D / 2 + 0.03), 0.82, rangeZ - 0.4 + i * 0.2, 12).rotation.z = Math.PI / 2;
  for (const dz of [-0.25, 0.25]) for (const dx of [-0.13, 0.13]) cyl(M.black, 0.09, 0.09, 0.02, xb + dx, CT + 0.01, rangeZ + dz, 16);
  { const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.62, 0.55, 4, 1), M.brass); hood.rotation.y = Math.PI / 4; hood.scale.set(1, 1, 1.25); hood.position.set(OW - S * 0.35, 2.05, rangeZ); g.add(hood);
    box(M.brass, 0.4, 0.85, 0.55, OW - S * 0.2, 2.75, rangeZ); box(M.brass, 0.52, 0.05, 1.2, OW - S * 0.33, 1.78, rangeZ); }
  ob(OW, OW - S * (RUN_D + 0.05), runZ0, runZ1);
  // the run under the back windows with the sink
  const BW = -11.4, bz = BW + RUN_D / 2, bx0 = X(17.85), bx1 = X(10.2);
  for (let x = Math.min(bx0, bx1); x < Math.max(bx0, bx1) - 0.01; x += 0.8) {
    box(M.greige, 0.78, CT - 0.12, RUN_D - 0.04, x + 0.4, 0.1 + (CT - 0.12) / 2, bz);
    box(M.greigeD, 0.64, CT - 0.3, 0.02, x + 0.4, 0.1 + (CT - 0.3) / 2 + 0.05, bz + RUN_D / 2 - 0.01);
    box(M.brass, 0.22, 0.02, 0.03, x + 0.4, CT - 0.2, bz + RUN_D / 2 + 0.01);
  }
  box(M.marble, Math.abs(bx1 - bx0), 0.04, RUN_D + 0.04, (bx0 + bx1) / 2, CT + 0.02, bz + 0.02);
  box(M.marble, Math.abs(bx1 - bx0), 0.24, 0.02, (bx0 + bx1) / 2, CT + 0.14, BW + 0.01);
  box(M.steel, 0.7, 0.03, 0.42, X(14), CT + 0.035, bz);   // the sink
  { const fx = X(14), fz = BW + 0.12; cyl(M.brass, 0.018, 0.018, 0.34, fx, CT + 0.2, fz, 10); const arc = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 16, Math.PI), M.brass); arc.position.set(fx, CT + 0.37, fz + 0.11); arc.rotation.y = Math.PI / 2; g.add(arc); }
  ob(bx0, bx1, BW, BW + RUN_D + 0.05);
  // the olive island with a marble top, three boucle stools on the dining-room side, three glass pendants
  const IX = X(14.0), IZ = -6.4;
  box(M.olive, 2.9, CT - 0.04, 0.95, IX, (CT - 0.04) / 2, IZ);
  for (const dx of [-1.08, -0.36, 0.36, 1.08]) for (const sz of [-1, 1]) { box(M.oliveD, 0.6, 0.6, 0.015, IX + dx, 0.45, IZ + sz * 0.48); box(M.brass, 0.18, 0.02, 0.03, IX + dx, 0.82, IZ + sz * 0.495); }
  box(M.marble, 3.25, 0.05, 1.3, IX, CT + 0.025, IZ + 0.1);
  for (const dx of [-0.9, 0, 0.9]) {
    const sx = IX + dx, sz = IZ + 1.05;
    cyl(M.boucle, 0.22, 0.2, 0.1, sx, 0.7, sz, 20);
    const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.24, 20, 1, true, -Math.PI * 0.35, Math.PI * 0.7), M.boucle); bk.material.side = THREE.DoubleSide; bk.position.set(sx, 0.86, sz); bk.rotation.y = Math.PI; g.add(bk);
    for (const a of [0.7, 2.3, 3.9, 5.5]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.66, 6), M.brass); l.position.set(sx + Math.cos(a) * 0.15, 0.33, sz + Math.sin(a) * 0.15); l.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); g.add(l); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.01, 6, 20), M.brass); ring.rotation.x = Math.PI / 2; ring.position.set(sx, 0.25, sz); g.add(ring);
    // pendant
    const pg = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), M.glass); pg.scale.y = 1.35; pg.position.set(sx, 2.25, IZ + 0.1); g.add(pg);
    const fil = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M.glow); fil.position.set(sx, 2.24, IZ + 0.1); g.add(fil);
    cyl(M.brass, 0.004, 0.004, 3.45 - 2.4, sx, (3.45 + 2.4) / 2, IZ + 0.1, 6); cyl(M.brass, 0.03, 0.03, 0.05, sx, 2.4, IZ + 0.1, 12);
  }
  vase(IX - 0.8, CT + 0.05, IZ + 0.1, 0.9);
  for (const dx of [0.6, 0.85]) { cyl(M.glass, 0.04, 0.04, 0.08, IX + dx, CT + 0.09, IZ + 0.15); cyl(M.candle, 0.016, 0.016, 0.025, IX + dx, CT + 0.08, IZ + 0.15); }
  ob(IX - 1.65, IX + 1.65, IZ - 0.55, IZ + 1.35);
  const islandLight = new THREE.PointLight(0xffd59a, 3.5, 7, 1.6); islandLight.position.set(IX, 2.1, IZ + 0.3); g.add(islandLight);
  // a cutting board and a bowl of clementines on the worktop by the range
  box(M.wood, 0.36, 0.025, 0.5, xb - S * 0.02, CT + 0.055, rangeZ + 1.1);
  cyl(M.stoneware, 0.14, 0.09, 0.08, xb - S * 0.02, CT + 0.08, rangeZ - 1.2, 20);
  for (let i = 0; i < 6; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), L(0xe07a1a, 0x5a2a04)); o.position.set(xb - S * 0.02 + Math.cos(i) * 0.06, CT + 0.13 + (i > 3 ? 0.04 : 0), rangeZ - 1.2 + Math.sin(i) * 0.06); g.add(o); }
  return g;
}
export function tick(t) {
  for (let i = 0; i < flames.length; i++) { const f = flames[i]; const k = 0.75 + 0.35 * Math.sin(t * (6 + i) + i * 1.7) + 0.15 * Math.sin(t * 13 + i); f.scale.set(1, k, 1); f.position.y = 0.88 + 0.14 * k * 0.5; }
  if (fireLight) fireLight.intensity = 2.6 + 0.8 * Math.sin(t * 9) * Math.sin(t * 3.7);
  if (fireGlow) fireGlow.material.color.setRGB(2.0 + 0.4 * Math.sin(t * 7), 0.75 + 0.1 * Math.sin(t * 5), 0.15);
}
